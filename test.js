import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import {
  MAMAS,
  PAPAS,
  SUMMER_VISITORS,
  WINTER_VISITORS,
  getAllDecks,
} from './cards.js';
import {
  applyAction,
  computeBotAction,
  createGame,
  endOfYear,
  getCurrentPlayer,
  getHandCount,
  getPlayer,
  getSlotCount,
} from './game.js';
import { createAppServer, createUpstashStore } from './server.js';

function makeLobby(count) {
  const colors = ['red', 'gold', 'green', 'blue', 'purple', 'orange'];
  return Array.from({ length: count }, (_, i) => ({
    id: `p${i + 1}`,
    name: `Player ${i + 1}`,
    color: colors[i],
    isBot: true,
  }));
}

function testDeckTotalsAndMetadata() {
  const decks = getAllDecks();
  assert.equal(decks.vine.length, 42, 'Official Vine deck must have 42 cards');
  assert.equal(decks.order.length, 36, 'Official Order deck must have 36 cards');
  assert.equal(SUMMER_VISITORS.length, 38, 'Must have 38 Summer Visitors');
  assert.equal(WINTER_VISITORS.length, 38, 'Must have 38 Winter Visitors');
  assert.equal(MAMAS.length, 18, 'Must have 18 Mama cards');
  assert.equal(PAPAS.length, 18, 'Must have 18 Papa cards');

  const gameSrc = fs.readFileSync('./game.js', 'utf8');
  const appSrc = fs.readFileSync('./public/app.js', 'utf8');
  for (const c of [...SUMMER_VISITORS, ...WINTER_VISITORS]) {
    assert(c.id && c.name && c.desc && c.inputType, `Invalid visitor metadata for ${c.id}`);
    assert(gameSrc.includes(`case '${c.id}':`), `Missing handler in game.js for ${c.id}`);
    assert(appSrc.includes(`case '${c.inputType}':`), `Missing UI inputType ${c.inputType} in public/app.js for ${c.id}`);
  }
}

function testSetupAndMamaPapa() {
  const g = createGame(makeLobby(3));
  assert.equal(g.phase, 'setup');
  assert.equal(g.year, 1);
  assert.equal(g.players.length, 3);
  for (const p of g.players) {
    assert.equal(p.totalWorkers, 2);
    assert.equal(p.workersAvailable.regular, 2);
    assert.equal(p.workersAvailable.grande, 1);
    assert.deepEqual(p.fields.map((f) => f.maxVal), [5, 6, 7]);
  }

  applyAction(g, 'p1', { type: 'choose_papa', choice: 'lira' });
  applyAction(g, 'p2', { type: 'choose_papa', choice: 'structure' });
  assert.equal(g.phase, 'setup');
  applyAction(g, 'p3', { type: 'choose_papa', choice: 'lira' });
  assert.equal(g.phase, 'spring');
  assert.equal(g.players[1].structures[g.players[1].papa.choiceStructure], true);
}

function testSpringWakeUpAndOrder() {
  const g = createGame(makeLobby(3));
  for (const p of g.players) applyAction(g, p.id, { type: 'choose_papa', choice: 'lira' });

  const prevWinterCounts = g.players.map((p) => p.hand.winterVisitor.length);
  applyAction(g, 'p1', { type: 'choose_wakeup', row: 7 });
  assert.equal(g.players[0].workersAvailable.gray, 1);
  assert.equal(g.players[0].hasGrayWorker, true);

  applyAction(g, 'p2', { type: 'choose_wakeup', row: 5, visitorType: 'winter' });
  assert.equal(g.players[1].hand.winterVisitor.length, prevWinterCounts[1] + 1);

  applyAction(g, 'p3', { type: 'choose_wakeup', row: 2 });
  assert.equal(g.phase, 'summer');
  assert.deepEqual(g.turnOrder, ['p3', 'p2', 'p1']);
}

