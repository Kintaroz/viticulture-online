// Official Shark (ชาร์ค — 2022 Modern 4-Zone + Shark Plaza Edition & Classic Mode) Engine + 4-Tier Bot AI

export const SHARK_GRID_SIZE = 12;
export const SHARK_COMPANIES = ['red', 'blue', 'green', 'yellow'];
export const SHARK_MAX_PRICE = 15; // $15K
export const SHARK_MAX_BUILDINGS = 15;
export const SHARK_SHARES_PER_COMPANY = 22; // 22 share cards per color (88 total, excluding black/gray)
export const SHARK_MAX_BUYS_PER_TURN = 5;
export const SHARK_STARTING_CASH = 0; // $0K (official box rule: earn seed cash by placing buildings first!)

export const SHARK_COMPANY_META = {
  red: {
    id: 'red',
    name: 'คริมสัน คอร์ป (แดง)',
    short: 'แดง',
    nameZh: '绯红集团 (红)',
    shortZh: '红',
    hex: '#dc2626',
    bright: '#f87171',
    deep: '#7f1d1d',
    light: '#fee2e2',
    art: '/assets/shark-stock-red.svg',
  },
  blue: {
    id: 'blue',
    name: 'อาซูร์ แคปิตอล (น้ำเงิน)',
    short: 'น้ำเงิน',
    nameZh: '蔚蓝资本 (蓝)',
    shortZh: '蓝',
    hex: '#2563eb',
    bright: '#60a5fa',
    deep: '#1e3a8a',
    light: '#dbeafe',
    art: '/assets/shark-stock-blue.svg',
  },
  green: {
    id: 'green',
    name: 'เอเมอรัลด์ เวนเจอร์ (เขียว)',
    short: 'เขียว',
    nameZh: '翡翠创投 (绿)',
    shortZh: '绿',
    hex: '#16a34a',
    bright: '#4ade80',
    deep: '#14532d',
    light: '#dcfce7',
    art: '/assets/shark-stock-green.svg',
  },
  yellow: {
    id: 'yellow',
    name: 'แอมเบอร์ อินดัสทรีส์ (เหลือง)',
    short: 'เหลือง',
    nameZh: '琥珀工业 (黄)',
    shortZh: '黄',
    hex: '#eab308',
    bright: '#fde047',
    deep: '#854d0e',
    light: '#fef9c3',
    art: '/assets/shark-stock-yellow.svg',
  },
};

export const SHARK_ZONES = ['1', '2', '3', '4', 'shark'];

export const SHARK_MODES = {
  modern: {
    id: 'modern',
    name: 'รุ่นใหม่ 2022 (มีตึกดำ/เทา)',
    nameZh: '2022 新版（含黑/灰特殊塔）',
    desc: '4 เขต + Shark Plaza + ตึกดำรับเงินสด & ดูดเชื่อมกลุ่ม / ตึกเทาบล็อกคู่แข่ง',
    descZh: '4大区 + 鲨鱼广场 + 黑塔现金兼并 / 灰塔阻断路线',
  },
  classic: {
    id: 'classic',
    name: 'คลาสสิก (4 บริษัทล้วน)',
    nameZh: '经典版（纯四巨头）',
    desc: '4 เขต + Shark Plaza ไม่มีตึกดำ/เทา เต๋าบริษัทมีหน้าเลือกสีอิสระ ★',
    descZh: '4大区 + 鲨鱼广场，无黑白特殊塔，公司骰含自由任选面 ★',
  },
};

export const SHARK_BOT_DIFFICULTIES = {
  easy: {
    id: 'easy',
    name: 'ง่าย',
    nameZh: '简单',
    badge: '🌱',
    desc: 'ซื้อขายและวางตึกแบบสบายๆ ไม่วางแผนกลืนกิจการ',
    descZh: '轻松买卖与建楼，不刻意设计吞并',
  },
  normal: {
    id: 'normal',
    name: 'ปกติ',
    nameZh: '普通',
    badge: '⚖️',
    desc: 'ขยายกลุ่มบริษัทที่ถือหุ้นและซื้อหุ้นขาขึ้นแบบสมดุล',
    descZh: '扩张持股公司并买入上涨股票，风格均衡',
  },
  hard: {
    id: 'hard',
    name: 'ยาก',
    nameZh: '困难',
    badge: '🔥',
    desc: 'จำลองทุกช่องวางตึก หาจังหวะเชื่อมกลุ่มใหญ่และกลืนหุ้นคู่แข่ง',
    descZh: '推演全部落点，精准连片暴涨与发起吞并',
  },
  master: {
    id: 'master',
    name: 'เซียน',
    nameZh: '大师',
    badge: '👑',
    desc: 'อ่านพอร์ตคู่แข่ง ปั่นราคา-เทขาย (Pump & Dump) และวางกับดักฉลามกลืนหุ้นแม่นยำ',
    descZh: '洞悉全员仓位，拉升派发并精准策划鲨鱼吞并崩盘',
  },
};

export const SHARK_BOT_DIFFICULTY_ORDER = ['easy', 'normal', 'hard', 'master'];

export function normalizeSharkBotDifficulty(raw, fallback = 'hard') {
  const key = String(raw || '').trim().toLowerCase();
  if (SHARK_BOT_DIFFICULTIES[key]) return key;
  return SHARK_BOT_DIFFICULTIES[fallback] ? fallback : 'hard';
}

export function normalizeSharkMode(raw) {
  const m = String(raw || '').trim().toLowerCase();
  return m === 'classic' ? 'classic' : 'modern';
}

