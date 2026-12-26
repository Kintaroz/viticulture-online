import { randomInt } from 'node:crypto';
import {
  STANDARD_BOT_DIFFICULTIES,
  STANDARD_BOT_DIFFICULTY_ORDER,
  normalizeBotDifficulty,
  pushCappedLog,
  shuffle,
} from './engine-utils.js';

export const AQ_BOT_DIFFICULTIES = STANDARD_BOT_DIFFICULTIES;
export const AQ_BOT_DIFFICULTY_ORDER = STANDARD_BOT_DIFFICULTY_ORDER;
export const normalizeAcquireBotDifficulty = normalizeBotDifficulty;

export const AQ_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
export const AQ_COLS = 12;
export const AQ_STARTING_CASH = 6000;
export const AQ_SHARES_PER_CHAIN = 25;
export const AQ_HAND_SIZE = 6;
export const AQ_SAFE_SIZE = 11;
export const AQ_END_SIZE = 41;

export const AQ_CHAIN_ORDER = [
  'worldwide',
  'sackson',
  'festival',
  'imperial',
  'american',
  'continental',
  'tower',
];

export const AQ_CHAINS = {
  worldwide: { id: 'worldwide', name: 'Worldwide', short: 'W', tier: 1, color: '#b45309', bg: '#fef3c7', text: '#78350f' },
  sackson: { id: 'sackson', name: 'Sackson', short: 'S', tier: 1, color: '#dc2626', bg: '#fee2e2', text: '#991b1b' },
  festival: { id: 'festival', name: 'Festival', short: 'F', tier: 2, color: '#16a34a', bg: '#dcfce7', text: '#14532d' },
  imperial: { id: 'imperial', name: 'Imperial', short: 'I', tier: 2, color: '#ca8a04', bg: '#fef9c3', text: '#713f12' },
  american: { id: 'american', name: 'American', short: 'A', tier: 2, color: '#2563eb', bg: '#dbeafe', text: '#1e3a8a' },
  continental: { id: 'continental', name: 'Continental', short: 'C', tier: 3, color: '#0891b2', bg: '#cffafe', text: '#164e63' },
  tower: { id: 'tower', name: 'Tower', short: 'T', tier: 3, color: '#9333ea', bg: '#f3e8ff', text: '#581c87' },
};

const TIER1_PRICES = [200, 300, 400, 500, 600, 700, 800, 900, 1000];

export function getAcquirePriceBracket(size) {
  if (size < 2) return -1;
  if (size === 2) return 0;
  if (size === 3) return 1;
  if (size === 4) return 2;
  if (size === 5) return 3;
  if (size <= 10) return 4;
  if (size <= 20) return 5;
  if (size <= 30) return 6;
  if (size <= 40) return 7;
  return 8;
}

export function getAcquireSharePrice(chainId, size) {
  const chain = AQ_CHAINS[chainId];
  if (!chain) return 0;
  const bracket = getAcquirePriceBracket(size);
  if (bracket < 0) return 0;
  const tierOffset = (chain.tier - 1) * 100;
  return TIER1_PRICES[bracket] + tierOffset;
}

export function getAcquireBonuses(chainId, size) {
  const price = getAcquireSharePrice(chainId, size);
  return { price, majority: price * 10, minority: price * 5 };
}

export function parseCoord(tileId) {
  const m = /^(\d{1,2})([A-I])$/.exec(String(tileId || '').trim().toUpperCase());
  if (!m) return null;
  const col = Number(m[1]) - 1;
  const row = AQ_ROWS.indexOf(m[2]);
  if (col < 0 || col >= AQ_COLS || row < 0 || row >= AQ_ROWS.length) return null;
  return { col, row, id: `${col + 1}${AQ_ROWS[row]}` };
}

export function makeTileId(col, row) {
  return `${col + 1}${AQ_ROWS[row]}`;
}

function getNeighbors(tileId) {
  const p = parseCoord(tileId);
  if (!p) return [];
  const res = [];
  const dirs = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ];
  for (const [dc, dr] of dirs) {
    const nc = p.col + dc;
    const nr = p.row + dr;
    if (nc >= 0 && nc < AQ_COLS && nr >= 0 && nr < AQ_ROWS.length) {
      res.push(makeTileId(nc, nr));
    }
  }
  return res;
}

function addLog(game, text, kind = 'info') {
  pushCappedLog(game.log, {
    id: `aq-log-${++game.logSeq}`,
    turn: game.turnNumber,
    text,
    kind,
  }, 140);
}

function emptyShares() {
  const s = {};
  for (const cid of AQ_CHAIN_ORDER) s[cid] = 0;
  return s;
}

export function getChainSizes(game) {
  const sizes = {};
  for (const cid of AQ_CHAIN_ORDER) sizes[cid] = 0;
  for (const val of Object.values(game.board)) {
    if (val && val !== 'independent' && sizes[val] !== undefined) {
      sizes[val] += 1;
    }
  }
  return sizes;
}