function testSummerActionsMultiGrapeAndBonusVisitor() {
  assert.equal(getSlotCount(1), 1);
  assert.equal(getSlotCount(3), 2);
  assert.equal(getSlotCount(5), 3);

  const g = createGame(makeLobby(3));
  for (const p of g.players) applyAction(g, p.id, { type: 'choose_papa', choice: 'lira' });
  applyAction(g, 'p1', { type: 'choose_wakeup', row: 1 });
  applyAction(g, 'p2', { type: 'choose_wakeup', row: 2 });
  applyAction(g, 'p3', { type: 'choose_wakeup', row: 3 });

  const p1 = getPlayer(g, 'p1');
  const p2 = getPlayer(g, 'p2');
  const p3 = getPlayer(g, 'p3');
  p1.lira = 25;
  p2.lira = 25;

  // Bonus slot on play_summer_visitor lets player play a 2nd summer visitor
  const sv02 = SUMMER_VISITORS.find((c) => c.id === 'sv_02'); // Architect
  const sv10 = SUMMER_VISITORS.find((c) => c.id === 'sv_10'); // Cultivator
  p1.hand.summerVisitor = [{ ...sv02 }, { ...sv10 }];
  p1.hand.vine = [
    { id: 'v_big1', type: 'vine', name: 'Cab', red: 4, white: 0, requires: [] },
    { id: 'v_big2', type: 'vine', name: 'Chard', red: 0, white: 4, requires: [] },
  ];
  p1.fields[0].vines.push({ id: 'v_big1', type: 'vine', name: 'Cab', red: 4, white: 0, requires: [] });

  applyAction(g, 'p1', {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 1,
    workerType: 'regular',
    payload: { cardId: 'sv_02', structureId: 'windmill' }, // 5 - 3 = 2 lira
  });
  assert.equal(p1.structures.windmill, true);
  assert.equal(p1.lira, 23);
  assert.equal(g.pendingBonusVisitor?.playerId, 'p1');

  // Cultivator plants value-4 vine onto field already at 4/5 (exceeding capacity!)
  applyAction(g, 'p1', {
    type: 'play_bonus_visitor',
    payload: { cardId: 'sv_10', placements: [{ cardId: 'v_big2', fieldId: 0 }] },
  });
  assert.equal(g.pendingBonusVisitor, null);
  assert.equal(p1.fields[0].vines.length, 2);
  assert.equal(p1.vp, 1); // Windmill +1 VP

  // Multi-grape selling in sell_buy
  p2.crushPad.red[1] = true; // val 2 -> 1 lira
  p2.crushPad.white[4] = true; // val 5 -> 2 lira
  const p2Lira = p2.lira;
  applyAction(g, 'p2', {
    type: 'place_worker',
    actionId: 'sell_buy',
    slotIndex: 1,
    workerType: 'regular',
    payload: { mode: 'sell_grape', grapes: [{ color: 'red', value: 2 }, { color: 'white', value: 5 }] },
  });
  assert.equal(p2.lira, p2Lira + 3);
  assert.equal(p2.vp, 1); // bonus VP

  // -5 VP floor check using Broker (sv_07 choice b loses 2 VP)
  p3.vp = -4;
  p3.hand.summerVisitor = [{ ...SUMMER_VISITORS.find((c) => c.id === 'sv_07') }];
  assert.throws(
    () => applyAction(g, 'p3', {
      type: 'place_worker',
      actionId: 'play_summer_visitor',
      slotIndex: 0,
      workerType: 'regular',
      payload: { cardId: 'sv_07', choice: 'b' },
    }),
    /-5/
  );

  // Organizer (sv_20) moves rooster to empty row 4 and passes player
  p3.hand.summerVisitor = [{ ...SUMMER_VISITORS.find((c) => c.id === 'sv_20') }];
  const p3LiraBefore = p3.lira;
  applyAction(g, 'p3', {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'sv_20', row: 4 },
  });
  assert.equal(g.wakeUp[4], 'p3');
  assert.equal(g.wakeUp[3], null);
  assert.equal(p3.lira, p3LiraBefore + 1);
  assert.equal(p3.passed, true);

  // Producer (sv_26) retrieves 1 worker from board for 2 lira
  p1.hand.summerVisitor = [{ ...SUMMER_VISITORS.find((c) => c.id === 'sv_26') }];
  const p1WorkersBefore = p1.workersAvailable.regular; // 1 regular left
  applyAction(g, 'p1', {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 0,
    workerType: 'grande',
    payload: {
      cardId: 'sv_26',
      targets: [{ actionId: 'play_summer_visitor', slotIndex: 1, isOverflow: false }],
    },
  });
  assert.equal(p1.workersAvailable.regular, p1WorkersBefore + 1);
  assert.equal(g.boardSlots.play_summer_visitor.slots[1], null);

  // Uproot planted vine via sell_buy (now it is p2's turn)
  p2.fields[1].vines.push({ id: 'v_uproot_test', type: 'vine', name: 'Syrah', red: 2, white: 0, requires: [] });
  const p2VinesBefore = p2.hand.vine.length;
  applyAction(g, 'p2', {
    type: 'place_worker',
    actionId: 'sell_buy',
    slotIndex: 0,
    workerType: 'regular',
    payload: { mode: 'uproot_vine', fieldId: 1, vineId: 'v_uproot_test' },
  });
  assert.equal(p2.fields[1].vines.length, 0);
  assert.equal(p2.hand.vine.length, p2VinesBefore + 1);
}