export function getSharkCellZone(r, c, gridSize = SHARK_GRID_SIZE) {
  if (gridSize === 10) {
    if (r >= 3 && r <= 6 && c >= 3 && c <= 6) return 'shark';
    if (r < 5 && c < 5) return '1';
    if (r < 5 && c >= 5) return '2';
    if (r >= 5 && c < 5) return '3';
    return '4';
  }
  const dr = Math.max(0, 5 - r, r - 6);
  const dc = Math.max(0, 5 - c, c - 6);
  if (dr + dc <= 2) return 'shark';
  if (r < 6 && c < 6) return '1';
  if (r < 6 && c >= 6) return '2';
  if (r >= 6 && c < 6) return '3';
  return '4';
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function emptyShareMap() {
  return { red: 0, blue: 0, green: 0, yellow: 0 };
}

function createEmptyGrid() {
  return Array.from({ length: SHARK_GRID_SIZE }, () => Array(SHARK_GRID_SIZE).fill(null));
}

function cloneGrid(grid) {
  return grid.map((row) => [...row]);
}

function addSharkLog(state, text, meta = null) {
  const entry = { round: state.round, year: state.round, phase: state.phase, text };
  if (meta) Object.assign(entry, meta);
  state.log.unshift(entry);
  if (state.log.length > 140) state.log.length = 140;
}

const ORTHO = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function analyzeSharkGrid(grid) {
  const N = Array.isArray(grid) && grid.length > 0 ? grid.length : SHARK_GRID_SIZE;
  const visited = Array.from({ length: N }, () => Array(N).fill(false));
  const compIdAt = Array.from({ length: N }, () => Array(N).fill(-1));
  const components = []; // { id, color, cells: [[r,c],...], size }

  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const color = grid[r][c];
      if (!color || visited[r][c] || !SHARK_COMPANIES.includes(color)) continue;
      const id = components.length;
      const cells = [];
      const queue = [[r, c]];
      visited[r][c] = true;
      compIdAt[r][c] = id;
      while (queue.length > 0) {
        const [cr, cc] = queue.shift();
        cells.push([cr, cc]);
        for (const [dr, dc] of ORTHO) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
          if (!visited[nr][nc] && grid[nr][nc] === color) {
            visited[nr][nc] = true;
            compIdAt[nr][nc] = id;
            queue.push([nr, nc]);
          }
        }
      }
      components.push({ id, color, cells, size: cells.length });
    }
  }

  const prices = { red: 0, blue: 0, green: 0, yellow: 0 };
  const tileCounts = { red: 0, blue: 0, green: 0, yellow: 0 };
  const chainSums = { red: 0, blue: 0, green: 0, yellow: 0 };

  for (const comp of components) {
    tileCounts[comp.color] += comp.size;
    if (comp.size >= 2) chainSums[comp.color] += comp.size;
  }

  for (const col of SHARK_COMPANIES) {
    if (chainSums[col] >= 2) prices[col] = Math.min(SHARK_MAX_PRICE, chainSums[col]);
    else if (tileCounts[col] >= 1) prices[col] = 1;
    else prices[col] = 0;
  }

  return { components, compIdAt, prices, tileCounts, chainSums };
}

export function simulateSharkPlacement(grid, r, c, pieceType) {
  const N = Array.isArray(grid) && grid.length > 0 ? grid.length : SHARK_GRID_SIZE;
  if (r < 0 || r >= N || c < 0 || c >= N) return null;
  if (grid[r][c] !== null) return null;

  const before = analyzeSharkGrid(grid);

  // Gray blocker tower: legal on any empty cell, no mergers/takeovers/price change
  if (pieceType === 'gray') {
    const nextGrid = cloneGrid(grid);
    nextGrid[r][c] = 'gray';
    return {
      r,
      c,
      pieceType: 'gray',
      nextGrid,
      beforePrices: before.prices,
      afterPrices: { ...before.prices },
      deltas: { red: 0, blue: 0, green: 0, yellow: 0 },
      swallowed: [],
      convertedBlacks: 0,
      placementBonus: 0,
      newChainSize: 1,
    };
  }

  // Black wild tower: must be placed isolated (no orthogonal neighbors) unless fallback flag used
  if (pieceType === 'black') {
    const hasNeighbor = ORTHO.some(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      return nr >= 0 && nr < N && nc >= 0 && nc < N && grid[nr][nc] !== null;
    });
    if (hasNeighbor) return null;
    const nextGrid = cloneGrid(grid);
    nextGrid[r][c] = 'black';
    const maxPrice = Math.max(1, ...SHARK_COMPANIES.map((col) => before.prices[col]));
    return {
      r,
      c,
      pieceType: 'black',
      nextGrid,
      beforePrices: before.prices,
      afterPrices: { ...before.prices },
      deltas: { red: 0, blue: 0, green: 0, yellow: 0 },
      swallowed: [],
      convertedBlacks: 0,
      placementBonus: maxPrice,
      newChainSize: 1,
    };
  }

  if (!SHARK_COMPANIES.includes(pieceType)) return null;

  // Gather adjacent same-color components, black towers, and rival components
  const sameCompIds = new Set();
  const rivalCompIds = new Set();
  const adjBlacks = [];

  for (const [dr, dc] of ORTHO) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
    const val = grid[nr][nc];
    if (!val || val === 'gray') continue;
    if (val === 'black') {
      adjBlacks.push([nr, nc]);
      continue;
    }
    const cid = before.compIdAt[nr][nc];
    if (cid === -1) continue;
    if (val === pieceType) sameCompIds.add(cid);
    else rivalCompIds.add(cid);
  }

  let newChainSize = 1 + adjBlacks.length;
  for (const cid of sameCompIds) newChainSize += before.components[cid].size;

  // Official Shark Takeover rule: cannot touch any rival chain of size >= newChainSize
  const swallowed = [];
  for (const cid of rivalCompIds) {
    const rComp = before.components[cid];
    if (rComp.size >= newChainSize) return null; // Illegal!
    swallowed.push(rComp);
  }

  const nextGrid = cloneGrid(grid);
  nextGrid[r][c] = pieceType;
  for (const [br, bc] of adjBlacks) nextGrid[br][bc] = pieceType;
  for (const rComp of swallowed) {
    for (const [sr, sc] of rComp.cells) nextGrid[sr][sc] = null;
  }

  const after = analyzeSharkGrid(nextGrid);
  const deltas = {};
  for (const col of SHARK_COMPANIES) {
    deltas[col] = after.prices[col] - before.prices[col];
  }

  return {
    r,
    c,
    pieceType,
    nextGrid,
    beforePrices: before.prices,
    afterPrices: after.prices,
    deltas,
    swallowed: swallowed.map((sc) => ({ color: sc.color, size: sc.size, cells: sc.cells })),
    convertedBlacks: adjBlacks.length,
    placementBonus: after.prices[pieceType],
    newChainSize,
  };
}

export function getSharkLegalPlacements(state, chosenCompany = null) {
  if (!state || state.phase !== 'place_building' || !state.lastRoll) return [];
  const { companyFace, zoneFace } = state.lastRoll;

  const allAllowedPieces = [];
  if (companyFace === 'any') {
    for (const c of SHARK_COMPANIES) {
      if (state.buildingsLeft[c] > 0) allAllowedPieces.push(c);
    }
  } else if (companyFace === 'black') {
    if (state.specialLeft.black > 0) allAllowedPieces.push('black');
    for (const c of SHARK_COMPANIES) {
      if (state.buildingsLeft[c] > 0) allAllowedPieces.push(c);
    }
  } else if (companyFace === 'gray') {
    if (state.specialLeft.gray > 0) allAllowedPieces.push('gray');
    for (const c of SHARK_COMPANIES) {
      if (state.buildingsLeft[c] > 0) allAllowedPieces.push(c);
    }
  } else if (SHARK_COMPANIES.includes(companyFace)) {
    if (state.buildingsLeft[companyFace] > 0) allAllowedPieces.push(companyFace);
  }

  const N = Array.isArray(state.grid) && state.grid.length > 0 ? state.grid.length : SHARK_GRID_SIZE;
  const collectForPieces = (pieces, restrictToZone) => {
    const results = [];
    for (const pieceType of pieces) {
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (restrictToZone && zoneFace !== 'any' && getSharkCellZone(r, c, N) !== zoneFace) continue;
          const sim = simulateSharkPlacement(state.grid, r, c, pieceType);
          if (sim) results.push(sim);
        }
      }
    }
    return results;
  };

  // Unlock outside the rolled zone ONLY when zero allowed pieces have a legal placement inside it
  const inZoneAll = collectForPieces(allAllowedPieces, true);
  const restrictToZone = inZoneAll.length > 0;
  if (chosenCompany) {
    if (!allAllowedPieces.includes(chosenCompany)) return [];
    return collectForPieces([chosenCompany], restrictToZone);
  }
  return restrictToZone ? inZoneAll : collectForPieces(allAllowedPieces, false);
}

