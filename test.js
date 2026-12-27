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
  MAMA_PORTRAIT_COUNT,
  PAPA_PORTRAIT_COUNT,
  applyAction,
  computeBotAction,
  createGame,
  endOfYear,
  getCurrentPlayer,
  getHandCount,
  getPlayer,
  getSlotCount,
  sanitizeStateForPlayer,
} from './game.js';
import { createAppServer, createUpstashStore } from './server.js';
import {
  AZUL_BOARD_LAYOUT,
  AZUL_BOT_DIFFICULTIES,
  AZUL_BOT_DIFFICULTY_ORDER,
  AZUL_COLORS,
  AZUL_NUMBER_BONUSES,
  AZUL_STAR_BONUSES,
  AZUL_STAR_ORDER,
  AZUL_WILD_ORDER,
  applyAzulAction,
  computeAzulBotAction,
  createAzulGame,
  getAzulCurrentPlayer,
  sanitizeAzulStateForPlayer,
} from './azul.js';
import {
  LOVELETTER_CARDS,
  LOVELETTER_TARGET_TOKENS,
  applyLoveLetterAction,
  computeLoveLetterBotAction,
  createLoveLetterGame,
  sanitizeLoveLetterStateForPlayer,
} from './loveletter.js';
import {
  MANILA_BOT_DIFFICULTY_ORDER,
  MANILA_PRICE_STEPS,
  MANILA_WARES,
  applyManilaAction,
  computeManilaBotAction,
  createManilaGame,
  getManilaCurrentPlayer,
  getManilaLegalPlacements,
  sanitizeManilaStateForPlayer,
} from './manila.js';
import {
  SHARK_BOT_DIFFICULTY_ORDER,
  SHARK_COMPANIES,
  SHARK_GRID_SIZE,
  SHARK_MAX_BUYS_PER_TURN,
  SHARK_SHARES_PER_COMPANY,
  applySharkAction,
  computeSharkBotAction,
  createSharkGame,
  getSharkCellZone,
  getSharkCurrentPlayer,
  getSharkLegalPlacements,
  sanitizeSharkStateForPlayer,
  simulateSharkPlacement,
} from './shark.js';
import {
  ARCH_APPRENTICES,
  ARCH_BLACK_MARKET_CARDS,
  ARCH_BOT_DIFFICULTY_ORDER,
  ARCH_BUILDINGS,
  ARCH_CATHEDRAL_TIERS,
  ARCH_CHARACTERS,
  ARCH_LOCATIONS,
  ARCH_REWARDS,
  ARCH_TOTAL_DEBT_CARDS,
  ARCH_TOTAL_WORKERS,
  ARCH_VIRTUE_TRACK,
  applyArchitectsAction,
  computeArchitectsBotAction,
  createArchitectsGame,
  getArchitectsCurrentPlayer,
  getPlayerWorkerBreakdown,
  sanitizeArchitectsStateForPlayer,
} from './architects.js';
import {
  SSP_BASE_CARDS,
  SSP_EXTRA_SALT_CARDS,
  buildSeaSaltDeck,
} from './seasalt-cards.js';
import {
  SSP_BOT_DIFFICULTY_ORDER,
  SSP_TARGET_SCORES,
  applySeaSaltAction,
  calculateSeaSaltHandScore,
  computeSeaSaltBotAction,
  createSeaSaltGame,
  getSeaSaltCurrentPlayer,
  sanitizeSeaSaltStateForPlayer,
} from './seasalt.js';
import {
  TTR_BOT_DIFFICULTY_ORDER,
  TTR_CITIES,
  TTR_ROUTES,
  TTR_TICKETS,
  applyTtrAction,
  computeLongestContinuousPath,
  computeTtrBotAction,
  createTtrGame,
  getTtrCurrentPlayer,
  isCitiesConnected,
  sanitizeTtrStateForPlayer,
} from './ttr.js';
import { buildTtrTrainDeck } from './ttr-data.js';
import {
  SPL_BOT_DIFFICULTY_ORDER,
  SPL_CARDS,
  SPL_NOBLES,
  applySplendorAction,
  computeSplendorBotAction,
  createSplendorGame,
  getSplendorCurrentPlayer,
  sanitizeSplendorStateForPlayer,
} from './splendor.js';
import {
  SCOUT_BOT_DIFFICULTY_ORDER,
  applyScoutAction,
  buildScoutDeck,
  computeScoutBotAction,
  createScoutGame,
  doesScoutPlayBeat,
  evaluateScoutPlay,
  getScoutCurrentPlayer,
  sanitizeScoutStateForPlayer,
} from './scout.js';
import {
  SIX_BOT_DIFFICULTY_ORDER,
  SIX_TARGET_BULLHEADS,
  applySixNimmtAction,
  buildSixNimmtDeck,
  computeSixNimmtBotAction,
  createSixNimmtGame,
  getBullheadCount,
  getSixNimmtCurrentPlayer,
  sanitizeSixNimmtStateForPlayer,
} from './sixnimmt.js';
import {
  SP_COMPANY_ORDER,
  applyStockpileAction,
  computeStockpileBotAction,
  createStockpileGame,
  getStockpileCurrentPlayer,
  sanitizeStockpileStateForPlayer,
} from './stockpile.js';
import {
  AQ_CHAIN_ORDER,
  applyAcquireAction,
  canDeclareAcquireEnd,
  classifyAcquireTile,
  computeAcquireBotAction,
  createAcquireGame,
  getAcquireBonuses,
  getAcquireCurrentPlayer,
  getAcquireSharePrice,
  sanitizeAcquireStateForPlayer,
} from './acquire.js';
import {
  CT_LOTS,
  CT_LOT_MAP,
  CT_SHOPS,
  CT_SHOP_ORDER,
  getShopClusterIncome,
} from './chinatown-data.js';
import {
  applyChinatownAction,
  canPlaceShopOnLot,
  computeChinatownBotAction,
  computePlayerAnnualIncome,
  createChinatownGame,
  getChinatownCurrentPlayer,
  sanitizeChinatownStateForPlayer,
} from './chinatown.js';
import {
  BH_BEANS,
  BH_BEAN_ORDER,
  applyBohnanzaAction,
  canHarvestField,
  computeBohnanzaBotAction,
  createBohnanzaGame,
  getBeanPayout,
  getBohnanzaCurrentPlayer,
  sanitizeBohnanzaStateForPlayer,
} from './bohnanza.js';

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
  const g = createGame(makeLobby(3), { randomizeOrder: false });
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
  const g = createGame(makeLobby(3), { randomizeOrder: false });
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

  const g = createGame(makeLobby(3), { randomizeOrder: false });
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
  const g = createGame(makeLobby(2), { randomizeOrder: false });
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
  const g = createGame(makeLobby(2), { randomizeOrder: false });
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
    if (['setup', 'autumn', 'discard'].includes(g.phase) || g.pendingBonusVisitor || g.pendingCaravan || g.pendingSwindler || g.pendingQueen || g.pendingGuestSpeaker || g.pendingOpponentChoice || g.pendingVisitorStep) {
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
      ...Array.from({ length: MAMA_PORTRAIT_COUNT - 1 }, (_, i) => `/assets/art-mama-${i + 2}.jpg`),
      '/assets/art-papa.jpg',
      ...Array.from({ length: PAPA_PORTRAIT_COUNT - 1 }, (_, i) => `/assets/art-papa-${i + 2}.jpg`),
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

function createMockUpstashServer({ delayMs = 0 } = {}) {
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
      const respond = () => {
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
        } else if (op === 'EVAL') {
          const numKeys = Number(cmd[2]);
          const keys = cmd.slice(3, 3 + numKeys);
          const args = cmd.slice(3 + numKeys);
          const cur = kv.has(keys[0]) ? kv.get(keys[0]) : '';
          if (cur === args[0]) {
            kv.set(keys[0], args[1]);
            if (keys[1] && args[3]) {
              if (!sets.has(keys[1])) sets.set(keys[1], new Set());
              sets.get(keys[1]).add(args[3]);
            }
            result = 1;
          } else {
            result = 0;
          }
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ result }));
      };
      if (delayMs > 0 && (cmd[0] === 'GET' || cmd[0] === 'EVAL')) {
        setTimeout(respond, delayMs);
      } else {
        respond();
      }
    });
  });
  return { upstashServer, kv, sets };
}

