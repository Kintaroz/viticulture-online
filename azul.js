// Official Azul: Summer Pavilion game engine + Bot AI

export const AZUL_COLORS = ['purple', 'green', 'orange', 'yellow', 'blue', 'red'];

export const AZUL_COLOR_META = {
  purple: { id: 'purple', name: 'ม่วง (Purple)', short: 'ม่วง', hex: '#7e3af2', light: '#ede9fe', border: '#5b21b6' },
  green: { id: 'green', name: 'เขียว (Green)', short: 'เขียว', hex: '#159947', light: '#dcfce7', border: '#166534' },
  orange: { id: 'orange', name: 'ส้ม (Orange)', short: 'ส้ม', hex: '#ea6a12', light: '#ffedd5', border: '#9a3412' },
  yellow: { id: 'yellow', name: 'เหลือง (Yellow)', short: 'เหลือง', hex: '#eab308', light: '#fef9c3', border: '#a16207' },
  blue: { id: 'blue', name: 'น้ำเงิน (Blue)', short: 'น้ำเงิน', hex: '#1d63dc', light: '#dbeafe', border: '#1e40af' },
  red: { id: 'red', name: 'แดง (Red)', short: 'แดง', hex: '#d62828', light: '#fee2e2', border: '#991b1b' },
};

export const AZUL_WILD_ORDER = ['purple', 'green', 'orange', 'yellow', 'blue', 'red'];
export const AZUL_STAR_ORDER = ['center', 'purple', 'green', 'orange', 'yellow', 'blue', 'red'];

export const AZUL_STAR_NAMES = {
  center: 'ดาวกลาง (หลากสี)',
  purple: 'ดาวสีม่วง',
  green: 'ดาวสีเขียว',
  orange: 'ดาวสีส้ม',
  yellow: 'ดาวสีเหลือง',
  blue: 'ดาวสีน้ำเงิน',
  red: 'ดาวสีแดง',
};

export const AZUL_STAR_BONUSES = {
  center: 12,
  red: 14,
  blue: 15,
  yellow: 16,
  orange: 17,
  green: 18,
  purple: 20,
};

export const AZUL_NUMBER_BONUSES = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
};

export const AZUL_FEATURE_REWARDS = {
  pillar: 1,
  statue: 2,
  window: 3,
};

const degToRad = (d) => (d * Math.PI) / 180;

function makePetalGeometry(cx, cy, angleDeg, s, scale = 0.91) {
  const tipDist = s * Math.sqrt(3) * scale;
  const sideDist = s * scale;
  const x0 = cx;
  const y0 = cy;
  const x1 = cx + sideDist * Math.cos(degToRad(angleDeg - 30));
  const y1 = cy + sideDist * Math.sin(degToRad(angleDeg - 30));
  const x2 = cx + tipDist * Math.cos(degToRad(angleDeg));
  const y2 = cy + tipDist * Math.sin(degToRad(angleDeg));
  const x3 = cx + sideDist * Math.cos(degToRad(angleDeg + 30));
  const y3 = cy + sideDist * Math.sin(degToRad(angleDeg + 30));
  const lx = cx + tipDist * 0.56 * Math.cos(degToRad(angleDeg));
  const ly = cy + tipDist * 0.56 * Math.sin(degToRad(angleDeg));
  return {
    points: [
      [+x0.toFixed(2), +y0.toFixed(2)],
      [+x1.toFixed(2), +y1.toFixed(2)],
      [+x2.toFixed(2), +y2.toFixed(2)],
      [+x3.toFixed(2), +y3.toFixed(2)],
    ],
    labelX: +lx.toFixed(2),
    labelY: +ly.toFixed(2),
    angleDeg,
  };
}

// Exact clockwise outer-star order matching the official upright Azul: Summer Pavilion player board
// Top: Red (-90°), Top-Right: Blue (-30°), Bottom-Right: Yellow (30°), Bottom: Green (90°), Bottom-Left: Purple (150°), Top-Left: Orange (-150°)
export const AZUL_BOARD_CLOCKWISE = ['red', 'blue', 'yellow', 'green', 'purple', 'orange'];

