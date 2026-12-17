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

export const AZUL_BOT_DIFFICULTIES = {
  easy: {
    id: 'easy',
    name: 'ง่าย',
    nameZh: '简单',
    badge: '🌱',
    desc: 'เล่นสบายๆ ไม่คำนวณล่วงหน้า เหมาะสำหรับมือใหม่ฝึกหัด',
    descZh: '轻松休闲，不做深度规划，适合新手练习',
  },
  normal: {
    id: 'normal',
    name: 'ปกติ',
    nameZh: '普通',
    badge: '⚖️',
    desc: 'เล่นตามแผนพื้นฐาน สมดุล สนุกกำลังดี',
    descZh: '均衡的基础策略，节奏舒适',
  },
  hard: {
    id: 'hard',
    name: 'ยาก',
    nameZh: '困难',
    badge: '🔥',
    desc: 'วางแผนวางกระเบื้องหลายจังหวะ เก็บโบนัสเสา/รูปปั้น/หน้าต่างแม่นยำ',
    descZh: '多步连招规划，精准抢占柱子/雕像/窗户奖励',
  },
  master: {
    id: 'master',
    name: 'เซียน',
    nameZh: '大师',
    badge: '👑',
    desc: 'คำนวณคอมโบทั้งรอบ บริหารโจ๊กเกอร์ เก็บดาวเต็ม และอ่านเกมตัดสีคู่แข่ง',
    descZh: '全局连招推演、精准百搭分配、星芒冲分与针对性卡色',
  },
};

export const AZUL_BOT_DIFFICULTY_ORDER = ['easy', 'normal', 'hard', 'master'];

export function normalizeAzulBotDifficulty(raw, fallback = 'hard') {
  const key = String(raw || '').trim().toLowerCase();
  if (AZUL_BOT_DIFFICULTIES[key]) return key;
  return AZUL_BOT_DIFFICULTIES[fallback] ? fallback : 'hard';
}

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

export function createAzulGame(lobbyPlayers, { randomizeOrder = true, botDifficulty = 'hard' } = {}) {
  if (!Array.isArray(lobbyPlayers) || lobbyPlayers.length < 2 || lobbyPlayers.length > 4) {
    throw new Error('Azul: Summer Pavilion รองรับผู้เล่น 2–4 คน (กด + เพิ่มบอทได้)');
  }

  const roomBotDifficulty = normalizeAzulBotDifficulty(botDifficulty, 'hard');
  const orderedPlayers = randomizeOrder ? shuffle(lobbyPlayers) : [...lobbyPlayers];
  const seatingOrder = orderedPlayers.map((p) => p.id);
  const rawBag = [];
  for (const c of AZUL_COLORS) {
    for (let i = 0; i < 22; i++) rawBag.push(c);
  }

  const state = {
    gameType: 'azul',
    gameInstanceId: `azul_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    botDifficulty: roomBotDifficulty,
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
      botDifficulty: lp.isBot ? normalizeAzulBotDifficulty(lp.botDifficulty || roomBotDifficulty, roomBotDifficulty) : null,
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
    botDifficulty: normalizeAzulBotDifficulty(state.botDifficulty, 'hard'),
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

// ============================================================================
// Multi-Difficulty Azul: Summer Pavilion Bot AI (easy / normal / hard / master)
// ============================================================================

const FEATURES_BY_SPACE = (() => {
  const map = new Map();
  for (const feat of AZUL_BOARD_LAYOUT.features) {
    for (const [sId, spIdx] of feat.spaces) {
      const key = `${sId}:${spIdx}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(feat);
    }
  }
  return map;
})();

function cloneAzulBoardFast(board) {
  return {
    center: [...board.center],
    purple: [...board.purple],
    green: [...board.green],
    orange: [...board.orange],
    yellow: [...board.yellow],
    blue: [...board.blue],
    red: [...board.red],
  };
}

function cloneTileMapFast(tiles) {
  return {
    purple: tiles.purple || 0,
    green: tiles.green || 0,
    orange: tiles.orange || 0,
    yellow: tiles.yellow || 0,
    blue: tiles.blue || 0,
    red: tiles.red || 0,
  };
}

function countSupplyMap(supply) {
  const counts = emptyTileMap();
  for (const c of supply || []) {
    if (c && counts[c] !== undefined) counts[c] += 1;
  }
  return counts;
}

function getBoardSignature(board, tiles) {
  let sig = '';
  for (const sId of AZUL_STAR_ORDER) {
    const ring = board[sId];
    for (let i = 0; i < 6; i++) sig += ring[i] ? ring[i][0] : '.';
  }
  sig += '|';
  for (const c of AZUL_COLORS) sig += `${tiles[c] || 0},`;
  return sig;
}