export function getActiveChainIds(game) {
  const sizes = getChainSizes(game);
  return AQ_CHAIN_ORDER.filter((cid) => sizes[cid] >= 2);
}

export function getInactiveChainIds(game) {
  const sizes = getChainSizes(game);
  return AQ_CHAIN_ORDER.filter((cid) => sizes[cid] === 0);
}

export function canDeclareAcquireEnd(game) {
  const sizes = getChainSizes(game);
  const active = AQ_CHAIN_ORDER.filter((cid) => sizes[cid] >= 2);
  if (active.length === 0) return false;
  if (active.some((cid) => sizes[cid] >= AQ_END_SIZE)) return true;
  return active.every((cid) => sizes[cid] >= AQ_SAFE_SIZE);
}

export function classifyAcquireTile(game, tileId) {
  if (game.board[tileId]) return { kind: 'occupied', chains: [], independents: [] };
  const sizes = getChainSizes(game);
  const adjChains = new Set();
  const adjIndep = [];
  for (const nb of getNeighbors(tileId)) {
    const v = game.board[nb];
    if (!v) continue;
    if (v === 'independent') adjIndep.push(nb);
    else adjChains.add(v);
  }
  const chains = [...adjChains].filter(Boolean);
  const safeCount = chains.filter((cid) => sizes[cid] >= AQ_SAFE_SIZE).length;
  if (safeCount >= 2) {
    return { kind: 'dead', chains, independents: adjIndep };
  }
  if (chains.length === 0) {
    if (adjIndep.length === 0) {
      return { kind: 'independent', chains: [], independents: [] };
    }
    const inactive = AQ_CHAIN_ORDER.filter((cid) => sizes[cid] === 0);
    if (inactive.length === 0) {
      return { kind: 'temp_unplayable', chains: [], independents: adjIndep };
    }
    return { kind: 'found', chains: [], independents: adjIndep };
  }
  if (chains.length === 1) {
    return { kind: 'grow', chains, independents: adjIndep };
  }
  return { kind: 'merge', chains, independents: adjIndep };
}

function collectConnectedIndependents(game, startTileId) {
  const visited = new Set([startTileId]);
  const queue = [startTileId];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const nb of getNeighbors(cur)) {
      if (!visited.has(nb) && game.board[nb] === 'independent') {
        visited.add(nb);
        queue.push(nb);
      }
    }
  }
  return [...visited];
}

function payChainBonuses(game, chainId, size, label) {
  const { price, majority, minority } = getAcquireBonuses(chainId, size);
  const holders = game.players
    .filter((p) => (p.shares[chainId] || 0) > 0)
    .map((p) => ({ player: p, qty: p.shares[chainId] }))
    .sort((a, b) => b.qty - a.qty);
  if (holders.length === 0) return [];

  const roundUp100 = (val) => Math.ceil(val / 100) * 100;
  const payouts = [];
  const topQty = holders[0].qty;
  const firstGroup = holders.filter((h) => h.qty === topQty);

  if (firstGroup.length >= 2) {
    const each = roundUp100((majority + minority) / firstGroup.length);
    for (const h of firstGroup) {
      h.player.cash += each;
      payouts.push({ playerId: h.player.id, name: h.player.name, role: 'tied_1st', amount: each });
    }
    addLog(
      game,
      `💰 โบนัส${label} ${AQ_CHAINS[chainId].name} (${size} ช่อง, $${price}): เสมอที่ 1 → ${firstGroup.map((h) => h.player.name).join(', ')} คนละ $${each.toLocaleString()}`,
      'victory'
    );
  } else if (holders.length === 1) {
    const total = majority + minority;
    holders[0].player.cash += total;
    payouts.push({ playerId: holders[0].player.id, name: holders[0].player.name, role: 'sole', amount: total });
    addLog(
      game,
      `💰 โบนัส${label} ${AQ_CHAINS[chainId].name} (${size} ช่อง, $${price}): ${holders[0].player.name} เหมาทั้งอันดับ 1+2 รับ $${total.toLocaleString()}`,
      'victory'
    );
  } else {
    firstGroup[0].player.cash += majority;
    payouts.push({ playerId: firstGroup[0].player.id, name: firstGroup[0].player.name, role: 'majority', amount: majority });
    const rest = holders.slice(1);
    const secondQty = rest[0].qty;
    const secondGroup = rest.filter((h) => h.qty === secondQty);
    const secondEach = secondGroup.length >= 2 ? roundUp100(minority / secondGroup.length) : minority;
    for (const h of secondGroup) {
      h.player.cash += secondEach;
      payouts.push({ playerId: h.player.id, name: h.player.name, role: 'minority', amount: secondEach });
    }
    addLog(
      game,
      `💰 โบนัส${label} ${AQ_CHAINS[chainId].name} (${size} ช่อง, $${price}): ใหญ่ ${firstGroup[0].player.name} +$${majority.toLocaleString()} • รอง ${secondGroup.map((h) => h.player.name).join(', ')} คนละ +$${secondEach.toLocaleString()}`,
      'victory'
    );
  }
  return payouts;
}