export function getSharkCurrentPlayer(state) {
  if (!state || state.phase === 'gameover') return null;
  return state.players[state.currentTurnIndex] || null;
}

export function getSharkPlayer(state, playerId) {
  const p = state.players.find((pl) => pl.id === playerId);
  if (!p) throw new Error('ไม่พบผู้เล่นในเกมนี้');
  return p;
}

export function computeSharkNetWorth(state, player) {
  let total = player.cash || 0;
  for (const col of SHARK_COMPANIES) {
    total += (player.shares?.[col] || 0) * (state.prices?.[col] || 0);
  }
  return total;
}

export function createSharkGame(
  lobbyPlayers,
  { randomizeOrder = true, botDifficulty = 'hard', sharkMode = 'modern' } = {}
) {
  if (!Array.isArray(lobbyPlayers) || lobbyPlayers.length < 2 || lobbyPlayers.length > 6) {
    throw new Error('Shark (ชาร์ค) รองรับผู้เล่น 2–6 คน (กด + เพิ่มบอทได้)');
  }

  const roomBotDifficulty = normalizeSharkBotDifficulty(botDifficulty, 'hard');
  const mode = normalizeSharkMode(sharkMode);
  const ordered = randomizeOrder ? shuffle(lobbyPlayers) : [...lobbyPlayers];

  // Start with a completely empty 12x12 city grid (all 4 companies begin unopened at $0K until their 1st building is placed)
  const grid = createEmptyGrid();
  const buildingsLeft = {
    red: SHARK_MAX_BUILDINGS,
    blue: SHARK_MAX_BUILDINGS,
    green: SHARK_MAX_BUILDINGS,
    yellow: SHARK_MAX_BUILDINGS,
  };
  const analysis = analyzeSharkGrid(grid);

  const state = {
    gameType: 'shark',
    gameInstanceId: `shark_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    botDifficulty: roomBotDifficulty,
    sharkMode: mode,
    round: 1,
    turnNumber: 1,
    phase: 'initial_pick', // 'initial_pick' (1 free share each) -> 'trade_before' -> 'place_building' -> 'trade_after' -> next player
    grid,
    prices: analysis.prices,
    priceHistory: [{ turn: 0, ...analysis.prices }],
    buildingsLeft,
    specialLeft: mode === 'modern' ? { black: 6, gray: 6 } : { black: 0, gray: 0 },
    sharesLeft: {
      red: SHARK_SHARES_PER_COMPANY,
      blue: SHARK_SHARES_PER_COMPANY,
      green: SHARK_SHARES_PER_COMPANY,
      yellow: SHARK_SHARES_PER_COMPANY,
    },
    turnBuysUsed: 0,
    phaseBoughtByCompany: emptyShareMap(),
    lastRoll: null,
    lastPlacement: null,
    lastEvent: null,
    eventSeq: 0,
    seatingOrder: ordered.map((p) => p.id),
    currentTurnIndex: 0,
    players: ordered.map((lp) => ({
      id: lp.id,
      name: lp.name,
      color: lp.color,
      isBot: Boolean(lp.isBot),
      botDifficulty: lp.isBot ? normalizeSharkBotDifficulty(lp.botDifficulty || roomBotDifficulty, roomBotDifficulty) : null,
      cash: SHARK_STARTING_CASH,
      shares: emptyShareMap(),
    })),
    log: [],
    standings: null,
    endReason: null,
  };

  addSharkLog(
    state,
    `🦈 เริ่มเกม Shark (${SHARK_MODES[mode].name})! กระดานเริ่มว่างเปล่า (ยังไม่มีตึกเปิด • ราคา $0K) • ทุกคนเริ่มด้วยเงินสด $${SHARK_STARTING_CASH}K • 🎁 เลือกหุ้นฟรีคนละ 1 ใบเริ่มจาก ${ordered[0].name} วนตามเข็มนาฬิกา`
  );
  return state;
}

function checkSharkEndgame(state) {
  let reason = null;
  for (const col of SHARK_COMPANIES) {
    if (state.buildingsLeft[col] <= 0) {
      reason = `บริษัท${SHARK_COMPANY_META[col].short}สร้างตึกครบ ${SHARK_MAX_BUILDINGS} หลังแล้ว`;
      break;
    }
    if ((state.prices[col] || 0) >= SHARK_MAX_PRICE) {
      reason = `หุ้น${SHARK_COMPANY_META[col].short}พุ่งแตะเพดานสูงสุด $${SHARK_MAX_PRICE}K!`;
      break;
    }
  }
  if (!reason) {
    const totalSharesLeft = SHARK_COMPANIES.reduce((s, col) => s + (state.sharesLeft[col] || 0), 0);
    if (totalSharesLeft <= 0) reason = 'หุ้นในตลาดทั้ง 88 ใบถูกซื้อหมดแล้ว!';
  }
  if (!reason) return false;

  state.endReason = reason;
  const scored = state.players.map((p) => {
    let stockValue = 0;
    for (const col of SHARK_COMPANIES) stockValue += (p.shares[col] || 0) * (state.prices[col] || 0);
    const netWorth = p.cash + stockValue;
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      isBot: p.isBot,
      botDifficulty: p.botDifficulty,
      cash: p.cash,
      stockValue,
      netWorth,
      score: netWorth,
      shares: { ...p.shares },
    };
  });
  scored.sort((a, b) => b.netWorth - a.netWorth || b.cash - a.cash);
  const top = scored[0]?.netWorth ?? 0;
  state.standings = scored.map((s) => ({
    ...s,
    rank: s.netWorth === top ? 1 : scored.findIndex((x) => x.netWorth === s.netWorth) + 1,
  }));
  state.phase = 'gameover';

  const winners = state.standings.filter((s) => s.rank === 1);
  addSharkLog(
    state,
    `🏆 จบเกม Shark! (${reason}) — ผู้ชนะคือ ${winners.map((w) => w.name).join(' & ')} ด้วยทรัพย์สินรวม $${top}K!`
  );
  return true;
}

function forceCoverCrashLoss(state, player, owed) {
  let rem = owed;
  const paidCash = Math.min(player.cash, rem);
  player.cash -= paidCash;
  rem -= paidCash;
  // If still short, liquidate shares at current market price (cheapest first)
  while (rem > 0) {
    const sellable = SHARK_COMPANIES.filter((col) => (player.shares[col] || 0) > 0 && (state.prices[col] || 0) > 0).sort(
      (a, b) => state.prices[a] - state.prices[b]
    );
    if (sellable.length === 0) break;
    const col = sellable[0];
    const price = state.prices[col];
    player.shares[col] -= 1;
    state.sharesLeft[col] += 1;
    if (price >= rem) {
      player.cash += price - rem;
      rem = 0;
    } else {
      rem -= price;
    }
  }
}

export function applySharkAction(state, playerId, action) {
  if (!state || state.phase === 'gameover') throw new Error('เกมจบลงแล้ว');
  const current = getSharkCurrentPlayer(state);
  if (!current || current.id !== playerId) {
    throw new Error(`ยังไม่ถึงตาของคุณ (ขณะนี้เป็นตาของ ${current?.name || 'ผู้เล่นอื่น'})`);
  }
  const player = current;

  // Opening: each player (starting with the banker/first player, clockwise) picks 1 FREE share of any company (duplicate colors allowed)
  if (state.phase === 'initial_pick') {
    if (action.type !== 'pick_initial_share') {
      throw new Error('ต้องเลือกหุ้นฟรี 1 ใบให้ครบทุกคนก่อนเริ่มเกม');
    }
    const company = action.company;
    if (!SHARK_COMPANIES.includes(company)) throw new Error('บริษัทไม่ถูกต้อง');
    if ((state.sharesLeft[company] || 0) <= 0) throw new Error('หุ้นบริษัทนี้หมดตลาดแล้ว');
    player.shares[company] += 1;
    state.sharesLeft[company] -= 1;
    state.eventSeq = (state.eventSeq || 0) + 1;
    const pickMsg = `🎁 ${player.name} เลือกรับหุ้น${SHARK_COMPANY_META[company].short}ฟรี 1 ใบ`;
    state.lastEvent = { seq: state.eventSeq, kind: 'initial_pick', playerId: player.id, text: pickMsg };
    addSharkLog(state, pickMsg, { company });
    const nextIdx = state.currentTurnIndex + 1;
    if (nextIdx >= state.players.length) {
      state.currentTurnIndex = 0;
      state.phase = 'trade_before';
      addSharkLog(state, `🎲 ทุกคนได้หุ้นเริ่มต้นครบแล้ว — ${state.players[0].name} เริ่มตาแรก!`);
    } else {
      state.currentTurnIndex = nextIdx;
    }
    return state;
  }
  if (action.type === 'pick_initial_share') throw new Error('ช่วงเลือกหุ้นฟรีเริ่มต้นจบไปแล้ว');

  // Batch stock order (Buy + Sell in one confirmed ticket from the UI!)
  if (action.type === 'execute_trade') {
    if (state.phase !== 'trade_before' && state.phase !== 'trade_after') {
      throw new Error('สามารถซื้อขายหุ้นได้เฉพาะช่วงซื้อขายหุ้น');
    }
    const changes = action.changes || {};
    if (!state.phaseBoughtByCompany) state.phaseBoughtByCompany = emptyShareMap();

    // First process sells (so cash & same-phase buy quota refunds apply cleanly before buys!)
    let totalSold = 0;
    let totalBought = 0;
    const summaryParts = [];
    for (const col of SHARK_COMPANIES) {
      const delta = Number(changes[col] || 0);
      if (!Number.isInteger(delta) || delta >= 0) continue;
      const qty = -delta;
      if ((state.prices[col] || 0) < 1) {
        throw new Error(`บริษัท${SHARK_COMPANY_META[col].short}พักการซื้อขาย ($0K — ไม่มีตึกบนกระดาน)`);
      }
      if ((player.shares[col] || 0) < qty) {
        throw new Error(`หุ้น${SHARK_COMPANY_META[col].short}ของคุณไม่พอขาย`);
      }
    }
    // Validate net buys against quota & cash after sells
    let simCash = player.cash;
    let simBuysUsed = state.turnBuysUsed;
    const simPhaseBought = { ...state.phaseBoughtByCompany };
    const simSharesLeft = { ...state.sharesLeft };

    for (const col of SHARK_COMPANIES) {
      const delta = Number(changes[col] || 0);
      if (!Number.isInteger(delta) || delta >= 0) continue;
      const qty = -delta;
      const price = state.prices[col] || 0;
      simCash += price * qty;
      simSharesLeft[col] += qty;
      const refund = Math.min(qty, simPhaseBought[col] || 0);
      simPhaseBought[col] = (simPhaseBought[col] || 0) - refund;
      simBuysUsed = Math.max(0, simBuysUsed - refund);
    }
    for (const col of SHARK_COMPANIES) {
      const delta = Number(changes[col] || 0);
      if (!Number.isInteger(delta) || delta <= 0) continue;
      const price = state.prices[col] || 0;
      if (price < 1) throw new Error(`บริษัท${SHARK_COMPANY_META[col].short}พักการซื้อขาย ($0K — ไม่มีตึกบนกระดาน)`);
      if (simSharesLeft[col] < delta) throw new Error(`หุ้น${SHARK_COMPANY_META[col].short}ในตลาดเหลือไม่พอ`);
      simBuysUsed += delta;
      simCash -= price * delta;
      simSharesLeft[col] -= delta;
      simPhaseBought[col] = (simPhaseBought[col] || 0) + delta;
    }
    if (simBuysUsed > SHARK_MAX_BUYS_PER_TURN) {
      throw new Error(`ซื้อหุ้นได้สูงสุด ${SHARK_MAX_BUYS_PER_TURN} ใบต่อตา`);
    }
    if (simCash < 0) {
      throw new Error('เงินสดไม่พอสำหรับรายการซื้อหุ้นที่เลือก');
    }

    // Commit sells then buys
    for (const col of SHARK_COMPANIES) {
      const delta = Number(changes[col] || 0);
      if (!Number.isInteger(delta) || delta === 0) continue;
      const price = state.prices[col] || 0;
      if (delta < 0) {
        const qty = -delta;
        player.shares[col] -= qty;
        state.sharesLeft[col] += qty;
        player.cash += price * qty;
        const refund = Math.min(qty, state.phaseBoughtByCompany[col] || 0);
        state.phaseBoughtByCompany[col] = (state.phaseBoughtByCompany[col] || 0) - refund;
        state.turnBuysUsed = Math.max(0, state.turnBuysUsed - refund);
        totalSold += qty;
        summaryParts.push(`ขายหุ้น${SHARK_COMPANY_META[col].short} ×${qty} (+$${price * qty}K)`);
      } else {
        player.shares[col] += delta;
        state.sharesLeft[col] -= delta;
        player.cash -= price * delta;
        state.phaseBoughtByCompany[col] = (state.phaseBoughtByCompany[col] || 0) + delta;
        state.turnBuysUsed += delta;
        totalBought += delta;
        summaryParts.push(`ซื้อหุ้น${SHARK_COMPANY_META[col].short} ×${delta} (-$${price * delta}K)`);
      }
    }
    if (totalSold > 0 || totalBought > 0) {
      state.eventSeq = (state.eventSeq || 0) + 1;
      const msg = `💹 ${player.name}: ${summaryParts.join(', ')}`;
      state.lastEvent = { seq: state.eventSeq, kind: 'trade', playerId: player.id, text: msg };
      const touchedCols = SHARK_COMPANIES.filter((c) => Number(changes[c] || 0) !== 0);
      addSharkLog(state, msg, touchedCols.length === 1 ? { company: touchedCols[0] } : null);
      checkSharkEndgame(state);
    }
    return state;
  }

  // Trading actions allowed in trade_before & trade_after
  if (action.type === 'buy_shares') {
    if (state.phase !== 'trade_before' && state.phase !== 'trade_after') {
      throw new Error('สามารถซื้อหุ้นได้เฉพาะช่วงซื้อขายหุ้น');
    }
    const company = action.company;
    const qty = Number(action.qty || 1);
    if (!SHARK_COMPANIES.includes(company)) throw new Error('บริษัทไม่ถูกต้อง');
    if (!Number.isInteger(qty) || qty < 1) throw new Error('จำนวนหุ้นไม่ถูกต้อง');
    const price = state.prices[company] || 0;
    if (price < 1) throw new Error(`บริษัท${SHARK_COMPANY_META[company].short}พักการซื้อขาย ($0K — ไม่มีตึกบนกระดาน)`);
    if (state.turnBuysUsed + qty > SHARK_MAX_BUYS_PER_TURN) {
      throw new Error(`ซื้อหุ้นได้สูงสุด ${SHARK_MAX_BUYS_PER_TURN} ใบต่อตา (เหลือสิทธิ์อีก ${SHARK_MAX_BUYS_PER_TURN - state.turnBuysUsed} ใบ)`);
    }
    if ((state.sharesLeft[company] || 0) < qty) {
      throw new Error(`หุ้น${SHARK_COMPANY_META[company].short}ในตลาดเหลือไม่พอ`);
    }
    const cost = price * qty;
    if (player.cash < cost) throw new Error(`เงินสดไม่พอ (ต้องการ $${cost}K)`);

    player.cash -= cost;
    player.shares[company] += qty;
    state.sharesLeft[company] -= qty;
    state.turnBuysUsed += qty;
    if (!state.phaseBoughtByCompany) state.phaseBoughtByCompany = emptyShareMap();
    state.phaseBoughtByCompany[company] = (state.phaseBoughtByCompany[company] || 0) + qty;
    state.eventSeq = (state.eventSeq || 0) + 1;
    const msg = `📈 ${player.name} ซื้อหุ้น${SHARK_COMPANY_META[company].short} ×${qty} (@$${price}K = -$${cost}K)`;
    state.lastEvent = { seq: state.eventSeq, kind: 'buy', playerId: player.id, text: msg };
    addSharkLog(state, msg, { company });
    checkSharkEndgame(state);
    return state;
  }

  if (action.type === 'sell_shares') {
    if (state.phase !== 'trade_before' && state.phase !== 'trade_after') {
      throw new Error('สามารถขายหุ้นได้เฉพาะช่วงซื้อขายหุ้น');
    }
    const company = action.company;
    const qty = Number(action.qty || 1);
    if (!SHARK_COMPANIES.includes(company)) throw new Error('บริษัทไม่ถูกต้อง');
    if (!Number.isInteger(qty) || qty < 1 || (player.shares[company] || 0) < qty) {
      throw new Error('จำนวนหุ้นที่จะขายไม่ถูกต้อง');
    }
    const price = state.prices[company] || 0;
    if (price < 1) throw new Error(`บริษัท${SHARK_COMPANY_META[company].short}พักการซื้อขาย ($0K — ไม่มีตึกบนกระดาน)`);
    const revenue = price * qty;
    player.shares[company] -= qty;
    state.sharesLeft[company] += qty;
    player.cash += revenue;
    // Refund buy quota if selling back shares purchased in the EXACT same trade phase (prevents +/- quota burn!)
    if (!state.phaseBoughtByCompany) state.phaseBoughtByCompany = emptyShareMap();
    const refund = Math.min(qty, state.phaseBoughtByCompany[company] || 0);
    if (refund > 0) {
      state.phaseBoughtByCompany[company] -= refund;
      state.turnBuysUsed = Math.max(0, state.turnBuysUsed - refund);
    }
    state.eventSeq = (state.eventSeq || 0) + 1;
    const msg = `📉 ${player.name} ขายหุ้น${SHARK_COMPANY_META[company].short} ×${qty} (@$${price}K = +$${revenue}K)`;
    state.lastEvent = { seq: state.eventSeq, kind: 'sell', playerId: player.id, text: msg };
    addSharkLog(state, msg, { company });
    return state;
  }

  // Roll both custom dice (ends trade_before -> place_building)
  if (action.type === 'roll_dice') {
    if (state.phase !== 'trade_before') throw new Error('ขณะนี้ไม่ได้อยู่ในช่วงทอยลูกเต๋า');
    const compFaces =
      state.sharkMode === 'modern'
        ? ['red', 'blue', 'green', 'yellow', 'black', 'gray']
        : ['red', 'blue', 'green', 'yellow', 'any', 'any'];
    const zoneFaces = ['1', '2', '3', '4', 'shark', 'shark'];

    let companyFace = compFaces[Math.floor(Math.random() * compFaces.length)];
    const zoneFace = zoneFaces[Math.floor(Math.random() * zoneFaces.length)];

    // If rolled black/gray but supply is empty, convert to 'any' (wild choice among 4 companies!)
    if ((companyFace === 'black' && state.specialLeft.black <= 0) || (companyFace === 'gray' && state.specialLeft.gray <= 0)) {
      companyFace = 'any';
    }

    state.phaseBoughtByCompany = emptyShareMap();
    state.eventSeq = (state.eventSeq || 0) + 1;
    state.lastRoll = {
      companyFace,
      zoneFace,
      rollSeq: state.eventSeq,
      playerId: player.id,
      playerName: player.name,
    };
    state.phase = 'place_building';

    const compLabel =
      companyFace === 'any'
        ? '★ เลือกบริษัทอิสระ'
        : companyFace === 'black'
          ? '⬛ ตึกดำ / เลือก 4 สี'
          : companyFace === 'gray'
            ? '⬜ ตึกเทา / เลือก 4 สี'
            : SHARK_COMPANY_META[companyFace].short;
    const zoneLabel = zoneFace === 'any' ? '★ ทุกเขต' : zoneFace === 'shark' ? '🦈 Shark Plaza' : `เขต ${zoneFace}`;
    const rollMsg = `🎲 ${player.name} ทอยได้ [${compLabel}] + [${zoneLabel}]`;
    state.lastEvent = { seq: state.eventSeq, kind: 'roll_dice', playerId: player.id, text: rollMsg };
    addSharkLog(state, rollMsg, { pieceColor: companyFace });

    // Edge case: if literally zero legal placements exist anywhere on board, skip straight to trade_after
    if (getSharkLegalPlacements(state).length === 0) {
      const skipMsg =
        SHARK_COMPANIES.includes(companyFace) && (state.prices[companyFace] || 0) === 0
          ? `⚠️ ไม่มีช่องว่างโดดเดี่ยวที่ไม่ติดตึกสีอื่นให้วาง${compLabel}ใหม่ได้ — ข้ามไปช่วงซื้อขายหุ้น`
          : `⚠️ ไม่มีช่องว่างที่วาง${compLabel}ได้ตามกฎ — ข้ามไปช่วงซื้อขายหุ้น`;
      state.lastEvent = { seq: state.eventSeq, kind: 'roll_skip', playerId: player.id, text: `${rollMsg} → ${skipMsg}` };
      addSharkLog(state, skipMsg, { pieceColor: companyFace });
      state.phase = 'trade_after';
    }
    return state;
  }

  // Place building on grid
  if (action.type === 'place_building') {
    if (state.phase !== 'place_building') throw new Error('ไม่ได้อยู่ในช่วงวางตึก');
    const r = Number(action.r);
    const c = Number(action.c);
    const pieceType = action.pieceType || (SHARK_COMPANIES.includes(state.lastRoll?.companyFace) ? state.lastRoll.companyFace : state.lastRoll?.companyFace);

    const legal = getSharkLegalPlacements(state);
    const matched = legal.find((m) => m.r === r && m.c === c && m.pieceType === pieceType);
    if (!matched) {
      throw new Error('ไม่สามารถวางตึกในช่องนี้ได้ (ตรวจสอบเขตพื้นที่และกฎห้ามชนกลุ่มที่ใหญ่กว่า/เท่ากัน)');
    }

    state.grid = matched.nextGrid;
    state.prices = matched.afterPrices;
    if (pieceType === 'black') state.specialLeft.black = Math.max(0, state.specialLeft.black - 1);
    else if (pieceType === 'gray') state.specialLeft.gray = Math.max(0, state.specialLeft.gray - 1);
    else state.buildingsLeft[pieceType] = Math.max(0, state.buildingsLeft[pieceType] - 1);

    // 1. Placement construction bonus for active player
    if (matched.placementBonus > 0) {
      player.cash += matched.placementBonus;
    }

    // 2. Dividends (+delta) & Crash losses (-delta) for all shareholders
    const cashEvents = [];
    for (const col of SHARK_COMPANIES) {
      const d = matched.deltas[col] || 0;
      if (d === 0) continue;
      for (const pl of state.players) {
        const qty = pl.shares[col] || 0;
        if (qty <= 0) continue;
        const amt = d * qty;
        if (amt > 0) {
          pl.cash += amt;
          cashEvents.push({ playerId: pl.id, name: pl.name, company: col, delta: amt });
        } else {
          forceCoverCrashLoss(state, pl, Math.abs(amt));
          cashEvents.push({ playerId: pl.id, name: pl.name, company: col, delta: amt });
        }
      }
    }

    state.lastPlacement = {
      turn: state.turnNumber,
      playerId: player.id,
      r,
      c,
      pieceType,
      placementBonus: matched.placementBonus,
      deltas: matched.deltas,
      swallowed: matched.swallowed,
      convertedBlacks: matched.convertedBlacks,
      cashEvents,
    };

    state.priceHistory.push({ turn: state.turnNumber, ...state.prices });
    if (state.priceHistory.length > 50) state.priceHistory.shift();

    const pLabel =
      pieceType === 'black'
        ? '⬛ ตึกดำ'
        : pieceType === 'gray'
          ? '⬜ ตึกเทา'
          : `ตึก${SHARK_COMPANY_META[pieceType].short}`;
    const swallowTxt =
      matched.swallowed.length > 0
        ? ` • 🦈 กลืนกิจการ ${matched.swallowed.map((s) => `${SHARK_COMPANY_META[s.color].short}(-${s.size})`).join(', ')}!`
        : '';
    const bonusTxt = matched.placementBonus > 0 ? ` (+$${matched.placementBonus}K)` : '';
    const placeMsg = `🏗️ ${player.name} วาง${pLabel} ที่ (${r + 1},${c + 1})${bonusTxt}${swallowTxt}`;
    state.eventSeq = (state.eventSeq || 0) + 1;
    state.lastEvent = { seq: state.eventSeq, kind: matched.swallowed.length > 0 ? 'takeover' : 'place', playerId: player.id, text: placeMsg };
    addSharkLog(state, placeMsg, { kind: matched.swallowed.length > 0 ? 'vp_loss' : 'vp_gain', pieceColor: pieceType });

    if (checkSharkEndgame(state)) return state;
    state.phaseBoughtByCompany = emptyShareMap();
    state.phase = 'trade_after';
    return state;
  }

  // End turn after trade_after
  if (action.type === 'end_turn') {
    if (state.phase !== 'trade_after') throw new Error('ต้องทอยลูกเต๋าและวางตึกก่อนจบตา');
    state.turnBuysUsed = 0;
    state.phaseBoughtByCompany = emptyShareMap();
    state.lastRoll = null;
    state.turnNumber += 1;
    const nextIdx = (state.currentTurnIndex + 1) % state.players.length;
    if (nextIdx === 0) state.round += 1;
    state.currentTurnIndex = nextIdx;
    state.phase = 'trade_before';
    return state;
  }

  throw new Error('คำสั่งเกม Shark ไม่ถูกต้อง');
}

export function sanitizeSharkStateForPlayer(state, _viewerPlayerId) {
  return {
    gameType: 'shark',
    gameInstanceId: state.gameInstanceId || null,
    botDifficulty: normalizeSharkBotDifficulty(state.botDifficulty, 'hard'),
    sharkMode: state.sharkMode || 'modern',
    round: state.round,
    turnNumber: state.turnNumber,
    phase: state.phase,
    grid: state.grid,
    prices: state.prices,
    priceHistory: state.priceHistory,
    buildingsLeft: state.buildingsLeft,
    specialLeft: state.specialLeft,
    sharesLeft: state.sharesLeft,
    turnBuysUsed: state.turnBuysUsed,
    phaseBoughtByCompany: state.phaseBoughtByCompany || emptyShareMap(),
    lastRoll: state.lastRoll,
    lastPlacement: state.lastPlacement,
    lastEvent: state.lastEvent || null,
    seatingOrder: state.seatingOrder,
    currentTurnIndex: state.currentTurnIndex,
    currentTurnPlayerId: getSharkCurrentPlayer(state)?.id || null,
    players: state.players,
    log: state.log,
    standings: state.standings,
    endReason: state.endReason,
  };
}

// ============================================================================
// 4-Tier Shark Stock-Market Bot AI (easy / normal / hard / master)
// ============================================================================

function computeCompanyGrowthMetrics(state) {
  const N = Array.isArray(state.grid) && state.grid.length > 0 ? state.grid.length : SHARK_GRID_SIZE;
  const analysis = analyzeSharkGrid(state.grid);
  const metrics = {};
  for (const col of SHARK_COMPANIES) {
    const comps = analysis.components.filter((x) => x.color === col);
    const maxCluster = comps.reduce((m, x) => Math.max(m, x.size), 0);
    const loneCount = comps.filter((x) => x.size === 1).length;
    const clusterCount = comps.filter((x) => x.size >= 2).length;

    // Count takeover vulnerability: how many small clusters sit within 2 steps of a larger rival cluster
    let vulnerableTiles = 0;
    for (const comp of comps) {
      let threatened = false;
      for (const [r, c] of comp.cells) {
        for (const [dr, dc] of ORTHO) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
          if (state.grid[nr][nc] !== null) continue;
          for (const [dr2, dc2] of ORTHO) {
            const rr = nr + dr2;
            const cc = nc + dc2;
            if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
            const cid = analysis.compIdAt[rr][cc];
            if (cid !== -1 && analysis.components[cid].color !== col && analysis.components[cid].size >= comp.size) {
              threatened = true;
            }
          }
        }
      }
      if (threatened) vulnerableTiles += comp.size;
    }

    metrics[col] = {
      price: state.prices[col] || 0,
      maxCluster,
      loneCount,
      clusterCount,
      vulnerableTiles,
      buildingsLeft: state.buildingsLeft[col] || 0,
      sharesLeft: state.sharesLeft[col] || 0,
    };
  }
  return metrics;
}

export function computeSharkBotAction(state, playerId, difficultyOverride = null) {
  if (!state || state.phase === 'gameover') return null;
  const current = getSharkCurrentPlayer(state);
  if (!current || current.id !== playerId) return null;
  const player = current;
  const diff = normalizeSharkBotDifficulty(
    difficultyOverride || player.botDifficulty || state.botDifficulty,
    'hard'
  );
  const isEasy = diff === 'easy';
  const isNormal = diff === 'normal';
  const isHard = diff === 'hard';
  const isMaster = diff === 'master';

  // 0. OPENING FREE SHARE PICK (1 free share of any company)
  if (state.phase === 'initial_pick') {
    const opts = SHARK_COMPANIES.filter((col) => (state.sharesLeft[col] || 0) > 0);
    const pick = opts[Math.floor(Math.random() * opts.length)] || 'red';
    return { type: 'pick_initial_share', company: pick };
  }

  // 1. TRADE BEFORE ROLL
  if (state.phase === 'trade_before') {
    if (isEasy || isNormal) {
      // Easy & Normal skip pre-roll speculation (they roll first, then buy conservatively after)
      return { type: 'roll_dice' };
    }

    const metrics = computeCompanyGrowthMetrics(state);
    const buysLeft = SHARK_MAX_BUYS_PER_TURN - state.turnBuysUsed;
    // Hard buys up to 2 pre-roll; Master aggressively loads up to 4 cheap/high-momentum shares BEFORE rolling
    // so ANY favorable roll immediately pays massive dividends!
    const preRollCap = isMaster ? 4 : 2;
    if (buysLeft > 0 && state.turnBuysUsed < preRollCap) {
      let bestCol = null;
      let bestScore = -1e9;
      for (const col of SHARK_COMPANIES) {
        const m = metrics[col];
        if (m.sharesLeft <= 0 || m.price < 1 || player.cash < m.price) continue;
        // High ROI = low price + lots of growth runway + dominant cluster (hard to swallow!)
        const roi =
          (m.price <= 2 ? 9.5 : m.price <= 4 ? 6.0 : 2.5) +
          (m.loneCount >= 2 ? 5.5 : m.loneCount === 1 ? 2.0 : 0) +
          (m.clusterCount >= 2 ? 6.0 : 0) +
          (m.maxCluster >= 4 ? 5.5 : m.maxCluster >= 2 ? 2.8 : 0.8) +
          (m.buildingsLeft >= 6 ? 1.8 : 0.5) -
          m.vulnerableTiles * (isMaster ? 1.2 : 0.6) -
          m.price * 0.48;
        if (roi > bestScore) {
          bestScore = roi;
          bestCol = col;
        }
      }
      if (bestCol && bestScore > 2.5) {
        const price = state.prices[bestCol];
        const maxCan = Math.min(
          preRollCap - state.turnBuysUsed,
          buysLeft,
          state.sharesLeft[bestCol],
          Math.floor(player.cash / price)
        );
        if (maxCan >= 1) return { type: 'buy_shares', company: bestCol, qty: maxCan };
      }
    }

    return { type: 'roll_dice' };
  }

  // 2. PLACE BUILDING ON GRID
  if (state.phase === 'place_building') {
    const legal = getSharkLegalPlacements(state);
    if (legal.length === 0) return { type: 'end_turn' };

    if (isEasy) {
      let best = legal[0];
      let bestVal = -1e9;
      for (const mv of legal) {
        const v = mv.placementBonus * 0.35 + Math.random() * 9;
        if (v > bestVal) {
          bestVal = v;
          best = mv;
        }
      }
      return { type: 'place_building', r: best.r, c: best.c, pieceType: best.pieceType };
    }

    if (isNormal) {
      // Normal uses immediate personal bonus + own dividend only (ignores rivals & long-term setups)
      let best = legal[0];
      let bestVal = -1e9;
      for (const mv of legal) {
        let v = mv.placementBonus;
        for (const col of SHARK_COMPANIES) {
          v += (mv.deltas[col] || 0) * (player.shares[col] || 0);
        }
        v += (Math.random() - 0.5) * 3.2;
        if (v > bestVal) {
          bestVal = v;
          best = mv;
        }
      }
      return { type: 'place_building', r: best.r, c: best.c, pieceType: best.pieceType };
    }

    const opps = state.players.filter((p) => p.id !== player.id);
    const oppWeight = opps.length > 0 ? (isMaster ? 0.9 : 0.45) / opps.length : 0;

    let bestMove = legal[0];
    let bestScore = -1e9;

    for (const mv of legal) {
      let selfGain = mv.placementBonus;
      let oppGain = 0;

      for (const col of SHARK_COMPANIES) {
        const d = mv.deltas[col] || 0;
        if (d === 0) continue;
        const selfQty = player.shares[col] || 0;
        selfGain += d * selfQty * (d > 0 ? 2.1 : 2.25);
        for (const op of opps) {
          const oq = op.shares[col] || 0;
          oppGain += d * oq * (d > 0 ? 2.0 : 2.3);
        }
      }

      let strategicBonus = 0;
      if (SHARK_COMPANIES.includes(mv.pieceType)) {
        const ownShares = player.shares[mv.pieceType] || 0;
        const canBuyAfter =
          SHARK_MAX_BUYS_PER_TURN - state.turnBuysUsed > 0 &&
          state.sharesLeft[mv.pieceType] > 0 &&
          player.cash + mv.placementBonus >= mv.afterPrices[mv.pieceType];

        if (mv.newChainSize >= 2 && (ownShares > 0 || canBuyAfter)) {
          strategicBonus += mv.newChainSize * (isMaster ? 0.85 : 0.4);
        }
        if (mv.convertedBlacks > 0) strategicBonus += mv.convertedBlacks * 3.0;
        if (mv.swallowed.length > 0 && isMaster) {
          // Extra bonus for wiping out a rival stock we DON'T own!
          for (const sw of mv.swallowed) {
            if ((player.shares[sw.color] || 0) === 0) strategicBonus += sw.size * 1.4;
          }
        }
        const gridN = Array.isArray(state.grid) && state.grid.length > 0 ? state.grid.length : SHARK_GRID_SIZE;
        if (isMaster && getSharkCellZone(mv.r, mv.c, gridN) === 'shark') strategicBonus += 1.1;

        if (
          state.buildingsLeft[mv.pieceType] - 1 <= 0 ||
          mv.afterPrices[mv.pieceType] >= SHARK_MAX_PRICE
        ) {
          const myFinal = computeSharkNetWorth({ ...state, prices: mv.afterPrices }, player) + selfGain;
          const bestOppFinal = Math.max(
            0,
            ...opps.map((op) => computeSharkNetWorth({ ...state, prices: mv.afterPrices }, op))
          );
          strategicBonus += myFinal > bestOppFinal ? 55 : -45;
        }
      } else if (mv.pieceType === 'gray') {
        const gridN = Array.isArray(state.grid) && state.grid.length > 0 ? state.grid.length : SHARK_GRID_SIZE;
        const analysis = analyzeSharkGrid(state.grid);
        for (const [dr, dc] of ORTHO) {
          const nr = mv.r + dr;
          const nc = mv.c + dc;
          if (nr < 0 || nr >= gridN || nc < 0 || nc >= gridN) continue;
          const cid = analysis.compIdAt[nr][nc];
          if (cid === -1) continue;
          const comp = analysis.components[cid];
          const oppHold = opps.reduce((s, op) => s + (op.shares[comp.color] || 0), 0);
          const selfHold = player.shares[comp.color] || 0;
          strategicBonus += (oppHold - selfHold * 1.5) * 0.55;
        }
      }

      let score = selfGain - oppGain * oppWeight + strategicBonus;
      if (isHard) score += (Math.random() - 0.5) * 0.6;

      if (score > bestScore) {
        bestScore = score;
        bestMove = mv;
      }
    }

    return { type: 'place_building', r: bestMove.r, c: bestMove.c, pieceType: bestMove.pieceType };
  }

  // 3. TRADE AFTER PLACEMENT
  if (state.phase === 'trade_after') {
    const buysLeft = SHARK_MAX_BUYS_PER_TURN - state.turnBuysUsed;
    if (isEasy) {
      if (buysLeft > 0 && state.turnBuysUsed < 1 && Math.random() < 0.55) {
        const opts = SHARK_COMPANIES.filter(
          (col) => state.sharesLeft[col] > 0 && state.prices[col] >= 1 && player.cash >= state.prices[col]
        );
        if (opts.length > 0) {
          const pick = opts[Math.floor(Math.random() * opts.length)];
          return { type: 'buy_shares', company: pick, qty: 1 };
        }
      }
      return { type: 'end_turn' };
    }

    if (isNormal) {
      // Normal buys up to 2 shares of the highest-price affordable company after rolling
      if (buysLeft > 0 && state.turnBuysUsed < 2) {
        const opts = SHARK_COMPANIES.filter(
          (col) => state.sharesLeft[col] > 0 && state.prices[col] >= 1 && player.cash >= state.prices[col]
        ).sort((a, b) => state.prices[b] - state.prices[a]);
        if (opts.length > 0) {
          const pick = opts[0];
          const qty = Math.min(2 - state.turnBuysUsed, state.sharesLeft[pick], Math.floor(player.cash / state.prices[pick]));
          if (qty >= 1) return { type: 'buy_shares', company: pick, qty };
        }
      }
      return { type: 'end_turn' };
    }

    const metrics = computeCompanyGrowthMetrics(state);

    // Hard & Master: aggressively deploy ALL remaining cash into highest-ROI companies (max 5 buys/turn!)
    if (buysLeft > 0) {
      let bestCol = null;
      let bestScore = -1e9;
      for (const col of SHARK_COMPANIES) {
        const m = metrics[col];
        if (m.sharesLeft <= 0 || m.price < 1 || player.cash < m.price) continue;
        // Master computes expected dividend ROI per $1K invested!
        const growthPotential =
          (m.maxCluster >= 5 ? 8.0 : m.maxCluster >= 3 ? 5.2 : 2.6) +
          (m.clusterCount >= 2 ? 5.5 : 0) +
          (m.loneCount >= 2 ? 4.5 : m.loneCount === 1 ? 1.5 : 0) +
          (m.buildingsLeft >= 5 ? 2.5 : m.buildingsLeft >= 2 ? 1.2 : 0) -
          m.vulnerableTiles * (isMaster ? 1.8 : 0.8);
        const score = isMaster ? growthPotential / Math.pow(m.price, 0.55) : growthPotential - m.price * 0.35;
        if (score > bestScore) {
          bestScore = score;
          bestCol = col;
        }
      }

      if (bestCol && bestScore > 0.4) {
        const price = state.prices[bestCol];
        const maxQty = Math.min(buysLeft, state.sharesLeft[bestCol], Math.floor(player.cash / price));
        if (maxQty >= 1) {
          return { type: 'buy_shares', company: bestCol, qty: maxQty };
        }
      }
    }

    return { type: 'end_turn' };
  }

  return null;
}