function testWinterVisitorsCaravanZymologistInnkeeperBottlerAssessor() {
  const g = createGame(makeLobby(2));
  for (const p of g.players) applyAction(g, p.id, { type: 'choose_papa', choice: 'lira' });
  applyAction(g, 'p1', { type: 'choose_wakeup', row: 1 });
  applyAction(g, 'p2', { type: 'choose_wakeup', row: 2 });
  applyAction(g, 'p1', { type: 'pass' });
  applyAction(g, 'p2', { type: 'pass' });
  applyAction(g, 'p1', { type: 'draw_autumn', deck: 'winterVisitor' });
  applyAction(g, 'p2', { type: 'draw_autumn', deck: 'winterVisitor' });
  assert.equal(g.phase, 'winter');

  const p1 = getPlayer(g, 'p1');
  const p2 = getPlayer(g, 'p2');
  p1.workersAvailable.regular = 4;
  p1.workersAvailable.grande = 3;
  p2.workersAvailable.regular = 4;
  p2.workersAvailable.grande = 3;

  // Zymologist (wv_38): makes wine value 4+ without upgraded cellar!
  p1.structures.medium_cellar = false;
  p1.structures.large_cellar = false;
  p1.crushPad.red[4] = true; // val 5
  p1.hand.winterVisitor = [{ ...WINTER_VISITORS.find((c) => c.id === 'wv_38') }];
  applyAction(g, 'p1', {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'wv_38', recipes: [{ type: 'red', grapes: [{ color: 'red', value: 5 }] }] },
  });
  assert.equal(p1.cellar.red[4], true);

  // Bottler (wv_03): +1 VP per wine type made
  p2.structures.medium_cellar = true;
  p2.crushPad.red[1] = true;
  p2.crushPad.white[2] = true;
  p2.hand.winterVisitor = [{ ...WINTER_VISITORS.find((c) => c.id === 'wv_03') }];
  const p2VpBefore = p2.vp;
  applyAction(g, 'p2', {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'grande',
    payload: {
      cardId: 'wv_03',
      recipes: [
        { type: 'red', grapes: [{ color: 'red', value: 2 }] },
        { type: 'white', grapes: [{ color: 'white', value: 3 }] },
      ],
    },
  });
  assert.equal(p2.vp, p2VpBefore + 2);

  // Caravan (wv_04): reveals 4 cards, player keeps 2
  p1.hand.winterVisitor = [{ ...WINTER_VISITORS.find((c) => c.id === 'wv_04') }];
  applyAction(g, 'p1', {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'grande',
    payload: { cardId: 'wv_04' },
  });
  assert.equal(g.pendingCaravan?.playerId, 'p1');
  assert.equal(g.pendingCaravan.items.length, 4);
  const keepIds = g.pendingCaravan.items.slice(0, 2).map((i) => i.card.id);
  applyAction(g, 'p1', { type: 'choose_caravan', keepIds });
  assert.equal(g.pendingCaravan, null);

  // Innkeeper (wv_15): draws top of 2 discard piles
  g.discards.vine.push({ id: 'dis_v', type: 'vine', name: 'DisVine', red: 1, white: 0, requires: [] });
  p2.hand.winterVisitor = [{ ...WINTER_VISITORS.find((c) => c.id === 'wv_15') }];
  applyAction(g, 'p2', {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 'overflow',
    workerType: 'grande',
    payload: { cardId: 'wv_15', decks: ['vine', 'winterVisitor'] },
  });
  assert(p2.hand.vine.some((c) => c.id === 'dis_v'));

  // Assessor (wv_01): +1 lira per other card in hand
  p1.hand.winterVisitor = [{ ...WINTER_VISITORS.find((c) => c.id === 'wv_01') }];
  const otherCards = getHandCount(p1) - 1;
  const liraBefore = p1.lira;
  applyAction(g, 'p1', {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 'overflow',
    workerType: 'grande',
    payload: { cardId: 'wv_01', choice: 'a' },
  });
  assert.equal(p1.lira, liraBefore + otherCards);
}

