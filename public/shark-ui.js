// Shark (ชาร์ค) — 2.5D Isometric Skyscrapers, 12x12 Real-Board Financial Metropolis, 60fps Physics 3D Dice, Hover Ghost & Interactive Trade Cart
import { create3dDiceTrayHtml, animate3dDiceThrow } from './dice-3d.js';

let sharkFeedMode = 'all';
let sharkDismissedGameOver = false;
let sharkChosenWildCompany = 'red';
let sharkPickerRollSeq = -1;
let sharkPrevVersion = -1;
let sharkPrevRoomCode = null;
let sharkPrevRollSeq = -1;
let sharkPrevEventSeq = -1;
let sharkPrevPlacementKey = null;
let sharkPrevCashMap = {};
let sharkPrevPrices = null;
let sharkHoveredMove = null;
let sharkTradeCart = { red: 0, blue: 0, green: 0, yellow: 0 };
let sharkCartPhaseKey = null;
let sharkDiceAnim = null;
let sharkEndgameTimers = [];

function clearSharkEndgameTimers() {
  for (const t of sharkEndgameTimers) clearTimeout(t);
  sharkEndgameTimers = [];
}

function clearSharkDiceAnim() {
  if (!sharkDiceAnim) return;
  sharkDiceAnim.raf?.cancel?.();
  for (const t of sharkDiceAnim.timers || []) clearTimeout(t);
  sharkDiceAnim = null;
}

export function resetSharkUiState() {
  clearSharkDiceAnim();
  clearSharkEndgameTimers();
  sharkFeedMode = 'all';
  sharkDismissedGameOver = false;
  sharkChosenWildCompany = 'red';
  sharkPickerRollSeq = -1;
  sharkPrevVersion = -1;
  sharkPrevRoomCode = null;
  sharkPrevRollSeq = -1;
  sharkPrevEventSeq = -1;
  sharkPrevPlacementKey = null;
  sharkPrevCashMap = {};
  sharkPrevPrices = null;
  sharkHoveredMove = null;
  sharkTradeCart = { red: 0, blue: 0, green: 0, yellow: 0 };
  sharkCartPhaseKey = null;
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function compShort(col, ctx) {
  const meta = ctx.CONFIG?.SHARK?.COMPANY_META?.[col];
  if (!meta) return col;
  return ctx.isZh?.() ? meta.shortZh : meta.short;
}

function compName(col, ctx) {
  const meta = ctx.CONFIG?.SHARK?.COMPANY_META?.[col];
  if (!meta) return col;
  return ctx.isZh?.() ? meta.nameZh : meta.name;
}

function formatCompFace(face, ctx) {
  if (!face) return { label: '—', icon: '🎲', bg: '#1e293b' };
  const S = ctx.CONFIG.SHARK;
  if (face === 'any') return { label: L(ctx, 'เลือกอิสระ', '任选公司'), icon: '★', bg: '#b45309' };
  if (face === 'black') return { label: L(ctx, 'ดำ / 4 สี', '黑塔 / 4色'), icon: '⬛', bg: '#0f172a' };
  if (face === 'gray') return { label: L(ctx, 'เทา / 4 สี', '灰塔 / 4色'), icon: '⬜', bg: '#475569' };
  const meta = S.COMPANY_META?.[face];
  return {
    label: compShort(face, ctx),
    icon: '🏢',
    bg: meta?.hex || '#1e293b',
  };
}

function formatZoneFace(face, ctx) {
  if (!face) return { label: '—', icon: '🗺️', bg: '#1e3a5f' };
  if (face === 'any') return { label: L(ctx, 'ทุกเขต', '全图任选'), icon: '★', bg: '#a16207' };
  if (face === 'shark') return { label: 'Shark Plaza', icon: '🦈', bg: '#b45309' };
  const zoneBg = { '1': '#1d4ed8', '2': '#b91c1c', '3': '#15803d', '4': '#a16207' }[face] || '#1e3a5f';
  return {
    label: `${L(ctx, 'เขต', '区域')} ${face}`,
    icon: '🏙️',
    stageIcon: face,
    bg: zoneBg,
  };
}

function getSharkPhaseShort(phase, ctx) {
  const map = {
    trade_before: L(ctx, 'ซื้อขายก่อนทอย', '掷骰前交易'),
    initial_pick: L(ctx, 'เลือกหุ้นฟรี', '选免费股票'),
    place_building: L(ctx, 'วางตึก 2.5D', '建造大楼'),
    trade_after: L(ctx, 'ซื้อขายหลังวาง', '建楼后交易'),
    gameover: L(ctx, 'จบเกม', '游戏结束'),
  };
  return map[phase] || phase;
}

function getCellZone(r, c, gridSize = 12) {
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

const ORTHO = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

// Exact client mirror of shark.js execute_trade validation so Trade Cart +/- never burns quota or desyncs!
function simulateTradeCart(game, self, cart, companies, maxBuys) {
  if (!self) {
    return { valid: false, simCash: 0, simBuysUsed: game?.turnBuysUsed || 0, simSharesLeft: {}, totalBuy: 0, totalSell: 0 };
  }
  let simCash = self.cash || 0;
  let simBuysUsed = game.turnBuysUsed || 0;
  const simPhaseBought = { ...(game.phaseBoughtByCompany || {}) };
  const simSharesLeft = { ...(game.sharesLeft || {}) };
  let totalBuy = 0;
  let totalSell = 0;

  for (const col of companies) {
    const delta = Number(cart[col] || 0);
    if (!Number.isInteger(delta) || delta >= 0) continue;
    const qty = -delta;
    if ((self.shares?.[col] || 0) < qty) return { valid: false };
    const price = game.prices?.[col] || 0;
    if (price < 1) return { valid: false };
    simCash += price * qty;
    simSharesLeft[col] = (simSharesLeft[col] || 0) + qty;
    const refund = Math.min(qty, simPhaseBought[col] || 0);
    simPhaseBought[col] = (simPhaseBought[col] || 0) - refund;
    simBuysUsed = Math.max(0, simBuysUsed - refund);
    totalSell += qty;
  }

  for (const col of companies) {
    const delta = Number(cart[col] || 0);
    if (!Number.isInteger(delta) || delta <= 0) continue;
    const price = game.prices?.[col] || 0;
    if (price < 1) return { valid: false };
    if ((simSharesLeft[col] || 0) < delta) return { valid: false };
    simBuysUsed += delta;
    simCash -= price * delta;
    simSharesLeft[col] -= delta;
    simPhaseBought[col] = (simPhaseBought[col] || 0) + delta;
    totalBuy += delta;
  }

  if (simBuysUsed > maxBuys || simCash < 0) return { valid: false };
  return {
    valid: true,
    simCash,
    cashDelta: simCash - (self.cash || 0),
    simBuysUsed,
    buysLeft: Math.max(0, maxBuys - simBuysUsed),
    simSharesLeft,
    totalBuy,
    totalSell,
    hasChanges: totalBuy > 0 || totalSell > 0,
  };
}

function getCartCapabilities(game, self, cart, companies, maxBuys) {
  const base = simulateTradeCart(game, self, cart, companies, maxBuys);
  const perCompany = {};
  for (const col of companies) {
    const cur = cart[col] || 0;
    const myOwned = self?.shares?.[col] || 0;
    const canPlus = simulateTradeCart(game, self, { ...cart, [col]: cur + 1 }, companies, maxBuys).valid;
    const canMinus = simulateTradeCart(game, self, { ...cart, [col]: cur - 1 }, companies, maxBuys).valid;

    let maxTargetBuy = cur;
    for (let step = cur + 1; step <= cur + maxBuys + myOwned; step++) {
      if (simulateTradeCart(game, self, { ...cart, [col]: step }, companies, maxBuys).valid) {
        maxTargetBuy = step;
      } else {
        break;
      }
    }
    const canSellAll =
      myOwned > 0 && cur !== -myOwned && simulateTradeCart(game, self, { ...cart, [col]: -myOwned }, companies, maxBuys).valid;

    perCompany[col] = {
      pending: cur,
      afterQty: myOwned + cur,
      canPlus,
      canMinus,
      maxTargetBuy,
      maxAddQty: Math.max(0, maxTargetBuy - cur),
      canSellAll,
    };
  }
  return { base, perCompany };
}

// Lightweight client mirror of grid analysis for instant legal-cell glow & hover takeover/dividend preview!
function analyzeClientGrid(grid, companies) {
  const N = grid.length;
  const vis = Array.from({ length: N }, () => Array(N).fill(false));
  const compIdAt = Array.from({ length: N }, () => Array(N).fill(-1));
  const components = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const col = grid[r][c];
      if (!col || vis[r][c] || !companies.includes(col)) continue;
      const id = components.length;
      const cells = [];
      const q = [[r, c]];
      vis[r][c] = true;
      compIdAt[r][c] = id;
      while (q.length) {
        const [cr, cc] = q.shift();
        cells.push([cr, cc]);
        for (const [dr, dc] of ORTHO) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
          if (!vis[nr][nc] && grid[nr][nc] === col) {
            vis[nr][nc] = true;
            compIdAt[nr][nc] = id;
            q.push([nr, nc]);
          }
        }
      }
      components.push({ id, color: col, cells, size: cells.length });
    }
  }
  const prices = { red: 0, blue: 0, green: 0, yellow: 0 };
  const counts = { red: 0, blue: 0, green: 0, yellow: 0 };
  const sums = { red: 0, blue: 0, green: 0, yellow: 0 };
  for (const cp of components) {
    counts[cp.color] += cp.size;
    if (cp.size >= 2) sums[cp.color] += cp.size;
  }
  for (const col of companies) {
    prices[col] = sums[col] >= 2 ? Math.min(15, sums[col]) : counts[col] >= 1 ? 1 : 0;
  }
  return { components, compIdAt, prices };
}

function computeClientLegalMap(game, pieceType, companies, allowFallback = true) {
  const map = new Map();
  let fellBackToAnyZone = false;
  if (!game || game.phase !== 'place_building' || !game.lastRoll || !pieceType) {
    return { map, fellBackToAnyZone };
  }
  const N = game.grid.length;
  const before = analyzeClientGrid(game.grid, companies);
  const zoneFace = game.lastRoll.zoneFace;

  const tryCell = (r, c) => {
    if (game.grid[r][c] !== null) return null;
    if (pieceType === 'gray') {
      return { r, c, pieceType: 'gray', bonus: 0, deltas: {}, swallowed: [], swallowedCells: [], convertedBlacks: [] };
    }
    if (pieceType === 'black') {
      const adj = ORTHO.some(([dr, dc]) => {
        const nr = r + dr;
        const nc = c + dc;
        return nr >= 0 && nr < N && nc >= 0 && nc < N && game.grid[nr][nc] !== null;
      });
      if (adj) return null;
      const bonus = Math.max(1, ...companies.map((col) => before.prices[col] || 0));
      return { r, c, pieceType: 'black', bonus, deltas: {}, swallowed: [], swallowedCells: [], convertedBlacks: [] };
    }
    const sameIds = new Set();
    const rivalIds = new Set();
    const adjBlacks = [];
    for (const [dr, dc] of ORTHO) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
      const v = game.grid[nr][nc];
      if (!v || v === 'gray') continue;
      if (v === 'black') {
        adjBlacks.push([nr, nc]);
        continue;
      }
      const cid = before.compIdAt[nr][nc];
      if (cid === -1) continue;
      if (v === pieceType) sameIds.add(cid);
      else rivalIds.add(cid);
    }
    let newSize = 1 + adjBlacks.length;
    for (const id of sameIds) newSize += before.components[id].size;
    const swallowed = [];
    const swallowedCells = [];
    for (const id of rivalIds) {
      const rc = before.components[id];
      if (rc.size >= newSize) return null;
      swallowed.push(rc);
      for (const cell of rc.cells) swallowedCells.push(cell);
    }
    const nextGrid = game.grid.map((row) => [...row]);
    nextGrid[r][c] = pieceType;
    for (const [br, bc] of adjBlacks) nextGrid[br][bc] = pieceType;
    for (const sc of swallowed) for (const [sr, sc2] of sc.cells) nextGrid[sr][sc2] = null;
    const after = analyzeClientGrid(nextGrid, companies);
    const deltas = {};
    for (const col of companies) {
      const d = after.prices[col] - before.prices[col];
      if (d !== 0) deltas[col] = d;
    }
    return {
      r,
      c,
      pieceType,
      bonus: after.prices[pieceType],
      deltas,
      swallowed: swallowed.map((s) => ({ color: s.color, size: s.size })),
      swallowedCells,
      convertedBlacks: adjBlacks,
      newSize,
    };
  };

  const scan = (restrict) => {
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (restrict && zoneFace !== 'any' && getCellZone(r, c, N) !== zoneFace) continue;
        const sim = tryCell(r, c);
        if (sim) map.set(`${r},${c}`, sim);
      }
    }
  };
  scan(true);
  if (allowFallback && map.size === 0) {
    fellBackToAnyZone = true;
    scan(false);
  }
  return { map, fellBackToAnyZone };
}

