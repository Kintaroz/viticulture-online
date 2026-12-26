import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ARCH_CHARACTERS,
  ARCH_LOCATIONS,
  computeArchitectsBotAction,
  getArchitectsCurrentPlayer,
} from '../architects.js';
import { createAppServer, createMemoryStore } from '../server.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const RECORDINGS_DIR = path.join(ROOT_DIR, 'recordings');
const VIDEO_PATH = path.join(RECORDINGS_DIR, 'architects-3bots-demo.mp4');
const LOG_PATH = path.join(RECORDINGS_DIR, 'architects-3bots-log.md');

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];

function findBrowserExe() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('ไม่พบ Chrome หรือ Edge สำหรับบันทึกวิดีโอ');
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const port = srv.address().port;
      srv.close(() => resolve(port));
    });
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function apiJson(baseUrl, method, urlPath, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`${method} ${urlPath} -> ${res.status}: ${data.error || JSON.stringify(data)}`);
  return data;
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.seq = 0;
    this.pending = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }

  async call(method, params = {}) {
    await this.ready;
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    try {
      this.ws.close();
    } catch {}
  }
}

function describeBotStep(game, actor, action) {
  const t = action.type;
  if (t === 'draft_pick') {
    const c = actor.draftHand?.find((x) => x.id === action.cardId);
    return `ดราฟต์เก็บการ์ดสิ่งก่อสร้าง "${c?.name || action.cardId}" (${c?.vp || 0} VP)`;
  }
  if (t === 'place_worker') {
    const lm = ARCH_LOCATIONS[action.locationId];
    return `วางคนงานที่ ${lm?.name || action.locationId}${action.slotIndex !== undefined ? ` (ช่อง ${action.slotIndex + 1})` : ''}`;
  }
  if (t === 'resolve_mines') return action.choice === 'gold' ? 'เลือกขุดทองคำในเหมืองแร่' : 'เลือกขุดดินเหนียวในเหมืองแร่';
  if (t === 'resolve_storehouse') {
    if (action.mode === 'virtue') return 'แลกวัตถุดิบ 2 ชิ้น → +1 คุณธรรม';
    if (action.mode === 'marble_basic') return 'แลก 3 ไม้/หิน → +1 หินอ่อน';
    return 'แลก 1 ทอง → +1 หินอ่อน';
  }
  if (t === 'resolve_workshop') {
    if (action.mode === 'draw_buildings') return 'จั่วการ์ดสิ่งก่อสร้างที่โรงช่าง';
    const app = game.workshopDisplay?.[action.slotIndex]?.card;
    return `จ้างลูกมือ "${app?.name || '?'}" จากโรงช่าง`;
  }
  if (t === 'resolve_town_centre') {
    const tgt = game.players.find((p) => p.id === action.targetPlayerId);
    const lm = ARCH_LOCATIONS[action.locationId];
    return `จับกุมคนงานของ ${tgt?.name || '?'} ที่ ${lm?.name || action.locationId}`;
  }
  if (t === 'resolve_guardhouse') {
    if (action.mode === 'imprison_captured') return 'ส่งเชลยทั้งหมดเข้าคุกรับเงินรางวัล';
    if (action.mode === 'release_own_prison') return 'ปล่อยคนงานตัวเองออกจากคุกฟรี';
    if (action.mode === 'pay_debt') return 'ชำระหนี้ 1 ใบ (+1 คุณธรรม)';
    return 'ไถ่คนงานคืนจากคู่แข่ง';
  }
  if (t === 'resolve_black_market_slot2') {
    if (action.mode === 'hire_free') {
      const app = game.workshopDisplay?.[action.slotIndex]?.card;
      return `ตลาดมืดช่อง 2: จ้างลูกมือฟรี "${app?.name || '?'}"`;
    }
    return 'ตลาดมืดช่อง 2: เปิดดู 5 ใบและเก็บสิ่งก่อสร้าง 1 ใบ';
  }
  if (t === 'resolve_guildhall') {
    if (action.mode === 'build') {
      const b = actor.hand?.find((x) => x.id === action.cardId);
      return `หอสมาคม: ก่อสร้าง "${b?.name || action.cardId}" (+${b?.vp || 0} VP)`;
    }
    return `หอสมาคม: ร่วมสร้างมหาวิหารขึ้นชั้น ${(actor.cathedralLevel || 0) + 1}`;
  }
  if (t === 'discard_hand') return `ทิ้งการ์ดส่วนเกิน ${action.cardIds?.length || 1} ใบ`;
  if (t === 'discard_apprentice') return 'ปลดลูกมือส่วนเกิน 1 คน';
  if (t === 'end_subaction') return 'เสร็จสิ้นแอ็กชันสถานที่';
  if (t === 'emergency_recall') return 'เรียกคนงานฉุกเฉินกลับคลัง';
  return t;
}