function drawReplacementTiles(game, player) {
  let replacedDead = 0;
  // First auto-discard any dead tiles already in hand
  for (let i = player.hand.length - 1; i >= 0; i -= 1) {
    const tid = player.hand[i];
    if (classifyAcquireTile(game, tid).kind === 'dead') {
      player.hand.splice(i, 1);
      replacedDead += 1;
    }
  }
  while (player.hand.length < AQ_HAND_SIZE && game.bag.length > 0) {
    const tid = game.bag.pop();
    if (classifyAcquireTile(game, tid).kind === 'dead') {
      replacedDead += 1;
      continue;
    }
    player.hand.push(tid);
  }
  if (replacedDead > 0) {
    addLog(game, `♻️ ${player.name} ทิ้งแผ่นตาย (Dead Tile) ${replacedDead} แผ่นแล้วจั่วใหม่`, 'warn');
  }
}

function computeAllPlayerNetWorth(game) {
  const sizes = getChainSizes(game);
  return game.players.map((p) => {
    let stockValue = 0;
    for (const cid of AQ_CHAIN_ORDER) {
      const qty = p.shares[cid] || 0;
      if (qty > 0 && sizes[cid] >= 2) {
        stockValue += qty * getAcquireSharePrice(cid, sizes[cid]);
      }
    }
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      cash: p.cash,
      stockValue,
      netWorth: p.cash + stockValue,
    };
  });
}

function finalizeAcquireGame(game, reason) {
  const sizes = getChainSizes(game);
  const active = AQ_CHAIN_ORDER.filter((cid) => sizes[cid] >= 2);
  addLog(game, `🏁 ${reason} — เริ่มคำนวณโบนัสและขายหุ้นทุกเครือข่ายที่เปิดอยู่!`, 'round');

  const finalBonuses = [];
  for (const cid of active) {
    const payouts = payChainBonuses(game, cid, sizes[cid], 'จบเกม');
    finalBonuses.push({ chainId: cid, size: sizes[cid], payouts });
  }

  for (const p of game.players) {
    let liquidated = 0;
    for (const cid of active) {
      const qty = p.shares[cid] || 0;
      if (qty > 0) {
        liquidated += qty * getAcquireSharePrice(cid, sizes[cid]);
        p.shares[cid] = 0;
      }
    }
    p.cash += liquidated;
    // Inactive shares worth $0
    for (const cid of AQ_CHAIN_ORDER) p.shares[cid] = 0;
  }

  const standings = game.players
    .map((p) => ({ id: p.id, name: p.name, color: p.color, cash: p.cash, netWorth: p.cash }))
    .sort((a, b) => b.cash - a.cash);
  const topCash = standings[0].cash;
  game.winnerIds = standings.filter((s) => s.cash === topCash).map((s) => s.id);
  game.finalStandings = standings;
  game.finalBonuses = finalBonuses;
  game.pendingMerger = null;
  game.phase = 'gameover';
  const winNames = standings.filter((s) => game.winnerIds.includes(s.id)).map((s) => s.name).join(', ');
  addLog(game, `🏆 จบเกม Acquire! ${winNames} ครองทรัพย์สินรวม $${topCash.toLocaleString()} คว้าแชมป์!`, 'victory');
}

function hasAnyPlayableTile(game, player) {
  return player.hand.some((tid) => {
    const k = classifyAcquireTile(game, tid).kind;
    return k !== 'dead' && k !== 'temp_unplayable' && k !== 'occupied';
  });
}

function canPlayerBuyAnyStock(game, player) {
  const sizes = getChainSizes(game);
  for (const cid of AQ_CHAIN_ORDER) {
    if (sizes[cid] >= 2 && game.bank[cid] > 0) {
      if (player.cash >= getAcquireSharePrice(cid, sizes[cid])) return true;
    }
  }
  return false;
}

function startNextTurn(game) {
  game.pendingFoundTile = null;
  game.pendingMerger = null;
  game.currentTurnIndex = (game.currentTurnIndex + 1) % game.players.length;
  game.turnNumber += 1;

  // Forced end check when bag is empty and nobody can play or buy
  if (game.bag.length === 0) {
    const anyMove = game.players.some((p) => hasAnyPlayableTile(game, p) || canPlayerBuyAnyStock(game, p));
    if (!anyMove) {
      finalizeAcquireGame(game, 'แผ่นพื้นที่หมดและไม่มีผู้เล่นขยับต่อได้');
      return;
    }
  }

  game.phase = 'place_tile';
  const cur = game.players[game.currentTurnIndex];
  drawReplacementTiles(game, cur);
}