function explainIllegalSharkCell(game, r, c, pieceType, companies, allowFallback, ctx) {
  const grid = game?.grid;
  const N = Array.isArray(grid) && grid.length > 0 ? grid.length : 12;
  if (!grid || r < 0 || r >= N || c < 0 || c >= N) {
    return L(ctx, 'ช่องนี้ไม่อยู่ในกระดาน', '该格不在棋盘内');
  }
  if (grid[r][c] !== null) {
    return L(ctx, 'ช่องนี้มีตึกอยู่แล้ว', '该格已有大楼');
  }
  const hasSupply =
    pieceType === 'black'
      ? (game.specialLeft?.black || 0) > 0
      : pieceType === 'gray'
        ? (game.specialLeft?.gray || 0) > 0
        : pieceType && companies.includes(pieceType)
          ? (game.buildingsLeft?.[pieceType] || 0) > 0
          : false;
  if (!hasSupply) {
    return L(ctx, 'ตึกสีนี้หมดคลังแล้ว — กรุณาเลือกสีอื่นด้านบน', '该颜色大楼已用尽，请在上方改选其他颜色');
  }
  const zoneFace = game.lastRoll?.zoneFace;
  if (!allowFallback && zoneFace && zoneFace !== 'any' && getCellZone(r, c, N) !== zoneFace) {
    const zLbl = formatZoneFace(zoneFace, ctx).label;
    return L(ctx, `ต้องวางใน${zLbl} (ช่องสีทองที่กะพริบ)`, `必须建在${zLbl}（金色高亮格）`);
  }
  if (pieceType === 'black') {
    return L(
      ctx,
      'ตึกดำต้องวางในช่องว่างโดดเดี่ยวที่ไม่ติดตึกอื่น (หรือสลับเลือกบริษัท 4 สีด้านบน)',
      '黑塔必须建在不与任何大楼相邻的空地（或改选上方 4 色公司）'
    );
  }
  if (companies.includes(pieceType)) {
    const before = analyzeClientGrid(grid, companies);
    const sameIds = new Set();
    const rivalIds = new Set();
    let adjBlackCount = 0;
    for (const [dr, dc] of ORTHO) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
      const v = grid[nr][nc];
      if (!v || v === 'gray') continue;
      if (v === 'black') {
        adjBlackCount += 1;
        continue;
      }
      const cid = before.compIdAt[nr][nc];
      if (cid === -1) continue;
      if (v === pieceType) sameIds.add(cid);
      else rivalIds.add(cid);
    }
    let newSize = 1 + adjBlackCount;
    for (const id of sameIds) newSize += before.components[id].size;
    for (const id of rivalIds) {
      const rc = before.components[id];
      if (rc.size >= newSize) {
        return L(
          ctx,
          `วางติดกลุ่ม${compShort(rc.color, ctx)} (${rc.size} ตึก) ไม่ได้ เพราะใหญ่กว่าหรือเท่ากับกลุ่มของคุณ (${newSize} ตึก)`,
          `无法紧邻规模更大或相等的${compShort(rc.color, ctx)}集团（对方 ${rc.size} 栋 ≥ 己方 ${newSize} 栋）`
        );
      }
    }
  }
  return L(ctx, 'ไม่สามารถวางตึกในช่องนี้ได้ กรุณาเลือกช่องสีทองที่กะพริบ', '无法在此格建楼，请选择金色高亮格');
}

// Smooth 60fps Physics 3D Dual-Dice Throw (Company Die + Zone Die)
function triggerSharkDiceRollAnimation(root, game, ctx) {
  const roll = game.lastRoll;
  if (!roll) return;
  const boardPanel = root.querySelector('.shark-board-panel');
  if (!boardPanel) return;

  clearSharkDiceAnim();
  boardPanel.querySelectorAll('.shark-dice-roll-overlay').forEach((el) => el.remove());

  const compFaces6 =
    game.sharkMode === 'modern'
      ? ['red', 'blue', 'green', 'yellow', 'black', 'gray']
      : ['red', 'blue', 'green', 'yellow', 'any', 'any'];
  const zoneFaces6 = ['1', '2', '3', '4', 'shark', 'shark'];
  const rollerName = ctx.localizeText?.(roll.playerName || '') || roll.playerName || '';

  const overlay = document.createElement('div');
  overlay.className = 'shark-dice-roll-overlay';
  overlay.setAttribute('data-no-i18n', '1');
  overlay.title = L(ctx, 'คลิกเพื่อปิดทันที', '点击立即跳过');
  overlay.onclick = () => {
    clearSharkDiceAnim();
    overlay.remove();
  };
  boardPanel.appendChild(overlay);

  const compTargetIdx = Math.max(0, compFaces6.indexOf(roll.companyFace));
  const zoneTargetIdx = Math.max(0, zoneFaces6.indexOf(roll.zoneFace));

  const isMegaShark = roll.zoneFace === 'shark' && (roll.companyFace === 'black' || roll.companyFace === 'any');
  const isSpecialComp = roll.companyFace === 'black' || roll.companyFace === 'gray' || roll.companyFace === 'any';
  const isSharkZone = roll.zoneFace === 'shark';
  let rarity = 'normal';
  let suspenseText = '';
  let landedBadge = '';
  if (isMegaShark) {
    rarity = 'miracle';
    suspenseText = L(ctx, '🌟 โอกาสต่ำมาก! ลุ้น 🦈MEGA SHARK!!', '🌟 极低概率！超级鲨鱼暴击！！');
    landedBadge = L(ctx, '🦈💥 MEGA SHARK!! กลืนย่านธุรกิจสุดมันส์!', '🦈💥 超级鲨鱼！吞并风云！！');
  } else if (isSharkZone) {
    rarity = 'danger';
    suspenseText = L(ctx, '🦈 ลุ้นฉลามบุก Shark Plaza!!', '🦈 警惕！鲨鱼广场突袭！！');
    landedBadge = L(ctx, '🦈 ฉลามบุก Shark Plaza! เลือกจุดยุทธศาสตร์!', '🦈 鲨鱼广场！争夺黄金地块！');
  } else if (isSpecialComp) {
    rarity = 'rare';
    suspenseText = L(ctx, '✨ ลุ้นหน้าพิเศษ (1/6)!!', '✨ 罕见特殊骰面 (1/6)！！');
    landedBadge = L(ctx, '✨ ออกตึกพิเศษ! เลือกสร้างได้อิสระ!', '✨ 特殊建筑面！战略自由布局！');
  }
  const isDramatic = rarity !== 'normal';

  const compMeta6 = compFaces6.map((f) => {
    const m = formatCompFace(f, ctx);
    return { icon: m.icon, label: ctx.escapeHtml(m.label), bg: m.bg };
  });
  const zoneMeta6 = zoneFaces6.map((f) => {
    if (f === 'shark') return { icon: '🦈', label: 'Shark', bg: '#065f46' };
    return { icon: f, label: L(ctx, `เขต ${f}`, `区 ${f}`), bg: '#15803d' };
  });

  const diceSpecs = [
    {
      kind: 'custom',
      faces: compMeta6,
      targetIndex: compTargetIdx,
      skin: 'wood',
      label: L(ctx, 'เต๋าบริษัท', '公司骰'),
      landedLabel: `${L(ctx, 'เต๋าบริษัท', '公司骰')}: <strong>${ctx.escapeHtml(formatCompFace(roll.companyFace, ctx).label)}</strong>`,
      rarity: isDramatic ? rarity : 'normal',
    },
    {
      kind: 'custom',
      faces: zoneMeta6,
      targetIndex: zoneTargetIdx,
      skin: 'emerald',
      label: L(ctx, 'เต๋าเขตเมือง', '区域骰'),
      landedLabel: `${L(ctx, 'เต๋าเขตเมือง', '区域骰')}: <strong>${ctx.escapeHtml(formatZoneFace(roll.zoneFace, ctx).label)}</strong>`,
      rarity: isDramatic ? rarity : 'normal',
    },
  ];

  overlay.innerHTML = `
    <div class="shark-dice-stage is-rolling ${isDramatic ? `d3-stage-${rarity}` : ''}">
      ${isDramatic ? `<div class="d3-suspense-banner d3-banner-${rarity}">${suspenseText}</div>` : ''}
      <div class="shark-dice-stage-hdr">
        🎲 ${ctx.escapeHtml(rollerName)} ${L(ctx, 'กำลังโยนลูกเต๋า 3D 2 ลูก...', '正在投掷 3D 双骰...')}
      </div>
      <div class="shark-dice-stage-tray">${create3dDiceTrayHtml(diceSpecs)}</div>
      <div class="shark-dice-stage-foot">
        ${L(ctx, 'กำลังสุ่มบริษัทและเขตพื้นที่...', '正在随机公司与区域...')}
      </div>
    </div>
  `;

  if (isDramatic) ctx.SFX?.suspenseRoll?.();
  else ctx.SFX?.diceClatter?.();

  const stateObj = { seq: roll.rollSeq, raf: null, timers: [] };
  sharkDiceAnim = stateObj;

  const trayEl = overlay.querySelector('.d3-tray');
  const stageEl = overlay.querySelector('.shark-dice-stage');
  const hdrEl = overlay.querySelector('.shark-dice-stage-hdr');
  const footEl = overlay.querySelector('.shark-dice-stage-foot');
  const bannerEl = overlay.querySelector('.d3-suspense-banner');

  stateObj.raf = animate3dDiceThrow(trayEl, diceSpecs, {
    dramatic: isDramatic,
    onBounce: (bounceNum, dieIdx) => {
      if (dieIdx === 0) {
        if (bounceNum === 1) ctx.SFX?.woodThock?.();
        else ctx.SFX?.tileClack?.(1.06 + bounceNum * 0.14);
      } else if (bounceNum === 1) {
        ctx.SFX?.tileClack?.(0.95);
      }
    },
    onLanded: () => {
      if (!overlay.isConnected || !sharkDiceAnim || sharkDiceAnim.seq !== roll.rollSeq) return;
      stageEl?.classList.remove('is-rolling');
      stageEl?.classList.add('is-landed');
      if (bannerEl) bannerEl.textContent = landedBadge;
      if (hdrEl) {
        hdrEl.innerHTML = `✨ ${ctx.escapeHtml(rollerName)} ${L(ctx, 'ทอยลูกเต๋า 3D ได้ผลลัพธ์แล้ว!', '3D 掷骰结果出炉！')}`;
      }
      if (footEl) {
        footEl.textContent = L(
          ctx,
          '🏗️ ช่องสีทองบนผังเมืองพร้อมให้วางตึกแล้ว! (👆 แตะที่ใดก็ได้เพื่อวางตึกทันที)',
          '🏗️ 城市地图金色高亮格已就绪！（👆 点击任意处立即建楼）'
        );
      }
      if (rarity === 'miracle' || rarity === 'rare') ctx.SFX?.rareHit?.();
      else if (rarity === 'danger') ctx.SFX?.dramaticSting?.();
      else ctx.SFX?.stockBell?.();

      root.querySelectorAll('.shark-die-cube').forEach((c) => {
        c.classList.remove('just-landed');
        void c.offsetWidth;
        c.classList.add('just-landed');
      });

      const fadeWait = isDramatic ? 1050 : 800;
      stateObj.timers.push(
        setTimeout(() => {
          if (overlay.isConnected) {
            overlay.classList.add('fade-out');
            stateObj.timers.push(
              setTimeout(() => {
                overlay.remove();
                if (sharkDiceAnim === stateObj) sharkDiceAnim = null;
              }, 280)
            );
          } else if (sharkDiceAnim === stateObj) {
            sharkDiceAnim = null;
          }
        }, fadeWait)
      );
    },
  });
}