async function main() {
  fs.mkdirSync(RECORDINGS_DIR, { recursive: true });
  const browserExe = findBrowserExe();
  const cdpPort = await getFreePort();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arch-demo-chrome-'));

  const store = createMemoryStore();
  const server = createAppServer({ store, botDelayMs: 60000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const serverPort = server.address().port;
  const baseUrl = `http://127.0.0.1:${serverPort}`;

  let chromeProc = null;
  let cdp = null;
  let ffmpegProc = null;

  try {
    // 1. Setup 3-bot room (Side B for distinct characters & rich strategies!)
    const botConfigs = [
      { name: 'โซเฟีย (บอท 1)', color: 'blue' },
      { name: 'มาร์โก (บอท 2)', color: 'red' },
      { name: 'เอเลนา (บอท 3)', color: 'green' },
    ];
    const seats = [];
    const created = await apiJson(baseUrl, 'POST', '/api/rooms', {
      name: botConfigs[0].name,
      color: botConfigs[0].color,
      gameType: 'architects',
      gameOptions: { boardSide: 'B', bgaTweaks: false, botDifficulty: 'hard' },
    });
    const roomCode = created.code;
    seats.push({ id: created.playerId, name: botConfigs[0].name, token: created.token });

    for (let i = 1; i < botConfigs.length; i++) {
      const joined = await apiJson(baseUrl, 'POST', `/api/rooms/${roomCode}/join`, {
        name: botConfigs[i].name,
        color: botConfigs[i].color,
      });
      seats.push({ id: joined.playerId, name: botConfigs[i].name, token: joined.token });
    }
    const tokenById = Object.fromEntries(seats.map((s) => [s.id, s.token]));

    await apiJson(baseUrl, 'POST', `/api/rooms/${roomCode}/start`, {}, seats[0].token);

    // 2. Launch headless Chrome watching as Spectator
    const spectateUrl = `${baseUrl}/?room=${roomCode}&spectate=1`;
    chromeProc = spawn(
      browserExe,
      [
        '--headless=new',
        `--remote-debugging-port=${cdpPort}`,
        `--user-data-dir=${userDataDir}`,
        '--window-size=1440,900',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        spectateUrl,
      ],
      { stdio: 'ignore' }
    );

    let wsUrl = null;
    for (let i = 0; i < 40; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
        const list = await res.json();
        const target = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (target) {
          wsUrl = target.webSocketDebuggerUrl;
          break;
        }
      } catch {}
      await sleep(250);
    }
    if (!wsUrl) throw new Error('ไม่สามารถเชื่อมต่อ Chrome CDP ได้');

    cdp = new CdpClient(wsUrl);
    await cdp.call('Page.enable');
    await cdp.call('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // Wait for page & SSE spectator UI to render
    await sleep(2600);

    // 3. Start ffmpeg encoding pipeline (5 FPS capture -> smooth 25 FPS MP4)
    ffmpegProc = spawn(
      'ffmpeg',
      [
        '-y',
        '-f',
        'image2pipe',
        '-vcodec',
        'mjpeg',
        '-framerate',
        '5',
        '-i',
        '-',
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-r',
        '25',
        '-preset',
        'veryfast',
        '-crf',
        '22',
        '-movflags',
        '+faststart',
        VIDEO_PATH,
      ],
      { stdio: ['pipe', 'ignore', 'pipe'] }
    );
    let ffmpegErr = '';
    ffmpegProc.stderr.on('data', (d) => {
      ffmpegErr += d.toString();
    });

    let recordingActive = true;
    let captureInFlight = false;
    let framesCaptured = 0;
    const captureTimer = setInterval(async () => {
      if (!recordingActive || captureInFlight) return;
      captureInFlight = true;
      try {
        const shot = await cdp.call('Page.captureScreenshot', { format: 'jpeg', quality: 84 });
        if (recordingActive && shot?.data && ffmpegProc.stdin.writable) {
          ffmpegProc.stdin.write(Buffer.from(shot.data, 'base64'));
          framesCaptured += 1;
        }
      } catch {}
      captureInFlight = false;
    }, 200);

    // 4. Drive the 3 AI bots with human-readable delays and capture full move log
    const moveRecords = [];
    let sentIntroChat = false;
    let sentMidChat = false;
    let sentFinalChat = false;
    let steps = 0;

    while (steps < 900) {
      const room = await store.get(roomCode);
      const game = room?.game;
      if (!game || game.phase === 'gameover') break;

      if (!sentIntroChat && game.phase === 'playing') {
        sentIntroChat = true;
        const p0 = game.players[0];
        await apiJson(
          baseUrl,
          'POST',
          `/api/rooms/${roomCode}/chat`,
          { text: `สวัสดีเพื่อนๆ! ฉันเล่นเป็น ${ARCH_CHARACTERS[p0.characterId]?.name || ''} ลุยกันเลย!` },
          tokenById[p0.id]
        );
        await sleep(1600);
      }

      if (!sentMidChat && game.turnNumber >= 12 && game.players.length >= 2) {
        sentMidChat = true;
        const p1 = game.players[1];
        await apiJson(
          baseUrl,
          'POST',
          `/api/rooms/${roomCode}/chat`,
          { text: 'ระวังตลาดมืดเต็ม 3 ช่องนะ ใครมีคนงานในคุกเยอะมีลุ้นรับหนี้!' },
          tokenById[p1.id]
        );
        await sleep(1500);
      }

      if (!sentFinalChat && game.finalRoundTriggered && game.players.length >= 3) {
        sentFinalChat = true;
        const p2 = game.players[2];
        await apiJson(
          baseUrl,
          'POST',
          `/api/rooms/${roomCode}/chat`,
          { text: 'หอสมาคมเต็มแล้ว รอบสุดท้ายทุกคนจัดเต็มเลย!' },
          tokenById[p2.id]
        );
        await sleep(1500);
      }

      const cur = getArchitectsCurrentPlayer(game);
      if (!cur) break;
      const action = computeArchitectsBotAction(game, cur.id);
      if (!action) break;

      const summary = describeBotStep(game, cur, action);
      const beforeTurn = game.turnNumber;
      const beforePhase = game.phase;
      const charName = ARCH_CHARACTERS[cur.characterId]?.name || cur.characterId;

      const res = await apiJson(
        baseUrl,
        'POST',
        `/api/rooms/${roomCode}/action`,
        { action },
        tokenById[cur.id]
      );
      const nextGame = res.snapshot.game;
      const updatedActor = nextGame.players.find((p) => p.id === cur.id);

      moveRecords.push({
        step: steps + 1,
        turn: beforeTurn,
        phase: beforePhase,
        actor: cur.name,
        character: charName,
        summary,
        virtue: updatedActor?.virtue ?? cur.virtue,
        silver: updatedActor?.silver ?? cur.silver,
        vp: updatedActor?.vp ?? cur.vp,
        guild: `${nextGame.guildhall.slots.length}/${nextGame.guildhall.totalSlots}`,
      });

      steps += 1;
      let pauseMs = 1100;
      if (action.type === 'draft_pick') pauseMs = 550;
      else if (action.type === 'place_worker') {
        pauseMs = ['guildhall', 'black_market', 'town_centre', 'tax_stand'].includes(action.locationId) ? 1850 : 1450;
      }
      if (['black_market_reset', 'cathedral', 'build', 'final_round_triggered'].includes(nextGame.lastEvent?.kind)) {
        pauseMs += 650;
      }
      await sleep(pauseMs);
    }

    // Hold 6 seconds on Final Scoreboard Modal
    await sleep(6000);
    recordingActive = false;
    clearInterval(captureTimer);
    while (captureInFlight) await sleep(50);

    ffmpegProc.stdin.end();
    const exitCode = await new Promise((resolve) => ffmpegProc.on('close', resolve));
    if (exitCode !== 0) {
      throw new Error(`ffmpeg exited with code ${exitCode}: ${ffmpegErr}`);
    }

    // 5. Write complete move log & match summary markdown
    const finalRoom = await store.get(roomCode);
    const finalGame = finalRoom.game;
    const winners = new Set(finalGame.winnerIds || []);
    const scoreRows = finalGame.finalScores || [];

    const mdLines = [
      '# บันทึกการเล่นจำลองบอท 3 คน — Architects of the West Kingdom (Side B)',
      '',
      `- **ห้องเล่น:** \`${roomCode}\` (Side B — ตัวละครพิเศษ)`,
      `- **จำนวนเทิร์นรวม:** ${finalGame.turnNumber} เทิร์น (${steps} แอ็กชันย่อย)`,
      `- **เงื่อนไขจบเกม:** หอสมาคมช่างเต็ม ${finalGame.guildhall.slots.length}/${finalGame.guildhall.totalSlots} ช่อง + จบรอบสุดท้ายครบทุกคน`,
      `- **จำนวนเฟรมวิดีโอที่บันทึก:** ${framesCaptured} เฟรม (25 FPS output)`,
      '',
      '## 1. สรุปคะแนนและผลงานบอททั้ง 3 คน',
      '',
      '| อันดับ | ผู้เล่น | ตัวละคร | สิ่งก่อสร้าง | มหาวิหาร | คุณธรรม | ทอง+หินอ่อน | เงิน/10 | หนี้ | คุก | คะแนนรวม |',
      '| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |',
    ];

    scoreRows.forEach((r, idx) => {
      const charName = ARCH_CHARACTERS[r.characterId]?.name || r.characterId;
      const crown = winners.has(r.playerId) ? '👑 ' : '';
      mdLines.push(
        `| ${idx + 1} | ${crown}${r.name} | ${charName} | ${r.buildingsVp} | ${r.cathedralVp} | ${r.virtueVp >= 0 ? `+${r.virtueVp}` : r.virtueVp} | +${r.goldMarbleVp} | +${r.silverVp} | ${r.debtPenalty} | ${r.prisonPenalty} | **${r.totalVp}** |`
      );
    });

    mdLines.push('', '## 2. สรุปสไตล์การเล่นและสิ่งที่แต่ละคนทำ', '');
    for (const r of scoreRows) {
      const pl = finalGame.players.find((p) => p.id === r.playerId);
      const charName = ARCH_CHARACTERS[r.characterId]?.name || r.characterId;
      const builtNames = (pl?.builtBuildings || []).map((b) => `${b.name} (+${b.vp} VP)`).join(', ') || 'ไม่มี';
      const appNames = (pl?.apprentices || []).map((a) => a.name).join(', ') || 'ไม่มี';
      mdLines.push(`### ${winners.has(r.playerId) ? '👑 ' : ''}${r.name} — ${charName} (**${r.totalVp} VP**)`);
      mdLines.push(`- **ลูกมือที่จ้าง (${pl?.apprentices?.length || 0} คน):** ${appNames}`);
      mdLines.push(`- **สิ่งก่อสร้างที่สร้างเสร็จ (${pl?.builtBuildings?.length || 0} หลัง):** ${builtNames}`);
      mdLines.push(`- **มหาวิหาร:** ขึ้นถึงชั้น ${pl?.cathedralLevel || 0} (${r.cathedralVp} VP)`);
      mdLines.push(`- **สถานะจบเกม:** คุณธรรม ${pl?.virtue}/14, เงิน ${pl?.silver} เหรียญ, หนี้ค้าง ${pl?.unpaidDebts} ใบ (ชำระแล้ว ${pl?.paidDebts} ใบ), คนงานในคุก ${finalGame.prison?.[pl.id] || 0} ตัว`);
      mdLines.push('');
    }

    mdLines.push('## 3. ล็อกการเดินเกมเรียงตามลำดับ (Move-by-Move Log)', '');
    mdLines.push('| ลำดับ | เทิร์น | ผู้เล่น | รายละเอียดการเดิน | คุณธรรม | เงิน | หอสมาคม | VP สด |');
    mdLines.push('| :---: | :---: | :--- | :--- | :---: | :---: | :---: | :---: |');
    for (const m of moveRecords) {
      mdLines.push(
        `| ${m.step} | ${m.phase === 'draft_buildings' ? 'Draft' : `T${m.turn}`} | ${m.actor} | ${m.summary} | ${m.virtue} | ${m.silver} | ${m.guild} | ${m.vp} |`
      );
    }

    fs.writeFileSync(LOG_PATH, mdLines.join('\n'), 'utf8');
    console.log(
      JSON.stringify({
        ok: true,
        videoPath: VIDEO_PATH,
        logPath: LOG_PATH,
        videoBytes: fs.statSync(VIDEO_PATH).size,
        steps,
        turns: finalGame.turnNumber,
        framesCaptured,
        winners: scoreRows.filter((r) => winners.has(r.playerId)).map((r) => ({ name: r.name, vp: r.totalVp })),
      })
    );
  } finally {
    cdp?.close();
    try {
      chromeProc?.kill('SIGKILL');
    } catch {}
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