function beginNextDefunctResolution(game) {
  const pm = game.pendingMerger;
  if (!pm) return;
  if (pm.remainingDefunct.length === 0) {
    // All defunct chains converted — now absorb merger tile + connected independents into survivor
    const tiles = collectConnectedIndependents(game, pm.tileId);
    for (const tid of tiles) game.board[tid] = pm.survivor;
    addLog(game, `🏗️ รวมพื้นที่ ${pm.tileId} เข้าสู่เครือ ${AQ_CHAINS[pm.survivor].name} เรียบร้อย`, 'info');
    game.pendingMerger = null;
    game.phase = 'buy_stocks';
    return;
  }

  const sizes = getChainSizes(game);
  // Sort remaining defunct by current size descending
  pm.remainingDefunct.sort((a, b) => (sizes[b] || 0) - (sizes[a] || 0));
  const topSize = sizes[pm.remainingDefunct[0]] || 0;
  const tiedTop = pm.remainingDefunct.filter((cid) => (sizes[cid] || 0) === topSize);
  if (tiedTop.length > 1 && !pm.chosenNextDefunct) {
    pm.orderChoices = tiedTop;
    game.phase = 'choose_merger_order';
    return;
  }

  const defunctCid = pm.chosenNextDefunct || pm.remainingDefunct[0];
  pm.chosenNextDefunct = null;
  pm.orderChoices = [];
  pm.remainingDefunct = pm.remainingDefunct.filter((cid) => cid !== defunctCid);
  const defunctSize = sizes[defunctCid] || 0;
  const defunctPrice = getAcquireSharePrice(defunctCid, defunctSize);

  const bonusPayouts = payChainBonuses(game, defunctCid, defunctSize, 'ควบรวม');
  pm.currentDefunct = defunctCid;
  pm.currentDefunctSize = defunctSize;
  pm.currentDefunctPrice = defunctPrice;
  pm.lastBonusPayouts = bonusPayouts;

  // Build clockwise shareholder queue starting from active player
  const queue = [];
  for (let i = 0; i < game.players.length; i += 1) {
    const p = game.players[(game.currentTurnIndex + i) % game.players.length];
    if ((p.shares[defunctCid] || 0) > 0) queue.push(p.id);
  }
  pm.shareholderQueue = queue;

  if (queue.length === 0) {
    finishCurrentDefunctConversion(game);
  } else {
    game.phase = 'merger_decision';
  }
}

function finishCurrentDefunctConversion(game) {
  const pm = game.pendingMerger;
  const defunctCid = pm.currentDefunct;
  for (const [tid, val] of Object.entries(game.board)) {
    if (val === defunctCid) game.board[tid] = pm.survivor;
  }
  addLog(
    game,
    `🤝 เครือ ${AQ_CHAINS[defunctCid].name} ถูกควบรวมเข้าสู่ ${AQ_CHAINS[pm.survivor].name} เสร็จสมบูรณ์!`,
    'round'
  );
  pm.currentDefunct = null;
  beginNextDefunctResolution(game);
}

export function createAcquireGame(lobbyPlayers, options = {}) {
  if (lobbyPlayers.length < 2 || lobbyPlayers.length > 6) {
    throw new Error('Acquire รองรับผู้เล่น 2–6 คน');
  }
  const botDifficulty = normalizeAcquireBotDifficulty(options.botDifficulty, 'hard');
  const allTiles = [];
  for (let r = 0; r < AQ_ROWS.length; r += 1) {
    for (let c = 0; c < AQ_COLS; c += 1) {
      allTiles.push(makeTileId(c, r));
    }
  }
  const bag = shuffle(allTiles);
  const board = {};

  // Draw 1 starter tile per player and sort turn order by col then row (1A first)
  const starters = lobbyPlayers.map((lp) => {
    const tid = bag.pop();
    const parsed = parseCoord(tid);
    board[tid] = 'independent';
    return { lp, tid, sortKey: parsed.col * 100 + parsed.row };
  });
  starters.sort((a, b) => a.sortKey - b.sortKey);

  const bank = {};
  for (const cid of AQ_CHAIN_ORDER) bank[cid] = AQ_SHARES_PER_CHAIN;

  const players = starters.map(({ lp, tid }) => {
    const hand = [];
    for (let i = 0; i < AQ_HAND_SIZE && bag.length > 0; i += 1) hand.push(bag.pop());
    return {
      id: lp.id,
      name: lp.name,
      color: lp.color,
      isBot: Boolean(lp.isBot),
      cash: AQ_STARTING_CASH,
      shares: emptyShares(),
      hand,
      starterTile: tid,
    };
  });

  const game = {
    gameType: 'acquire',
    botDifficulty,
    phase: 'place_tile',
    turnNumber: 1,
    currentTurnIndex: 0,
    board,
    bag,
    bank,
    pendingFoundTile: null,
    pendingMerger: null,
    winnerIds: [],
    finalStandings: [],
    finalBonuses: [],
    players,
    log: [],
    logSeq: 0,
  };

  addLog(
    game,
    `🏨 เปิดโต๊ะ Acquire (${players.length} คน) — ${players[0].name} ได้เริ่มก่อนจากแผ่น ${players[0].starterTile}`,
    'round'
  );
  return game;
}