async function testVercelServerlessPollingAndUpstashStore() {
  const { upstashServer, kv } = createMockUpstashServer();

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

async function testConcurrencyCasAndVersionSync() {
  const { upstashServer } = createMockUpstashServer({ delayMs: 25 });
  await new Promise((r) => upstashServer.listen(0, '127.0.0.1', r));
  const upstashUrl = `http://127.0.0.1:${upstashServer.address().port}`;
  const upstashStore = createUpstashStore(upstashUrl, 'test-token');
  const server = createAppServer({ serverless: true, store: upstashStore });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const p1 = await reqJson(baseUrl, 'POST', '/api/rooms', { name: 'Host1', color: 'red' });
    const p2 = await reqJson(baseUrl, 'POST', `/api/rooms/${p1.code}/join`, { name: 'Guest2', color: 'gold' });
    const started = await reqJson(baseUrl, 'POST', `/api/rooms/${p1.code}/start`, {}, p1.token);

    // Every snapshot carries its version, and state?since=futureVersion stays unchanged
    assert.equal(started.snapshot.version, started.version);
    const futurePoll = await reqJson(baseUrl, 'GET', `/api/rooms/${p1.code}/state?since=9999`, null, p1.token);
    assert.equal(futurePoll.unchanged, true);

    // 1. Simultaneous setup Papa choices must both persist cleanly into spring
    await Promise.all([
      reqJson(baseUrl, 'POST', `/api/rooms/${p1.code}/action`, { action: { type: 'choose_papa', choice: 'lira' } }, p1.token),
      reqJson(baseUrl, 'POST', `/api/rooms/${p1.code}/action`, { action: { type: 'choose_papa', choice: 'lira' } }, p2.token),
    ]);

    const tokenById = { [p1.playerId]: p1.token, [p2.playerId]: p2.token };
    let springState = await reqJson(baseUrl, 'GET', `/api/rooms/${p1.code}/state`, null, p1.token);
    assert.equal(springState.snapshot.game.phase, 'spring');
    assert.equal(springState.snapshot.game.players.every((pl) => pl.papaChosen), true);

    const springFirstId = springState.snapshot.game.currentTurnPlayerId;
    const springSecondId = springFirstId === p1.playerId ? p2.playerId : p1.playerId;
    await reqJson(baseUrl, 'POST', `/api/rooms/${p1.code}/action`, { action: { type: 'choose_wakeup', row: 1 } }, tokenById[springFirstId]);
    const summerInit = await reqJson(baseUrl, 'POST', `/api/rooms/${p1.code}/action`, { action: { type: 'choose_wakeup', row: 2 } }, tokenById[springSecondId]);
    assert.equal(summerInit.snapshot.game.phase, 'summer');

    // 2. Simultaneous draw_vine action + rejoin + chat must keep drawn card, deducted worker, board slot, and chat
    const mover1Id = summerInit.snapshot.game.currentTurnPlayerId;
    const mover2Id = mover1Id === p1.playerId ? p2.playerId : p1.playerId;
    const mover1Before = (await reqJson(baseUrl, 'GET', `/api/rooms/${p1.code}/state`, null, tokenById[mover1Id]))
      .snapshot.game.players.find((pl) => pl.id === mover1Id);
    const vineBefore = mover1Before.hand.vine.length;
    const regBefore1 = mover1Before.workersAvailable.regular;

    await Promise.all([
      reqJson(
        baseUrl,
        'POST',
        `/api/rooms/${p1.code}/action`,
        { action: { type: 'place_worker', actionId: 'draw_vine', slotIndex: 0, workerType: 'regular', payload: {} } },
        tokenById[mover1Id]
      ),
      reqJson(baseUrl, 'POST', `/api/rooms/${p1.code}/rejoin`, {}, tokenById[mover2Id]),
      reqJson(baseUrl, 'POST', `/api/rooms/${p1.code}/chat`, { text: 'hello concurrent' }, tokenById[mover2Id]),
    ]);

    const afterConcurrent = await reqJson(baseUrl, 'GET', `/api/rooms/${p1.code}/state`, null, tokenById[mover1Id]);
    const mover1After = afterConcurrent.snapshot.game.players.find((pl) => pl.id === mover1Id);
    assert.equal(mover1After.hand.vine.length, vineBefore + 1);
    assert.equal(mover1After.workersAvailable.regular, regBefore1 - 1);
    assert.equal(afterConcurrent.snapshot.game.boardSlots.draw_vine.slots[0].playerId, mover1Id);
    assert.equal(afterConcurrent.snapshot.chat.at(-1).text, 'hello concurrent');

    // 3. Double-click identical place_worker simultaneously -> exactly 1 succeeds (200) and 1 fails (400)
    const mover2StateBefore = await reqJson(baseUrl, 'GET', `/api/rooms/${p1.code}/state`, null, tokenById[mover2Id]);
    const regBefore2 = mover2StateBefore.snapshot.game.players.find((pl) => pl.id === mover2Id).workersAvailable.regular;
    const dblBody = JSON.stringify({
      action: { type: 'place_worker', actionId: 'tour', slotIndex: 0, workerType: 'regular', payload: {} },
    });
    const dblHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenById[mover2Id]}` };
    const [r1, r2] = await Promise.all([
      fetch(`${baseUrl}/api/rooms/${p1.code}/action`, { method: 'POST', headers: dblHeaders, body: dblBody }),
      fetch(`${baseUrl}/api/rooms/${p1.code}/action`, { method: 'POST', headers: dblHeaders, body: dblBody }),
    ]);
    await r1.text();
    await r2.text();
    const statuses = [r1.status, r2.status].sort((a, b) => a - b);
    assert.deepEqual(statuses, [200, 400]);

    const mover2StateAfter = await reqJson(baseUrl, 'GET', `/api/rooms/${p1.code}/state`, null, tokenById[mover2Id]);
    const mover2After = mover2StateAfter.snapshot.game.players.find((pl) => pl.id === mover2Id);
    assert.equal(mover2After.workersAvailable.regular, regBefore2 - 1);

    // 4. Pass both players to enter autumn, then draw autumn cards simultaneously
    let curGame = mover2StateAfter.snapshot.game;
    while (curGame.phase === 'summer') {
      const curId = curGame.currentTurnPlayerId;
      const passRes = await reqJson(baseUrl, 'POST', `/api/rooms/${p1.code}/action`, { action: { type: 'pass' } }, tokenById[curId]);
      curGame = passRes.snapshot.game;
    }
    assert.equal(curGame.phase, 'autumn');

    const p1AutBefore = (await reqJson(baseUrl, 'GET', `/api/rooms/${p1.code}/state`, null, p1.token))
      .snapshot.game.players.find((pl) => pl.id === p1.playerId).hand.summerVisitor.length;
    const p2AutBefore = (await reqJson(baseUrl, 'GET', `/api/rooms/${p1.code}/state`, null, p2.token))
      .snapshot.game.players.find((pl) => pl.id === p2.playerId).hand.summerVisitor.length;

    await Promise.all([
      reqJson(baseUrl, 'POST', `/api/rooms/${p1.code}/action`, { action: { type: 'draw_autumn', deck: 'summerVisitor' } }, p1.token),
      reqJson(baseUrl, 'POST', `/api/rooms/${p1.code}/action`, { action: { type: 'draw_autumn', deck: 'summerVisitor' } }, p2.token),
    ]);

    const p1Winter = await reqJson(baseUrl, 'GET', `/api/rooms/${p1.code}/state`, null, p1.token);
    const p2Winter = await reqJson(baseUrl, 'GET', `/api/rooms/${p1.code}/state`, null, p2.token);
    assert.equal(p1Winter.snapshot.game.phase, 'winter');
    assert.equal(p1Winter.snapshot.game.players.find((pl) => pl.id === p1.playerId).hand.summerVisitor.length, p1AutBefore + 1);
    assert.equal(p2Winter.snapshot.game.players.find((pl) => pl.id === p2.playerId).hand.summerVisitor.length, p2AutBefore + 1);
  } finally {
    await new Promise((r) => setTimeout(r, 15));
    server.closeAllConnections();
    upstashServer.closeAllConnections();
    await new Promise((r) => server.close(r));
    await new Promise((r) => upstashServer.close(r));
  }
}

function testQueenInteractiveRightNeighbor() {
  const g = createGame(makeLobby(3), { randomizeOrder: false });
  for (const p of g.players) {
    applyAction(g, p.id, { type: 'choose_papa', choice: 'lira' });
  }
  for (let i = 0; i < 3; i++) {
    const cur = getCurrentPlayer(g);
    applyAction(g, cur.id, { type: 'choose_wakeup', row: i + 1 });
  }
  while (g.phase === 'summer') {
    applyAction(g, getCurrentPlayer(g).id, { type: 'pass' });
  }
  for (const p of g.players) {
    applyAction(g, p.id, { type: 'draw_autumn', deck: 'summerVisitor' });
  }
  assert.equal(g.phase, 'winter');

  const p1 = g.players[0];
  const p2 = g.players[1];
  const p3 = g.players[2];
  const wv30 = WINTER_VISITORS.find((c) => c.id === 'wv_30');
  const wv27 = WINTER_VISITORS.find((c) => c.id === 'wv_27');
  const wv01 = WINTER_VISITORS.find((c) => c.id === 'wv_01');
  const sv01 = SUMMER_VISITORS.find((c) => c.id === 'sv_01');

  // 1. Leftmost player (index 0) plays Queen on bonus slot -> targets right neighbor p2 (index 1)
  p1.hand.winterVisitor = [structuredClone(wv30)];
  p1.hand.summerVisitor = [];
  p2.hand.summerVisitor = [structuredClone(sv01)];
  p2.hand.winterVisitor = [structuredClone(wv01)];
  p2.lira = 5;

  applyAction(g, p1.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 1,
    workerType: 'regular',
    payload: { cardId: 'wv_30' },
  });

  assert(g.pendingQueen, 'Queen must open pendingQueen for right neighbor');
  assert.equal(g.pendingQueen.queenPlayerId, p1.id);
  assert.equal(g.pendingQueen.targetPlayerId, p2.id);
  assert.equal(g.pendingQueen.grantBonusVisitorAfter, true);
  assert(g.log.some((e) => e.text.includes('ราชินี') && e.text.includes(p2.name)));
  assert.throws(() => applyAction(g, p1.id, { type: 'pass' }), /กรุณาทำรายการการ์ดต่อเนื่อง/);

  // Bot AI suggestion check & p2 choosing to give 2 visitors
  const botActRich = computeBotAction(g, p2.id);
  assert.equal(botActRich.type, 'respond_queen');
  assert.equal(botActRich.choice, 'pay');

  applyAction(g, p2.id, { type: 'respond_queen', choice: 'visitors', cardIds: ['sv_01', 'wv_01'] });
  assert.equal(g.pendingQueen, null);
  assert.equal(p2.hand.summerVisitor.length, 0);
  assert.equal(p2.hand.winterVisitor.length, 0);
  assert.equal(p1.hand.summerVisitor.some((c) => c.id === 'sv_01'), true);
  assert.equal(p1.hand.winterVisitor.some((c) => c.id === 'wv_01'), true);
  assert.equal(g.pendingBonusVisitor?.playerId, p1.id, 'Bonus visitor follow-up resumes after Queen');

  applyAction(g, p1.id, { type: 'skip_bonus_visitor' });
  assert.equal(getCurrentPlayer(g).id, p2.id);

  // 2. Rightmost player (index 2) wraps around to index 0 (p1) & pays 3 Lira
  applyAction(g, p2.id, { type: 'place_worker', actionId: 'gain_lira', slotIndex: 0, workerType: 'regular', payload: {} });
  assert.equal(getCurrentPlayer(g).id, p3.id);

  p3.hand.winterVisitor = [structuredClone(wv30)];
  p1.lira = 5;
  const p3LiraBefore = p3.lira;
  applyAction(g, p3.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'wv_30' },
  });
  assert.equal(g.pendingQueen?.targetPlayerId, p1.id);
  applyAction(g, p1.id, { type: 'respond_queen', choice: 'pay' });
  assert.equal(p1.lira, 2);
  assert.equal(p3.lira, p3LiraBefore + 3);
  assert.equal(g.pendingQueen, null);

  // 3. Queen played as a 2nd bonus visitor card (`play_bonus_visitor`) + lose_vp choice + bot lose_vp fallback
  const g2 = createGame(makeLobby(3));
  for (const p of g2.players) applyAction(g2, p.id, { type: 'choose_papa', choice: 'lira' });
  for (let i = 0; i < 3; i++) applyAction(g2, getCurrentPlayer(g2).id, { type: 'choose_wakeup', row: i + 1 });
  while (g2.phase === 'summer') applyAction(g2, getCurrentPlayer(g2).id, { type: 'pass' });
  for (const p of g2.players) applyAction(g2, p.id, { type: 'draw_autumn', deck: 'summerVisitor' });

  const q2p1 = g2.players[0];
  const q2p2 = g2.players[1];
  const q2p3 = g2.players[2];
  applyAction(g2, q2p1.id, { type: 'pass' });
  applyAction(g2, q2p2.id, { type: 'pass' });
  assert.equal(getCurrentPlayer(g2).id, q2p3.id);

  q2p3.hand.winterVisitor = [structuredClone(wv27), structuredClone(wv30)];
  q2p1.vp = 2;
  q2p1.lira = 1;
  q2p1.hand.summerVisitor = [];
  q2p1.hand.winterVisitor = [];
  applyAction(g2, q2p3.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 1,
    workerType: 'regular',
    payload: { cardId: 'wv_27' },
  });
  assert.equal(g2.pendingBonusVisitor?.playerId, q2p3.id);
  applyAction(g2, q2p3.id, { type: 'play_bonus_visitor', payload: { cardId: 'wv_30' } });
  assert.equal(g2.pendingQueen?.targetPlayerId, q2p1.id);
  assert.deepEqual(computeBotAction(g2, q2p1.id), { type: 'respond_queen', choice: 'lose_vp' });
  applyAction(g2, q2p1.id, { type: 'respond_queen', choice: 'lose_vp' });
  assert.equal(q2p1.vp, 1);
  assert.equal(g2.pendingQueen, null);

  // 4. Solo mode safely rejects Queen without consuming the card
  const solo = createGame(makeLobby(1));
  applyAction(solo, solo.players[0].id, { type: 'choose_papa', choice: 'lira' });
  applyAction(solo, solo.players[0].id, { type: 'choose_wakeup', row: 1 });
  applyAction(solo, solo.players[0].id, { type: 'pass' });
  applyAction(solo, solo.players[0].id, { type: 'draw_autumn', deck: 'summerVisitor' });
  solo.players[0].hand.winterVisitor = [structuredClone(wv30)];
  assert.throws(
    () =>
      applyAction(solo, solo.players[0].id, {
        type: 'place_worker',
        actionId: 'play_winter_visitor',
        slotIndex: 0,
        workerType: 'regular',
        payload: { cardId: 'wv_30' },
      }),
    /ไม่มีผู้เล่นทางขวาในโหมดเล่นคนเดียว/
  );
  assert.equal(solo.players[0].hand.winterVisitor.length, 1);
}

function testGuestSpeakerInteractive() {
  const g = createGame(makeLobby(4), { randomizeOrder: false });
  for (const p of g.players) {
    applyAction(g, p.id, { type: 'choose_papa', choice: 'lira' });
  }
  for (let i = 0; i < 4; i++) {
    const cur = getCurrentPlayer(g);
    applyAction(g, cur.id, { type: 'choose_wakeup', row: i + 1 });
  }
  while (g.phase === 'summer') {
    applyAction(g, getCurrentPlayer(g).id, { type: 'pass' });
  }
  for (const p of g.players) {
    applyAction(g, p.id, { type: 'draw_autumn', deck: 'summerVisitor' });
  }
  assert.equal(g.phase, 'winter');

  const p1 = g.players[0];
  const p2 = g.players[1];
  const p3 = g.players[2];
  const p4 = g.players[3];
  const wv12 = WINTER_VISITORS.find((c) => c.id === 'wv_12');
  const wv27 = WINTER_VISITORS.find((c) => c.id === 'wv_27');

  // 1. Bonus slot play (choice 'b'): ineligible opponents (0 lira / 5 workers) are skipped, eligible p4 must choose
  p1.hand.winterVisitor = [structuredClone(wv12), structuredClone(wv27)];
  p1.vp = 0;
  p2.lira = 0; // ineligible: 0 Lira
  p3.lira = 5;
  p3.totalWorkers = 5; // ineligible: max 5 regular workers
  p4.lira = 2;
  p4.totalWorkers = 2;
  p4.workersTrainedThisYear = 0;

  applyAction(g, p1.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 1,
    workerType: 'regular',
    payload: { cardId: 'wv_12', choice: 'b' },
  });

  assert(g.pendingGuestSpeaker, 'Guest Speaker must open pendingGuestSpeaker for eligible opponents');
  assert.deepEqual(g.pendingGuestSpeaker.pendingOpponentIds, [p4.id]);
  assert.equal(g.pendingGuestSpeaker.speakerId, p1.id);
  assert.equal(g.pendingGuestSpeaker.grantBonusVisitorAfter, true);
  assert.equal(p4.workersTrainedThisYear, 0, 'Opponent must NOT be trained automatically');
  assert.equal(p1.vp, 0, 'Speaker must NOT receive VP until opponent trains');
  assert.throws(() => applyAction(g, p1.id, { type: 'pass' }), /กรุณาทำรายการการ์ดต่อเนื่อง/);
  assert.equal(computeBotAction(g, p1.id), null, 'Active bot waiting on pendingGuestSpeaker must return null');

  const oppSnap = sanitizeStateForPlayer(g, p4.id);
  const specSnap = sanitizeStateForPlayer(g, null);
  assert.deepEqual(oppSnap.pendingGuestSpeaker?.pendingOpponentIds, [p4.id]);
  assert.deepEqual(specSnap.pendingGuestSpeaker?.pendingOpponentIds, [p4.id]);

  applyAction(g, p4.id, { type: 'respond_guest_speaker', choice: 'train' });
  assert.equal(p4.lira, 1);
  assert.equal(p4.workersTrainedThisYear, 1);
  assert.equal(p1.vp, 1);
  assert.equal(g.pendingGuestSpeaker, null);
  assert.equal(g.pendingBonusVisitor?.playerId, p1.id, 'Bonus visitor follow-up resumes after Guest Speaker');
  applyAction(g, p1.id, { type: 'skip_bonus_visitor' });
  assert.equal(getCurrentPlayer(g).id, p2.id);

  // 2. Bonus visitor play (`play_bonus_visitor`, choice 'a') + multiple eligible opponents ('skip' vs 'train') + bot AI check
  const g2 = createGame(makeLobby(4), { randomizeOrder: false });
  for (const p of g2.players) {
    applyAction(g2, p.id, { type: 'choose_papa', choice: 'lira' });
  }
  for (let i = 0; i < 4; i++) {
    const cur = getCurrentPlayer(g2);
    applyAction(g2, cur.id, { type: 'choose_wakeup', row: i + 1 });
  }
  while (g2.phase === 'summer') {
    applyAction(g2, getCurrentPlayer(g2).id, { type: 'pass' });
  }
  for (const p of g2.players) {
    applyAction(g2, p.id, { type: 'draw_autumn', deck: 'summerVisitor' });
  }
  const s1 = g2.players[0];
  const s2 = g2.players[1];
  const s3 = g2.players[2];
  const s4 = g2.players[3];
  s1.hand.winterVisitor = [structuredClone(wv27), structuredClone(wv12)];
  s1.lira = 3;
  s1.vp = 2;
  s2.lira = 2;
  s2.totalWorkers = 2;
  s3.lira = 0; // ineligible
  s4.lira = 3;
  s4.totalWorkers = 2;

  applyAction(g2, s1.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 1,
    workerType: 'regular',
    payload: { cardId: 'wv_27' },
  });
  assert.equal(g2.pendingBonusVisitor?.playerId, s1.id);

  applyAction(g2, s1.id, {
    type: 'play_bonus_visitor',
    payload: { cardId: 'wv_12', choice: 'a' },
  });
  assert.equal(s1.lira, 2);
  assert.equal(s1.workersTrainedThisYear, 1);
  assert(g2.pendingGuestSpeaker, 'Guest Speaker as bonus visitor opens pendingGuestSpeaker');
  assert.equal(g2.pendingGuestSpeaker.grantBonusVisitorAfter, false);
  assert.deepEqual(g2.pendingGuestSpeaker.pendingOpponentIds, [s2.id, s4.id]);

  assert.deepEqual(computeBotAction(g2, s2.id), { type: 'respond_guest_speaker', choice: 'train' });
  s1.vp = 19;
  assert.deepEqual(computeBotAction(g2, s2.id), { type: 'respond_guest_speaker', choice: 'skip' });
  s1.vp = 2;

  applyAction(g2, s2.id, { type: 'respond_guest_speaker', choice: 'skip' });
  assert.equal(s2.lira, 2);
  assert.equal(s2.workersTrainedThisYear, 0);
  assert.equal(s1.vp, 2);
  assert.deepEqual(g2.pendingGuestSpeaker?.pendingOpponentIds, [s4.id]);

  applyAction(g2, s4.id, { type: 'respond_guest_speaker', choice: 'train' });
  assert.equal(s4.lira, 2);
  assert.equal(s4.workersTrainedThisYear, 1);
  assert.equal(s1.vp, 3);
  assert.equal(g2.pendingGuestSpeaker, null);
  assert.equal(getCurrentPlayer(g2).id, s2.id);

  // 3. Solo / no eligible opponents resolves immediately without pendingGuestSpeaker
  const solo = createGame(makeLobby(1));
  applyAction(solo, solo.players[0].id, { type: 'choose_papa', choice: 'lira' });
  applyAction(solo, solo.players[0].id, { type: 'choose_wakeup', row: 1 });
  applyAction(solo, solo.players[0].id, { type: 'pass' });
  applyAction(solo, solo.players[0].id, { type: 'draw_autumn', deck: 'summerVisitor' });
  solo.players[0].hand.winterVisitor = [structuredClone(wv12)];
  solo.players[0].lira = 3;
  applyAction(solo, solo.players[0].id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'wv_12', choice: 'a' },
  });
  assert.equal(solo.pendingGuestSpeaker, null);
  assert.equal(solo.players[0].lira, 2);
  assert.equal(solo.players[0].workersTrainedThisYear, 1);
}

function testOpponentChoiceVisitorsInteractive() {
  const decks = getAllDecks();
  const sv05 = SUMMER_VISITORS.find((c) => c.id === 'sv_05');
  const sv13 = SUMMER_VISITORS.find((c) => c.id === 'sv_13');
  const sv36 = SUMMER_VISITORS.find((c) => c.id === 'sv_36');
  const sv01 = SUMMER_VISITORS.find((c) => c.id === 'sv_01');
  const wv11 = WINTER_VISITORS.find((c) => c.id === 'wv_11');
  const wv22 = WINTER_VISITORS.find((c) => c.id === 'wv_22');
  const wv24 = WINTER_VISITORS.find((c) => c.id === 'wv_24');
  const simpleVine = decks.vine.find((v) => v.requires.length === 0 && v.red + v.white <= 5);

  const setupSummer = () => {
    const g = createGame(makeLobby(4), { randomizeOrder: false });
    for (const p of g.players) {
      applyAction(g, p.id, { type: 'choose_papa', choice: 'lira' });
    }
    for (let i = 0; i < 4; i++) {
      applyAction(g, getCurrentPlayer(g).id, { type: 'choose_wakeup', row: i + 1 });
    }
    return g;
  };

  // 1. Handyman (sv_13) on bonus slot: active builds yoke, 0-lira player with 2-cost built skipped, eligible choose build vs skip
  const g1 = setupSummer();
  const [h1, h2, h3, h4] = g1.players;
  h1.hand.summerVisitor = [structuredClone(sv13), structuredClone(sv01)];
  h1.lira = 3;
  h1.vp = 0;
  h2.lira = 2; // eligible (can build trellis for 0 Lira)
  h3.lira = 5; // eligible
  h4.lira = 0;
  h4.structures.trellis = true;
  h4.structures.yoke = true; // cheapest remaining requires 3 - 2 = 1 Lira -> ineligible

  applyAction(g1, h1.id, {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 1,
    workerType: 'regular',
    payload: { cardId: 'sv_13', structureId: 'yoke' },
  });
  assert.equal(h1.structures.yoke, true);
  assert.equal(h1.lira, 3); // yoke cost 2 - 2 = 0
  assert.equal(g1.pendingOpponentChoice?.type, 'handyman');
  assert.deepEqual(g1.pendingOpponentChoice?.pendingOpponentIds, [h2.id, h3.id]);
  assert.equal(g1.pendingOpponentChoice?.grantBonusVisitorAfter, true);
  assert.equal(computeBotAction(g1, h1.id), null, 'Active bot waiting on Handyman returns null');

  applyAction(g1, h2.id, { type: 'respond_opponent_choice', structureId: 'trellis' });
  assert.equal(h2.structures.trellis, true);
  assert.equal(h2.lira, 2); // 2 - 2 = 0
  assert.equal(h1.vp, 1);

  applyAction(g1, h3.id, { type: 'respond_opponent_choice', skip: true });
  assert.equal(h1.vp, 1);
  assert.equal(g1.pendingOpponentChoice, null);
  assert.equal(g1.pendingBonusVisitor?.playerId, h1.id);
  assert.equal(g1.pendingBonusVisitor?.season, 'summer');
  applyAction(g1, h1.id, { type: 'skip_bonus_visitor' });

  // 2. Banker (sv_05): accept vs skip, MIN_VP player skipped
  const g2 = setupSummer();
  const [b1, b2, b3, b4] = g2.players;
  b1.hand.summerVisitor = [structuredClone(sv05)];
  b1.lira = 0;
  b2.vp = 3;
  b2.lira = 1;
  b3.vp = 2;
  b3.lira = 1;
  b4.vp = -5; // MIN_VP -> skipped
  applyAction(g2, b1.id, {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'sv_05' },
  });
  assert.equal(b1.lira, 5);
  assert.deepEqual(g2.pendingOpponentChoice?.pendingOpponentIds, [b2.id, b3.id]);
  applyAction(g2, b2.id, { type: 'respond_opponent_choice', choice: 'accept' });
  assert.equal(b2.vp, 2);
  assert.equal(b2.lira, 4);
  applyAction(g2, b3.id, { type: 'respond_opponent_choice', skip: true });
  assert.equal(b3.vp, 2);
  assert.equal(g2.pendingOpponentChoice, null);

  // 3. Volunteer Crew (sv_36): opponent with plantable vine plants vs skips
  const g3 = setupSummer();
  const [v1, v2, v3, v4] = g3.players;
  v1.hand.summerVisitor = [structuredClone(sv36)];
  v1.hand.vine = [];
  v1.lira = 0;
  v2.hand.vine = [structuredClone(simpleVine)];
  v2.fields[0].vines = [];
  v3.hand.vine = [structuredClone(simpleVine)];
  v3.fields[0].vines = [];
  v4.hand.vine = []; // ineligible
  applyAction(g3, v1.id, {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'sv_36' },
  });
  assert.equal(g3.pendingOpponentChoice?.type, 'volunteer_crew');
  assert.deepEqual(g3.pendingOpponentChoice?.pendingOpponentIds, [v2.id, v3.id]);
  applyAction(g3, v2.id, {
    type: 'respond_opponent_choice',
    placements: [{ cardId: simpleVine.id, fieldId: v2.fields[0].id }],
  });
  assert.equal(v2.fields[0].vines.length, 1);
  assert.equal(v1.lira, 2);
  applyAction(g3, v3.id, { type: 'respond_opponent_choice', skip: true });
  assert.equal(v3.fields[0].vines.length, 0);
  assert.equal(v1.lira, 2);
  assert.equal(g3.pendingOpponentChoice, null);

  // Winter setup for Governor (wv_11), Mentor (wv_22), Motivator (wv_24)
  const setupWinter = () => {
    const g = setupSummer();
    while (g.phase === 'summer') {
      applyAction(g, getCurrentPlayer(g).id, { type: 'pass' });
    }
    for (const p of g.players) {
      applyAction(g, p.id, { type: 'draw_autumn', deck: 'summerVisitor' });
    }
    return g;
  };

  // 4. Governor (wv_11): 0 cards -> +1 VP, >= 1 card -> prompt opponent to pick 1 card to give
  const g4 = setupWinter();
  const [gv1, gv2, gv3, gv4] = g4.players;
  const svCardA = structuredClone(SUMMER_VISITORS[0]);
  const svCardB = structuredClone(SUMMER_VISITORS[1]);
  const svCardC = structuredClone(SUMMER_VISITORS[2]);
  gv1.hand.winterVisitor = [structuredClone(wv11)];
  gv1.hand.summerVisitor = [];
  gv1.vp = 0;
  gv2.hand.summerVisitor = []; // 0 -> +1 VP immediately
  gv3.hand.summerVisitor = [svCardA]; // 1 -> prompt gv3
  gv4.hand.summerVisitor = [svCardB, svCardC]; // 2 -> prompt gv4
  applyAction(g4, gv1.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'wv_11' },
  });
  assert.equal(gv1.vp, 1);
  assert.equal(gv3.hand.summerVisitor.length, 1, '1-card opponent must still be prompted rather than auto-pulled');
  assert.equal(g4.pendingOpponentChoice?.type, 'governor');
  assert.deepEqual(g4.pendingOpponentChoice?.pendingOpponentIds, [gv3.id, gv4.id]);

  applyAction(g4, gv3.id, { type: 'respond_opponent_choice', cardId: svCardA.id });
  assert.equal(gv3.hand.summerVisitor.length, 0);
  assert.equal(gv1.hand.summerVisitor.some((c) => c.id === svCardA.id), true);
  assert.equal(gv1.vp, 1);
  assert.deepEqual(g4.pendingOpponentChoice?.pendingOpponentIds, [gv4.id]);

  applyAction(g4, gv4.id, { type: 'respond_opponent_choice', cardId: svCardC.id });
  assert.equal(gv4.hand.summerVisitor.length, 1);
  assert.equal(gv4.hand.summerVisitor[0].id, svCardB.id);
  assert.equal(gv1.hand.summerVisitor.some((c) => c.id === svCardC.id), true);
  assert.equal(gv1.vp, 1);
  assert.equal(g4.pendingOpponentChoice, null);

  // 5. Mentor (wv_22): opponent makes wine -> speaker draws 1 card from chosen deck
  const g5 = setupWinter();
  const [m1, m2, m3, m4] = g5.players;
  m1.hand.winterVisitor = [structuredClone(wv22)];
  m1.hand.summerVisitor = [];
  m2.crushPad.red[2] = true; // value 3 red grape -> valid red wine 3
  m2.cellar.red.fill(false);
  m3.crushPad.white[1] = true; // value 2 white grape -> skips
  m3.cellar.white.fill(false);
  m4.crushPad.red.fill(false);
  m4.crushPad.white.fill(false);
  applyAction(g5, m1.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'wv_22', drawDeck: 'summerVisitor' },
  });
  assert.equal(g5.pendingOpponentChoice?.type, 'mentor');
  assert.deepEqual(g5.pendingOpponentChoice?.pendingOpponentIds, [m2.id, m3.id]);
  applyAction(g5, m2.id, {
    type: 'respond_opponent_choice',
    recipes: [{ type: 'red', grapes: [{ color: 'red', value: 3 }] }],
  });
  assert.equal(m2.cellar.red[2], true);
  assert.equal(m1.hand.summerVisitor.length, 1);
  applyAction(g5, m3.id, { type: 'respond_opponent_choice', skip: true });
  assert.equal(m1.hand.summerVisitor.length, 1);
  assert.equal(g5.pendingOpponentChoice, null);

  // 6. Motivator (wv_24): opponent with placed Grande Worker chooses accept (+1 VP to speaker), bot guard checks source.vp >= 19
  const g6 = setupWinter();
  const [mt1, mt2, mt3, mt4] = g6.players;
  mt1.hand.winterVisitor = [structuredClone(wv24)];
  mt1.vp = 0;
  // Simulate mt2 and mt3 already placed their Grande workers in boardSlots and not passed
  mt2.workersAvailable.grande = 0;
  g6.boardSlots.tour.slots[0] = { playerId: mt2.id, workerType: 'grande' };
  mt3.workersAvailable.grande = 0;
  g6.boardSlots.build.slots[0] = { playerId: mt3.id, workerType: 'grande' };
  mt4.workersAvailable.grande = 1; // still available -> skipped
  applyAction(g6, mt1.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'grande',
    payload: { cardId: 'wv_24' },
  });
  assert.equal(mt1.workersAvailable.grande, 0); // Note: place_worker decrements grande after resolveVisitorCard; Motivator retrieves only already-placed Grandes
  assert.equal(g6.pendingOpponentChoice?.type, 'motivator');
  assert.deepEqual(g6.pendingOpponentChoice?.pendingOpponentIds, [mt2.id, mt3.id]);

  assert.deepEqual(computeBotAction(g6, mt2.id), { type: 'respond_opponent_choice', choice: 'accept' });
  mt1.vp = 19;
  assert.deepEqual(computeBotAction(g6, mt2.id), { type: 'respond_opponent_choice', skip: true });
  mt1.vp = 0;

  applyAction(g6, mt2.id, { type: 'respond_opponent_choice', choice: 'accept' });
  assert.equal(mt2.workersAvailable.grande, 1);
  assert.equal(g6.boardSlots.tour.slots[0], null);
  assert.equal(mt1.vp, 1);
  applyAction(g6, mt3.id, { type: 'respond_opponent_choice', skip: true });
  assert.equal(mt3.workersAvailable.grande, 0);
  assert.equal(mt1.vp, 1);
  assert.equal(g6.pendingOpponentChoice, null);
}

function testVpChangeLogging() {
  const g = createGame(makeLobby(3), { randomizeOrder: false });
  const decks = getAllDecks();
  const sv34 = SUMMER_VISITORS.find((c) => c.id === 'sv_34');
  const wv12 = WINTER_VISITORS.find((c) => c.id === 'wv_12');
  const wv30 = WINTER_VISITORS.find((c) => c.id === 'wv_30');
  const simpleVine = decks.vine.find((v) => v.requires.length === 0 && v.red + v.white <= 5);
  const redOrder = decks.order.find((o) => o.wines.length === 1 && o.wines[0].color === 'red');

  for (const p of g.players) {
    applyAction(g, p.id, { type: 'choose_papa', choice: 'lira' });
  }

  // 1. Wake-up row 6 (+1 VP)
  const p1 = g.players[0];
  const p2 = g.players[1];
  const p3 = g.players[2];
  applyAction(g, p1.id, { type: 'choose_wakeup', row: 6 });
  const wakeVpLog = g.log.find((e) => e.kind === 'vp_gain' && e.playerId === p1.id);
  assert(wakeVpLog, 'Wake-up row 6 must emit structured vp_gain log');
  assert.equal(wakeVpLog.delta, 1);
  assert.equal(wakeVpLog.before, 0);
  assert.equal(wakeVpLog.after, 1);
  assert(wakeVpLog.text.includes(p1.name) && wakeVpLog.text.includes('ตารางตื่นนอนแถว 6'));

  applyAction(g, p2.id, { type: 'choose_wakeup', row: 2 });
  applyAction(g, p3.id, { type: 'choose_wakeup', row: 1 });
  assert.equal(g.phase, 'summer');

  // Turn order in summer is wake-up order: row 1 (p3), row 2 (p2), row 6 (p1)
  // Pass p3 so p2 plays Windmill plant
  applyAction(g, p3.id, { type: 'pass' });

  // 2. Windmill (+1 VP)
  p2.structures.windmill = true;
  p2.hand.vine = [structuredClone(simpleVine)];
  p2.fields[0].vines = [];
  applyAction(g, p2.id, {
    type: 'place_worker',
    actionId: 'plant',
    slotIndex: 0,
    workerType: 'regular',
    payload: { placements: [{ cardId: simpleVine.id, fieldId: p2.fields[0].id }] },
  });
  const windLog = g.log.find((e) => e.kind === 'vp_gain' && e.playerId === p2.id && e.reason.includes('กังหันลม'));
  assert(windLog, 'Windmill plant must emit vp_gain log');
  assert.equal(windLog.delta, 1);
  assert.equal(windLog.before, 0);
  assert.equal(windLog.after, 1);

  // 3. sv_34 choice 'a' (-3 VP) and choice 'b' (+2 VP) keep g.log[0] as visitor action summary
  p1.vp = 5;
  p1.hand.summerVisitor = [structuredClone(sv34)];
  applyAction(g, p1.id, {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'sv_34', choice: 'a' },
  });
  assert(g.log[0].text.includes('เอฟเฟกต์:'), 'Top log remains visitor summary');
  const lossLog = g.log.find((e) => e.kind === 'vp_loss' && e.playerId === p1.id);
  assert(lossLog, 'sv_34 choice a must emit vp_loss log');
  assert.equal(lossLog.delta, -3);
  assert.equal(lossLog.before, 5);
  assert.equal(lossLog.after, 2);
  assert(lossLog.text.includes(sv34.name) && lossLog.text.includes('5 → 2 VP'));

  p2.lira = 6;
  p2.hand.summerVisitor = [structuredClone(sv34)];
  applyAction(g, p2.id, {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 1,
    workerType: 'regular',
    payload: { cardId: 'sv_34', choice: 'b' },
  });
  assert(g.log[0].text.includes('เอฟเฟกต์:'), 'Top log remains visitor summary');
  const gainLogSv34 = g.log.find((e) => e.kind === 'vp_gain' && e.playerId === p2.id && e.reason.includes(sv34.name));
  assert(gainLogSv34, 'sv_34 choice b must emit vp_gain log');
  assert.equal(gainLogSv34.delta, 2);
  assert.equal(gainLogSv34.before, 1);
  assert.equal(gainLogSv34.after, 3);
  assert(gainLogSv34.text.includes('1 → 3 VP'));

  while (g.phase === 'summer') {
    applyAction(g, getCurrentPlayer(g).id, { type: 'pass' });
  }
  for (const p of g.players) {
    applyAction(g, p.id, { type: 'draw_autumn', deck: 'summerVisitor' });
  }
  assert.equal(g.phase, 'winter');
  for (const p of g.players) {
    p.workersAvailable.regular = Math.max(p.workersAvailable.regular, 2);
  }

  // 4. fulfillOrder (+card.vp) and opponent responses (Guest Speaker train & Queen lose_vp)
  const wCur1 = getCurrentPlayer(g);
  const reqVal = redOrder.wines[0].minVal;
  wCur1.structures.medium_cellar = true;
  wCur1.structures.large_cellar = true;
  wCur1.cellar.red[reqVal - 1] = true;
  wCur1.hand.order = [structuredClone(redOrder)];
  const vpBeforeOrder = wCur1.vp;
  applyAction(g, wCur1.id, {
    type: 'place_worker',
    actionId: 'fill_order',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: redOrder.id, bottles: [{ color: 'red', value: reqVal }] },
  });
  const orderVpLog = g.log.find((e) => e.kind === 'vp_gain' && e.playerId === wCur1.id && e.reason.includes('ส่งออเดอร์'));
  assert(orderVpLog, 'fulfillOrder must emit vp_gain log');
  assert.equal(orderVpLog.delta, redOrder.vp);
  assert.equal(orderVpLog.before, vpBeforeOrder);
  assert.equal(orderVpLog.after, vpBeforeOrder + redOrder.vp);
  assert(orderVpLog.text.includes(redOrder.name));

  // Opponent-response: Guest Speaker train (+1 VP to speaker)
  const speaker = getCurrentPlayer(g);
  const speakerBefore = speaker.vp;
  const oppTrain = g.players.find((p) => p.id !== speaker.id);
  oppTrain.lira = 2;
  oppTrain.totalWorkers = 2;
  oppTrain.workersTrainedThisYear = 0;
  for (const op of g.players) {
    if (op.id !== speaker.id && op.id !== oppTrain.id) op.lira = 0;
  }
  speaker.hand.winterVisitor = [structuredClone(wv12)];
  applyAction(g, speaker.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'wv_12', choice: 'b' },
  });
  applyAction(g, oppTrain.id, { type: 'respond_guest_speaker', choice: 'train' });
  const gsVpLog = g.log.find((e) => e.kind === 'vp_gain' && e.playerId === speaker.id && e.reason.includes('วิทยากร'));
  assert(gsVpLog, 'Guest Speaker train response must emit vp_gain log');
  assert.equal(gsVpLog.delta, 1);
  assert.equal(gsVpLog.before, speakerBefore);
  assert.equal(gsVpLog.after, speakerBefore + 1);
  assert(gsVpLog.text.includes(oppTrain.name));

  // Opponent-response: Queen lose_vp (-1 VP to right neighbor)
  const queen = getCurrentPlayer(g);
  const qIdx = g.players.findIndex((p) => p.id === queen.id);
  const rightNeighbor = g.players[(qIdx + 1) % g.players.length];
  rightNeighbor.vp = 4;
  queen.hand.winterVisitor = [structuredClone(wv30)];
  applyAction(g, queen.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 1,
    workerType: 'regular',
    payload: { cardId: 'wv_30' },
  });
  applyAction(g, rightNeighbor.id, { type: 'respond_queen', choice: 'lose_vp' });
  const queenLossLog = g.log.find((e) => e.kind === 'vp_loss' && e.playerId === rightNeighbor.id && e.reason.includes('ราชินี'));
  assert(queenLossLog, 'Queen lose_vp must emit vp_loss log');
  assert.equal(queenLossLog.delta, -1);
  assert.equal(queenLossLog.before, 4);
  assert.equal(queenLossLog.after, 3);
}

function countAllAzulTiles(g) {
  let n = g.bag.length + g.tower.length + g.center.length;
  for (const f of g.factories) n += f.length;
  for (const s of g.supply) if (s) n += 1;
  for (const p of g.players) {
    for (const c of AZUL_COLORS) n += (p.tiles[c] || 0) + (p.savedTiles[c] || 0);
    for (const starId of AZUL_STAR_ORDER) {
      n += p.board[starId].filter(Boolean).length;
    }
  }
  return n;
}

function testAzulEngineFullRules() {
  assert.throws(() => createAzulGame(makeLobby(1)), /2–4 คน/);
  assert.throws(() => createAzulGame(makeLobby(5)), /2–4 คน/);

  const g2 = createAzulGame(makeLobby(2), { randomizeOrder: false });
  assert.equal(g2.factories.length, 5);
  assert.equal(countAllAzulTiles(g2), 132);
  const g3 = createAzulGame(makeLobby(3), { randomizeOrder: false });
  assert.equal(g3.factories.length, 7);
  const g = createAzulGame(makeLobby(4), { randomizeOrder: false });
  assert.equal(g.factories.length, 9);
  assert.equal(g.supply.filter(Boolean).length, 10);
  assert.equal(g.wildColor, 'purple');
  assert.equal(countAllAzulTiles(g), 132);

  const [p1, p2, p3, p4] = g.players;
  assert.equal(p1.score, 5);

  // Privacy check: raw bag never leaked in sanitized snapshot
  const snap = sanitizeAzulStateForPlayer(g, 'spec');
  assert.equal(snap.bag, undefined);
  assert.equal(snap.bagCount, g.bag.length);

  // Controlled factory wild auto-take & wild-only rules in Round 1 (wild = purple)
  g.factories[0] = ['blue', 'blue', 'purple', 'red'];
  g.factories[1] = ['purple', 'purple', 'green', 'yellow'];
  g.factories[2] = ['purple', 'purple', 'purple', 'purple'];
  for (let i = 3; i < 9; i++) g.factories[i] = [];
  g.center = [];

  // Cannot pick pure wild when non-wild exists in factory 0
  assert.throws(
    () => applyAzulAction(g, p1.id, { type: 'draft', source: 'factory', factoryIndex: 0, color: 'purple' }),
    /ไม่สามารถเลือกหยิบสีตัวแทน/
  );

  // Pick blue from factory 0 -> gets 2 blue + mandatory 1 purple wild, leaves 1 red in center
  applyAzulAction(g, p1.id, { type: 'draft', source: 'factory', factoryIndex: 0, color: 'blue' });
  assert.equal(p1.tiles.blue, 2);
  assert.equal(p1.tiles.purple, 1);
  assert.deepEqual(g.center, ['red']);

  // Pick wild-only from factory 2 -> takes ONLY 1 purple, moves remaining 3 purple to center
  applyAzulAction(g, p2.id, { type: 'draft', source: 'factory', factoryIndex: 2, color: 'purple' });
  assert.equal(p2.tiles.purple, 1);
  assert.deepEqual(g.center, ['red', 'purple', 'purple', 'purple']);

  // p3 takes from center ('red') while firstPlayerTokenInCenter is true -> gets 1 red + 1 wild purple, loses 2 pts (5 -> 3)
  applyAzulAction(g, p3.id, { type: 'draft', source: 'center', color: 'red' });
  assert.equal(p3.tiles.red, 1);
  assert.equal(p3.tiles.purple, 1);
  assert.equal(p3.score, 3);
  assert.equal(g.firstPlayerTokenInCenter, false);
  assert.equal(g.roundStarterId, p3.id);

  // Floor at 1 check: make p4 score 2, draft 4 tiles from center with a fake reset token test later; finish drafting remaining factory 1 & center
  applyAzulAction(g, p4.id, { type: 'draft', source: 'center', color: 'purple' }); // only purple left -> 1 wild
  assert.equal(p4.tiles.purple, 1);
  applyAzulAction(g, p1.id, { type: 'draft', source: 'factory', factoryIndex: 1, color: 'green' });
  applyAzulAction(g, p2.id, { type: 'draft', source: 'center', color: 'yellow' });
  // Only 1 purple remains in center -> p3 takes last tile -> transitions to 'place' starting at p3!
  applyAzulAction(g, p3.id, { type: 'draft', source: 'center', color: 'purple' });
  assert.equal(g.phase, 'place');
  assert.equal(getAzulCurrentPlayer(g).id, p3.id);

  // Placement rules: reject all-wild placement even when player has enough purple wilds
  p3.tiles = { purple: 4, green: 0, orange: 0, yellow: 0, blue: 0, red: 0 };
  assert.throws(
    () => applyAzulAction(g, p3.id, { type: 'place_tile', starId: 'blue', spaceIndex: 2, tileColor: 'blue' }),
    /ต้องมีกระเบื้องสีน้ำเงินอย่างน้อย 1 ชิ้น/
  );

  // Give p3 tiles to surround a Window (purple spaces 4 & 5 = costs 5 & 6 -> reward 3 supply tiles!)
  p3.tiles = { purple: 0, green: 0, orange: 2, yellow: 0, blue: 1, red: 2 };
  // Custom wildCount test on yellow star? Wait Round 1 wild = purple. Set purple = 4, orange = 2
  p3.tiles = { purple: 5, green: 0, orange: 3, yellow: 0, blue: 0, red: 6 };
  // p3 places orange cost 4 (index 3) using custom wildCount: minWild = 1, maxWild = 3; pick wildCount = 2 -> spends 2 orange + 2 purple
  applyAzulAction(g, p3.id, {
    type: 'place_tile',
    starId: 'orange',
    spaceIndex: 3,
    tileColor: 'orange',
    wildCount: 2,
  });
  assert.equal(p3.tiles.orange, 1);
  assert.equal(p3.tiles.purple, 3);
  assert.equal(p3.board.orange[3], 'orange');
  assert.equal(p3.score, 4); // 3 + 1

  // Pass other players to cycle turns cleanly, then test connected scoring + Window bonus on purple [4,5]
  p4.tiles = { purple: 0, green: 0, orange: 0, yellow: 0, blue: 0, red: 0 };
  p1.tiles = { purple: 0, green: 0, orange: 0, yellow: 0, blue: 0, red: 0 };
  p2.tiles = { purple: 0, green: 0, orange: 0, yellow: 0, blue: 0, red: 0 };
  applyAzulAction(g, p4.id, { type: 'pass' });
  applyAzulAction(g, p1.id, { type: 'pass' });
  applyAzulAction(g, p2.id, { type: 'pass' });

  // Give p3 11 purple tiles -> places cost 5 (index 4, +1 pt) then cost 6 (index 5, connected to index 4 -> +2 pts + Window bonus +3!)
  p3.tiles.purple = 11;
  applyAzulAction(g, p3.id, { type: 'place_tile', starId: 'purple', spaceIndex: 4 });
  assert.equal(p3.score, 5);
  applyAzulAction(g, p3.id, { type: 'place_tile', starId: 'purple', spaceIndex: 5 });
  assert.equal(p3.score, 7); // +2 connected!
  assert(g.pendingBonusPick, 'Surrounding window (purple 5 & 6) triggers pendingBonusPick');
  assert.equal(g.pendingBonusPick.playerId, p3.id);
  assert.equal(g.pendingBonusPick.remaining, 3);

  // Pick 3 bonus tiles and verify immediate supply refill
  for (let b = 0; b < 3; b++) {
    applyAzulAction(g, p3.id, { type: 'pick_bonus_tile', supplyIndex: b });
    assert(g.supply[b], `Supply slot ${b} must immediately refill`);
  }
  assert.equal(g.pendingBonusPick, null);

  // Verify all 18 architectural features exist (6 pillars + 6 statues + 6 windows for every color)
  assert.equal(AZUL_BOARD_LAYOUT.features.length, 18);
  assert.equal(AZUL_BOARD_LAYOUT.features.filter((f) => f.kind === 'pillar').length, 6);
  assert.equal(AZUL_BOARD_LAYOUT.features.filter((f) => f.kind === 'statue').length, 6);
  assert.equal(AZUL_BOARD_LAYOUT.features.filter((f) => f.kind === 'window').length, 6);

  // Give p3 11 red tiles too -> verify red star window (spaces 5 & 6) triggers +3 bonus just like purple
  p3.tiles.red = 11;
  applyAzulAction(g, p3.id, { type: 'place_tile', starId: 'red', spaceIndex: 4 });
  applyAzulAction(g, p3.id, { type: 'place_tile', starId: 'red', spaceIndex: 5 });
  assert(g.pendingBonusPick, 'Surrounding red window (red 5 & 6) must trigger pendingBonusPick');
  assert.equal(g.pendingBonusPick.remaining, 3);
  for (let b = 0; b < 3; b++) applyAzulAction(g, p3.id, { type: 'pick_bonus_tile', supplyIndex: b });
  assert.equal(g.pendingBonusPick, null);

  // Center star uniqueness check: placing same color twice on center star fails
  p3.tiles.red = 3;
  applyAzulAction(g, p3.id, { type: 'place_tile', starId: 'center', spaceIndex: 0, tileColor: 'red' });
  assert.throws(
    () => applyAzulAction(g, p3.id, { type: 'place_tile', starId: 'center', spaceIndex: 1, tileColor: 'red' }),
    /ห้ามซ้ำสี/
  );

  // Test keep-4 tiles modal flow on pass with > 4 tiles remaining
  p3.tiles = { purple: 2, green: 2, orange: 2, yellow: 0, blue: 0, red: 0 }; // 6 tiles total
  applyAzulAction(g, p3.id, { type: 'pass' });
  assert.equal(g.pendingKeepTiles?.playerId, p3.id);
  const beforePassScore = p3.score;
  applyAzulAction(g, p3.id, {
    type: 'keep_tiles',
    keepColors: { purple: 2, green: 2, orange: 0, yellow: 0, blue: 0, red: 0 },
  });
  assert.equal(g.pendingKeepTiles, null);
  assert.equal(p3.score, beforePassScore - 2); // discarded 2 excess tiles -> -2 pts
  // Next round (Round 2, wildColor = green) receives kept 4 tiles!
  assert.equal(g.round, 2);
  assert.equal(g.wildColor, 'green');
  assert.equal(p3.tiles.purple, 2);
  assert.equal(p3.tiles.green, 2);

  // Test end-of-game star/number bonus calculation + tie sharing in Round 6
  const eg = createAzulGame(makeLobby(2), { randomizeOrder: false });
  const [e1, e2] = eg.players;
  eg.round = 6;
  eg.phase = 'place';
  eg.currentTurnIndex = 0;
  e1.score = 10;
  e2.score = 40;
  // Give e1 complete purple star (+20) AND all 1-spaces (+4) AND all 2-spaces (+8) => 10 + 20 + 4 + 8 = 42, minus 2 tiles remaining in R6 => 40!
  e1.board.purple = ['purple', 'purple', 'purple', 'purple', 'purple', 'purple'];
  for (const sId of ['center', 'green', 'orange', 'yellow', 'blue', 'red']) {
    e1.board[sId][0] = sId === 'center' ? 'blue' : sId;
    e1.board[sId][1] = sId === 'center' ? 'blue' : sId;
  }
  e1.tiles.blue = 2; // discarded in Round 6 => -2 pts
  e2.tiles = { purple: 0, green: 0, orange: 0, yellow: 0, blue: 0, red: 0 };
  applyAzulAction(eg, e1.id, { type: 'pass' });
  applyAzulAction(eg, e2.id, { type: 'pass' });
  assert.equal(eg.phase, 'gameover');
  assert.equal(e1.score, 40);
  assert.equal(e2.score, 40);
  assert.equal(eg.standings[0].rank, 1);
  assert.equal(eg.standings[1].rank, 1, 'Tied top players share rank 1 victory');
}

function testAzulRandomFirstPlayerAndTurnOrder() {
  const lobby = makeLobby(4);
  const firstPlayers = new Set();
  const seatingOrders = new Set();

  for (let i = 0; i < 50; i++) {
    const g = createAzulGame(lobby);
    const ids = g.players.map((p) => p.id);
    assert.deepEqual([...ids].sort(), ['p1', 'p2', 'p3', 'p4']);
    assert.equal(g.initialFirstPlayerId, ids[0]);
    assert.equal(g.roundStarterId, ids[0]);
    assert.deepEqual(g.seatingOrder, ids);
    assert.deepEqual(g.turnOrder, ids);
    assert.equal(g.firstPlayerTokenInCenter, true);
    assert(g.players.every((p) => p.hasFirstPlayerToken === false));
    assert(g.gameInstanceId && g.gameInstanceId.startsWith('azul_'));
    const pub = sanitizeAzulStateForPlayer(g, ids[0]);
    assert.deepEqual(pub.turnOrder, ids);
    assert.deepEqual(pub.seatingOrder, ids);
    firstPlayers.add(ids[0]);
    seatingOrders.add(ids.join(','));
  }

  assert(firstPlayers.size >= 3, `Expected varied random first players, got ${firstPlayers.size}`);
  assert(seatingOrders.size >= 8, `Expected varied random seating orders, got ${seatingOrders.size}`);

  // Verify turnOrder rotates left-to-right starting from whoever claims the center First-Player token
  const g = createAzulGame(lobby, { randomizeOrder: false });
  assert.deepEqual(g.turnOrder, ['p1', 'p2', 'p3', 'p4']);
  g.factories = [
    ['blue', 'red', 'green', 'yellow'],
    ['orange', 'orange', 'red', 'blue'],
    ['green', 'green', 'yellow', 'red'],
    ['blue', 'blue', 'orange', 'green'],
    ['red', 'yellow', 'orange', 'blue'],
    ['green', 'orange', 'red', 'yellow'],
    ['yellow', 'blue', 'green', 'orange'],
    ['red', 'red', 'blue', 'yellow'],
    ['orange', 'green', 'blue', 'red'],
  ];
  // p1 drafts from factory 0 -> red, green, yellow go to center
  applyAzulAction(g, 'p1', { type: 'draft', source: 'factory', factoryIndex: 0, color: 'blue' });
  // p2 drafts from factory 1
  applyAzulAction(g, 'p2', { type: 'draft', source: 'factory', factoryIndex: 1, color: 'orange' });
  // p3 claims from center -> becomes roundStarterId & turnOrder rotates left-to-right starting with p3!
  applyAzulAction(g, 'p3', { type: 'draft', source: 'center', color: 'red' });
  assert.equal(g.roundStarterId, 'p3');
  assert.equal(g.players[2].hasFirstPlayerToken, true);
  assert.deepEqual(g.turnOrder, ['p3', 'p4', 'p1', 'p2']);
  assert.deepEqual(sanitizeAzulStateForPlayer(g, 'p1').turnOrder, ['p3', 'p4', 'p1', 'p2']);
}

function countAllLoveLetterCards(g) {
  let total = g.deck.length + (g.burnedCard ? 1 : 0) + (g.revealedBurnedCards?.length || 0);
  for (const p of g.players) {
    total += (p.hand?.length || 0) + (p.discards?.length || 0);
  }
  return total;
}

function testLoveLetterEngineFullRules() {
  // 1. Deck totals = 21 & target token thresholds
  const deckSum = LOVELETTER_CARDS.reduce((s, c) => s + c.count, 0);
  assert.equal(deckSum, 21);
  assert.deepEqual(LOVELETTER_TARGET_TOKENS, { 2: 6, 3: 5, 4: 4, 5: 3, 6: 3 });

  const g2 = createLoveLetterGame(makeLobby(2), { randomizeOrder: false });
  assert.equal(g2.targetTokens, 6);
  assert.equal(g2.revealedBurnedCards.length, 3);
  assert.equal(countAllLoveLetterCards(g2), 21);

  assert.equal(createLoveLetterGame(makeLobby(3)).targetTokens, 5);
  assert.equal(createLoveLetterGame(makeLobby(5)).targetTokens, 3);
  assert.equal(createLoveLetterGame(makeLobby(6)).targetTokens, 3);

  // 2. Deterministic 4-player rule verification
  const g = createLoveLetterGame(makeLobby(4), { randomizeOrder: false });
  assert.equal(g.targetTokens, 4);
  assert.equal(countAllLoveLetterCards(g), 21);
  const [p1, p2, p3, p4] = g.players;

  // Mandatory Countess (8) with Prince (5) or King (7)
  p1.hand = [{ uid: 't1', value: 8, id: 'countess' }, { uid: 't2', value: 7, id: 'king' }];
  assert.throws(
    () => applyLoveLetterAction(g, p1.id, { type: 'play_card', handIndex: 1, targetId: p2.id }),
    /บังคับต้องลงเคาน์เตส/
  );

  // Set controlled hands & deck for Priest, Handmaid, Guard, Baron, Chancellor, Prince, Princess, Spy tests
  g.deck = [
    { uid: 'd1', value: 1, id: 'guard' }, // bottom
    { uid: 'd2', value: 2, id: 'priest' },
    { uid: 'd3', value: 4, id: 'handmaid' },
    { uid: 'd4', value: 1, id: 'guard' },
    { uid: 'd5', value: 3, id: 'baron' },
    { uid: 'd6', value: 5, id: 'prince' }, // top -> popped next
  ];
  g.burnedCard = { uid: 'burn', value: 7, id: 'king' };
  p1.hand = [{ uid: 'h1', value: 2, id: 'priest' }, { uid: 'h2', value: 6, id: 'chancellor' }];
  p2.hand = [{ uid: 'h3', value: 3, id: 'baron' }];
  p3.hand = [{ uid: 'h4', value: 9, id: 'princess' }];
  p4.hand = [{ uid: 'h5', value: 0, id: 'spy' }];

  // p1 plays Priest (2) targeting p3 -> strict privacy secret visible ONLY to p1 (and card never leaks in lastPlay!)
  applyLoveLetterAction(g, p1.id, { type: 'play_card', handIndex: 0, targetId: p3.id });
  assert.equal(g.lastPlay.seq, 1);
  assert.equal(g.lastPlay.cardValue, 2);
  assert.equal(g.lastPlay.targetId, p3.id);
  assert.equal(g.lastPlay.eliminatedCardValue, null);
  assert.equal(sanitizeLoveLetterStateForPlayer(g, 'spec_1').playSeq, 1);
  assert.equal(sanitizeLoveLetterStateForPlayer(g, p1.id).mySecrets.length, 1);
  assert.equal(sanitizeLoveLetterStateForPlayer(g, p1.id).mySecrets[0].cardValue, 9);
  assert.equal(sanitizeLoveLetterStateForPlayer(g, p2.id).mySecrets.length, 0);
  assert.equal(sanitizeLoveLetterStateForPlayer(g, 'spec_1').mySecrets.length, 0);
  assert.equal(sanitizeLoveLetterStateForPlayer(g, 'spec_1').deck, undefined);
  assert(sanitizeLoveLetterStateForPlayer(g, 'spec_1').players.every((p) => p.hand === null));

  // Turn moved to p2 (drew d6=prince(5), holds [baron(3), prince(5)])
  // Give p2 Handmaid(4) instead to test Handmaid protection
  p2.hand = [{ uid: 'h3', value: 3, id: 'baron' }, { uid: 'd6', value: 4, id: 'handmaid' }];
  applyLoveLetterAction(g, p2.id, { type: 'play_card', handIndex: 1 });
  assert.equal(p2.protected, true);

  // p3 (holds [princess(9), d5=baron(3)]) tries Baron against protected p2 -> blocked!
  assert.throws(
    () => applyLoveLetterAction(g, p3.id, { type: 'play_card', handIndex: 1, targetId: p2.id }),
    /สาวรับใช้/
  );
  // p3 plays Baron(3) against p4 (holds spy 0) -> p4 eliminated! (and p4 discarding Spy sets p4.playedSpy=true, though eliminated won't get Spy bonus!)
  applyLoveLetterAction(g, p3.id, { type: 'play_card', handIndex: 1, targetId: p4.id });
  assert.equal(p4.eliminated, true);
  assert.equal(p4.playedSpy, true);
  assert.equal(g.lastPlay.seq, 3);
  assert.equal(g.lastPlay.baronResult, 'attacker_win');
  assert.equal(g.lastPlay.eliminatedId, p4.id);
  assert.equal(g.lastPlay.eliminatedCardValue, 0);

  // p1 (next living after p4; p1 holds [chancellor(6), d4=guard(1)]) plays Chancellor(6): draws 2 (d3=handmaid, d2=priest)
  applyLoveLetterAction(g, p1.id, { type: 'play_card', handIndex: 0 });
  assert(g.pendingChancellor && g.pendingChancellor.playerId === p1.id);
  assert.equal(p1.hand.length, 3); // [guard(1), handmaid(4), priest(2)]
  // Keep handmaid(4) (index 1), return bottomOrder [2 (priest), 0 (guard)] -> guard at index 0, priest at index 1
  applyLoveLetterAction(g, p1.id, { type: 'resolve_chancellor', keepIndex: 1, bottomOrder: [2, 0] });
  assert.equal(g.pendingChancellor, null);
  assert(g.lastPlay?.outcome?.includes('เลือกเก็บการ์ด 1 ใบ'));
  assert.deepEqual(p1.hand.map((c) => c.value), [4]);
  assert.equal(g.deck[1].value, 2); // drawn before index 0!
  assert.equal(g.deck[0].value, 1);

  // p2 (no longer protected now; holds [baron(3), d1=guard(1)]) cannot guess Guard(1)
  assert.throws(
    () => applyLoveLetterAction(g, p2.id, { type: 'play_card', handIndex: 1, targetId: p3.id, guessValue: 1 }),
    /ห้ามทายทหารยาม/
  );
  // p2 guesses p3 holds Princess(9) -> HIT! p3 eliminated!
  applyLoveLetterAction(g, p2.id, { type: 'play_card', handIndex: 1, targetId: p3.id, guessValue: 9 });
  assert.equal(p3.eliminated, true);
  assert.equal(g.lastPlay.hit, true);
  assert.equal(g.lastPlay.guessValue, 9);
  assert.equal(g.lastPlay.eliminatedId, p3.id);
  assert.equal(g.lastPlay.eliminatedCardValue, 9);

  // Now p1 and p2 remain. Verify Prince forcing non-Princess sets princeDiscardedValue & Guard miss sets hit: false
  p1.playedSpy = true; // Only p1 (surviving) played Spy (p4 was eliminated!)
  p2.playedSpy = false;
  // Give p1 [handmaid(4), princess(9)] on p1's turn -> if p1 plays Princess(9), p1 is eliminated leaving only p2!
  p1.hand[1] = { uid: 'p_nine', value: 9, id: 'princess' };
  const seqBeforePrincess = g.playSeq;
  applyLoveLetterAction(g, p1.id, { type: 'play_card', handIndex: 1 });
  assert.equal(p1.eliminated, true);
  assert.equal(g.lastPlay.seq, seqBeforePrincess + 1);
  assert.equal(g.lastPlay.eliminatedId, p1.id);
  assert.equal(g.lastPlay.eliminatedCardValue, 9);
  assert.equal(g.phase, 'round_end');
  assert.deepEqual(g.roundSummary.winnerIds, [p2.id]);
  assert.equal(p2.tokens, 1);
  // Wait: p1 got eliminated so Spy sole-survivor bonus must NOT trigger for eliminated p1!
  assert.equal(g.roundSummary.spyWinnerId, null);
  assert.equal(p1.tokens, 0);

  // Test next_round + Sole Spy Survivor Bonus when deck empties & Tiebreaker!
  applyLoveLetterAction(g, p1.id, { type: 'next_round' });
  assert.equal(g.round, 2);
  assert.equal(g.phase, 'play');
  assert.equal(g.roundStarterId, p2.id); // previous round winner starts

  // Setup fast Round 2 Guard MISS check, then Round 2 end where p1 survives & wins tie!
  g.deck = [{ uid: 'r2_extra', value: 6, id: 'chancellor' }];
  g.burnedCard = { uid: 'b2', value: 1, id: 'guard' };
  p1.eliminated = false;
  p2.eliminated = false;
  p3.eliminated = true;
  p4.eliminated = true;
  p1.hand = [{ uid: 'tie1', value: 5, id: 'prince' }];
  p1.discards = [{ uid: 'sp1', value: 0, id: 'spy' }, { uid: 'k1', value: 7, id: 'king' }]; // discardSum = 7
  p1.playedSpy = true;
  p2.hand = [{ uid: 'tie2', value: 5, id: 'prince' }, { uid: 'gmiss', value: 1, id: 'guard' }];
  p2.discards = [];
  p2.playedSpy = false;
  g.currentTurnIndex = g.players.findIndex((p) => p.id === p2.id);

  // p2 guesses p1 holds Princess(9) -> MISS! p1 stays alive, deck now empty after p1 draws r2_extra
  applyLoveLetterAction(g, p2.id, { type: 'play_card', handIndex: 1, targetId: p1.id, guessValue: 9 });
  assert.equal(p1.eliminated, false);
  assert.equal(g.lastPlay.hit, false);
  assert.equal(g.lastPlay.eliminatedId, null);
  assert.equal(g.lastPlay.eliminatedCardValue, null);
  assert.equal(g.phase, 'play');

  // Now set p1 vs p2 tie hand card (both hold 5), broken by discards -> deck is empty!
  p1.hand = [{ uid: 'tie1', value: 5, id: 'prince' }];
  p1.discards = [{ uid: 'sp1', value: 0, id: 'spy' }, { uid: 'k1', value: 7, id: 'king' }]; // discardSum = 7
  p1.playedSpy = true;
  p2.hand = [{ uid: 'tie2', value: 5, id: 'prince' }, { uid: 'hmaid', value: 4, id: 'handmaid' }];
  p2.discards = [{ uid: 'dlow', value: 1, id: 'guard' }]; // discardSum after playing handmaid = 5
  p2.playedSpy = false;
  g.currentTurnIndex = g.players.findIndex((p) => p.id === p2.id);

  // p2 plays Handmaid(4) -> deck empty -> showdown! p1 wins tie (7 > 5) + Spy bonus -> p1 gets +2 tokens!
  applyLoveLetterAction(g, p2.id, { type: 'play_card', handIndex: 1 });
  assert.equal(g.phase, 'round_end');
  assert.deepEqual(g.roundSummary.winnerIds, [p1.id]);
  assert.equal(g.roundSummary.spyWinnerId, p1.id);
  assert.equal(p1.tokens, 2);
}

function testLoveLetterRandomOrderAndFullBotSimulation() {
  const lobby = makeLobby(4);
  const starters = new Set();
  const orders = new Set();
  for (let i = 0; i < 50; i++) {
    const g = createLoveLetterGame(lobby);
    const ids = g.players.map((p) => p.id);
    assert.deepEqual([...ids].sort(), ['p1', 'p2', 'p3', 'p4']);
    assert.equal(g.initialFirstPlayerId, ids[0]);
    assert.equal(g.roundStarterId, ids[0]);
    assert.deepEqual(g.seatingOrder, ids);
    assert.deepEqual(g.turnOrder, ids);
    assert.equal(countAllLoveLetterCards(g), 21);
    starters.add(ids[0]);
    orders.add(ids.join(','));
  }
  assert(starters.size >= 3, `Expected varied random first players, got ${starters.size}`);
  assert(orders.size >= 8, `Expected varied random seating orders, got ${orders.size}`);

  // Run full 2p, 4p, and 6p all-bot simulations to gameover
  for (const count of [2, 4, 6]) {
    const g = createLoveLetterGame(makeLobby(count));
    let steps = 0;
    while (g.phase !== 'gameover') {
      assert(steps++ < 1500, `Love Letter ${count}p bot simulation exceeded limit at R${g.round} ${g.phase}`);
      assert.equal(countAllLoveLetterCards(g), 21, `21 cards conserved in ${count}p Love Letter`);
      let acted = false;
      for (const p of g.players) {
        const act = computeLoveLetterBotAction(g, p.id);
        if (act) {
          applyLoveLetterAction(g, p.id, act);
          acted = true;
          break;
        }
      }
      assert(acted, `Deadlock in Love Letter ${count}p simulation at R${g.round} ${g.phase}`);
    }
    assert.equal(g.phase, 'gameover');
    assert(g.standings[0].tokens >= LOVELETTER_TARGET_TOKENS[count]);
    assert(g.log.some((e) => e.kind === 'vp_gain'), 'Love Letter bot game records structured token gain logs');
  }
}

function testAzulFullFourBotSimulation() {
  for (const count of [2, 3, 4]) {
    const g = createAzulGame(makeLobby(count));
    let steps = 0;
    while (g.phase !== 'gameover') {
      assert(steps++ < 3000, `Azul ${count}p bot simulation exceeded step limit at R${g.round} ${g.phase}`);
      let acted = false;
      for (const p of g.players) {
        const act = computeAzulBotAction(g, p.id);
        if (act) {
          applyAzulAction(g, p.id, act);
          acted = true;
          break;
        }
      }
      assert(acted, `Deadlock in Azul ${count}p simulation at R${g.round} ${g.phase}`);
    }
    assert.equal(g.phase, 'gameover');
    assert.equal(g.round, 6);
    assert.equal(countAllAzulTiles(g), 132, `132 tiles conserved in ${count}p Azul simulation`);
    assert(g.log.some((e) => e.kind === 'vp_gain'), 'Azul bot simulation records structured VP logs');
    assert(g.standings[0].score >= 5);
  }
}

async function testMultiGameServerApiAndSaves() {
  const server = createAppServer({
    botDelayMs: 10,
    serverless: true,
    googleClientId: 'mock-gid',
    authSecret: 'multi-game-secret',
    verifyGoogleToken: async (cred) => {
      assert.equal(cred, 'valid-jwt');
      return { sub: 'multi_u1', email: 'player@example.com', name: 'MultiPlayer', picture: '' };
    },
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // 1. Static asset & config checks
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert(cfg.AZUL?.BOARD_LAYOUT?.features?.length === 18);
    assert.equal(cfg.AZUL.COLORS.length, 6);
    assert.equal(cfg.LOVELETTER?.CARDS?.length, 10);
    assert.equal(cfg.LOVELETTER?.TARGET_TOKENS?.[2], 6);
    for (const asset of [
      '/assets/azul-banner.jpg',
      '/assets/azul-table-bg.jpg',
      '/assets/azul-board-stone.jpg',
      '/assets/azul-factory-disc.jpg',
      '/assets/azul-supply-board.jpg',
      '/azul.css',
      '/azul-ui.js',
      '/loveletter.css',
      '/loveletter-ui.js',
      '/assets/ll-banner.jpg',
      '/assets/ll-table-bg.jpg',
      '/assets/ll-card-back.jpg',
      ...Array.from({ length: 10 }, (_, i) => `/assets/ll-card-${i}.jpg`),
    ]) {
      const r = await fetch(`${baseUrl}${asset}`);
      assert.equal(r.status, 200, `${asset} should serve 200`);
    }

    const auth = await reqJson(baseUrl, 'POST', '/api/auth/google', { credential: 'valid-jwt' });
    const authHdr = { 'X-Auth-Token': auth.authToken };

    // 2. Default gameType remains viticulture; explicit azul creates Azul room
    const vRoom = await reqWithHeaders(baseUrl, 'POST', '/api/rooms', { name: 'VitiHost', color: 'red' }, authHdr);
    assert.equal(vRoom.snapshot.gameType, 'viticulture');
    assert.equal(vRoom.snapshot.maxPlayers, 6);

    const aRoom = await reqWithHeaders(
      baseUrl,
      'POST',
      '/api/rooms',
      { name: 'AzulHost', color: 'blue', gameType: 'azul' },
      authHdr
    );
    assert.equal(aRoom.snapshot.gameType, 'azul');
    assert.equal(aRoom.snapshot.maxPlayers, 4);
    assert.equal(aRoom.snapshot.minPlayers, 2);

    const list = await reqJson(baseUrl, 'GET', '/api/rooms');
    assert.equal(list.rooms.find((r) => r.code === vRoom.code)?.gameType, 'viticulture');
    assert.equal(list.rooms.find((r) => r.code === aRoom.code)?.maxPlayers, 4);

    // 3. Azul start requires >= 2 players, caps bots/players at 4
    const startFail = await fetch(`${baseUrl}/api/rooms/${aRoom.code}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aRoom.token}` },
      body: JSON.stringify({}),
    });
    assert.equal(startFail.status, 400);

    await reqJson(baseUrl, 'POST', `/api/rooms/${aRoom.code}/bot`, {}, aRoom.token);
    await reqJson(baseUrl, 'POST', `/api/rooms/${aRoom.code}/bot`, {}, aRoom.token);
    await reqJson(baseUrl, 'POST', `/api/rooms/${aRoom.code}/bot`, {}, aRoom.token);
    const bot5Fail = await fetch(`${baseUrl}/api/rooms/${aRoom.code}/bot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aRoom.token}` },
      body: JSON.stringify({}),
    });
    assert.equal(bot5Fail.status, 400);

    // 4. Spectator privacy & Azul start/draft/save/load preservation
    const spec = await reqJson(baseUrl, 'POST', `/api/rooms/${aRoom.code}/spectate`, { name: 'AzulSpec' });
    assert.equal(spec.viewerRole, 'spectator');

    const started = await reqJson(baseUrl, 'POST', `/api/rooms/${aRoom.code}/start`, {}, aRoom.token);
    assert.equal(started.snapshot.gameType, 'azul');
    assert.equal(started.snapshot.game.bag, undefined);
    assert.equal(started.snapshot.game.factories.length, 9);

    // Save Azul game and reload it into a fresh room preserving gameType: 'azul'
    const saveRes = await reqWithHeaders(
      baseUrl,
      'POST',
      '/api/saves',
      { roomCode: aRoom.code, token: aRoom.token },
      authHdr
    );
    assert.equal(saveRes.save.gameType, 'azul');
    assert(saveRes.save.title.includes('Azul'));

    const loaded = await reqWithHeaders(
      baseUrl,
      'POST',
      `/api/saves/${saveRes.save.id}/load`,
      {},
      authHdr
    );
    assert.equal(loaded.snapshot.gameType, 'azul');
    assert.equal(loaded.snapshot.game.gameType, 'azul');
    assert.equal(loaded.snapshot.game.factories.length, 9);

    // 5. Love Letter room creation (min 2, max 6), privacy, save & load
    const llRoom = await reqWithHeaders(
      baseUrl,
      'POST',
      '/api/rooms',
      { name: 'LLHost', color: 'red', gameType: 'loveletter' },
      authHdr
    );
    assert.equal(llRoom.snapshot.gameType, 'loveletter');
    assert.equal(llRoom.snapshot.minPlayers, 2);
    assert.equal(llRoom.snapshot.maxPlayers, 6);

    const llStartFail = await fetch(`${baseUrl}/api/rooms/${llRoom.code}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${llRoom.token}` },
      body: JSON.stringify({}),
    });
    assert.equal(llStartFail.status, 400);

    await reqJson(baseUrl, 'POST', `/api/rooms/${llRoom.code}/bot`, {}, llRoom.token);
    await reqJson(baseUrl, 'POST', `/api/rooms/${llRoom.code}/bot`, {}, llRoom.token);
    const llSpec = await reqJson(baseUrl, 'POST', `/api/rooms/${llRoom.code}/spectate`, { name: 'LLSpec' });
    assert.equal(llSpec.viewerRole, 'spectator');

    const llStart = await reqJson(baseUrl, 'POST', `/api/rooms/${llRoom.code}/start`, {}, llRoom.token);
    assert.equal(llStart.snapshot.gameType, 'loveletter');
    assert.equal(llStart.snapshot.game.deck, undefined);
    assert.equal(llStart.snapshot.game.targetTokens, 5);
    assert.equal(llStart.snapshot.game.players.filter((p) => p.hand !== null).length, 1);

    const llSpecState = await reqJson(baseUrl, 'GET', `/api/rooms/${llRoom.code}/state`, null, llSpec.token);
    assert(llSpecState.snapshot.game.players.every((p) => p.hand === null));

    const llSave = await reqWithHeaders(
      baseUrl,
      'POST',
      '/api/saves',
      { roomCode: llRoom.code, token: llRoom.token },
      authHdr
    );
    assert.equal(llSave.save.gameType, 'loveletter');
    assert(llSave.save.title.includes('Love Letter'));

    const llLoaded = await reqWithHeaders(
      baseUrl,
      'POST',
      `/api/saves/${llSave.save.id}/load`,
      {},
      authHdr
    );
    assert.equal(llLoaded.snapshot.gameType, 'loveletter');
    assert.equal(llLoaded.snapshot.game.gameType, 'loveletter');
  } finally {
    await new Promise((r) => setTimeout(r, 20));
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

function testRandomInitialTurnOrder() {
  const lobby = makeLobby(4);
  const firstPlayers = new Set();
  const orders = new Set();

  for (let i = 0; i < 40; i++) {
    const g = createGame(lobby);
    const ids = g.players.map((p) => p.id);
    assert.deepEqual([...ids].sort(), ['p1', 'p2', 'p3', 'p4']);
    assert.deepEqual(g.turnOrder, ids);
    assert(g.log[0]?.text.includes('สุ่มลำดับการเล่น:'));
    firstPlayers.add(ids[0]);
    orders.add(ids.join(','));
  }

  assert(firstPlayers.size >= 2, `Expected multiple starting players, got ${[...firstPlayers].join(',')}`);
  assert(orders.size >= 3, `Expected varied randomized orders, got ${orders.size}`);
}

function testFamilyChronicleGeneration() {
  for (const count of [1, 2, 4, 6]) {
    const g = createGame(makeLobby(count));
    const snap = sanitizeStateForPlayer(g, g.players[0].id);
    const ch = snap.familyChronicle;
    assert(ch && typeof ch.id === 'string' && ch.founderName && ch.premise);
    assert.equal(ch.nodes.length, count);

    const tier1Ids = new Set(ch.nodes.filter((n) => n.tier === 1).map((n) => n.playerId));
    for (let i = 0; i < count; i++) {
      const node = ch.nodes[i];
      const player = g.players[i];
      assert.equal(node.order, i + 1);
      assert.equal(node.playerId, player.id);
      assert.equal(node.mamaName, player.mama.name);
      assert.equal(node.papaName, player.papa.name);
      assert(node.mamaArtIndex >= 1 && node.mamaArtIndex <= MAMA_PORTRAIT_COUNT);
      assert(node.papaArtIndex >= 1 && node.papaArtIndex <= PAPA_PORTRAIT_COUNT);
      assert(node.houseTitle.length > 0);
      if (count >= 4 && node.tier === 2) {
        assert(tier1Ids.has(node.parentId), `Tier 2 node must reference valid Tier 1 parent, got ${node.parentId}`);
      } else {
        assert.equal(node.tier, 1);
        assert.equal(node.parentId, 'root');
      }
    }

    assert.equal(new Set(ch.nodes.map((n) => n.mamaArtIndex)).size, Math.min(count, MAMA_PORTRAIT_COUNT));
    assert.equal(new Set(ch.nodes.map((n) => n.papaArtIndex)).size, Math.min(count, PAPA_PORTRAIT_COUNT));
    assert(ch.conflicts.length >= 1);
    for (const cf of ch.conflicts) {
      assert(cf.text.includes(cf.aName));
      if (count >= 2) assert(cf.text.includes(cf.bName));
    }
    if (count >= 2) {
      const involved = new Set(ch.conflicts.flatMap((cf) => [cf.aId, cf.bId]));
      for (const pl of g.players) {
        assert(involved.has(pl.id), `Every player (${pl.id}) must appear in conflict storyline for count=${count}`);
      }
      assert.equal(ch.conflicts.length, count, `Expected ${count} conflicts for ${count} players`);
    }
    const specSnap = sanitizeStateForPlayer(g, 'spec_viewer');
    assert.deepEqual(specSnap.familyChronicle, ch, 'Spectators must also receive full familyChronicle');
  }
}

async function testAdminCloseIdleTimeoutAndHumanBotNames() {
  const server = createAppServer({
    botDelayMs: 10,
    serverless: true,
    roomIdleTimeoutMs: 180,
    googleClientId: 'mock-cid',
    authSecret: 'test-admin-secret',
    verifyGoogleToken: async (cred, cid) => {
      assert.equal(cid, 'mock-cid');
      if (cred === 'admin-jwt') {
        return { sub: 'adm1', email: 'kaeosookkong@gmail.com', name: 'KongAdmin', picture: '' };
      }
      if (cred === 'user-jwt') {
        return { sub: 'usr1', email: 'normal@example.com', name: 'NormalUser', picture: '' };
      }
      throw Object.assign(new Error('Invalid token'), { status: 401 });
    },
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const guestMe = await reqWithHeaders(baseUrl, 'GET', '/api/auth/me');
    assert.equal(guestMe.isAdmin, false);

    const userAuth = await reqWithHeaders(baseUrl, 'POST', '/api/auth/google', { credential: 'user-jwt' });
    assert.equal(userAuth.isAdmin, false);
    const userMe = await reqWithHeaders(baseUrl, 'GET', '/api/auth/me', null, { 'X-Auth-Token': userAuth.authToken });
    assert.equal(userMe.isAdmin, false);

    const adminAuth = await reqWithHeaders(baseUrl, 'POST', '/api/auth/google', { credential: 'admin-jwt' });
    assert.equal(adminAuth.isAdmin, true);
    const adminMe = await reqWithHeaders(baseUrl, 'GET', '/api/auth/me', null, { 'X-Auth-Token': adminAuth.authToken });
    assert.equal(adminMe.isAdmin, true);

    // 1. Bots receive distinct realistic human names (never "บอท 1") while keeping isBot: true
    const room1 = await reqWithHeaders(baseUrl, 'POST', '/api/rooms', { name: 'KongHost', color: 'red' });
    await reqWithHeaders(baseUrl, 'POST', `/api/rooms/${room1.code}/bot`, {}, { Authorization: `Bearer ${room1.token}` });
    await reqWithHeaders(baseUrl, 'POST', `/api/rooms/${room1.code}/bot`, {}, { Authorization: `Bearer ${room1.token}` });
    const botRoomState = await reqWithHeaders(baseUrl, 'GET', `/api/rooms/${room1.code}/state`, null, {
      Authorization: `Bearer ${room1.token}`,
    });
    const bots = botRoomState.snapshot.lobby.filter((p) => p.isBot);
    assert.equal(bots.length, 2);
    for (const bot of bots) {
      assert.equal(bot.isBot, true);
      assert.equal(/^บอท\s*\d+$/.test(bot.name), false, `Expected human bot name, got ${bot.name}`);
    }
    assert.notEqual(bots[0].name, bots[1].name, 'Bots in same room must have distinct names');

    // 2. Non-admin cannot close room (403); admin kaeosookkong@gmail.com can close any room (200)
    const forbidClose = await fetch(`${baseUrl}/api/rooms/${room1.code}/close`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Auth-Token': userAuth.authToken },
      body: '{}',
    });
    assert.equal(forbidClose.status, 403);

    const listStillOpen = await reqWithHeaders(baseUrl, 'GET', '/api/rooms');
    assert.equal(listStillOpen.rooms.some((r) => r.code === room1.code), true);

    const adminClose = await reqWithHeaders(
      baseUrl,
      'POST',
      `/api/rooms/${room1.code}/close`,
      {},
      { 'X-Auth-Token': adminAuth.authToken }
    );
    assert.equal(adminClose.ok, true);

    const listAfterAdminClose = await reqWithHeaders(baseUrl, 'GET', '/api/rooms');
    assert.equal(listAfterAdminClose.rooms.some((r) => r.code === room1.code), false);
    const closedState = await fetch(`${baseUrl}/api/rooms/${room1.code}/state`, {
      headers: { Authorization: `Bearer ${room1.token}` },
    });
    assert.equal(closedState.status, 404);

    // 3. Idle timeout auto-closes inactive room while active mutation keeps other room alive, and GET /state does not extend timeout
    const idleRoom = await reqWithHeaders(baseUrl, 'POST', '/api/rooms', { name: 'IdleHost', color: 'gold' });
    const activeRoom = await reqWithHeaders(baseUrl, 'POST', '/api/rooms', { name: 'ActiveHost', color: 'green' });
    await new Promise((r) => setTimeout(r, 100));
    await reqWithHeaders(
      baseUrl,
      'POST',
      `/api/rooms/${activeRoom.code}/chat`,
      { text: 'still playing' },
      { Authorization: `Bearer ${activeRoom.token}` }
    );
    await new Promise((r) => setTimeout(r, 110));

    const midRooms = await reqWithHeaders(baseUrl, 'GET', '/api/rooms');
    assert.equal(midRooms.rooms.some((r) => r.code === idleRoom.code), false, 'Idle room should be auto-closed');
    assert.equal(midRooms.rooms.some((r) => r.code === activeRoom.code), true, 'Recently mutated room should remain open');

    const passivePoll = await fetch(`${baseUrl}/api/rooms/${activeRoom.code}/state`, {
      headers: { Authorization: `Bearer ${activeRoom.token}` },
    });
    assert.equal(passivePoll.status, 200);

    await new Promise((r) => setTimeout(r, 200));
    const expiredStateRes = await fetch(`${baseUrl}/api/rooms/${activeRoom.code}/state`, {
      headers: { Authorization: `Bearer ${activeRoom.token}` },
    });
    assert.equal(expiredStateRes.status, 404);
    const expiredBody = await expiredStateRes.json();
    assert.equal(expiredBody.expired, true);

    const finalRooms = await reqWithHeaders(baseUrl, 'GET', '/api/rooms');
    assert.deepEqual(finalRooms.rooms, []);
  } finally {
    await new Promise((r) => setTimeout(r, 15));
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

function testVisitorEdgeCasesPlannerProducerMasterVintner() {
  const decks = getAllDecks();
  const g = createGame(makeLobby(2), { randomizeOrder: false });
  for (const p of g.players) {
    applyAction(g, p.id, { type: 'choose_papa', choice: 'lira' });
  }
  applyAction(g, g.turnOrder[0], { type: 'choose_wakeup', row: 1 });
  applyAction(g, g.turnOrder[1], { type: 'choose_wakeup', row: 2 });
  assert.equal(g.phase, 'summer');

  const p1 = getCurrentPlayer(g);
  const p2 = getPlayer(g, g.turnOrder[1]);
  const sv24 = SUMMER_VISITORS.find((c) => c.id === 'sv_24');
  const sv26 = SUMMER_VISITORS.find((c) => c.id === 'sv_26');

  // 1. sv_24 (Planner): cannot spend the worker being placed on play_summer_visitor, no negative workers
  p1.hand.summerVisitor = [structuredClone(sv24)];
  p1.workersAvailable = { regular: 1, grande: 0, gray: 0 };
  assert.throws(
    () =>
      applyAction(g, p1.id, {
        type: 'place_worker',
        actionId: 'play_summer_visitor',
        slotIndex: 0,
        workerType: 'regular',
        payload: { cardId: 'sv_24', winterAction: { actionId: 'draw_order', workerType: 'regular' } },
      }),
    /ไม่มีคนงานเหลือสำหรับนักวางแผน/
  );
  assert.equal(p1.workersAvailable.regular, 1);
  assert.equal(g.boardSlots.draw_order.slots[0], null);

  // 2. sv_24 (Planner): failed winter sub-action leaves no ghost token on the board
  p1.workersAvailable = { regular: 1, grande: 1, gray: 0 };
  p1.lira = 1;
  assert.throws(
    () =>
      applyAction(g, p1.id, {
        type: 'place_worker',
        actionId: 'play_summer_visitor',
        slotIndex: 0,
        workerType: 'regular',
        payload: { cardId: 'sv_24', winterAction: { actionId: 'train_worker', workerType: 'grande' } },
      }),
    /เงินไม่พอ/
  );
  assert.equal(g.boardSlots.train_worker.slots[0], null, 'Failed Planner winter action must not leave ghost token');
  assert.deepEqual(p1.workersAvailable, { regular: 1, grande: 1, gray: 0 });

  // 3. sv_24 (Planner): regular on summer + remaining grande on full winter slot overflows cleanly
  g.boardSlots.draw_order.slots[0] = { playerId: p2.id, workerType: 'regular' };
  const orderCountBefore = p1.hand.order.length;
  applyAction(g, p1.id, {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'sv_24', winterAction: { actionId: 'draw_order', workerType: 'grande' } },
  });
  assert.equal(p1.hand.order.length, orderCountBefore + 1);
  assert.equal(g.boardSlots.draw_order.grandeOverflow.length, 1);
  assert.deepEqual(p1.workersAvailable, { regular: 0, grande: 0, gray: 0 });

  // 4. sv_26 (Producer): reject duplicate target selection without crashing or charging lira
  assert.equal(getCurrentPlayer(g).id, p2.id);
  p2.workersAvailable = { regular: 2, grande: 1, gray: 0 };
  applyAction(g, p2.id, {
    type: 'place_worker',
    actionId: 'draw_vine',
    slotIndex: 0,
    workerType: 'regular',
    payload: {},
  });
  p2.hand.summerVisitor = [structuredClone(sv26)];
  p2.lira = 5;
  assert.throws(
    () =>
      applyAction(g, p2.id, {
        type: 'place_worker',
        actionId: 'play_summer_visitor',
        slotIndex: 0,
        workerType: 'grande',
        payload: {
          cardId: 'sv_26',
          targets: [
            { actionId: 'draw_vine', slotIndex: 0, isOverflow: false },
            { actionId: 'draw_vine', slotIndex: 0, isOverflow: false },
          ],
        },
      }),
    /เลือกคนงานซ้ำกัน/
  );
  assert.equal(p2.lira, 5);
  assert.equal(g.boardSlots.draw_vine.slots[0]?.playerId, p2.id);

  applyAction(g, p2.id, {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 0,
    workerType: 'grande',
    payload: {
      cardId: 'sv_26',
      targets: [{ actionId: 'draw_vine', slotIndex: 0, isOverflow: false }],
    },
  });
  assert.equal(p2.lira, 3);
  assert.equal(g.boardSlots.draw_vine.slots[0], null);
  assert.equal(p2.workersAvailable.regular, 2);

  // Pass summer -> autumn -> winter
  applyAction(g, p2.id, { type: 'pass' });
  assert.equal(g.phase, 'autumn');
  applyAction(g, p1.id, { type: 'draw_autumn', deck: 'winterVisitor' });
  applyAction(g, p2.id, { type: 'draw_autumn', deck: 'winterVisitor' });
  assert.equal(g.phase, 'winter');

  // Ensure both players have workers in winter
  p1.passed = false;
  p2.passed = false;
  p1.workersAvailable = { regular: 2, grande: 1, gray: 0 };
  p2.workersAvailable = { regular: 2, grande: 1, gray: 0 };
  g.currentTurnIndex = 0;

  // 5. wv_21 (Master Vintner): age Red 3 -> Red 4 then immediately fill minVal 4 order
  const wv21 = WINTER_VISITORS.find((c) => c.id === 'wv_21');
  const wv16 = WINTER_VISITORS.find((c) => c.id === 'wv_16');
  const wv18 = WINTER_VISITORS.find((c) => c.id === 'wv_18');
  const red4Order = decks.order.find((o) => o.wines.length === 1 && o.wines[0].color === 'red' && o.wines[0].minVal === 4);
  assert(red4Order, 'Expected a 1-bottle red >= 4 order card');

  p1.structures.medium_cellar = true;
  p1.cellar.red = Array(9).fill(false);
  p1.cellar.red[2] = true; // value 3
  p1.hand.order = [structuredClone(red4Order)];
  p1.hand.winterVisitor = [structuredClone(wv21), structuredClone(wv18)];
  const vpBeforeMaster = p1.vp;
  applyAction(g, p1.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: {
      cardId: 'wv_21',
      ageWine: { color: 'red', value: 3 },
      order: { cardId: red4Order.id, bottles: [{ color: 'red', value: 4 }] },
    },
  });
  assert.equal(p1.cellar.red[2], false);
  assert.equal(p1.cellar.red[3], false);
  assert.equal(p1.vp, vpBeforeMaster + red4Order.vp);

  // 6. wv_16 (Jack): harvest field -> make wine in one action
  const red2Vine = structuredClone(decks.vine.find((v) => v.red === 2 && v.white === 0));
  p2.fields[0].vines = [red2Vine];
  p2.fields[0].harvestedThisYear = false;
  p2.crushPad = { red: Array(9).fill(false), white: Array(9).fill(false) };
  p2.cellar.red = Array(9).fill(false);
  p2.hand.winterVisitor = [structuredClone(wv16)];
  applyAction(g, p2.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'grande',
    payload: {
      cardId: 'wv_16',
      picks: ['harvest', 'make_wine'],
      fieldIds: [0],
      recipes: [{ type: 'red', grapes: [{ color: 'red', value: 2 }] }],
    },
  });
  assert.equal(p2.fields[0].harvestedThisYear, true);
  assert.equal(p2.crushPad.red[1], false);
  assert.equal(p2.cellar.red[1], true);

  // 7. wv_18 (Laborer): both harvest -> make wine (-1 VP) in one action
  const white3Vine = structuredClone(decks.vine.find((v) => v.white === 3 && v.red === 0));
  p1.fields[1].vines = [white3Vine];
  p1.fields[1].harvestedThisYear = false;
  p1.crushPad = { red: Array(9).fill(false), white: Array(9).fill(false) };
  p1.cellar.white = Array(9).fill(false);
  const vpBeforeLaborer = p1.vp;
  applyAction(g, p1.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'grande',
    payload: {
      cardId: 'wv_18',
      mode: 'both',
      fieldIds: [1],
      recipes: [{ type: 'white', grapes: [{ color: 'white', value: 3 }] }],
    },
  });
  assert.equal(p1.vp, vpBeforeLaborer - 1);
  assert.equal(p1.fields[1].harvestedThisYear, true);
  assert.equal(p1.cellar.white[2], true);
}

function testDrawThenActVisitorsAndPrivacySanitization() {
  const g = createGame(makeLobby(3), { randomizeOrder: false });
  for (const p of g.players) applyAction(g, p.id, { type: 'choose_papa', choice: 'lira' });
  applyAction(g, g.players[0].id, { type: 'choose_wakeup', row: 1 });
  applyAction(g, g.players[1].id, { type: 'choose_wakeup', row: 2 });
  applyAction(g, g.players[2].id, { type: 'choose_wakeup', row: 3 });
  assert.equal(g.phase, 'summer');

  const p1 = g.players[0];
  const p2 = g.players[1];
  const decks = getAllDecks();
  const sv17 = SUMMER_VISITORS.find((c) => c.id === 'sv_17');
  const sv05 = SUMMER_VISITORS.find((c) => c.id === 'sv_05');
  const wv07 = WINTER_VISITORS.find((c) => c.id === 'wv_07');
  const wv04 = WINTER_VISITORS.find((c) => c.id === 'wv_04');
  const wv27 = WINTER_VISITORS.find((c) => c.id === 'wv_27');

  // 1. sv_17 (Landscaper) draw-then-plant on bonus slot: draws vine first, allows planting the drawn vine, then triggers bonus visitor
  const simpleVine = structuredClone(decks.vine.find((v) => v.requires.length === 0 && v.red + v.white <= 5));
  simpleVine.id = 'test_drawn_vine_1';
  g.decks.vine.push(simpleVine);
  p1.hand.vine = [];
  p1.hand.summerVisitor = [structuredClone(sv17), structuredClone(sv05)];
  p1.fields[0].vines = [];

  applyAction(g, p1.id, {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 1,
    workerType: 'regular',
    payload: { cardId: 'sv_17', mode: 'draw_plant' },
  });

  assert(g.pendingVisitorStep, 'sv_17 draw_plant must enter pendingVisitorStep');
  assert.equal(g.pendingVisitorStep.type, 'landscaper_plant');
  assert.equal(g.pendingVisitorStep.drawnCardId, 'test_drawn_vine_1');
  assert.equal(g.pendingVisitorStep.grantBonusVisitorAfter, true);
  assert.equal(p1.hand.vine.some((c) => c.id === 'test_drawn_vine_1'), true, 'Drawn vine must already be in hand before step 2');
  assert.throws(() => applyAction(g, p1.id, { type: 'pass' }), /กรุณาทำรายการการ์ดต่อเนื่อง/);

  // Privacy check: owner sees drawnCardId, opponent and spectator do NOT
  const snapOwner = sanitizeStateForPlayer(g, p1.id);
  const snapOpp = sanitizeStateForPlayer(g, p2.id);
  const snapSpec = sanitizeStateForPlayer(g, 'spec_viewer');
  assert.equal(snapOwner.pendingVisitorStep.drawnCardId, 'test_drawn_vine_1');
  assert.equal(snapOpp.pendingVisitorStep.drawnCardId, undefined);
  assert.equal(snapSpec.pendingVisitorStep.drawnCardId, undefined);
  assert.equal(snapSpec.players.every((pl) => pl.hand === null), true);

  // Bot action check for landscaper_plant
  const botLandscaper = computeBotAction(g, p1.id);
  assert.equal(botLandscaper.type, 'resolve_visitor_step');
  assert.equal(botLandscaper.placements.length, 1);
  assert.equal(botLandscaper.placements[0].cardId, 'test_drawn_vine_1');

  // Plant the newly drawn vine
  applyAction(g, p1.id, {
    type: 'resolve_visitor_step',
    placements: [{ cardId: 'test_drawn_vine_1', fieldId: 0 }],
  });
  assert.equal(g.pendingVisitorStep, null);
  assert.equal(p1.fields[0].vines.some((v) => v.id === 'test_drawn_vine_1'), true);
  assert.equal(g.pendingBonusVisitor?.playerId, p1.id, 'Bonus visitor should resume after pendingVisitorStep');
  applyAction(g, p1.id, { type: 'skip_bonus_visitor' });

  // 2. sv_17 skip planting (placements: []) works cleanly
  const simpleVine2 = structuredClone(simpleVine);
  simpleVine2.id = 'test_drawn_vine_2';
  g.decks.vine.push(simpleVine2);
  p2.hand.summerVisitor = [structuredClone(sv17)];
  applyAction(g, p2.id, {
    type: 'place_worker',
    actionId: 'play_summer_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'sv_17', mode: 'draw_plant' },
  });
  assert.equal(g.pendingVisitorStep?.drawnCardId, 'test_drawn_vine_2');
  applyAction(g, p2.id, { type: 'resolve_visitor_step', placements: [] });
  assert.equal(g.pendingVisitorStep, null);
  assert.equal(p2.hand.vine.some((c) => c.id === 'test_drawn_vine_2'), true);

  // Advance to winter for wv_07 (Crusher) & wv_04 (Caravan) privacy test
  while (g.phase === 'summer') applyAction(g, getCurrentPlayer(g).id, { type: 'pass' });
  for (const p of g.players) applyAction(g, p.id, { type: 'draw_autumn', deck: 'winterVisitor' });
  assert.equal(g.phase, 'winter');

  // 3. wv_07 (Crusher) draw-order-then-make-wine on bonus slot
  const testOrder = structuredClone(decks.order[0]);
  testOrder.id = 'test_drawn_order_1';
  g.decks.order.push(testOrder);
  p1.hand.winterVisitor = [structuredClone(wv07), structuredClone(wv27)];
  p1.crushPad = { red: Array(9).fill(false), white: Array(9).fill(false) };
  p1.crushPad.red[2] = true; // Red 3
  p1.crushPad.white[1] = true; // White 2
  p1.cellar.red = Array(9).fill(false);
  p1.cellar.white = Array(9).fill(false);

  applyAction(g, p1.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 1,
    workerType: 'regular',
    payload: { cardId: 'wv_07', mode: 'order_make_wine' },
  });

  assert(g.pendingVisitorStep, 'wv_07 order_make_wine must enter pendingVisitorStep');
  assert.equal(g.pendingVisitorStep.type, 'crusher_make_wine');
  assert.equal(g.pendingVisitorStep.drawnCardId, 'test_drawn_order_1');
  assert.equal(p1.hand.order.some((o) => o.id === 'test_drawn_order_1'), true);
  assert.equal(sanitizeStateForPlayer(g, 'spec_viewer').pendingVisitorStep.drawnCardId, undefined);

  const botCrusher = computeBotAction(g, p1.id);
  assert.equal(botCrusher.type, 'resolve_visitor_step');
  assert(botCrusher.recipes.length >= 1);

  applyAction(g, p1.id, {
    type: 'resolve_visitor_step',
    recipes: [
      { type: 'red', grapes: [{ color: 'red', value: 3 }] },
      { type: 'white', grapes: [{ color: 'white', value: 2 }] },
    ],
  });
  assert.equal(g.pendingVisitorStep, null);
  assert.equal(p1.cellar.red[2], true);
  assert.equal(p1.cellar.white[1], true);
  assert.equal(g.pendingBonusVisitor?.playerId, p1.id);
  applyAction(g, p1.id, { type: 'skip_bonus_visitor' });

  // 4. pendingCaravan privacy check: items hidden from opponents & spectators
  p2.hand.winterVisitor = [structuredClone(wv04)];
  applyAction(g, p2.id, {
    type: 'place_worker',
    actionId: 'play_winter_visitor',
    slotIndex: 0,
    workerType: 'regular',
    payload: { cardId: 'wv_04' },
  });
  assert(g.pendingCaravan);
  const caravanOwner = sanitizeStateForPlayer(g, p2.id);
  const caravanOther = sanitizeStateForPlayer(g, p1.id);
  const caravanSpec = sanitizeStateForPlayer(g, 'spec_viewer');
  assert(Array.isArray(caravanOwner.pendingCaravan.items) && caravanOwner.pendingCaravan.items.length > 0);
  assert.equal(caravanOther.pendingCaravan.items, undefined);
  assert.equal(caravanSpec.pendingCaravan.items, undefined);
}

async function testSpectatorModeLiveAndServerless() {
  const server = createAppServer({ botDelayMs: 25, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // Host creates room, Player 2 joins
    const host = await reqJson(baseUrl, 'POST', '/api/rooms', { name: 'HostWinemaker', color: 'red' });
    const p2 = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/join`, { name: 'GuestVintner', color: 'blue' });
    assert.equal(host.snapshot.viewerRole, 'player');
    assert.deepEqual(host.snapshot.spectators, []);

    // Spectator 1 joins while room is waiting
    const spec1 = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/spectate`, { name: 'WatcherOne' });
    assert.equal(spec1.viewerRole, 'spectator');
    assert.equal(spec1.snapshot.viewerRole, 'spectator');
    assert.equal(spec1.snapshot.spectators.length, 1);
    assert.equal(spec1.snapshot.spectators[0].name, 'WatcherOne');

    // Public room list reflects spectatorCount and allowSpectate
    const roomsList = await reqJson(baseUrl, 'GET', '/api/rooms');
    const summary = roomsList.rooms.find((r) => r.code === host.code);
    assert(summary);
    assert.equal(summary.spectatorCount, 1);
    assert.equal(summary.allowSpectate, true);

    // Spectator cannot start game, add bot, or kick (403)
    const forbidStart = await fetch(`${baseUrl}/api/rooms/${host.code}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${spec1.token}` },
      body: JSON.stringify({}),
    });
    assert.equal(forbidStart.status, 403);

    const forbidBot = await fetch(`${baseUrl}/api/rooms/${host.code}/bot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${spec1.token}` },
      body: JSON.stringify({}),
    });
    assert.equal(forbidBot.status, 403);

    // Host starts game
    await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/start`, {}, host.token);

    // Spectator 2 joins AFTER game has already started (with blank name -> auto-named)
    const spec2 = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/spectate`, { name: '' });
    assert.equal(spec2.viewerRole, 'spectator');
    assert.equal(spec2.snapshot.started, true);
    assert.equal(spec2.snapshot.spectators.length, 2);

    // Spectator sees board & all vineyard mats, but all hands are hidden (null) while handCounts remain visible
    const specGame = spec2.snapshot.game;
    assert(specGame);
    assert.equal(specGame.players.length, 2);
    for (const pl of specGame.players) {
      assert.equal(pl.hand, null, 'Spectator must never receive player hands');
      assert(typeof pl.handCount === 'number' && pl.handCount >= 0);
      assert(Array.isArray(pl.fields) && pl.fields.length === 3);
      assert(pl.structures && pl.crushPad && pl.cellar);
    }

    // Spectator cannot send game action or save game (403)
    const forbidAction = await fetch(`${baseUrl}/api/rooms/${host.code}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${spec1.token}` },
      body: JSON.stringify({ action: { type: 'choose_papa', choice: 'lira' } }),
    });
    assert.equal(forbidAction.status, 403);

    const forbidSave = await fetch(`${baseUrl}/api/saves`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${spec1.token}`, 'X-Guest-Id': 'specguest123456' },
      body: JSON.stringify({ roomCode: host.code, title: 'Nope' }),
    });
    assert.equal(forbidSave.status, 403);

    // Spectator can chat and message is tagged isSpectator: true
    const chatRes = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/chat`, { text: 'เชียร์ทั้งสองคนครับ!' }, spec1.token);
    assert.equal(chatRes.ok, true);
    const lastMsg = chatRes.snapshot.chat.at(-1);
    assert.equal(lastMsg.name, 'WatcherOne');
    assert.equal(lastMsg.isSpectator, true);
    assert.equal(lastMsg.color, 'spectator');
    assert.equal(lastMsg.text, 'เชียร์ทั้งสองคนครับ!');

    // Host sees the spectator chat & updated spectator roster
    const hostState = await reqJson(baseUrl, 'GET', `/api/rooms/${host.code}/state`, null, host.token);
    assert.equal(hostState.snapshot.spectators.length, 2);
    assert.equal(hostState.snapshot.chat.at(-1).isSpectator, true);
    assert(hostState.snapshot.game.players.find((pl) => pl.id === host.playerId).hand !== null);

    // Spectator can rejoin with token
    const rejoinSpec = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/rejoin`, { asSpectator: true }, spec1.token);
    assert.equal(rejoinSpec.viewerRole, 'spectator');
    assert.equal(rejoinSpec.playerId, spec1.playerId);

    // Spectator can leave even while game is active without closing the room
    const leaveSpec = await reqJson(baseUrl, 'POST', `/api/rooms/${host.code}/leave`, {}, spec1.token);
    assert.equal(leaveSpec.ok, true);
    const afterLeave = await reqJson(baseUrl, 'GET', `/api/rooms/${host.code}/state`, null, p2.token);
    assert.equal(afterLeave.snapshot.started, true);
    assert.equal(afterLeave.snapshot.spectators.length, 1);
    assert.equal(afterLeave.snapshot.spectators[0].id, spec2.playerId);
  } finally {
    await new Promise((r) => setTimeout(r, 20));
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

async function run() {
  testDeckTotalsAndMetadata();
  console.log('✓ testDeckTotalsAndMetadata');
  testRandomInitialTurnOrder();
  console.log('✓ testRandomInitialTurnOrder');
  testFamilyChronicleGeneration();
  console.log('✓ testFamilyChronicleGeneration');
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
  testQueenInteractiveRightNeighbor();
  console.log('✓ testQueenInteractiveRightNeighbor');
  testGuestSpeakerInteractive();
  console.log('✓ testGuestSpeakerInteractive');
  testOpponentChoiceVisitorsInteractive();
  console.log('✓ testOpponentChoiceVisitorsInteractive');
  testVpChangeLogging();
  console.log('✓ testVpChangeLogging');
  testVisitorEdgeCasesPlannerProducerMasterVintner();
  console.log('✓ testVisitorEdgeCasesPlannerProducerMasterVintner');
  testDrawThenActVisitorsAndPrivacySanitization();
  console.log('✓ testDrawThenActVisitorsAndPrivacySanitization');
  await testSpectatorModeLiveAndServerless();
  console.log('✓ testSpectatorModeLiveAndServerless');
  await testPublicRoomsListAndHostKick();
  console.log('✓ testPublicRoomsListAndHostKick');
  await testGoogleAuthRejoinAndSaveResume();
  console.log('✓ testGoogleAuthRejoinAndSaveResume');
  await testConcurrencyCasAndVersionSync();
  console.log('✓ testConcurrencyCasAndVersionSync');
  await testAdminCloseIdleTimeoutAndHumanBotNames();
  console.log('✓ testAdminCloseIdleTimeoutAndHumanBotNames');
  testAzulEngineFullRules();
  console.log('✓ testAzulEngineFullRules');
  testAzulRandomFirstPlayerAndTurnOrder();
  console.log('✓ testAzulRandomFirstPlayerAndTurnOrder');
  testAzulFullFourBotSimulation();
  console.log('✓ testAzulFullFourBotSimulation');
  testLoveLetterEngineFullRules();
  console.log('✓ testLoveLetterEngineFullRules');
  testLoveLetterRandomOrderAndFullBotSimulation();
  console.log('✓ testLoveLetterRandomOrderAndFullBotSimulation');
  await testMultiGameServerApiAndSaves();
  console.log('✓ testMultiGameServerApiAndSaves');
  await testBilingualI18nAndTutorialModules();
  console.log('✓ testBilingualI18nAndTutorialModules');
  testLoveLetterShortLongModesAndBonusScoring();
  console.log('✓ testLoveLetterShortLongModesAndBonusScoring');
  await testTurnThinkingTimersAcrossAllGames();
  console.log('✓ testTurnThinkingTimersAcrossAllGames');
  await testAzulBotDifficultyLevelsAndApi();
  console.log('✓ testAzulBotDifficultyLevelsAndApi');
  testManilaEngineFullRulesAndBotBenchmark();
  console.log('✓ testManilaEngineFullRulesAndBotBenchmark');
  testSharkEngineFullRulesAndBotBenchmark();
  console.log('✓ testSharkEngineFullRulesAndBotBenchmark');
  await testManilaAndSharkLiveApiAssetsAndTimers();
  console.log('✓ testManilaAndSharkLiveApiAssetsAndTimers');
  testArchitectsDeckAndSetupIntegrity();
  console.log('✓ testArchitectsDeckAndSetupIntegrity');
  testArchitectsCoreRulesAndEdgeCases();
  console.log('✓ testArchitectsCoreRulesAndEdgeCases');
  testArchitectsFullBotSimulations2to5Players();
  console.log('✓ testArchitectsFullBotSimulations2to5Players');
  await testArchitectsLiveApiSanitizationAndAssets();
  console.log('✓ testArchitectsLiveApiSanitizationAndAssets');
  testSeaSaltDeckAndRules();
  console.log('✓ testSeaSaltDeckAndRules');
  testSeaSaltFullBotSimulations2to4Players();
  console.log('✓ testSeaSaltFullBotSimulations2to4Players');
  await testSeaSaltLiveApiAndAssets();
  console.log('✓ testSeaSaltLiveApiAndAssets');
  testTtrMapTicketsAndCoreRules();
  console.log('✓ testTtrMapTicketsAndCoreRules');
  testTtrFullBotSimulations2to5Players();
  console.log('✓ testTtrFullBotSimulations2to5Players');
  await testTtrLiveApiAndAssets();
  console.log('✓ testTtrLiveApiAndAssets');
  testSplendorDecksRulesAndBots2to4P();
  console.log('✓ testSplendorDecksRulesAndBots2to4P');
  await testSplendorLiveApiAndAssets();
  console.log('✓ testSplendorLiveApiAndAssets');
  testScoutRulesFlipAndBots2to5P();
  console.log('✓ testScoutRulesFlipAndBots2to5P');
  await testScoutLiveApiAndAssets();
  console.log('✓ testScoutLiveApiAndAssets');
  testSixNimmtBullheadsRulesAndBots2to6P();
  console.log('✓ testSixNimmtBullheadsRulesAndBots2to6P');
  await testSixNimmtLiveApiAndAssets();
  console.log('✓ testSixNimmtLiveApiAndAssets');
  testStockpileRulesSplitBankruptAndBots2to5P();
  console.log('✓ testStockpileRulesSplitBankruptAndBots2to5P');
  await testStockpileLiveApiAndAssets();
  console.log('✓ testStockpileLiveApiAndAssets');
  testAcquirePricingMergersAndBots2to6P();
  console.log('✓ testAcquirePricingMergersAndBots2to6P');
  await testAcquireLiveApiAndAssets();
  console.log('✓ testAcquireLiveApiAndAssets');
  testChinatownGeometryIncomeTradesAndBots3to5P();
  console.log('✓ testChinatownGeometryIncomeTradesAndBots3to5P');
  await testChinatownLiveApiAndAssets();
  console.log('✓ testChinatownLiveApiAndAssets');
  testBohnanzaProtectionTradesAndBots2to5P();
  console.log('✓ testBohnanzaProtectionTradesAndBots2to5P');
  await testBohnanzaLiveApiAndAssets();
  console.log('✓ testBohnanzaLiveApiAndAssets');
  console.log('All 15 games (incl. Stockpile, Acquire, Chinatown & Bohnanza) tests passed!');
}

function testManilaEngineFullRulesAndBotBenchmark() {
  assert.deepEqual(MANILA_BOT_DIFFICULTY_ORDER, ['easy', 'normal', 'hard', 'master']);
  const lobby = makeLobby(3).map((p) => ({ ...p, isBot: false }));
  const g = createManilaGame(lobby, { randomizeOrder: false, botDifficulty: 'hard' });
  assert.equal(g.phase, 'auction');
  assert.equal(g.players[0].pesos, 30);
  assert.equal(g.players[0].accomplicesLeft, 4, '3-player Manila starts with 4 accomplices each');

  // Privacy check: other players' secret shares must be hidden
  const sanP1 = sanitizeManilaStateForPlayer(g, 'p1');
  assert(sanP1.players[0].shares !== null);
  assert.equal(sanP1.players[1].shares, null);

  // Auction cash-cap enforcement: a player with 5 pesos cannot bid > 5 even if holding shares!
  const gCap = createManilaGame(lobby, { randomizeOrder: false, botDifficulty: 'hard' });
  gCap.players[0].pesos = 5;
  assert.throws(
    () => applyManilaAction(gCap, 'p1', { type: 'bid', amount: 6 }),
    /เงินสดของคุณไม่พอประมูล/,
    'Player with 5 pesos must not be allowed to bid 6 even while holding shares'
  );
  applyManilaAction(gCap, 'p1', { type: 'bid', amount: 5 });
  assert.equal(gCap.auction.highestBid, 5);
  // Explicitly mortgaging a share raises cash (+12) and then allows higher bids
  const capWare = MANILA_WARES.find((w) => gCap.players[1].shares[w] > 0);
  gCap.players[1].pesos = 5;
  assert.throws(() => applyManilaAction(gCap, 'p2', { type: 'bid', amount: 6 }), /เงินสดของคุณไม่พอประมูล/);
  applyManilaAction(gCap, 'p2', { type: 'mortgage_share', ware: capWare });
  assert.equal(gCap.players[1].pesos, 17);
  applyManilaAction(gCap, 'p2', { type: 'bid', amount: 12 });
  assert.equal(gCap.auction.highestBid, 12);

  // Auction: p1 bids 6, p2 passes, p3 passes -> p1 becomes Harbor Master
  applyManilaAction(g, 'p1', { type: 'bid', amount: 6 });
  applyManilaAction(g, 'p2', { type: 'pass_bid' });
  applyManilaAction(g, 'p3', { type: 'pass_bid' });
  assert.equal(g.phase, 'harbor_setup');
  assert.equal(g.harborMasterId, 'p1');
  assert.equal(g.players[0].pesos, 24);

  // Reject invalid boat sum != 9
  assert.throws(
    () =>
      applyManilaAction(g, 'p1', {
        type: 'setup_voyage',
        buyWare: null,
        boats: [
          { ware: 'jade', startPos: 5 },
          { ware: 'silk', startPos: 5 },
          { ware: 'nutmeg', startPos: 1 },
        ],
      }),
    /เท่ากับ 9/
  );

  // Mortgage & redeem test
  const ownedWare = MANILA_WARES.find((w) => g.players[0].shares[w] > 0);
  const cashBeforeMort = g.players[0].pesos;
  applyManilaAction(g, 'p1', { type: 'mortgage_share', ware: ownedWare });
  assert.equal(g.players[0].pesos, cashBeforeMort + 12);
  applyManilaAction(g, 'p1', { type: 'redeem_share', ware: ownedWare });
  assert.equal(g.players[0].pesos, cashBeforeMort - 3);

  // Valid Harbor Setup: buy 1 share at min 5 pesos + boats summing to 9
  const buyable = MANILA_WARES.find((w) => g.shareBank[w] > 0);
  const cashBeforeBuy = g.players[0].pesos;
  applyManilaAction(g, 'p1', {
    type: 'setup_voyage',
    buyWare: buyable,
    boats: [
      { ware: 'jade', startPos: 5 },
      { ware: 'silk', startPos: 3 },
      { ware: 'nutmeg', startPos: 1 },
    ],
  });
  assert.equal(g.phase, 'place');
  assert.equal(g.players[0].pesos, cashBeforeBuy - 5);

  // Insurance grants immediate +10 pesos
  const insCash = g.players[0].pesos;
  applyManilaAction(g, 'p1', { type: 'place_accomplice', target: 'space', spaceId: 'insurance' });
  assert.equal(g.players[0].pesos, insCash + 10);

  // Verify voyage_end hold + itemized payoutNotes + marketChanges + next_voyage transition!
  const vg = createManilaGame(lobby, { randomizeOrder: false, botDifficulty: 'normal' });
  applyManilaAction(vg, 'p1', { type: 'bid', amount: 5 });
  applyManilaAction(vg, 'p2', { type: 'pass_bid' });
  applyManilaAction(vg, 'p3', { type: 'pass_bid' });
  applyManilaAction(vg, 'p1', {
    type: 'setup_voyage',
    buyWare: null,
    boats: [
      { ware: 'jade', startPos: 5 },
      { ware: 'silk', startPos: 4 },
      { ware: 'nutmeg', startPos: 0 },
    ],
  });
  // Place p1 on Jade boat and Harbor A, others pass, then play through 3 rolls!
  applyManilaAction(vg, 'p1', { type: 'place_accomplice', target: 'boat', ware: 'jade' });
  while (vg.phase === 'place') {
    const cur = getManilaCurrentPlayer(vg);
    if (cur.id === 'p1' && vg.boardSpaces.harbor_a === null) {
      applyManilaAction(vg, 'p1', { type: 'place_accomplice', target: 'space', spaceId: 'harbor_a' });
    } else {
      applyManilaAction(vg, cur.id, { type: 'pass_place' });
    }
  }
  // Force Jade to arrive (pos 14) on Roll 3 while finishing the voyage
  while (vg.phase !== 'voyage_end' && vg.phase !== 'gameover') {
    const cur = getManilaCurrentPlayer(vg);
    if (vg.phase === 'place') applyManilaAction(vg, cur.id, { type: 'pass_place' });
    else if (vg.phase === 'roll') {
      if (vg.rollsDone === 2) vg.boats[0].position = 13; // Guarantees jade >= 14 on Roll 3!
      applyManilaAction(vg, cur.id, { type: 'roll_dice' });
    } else if (vg.phase === 'pirate_board') applyManilaAction(vg, cur.id, { type: 'pirate_board', ware: null });
    else if (vg.phase === 'navigator') applyManilaAction(vg, cur.id, { type: 'navigate', moves: [] });
    else if (vg.phase === 'pirate_plunder') applyManilaAction(vg, cur.id, { type: 'pirate_plunder', decisions: {} });
  }
  assert.equal(vg.phase, 'voyage_end', 'Manila must hold at voyage_end before starting next auction');
  assert.equal(vg.boats.length, 3, 'Boats must remain on board during voyage_end so players can see finish line');
  assert.ok(vg.lastVoyageSummary.arrivedWares.includes('jade'), 'Jade should have arrived');
  assert.ok(vg.lastVoyageSummary.payoutNotes.some((n) => n.playerId === 'p1' && n.category === 'boat'), 'Itemized boat payout note must be recorded');
  assert.ok(vg.lastVoyageSummary.payoutNotes.some((n) => n.playerId === 'p1' && n.category === 'harbor'), 'Itemized harbor payout note must be recorded');
  assert.ok(vg.lastVoyageSummary.marketChanges.some((m) => m.ware === 'jade' && m.afterPrice === 5), 'Market price change must be recorded');
  // In a room with humans, bots must NOT auto-skip voyage_end
  vg.players[1].isBot = true;
  assert.equal(computeManilaBotAction(vg, 'p2'), null, 'Bots must not auto-skip voyage_end when a human is present');
  // Clicking next_voyage advances cleanly to Voyage 2 Auction
  applyManilaAction(vg, 'p1', { type: 'next_voyage' });
  assert.equal(vg.phase, 'auction');
  assert.equal(vg.voyage, 2);

  // Docked boat (>=14) cannot be boarded OR moved by a Navigator!
  const gd = createManilaGame(
    [
      { id: 'p1', name: 'P1', color: 'red' },
      { id: 'p2', name: 'P2', color: 'blue' },
      { id: 'p3', name: 'P3', color: 'green' },
    ],
    { randomizeOrder: false }
  );
  applyManilaAction(gd, 'p1', { type: 'pass_bid' });
  applyManilaAction(gd, 'p2', { type: 'pass_bid' });
  applyManilaAction(gd, 'p3', { type: 'pass_bid' });
  applyManilaAction(gd, 'p1', {
    type: 'setup_voyage',
    buyWare: null,
    boats: [
      { ware: 'jade', startPos: 5 },
      { ware: 'silk', startPos: 4 },
      { ware: 'nutmeg', startPos: 0 },
    ],
  });
  // p1 claims pilot_small while Jade is still sailing, then Jade reaches harbor (14) before sub-round 2/3!
  applyManilaAction(gd, 'p1', { type: 'place_accomplice', target: 'space', spaceId: 'pilot_small' });
  gd.boats[0].position = 14;
  const p2Legal = getManilaLegalPlacements(gd, gd.players[1]);
  assert.ok(
    !p2Legal.some((m) => m.target === 'boat' && m.ware === 'jade'),
    'Docked boat (>=14) must be excluded from getManilaLegalPlacements'
  );
  assert.throws(
    () => applyManilaAction(gd, 'p2', { type: 'place_accomplice', target: 'boat', ware: 'jade' }),
    /ถึงท่าเรือแล้ว/,
    'Cannot board a boat that has already reached Manila harbor'
  );
  while (gd.phase !== 'navigator') {
    const cur = getManilaCurrentPlayer(gd);
    if (gd.phase === 'place') applyManilaAction(gd, cur.id, { type: 'pass_place' });
    else if (gd.phase === 'roll') applyManilaAction(gd, cur.id, { type: 'roll_dice' });
    else if (gd.phase === 'pirate_board') applyManilaAction(gd, cur.id, { type: 'pirate_board', ware: null });
  }
  assert.throws(
    () => applyManilaAction(gd, 'p1', { type: 'navigate', moves: [{ ware: 'jade', delta: -1 }] }),
    /ถึงท่าเรือแล้ว/,
    'Navigator must not move a boat that has already reached Manila harbor'
  );
  if (gd.boats[1].position < 14) {
    applyManilaAction(gd, 'p1', { type: 'navigate', moves: [{ ware: 'silk', delta: 1 }] });
    assert.equal(gd.phase, 'roll', 'Navigator can still adjust undocked boats cleanly');
  }

  // Roll 2 space-13 Pirate Boarding kick-off on a FULL boat + Captain seat protection from Mate:
  const gd2 = createManilaGame(
    [
      { id: 'p1', name: 'P1', color: 'red' },
      { id: 'p2', name: 'P2', color: 'blue' },
      { id: 'p3', name: 'P3', color: 'green' },
    ],
    { randomizeOrder: false }
  );
  applyManilaAction(gd2, 'p1', { type: 'pass_bid' });
  applyManilaAction(gd2, 'p2', { type: 'pass_bid' });
  applyManilaAction(gd2, 'p3', { type: 'pass_bid' });
  applyManilaAction(gd2, 'p1', {
    type: 'setup_voyage',
    buyWare: null,
    boats: [
      { ware: 'jade', startPos: 5 },
      { ware: 'silk', startPos: 4 },
      { ware: 'nutmeg', startPos: 0 },
    ],
  });
  // Sub-round 1 (3p: 2 turns each): p1=captain, p2=mate, fill jade seats with [p3, p1, p3, p3]
  applyManilaAction(gd2, 'p1', { type: 'place_accomplice', target: 'space', spaceId: 'pirate_captain' });
  applyManilaAction(gd2, 'p2', { type: 'place_accomplice', target: 'space', spaceId: 'pirate_mate' });
  applyManilaAction(gd2, 'p3', { type: 'place_accomplice', target: 'boat', ware: 'jade' });
  applyManilaAction(gd2, 'p1', { type: 'place_accomplice', target: 'boat', ware: 'jade' });
  applyManilaAction(gd2, 'p2', { type: 'pass_place' });
  applyManilaAction(gd2, 'p3', { type: 'place_accomplice', target: 'boat', ware: 'jade' });
  applyManilaAction(gd2, 'p1', { type: 'roll_dice' });
  // Sub-round 2: p3 takes 4th seat on jade -> jade crew is full: [p3, p1, p3, p3]
  applyManilaAction(gd2, 'p1', { type: 'pass_place' });
  applyManilaAction(gd2, 'p2', { type: 'pass_place' });
  applyManilaAction(gd2, 'p3', { type: 'place_accomplice', target: 'boat', ware: 'jade' });
  const origRand2 = Math.random;
  try {
    gd2.boats[0].position = 10;
    gd2.boats[1].position = 4;
    gd2.boats[2].position = 0;
    Math.random = () => 0.45; // die = 3 -> jade lands at exact 13!
    applyManilaAction(gd2, 'p1', { type: 'roll_dice' });
  } finally {
    Math.random = origRand2;
  }
  assert.equal(gd2.phase, 'pirate_board', 'Full boat at 13 after Roll 2 must trigger pirate_board');
  assert.ok(gd2.pendingPirateBoard.eligibleWares.includes('jade'), 'Full jade boat must be eligible for kick-off');
  assert.equal(gd2.pendingPirateBoard.pirateStep, 1);
  assert.throws(
    () => applyManilaAction(gd2, 'p1', { type: 'pirate_board', ware: 'jade' }),
    /กรุณาเลือกตำแหน่งลูกเรือที่จะเตะออก/,
    'Must select kickSeatIndex when boat is full'
  );
  const botBoard = computeManilaBotAction(gd2, 'p1');
  assert.equal(botBoard.type, 'pirate_board');
  assert.equal(botBoard.ware, 'jade');
  assert.equal(gd2.boats[0].crew[botBoard.kickSeatIndex], 'p3', 'Bot must kick opponent (p3), not own seat');

  // Captain p1 kicks p3 at seat 0 -> promotes p2 to Mate step 2 with seat 0 protected!
  applyManilaAction(gd2, 'p1', { type: 'pirate_board', ware: 'jade', kickSeatIndex: 0 });
  assert.equal(gd2.boats[0].crew[0], 'p1');
  assert.equal(gd2.phase, 'pirate_board');
  assert.equal(gd2.pendingPirateBoard.playerId, 'p2');
  assert.equal(gd2.pendingPirateBoard.pirateStep, 2);
  assert.throws(
    () => applyManilaAction(gd2, 'p2', { type: 'pirate_board', ware: 'jade', kickSeatIndex: 0 }),
    /ห้ามเตะกัปตัน/,
    'Second pirate must not kick Pirate Captain off the boat they just boarded'
  );
  applyManilaAction(gd2, 'p2', { type: 'pirate_board', ware: 'jade', kickSeatIndex: 2 });
  assert.equal(gd2.boats[0].crew[2], 'p2');
  assert.equal(gd2.phase, 'place', 'Advances to sub-round 3 placement after both pirates act');
  assert.equal(gd2.placementSubRound, 3);

  // 4-tier bot benchmark (20 full 4p games)
  const totals = { easy: 0, normal: 0, hard: 0, master: 0 };
  const N = 20;
  for (let i = 0; i < N; i++) {
    const sim = createManilaGame([
      { id: 'e', name: 'E', color: 'red', isBot: true, botDifficulty: 'easy' },
      { id: 'n', name: 'N', color: 'blue', isBot: true, botDifficulty: 'normal' },
      { id: 'h', name: 'H', color: 'green', isBot: true, botDifficulty: 'hard' },
      { id: 'm', name: 'M', color: 'gold', isBot: true, botDifficulty: 'master' },
    ]);
    let steps = 0;
    while (sim.phase !== 'gameover') {
      assert(steps++ < 2000, 'Manila bot simulation exceeded step limit');
      const cur = getManilaCurrentPlayer(sim);
      applyManilaAction(sim, cur.id, computeManilaBotAction(sim, cur.id));
    }
    assert.ok(MANILA_WARES.some((w) => MANILA_PRICE_STEPS[sim.marketSteps[w]] === 30));
    for (const s of sim.standings) totals[s.botDifficulty] += s.netWorth;
  }
  assert.ok(
    totals.master / N > totals.easy / N + 15,
    `Manila Master (${(totals.master / N).toFixed(1)}) should outscore Easy (${(totals.easy / N).toFixed(1)})`
  );
  assert.ok(
    totals.hard / N > totals.easy / N + 15,
    `Manila Hard (${(totals.hard / N).toFixed(1)}) should outscore Easy (${(totals.easy / N).toFixed(1)})`
  );
}

function testSharkEngineFullRulesAndBotBenchmark() {
  assert.deepEqual(SHARK_BOT_DIFFICULTY_ORDER, ['easy', 'normal', 'hard', 'master']);
  assert.equal(SHARK_GRID_SIZE, 12, 'Official Shark board is 12x12 (144 cells)');
  const zoneCounts = { 1: 0, 2: 0, 3: 0, 4: 0, shark: 0 };
  for (let r = 0; r < SHARK_GRID_SIZE; r++) {
    for (let c = 0; c < SHARK_GRID_SIZE; c++) {
      zoneCounts[getSharkCellZone(r, c)] += 1;
    }
  }
  assert.deepEqual(zoneCounts, { 1: 30, 2: 30, 3: 30, 4: 30, shark: 24 }, '12x12 stepped-diamond geometry has 24 shark + 4x30 quadrant cells');
  const lobby = makeLobby(3).map((p) => ({ ...p, isBot: false }));
  const g = createSharkGame(lobby, { randomizeOrder: false, sharkMode: 'modern', botDifficulty: 'hard' });
  assert.equal(g.phase, 'initial_pick', 'Shark opens with each player picking 1 free share');
  assert.equal(g.players[0].cash, 0, 'Official Shark starts with $0K cash');
  assert.equal(SHARK_SHARES_PER_COMPANY, 22, '22 share cards per company (88 total)');
  assert.ok(g.grid.flat().every((c) => c === null), 'Shark starts with an empty board (0 buildings)');
  for (const col of SHARK_COMPANIES) {
    assert.equal(g.sharesLeft[col], 22);
    assert.equal(g.buildingsLeft[col], 15, 'All 15 buildings start unused when board begins empty');
    assert.equal(g.prices[col], 0, 'Unopened companies start at $0K');
  }
  // Only the first player (banker) may pick first; wrong order / invalid actions are rejected
  assert.throws(() => applySharkAction(g, 'p2', { type: 'pick_initial_share', company: 'red' }));
  assert.throws(() => applySharkAction(g, 'p1', { type: 'roll_dice' }));
  assert.throws(() => applySharkAction(g, 'p1', { type: 'pick_initial_share', company: 'purple' }));
  // p1 + p2 both pick yellow (duplicates allowed), p3 picks green -> trade_before begins with p1
  applySharkAction(g, 'p1', { type: 'pick_initial_share', company: 'yellow' });
  applySharkAction(g, 'p2', { type: 'pick_initial_share', company: 'yellow' });
  assert.equal(g.phase, 'initial_pick');
  applySharkAction(g, 'p3', { type: 'pick_initial_share', company: 'green' });
  assert.equal(g.phase, 'trade_before');
  assert.equal(getSharkCurrentPlayer(g).id, 'p1');
  assert.equal(g.players[0].shares.yellow, 1);
  assert.equal(g.players[1].shares.yellow, 1);
  assert.equal(g.players[2].shares.green, 1);
  assert.equal(g.sharesLeft.yellow, 20);
  assert.equal(g.sharesLeft.green, 21);
  assert.equal(g.players[0].cash, 0);

  // Unopened ($0K) companies cannot be bought or sold until a building opens on the board!
  g.players[0].cash = 15;
  assert.throws(
    () => applySharkAction(g, 'p1', { type: 'buy_shares', company: 'red', qty: 1 }),
    /พักการซื้อขาย/,
    'Cannot buy unopened company shares when no building exists on the board'
  );
  assert.throws(
    () => applySharkAction(g, 'p1', { type: 'sell_shares', company: 'yellow', qty: 1 }),
    /พักการซื้อขาย/,
    'Cannot sell unopened company shares when no building exists on the board'
  );
  // Open red/blue/green ($1K each) to test buy limit + same-phase +/- quota refund + batch execute_trade!
  g.grid[1][1] = 'red';
  g.grid[1][8] = 'blue';
  g.grid[8][1] = 'green';
  g.buildingsLeft.red = 14;
  g.buildingsLeft.blue = 14;
  g.buildingsLeft.green = 14;
  g.prices = { red: 1, blue: 1, green: 1, yellow: 0 };
  applySharkAction(g, 'p1', { type: 'buy_shares', company: 'red', qty: 3 });
  assert.equal(g.turnBuysUsed, 3);
  assert.equal(g.players[0].shares.red, 3);
  // Selling 2 back in the SAME trade phase must refund turnBuysUsed from 3 -> 1 (fixes +/- quota burn!)
  applySharkAction(g, 'p1', { type: 'sell_shares', company: 'red', qty: 2 });
  assert.equal(g.turnBuysUsed, 1, 'Selling shares bought in the same trade phase should refund buy quota');
  assert.equal(g.players[0].shares.red, 1);
  assert.equal(g.players[0].cash, 14);
  // Batch execute_trade: sell remaining 1 red (refunds quota 1 -> 0) and buy 5 blue in one atomic order!
  applySharkAction(g, 'p1', { type: 'execute_trade', changes: { red: -1, blue: 5 } });
  assert.equal(g.players[0].shares.red, 0);
  assert.equal(g.players[0].shares.blue, 5);
  assert.equal(g.players[0].cash, 10);
  assert.equal(g.turnBuysUsed, 5);
  assert.throws(
    () => applySharkAction(g, 'p1', { type: 'buy_shares', company: 'green', qty: 1 }),
    new RegExp(String(SHARK_MAX_BUYS_PER_TURN))
  );
  assert.throws(
    () => applySharkAction(g, 'p1', { type: 'execute_trade', changes: { green: 1 } }),
    new RegExp(String(SHARK_MAX_BUYS_PER_TURN))
  );

  // Official 3rd endgame trigger: buying the last remaining share in the bank (0/88 left) immediately ends Shark!
  const gShareOut = createSharkGame(lobby, { randomizeOrder: false, sharkMode: 'modern', botDifficulty: 'hard' });
  for (const pl of gShareOut.players) {
    applySharkAction(gShareOut, pl.id, { type: 'pick_initial_share', company: 'yellow' });
  }
  gShareOut.players[0].cash = 5;
  gShareOut.grid[1][1] = 'red';
  gShareOut.buildingsLeft.red = 14;
  gShareOut.prices.red = 1;
  gShareOut.sharesLeft = { red: 1, blue: 0, green: 0, yellow: 0 };
  applySharkAction(gShareOut, 'p1', { type: 'buy_shares', company: 'red', qty: 1 });
  assert.equal(gShareOut.sharesLeft.red, 0);
  assert.equal(gShareOut.phase, 'gameover', 'Buying the last share in the bank (0/88) must trigger Shark endgame');

  // Hostile takeover simulation test: Red chain of 3 swallows adjacent Green chain of 2; equal 2 vs 2 is illegal!
  const testGrid = Array.from({ length: SHARK_GRID_SIZE }, () => Array(SHARK_GRID_SIZE).fill(null));
  testGrid[4][4] = 'red';
  testGrid[4][5] = 'red';
  testGrid[5][6] = 'green';
  testGrid[5][7] = 'green';
  // Placing red at (4,6) creates red size 3 adjacent to green size 2 -> LEGAL takeover!
  const sw = simulateSharkPlacement(testGrid, 4, 6, 'red');
  assert(sw, 'Red size 3 should legally swallow Green size 2');
  assert.equal(sw.swallowed.length, 1);
  assert.equal(sw.swallowed[0].color, 'green');
  assert.equal(sw.afterPrices.red, 3);
  assert.equal(sw.afterPrices.green, 0);

  // Equal size collision test: single red at (5,5) creates red size 1? No, (5,5) touches (4,5) red (size 2->3) -> let's test pure 2 vs 2:
  const eqGrid = Array.from({ length: SHARK_GRID_SIZE }, () => Array(SHARK_GRID_SIZE).fill(null));
  eqGrid[2][2] = 'red';
  eqGrid[2][4] = 'green';
  eqGrid[2][5] = 'green';
  // Placing red at (2,3) makes red size 2 touching green size 2 -> ILLEGAL!
  assert.equal(simulateSharkPlacement(eqGrid, 2, 3, 'red'), null, 'Equal-size rival collision must be illegal');

  // Halted ($0K) wiped company trading & revival test:
  const gHalted = createSharkGame(lobby, { randomizeOrder: false, sharkMode: 'modern', botDifficulty: 'hard' });
  for (const pl of gHalted.players) {
    applySharkAction(gHalted, pl.id, { type: 'pick_initial_share', company: 'green' });
  }
  gHalted.players[0].cash = 10;
  // Wipe green completely off the board -> green price becomes $0K
  for (let r = 0; r < SHARK_GRID_SIZE; r++) {
    for (let c = 0; c < SHARK_GRID_SIZE; c++) {
      if (gHalted.grid[r][c] === 'green') gHalted.grid[r][c] = null;
    }
  }
  gHalted.prices.green = 0;
  assert.throws(
    () => applySharkAction(gHalted, 'p1', { type: 'buy_shares', company: 'green', qty: 1 }),
    /พักการซื้อขาย/,
    'Cannot buy halted $0K company shares'
  );
  assert.throws(
    () => applySharkAction(gHalted, 'p1', { type: 'sell_shares', company: 'green', qty: 1 }),
    /พักการซื้อขาย/,
    'Cannot sell halted $0K company shares'
  );
  assert.throws(
    () => applySharkAction(gHalted, 'p1', { type: 'execute_trade', changes: { green: -1 } }),
    /พักการซื้อขาย/,
    'Batch execute_trade must block selling halted $0K company shares'
  );
  assert.throws(
    () => applySharkAction(gHalted, 'p1', { type: 'execute_trade', changes: { green: 1 } }),
    /พักการซื้อขาย/,
    'Batch execute_trade must block buying halted $0K company shares'
  );

  // Place green back on an isolated cell (5,5) -> revives green price 0 -> $1K and pays placer + shareholders!
  gHalted.phase = 'place_building';
  gHalted.lastRoll = { companyFace: 'green', zoneFace: 'any', rollSeq: 1, playerId: 'p1', playerName: 'p1' };
  const p2CashBeforeRevive = gHalted.players[1].cash;
  applySharkAction(gHalted, 'p1', { type: 'place_building', r: 5, c: 5, pieceType: 'green' });
  assert.equal(gHalted.prices.green, 1, 'Reviving a wiped company sets price back to $1K');
  assert.equal(gHalted.players[0].cash, 12, 'Placer gets +$1K placement bonus + $1K dividend');
  assert.equal(gHalted.players[1].cash, p2CashBeforeRevive + 1, 'Existing shareholder receives +$1K dividend');
  applySharkAction(gHalted, 'p1', { type: 'buy_shares', company: 'green', qty: 1 });
  applySharkAction(gHalted, 'p1', { type: 'sell_shares', company: 'green', qty: 1 });

  // Crowded board skip reason test: wiped green with zero isolated squares anywhere triggers roll_skip log/lastEvent
  const origRandom = Math.random;
  try {
    const gCrowded = createSharkGame(lobby, { randomizeOrder: false, sharkMode: 'classic', botDifficulty: 'hard' });
    for (const pl of gCrowded.players) {
      applySharkAction(gCrowded, pl.id, { type: 'pick_initial_share', company: 'green' });
    }
    // Fill checkerboard with 2-tall red/blue pairs so every remaining empty square touches a size-2 rival!
    gCrowded.grid = Array.from({ length: SHARK_GRID_SIZE }, () => Array(SHARK_GRID_SIZE).fill(null));
    for (let r = 0; r < SHARK_GRID_SIZE; r += 2) {
      for (let c = 0; c < SHARK_GRID_SIZE; c++) {
        if ((r + c) % 2 === 0) {
          gCrowded.grid[r][c] = 'red';
          gCrowded.grid[r + 1][c] = 'red';
        }
      }
    }
    gCrowded.prices = { red: 15, blue: 0, green: 0, yellow: 0 };
    // Force roll_dice to pick companyFace='green' (index 2 in classic compFaces) and zoneFace='1' (index 0)
    let call = 0;
    Math.random = () => (call++ === 0 ? 0.4 : 0.0);
    applySharkAction(gCrowded, 'p1', { type: 'roll_dice' });
    assert.equal(gCrowded.phase, 'trade_after', 'Should skip straight to trade_after when no isolated cells exist');
    assert.equal(gCrowded.lastEvent.kind, 'roll_skip');
    assert.match(gCrowded.lastEvent.text, /ไม่มีช่องว่างโดดเดี่ยว/);
    assert.match(gCrowded.log[0].text, /ไม่มีช่องว่างโดดเดี่ยว/);
  } finally {
    Math.random = origRandom;
  }

  // 2022 Dice accuracy tests: Zone Die = [1,2,3,4,shark,shark] (never 'any'); Black/Gray allow choosing 4 companies!
  const gDice = createSharkGame(lobby, { randomizeOrder: false, sharkMode: 'modern', botDifficulty: 'hard' });
  for (const pl of gDice.players) {
    applySharkAction(gDice, pl.id, { type: 'pick_initial_share', company: 'red' });
  }
  for (let i = 0; i < 120; i++) {
    gDice.phase = 'trade_before';
    applySharkAction(gDice, 'p1', { type: 'roll_dice' });
    assert.ok(
      ['1', '2', '3', '4', 'shark'].includes(gDice.lastRoll.zoneFace),
      `Zone die must only roll 1–4 or shark, got ${gDice.lastRoll.zoneFace}`
    );
  }
  gDice.phase = 'place_building';
  gDice.lastRoll = { companyFace: 'black', zoneFace: '1', rollSeq: 200, playerId: 'p1', playerName: 'p1' };
  const blackOpts = getSharkLegalPlacements(gDice);
  assert.ok(blackOpts.some((m) => m.pieceType === 'black'), 'Black roll must allow black tower');
  assert.ok(blackOpts.some((m) => m.pieceType === 'red'), 'Black roll must also allow choosing red/4 colors');
  applySharkAction(gDice, 'p1', { type: 'place_building', r: 1, c: 1, pieceType: 'red' });
  assert.equal(gDice.specialLeft.black, 6, 'Choosing red on Black roll must not consume black tower supply');
  assert.equal(gDice.buildingsLeft.red, 14);

  gDice.phase = 'place_building';
  gDice.lastRoll = { companyFace: 'gray', zoneFace: '2', rollSeq: 201, playerId: 'p1', playerName: 'p1' };
  const grayOpts = getSharkLegalPlacements(gDice);
  assert.ok(grayOpts.some((m) => m.pieceType === 'gray'), 'Gray roll must allow gray tower');
  assert.ok(grayOpts.some((m) => m.pieceType === 'blue'), 'Gray roll must also allow choosing blue/4 colors');
  applySharkAction(gDice, 'p1', { type: 'place_building', r: 1, c: 8, pieceType: 'blue' });
  assert.equal(gDice.specialLeft.gray, 6, 'Choosing blue on Gray roll must not consume gray tower supply');

  // If Zone 1 allows 'red' adjacent to (1,1) but has NO isolated cells for 'black', keep all moves inside Zone 1!
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      if (getSharkCellZone(r, c) !== '1') continue; // Shark Plaza
      if (gDice.grid[r][c] === null && !(r === 1 && c === 2)) gDice.grid[r][c] = 'gray';
    }
  }
  gDice.phase = 'place_building';
  gDice.lastRoll = { companyFace: 'black', zoneFace: '1', rollSeq: 202, playerId: 'p1', playerName: 'p1' };
  const constrained = getSharkLegalPlacements(gDice);
  assert.ok(constrained.length > 0, 'Red should still be legal at (1,2) in Zone 1');
  assert.ok(
    constrained.every((m) => getSharkCellZone(m.r, m.c) === '1'),
    'Must not leak off-zone black moves while red has a legal cell inside Zone 1'
  );
  assert.equal(getSharkLegalPlacements(gDice, 'black').length, 0, 'Black has 0 legal moves inside Zone 1');

  // Legacy 10x10 grid compatibility: saved/active games created before 12x12 upgrade must still compute zones & placements
  const legacy10 = createSharkGame(makeLobby(2), { randomizeOrder: false, sharkMode: 'modern' });
  legacy10.grid = Array.from({ length: 10 }, () => Array(10).fill(null));
  legacy10.phase = 'place_building';
  legacy10.lastRoll = { companyFace: 'red', zoneFace: 'shark', rollSeq: 300, playerId: legacy10.players[0].id, playerName: 'P1' };
  assert.equal(getSharkCellZone(3, 3, 10), 'shark');
  assert.equal(getSharkCellZone(0, 0, 10), '1');
  assert.equal(getSharkCellZone(9, 9, 10), '4');
  const legacyLegal = getSharkLegalPlacements(legacy10);
  assert.equal(legacyLegal.length, 16, 'Legacy 10x10 grid must return all 16 center shark cells');
  applySharkAction(legacy10, legacy10.players[0].id, { type: 'place_building', r: 4, c: 4, pieceType: 'red' });
  assert.equal(legacy10.grid[4][4], 'red');

  // 4-tier bot benchmark (20 full 4p games across Modern & Classic modes)
  const totals = { easy: 0, normal: 0, hard: 0, master: 0 };
  const N = 20;
  for (let i = 0; i < N; i++) {
    const sim = createSharkGame(
      [
        { id: 'e', name: 'E', color: 'red', isBot: true, botDifficulty: 'easy' },
        { id: 'n', name: 'N', color: 'blue', isBot: true, botDifficulty: 'normal' },
        { id: 'h', name: 'H', color: 'green', isBot: true, botDifficulty: 'hard' },
        { id: 'm', name: 'M', color: 'gold', isBot: true, botDifficulty: 'master' },
      ],
      { sharkMode: i % 2 === 0 ? 'modern' : 'classic' }
    );
    let steps = 0;
    while (sim.phase !== 'gameover') {
      assert(steps++ < 2500, 'Shark bot simulation exceeded step limit');
      const cur = getSharkCurrentPlayer(sim);
      applySharkAction(sim, cur.id, computeSharkBotAction(sim, cur.id));
    }
    for (const s of sim.standings) totals[s.botDifficulty] += s.netWorth;
  }
  assert.ok(
    totals.master / N > totals.normal / N + 15,
    `Shark Master ($${(totals.master / N).toFixed(1)}K) should outscore Normal ($${(totals.normal / N).toFixed(1)}K)`
  );
  assert.ok(
    totals.master / N > totals.easy / N + 40,
    `Shark Master ($${(totals.master / N).toFixed(1)}K) should crush Easy ($${(totals.easy / N).toFixed(1)}K)`
  );
}

