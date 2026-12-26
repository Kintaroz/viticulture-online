import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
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
import {
  AZUL_BOARD_LAYOUT,
  AZUL_BOT_DIFFICULTIES,
  AZUL_BOT_DIFFICULTY_ORDER,
  AZUL_COLORS,
  AZUL_COLOR_META,
  AZUL_NUMBER_BONUSES,
  AZUL_STAR_BONUSES,
  AZUL_STAR_NAMES,
  AZUL_STAR_ORDER,
  AZUL_WILD_ORDER,
  applyAzulAction,
  computeAzulBotAction,
  createAzulGame,
  normalizeAzulBotDifficulty,
  sanitizeAzulStateForPlayer,
} from './azul.js';
import {
  LOVELETTER_CARDS,
  LOVELETTER_MODES,
  LOVELETTER_TARGET_TOKENS,
  applyLoveLetterAction,
  computeLoveLetterBotAction,
  createLoveLetterGame,
  sanitizeLoveLetterStateForPlayer,
} from './loveletter.js';
import {
  MANILA_BOARD_SPACES,
  MANILA_BOT_DIFFICULTIES,
  MANILA_BOT_DIFFICULTY_ORDER,
  MANILA_PRICE_STEPS,
  MANILA_WARES,
  MANILA_WARE_META,
  applyManilaAction,
  computeManilaBotAction,
  createManilaGame,
  getManilaCurrentPlayer,
  normalizeManilaBotDifficulty,
  sanitizeManilaStateForPlayer,
} from './manila.js';
import {
  SHARK_BOT_DIFFICULTIES,
  SHARK_BOT_DIFFICULTY_ORDER,
  SHARK_COMPANIES,
  SHARK_COMPANY_META,
  SHARK_GRID_SIZE,
  SHARK_MAX_BUILDINGS,
  SHARK_MAX_BUYS_PER_TURN,
  SHARK_MAX_PRICE,
  SHARK_MODES,
  SHARK_SHARES_PER_COMPANY,
  SHARK_STARTING_CASH,
  SHARK_ZONES,
  applySharkAction,
  computeSharkBotAction,
  createSharkGame,
  getSharkCurrentPlayer,
  normalizeSharkBotDifficulty,
  normalizeSharkMode,
  sanitizeSharkStateForPlayer,
} from './shark.js';
import {
  ARCH_BOARD_SIDES,
  ARCH_BOT_DIFFICULTIES,
  ARCH_BOT_DIFFICULTY_ORDER,
  ARCH_CATHEDRAL_TIERS,
  ARCH_CHARACTERS,
  ARCH_LOCATIONS,
  ARCH_LOCATION_ORDER,
  ARCH_OPEN_CIRCLE_LOCATIONS,
  ARCH_RESOURCES,
  ARCH_RESOURCE_META,
  ARCH_SKILLS,
  ARCH_SKILL_META,
  ARCH_TOTAL_WORKERS,
  ARCH_VIRTUE_TRACK,
  applyArchitectsAction,
  computeArchitectsBotAction,
  createArchitectsGame,
  getArchitectsCurrentPlayer,
  normalizeArchitectsBoardSide,
  normalizeArchitectsBotDifficulty,
  sanitizeArchitectsStateForPlayer,
} from './architects.js';
import {
  SSP_BOT_DIFFICULTIES,
  SSP_BOT_DIFFICULTY_ORDER,
  SSP_CARD_TYPES,
  SSP_COLORS,
  SSP_TARGET_SCORES,
  applySeaSaltAction,
  computeSeaSaltBotAction,
  createSeaSaltGame,
  getSeaSaltCurrentPlayer,
  normalizeSeaSaltBotDifficulty,
  sanitizeSeaSaltStateForPlayer,
} from './seasalt.js';
import {
  TTR_BOT_DIFFICULTIES,
  TTR_BOT_DIFFICULTY_ORDER,
  TTR_CITIES,
  TTR_COLOR_ORDER,
  TTR_ROUTES,
  TTR_ROUTE_POINTS,
  TTR_STARTING_TRAINS,
  TTR_TRACK_GRAY,
  TTR_TRAIN_COLORS,
} from './ttr-data.js';
import {
  applyTtrAction,
  computeTtrBotAction,
  createTtrGame,
  getTtrCurrentPlayer,
  normalizeTtrBotDifficulty,
  sanitizeTtrStateForPlayer,
} from './ttr.js';
import {
  SPL_ALL_TOKENS,
  SPL_BASIC_COLORS,
  SPL_BOT_DIFFICULTIES,
  SPL_BOT_DIFFICULTY_ORDER,
  SPL_GEMS,
  applySplendorAction,
  computeSplendorBotAction,
  createSplendorGame,
  getSplendorCurrentPlayer,
  normalizeSplendorBotDifficulty,
  sanitizeSplendorStateForPlayer,
} from './splendor.js';
import {
  SCOUT_BOT_DIFFICULTIES,
  SCOUT_BOT_DIFFICULTY_ORDER,
  applyScoutAction,
  computeScoutBotAction,
  createScoutGame,
  getScoutCurrentPlayer,
  normalizeScoutBotDifficulty,
  sanitizeScoutStateForPlayer,
} from './scout.js';
import {
  SIX_BOT_DIFFICULTIES,
  SIX_BOT_DIFFICULTY_ORDER,
  SIX_TARGET_BULLHEADS,
  applySixNimmtAction,
  computeSixNimmtBotAction,
  createSixNimmtGame,
  getSixNimmtCurrentPlayer,
  normalizeSixNimmtBotDifficulty,
  sanitizeSixNimmtStateForPlayer,
} from './sixnimmt.js';
import {
  SP_BOT_DIFFICULTIES,
  SP_BOT_DIFFICULTY_ORDER,
  SP_COMPANIES,
  SP_COMPANY_ORDER,
  SP_INVESTORS,
  SP_ROUNDS_BY_PLAYERS,
  applyStockpileAction,
  computeStockpileBotAction,
  createStockpileGame,
  getStockpileCurrentPlayer,
  normalizeStockpileBotDifficulty,
  sanitizeStockpileStateForPlayer,
} from './stockpile.js';
import {
  AQ_BOT_DIFFICULTIES,
  AQ_BOT_DIFFICULTY_ORDER,
  AQ_CHAINS,
  AQ_CHAIN_ORDER,
  AQ_STARTING_CASH,
  applyAcquireAction,
  computeAcquireBotAction,
  createAcquireGame,
  getAcquireCurrentPlayer,
  normalizeAcquireBotDifficulty,
  sanitizeAcquireStateForPlayer,
} from './acquire.js';
import {
  CT_BOT_DIFFICULTIES,
  CT_BOT_DIFFICULTY_ORDER,
  CT_SHOPS,
  CT_SHOP_ORDER,
  CT_YEAR_DEALS,
  applyChinatownAction,
  computeChinatownBotAction,
  createChinatownGame,
  getChinatownCurrentPlayer,
  normalizeChinatownBotDifficulty,
  sanitizeChinatownStateForPlayer,
} from './chinatown.js';
import {
  BH_BEANS,
  BH_BEAN_ORDER,
  BH_BOT_DIFFICULTIES,
  BH_BOT_DIFFICULTY_ORDER,
  applyBohnanzaAction,
  computeBohnanzaBotAction,
  createBohnanzaGame,
  getBohnanzaCurrentPlayer,
  normalizeBohnanzaBotDifficulty,
  sanitizeBohnanzaStateForPlayer,
} from './bohnanza.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const MAX_BODY_BYTES = 65536;
const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const DEFAULT_ADMIN_EMAILS = ['kaeosookkong@gmail.com'];
const DEFAULT_ROOM_IDLE_TIMEOUT_MS = 10 * 60 * 1000;
const BOT_HUMAN_NAMES = [
  'ลอเรนโซ',
  'โซเฟีย',
  'มาร์โก',
  'คามิลลา',
  'มัตเตโอ',
  'จูเลีย',
  'ลูกา',
  'เอเลนา',
  'อันเดรีย',
  'คลารา',
  'ฟรานเชสโก',
  'วาเลนตินา',
  'ก้องเกียรติ',
  'พิมพ์ชนก',
  'ธนภัทร',
  'ณัฐธิดา',
  'ภานุวัฒน์',
  'ชลธิชา',
  'ศิรินทรา',
  'ปวีณ์',
  'นิโคลา',
  'อเลสเซีย',
  'รินรดา',
  'ธีรภัทร',
];

function pickRandomBotName(existingLobby = []) {
  const used = new Set((existingLobby || []).map((p) => String(p.name || '').trim().toLowerCase()));
  const candidates = BOT_HUMAN_NAMES.filter((name) => !used.has(name.toLowerCase()));
  if (candidates.length > 0) {
    return candidates[randomInt(candidates.length)];
  }
  return `${BOT_HUMAN_NAMES[randomInt(BOT_HUMAN_NAMES.length)]} ${randomInt(9) + 2}`;
}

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
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'CDN-Cache-Control': 'no-store',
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

function loadLocalEnv() {
  try {
    const envPath = path.join(__dirname, '.env');
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const k = trimmed.slice(0, eq).trim();
      let v = trimmed.slice(eq + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      if (k && process.env[k] === undefined) process.env[k] = v;
    }
  } catch {
    // Ignore optional .env read failures
  }
}