function getLegalPlacementsFromRaw(board, tiles, wildColor) {
  const wildAvail = tiles[wildColor] || 0;
  const centerUsed = getAzulCenterColorsPlaced(board);
  const legal = [];

  for (const starId of AZUL_STAR_ORDER) {
    const ring = board[starId];
    const candidateColors =
      starId === 'center'
        ? AZUL_COLORS.filter((c) => !centerUsed.has(c))
        : [starId];

    for (let spaceIndex = 0; spaceIndex < 6; spaceIndex++) {
      if (ring[spaceIndex] !== null) continue;
      const cost = spaceIndex + 1;
      for (const tileColor of candidateColors) {
        const haveColor = tiles[tileColor] || 0;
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

function evaluateAzulBoardPosition(board, claimedFeatures, round, maxRounds, isMaster = true) {
  const roundsLeft = Math.max(0, maxRounds - round);
  let val = 0;

  // 1. Star completion bonuses (exact on completion, non-linear feasible progress earlier)
  for (const starId of AZUL_STAR_ORDER) {
    const ring = board[starId];
    const bonus = AZUL_STAR_BONUSES[starId];
    let filled = 0;
    let remCost = 0;
    let highPlaced = 0;
    let adjacentPairs = 0;
    for (let i = 0; i < 6; i++) {
      if (ring[i] !== null) {
        filled += 1;
        if (i >= 3) highPlaced += 1;
        if (ring[(i + 1) % 6] !== null) adjacentPairs += 1;
      } else {
        remCost += i + 1;
      }
    }

    if (filled === 6) {
      val += bonus;
    } else if (roundsLeft > 0 && filled > 0) {
      const budget = roundsLeft * (isMaster ? 10.5 : 8.5) + 3;
      const feasibility = remCost <= budget ? 1 : Math.max(0.08, budget / (remCost * 1.35));
      const frac = filled / 6;
      // Strongly prefer concentrating on 2-3 high-value stars rather than scattering 1 tile everywhere
      val += bonus * Math.pow(frac, 2.05) * (isMaster ? 0.82 : 0.7) * feasibility;
      if (filled >= 3 && highPlaced >= 1) val += highPlaced * (isMaster ? 0.85 : 0.4) * feasibility;
      // Contiguous petals set up big 3-6pt chain scores later
      val += adjacentPairs * (isMaster ? 0.55 : 0.25);
    }
  }

  // 2. Number set bonuses (all 7 stars for 1s=+4, 2s=+8, 3s=+12, 4s=+16)
  for (let idx = 0; idx < 4; idx++) {
    const num = idx + 1;
    const bonus = AZUL_NUMBER_BONUSES[num];
    let filled = 0;
    for (const starId of AZUL_STAR_ORDER) {
      if (board[starId][idx] !== null) filled += 1;
    }
    if (filled === 7) {
      val += bonus;
    } else if (roundsLeft > 0 && filled >= 2) {
      const missingCost = (7 - filled) * num;
      const budget = roundsLeft * 8.5 + 2;
      const feasibility = missingCost <= budget ? 1 : Math.max(0.06, budget / (missingCost * 1.5));
      const frac = filled / 7;
      val += bonus * Math.pow(frac, 2.35) * (isMaster ? 0.78 : 0.62) * feasibility;
    }
  }

  // 3. Almost-complete bonus features (Pillars +1, Statues +2, Windows +3)
  if (roundsLeft > 0) {
    const roundScale = roundsLeft >= 2 ? 1 : 0.68;
    for (const feat of AZUL_BOARD_LAYOUT.features) {
      if (claimedFeatures[feat.id]) continue;
      let filled = 0;
      for (const [sId, spIdx] of feat.spaces) {
        if (board[sId][spIdx] !== null) filled += 1;
      }
      if (filled === 0) continue;
      const missing = feat.spaces.length - filled;
      if (feat.kind === 'window' && missing === 1) {
        val += (isMaster ? 3.8 : 2.8) * roundScale;
      } else if (feat.kind === 'statue') {
        if (missing === 1) val += (isMaster ? 2.5 : 1.9) * roundScale;
        else if (missing === 2) val += 0.55 * roundScale;
      } else if (feat.kind === 'pillar') {
        if (missing === 1) val += (isMaster ? 1.35 : 1.0) * roundScale;
        else if (missing === 2) val += 0.28 * roundScale;
      }
    }
  }

  return val;
}

function scoreKeptFourSubset(kept, board, round, maxRounds) {
  if (round >= maxRounds) return 0;
  const nextWild = AZUL_WILD_ORDER[round];
  const centerUsed = getAzulCenterColorsPlaced(board);
  const wildKept = kept[nextWild] || 0;
  let score = 0;

  for (const c of AZUL_COLORS) {
    const qty = kept[c] || 0;
    if (qty <= 0) continue;
    if (c === nextWild) {
      // Next round's wild tiles are gold!
      score += qty * 2.85;
      continue;
    }

    const ring = board[c];
    let filled = 0;
    let openCostSum = 0;
    let minOpenCost = 99;
    let windowHalf = false;
    for (let i = 0; i < 6; i++) {
      if (ring[i] !== null) filled += 1;
      else {
        openCostSum += i + 1;
        if (i + 1 < minOpenCost) minOpenCost = i + 1;
      }
    }
    if ((ring[4] !== null) !== (ring[5] !== null)) windowHalf = true;
    const canCenter = !centerUsed.has(c) && board.center.some((x) => x === null);

    if (filled === 6 && !canCenter) {
      // Completely dead color next round
      score -= qty * 0.65;
      continue;
    }

    // Useful color
    const usable = Math.min(qty, openCostSum + (canCenter ? 6 : 0));
    const excess = qty - usable;
    const starFocus = filled >= 4 ? 1.05 : filled >= 2 ? 0.55 : 0.2;
    const bonusFactor = (AZUL_STAR_BONUSES[c] - 12) * 0.06;
    score += usable * (1.2 + starFocus + bonusFactor);
    if (windowHalf && usable >= 2) score += 0.85;
    if (usable + wildKept >= minOpenCost && minOpenCost <= 6) score += 0.7;
    if (canCenter && filled === 6) score += 0.5;
    if (excess > 0) score -= excess * 0.5;
  }
  return score;
}

function evaluateBestKeepOutcome(tiles, board, round, maxRounds) {
  const total = sumTileMap(tiles);
  if (round >= maxRounds) {
    return { value: -total, keepColors: emptyTileMap() };
  }
  if (total === 0) {
    return { value: 0, keepColors: emptyTileMap() };
  }
  if (total <= 4) {
    return {
      value: scoreKeptFourSubset(tiles, board, round, maxRounds),
      keepColors: cloneTileMapFast(tiles),
    };
  }

  const penalty = -(total - 4);
  const avail = AZUL_COLORS.map((c) => tiles[c] || 0);
  let bestSubVal = -1e9;
  let bestKeep = null;
  const cur = [0, 0, 0, 0, 0, 0];

  function dfs(idx, rem) {
    if (rem === 0) {
      const kept = {
        purple: cur[0],
        green: cur[1],
        orange: cur[2],
        yellow: cur[3],
        blue: cur[4],
        red: cur[5],
      };
      const v = scoreKeptFourSubset(kept, board, round, maxRounds);
      if (v > bestSubVal) {
        bestSubVal = v;
        bestKeep = kept;
      }
      return;
    }
    if (idx === 6) return;
    // Prune if remaining available tiles cannot sum to rem
    let tailAvail = 0;
    for (let j = idx; j < 6; j++) tailAvail += avail[j];
    if (tailAvail < rem) return;

    const maxTake = Math.min(avail[idx], rem);
    for (let take = maxTake; take >= 0; take--) {
      cur[idx] = take;
      dfs(idx + 1, rem - take);
    }
    cur[idx] = 0;
  }

  dfs(0, 4);
  return {
    value: penalty + (bestSubVal > -1e8 ? bestSubVal : 0),
    keepColors: bestKeep || emptyTileMap(),
  };
}

function pickBestSimulatedBonusColor(supplyCounts, board, claimedFeatures, tiles, wildColor, round, maxRounds) {
  const nextWild = round < maxRounds ? AZUL_WILD_ORDER[round] : null;
  const centerUsed = getAzulCenterColorsPlaced(board);
  const wildAvail = tiles[wildColor] || 0;
  let bestColor = null;
  let bestScore = -1e9;

  for (const c of AZUL_COLORS) {
    if ((supplyCounts[c] || 0) <= 0) continue;
    let val = 0;
    const have = tiles[c] || 0;
    const ring = board[c];
    let filled = 0;
    let unlocksSpace = 0;
    let completesStar = false;
    let completesFeature = 0;

    for (let i = 0; i < 6; i++) {
      if (ring[i] !== null) {
        filled += 1;
      } else {
        const cost = i + 1;
        const canBefore = c === wildColor ? have >= cost : have >= 1 && have + wildAvail >= cost;
        const canAfter = c === wildColor ? have + 1 >= cost : have + 1 >= 1 && have + 1 + wildAvail >= cost;
        if (!canBefore && canAfter) {
          unlocksSpace = Math.max(unlocksSpace, cost);
          const feats = FEATURES_BY_SPACE.get(`${c}:${i}`) || [];
          for (const f of feats) {
            if (claimedFeatures[f.id]) continue;
            const fFilled = f.spaces.filter(([sId, spIdx]) => board[sId][spIdx] !== null).length;
            if (fFilled + 1 === f.spaces.length) completesFeature = Math.max(completesFeature, f.reward);
          }
          if (filled === 5) completesStar = true;
        }
      }
    }

    if (c === wildColor) {
      val += 5.8;
      // Extra if wild unlocks a placement on another color we hold
      for (const oc of AZUL_COLORS) {
        if (oc === wildColor || (tiles[oc] || 0) < 1) continue;
        const oRing = board[oc];
        for (let i = 0; i < 6; i++) {
          if (oRing[i] !== null) continue;
          const cost = i + 1;
          if ((tiles[oc] || 0) + wildAvail === cost - 1) {
            val += 2.6 + (oRing.filter(Boolean).length >= 4 ? 2.5 : 0);
            break;
          }
        }
      }
    } else {
      val += 1.2;
      if (unlocksSpace > 0) val += 3.2 + unlocksSpace * 0.45;
      if (completesStar) val += AZUL_STAR_BONUSES[c] * 0.35;
      if (completesFeature > 0) val += completesFeature * 2.2;
      if (filled < 6) val += (filled / 6) * 2.5 + (AZUL_STAR_BONUSES[c] - 12) * 0.14;
      if (!centerUsed.has(c)) val += have === 0 ? 1.8 : 0.7;
      if (c === nextWild && round < maxRounds) val += 2.4;
      if (filled === 6 && centerUsed.has(c)) val -= 2.5;
    }

    if (val > bestScore) {
      bestScore = val;
      bestColor = c;
    }
  }
  return bestColor;
}

function planBestPlacementRound(state, player, { beamWidth = 14, maxDepth = 6, allowWildSplits = true, isMaster = true } = {}) {
  const wildColor = state.wildColor;
  const nextWild = state.round < state.maxRounds ? AZUL_WILD_ORDER[state.round] : null;
  const initBoard = cloneAzulBoardFast(player.board);
  const initClaimed = { ...(player.claimedFeatures || {}) };
  const initTiles = cloneTileMapFast(player.tiles);
  const initSupply = countSupplyMap(state.supply);

  const evalTerminal = (node) => {
    const keepRes = evaluateBestKeepOutcome(node.tiles, node.board, state.round, state.maxRounds);
    const boardVal = evaluateAzulBoardPosition(node.board, node.claimed, state.round, state.maxRounds, isMaster);
    return node.gScore + keepRes.value + boardVal;
  };

  const root = {
    board: initBoard,
    claimed: initClaimed,
    tiles: initTiles,
    supply: initSupply,
    gScore: 0,
    firstAction: null,
    depth: 0,
  };

  let bestTotalValue = evalTerminal(root);
  let bestFirstAction = null; // null => pass

  let frontier = [root];

  for (let depth = 0; depth < maxDepth && frontier.length > 0; depth++) {
    const nextMap = new Map();

    for (const node of frontier) {
      const legal = getLegalPlacementsFromRaw(node.board, node.tiles, wildColor);
      if (legal.length === 0) continue;

      const centerUsed = getAzulCenterColorsPlaced(node.board);

      for (const mv of legal) {
        const wildChoices = [mv.minWild];
        if (allowWildSplits && mv.maxWild > mv.minWild) {
          const haveColor = node.tiles[mv.tileColor] || 0;
          // Option A: leave 1 of tileColor in hand if tileColor can also be placed on another space/center
          const neededWildToKeepOne = mv.cost - (haveColor - 1);
          if (neededWildToKeepOne > mv.minWild && neededWildToKeepOne <= mv.maxWild) {
            const hasAnotherUse =
              (mv.starId === 'center' && node.board[mv.tileColor].some((x) => x === null)) ||
              (mv.starId !== 'center' &&
                (!centerUsed.has(mv.tileColor) ||
                  node.board[mv.tileColor].filter((x) => x === null).length >= 2));
            if (hasAnotherUse) wildChoices.push(neededWildToKeepOne);
          }
          // Option B: spend maxWild to preserve nextWild color (or dump excess current wilds)
          if (
            !wildChoices.includes(mv.maxWild) &&
            (mv.tileColor === nextWild || (node.tiles[wildColor] || 0) >= 3 || state.round === state.maxRounds)
          ) {
            wildChoices.push(mv.maxWild);
          }
        }

        for (const wildUsed of wildChoices) {
          const colorUsed = mv.cost - wildUsed;
          const nextBoard = cloneAzulBoardFast(node.board);
          nextBoard[mv.starId][mv.spaceIndex] = mv.tileColor;

          const nextTiles = cloneTileMapFast(node.tiles);
          nextTiles[mv.tileColor] -= colorUsed;
          if (wildUsed > 0) nextTiles[wildColor] -= wildUsed;

          const immediatePts = getAzulConnectedScore(nextBoard, mv.starId, mv.spaceIndex);

          let nextClaimed = node.claimed;
          let nextSupply = node.supply;
          let bonusCount = 0;
          const touchingFeats = FEATURES_BY_SPACE.get(`${mv.starId}:${mv.spaceIndex}`);
          if (touchingFeats) {
            for (const feat of touchingFeats) {
              if (nextClaimed[feat.id]) continue;
              let done = true;
              for (const [sId, spIdx] of feat.spaces) {
                if (nextBoard[sId][spIdx] === null) {
                  done = false;
                  break;
                }
              }
              if (done) {
                if (nextClaimed === node.claimed) nextClaimed = { ...node.claimed };
                nextClaimed[feat.id] = true;
                bonusCount += feat.reward;
              }
            }
          }

          if (bonusCount > 0) {
            nextSupply = cloneTileMapFast(node.supply);
            for (let b = 0; b < bonusCount; b++) {
              const picked = pickBestSimulatedBonusColor(
                nextSupply,
                nextBoard,
                nextClaimed,
                nextTiles,
                wildColor,
                state.round,
                state.maxRounds
              );
              if (!picked) break;
              nextTiles[picked] += 1;
              nextSupply[picked] -= 1;
            }
          }

          const firstAction = node.firstAction || {
            type: 'place_tile',
            starId: mv.starId,
            spaceIndex: mv.spaceIndex,
            tileColor: mv.tileColor,
            wildCount: wildUsed,
          };

          const child = {
            board: nextBoard,
            claimed: nextClaimed,
            tiles: nextTiles,
            supply: nextSupply,
            gScore: node.gScore + immediatePts,
            firstAction,
            depth: depth + 1,
          };

          const totalVal = evalTerminal(child);
          if (totalVal > bestTotalValue + 1e-6) {
            bestTotalValue = totalVal;
            bestFirstAction = firstAction;
          }

          // Beam ranking favors states with high current score + remaining playable tiles + board potential
          const tilesLeft = sumTileMap(nextTiles);
          const beamScore = totalVal + (tilesLeft > 0 ? Math.min(tilesLeft, 8) * 0.25 : 0);
          const sig = getBoardSignature(nextBoard, nextTiles);
          const existing = nextMap.get(sig);
          if (!existing || beamScore > existing.beamScore) {
            nextMap.set(sig, { child, beamScore });
          }
        }
      }
    }

    if (nextMap.size === 0) break;
    frontier = [...nextMap.values()]
      .sort((a, b) => b.beamScore - a.beamScore)
      .slice(0, beamWidth)
      .map((x) => x.child);
  }

  return { bestTotalValue, firstAction: bestFirstAction };
}

function computeOpponentColorUrgency(state, selfId) {
  const wild = state.wildColor;
  const urgency = emptyTileMap();
  const opps = state.players.filter((p) => p.id !== selfId);
  if (opps.length === 0) return urgency;
  const scale = 1 / Math.max(1, opps.length);

  for (const opp of opps) {
    const oppWild = opp.tiles[wild] || 0;
    const centerUsed = getAzulCenterColorsPlaced(opp.board);

    for (const c of AZUL_COLORS) {
      const ring = opp.board[c];
      let filled = 0;
      let remCost = 0;
      for (let i = 0; i < 6; i++) {
        if (ring[i] !== null) filled += 1;
        else remCost += i + 1;
      }
      let u = 0;
      if (filled === 5) {
        u += AZUL_STAR_BONUSES[c] * 0.22;
      } else if (filled === 4) {
        u += AZUL_STAR_BONUSES[c] * 0.1;
      } else if (filled < 6) {
        u += 0.35;
      }
      // Window 1/2 completion threat
      if ((ring[4] !== null) !== (ring[5] !== null)) {
        u += 2.2;
      }
      // Already holding tiles of color c towards an open space
      const oppHave = opp.tiles[c] || 0;
      if (filled < 6 && oppHave > 0 && oppHave + oppWild < remCost) {
        u += Math.min(oppHave, 3) * 0.45;
      }
      if (!centerUsed.has(c)) u += 0.3;
      if (c === wild) u += 2.4;

      urgency[c] += u * scale;
    }
  }
  return urgency;
}

function computeAzulBotActionEasy(state, player) {
  if (state.pendingBonusPick) {
    if (state.pendingBonusPick.playerId !== player.id) return null;
    const validIdx = [];
    for (let i = 0; i < state.supply.length; i++) {
      if (state.supply[i]) validIdx.push(i);
    }
    if (validIdx.length === 0) return null;
    // Prefer open star loosely with random choice
    let bestIdx = validIdx[0];
    let bestVal = -1e9;
    for (const i of validIdx) {
      const c = state.supply[i];
      const open = player.board[c].some((x) => x === null) ? 1.5 : 0;
      const val = open + (c === state.wildColor ? 1.2 : 0) + Math.random() * 4.0;
      if (val > bestVal) {
        bestVal = val;
        bestIdx = i;
      }
    }
    return { type: 'pick_bonus_tile', supplyIndex: bestIdx };
  }

  if (state.pendingKeepTiles) {
    if (state.pendingKeepTiles.playerId !== player.id) return null;
    const pool = [];
    for (const c of AZUL_COLORS) {
      const cnt = player.tiles[c] || 0;
      for (let i = 0; i < cnt; i++) pool.push({ c, pri: Math.random() * 3 });
    }
    pool.sort((a, b) => b.pri - a.pri);
    const keepColors = emptyTileMap();
    for (const item of pool.slice(0, 4)) keepColors[item.c] += 1;
    return { type: 'keep_tiles', keepColors };
  }

  const active = getAzulCurrentPlayer(state);
  if (!active || active.id !== player.id) return null;

  if (state.phase === 'draft') {
    const wild = state.wildColor;
    const moves = [];
    const collect = (pool, source, factoryIndex = undefined) => {
      if (!pool || pool.length === 0) return;
      const hasNonWild = pool.some((c) => c !== wild);
      for (const color of new Set(pool)) {
        if (color === wild && hasNonWild) continue;
        const cnt = color === wild ? 1 : pool.filter((c) => c === color).length;
        const pen = source === 'center' && state.firstPlayerTokenInCenter ? cnt : 0;
        const score = cnt * 1.1 - pen * 0.6 + Math.random() * 4.5;
        moves.push({
          score,
          action:
            source === 'factory'
              ? { type: 'draft', source: 'factory', factoryIndex, color }
              : { type: 'draft', source: 'center', color },
        });
      }
    };
    state.factories.forEach((f, idx) => collect(f, 'factory', idx));
    collect(state.center, 'center');
    if (moves.length === 0) return null;
    moves.sort((a, b) => b.score - a.score);
    return moves[0].action;
  }

  if (state.phase === 'place') {
    if (player.passed) return null;
    const legal = getAzulLegalPlacements(state, player);
    if (legal.length === 0) return { type: 'pass' };
    let best = legal[0];
    let bestVal = -1e9;
    for (const mv of legal) {
      const sim = cloneAzulBoardFast(player.board);
      sim[mv.starId][mv.spaceIndex] = mv.tileColor;
      const pts = getAzulConnectedScore(sim, mv.starId, mv.spaceIndex);
      const val = pts + Math.random() * 4.2;
      if (val > bestVal) {
        bestVal = val;
        best = mv;
      }
    }
    return {
      type: 'place_tile',
      starId: best.starId,
      spaceIndex: best.spaceIndex,
      tileColor: best.tileColor,
      wildCount: best.minWild,
    };
  }
  return null;
}

function computeAzulBotActionNormal(state, player) {
  if (state.pendingBonusPick) {
    if (state.pendingBonusPick.playerId !== player.id) return null;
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
    if (state.pendingKeepTiles.playerId !== player.id) return null;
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
  if (!active || active.id !== player.id) return null;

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
      const simBoard = cloneAzulBoardFast(player.board);
      simBoard[move.starId][move.spaceIndex] = move.tileColor;
      const immediate = getAzulConnectedScore(simBoard, move.starId, move.spaceIndex);

      let featurePts = 0;
      const touchingFeats = FEATURES_BY_SPACE.get(`${move.starId}:${move.spaceIndex}`) || [];
      for (const feat of touchingFeats) {
        if (player.claimedFeatures[feat.id]) continue;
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
      const wildSaved = move.maxWild - move.minWild;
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

function computeAzulBotActionAdvanced(state, player, difficulty) {
  const isMaster = difficulty === 'master';
  const wild = state.wildColor;
  const nextWild = state.round < state.maxRounds ? AZUL_WILD_ORDER[state.round] : null;

  // 1. Bonus tile pick from Supply: simulate each distinct supply color through the placement planner!
  if (state.pendingBonusPick) {
    if (state.pendingBonusPick.playerId !== player.id) return null;
    const seenColors = new Map(); // color -> first supplyIndex
    const supplyCounts = emptyTileMap();
    for (let i = 0; i < state.supply.length; i++) {
      const c = state.supply[i];
      if (!c) continue;
      supplyCounts[c] += 1;
      if (!seenColors.has(c)) seenColors.set(c, i);
    }
    if (seenColors.size === 0) return null;

    const oppUrgency = isMaster ? computeOpponentColorUrgency(state, player.id) : null;
    let bestIdx = -1;
    let bestVal = -1e9;

    for (const [c, idx] of seenColors.entries()) {
      const nextTiles = cloneTileMapFast(player.tiles);
      nextTiles[c] += 1;
      const simSupply = [...state.supply];
      simSupply[idx] = null;
      const simState = { ...state, supply: simSupply };
      const simPlayer = { ...player, tiles: nextTiles };
      const plan = planBestPlacementRound(simState, simPlayer, {
        beamWidth: isMaster ? 14 : 8,
        maxDepth: isMaster ? 6 : 4,
        allowWildSplits: isMaster,
        isMaster,
      });
      let val = plan.bestTotalValue;
      if (isMaster && oppUrgency && supplyCounts[c] === 1) {
        val += oppUrgency[c] * 0.25;
      }
      if (val > bestVal) {
        bestVal = val;
        bestIdx = idx;
      }
    }
    return bestIdx === -1 ? null : { type: 'pick_bonus_tile', supplyIndex: bestIdx };
  }

  // 2. Keep-4 Corner Tiles: exact combinatorial optimization over all 4-tile subsets
  if (state.pendingKeepTiles) {
    if (state.pendingKeepTiles.playerId !== player.id) return null;
    const res = evaluateBestKeepOutcome(player.tiles, player.board, state.round, state.maxRounds);
    return { type: 'keep_tiles', keepColors: res.keepColors };
  }

  const active = getAzulCurrentPlayer(state);
  if (!active || active.id !== player.id) return null;

  // 3. Draft Phase: exact placement-planner delta + remaining pool synergy + (Master) hate-draft & spillover control
  if (state.phase === 'draft') {
    const draftBeam = isMaster ? 8 : 5;
    const draftDepth = isMaster ? 5 : 4;
    const basePlan = planBestPlacementRound(state, player, {
      beamWidth: draftBeam,
      maxDepth: draftDepth,
      allowWildSplits: isMaster,
      isMaster,
    });
    const baseVal = basePlan.bestTotalValue;

    // Count remaining tiles on table for multi-draft synergy
    const tablePool = emptyTileMap();
    let nonEmptyFactories = 0;
    for (const f of state.factories) {
      if (f.length > 0) {
        nonEmptyFactories += 1;
        for (const c of f) tablePool[c] += 1;
      }
    }
    for (const c of state.center) tablePool[c] += 1;
    const totalSourcesLeft = nonEmptyFactories + (state.center.length > 0 ? 1 : 0);
    const approxDraftsLeft = Math.max(0, (totalSourcesLeft - 1) / state.players.length);

    const oppUrgency = isMaster ? computeOpponentColorUrgency(state, player.id) : null;
    const centerCounts = emptyTileMap();
    for (const c of state.center) centerCounts[c] += 1;
    const centerUsedSelf = getAzulCenterColorsPlaced(player.board);

    const seenFactorySigs = new Set();
    let bestMove = null;
    let bestScore = -1e9;

    const evalOption = (pool, source, factoryIndex = undefined) => {
      if (!pool || pool.length === 0) return;
      if (source === 'factory') {
        const sig = [...pool].sort().join(',');
        if (seenFactorySigs.has(sig)) return;
        seenFactorySigs.add(sig);
      }

      const hasNonWild = pool.some((c) => c !== wild);
      const presentColors = [...new Set(pool)];

      for (const color of presentColors) {
        if (color === wild && hasNonWild) continue;

        const taken = [];
        const leftover = [];
        if (color === wild) {
          let tookOne = false;
          for (const t of pool) {
            if (!tookOne && t === wild) {
              taken.push(t);
              tookOne = true;
            } else {
              leftover.push(t);
            }
          }
        } else {
          let tookWild = false;
          for (const t of pool) {
            if (t === color) taken.push(t);
            else if (t === wild && !tookWild) {
              taken.push(t);
              tookWild = true;
            } else leftover.push(t);
          }
        }

        const nextTiles = cloneTileMapFast(player.tiles);
        for (const t of taken) nextTiles[t] += 1;

        const afterPlan = planBestPlacementRound(state, { ...player, tiles: nextTiles }, {
          beamWidth: draftBeam,
          maxDepth: draftDepth,
          allowWildSplits: isMaster,
          isMaster,
        });

        let score = afterPlan.bestTotalValue - baseVal;

        // First-player token trade-off: exact penalty vs going-first advantage
        if (source === 'center' && state.firstPlayerTokenInCenter) {
          score -= taken.length * 1.02;
          const firstPlayerAdvantage =
            state.round < state.maxRounds
              ? 2.8 + (state.players.length - 2) * 0.45
              : 0.8; // In Round 6, only helps grab Supply bonus tiles first
          score += firstPlayerAdvantage;
        }

        // Draft-phase accumulation & multi-turn tile volume synergy:
        // During early/mid draft, building toward 4/5/6 spaces (and taking high-volume pulls + wilds)
        // is much stronger than what the partial-hand placement planner alone can place immediately!
        if (approxDraftsLeft >= 0.4) {
          const draftWeight = Math.min(1, approxDraftsLeft / 1.8);
          const colorCnt = color === wild ? 1 : taken.filter((t) => t === color).length;
          const wildTaken = color === wild ? 1 : taken.filter((t) => t === wild).length;
          const ring = player.board[color];
          let filledOnStar = 0;
          let minOpenCost = 99;
          let hasWindowTarget = (ring[4] !== null) !== (ring[5] !== null);
          for (let i = 0; i < 6; i++) {
            if (ring[i] !== null) filledOnStar += 1;
            else if (i + 1 < minOpenCost) minOpenCost = i + 1;
          }
          const openOnStar = 6 - filledOnStar;
          const canUseCenter = !centerUsedSelf.has(color) && player.board.center.some((x) => x === null);
          const remSameOnTable = Math.max(0, tablePool[color] - colorCnt);
          const remWildOnTable = Math.max(0, tablePool[wild] - wildTaken);

          // Raw tile volume matters in Azul when tiles are usable!
          if (openOnStar > 0 || canUseCenter || color === wild) {
            score += taken.length * (isMaster ? 0.95 : 0.45) * draftWeight;
          }

          // Building toward a high-cost (4/5/6) space on a star we're focusing on or Window
          if (openOnStar > 0 && color !== wild && minOpenCost >= 4) {
            const curTotal = nextTiles[color] + nextTiles[wild];
            const stillShort = Math.max(0, minOpenCost - curTotal);
            if (stillShort > 0 && stillShort <= remSameOnTable + remWildOnTable + 1) {
              const starBonusPull = filledOnStar >= 3 ? (AZUL_STAR_BONUSES[color] * 0.14) : 1.0;
              const windowPull = hasWindowTarget ? 2.2 : 0;
              score += (colorCnt * 0.85 + starBonusPull + windowPull) * (isMaster ? 0.65 : 0.35) * draftWeight;
            }
          }

          if (wildTaken > 0) score += (isMaster ? 1.45 : 0.7) * draftWeight;
          if (color === nextWild && state.round < state.maxRounds) {
            score += colorCnt * (isMaster ? 0.55 : 0.3) * draftWeight;
          }
        }

        // Master tactical layer: opponent denial + factory spillover control
        if (isMaster && oppUrgency) {
          const oppScale = state.players.length === 2 ? 0.52 : state.players.length === 3 ? 0.3 : 0.2;
          // 1) Denial value of tiles we take away from opponents
          for (const t of taken) {
            score += oppUrgency[t] * oppScale;
          }
          // 2) Spillover risk when taking from a factory (leftover drops into Center for next player!)
          if (source === 'factory' && leftover.length > 0) {
            const addedCounts = emptyTileMap();
            for (const l of leftover) addedCounts[l] += 1;
            let spillRisk = 0;
            for (const c of AZUL_COLORS) {
              if (addedCounts[c] <= 0) continue;
              if (c === wild) {
                // Dropping a wild into Center when Center didn't have one is very generous to opponents
                spillRisk += centerCounts[wild] === 0 ? 1.8 : 0.6;
              } else {
                const newCenterQty = centerCounts[c] + addedCounts[c];
                // Creating a 3+ pile of a color opponents want in Center is dangerous
                if (newCenterQty >= 2) {
                  spillRisk += (newCenterQty - 1) * (0.45 + oppUrgency[c] * 0.35);
                }
              }
            }
            score -= spillRisk * oppScale;
          }
        }

        if (score > bestScore) {
          bestScore = score;
          bestMove =
            source === 'factory'
              ? { type: 'draft', source: 'factory', factoryIndex, color }
              : { type: 'draft', source: 'center', color };
        }
      }
    };

    state.factories.forEach((f, idx) => evalOption(f, 'factory', idx));
    evalOption(state.center, 'center');
    return bestMove;
  }

  // 4. Placement Phase: full multi-move beam-search round planner!
  if (state.phase === 'place') {
    if (player.passed) return null;
    const legal = getAzulLegalPlacements(state, player);
    if (legal.length === 0) return { type: 'pass' };

    const plan = planBestPlacementRound(state, player, {
      beamWidth: isMaster ? 18 : 10,
      maxDepth: isMaster ? 6 : 5,
      allowWildSplits: true,
      isMaster,
    });

    if (!plan.firstAction) return { type: 'pass' };
    return plan.firstAction;
  }

  return null;
}

export function computeAzulBotAction(state, playerId, difficultyOverride = null) {
  if (!state || state.phase === 'gameover') return null;
  const player = getAzulPlayer(state, playerId);
  const difficulty = normalizeAzulBotDifficulty(
    difficultyOverride || player.botDifficulty || state.botDifficulty,
    'hard'
  );

  if (difficulty === 'easy') return computeAzulBotActionEasy(state, player);
  if (difficulty === 'normal') return computeAzulBotActionNormal(state, player);
  return computeAzulBotActionAdvanced(state, player, difficulty);
}