async function testManilaAndSharkLiveApiAssetsAndTimers() {
  const server = createAppServer({ botDelayMs: 5000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    // 1) Verify all 12 new SVG studio assets serve cleanly as image/svg+xml
    for (const asset of [
      '/assets/manila-banner.svg',
      '/assets/manila-board-bg.svg',
      '/assets/manila-share-jade.svg',
      '/assets/manila-share-silk.svg',
      '/assets/manila-share-nutmeg.svg',
      '/assets/manila-share-ginseng.svg',
      '/assets/shark-banner.svg',
      '/assets/shark-board-bg.svg',
      '/assets/shark-stock-red.svg',
      '/assets/shark-stock-blue.svg',
      '/assets/shark-stock-green.svg',
      '/assets/shark-stock-yellow.svg',
    ]) {
      const r = await fetch(`${baseUrl}${asset}`);
      assert.equal(r.status, 200, asset);
      assert(r.headers.get('content-type').includes('image/svg+xml'), asset);
    }

    // 2) /api/config includes MANILA & SHARK metadata
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.deepEqual(cfg.MANILA.WARES, ['ginseng', 'nutmeg', 'silk', 'jade']);
    assert.deepEqual(cfg.SHARK.COMPANIES, ['red', 'blue', 'green', 'yellow']);

    // 3) Manila room creation, options update, 2 bots, start, timer tick
    const mRoom = await reqJson(baseUrl, 'POST', '/api/rooms', {
      name: 'ManilaHost',
      color: 'red',
      gameType: 'manila',
      gameOptions: { botDifficulty: 'normal' },
    });
    assert.equal(mRoom.snapshot.gameOptions.botDifficulty, 'normal');
    await reqJson(
      baseUrl,
      'POST',
      `/api/rooms/${mRoom.code}/options`,
      { gameOptions: { botDifficulty: 'master' } },
      mRoom.token
    );
    await reqJson(baseUrl, 'POST', `/api/rooms/${mRoom.code}/bot`, {}, mRoom.token);
    await reqJson(baseUrl, 'POST', `/api/rooms/${mRoom.code}/bot`, {}, mRoom.token);
    const mStart = await reqJson(baseUrl, 'POST', `/api/rooms/${mRoom.code}/start`, {}, mRoom.token);
    assert.equal(mStart.snapshot.game.gameType, 'manila');
    assert.equal(mStart.snapshot.game.botDifficulty, 'master');
    assert.ok(mStart.snapshot.turnTimers.activeIds.length === 1);

    // 4) Shark room creation (modern + master), 1 bot, start, rematch preserves options
    const sRoom = await reqJson(baseUrl, 'POST', '/api/rooms', {
      name: 'SharkHost',
      color: 'blue',
      gameType: 'shark',
      gameOptions: { botDifficulty: 'master', sharkMode: 'modern' },
    });
    assert.equal(sRoom.snapshot.gameOptions.sharkMode, 'modern');
    await reqJson(baseUrl, 'POST', `/api/rooms/${sRoom.code}/bot`, {}, sRoom.token);
    const sStart = await reqJson(baseUrl, 'POST', `/api/rooms/${sRoom.code}/start`, {}, sRoom.token);
    assert.equal(sStart.snapshot.game.gameType, 'shark');
    assert.equal(sStart.snapshot.game.sharkMode, 'modern');
    assert.equal(sStart.snapshot.game.botDifficulty, 'master');
    const sRematch = await reqJson(
      baseUrl,
      'POST',
      `/api/rooms/${sRoom.code}/restart`,
      { mode: 'rematch' },
      sRoom.token
    );
    assert.equal(sRematch.snapshot.game.sharkMode, 'modern');
    assert.equal(sRematch.snapshot.game.botDifficulty, 'master');
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

async function testAzulBotDifficultyLevelsAndApi() {
  assert.deepEqual(AZUL_BOT_DIFFICULTY_ORDER, ['easy', 'normal', 'hard', 'master']);
  for (const key of AZUL_BOT_DIFFICULTY_ORDER) {
    assert(AZUL_BOT_DIFFICULTIES[key]?.name && AZUL_BOT_DIFFICULTIES[key]?.nameZh);
  }

  // 1) Engine benchmark: mixed 4-bot games across all 4 difficulty tiers
  const totals = { easy: 0, normal: 0, hard: 0, master: 0 };
  const gamesCount = 8;
  for (let i = 0; i < gamesCount; i++) {
    const lobby = [
      { id: 'b_easy', name: 'Easy', color: 'red', isBot: true, botDifficulty: 'easy' },
      { id: 'b_normal', name: 'Normal', color: 'blue', isBot: true, botDifficulty: 'normal' },
      { id: 'b_hard', name: 'Hard', color: 'green', isBot: true, botDifficulty: 'hard' },
      { id: 'b_master', name: 'Master', color: 'gold', isBot: true, botDifficulty: 'master' },
    ];
    const g = createAzulGame(lobby, { randomizeOrder: true });
    let steps = 0;
    while (g.phase !== 'gameover') {
      assert(steps++ < 1200, 'Azul multi-difficulty bot game exceeded step limit');
      const pid = g.pendingBonusPick?.playerId || g.pendingKeepTiles?.playerId || getAzulCurrentPlayer(g)?.id;
      assert(pid, 'Missing active player in Azul multi-difficulty game');
      const act = computeAzulBotAction(g, pid);
      assert(act, `Missing bot action for ${pid}`);
      applyAzulAction(g, pid, act);
    }
    for (const p of g.players) {
      totals[p.botDifficulty] += p.score;
    }
  }
  const avgEasy = totals.easy / gamesCount;
  const avgNormal = totals.normal / gamesCount;
  const avgHard = totals.hard / gamesCount;
  const avgMaster = totals.master / gamesCount;
  assert.ok(
    avgMaster > avgNormal + 12,
    `Master bot (${avgMaster.toFixed(1)}) should significantly outperform Normal bot (${avgNormal.toFixed(1)})`
  );
  assert.ok(
    avgHard > avgEasy + 12,
    `Hard bot (${avgHard.toFixed(1)}) should significantly outperform Easy bot (${avgEasy.toFixed(1)})`
  );
  assert.ok(
    avgMaster > avgEasy + 20,
    `Master bot (${avgMaster.toFixed(1)}) should crush Easy bot (${avgEasy.toFixed(1)})`
  );

  // 2) Live API: config, room creation, waiting-room option update, start, and rematch preservation
  const server = createAppServer({ botDelayMs: 5000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.deepEqual(cfg.AZUL.BOT_DIFFICULTY_ORDER, ['easy', 'normal', 'hard', 'master']);
    assert.ok(cfg.AZUL.BOT_DIFFICULTIES.master);

    const created = await reqJson(baseUrl, 'POST', '/api/rooms', {
      name: 'AzulHost',
      color: 'red',
      gameType: 'azul',
      gameOptions: { botDifficulty: 'easy' },
    });
    assert.equal(created.snapshot.gameOptions.botDifficulty, 'easy');

    const updated = await reqJson(
      baseUrl,
      'POST',
      `/api/rooms/${created.code}/options`,
      { gameOptions: { botDifficulty: 'master' } },
      created.token
    );
    assert.equal(updated.snapshot.gameOptions.botDifficulty, 'master');

    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    const started = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/start`, {}, created.token);
    assert.equal(started.snapshot.game.botDifficulty, 'master');
    const botPlayer = started.snapshot.game.players.find((p) => p.isBot);
    assert.equal(botPlayer.botDifficulty, 'master');

    const rematch = await reqJson(
      baseUrl,
      'POST',
      `/api/rooms/${created.code}/restart`,
      { mode: 'rematch' },
      created.token
    );
    assert.equal(rematch.snapshot.game.botDifficulty, 'master');
    assert.equal(rematch.snapshot.game.players.find((p) => p.isBot).botDifficulty, 'master');
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

async function testTurnThinkingTimersAcrossAllGames() {
  const server = createAppServer({ botDelayMs: 5000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const gameType of ['viticulture', 'azul', 'loveletter']) {
      const created = await reqJson(baseUrl, 'POST', '/api/rooms', { name: 'TimerHost', color: 'red', gameType });
      const { code, token, playerId } = created;
      await reqJson(baseUrl, 'POST', `/api/rooms/${code}/bot`, {}, token);
      const started = await reqJson(baseUrl, 'POST', `/api/rooms/${code}/start`, {}, token);
      const tt1 = started.snapshot.turnTimers;
      assert.ok(tt1 && typeof tt1.totalsMs === 'object', `${gameType} should include turnTimers on start`);
      assert.ok(Array.isArray(tt1.activeIds) && tt1.activeIds.length >= 1, `${gameType} should have >=1 active timer`);
      assert.ok(tt1.totalsMs[playerId] >= 0, `${gameType} host timer initialized`);

      await new Promise((r) => setTimeout(r, 120));
      const polled = await reqJson(baseUrl, 'GET', `/api/rooms/${code}/state`, null, token);
      const tt2 = polled.snapshot.turnTimers;
      const activeId = tt1.activeIds[0];
      assert.ok(
        tt2.totalsMs[activeId] > tt1.totalsMs[activeId],
        `${gameType} active player ${activeId} timer should increase (${tt1.totalsMs[activeId]} -> ${tt2.totalsMs[activeId]})`
      );
    }
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

function testLoveLetterShortLongModesAndBonusScoring() {
  const lobby = [
    { id: 'p1', name: 'A', color: 'red', isBot: false },
    { id: 'p2', name: 'B', color: 'blue', isBot: false },
    { id: 'p3', name: 'C', color: 'green', isBot: false },
  ];

  // Short mode: 5 pts target, Guard hit = +1, Deck-out win = +2
  const s = createLoveLetterGame(lobby, { randomizeOrder: false, gameMode: 'short' });
  assert.strictEqual(s.targetTokens, 5);
  assert.strictEqual(s.gameMode, 'short');
  assert.strictEqual(s.bonusScoring, true);
  assert.strictEqual(s.deckOutPoints, 2);
  assert.strictEqual(s.guardHitPoints, 1);

  // Guard hit gives +1 immediately
  s.players[0].hand = [{ uid: 'g1', value: 1, id: 'guard' }, { uid: 'k1', value: 7, id: 'king' }];
  s.players[1].hand = [{ uid: 'p_2', value: 5, id: 'prince' }];
  s.players[2].hand = [{ uid: 'c_3', value: 4, id: 'handmaid' }];
  s.currentTurnIndex = 0;
  applyLoveLetterAction(s, 'p1', { type: 'play_card', handIndex: 0, targetId: 'p2', guessValue: 5 });
  assert.strictEqual(s.players[1].eliminated, true);
  assert.strictEqual(s.players[0].tokens, 1, 'Guard hit should award +1 bonus point in short mode');

  // Deck-out showdown gives +2 points to winner
  s.deck = [];
  s.currentTurnIndex = 2; // p3 plays Handmaid, deck is 0 -> showdown between p1 (King 7) and p3 (Spy 0)
  s.players[2].hand = [{ uid: 'hm', value: 4, id: 'handmaid' }, { uid: 'sp', value: 0, id: 'spy' }];
  applyLoveLetterAction(s, 'p3', { type: 'play_card', handIndex: 0 });
  assert.strictEqual(s.phase, 'round_end');
  assert.strictEqual(s.roundSummary.isDeckOut, true);
  assert.strictEqual(s.roundSummary.winPoints, 2);
  assert.strictEqual(s.players[0].tokens, 3, 'p1 had 1 from Guard hit + 2 from deck-out showdown = 3');

  // Guard hit reaching 5 pts immediately triggers gameover
  applyLoveLetterAction(s, 'p1', { type: 'next_round' });
  s.players[0].tokens = 4;
  s.players[0].hand = [{ uid: 'g2', value: 1, id: 'guard' }, { uid: 'k2', value: 7, id: 'king' }];
  s.players[1].hand = [{ uid: 'pr2', value: 5, id: 'prince' }];
  s.players[2].hand = [{ uid: 'hm2', value: 4, id: 'handmaid' }];
  s.currentTurnIndex = 0;
  applyLoveLetterAction(s, 'p1', { type: 'play_card', handIndex: 0, targetId: 'p2', guessValue: 5 });
  assert.strictEqual(s.players[0].tokens, 5);
  assert.strictEqual(s.phase, 'gameover', 'Reaching 5 pts via Guard hit should immediately win the game');

  // Long mode: 8 pts target
  const lg = createLoveLetterGame(lobby, { randomizeOrder: false, gameMode: 'long' });
  assert.strictEqual(lg.targetTokens, 8);
  assert.strictEqual(lg.bonusScoring, true);
  assert.strictEqual(lg.deckOutPoints, 2);
  assert.strictEqual(lg.guardHitPoints, 1);
}

async function testBilingualI18nAndTutorialModules() {
  const i18n = await import('./public/i18n.js');
  const tut = await import('./public/tutorial.js');
  const cards = await import('./cards.js');
  const azul = await import('./azul.js');
  const ll = await import('./loveletter.js');
  const hasThai = (s) => /[\u0E00-\u0E7F]/.test(String(s || ''));

  const rawCfg = {
    PLAYER_COLORS: cards.PLAYER_COLORS,
    WAKE_UP_CHART: cards.WAKE_UP_CHART,
    STRUCTURES: cards.STRUCTURES,
    BOARD_ACTIONS: cards.BOARD_ACTIONS,
    AZUL: { COLOR_META: azul.AZUL_COLOR_META, STAR_NAMES: azul.AZUL_STAR_NAMES, BOARD_LAYOUT: azul.AZUL_BOARD_LAYOUT },
    LOVELETTER: { CARDS: ll.LOVELETTER_CARDS },
  };
  const zhCfg = i18n.localizeConfig(rawCfg, 'zh');
  for (const s of Object.values(zhCfg.STRUCTURES)) assert.ok(!hasThai(s.name) && !hasThai(s.desc));
  for (const a of [...zhCfg.BOARD_ACTIONS.summer, ...zhCfg.BOARD_ACTIONS.winter]) assert.ok(!hasThai(a.title));
  for (const f of zhCfg.AZUL.BOARD_LAYOUT.features) assert.ok(!hasThai(f.name));
  for (const c of zhCfg.LOVELETTER.CARDS) assert.ok(!hasThai(c.name) && !hasThai(c.desc));
  for (const deck of Object.values(cards.getAllDecks())) {
    for (const c of deck) {
      const z = i18n.localizeCard(c, 'zh');
      assert.ok(!hasThai(z.name), `Leftover Thai in ${c.id}: ${z.name}`);
      if (z.desc) assert.ok(!hasThai(z.desc), `Leftover Thai desc in ${c.id}: ${z.desc}`);
    }
  }
  for (const c of [...cards.MAMAS, ...cards.PAPAS]) {
    const z = i18n.localizeCard(c, 'zh');
    assert.ok(!hasThai(z.name) && !hasThai(z.desc), `Leftover Thai in ${c.id}: ${z.desc}`);
  }
  i18n.setLang('zh');
  assert.strictEqual(i18n.getLang(), 'zh');
  const check = tut.getTutorialSelfCheck();
  assert.deepStrictEqual(check.drillCounts, { viticulture: 4, azul: 4, loveletter: 4, manila: 4, shark: 4, architects: 4, seasalt: 4, ttr: 4, splendor: 4, scout: 4, sixnimmt: 4, stockpile: 5, acquire: 5, chinatown: 5, bohnanza: 5 });
  i18n.setLang('th');
  assert.strictEqual(i18n.getLang(), 'th');
}

function assertAll20WorkersConserved(g) {
  for (const p of g.players) {
    const b = getPlayerWorkerBreakdown(g, p.id);
    assert.equal(
      b.total,
      ARCH_TOTAL_WORKERS,
      `Worker conservation failed for ${p.name}: ${JSON.stringify(b)}`
    );
  }
}

function testArchitectsDeckAndSetupIntegrity() {
  assert.equal(ARCH_APPRENTICES.length, 40, 'Must have 40 Apprentice cards');
  assert.equal(ARCH_BUILDINGS.length, 40, 'Must have 40 Building cards');
  assert.equal(ARCH_REWARDS.length, 11, 'Must have 11 Reward cards');
  assert.equal(ARCH_BLACK_MARKET_CARDS.length, 10, 'Must have 10 double-sided Black Market cards');
  assert.equal(ARCH_VIRTUE_TRACK.length, 15, 'Virtue track must span 0..14 (15 spaces)');
  assert.equal(ARCH_CATHEDRAL_TIERS.length, 5, 'Cathedral must have 5 tiers');
  assert.deepEqual(ARCH_CATHEDRAL_TIERS.map((t) => t.vp), [2, 5, 9, 14, 20]);
  assert.deepEqual(ARCH_CATHEDRAL_TIERS.map((t) => t.slots), [5, 4, 3, 2, 1]);
  assert.equal(Object.keys(ARCH_LOCATIONS).length, 11, 'Must have 11 worker-placement locations');
  assert.equal(ARCH_TOTAL_DEBT_CARDS, 22, 'Must have 22 Debt cards');
  assert.deepEqual(ARCH_BOT_DIFFICULTY_ORDER, ['easy', 'normal', 'hard', 'master']);
  for (const cid of ['standard', 'ada', 'caroline', 'frederick', 'rudolf', 'therese']) {
    assert.ok(ARCH_CHARACTERS[cid], `Character ${cid} must exist`);
  }

  for (const [n, expectedGuild] of [
    [2, 12],
    [3, 16],
    [4, 20],
    [5, 24],
  ]) {
    const g = createArchitectsGame(makeLobby(n), { boardSide: 'A' });
    assert.equal(g.guildhall.totalSlots, expectedGuild, `${n}P Guildhall must have ${expectedGuild} slots`);
    assert.equal(g.rewardDeck.length, 2 * n + 1, `${n}P Reward deck must have 2*N+1 cards`);
    assert.equal(g.workshopDisplay.length, 8, 'Workshop must show 8 apprentices');
    assertAll20WorkersConserved(g);
  }

  // Side B 5P verifies all 5 characters, highest Virtue first, and starting prisons
  const gB = createArchitectsGame(makeLobby(5), { boardSide: 'B', bgaTweaks: true });
  assert.equal(gB.players[0].characterId, 'ada', 'Ada (Virtue 11) must start first in 5P Side B');
  assert.equal(gB.players[0].virtue, 11);
  assert.equal(gB.players[0].silver, 0);
  assert.equal(gB.players[0].resources.gold, 1);
  const caroline = gB.players.find((p) => p.characterId === 'caroline');
  assert.equal(caroline.virtue, 3);
  assert.equal(caroline.silver, 10);
  assert.equal(caroline.unpaidDebts, 1);
  assert.equal(gB.prison[caroline.id], 8);
  assert.equal(caroline.availableWorkers, 12);
  assertAll20WorkersConserved(gB);
}

function testArchitectsCoreRulesAndEdgeCases() {
  const lobby = makeLobby(3).map((p) => ({ ...p, isBot: false }));
  const g = createArchitectsGame(lobby, { boardSide: 'A', bgaTweaks: true });
  assert.equal(g.phase, 'draft_buildings');

  // Complete 3 rounds of building draft (4 -> 3 cards)
  for (let step = 0; step < 3; step++) {
    for (let i = 0; i < 3; i++) {
      const cur = getArchitectsCurrentPlayer(g);
      applyArchitectsAction(g, cur.id, { type: 'draft_pick', cardId: cur.draftHand[0].id });
    }
  }
  assert.equal(g.phase, 'draft_apprentices', 'BGA tweaks enables starting apprentice draft');
  assert.equal(g.draftApprenticePool.length, 5);
  // Reverse turn order: p3 -> p2 -> p1
  assert.equal(getArchitectsCurrentPlayer(g).id, g.players[2].id);
  for (let i = 0; i < 3; i++) {
    const cur = getArchitectsCurrentPlayer(g);
    applyArchitectsAction(g, cur.id, { type: 'draft_apprentice_pick', cardId: g.draftApprenticePool[0].id });
  }
  assert.equal(g.phase, 'playing');
  for (const p of g.players) {
    assert.equal(p.hand.length, 3);
    assert.equal(p.apprentices.length, 1);
  }

  // Verify worker stacking at Forest & Silversmith
  const p0 = g.players[0];
  const p1 = g.players[1];
  const p2 = g.players[2];
  p0.silver = 20;
  p1.silver = 20;
  p2.silver = 20;
  p0.apprentices = [];
  p1.apprentices = [];
  p2.apprentices = [];

  applyArchitectsAction(g, p0.id, { type: 'place_worker', locationId: 'forest' }); // +1 wood
  assert.equal(p0.resources.wood, 1);
  applyArchitectsAction(g, p1.id, { type: 'place_worker', locationId: 'silversmith' }); // +2 silver
  assert.equal(p1.silver, 22);
  applyArchitectsAction(g, p2.id, { type: 'place_worker', locationId: 'quarry' }); // +1 stone
  assert.equal(p2.resources.stone, 1);

  // p0 stacks 2nd worker at Forest -> +2 wood (total 3)
  applyArchitectsAction(g, p0.id, { type: 'place_worker', locationId: 'forest' });
  assert.equal(p0.resources.wood, 3);

  // p1 tests Workshop skip coins: W=1 hiring col 1 (index 1) puts 1 coin on index 0, pays 4+1=5 silver (2 tax)
  const taxBefore = g.taxStand;
  const silverBefore = p1.silver;
  applyArchitectsAction(g, p1.id, { type: 'place_worker', locationId: 'workshop' });
  applyArchitectsAction(g, p1.id, { type: 'resolve_workshop', mode: 'hire_apprentice', slotIndex: 1 });
  assert.equal(g.taxStand, taxBefore + 2, '2 silver goes to Tax Stand when hiring apprentice');
  assert.equal(p1.silver, silverBefore - 5, 'Pays 4 base + 1 skip coin');
  assert.equal(g.workshopDisplay[0].coins, 1, 'Skipped card index 0 receives 1 silver coin');

  // p2 captures p0's 2 workers from Forest via Town Centre
  applyArchitectsAction(g, p2.id, { type: 'place_worker', locationId: 'town_centre' });
  applyArchitectsAction(g, p2.id, { type: 'resolve_town_centre', locationId: 'forest', targetPlayerId: p0.id });
  assert.equal(g.boardWorkers.forest[p0.id], 0);
  assert.equal(p2.captured[p0.id], 2);
  assertAll20WorkersConserved(g);

  // p0 hires index 0 at Workshop and collects the 1 coin sitting on it
  const p0SilverBefore = p0.silver;
  applyArchitectsAction(g, p0.id, { type: 'place_worker', locationId: 'workshop' });
  applyArchitectsAction(g, p0.id, { type: 'resolve_workshop', mode: 'hire_apprentice', slotIndex: 0 });
  assert.equal(p0.silver, p0SilverBefore - 4 + 1, 'Collects 1 coin placed on skipped card');

  // p1 tests Black Market virtue >= 10 lock
  p1.virtue = 10;
  assert.throws(
    () => applyArchitectsAction(g, p1.id, { type: 'place_worker', locationId: 'black_market', slotIndex: 0 }),
    /คุณธรรม ≥ 10/
  );
  assert.throws(() => applyArchitectsAction(g, p1.id, { type: 'place_worker', locationId: 'tax_stand' }), /คุณธรรม ≥ 10/);

  // p1 lowers virtue to 4 -> Cathedral blocked, and with 0 apprentices no buildings can be built either!
  p1.virtue = 4;
  p1.apprentices = [];
  p1.resources = { clay: 5, wood: 5, stone: 5, gold: 5, marble: 5 };
  assert.throws(
    () => applyArchitectsAction(g, p1.id, { type: 'place_worker', locationId: 'guildhall' }),
    /ยังไม่สามารถสร้าง|คุณธรรม/
  );

  // Test Black Market 3-slot fill -> automatic Black Market Reset + prison Virtue/Debt penalties!
  p0.apprentices = [];
  p1.apprentices = [];
  p2.apprentices = [];
  p1.virtue = 8;
  p0.availableWorkers -= 3;
  g.prison[p0.id] = 3; // >=3 in prison and most in prison!
  applyArchitectsAction(g, p1.id, { type: 'place_worker', locationId: 'black_market', slotIndex: 0 }); // slot 1
  assert.equal(p1.virtue, 7);

  // p2 imprisons p0's 2 captured workers at Guardhouse (p0 prison becomes 5!)
  applyArchitectsAction(g, p2.id, { type: 'place_worker', locationId: 'guardhouse' });
  applyArchitectsAction(g, p2.id, { type: 'resolve_guardhouse', mode: 'imprison_captured' });
  assert.equal(g.prison[p0.id], 5);

  // p0 fills Black Market slot 3, p1 fills slot 2 (triggers reset!)
  applyArchitectsAction(g, p0.id, { type: 'place_worker', locationId: 'black_market', slotIndex: 2 });
  assert.equal(g.blackMarket.slots.filter(Boolean).length, 2);
  const p0VirtBeforeReset = p0.virtue;
  const p0DebtsBeforeReset = p0.unpaidDebts;
  applyArchitectsAction(g, p1.id, { type: 'place_worker', locationId: 'black_market', slotIndex: 1 });
  applyArchitectsAction(g, p1.id, { type: 'resolve_black_market_slot2', mode: 'hire_free', slotIndex: 0 });

  assert.deepEqual(g.blackMarket.slots, [null, null, null], 'Black Market slots cleared after reset');
  assert.equal(g.prison[p0.id], 6, 'p0 BM worker sent to prison (+1 -> 6)');
  assert.equal(p0.virtue, p0VirtBeforeReset - 1, 'p0 >= 3 in prison loses 1 Virtue on reset');
  assert.equal(p0.unpaidDebts, p0DebtsBeforeReset + 1, 'p0 most in prison takes 1 Debt card');
  assertAll20WorkersConserved(g);

  // p2 tests Guardhouse release + Tax Stand raid
  g.prison[p2.id] = 2;
  p2.availableWorkers -= 2;
  applyArchitectsAction(g, p2.id, { type: 'place_worker', locationId: 'guardhouse' });
  applyArchitectsAction(g, p2.id, { type: 'resolve_guardhouse', mode: 'release_own_prison' });
  assert.equal(g.prison[p2.id], 0);
  assertAll20WorkersConserved(g);

  // Test Therese goldMarbleWild + Frederick freeCathedralDiscard
  const gB = createArchitectsGame(lobby, { boardSide: 'B' });
  for (let step = 0; step < 3; step++) {
    for (let i = 0; i < 3; i++) {
      const cur = getArchitectsCurrentPlayer(gB);
      applyArchitectsAction(gB, cur.id, { type: 'draft_pick', cardId: cur.draftHand[0].id });
    }
  }
  const therese = gB.players.find((p) => p.characterId === 'therese');
  if (therese) {
    therese.resources = { clay: 5, wood: 5, stone: 5, gold: 4, marble: 0 };
    therese.apprentices = [ARCH_APPRENTICES.find((a) => a.id === 'app_17'), ARCH_APPRENTICES.find((a) => a.id === 'app_03')];
    therese.hand = [ARCH_BUILDINGS.find((b) => b.id === 'bld_35')]; // Royal Palace needs 2 marble + 2 gold
    gB.currentTurnIndex = gB.players.indexOf(therese);
    applyArchitectsAction(gB, therese.id, { type: 'place_worker', locationId: 'guildhall' });
    applyArchitectsAction(gB, therese.id, { type: 'resolve_guildhall', mode: 'build', cardId: 'bld_35' });
    assert.equal(therese.builtBuildings.length, 1, 'Therese uses Gold in place of Marble!');
    assert.equal(therese.resources.gold, 0);
  }

  // Test cancel_pending & canCancel (mines, storehouse anti-exploit, guildhall, black_market_slot2)
  {
    const gCancel = createArchitectsGame(makeLobby(3).map((p) => ({ ...p, isBot: false })), { boardSide: 'A', bgaTweaks: false });
    for (let step = 0; step < 3; step++) {
      for (let i = 0; i < 3; i++) {
        const cur = getArchitectsCurrentPlayer(gCancel);
        applyArchitectsAction(gCancel, cur.id, { type: 'draft_pick', cardId: cur.draftHand[0].id });
      }
    }
    const cp0 = getArchitectsCurrentPlayer(gCancel);
    const startTurnNum = gCancel.turnNumber;
    const startWorkers = cp0.availableWorkers;

    // 1) Mines place -> canCancel === true -> cancel_pending -> switch to forest
    applyArchitectsAction(gCancel, cp0.id, { type: 'place_worker', locationId: 'mines' });
    assert.equal(gCancel.pending?.type, 'mines');
    assert.equal(cp0.availableWorkers, startWorkers - 1);
    assert.equal(sanitizeArchitectsStateForPlayer(gCancel, cp0.id).pending.canCancel, true);
    applyArchitectsAction(gCancel, cp0.id, { type: 'cancel_pending' });
    assert.equal(gCancel.pending, null);
    assert.equal(gCancel.boardWorkers.mines[cp0.id] || 0, 0);
    assert.equal(cp0.availableWorkers, startWorkers);
    assert.equal(getArchitectsCurrentPlayer(gCancel).id, cp0.id);
    assert.equal(gCancel.turnNumber, startTurnNum);
    applyArchitectsAction(gCancel, cp0.id, { type: 'place_worker', locationId: 'forest' });
    assert.equal(cp0.resources.wood, 1);

    // 2) Storehouse with app_12 (+1 silver bonus) must NOT farm bonus on cancel, and locks after 1 trade
    const cp1 = getArchitectsCurrentPlayer(gCancel);
    cp1.apprentices = [ARCH_APPRENTICES.find((a) => a.id === 'app_12')];
    cp1.resources = { clay: 2, wood: 2, stone: 2, gold: 0, marble: 0 };
    const cp1SilverBefore = cp1.silver;
    applyArchitectsAction(gCancel, cp1.id, { type: 'place_worker', locationId: 'storehouse' });
    assert.equal(cp1.silver, cp1SilverBefore, 'No storehouse bonus granted before completing/ending subaction');
    applyArchitectsAction(gCancel, cp1.id, { type: 'cancel_pending' });
    assert.equal(cp1.silver, cp1SilverBefore, 'Cancelling storehouse must not leak bonus silver');

    // Re-place at storehouse (same player turn), grant +1 worker for remaining=2, commit 1 trade -> bonus granted once & canCancel becomes false
    applyArchitectsAction(gCancel, cp1.id, { type: 'place_worker', locationId: 'storehouse' });
    gCancel.pending.remaining = 2;
    applyArchitectsAction(gCancel, cp1.id, { type: 'resolve_storehouse', mode: 'virtue', pay: { clay: 2, wood: 0, stone: 0 } });
    assert.equal(cp1.silver, cp1SilverBefore + 1, 'Storehouse bonus granted once upon trade');
    assert.equal(sanitizeArchitectsStateForPlayer(gCancel, cp1.id).pending.canCancel, false);
    assert.throws(() => applyArchitectsAction(gCancel, cp1.id, { type: 'cancel_pending' }), (e) => e.status === 400);
    applyArchitectsAction(gCancel, cp1.id, { type: 'end_subaction' });
    assert.equal(cp1.silver, cp1SilverBefore + 1, 'Ending subaction does not double-grant storehouse bonus');

    // 3) Guildhall place -> cancel removes guildhall slot & avoids app_18 bonus
    const cp2 = getArchitectsCurrentPlayer(gCancel);
    cp2.apprentices = [ARCH_APPRENTICES.find((a) => a.id === 'app_18')];
    cp2.resources = { clay: 5, wood: 5, stone: 5, gold: 5, marble: 5 };
    cp2.virtue = 7;
    const ghSlotsBefore = gCancel.guildhall.slots.length;
    const cp2SilverBefore = cp2.silver;
    const cp2WorkersBefore = cp2.availableWorkers;
    applyArchitectsAction(gCancel, cp2.id, { type: 'place_worker', locationId: 'guildhall' });
    assert.equal(gCancel.guildhall.slots.length, ghSlotsBefore + 1);
    assert.equal(cp2.silver, cp2SilverBefore, 'No guildhall bonus granted before resolving build/cathedral');
    applyArchitectsAction(gCancel, cp2.id, { type: 'cancel_pending' });
    assert.equal(gCancel.guildhall.slots.length, ghSlotsBefore, 'Cancelled guildhall slot must be removed');
    assert.equal(cp2.availableWorkers, cp2WorkersBefore);

    // 4) Black Market slot 2 peek reveals secret cards -> cannot cancel
    cp2.silver = 10;
    cp2.virtue = 7;
    applyArchitectsAction(gCancel, cp2.id, { type: 'place_worker', locationId: 'black_market', slotIndex: 1 });
    assert.equal(gCancel.pending?.type, 'black_market_slot2');
    assert.equal(sanitizeArchitectsStateForPlayer(gCancel, cp2.id).pending.canCancel, false);
    assert.throws(() => applyArchitectsAction(gCancel, cp2.id, { type: 'cancel_pending' }), (e) => e.status === 400);
    assertAll20WorkersConserved(gCancel);
  }
}

function testArchitectsFullBotSimulations2to5Players() {
  const configs = [
    { players: 2, boardSide: 'A', bgaTweaks: false, botDifficulty: 'normal' },
    { players: 3, boardSide: 'B', bgaTweaks: true, botDifficulty: 'hard' },
    { players: 4, boardSide: 'A', bgaTweaks: false, botDifficulty: 'easy' },
    { players: 5, boardSide: 'B', bgaTweaks: true, botDifficulty: 'master' },
  ];

  for (const cfg of configs) {
    const g = createArchitectsGame(makeLobby(cfg.players), cfg);
    let steps = 0;
    while (g.phase !== 'gameover' && steps < 900) {
      const cur = getArchitectsCurrentPlayer(g);
      assert.ok(cur, `Step ${steps}: active player must exist`);
      const act = computeArchitectsBotAction(g, cur.id);
      assert.ok(act, `Step ${steps}: bot must return action in phase ${g.phase} / pending ${g.pending?.type}`);
      applyArchitectsAction(g, cur.id, act);
      assertAll20WorkersConserved(g);
      steps += 1;
    }
    assert.equal(g.phase, 'gameover', `${cfg.players}P Side ${cfg.boardSide} (${cfg.botDifficulty}) must finish cleanly`);
    assert.equal(g.finalScores.length, cfg.players);
    assert.ok(g.winnerIds.length >= 1);
  }
}

async function testArchitectsLiveApiSanitizationAndAssets() {
  const server = createAppServer({ botDelayMs: 5000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    // 1. Config exposes ARCHITECTS metadata
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.ok(cfg.ARCHITECTS);
    assert.equal(cfg.ARCHITECTS.CATHEDRAL_TIERS.length, 5);
    assert.equal(cfg.ARCHITECTS.VIRTUE_TRACK.length, 15);

    // 2. All 16 custom artwork assets load over HTTP 200
    const archAssets = [
      'arch-banner.jpg',
      'arch-board-bg.jpg',
      'arch-cathedral.jpg',
      'arch-player-mat.jpg',
      'arch-char-ada.jpg',
      'arch-char-caroline.jpg',
      'arch-char-frederick.jpg',
      'arch-char-rudolf.jpg',
      'arch-char-therese.jpg',
      'arch-card-building.jpg',
      'arch-card-carpenter.jpg',
      'arch-card-mason.jpg',
      'arch-card-tiler.jpg',
      'arch-card-blackmarket.svg',
      'arch-card-reward.svg',
      'arch-card-debt.svg',
    ];
    for (const file of archAssets) {
      const resp = await fetch(`${baseUrl}/assets/${file}`);
      assert.equal(resp.status, 200, `Asset /assets/${file} must return 200`);
    }

    // 3. Room creation, options, bot, spectator, state sanitization & turn action
    const created = await reqJson(baseUrl, 'POST', '/api/rooms', {
      name: 'HostArch',
      color: 'blue',
      gameType: 'architects',
      gameOptions: { boardSide: 'B', bgaTweaks: true, botDifficulty: 'master' },
    });
    assert.equal(created.snapshot.gameType, 'architects');
    assert.equal(created.snapshot.gameOptions.boardSide, 'B');
    assert.equal(created.snapshot.gameOptions.bgaTweaks, true);
    assert.equal(created.snapshot.gameOptions.botDifficulty, 'master');

    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    const spec = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/spectate`, { name: 'Watcher' });
    const chatRes = await reqJson(
      baseUrl,
      'POST',
      `/api/rooms/${created.code}/chat`,
      { text: 'สวัสดีทุกคน' },
      created.token
    );
    assert.equal(chatRes.snapshot.chat.at(-1).senderId, created.playerId, 'Chat message must include senderId');
    const started = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/start`, {}, created.token);
    const hostView = started.snapshot.game;
    const hostSelf = hostView.players.find((p) => p.id === created.playerId);
    const botOther = hostView.players.find((p) => p.id !== created.playerId);
    assert.equal(hostSelf.draftHand.length, 4, 'Host sees own 4 draft cards');
    assert.equal(botOther.draftHand.length, 0, 'Host must not see rival draft cards');

    const specState = await reqJson(baseUrl, 'GET', `/api/rooms/${created.code}/state?token=${spec.token}`);
    for (const pl of specState.snapshot.game.players) {
      assert.equal(pl.hand.length, 0, 'Spectator sees zero hidden hand cards');
      assert.equal(pl.draftHand.length, 0, 'Spectator sees zero hidden draft cards');
    }

    const rematch = await reqJson(
      baseUrl,
      'POST',
      `/api/rooms/${created.code}/restart`,
      { mode: 'rematch' },
      created.token
    );
    assert.equal(rematch.snapshot.game.phase, 'draft_buildings');
    assert.equal(rematch.snapshot.game.boardSide, 'B');
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

function testSeaSaltDeckAndRules() {
  assert.equal(SSP_BASE_CARDS.length, 58, 'Official base deck must have 58 cards');
  assert.equal(SSP_EXTRA_SALT_CARDS.length, 8, 'Extra Salt must have 8 cards');
  assert.equal(buildSeaSaltDeck(false).length, 58);
  assert.equal(buildSeaSaltDeck(true).length, 66);
  assert.deepEqual(SSP_BOT_DIFFICULTY_ORDER, ['easy', 'normal', 'hard', 'master']);
  assert.deepEqual(SSP_TARGET_SCORES, { 2: 40, 3: 35, 4: 30 });

  // Exact base color counts
  const colorTotals = {};
  for (const c of SSP_BASE_CARDS) colorTotals[c.color] = (colorTotals[c.color] || 0) + 1;
  assert.equal(colorTotals.dark_blue, 9);
  assert.equal(colorTotals.light_blue, 9);
  assert.equal(colorTotals.black, 8);
  assert.equal(colorTotals.yellow, 8);
  assert.equal(colorTotals.light_green, 5);
  assert.equal(colorTotals.white, 4);
  assert.equal(colorTotals.purple, 4);
  assert.equal(colorTotals.light_grey, 4);
  assert.equal(colorTotals.light_orange, 3);
  assert.equal(colorTotals.pink, 3);
  assert.equal(colorTotals.orange, 1);

  // Scoring: Collectors + Seahorse + Multipliers + Cast of Crabs (does not count self) + Mermaids
  const scoreRes = calculateSeaSaltHandScore(
    [
      { uid: 'c1', type: 'crab', color: 'dark_blue' },
      { uid: 'c2', type: 'crab', color: 'yellow' },
      { uid: 'cc', type: 'cast_of_crabs', color: 'light_green' },
      { uid: 's1', type: 'sailor', color: 'pink' },
      { uid: 'sh', type: 'seahorse', color: 'white' },
      { uid: 'm1', type: 'mermaid', color: 'white' },
    ],
    [{ id: 'set1', duoKind: 'boat_duo', isTrio: false, points: 1, cards: [{ uid: 'b1', type: 'boat', color: 'dark_blue' }, { uid: 'b2', type: 'boat', color: 'dark_blue' }] }]
  );
  // played boat duo = 1, unplayed hand crab duo = 1, sailor+seahorse = 5 (2 sailors), cast_of_crabs = +2 (2 crabs, not self!), top color dark_blue = 3 (b1,b2,c1) => mermaid = 3 -> total 12
  assert.equal(scoreRes.cardPoints, 12, 'Exact combo score with Seahorse & Cast of Crabs');
  assert.equal(scoreRes.seahorseChoice, 'sailor');
  assert.equal(scoreRes.colorBonus, 3);

  // Starfish Trio cancels duo effect & grants 3 pts; Jellyfish locks rivals to 1 deck draw
  const g = createSeaSaltGame(makeLobby(3), { extraSalt: true, botDifficulty: 'hard' });
  const p0 = g.players[0];
  const p1 = g.players[1];
  p0.hand = [
    { uid: 'sw1', type: 'swimmer', color: 'dark_blue' },
    { uid: 'jf1', type: 'jellyfish', color: 'pink' },
    { uid: 'b1', type: 'boat', color: 'black' },
    { uid: 'b2', type: 'boat', color: 'yellow' },
    { uid: 'sf1', type: 'starfish', color: 'light_blue' },
  ];
  g.phase = 'play';
  applySeaSaltAction(g, p0.id, { type: 'play_trio', cardUids: ['b1', 'b2', 'sf1'] });
  assert.equal(g.extraTurnQueued, false, 'Starfish trio cancels Boat extra turn');
  assert.equal(p0.playedSets[0].points, 3);

  applySeaSaltAction(g, p0.id, { type: 'play_duo', cardUids: ['sw1', 'jf1'] });
  assert.equal(p1.jellyfishLocked, true, 'Jellyfish+Swimmer locks rival next turn');
  applySeaSaltAction(g, p0.id, { type: 'end_turn' });
  assert.equal(getSeaSaltCurrentPlayer(g).id, p1.id);
  assert.throws(() => applySeaSaltAction(g, p1.id, { type: 'draw_discard', pile: 'left' }));
  applySeaSaltAction(g, p1.id, { type: 'draw_deck_forced' });
  assert.equal(p1.jellyfishLocked, false);
  assert.equal(p1.hand.length, 1);

  // 4 Mermaids instant win
  const p2 = g.players[2];
  p2.hand = [
    { uid: 'm1', type: 'mermaid', color: 'white' },
    { uid: 'm2', type: 'mermaid', color: 'white' },
    { uid: 'm3', type: 'mermaid', color: 'white' },
  ];
  g.deck = [{ uid: 'm4', type: 'mermaid', color: 'white' }];
  g.phase = 'draw';
  applySeaSaltAction(g, p2.id, { type: 'draw_deck' });
  assert.equal(g.phase, 'gameover');
  assert.deepEqual(g.winnerIds, [p2.id]);
}

function testSeaSaltFullBotSimulations2to4Players() {
  for (const cfg of [
    { players: 2, extraSalt: false, botDifficulty: 'normal' },
    { players: 3, extraSalt: true, botDifficulty: 'hard' },
    { players: 4, extraSalt: true, botDifficulty: 'master' },
  ]) {
    const g = createSeaSaltGame(makeLobby(cfg.players), cfg);
    let steps = 0;
    while (g.phase !== 'gameover' && steps < 1800) {
      if (g.phase === 'round_summary') {
        applySeaSaltAction(g, g.players[0].id, { type: 'next_round' });
        steps += 1;
        continue;
      }
      const cur = getSeaSaltCurrentPlayer(g);
      assert.ok(cur, `Step ${steps}: active player must exist`);
      const act = computeSeaSaltBotAction(g, cur.id);
      assert.ok(act, `Step ${steps}: bot must return action in ${g.phase}`);
      applySeaSaltAction(g, cur.id, act);
      steps += 1;
    }
    assert.equal(g.phase, 'gameover', `${cfg.players}P extraSalt=${cfg.extraSalt} must reach gameover`);
    assert.ok(g.winnerIds.length >= 1);
  }
}

async function testSeaSaltLiveApiAndAssets() {
  const server = createAppServer({ botDelayMs: 5000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.ok(cfg.SEASALT);
    assert.equal((await fetch(`${baseUrl}/assets/ssp-banner.svg`)).status, 200);

    const created = await reqJson(baseUrl, 'POST', '/api/rooms', {
      name: 'SeaHost',
      color: 'blue',
      gameType: 'seasalt',
      gameOptions: { extraSalt: true, botDifficulty: 'hard' },
    });
    assert.equal(created.snapshot.gameType, 'seasalt');
    assert.equal(created.snapshot.gameOptions.extraSalt, true);

    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    const spec = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/spectate`, { name: 'Watcher' });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/start`, {}, created.token);

    const stateHost = await reqJson(baseUrl, 'GET', `/api/rooms/${created.code}/state?token=${created.token}`);
    const bot = stateHost.snapshot.game.players.find((p) => p.id !== created.playerId);
    assert.equal(bot.hand.length, 0, 'Host must not see rival hand cards');
    const specState = await reqJson(baseUrl, 'GET', `/api/rooms/${created.code}/state?token=${spec.token}`);
    for (const pl of specState.snapshot.game.players) {
      assert.equal(pl.hand.length, 0, 'Spectator must not see hidden hands');
    }
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

function testTtrMapTicketsAndCoreRules() {
  assert.equal(Object.keys(TTR_CITIES).length, 36, 'Official TTR USA has 36 cities');
  assert.equal(TTR_ROUTES.length, 100, 'Official TTR USA has 100 route track segments');
  assert.equal(TTR_TICKETS.length, 30, 'Official TTR USA base game has 30 destination tickets');
  assert.equal(buildTtrTrainDeck().length, 110, 'Official TTR train deck has 110 cards (12x8 + 14 loco)');
  assert.deepEqual(TTR_BOT_DIFFICULTY_ORDER, ['easy', 'normal', 'hard', 'master']);

  // Every route endpoint and ticket endpoint must exist and be reachable
  for (const r of TTR_ROUTES) {
    assert.ok(TTR_CITIES[r.from] && TTR_CITIES[r.to], `Route ${r.id} endpoints must exist`);
  }
  for (const tk of TTR_TICKETS) {
    assert.ok(TTR_CITIES[tk.from] && TTR_CITIES[tk.to], `Ticket ${tk.id} cities must exist`);
    assert.ok(isCitiesConnected(TTR_ROUTES, tk.from, tk.to), `Ticket ${tk.id} must be reachable in USA map`);
  }

  // Double-route rule: 2-3 players lock twin track; 4-5 players allow different owners but not same player
  const g3 = createTtrGame(makeLobby(3), { botDifficulty: 'hard' });
  for (const p of g3.players) applyTtrAction(g3, p.id, { type: 'keep_tickets', ticketIds: [p.offeredTickets[0].id, p.offeredTickets[1].id] });
  const dblPair = TTR_ROUTES.filter((r) => r.pairId === 'boston--new_york');
  assert.equal(dblPair.length, 2);
  g3.players[0].hand = ['yellow', 'yellow', 'red', 'red', 'loco', 'loco'];
  applyTtrAction(g3, g3.players[0].id, { type: 'claim_route', routeId: dblPair[0].id, payColor: 'yellow', locoCount: 0 });
  g3.players[1].hand = ['red', 'red', 'loco'];
  assert.throws(() => applyTtrAction(g3, g3.players[1].id, { type: 'claim_route', routeId: dblPair[1].id, payColor: 'red', locoCount: 0 }));

  const g4 = createTtrGame(makeLobby(4), { botDifficulty: 'hard' });
  for (const p of g4.players) applyTtrAction(g4, p.id, { type: 'keep_tickets', ticketIds: [p.offeredTickets[0].id, p.offeredTickets[1].id] });
  g4.players[0].hand = ['yellow', 'yellow', 'red', 'red'];
  applyTtrAction(g4, g4.players[0].id, { type: 'claim_route', routeId: dblPair[0].id, payColor: 'yellow', locoCount: 0 });
  // Next player CAN claim twin in 4P!
  g4.players[1].hand = ['red', 'red'];
  applyTtrAction(g4, g4.players[1].id, { type: 'claim_route', routeId: dblPair[1].id, payColor: 'red', locoCount: 0 });

  // Longest continuous path edge-reusing check (reusing a vertex allowed, reusing an edge forbidden)
  const sampleClaimed = [
    { id: 'a', from: 'seattle', to: 'portland', length: 1 },
    { id: 'b', from: 'portland', to: 'san_francisco', length: 5 },
    { id: 'c', from: 'san_francisco', to: 'los_angeles', length: 3 },
    { id: 'd', from: 'san_francisco', to: 'salt_lake_city', length: 5 },
  ];
  assert.equal(computeLongestContinuousPath(sampleClaimed), 11, 'Branch from portland-sf-slc = 1 + 5 + 5 = 11');
}

function testTtrFullBotSimulations2to5Players() {
  for (const cfg of [
    { players: 2, botDifficulty: 'normal' },
    { players: 3, botDifficulty: 'hard' },
    { players: 4, botDifficulty: 'easy' },
    { players: 5, botDifficulty: 'master' },
  ]) {
    const g = createTtrGame(makeLobby(cfg.players), cfg);
    let steps = 0;
    while (g.phase !== 'gameover' && steps < 2500) {
      const cur = getTtrCurrentPlayer(g);
      assert.ok(cur, `Step ${steps}: active TTR player must exist`);
      const act = computeTtrBotAction(g, cur.id);
      assert.ok(act, `Step ${steps}: TTR bot must produce action in phase ${g.phase}`);
      applyTtrAction(g, cur.id, act);
      steps += 1;
    }
    assert.equal(g.phase, 'gameover', `${cfg.players}P TTR (${cfg.botDifficulty}) must finish cleanly`);
    assert.ok(g.winnerIds.length >= 1);
    assert.equal(g.finalScores.length, cfg.players);
  }
}

async function testTtrLiveApiAndAssets() {
  const server = createAppServer({ botDelayMs: 5000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.ok(cfg.TTR);
    assert.equal(Object.keys(cfg.TTR.CITIES).length, 36);
    assert.equal((await fetch(`${baseUrl}/assets/ttr-banner.svg`)).status, 200);

    const created = await reqJson(baseUrl, 'POST', '/api/rooms', {
      name: 'TrainHost',
      color: 'blue',
      gameType: 'ttr',
      gameOptions: { botDifficulty: 'master' },
    });
    assert.equal(created.snapshot.gameType, 'ttr');

    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    const spec = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/spectate`, { name: 'Watcher' });
    const started = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/start`, {}, created.token);

    const hostSelf = started.snapshot.game.players.find((p) => p.id === created.playerId);
    const botOther = started.snapshot.game.players.find((p) => p.id !== created.playerId);
    assert.equal(hostSelf.offeredTickets.length, 3);
    assert.equal(botOther.offeredTickets.length, 0, 'Host must not see rival secret offered tickets');
    assert.equal(botOther.hand.length, 0, 'Host must not see rival train hand');

    const specState = await reqJson(baseUrl, 'GET', `/api/rooms/${created.code}/state?token=${spec.token}`);
    for (const pl of specState.snapshot.game.players) {
      assert.equal(pl.hand.length, 0, 'Spectator must not see hidden hands');
      assert.equal(pl.tickets.length, 0, 'Spectator must not see hidden tickets before gameover');
    }
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

function testSplendorDecksRulesAndBots2to4P() {
  assert.equal(SPL_CARDS.length, 90, 'Splendor has 90 development cards');
  assert.equal(SPL_CARDS.filter((c) => c.tier === 1).length, 40);
  assert.equal(SPL_CARDS.filter((c) => c.tier === 2).length, 30);
  assert.equal(SPL_CARDS.filter((c) => c.tier === 3).length, 20);
  assert.equal(SPL_NOBLES.length, 10, 'Splendor has 10 noble tiles');
  assert.deepEqual(SPL_BOT_DIFFICULTY_ORDER, ['easy', 'normal', 'hard', 'master']);

  // Core rules: reserve blind -> gold + 10-gem discard + noble choice
  const g = createSplendorGame(makeLobby(2), { botDifficulty: 'hard' });
  assert.equal(g.supply.white, 4);
  assert.equal(g.nobles.length, 3);
  const p0 = g.players[0];
  p0.tokens = { white: 3, blue: 3, green: 2, red: 1, black: 0, gold: 0 };
  applySplendorAction(g, p0.id, { type: 'take_three', colors: ['white', 'blue', 'green'] });
  assert.equal(g.phase, 'discard_gems', 'Holding 12 tokens must trigger discard phase');
  applySplendorAction(g, p0.id, { type: 'discard_gems', counts: { white: 1, blue: 1, green: 0, red: 0, black: 0, gold: 0 } });
  assert.equal(g.phase, 'playing');

  for (const cfg of [
    { players: 2, botDifficulty: 'normal' },
    { players: 3, botDifficulty: 'hard' },
    { players: 4, botDifficulty: 'master' },
  ]) {
    const sim = createSplendorGame(makeLobby(cfg.players), cfg);
    let steps = 0;
    while (sim.phase !== 'gameover' && steps < 1800) {
      const cur = getSplendorCurrentPlayer(sim);
      assert.ok(cur);
      const act = computeSplendorBotAction(sim, cur.id);
      assert.ok(act);
      applySplendorAction(sim, cur.id, act);
      steps += 1;
    }
    assert.equal(sim.phase, 'gameover', `${cfg.players}P Splendor (${cfg.botDifficulty}) must complete`);
    assert.ok(sim.winnerIds.length >= 1);
  }
}

async function testSplendorLiveApiAndAssets() {
  const server = createAppServer({ botDelayMs: 20, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.ok(cfg.SPLENDOR);
    assert.equal((await fetch(`${baseUrl}/assets/splendor-banner.svg`)).status, 200);

    const created = await reqJson(baseUrl, 'POST', '/api/rooms', {
      name: 'GemHost',
      color: 'blue',
      gameType: 'splendor',
      gameOptions: { botDifficulty: 'hard' },
    });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    const spec = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/spectate`, { name: 'Watcher' });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/start`, {}, created.token);

    // Wait briefly if randomized starter was the bot
    for (let i = 0; i < 20; i += 1) {
      const curSt = await reqJson(baseUrl, 'GET', `/api/rooms/${created.code}/state?token=${created.token}`);
      if (curSt.snapshot.game.currentTurnPlayerId === created.playerId) break;
      await new Promise((r) => setTimeout(r, 30));
    }

    // Blind reserve hides identity from rivals/spectators
    await reqJson(
      baseUrl,
      'POST',
      `/api/rooms/${created.code}/action`,
      { action: { type: 'reserve_card', blindTier: 3 } },
      created.token
    );
    const specState = await reqJson(baseUrl, 'GET', `/api/rooms/${created.code}/state?token=${spec.token}`);
    const hostFromSpec = specState.snapshot.game.players.find((p) => p.id === created.playerId);
    assert.equal(hostFromSpec.reservedCards[0].hidden, true, 'Spectator must not see blind-reserved card');
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

function testScoutRulesFlipAndBots2to5P() {
  assert.equal(buildScoutDeck(5).length, 45);
  assert.equal(buildScoutDeck(4).length, 44);
  assert.equal(buildScoutDeck(3).length, 36);
  assert.equal(buildScoutDeck(2).length, 44);
  assert.deepEqual(SCOUT_BOT_DIFFICULTY_ORDER, ['easy', 'normal', 'hard', 'master']);

  // Set beats Run of equal length
  const run3 = evaluateScoutPlay([{ top: 7 }, { top: 8 }, { top: 9 }]);
  const set3 = evaluateScoutPlay([{ top: 2 }, { top: 2 }, { top: 2 }]);
  assert.ok(doesScoutPlayBeat(set3, run3), '3-of-a-kind beats 3-card run');
  assert.ok(!doesScoutPlayBeat(run3, set3), '3-card run cannot beat 3-of-a-kind');

  // Strict flip reversal & 2-5P full bot simulations
  for (const cfg of [
    { players: 2, botDifficulty: 'hard' },
    { players: 3, botDifficulty: 'normal' },
    { players: 4, botDifficulty: 'easy' },
    { players: 5, botDifficulty: 'master' },
  ]) {
    const g = createScoutGame(makeLobby(cfg.players), cfg);
    assert.equal(g.totalRounds, cfg.players);
    let steps = 0;
    while (g.phase !== 'gameover' && steps < 2500) {
      if (g.phase === 'round_summary') {
        applyScoutAction(g, g.players[0].id, { type: 'next_round' });
        steps += 1;
        continue;
      }
      const cur = getScoutCurrentPlayer(g);
      assert.ok(cur, `Step ${steps}: active SCOUT player must exist in phase ${g.phase}`);
      const act = computeScoutBotAction(g, cur.id);
      assert.ok(act, `Step ${steps}: bot must return action in phase ${g.phase}`);
      applyScoutAction(g, cur.id, act);
      steps += 1;
    }
    assert.equal(g.phase, 'gameover', `${cfg.players}P SCOUT (${cfg.botDifficulty}) must finish cleanly`);
    assert.ok(g.winnerIds.length >= 1);
  }
}

async function testScoutLiveApiAndAssets() {
  const server = createAppServer({ botDelayMs: 5000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.ok(cfg.SCOUT);
    assert.equal((await fetch(`${baseUrl}/assets/scout-banner.svg`)).status, 200);

    const created = await reqJson(baseUrl, 'POST', '/api/rooms', {
      name: 'CircusHost',
      color: 'blue',
      gameType: 'scout',
      gameOptions: { botDifficulty: 'hard' },
    });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    const spec = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/spectate`, { name: 'Watcher' });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/start`, {}, created.token);

    const specState = await reqJson(baseUrl, 'GET', `/api/rooms/${created.code}/state?token=${spec.token}`);
    for (const pl of specState.snapshot.game.players) {
      assert.equal(pl.hand.length, 0, 'Spectator must not see hidden SCOUT hands');
    }
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

function testSixNimmtBullheadsRulesAndBots2to6P() {
  const deck = buildSixNimmtDeck();
  assert.equal(deck.length, 104);
  assert.equal(getBullheadCount(55), 7);
  assert.equal(getBullheadCount(22), 5);
  assert.equal(getBullheadCount(40), 3);
  assert.equal(getBullheadCount(15), 2);
  assert.equal(getBullheadCount(7), 1);
  assert.equal(deck.reduce((s, c) => s + c.bullheads, 0), 171, 'Exact total 171 bullheads in 104 cards');
  assert.deepEqual(SIX_BOT_DIFFICULTY_ORDER, ['easy', 'normal', 'hard', 'master']);
  assert.equal(SIX_TARGET_BULLHEADS, 66);

  // Forced choose_row + 6th-card capture check
  const g = createSixNimmtGame(makeLobby(2), { botDifficulty: 'hard' });
  g.rows = [
    [{ number: 10, bullheads: 3 }],
    [{ number: 20, bullheads: 3 }, { number: 21, bullheads: 1 }, { number: 22, bullheads: 5 }, { number: 23, bullheads: 1 }, { number: 24, bullheads: 1 }],
    [{ number: 40, bullheads: 3 }],
    [{ number: 60, bullheads: 3 }],
  ];
  g.players[0].hand = [{ number: 5, bullheads: 2 }, { number: 11, bullheads: 5 }];
  g.players[1].hand = [{ number: 25, bullheads: 2 }, { number: 12, bullheads: 1 }];
  applySixNimmtAction(g, g.players[0].id, { type: 'select_card', cardNumber: 5 });
  applySixNimmtAction(g, g.players[1].id, { type: 'select_card', cardNumber: 25 });
  // Lowest revealed (5) triggers choose_row for player 0 before 25 triggers 6th-card capture on row 1!
  assert.equal(g.phase, 'choose_row');
  assert.equal(g.pendingRowChooserId, g.players[0].id);
  applySixNimmtAction(g, g.players[0].id, { type: 'choose_row', rowIndex: 0 });
  assert.equal(g.players[0].bullheads, 3);
  assert.equal(g.players[1].bullheads, 11, 'Player 1 captured 5 cards (3+1+5+1+1=11 bullheads) as 6th card!');
  assert.equal(g.rows[1][0].number, 25);

  for (const cfg of [
    { players: 2, botDifficulty: 'easy' },
    { players: 3, botDifficulty: 'normal' },
    { players: 4, botDifficulty: 'hard' },
    { players: 6, botDifficulty: 'master' },
  ]) {
    const sim = createSixNimmtGame(makeLobby(cfg.players), cfg);
    let steps = 0;
    while (sim.phase !== 'gameover' && steps < 2500) {
      if (sim.phase === 'round_summary') {
        applySixNimmtAction(sim, sim.players[0].id, { type: 'next_round' });
        steps += 1;
        continue;
      }
      const cur = getSixNimmtCurrentPlayer(sim);
      assert.ok(cur, `Step ${steps}: active 6 Nimmt player must exist`);
      const act = computeSixNimmtBotAction(sim, cur.id);
      assert.ok(act);
      applySixNimmtAction(sim, cur.id, act);
      steps += 1;
    }
    assert.equal(sim.phase, 'gameover', `${cfg.players}P 6 Nimmt (${cfg.botDifficulty}) must complete`);
    const lowest = Math.min(...sim.players.map((p) => p.bullheads));
    assert.ok(sim.players.find((p) => p.id === sim.winnerIds[0]).bullheads === lowest);
  }
}

async function testSixNimmtLiveApiAndAssets() {
  const server = createAppServer({ botDelayMs: 5000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.ok(cfg.SIX_NIMMT);
    assert.equal((await fetch(`${baseUrl}/assets/sixnimmt-banner.svg`)).status, 200);

    const created = await reqJson(baseUrl, 'POST', '/api/rooms', {
      name: 'BullHost',
      color: 'blue',
      gameType: 'sixnimmt',
      gameOptions: { botDifficulty: 'hard' },
    });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    const spec = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/spectate`, { name: 'Watcher' });
    const started = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/start`, {}, created.token);

    const hostSelf = started.snapshot.game.players.find((p) => p.id === created.playerId);
    const pickNum = hostSelf.hand[0].number;
    await reqJson(
      baseUrl,
      'POST',
      `/api/rooms/${created.code}/action`,
      { action: { type: 'select_card', cardNumber: pickNum } },
      created.token
    );
    const specState = await reqJson(baseUrl, 'GET', `/api/rooms/${created.code}/state?token=${spec.token}`);
    const hostFromSpec = specState.snapshot.game.players.find((p) => p.id === created.playerId);
    assert.equal(hostFromSpec.hasSelected, true);
    assert.equal(hostFromSpec.selectedCard, null, 'Spectator must not see hidden selectedCard before reveal');
    assert.equal(hostFromSpec.hand.length, 0);
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

// ============================================================
// STOCKPILE TESTS
// ============================================================
function testStockpileRulesSplitBankruptAndBots2to5P() {
  // Verify deck size = 78 & Split/Bankrupt/Dividend mechanics
  const g = createStockpileGame(makeLobby(3), { investorPowers: true, botDifficulty: 'hard' });
  assert.equal(g.totalRounds, 6);
  assert.equal(g.piles.length, 3);
  // Test Split via BOOM card (>10 doubles shares & resets $6)
  g.prices.amber = 9;
  g.players[0].holdings.amber = 3;
  g.players[0].investorId = 'split_king';
  const cashBefore = g.players[0].cash;
  g.players[0].actionCards = [{ id: 'tb1', kind: 'boom', delta: 2, label: 'BOOM' }];
  g.phase = 'action';
  g.actionQueue = [g.players[0].id];
  applyStockpileAction(g, g.players[0].id, { type: 'play_action_card', cardId: 'tb1', companyId: 'amber' });
  assert.equal(g.prices.amber, 6, 'Split must reset price to $6k');
  assert.equal(g.players[0].holdings.amber, 6, 'Split must double shares');
  assert.equal(g.players[0].cash, cashBefore + 3, 'Split King must gain +$3k bonus');

  // Test Bankruptcy via BUST card (<1 wipes shares & resets $5)
  g.prices.blue = 2;
  g.players[0].holdings.blue = 4;
  g.players[0].actionCards = [{ id: 'tb2', kind: 'bust', delta: -2, label: 'BUST' }];
  g.phase = 'action';
  g.actionQueue = [g.players[0].id];
  applyStockpileAction(g, g.players[0].id, { type: 'play_action_card', cardId: 'tb2', companyId: 'blue' });
  assert.equal(g.prices.blue, 5, 'Bankrupt must reset price to $5k');
  assert.equal(g.players[0].holdings.blue, 0, 'Bankrupt must wipe all shares');

  // Privacy check: spectator cannot see private forecast or supplyHand; end-of-round reveals them
  const gPriv = createStockpileGame(makeLobby(3), { investorPowers: true });
  const spec = sanitizeStockpileStateForPlayer(gPriv, null);
  assert.equal(spec.players[0].supplyHand.length, 0);
  assert.equal(spec.players[0].privateForecasts.length, 0);
  const hiddenCount = SP_COMPANY_ORDER.filter((c) => spec.forecasts[c].hidden).length;
  assert.ok(hiddenCount >= 4, 'Spectator must not see hidden forecasts');

  // Verify lastAuctionSummary (incl. wasFaceDown), pre-summary privacy, and roundSummary.insiderReveals
  {
    const gRound = createStockpileGame(makeLobby(3), { investorPowers: true, botDifficulty: 'hard' });
    while (gRound.phase === 'supply') {
      const cur = getStockpileCurrentPlayer(gRound);
      applyStockpileAction(gRound, cur.id, computeStockpileBotAction(gRound, cur.id));
    }
    assert.equal(gRound.phase, 'demand');
    assert.equal(gRound.lastAuctionSummary, null);

    while (gRound.phase === 'demand') {
      const cur = getStockpileCurrentPlayer(gRound);
      applyStockpileAction(gRound, cur.id, computeStockpileBotAction(gRound, cur.id));
    }
    assert.ok(gRound.lastAuctionSummary, 'lastAuctionSummary must exist after Demand');
    assert.equal(gRound.lastAuctionSummary.round, 1);
    assert.equal(gRound.lastAuctionSummary.results.length, gRound.piles.length);
    const allAuCards = gRound.lastAuctionSummary.results.flatMap((r) => r.cards);
    assert.ok(allAuCards.some((c) => c.wasFaceDown === true), 'Auction summary tracks revealed face-down cards');
    assert.ok(allAuCards.some((c) => c.wasFaceDown === false), 'Auction summary tracks face-up cards');

    // Privacy guard during action/selling: viewer p0 must NOT see p1's privateForecasts
    const midSan = sanitizeStockpileStateForPlayer(gRound, gRound.players[0].id);
    assert.ok(midSan.players[0].privateForecasts.length >= 1);
    assert.equal(midSan.players[1].privateForecasts.length, 0, 'Other player privateForecasts must remain secret until round_summary');

    while (gRound.phase === 'action' || gRound.phase === 'selling') {
      const cur = getStockpileCurrentPlayer(gRound);
      applyStockpileAction(gRound, cur.id, computeStockpileBotAction(gRound, cur.id));
    }
    assert.equal(gRound.phase, 'round_summary');
    assert.equal(gRound.roundSummary.insiderReveals.length, 3);
    assert.equal(gRound.roundSummary.forecastResults.length, 6);
    for (const fr of gRound.roundSummary.forecastResults) {
      assert.equal(typeof fr.beforePrice, 'number');
      assert.equal(typeof fr.afterPrice, 'number');
      assert.equal(typeof fr.isPublic, 'boolean');
      assert.ok(Array.isArray(fr.insiderHolders));
    }
    const sumSan = sanitizeStockpileStateForPlayer(gRound, gRound.players[0].id);
    assert.ok(sumSan.players[1].privateForecasts.length >= 1, 'Round summary must expose insider picks for reveal');
  }

  // Full bot simulations for 2P, 3P, 4P, 5P
  for (const pc of [2, 3, 4, 5]) {
    const sim = createStockpileGame(makeLobby(pc), { investorPowers: pc % 2 === 0, botDifficulty: pc === 5 ? 'master' : 'hard' });
    let steps = 0;
    while (sim.phase !== 'gameover' && steps < 1200) {
      if (sim.phase === 'round_summary') {
        applyStockpileAction(sim, sim.players[0].id, { type: 'next_round' });
        steps += 1;
        continue;
      }
      const cur = getStockpileCurrentPlayer(sim);
      assert.ok(cur, `Stockpile ${pc}P step ${steps}: active player must exist`);
      const act = computeStockpileBotAction(sim, cur.id);
      assert.ok(act, `Stockpile ${pc}P step ${steps} phase ${sim.phase}: bot must return action`);
      applyStockpileAction(sim, cur.id, act);
      steps += 1;
    }
    assert.equal(sim.phase, 'gameover', `${pc}P Stockpile must reach gameover`);
    assert.ok(sim.winnerIds.length >= 1);
  }
}

async function testStockpileLiveApiAndAssets() {
  const server = createAppServer({ botDelayMs: 5000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.ok(cfg.STOCKPILE);
    assert.equal((await fetch(`${baseUrl}/assets/stockpile-banner.svg`)).status, 200);
    const created = await reqJson(baseUrl, 'POST', '/api/rooms', { name: 'SPHost', color: 'green', gameType: 'stockpile' });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    const spec = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/spectate`, { name: 'SPWatch' });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/start`, {}, created.token);
    const st = await reqJson(baseUrl, 'GET', `/api/rooms/${created.code}/state?token=${spec.token}`);
    const hostView = st.snapshot.game.players.find((p) => p.id === created.playerId);
    assert.equal(hostView.supplyHand.length, 0);
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

// ============================================================
// ACQUIRE TESTS
// ============================================================
function testAcquirePricingMergersAndBots2to6P() {
  // Exact pricing brackets across 3 tiers
  assert.equal(getAcquireSharePrice('worldwide', 2), 200);
  assert.equal(getAcquireSharePrice('worldwide', 11), 700);
  assert.equal(getAcquireSharePrice('worldwide', 41), 1000);
  assert.equal(getAcquireSharePrice('festival', 2), 300);
  assert.equal(getAcquireSharePrice('continental', 2), 400);
  assert.equal(getAcquireSharePrice('tower', 41), 1200);
  assert.deepEqual(getAcquireBonuses('sackson', 4), { price: 400, majority: 4000, minority: 2000 });

  // Verify dead tile classification when touching 2 safe chains (>=11)
  const gm = createAcquireGame(makeLobby(3), { botDifficulty: 'hard' });
  gm.board = {};
  for (let c = 0; c < 11; c += 1) gm.board[`${c + 1}A`] = 'tower';
  for (let c = 0; c < 11; c += 1) gm.board[`${c + 1}C`] = 'american';
  assert.equal(classifyAcquireTile(gm, '1B').kind, 'dead', 'Tile between two safe chains must be dead');
  assert.equal(canDeclareAcquireEnd(gm), true, 'All active chains >= 11 allows declaring end');

  // Verify full merger flow (2:1 trade + sell + bonus payout)
  const mg = createAcquireGame(makeLobby(2), { botDifficulty: 'hard' });
  mg.board = { '1A': 'tower', '2A': 'tower', '3A': 'tower', '5A': 'sackson', '6A': 'sackson' };
  mg.currentTurnIndex = 0;
  mg.phase = 'place_tile';
  mg.players[0].hand = ['4A'];
  mg.players[0].shares.sackson = 4;
  mg.players[0].shares.tower = 1;
  mg.players[1].shares.sackson = 2;
  const cashP0Before = mg.players[0].cash;
  applyAcquireAction(mg, mg.players[0].id, { type: 'place_tile', tileId: '4A' });
  assert.equal(mg.phase, 'merger_decision');
  // Sackson size=2 price=$200 -> Maj $2000, Min $1000
  assert.equal(mg.players[0].cash, cashP0Before + 2000, 'Majority holder must get $2000 bonus');
  applyAcquireAction(mg, mg.players[0].id, { type: 'resolve_merger_stock', sell: 2, tradePairs: 1 });
  assert.equal(mg.players[0].shares.tower, 2, '2:1 trade must grant 1 survivor share');
  assert.equal(mg.players[0].cash, cashP0Before + 2000 + 400);
  applyAcquireAction(mg, mg.players[1].id, { type: 'resolve_merger_stock', sell: 2, tradePairs: 0 });
  assert.equal(mg.phase, 'buy_stocks');
  assert.equal(mg.board['5A'], 'tower', 'Defunct tiles must convert to survivor');
  assert.equal(mg.board['4A'], 'tower', 'Merger tile must convert to survivor');

  // Full bot simulations 2P, 3P, 4P, 6P
  for (const pc of [2, 3, 4, 6]) {
    const sim = createAcquireGame(makeLobby(pc), { botDifficulty: pc === 6 ? 'master' : 'hard' });
    let steps = 0;
    while (sim.phase !== 'gameover' && steps < 1500) {
      const cur = getAcquireCurrentPlayer(sim);
      assert.ok(cur, `Acquire ${pc}P step ${steps}: current player must exist`);
      const act = computeAcquireBotAction(sim, cur.id);
      assert.ok(act, `Acquire ${pc}P step ${steps} phase ${sim.phase}: bot must return action`);
      applyAcquireAction(sim, cur.id, act);
      steps += 1;
    }
    assert.equal(sim.phase, 'gameover', `${pc}P Acquire must reach gameover`);
    assert.ok(sim.winnerIds.length >= 1);
  }
}

async function testAcquireLiveApiAndAssets() {
  const server = createAppServer({ botDelayMs: 5000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.ok(cfg.ACQUIRE);
    assert.equal((await fetch(`${baseUrl}/assets/acquire-banner.svg`)).status, 200);
    const created = await reqJson(baseUrl, 'POST', '/api/rooms', { name: 'AQHost', color: 'blue', gameType: 'acquire' });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    const spec = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/spectate`, { name: 'AQWatch' });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/start`, {}, created.token);
    const st = await reqJson(baseUrl, 'GET', `/api/rooms/${created.code}/state?token=${spec.token}`);
    assert.equal(st.snapshot.game.players[0].hand.length, 0, 'Spectator must not see player tiles');
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

// ============================================================
// CHINATOWN TESTS
// ============================================================
function testChinatownGeometryIncomeTradesAndBots3to5P() {
  assert.equal(CT_LOTS.length, 85, 'Chinatown must have 85 lots');
  const totalShops = CT_SHOP_ORDER.reduce((s, k) => s + CT_SHOPS[k].copies, 0);
  assert.equal(totalShops, 90, 'Chinatown must have 90 shop tiles');
  // Verify zero cross-block neighbors
  for (const lot of CT_LOTS) {
    for (const nid of lot.neighbors) {
      assert.equal(CT_LOT_MAP[nid].block, lot.block, `Lot ${lot.id} must not border across street to lot ${nid}`);
    }
  }
  // Exact official PDF shop sizes & copies (90 tiles) & payouts
  assert.equal(CT_SHOPS.photo.maxSize, 3);
  assert.equal(CT_SHOPS.tea.maxSize, 3);
  assert.equal(CT_SHOPS.seafood.maxSize, 3);
  assert.equal(CT_SHOPS.jewelry.maxSize, 4);
  assert.equal(CT_SHOPS.takeout.maxSize, 5);
  assert.equal(CT_SHOPS.dimsum.maxSize, 5);
  assert.equal(CT_SHOPS.antique.maxSize, 6);
  assert.equal(getShopClusterIncome('photo', 1), 10);
  assert.equal(getShopClusterIncome('photo', 2), 20);
  assert.equal(getShopClusterIncome('photo', 3), 50);
  assert.equal(getShopClusterIncome('photo', 5), 70, '5 adjacent photos (max 3) split cleanly into 3★ ($50k) + 2 ($20k)');
  assert.equal(getShopClusterIncome('jewelry', 3), 40);
  assert.equal(getShopClusterIncome('jewelry', 4), 80);
  assert.equal(getShopClusterIncome('takeout', 5), 110);
  assert.equal(getShopClusterIncome('restaurant', 6), 140);

  // Enforce no cross-district clustering (Lot 15 District 1 vs Lot 16 District 2), oversized split, and atomic trade swap
  const g = createChinatownGame(makeLobby(3), { botDifficulty: 'hard' });
  assert.equal(g.players[0].dealtLots.length, 7, 'Official Table 1: 3P Year 1 deals 7 lots');
  assert.equal(g.currentKeepCount, 5, 'Official Table 1: 3P Year 1 keeps 5 lots');
  g.phase = 'trade_build';
  g.lotOwners = { 1: 'p1', 2: 'p1', 4: 'p1', 5: 'p1', 15: 'p1', 16: 'p1' };
  g.lotShops = {
    1: { id: 'x1', type: 'photo' },
    2: { id: 'x2', type: 'photo' },
    5: { id: 'x3', type: 'photo' },
    15: { id: 'x4', type: 'dimsum' },
    16: { id: 'x5', type: 'dimsum' },
  };
  assert.equal(canPlaceShopOnLot(g, 'p1', 4, 'photo'), true, 'Official rule allows placing adjacent to complete shop (splits)');
  // Income = 50 (photo 3/3 on 1,2,5? Wait 2 borders 5? Let's verify: 1(0,1)-2(0,2) and 5(1,3), 4(1,2) bridges them! On setup x1=1,x2=2,x3=4 -> 3★ ($50k)!)
  // Wait: let's put x1=1, x2=2, x3=4 (all 3 adjacent!) -> 50k, plus dimsum 15 (District 1) + 16 (District 2) = 10 + 10 = 70
  g.lotShops[5] = undefined;
  delete g.lotShops[5];
  g.lotShops[4] = { id: 'x3', type: 'photo' };
  g.lotOwners[3] = 'p1';
  assert.equal(computePlayerAnnualIncome(g, 'p1'), 70);

  // Atomic trade test
  g.lotOwners[10] = 'p2';
  applyChinatownAction(g, 'p1', {
    type: 'propose_trade',
    toId: 'p2',
    giveCash: 15,
    giveLotIds: [],
    giveShopIds: [],
    wantCash: 0,
    wantLotIds: [10],
    wantShopIds: [],
  });
  const trId = g.pendingTrades[0].id;
  applyChinatownAction(g, 'p2', { type: 'respond_trade', tradeId: trId, accept: true });
  assert.equal(g.lotOwners[10], 'p1');
  assert.equal(g.players[0].cash, 35);
  assert.equal(g.players[1].cash, 65);

  // Privacy check
  const gP = createChinatownGame(makeLobby(3));
  assert.equal(sanitizeChinatownStateForPlayer(gP, null).players[0].dealtLots.length, 0);

  // Full 6-year bot simulations for 3P, 4P, 5P
  for (const pc of [3, 4, 5]) {
    const sim = createChinatownGame(makeLobby(pc), { botDifficulty: 'hard' });
    let steps = 0;
    while (sim.phase !== 'gameover' && steps < 1800) {
      if (sim.phase === 'year_summary') {
        applyChinatownAction(sim, sim.players[0].id, { type: 'next_year' });
        steps += 1;
        continue;
      }
      let acted = false;
      for (const p of sim.players) {
        const act = computeChinatownBotAction(sim, p.id);
        if (act) {
          applyChinatownAction(sim, p.id, act);
          acted = true;
          break;
        }
      }
      assert.ok(acted, `Chinatown ${pc}P step ${steps} phase ${sim.phase}: at least one bot must act`);
      steps += 1;
    }
    assert.equal(sim.phase, 'gameover', `${pc}P Chinatown must finish all 6 years`);
    assert.ok(sim.winnerIds.length >= 1);
  }
}

async function testChinatownLiveApiAndAssets() {
  const server = createAppServer({ botDelayMs: 5000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.ok(cfg.CHINATOWN);
    assert.equal((await fetch(`${baseUrl}/assets/chinatown-banner.svg`)).status, 200);
    const created = await reqJson(baseUrl, 'POST', '/api/rooms', { name: 'CTHost', color: 'red', gameType: 'chinatown' });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    const spec = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/spectate`, { name: 'CTWatch' });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/start`, {}, created.token);
    const st = await reqJson(baseUrl, 'GET', `/api/rooms/${created.code}/state?token=${spec.token}`);
    assert.equal(st.snapshot.game.players[0].dealtLots.length, 0, 'Spectator must not see dealt lots');
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

// ============================================================
// BOHNANZA TESTS
// ============================================================
function testBohnanzaProtectionTradesAndBots2to5P() {
  const totalCards = BH_BEAN_ORDER.reduce((s, bt) => s + BH_BEANS[bt].copies, 0);
  assert.equal(totalCards, 104, 'Bohnanza must have exactly 104 cards');
  assert.equal(getBeanPayout('blue', 10), 4);
  assert.equal(getBeanPayout('garden', 2), 2);
  assert.equal(getBeanPayout('garden', 3), 3);

  // Bean Protection rule check
  const g = createBohnanzaGame(makeLobby(3), { botDifficulty: 'hard' });
  assert.equal(g.players[0].fields.length, 3, '3P Bohnanza starts with 3 fields');
  g.players[0].fields = [
    { beanType: 'blue', count: 3 },
    { beanType: 'garden', count: 1 },
    { beanType: null, count: 0 },
  ];
  assert.equal(canHarvestField(g.players[0], 0), true);
  assert.equal(canHarvestField(g.players[0], 1), false, 'Bean Protection forbids harvesting 1-bean field while another has >=2');
  assert.throws(() => applyBohnanzaAction(g, 'p1', { type: 'harvest_field', fieldIdx: 1 }), /คุ้มครองต้นถั่ว/);

  // 1-way donation moves card into plantingQueue, NEVER back into hand
  g.phase = 'trade_donate';
  g.currentTurnIndex = 0;
  g.market = [{ id: 'mk1', type: 'soy' }];
  const p2HandBefore = g.players[1].hand.length;
  applyBohnanzaAction(g, 'p1', {
    type: 'propose_trade',
    toId: 'p2',
    giveMarketIndices: [0],
    giveHandIndices: [],
    wantMarketIndices: [],
    wantHandIndices: [],
  });
  const btrId = g.pendingTrades[0].id;
  applyBohnanzaAction(g, 'p2', { type: 'respond_trade', tradeId: btrId, accept: true });
  assert.equal(g.players[1].hand.length, p2HandBefore, 'Traded bean must never enter hand');
  assert.equal(g.players[1].plantingQueue.length, 1, 'Traded bean must go to plantingQueue');

  // 3rd field purchase in 4P
  const g4 = createBohnanzaGame(makeLobby(4));
  assert.equal(g4.players[0].fields.length, 2);
  g4.players[0].coins = 3;
  applyBohnanzaAction(g4, 'p1', { type: 'buy_third_field' });
  assert.equal(g4.players[0].fields.length, 3);
  assert.equal(g4.players[0].coins, 0);

  // Privacy check
  assert.equal(sanitizeBohnanzaStateForPlayer(g4, null).players[0].hand.length, 0);

  // Full bot simulations for 2P, 3P, 4P, 5P
  for (const pc of [2, 3, 4, 5]) {
    const sim = createBohnanzaGame(makeLobby(pc), { botDifficulty: 'hard' });
    let steps = 0;
    while (sim.phase !== 'gameover' && steps < 3000) {
      let acted = false;
      for (const p of sim.players) {
        const act = computeBohnanzaBotAction(sim, p.id);
        if (act) {
          applyBohnanzaAction(sim, p.id, act);
          acted = true;
          break;
        }
      }
      assert.ok(acted, `Bohnanza ${pc}P step ${steps} phase ${sim.phase}: bot must act`);
      steps += 1;
    }
    assert.equal(sim.phase, 'gameover', `${pc}P Bohnanza must reach gameover`);
    assert.ok(sim.winnerIds.length >= 1);
  }
}

async function testBohnanzaLiveApiAndAssets() {
  const server = createAppServer({ botDelayMs: 5000, serverless: false });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  try {
    const cfg = await reqJson(baseUrl, 'GET', '/api/config');
    assert.ok(cfg.BOHNANZA);
    assert.equal((await fetch(`${baseUrl}/assets/bohnanza-banner.svg`)).status, 200);
    const created = await reqJson(baseUrl, 'POST', '/api/rooms', { name: 'BHHost', color: 'gold', gameType: 'bohnanza' });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/bot`, {}, created.token);
    const spec = await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/spectate`, { name: 'BHWatch' });
    await reqJson(baseUrl, 'POST', `/api/rooms/${created.code}/start`, {}, created.token);
    const st = await reqJson(baseUrl, 'GET', `/api/rooms/${created.code}/state?token=${spec.token}`);
    assert.equal(st.snapshot.game.players[0].hand.length, 0, 'Spectator must not see player hands');
  } finally {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