function triggerSharkMarketToast(root, placement, selfId, ctx) {
  const boardPanel = root.querySelector('.shark-board-panel');
  if (!boardPanel || !placement) return;
  const entries = Object.entries(placement.deltas || {}).filter(([, d]) => d !== 0);
  if (entries.length === 0 && (!placement.swallowed || placement.swallowed.length === 0)) return;

  if (placement.swallowed?.length > 0) {
    const swText = placement.swallowed.map((s) => `${compShort(s.color, ctx)} (-${s.size})`).join(', ');
    const el = document.createElement('div');
    el.className = 'shark-takeover-banner';
    el.setAttribute('data-no-i18n', '1');
    el.innerHTML = `
      <div class="shark-takeover-title">🦈 SHARK TAKEOVER!</div>
      <div class="shark-takeover-sub">${L(ctx, `กลืนกิจการ ${swText}!`, `强势吞并 ${swText}！`)}</div>
    `;
    boardPanel.appendChild(el);
    setTimeout(() => el.remove(), 1850);
    return;
  }

  // Price surge / dividend celebration ribbon
  const deltaChips = entries
    .map(([col, d]) => {
      const hex = ctx.CONFIG.SHARK.COMPANY_META[col].hex;
      const sign = d > 0 ? `+${d}K` : `${d}K`;
      return `<span class="shark-surge-chip" style="--chip-hex:${hex}">${ctx.escapeHtml(compShort(col, ctx))} ${sign}</span>`;
    })
    .join('');

  const myDiv = (placement.cashEvents || [])
    .filter((ev) => ev.playerId === selfId)
    .reduce((s, ev) => s + (ev.delta || 0), 0);
  const myBonus = placement.playerId === selfId ? placement.placementBonus || 0 : 0;
  const myNet = myDiv + myBonus;
  const myLine =
    myNet > 0
      ? `<div class="shark-surge-you">💵 ${L(ctx, `คุณรับเงินสดรวม +$${myNet}K!`, `您本轮净收 +$${myNet}K！`)}</div>`
      : myNet < 0
        ? `<div class="shark-surge-you is-neg">📉 ${L(ctx, `คุณโดนชดเชยหุ้นร่วง -$${Math.abs(myNet)}K`, `您因股价下跌赔付 -$${Math.abs(myNet)}K`)}</div>`
        : '';

  const el = document.createElement('div');
  el.className = 'shark-surge-banner';
  el.setAttribute('data-no-i18n', '1');
  el.innerHTML = `
    <div class="shark-surge-title">📈 ${L(ctx, 'ราคาหุ้นขยับ!', '股价飙升！')}</div>
    <div class="shark-surge-chips">${deltaChips}</div>
    ${myLine}
  `;
  boardPanel.appendChild(el);
  setTimeout(() => el.remove(), 1750);
}

function triggerSharkCashDeltas(root, deltasByPlayer) {
  for (const [pid, delta] of Object.entries(deltasByPlayer)) {
    if (!delta) continue;
    const card = root.querySelector(`.shark-score-card[data-shark-player="${pid}"]`);
    if (!card) continue;
    const pop = document.createElement('span');
    pop.className = `shark-cash-delta ${delta > 0 ? 'pos' : 'neg'}`;
    pop.textContent = delta > 0 ? `+$${delta}K` : `-$${Math.abs(delta)}K`;
    card.appendChild(pop);
    setTimeout(() => pop.remove(), 1550);
  }
}

// 2.5D Isometric Skyscraper SVG inside a grid cell (scales height with cluster size!)
function skyscraperSvg(pieceType, clusterSize, ctx, isGhost = false) {
  const cls = isGhost ? 'shark-tower-svg shark-ghost-tower' : 'shark-tower-svg';
  if (pieceType === 'black') {
    return `
      <svg class="${cls}" viewBox="0 0 44 48" aria-hidden="true">
        <polygon points="8,38 8,16 22,9 22,44" fill="#1e293b"/>
        <polygon points="22,9 36,16 36,38 22,44" fill="#020617"/>
        <polygon points="22,3 36,16 22,22 8,16" fill="#475569" stroke="#facc15" stroke-width="1.4"/>
        <polygon points="22,12 26,16 22,20 18,16" fill="#facc15"/>
      </svg>
    `;
  }
  if (pieceType === 'gray') {
    return `
      <svg class="${cls}" viewBox="0 0 44 48" aria-hidden="true">
        <polygon points="9,39 9,20 22,14 22,44" fill="#94a3b8"/>
        <polygon points="22,14 35,20 35,39 22,44" fill="#475569"/>
        <polygon points="22,10 35,20 22,25 9,20" fill="#cbd5e1" stroke="#334155" stroke-width="1.2"/>
        <line x1="16" y1="26" x2="28" y2="34" stroke="#1e293b" stroke-width="2"/>
        <line x1="28" y1="26" x2="16" y2="34" stroke="#1e293b" stroke-width="2"/>
      </svg>
    `;
  }
  const meta = ctx.CONFIG.SHARK.COMPANY_META[pieceType];
  const topY = Math.max(4, 18 - Math.min(clusterSize, 7) * 1.9);
  return `
    <svg class="${cls}" viewBox="0 0 44 48" aria-hidden="true">
      <polygon points="7,39 7,${topY + 8} 22,${topY + 2} 22,45" fill="${meta.hex}"/>
      <polygon points="22,${topY + 2} 37,${topY + 8} 37,39 22,45" fill="${meta.deep}"/>
      <polygon points="22,${topY - 3} 37,${topY + 8} 22,${topY + 14} 7,${topY + 8}" fill="${meta.bright}" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1"/>
      <line x1="12" y1="${topY + 14}" x2="18" y2="${topY + 16}" stroke="#ffffff" stroke-opacity="0.65" stroke-width="1.8"/>
      <line x1="12" y1="${topY + 21}" x2="18" y2="${topY + 23}" stroke="#ffffff" stroke-opacity="0.65" stroke-width="1.8"/>
      <line x1="12" y1="${topY + 28}" x2="18" y2="${topY + 30}" stroke="#ffffff" stroke-opacity="0.5" stroke-width="1.8"/>
      ${clusterSize >= 2 ? `<circle cx="22" cy="${topY + 6}" r="5.2" fill="#0f172a" fill-opacity="0.72"/><text x="22" y="${topY + 6.5}" text-anchor="middle" dominant-baseline="central" font-size="8" font-weight="900" fill="#fef08a">${clusterSize}</text>` : ''}
    </svg>
  `;
}

// Tall Vertical Stock Price Ladder ($0K -> $15K) with smoothly gliding company price markers!
function renderStockLadderHtml(prices, startPrices, priceChanged, companies, ctx) {
  const S = ctx.CONFIG.SHARK;
  const levels = Array.from({ length: 16 }, (_, i) => 15 - i); // 15 down to 0
  const rungsHtml = levels
    .map((lvl) => {
      const isTop = lvl === 15;
      const isMilestone = lvl === 10 || lvl === 5;
      const lbl = isTop ? '🏁15K' : lvl === 0 ? '$0' : `${lvl}K`;
      return `
        <div class="shark-ladder-rung ${isTop ? 'is-finish' : ''} ${isMilestone ? 'is-milestone' : ''}">
          <span class="shark-ladder-axis">${lbl}</span>
          <span class="shark-ladder-cell"></span>
          <span class="shark-ladder-cell"></span>
          <span class="shark-ladder-cell"></span>
          <span class="shark-ladder-cell"></span>
        </div>
      `;
    })
    .join('');

  const tracksHtml = companies
    .map((col) => {
      const meta = S.COMPANY_META[col];
      const curP = Math.max(0, Math.min(15, prices[col] || 0));
      const initP = Math.max(0, Math.min(15, startPrices?.[col] ?? curP));
      const delta = priceChanged?.[col] || 0;
      const pct = (((initP + 0.5) / 16) * 100).toFixed(2);
      const fillPct = (initP === 0 ? 3.5 : ((initP + 0.5) / 16) * 100).toFixed(2);
      return `
        <div class="shark-ladder-track" style="--corp-hex:${meta.hex}" title="${ctx.escapeHtml(compName(col, ctx))}: $${curP}K">
          <div class="shark-ladder-fill" data-ladder-fill="${col}" style="height:${fillPct}%"></div>
          <div class="shark-ladder-token ${delta > 0 ? 'is-climbing' : delta < 0 ? 'is-dropping' : ''} ${curP >= 15 ? 'is-max' : ''}"
            data-ladder-token="${col}"
            style="bottom:${pct}%">
            <span class="shark-ladder-token-val">$${curP}K</span>
            ${delta !== 0 ? `<span class="shark-ladder-delta ${delta > 0 ? 'up' : 'down'}">${delta > 0 ? `+${delta}` : delta}</span>` : ''}
          </div>
        </div>
      `;
    })
    .join('');

  const footerHtml = companies
    .map((col) => {
      const p = prices[col] || 0;
      return `
        <div class="shark-ladder-foot-col" title="${ctx.escapeHtml(compName(col, ctx))}">
          <span>${SHARK_COLOR_EMOJI[col]}</span>
          <strong>$${p}K</strong>
        </div>
      `;
    })
    .join('');

  return `
    <div class="shark-ladder-panel" data-no-i18n="1">
      <div class="shark-ladder-hdr">
        <span>📈 ${L(ctx, 'ราคาหุ้น', '股价榜')}</span>
        <span class="shark-ladder-goal">🏁 $15K</span>
      </div>
      <div class="shark-ladder-body">
        <div class="shark-ladder-rungs">${rungsHtml}</div>
        <div class="shark-ladder-overlay">${tracksHtml}</div>
      </div>
      <div class="shark-ladder-foot">${footerHtml}</div>
    </div>
  `;
}

function animateSharkPriceLadder(root, priceChanged, prices) {
  const changedCols = Object.keys(priceChanged || {});
  if (changedCols.length === 0) return;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      for (const col of changedCols) {
        const curP = Math.max(0, Math.min(15, prices[col] || 0));
        const pct = (((curP + 0.5) / 16) * 100).toFixed(2);
        const fillPct = (curP === 0 ? 3.5 : ((curP + 0.5) / 16) * 100).toFixed(2);
        const tok = root.querySelector(`[data-ladder-token="${col}"]`);
        const fill = root.querySelector(`[data-ladder-fill="${col}"]`);
        if (tok) tok.style.bottom = `${pct}%`;
        if (fill) fill.style.height = `${fillPct}%`;
      }
    });
  });
}