export function getAcquireCurrentPlayer(game) {
  if (!game || game.phase === 'gameover') return null;
  if (game.phase === 'merger_decision' && game.pendingMerger?.shareholderQueue?.length) {
    const pid = game.pendingMerger.shareholderQueue[0];
    return game.players.find((p) => p.id === pid) || null;
  }
  return game.players[game.currentTurnIndex] || null;
}

export function applyAcquireAction(game, playerId, action) {
  if (!game) throw new Error('ไม่พบเกม Acquire');
  const cur = getAcquireCurrentPlayer(game);
  if (!cur || cur.id !== playerId) throw new Error('ยังไม่ถึงตาของคุณ');
  const t = action?.type;

  if (game.phase === 'place_tile') {
    if (t === 'skip_place_tile') {
      if (hasAnyPlayableTile(game, cur)) {
        throw new Error('คุณยังมีแผ่นที่วางได้ในมือ ต้องเลือกวาง 1 แผ่น');
      }
      addLog(game, `⏭️ ${cur.name} ไม่มีแผ่นที่วางได้เลย ข้ามไปช่วงซื้อหุ้น`, 'warn');
      game.phase = 'buy_stocks';
      return game;
    }
    if (t !== 'place_tile') throw new Error('กรุณาเลือกวางแผ่นพื้นที่ 1 แผ่น');
    const tileId = String(action.tileId || '').toUpperCase();
    const hIdx = cur.hand.indexOf(tileId);
    if (hIdx < 0) throw new Error('ไม่พบแผ่นพื้นที่นี้ในมือของคุณ');
    const cls = classifyAcquireTile(game, tileId);
    if (cls.kind === 'dead') throw new Error('แผ่นนี้เชื่อมเครือโรงแรมที่ปลอดภัย ≥2 แห่ง (Dead Tile) วางไม่ได้');
    if (cls.kind === 'temp_unplayable') throw new Error('เครือโรงแรมทั้ง 7 แห่งเปิดครบแล้ว ชั่วคราววางแผ่นนี้ไม่ได้');
    if (cls.kind === 'occupied') throw new Error('ช่องนี้มีแผ่นวางอยู่แล้ว');

    cur.hand.splice(hIdx, 1);

    if (cls.kind === 'independent') {
      game.board[tileId] = 'independent';
      addLog(game, `🧱 ${cur.name} วางแผ่นอิสระที่ ${tileId}`, 'info');
      game.phase = 'buy_stocks';
      return game;
    }

    if (cls.kind === 'found') {
      game.board[tileId] = 'independent';
      game.pendingFoundTile = tileId;
      game.phase = 'found_chain';
      addLog(game, `✨ ${cur.name} วาง ${tileId} — ก่อตั้งเครือโรงแรมใหม่!`, 'round');
      return game;
    }

    if (cls.kind === 'grow') {
      const cid = cls.chains[0];
      const tiles = collectConnectedIndependents(game, tileId);
      for (const tid of tiles) game.board[tid] = cid;
      const newSize = getChainSizes(game)[cid];
      addLog(
        game,
        `📈 ${cur.name} ขยายเครือ ${AQ_CHAINS[cid].name} ด้วย ${tileId} (+${tiles.length} → ${newSize} ช่อง${newSize === AQ_SAFE_SIZE ? ' 🛡️ปลอดภัย!' : ''})`,
        'info'
      );
      game.phase = 'buy_stocks';
      return game;
    }

    if (cls.kind === 'merge') {
      const sizes = getChainSizes(game);
      const sortedChains = [...cls.chains].sort((a, b) => sizes[b] - sizes[a]);
      const maxSize = sizes[sortedChains[0]];
      const topTied = sortedChains.filter((cid) => sizes[cid] === maxSize);
      game.board[tileId] = 'independent';
      game.pendingMerger = {
        tileId,
        candidates: topTied,
        allChains: sortedChains,
        survivor: null,
        remainingDefunct: [],
        orderChoices: [],
        chosenNextDefunct: null,
        currentDefunct: null,
        currentDefunctSize: 0,
        currentDefunctPrice: 0,
        shareholderQueue: [],
        lastBonusPayouts: [],
      };
      addLog(game, `⚔️ ${cur.name} วาง ${tileId} จุดชนวนควบรวม ${sortedChains.map((c) => AQ_CHAINS[c].name).join(' + ')}!`, 'warn');
      if (topTied.length > 1) {
        game.phase = 'choose_merger_survivor';
      } else {
        game.pendingMerger.survivor = topTied[0];
        game.pendingMerger.remainingDefunct = sortedChains.filter((c) => c !== topTied[0]);
        beginNextDefunctResolution(game);
      }
      return game;
    }
  }

  if (game.phase === 'found_chain') {
    if (t !== 'found_chain') throw new Error('กรุณาเลือกชื่อเครือโรงแรมที่จะก่อตั้ง');
    const cid = action.chainId;
    const inactive = getInactiveChainIds(game);
    if (!inactive.includes(cid)) throw new Error('เครือโรงแรมนี้เปิดใช้งานอยู่แล้วหรือไม่ถูกต้อง');
    const tiles = collectConnectedIndependents(game, game.pendingFoundTile);
    for (const tid of tiles) game.board[tid] = cid;
    let freeMsg = '';
    if (game.bank[cid] > 0) {
      game.bank[cid] -= 1;
      cur.shares[cid] += 1;
      freeMsg = ' + รับหุ้นผู้ก่อตั้งฟรี 1 หุ้น!';
    }
    addLog(game, `🏨 ${cur.name} ก่อตั้ง ${AQ_CHAINS[cid].name} (${tiles.length} ช่อง)${freeMsg}`, 'victory');
    game.pendingFoundTile = null;
    game.phase = 'buy_stocks';
    return game;
  }

  if (game.phase === 'choose_merger_survivor') {
    if (t !== 'choose_merger_survivor') throw new Error('กรุณาเลือกเครือโรงแรมที่จะอยู่รอด');
    const cid = action.chainId;
    const pm = game.pendingMerger;
    if (!pm || !pm.candidates.includes(cid)) throw new Error('เลือกได้เฉพาะเครือที่ขนาดใหญ่ที่สุดที่เสมอกัน');
    pm.survivor = cid;
    pm.remainingDefunct = pm.allChains.filter((c) => c !== cid);
    addLog(game, `👑 ${cur.name} เลือกให้ ${AQ_CHAINS[cid].name} เป็นเครือที่อยู่รอด!`, 'round');
    beginNextDefunctResolution(game);
    return game;
  }

  if (game.phase === 'choose_merger_order') {
    if (t !== 'choose_merger_order') throw new Error('กรุณาเลือกเครือที่จะควบรวมก่อน');
    const cid = action.chainId;
    const pm = game.pendingMerger;
    if (!pm || !pm.orderChoices.includes(cid)) throw new Error('เลือกเครือไม่ถูกต้อง');
    pm.chosenNextDefunct = cid;
    beginNextDefunctResolution(game);
    return game;
  }

  if (game.phase === 'merger_decision') {
    if (t !== 'resolve_merger_stock') throw new Error('กรุณาจัดการหุ้นของเครือที่ถูกควบรวม');
    const pm = game.pendingMerger;
    const defCid = pm.currentDefunct;
    const survCid = pm.survivor;
    const owned = cur.shares[defCid] || 0;
    const sell = Math.max(0, Math.floor(Number(action.sell || 0)));
    const tradePairs = Math.max(0, Math.floor(Number(action.tradePairs || 0)));
    if (sell + tradePairs * 2 > owned) {
      throw new Error(`จำนวนขายและแลกเกินหุ้น ${AQ_CHAINS[defCid].name} ที่คุณถือ (${owned} หุ้น)`);
    }
    if (tradePairs > game.bank[survCid]) {
      throw new Error(`หุ้น ${AQ_CHAINS[survCid].name} ในธนาคารเหลือเพียง ${game.bank[survCid]} หุ้น`);
    }
    const keep = owned - sell - tradePairs * 2;
    const cashGain = sell * pm.currentDefunctPrice;
    cur.cash += cashGain;
    cur.shares[defCid] -= sell + tradePairs * 2;
    game.bank[defCid] += sell + tradePairs * 2;
    cur.shares[survCid] += tradePairs;
    game.bank[survCid] -= tradePairs;
    pm.shareholderQueue.shift();

    addLog(
      game,
      `🔄 ${cur.name} จัดการ ${AQ_CHAINS[defCid].name}: ขาย ${sell} (+$${cashGain.toLocaleString()}) • แลก 2:1 → ${tradePairs} ${AQ_CHAINS[survCid].name} • เก็บ ${keep}`,
      'info'
    );

    if (pm.shareholderQueue.length === 0) {
      finishCurrentDefunctConversion(game);
    }
    return game;
  }

  if (game.phase === 'buy_stocks') {
    if (t !== 'buy_stocks') throw new Error('อยู่ในช่วงซื้อหุ้น (Buy Stocks)');
    const purchases = action.purchases && typeof action.purchases === 'object' ? action.purchases : {};
    const sizes = getChainSizes(game);
    let totalQty = 0;
    let totalCost = 0;
    const summaryParts = [];

    for (const [cid, rawQty] of Object.entries(purchases)) {
      const qty = Math.floor(Number(rawQty || 0));
      if (qty <= 0) continue;
      if (!AQ_CHAINS[cid]) throw new Error('ชื่อเครือโรงแรมไม่ถูกต้อง');
      if (sizes[cid] < 2) throw new Error(`เครือ ${AQ_CHAINS[cid].name} ยังไม่ได้เปิดใช้งาน`);
      if (qty > game.bank[cid]) throw new Error(`หุ้น ${AQ_CHAINS[cid].name} ในธนาคารเหลือเพียง ${game.bank[cid]} หุ้น`);
      totalQty += qty;
      totalCost += qty * getAcquireSharePrice(cid, sizes[cid]);
      summaryParts.push(`${AQ_CHAINS[cid].name}×${qty}`);
    }
    if (totalQty > 3) throw new Error('ซื้อหุ้นได้สูงสุด 3 หุ้นต่อตาเท่านั้น');
    if (totalCost > cur.cash) throw new Error(`เงินสดไม่พอ (ต้องใช้ $${totalCost.toLocaleString()} แต่มี $${cur.cash.toLocaleString()})`);

    cur.cash -= totalCost;
    for (const [cid, rawQty] of Object.entries(purchases)) {
      const qty = Math.floor(Number(rawQty || 0));
      if (qty <= 0) continue;
      cur.shares[cid] += qty;
      game.bank[cid] -= qty;
    }

    if (totalQty > 0) {
      addLog(game, `📈 ${cur.name} ซื้อหุ้น [${summaryParts.join(', ')}] รวม $${totalCost.toLocaleString()}`, 'info');
    } else {
      addLog(game, `👌 ${cur.name} ไม่ซื้อหุ้นในตานี้`, 'info');
    }

    if (action.declareEnd && canDeclareAcquireEnd(game)) {
      finalizeAcquireGame(game, `${cur.name} ประกาศจบเกม Acquire!`);
      return game;
    }

    drawReplacementTiles(game, cur);
    startNextTurn(game);
    return game;
  }

  throw new Error(`ไม่รู้จักคำสั่ง ${t}`);
}