function buildAzulBoardLayout() {
  const cx = 250;
  const cy = 235;
  const s = 44;
  const outerDist = 3 * s; // Exact 3*s guarantees zero rhombus overlaps & equidistant pillars/statues

  const stars = {
    center: {
      id: 'center',
      name: AZUL_STAR_NAMES.center,
      bonus: AZUL_STAR_BONUSES.center,
      x: cx,
      y: cy,
      color: null,
      spaces: Array.from({ length: 6 }, (_, k) => ({
        spaceIndex: k,
        cost: k + 1,
        // Clockwise 1..6 starting at Top-Left (-120°), matching official upright printed board
        ...makePetalGeometry(cx, cy, -120 + k * 60, s),
      })),
    },
  };

  for (let i = 0; i < 6; i++) {
    const color = AZUL_BOARD_CLOCKWISE[i];
    const dirDeg = -90 + i * 60;
    const sx = +(cx + outerDist * Math.cos(degToRad(dirDeg))).toFixed(2);
    const sy = +(cy + outerDist * Math.sin(degToRad(dirDeg))).toFixed(2);
    stars[color] = {
      id: color,
      name: AZUL_STAR_NAMES[color],
      bonus: AZUL_STAR_BONUSES[color],
      x: sx,
      y: sy,
      color,
      dirDeg,
      spaces: Array.from({ length: 6 }, (_, k) => ({
        spaceIndex: k,
        cost: k + 1,
        // Clockwise cost 1..6 with spaces 5 & 6 facing outward around each Window
        ...makePetalGeometry(sx, sy, dirDeg + 90 + k * 60, s),
      })),
    };
  }

  const features = [];
  for (let i = 0; i < 6; i++) {
    const color = AZUL_BOARD_CLOCKWISE[i];
    const nextColor = AZUL_BOARD_CLOCKWISE[(i + 1) % 6];
    const curStar = stars[color];
    const nextStar = stars[nextColor];

    // 6 Pillars: between center petals i & (i+1)%6 and outer[i] spaces 1 & 2 (costs 2 & 3)
    features.push({
      id: `pillar_${color}`,
      kind: 'pillar',
      name: `เสา (${AZUL_COLOR_META[color].short})`,
      reward: 1,
      x: +((cx + curStar.x) / 2).toFixed(2),
      y: +((cy + curStar.y) / 2).toFixed(2),
      spaces: [
        ['center', i],
        ['center', (i + 1) % 6],
        [color, 1],
        [color, 2],
      ],
    });

    // 6 Statues: between outer[i] spaces 0 & 1 (costs 1 & 2) and outer[(i+1)%6] spaces 2 & 3 (costs 3 & 4)
    features.push({
      id: `statue_${color}_${nextColor}`,
      kind: 'statue',
      name: `รูปปั้น (${AZUL_COLOR_META[color].short}–${AZUL_COLOR_META[nextColor].short})`,
      reward: 2,
      x: +((curStar.x + nextStar.x) / 2).toFixed(2),
      y: +((curStar.y + nextStar.y) / 2).toFixed(2),
      spaces: [
        [color, 0],
        [color, 1],
        [nextColor, 2],
        [nextColor, 3],
      ],
    });

    // 6 Windows: ALL 6 outer colored stars have a +3 Window between their spaces 5 & 6 (indices 4 & 5)
    features.push({
      id: `window_${color}`,
      kind: 'window',
      name: `หน้าต่าง (${AZUL_COLOR_META[color].short})`,
      reward: 3,
      x: +(curStar.x + 1.35 * s * Math.cos(degToRad(curStar.dirDeg))).toFixed(2),
      y: +(curStar.y + 1.35 * s * Math.sin(degToRad(curStar.dirDeg))).toFixed(2),
      spaces: [
        [color, 4],
        [color, 5],
      ],
    });
  }

  return { viewBox: '0 0 500 470', sideLength: s, stars, features };
}

export const AZUL_BOARD_LAYOUT = buildAzulBoardLayout();

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function emptyTileMap() {
  return { purple: 0, green: 0, orange: 0, yellow: 0, blue: 0, red: 0 };
}

function sumTileMap(map) {
  let total = 0;
  for (const c of AZUL_COLORS) total += map[c] || 0;
  return total;
}

function addAzulLog(state, message, meta = null) {
  const entry = { round: state.round, year: state.round, phase: state.phase, text: message };
  if (meta) Object.assign(entry, meta);
  state.log.unshift(entry);
  if (state.log.length > 120) state.log.length = 120;
}

function adjustAzulScore(state, player, delta, reason) {
  const n = Number(delta || 0);
  if (!n) return 0;
  const before = player.score;
  const after = Math.max(1, before + n);
  const actual = after - before;
  player.score = after;
  if (actual !== 0 && state) {
    const sign = actual > 0 ? `+${actual}` : `${actual}`;
    const icon = actual > 0 ? '📈' : '📉';
    addAzulLog(state, `${icon} ${player.name} ${sign} คะแนน (${before} → ${after}) จาก${reason}`, {
      kind: actual > 0 ? 'vp_gain' : 'vp_loss',
      playerId: player.id,
      delta: actual,
      before,
      after,
      reason,
    });
  }
  return actual;
}

function drawTilesFromBag(state, count) {
  const drawn = [];
  for (let i = 0; i < count; i++) {
    if (state.bag.length === 0 && state.tower.length > 0) {
      state.bag = shuffle(state.tower);
      state.tower = [];
    }
    if (state.bag.length === 0) break;
    drawn.push(state.bag.pop());
  }
  return drawn;
}

function refillSupply(state) {
  for (let i = 0; i < 10; i++) {
    if (!state.supply[i]) {
      const next = drawTilesFromBag(state, 1);
      state.supply[i] = next[0] || null;
    }
  }
}

function refillFactories(state) {
  const factoryCount = state.players.length === 2 ? 5 : state.players.length === 3 ? 7 : 9;
  state.factories = Array.from({ length: factoryCount }, () => drawTilesFromBag(state, 4));
}

export function getAzulCurrentPlayer(state) {
  return state.players[state.currentTurnIndex] || null;
}

export function computeAzulTurnOrder(state) {
  const n = state.players?.length || 0;
  if (n === 0) return [];
  const startIdx = state.players.findIndex((p) => p.id === state.roundStarterId);
  const base = startIdx >= 0 ? startIdx : 0;
  return Array.from({ length: n }, (_, offset) => state.players[(base + offset) % n].id);
}