function testEndOfYearAgingDiscardAndRotation() {
  const g = createGame(makeLobby(2));
  for (const p of g.players) applyAction(g, p.id, { type: 'choose_papa', choice: 'lira' });
  const p1 = getPlayer(g, 'p1');

  p1.cellar.red[1] = true;
  p1.cellar.red[2] = true;
  p1.crushPad.white[7] = true;
  p1.residual = 3;
  p1.lira = 1;
  p1.workersTrainedThisYear = 1;
  p1.workersAvailable.gray = 1;
  p1.hasGrayWorker = true;
  while (getHandCount(p1) < 9) {
    p1.hand.vine.push({ id: `extra_${getHandCount(p1)}`, type: 'vine', name: 'X', red: 1, white: 0, requires: [] });
  }

  endOfYear(g);
  assert.equal(p1.cellar.red[2], true);
  assert.equal(p1.cellar.red[1], true);
  assert.equal(p1.crushPad.white[8], true);
  assert.equal(p1.lira, 4);
  assert.equal(p1.totalWorkers, 3);
  assert.equal(p1.workersAvailable.regular, 3);
  assert.equal(p1.workersAvailable.gray, 0);
  assert.equal(g.phase, 'discard');

  const toDiscard = p1.hand.vine.slice(0, getHandCount(p1) - 7).map((c) => c.id);
  applyAction(g, 'p1', { type: 'discard_cards', cardIds: toDiscard });
  assert.equal(g.phase, 'spring');
  assert.equal(g.year, 2);
  assert.equal(g.firstPlayerIndex, 1);
}

function testFullThreeBotSimulation() {
  const g = createGame(makeLobby(3));
  let steps = 0;
  while (g.phase !== 'gameover') {
    assert(steps++ < 5000, `Bot simulation exceeded step limit at year ${g.year} phase ${g.phase}`);
    let acted = false;
    if (['setup', 'autumn', 'discard'].includes(g.phase) || g.pendingBonusVisitor || g.pendingCaravan || g.pendingSwindler) {
      for (const p of g.players) {
        const act = computeBotAction(g, p.id);
        if (act) {
          applyAction(g, p.id, act);
          acted = true;
          break;
        }
      }
    } else {
      const active = getCurrentPlayer(g);
      const act = computeBotAction(g, active.id);
      assert(act, `No bot action in phase ${g.phase}`);
      applyAction(g, active.id, act);
      acted = true;
    }
    assert(acted, 'Deadlock in bot simulation');
  }
  assert.equal(g.phase, 'gameover');
  assert(g.standings[0].vp >= 20, `Winner should reach >=20 VP, got ${g.standings[0].vp}`);
}

async function reqJson(baseUrl, method, path, body, token) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  assert.equal(res.status < 400, true, `HTTP ${res.status} on ${path}: ${JSON.stringify(data)}`);
  return data;
}

function openSseReader(baseUrl, code, token) {
  return new Promise((resolve, reject) => {
    const req = http.get(`${baseUrl}/api/rooms/${code}/events?token=${token}`, (res) => {
      if (res.statusCode !== 200) return reject(new Error(`SSE status ${res.statusCode}`));
      let buffer = '';
      const events = [];
      const waiters = [];

      res.on('data', (chunk) => {
        buffer += chunk.toString('utf8');
        let idx;
        while ((idx = buffer.indexOf('\n\n')) !== -1) {
          const frame = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 2);
          const dataLine = frame.split('\n').find((l) => l.startsWith('data: '));
          if (dataLine) {
            const parsed = JSON.parse(dataLine.slice(6));
            if (waiters.length > 0) waiters.shift()(parsed);
            else events.push(parsed);
          }
        }
      });

      resolve({
        nextEvent: () =>
          events.length > 0
            ? Promise.resolve(events.shift())
            : new Promise((r) => waiters.push(r)),
        close: () => req.destroy(),
      });
    });
    req.on('error', reject);
  });
}