function renderTurnStepperHtml(game, ctx) {
  if (game.phase === 'initial_pick') {
    return `
      <div class="shark-stepper">
        <span class="shark-step-pill active"><strong>🎁</strong> ${L(ctx, 'เลือกหุ้นฟรีคนละ 1 ใบ (วนตามเข็มนาฬิกา)', '每人免费选 1 股（顺时针）')}</span>
      </div>
    `;
  }
  const steps = [
    { id: 'trade_before', num: '1', label: L(ctx, 'ซื้อ/ขายก่อนทอย', '掷骰前买卖') },
    { id: 'place_building', num: '2', label: L(ctx, 'ทอยเต๋า & วางตึก', '掷骰并建楼') },
    { id: 'trade_after', num: '3', label: L(ctx, 'ซื้อ/ขายหลังวาง', '建楼后买卖') },
  ];
  const curIdx = steps.findIndex((s) => s.id === game.phase);
  return `
    <div class="shark-stepper">
      ${steps
        .map((s, idx) => {
          const cls = idx === curIdx ? 'active' : curIdx > idx ? 'done' : '';
          return `<span class="shark-step-pill ${cls}"><strong>${s.num}</strong> ${s.label}</span>`;
        })
        .join('<span class="shark-step-arrow">›</span>')}
    </div>
  `;
}

const SHARK_COLOR_EMOJI = {
  red: '🔴',
  blue: '🔵',
  green: '🟢',
  yellow: '🟡',
  black: '⬛',
  gray: '⬜',
};

function detectSharkLogColor(entry) {
  const direct = entry?.pieceColor || entry?.company;
  if (direct && SHARK_COLOR_EMOJI[direct]) return direct;
  const txt = String(entry?.text || '');
  if (/ตึกดำ|黑塔/.test(txt)) return 'black';
  if (/ตึกเทา|灰塔/.test(txt)) return 'gray';
  if (/แดง|红/.test(txt)) return 'red';
  if (/น้ำเงิน|蓝/.test(txt)) return 'blue';
  if (/เขียว|绿/.test(txt)) return 'green';
  if (/เหลือง|黄/.test(txt)) return 'yellow';
  return null;
}

function openSharkGameOverModal(game, snapshot, isHost, isSpec, ctx) {
  clearSharkEndgameTimers();
  const S = ctx.CONFIG.SHARK;
  const companies = S.COMPANIES;

  ctx.openModal(L(ctx, '🏆 สรุปผลเกม Shark (ชาร์ค)', '🏆 鲨鱼大亨终局结算'), (body, footer) => {
    const standings = game.standings || [];
    const winners = standings.filter((s) => s.rank === 1);

    const hero = document.createElement('div');
    hero.className = 'shark-go-hero';
    hero.innerHTML = `
      <div class="shark-go-winner">
        👑 ${
          winners.length > 1
            ? `${L(ctx, 'แชมป์ร่วม', '并列首富')}: ${winners.map((w) => ctx.escapeHtml(ctx.localizeText?.(w.name) || w.name)).join(' & ')}`
            : `${L(ctx, 'เจ้าแห่งตลาดหุ้น', '华尔街大亨')}: ${ctx.escapeHtml(ctx.localizeText?.(winners[0]?.name || '') || winners[0]?.name || '')}`
        }
      </div>
      <div class="muted-label">${ctx.escapeHtml(ctx.localizeText?.(game.endReason || '') || '')}</div>
      <div class="shark-go-prices" data-no-i18n="1">
        ${companies
          .map((col) => {
            const p = game.prices?.[col] || 0;
            return `<span class="shark-go-price-chip col-${col}">${SHARK_COLOR_EMOJI[col]} ${ctx.escapeHtml(compShort(col, ctx))} <strong>$${p}K</strong></span>`;
          })
          .join('')}
      </div>
    `;
    body.appendChild(hero);

    // Build each player's step-by-step animated valuation card!
    const revealSteps = [];
    for (const s of standings) {
      const botMeta =
        s.isBot && ctx.getBotDifficultyMeta
          ? ctx.getBotDifficultyMeta(s.botDifficulty || game.botDifficulty || 'hard')
          : null;
      const botChip = botMeta
        ? ` <span class="azul-bot-diff-chip diff-${ctx.escapeHtml(botMeta.id)}" data-no-i18n="1">🤖 ${ctx.escapeHtml(botMeta.shortLabel)}</span>`
        : '';
      const dispName = ctx.localizeText?.(s.name) || s.name;

      const card = document.createElement('div');
      card.className = `shark-go-card ${s.rank === 1 ? 'is-winner' : ''}`;
      card.setAttribute('data-no-i18n', '1');
      card.innerHTML = `
        <div class="shark-go-card-top">
          <div class="shark-go-name">
            <span class="shark-go-rank">#${s.rank}</span>
            <strong>${ctx.escapeHtml(dispName)}</strong>${botChip}
            ${ctx.thinkTimerChipHtml?.(snapshot, s.id, { compact: true }) || ''}
          </div>
          <div class="shark-go-total-box">
            <span class="shark-go-running-val">$0K</span>
          </div>
        </div>
        <div class="shark-go-steps"></div>
        <div class="shark-go-formula is-pending">
          💵 ${L(ctx, 'เงินสด', '现金')} $${s.cash}K + 📈 ${L(ctx, 'หุ้นรวม', '股票合计')} $${s.stockValue}K = <strong>💎 $${s.netWorth}K</strong>
        </div>
      `;
      body.appendChild(card);

      const stepsWrap = card.querySelector('.shark-go-steps');
      const totalEl = card.querySelector('.shark-go-running-val');
      const formulaEl = card.querySelector('.shark-go-formula');

      // Step 0: Cash
      let running = s.cash || 0;
      const cashStep = document.createElement('span');
      cashStep.className = 'shark-go-step is-cash';
      cashStep.innerHTML = `💵 ${L(ctx, 'เงินสด', '现金')} <strong>$${s.cash}K</strong>`;
      stepsWrap.appendChild(cashStep);
      revealSteps.push({ el: cashStep, totalEl, val: running, sound: 'click' });

      // Steps 1..k: Each held stock company with emoji + qty × price = subtotal!
      let heldAny = false;
      for (const col of companies) {
        const qty = s.shares?.[col] || 0;
        if (qty <= 0) continue;
        heldAny = true;
        const unitPrice = game.prices?.[col] || 0;
        const subVal = qty * unitPrice;
        running += subVal;
        const chip = document.createElement('span');
        chip.className = `shark-go-step col-${col}`;
        chip.innerHTML = `+ ${SHARK_COLOR_EMOJI[col]} ${ctx.escapeHtml(compShort(col, ctx))} ${qty}×$${unitPrice}K = <strong>$${subVal}K</strong>`;
        stepsWrap.appendChild(chip);
        revealSteps.push({ el: chip, totalEl, val: running, sound: 'tick' });
      }
      if (!heldAny) {
        const noneChip = document.createElement('span');
        noneChip.className = 'shark-go-step is-none';
        noneChip.textContent = `+ 📜 ${L(ctx, 'ไม่มีหุ้น ($0K)', '无持股 ($0K)')}`;
        stepsWrap.appendChild(noneChip);
        revealSteps.push({ el: noneChip, totalEl, val: running, sound: null });
      }

      // Final lock-in step for this player
      revealSteps.push({
        el: formulaEl,
        totalEl,
        val: s.netWorth,
        isFinalPlayer: true,
        isWinner: s.rank === 1,
        sound: s.rank === 1 ? 'coin' : null,
      });
    }

    // Play step-by-step tally animation!
    const finishAllNow = () => {
      clearSharkEndgameTimers();
      for (const st of revealSteps) {
        st.el.classList.add('is-shown');
        st.el.classList.remove('is-pending');
        st.totalEl.textContent = `💎 $${st.val}K`;
        if (st.isFinalPlayer) st.totalEl.classList.add('is-final');
      }
    };

    const stepIntervalMs = Math.max(170, Math.min(300, Math.floor(2800 / Math.max(1, revealSteps.length))));
    revealSteps.forEach((st, idx) => {
      const t = setTimeout(() => {
        if (!st.el.isConnected) return;
        st.el.classList.add('is-shown');
        st.el.classList.remove('is-pending');
        st.totalEl.textContent = st.isFinalPlayer ? `💎 $${st.val}K` : `$${st.val}K`;
        st.totalEl.classList.remove('is-bump');
        void st.totalEl.offsetWidth;
        st.totalEl.classList.add('is-bump');
        if (st.isFinalPlayer) st.totalEl.classList.add('is-final');
        if (st.sound === 'tick') ctx.SFX?.tileClack?.(1.0 + (idx % 5) * 0.08);
        else if (st.sound === 'coin') ctx.SFX?.coin?.();
      }, 180 + idx * stepIntervalMs);
      sharkEndgameTimers.push(t);
    });

    const skipBtn = document.createElement('button');
    skipBtn.className = 'btn btn-outline';
    skipBtn.textContent = L(ctx, '⏩ แสดงยอดรวมทันที', '⏩ 立即显示总计');
    skipBtn.onclick = () => {
      ctx.SFX?.click?.();
      finishAllNow();
    };
    footer.appendChild(skipBtn);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn btn-outline';
    closeBtn.textContent = L(ctx, 'ดูกระดาน', '查看棋盘');
    closeBtn.onclick = () => {
      clearSharkEndgameTimers();
      sharkDismissedGameOver = true;
      ctx.closeModal();
    };
    footer.appendChild(closeBtn);

    if (isHost && !isSpec) {
      const rematch = document.createElement('button');
      rematch.className = 'btn btn-primary';
      rematch.textContent = L(ctx, '🔄 เล่นใหม่อีกครั้ง', '🔄 再来一局');
      rematch.onclick = async () => {
        clearSharkEndgameTimers();
        const res = await ctx.api(`/api/rooms/${snapshot.code}/restart`, { mode: 'rematch' });
        sharkDismissedGameOver = false;
        ctx.closeModal();
        ctx.applyApiSnapshot(res);
      };
      footer.appendChild(rematch);
    }
  });
}