export function getAzulConnectedScore(board, starId, spaceIndex) {
  const ring = board[starId];
  if (!ring) return 1;
  const visited = new Set([spaceIndex]);
  // Walk clockwise along adjacent occupied petals
  for (let step = 1; step <= 5; step++) {
    const idx = (spaceIndex + step) % 6;
    if (!ring[idx] || visited.has(idx)) break;
    visited.add(idx);
  }
  // Walk counter-clockwise along adjacent occupied petals
  for (let step = 1; step <= 5; step++) {
    const idx = (spaceIndex + 6 - step) % 6;
    if (!ring[idx] || visited.has(idx)) break;
    visited.add(idx);
  }
  return visited.size;
}

export function getAzulCenterColorsPlaced(board) {
  const placed = new Set();
  for (const c of board.center || []) {
    if (c) placed.add(c);
  }
  return placed;
}

export function getAzulLegalPlacements(state, player) {
  if (!player || state.phase !== 'place') return [];
  const wildColor = state.wildColor;
  const wildAvail = player.tiles[wildColor] || 0;
  const centerUsed = getAzulCenterColorsPlaced(player.board);
  const legal = [];

  for (const starId of AZUL_STAR_ORDER) {
    const ring = player.board[starId];
    const candidateColors =
      starId === 'center'
        ? AZUL_COLORS.filter((c) => !centerUsed.has(c))
        : [starId];

    for (let spaceIndex = 0; spaceIndex < 6; spaceIndex++) {
      if (ring[spaceIndex] !== null) continue;
      const cost = spaceIndex + 1;
      for (const tileColor of candidateColors) {
        const haveColor = player.tiles[tileColor] || 0;
        if (haveColor < 1) continue;
        if (tileColor === wildColor) {
          if (haveColor >= cost) {
            legal.push({ starId, spaceIndex, tileColor, cost, minWild: 0, maxWild: 0 });
          }
        } else if (haveColor + wildAvail >= cost) {
          const minWild = Math.max(0, cost - haveColor);
          const maxWild = Math.min(wildAvail, cost - 1);
          legal.push({ starId, spaceIndex, tileColor, cost, minWild, maxWild });
        }
      }
    }
  }
  return legal;
}

function getAzulPlayer(state, playerId) {
  const p = state.players.find((pl) => pl.id === playerId);
  if (!p) throw new Error('ไม่พบผู้เล่นในเกมนี้');
  return p;
}

function advanceAzulDraftTurn(state) {
  if (state.factories.every((f) => f.length === 0) && state.center.length === 0) {
    state.phase = 'place';
    const starterIdx = state.players.findIndex((p) => p.id === state.roundStarterId);
    state.currentTurnIndex = starterIdx >= 0 ? starterIdx : 0;
    for (const p of state.players) p.passed = false;
    addAzulLog(state, `ทุกคนหยิบกระเบื้องครบแล้ว → เข้าสู่ช่วงวางกระเบื้อง รอบที่ ${state.round} (${getAzulCurrentPlayer(state).name} เริ่มก่อน)`);
    return;
  }
  state.currentTurnIndex = (state.currentTurnIndex + 1) % state.players.length;
}

function finalizeAzulGame(state) {
  for (const p of state.players) {
    const starBonuses = [];
    const numberBonuses = [];
    let totalBonus = 0;

    for (const starId of AZUL_STAR_ORDER) {
      if (p.board[starId].every((c) => c !== null)) {
        const pts = AZUL_STAR_BONUSES[starId];
        totalBonus += pts;
        starBonuses.push({ starId, name: AZUL_STAR_NAMES[starId], points: pts });
        adjustAzulScore(state, p, pts, `ต่อเติม${AZUL_STAR_NAMES[starId]}ครบ 6 ช่อง`);
      }
    }

    for (const num of [1, 2, 3, 4]) {
      const idx = num - 1;
      if (AZUL_STAR_ORDER.every((starId) => p.board[starId][idx] !== null)) {
        const pts = AZUL_NUMBER_BONUSES[num];
        totalBonus += pts;
        numberBonuses.push({ number: num, points: pts });
        adjustAzulScore(state, p, pts, `วางครบทุกช่องเลข ${num} (ทั้ง 7 ดาว)`);
      }
    }

    p.endgameBreakdown = { starBonuses, numberBonuses, totalBonus };
  }

  const sorted = [...state.players].sort((a, b) => b.score - a.score);
  const topScore = sorted[0]?.score || 0;
  state.standings = sorted.map((p) => ({
    id: p.id,
    name: p.name,
    color: p.color,
    score: p.score,
    rank: p.score === topScore ? 1 : sorted.findIndex((x) => x.score === p.score) + 1,
    tilesPlaced: AZUL_STAR_ORDER.reduce((sum, sId) => sum + p.board[sId].filter(Boolean).length, 0),
    starsCompleted: p.endgameBreakdown.starBonuses.length,
    numbersCompleted: p.endgameBreakdown.numberBonuses.length,
    endgameBreakdown: p.endgameBreakdown,
  }));
  state.phase = 'gameover';

  const winners = state.standings.filter((s) => s.rank === 1);
  if (winners.length > 1) {
    addAzulLog(state, `จบเกม! เสมอกันที่ ${topScore} คะแนน: ${winners.map((w) => w.name).join(', ')} ครองแชมป์ร่วมกัน!`);
  } else if (winners.length === 1) {
    addAzulLog(state, `จบเกม! ผู้ชนะคือ ${winners[0].name} ด้วยคะแนน ${winners[0].score} คะแนน!`);
  }
}

