import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { randomBytes, randomInt } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  BOARD_ACTIONS,
  PLAYER_COLORS,
  STRUCTURE_ORDER,
  STRUCTURES,
  WAKE_UP_CHART,
} from './cards.js';
import {
  applyAction,
  computeBotAction,
  createGame,
  sanitizeStateForPlayer,
} from './game.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const MAX_BODY_BYTES = 65536;
const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (!req.body) return Promise.resolve({});
      try {
        return Promise.resolve(JSON.parse(req.body));
      } catch {
        return Promise.reject(Object.assign(new Error('รูปแบบ JSON ไม่ถูกต้อง'), { status: 400 }));
      }
    }
    return Promise.resolve(req.body && typeof req.body === 'object' ? req.body : {});
  }
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('ข้อมูลที่ส่งมามีขนาดใหญ่เกินไป'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(Object.assign(new Error('รูปแบบ JSON ไม่ถูกต้อง'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

export function createMemoryStore() {
  const rooms = new Map();
  return {
    type: 'memory',
    async get(code) {
      const raw = rooms.get(String(code || '').toUpperCase());
      return raw ? JSON.parse(raw) : null;
    },
    async set(code, data) {
      rooms.set(String(code || '').toUpperCase(), JSON.stringify(data));
    },
    async has(code) {
      return rooms.has(String(code || '').toUpperCase());
    },
  };
}

export function createUpstashStore(url, token) {
  const baseUrl = String(url || '').replace(/\/+$/, '');
  async function exec(cmd) {
    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cmd),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) {
      throw new Error(data.error || `Upstash Redis error (${res.status})`);
    }
    return data.result;
  }
  const key = (code) => `viti:room:${String(code || '').toUpperCase()}`;
  return {
    type: 'upstash',
    async get(code) {
      const raw = await exec(['GET', key(code)]);
      return raw ? JSON.parse(raw) : null;
    },
    async set(code, data) {
      await exec(['SET', key(code), JSON.stringify(data), 'EX', 86400]);
    },
    async has(code) {
      return Boolean(await exec(['EXISTS', key(code)]));
    },
  };
}

async function generateRoomCode(store) {
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = '';
    for (let i = 0; i < 4; i++) code += ROOM_CHARS[randomInt(ROOM_CHARS.length)];
    if (!(await store.has(code))) return code;
  }
  return randomBytes(3).toString('hex').toUpperCase();
}

function makeToken() {
  return randomBytes(16).toString('hex');
}

function buildSnapshot(room, viewerId) {
  return {
    code: room.code,
    hostId: room.hostId,
    viewerId,
    lobby: room.lobby.map(({ id, name, color, isBot }) => ({ id, name, color, isBot })),
    started: Boolean(room.game),
    game: room.game ? sanitizeStateForPlayer(room.game, viewerId) : null,
    chat: room.chat,
  };
}

function findPendingBotAction(game) {
  if (!game || game.phase === 'gameover') return null;
  for (const p of game.players) {
    if (!p.isBot) continue;
    const action = computeBotAction(game, p.id);
    if (action) return { playerId: p.id, action };
  }
  return null;
}

function runBotsSync(room, maxSteps = 60) {
  for (let i = 0; i < maxSteps && room.game; i++) {
    const pending = findPendingBotAction(room.game);
    if (!pending) break;
    applyAction(room.game, pending.playerId, pending.action);
    room.version = (room.version || 0) + 1;
  }
}

export function createApiHandler({ botDelayMs = 450, serverless = false, store } = {}) {
  const roomStore = store || createMemoryStore();
  const liveClients = new Map();
  const liveBotTimers = new Map();
  let closed = false;

  function broadcastRoom(room) {
    if (serverless) return;
    const clients = liveClients.get(room.code);
    if (!clients || clients.size === 0) return;
    for (const client of clients) {
      if (client.res.writableEnded) continue;
      const payload = JSON.stringify(buildSnapshot(room, client.playerId));
      client.res.write(`event: state\ndata: ${payload}\n\n`);
    }
  }

  function clearBotTimer(code) {
    const existing = liveBotTimers.get(code);
    if (existing) {
      clearTimeout(existing);
      liveBotTimers.delete(code);
    }
  }

  function scheduleBots(room) {
    if (serverless || closed) return;
    clearBotTimer(room.code);
    const next = findPendingBotAction(room.game);
    if (!next) return;

    const timer = setTimeout(async () => {
      liveBotTimers.delete(room.code);
      if (closed) return;
      try {
        const latest = await roomStore.get(room.code);
        if (!latest || !latest.game) return;
        const pending = findPendingBotAction(latest.game);
        if (!pending) return;
        applyAction(latest.game, pending.playerId, pending.action);
        latest.version = (latest.version || 0) + 1;
        await roomStore.set(latest.code, latest);
        broadcastRoom(latest);
        scheduleBots(latest);
      } catch (err) {
        console.error('Bot action error:', err);
      }
    }, botDelayMs);
    liveBotTimers.set(room.code, timer);
  }

  async function getRoomAndAuth(code, req, bodyToken = '') {
    const room = await roomStore.get(code);
    if (!room) throw Object.assign(new Error('ไม่พบห้องนี้'), { status: 404 });
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : bodyToken;
    const member = room.lobby.find((p) => !p.isBot && p.token === token);
    if (!member) throw Object.assign(new Error('ยืนยันตัวตนไม่สำเร็จ'), { status: 401 });
    return { room, member };
  }

  function validatePlayerDetails(name, color, existingLobby) {
    const cleanName = String(name || '').trim().slice(0, 20);
    if (!cleanName) throw Object.assign(new Error('กรุณากรอกชื่อผู้เล่น'), { status: 400 });
    if (existingLobby.some((p) => p.name.toLowerCase() === cleanName.toLowerCase())) {
      throw Object.assign(new Error('มีผู้เล่นใช้ชื่อนี้ในห้องแล้ว'), { status: 400 });
    }
    const validColor = PLAYER_COLORS.find((c) => c.id === color)?.id;
    const freeColor =
      validColor && !existingLobby.some((p) => p.color === validColor)
        ? validColor
        : PLAYER_COLORS.find((c) => !existingLobby.some((p) => p.color === c.id))?.id;
    if (!freeColor) throw Object.assign(new Error('ห้องเต็มแล้ว (สูงสุด 6 คน)'), { status: 400 });
    return { cleanName, color: freeColor };
  }

  async function handler(req, res) {
    const url = new URL(req.url || '/', 'http://localhost');
    let pathname = url.pathname;
    if (pathname === '/api/index' || pathname === '/api/index.js') {
      const sub = url.searchParams.get('__path') || '';
      pathname = `/api/${sub.replace(/^\/+/, '')}`;
    }
    if (!pathname.startsWith('/api/')) return false;

    try {
      if (req.method === 'GET' && pathname === '/api/config') {
        sendJson(res, 200, {
          PLAYER_COLORS,
          WAKE_UP_CHART,
          STRUCTURES,
          STRUCTURE_ORDER,
          BOARD_ACTIONS,
          realtime: serverless ? 'poll' : 'sse',
          storage: roomStore.type || 'memory',
        });
        return true;
      }

      if (req.method === 'POST' && pathname === '/api/rooms') {
        const body = await readJsonBody(req);
        const { cleanName, color } = validatePlayerDetails(body.name, body.color, []);
        const code = await generateRoomCode(roomStore);
        const playerId = `p_${makeToken().slice(0, 8)}`;
        const token = makeToken();
        const room = {
          code,
          hostId: playerId,
          lobby: [{ id: playerId, name: cleanName, color, isBot: false, token }],
          game: null,
          chat: [],
          version: 1,
        };
        await roomStore.set(code, room);
        sendJson(res, 201, {
          code,
          playerId,
          token,
          version: room.version,
          snapshot: buildSnapshot(room, playerId),
        });
        return true;
      }

      const match = pathname.match(/^\/api\/rooms\/([A-Za-z0-9]+)\/(join|bot|start|action|chat|restart|events|state)$/);
      if (match) {
        const [, rawCode, endpoint] = match;
        const code = rawCode.toUpperCase();

        if (req.method === 'GET' && endpoint === 'state') {
          const queryToken = url.searchParams.get('token') || '';
          const { room, member } = await getRoomAndAuth(code, req, queryToken);
          const since = url.searchParams.get('since');
          if (since !== null && String(room.version) === String(since)) {
            sendJson(res, 200, { unchanged: true, version: room.version });
          } else {
            sendJson(res, 200, {
              unchanged: false,
              version: room.version,
              snapshot: buildSnapshot(room, member.id),
            });
          }
          return true;
        }

        if (req.method === 'GET' && endpoint === 'events') {
          if (serverless) {
            sendJson(res, 400, { error: 'โหมด Serverless ใช้ polling (/state) แทน SSE' });
            return true;
          }
          const queryToken = url.searchParams.get('token') || '';
          const { room, member } = await getRoomAndAuth(code, req, queryToken);

          res.writeHead(200, {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
            'X-Accel-Buffering': 'no',
          });
          let clients = liveClients.get(code);
          if (!clients) {
            clients = new Set();
            liveClients.set(code, clients);
          }
          const client = { playerId: member.id, res };
          clients.add(client);
          res.write(`event: state\ndata: ${JSON.stringify(buildSnapshot(room, member.id))}\n\n`);

          const keepAlive = setInterval(() => {
            if (!res.writableEnded) res.write(': ping\n\n');
          }, 20000);
          keepAlive.unref();
          const cleanup = () => {
            clearInterval(keepAlive);
            clients.delete(client);
          };
          req.on('close', cleanup);
          res.on('close', cleanup);
          return true;
        }

        if (req.method === 'POST' && endpoint === 'join') {
          const room = await roomStore.get(code);
          if (!room) {
            sendJson(res, 404, { error: 'ไม่พบห้องนี้' });
            return true;
          }
          if (room.game) {
            sendJson(res, 400, { error: 'เกมในห้องนี้เริ่มเล่นไปแล้ว' });
            return true;
          }
          if (room.lobby.length >= 6) {
            sendJson(res, 400, { error: 'ห้องเต็มแล้ว (สูงสุด 6 คน)' });
            return true;
          }

          const body = await readJsonBody(req);
          const { cleanName, color } = validatePlayerDetails(body.name, body.color, room.lobby);
          const playerId = `p_${makeToken().slice(0, 8)}`;
          const token = makeToken();
          room.lobby.push({ id: playerId, name: cleanName, color, isBot: false, token });
          room.version = (room.version || 0) + 1;
          await roomStore.set(code, room);
          broadcastRoom(room);
          sendJson(res, 200, {
            code,
            playerId,
            token,
            version: room.version,
            snapshot: buildSnapshot(room, playerId),
          });
          return true;
        }

        if (req.method === 'POST') {
          const body = await readJsonBody(req);
          const { room, member } = await getRoomAndAuth(code, req, body.token);

          if (endpoint === 'bot') {
            if (room.hostId !== member.id) throw Object.assign(new Error('เฉพาะหัวหน้าห้องเท่านั้น'), { status: 403 });
            if (room.game) throw Object.assign(new Error('เกมเริ่มไปแล้ว'), { status: 400 });
            if (body.removeId) {
              room.lobby = room.lobby.filter((p) => !(p.isBot && p.id === body.removeId));
            } else {
              if (room.lobby.length >= 6) throw Object.assign(new Error('ห้องเต็มแล้ว (สูงสุด 6 คน)'), { status: 400 });
              const freeColor = PLAYER_COLORS.find((c) => !room.lobby.some((p) => p.color === c.id))?.id;
              const botNum = room.lobby.filter((p) => p.isBot).length + 1;
              room.lobby.push({
                id: `bot_${makeToken().slice(0, 6)}`,
                name: `บอท ${botNum}`,
                color: freeColor,
                isBot: true,
              });
            }
            room.version = (room.version || 0) + 1;
            await roomStore.set(code, room);
            broadcastRoom(room);
            sendJson(res, 200, { ok: true, version: room.version, snapshot: buildSnapshot(room, member.id) });
            return true;
          }

          if (endpoint === 'start') {
            if (room.hostId !== member.id) throw Object.assign(new Error('เฉพาะหัวหน้าห้องเท่านั้นที่เริ่มเกมได้'), { status: 403 });
            if (room.game) throw Object.assign(new Error('เกมเริ่มไปแล้ว'), { status: 400 });
            room.game = createGame(room.lobby);
            room.version = (room.version || 0) + 1;
            if (serverless) runBotsSync(room);
            await roomStore.set(code, room);
            broadcastRoom(room);
            scheduleBots(room);
            sendJson(res, 200, { ok: true, version: room.version, snapshot: buildSnapshot(room, member.id) });
            return true;
          }

          if (endpoint === 'action') {
            if (!room.game) throw Object.assign(new Error('เกมยังไม่เริ่ม'), { status: 400 });
            applyAction(room.game, member.id, body.action || {});
            room.version = (room.version || 0) + 1;
            if (serverless) runBotsSync(room);
            await roomStore.set(code, room);
            broadcastRoom(room);
            scheduleBots(room);
            sendJson(res, 200, { ok: true, version: room.version, snapshot: buildSnapshot(room, member.id) });
            return true;
          }

          if (endpoint === 'chat') {
            const text = String(body.text || '').trim().slice(0, 200);
            if (!text) throw Object.assign(new Error('ข้อความว่างเปล่า'), { status: 400 });
            room.chat.push({
              id: makeToken().slice(0, 8),
              name: member.name,
              color: member.color,
              text,
              ts: Date.now(),
            });
            if (room.chat.length > 50) room.chat.shift();
            room.version = (room.version || 0) + 1;
            await roomStore.set(code, room);
            broadcastRoom(room);
            sendJson(res, 200, { ok: true, version: room.version, snapshot: buildSnapshot(room, member.id) });
            return true;
          }

          if (endpoint === 'restart') {
            if (room.hostId !== member.id) throw Object.assign(new Error('เฉพาะหัวหน้าห้องเท่านั้น'), { status: 403 });
            clearBotTimer(code);
            room.game = body.mode === 'rematch' ? createGame(room.lobby) : null;
            room.version = (room.version || 0) + 1;
            if (serverless && room.game) runBotsSync(room);
            await roomStore.set(code, room);
            broadcastRoom(room);
            if (room.game) scheduleBots(room);
            sendJson(res, 200, { ok: true, version: room.version, snapshot: buildSnapshot(room, member.id) });
            return true;
          }
        }
      }

      sendJson(res, 404, { error: 'Not Found' });
      return true;
    } catch (err) {
      const status = err.status || 400;
      sendJson(res, status, { error: err.message || 'เกิดข้อผิดพลาด' });
      return true;
    }
  }

  handler.close = () => {
    closed = true;
    for (const timer of liveBotTimers.values()) clearTimeout(timer);
    liveBotTimers.clear();
    for (const clients of liveClients.values()) {
      for (const c of clients) {
        if (!c.res.writableEnded) c.res.end();
      }
      clients.clear();
    }
    liveClients.clear();
  };

  return handler;
}

export function createVercelHandler() {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  const store = redisUrl && redisToken ? createUpstashStore(redisUrl, redisToken) : createMemoryStore();
  return createApiHandler({ serverless: true, store });
}

export function createAppServer({ botDelayMs = 450, serverless = false, store } = {}) {
  const apiHandler = createApiHandler({ botDelayMs, serverless, store });

  function serveStatic(reqPath, res) {
    const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
    const full = path.resolve(PUBLIC_DIR, rel);
    if (!full.startsWith(PUBLIC_DIR + path.sep) && full !== PUBLIC_DIR) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    fs.readFile(full, (err, content) => {
      if (err) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(full);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(content);
    });
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', 'http://localhost');
    if (await apiHandler(req, res)) return;
    if (req.method === 'GET') return serveStatic(url.pathname, res);
    sendJson(res, 404, { error: 'Not Found' });
  });

  server.on('close', () => apiHandler.close());
  return server;
}

const isEntry = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isEntry) {
  const port = Number(process.env.PORT) || 3000;
  const server = createAppServer();
  server.listen(port, () => {
    console.log(`\n🍷 วิถีแห่งไวน์ (Viticulture Online) พร้อมเล่นแล้ว!`);
    console.log(`   Local:   http://localhost:${port}`);
    const nets = os.networkInterfaces();
    for (const list of Object.values(nets)) {
      for (const net of list || []) {
        if (net.family === 'IPv4' && !net.internal) {
          console.log(`   Network: http://${net.address}:${port}`);
        }
      }
    }
    console.log('');
  });
}