export function sanitizeAcquireStateForPlayer(game, viewerId) {
  const isOver = game.phase === 'gameover';
  const sizes = getChainSizes(game);
  const market = {};
  for (const cid of AQ_CHAIN_ORDER) {
    const { price, majority, minority } = getAcquireBonuses(cid, sizes[cid]);
    market[cid] = {
      size: sizes[cid],
      active: sizes[cid] >= 2,
      safe: sizes[cid] >= AQ_SAFE_SIZE,
      price,
      majority,
      minority,
      bankRemaining: game.bank[cid],
    };
  }

  const nwList = computeAllPlayerNetWorth(game);
  const nwMap = new Map(nwList.map((n) => [n.id, n]));

  const players = game.players.map((p) => {
    const isSelf = p.id === viewerId;
    const nw = nwMap.get(p.id);
    const tileInfo = isSelf || isOver ? p.hand.map((tid) => ({ id: tid, status: classifyAcquireTile(game, tid).kind })) : [];
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      isBot: p.isBot,
      cash: p.cash,
      shares: { ...p.shares },
      hand: isSelf || isOver ? [...p.hand] : [],
      handDetails: tileInfo,
      handCount: p.hand.length,
      stockValue: nw?.stockValue || 0,
      netWorth: nw?.netWorth || p.cash,
    };
  });

  return {
    gameType: 'acquire',
    botDifficulty: game.botDifficulty,
    phase: game.phase,
    turnNumber: game.turnNumber,
    currentTurnIndex: game.currentTurnIndex,
    currentPlayerId: getAcquireCurrentPlayer(game)?.id || null,
    board: { ...game.board },
    bagCount: game.bag.length,
    market,
    canDeclareEnd: canDeclareAcquireEnd(game),
    pendingFoundTile: game.pendingFoundTile,
    pendingMerger: game.pendingMerger ? { ...game.pendingMerger } : null,
    winnerIds: [...game.winnerIds],
    finalStandings: game.finalStandings,
    finalBonuses: game.finalBonuses,
    players,
    log: game.log.slice(0, 70),
  };
}