function advanceAzulPlacementOrRound(state) {
  if (state.pendingBonusPick || state.pendingKeepTiles) return;

  const count = state.players.length;
  for (let offset = 1; offset <= count; offset++) {
    const idx = (state.currentTurnIndex + offset) % count;
    if (!state.players[idx].passed) {
      state.currentTurnIndex = idx;
      return;
    }
  }

  // All players passed this round
  if (state.round >= state.maxRounds) {
    finalizeAzulGame(state);
    return;
  }

  state.round += 1;
  state.wildColor = AZUL_WILD_ORDER[state.round - 1];
  state.phase = 'draft';
  state.firstPlayerTokenInCenter = true;
  state.center = [];
  for (const p of state.players) {
    for (const c of AZUL_COLORS) {
      p.tiles[c] += p.savedTiles[c] || 0;
      p.savedTiles[c] = 0;
    }
    p.passed = false;
    p.hasFirstPlayerToken = false;
  }
  refillSupply(state);
  refillFactories(state);
  const starterIdx = state.players.findIndex((p) => p.id === state.roundStarterId);
  state.currentTurnIndex = starterIdx >= 0 ? starterIdx : 0;
  state.turnOrder = computeAzulTurnOrder(state);
  addAzulLog(
    state,
    `เริ่มรอบที่ ${state.round}/6 — สีตัวแทน (Wild) รอบนี้คือสี${AZUL_COLOR_META[state.wildColor].short} (ลำดับ: ${state.turnOrder.map((id, i) => `${i + 1}.${getAzulPlayer(state, id).name}`).join(' → ')})`
  );
}

function commitPassForPlayer(state, player, keepColors = null) {
  const leftover = sumTileMap(player.tiles);

  if (state.round === state.maxRounds) {
    if (leftover > 0) {
      for (const c of AZUL_COLORS) {
        for (let i = 0; i < (player.tiles[c] || 0); i++) state.tower.push(c);
        player.tiles[c] = 0;
      }
      adjustAzulScore(state, player, -leftover, 'กระเบื้องเหลือจบรอบสุดท้าย (รอบที่ 6)');
    }
    player.passed = true;
    addAzulLog(state, `${player.name} ผ่านรอบที่ ${state.round}${leftover > 0 ? ` (ทิ้งกระเบื้องเหลือ ${leftover} ชิ้น)` : ''}`);
    advanceAzulPlacementOrRound(state);
    return;
  }

  if (leftover <= 4) {
    for (const c of AZUL_COLORS) {
      player.savedTiles[c] = player.tiles[c] || 0;
      player.tiles[c] = 0;
    }
    player.passed = true;
    addAzulLog(
      state,
      `${player.name} ผ่านรอบที่ ${state.round}${leftover > 0 ? ` (เก็บกระเบื้อง ${leftover} ชิ้นไว้ที่มุมกระดาน)` : ''}`
    );
    advanceAzulPlacementOrRound(state);
    return;
  }

  // leftover > 4 in Rounds 1-5: must pick exact 4 tiles to keep in corners
  if (!keepColors || typeof keepColors !== 'object') {
    state.pendingKeepTiles = { playerId: player.id, maxKeep: 4 };
    addAzulLog(state, `${player.name} ผ่านรอบที่ ${state.round} — รอเลือกเก็บกระเบื้อง 4 ชิ้นจาก ${leftover} ชิ้น`);
    return;
  }

  let keptTotal = 0;
  for (const c of AZUL_COLORS) {
    const qty = Number(keepColors[c] || 0);
    if (!Number.isInteger(qty) || qty < 0 || qty > (player.tiles[c] || 0)) {
      throw new Error('จำนวนกระเบื้องที่เลือกเก็บไม่ถูกต้อง');
    }
    keptTotal += qty;
  }
  if (keptTotal !== 4) {
    throw new Error('กรุณาเลือกกระเบื้องเก็บไว้ที่มุมกระดานให้ครบ 4 ชิ้น');
  }

  const excess = leftover - 4;
  for (const c of AZUL_COLORS) {
    const kept = Number(keepColors[c] || 0);
    const discarded = (player.tiles[c] || 0) - kept;
    player.savedTiles[c] = kept;
    player.tiles[c] = 0;
    for (let i = 0; i < discarded; i++) state.tower.push(c);
  }
  adjustAzulScore(state, player, -excess, `ทิ้งกระเบื้องส่วนเกิน ${excess} ชิ้น (เก็บได้สูงสุด 4 ชิ้น)`);
  player.passed = true;
  addAzulLog(state, `${player.name} ผ่านรอบที่ ${state.round} (เก็บ 4 ชิ้น, ทิ้งส่วนเกิน ${excess} ชิ้น)`);
  advanceAzulPlacementOrRound(state);
}