async function testLiveHttpSseAndAssets() {
  const server = createAppServer({ botDelayMs: 10 });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Verify generated image assets serve as image/jpeg
    for (const asset of [
      '/assets/board-bg.jpg',
      '/assets/vineyard-mat-bg.jpg',
      '/assets/card-back-vine.jpg',
      '/assets/art-mama.jpg',
      '/assets/art-papa.jpg',
    ]) {
      const r = await fetch(`${baseUrl}${asset}`);
      assert.equal(r.status, 200, asset);
      assert(r.headers.get('content-type').includes('image/jpeg'), asset);
    }

    const host = await reqJson(baseUrl, 'POST', '/api/rooms', { name: 'Kong', color: 'red' });
    const guest = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/join`, { name: 'May', color: 'gold' });

    const sseHost = await openSseReader(baseUrl, host.code, host.token);
    const sseGuest = await openSseReader(baseUrl, host.code, guest.token);

    const initH = await sseHost.nextEvent();
    const initG = await sseGuest.nextEvent();
    assert.equal(initH.lobby.length, 2);
    assert.equal(initG.started, false);

    await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/start`, {}, host.token);
    const startH = await sseHost.nextEvent();
    const startG = await sseGuest.nextEvent();

    assert(startH.game.players.find((p) => p.id === host.playerId).hand !== null);
    assert.equal(startH.game.players.find((p) => p.id === guest.playerId).hand, null);
    assert.equal(startG.game.players.find((p) => p.id === host.playerId).hand, null);

    await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/action`, { action: { type: 'choose_papa', choice: 'lira' } }, host.token);
    await sseHost.nextEvent();
    await sseGuest.nextEvent();

    await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/action`, { action: { type: 'choose_papa', choice: 'structure' } }, guest.token);
    const springH = await sseHost.nextEvent();
    const springG = await sseGuest.nextEvent();
    assert.equal(springH.game.phase, 'spring');
    assert.equal(springG.game.phase, 'spring');

    sseHost.close();
    sseGuest.close();
  } finally {
    await new Promise((r) => setTimeout(r, 25));
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

async function testVercelServerlessPollingAndUpstashStore() {
  const kv = new Map();
  const sets = new Map();
  const upstashServer = http.createServer((req, res) => {
    if (req.headers.authorization !== 'Bearer test-token') {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const cmd = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      const [op, key, val] = cmd;
      let result = null;
      if (op === 'GET') result = kv.has(key) ? kv.get(key) : null;
      else if (op === 'SET') {
        kv.set(key, val);
        result = 'OK';
      } else if (op === 'EXISTS') {
        result = kv.has(key) ? 1 : 0;
      } else if (op === 'DEL') {
        result = kv.delete(key) ? 1 : 0;
      } else if (op === 'SADD') {
        if (!sets.has(key)) sets.set(key, new Set());
        sets.get(key).add(val);
        result = 1;
      } else if (op === 'SREM') {
        result = sets.get(key)?.delete(val) ? 1 : 0;
      } else if (op === 'SMEMBERS') {
        result = sets.has(key) ? [...sets.get(key)] : [];
      } else if (op === 'MGET') {
        result = cmd.slice(1).map((k) => (kv.has(k) ? kv.get(k) : null));
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ result }));
    });
  });

  await new Promise((r) => upstashServer.listen(0, '127.0.0.1', r));
  const upstashUrl = `http://127.0.0.1:${upstashServer.address().port}`;
  const upstashStore = createUpstashStore(upstashUrl, 'test-token');
  const server = createAppServer({ serverless: true, store: upstashStore });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.equal(cfg.realtime, 'poll');
    assert.equal(cfg.storage, 'upstash');

    const host = await reqJson(baseUrl, 'POST', '/api/rooms', { name: 'Kong', color: 'red' });
    assert.equal(host.version, 1);
    assert(kv.has(`viti:room:${host.code}`));

    const sseDenied = await fetch(`${baseUrl}/api/rooms/${host.code}/events?token=${host.token}`);
    assert.equal(sseDenied.status, 400);

    const bot1 = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/bot`, {}, host.token);
    const bot2 = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/bot`, {}, host.token);
    assert.equal(bot2.snapshot.lobby.length, 3);
    assert(bot2.version > bot1.version);

    const started = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/start`, {}, host.token);
    assert.equal(started.snapshot.started, true);
    assert.equal(started.snapshot.game.players.filter((p) => p.isBot && p.papaChosen).length, 2);

    const state1 = await reqJson(baseUrl, 'GET', `/api/rooms/${host.code}/state`, null, host.token);
    assert.equal(state1.unchanged, false);
    assert.equal(state1.version, started.version);

    const stateSame = await reqJson(baseUrl, 'GET', `/api/rooms/${host.code}/state?since=${started.version}`, null, host.token);
    assert.equal(stateSame.unchanged, true);
    assert.equal(stateSame.snapshot, undefined);

    const rewrittenCfg = await reqJson(baseUrl, 'GET', '/api/index.js?__path=config');
    assert.equal(rewrittenCfg.realtime, 'poll');
    const rewrittenSame = await reqJson(
      baseUrl,
      'GET',
      `/api/index.js?__path=rooms/${host.code}/state&since=${started.version}`,
      null,
      host.token
    );
    assert.equal(rewrittenSame.unchanged, true);

    const acted = await reqJson(
      baseUrl,
      'POST',
      `/api/rooms/${host.code}/action`,
      { action: { type: 'choose_papa', choice: 'lira' } },
      host.token
    );
    assert.equal(acted.snapshot.game.phase, 'spring');
    assert(acted.version > started.version);

    const chatted = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/chat`, { text: 'สวัสดี Vercel' }, host.token);
    assert.equal(chatted.snapshot.chat.at(-1).text, 'สวัสดี Vercel');

    const rematch = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/restart`, { mode: 'rematch' }, host.token);
    assert.equal(rematch.snapshot.game.year, 1);
    assert.equal(rematch.snapshot.game.phase, 'setup');

    const listed = await reqJson(baseUrl, 'GET', '/api/rooms');
    assert.equal(listed.rooms.some((r) => r.code === host.code), true);
  } finally {
    await new Promise((r) => setTimeout(r, 15));
    server.closeAllConnections();
    upstashServer.closeAllConnections();
    await new Promise((r) => server.close(r));
    await new Promise((r) => upstashServer.close(r));
  }
}

function testSwindlerInteractiveAndVisitorLogs() {
  const g = createGame(makeLobby(4));
  for (const p of g.players) {
    applyAction(g, p.id, { type: 'choose_papa', choice: 'lira' });
  }
  for (let i = 0; i < 4; i++) {
    const cur = getCurrentPlayer(g);
    applyAction(g, cur.id, { type: 'choose_wakeup', row: i + 1 });
  }
  assert.equal(g.phase, 'summer');

  const p1 = getCurrentPlayer(g);
  const p2 = getPlayer(g, g.turnOrder[1]);
  const p3 = getPlayer(g, g.turnOrder[2]);
  const p4 = getPlayer(g, g.turnOrder[3]);

  const sv31 = SUMMER_VISITORS.find((c) => c.id === 'sv_31');
  const sv34 = SUMMER_VISITORS.find((c) => c.id === 'sv_34');
  p1.hand.summerVisitor = [structuredClone(sv31)];
  p2.hand.summerVisitor = [structuredClone(sv34)];
  p1.lira = 3;
  p1.vp = 0;
  p2.lira = 1; // < 2 lira -> automatic +1 VP for swindler
  p3.lira = 4; // >= 2 -> will choose 'pay'
  p4.lira = 6; // >= 2 -> will choose 'refuse'

  applyAction(g, p1.id, {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'sv_31' },
  });

  assert(g.pendingSwindler, 'Swindler should open pendingSwindler choices');
  assert.deepEqual(g.pendingSwindler.pendingOpponentIds, [p3.id, p4.id]);
  assert.equal(p1.vp, 1, 'Low-lira opponent grants immediate +1 VP');
  assert.equal(getCurrentPlayer(g).id, p1.id, 'Turn pauses until opponents respond');

  // Cannot place another worker while pendingSwindler is active
  assert.throws(() => applyAction(g, p1.id, { type: 'pass' }), /กรุณาทำรายการการ์ดต่อเนื่อง/);

  applyAction(g, p3.id, { type: 'respond_swindler', choice: 'pay' });
  assert.equal(p3.lira, 2);
  assert.equal(p1.lira, 5);
  assert.deepEqual(g.pendingSwindler.pendingOpponentIds, [p4.id]);

  applyAction(g, p4.id, { type: 'respond_swindler', choice: 'refuse' });
  assert.equal(p4.lira, 6);
  assert.equal(p1.vp, 2);
  assert.equal(g.pendingSwindler, null);
  assert.equal(getCurrentPlayer(g).id, p2.id, 'Turn advances to p2 after all responses');

  // Test detailed visitor log including effect + chosen option
  p2.lira = 6;
  const vpBefore = p2.vp;
  applyAction(g, p2.id, {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 1,
    workerType: 'regular',
    payload: { cardId: 'sv_34', choice: 'b' },
  });
  assert.equal(p2.lira, 0);
  assert.equal(p2.vp, vpBefore + 2);
  const lastLog = g.log[0].text;
  assert(lastLog.includes('เอฟเฟกต์:'), `Expected effect description in log: ${lastLog}`);
  assert(lastLog.includes('เลือก:'), `Expected selected choice summary in log: ${lastLog}`);
  assert(lastLog.includes('จ่าย 6 Lira'), `Expected option label in log: ${lastLog}`);
}

async function testPublicRoomsListAndHostKick() {
  const server = createAppServer({ botDelayMs: 10 });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const emptyList = await reqJson(baseUrl, 'GET', '/api/rooms');
    assert.deepEqual(emptyList.rooms, []);

    const host = await reqJson(baseUrl, 'POST', '/api/rooms', { name: 'Host', color: 'red' });
    const list1 = await reqJson(baseUrl, 'GET', '/api/rooms');
    assert.equal(list1.rooms.length, 1);
    assert.equal(list1.rooms[0].code, host.code);
    assert.equal(list1.rooms[0].hostName, 'Host');

    const guest = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/join`, { name: 'Guest', color: 'gold' });
    let gotKickedEvent = false;
    await new Promise((resolve, reject) => {
      const req = http.get(`${baseUrl}/api/rooms/${host.code}/events?token=${guest.token}`, (res) => {
        res.on('data', (chunk) => {
          if (chunk.toString('utf8').includes('event: kicked')) gotKickedEvent = true;
        });
        resolve(req);
      });
      req.on('error', reject);
    });

    const kickedRes = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/kick`, { targetId: guest.playerId }, host.token);
    assert.equal(kickedRes.snapshot.lobby.length, 1);

    await new Promise((r) => setTimeout(r, 40));
    assert.equal(gotKickedEvent, true, 'SSE client should receive event: kicked');

    const stateCheck = await fetch(`${baseUrl}/api/rooms/${host.code}/state`, {
      headers: { Authorization: `Bearer ${guest.token}` },
    });
    assert.equal(stateCheck.status, 403);
    const errBody = await stateCheck.json();
    assert.equal(errBody.kicked, true);

    await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/leave`, {}, host.token);
    const listAfterLeave = await reqJson(baseUrl, 'GET', '/api/rooms');
    assert.deepEqual(listAfterLeave.rooms, []);
  } finally {
    await new Promise((r) => setTimeout(r, 20));
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

async function reqWithHeaders(baseUrl, method, path, body, headers = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  assert.equal(res.status < 400, true, `HTTP ${res.status} on ${path}: ${JSON.stringify(data)}`);
  return data;
}

async function testGoogleAuthRejoinAndSaveResume() {
  const server = createAppServer({
    botDelayMs: 10,
    serverless: true,
    googleClientId: 'mock-google-client-id',
    authSecret: 'test-hmac-secret',
    verifyGoogleToken: async (cred, cid) => {
      assert.equal(cid, 'mock-google-client-id');
      if (cred !== 'valid-google-jwt') throw Object.assign(new Error('Invalid token'), { status: 401 });
      return { sub: 'g123', email: 'kong@example.com', name: 'KongGoogle', picture: 'https://example.com/a.png' };
    },
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const cfg = await reqWithHeaders(baseUrl, 'GET', '/api/config');
    assert.equal(cfg.googleClientId, 'mock-google-client-id');

    const auth = await reqWithHeaders(baseUrl, 'POST', '/api/auth/google', { credential: 'valid-google-jwt' });
    assert.equal(auth.user.name, 'KongGoogle');
    assert.equal(auth.user.email, 'kong@example.com');
    assert(auth.authToken);

    const authHeaders = { 'X-Auth-Token': auth.authToken };
    const host = await reqWithHeaders(baseUrl, 'POST', '/api/rooms', { name: 'KongGoogle', color: 'red' }, authHeaders);
    await reqWithHeaders(baseUrl, 'POST', `/api/rooms/${host.code}/bot`, {}, { ...authHeaders, Authorization: `Bearer ${host.token}` });
    await reqWithHeaders(baseUrl, 'POST', `/api/rooms/${host.code}/bot`, {}, { ...authHeaders, Authorization: `Bearer ${host.token}` });
    await reqWithHeaders(baseUrl, 'POST', `/api/rooms/${host.code}/start`, {}, { ...authHeaders, Authorization: `Bearer ${host.token}` });
    await reqWithHeaders(
      baseUrl,
      'POST',
      `/api/rooms/${host.code}/action`,
      { action: { type: 'choose_papa', choice: 'lira' } },
      { ...authHeaders, Authorization: `Bearer ${host.token}` }
    );

    // Simulate closing tab / losing room token, then querying /api/auth/me with only Google authToken
    const me = await reqWithHeaders(baseUrl, 'GET', '/api/auth/me', null, authHeaders);
    assert.equal(me.user.email, 'kong@example.com');
    assert.equal(me.activeRooms.length, 1);
    assert.equal(me.activeRooms[0].code, host.code);

    const rejoined = await reqWithHeaders(baseUrl, 'POST', `/api/rooms/${host.code}/rejoin`, {}, authHeaders);
    assert.equal(rejoined.token, host.token);
    assert.equal(rejoined.snapshot.game.phase, 'spring');

    const wakeRow = [1, 2, 3, 4, 5, 6, 7].find((r) => rejoined.snapshot.game.wakeUp[r] === null);
    const springActed = await reqWithHeaders(
      baseUrl,
      'POST',
      `/api/rooms/${host.code}/action`,
      { action: { type: 'choose_wakeup', row: wakeRow } },
      { ...authHeaders, Authorization: `Bearer ${host.token}` }
    );
    assert.equal(springActed.snapshot.game.phase, 'summer');

    // Save current game
    const saved = await reqWithHeaders(
      baseUrl,
      'POST',
      '/api/saves',
      { roomCode: host.code, title: 'เกมของก้อง ปี 1' },
      { ...authHeaders, Authorization: `Bearer ${host.token}` }
    );
    assert.equal(saved.save.title, 'เกมของก้อง ปี 1');

    const meWithSave = await reqWithHeaders(baseUrl, 'GET', '/api/auth/me', null, authHeaders);
    assert.equal(meWithSave.saves.length, 1);

    // Load saved game into a brand new room
    const loaded = await reqWithHeaders(baseUrl, 'POST', `/api/saves/${saved.save.id}/load`, {}, authHeaders);
    assert.notEqual(loaded.code, host.code);
    assert.equal(loaded.snapshot.game.phase, 'summer');
    assert.equal(loaded.snapshot.game.year, 1);

    // Delete save
    await reqWithHeaders(baseUrl, 'DELETE', `/api/saves/${saved.save.id}`, null, authHeaders);
    const meAfterDel = await reqWithHeaders(baseUrl, 'GET', '/api/auth/me', null, authHeaders);
    assert.equal(meAfterDel.saves.length, 0);
  } finally {
    await new Promise((r) => setTimeout(r, 15));
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

async function run() {
  testDeckTotalsAndMetadata();
  console.log('✓ testDeckTotalsAndMetadata');
  testSetupAndMamaPapa();
  console.log('✓ testSetupAndMamaPapa');
  testSpringWakeUpAndOrder();
  console.log('✓ testSpringWakeUpAndOrder');
  testSummerActionsMultiGrapeAndBonusVisitor();
  console.log('✓ testSummerActionsMultiGrapeAndBonusVisitor');
  testWinterVisitorsCaravanZymologistInnkeeperBottlerAssessor();
  console.log('✓ testWinterVisitorsCaravanZymologistInnkeeperBottlerAssessor');
  testEndOfYearAgingDiscardAndRotation();
  console.log('✓ testEndOfYearAgingDiscardAndRotation');
  testFullThreeBotSimulation();
  console.log('✓ testFullThreeBotSimulation');
  await testLiveHttpSseAndAssets();
  console.log('✓ testLiveHttpSseAndAssets');
  await testVercelServerlessPollingAndUpstashStore();
  console.log('✓ testVercelServerlessPollingAndUpstashStore');
  testSwindlerInteractiveAndVisitorLogs();
  console.log('✓ testSwindlerInteractiveAndVisitorLogs');
  await testPublicRoomsListAndHostKick();
  console.log('✓ testPublicRoomsListAndHostKick');
  await testGoogleAuthRejoinAndSaveResume();
  console.log('✓ testGoogleAuthRejoinAndSaveResume');
  console.log('All Viticulture tests passed!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