export function renderSharkGame(root, snapshot, ctx) {
  const S = ctx.CONFIG.SHARK;
  const game = snapshot.game;
  const companies = S.COMPANIES;
  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';
  const isHost = !isSpec && snapshot.hostId === snapshot.viewerId;
  const active = game.players.find((p) => p.id === game.currentTurnPlayerId) || game.players[0];
  const isMyAction = Boolean(self && active && active.id === self.id && game.phase !== 'gameover');
  const isBotThinking = Boolean(active && active.isBot && game.phase !== 'gameover');

  // Auto-reset local Trade Cart whenever room, turn, phase, or active player changes
  const phaseKey = `${snapshot.code}:${game.turnNumber}:${game.phase}:${game.currentTurnPlayerId}`;
  if (sharkCartPhaseKey !== phaseKey) {
    sharkCartPhaseKey = phaseKey;
    sharkTradeCart = { red: 0, blue: 0, green: 0, yellow: 0 };
  }

  // Detect new server version for VFX, SFX, and cash/price deltas
  const isNewVersion = sharkPrevRoomCode === snapshot.code && snapshot.version > sharkPrevVersion;
  const shouldPlayDiceRoll = Boolean(
    isNewVersion && game.lastRoll && game.lastRoll.rollSeq && game.lastRoll.rollSeq !== sharkPrevRollSeq
  );
  const isNewEvent = Boolean(isNewVersion && game.lastEvent?.seq && game.lastEvent.seq !== sharkPrevEventSeq);

  const curPlacementKey = game.lastPlacement
    ? `${game.lastPlacement.turn}:${game.lastPlacement.r}:${game.lastPlacement.c}:${game.lastPlacement.pieceType}`
    : null;
  const isJustPlaced = Boolean(isNewVersion && curPlacementKey && curPlacementKey !== sharkPrevPlacementKey);

  const cashDeltas = {};
  const priceChanged = {};
  const prevPricesSnapshot = isNewVersion && sharkPrevPrices ? { ...sharkPrevPrices } : { ...game.prices };
  if (isNewVersion) {
    for (const p of game.players) {
      const prev = sharkPrevCashMap[p.id];
      if (typeof prev === 'number' && p.cash !== prev) {
        cashDeltas[p.id] = p.cash - prev;
      }
    }
    if (sharkPrevPrices) {
      for (const col of companies) {
        const d = (game.prices[col] || 0) - (sharkPrevPrices[col] || 0);
        if (d !== 0) priceChanged[col] = d;
      }
    }
    if (isJustPlaced && game.lastPlacement?.swallowed?.length > 0) {
      ctx.SFX?.sharkBite?.();
    } else if (game.phase === 'gameover') {
      ctx.SFX?.fanfare?.();
    }
  }
  sharkPrevRoomCode = snapshot.code;
  sharkPrevVersion = snapshot.version || 0;
  if (game.lastRoll?.rollSeq) sharkPrevRollSeq = game.lastRoll.rollSeq;
  if (game.lastEvent?.seq) sharkPrevEventSeq = game.lastEvent.seq;
  if (curPlacementKey) sharkPrevPlacementKey = curPlacementKey;
  sharkPrevCashMap = Object.fromEntries(game.players.map((p) => [p.id, p.cash]));
  sharkPrevPrices = { ...game.prices };

  // Validate cart against latest server state
  const canTrade = Boolean(isMyAction && (game.phase === 'trade_before' || game.phase === 'trade_after'));
  if (!canTrade || !simulateTradeCart(game, self, sharkTradeCart, companies, S.MAX_BUYS_PER_TURN).valid) {
    sharkTradeCart = { red: 0, blue: 0, green: 0, yellow: 0 };
  }
  const cartInfo = getCartCapabilities(game, self, sharkTradeCart, companies, S.MAX_BUYS_PER_TURN);
  const cartBase = cartInfo.base;
  const hasCart = Boolean(canTrade && cartBase.valid && cartBase.hasChanges);

  document.title = isMyAction
    ? L(ctx, '🔔 ตาคุณแล้ว! — Shark', '🔔 轮到你了！ — 鲨鱼大亨')
    : L(ctx, `รอบที่ ${game.round} — Shark`, `第 ${game.round} 轮 — 鲨鱼大亨`);

  // Determine which piece type is active when placing (2022 Black/Gray also permit choosing any of the 4 companies!)
  let activePieceType = null;
  let needsWildCompanyPicker = false;
  let allowBoardFallback = true;
  let pickerOptions = [];
  const wildLegalCounts = {};
  if (game.phase === 'place_building' && game.lastRoll) {
    const cf = game.lastRoll.companyFace;
    if (cf === 'any' || cf === 'black' || cf === 'gray') {
      needsWildCompanyPicker = true;
      pickerOptions =
        cf === 'black'
          ? [...((game.specialLeft?.black || 0) > 0 ? ['black'] : []), ...companies]
          : cf === 'gray'
            ? [...((game.specialLeft?.gray || 0) > 0 ? ['gray'] : []), ...companies]
            : [...companies];
      const inZoneCounts = {};
      for (const opt of pickerOptions) {
        const hasSupply =
          opt === 'black'
            ? (game.specialLeft?.black || 0) > 0
            : opt === 'gray'
              ? (game.specialLeft?.gray || 0) > 0
              : (game.buildingsLeft?.[opt] || 0) > 0;
        inZoneCounts[opt] = hasSupply ? computeClientLegalMap(game, opt, companies, false).map.size : 0;
      }
      allowBoardFallback = pickerOptions.every((opt) => (inZoneCounts[opt] || 0) === 0);
      for (const opt of pickerOptions) {
        const hasSupply =
          opt === 'black'
            ? (game.specialLeft?.black || 0) > 0
            : opt === 'gray'
              ? (game.specialLeft?.gray || 0) > 0
              : (game.buildingsLeft?.[opt] || 0) > 0;
        wildLegalCounts[opt] = allowBoardFallback
          ? hasSupply
            ? computeClientLegalMap(game, opt, companies, true).map.size
            : 0
          : inZoneCounts[opt];
      }
      const isNewPickerRoll = sharkPickerRollSeq !== (game.lastRoll.rollSeq || 0);
      if (isNewPickerRoll || !pickerOptions.includes(sharkChosenWildCompany) || (wildLegalCounts[sharkChosenWildCompany] || 0) <= 0) {
        sharkPickerRollSeq = game.lastRoll.rollSeq || 0;
        sharkChosenWildCompany =
          pickerOptions.find((opt) => (wildLegalCounts[opt] || 0) > 0) || pickerOptions[0] || 'red';
      }
      activePieceType = sharkChosenWildCompany;
    } else {
      activePieceType = (game.buildingsLeft?.[cf] || 0) > 0 ? cf : null;
    }
  }

  const analysis = analyzeClientGrid(game.grid, companies);
  const legalResult =
    isMyAction && game.phase === 'place_building'
      ? computeClientLegalMap(game, activePieceType, companies, allowBoardFallback)
      : { map: new Map(), fellBackToAnyZone: false };
  const legalMap = legalResult.map;

  const activeDispName = ctx.localizeText?.(active?.name || '') || active?.name || '';
  const winnerDispName = ctx.localizeText?.(game.standings?.[0]?.name || '') || game.standings?.[0]?.name || '';
  const bannerTitle =
    game.phase === 'gameover'
      ? L(ctx, `🏆 ${winnerDispName}`, `🏆 ${winnerDispName}`)
      : isMyAction
        ? L(ctx, `✨ ตาคุณ!`, `✨ 轮到你!`)
        : isBotThinking
          ? L(ctx, `🤖 ${activeDispName} คิดอยู่...`, `🤖 ${activeDispName} 思考中...`)
          : L(ctx, `⏳ ตา ${activeDispName}`, `⏳ 等待 ${activeDispName}`);

  const previewBuysUsed = canTrade && cartBase.valid ? cartBase.simBuysUsed : game.turnBuysUsed || 0;
  const bannerSub =
    game.phase === 'initial_pick'
      ? L(ctx, 'เลือกหุ้นฟรี 1 ใบ', '免费选 1 股')
      : game.phase === 'place_building' && game.lastRoll
      ? L(ctx, 'คลิกช่องทองวางตึก', '点击金格建楼')
      : L(ctx, `โควตา ${previewBuysUsed}/${S.MAX_BUYS_PER_TURN}`, `额度 ${previewBuysUsed}/${S.MAX_BUYS_PER_TURN}`);

  // End-Game Market Race stats (all 3 official endgame triggers: $15K price, 15 buildings, or 88 shares sold out)
  const maxPriceNow = Math.max(...companies.map((c) => game.prices[c] || 0));
  const minBuildLeft = Math.min(...companies.map((c) => game.buildingsLeft[c] || 0));
  const maxBuiltNow = Math.max(0, 15 - minBuildLeft);
  const totalSharesLeft = companies.reduce((s, c) => s + (game.sharesLeft[c] || 0), 0);
  const raceHot = maxPriceNow >= 11 || minBuildLeft <= 3 || totalSharesLeft <= 12;

  // Scoreboard Strip (with live cash preview on own card when cart has items!)
  const scoreCardsHtml = game.players
    .map((p) => {
      const c = ctx.colorInfo(p.color);
      const isTurn = p.id === game.currentTurnPlayerId && game.phase !== 'gameover';
      const isMe = p.id === self?.id;
      const stockVal = companies.reduce((sum, col) => sum + (p.shares[col] || 0) * (game.prices[col] || 0), 0);
      const netWorth = p.cash + stockVal;
      const botMeta =
        p.isBot && ctx.getBotDifficultyMeta
          ? ctx.getBotDifficultyMeta(p.botDifficulty || game.botDifficulty || 'hard')
          : null;
      const botBadge = botMeta
        ? `<span class="azul-bot-diff-chip diff-${ctx.escapeHtml(botMeta.id)}" data-no-i18n="1">${ctx.escapeHtml(botMeta.shortLabel)}</span>`
        : '';
      const thinkPill =
        isTurn && p.isBot
          ? `<span class="bot-thinking-pill" data-no-i18n="1">${L(ctx, '💭 กำลังคิด', '💭 思考中')}</span>`
          : '';
      const sharePips = companies
        .filter((col) => (p.shares[col] || 0) > 0)
        .map(
          (col) =>
            `<span class="shark-mini-share" style="background:${S.COMPANY_META[col].hex}">${p.shares[col]}</span>`
        )
        .join('');
      const dispName = ctx.localizeText?.(p.name) || p.name;
      const cashDisplay =
        isMe && hasCart && cartBase.simCash !== p.cash
          ? `💵 $${p.cash}K → <strong>$${cartBase.simCash}K</strong>`
          : `💵 $${p.cash}K`;
      return `
        <div class="shark-score-card ${isTurn ? 'active-turn' : ''} ${isMe ? 'is-self' : ''}" data-shark-player="${ctx.escapeHtml(p.id)}">
          <div class="shark-score-top">
            <span class="azul-score-peg" style="background:${c.hex}"></span>
            <strong>${ctx.escapeHtml(dispName)}${p.isBot ? ' 🤖' : ''}</strong>
            ${botBadge}
            ${thinkPill}
          </div>
          <div class="shark-score-stats">
            <span class="shark-cash-chip ${isMe && hasCart ? 'is-preview' : ''}">${cashDisplay}</span>
            <span class="shark-shares-inline">${sharePips || '<small style="opacity:.55">—</small>'}</span>
            ${ctx.thinkTimerChipHtml?.(snapshot, p.id, { compact: true }) || ''}
            <span class="shark-worth-val">💎 $${netWorth}K</span>
          </div>
        </div>
      `;
    })
    .join('');

  // Build 12x12 Real-Board Stepped-Diamond Grid HTML (with Active Rolled-Zone Spotlight & legacy 10x10 compat!)
  const gridSize = Array.isArray(game.grid) && game.grid.length > 0 ? game.grid.length : S.GRID_SIZE;
  const gridMid = Math.floor(gridSize / 2) - 1;
  const gridCenter = (gridSize - 1) / 2;
  const isPlaceTurn = Boolean(isMyAction && game.phase === 'place_building');
  const lastPl = game.lastPlacement;
  const rolledZone = game.phase === 'place_building' && game.lastRoll && !legalResult.fellBackToAnyZone ? game.lastRoll.zoneFace : null;
  const cellsHtml = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const zone = getCellZone(r, c, gridSize);
      const val = game.grid[r][c];
      const legal = legalMap.get(`${r},${c}`);
      const isLast = Boolean(lastPl && lastPl.r === r && lastPl.c === c);
      const cid = analysis.compIdAt[r][c];
      const clusterSize = cid !== -1 ? analysis.components[cid].size : 1;

      const dist = Math.hypot(r - gridCenter, c - gridCenter);
      const ringCls = zone === 'shark' ? '' : dist < gridSize * 0.36 ? 'ring-in' : dist < gridSize * 0.51 ? 'ring-mid' : 'ring-out';
      const sbClasses = [];
      if (zone === 'shark') {
        if (r === 0 || getCellZone(r - 1, c, gridSize) !== 'shark') sbClasses.push('sb-t');
        if (c === gridSize - 1 || getCellZone(r, c + 1, gridSize) !== 'shark') sbClasses.push('sb-r');
        if (r === gridSize - 1 || getCellZone(r + 1, c, gridSize) !== 'shark') sbClasses.push('sb-b');
        if (c === 0 || getCellZone(r, c - 1, gridSize) !== 'shark') sbClasses.push('sb-l');
      }
      const qDivCls = [
        zone !== 'shark' && c === gridMid && getCellZone(r, gridMid + 1, gridSize) !== 'shark' ? 'qdiv-r' : '',
        zone !== 'shark' && r === gridMid && getCellZone(gridMid + 1, c, gridSize) !== 'shark' ? 'qdiv-b' : '',
      ].filter(Boolean).join(' ');

      const isTakeoverCell = Boolean(legal && legal.swallowed.length > 0);
      const isRolledZone = Boolean(rolledZone && rolledZone !== 'any' && zone === rolledZone);
      const isDimmedZone = Boolean(rolledZone && rolledZone !== 'any' && zone !== rolledZone);
      const numWatermark =
        zone !== 'shark' && !val
          ? `<span class="shark-cell-num ${legal ? 'is-faint' : ''}">${zone}</span>`
          : '';
      cellsHtml.push(`
        <button type="button"
          class="shark-cell zone-${zone} ${ringCls} ${sbClasses.join(' ')} ${qDivCls} ${val ? `has-tower tower-${val}` : ''} ${legal ? 'is-legal' : isPlaceTurn ? 'is-not-legal' : ''} ${isTakeoverCell ? 'is-takeover' : ''} ${isLast ? 'is-last-placed' : ''} ${isLast && isJustPlaced ? 'is-just-placed' : ''} ${isRolledZone ? 'is-rolled-zone' : ''} ${isDimmedZone ? 'is-dimmed-zone' : ''}"
          data-shark-cell="${r},${c}"
          ${legal ? '' : isPlaceTurn ? 'aria-disabled="true"' : 'disabled'}>
          ${numWatermark}
          ${val ? skyscraperSvg(val, clusterSize, ctx) : legal ? `<span class="shark-legal-dot">${isTakeoverCell ? '🦈' : '+'}</span>` : ''}
        </button>
      `);
    }
  }

  // Dice Display
  const roll = game.lastRoll;
  const compFaceObj = formatCompFace(roll?.companyFace, ctx);
  const zoneFaceObj = formatZoneFace(roll?.zoneFace, ctx);

  // Stock Market Rows (Interactive Trade Cart + Price Movement Pulse)
  const buysLeftNow = canTrade && cartBase.valid ? cartBase.buysLeft : S.MAX_BUYS_PER_TURN - (game.turnBuysUsed || 0);
  const stockCardsHtml = companies
    .map((col) => {
      const meta = S.COMPANY_META[col];
      const price = game.prices[col] || 0;
      const isHalted = price < 1;
      const bLeft = game.buildingsLeft[col] || 0;
      const isUnopened = isHalted && bLeft >= 15;
      const sLeft = canTrade && cartBase.valid ? cartBase.simSharesLeft[col] : game.sharesLeft[col] || 0;
      const myQty = self?.shares?.[col] || 0;
      const pct = Math.min(100, Math.round((price / S.MAX_PRICE) * 100));
      const cap = cartInfo.perCompany[col];
      const pending = cap.pending;
      const pendingCost = Math.abs(pending) * price;
      const pDelta = priceChanged[col] || 0;

      const pendingBadgeHtml = isUnopened
        ? `<span class="shark-cart-badge is-halted">⏸ ${L(ctx, 'ยังไม่เปิดตึก ($0K) — รอวางตึกแรก', '尚未建楼 ($0K) — 建楼后开放买卖')}</span>`
        : isHalted
          ? `<span class="shark-cart-badge is-halted">⏸ ${L(ctx, 'พักตลาด ($0K) — รอวางตึกใหม่', '停牌 ($0K) — 需新建大楼复牌')}</span>`
          : pending > 0
            ? `<span class="shark-cart-badge is-buy">${L(ctx, `จะซื้อ +${pending} (-$${pendingCost}K)`, `拟买 +${pending} (-$${pendingCost}K)`)}</span>`
            : pending < 0
              ? `<span class="shark-cart-badge is-sell">${L(ctx, `จะขาย ${pending} (+$${pendingCost}K)`, `拟卖 ${pending} (+$${pendingCost}K)`)}</span>`
              : '';

      const ownLabel =
        pending !== 0
          ? `${L(ctx, 'ถือ', '持')} ${myQty} → <strong>${cap.afterQty}</strong>`
          : `${L(ctx, 'ถือ', '持')} ${myQty}`;

      const maxBtnLabel = isUnopened
        ? L(ctx, 'ยังไม่เปิด', '未开盘')
        : isHalted
          ? L(ctx, 'พักตลาด', '停牌')
          : (game.sharesLeft[col] || 0) <= 0
            ? L(ctx, 'หมด', '售罄')
            : cap.maxAddQty >= 1
              ? `+${cap.maxAddQty}`
              : L(ctx, 'เต็ม', '满额');

      const priceDeltaChip =
        pDelta > 0
          ? `<span class="shark-pdelta up">▲+${pDelta}</span>`
          : pDelta < 0
            ? `<span class="shark-pdelta down">▼${pDelta}</span>`
            : '';

      return `
        <div class="shark-stock-row ${isHalted ? 'is-halted' : ''} ${pending > 0 ? 'has-cart-buy' : pending < 0 ? 'has-cart-sell' : ''} ${pDelta > 0 ? 'is-price-up' : pDelta < 0 ? 'is-price-down' : ''}" style="--corp-hex:${meta.hex}">
          <img class="shark-stock-art" src="${meta.art}" alt="" />
          <div class="shark-stock-mid">
            <div class="shark-stock-head">
              <strong>${ctx.escapeHtml(compName(col, ctx))}</strong>
              <span class="shark-price-pill">$${price}K ${priceDeltaChip}</span>
            </div>
            <div class="shark-price-bar"><span style="width:${pct}%;background:${meta.hex}"></span></div>
            <div class="shark-stock-meta">
              <span>🏢 ${bLeft}/15</span>
              <span>📜 ${sLeft}/${S.SHARES_PER_COMPANY || 22}</span>
              <span class="shark-own-tag">${ownLabel}</span>
            </div>
            ${pendingBadgeHtml ? `<div class="shark-cart-badge-row">${pendingBadgeHtml}</div>` : ''}
          </div>
          <div class="shark-stock-btns">
            <button type="button" class="btn btn-sm btn-outline shark-qty-btn" data-shark-step="${col}:-1" ${canTrade && cap.canMinus ? '' : 'disabled'} title="${L(ctx, 'ลดจำนวนซื้อ / ขาย 1 ใบ', '减少买入 / 卖出 1 股')}">−</button>
            <button type="button" class="btn btn-sm btn-primary shark-qty-btn" data-shark-step="${col}:1" ${canTrade && cap.canPlus ? '' : 'disabled'} title="${L(ctx, 'เพิ่มจำนวนซื้อ / ลดจำนวนขาย 1 ใบ', '增加买入 / 减少卖出 1 股')}">+</button>
            <button type="button" class="btn btn-sm btn-secondary" data-shark-set="${col}:${cap.maxTargetBuy}" ${canTrade && cap.maxAddQty >= 1 ? '' : 'disabled'}>${maxBtnLabel}</button>
            <button type="button" class="btn btn-sm btn-ghost" data-shark-set="${col}:${-myQty}" ${canTrade && cap.canSellAll ? '' : 'disabled'}>${L(ctx, 'ขายหมด', '全卖')}</button>
          </div>
        </div>
      `;
    })
    .join('');

  // Trade Cart Summary & Confirm Bar
  let tradeCartBarHtml = '';
  if (hasCart) {
    const parts = [];
    if (cartBase.totalBuy > 0) parts.push(L(ctx, `ซื้อ ${cartBase.totalBuy} ใบ`, `买 ${cartBase.totalBuy} 股`));
    if (cartBase.totalSell > 0) parts.push(L(ctx, `ขาย ${cartBase.totalSell} ใบ`, `卖 ${cartBase.totalSell} 股`));
    const deltaStr =
      cartBase.cashDelta > 0
        ? `+$${cartBase.cashDelta}K`
        : cartBase.cashDelta < 0
          ? `-$${Math.abs(cartBase.cashDelta)}K`
          : '$0K';
    tradeCartBarHtml = `
      <div class="shark-trade-cart-bar">
        <div class="shark-cart-summary">
          <div>🛒 <strong>${parts.join(' • ')}</strong> (${deltaStr})</div>
          <div class="shark-cart-sub">
            💵 $${self.cash}K → <strong>$${cartBase.simCash}K</strong> •
            ${L(ctx, `โควตาซื้อ ${cartBase.simBuysUsed}/${S.MAX_BUYS_PER_TURN}`, `购股额度 ${cartBase.simBuysUsed}/${S.MAX_BUYS_PER_TURN}`)}
          </div>
        </div>
        <div class="shark-cart-actions">
          <button type="button" id="shark-cart-commit" class="btn btn-sm btn-primary">✅ ${L(ctx, 'ยืนยันซื้อขาย', '确认交易')}</button>
          <button type="button" id="shark-cart-clear" class="btn btn-sm btn-outline">↩️ ${L(ctx, 'ล้าง', '清空')}</button>
        </div>
      </div>
    `;
  } else if (canTrade) {
    const allUnopened = companies.every((c) => (game.prices[c] || 0) < 1);
    const myTotalShares = companies.reduce((s, c) => s + (self?.shares?.[c] || 0), 0);
    const needsSeedCash = (self?.cash || 0) <= 0 && myTotalShares === 0;
    tradeCartBarHtml = `
      <div class="shark-cart-tip">
        💡 ${
          allUnopened
            ? L(
                ctx,
                'ยังไม่มีตึกเปิดบนกระดาน (ซื้อหุ้นไม่ได้) — กด 🎲 ทอยลูกเต๋า เพื่อวางตึกแรกเปิดตลาด ($1K) และรับเงินทุนก้อนแรก!',
                '棋盘尚未建造任何大楼（暂不可买股）— 请点击 🎲 掷双骰 建造首栋大楼开盘 ($1K) 并获取启动资金！'
              )
            : needsSeedCash
              ? L(
                  ctx,
                  'เริ่มเกมเงินสด $0K — กด 🎲 ทอยลูกเต๋า เพื่อวางตึกรับโบนัสเงินทุนก้อนแรกก่อน แล้วค่อยซื้อหุ้น!',
                  '开局现金 $0K — 请先点击 🎲 掷双骰 建楼赚取第一笔启动资金，然后再购股！'
                )
              : L(
                  ctx,
                  'กด + / − ปรับจำนวนได้อิสระ (กดลดไม่เสียโควตา!) แล้วกดยืนยันหรือทอยเต๋าได้เลย',
                  '自由点击 + / − 调整数量（减少不消耗额度！），可直接确认或直接掷骰'
                )
        }
      </div>
    `;
  }

  // Piece Picker when rolled ★ / ⬛ / ⬜
  const wildPickerTitle =
    game.lastRoll?.companyFace === 'black'
      ? `⬛ ${L(ctx, 'ทอยได้ดำ — เลือกวาง ตึกดำ หรือ 4 สีบริษัท:', '掷出黑塔 — 可选放 黑塔 或 4 色公司：')}`
      : game.lastRoll?.companyFace === 'gray'
        ? `⬜ ${L(ctx, 'ทอยได้เทา — เลือกวาง ตึกเทา หรือ 4 สีบริษัท:', '掷出灰塔 — 可选放 灰塔 或 4 色公司：')}`
        : `★ ${L(ctx, 'เลือกบริษัทที่จะวาง:', '选择要建造的公司:')}`;
  const wildPickerHtml =
    isMyAction && needsWildCompanyPicker
      ? `
        <div class="shark-wild-picker">
          <span>${wildPickerTitle}</span>
          ${pickerOptions
            .map((opt) => {
              const legalCnt = wildLegalCounts[opt] || 0;
              const supplyLeft =
                opt === 'black'
                  ? game.specialLeft?.black || 0
                  : opt === 'gray'
                    ? game.specialLeft?.gray || 0
                    : game.buildingsLeft?.[opt] || 0;
              const hex = opt === 'black' ? '#0f172a' : opt === 'gray' ? '#475569' : S.COMPANY_META[opt].hex;
              const label =
                opt === 'black'
                  ? L(ctx, '⬛ ตึกดำ', '⬛ 黑塔')
                  : opt === 'gray'
                    ? L(ctx, '⬜ ตึกเทา', '⬜ 灰塔')
                    : compShort(opt, ctx);
              const infoTxt = supplyLeft > 0 && legalCnt <= 0 ? L(ctx, 'วางไม่ได้', '无位') : supplyLeft;
              return `
            <button type="button" class="shark-wild-btn ${sharkChosenWildCompany === opt ? 'active' : ''}" style="--corp-hex:${hex}" data-shark-wild="${opt}" ${legalCnt <= 0 ? 'disabled' : ''}>
              ${ctx.escapeHtml(label)} (${infoTxt})
            </button>
          `;
            })
            .join('')}
        </div>
      `
      : '';

  // Primary Turn Action CTA
  let turnCtaHtml = '';
  if (game.phase === 'gameover') {
    turnCtaHtml = `<button type="button" id="shark-open-summary" class="btn btn-primary" style="width:100%">🏆 ${L(ctx, 'ดูสรุปผลเกม', '查看终局结算')}</button>`;
  } else if (!isMyAction) {
    turnCtaHtml = `
      <div class="shark-wait-banner">
        ${
          isBotThinking
            ? `<span class="bot-think-dots"><span></span><span></span><span></span></span> ${L(ctx, `บอท ${activeDispName} กำลังคิดกลยุทธ์...`, `机器人 ${activeDispName} 思考策略中...`)}`
            : L(ctx, `รอ ${activeDispName} ดำเนินการ...`, `等待 ${activeDispName} 操作...`)
        }
      </div>
    `;
  } else if (game.phase === 'initial_pick') {
    turnCtaHtml = `
      <div class="shark-pick-panel">
        <div class="shark-pick-title">🎁 ${L(ctx, 'เลือกหุ้นฟรี 1 ใบ (สีไหนก็ได้ ซ้ำกับคนอื่นได้)', '免费选 1 股（任意颜色，可与他人重复）')}</div>
        <div class="shark-pick-grid">
          ${companies
            .map((col) => {
              const meta = S.COMPANY_META[col];
              const left = game.sharesLeft[col] || 0;
              return `
              <button type="button" class="shark-pick-btn" style="--corp-hex:${meta.hex}" data-shark-pick="${col}" ${left > 0 ? '' : 'disabled'}>
                <img src="${meta.art}" alt="" />
                <strong>${SHARK_COLOR_EMOJI[col]} ${ctx.escapeHtml(compShort(col, ctx))}</strong>
                <small>$${game.prices[col] || 0}K • ${L(ctx, 'เหลือ', '余')} ${left}</small>
              </button>`;
            })
            .join('')}
        </div>
      </div>
    `;
  } else if (game.phase === 'trade_before') {
    turnCtaHtml = `
      <button type="button" id="shark-roll-btn" class="btn btn-primary btn-lg" style="width:100%">${
        hasCart
          ? `✅ ${L(ctx, 'ยืนยันหุ้น & 🎲 ทอยลูกเต๋า 2 ลูก!', '确认交易并 🎲 掷双骰！')}`
          : `🎲 ${L(ctx, 'ทอยลูกเต๋า 2 ลูก!', '掷双骰！')}`
      }</button>
    `;
  } else if (game.phase === 'place_building') {
    turnCtaHtml = `
      <div class="shark-cta-hint is-place">🏗️ ${L(ctx, 'ชี้ดูผลลัพธ์และคลิกช่องสีทองทางซ้ายเพื่อวางตึก!', '悬停预览收益，点击左侧金色格建造大楼！')}</div>
    `;
  } else if (game.phase === 'trade_after') {
    turnCtaHtml = `
      <button type="button" id="shark-end-turn-btn" class="btn btn-secondary btn-lg" style="width:100%">${
        hasCart
          ? `✅ ${L(ctx, 'ยืนยันหุ้น & จบตาของฉัน', '确认交易并结束回合')}`
          : `✅ ${L(ctx, `จบตาของฉัน (เหลือซื้อ ${buysLeftNow})`, `结束回合 (可买 ${buysLeftNow})`)}`
      }</button>
    `;
  }

  const latestEventText = game.lastEvent?.text
    ? ctx.localizeText?.(game.lastEvent.text) || game.lastEvent.text
    : game.log?.[0]?.text
      ? ctx.localizeText?.(game.log[0].text) || game.log[0].text
      : L(ctx, '🦈 ตลาดหุ้น Wall Street เปิดทำการแล้ว!', '🦈 华尔街交易所正式开盘！');

  const defaultPreviewText =
    isMyAction && game.phase === 'place_building'
      ? L(
          ctx,
          '✨ ชี้เมาส์บนช่องสีทองเพื่อดูตึกตัวอย่าง, เงินโบนัส + ปันผล และเป้ากลืนกิจการ!',
          '✨ 悬停金色格可预览大楼、奖金+分红与吞并目标！'
        )
      : L(ctx, '🏙️ ผังเมือง 12×12 • เขต 1–4 + 🦈 วงล้อมฉลาม (24 ช่อง)', '🏙️ 12×12 金融都市 • 1–4区 + 🦈 鲨鱼广场 (24 格)');

  root.innerHTML = `
    <header class="shark-hud-bar" data-no-i18n="1">
      <div class="shark-hud-left">
        <span class="brand-mini">🦈 ${L(ctx, 'Shark', '鲨鱼大亨')}</span>
        <span class="pill pill-year">${L(ctx, `R${game.round}`, `第${game.round}轮`)}</span>
        <span class="pill pill-mode">${game.sharkMode === 'classic' ? L(ctx, 'คลาสสิก', '经典') : L(ctx, '2022', '2022')}</span>
        <span class="pill pill-phase">${ctx.escapeHtml(getSharkPhaseShort(game.phase, ctx))}</span>
        <div class="turn-pill-banner ${isMyAction ? 'my-turn' : ''} ${isBotThinking ? 'bot-thinking' : ''}">
          <span class="turn-hero-crest" style="background:${ctx.colorInfo(active?.color).hex}"></span>
          <span class="turn-hero-title">${ctx.escapeHtml(bannerTitle)}</span>
          <span class="turn-hero-objective">${ctx.escapeHtml(bannerSub)}</span>
        </div>
      </div>
      <div class="shark-hud-right">
        <span class="pill pill-code">${ctx.escapeHtml(snapshot.code)}</span>
        <button id="shark-btn-practice" class="btn btn-sm btn-practice-accent" type="button">${ctx.t ? ctx.t('btnPracticeShort') : '🎓 ฝึกสอน'}</button>
        <button id="shark-btn-rules" class="btn btn-sm btn-outline" type="button">${L(ctx, '📖 กติกา', '📖 规则')}</button>
        <button id="shark-btn-lang" class="btn btn-sm btn-outline" type="button">${ctx.t ? ctx.t('langSwitchLabel') : '🌐 中文'}</button>
        <button id="shark-btn-sound" class="btn btn-sm btn-outline" type="button">${ctx.soundEnabled ? L(ctx, '🔊 เสียง', '🔊 音效') : L(ctx, '🔇 ปิดเสียง', '🔇 静音')}</button>
        <button id="shark-btn-menu" class="btn btn-sm btn-outline" type="button">${L(ctx, '☰ เมนู', '☰ 菜单')}</button>
      </div>
    </header>

    ${ctx.renderCoachBarHtml?.(snapshot) || ''}
    <div class="shark-score-strip" data-no-i18n="1">${scoreCardsHtml}</div>

    <main class="shark-arena" data-no-i18n="1">
      <section class="shark-board-panel">
        <div class="shark-board-meta-row">
          ${renderTurnStepperHtml(game, ctx)}
          <div class="shark-race-pill ${raceHot ? 'is-hot' : ''}" title="${L(ctx, 'จบเกมเมื่อราคาหุ้นแตะ $15K, บริษัทใดสร้างตึกครบ 15 หลัง หรือหุ้นหมดตลาด 88 ใบ', '股价达 $15K、任一公司建满 15 栋或 88 股全部售罄时终局')}">
            🏁 ${L(ctx, `สูงสุด $${maxPriceNow}/15K • ตึก ${maxBuiltNow}/15 • หุ้น ${totalSharesLeft}/88`, `最高 $${maxPriceNow}/15K • 楼 ${maxBuiltNow}/15 • 余股 ${totalSharesLeft}/88`)}
          </div>
        </div>
        <div class="shark-live-ticker ${isNewEvent ? 'is-fresh' : ''}">
          <span class="shark-ticker-tag">${L(ctx, '📢 ล่าสุด', '📢 动态')}</span>
          <span class="shark-ticker-msg">${ctx.escapeHtml(latestEventText)}</span>
          ${
            game.sharkMode === 'modern'
              ? `<span class="shark-special-counts">⬛${game.specialLeft?.black || 0} ⬜${game.specialLeft?.gray || 0}</span>`
              : ''
          }
        </div>
        <div id="shark-preview-bar" class="shark-preview-bar">${defaultPreviewText}</div>
        ${wildPickerHtml}
        <div class="shark-board-stage">
          <div class="shark-grid-wrap">
            <div class="shark-grid"${gridSize !== 12 ? ` style="grid-template-columns:repeat(${gridSize},1fr);grid-template-rows:repeat(${gridSize},1fr)"` : ''}>${cellsHtml.join('')}</div>
          </div>
          ${renderStockLadderHtml(game.prices, prevPricesSnapshot, priceChanged, companies, ctx)}
        </div>
      </section>

      <aside class="shark-side-panel">
        <div class="shark-card shark-dice-card">
          <div class="shark-dice-pair">
            <div class="shark-die-cube" style="--die-bg:${compFaceObj.bg}">
              <small>${L(ctx, 'เต๋าบริษัท', '公司骰')}</small>
              <strong>${compFaceObj.icon} ${ctx.escapeHtml(compFaceObj.label)}</strong>
            </div>
            <div class="shark-die-cube zone-cube" style="--die-bg:${zoneFaceObj.bg}">
              <small>${L(ctx, 'เต๋าเขต', '区域骰')}</small>
              <strong>${zoneFaceObj.icon} ${ctx.escapeHtml(zoneFaceObj.label)}</strong>
            </div>
          </div>
          <div class="shark-cta-wrap">${turnCtaHtml}</div>
        </div>

        <div class="shark-card shark-market-card">
          <div class="shark-card-hdr">
            <span>💹 ${L(ctx, 'กระดานหุ้น Wall Street', '华尔街股票交易所')}</span>
            <span class="shark-buy-quota ${previewBuysUsed >= S.MAX_BUYS_PER_TURN ? 'is-full' : ''}">
              ${L(ctx, `ซื้อ ${previewBuysUsed}/${S.MAX_BUYS_PER_TURN}`, `已购 ${previewBuysUsed}/${S.MAX_BUYS_PER_TURN}`)}
            </span>
          </div>
          <div class="shark-stocks-list">${stockCardsHtml}</div>
          ${tradeCartBarHtml}
        </div>

        <div class="shark-card shark-feed-card">
          <div class="feed-tabs">
            <button id="shark-tab-all" class="feed-tab ${sharkFeedMode === 'all' ? 'active' : ''}" type="button">📜 ${L(ctx, 'บันทึก', '记录')}</button>
            <button id="shark-tab-chat" class="feed-tab ${sharkFeedMode === 'chat' ? 'active' : ''}" type="button">💬 ${L(ctx, 'แชท', '聊天')}</button>
          </div>
          <div id="shark-log-list" class="game-log ${sharkFeedMode === 'chat' ? 'hidden' : ''}"></div>
          <div id="shark-chat-wrap" class="chat-box-wrap ${sharkFeedMode === 'chat' ? '' : 'hidden'}">
            <div id="shark-chat-messages" class="chat-messages"></div>
            <form id="shark-chat-form" class="chat-form">
              <input id="shark-chat-input" type="text" maxlength="200" placeholder="${L(ctx, 'พิมพ์ข้อความ...', '输入消息...')}" />
              <button type="submit" class="btn btn-sm btn-primary">${L(ctx, 'ส่ง', '发送')}</button>
            </form>
          </div>
        </div>
      </aside>
    </main>
  `;

  // Wire HUD buttons
  root.querySelector('#shark-btn-practice').onclick = () => {
    ctx.SFX.click();
    ctx.openGameGuideModal?.('shark', { initialTab: 'practice' });
  };
  root.querySelector('#shark-btn-rules').onclick = () => {
    ctx.SFX.click();
    ctx.openGameGuideModal?.('shark', { initialTab: 'guide' });
  };
  root.querySelector('#shark-btn-lang').onclick = () => ctx.toggleLang?.();
  root.querySelector('#shark-btn-sound').onclick = () => {
    ctx.onToggleSound?.();
    renderSharkGame(root, snapshot, ctx);
  };
  root.querySelector('#shark-btn-menu').onclick = () => {
    ctx.SFX.click();
    ctx.openGameMenuModal?.();
  };

  const coachDismiss = root.querySelector('[data-coach-dismiss]');
  if (coachDismiss) coachDismiss.onclick = () => ctx.setPracticeCoachEnabled?.(false);
  const coachGuide = root.querySelector('[data-coach-open-guide]');
  if (coachGuide) coachGuide.onclick = () => ctx.openGameGuideModal?.('shark', { initialTab: 'guide' });

  // Wire wild picker
  root.querySelectorAll('[data-shark-wild]').forEach((btn) => {
    btn.onclick = () => {
      ctx.SFX.click();
      sharkChosenWildCompany = btn.dataset.sharkWild;
      renderSharkGame(root, snapshot, ctx);
    };
  });

  // Wire Grid Cells + Ghost 2.5D Tower Preview + Target Takeover/Convert Highlights + Personal Dividend Forecast!
  const previewBar = root.querySelector('#shark-preview-bar');
  const clearHoverHighlights = () => {
    root.querySelectorAll('.shark-cell.is-swallow-target').forEach((el) => el.classList.remove('is-swallow-target'));
    root.querySelectorAll('.shark-cell.is-convert-target').forEach((el) => el.classList.remove('is-convert-target'));
    root.querySelectorAll('.shark-ghost-holder').forEach((el) => el.remove());
  };

  root.querySelectorAll('[data-shark-cell]').forEach((btn) => {
    const key = btn.dataset.sharkCell;
    const sim = legalMap.get(key);
    if (!sim) {
      if (isMyAction && game.phase === 'place_building') {
        const [rr, cc] = key.split(',').map(Number);
        btn.onclick = () => {
          clearSharkDiceAnim();
          ctx.SFX?.softDeny?.();
          ctx.showToast?.(
            explainIllegalSharkCell(game, rr, cc, activePieceType, companies, legalResult.fellBackToAnyZone, ctx),
            true
          );
        };
      }
      return;
    }
    btn.onpointerenter = (ev) => {
      if (ev.pointerType && ev.pointerType !== 'mouse') return;
      sharkHoveredMove = sim;
      clearHoverHighlights();
      // 1) Show translucent 2.5D ghost tower right inside hovered cell!
      const ghost = document.createElement('span');
      ghost.className = 'shark-ghost-holder';
      ghost.innerHTML = skyscraperSvg(sim.pieceType, sim.newSize || 1, ctx, true);
      btn.appendChild(ghost);

      // 2) Pulse rival buildings that will be swallowed & black towers that will convert!
      for (const [sr, sc] of sim.swallowedCells || []) {
        root.querySelector(`[data-shark-cell="${sr},${sc}"]`)?.classList.add('is-swallow-target');
      }
      for (const [br, bc] of sim.convertedBlacks || []) {
        root.querySelector(`[data-shark-cell="${br},${bc}"]`)?.classList.add('is-convert-target');
      }

      if (!previewBar) return;
      // 3) Compute EXACT personal cash gain (placement bonus + own dividend/crash delta!)
      let ownDiv = 0;
      for (const [col, d] of Object.entries(sim.deltas || {})) {
        ownDiv += d * (self?.shares?.[col] || 0);
      }
      const totalGain = (sim.bonus || 0) + ownDiv;
      const dParts = Object.entries(sim.deltas || {}).map(
        ([col, d]) => `${compShort(col, ctx)} ${d > 0 ? `+${d}K` : `${d}K`}`
      );
      const swTxt =
        sim.swallowed.length > 0
          ? ` • 🦈 ${L(ctx, 'กลืน', '吞并')} ${sim.swallowed.map((s) => `${compShort(s.color, ctx)}(-${s.size})`).join(', ')}!`
          : '';
      const divTxt =
        ownDiv > 0
          ? ` • ${L(ctx, 'ปันผลคุณ', '您分红')} <strong>+$${ownDiv}K</strong>`
          : ownDiv < 0
            ? ` • ⚠️ ${L(ctx, 'คุณจ่ายหุ้นร่วง', '您赔付')} <strong style="color:#fca5a5">-$${Math.abs(ownDiv)}K</strong>`
            : '';
      const totalTxt =
        ownDiv !== 0
          ? ` • ${L(ctx, 'รวมสุทธิ', '净收益')} <strong style="color:${totalGain >= 0 ? '#86efac' : '#fca5a5'}">${totalGain >= 0 ? `+$${totalGain}K` : `-$${Math.abs(totalGain)}K`}</strong>`
          : '';

      previewBar.innerHTML = `✨ (${sim.r + 1},${sim.c + 1}) • ${L(ctx, 'โบนัสตึก', '建楼奖')} <strong>+$${sim.bonus}K</strong>${divTxt}${totalTxt}${dParts.length ? ` • ${dParts.join(', ')}` : ''}${swTxt}`;
    };
    btn.onpointerleave = (ev) => {
      if (ev.pointerType && ev.pointerType !== 'mouse') return;
      if (sharkHoveredMove === sim) {
        clearHoverHighlights();
        if (previewBar) previewBar.innerHTML = defaultPreviewText;
      }
    };
    btn.onclick = async () => {
      if (btn.dataset.submitting) return;
      btn.dataset.submitting = '1';
      clearSharkDiceAnim();
      clearHoverHighlights();
      if (sim.swallowed.length > 0) ctx.SFX.sharkBite?.();
      else ctx.SFX.tilePlace?.();
      const ok = await ctx.sendAction({ type: 'place_building', r: sim.r, c: sim.c, pieceType: sim.pieceType });
      if (!ok && btn.isConnected) delete btn.dataset.submitting;
    };
  });

  // Helper to commit non-empty Trade Cart cleanly
  const commitCartIfAny = async () => {
    const changes = {};
    let any = false;
    for (const col of companies) {
      if (sharkTradeCart[col]) {
        changes[col] = sharkTradeCart[col];
        any = true;
      }
    }
    if (!any) return true;
    sharkTradeCart = { red: 0, blue: 0, green: 0, yellow: 0 };
    ctx.SFX.stockBell?.();
    return await ctx.sendAction({ type: 'execute_trade', changes });
  };

  // Wire Trade Cart Controls (+ / − / Max / Sell All / Confirm / Clear)
  root.querySelectorAll('[data-shark-step]').forEach((btn) => {
    btn.onclick = () => {
      if (btn.disabled) return;
      const [col, stepStr] = btn.dataset.sharkStep.split(':');
      const nextVal = (sharkTradeCart[col] || 0) + Number(stepStr);
      const nextCart = { ...sharkTradeCart, [col]: nextVal };
      if (simulateTradeCart(game, self, nextCart, companies, S.MAX_BUYS_PER_TURN).valid) {
        ctx.SFX.click();
        sharkTradeCart = nextCart;
        renderSharkGame(root, snapshot, ctx);
      }
    };
  });
  root.querySelectorAll('[data-shark-set]').forEach((btn) => {
    btn.onclick = () => {
      if (btn.disabled) return;
      const [col, valStr] = btn.dataset.sharkSet.split(':');
      const nextCart = { ...sharkTradeCart, [col]: Number(valStr) };
      if (simulateTradeCart(game, self, nextCart, companies, S.MAX_BUYS_PER_TURN).valid) {
        ctx.SFX.click();
        sharkTradeCart = nextCart;
        renderSharkGame(root, snapshot, ctx);
      }
    };
  });
  const commitBtn = root.querySelector('#shark-cart-commit');
  if (commitBtn) {
    commitBtn.onclick = async () => {
      await commitCartIfAny();
    };
  }
  const clearBtn = root.querySelector('#shark-cart-clear');
  if (clearBtn) {
    clearBtn.onclick = () => {
      ctx.SFX.click();
      sharkTradeCart = { red: 0, blue: 0, green: 0, yellow: 0 };
      renderSharkGame(root, snapshot, ctx);
    };
  }

  // Wire Roll / End Turn / Summary (auto-commits Trade Cart seamlessly!)
  root.querySelectorAll('[data-shark-pick]').forEach((btn) => {
    btn.onclick = () => {
      if (btn.disabled) return;
      ctx.SFX.stockBell?.();
      ctx.sendAction({ type: 'pick_initial_share', company: btn.dataset.sharkPick });
    };
  });
  const rollBtn = root.querySelector('#shark-roll-btn');
  if (rollBtn) {
    rollBtn.onclick = async () => {
      const ok = await commitCartIfAny();
      if (!ok) return;
      ctx.SFX.diceRoll?.();
      await ctx.sendAction({ type: 'roll_dice' });
    };
  }
  const endBtn = root.querySelector('#shark-end-turn-btn');
  if (endBtn) {
    endBtn.onclick = async () => {
      const ok = await commitCartIfAny();
      if (!ok) return;
      ctx.SFX.click();
      await ctx.sendAction({ type: 'end_turn' });
    };
  }
  const sumBtn = root.querySelector('#shark-open-summary');
  if (sumBtn) {
    sumBtn.onclick = () => {
      sharkDismissedGameOver = false;
      ctx.onRefreshRender?.();
    };
  }

  // Log & Chat
  root.querySelector('#shark-tab-all').onclick = () => {
    sharkFeedMode = 'all';
    renderSharkGame(root, snapshot, ctx);
  };
  root.querySelector('#shark-tab-chat').onclick = () => {
    sharkFeedMode = 'chat';
    renderSharkGame(root, snapshot, ctx);
  };
  const logEl = root.querySelector('#shark-log-list');
  if (logEl) {
    logEl.innerHTML = (game.log || [])
      .slice(0, 45)
      .map((e) => {
        const col = detectSharkLogColor(e);
        const colCls = col ? `shark-log-${col}` : '';
        const dot = col ? `<span class="shark-log-dot">${SHARK_COLOR_EMOJI[col]}</span>` : '';
        return `<div class="log-entry ${e.kind ? `log-${e.kind}` : ''} ${colCls}"><span class="log-yr">R${e.round || 1}</span>${dot} ${ctx.escapeHtml(ctx.localizeText?.(e.text) || e.text)}</div>`;
      })
      .join('');
  }
  const chatMsgs = root.querySelector('#shark-chat-messages');
  if (chatMsgs) {
    chatMsgs.innerHTML = ctx.formatChatMessagesHtml?.(snapshot.chat || []) || '';
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
  }
  const chatForm = root.querySelector('#shark-chat-form');
  if (chatForm) {
    chatForm.onsubmit = async (ev) => {
      ev.preventDefault();
      const inp = root.querySelector('#shark-chat-input');
      const text = inp.value.trim();
      if (!text) return;
      inp.value = '';
      try {
        const res = await ctx.api(`/api/rooms/${snapshot.code}/chat`, { text });
        ctx.applyApiSnapshot(res);
      } catch (err) {
        ctx.showToast(err.message, true);
      }
    };
  }

  // Post-render VFX: 3D Dual Dice Tumble, Price Surge / Takeover Banner, & Floating Cash Deltas
  if (shouldPlayDiceRoll) {
    triggerSharkDiceRollAnimation(root, game, ctx);
  }
  if (isJustPlaced && game.lastPlacement) {
    triggerSharkMarketToast(root, game.lastPlacement, self?.id, ctx);
  }
  if (Object.keys(cashDeltas).length > 0) {
    triggerSharkCashDeltas(root, cashDeltas);
  }
  if (Object.keys(priceChanged).length > 0) {
    animateSharkPriceLadder(root, priceChanged, game.prices);
  }

  if (game.phase === 'gameover' && !sharkDismissedGameOver && !ctx.isModalOpen?.()) {
    openSharkGameOverModal(game, snapshot, isHost, isSpec, ctx);
  }
}