export function computeAcquireBotAction(game, botId) {
  if (!game || game.phase === 'gameover') return null;
  const cur = getAcquireCurrentPlayer(game);
  if (!cur || cur.id !== botId) return null;
  const diff = game.botDifficulty || 'hard';
  const sizes = getChainSizes(game);

  if (game.phase === 'place_tile') {
    const playable = cur.hand
      .map((tid) => ({ tid, cls: classifyAcquireTile(game, tid) }))
      .filter((x) => x.cls.kind !== 'dead' && x.cls.kind !== 'temp_unplayable' && x.cls.kind !== 'occupied');
    if (playable.length === 0) return { type: 'skip_place_tile' };
    if (diff === 'easy') {
      return { type: 'place_tile', tileId: playable[randomInt(playable.length)].tid };
    }
    // Score tiles smartly: prefer founding or growing chains where bot holds shares, or merging when top holder
    playable.sort((a, b) => {
      const score = (x) => {
        if (x.cls.kind === 'found') return 18;
        if (x.cls.kind === 'grow') return 10 + (cur.shares[x.cls.chains[0]] || 0) * 3;
        if (x.cls.kind === 'merge') {
          const bonusPotential = x.cls.chains.reduce((s, c) => s + (cur.shares[c] || 0) * 2, 0);
          return 12 + bonusPotential;
        }
        return 4;
      };
      return score(b) - score(a);
    });
    return { type: 'place_tile', tileId: playable[0].tid };
  }

  if (game.phase === 'found_chain') {
    const inactive = getInactiveChainIds(game);
    if (diff === 'easy') return { type: 'found_chain', chainId: inactive[0] };
    // Prefer higher tier if cash allows, else budget tier
    inactive.sort((a, b) => {
      const pref = cur.cash >= 2500 ? AQ_CHAINS[b].tier - AQ_CHAINS[a].tier : AQ_CHAINS[a].tier - AQ_CHAINS[b].tier;
      return pref;
    });
    return { type: 'found_chain', chainId: inactive[0] };
  }

  if (game.phase === 'choose_merger_survivor') {
    const cands = [...game.pendingMerger.candidates];
    cands.sort((a, b) => (cur.shares[b] || 0) - (cur.shares[a] || 0) || AQ_CHAINS[b].tier - AQ_CHAINS[a].tier);
    return { type: 'choose_merger_survivor', chainId: cands[0] };
  }

  if (game.phase === 'choose_merger_order') {
    return { type: 'choose_merger_order', chainId: game.pendingMerger.orderChoices[0] };
  }

  if (game.phase === 'merger_decision') {
    const pm = game.pendingMerger;
    const defCid = pm.currentDefunct;
    const survCid = pm.survivor;
    const owned = cur.shares[defCid] || 0;
    const bankSurv = game.bank[survCid] || 0;
    const defPrice = pm.currentDefunctPrice;
    const survPrice = getAcquireSharePrice(survCid, sizes[survCid] + pm.currentDefunctSize);

    let tradePairs = 0;
    let sell = 0;
    if (survPrice * 1.1 >= defPrice * 2 && bankSurv > 0) {
      tradePairs = Math.min(Math.floor(owned / 2), bankSurv);
    }
    const rem = owned - tradePairs * 2;
    if (cur.cash < 1500 || (diff === 'hard' || diff === 'master')) {
      // Sell excess if low cash or defunct is small
      sell = cur.cash < 1500 ? rem : Math.min(rem, Math.ceil(rem / 2));
    }
    return { type: 'resolve_merger_stock', sell, tradePairs };
  }

  if (game.phase === 'buy_stocks') {
    const active = getActiveChainIds(game).filter((cid) => game.bank[cid] > 0);
    const purchases = {};
    let cashLeft = cur.cash;
    let bought = 0;

    if (active.length > 0) {
      const scored = active.map((cid) => {
        const price = getAcquireSharePrice(cid, sizes[cid]);
        const myQty = cur.shares[cid] || 0;
        const maxOther = Math.max(0, ...game.players.filter((p) => p.id !== botId).map((p) => p.shares[cid] || 0));
        let score = 10 - price / 200;
        if (myQty >= maxOther - 2 && myQty <= maxOther + 1) score += 8; // Fight for majority!
        if (sizes[cid] < AQ_SAFE_SIZE) score += 3; // Merger bonus upside
        return { cid, price, score };
      });
      scored.sort((a, b) => b.score - a.score);

      for (const item of scored) {
        while (bought < 3 && (purchases[item.cid] || 0) < game.bank[item.cid] && cashLeft >= item.price) {
          purchases[item.cid] = (purchases[item.cid] || 0) + 1;
          cashLeft -= item.price;
          bought += 1;
          if (diff === 'easy' && bought >= 2) break;
        }
        if (bought >= 3) break;
      }
    }

    let declareEnd = false;
    if (canDeclareAcquireEnd(game)) {
      const myNW = computeAllPlayerNetWorth(game).find((n) => n.id === botId)?.netWorth || 0;
      const topOtherNW = Math.max(0, ...computeAllPlayerNetWorth(game).filter((n) => n.id !== botId).map((n) => n.netWorth));
      if (myNW >= topOtherNW || game.bag.length <= 4) {
        declareEnd = true;
      }
    }

    return { type: 'buy_stocks', purchases, declareEnd };
  }

  return null;
}