export function createMemoryStore({ persistPath = null } = {}) {
  const rooms = new Map();
  const kv = new Map();

  if (persistPath) {
    try {
      if (fs.existsSync(persistPath)) {
        const saved = JSON.parse(fs.readFileSync(persistPath, 'utf8'));
        for (const [k, v] of Object.entries(saved.rooms || {})) rooms.set(k, v);
        for (const [k, v] of Object.entries(saved.kv || {})) kv.set(k, v);
      }
    } catch {
      // Ignore corrupt local state file
    }
  }

  function persist() {
    if (!persistPath) return;
    try {
      const payload = JSON.stringify({
        rooms: Object.fromEntries(rooms),
        kv: Object.fromEntries(kv),
      });
      fs.writeFileSync(persistPath, payload, 'utf8');
    } catch {
      // Ignore disk write errors
    }
  }

  return {
    type: persistPath ? 'file' : 'memory',
    async get(code) {
      const raw = rooms.get(String(code || '').toUpperCase());
      return raw ? JSON.parse(raw) : null;
    },
    async getRaw(code) {
      const raw = rooms.get(String(code || '').toUpperCase());
      return raw ? { raw, data: JSON.parse(raw) } : null;
    },
    async compareAndSetRaw(code, expectedRaw, data) {
      const c = String(code || '').toUpperCase();
      const cur = rooms.get(c) ?? null;
      if (cur !== expectedRaw) return false;
      rooms.set(c, JSON.stringify(data));
      persist();
      return true;
    },
    async set(code, data) {
      rooms.set(String(code || '').toUpperCase(), JSON.stringify(data));
      persist();
    },
    async has(code) {
      return rooms.has(String(code || '').toUpperCase());
    },
    async delete(code) {
      rooms.delete(String(code || '').toUpperCase());
      persist();
    },
    async list() {
      return [...rooms.values()].map((raw) => JSON.parse(raw));
    },
    async getJson(k) {
      const entry = kv.get(String(k));
      if (!entry) return null;
      if (entry.exp && entry.exp <= Date.now()) {
        kv.delete(String(k));
        persist();
        return null;
      }
      return JSON.parse(entry.value);
    },
    async setJson(k, val, ttlSec = null) {
      const exp = ttlSec ? Date.now() + Number(ttlSec) * 1000 : null;
      kv.set(String(k), { value: JSON.stringify(val), exp });
      persist();
    },
    async deleteKey(k) {
      kv.delete(String(k));
      persist();
    },
  };
}

const UPSTASH_CAS_SCRIPT =
  "local cur = redis.call('GET', KEYS[1]); if cur == false then cur = '' end; if cur ~= ARGV[1] then return 0 end; redis.call('SET', KEYS[1], ARGV[2], 'EX', tonumber(ARGV[3])); redis.call('SADD', KEYS[2], ARGV[4]); return 1";

export function createUpstashStore(url, token) {
  const baseUrl = String(url || '').replace(/\/+$/, '');
  const indexKey = 'viti:rooms:index';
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
    async getRaw(code) {
      const raw = await exec(['GET', key(code)]);
      return raw ? { raw, data: JSON.parse(raw) } : null;
    },
    async compareAndSetRaw(code, expectedRaw, data) {
      const c = String(code || '').toUpperCase();
      const res = await exec([
        'EVAL',
        UPSTASH_CAS_SCRIPT,
        '2',
        key(c),
        indexKey,
        expectedRaw == null ? '' : String(expectedRaw),
        JSON.stringify(data),
        '259200',
        c,
      ]);
      return Number(res) === 1;
    },
    async set(code, data) {
      const c = String(code || '').toUpperCase();
      await exec(['SET', key(c), JSON.stringify(data), 'EX', 259200]);
      await exec(['SADD', indexKey, c]);
    },
    async has(code) {
      return Boolean(await exec(['EXISTS', key(code)]));
    },
    async delete(code) {
      const c = String(code || '').toUpperCase();
      await exec(['DEL', key(c)]);
      await exec(['SREM', indexKey, c]);
    },
    async list() {
      const codes = await exec(['SMEMBERS', indexKey]);
      if (!Array.isArray(codes) || codes.length === 0) return [];
      const keys = codes.map((c) => key(c));
      const values = await exec(['MGET', ...keys]);
      const out = [];
      const staleCodes = [];
      for (let i = 0; i < codes.length; i++) {
        if (values?.[i]) out.push(JSON.parse(values[i]));
        else staleCodes.push(codes[i]);
      }
      if (staleCodes.length > 0) {
        await exec(['SREM', indexKey, ...staleCodes]).catch(() => {});
      }
      return out;
    },
    async getJson(k) {
      const raw = await exec(['GET', String(k)]);
      return raw ? JSON.parse(raw) : null;
    },
    async setJson(k, val, ttlSec = null) {
      const cmd = ['SET', String(k), JSON.stringify(val)];
      if (ttlSec) cmd.push('EX', Number(ttlSec));
      await exec(cmd);
    },
    async deleteKey(k) {
      await exec(['DEL', String(k)]);
    },
  };
}

const DEFAULT_LOCAL_SECRET = createHmac('sha256', 'viti-local-secret')
  .update(path.resolve(__dirname))
  .digest('hex');

function signAuthToken(user, secret) {
  const payload = {
    uid: user.uid,
    sub: user.sub,
    email: user.email,
    name: user.name,
    picture: user.picture || '',
    exp: Date.now() + 30 * 86400 * 1000,
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyAuthToken(token, secret) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.', 2);
  if (!body || !sig) return null;
  const expected = createHmac('sha256', secret).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!parsed.uid || !parsed.exp || parsed.exp <= Date.now()) return null;
    return {
      uid: parsed.uid,
      sub: parsed.sub,
      email: parsed.email,
      name: parsed.name,
      picture: parsed.picture || '',
    };
  } catch {
    return null;
  }
}