export function createAzulGame(lobbyPlayers, { randomizeOrder = true } = {}) {
  if (!Array.isArray(lobbyPlayers) || lobbyPlayers.length < 2 || lobbyPlayers.length > 4) {
    throw new Error('Azul: Summer Pavilion รองรับผู้เล่น 2–4 คน (กด + เพิ่มบอทได้)');
  }

  const orderedPlayers = randomizeOrder ? shuffle(lobbyPlayers) : [...lobbyPlayers];
  const seatingOrder = orderedPlayers.map((p) => p.id);
  const rawBag = [];
  for (const c of AZUL_COLORS) {
    for (let i = 0; i < 22; i++) rawBag.push(c);
  }

  const state = {
    gameType: 'azul',
    gameInstanceId: `azul_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    round: 1,
    maxRounds: 6,
    wildColor: AZUL_WILD_ORDER[0],
    phase: 'draft',
    bag: shuffle(rawBag),
    tower: [],
    factories: [],
    center: [],
    supply: Array(10).fill(null),
    firstPlayerTokenInCenter: true,
    initialFirstPlayerId: orderedPlayers[0].id,
    roundStarterId: orderedPlayers[0].id,
    seatingOrder,
    turnOrder: [...seatingOrder],
    currentTurnIndex: 0,
    pendingBonusPick: null,
    pendingKeepTiles: null,
    players: orderedPlayers.map((lp) => ({
      id: lp.id,
      name: lp.name,
      color: lp.color,
      isBot: Boolean(lp.isBot),
      score: 5,
      tiles: emptyTileMap(),
      savedTiles: emptyTileMap(),
      board: {
        center: Array(6).fill(null),
        purple: Array(6).fill(null),
        green: Array(6).fill(null),
        orange: Array(6).fill(null),
        yellow: Array(6).fill(null),
        blue: Array(6).fill(null),
        red: Array(6).fill(null),
      },
      claimedFeatures: {},
      passed: false,
      hasFirstPlayerToken: false,
      endgameBreakdown: null,
    })),
    log: [],
    standings: null,
  };

  refillSupply(state);
  refillFactories(state);
  addAzulLog(
    state,
    `🎲 เริ่มเกม Azul: Summer Pavilion! สุ่มผู้เริ่มคนแรก: ${orderedPlayers[0].name} • ลำดับการเล่น (ซ้าย→ขวา): ${state.players.map((p, i) => `${i + 1}.${p.name}`).join(' → ')} • สีตัวแทนรอบที่ 1: ${AZUL_COLOR_META[state.wildColor].short}`
  );
  return state;
}

export function applyAzulAction(state, playerId, action) {
  if (!state || state.phase === 'gameover') throw new Error('เกมจบลงแล้ว');
  const player = getAzulPlayer(state, playerId);

  if (action.type === 'pick_bonus_tile') {
    if (!state.pendingBonusPick || state.pendingBonusPick.playerId !== playerId) {
      throw new Error('ไม่ได้อยู่ในช่วงเลือกกระเบื้องโบนัส');
    }
    const idx = Number(action.supplyIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= 10 || !state.supply[idx]) {
      throw new Error('กรุณาเลือกกระเบื้องโบนัสจากช่องอุปทานที่ยังมีกระเบื้องอยู่');
    }
    const color = state.supply[idx];
    player.tiles[color] += 1;
    state.supply[idx] = drawTilesFromBag(state, 1)[0] || null;
    state.pendingBonusPick.remaining -= 1;
    addAzulLog(state, `🎁 ${player.name} หยิบกระเบื้องโบนัสสี${AZUL_COLOR_META[color].short} จากช่องอุปทาน`);

    if (state.pendingBonusPick.remaining <= 0 || state.supply.every((s) => s === null)) {
      state.pendingBonusPick = null;
      advanceAzulPlacementOrRound(state);
    }
    return state;
  }

  if (action.type === 'keep_tiles') {
    if (!state.pendingKeepTiles || state.pendingKeepTiles.playerId !== playerId) {
      throw new Error('ไม่ได้อยู่ในช่วงเลือกเก็บกระเบื้องไว้ที่มุมกระดาน');
    }
    state.pendingKeepTiles = null;
    commitPassForPlayer(state, player, action.keepColors);
    return state;
  }

  if (state.pendingBonusPick || state.pendingKeepTiles) {
    throw new Error('กรุณาทำรายการโบนัสหรือเลือกเก็บกระเบื้องให้เสร็จก่อน');
  }

  const current = getAzulCurrentPlayer(state);
  if (!current || current.id !== playerId) {
    throw new Error(`ยังไม่ถึงตาของคุณ (ขณะนี้เป็นตาของ ${current?.name || 'ผู้เล่นอื่น'})`);
  }

  if (action.type === 'draft') {
    if (state.phase !== 'draft') throw new Error('ไม่ได้อยู่ในช่วงหยิบกระเบื้อง');
    const source = action.source === 'center' ? 'center' : action.source === 'factory' ? 'factory' : null;
    if (!source) throw new Error('แหล่งกระเบื้องไม่ถูกต้อง');
    const color = action.color;
    if (!AZUL_COLORS.includes(color)) throw new Error('สีกระเบื้องไม่ถูกต้อง');

    let pool;
    let factoryIdx = null;
    if (source === 'factory') {
      factoryIdx = Number(action.factoryIndex);
      if (!Number.isInteger(factoryIdx) || factoryIdx < 0 || factoryIdx >= state.factories.length) {
        throw new Error('หมายเลขจานหยิบกระเบื้องไม่ถูกต้อง');
      }
      pool = state.factories[factoryIdx];
    } else {
      pool = state.center;
    }

    if (!pool || pool.length === 0) throw new Error('แหล่งที่เลือกไม่มีกระเบื้องเหลืออยู่');

    const wild = state.wildColor;
    const hasNonWild = pool.some((c) => c !== wild);
    const taken = [];
    const leftoverPool = [];

    if (color === wild) {
      if (hasNonWild) {
        throw new Error('ไม่สามารถเลือกหยิบสีตัวแทน (Wild) เดี่ยวได้เมื่อยังมีสีอื่นอยู่ — เลือกสีปกติเพื่อรับสีตัวแทนพ่วง 1 ชิ้น');
      }
      let tookOne = false;
      for (const t of pool) {
        if (!tookOne && t === wild) {
          taken.push(t);
          tookOne = true;
        } else {
          leftoverPool.push(t);
        }
      }
      if (!tookOne) throw new Error('ไม่มีกระเบื้องสีตัวแทนในแหล่งที่เลือก');
    } else {
      const colorCount = pool.filter((c) => c === color).length;
      if (colorCount < 1) throw new Error('ไม่มีกระเบื้องสีนี้ในแหล่งที่เลือก');
      let tookWild = false;
      for (const t of pool) {
        if (t === color) {
          taken.push(t);
        } else if (t === wild && !tookWild) {
          taken.push(t);
          tookWild = true;
        } else {
          leftoverPool.push(t);
        }
      }
    }

    if (source === 'factory') {
      state.factories[factoryIdx] = [];
      state.center.push(...leftoverPool);
    } else {
      state.center = leftoverPool;
    }

    for (const t of taken) player.tiles[t] += 1;

    const mainCount = taken.filter((t) => t === color).length;
    const wildPickedCount = color === wild ? 0 : taken.filter((t) => t === wild).length;

    let firstTokenNote = '';
    if (source === 'center' && state.firstPlayerTokenInCenter) {
      state.firstPlayerTokenInCenter = false;
      state.roundStarterId = player.id;
      state.turnOrder = computeAzulTurnOrder(state);
      for (const p of state.players) p.hasFirstPlayerToken = p.id === player.id;
      adjustAzulScore(state, player, -taken.length, `หยิบ ${taken.length} ชิ้นพร้อมโทเคนผู้เล่นคนแรกจากลานกลาง`);
      firstTokenNote = ' + 🥇 ผู้เล่นคนแรก';
    }

    const srcLabel = source === 'factory' ? `จานหยิบที่ ${factoryIdx + 1}` : 'ลานกลาง';
    const wildNote = wildPickedCount > 0 ? ` (+1 ตัวแทน ${AZUL_COLOR_META[wild].short})` : '';
    addAzulLog(
      state,
      `${player.name} หยิบสี${AZUL_COLOR_META[color].short} ${mainCount} ชิ้น${wildNote} จาก${srcLabel}${firstTokenNote}`
    );

    advanceAzulDraftTurn(state);
    return state;
  }

  if (action.type === 'place_tile') {
    if (state.phase !== 'place') throw new Error('ไม่ได้อยู่ในช่วงวางกระเบื้อง');
    if (player.passed) throw new Error('คุณผ่านรอบนี้ไปแล้ว');

    const starId = action.starId;
    const spaceIndex = Number(action.spaceIndex);
    if (!AZUL_STAR_ORDER.includes(starId)) throw new Error('ตำแหน่งดาวไม่ถูกต้อง');
    if (!Number.isInteger(spaceIndex) || spaceIndex < 0 || spaceIndex >= 6) {
      throw new Error('ตำแหน่งช่องดาวไม่ถูกต้อง');
    }
    if (player.board[starId][spaceIndex] !== null) {
      throw new Error('ช่องนี้มีกระเบื้องวางอยู่แล้ว');
    }

    const tileColor = starId === 'center' ? action.tileColor : (action.tileColor || starId);
    if (!AZUL_COLORS.includes(tileColor)) throw new Error('กรุณาเลือกสีกระเบื้องที่จะวาง');
    if (starId !== 'center' && tileColor !== starId) {
      throw new Error('ดาวสีเฉพาะสามารถวางได้เฉพาะกระเบื้องสีเดียวกันเท่านั้น');
    }
    if (starId === 'center' && getAzulCenterColorsPlaced(player.board).has(tileColor)) {
      throw new Error(`ดาวกลางมีกระเบื้องสี${AZUL_COLOR_META[tileColor].short}อยู่แล้ว (ห้ามซ้ำสี)`);
    }

    const cost = spaceIndex + 1;
    const wild = state.wildColor;
    const haveColor = player.tiles[tileColor] || 0;
    const haveWild = player.tiles[wild] || 0;

    if (haveColor < 1) {
      throw new Error(`ต้องมีกระเบื้องสี${AZUL_COLOR_META[tileColor].short}อย่างน้อย 1 ชิ้น (ห้ามใช้สีตัวแทนล้วน)`);
    }

    let minWild = 0;
    let maxWild = 0;
    if (tileColor === wild) {
      if (haveColor < cost) {
        throw new Error(`กระเบื้องสี${AZUL_COLOR_META[tileColor].short}ไม่พอ (ต้องการ ${cost} ชิ้น)`);
      }
    } else {
      if (haveColor + haveWild < cost) {
        throw new Error(`กระเบื้องไม่พอ (ต้องการ ${cost} ชิ้น)`);
      }
      minWild = Math.max(0, cost - haveColor);
      maxWild = Math.min(haveWild, cost - 1);
    }

    const wildUsed =
      action.wildCount === undefined || action.wildCount === null
        ? minWild
        : Number(action.wildCount);
    if (!Number.isInteger(wildUsed) || wildUsed < minWild || wildUsed > maxWild) {
      throw new Error(`จำนวนกระเบื้องตัวแทนต้องอยู่ระหว่าง ${minWild}–${maxWild} ชิ้น`);
    }
    const colorUsed = cost - wildUsed;

    player.tiles[tileColor] -= colorUsed;
    if (wildUsed > 0) player.tiles[wild] -= wildUsed;
    player.board[starId][spaceIndex] = tileColor;

    // 1 tile placed on board, remaining cost - 1 tiles go to the tower
    for (let i = 0; i < colorUsed - 1; i++) state.tower.push(tileColor);
    for (let i = 0; i < wildUsed; i++) state.tower.push(wild);

    const pts = getAzulConnectedScore(player.board, starId, spaceIndex);
    adjustAzulScore(
      state,
      player,
      pts,
      `วางกระเบื้อง${AZUL_COLOR_META[tileColor].short} บน${AZUL_STAR_NAMES[starId]} ช่อง ${cost}`
    );

    // Check newly surrounded features (pillars, statues, windows)
    const newlyClaimed = [];
    let totalBonus = 0;
    for (const feat of AZUL_BOARD_LAYOUT.features) {
      if (player.claimedFeatures[feat.id]) continue;
      if (feat.spaces.every(([sId, spIdx]) => player.board[sId][spIdx] !== null)) {
        player.claimedFeatures[feat.id] = true;
        newlyClaimed.push({ id: feat.id, name: feat.name, kind: feat.kind, reward: feat.reward });
        totalBonus += feat.reward;
      }
    }

    const payText =
      wildUsed > 0
        ? ` (ใช้ ${AZUL_COLOR_META[tileColor].short} ${colorUsed} + ตัวแทน ${wildUsed})`
        : cost > 1
          ? ` (ใช้ ${cost} ชิ้น)`
          : '';
    const bonusNames = newlyClaimed.map((f) => `${f.name} +${f.reward}`).join(', ');
    addAzulLog(
      state,
      `${player.name} วางสี${AZUL_COLOR_META[tileColor].short} บน${AZUL_STAR_NAMES[starId]} เลข ${cost}${payText}${bonusNames ? ` • โบนัส ${bonusNames}` : ''}`
    );

    const availSupply = state.supply.filter(Boolean).length;
    if (totalBonus > 0 && availSupply > 0) {
      state.pendingBonusPick = {
        playerId: player.id,
        remaining: totalBonus,
        claimed: newlyClaimed,
      };
      return state;
    }

    advanceAzulPlacementOrRound(state);
    return state;
  }

  if (action.type === 'pass') {
    if (state.phase !== 'place') throw new Error('สามารถผ่านได้เฉพาะช่วงวางกระเบื้อง');
    if (player.passed) throw new Error('คุณผ่านรอบนี้ไปแล้ว');
    commitPassForPlayer(state, player, action.keepColors || null);
    return state;
  }

  throw new Error('คำสั่งเกม Azul ไม่ถูกต้อง');
}

export function sanitizeAzulStateForPlayer(state, _viewerPlayerId) {
  return {
    gameType: 'azul',
    gameInstanceId: state.gameInstanceId || null,
    round: state.round,
    maxRounds: state.maxRounds,
    wildColor: state.wildColor,
    phase: state.phase,
    bagCount: state.bag.length,
    towerCount: state.tower.length,
    factories: state.factories,
    center: state.center,
    supply: state.supply,
    firstPlayerTokenInCenter: state.firstPlayerTokenInCenter,
    initialFirstPlayerId: state.initialFirstPlayerId || state.players[0]?.id || null,
    roundStarterId: state.roundStarterId,
    seatingOrder: state.seatingOrder || state.players.map((p) => p.id),
    turnOrder: computeAzulTurnOrder(state),
    currentTurnIndex: state.currentTurnIndex,
    currentTurnPlayerId: getAzulCurrentPlayer(state)?.id || null,
    pendingBonusPick: state.pendingBonusPick,
    pendingKeepTiles: state.pendingKeepTiles,
    players: state.players,
    log: state.log,
    standings: state.standings,
  };
}

export function computeAzulBotAction(state, playerId) {
  if (!state || state.phase === 'gameover') return null;
  const player = getAzulPlayer(state, playerId);

  if (state.pendingBonusPick) {
    if (state.pendingBonusPick.playerId !== playerId) return null;
    let bestIdx = -1;
    let bestScore = -1e9;
    const centerUsed = getAzulCenterColorsPlaced(player.board);
    for (let i = 0; i < state.supply.length; i++) {
      const c = state.supply[i];
      if (!c) continue;
      let val = c === state.wildColor ? 6 : 2;
      const openInStar = player.board[c].filter((x) => x === null).length;
      if (openInStar > 0) val += (player.tiles[c] || 0) >= 1 ? 3 : 2;
      if (!centerUsed.has(c)) val += 1.5;
      if (val > bestScore) {
        bestScore = val;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) return null;
    return { type: 'pick_bonus_tile', supplyIndex: bestIdx };
  }

  if (state.pendingKeepTiles) {
    if (state.pendingKeepTiles.playerId !== playerId) return null;
    const nextWild = state.round < state.maxRounds ? AZUL_WILD_ORDER[state.round] : null;
    const pool = [];
    for (const c of AZUL_COLORS) {
      const count = player.tiles[c] || 0;
      for (let i = 0; i < count; i++) {
        const starOpen = player.board[c].filter((x) => x === null).length;
        const pri = (c === nextWild ? 5 : 0) + (starOpen > 0 ? 2 : 0) + count * 0.25;
        pool.push({ c, pri });
      }
    }
    pool.sort((a, b) => b.pri - a.pri);
    const keepColors = emptyTileMap();
    for (const item of pool.slice(0, 4)) keepColors[item.c] += 1;
    return { type: 'keep_tiles', keepColors };
  }

  const active = getAzulCurrentPlayer(state);
  if (!active || active.id !== playerId) return null;

  if (state.phase === 'draft') {
    const wild = state.wildColor;
    let bestMove = null;
    let bestValue = -1e9;

    const evalPool = (pool, source, factoryIndex = undefined) => {
      if (!pool || pool.length === 0) return;
      const hasNonWild = pool.some((c) => c !== wild);
      const presentColors = [...new Set(pool)];
      for (const color of presentColors) {
        if (color === wild && hasNonWild) continue;
        const colorCnt = color === wild ? 1 : pool.filter((c) => c === color).length;
        const wildBonus = color !== wild && pool.includes(wild) ? 1 : 0;
        const penalty = source === 'center' && state.firstPlayerTokenInCenter ? colorCnt + wildBonus : 0;
        const openSlots = player.board[color].filter((x) => x === null).length;
        const curQty = player.tiles[color] || 0;
        const synergy = openSlots > 0 ? Math.min(openSlots, curQty + colorCnt) * 1.4 : 0.4;
        const value = colorCnt * 2.2 + wildBonus * 3.0 + synergy - penalty * 1.15;
        if (value > bestValue) {
          bestValue = value;
          bestMove =
            source === 'factory'
              ? { type: 'draft', source: 'factory', factoryIndex, color }
              : { type: 'draft', source: 'center', color };
        }
      }
    };

    state.factories.forEach((f, idx) => evalPool(f, 'factory', idx));
    evalPool(state.center, 'center');
    return bestMove;
  }

  if (state.phase === 'place') {
    if (player.passed) return null;
    const legal = getAzulLegalPlacements(state, player);
    if (legal.length === 0) return { type: 'pass' };

    let bestPlacement = null;
    let bestScore = -1e9;
    const roundsLeft = state.maxRounds - state.round + 1;

    for (const move of legal) {
      const simBoard = structuredClone(player.board);
      simBoard[move.starId][move.spaceIndex] = move.tileColor;
      const immediate = getAzulConnectedScore(simBoard, move.starId, move.spaceIndex);

      let featurePts = 0;
      for (const feat of AZUL_BOARD_LAYOUT.features) {
        if (player.claimedFeatures[feat.id]) continue;
        const touches = feat.spaces.some(([sId, spIdx]) => sId === move.starId && spIdx === move.spaceIndex);
        if (!touches) continue;
        const filled = feat.spaces.filter(([sId, spIdx]) => simBoard[sId][spIdx] !== null).length;
        if (filled === feat.spaces.length) featurePts += feat.reward * 2.8;
        else featurePts += (filled / feat.spaces.length) * feat.reward * 0.5;
      }

      const starFilledCount = simBoard[move.starId].filter(Boolean).length;
      const starBonusWeight = (starFilledCount / 6) * (AZUL_STAR_BONUSES[move.starId] * 0.35);
      const numFilledCount =
        move.spaceIndex < 4
          ? AZUL_STAR_ORDER.filter((sId) => simBoard[sId][move.spaceIndex] !== null).length
          : 0;
      const numWeight =
        move.spaceIndex < 4
          ? (numFilledCount / 7) * (AZUL_NUMBER_BONUSES[move.spaceIndex + 1] * 0.3)
          : 0;
      const wildSaved = move.maxWild - move.minWild; // preferring minWild preserves wilds unless roundsLeft === 1
      const totalVal =
        immediate * 2.1 +
        featurePts +
        starBonusWeight +
        numWeight +
        (roundsLeft === 1 ? move.cost * 0.8 : 0) +
        wildSaved * 0.15 -
        move.minWild * 0.4;

      if (totalVal > bestScore) {
        bestScore = totalVal;
        bestPlacement = move;
      }
    }

    if (!bestPlacement) return { type: 'pass' };
    return {
      type: 'place_tile',
      starId: bestPlacement.starId,
      spaceIndex: bestPlacement.spaceIndex,
      tileColor: bestPlacement.tileColor,
      wildCount: bestPlacement.minWild,
    };
  }

  return null;
}