async function verifyGoogleIdToken(idToken, expectedClientId) {
  if (!idToken || typeof idToken !== 'string') {
    throw Object.assign(new Error('ไม่พบข้อมูล Google Credential'), { status: 400 });
  }
  const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.sub || data.aud !== expectedClientId) {
    throw Object.assign(new Error('ยืนยันตัวตนกับ Google ไม่สำเร็จ'), { status: 401 });
  }
  if (!(data.email_verified === 'true' || data.email_verified === true)) {
    throw Object.assign(new Error('บัญชี Google ยังไม่ยืนยันอีเมล'), { status: 401 });
  }
  if (Number(data.exp) * 1000 <= Date.now()) {
    throw Object.assign(new Error('โทเคน Google หมดอายุแล้ว กรุณาลองใหม่'), { status: 401 });
  }
  return {
    sub: String(data.sub),
    email: String(data.email || ''),
    name: String(data.name || String(data.email || '').split('@')[0] || 'Player'),
    picture: String(data.picture || ''),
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

const MAX_SPECTATORS = 20;

function normalizeGameType(raw) {
  if (raw === 'azul') return 'azul';
  if (raw === 'loveletter') return 'loveletter';
  if (raw === 'manila') return 'manila';
  if (raw === 'shark') return 'shark';
  if (raw === 'architects') return 'architects';
  if (raw === 'seasalt') return 'seasalt';
  if (raw === 'ttr') return 'ttr';
  if (raw === 'splendor') return 'splendor';
  if (raw === 'scout') return 'scout';
  if (raw === 'sixnimmt') return 'sixnimmt';
  if (raw === 'stockpile') return 'stockpile';
  if (raw === 'acquire') return 'acquire';
  if (raw === 'chinatown') return 'chinatown';
  if (raw === 'bohnanza') return 'bohnanza';
  return 'viticulture';
}

function getGameEngine(gameType) {
  const normalized = normalizeGameType(gameType);
  if (normalized === 'azul') {
    return {
      gameType: 'azul',
      minPlayers: 2,
      maxPlayers: 4,
      createGame: createAzulGame,
      applyAction: applyAzulAction,
      sanitizeState: sanitizeAzulStateForPlayer,
      computeBotAction: computeAzulBotAction,
    };
  }
  if (normalized === 'loveletter') {
    return {
      gameType: 'loveletter',
      minPlayers: 2,
      maxPlayers: 6,
      createGame: createLoveLetterGame,
      applyAction: applyLoveLetterAction,
      sanitizeState: sanitizeLoveLetterStateForPlayer,
      computeBotAction: computeLoveLetterBotAction,
    };
  }
  if (normalized === 'manila') {
    return {
      gameType: 'manila',
      minPlayers: 3,
      maxPlayers: 5,
      createGame: createManilaGame,
      applyAction: applyManilaAction,
      sanitizeState: sanitizeManilaStateForPlayer,
      computeBotAction: computeManilaBotAction,
    };
  }
  if (normalized === 'shark') {
    return {
      gameType: 'shark',
      minPlayers: 2,
      maxPlayers: 6,
      createGame: createSharkGame,
      applyAction: applySharkAction,
      sanitizeState: sanitizeSharkStateForPlayer,
      computeBotAction: computeSharkBotAction,
    };
  }
  if (normalized === 'architects') {
    return {
      gameType: 'architects',
      minPlayers: 2,
      maxPlayers: 5,
      createGame: createArchitectsGame,
      applyAction: applyArchitectsAction,
      sanitizeState: sanitizeArchitectsStateForPlayer,
      computeBotAction: computeArchitectsBotAction,
    };
  }
  if (normalized === 'seasalt') {
    return {
      gameType: 'seasalt',
      minPlayers: 2,
      maxPlayers: 4,
      createGame: createSeaSaltGame,
      applyAction: applySeaSaltAction,
      sanitizeState: sanitizeSeaSaltStateForPlayer,
      computeBotAction: computeSeaSaltBotAction,
    };
  }
  if (normalized === 'ttr') {
    return {
      gameType: 'ttr',
      minPlayers: 2,
      maxPlayers: 5,
      createGame: createTtrGame,
      applyAction: applyTtrAction,
      sanitizeState: sanitizeTtrStateForPlayer,
      computeBotAction: computeTtrBotAction,
    };
  }
  if (normalized === 'splendor') {
    return {
      gameType: 'splendor',
      minPlayers: 2,
      maxPlayers: 4,
      createGame: createSplendorGame,
      applyAction: applySplendorAction,
      sanitizeState: sanitizeSplendorStateForPlayer,
      computeBotAction: computeSplendorBotAction,
    };
  }
  if (normalized === 'scout') {
    return {
      gameType: 'scout',
      minPlayers: 2,
      maxPlayers: 5,
      createGame: createScoutGame,
      applyAction: applyScoutAction,
      sanitizeState: sanitizeScoutStateForPlayer,
      computeBotAction: computeScoutBotAction,
    };
  }
  if (normalized === 'sixnimmt') {
    return {
      gameType: 'sixnimmt',
      minPlayers: 2,
      maxPlayers: 6,
      createGame: createSixNimmtGame,
      applyAction: applySixNimmtAction,
      sanitizeState: sanitizeSixNimmtStateForPlayer,
      computeBotAction: computeSixNimmtBotAction,
    };
  }
  if (normalized === 'stockpile') {
    return {
      gameType: 'stockpile',
      minPlayers: 2,
      maxPlayers: 5,
      createGame: createStockpileGame,
      applyAction: applyStockpileAction,
      sanitizeState: sanitizeStockpileStateForPlayer,
      computeBotAction: computeStockpileBotAction,
    };
  }
  if (normalized === 'acquire') {
    return {
      gameType: 'acquire',
      minPlayers: 2,
      maxPlayers: 6,
      createGame: createAcquireGame,
      applyAction: applyAcquireAction,
      sanitizeState: sanitizeAcquireStateForPlayer,
      computeBotAction: computeAcquireBotAction,
    };
  }
  if (normalized === 'chinatown') {
    return {
      gameType: 'chinatown',
      minPlayers: 3,
      maxPlayers: 5,
      createGame: createChinatownGame,
      applyAction: applyChinatownAction,
      sanitizeState: sanitizeChinatownStateForPlayer,
      computeBotAction: computeChinatownBotAction,
    };
  }
  if (normalized === 'bohnanza') {
    return {
      gameType: 'bohnanza',
      minPlayers: 2,
      maxPlayers: 5,
      createGame: createBohnanzaGame,
      applyAction: applyBohnanzaAction,
      sanitizeState: sanitizeBohnanzaStateForPlayer,
      computeBotAction: computeBohnanzaBotAction,
    };
  }
  return {
    gameType: 'viticulture',
    minPlayers: 1,
    maxPlayers: 6,
    createGame,
    applyAction,
    sanitizeState: sanitizeStateForPlayer,
    computeBotAction,
  };
}

function sanitizeGameOptions(gameType, raw) {
  const gt = normalizeGameType(gameType);
  if (gt === 'loveletter') {
    const m = String(raw?.gameMode || '').trim().toLowerCase();
    const gameMode = m === 'short' || m === 'long' || m === 'classic' ? m : 'short';
    return { gameMode };
  }
  if (gt === 'azul') {
    return { botDifficulty: normalizeAzulBotDifficulty(raw?.botDifficulty, 'hard') };
  }
  if (gt === 'manila') {
    return { botDifficulty: normalizeManilaBotDifficulty(raw?.botDifficulty, 'hard') };
  }
  if (gt === 'shark') {
    return {
      botDifficulty: normalizeSharkBotDifficulty(raw?.botDifficulty, 'hard'),
      sharkMode: normalizeSharkMode(raw?.sharkMode),
    };
  }
  if (gt === 'architects') {
    return {
      botDifficulty: normalizeArchitectsBotDifficulty(raw?.botDifficulty, 'hard'),
      boardSide: normalizeArchitectsBoardSide(raw?.boardSide),
      bgaTweaks: Boolean(raw?.bgaTweaks),
    };
  }
  if (gt === 'seasalt') {
    return {
      botDifficulty: normalizeSeaSaltBotDifficulty(raw?.botDifficulty, 'hard'),
      extraSalt: raw?.extraSalt !== false,
    };
  }
  if (gt === 'ttr') {
    return {
      botDifficulty: normalizeTtrBotDifficulty(raw?.botDifficulty, 'hard'),
    };
  }
  if (gt === 'splendor') {
    return {
      botDifficulty: normalizeSplendorBotDifficulty(raw?.botDifficulty, 'hard'),
    };
  }
  if (gt === 'scout') {
    return {
      botDifficulty: normalizeScoutBotDifficulty(raw?.botDifficulty, 'hard'),
    };
  }
  if (gt === 'sixnimmt') {
    return {
      botDifficulty: normalizeSixNimmtBotDifficulty(raw?.botDifficulty, 'hard'),
    };
  }
  if (gt === 'stockpile') {
    return {
      botDifficulty: normalizeStockpileBotDifficulty(raw?.botDifficulty, 'hard'),
      investorPowers: raw?.investorPowers !== false,
    };
  }
  if (gt === 'acquire') {
    return {
      botDifficulty: normalizeAcquireBotDifficulty(raw?.botDifficulty, 'hard'),
    };
  }
  if (gt === 'chinatown') {
    return {
      botDifficulty: normalizeChinatownBotDifficulty(raw?.botDifficulty, 'hard'),
    };
  }
  if (gt === 'bohnanza') {
    return {
      botDifficulty: normalizeBohnanzaBotDifficulty(raw?.botDifficulty, 'hard'),
    };
  }
  return {};
}

function getActiveThinkingPlayerIds(game, gameType) {
  if (!game || game.phase === 'gameover') return [];
  const gt = normalizeGameType(gameType || game.gameType);
  const players = Array.isArray(game.players) ? game.players : [];
  if (players.length === 0) return [];

  if (gt === 'azul') {
    if (game.pendingBonusPick?.playerId) return [game.pendingBonusPick.playerId];
    if (game.pendingKeepTiles?.playerId) return [game.pendingKeepTiles.playerId];
    const cur = players[game.currentTurnIndex];
    return cur ? [cur.id] : [];
  }

  if (gt === 'loveletter') {
    if (game.phase === 'round_end') return [];
    if (game.pendingChancellor?.playerId) return [game.pendingChancellor.playerId];
    const cur = players[game.currentTurnIndex];
    return cur && !cur.eliminated ? [cur.id] : [];
  }

  if (gt === 'manila') {
    if (game.phase === 'voyage_end') return [];
    const cur = getManilaCurrentPlayer(game);
    return cur ? [cur.id] : [];
  }

  if (gt === 'shark') {
    const cur = getSharkCurrentPlayer(game);
    return cur ? [cur.id] : [];
  }

  if (gt === 'architects') {
    const cur = getArchitectsCurrentPlayer(game);
    return cur ? [cur.id] : [];
  }

  if (gt === 'seasalt') {
    const cur = getSeaSaltCurrentPlayer(game);
    return cur ? [cur.id] : [];
  }

  if (gt === 'ttr') {
    if (game.phase === 'initial_tickets') {
      return players.filter((p) => !p.initialDone).map((p) => p.id);
    }
    const cur = getTtrCurrentPlayer(game);
    return cur ? [cur.id] : [];
  }

  if (gt === 'splendor') {
    const cur = getSplendorCurrentPlayer(game);
    return cur ? [cur.id] : [];
  }

  if (gt === 'scout') {
    if (game.phase === 'flip_choice') {
      return players.filter((p) => !p.flippedChosen).map((p) => p.id);
    }
    const cur = getScoutCurrentPlayer(game);
    return cur ? [cur.id] : [];
  }

  if (gt === 'sixnimmt') {
    if (game.phase === 'selecting') {
      return players.filter((p) => !p.selectedCard).map((p) => p.id);
    }
    const cur = getSixNimmtCurrentPlayer(game);
    return cur ? [cur.id] : [];
  }

  if (gt === 'stockpile') {
    if (game.phase === 'supply') {
      return players.filter((p) => !p.supplyDone).map((p) => p.id);
    }
    const cur = getStockpileCurrentPlayer(game);
    return cur ? [cur.id] : [];
  }

  if (gt === 'acquire') {
    const cur = getAcquireCurrentPlayer(game);
    return cur ? [cur.id] : [];
  }

  if (gt === 'chinatown') {
    if (game.phase === 'choose_lots') {
      return players.filter((p) => !p.lotsChosen).map((p) => p.id);
    }
    if (game.phase === 'trade_build') {
      const ids = new Set(game.pendingTrades.filter((t) => t.status === 'pending').map((t) => t.toId));
      for (const p of players) if (!p.yearReady) ids.add(p.id);
      return [...ids];
    }
    const cur = getChinatownCurrentPlayer(game);
    return cur ? [cur.id] : [];
  }

  if (gt === 'bohnanza') {
    if (game.phase === 'plant_traded') {
      return players.filter((p) => (p.plantingQueue?.length || 0) > 0).map((p) => p.id);
    }
    if (game.phase === 'trade_donate') {
      const ids = new Set(game.pendingTrades.filter((t) => t.status === 'pending').map((t) => t.toId));
      const cur = getBohnanzaCurrentPlayer(game);
      if (cur) ids.add(cur.id);
      return [...ids];
    }
    const cur = getBohnanzaCurrentPlayer(game);
    return cur ? [cur.id] : [];
  }

  // Viticulture
  if (game.phase === 'setup') {
    return players.filter((p) => !p.papaChosen).map((p) => p.id);
  }
  if (game.phase === 'autumn') {
    return players.filter((p) => (p.autumnDrawsRemaining || 0) > 0).map((p) => p.id);
  }
  if (game.phase === 'discard') {
    return players
      .filter((p) => {
        const h = p.hand;
        if (!h) return (p.handCount || 0) > 7;
        const cnt = (h.vine?.length || 0) + (h.order?.length || 0) + (h.summerVisitor?.length || 0) + (h.winterVisitor?.length || 0);
        return cnt > 7;
      })
      .map((p) => p.id);
  }
  if (game.pendingSwindler?.pendingOpponentIds?.length) return [...game.pendingSwindler.pendingOpponentIds];
  if (game.pendingQueen?.targetPlayerId) return [game.pendingQueen.targetPlayerId];
  if (game.pendingGuestSpeaker?.pendingOpponentIds?.length) return [...game.pendingGuestSpeaker.pendingOpponentIds];
  if (game.pendingOpponentChoice?.pendingOpponentIds?.length) return [...game.pendingOpponentChoice.pendingOpponentIds];
  if (game.pendingCaravan?.playerId) return [game.pendingCaravan.playerId];
  if (game.pendingVisitorStep?.playerId) return [game.pendingVisitorStep.playerId];
  if (game.pendingBonusVisitor?.playerId) return [game.pendingBonusVisitor.playerId];
  const cur = players[game.currentTurnIndex];
  return cur ? [cur.id] : [];
}

function initTurnTimers(room, now = Date.now(), preservedTotals = null) {
  if (!room?.game) {
    if (room) room.turnTimers = null;
    return;
  }
  const totalsMs = {};
  for (const p of room.game.players || []) {
    totalsMs[p.id] = Math.max(0, Number(preservedTotals?.[p.id]) || 0);
  }
  const activeIds = getActiveThinkingPlayerIds(room.game, room.gameType);
  room.turnTimers = {
    totalsMs,
    activeIds,
    sinceAt: activeIds.length > 0 ? now : null,
  };
}

function commitTurnTimers(room, now = Date.now()) {
  if (!room?.game) return;
  if (!room.turnTimers) {
    initTurnTimers(room, now);
    return;
  }
  const tt = room.turnTimers;
  if (tt.sinceAt && Array.isArray(tt.activeIds) && tt.activeIds.length > 0) {
    const delta = Math.max(0, now - tt.sinceAt);
    for (const id of tt.activeIds) {
      tt.totalsMs[id] = (tt.totalsMs[id] || 0) + delta;
    }
  }
  tt.sinceAt = now;
}

function refreshTurnTimers(room, now = Date.now()) {
  if (!room?.game) {
    if (room) room.turnTimers = null;
    return;
  }
  if (!room.turnTimers) {
    initTurnTimers(room, now);
    return;
  }
  const activeIds = getActiveThinkingPlayerIds(room.game, room.gameType);
  room.turnTimers.activeIds = activeIds;
  room.turnTimers.sinceAt = activeIds.length > 0 ? now : null;
}

function buildTurnTimerSnapshot(room, now = Date.now()) {
  if (!room?.game) return null;
  const tt = room.turnTimers;
  const totalsMs = {};
  for (const p of room.game.players || []) {
    totalsMs[p.id] = Math.max(0, Number(tt?.totalsMs?.[p.id]) || 0);
  }
  const activeIds = tt ? [...(tt.activeIds || [])] : getActiveThinkingPlayerIds(room.game, room.gameType);
  const elapsed = tt?.sinceAt && activeIds.length > 0 ? Math.max(0, now - tt.sinceAt) : 0;
  for (const id of activeIds) {
    totalsMs[id] = (totalsMs[id] || 0) + elapsed;
  }
  return {
    totalsMs,
    activeIds,
    serverNow: now,
  };
}

function buildSnapshot(room, viewerId) {
  const spectators = Array.isArray(room.spectators) ? room.spectators : [];
  const viewerRole = spectators.some((s) => s.id === viewerId) ? 'spectator' : 'player';
  const gameType = normalizeGameType(room.gameType || room.game?.gameType);
  const engine = getGameEngine(gameType);
  return {
    code: room.code,
    gameType,
    gameOptions: room.gameOptions || sanitizeGameOptions(gameType, null),
    minPlayers: engine.minPlayers,
    maxPlayers: engine.maxPlayers,
    version: room.version || 0,
    hostId: room.hostId,
    viewerId,
    viewerRole,
    lobby: room.lobby.map(({ id, name, color, isBot }) => ({ id, name, color, isBot })),
    spectators: spectators.map(({ id, name }) => ({ id, name })),
    started: Boolean(room.game),
    game: room.game ? engine.sanitizeState(room.game, viewerId) : null,
    turnTimers: room.game ? buildTurnTimerSnapshot(room) : null,
    chat: room.chat,
  };
}

function findPendingBotAction(game, gameType = null) {
  if (!game || game.phase === 'gameover') return null;
  const engine = getGameEngine(gameType || game.gameType);
  for (const p of game.players) {
    if (!p.isBot) continue;
    const action = engine.computeBotAction(game, p.id);
    if (action) return { playerId: p.id, action };
  }
  return null;
}

function runBotsSync(room, maxSteps = 60) {
  const engine = getGameEngine(room.gameType || room.game?.gameType);
  for (let i = 0; i < maxSteps && room.game; i++) {
    const pending = findPendingBotAction(room.game, engine.gameType);
    if (!pending) break;
    const now = Date.now();
    commitTurnTimers(room, now);
    engine.applyAction(room.game, pending.playerId, pending.action);
    refreshTurnTimers(room, now);
    room.version = (room.version || 0) + 1;
  }
}

export function createApiHandler({
  botDelayMs = 450,
  serverless = false,
  store,
  googleClientId = process.env.GOOGLE_CLIENT_ID || '',
  authSecret = process.env.AUTH_SECRET || process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || DEFAULT_LOCAL_SECRET,
  verifyGoogleToken = verifyGoogleIdToken,
  adminEmails = null,
  roomIdleTimeoutMs = DEFAULT_ROOM_IDLE_TIMEOUT_MS,
} = {}) {
  const roomStore = store || createMemoryStore();
  const liveClients = new Map();
  const liveBotTimers = new Map();
  let closed = false;

  const rawAdminEmails = Array.isArray(adminEmails)
    ? adminEmails
    : [...DEFAULT_ADMIN_EMAILS, ...String(process.env.ADMIN_EMAILS || '').split(',')];
  const adminEmailSet = new Set(
    rawAdminEmails.map((email) => String(email || '').trim().toLowerCase()).filter(Boolean)
  );
  const idleTimeoutMs = Number.isFinite(Number(roomIdleTimeoutMs)) && Number(roomIdleTimeoutMs) >= 0
    ? Number(roomIdleTimeoutMs)
    : DEFAULT_ROOM_IDLE_TIMEOUT_MS;

  function isAdminIdentity(identity) {
    return Boolean(
      identity?.isGoogle &&
      identity.user?.email &&
      adminEmailSet.has(String(identity.user.email).trim().toLowerCase())
    );
  }

  function getRoomLastActivity(room) {
    return Number(room?.lastActivityAt || room?.createdAt || 0);
  }

  function isRoomExpired(room, now = Date.now()) {
    if (idleTimeoutMs <= 0 || !room) return false;
    const last = getRoomLastActivity(room);
    return last > 0 && now - last > idleTimeoutMs;
  }

  function disconnectRoomClients(code, reason = null) {
    const upper = String(code || '').toUpperCase();
    clearBotTimer(upper);
    const clients = liveClients.get(upper);
    if (clients) {
      for (const c of clients) {
        if (!c.res.writableEnded) {
          if (reason) c.res.write(`event: kicked\ndata: ${JSON.stringify({ message: reason })}\n\n`);
          c.res.end();
        }
      }
      clients.clear();
      liveClients.delete(upper);
    }
  }

  async function closeRoomInternal(code, reason = 'ห้องนี้ถูกปิดแล้ว') {
    const upper = String(code || '').toUpperCase();
    disconnectRoomClients(upper, reason);
    await roomStore.delete(upper);
  }

  async function expireIfIdle(room) {
    if (!isRoomExpired(room)) return false;
    await closeRoomInternal(room.code, 'ห้องถูกปิดอัตโนมัติเนื่องจากไม่มีการเคลื่อนไหวเกิน 10 นาที');
    return true;
  }

  async function listActiveRooms() {
    const all = await roomStore.list();
    const now = Date.now();
    const active = [];
    const expired = [];
    for (const r of all || []) {
      if (!r) continue;
      if (isRoomExpired(r, now)) expired.push(r);
      else active.push(r);
    }
    if (expired.length > 0) {
      await Promise.all(
        expired.map((r) => closeRoomInternal(r.code, 'ห้องถูกปิดอัตโนมัติเนื่องจากไม่มีการเคลื่อนไหวเกิน 10 นาที'))
      );
    }
    return active;
  }

  const idleSweepTimer =
    !serverless && idleTimeoutMs > 0
      ? setInterval(() => {
          if (!closed) listActiveRooms().catch(() => {});
        }, Math.min(60000, Math.max(5000, Math.floor(idleTimeoutMs / 2))))
      : null;
  if (idleSweepTimer) idleSweepTimer.unref();

  async function mutateRoom(code, mutator, { maxRetries = 6 } = {}) {
    const upper = String(code || '').toUpperCase();
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      let prevRaw = null;
      let room = null;
      if (typeof roomStore.getRaw === 'function') {
        const entry = await roomStore.getRaw(upper);
        if (entry) {
          prevRaw = entry.raw;
          room = entry.data;
        }
      } else {
        room = await roomStore.get(upper);
      }
      if (!room) throw Object.assign(new Error('ไม่พบห้องนี้'), { status: 404 });
      if (await expireIfIdle(room)) {
        throw Object.assign(new Error('ห้องถูกปิดอัตโนมัติเนื่องจากไม่มีการเคลื่อนไหวเกิน 10 นาที'), {
          status: 404,
          expired: true,
        });
      }

      const outcome = await mutator(room);
      if (outcome?.skipSave) {
        return { room, result: outcome.result, saved: false };
      }
      if (outcome?.deleteRoom) {
        await roomStore.delete(upper);
        return { room, result: outcome.result, deleted: true };
      }

      room.version = (room.version || 0) + 1;
      room.lastActivityAt = Date.now();
      if (typeof roomStore.compareAndSetRaw === 'function') {
        const ok = await roomStore.compareAndSetRaw(upper, prevRaw, room);
        if (ok) return { room, result: outcome?.result, saved: true };
        await new Promise((r) => setTimeout(r, 15 + randomInt(35)));
        continue;
      }
      await roomStore.set(upper, room);
      return { room, result: outcome?.result, saved: true };
    }
    throw Object.assign(new Error('ห้องกำลังอัปเดตพร้อมกันหลายคน กรุณาลองอีกครั้ง'), { status: 409 });
  }

  function resolveRequestIdentity(req) {
    const authHeader = String(req.headers['x-auth-token'] || '').trim();
    if (authHeader) {
      const user = verifyAuthToken(authHeader, authSecret);
      if (user) return { uid: user.uid, isGoogle: true, user };
    }
    const guestRaw = String(req.headers['x-guest-id'] || '').trim();
    if (/^[a-zA-Z0-9_-]{8,64}$/.test(guestRaw)) {
      return { uid: `guest:${guestRaw}`, isGoogle: false, user: null };
    }
    return null;
  }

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
    const gameType = normalizeGameType(room.gameType || room.game?.gameType);
    const next = findPendingBotAction(room.game, gameType);
    if (!next) return;

    let delayMs = botDelayMs;
    if (botDelayMs >= 200) {
      if (gameType === 'loveletter') {
        const lp = room.game?.lastPlay;
        const isDramatic = Boolean(
          lp &&
            ((lp.cardValue === 1 && lp.targetId) ||
              (lp.cardValue === 3 && lp.targetId) ||
              (lp.cardValue === 5 && lp.targetId) ||
              (lp.cardValue === 7 && lp.targetId) ||
              lp.eliminatedId)
        );
        delayMs = isDramatic ? 3100 : 1450 + randomInt(450);
      } else if (gameType === 'manila') {
        const actType = next.action?.type || '';
        const justRolled = room.game?.lastEvent?.kind === 'roll_dice';
        const rollBreath = justRolled ? 2200 : 0;
        if (actType === 'roll_dice') delayMs = 1550 + randomInt(550);
        else if (actType === 'setup_voyage' || actType === 'navigate' || actType === 'pirate_plunder') {
          delayMs = 1750 + randomInt(650) + rollBreath;
        } else if (actType === 'bid' || actType === 'pass_bid') {
          delayMs = 1350 + randomInt(650);
        } else {
          delayMs = 1450 + randomInt(700) + rollBreath;
        }
      } else if (gameType === 'shark') {
        const actType = next.action?.type || '';
        if (actType === 'place_building') delayMs = 2150 + randomInt(700);
        else if (actType === 'roll_dice') delayMs = 1150 + randomInt(500);
        else if (actType === 'end_turn') delayMs = 850 + randomInt(350);
        else delayMs = 1000 + randomInt(550); // buy/sell shares
      } else if (gameType === 'architects') {
        const actType = next.action?.type || '';
        if (actType === 'place_worker') delayMs = 1700 + randomInt(500);
        else if (actType === 'draft_pick' || actType === 'draft_apprentice_pick') delayMs = 1050 + randomInt(350);
        else delayMs = 1250 + randomInt(400);
      } else if (gameType === 'seasalt') {
        const actType = next.action?.type || '';
        if (actType === 'next_round') delayMs = 2400 + randomInt(600);
        else if (actType === 'call_stop' || actType === 'call_last_chance') delayMs = 1400 + randomInt(400);
        else delayMs = 950 + randomInt(450);
      } else if (gameType === 'ttr') {
        const actType = next.action?.type || '';
        if (actType === 'claim_route') delayMs = 1550 + randomInt(450);
        else delayMs = 950 + randomInt(400);
      } else if (gameType === 'splendor') {
        const actType = next.action?.type || '';
        if (actType === 'buy_card') delayMs = 1350 + randomInt(400);
        else delayMs = 950 + randomInt(350);
      } else if (gameType === 'scout') {
        const actType = next.action?.type || '';
        if (actType === 'next_round') delayMs = 2400 + randomInt(500);
        else if (actType === 'show') delayMs = 1350 + randomInt(400);
        else delayMs = 1000 + randomInt(350);
      } else if (gameType === 'sixnimmt') {
        const actType = next.action?.type || '';
        if (actType === 'next_round') delayMs = 2400 + randomInt(500);
        else delayMs = 850 + randomInt(350);
      } else if (gameType === 'stockpile') {
        const actType = next.action?.type || '';
        if (actType === 'next_round') delayMs = 2400 + randomInt(500);
        else if (actType === 'place_bid') delayMs = 1100 + randomInt(400);
        else delayMs = 950 + randomInt(350);
      } else if (gameType === 'acquire') {
        const actType = next.action?.type || '';
        if (actType === 'place_tile') delayMs = 1350 + randomInt(400);
        else delayMs = 950 + randomInt(350);
      } else if (gameType === 'chinatown') {
        const actType = next.action?.type || '';
        if (actType === 'next_year') delayMs = 2400 + randomInt(500);
        else if (actType === 'propose_trade' || actType === 'respond_trade') delayMs = 1200 + randomInt(400);
        else delayMs = 950 + randomInt(350);
      } else if (gameType === 'bohnanza') {
        const actType = next.action?.type || '';
        if (actType === 'propose_trade' || actType === 'respond_trade') delayMs = 1150 + randomInt(350);
        else delayMs = 900 + randomInt(350);
      } else {
        // Humanized thinking pause for Azul & Viticulture bots too
        delayMs = 1100 + randomInt(750);
      }
    }

    const timer = setTimeout(async () => {
      liveBotTimers.delete(room.code);
      if (closed) return;
      try {
        const { room: latest, saved } = await mutateRoom(room.code, (r) => {
          if (!r.game) return { skipSave: true };
          const engine = getGameEngine(r.gameType || r.game?.gameType);
          const pending = findPendingBotAction(r.game, engine.gameType);
          if (!pending) return { skipSave: true };
          const now = Date.now();
          commitTurnTimers(r, now);
          engine.applyAction(r.game, pending.playerId, pending.action);
          refreshTurnTimers(r, now);
        });
        if (!saved) return;
        broadcastRoom(latest);
        scheduleBots(latest);
      } catch (err) {
        if (err?.status !== 404) console.error('Bot action error:', err);
      }
    }, delayMs);
    liveBotTimers.set(room.code, timer);
  }

  function authenticateMember(room, req, bodyToken = '', { allowSpectator = false } = {}) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : bodyToken;
    if (token && room.kickedTokens?.includes(token)) {
      throw Object.assign(new Error('คุณถูกหัวหน้าห้องเตะออกจากห้อง'), { status: 403, kicked: true });
    }
    const member = room.lobby.find((p) => !p.isBot && p.token === token);
    if (member) {
      return { id: member.id, name: member.name, color: member.color, token: member.token, role: 'player' };
    }
    const spec = (room.spectators || []).find((s) => s.token === token);
    if (spec) {
      if (!allowSpectator) {
        throw Object.assign(new Error('โหมดผู้เข้าชมไม่สามารถทำรายการนี้ได้'), { status: 403 });
      }
      return { id: spec.id, name: spec.name, color: null, token: spec.token, role: 'spectator' };
    }
    throw Object.assign(new Error('ยืนยันตัวตนไม่สำเร็จ'), { status: 401 });
  }

  async function getRoomAndAuth(code, req, bodyToken = '', options = {}) {
    const room = await roomStore.get(code);
    if (!room) throw Object.assign(new Error('ไม่พบห้องนี้'), { status: 404 });
    if (await expireIfIdle(room)) {
      throw Object.assign(new Error('ห้องถูกปิดอัตโนมัติเนื่องจากไม่มีการเคลื่อนไหวเกิน 10 นาที'), {
        status: 404,
        expired: true,
      });
    }
    const member = authenticateMember(room, req, bodyToken, options);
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
          AZUL: {
            COLORS: AZUL_COLORS,
            COLOR_META: AZUL_COLOR_META,
            WILD_ORDER: AZUL_WILD_ORDER,
            STAR_ORDER: AZUL_STAR_ORDER,
            STAR_NAMES: AZUL_STAR_NAMES,
            STAR_BONUSES: AZUL_STAR_BONUSES,
            NUMBER_BONUSES: AZUL_NUMBER_BONUSES,
            BOARD_LAYOUT: AZUL_BOARD_LAYOUT,
            BOT_DIFFICULTIES: AZUL_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: AZUL_BOT_DIFFICULTY_ORDER,
          },
          LOVELETTER: {
            CARDS: LOVELETTER_CARDS,
            TARGET_TOKENS: LOVELETTER_TARGET_TOKENS,
            MODES: LOVELETTER_MODES,
          },
          MANILA: {
            WARES: MANILA_WARES,
            WARE_META: MANILA_WARE_META,
            PRICE_STEPS: MANILA_PRICE_STEPS,
            BOARD_SPACES: MANILA_BOARD_SPACES,
            BOT_DIFFICULTIES: MANILA_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: MANILA_BOT_DIFFICULTY_ORDER,
          },
          SHARK: {
            GRID_SIZE: SHARK_GRID_SIZE,
            COMPANIES: SHARK_COMPANIES,
            COMPANY_META: SHARK_COMPANY_META,
            ZONES: SHARK_ZONES,
            MODES: SHARK_MODES,
            MAX_PRICE: SHARK_MAX_PRICE,
            MAX_BUILDINGS: SHARK_MAX_BUILDINGS,
            SHARES_PER_COMPANY: SHARK_SHARES_PER_COMPANY,
            MAX_BUYS_PER_TURN: SHARK_MAX_BUYS_PER_TURN,
            STARTING_CASH: SHARK_STARTING_CASH,
            BOT_DIFFICULTIES: SHARK_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: SHARK_BOT_DIFFICULTY_ORDER,
          },
          ARCHITECTS: {
            RESOURCES: ARCH_RESOURCES,
            RESOURCE_META: ARCH_RESOURCE_META,
            SKILLS: ARCH_SKILLS,
            SKILL_META: ARCH_SKILL_META,
            TOTAL_WORKERS: ARCH_TOTAL_WORKERS,
            VIRTUE_TRACK: ARCH_VIRTUE_TRACK,
            CATHEDRAL_TIERS: ARCH_CATHEDRAL_TIERS,
            BOARD_SIDES: ARCH_BOARD_SIDES,
            CHARACTERS: ARCH_CHARACTERS,
            LOCATIONS: ARCH_LOCATIONS,
            LOCATION_ORDER: ARCH_LOCATION_ORDER,
            OPEN_CIRCLE_LOCATIONS: ARCH_OPEN_CIRCLE_LOCATIONS,
            BOT_DIFFICULTIES: ARCH_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: ARCH_BOT_DIFFICULTY_ORDER,
          },
          SEASALT: {
            COLORS: SSP_COLORS,
            CARD_TYPES: SSP_CARD_TYPES,
            TARGET_SCORES: SSP_TARGET_SCORES,
            BOT_DIFFICULTIES: SSP_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: SSP_BOT_DIFFICULTY_ORDER,
          },
          TTR: {
            CITIES: TTR_CITIES,
            ROUTES: TTR_ROUTES,
            TRAIN_COLORS: TTR_TRAIN_COLORS,
            TRACK_GRAY: TTR_TRACK_GRAY,
            COLOR_ORDER: TTR_COLOR_ORDER,
            ROUTE_POINTS: TTR_ROUTE_POINTS,
            STARTING_TRAINS: TTR_STARTING_TRAINS,
            BOT_DIFFICULTIES: TTR_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: TTR_BOT_DIFFICULTY_ORDER,
          },
          SPLENDOR: {
            GEMS: SPL_GEMS,
            BASIC_COLORS: SPL_BASIC_COLORS,
            ALL_TOKENS: SPL_ALL_TOKENS,
            BOT_DIFFICULTIES: SPL_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: SPL_BOT_DIFFICULTY_ORDER,
          },
          SCOUT: {
            BOT_DIFFICULTIES: SCOUT_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: SCOUT_BOT_DIFFICULTY_ORDER,
          },
          SIX_NIMMT: {
            TARGET_BULLHEADS: SIX_TARGET_BULLHEADS,
            BOT_DIFFICULTIES: SIX_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: SIX_BOT_DIFFICULTY_ORDER,
          },
          STOCKPILE: {
            COMPANIES: SP_COMPANIES,
            COMPANY_ORDER: SP_COMPANY_ORDER,
            INVESTORS: SP_INVESTORS,
            ROUNDS_BY_PLAYERS: SP_ROUNDS_BY_PLAYERS,
            BOT_DIFFICULTIES: SP_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: SP_BOT_DIFFICULTY_ORDER,
          },
          ACQUIRE: {
            CHAINS: AQ_CHAINS,
            CHAIN_ORDER: AQ_CHAIN_ORDER,
            STARTING_CASH: AQ_STARTING_CASH,
            BOT_DIFFICULTIES: AQ_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: AQ_BOT_DIFFICULTY_ORDER,
          },
          CHINATOWN: {
            SHOPS: CT_SHOPS,
            SHOP_ORDER: CT_SHOP_ORDER,
            YEAR_DEALS: CT_YEAR_DEALS,
            BOT_DIFFICULTIES: CT_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: CT_BOT_DIFFICULTY_ORDER,
          },
          BOHNANZA: {
            BEANS: BH_BEANS,
            BEAN_ORDER: BH_BEAN_ORDER,
            BOT_DIFFICULTIES: BH_BOT_DIFFICULTIES,
            BOT_DIFFICULTY_ORDER: BH_BOT_DIFFICULTY_ORDER,
          },
          realtime: serverless ? 'poll' : 'sse',
          storage: roomStore.type || 'memory',
          googleClientId: String(googleClientId || ''),
        });
        return true;
      }

      if (req.method === 'POST' && pathname === '/api/auth/google') {
        if (!googleClientId) {
          sendJson(res, 501, { error: 'ยังไม่ได้ตั้งค่า GOOGLE_CLIENT_ID บนเซิร์ฟเวอร์' });
          return true;
        }
        const body = await readJsonBody(req);
        const info = await verifyGoogleToken(body.credential, googleClientId);
        const user = {
          uid: `google:${info.sub}`,
          sub: info.sub,
          email: info.email,
          name: info.name,
          picture: info.picture || '',
        };
        await roomStore.setJson(`viti:user:${user.uid}`, user, 90 * 86400);
        const authToken = signAuthToken(user, authSecret);
        sendJson(res, 200, { authToken, user, isAdmin: isAdminIdentity({ isGoogle: true, user }) });
        return true;
      }

      if (req.method === 'GET' && pathname === '/api/auth/me') {
        const identity = resolveRequestIdentity(req);
        if (!identity) {
          sendJson(res, 200, { user: null, uid: null, isAdmin: false, activeRooms: [], saves: [] });
          return true;
        }
        const allRooms = await listActiveRooms();
        const activeRooms = allRooms
          .filter((r) => r.lobby?.some((p) => !p.isBot && p.userId && p.userId === identity.uid))
          .map((r) => {
            const host = r.lobby.find((p) => p.id === r.hostId) || r.lobby[0];
            const selfSeat = r.lobby.find((p) => !p.isBot && p.userId === identity.uid);
            return {
              code: r.code,
              gameType: normalizeGameType(r.gameType || r.game?.gameType),
              hostName: host?.name || 'Host',
              started: Boolean(r.game),
              phase: r.game?.phase || 'lobby',
              year: r.game?.year || r.game?.round || r.game?.turnNumber || 0,
              playerName: selfSeat?.name || '',
              playerCount: r.lobby?.length || 0,
            };
          });
        const saves = (await roomStore.getJson(`viti:saves:${identity.uid}`)) || [];
        sendJson(res, 200, {
          user: identity.user,
          uid: identity.uid,
          isAdmin: isAdminIdentity(identity),
          activeRooms,
          saves,
        });
        return true;
      }

      if (req.method === 'POST' && pathname === '/api/saves') {
        const identity = resolveRequestIdentity(req);
        if (!identity) throw Object.assign(new Error('ไม่พบข้อมูลตัวตนผู้ใช้งาน'), { status: 401 });
        const body = await readJsonBody(req);
        const roomCode = String(body.roomCode || '').trim().toUpperCase();
        const { room } = await getRoomAndAuth(roomCode, req, body.token);
        if (!room.game) throw Object.assign(new Error('ต้องเริ่มเกมก่อนจึงจะเซฟได้'), { status: 400 });

        const saveId = makeToken().slice(0, 12);
        const savedAt = Date.now();
        const gameType = normalizeGameType(room.gameType || room.game?.gameType);
        const roundOrYear = room.game.year || room.game.round || room.game.turnNumber || 1;
        const defaultTitle =
          gameType === 'azul'
            ? `Azul รอบที่ ${roundOrYear} — ห้อง ${room.code}`
            : gameType === 'loveletter'
              ? `Love Letter รอบที่ ${roundOrYear} — ห้อง ${room.code}`
              : gameType === 'manila'
                ? `Manila เที่ยวเรือที่ ${roundOrYear} — ห้อง ${room.code}`
                : gameType === 'shark'
                  ? `Shark รอบที่ ${roundOrYear} — ห้อง ${room.code}`
                  : gameType === 'architects'
                    ? `Architects ตาที่ ${roundOrYear} — ห้อง ${room.code}`
                    : gameType === 'seasalt'
                      ? `Sea Salt รอบที่ ${roundOrYear} — ห้อง ${room.code}`
                      : gameType === 'ttr'
                        ? `Ticket to Ride ตาที่ ${roundOrYear} — ห้อง ${room.code}`
                        : gameType === 'splendor'
                          ? `Splendor รอบที่ ${roundOrYear} — ห้อง ${room.code}`
                          : gameType === 'scout'
                            ? `SCOUT รอบที่ ${roundOrYear} — ห้อง ${room.code}`
                            : gameType === 'sixnimmt'
                              ? `6 Nimmt รอบที่ ${roundOrYear} — ห้อง ${room.code}`
                              : gameType === 'stockpile'
                                ? `Stockpile รอบที่ ${roundOrYear} — ห้อง ${room.code}`
                                : gameType === 'acquire'
                                  ? `Acquire ตาที่ ${room.game?.turnNumber || 1} — ห้อง ${room.code}`
                                  : gameType === 'chinatown'
                                    ? `Chinatown ปีที่ ${room.game?.year || 1} — ห้อง ${room.code}`
                                    : gameType === 'bohnanza'
                                      ? `Bohnanza ตาที่ ${room.game?.turnNumber || 1} — ห้อง ${room.code}`
                                      : `ปีที่ ${roundOrYear} — ห้อง ${room.code}`;
        const title = String(body.title || defaultTitle).trim().slice(0, 60);
        const saveData = {
          id: saveId,
          gameType,
          ownerUid: identity.uid,
          title,
          savedAt,
          year: roundOrYear,
          phase: room.game.phase,
          lobby: room.lobby.map(({ id, name, color, isBot, userId }) => ({
            id,
            name,
            color,
            isBot: Boolean(isBot),
            userId: userId || null,
          })),
          game: room.game,
          turnTimers: buildTurnTimerSnapshot(room),
          chat: room.chat || [],
        };
        const meta = {
          id: saveId,
          gameType,
          title,
          savedAt,
          year: roundOrYear,
          phase: room.game.phase,
          players: room.lobby.map((p) => ({ name: p.name, color: p.color, isBot: Boolean(p.isBot) })),
        };
        await roomStore.setJson(`viti:save:${saveId}`, saveData, 30 * 86400);
        const listKey = `viti:saves:${identity.uid}`;
        const existing = ((await roomStore.getJson(listKey)) || []).filter((s) => s.id !== saveId);
        const updated = [meta, ...existing];
        const removed = updated.slice(10);
        const kept = updated.slice(0, 10);
        await roomStore.setJson(listKey, kept, 90 * 86400);
        for (const old of removed) {
          await roomStore.deleteKey(`viti:save:${old.id}`);
        }
        sendJson(res, 201, { save: meta });
        return true;
      }

      const loadSaveMatch = pathname.match(/^\/api\/saves\/([A-Za-z0-9_-]+)\/load$/);
      if (req.method === 'POST' && loadSaveMatch) {
        const identity = resolveRequestIdentity(req);
        if (!identity) throw Object.assign(new Error('ไม่พบข้อมูลตัวตนผู้ใช้งาน'), { status: 401 });
        const saveId = loadSaveMatch[1];
        const save = await roomStore.getJson(`viti:save:${saveId}`);
        if (!save) throw Object.assign(new Error('ไม่พบไฟล์เซฟนี้ (อาจหมดอายุหรือถูกลบแล้ว)'), { status: 404 });
        if (save.ownerUid !== identity.uid) throw Object.assign(new Error('ไม่มีสิทธิ์โหลดไฟล์เซฟนี้'), { status: 403 });

        const code = await generateRoomCode(roomStore);
        const rebuiltLobby = save.lobby.map((p) => ({
          id: p.id,
          name: p.name,
          color: p.color,
          isBot: Boolean(p.isBot),
          userId: p.userId || null,
          token: p.isBot ? undefined : makeToken(),
          claimed: Boolean(p.isBot),
        }));
        const loaderSeat =
          rebuiltLobby.find((p) => !p.isBot && p.userId === identity.uid) ||
          rebuiltLobby.find((p) => !p.isBot);
        if (!loaderSeat) throw Object.assign(new Error('ไม่พบที่นั่งผู้เล่นในไฟล์เซฟ'), { status: 400 });
        loaderSeat.claimed = true;
        loaderSeat.userId = identity.uid;

        const now = Date.now();
        const room = {
          code,
          gameType: normalizeGameType(save.gameType || save.game?.gameType),
          hostId: loaderSeat.id,
          lobby: rebuiltLobby,
          spectators: [],
          game: save.game,
          chat: save.chat || [],
          kickedTokens: [],
          fromSave: true,
          createdAt: now,
          lastActivityAt: now,
          version: 1,
        };
        initTurnTimers(room, now, save.turnTimers?.totalsMs || null);
        if (serverless) runBotsSync(room);
        await roomStore.set(code, room);
        scheduleBots(room);
        sendJson(res, 201, {
          code,
          playerId: loaderSeat.id,
          token: loaderSeat.token,
          version: room.version,
          snapshot: buildSnapshot(room, loaderSeat.id),
        });
        return true;
      }

      const delSaveMatch = pathname.match(/^\/api\/saves\/([A-Za-z0-9_-]+)$/);
      if (req.method === 'DELETE' && delSaveMatch) {
        const identity = resolveRequestIdentity(req);
        if (!identity) throw Object.assign(new Error('ไม่พบข้อมูลตัวตนผู้ใช้งาน'), { status: 401 });
        const saveId = delSaveMatch[1];
        const listKey = `viti:saves:${identity.uid}`;
        const existing = (await roomStore.getJson(listKey)) || [];
        await roomStore.setJson(
          listKey,
          existing.filter((s) => s.id !== saveId),
          90 * 86400
        );
        await roomStore.deleteKey(`viti:save:${saveId}`);
        sendJson(res, 200, { ok: true });
        return true;
      }

      if (req.method === 'GET' && pathname === '/api/rooms') {
        const all = await listActiveRooms();
        const summaries = all
          .map((r) => {
            const host = r.lobby?.find((p) => p.id === r.hostId) || r.lobby?.[0];
            const openSeats = r.fromSave
              ? (r.lobby || [])
                  .filter((p) => !p.isBot && !p.claimed)
                  .map((p) => ({ id: p.id, name: p.name, color: p.color }))
              : [];
            const lastActivityAt = getRoomLastActivity(r);
            const gameType = normalizeGameType(r.gameType || r.game?.gameType);
            const engine = getGameEngine(gameType);
            return {
              code: r.code,
              gameType,
              hostName: host?.name || 'Host',
              hostColor: host?.color || 'red',
              playerCount: r.lobby?.length || 0,
              maxPlayers: engine.maxPlayers,
              spectatorCount: (r.spectators || []).length,
              maxSpectators: MAX_SPECTATORS,
              allowSpectate: true,
              started: Boolean(r.game),
              fromSave: Boolean(r.fromSave),
              openSeats,
              createdAt: r.createdAt || 0,
              lastActivityAt,
              idleTimeoutMs,
            };
          })
          .sort((a, b) => {
            const joinableA = (!a.started && a.playerCount < a.maxPlayers) || a.openSeats.length > 0 ? 0 : 1;
            const joinableB = (!b.started && b.playerCount < b.maxPlayers) || b.openSeats.length > 0 ? 0 : 1;
            if (joinableA !== joinableB) return joinableA - joinableB;
            return b.createdAt - a.createdAt;
          });
        sendJson(res, 200, { rooms: summaries });
        return true;
      }

      if (req.method === 'POST' && pathname === '/api/rooms') {
        const body = await readJsonBody(req);
        const identity = resolveRequestIdentity(req);
        const gameType = normalizeGameType(body.gameType);
        const { cleanName, color } = validatePlayerDetails(body.name, body.color, []);
        const code = await generateRoomCode(roomStore);
        const playerId = `p_${makeToken().slice(0, 8)}`;
        const token = makeToken();
        const now = Date.now();
        const room = {
          code,
          gameType,
          gameOptions: sanitizeGameOptions(gameType, body.gameOptions),
          hostId: playerId,
          lobby: [{ id: playerId, name: cleanName, color, isBot: false, token, userId: identity?.uid || null, claimed: true }],
          spectators: [],
          game: null,
          chat: [],
          kickedTokens: [],
          createdAt: now,
          lastActivityAt: now,
          version: 1,
        };
        await roomStore.set(code, room);
        sendJson(res, 201, {
          code,
          playerId,
          token,
          viewerRole: 'player',
          version: room.version,
          snapshot: buildSnapshot(room, playerId),
        });
        return true;
      }

      const match = pathname.match(/^\/api\/rooms\/([A-Za-z0-9]+)\/(join|spectate|rejoin|bot|kick|leave|options|start|action|chat|restart|close|events|state)$/);
      if (match) {
        const [, rawCode, endpoint] = match;
        const code = rawCode.toUpperCase();

        if (req.method === 'GET' && endpoint === 'state') {
          const queryToken = url.searchParams.get('token') || '';
          const { room, member } = await getRoomAndAuth(code, req, queryToken, { allowSpectator: true });
          const since = url.searchParams.get('since');
          const sinceNum = since !== null && since !== '' ? Number(since) : NaN;
          if (Number.isFinite(sinceNum) && (room.version || 0) <= sinceNum) {
            sendJson(res, 200, { unchanged: true, version: room.version || 0 });
          } else {
            sendJson(res, 200, {
              unchanged: false,
              version: room.version || 0,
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
          const { room, member } = await getRoomAndAuth(code, req, queryToken, { allowSpectator: true });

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
          const body = await readJsonBody(req);
          const identity = resolveRequestIdentity(req);
          const { room, result: joined } = await mutateRoom(code, (r) => {
            if (r.game) {
              if (!r.fromSave) {
                throw Object.assign(new Error('เกมในห้องนี้เริ่มเล่นไปแล้ว'), { status: 400 });
              }
              const cleanJoinName = String(body.name || '').trim().toLowerCase();
              const unclaimed = r.lobby.filter((p) => !p.isBot && !p.claimed);
              const seat =
                (body.seatPlayerId ? unclaimed.find((p) => p.id === body.seatPlayerId) : null) ||
                (identity?.uid ? unclaimed.find((p) => p.userId === identity.uid) : null) ||
                (cleanJoinName ? unclaimed.find((p) => p.name.toLowerCase() === cleanJoinName) : null) ||
                (unclaimed.length === 1 ? unclaimed[0] : null);
              if (!seat) {
                throw Object.assign(new Error('ไม่พบที่นั่งว่างตรงกับชื่อหรือบัญชีนี้ในเกมที่โหลดมา'), { status: 400 });
              }
              const token = makeToken();
              seat.token = token;
              seat.claimed = true;
              if (identity?.uid) seat.userId = identity.uid;
              return { result: { playerId: seat.id, token } };
            }

            const engine = getGameEngine(r.gameType || r.game?.gameType);
            if (r.lobby.length >= engine.maxPlayers) {
              throw Object.assign(new Error(`ห้องเต็มแล้ว (สูงสุด ${engine.maxPlayers} คน)`), { status: 400 });
            }

            const { cleanName, color } = validatePlayerDetails(body.name, body.color, r.lobby);
            const playerId = `p_${makeToken().slice(0, 8)}`;
            const token = makeToken();
            r.lobby.push({ id: playerId, name: cleanName, color, isBot: false, token, userId: identity?.uid || null, claimed: true });
            return { result: { playerId, token } };
          });
          broadcastRoom(room);
          sendJson(res, 200, {
            code,
            playerId: joined.playerId,
            token: joined.token,
            version: room.version,
            snapshot: buildSnapshot(room, joined.playerId),
          });
          return true;
        }

        if (req.method === 'POST' && endpoint === 'spectate') {
          const body = await readJsonBody(req);
          const identity = resolveRequestIdentity(req);
          const { room, result: joined } = await mutateRoom(code, (r) => {
            if (!Array.isArray(r.spectators)) r.spectators = [];
            const rawName = String(body.name || identity?.user?.name || '').trim().slice(0, 20);
            const existingByUid = identity?.uid ? r.spectators.find((s) => s.userId && s.userId === identity.uid) : null;
            if (existingByUid) {
              if (rawName) existingByUid.name = rawName;
              return { result: { playerId: existingByUid.id, token: existingByUid.token } };
            }
            if (r.spectators.length >= MAX_SPECTATORS) {
              throw Object.assign(new Error(`ผู้เข้าชมในห้องเต็มแล้ว (สูงสุด ${MAX_SPECTATORS} คน)`), { status: 400 });
            }
            const usedNames = new Set([
              ...(r.lobby || []).map((p) => p.name.toLowerCase()),
              ...r.spectators.map((s) => s.name.toLowerCase()),
            ]);
            let cleanName = rawName || `ผู้เข้าชม ${r.spectators.length + 1}`;
            if (usedNames.has(cleanName.toLowerCase())) {
              let suffix = 2;
              const base = cleanName.slice(0, 16);
              while (usedNames.has(`${base} (${suffix})`.toLowerCase()) && suffix < 99) suffix += 1;
              cleanName = `${base} (${suffix})`.slice(0, 20);
            }
            const specId = `spec_${makeToken().slice(0, 8)}`;
            const token = makeToken();
            r.spectators.push({
              id: specId,
              name: cleanName,
              token,
              userId: identity?.uid || null,
              joinedAt: Date.now(),
            });
            return { result: { playerId: specId, token } };
          });
          broadcastRoom(room);
          sendJson(res, 200, {
            code,
            playerId: joined.playerId,
            token: joined.token,
            viewerRole: 'spectator',
            version: room.version,
            snapshot: buildSnapshot(room, joined.playerId),
          });
          return true;
        }

        if (req.method === 'POST' && endpoint === 'rejoin') {
          const body = await readJsonBody(req);
          const identity = resolveRequestIdentity(req);
          const header = req.headers.authorization || '';
          const reqToken = header.startsWith('Bearer ') ? header.slice(7) : (body.token || '');
          const { room, result: member, saved } = await mutateRoom(code, (r) => {
            if (reqToken && r.kickedTokens?.includes(reqToken)) {
              throw Object.assign(new Error('คุณถูกหัวหน้าห้องเตะออกจากห้อง'), { status: 403, kicked: true });
            }
            const m =
              (identity?.uid ? r.lobby.find((p) => !p.isBot && p.userId === identity.uid) : null) ||
              (reqToken ? r.lobby.find((p) => !p.isBot && p.token === reqToken) : null);
            if (m) {
              if (m.claimed) {
                return { skipSave: true, result: { id: m.id, token: m.token, role: 'player' } };
              }
              m.claimed = true;
              return { result: { id: m.id, token: m.token, role: 'player' } };
            }
            const spec =
              (reqToken ? (r.spectators || []).find((s) => s.token === reqToken) : null) ||
              (body.asSpectator && identity?.uid ? (r.spectators || []).find((s) => s.userId === identity.uid) : null);
            if (spec) {
              return { skipSave: true, result: { id: spec.id, token: spec.token, role: 'spectator' } };
            }
            throw Object.assign(new Error('ไม่พบที่นั่งของคุณในห้องนี้'), { status: 403 });
          });
          if (saved) broadcastRoom(room);
          sendJson(res, 200, {
            code: room.code,
            playerId: member.id,
            token: member.token,
            viewerRole: member.role,
            version: room.version,
            snapshot: buildSnapshot(room, member.id),
          });
          return true;
        }

        if (req.method === 'POST') {
          const body = await readJsonBody(req);

          if (endpoint === 'bot') {
            const { room, result: memberId } = await mutateRoom(code, (r) => {
              const member = authenticateMember(r, req, body.token);
              const engine = getGameEngine(r.gameType || r.game?.gameType);
              if (r.hostId !== member.id) throw Object.assign(new Error('เฉพาะหัวหน้าห้องเท่านั้น'), { status: 403 });
              if (r.game) throw Object.assign(new Error('เกมเริ่มไปแล้ว'), { status: 400 });
              if (body.removeId) {
                r.lobby = r.lobby.filter((p) => !(p.isBot && p.id === body.removeId));
              } else {
                if (r.lobby.length >= engine.maxPlayers) {
                  throw Object.assign(new Error(`ห้องเต็มแล้ว (สูงสุด ${engine.maxPlayers} คน)`), { status: 400 });
                }
                const freeColor = PLAYER_COLORS.find((c) => !r.lobby.some((p) => p.color === c.id))?.id;
                r.lobby.push({
                  id: `bot_${makeToken().slice(0, 6)}`,
                  name: pickRandomBotName(r.lobby),
                  color: freeColor,
                  isBot: true,
                });
              }
              return { result: member.id };
            });
            broadcastRoom(room);
            sendJson(res, 200, { ok: true, version: room.version, snapshot: buildSnapshot(room, memberId) });
            return true;
          }

          if (endpoint === 'options') {
            const { room, result: memberId } = await mutateRoom(code, (r) => {
              const member = authenticateMember(r, req, body.token);
              if (r.hostId !== member.id) throw Object.assign(new Error('เฉพาะหัวหน้าห้องเท่านั้น'), { status: 403 });
              if (r.game) throw Object.assign(new Error('เกมเริ่มไปแล้ว'), { status: 400 });
              r.gameOptions = sanitizeGameOptions(r.gameType, body.gameOptions || body);
              return { result: member.id };
            });
            broadcastRoom(room);
            sendJson(res, 200, { ok: true, version: room.version, snapshot: buildSnapshot(room, memberId) });
            return true;
          }

          if (endpoint === 'start') {
            const { room, result: memberId } = await mutateRoom(code, (r) => {
              const member = authenticateMember(r, req, body.token);
              const engine = getGameEngine(r.gameType || r.game?.gameType);
              if (r.hostId !== member.id) throw Object.assign(new Error('เฉพาะหัวหน้าห้องเท่านั้นที่เริ่มเกมได้'), { status: 403 });
              if (r.game) throw Object.assign(new Error('เกมเริ่มไปแล้ว'), { status: 400 });
              r.game = engine.createGame(r.lobby, r.gameOptions || {});
              initTurnTimers(r);
              if (serverless) runBotsSync(r);
              return { result: member.id };
            });
            broadcastRoom(room);
            scheduleBots(room);
            sendJson(res, 200, { ok: true, version: room.version, snapshot: buildSnapshot(room, memberId) });
            return true;
          }

          if (endpoint === 'action') {
            const { room, result: memberId } = await mutateRoom(code, (r) => {
              const member = authenticateMember(r, req, body.token);
              const engine = getGameEngine(r.gameType || r.game?.gameType);
              if (!r.game) throw Object.assign(new Error('เกมยังไม่เริ่ม'), { status: 400 });
              const now = Date.now();
              commitTurnTimers(r, now);
              engine.applyAction(r.game, member.id, body.action || {});
              refreshTurnTimers(r, now);
              if (serverless) runBotsSync(r);
              return { result: member.id };
            });
            broadcastRoom(room);
            scheduleBots(room);
            sendJson(res, 200, { ok: true, version: room.version, snapshot: buildSnapshot(room, memberId) });
            return true;
          }

          if (endpoint === 'chat') {
            const text = String(body.text || '').trim().slice(0, 200);
            if (!text) throw Object.assign(new Error('ข้อความว่างเปล่า'), { status: 400 });
            const { room, result: memberId } = await mutateRoom(code, (r) => {
              const member = authenticateMember(r, req, body.token, { allowSpectator: true });
              r.chat.push({
                id: makeToken().slice(0, 8),
                senderId: member.id,
                name: member.name,
                color: member.role === 'spectator' ? 'spectator' : member.color,
                isSpectator: member.role === 'spectator',
                text,
                ts: Date.now(),
              });
              if (r.chat.length > 50) r.chat.shift();
              return { result: member.id };
            });
            broadcastRoom(room);
            sendJson(res, 200, { ok: true, version: room.version, snapshot: buildSnapshot(room, memberId) });
            return true;
          }

          if (endpoint === 'kick') {
            const { room, result } = await mutateRoom(code, (r) => {
              const member = authenticateMember(r, req, body.token);
              if (r.hostId !== member.id) throw Object.assign(new Error('เฉพาะหัวหน้าห้องเท่านั้น'), { status: 403 });
              if (r.game) throw Object.assign(new Error('ไม่สามารถเตะผู้เล่นหลังเริ่มเกมได้'), { status: 400 });
              const targetId = String(body.targetId || '');
              if (!targetId || targetId === r.hostId) throw Object.assign(new Error('ไม่สามารถเตะตัวเองได้'), { status: 400 });
              const target = r.lobby.find((p) => p.id === targetId);
              if (!target) throw Object.assign(new Error('ไม่พบผู้เล่นในห้อง'), { status: 404 });
              r.lobby = r.lobby.filter((p) => p.id !== targetId);
              if (target.token) {
                r.kickedTokens = [...(r.kickedTokens || []), target.token].slice(-20);
              }
              return { result: { memberId: member.id, targetId: target.id } };
            });
            if (!serverless) {
              const clients = liveClients.get(code);
              if (clients) {
                for (const c of [...clients]) {
                  if (c.playerId === result.targetId && !c.res.writableEnded) {
                    c.res.write(`event: kicked\ndata: ${JSON.stringify({ message: 'คุณถูกหัวหน้าห้องเตะออกจากห้อง' })}\n\n`);
                    c.res.end();
                    clients.delete(c);
                  }
                }
              }
            }
            broadcastRoom(room);
            sendJson(res, 200, { ok: true, version: room.version, snapshot: buildSnapshot(room, result.memberId) });
            return true;
          }

          if (endpoint === 'leave') {
            const { room, deleted, result: leaveInfo } = await mutateRoom(code, (r) => {
              const member = authenticateMember(r, req, body.token, { allowSpectator: true });
              if (member.role === 'spectator') {
                r.spectators = (r.spectators || []).filter((s) => s.id !== member.id);
                return { result: { memberId: member.id, role: 'spectator' } };
              }
              if (r.game) throw Object.assign(new Error('เกมเริ่มไปแล้ว'), { status: 400 });
              r.lobby = r.lobby.filter((p) => p.id !== member.id);
              const remainingHumans = r.lobby.filter((p) => !p.isBot);
              if (remainingHumans.length === 0) {
                return { deleteRoom: true, result: { memberId: member.id, role: 'player' } };
              }
              if (r.hostId === member.id) {
                r.hostId = remainingHumans[0].id;
              }
              return { result: { memberId: member.id, role: 'player' } };
            });
            if (deleted) {
              disconnectRoomClients(code);
              sendJson(res, 200, { ok: true });
              return true;
            }
            if (!serverless && leaveInfo?.memberId) {
              const clients = liveClients.get(code);
              if (clients) {
                for (const c of [...clients]) {
                  if (c.playerId === leaveInfo.memberId && !c.res.writableEnded) {
                    c.res.end();
                    clients.delete(c);
                  }
                }
              }
            }
            broadcastRoom(room);
            sendJson(res, 200, { ok: true });
            return true;
          }

          if (endpoint === 'restart') {
            clearBotTimer(code);
            const { room, result: memberId } = await mutateRoom(code, (r) => {
              const member = authenticateMember(r, req, body.token);
              const engine = getGameEngine(r.gameType || r.game?.gameType);
              if (r.hostId !== member.id) throw Object.assign(new Error('เฉพาะหัวหน้าห้องเท่านั้น'), { status: 403 });
              r.game = body.mode === 'rematch' ? engine.createGame(r.lobby, r.gameOptions || {}) : null;
              if (r.game) initTurnTimers(r);
              else r.turnTimers = null;
              if (serverless && r.game) runBotsSync(r);
              return { result: member.id };
            });
            clearBotTimer(code);
            broadcastRoom(room);
            if (room.game) scheduleBots(room);
            sendJson(res, 200, { ok: true, version: room.version, snapshot: buildSnapshot(room, memberId) });
            return true;
          }

          if (endpoint === 'close') {
            const identity = resolveRequestIdentity(req);
            if (!isAdminIdentity(identity)) {
              throw Object.assign(new Error('เฉพาะแอดมินเท่านั้นที่ปิดห้องได้'), { status: 403 });
            }
            const room = await roomStore.get(code);
            if (!room) throw Object.assign(new Error('ไม่พบห้องนี้'), { status: 404 });
            await closeRoomInternal(code, 'ห้องนี้ถูกปิดโดยผู้ดูแลระบบ');
            sendJson(res, 200, { ok: true, code });
            return true;
          }
        }
      }

      sendJson(res, 404, { error: 'Not Found' });
      return true;
    } catch (err) {
      const status = err.status || 400;
      sendJson(res, status, {
        error: err.message || 'เกิดข้อผิดพลาด',
        ...(err.kicked ? { kicked: true } : {}),
        ...(err.expired ? { expired: true } : {}),
      });
      return true;
    }
  }

  handler.close = () => {
    closed = true;
    if (idleSweepTimer) clearInterval(idleSweepTimer);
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

export function createAppServer({
  botDelayMs = 450,
  serverless = false,
  store,
  googleClientId,
  authSecret,
  verifyGoogleToken,
  adminEmails,
  roomIdleTimeoutMs,
} = {}) {
  const apiHandler = createApiHandler({
    botDelayMs,
    serverless,
    store,
    googleClientId,
    authSecret,
    verifyGoogleToken,
    adminEmails,
    roomIdleTimeoutMs,
  });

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
  loadLocalEnv();
  const port = Number(process.env.PORT) || 3000;
  const localStore = createMemoryStore({ persistPath: path.join(__dirname, '.viticulture-data.json') });
  const server = createAppServer({ store: localStore });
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
