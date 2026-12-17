// Azul: Summer Pavilion — Authentic Portuguese Tabletop Renderer, 3D Marbled Resin Tiles & VFX

let azulFeedMode = 'all'; // 'all' | 'vp' | 'chat'
let azulInspectedId = null;
let azulLastRoundPhaseKey = null;
let azulWasMyTurn = false;
let azulModalLockKey = null;
let azulDismissedGameOver = false;
let azulHoverDraftKey = null;

// Version-gated state diff tracker so VFX/SFX fire strictly once per game action
let azulPrevRoomCode = null;
let azulPrevVersion = -1;
let azulPrevPlayerBoards = null; // Map<playerId, Record<starId, (string|null)[]>>
let azulPrevPlayerScores = null; // Map<playerId, number>
let azulPrevPlayerFeatures = null; // Map<playerId, Record<featId, boolean>>
let azulPhaseBannerTimer = null;
let azulRevealedGameKey = null;
let azulOrderAutoCloseTimer = null;
let azulOrderShuffleTimer = null;

// Mobile / iPad Board Expand & SVG Partial Zoom/Pan state
let azulExpandMode = null; // null | 'board' | 'table'
let azulBoardZoom = 1; // 1.0 .. 2.5
let azulBoardPanX = 250;
let azulBoardPanY = 234;
let azulBoardZone = 'all';
let azulDraggedRecently = false;
const AZUL_BASE_VB = { x: -18, y: -34, w: 536, h: 536, cx: 250, cy: 234 };

// Authentic Azul: Summer Pavilion marbled resin jewel tones
const RESIN_PALETTE = {
  purple: {
    mid: '#7b34c4',
    deep: '#471580',
    bright: '#cca2ff',
    vein: '#f0dcff',
    rim: '#2f0a5c',
    emptyBg: '#f0e7fb',
    emptyInner: '#e4d4f7',
    emptyStroke: '#8d57c9',
    emptyText: '#4c1b85',
  },
  green: {
    mid: '#159355',
    deep: '#0a5730',
    bright: '#7be8b1',
    vein: '#c9fce3',
    rim: '#06381e',
    emptyBg: '#e2f3ea',
    emptyInner: '#cfead9',
    emptyStroke: '#2b935e',
    emptyText: '#0c5732',
  },
  orange: {
    mid: '#e26116',
    deep: '#983506',
    bright: '#ffbe7d',
    vein: '#ffe4c7',
    rim: '#662002',
    emptyBg: '#f9ebde',
    emptyInner: '#f4dcc7',
    emptyStroke: '#d46c2a',
    emptyText: '#8c3208',
  },
  yellow: {
    mid: '#e4ad10',
    deep: '#9c6703',
    bright: '#ffec85',
    vein: '#fff8cf',
    rim: '#6b4300',
    emptyBg: '#faf2d7',
    emptyInner: '#f4e6b8',
    emptyStroke: '#c49214',
    emptyText: '#754e04',
  },
  blue: {
    mid: '#1c66d8',
    deep: '#0d3a8a',
    bright: '#88c5ff',
    vein: '#d6ecff',
    rim: '#072258',
    emptyBg: '#e2eef9',
    emptyInner: '#cfe2f5',
    emptyStroke: '#3673c8',
    emptyText: '#133b85',
  },
  red: {
    mid: '#cf2434',
    deep: '#820e1b',
    bright: '#ff8e99',
    vein: '#ffd6da',
    rim: '#54060f',
    emptyBg: '#f9e3e5',
    emptyInner: '#f3cfd3',
    emptyStroke: '#c73e4b',
    emptyText: '#80121e',
  },
};

const ROMAN_ROUNDS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

// 4 corner pocket coordinates sitting cleanly inside the stone board's diagonal corners (matching real Azul board)
const CORNER_POCKETS = [
  { x: 58, y: 42, angle: 45 },
  { x: 442, y: 42, angle: -45 },
  { x: 58, y: 428, angle: -45 },
  { x: 442, y: 428, angle: 45 },
];

function sumAzulTiles(map) {
  let n = 0;
  for (const v of Object.values(map || {})) n += v || 0;
  return n;
}

function getAzulPhaseLabel(phase) {
  if (phase === 'draft') return 'ช่วง 1: หยิบกระเบื้อง';
  if (phase === 'place') return 'ช่วง 2: วางกระเบื้อง';
  if (phase === 'gameover') return '🏆 จบเกม';
  return phase || '';
}

function ensureVfxLayer() {
  let layer = document.getElementById('azul-vfx-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'azul-vfx-layer';
    layer.className = 'azul-vfx-layer';
    document.body.appendChild(layer);
  }
  return layer;
}

// True 60°/120° 3D faceted marbled resin rhombus tile SVG (zero duplicate SVG ids!)
function resinTileSvgHtml(color, ctx, { isWild = false, width = 20, height = 30, tiltDeg = 0, showWildMark = true } = {}) {
  const pal = RESIN_PALETTE[color];
  const meta = ctx.CONFIG.AZUL.COLOR_META[color];
  if (!pal || !meta) {
    return `<span class="azul-empty-lozenge" style="width:${width}px;height:${height}px"></span>`;
  }
  // 60°/120° rhombus in viewBox 0 0 36 56: vertices (18,3), (33,28), (18,53), (3,28)
  // Inner raised table facet scaled 0.68 around (18,28): (18,11), (28.2,28), (18,45), (7.8,28)
  const rot = tiltDeg ? `transform:rotate(${tiltDeg}deg);` : '';
  return `
    <svg class="azul-resin-tile-svg ${isWild ? 'is-wild-tile' : ''}" viewBox="0 0 36 56" width="${width}" height="${height}" style="${rot}" aria-hidden="true">
      <polygon points="18,2.5 33.5,28 18,53.5 2.5,28" fill="${pal.mid}" stroke="${isWild ? '#f6d167' : pal.rim}" stroke-width="${isWild ? 2.2 : 1.7}" stroke-linejoin="round" />
      <polygon points="18,2.5 33.5,28 28.2,28 18,11.2" fill="#ffffff" fill-opacity="0.22" />
      <polygon points="18,2.5 2.5,28 7.8,28 18,11.2" fill="#ffffff" fill-opacity="0.44" />
      <polygon points="33.5,28 18,53.5 18,44.8 28.2,28" fill="#090512" fill-opacity="0.34" />
      <polygon points="2.5,28 18,53.5 18,44.8 7.8,28" fill="#090512" fill-opacity="0.18" />
      <polygon points="18,11.2 28.2,28 18,44.8 7.8,28" fill="${pal.mid}" />
      <path d="M11.5,22 C16,17 20,31 24.5,24 M11,32 C16,38 21,29 24.5,35" stroke="${pal.vein}" stroke-width="2.1" stroke-opacity="0.38" fill="none" stroke-linecap="round" />
      <ellipse cx="14.5" cy="18.5" rx="3.4" ry="5.5" transform="rotate(-18 14.5 18.5)" fill="${pal.bright}" fill-opacity="0.34" />
      <polygon points="18,11.2 28.2,28 18,44.8 7.8,28" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="0.9" />
      ${isWild && showWildMark ? `<text x="18" y="29" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="900" fill="#fff7d6" stroke="${pal.rim}" stroke-width="0.8" paint-order="stroke">✦</text>` : ''}
    </svg>
  `;
}

// Inline compact diamond helper (used in rules/modals/pills)
function diamondHtml(color, ctx, { isWild = false, size = 18 } = {}) {
  const h = Math.round(size * 1.48);
  const w = Math.max(10, Math.round(size * 0.96));
  return `<span class="azul-inline-tile" title="${ctx.escapeHtml(ctx.CONFIG.AZUL.COLOR_META[color]?.name || '')}${isWild ? ' (สีตัวแทน Wild)' : ''}">${resinTileSvgHtml(color, ctx, { isWild, width: w, height: h, showWildMark: size >= 14 })}</span>`;
}

// Iconic white-and-cobalt Portuguese ceramic First-Player "1" tile
function firstPlayerTileHtml({ mini = false } = {}) {
  const sz = mini ? 18 : 28;
  return `
    <span class="azul-ceramic-first-tile ${mini ? 'mini' : ''}" title="โทเคนผู้เล่นคนแรก (Azulejo #1)">
      <svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
        <rect x="2" y="2" width="32" height="32" rx="4.5" fill="#fbfaf6" stroke="#1b4d8f" stroke-width="2" />
        <rect x="5" y="5" width="26" height="26" rx="2.5" fill="none" stroke="#2d6bb8" stroke-width="1" stroke-dasharray="2.5 1.5" />
        <path d="M5,11 Q11,11 11,5 M25,5 Q25,11 31,11 M5,25 Q11,25 11,31 M25,31 Q25,25 31,25" fill="none" stroke="#c89a38" stroke-width="1.3" />
        <circle cx="18" cy="18" r="9.5" fill="#eaf2fc" stroke="#245ca3" stroke-width="1" />
        <text x="18" y="19" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-size="16" font-weight="900" fill="#123a75">1</text>
      </svg>
    </span>
  `;
}

// Flying 3D marbled resin tile VFX across panels
function spawnFlyingTiles(flights, ctx) {
  if (!flights || !flights.length) return;
  const layer = ensureVfxLayer();
  flights.forEach((fl, idx) => {
    const el = document.createElement('div');
    el.className = 'azul-flying-tile';
    el.innerHTML = resinTileSvgHtml(fl.color, ctx, {
      isWild: Boolean(fl.isWild),
      width: fl.width || 22,
      height: fl.height || 34,
    });
    const dx = fl.toX - fl.fromX;
    const dy = fl.toY - fl.fromY;
    const arcLift = Math.min(72, Math.max(26, Math.hypot(dx, dy) * 0.2));
    const midX = fl.fromX + dx * 0.5;
    const midY = Math.min(fl.fromY, fl.toY) - arcLift;
    el.style.left = `${fl.fromX}px`;
    el.style.top = `${fl.fromY}px`;
    layer.appendChild(el);

    const delay = idx * 45;
    const duration = fl.duration || 430;
    const anim = el.animate(
      [
        { transform: 'translate(-50%, -50%) scale(1.08) rotate(0deg)', opacity: 1 },
        {
          transform: `translate(${midX - fl.fromX}px, ${midY - fl.fromY}px) translate(-50%, -50%) scale(1.22) rotate(${idx % 2 === 0 ? 18 : -18}deg)`,
          opacity: 0.98,
          offset: 0.5,
        },
        {
          transform: `translate(${dx}px, ${dy}px) translate(-50%, -50%) scale(0.84) rotate(${idx % 2 === 0 ? 32 : -32}deg)`,
          opacity: 0.15,
        },
      ],
      { duration, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
    );
    anim.onfinish = () => el.remove();
  });
}

function spawnFloatingCallout(x, y, text, tone = 'gold') {
  const layer = ensureVfxLayer();
  const el = document.createElement('div');
  el.className = `azul-float-callout tone-${tone}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  layer.appendChild(el);
  const anim = el.animate(
    [
      { transform: 'translate(-50%, 0) scale(0.75)', opacity: 0 },
      { transform: 'translate(-50%, -14px) scale(1.06)', opacity: 1, offset: 0.2 },
      { transform: 'translate(-50%, -44px) scale(1)', opacity: 1, offset: 0.72 },
      { transform: 'translate(-50%, -62px) scale(0.95)', opacity: 0 },
    ],
    { duration: 1350, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
  );
  anim.onfinish = () => el.remove();
}

function showPhaseBanner(title, subtitle, wildColor, ctx) {
  const layer = ensureVfxLayer();
  const existing = layer.querySelector('.azul-phase-ribbon');
  if (existing) existing.remove();
  if (azulPhaseBannerTimer) clearTimeout(azulPhaseBannerTimer);

  const ribbon = document.createElement('div');
  ribbon.className = 'azul-phase-ribbon';
  const pal = RESIN_PALETTE[wildColor];
  ribbon.innerHTML = `
    <div class="azul-phase-ribbon-inner" style="${pal ? `--ribbon-accent:${pal.bright}` : ''}">
      ${wildColor ? `<span class="azul-ribbon-gem">${resinTileSvgHtml(wildColor, ctx, { isWild: true, width: 20, height: 30 })}</span>` : ''}
      <div>
        <div class="azul-phase-ribbon-title">${ctx.escapeHtml(title)}</div>
        ${subtitle ? `<div class="azul-phase-ribbon-sub">${ctx.escapeHtml(subtitle)}</div>` : ''}
      </div>
    </div>
  `;
  layer.appendChild(ribbon);
  azulPhaseBannerTimer = setTimeout(() => {
    ribbon.classList.add('fade-out');
    setTimeout(() => ribbon.remove(), 420);
  }, 1750);
}

export function resetAzulUiState() {
  azulFeedMode = 'all';
  azulInspectedId = null;
  azulLastRoundPhaseKey = null;
  azulWasMyTurn = false;
  azulModalLockKey = null;
  azulDismissedGameOver = false;
  azulHoverDraftKey = null;
  azulPrevRoomCode = null;
  azulPrevVersion = -1;
  azulPrevPlayerBoards = null;
  azulPrevPlayerScores = null;
  azulPrevPlayerFeatures = null;
  azulRevealedGameKey = null;
  azulExpandMode = null;
  azulBoardZoom = 1;
  azulBoardPanX = AZUL_BASE_VB.cx;
  azulBoardPanY = AZUL_BASE_VB.cy;
  azulBoardZone = 'all';
  azulDraggedRecently = false;
  if (azulPhaseBannerTimer) {
    clearTimeout(azulPhaseBannerTimer);
    azulPhaseBannerTimer = null;
  }
  closeAzulTurnOrderOverlay();
}

function applyAzulSvgViewBox(svgEl, pctEl = null) {
  if (!svgEl) return;
  const z = Math.max(1, Math.min(2.5, Math.round(azulBoardZoom * 100) / 100));
  azulBoardZoom = z;
  const vw = AZUL_BASE_VB.w / z;
  const vh = AZUL_BASE_VB.h / z;
  const minCx = AZUL_BASE_VB.x + vw / 2;
  const maxCx = AZUL_BASE_VB.x + AZUL_BASE_VB.w - vw / 2;
  const minCy = AZUL_BASE_VB.y + vh / 2;
  const maxCy = AZUL_BASE_VB.y + AZUL_BASE_VB.h - vh / 2;
  azulBoardPanX = Math.max(minCx, Math.min(maxCx, azulBoardPanX));
  azulBoardPanY = Math.max(minCy, Math.min(maxCy, azulBoardPanY));
  const vx = +(azulBoardPanX - vw / 2).toFixed(2);
  const vy = +(azulBoardPanY - vh / 2).toFixed(2);
  svgEl.setAttribute('viewBox', `${vx} ${vy} ${vw.toFixed(2)} ${vh.toFixed(2)}`);
  svgEl.classList.toggle('is-zoomed', z > 1.02);
  if (pctEl) pctEl.textContent = `${Math.round(z * 100)}%`;
}

function attachAzulSvgZoomPan(stageEl, svgEl, pctEl) {
  applyAzulSvgViewBox(svgEl, pctEl);

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let startPanX = azulBoardPanX;
  let startPanY = azulBoardPanY;
  let movedPx = 0;

  stageEl.addEventListener('pointerdown', (ev) => {
    if (azulBoardZoom <= 1.02 || ev.button > 0) return;
    dragging = true;
    movedPx = 0;
    startX = ev.clientX;
    startY = ev.clientY;
    startPanX = azulBoardPanX;
    startPanY = azulBoardPanY;
  });

  stageEl.addEventListener('pointermove', (ev) => {
    if (!dragging || azulBoardZoom <= 1.02) return;
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    movedPx = Math.max(movedPx, Math.hypot(dx, dy));
    if (movedPx < 6) return;
    const rect = svgEl.getBoundingClientRect();
    const scaleX = (AZUL_BASE_VB.w / azulBoardZoom) / Math.max(1, rect.width);
    const scaleY = (AZUL_BASE_VB.h / azulBoardZoom) / Math.max(1, rect.height);
    azulBoardPanX = startPanX - dx * scaleX;
    azulBoardPanY = startPanY - dy * scaleY;
    applyAzulSvgViewBox(svgEl, pctEl);
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (movedPx >= 8) {
      azulDraggedRecently = true;
      setTimeout(() => {
        azulDraggedRecently = false;
      }, 120);
    }
  };
  stageEl.addEventListener('pointerup', endDrag);
  stageEl.addEventListener('pointercancel', endDrag);

  // Two-finger pinch-to-zoom directly on SVG stage
  let pinchDist = 0;
  let pinchZoom = 1;
  stageEl.addEventListener(
    'touchstart',
    (ev) => {
      if (ev.touches.length === 2) {
        dragging = false;
        pinchDist = Math.hypot(
          ev.touches[0].clientX - ev.touches[1].clientX,
          ev.touches[0].clientY - ev.touches[1].clientY
        );
        pinchZoom = azulBoardZoom;
      }
    },
    { passive: true }
  );
  stageEl.addEventListener(
    'touchmove',
    (ev) => {
      if (ev.touches.length === 2 && pinchDist > 10) {
        const cur = Math.hypot(
          ev.touches[0].clientX - ev.touches[1].clientX,
          ev.touches[0].clientY - ev.touches[1].clientY
        );
        azulBoardZoom = pinchZoom * (cur / pinchDist);
        applyAzulSvgViewBox(svgEl, pctEl);
      }
    },
    { passive: true }
  );
}

function getOrderedPlayersForRound(game) {
  const byId = new Map((game.players || []).map((p) => [p.id, p]));
  const ids = Array.isArray(game.turnOrder) && game.turnOrder.length === byId.size
    ? game.turnOrder
    : (() => {
        const list = game.players || [];
        const sIdx = list.findIndex((p) => p.id === game.roundStarterId);
        const base = sIdx >= 0 ? sIdx : 0;
        return Array.from({ length: list.length }, (_, i) => list[(base + i) % list.length].id);
      })();
  const ordered = [];
  for (const id of ids) {
    if (byId.has(id)) ordered.push(byId.get(id));
  }
  for (const p of game.players || []) {
    if (!ordered.includes(p)) ordered.push(p);
  }
  return ordered;
}

function closeAzulTurnOrderOverlay() {
  if (azulOrderAutoCloseTimer) {
    clearTimeout(azulOrderAutoCloseTimer);
    azulOrderAutoCloseTimer = null;
  }
  if (azulOrderShuffleTimer) {
    clearInterval(azulOrderShuffleTimer);
    azulOrderShuffleTimer = null;
  }
  document.getElementById('azul-order-overlay')?.remove();
}

function openAzulTurnOrderOverlay(game, self, ctx, { animateShuffle = false } = {}) {
  closeAzulTurnOrderOverlay();
  const layer = ensureVfxLayer();
  const finalOrder = getOrderedPlayersForRound(game);
  if (finalOrder.length === 0) return;

  const selfIdx = self ? finalOrder.findIndex((p) => p.id === self.id) : -1;
  const n = finalOrder.length;
  const tokenHolder = finalOrder.find((p) => p.hasFirstPlayerToken) || null;

  const overlay = document.createElement('div');
  overlay.id = 'azul-order-overlay';
  overlay.className = 'azul-order-overlay';
  overlay.innerHTML = `
    <div class="azul-order-modal" role="dialog" aria-label="สุ่มผู้เล่นคนแรกและลำดับการเล่น">
      <div class="azul-order-modal-hdr">
        <div class="azul-order-modal-title" id="azul-order-title">
          ${animateShuffle ? '🎲 กำลังสุ่มผู้เล่นคนแรก & จัดลำดับซ้าย → ขวา...' : `🎲 ลำดับการเล่น รอบที่ ${game.round}/6 (ซ้าย → ขวา)`}
        </div>
        <div class="azul-order-modal-sub" id="azul-order-sub">
          ${animateShuffle ? 'สุ่มตำแหน่งที่นั่งและผู้เริ่มเกมคนแรกแบบยุติธรรม' : `ผู้เริ่มรอบนี้คือ ${ctx.escapeHtml(finalOrder[0].name)}${tokenHolder ? ` • รอบหน้าเริ่มก่อน: ${ctx.escapeHtml(tokenHolder.name)}` : ''}`}
        </div>
      </div>
      <div class="azul-order-direction-bar">
        <span>⬅️ ฝั่งซ้าย (เริ่มก่อน)</span>
        <span class="azul-order-dir-line">ลำดับการเล่นวนจากซ้ายไปขวา ➜</span>
        <span>ฝั่งขวา (เล่นลำดับถัดไป) ➡️</span>
      </div>
      <div id="azul-order-slots" class="azul-order-slots"></div>
      <div id="azul-order-winner-banner" class="azul-order-winner-banner ${animateShuffle ? 'shuffling' : ''}"></div>
      <div class="azul-order-modal-foot">
        <button id="azul-order-close-btn" type="button" class="btn btn-primary">
          ${animateShuffle ? 'เริ่มเล่นเลย!' : 'ปิดหน้าต่าง'}
        </button>
      </div>
    </div>
  `;

  const slotsEl = overlay.querySelector('#azul-order-slots');
  const titleEl = overlay.querySelector('#azul-order-title');
  const subEl = overlay.querySelector('#azul-order-sub');
  const bannerEl = overlay.querySelector('#azul-order-winner-banner');
  const closeBtn = overlay.querySelector('#azul-order-close-btn');

  const renderSlots = (list, locked) => {
    slotsEl.innerHTML = '';
    list.forEach((p, idx) => {
      if (idx > 0) {
        const arrow = document.createElement('div');
        arrow.className = 'azul-order-slot-arrow';
        arrow.textContent = '➜';
        slotsEl.appendChild(arrow);
      }
      const cInfo = ctx.colorInfo(p.color);
      const isSelf = Boolean(self && p.id === self.id);
      let relTag = '';
      if (locked && selfIdx >= 0) {
        if (isSelf) relTag = '<span class="azul-seat-tag is-self">คุณ</span>';
        else if (n >= 3 && idx === (selfIdx - 1 + n) % n) relTag = '<span class="azul-seat-tag is-left">← ซ้าย (เล่นก่อนคุณ)</span>';
        else if (n >= 3 && idx === (selfIdx + 1) % n) relTag = '<span class="azul-seat-tag is-right">ขวา (ถัดจากคุณ) →</span>';
        else if (n === 2) relTag = '<span class="azul-seat-tag">คู่แข่ง</span>';
      }

      const card = document.createElement('div');
      card.className = `azul-order-slot-card ${idx === 0 ? 'is-first' : ''} ${isSelf ? 'is-me' : ''} ${locked ? 'locked-in' : 'shuffling'}`;
      card.innerHTML = `
        <div class="azul-order-slot-rank">${idx === 0 ? '👑 อันดับ #1' : `อันดับ #${idx + 1}`}</div>
        <div class="azul-order-slot-avatar" style="background:${cInfo.hex}">${ctx.escapeHtml((p.name || '?').slice(0, 2).toUpperCase())}</div>
        <div class="azul-order-slot-name">${ctx.escapeHtml(p.name)}${p.isBot ? ' 🤖' : ''}</div>
        <div class="azul-order-slot-role">${idx === 0 ? '⭐ เริ่มเล่นคนแรก' : `เล่นลำดับที่ ${idx + 1}`}</div>
        ${relTag}
      `;
      slotsEl.appendChild(card);
    });

    if (locked) {
      bannerEl.classList.remove('shuffling');
      bannerEl.innerHTML = `👑 สุ่มได้ <strong>${ctx.escapeHtml(list[0].name)}</strong> เริ่มเล่นคนแรก! • ลำดับซ้าย → ขวา: <strong>${list.map((p, i) => `${i + 1}.${ctx.escapeHtml(p.name)}`).join(' ➜ ')}</strong>`;
    } else {
      bannerEl.textContent = '🎲 กำลังสุ่มลำดับการเล่น...';
    }
  };

  closeBtn.onclick = () => {
    ctx.SFX.click();
    closeAzulTurnOrderOverlay();
  };
  overlay.onclick = (ev) => {
    if (ev.target === overlay) closeAzulTurnOrderOverlay();
  };

  layer.appendChild(overlay);

  if (!animateShuffle) {
    renderSlots(finalOrder, true);
    return;
  }

  // Animated 6-step ceramic roulette shuffle before locking into the true randomized order
  let tick = 0;
  const maxTicks = 6;
  const shuffledView = () => {
    const arr = [...finalOrder];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  renderSlots(shuffledView(), false);
  ctx.SFX.tileClack?.(0.92);

  azulOrderShuffleTimer = setInterval(() => {
    tick += 1;
    if (tick < maxTicks) {
      renderSlots(shuffledView(), false);
      ctx.SFX.tileClack?.(0.92 + tick * 0.055);
    } else {
      clearInterval(azulOrderShuffleTimer);
      azulOrderShuffleTimer = null;
      titleEl.textContent = '🎲 ผลสุ่มผู้เล่นคนแรก & ลำดับการเล่น (ซ้าย → ขวา)';
      subEl.textContent = `เรียงลำดับผู้เล่นจากซ้ายไปขวาตามคิวการเล่นรอบที่ ${game.round}`;
      renderSlots(finalOrder, true);
      ctx.SFX.fanfare?.();
      azulOrderAutoCloseTimer = setTimeout(() => {
        closeAzulTurnOrderOverlay();
      }, 4200);
    }
  }, 115);
}

export function showAzulRulesModal(ctx) {
  if (ctx.openGameGuideModal) {
    ctx.openGameGuideModal('azul', { initialTab: 'guide' });
    return;
  }
  const AZ = ctx.CONFIG.AZUL;
  ctx.openModal('📖 คู่มือการเล่น Azul: Summer Pavilion (อาซูล: ศาลาฤดูร้อน)', (body, footer) => {
    body.innerHTML = `
      <div class="rules-body">
        <p><strong>เป้าหมาย:</strong> เล่นทั้งหมด <strong>6 รอบ</strong> สะสมคะแนนจากการต่อเติมดาว 7 ดวงบนศาลาฤดูร้อน เริ่มต้นทุกคนมี <strong>5 คะแนน</strong> (คะแนนต่ำสุดคือ 1)</p>
        <h4>สีตัวแทน (Wild Color) ประจำ 6 รอบ</h4>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">
          ${AZ.WILD_ORDER.map((c, i) => `<span class="badge-passed" style="display:inline-flex;align-items:center;gap:5px">รอบ ${i + 1}: ${diamondHtml(c, ctx, { isWild: true, size: 12 })} ${AZ.COLOR_META[c].short}</span>`).join('')}
        </div>
        <ol>
          <li><strong>ช่วงที่ 1 — หยิบกระเบื้อง:</strong> ผลัดกันหยิบจาก <em>จานหยิบกระเบื้อง (Factory Displays)</em> หรือ <em>ลานกลาง (Center)</em> (2 คน = 5 จาน, 3 คน = 7 จาน, 4 คน = 9 จาน • จานละ 4 ชิ้น)
            <ul>
              <li>เลือกสีปกติ: หยิบกระเบื้องสีนั้นทั้งหมด + <strong>ต้องหยิบสีตัวแทนพ่วงอีก 1 ชิ้น</strong> (หากมีสีตัวแทนอยู่ในจาน/กองนั้นด้วย) ส่วนที่เหลือในจานย้ายลงลานกลาง</li>
              <li>เลือกสีตัวแทนเดี่ยว: ทำได้เฉพาะเมื่อในกองนั้นไม่มีสีอื่นเหลือแล้ว และหยิบได้เพียง <strong>1 ชิ้น</strong></li>
              <li>คนแรกที่หยิบจากกองกลางจะได้ <strong>โทเคนผู้เล่นคนแรก (1)</strong> (เล่นก่อนรอบหน้า) แต่เสียคะแนนเท่าจำนวนกระเบื้องที่หยิบ (ไม่ต่ำกว่า 1)</li>
            </ul>
          </li>
          <li><strong>ช่วงที่ 2 — วางกระเบื้องลงดาว:</strong> วางทีละ 1 ช่อง หรือกด <em>ผ่านรอบนี้</em>
            <ul>
              <li>ช่องเลข <strong>1–6</strong> ต้องจ่ายกระเบื้องสีนั้นรวมกับสีตัวแทนให้ครบตามตัวเลข (<strong>ต้องมีสีจริงอย่างน้อย 1 ชิ้น</strong> ห้ามใช้สีตัวแทนล้วน!)</li>
              <li><strong>คะแนนทันที:</strong> รับ 1 คะแนน + 1 คะแนนต่อกระเบื้องที่เชื่อมติดกันต่อเนื่องบนดาวดวงเดียวกัน</li>
              <li><strong>โบนัสพิเศษ:</strong> ล้อมครบ 4 ช่องรอบ <strong>เสา (+1)</strong> / <strong>รูปปั้น (+2)</strong> หรือครบ 2 ช่องรอบ <strong>หน้าต่าง (+3)</strong> หยิบกระเบื้องโบนัสจากแผ่นอุปทานกลางได้ทันที</li>
              <li><strong>ผ่านรอบ:</strong> รอบ 1–5 เก็บกระเบื้องไว้ที่ 4 มุมกระดานได้สูงสุด <strong>4 ชิ้น</strong> (ส่วนเกินโดน -1 ต่อชิ้น) • รอบ 6 ทิ้งทั้งหมด -1 ต่อชิ้น</li>
            </ul>
          </li>
        </ol>
        <h4>โบนัสจบเกม (หลังจบรอบที่ 6)</h4>
        <ul>
          <li><strong>ทำดาวครบทั้ง 6 ช่อง:</strong> ดาวกลาง +12, แดง +14, น้ำเงิน +15, เหลือง +16, ส้ม +17, เขียว +18, ม่วง +20</li>
          <li><strong>วางครบทุกเลขทั้ง 7 ดาว:</strong> เลข 1 ครบ (+4), เลข 2 ครบ (+8), เลข 3 ครบ (+12), เลข 4 ครบ (+16)</li>
        </ul>
      </div>
    `;
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.textContent = 'เข้าใจแล้ว';
    btn.onclick = ctx.closeModal;
    footer.appendChild(btn);
  });
}

// Compute 3D directional-lit beveled SVG markup for a placed rhombus petal
function buildPlacedPetalSvg(points, placedColor, labelText, labelX, labelY, isWildPlaced, isJustPlaced) {
  const pal = RESIN_PALETTE[placedColor] || RESIN_PALETTE.blue;
  const cx = (points[0][0] + points[1][0] + points[2][0] + points[3][0]) / 4;
  const cy = (points[0][1] + points[1][1] + points[2][1] + points[3][1]) / 4;
  const scale = 0.7;
  const inner = points.map(([x, y]) => [+(cx + (x - cx) * scale).toFixed(2), +(cy + (y - cy) * scale).toFixed(2)]);
  const outerStr = points.map((p) => p.join(',')).join(' ');
  const innerStr = inner.map((p) => p.join(',')).join(' ');

  // Directional lighting from upper-left (-0.707, -0.707) on each chamfer edge regardless of winding
  let bevels = '';
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const ax = points[i][0];
    const ay = points[i][1];
    const bx = points[j][0];
    const by = points[j][1];
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    // Outward normal from centroid
    let nx = -(by - ay);
    let ny = bx - ax;
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;
    if (nx * (mx - cx) + ny * (my - cy) < 0) {
      nx = -nx;
      ny = -ny;
    }
    const dot = nx * -0.707 + ny * -0.707;
    const shadeFill = dot >= 0 ? '#ffffff' : '#090412';
    const shadeOp = dot >= 0 ? (0.1 + dot * 0.34).toFixed(2) : (0.12 + -dot * 0.32).toFixed(2);
    const quad = `${ax},${ay} ${bx},${by} ${inner[j][0]},${inner[j][1]} ${inner[i][0]},${inner[i][1]}`;
    bevels += `<polygon points="${quad}" fill="${shadeFill}" fill-opacity="${shadeOp}" pointer-events="none" />`;
  }

  // Organic marbled resin swirl + specular highlight across the raised center table
  const m01x = (inner[0][0] + inner[1][0]) / 2;
  const m01y = (inner[0][1] + inner[1][1]) / 2;
  const m23x = (inner[2][0] + inner[3][0]) / 2;
  const m23y = (inner[2][1] + inner[3][1]) / 2;
  const glintX = +(cx + (points[0][0] - cx) * 0.25 - 3).toFixed(2);
  const glintY = +(cy + (points[0][1] - cy) * 0.25 - 3).toFixed(2);

  const burstSvg = isJustPlaced
    ? `
      <circle class="azul-place-ripple" cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="10" fill="none" stroke="#fde047" stroke-width="3" pointer-events="none" />
      <circle class="azul-place-ripple delay" cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="7" fill="none" stroke="#ffffff" stroke-width="2" pointer-events="none" />
    `
    : '';

  return `
    <polygon class="azul-space-poly placed" points="${outerStr}" fill="url(#azulResin_${placedColor})" stroke="${isWildPlaced ? '#fde68a' : pal.rim}" stroke-width="${isWildPlaced ? 1.8 : 1.5}" stroke-linejoin="round" filter="url(#azulPetalDrop)" />
    ${bevels}
    <polygon points="${innerStr}" fill="url(#azulResin_${placedColor})" stroke="#ffffff" stroke-opacity="0.24" stroke-width="0.7" pointer-events="none" />
    <path d="M${m01x.toFixed(1)},${m01y.toFixed(1)} Q${(cx + 3).toFixed(1)},${(cy - 4).toFixed(1)} ${m23x.toFixed(1)},${m23y.toFixed(1)}" stroke="${pal.vein}" stroke-opacity="0.34" stroke-width="2.1" fill="none" stroke-linecap="round" pointer-events="none" />
    <circle cx="${glintX}" cy="${glintY}" r="3.4" fill="#ffffff" fill-opacity="0.24" pointer-events="none" />
    <text x="${labelX}" y="${labelY}" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-size="${isWildPlaced ? '11.5' : '10.5'}" font-weight="800" fill="#ffffff" fill-opacity="0.92" stroke="${pal.rim}" stroke-width="0.6" paint-order="stroke" pointer-events="none">${labelText}</text>
    ${burstSvg}
  `;
}

// Carved recessed empty stone cavity for an unoccupied star petal
function buildEmptyPetalSvg(points, starColor, cost, labelX, labelY, isLegal) {
  const pal = starColor ? RESIN_PALETTE[starColor] : null;
  const cx = (points[0][0] + points[1][0] + points[2][0] + points[3][0]) / 4;
  const cy = (points[0][1] + points[1][1] + points[2][1] + points[3][1]) / 4;
  const inset = points.map(([x, y]) => [+(cx + (x - cx) * 0.82).toFixed(2), +(cy + (y - cy) * 0.82).toFixed(2)]);
  const outerStr = points.map((p) => p.join(',')).join(' ');
  const insetStr = inset.map((p) => p.join(',')).join(' ');

  const fill = pal ? pal.emptyBg : '#172e4c';
  const stroke = isLegal ? '#f59e0b' : pal ? pal.emptyStroke : '#c9a252';
  const innerStroke = pal ? pal.emptyStroke : '#d6b262';
  const textFill = pal ? pal.emptyText : '#fef3c7';

  // For the central multi-color star, match the official midnight-navy star with gold botanical filigree
  const centerAccent = !pal
    ? `
      <circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="12" fill="none" stroke="#e4c06c" stroke-opacity="0.45" stroke-width="0.95" stroke-dasharray="2.4 2" pointer-events="none" />
      <circle cx="${labelX}" cy="${labelY}" r="8.2" fill="#0f2138" fill-opacity="0.9" stroke="${isLegal ? '#fde047' : '#d6b262'}" stroke-opacity="${isLegal ? 0.95 : 0.7}" stroke-width="1" pointer-events="none" />
    `
    : `<circle cx="${labelX}" cy="${labelY}" r="8.2" fill="#fcf8ee" fill-opacity="0.88" stroke="${isLegal ? '#d97706' : innerStroke}" stroke-opacity="${isLegal ? 0.9 : 0.45}" stroke-width="0.95" pointer-events="none" />`;

  return `
    <polygon class="azul-space-poly empty ${isLegal ? 'is-legal' : ''}" points="${outerStr}" fill="${fill}" fill-opacity="${pal ? '0.9' : '0.95'}" stroke="${stroke}" stroke-width="${isLegal ? 2.1 : 1.35}" stroke-linejoin="round" />
    <polygon points="${insetStr}" fill="${pal ? pal.emptyInner : '#1e3c62'}" fill-opacity="${pal ? '0.52' : '0.72'}" stroke="${innerStroke}" stroke-opacity="${pal ? '0.34' : '0.45'}" stroke-width="0.8" pointer-events="none" />
    ${centerAccent}
    <text x="${labelX}" y="${labelY + 0.4}" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-size="10.5" font-weight="800" fill="${textFill}" pointer-events="none">${cost}</text>
  `;
}

// Custom architectural SVG icons for Pillars, Statues, and Windows (no flat emojis!)
function buildFeatureMedallionSvg(feat, player, isJustClaimed, ctx) {
  const claimed = Boolean(player.claimedFeatures?.[feat.id]);
  const totalReq = feat.spaces.length;
  let filled = 0;
  for (const [sId, spIdx] of feat.spaces) {
    if (player.board?.[sId]?.[spIdx]) filled += 1;
  }

  const r = feat.kind === 'window' ? 14.5 : 13.2;
  const ringBg = claimed ? 'url(#azulGoldMedallion)' : '#f8f2e4';
  const ringStroke = claimed ? '#b45309' : '#9c7c48';

  // Progress pips around upper perimeter showing surrounded tiles (e.g. 3/4)
  let pipsSvg = '';
  const pipRadius = r + 1.1;
  for (let i = 0; i < totalReq; i++) {
    const startAngle = totalReq === 2 ? -130 : -150;
    const step = totalReq === 2 ? 80 : 40;
    const rad = ((startAngle + i * step) * Math.PI) / 180;
    const px = +(Math.cos(rad) * pipRadius).toFixed(2);
    const py = +(Math.sin(rad) * pipRadius).toFixed(2);
    const isLit = i < filled;
    pipsSvg += `<circle cx="${px}" cy="${py}" r="2.1" fill="${isLit ? '#f59e0b' : '#cbbca2'}" stroke="${isLit ? '#78350f' : '#7b6a53'}" stroke-width="0.65" />`;
  }

  let motifSvg = '';
  if (feat.kind === 'pillar') {
    // Classical Portuguese fluted stone pillar
    motifSvg = `
      <g transform="translate(0,-1.2)" stroke="${claimed ? '#78350f' : '#534332'}" stroke-width="0.85" fill="${claimed ? '#fff7d6' : '#e6dac4'}">
        <rect x="-5.5" y="4.5" width="11" height="2.4" rx="0.6" />
        <rect x="-4" y="-4.5" width="8" height="9" />
        <line x1="-1.8" y1="-4" x2="-1.8" y2="4" stroke-width="0.7" />
        <line x1="0" y1="-4" x2="0" y2="4" stroke-width="0.7" />
        <line x1="1.8" y1="-4" x2="1.8" y2="4" stroke-width="0.7" />
        <path d="M-6,-4.5 L6,-4.5 L5,-6.8 L-5,-6.8 Z" />
        <circle cx="-4.8" cy="-4.8" r="1.2" />
        <circle cx="4.8" cy="-4.8" r="1.2" />
      </g>
    `;
  } else if (feat.kind === 'statue') {
    // Royal Renaissance stone bust/statue in arched niche
    motifSvg = `
      <g transform="translate(0,-1.2)" stroke="${claimed ? '#78350f' : '#4a3d30'}" stroke-width="0.8" fill="${claimed ? '#fff6cf' : '#dfd2bc'}">
        <path d="M-5.5,6 L-5.5,-2 A5.5,5.5 0 0,1 5.5,-2 L5.5,6 Z" fill="${claimed ? '#fde68a' : '#d2c2a7'}" fill-opacity="0.55" />
        <circle cx="0" cy="-3.4" r="2.2" />
        <path d="M-3.4,2.8 C-3.4,0 -2,-1 0,-1 C2,-1 3.4,0 3.4,2.8 Z" />
        <rect x="-4.5" y="3" width="9" height="2.7" rx="0.6" />
      </g>
    `;
  } else {
    // Portuguese Manueline arched stained-glass cathedral window
    motifSvg = `
      <g transform="translate(0,-1.4)">
        <path d="M-6.5,6.2 L-6.5,-1.5 A6.5,6.5 0 0,1 6.5,-1.5 L6.5,6.2 Z" fill="#1d4d8f" stroke="${claimed ? '#78350f' : '#4b3b2a'}" stroke-width="1" />
        <path d="M-5,5.2 L-5,-1.2 A5,5 0 0,1 0,-6 L0,5.2 Z" fill="#38bdf8" fill-opacity="0.78" />
        <path d="M0,-6 A5,5 0 0,1 5,-1.2 L5,5.2 L0,5.2 Z" fill="#fbbf24" fill-opacity="0.8" />
        <circle cx="0" cy="-2.4" r="2.1" fill="#ec4899" stroke="#fef3c7" stroke-width="0.6" />
        <line x1="-6" y1="1.2" x2="6" y2="1.2" stroke="#f8eed9" stroke-width="0.9" />
        <line x1="0" y1="-6.8" x2="0" y2="5.8" stroke="#f8eed9" stroke-width="0.9" />
      </g>
    `;
  }

  return `
    <g class="azul-feature-badge ${claimed ? 'claimed' : ''} ${isJustClaimed ? 'just-claimed' : ''}" data-feat-id="${feat.id}" transform="translate(${feat.x}, ${feat.y})">
      <title>${ctx.escapeHtml(feat.name)} (${filled}/${totalReq}) — ล้อมครบรับกระเบื้องโบนัส +${feat.reward} ชิ้น${claimed ? ' (รับแล้ว!)' : ''}</title>
      <circle cx="0" cy="0" r="${r}" fill="${ringBg}" stroke="${ringStroke}" stroke-width="${claimed ? 2 : 1.35}" filter="url(#azulSoftDrop)" />
      <circle cx="0" cy="0" r="${r - 2.3}" fill="none" stroke="${claimed ? '#fff8dc' : '#cbb183'}" stroke-width="0.65" />
      ${motifSvg}
      ${pipsSvg}
      <rect x="-7.5" y="${(r - 4.8).toFixed(1)}" width="15" height="8.6" rx="4.3" fill="${claimed ? '#b45309' : '#1b3f73'}" stroke="#f5d27b" stroke-width="0.75" />
      <text x="0" y="${(r - 0.3).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="6.8" font-weight="800" fill="#fffdf5">${claimed ? '✓' : `+${feat.reward}`}</text>
      ${isJustClaimed ? '<circle class="azul-place-ripple" cx="0" cy="0" r="14" fill="none" stroke="#f59e0b" stroke-width="3" />' : ''}
    </g>
  `;
}

// 4 corner saved-tile pockets physically integrated into the 4 corners of the stone board
function buildCornerPocketsSvg(player, wildColor, ctx) {
  const AZ = ctx.CONFIG.AZUL;
  const savedColors = [];
  for (const c of AZ.COLORS) {
    for (let i = 0; i < (player.savedTiles?.[c] || 0); i++) savedColors.push(c);
  }

  return CORNER_POCKETS.map((pos, idx) => {
    const color = savedColors[idx] || null;
    const isWild = color && color === wildColor;
    // Iconic royal blue tiled corner pocket socket matching the real Azul: Summer Pavilion board
    const socket = `
      <polygon points="0,-24 15.5,0 0,24 -15.5,0" fill="#2c669e" fill-opacity="0.86" stroke="#183f69" stroke-width="1.4" />
      <polygon points="0,-19 12,0 0,19 -12,0" fill="#a8cbe6" fill-opacity="0.88" stroke="#e4eef7" stroke-width="1.1" stroke-dasharray="${color ? 'none' : '2.8 1.8'}" />
    `;
    let tileSvg = '';
    if (color) {
      const pal = RESIN_PALETTE[color];
      tileSvg = `
        <polygon points="0,-17.5 10.8,0 0,17.5 -10.8,0" fill="url(#azulResin_${color})" stroke="${isWild ? '#fde68a' : pal.rim}" stroke-width="1.5" filter="url(#azulPetalDrop)" />
        <polygon points="0,-17.5 -10.8,0 -6.8,0 0,-11" fill="#ffffff" fill-opacity="0.35" />
        <polygon points="10.8,0 0,17.5 0,11 6.8,0" fill="#090512" fill-opacity="0.28" />
        <polygon points="0,-11 6.8,0 0,11 -6.8,0" fill="none" stroke="#ffffff" stroke-opacity="0.26" stroke-width="0.7" />
        ${isWild ? `<text x="0" y="0.5" text-anchor="middle" dominant-baseline="central" font-size="9" font-weight="900" fill="#fff7d6">✦</text>` : ''}
      `;
    } else {
      tileSvg = `<text x="0" y="0.6" text-anchor="middle" dominant-baseline="central" font-size="6.4" font-weight="800" fill="#163b63" opacity="0.85">มุม ${idx + 1}</text>`;
    }

    return `
      <g class="azul-corner-pocket" transform="translate(${pos.x}, ${pos.y}) rotate(${pos.angle})">
        <title>${color ? `กระเบื้องที่เก็บข้ามรอบ: ${ctx.escapeHtml(AZ.COLOR_META[color].name)}` : `ช่องมุมกระดานที่ ${idx + 1} (เก็บได้สูงสุด 4 ชิ้นระหว่างรอบ)`}</title>
        ${socket}
        ${tileSvg}
      </g>
    `;
  }).join('');
}

function buildPavilionSvg(layout, player, legalMap, wildColor, canAct, justPlacedSet, justClaimedSet, ctx) {
  const AZ = ctx.CONFIG.AZUL;

  // Shared SVG gradients for marbled resin petals + gold medallions + drop shadows
  const resinDefs = AZ.COLORS.map((c) => {
    const p = RESIN_PALETTE[c];
    return `
      <linearGradient id="azulResin_${c}" x1="15%" y1="10%" x2="88%" y2="92%">
        <stop offset="0%" stop-color="${p.bright}" />
        <stop offset="36%" stop-color="${p.mid}" />
        <stop offset="100%" stop-color="${p.deep}" />
      </linearGradient>
    `;
  }).join('');

  // Subtle architectural blueprint lines connecting outer star centers to central star (exact clockwise order)
  const boardOrder = ['red', 'blue', 'yellow', 'green', 'purple', 'orange'];
  const blueprintLines = boardOrder.map((c, idx) => {
    const st = layout.stars[c];
    const nextSt = layout.stars[boardOrder[(idx + 1) % 6]];
    return `
      <line x1="${layout.stars.center.x}" y1="${layout.stars.center.y}" x2="${st.x}" y2="${st.y}" stroke="#b69766" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="3 3" />
      <line x1="${st.x}" y1="${st.y}" x2="${nextSt.x}" y2="${nextSt.y}" stroke="#b69766" stroke-opacity="0.28" stroke-width="1" stroke-dasharray="3 3" />
    `;
  }).join('');

  const starGroups = AZ.STAR_ORDER.map((starId) => {
    const starDef = layout.stars[starId];
    const pal = starDef.color ? RESIN_PALETTE[starDef.color] : null;
    const isCompleted = player.board[starId].every(Boolean);

    const petals = starDef.spaces
      .map((sp) => {
        const placedColor = player.board[starId][sp.spaceIndex];
        const legalMoves = canAct ? legalMap.get(`${starId}:${sp.spaceIndex}`) || [] : [];
        const isLegal = legalMoves.length > 0;
        const isJustPlaced = justPlacedSet.has(`${starId}:${sp.spaceIndex}`);

        const innerMarkup = placedColor
          ? buildPlacedPetalSvg(
              sp.points,
              placedColor,
              placedColor === wildColor ? '✦' : String(sp.cost),
              sp.labelX,
              sp.labelY,
              placedColor === wildColor,
              isJustPlaced
            )
          : buildEmptyPetalSvg(sp.points, starDef.color, sp.cost, sp.labelX, sp.labelY, isLegal);

        return `
          <g class="azul-space-group ${isLegal ? 'legal' : ''} ${placedColor ? 'occupied' : ''} ${isJustPlaced ? 'just-placed' : ''}" data-star="${starId}" data-space="${sp.spaceIndex}">
            ${innerMarkup}
          </g>
        `;
      })
      .join('');

    const hubFill = isCompleted ? 'url(#azulGoldMedallion)' : pal ? pal.deep : '#334155';
    const hubStroke = isCompleted ? '#fef08a' : '#e6c57b';
    const hubTextFill = isCompleted ? '#451a03' : '#fffdf5';

    return `
      <g class="azul-star-group ${isCompleted ? 'completed' : ''}" data-star-id="${starId}">
        <circle cx="${starDef.x}" cy="${starDef.y}" r="14" fill="${pal ? pal.emptyStroke : '#7a6b58'}" fill-opacity="0.16" />
        ${petals}
        <circle cx="${starDef.x}" cy="${starDef.y}" r="10.8" fill="${hubFill}" stroke="${hubStroke}" stroke-width="${isCompleted ? 2.4 : 1.8}" filter="url(#azulSoftDrop)" />
        <circle cx="${starDef.x}" cy="${starDef.y}" r="8.4" fill="none" stroke="${isCompleted ? '#b45309' : '#ffffff'}" stroke-opacity="0.38" stroke-width="0.7" />
        <text x="${starDef.x}" y="${starDef.y + 0.4}" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-size="8.2" font-weight="900" fill="${hubTextFill}" pointer-events="none">${starDef.bonus}</text>
      </g>
    `;
  }).join('');

  const featuresSvg = layout.features
    .map((feat) => buildFeatureMedallionSvg(feat, player, justClaimedSet.has(feat.id), ctx))
    .join('');

  const cornersSvg = buildCornerPocketsSvg(player, wildColor, ctx);

  return `
    <svg class="azul-pavilion-svg" viewBox="-18 -34 536 536" aria-label="กระดานดาว Azul: Summer Pavilion">
      <defs>
        ${resinDefs}
        <linearGradient id="azulGoldMedallion" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fef08a" />
          <stop offset="50%" stop-color="#eab308" />
          <stop offset="100%" stop-color="#a16207" />
        </linearGradient>
        <clipPath id="azulBoardClip">
          <rect x="-16" y="-32" width="532" height="532" rx="18" />
        </clipPath>
        <filter id="azulPetalDrop" x="-18%" y="-18%" width="140%" height="140%">
          <feDropShadow dx="1.2" dy="2.1" stdDeviation="1.6" flood-color="#2b1908" flood-opacity="0.42" />
        </filter>
        <filter id="azulSoftDrop" x="-22%" y="-22%" width="144%" height="144%">
          <feDropShadow dx="0.8" dy="1.5" stdDeviation="1.3" flood-color="#241508" flood-opacity="0.32" />
        </filter>
      </defs>
      <g clip-path="url(#azulBoardClip)">
        <image href="/assets/azul-board-stone.jpg" x="-16" y="-32" width="532" height="532" preserveAspectRatio="xMidYMid slice" />
        <rect x="-16" y="-32" width="532" height="532" fill="#f7eedd" fill-opacity="0.14" />
        <circle cx="250" cy="235" r="132" fill="none" stroke="#b59460" stroke-opacity="0.28" stroke-width="1.2" stroke-dasharray="5 4" />
        ${blueprintLines}
        ${cornersSvg}
        ${starGroups}
        ${featuresSvg}
      </g>
      <rect x="-16" y="-32" width="532" height="532" rx="18" fill="none" stroke="#9e7a3d" stroke-width="2.6" />
    </svg>
  `;
}

// Compute connected scoring chain & feature completions for live hover preview on legal spaces
function previewPlacementImpact(layout, player, starId, spaceIndex) {
  const ring = player.board[starId];
  const connected = [spaceIndex];
  for (let step = 1; step < 6; step++) {
    const idx = (spaceIndex + step) % 6;
    if (ring[idx]) connected.push(idx);
    else break;
  }
  for (let step = 1; step < 6; step++) {
    const idx = (spaceIndex - step + 6) % 6;
    if (ring[idx] && !connected.includes(idx)) connected.push(idx);
    else break;
  }
  const points = Math.min(6, connected.length);

  const triggeredFeatures = [];
  for (const feat of layout.features) {
    if (player.claimedFeatures?.[feat.id]) continue;
    const touches = feat.spaces.some(([sId, spIdx]) => sId === starId && spIdx === spaceIndex);
    if (!touches) continue;
    const completes = feat.spaces.every(([sId, spIdx]) =>
      sId === starId && spIdx === spaceIndex ? true : Boolean(player.board[sId][spIdx])
    );
    if (completes) triggeredFeatures.push(feat);
  }

  const filledNow = ring.filter(Boolean).length;
  const completesStar = filledNow === 5;
  return { connected, points, triggeredFeatures, completesStar };
}

function getHoverGroupKey(pool, color, wildColor) {
  const hasNonWild = pool.some((c) => c !== wildColor);
  if (color === wildColor && hasNonWild) return null;
  return color;
}

function setDraftPreviewCaption(container, text) {
  const cap = container.querySelector('#azul-draft-preview-caption');
  if (!cap) return;
  if (!text) {
    cap.classList.add('empty');
    cap.textContent = 'วางเมาส์เหนือกระเบื้องเพื่อดูชุดที่จะหยิบ';
  } else {
    cap.classList.remove('empty');
    cap.textContent = text;
  }
}

function renderAzulFactories(container, game, self, canDraft, ctx) {
  const wild = game.wildColor;
  const AZ = ctx.CONFIG.AZUL;

  const caption = document.createElement('div');
  caption.id = 'azul-draft-preview-caption';
  caption.className = 'azul-draft-caption empty';
  caption.textContent = canDraft
    ? `วางเมาส์เหนือกระเบื้องเพื่อดูชุดที่จะหยิบ (${game.factories.length} จาน สำหรับ ${game.players.length} คน)`
    : `จานหยิบกระเบื้อง (${game.factories.length} จาน • ${game.players.length} คน) และลานกลาง`;
  container.appendChild(caption);

  const wrap = document.createElement('div');
  wrap.className = 'azul-factories-grid';

  // Gentle natural tabletop rotation angles for the 4 resin tiles on each circular coaster
  const tileAngles = [-14, 14, -12, 16];

  game.factories.forEach((pool, fIdx) => {
    const fEl = document.createElement('div');
    fEl.className = `azul-factory ${pool.length === 0 ? 'empty' : ''}`;
    fEl.dataset.factoryBox = String(fIdx);
    fEl.innerHTML = `<span class="azul-factory-num">${fIdx + 1}</span>`;

    const hasNonWild = pool.some((c) => c !== wild);
    let highlightedWild = false;
    pool.forEach((tileColor, tIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isWild = tileColor === wild;
      const selectable = canDraft && (!isWild || !hasNonWild);
      btn.className = `azul-tile-btn ${selectable ? 'clickable' : ''} ${isWild ? 'is-wild' : ''}`;
      btn.disabled = !selectable;
      btn.innerHTML = resinTileSvgHtml(tileColor, ctx, {
        isWild,
        width: 20,
        height: 30,
        tiltDeg: tileAngles[tIdx % 4],
      });

      const draftKey = `f:${fIdx}:${tileColor}`;
      if (azulHoverDraftKey && azulHoverDraftKey.startsWith(`f:${fIdx}:`)) {
        const hoveredColor = azulHoverDraftKey.split(':')[2];
        if (tileColor === hoveredColor || (hoveredColor !== wild && isWild && !highlightedWild)) {
          btn.classList.add('preview-take');
          if (isWild) highlightedWild = true;
        }
      }

      if (selectable) {
        const cnt = isWild ? 1 : pool.filter((c) => c === tileColor).length;
        const wildCnt = !isWild && pool.includes(wild) ? 1 : 0;
        const label = `จานที่ ${fIdx + 1}: หยิบสี${AZ.COLOR_META[tileColor].short} ×${cnt}${wildCnt ? ` + ตัวแทน${AZ.COLOR_META[wild].short} ×1` : ''}`;
        btn.title = label;
        btn.onmouseenter = () => {
          const k = getHoverGroupKey(pool, tileColor, wild) ? draftKey : null;
          if (azulHoverDraftKey !== k) {
            azulHoverDraftKey = k;
            applyDraftPreviewClasses(container, game);
            setDraftPreviewCaption(container, label);
          }
        };
        btn.onmouseleave = () => {
          if (azulHoverDraftKey) {
            azulHoverDraftKey = null;
            applyDraftPreviewClasses(container, game);
            setDraftPreviewCaption(container, '');
          }
        };
        btn.onclick = () => {
          azulHoverDraftKey = null;
          // Capture tile screen positions before state updates to launch flying resin tile VFX!
          const trayRect = document.getElementById('azul-self-tray')?.getBoundingClientRect();
          const centerRect = document.getElementById('azul-center-dish')?.getBoundingClientRect();
          const flights = [];
          let tookWild = false;
          fEl.querySelectorAll('.azul-tile-btn').forEach((otherBtn) => {
            const c = otherBtn.dataset.color;
            const r = otherBtn.getBoundingClientRect();
            const isTake = c === tileColor || (!isWild && c === wild && !tookWild);
            if (isTake && c === wild && !isWild) tookWild = true;
            if (isTake && trayRect) {
              flights.push({
                color: c,
                isWild: c === wild,
                fromX: r.left + r.width / 2,
                fromY: r.top + r.height / 2,
                toX: trayRect.left + trayRect.width * 0.45,
                toY: trayRect.top + trayRect.height / 2,
              });
            } else if (!isTake && centerRect) {
              flights.push({
                color: c,
                isWild: c === wild,
                fromX: r.left + r.width / 2,
                fromY: r.top + r.height / 2,
                toX: centerRect.left + centerRect.width / 2,
                toY: centerRect.top + centerRect.height / 2,
                duration: 360,
              });
            }
          });
          ctx.sendAction(
            { type: 'draft', source: 'factory', factoryIndex: fIdx, color: tileColor },
            {
              onConfirmed: () => {
                spawnFlyingTiles(flights, ctx);
                ctx.SFX.tileSlide?.(cnt + wildCnt);
              },
            }
          );
        };
      } else if (canDraft && isWild && hasNonWild) {
        btn.title = 'หยิบสีตัวแทนเดี่ยวไม่ได้เมื่อยังมีสีอื่นอยู่ — คลิกสีอื่นเพื่อรับพ่วง 1 ชิ้น';
      }
      btn.dataset.factory = String(fIdx);
      btn.dataset.color = tileColor;
      fEl.appendChild(btn);
    });
    wrap.appendChild(fEl);
  });

  container.appendChild(wrap);

  // Center Courtyard Dish + Glazed Ceramic First-Player Tile (#1)
  const centerBox = document.createElement('div');
  centerBox.id = 'azul-center-dish';
  centerBox.className = 'azul-center-pool';
  const centerCount = game.center.length;
  centerBox.innerHTML = `
    <div class="azul-center-hdr">
      <span>💠 ลานกลาง (${centerCount} ชิ้น)</span>
      ${
        game.firstPlayerTokenInCenter
          ? `<span class="azul-first-token-wrap" title="คนแรกที่หยิบจากลานกลางจะได้เริ่มเล่นก่อนรอบถัดไป แต่เสียคะแนนเท่าจำนวนกระเบื้องที่หยิบ">${firstPlayerTileHtml({ mini: true })} <span>ผู้เล่นคนแรก</span></span>`
          : '<span class="azul-center-taken">รับโทเคน 1 ไปแล้ว</span>'
      }
    </div>
  `;
  const centerTiles = document.createElement('div');
  centerTiles.className = 'azul-center-tiles';

  if (game.firstPlayerTokenInCenter) {
    const tokenEl = document.createElement('div');
    tokenEl.className = 'azul-center-first-badge';
    tokenEl.innerHTML = firstPlayerTileHtml({ mini: false });
    centerTiles.appendChild(tokenEl);
  }

  if (centerCount === 0) {
    const emptyMsg = document.createElement('span');
    emptyMsg.className = 'azul-center-empty-msg';
    emptyMsg.textContent = 'ยังไม่มีกระเบื้องในลานกลาง';
    centerTiles.appendChild(emptyMsg);
  } else {
    const hasNonWild = game.center.some((c) => c !== wild);
    const ordered = [];
    for (const c of AZ.COLORS) {
      for (const item of game.center) {
        if (item === c) ordered.push(item);
      }
    }
    ordered.forEach((tileColor, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isWild = tileColor === wild;
      const selectable = canDraft && (!isWild || !hasNonWild);
      btn.className = `azul-tile-btn ${selectable ? 'clickable' : ''} ${isWild ? 'is-wild' : ''}`;
      btn.disabled = !selectable;
      btn.innerHTML = resinTileSvgHtml(tileColor, ctx, {
        isWild,
        width: 19,
        height: 29,
        tiltDeg: (idx % 3 - 1) * 7,
      });
      btn.dataset.centerColor = tileColor;

      if (selectable) {
        const cnt = isWild ? 1 : game.center.filter((c) => c === tileColor).length;
        const wildCnt = !isWild && game.center.includes(wild) ? 1 : 0;
        const penalty = game.firstPlayerTokenInCenter ? ` • เสีย -${cnt + wildCnt} แต้ม (รับโทเคน 1)` : '';
        const label = `ลานกลาง: หยิบสี${AZ.COLOR_META[tileColor].short} ×${cnt}${wildCnt ? ` + ตัวแทน ×1` : ''}${penalty}`;
        btn.title = label;
        btn.onmouseenter = () => {
          azulHoverDraftKey = `c:${tileColor}`;
          applyDraftPreviewClasses(container, game);
          setDraftPreviewCaption(container, label);
        };
        btn.onmouseleave = () => {
          azulHoverDraftKey = null;
          applyDraftPreviewClasses(container, game);
          setDraftPreviewCaption(container, '');
        };
        btn.onclick = () => {
          azulHoverDraftKey = null;
          const trayRect = document.getElementById('azul-self-tray')?.getBoundingClientRect();
          const flights = [];
          let tookWild = false;
          if (trayRect) {
            centerTiles.querySelectorAll('.azul-tile-btn').forEach((otherBtn) => {
              const c = otherBtn.dataset.centerColor;
              const isTake = c === tileColor || (!isWild && c === wild && !tookWild);
              if (isTake && c === wild && !isWild) tookWild = true;
              if (isTake) {
                const r = otherBtn.getBoundingClientRect();
                flights.push({
                  color: c,
                  isWild: c === wild,
                  fromX: r.left + r.width / 2,
                  fromY: r.top + r.height / 2,
                  toX: trayRect.left + trayRect.width * 0.45,
                  toY: trayRect.top + trayRect.height / 2,
                });
              }
            });
          }
          ctx.sendAction(
            { type: 'draft', source: 'center', color: tileColor },
            {
              onConfirmed: () => {
                spawnFlyingTiles(flights, ctx);
                ctx.SFX.tileSlide?.(cnt + wildCnt);
              },
            }
          );
        };
      }
      centerTiles.appendChild(btn);
    });
  }
  centerBox.appendChild(centerTiles);
  container.appendChild(centerBox);
}

function applyDraftPreviewClasses(container, game) {
  const wild = game.wildColor;
  const fBtns = container.querySelectorAll('.azul-tile-btn[data-factory]');
  const seenWildByFactory = new Set();
  const activeFactory = azulHoverDraftKey?.startsWith('f:') ? azulHoverDraftKey.split(':')[1] : null;
  fBtns.forEach((btn) => {
    btn.classList.remove('preview-take', 'preview-leave');
    if (!activeFactory || btn.dataset.factory !== activeFactory) return;
    const hoveredColor = azulHoverDraftKey.split(':')[2];
    const c = btn.dataset.color;
    if (c === hoveredColor) {
      btn.classList.add('preview-take');
    } else if (hoveredColor !== wild && c === wild && !seenWildByFactory.has(activeFactory)) {
      btn.classList.add('preview-take');
      seenWildByFactory.add(activeFactory);
    } else {
      btn.classList.add('preview-leave');
    }
  });

  const cBtns = container.querySelectorAll('.azul-tile-btn[data-center-color]');
  let seenCenterWild = false;
  cBtns.forEach((btn) => {
    btn.classList.remove('preview-take', 'preview-leave');
    if (!azulHoverDraftKey || !azulHoverDraftKey.startsWith('c:')) return;
    const hoveredColor = azulHoverDraftKey.split(':')[1];
    const c = btn.dataset.centerColor;
    if (c === hoveredColor) {
      btn.classList.add('preview-take');
    } else if (hoveredColor !== wild && c === wild && !seenCenterWild) {
      btn.classList.add('preview-take');
      seenCenterWild = true;
    } else {
      btn.classList.add('preview-leave');
    }
  });
}

function openPlacementChoiceModal(game, self, starId, spaceIndex, moves, targetScreenPos, ctx) {
  const AZ = ctx.CONFIG.AZUL;
  const starName = AZ.STAR_NAMES[starId];
  const cost = spaceIndex + 1;
  const wild = game.wildColor;
  const wildName = AZ.COLOR_META[wild].short;

  ctx.openModal(`💠 เลือกวิธีวางกระเบื้อง (${starName} ช่อง ${cost})`, (body) => {
    const info = document.createElement('div');
    info.className = 'azul-pay-info-bar';
    info.innerHTML = `
      <span>ช่องนี้ใช้กระเบื้องรวม <strong>${cost} ชิ้น</strong></span>
      <span class="azul-pay-wild-note">โจ๊กเกอร์รอบนี้: ${resinTileSvgHtml(wild, ctx, { isWild: true, width: 14, height: 21 })} <strong>${ctx.escapeHtml(wildName)}</strong></span>
    `;
    body.appendChild(info);

    for (const mv of moves) {
      const meta = AZ.COLOR_META[mv.tileColor];
      const ownColor = self.tiles[mv.tileColor] || 0;
      const ownWild = self.tiles[wild] || 0;

      for (let w = mv.minWild; w <= mv.maxWild; w++) {
        const cUsed = cost - w;
        const remColor = ownColor - cUsed;
        const remWild = mv.tileColor === wild ? ownColor - cost : ownWild - w;

        const colorTilesHtml = Array.from({ length: cUsed }, () =>
          resinTileSvgHtml(mv.tileColor, ctx, { isWild: mv.tileColor === wild, width: 17, height: 26 })
        ).join('');
        const wildTilesHtml =
          w > 0
            ? `<span class="azul-pay-plus">+</span>${Array.from({ length: w }, () =>
                resinTileSvgHtml(wild, ctx, { isWild: true, width: 17, height: 26 })
              ).join('')}`
            : '';

        const remLabel =
          mv.tileColor === wild
            ? `เหลือสี${meta.short} ${remColor} ชิ้น`
            : `เหลือสี${meta.short} ${remColor}${ownWild > 0 ? ` • โจ๊กเกอร์ ${remWild}` : ''}`;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-card azul-pay-choice';
        btn.innerHTML = `
          <div class="azul-pay-choice-row">
            <div class="azul-pay-choice-left">
              <div class="azul-pay-choice-title">
                ${resinTileSvgHtml(mv.tileColor, ctx, { isWild: mv.tileColor === wild, width: 15, height: 22 })}
                <strong>วางสี${ctx.escapeHtml(meta.short)}</strong>
              </div>
              <div class="azul-pay-choice-sub">
                สี${ctx.escapeHtml(meta.short)} ×${cUsed}${w > 0 ? ` + โจ๊กเกอร์ ×${w}` : ' (ไม่ใช้โจ๊กเกอร์)'}
              </div>
            </div>
            <div class="azul-pay-choice-right">
              <div class="azul-pay-tiles-visual" aria-label="กระเบื้องที่ต้องจ่าย">${colorTilesHtml}${wildTilesHtml}</div>
              <div class="azul-pay-rem">${ctx.escapeHtml(remLabel)}</div>
            </div>
          </div>
        `;
        btn.onclick = () => {
          const trayRect = document.getElementById('azul-self-tray')?.getBoundingClientRect();
          ctx.sendAction(
            {
              type: 'place_tile',
              starId,
              spaceIndex,
              tileColor: mv.tileColor,
              wildCount: w,
            },
            {
              onConfirmed: () => {
                if (targetScreenPos && trayRect) {
                  spawnFlyingTiles(
                    [
                      {
                        color: mv.tileColor,
                        isWild: mv.tileColor === wild,
                        fromX: trayRect.left + trayRect.width * 0.45,
                        fromY: trayRect.top + trayRect.height / 2,
                        toX: targetScreenPos.x,
                        toY: targetScreenPos.y,
                        duration: 360,
                      },
                    ],
                    ctx
                  );
                }
                ctx.SFX.tilePlace?.();
              },
            }
          );
        };
        body.appendChild(btn);
      }
    }
  });
}

function openKeepTilesModal(game, self, ctx) {
  const AZ = ctx.CONFIG.AZUL;
  const totalOwned = sumAzulTiles(self.tiles);
  const excess = totalOwned - 4;
  const kept = { purple: 0, green: 0, orange: 0, yellow: 0, blue: 0, red: 0 };

  ctx.openModal('💎 เลือกเก็บกระเบื้องไว้ที่ 4 มุมกระดาน (สูงสุด 4 ชิ้น)', (body, footer) => {
    const renderBody = () => {
      const keptCount = sumAzulTiles(kept);
      body.innerHTML = `
        <div class="muted-label" style="margin-bottom:8px">
          คุณมีกระเบื้องเหลือ <strong>${totalOwned}</strong> ชิ้น — กรุณาเลือกเก็บไว้ข้ามรอบ <strong>4 ชิ้น</strong>
          (ส่วนเกิน <strong style="color:#b91c1c">${excess} ชิ้น</strong> จะถูกทิ้งลงหอคอยและหัก <strong>-${excess} คะแนน</strong>)
        </div>
      `;

      for (const c of AZ.COLORS) {
        const own = self.tiles[c] || 0;
        if (own === 0) continue;
        const row = document.createElement('div');
        row.className = 'azul-keep-row';
        row.innerHTML = `
          <div style="display:inline-flex;align-items:center;gap:8px">
            ${diamondHtml(c, ctx, { size: 16 })}
            <strong>${AZ.COLOR_META[c].name}</strong>
            <span class="muted-label">(มี ${own})</span>
          </div>
        `;
        const ctrls = document.createElement('div');
        ctrls.className = 'azul-keep-controls';
        const minus = document.createElement('button');
        minus.className = 'btn btn-sm btn-outline';
        minus.textContent = '−';
        minus.disabled = kept[c] <= 0;
        minus.onclick = () => {
          ctx.SFX.tileClack?.(0.95);
          kept[c] -= 1;
          renderBody();
        };
        const qty = document.createElement('strong');
        qty.textContent = String(kept[c]);
        const plus = document.createElement('button');
        plus.className = 'btn btn-sm btn-outline';
        plus.textContent = '+';
        plus.disabled = kept[c] >= own || keptCount >= 4;
        plus.onclick = () => {
          ctx.SFX.tileClack?.(1.12);
          kept[c] += 1;
          renderBody();
        };
        ctrls.append(minus, qty, plus);
        row.appendChild(ctrls);
        body.appendChild(row);
      }

      footer.innerHTML = '';
      const submit = document.createElement('button');
      submit.className = 'btn btn-primary';
      submit.disabled = keptCount !== 4;
      submit.textContent = `ยืนยันเก็บ (${keptCount}/4) และทิ้งส่วนเกิน ${excess} ชิ้น`;
      submit.onclick = () => {
        ctx.sendAction({ type: 'keep_tiles', keepColors: kept }, { onConfirmed: () => ctx.SFX.tileSlide?.(2) });
      };
      footer.appendChild(submit);
    };
    renderBody();
  }, false);
}

function openAzulGameOverModal(game, snapshot, isHost, isSpec, ctx) {
  ctx.openModal('🏆 สรุปผลการสร้างศาลาฤดูร้อน (Azul: Summer Pavilion)', (body, footer) => {
    const standings = game.standings || [];
    const winners = standings.filter((s) => s.rank === 1);
    const hero = document.createElement('div');
    hero.style.textAlign = 'center';
    hero.style.marginBottom = '10px';
    hero.innerHTML = `
      <div style="font-size:1.25rem;font-weight:800;color:#102a56">
        👑 ${winners.length > 1 ? `แชมป์ร่วม: ${winners.map((w) => ctx.escapeHtml(w.name)).join(' & ')}` : `ผู้ชนะ: ${ctx.escapeHtml(winners[0]?.name || '')}`}
      </div>
      <div class="muted-label">หลังจบครบทั้ง 6 รอบ • คะแนนสูงสุด ${winners[0]?.score || 0} คะแนน</div>
    `;
    body.appendChild(hero);

    for (const s of standings) {
      const bd = s.endgameBreakdown || { starBonuses: [], numberBonuses: [], totalBonus: 0 };
      const starSummary = bd.starBonuses.length
        ? bd.starBonuses.map((b) => `${b.name} (+${b.points})`).join(', ')
        : 'ไม่มี';
      const numSummary = bd.numberBonuses.length
        ? bd.numberBonuses.map((b) => `เลข ${b.number} (+${b.points})`).join(', ')
        : 'ไม่มี';
      const plObj = game.players.find((pl) => pl.id === s.id);
      const botMeta = plObj?.isBot && ctx.getAzulBotDifficultyMeta
        ? ctx.getAzulBotDifficultyMeta(plObj.botDifficulty || game.botDifficulty || 'hard')
        : null;
      const botChipHtml = botMeta
        ? ` <span class="azul-bot-diff-chip diff-${ctx.escapeHtml(botMeta.id)}" data-no-i18n="1">🤖 ${ctx.escapeHtml(botMeta.shortLabel)}</span>`
        : '';
      const row = document.createElement('div');
      row.className = 'standing-row';
      row.innerHTML = `
        <div>
          <strong>#${s.rank} ${ctx.escapeHtml(s.name)}</strong>${botChipHtml} ${ctx.thinkTimerChipHtml?.(snapshot, s.id, { compact: true }) || ''}
          <div class="hand-card-meta">
            วางแล้ว ${s.tilesPlaced}/42 ช่อง • โบนัสดาว: ${ctx.escapeHtml(starSummary)} • โบนัสเลข: ${ctx.escapeHtml(numSummary)}
          </div>
        </div>
        <span class="azul-score-val">${s.score} คะแนน</span>
      `;
      body.appendChild(row);
    }

    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn btn-outline';
    closeBtn.textContent = 'ดูกระดาน';
    closeBtn.onclick = () => {
      azulDismissedGameOver = true;
      ctx.closeModal();
    };
    footer.appendChild(closeBtn);

    if (isHost && !isSpec) {
      const rematch = document.createElement('button');
      rematch.className = 'btn btn-primary';
      rematch.textContent = '🔄 เล่นใหม่อีกครั้ง';
      rematch.onclick = async () => {
        const res = await ctx.api(`/api/rooms/${snapshot.code}/restart`, { mode: 'rematch' });
        azulDismissedGameOver = false;
        ctx.closeModal();
        ctx.applyApiSnapshot(res);
      };
      footer.appendChild(rematch);
    }
  });
}

function getLegalMovesMap(game, self, ctx) {
  const AZ = ctx.CONFIG.AZUL;
  const map = new Map();
  if (!self || game.phase !== 'place' || game.currentTurnPlayerId !== self.id || self.passed || game.pendingBonusPick || game.pendingKeepTiles) {
    return map;
  }
  const wild = game.wildColor;
  const wildAvail = self.tiles[wild] || 0;
  const centerUsed = new Set(self.board.center.filter(Boolean));
  for (const starId of AZ.STAR_ORDER) {
    const ring = self.board[starId];
    const cands = starId === 'center' ? AZ.COLORS.filter((c) => !centerUsed.has(c)) : [starId];
    for (let spaceIndex = 0; spaceIndex < 6; spaceIndex++) {
      if (ring[spaceIndex] !== null) continue;
      const cost = spaceIndex + 1;
      const legalForSpace = [];
      for (const tileColor of cands) {
        const haveColor = self.tiles[tileColor] || 0;
        if (haveColor < 1) continue;
        if (tileColor === wild) {
          if (haveColor >= cost) legalForSpace.push({ tileColor, minWild: 0, maxWild: 0 });
        } else if (haveColor + wildAvail >= cost) {
          legalForSpace.push({
            tileColor,
            minWild: Math.max(0, cost - haveColor),
            maxWild: Math.min(wildAvail, cost - 1),
          });
        }
      }
      if (legalForSpace.length > 0) map.set(`${starId}:${spaceIndex}`, legalForSpace);
    }
  }
  return map;
}

function countPlacedTilesOnBoard(board) {
  let n = 0;
  for (const ring of Object.values(board || {})) {
    for (const c of ring || []) if (c) n += 1;
  }
  return n;
}

function snapshotAzulDiffs(snapshot, targetPlayerId) {
  const game = snapshot.game;
  const isSameRoom = azulPrevRoomCode === snapshot.code;
  const isNewVersion = isSameRoom && typeof snapshot.version === 'number' && snapshot.version > azulPrevVersion;

  const justPlacedSet = new Set();
  const justClaimedSet = new Set();
  const scoreDeltas = new Map();
  const newlyClaimedEvents = [];
  const newlyCompletedStars = [];

  if (isNewVersion && azulPrevPlayerBoards) {
    for (const p of game.players) {
      const prevScore = azulPrevPlayerScores?.get(p.id);
      if (typeof prevScore === 'number' && p.score !== prevScore) {
        scoreDeltas.set(p.id, p.score - prevScore);
      }

      const prevBoard = azulPrevPlayerBoards.get(p.id);
      const prevFeats = azulPrevPlayerFeatures?.get(p.id) || {};
      if (prevBoard) {
        for (const [starId, ring] of Object.entries(p.board || {})) {
          const prevRing = prevBoard[starId] || [];
          let addedOnStar = false;
          for (let i = 0; i < 6; i++) {
            if (ring[i] && !prevRing[i]) {
              addedOnStar = true;
              if (p.id === targetPlayerId) justPlacedSet.add(`${starId}:${i}`);
            }
          }
          if (addedOnStar && ring.every(Boolean) && !prevRing.every(Boolean)) {
            newlyCompletedStars.push({ playerId: p.id, playerName: p.name, starId });
          }
        }
      }
      for (const [featId, claimed] of Object.entries(p.claimedFeatures || {})) {
        if (claimed && !prevFeats[featId]) {
          if (p.id === targetPlayerId) justClaimedSet.add(featId);
          newlyClaimedEvents.push({ playerId: p.id, playerName: p.name, featId });
        }
      }
    }
  }

  // Persist current snapshot as baseline when room changes or version advances
  if (!isSameRoom || isNewVersion) {
    azulPrevRoomCode = snapshot.code;
    azulPrevVersion = typeof snapshot.version === 'number' ? snapshot.version : 0;
    azulPrevPlayerBoards = new Map();
    azulPrevPlayerScores = new Map();
    azulPrevPlayerFeatures = new Map();
    for (const p of game.players) {
      const boardCopy = {};
      for (const [k, v] of Object.entries(p.board || {})) boardCopy[k] = [...v];
      azulPrevPlayerBoards.set(p.id, boardCopy);
      azulPrevPlayerScores.set(p.id, p.score);
      azulPrevPlayerFeatures.set(p.id, { ...(p.claimedFeatures || {}) });
    }
  }

  return { isNewVersion, justPlacedSet, justClaimedSet, scoreDeltas, newlyClaimedEvents, newlyCompletedStars };
}

export function renderAzulGame(root, snapshot, ctx) {
  const AZ = ctx.CONFIG.AZUL;
  const game = snapshot.game;
  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';
  const isHost = !isSpec && snapshot.hostId === snapshot.viewerId;
  const active = game.players.find((p) => p.id === game.currentTurnPlayerId) || game.players[0];

  const targetBoardId = azulInspectedId || self?.id || game.currentTurnPlayerId || game.players[0]?.id;
  const targetPlayer = game.players.find((p) => p.id === targetBoardId) || game.players[0];

  const diffs = snapshotAzulDiffs(snapshot, targetPlayer?.id);

  let isMyAction = false;
  let bannerTitle = '';
  let bannerObjective = '';
  let focusPlayer = active;

  if (game.phase === 'gameover') {
    const winners = (game.standings || []).filter((s) => s.rank === 1);
    focusPlayer = game.players.find((p) => p.id === winners[0]?.id) || game.players[0];
    bannerTitle = `🏆 จบเกม: ${winners.map((w) => w.name).join(' & ')}`;
    bannerObjective = `${winners[0]?.score || 0} คะแนน`;
  } else if (game.pendingBonusPick) {
    focusPlayer = game.players.find((p) => p.id === game.pendingBonusPick.playerId) || active;
    isMyAction = Boolean(self && focusPlayer.id === self.id);
    bannerTitle = isMyAction ? `🎁 เลือกกระเบื้องโบนัสอีก ${game.pendingBonusPick.remaining} ชิ้น` : `⏳ รอ ${focusPlayer.name} เลือกโบนัส`;
    bannerObjective = isMyAction ? 'คลิกกระเบื้องจากแผ่นอุปทานกลาง (ซ้ายบน)' : 'เพิ่งล้อมเสา/รูปปั้น/หน้าต่างครบ';
  } else if (game.pendingKeepTiles) {
    focusPlayer = game.players.find((p) => p.id === game.pendingKeepTiles.playerId) || active;
    isMyAction = Boolean(self && focusPlayer.id === self.id);
    bannerTitle = isMyAction ? '💎 เลือกเก็บกระเบื้อง 4 ชิ้น' : `⏳ รอ ${focusPlayer.name} เลือกเก็บกระเบื้อง`;
    bannerObjective = 'เลือก 4 ชิ้นเก็บไว้ที่ 4 มุมกระดาน (ส่วนเกิน -1 ต่อชิ้น)';
  } else if (game.phase === 'draft') {
    isMyAction = Boolean(self && active?.id === self.id);
    bannerTitle = isMyAction ? '✨ ตาของคุณ: หยิบกระเบื้อง' : `⏳ ตาของ ${active?.name}`;
    bannerObjective = isMyAction ? `คลิกกระเบื้องในจานหยิบหรือลานกลาง (Wild: ${AZ.COLOR_META[game.wildColor].short})` : 'กำลังเลือกหยิบกระเบื้อง';
  } else if (game.phase === 'place') {
    isMyAction = Boolean(self && active?.id === self.id && !self.passed);
    bannerTitle = isMyAction ? '✨ ตาของคุณ: วางกระเบื้องลงดาว' : `⏳ ตาของ ${active?.name}`;
    bannerObjective = isMyAction ? 'คลิกช่องที่ส่องแสงทองบนดาว หรือกด ผ่านรอบนี้' : 'กำลังวางกระเบื้องลงดาว';
  }

  // Round / phase transition banner & SFX
  const phaseKey = `${snapshot.code}_${game.round}_${game.phase}`;
  if (azulLastRoundPhaseKey && azulLastRoundPhaseKey !== phaseKey) {
    if (game.phase === 'gameover') {
      ctx.SFX.fanfare();
      showPhaseBanner('🏆 จบการสร้างศาลาฤดูร้อน!', 'นับคะแนนโบนัสดาวและชุดตัวเลขครบทั้ง 6 รอบ', null, ctx);
    } else if (game.phase === 'draft') {
      ctx.SFX.whoosh();
      showPhaseBanner(
        `รอบที่ ${game.round}/6 — ช่วงหยิบกระเบื้อง`,
        `สีตัวแทน (Wild) ประจำรอบนี้: ${AZ.COLOR_META[game.wildColor].name}`,
        game.wildColor,
        ctx
      );
    } else if (game.phase === 'place') {
      ctx.SFX.whoosh();
      showPhaseBanner(
        `รอบที่ ${game.round}/6 — ช่วงวางกระเบื้องลงศาลา`,
        `ต่อดาวและล้อมเสา/รูปปั้น/หน้าต่าง • สีตัวแทน: ${AZ.COLOR_META[game.wildColor].short}`,
        game.wildColor,
        ctx
      );
    }
  }
  azulLastRoundPhaseKey = phaseKey;

  if (diffs.isNewVersion) {
    if (diffs.newlyCompletedStars.length > 0) {
      ctx.SFX.bonusChime?.(3);
    } else if (diffs.newlyClaimedEvents.length > 0) {
      const fMeta = AZ.BOARD_LAYOUT.features.find((f) => f.id === diffs.newlyClaimedEvents[0].featId);
      ctx.SFX.bonusChime?.(fMeta?.reward || 1);
    } else if (diffs.justPlacedSet.size > 0 && !(self && active?.id === self.id)) {
      ctx.SFX.tilePlace?.();
    }
  }

  if (isMyAction && !azulWasMyTurn) ctx.SFX.yourTurn();
  azulWasMyTurn = isMyAction;
  const azulTitleName = ctx.t ? ctx.t('gameName_azul') : 'Azul: Summer Pavilion';
  document.title = isMyAction
    ? (ctx.isZh?.() ? `🔔 轮到你了！ — ${azulTitleName}` : `🔔 ตาคุณแล้ว! — ${azulTitleName}`)
    : (ctx.isZh?.()
        ? `第 ${game.round}/6 轮 (${ctx.localizeText?.(getAzulPhaseLabel(game.phase)) || getAzulPhaseLabel(game.phase)}) — ${azulTitleName}`
        : `รอบ ${game.round}/6 (${getAzulPhaseLabel(game.phase)}) — Azul`);

  const roundPillsHtml = AZ.WILD_ORDER.map((c, idx) => {
    const r = idx + 1;
    const cls = r === game.round ? 'current' : r < game.round ? 'done' : '';
    const pal = RESIN_PALETTE[c];
    return `<span class="azul-round-step ${cls}" title="รอบที่ ${r}: สีตัวแทนคือ ${AZ.COLOR_META[c].name}">R${r} <span class="azul-wild-dot" style="background:linear-gradient(135deg,${pal.bright},${pal.mid},${pal.deep})"></span></span>`;
  }).join('');

  const spectators = snapshot.spectators || [];

  root.classList.toggle('azul-expand-board', azulExpandMode === 'board');
  root.classList.toggle('azul-expand-table', azulExpandMode === 'table');

  root.innerHTML = `
    <header class="azul-hud-bar">
      <div class="azul-hud-left">
        <span class="brand-mini">💠 Azul: ศาลาฤดูร้อน</span>
        <span class="pill pill-year">รอบ ${game.round}/${game.maxRounds}</span>
        <div class="azul-round-track">${roundPillsHtml}</div>
        <span class="pill pill-phase">${getAzulPhaseLabel(game.phase)}</span>
        <div class="turn-pill-banner ${isMyAction ? 'my-turn' : ''}">
          <span class="turn-hero-crest" style="background:${ctx.colorInfo(focusPlayer?.color).hex}"></span>
          <span class="turn-hero-title">${ctx.escapeHtml(bannerTitle)}</span>
          <span class="turn-hero-objective">${ctx.escapeHtml(bannerObjective)}</span>
        </div>
      </div>
      <div class="azul-hud-right">
        <span class="pill pill-code">${ctx.escapeHtml(snapshot.code)}</span>
        <button id="azul-btn-order" class="btn btn-sm btn-hud" type="button" title="ดูลำดับการเล่นซ้ายไปขวาและผู้เริ่มคนแรก">🎲 ลำดับ</button>
        <button id="azul-btn-spectators" class="btn btn-sm btn-hud ${spectators.length === 0 && !isSpec ? 'hidden' : ''}" type="button">👁️ <span>${spectators.length}</span></button>
        <button id="azul-btn-practice" class="btn btn-sm btn-practice-accent" type="button" data-no-i18n="1">${ctx.t ? ctx.t('btnPracticeShort') : '🎓 ฝึกสอน'}</button>
        <button id="azul-btn-rules" class="btn btn-sm btn-hud" type="button">📖 กติกา</button>
        <button id="azul-btn-lang" class="btn btn-sm btn-hud" type="button" data-no-i18n="1" title="${ctx.t ? ctx.t('langSwitchTitle') : ''}">${ctx.t ? ctx.t('langSwitchLabel') : '🌐 中文'}</button>
        <button id="azul-btn-sound" class="btn btn-sm btn-hud" type="button">${ctx.soundEnabled ? '🔊 เสียง' : '🔇 ปิดเสียง'}</button>
        <button id="azul-btn-menu" class="btn btn-sm btn-hud" type="button">☰ เมนู</button>
      </div>
    </header>

    ${ctx.renderCoachBarHtml?.(snapshot) || ''}
    <div id="azul-score-strip" class="azul-score-strip"></div>

    <main class="azul-arena">
      <section class="azul-panel azul-panel-table">
        <div class="azul-panel-hdr">
          <span>🏛️ อุปทาน &amp; จานหยิบ (${game.factories.length} จาน)</span>
          <div class="azul-hdr-actions">
            <span class="azul-hdr-counters">👜 ถุง ${game.bagCount} • 🏰 หอคอย ${game.towerCount}</span>
            <button id="azul-btn-expand-table" class="btn btn-sm azul-expand-btn" type="button">${azulExpandMode === 'table' ? '✕ ย่อกลับ' : '⤢ ขยายจาน'}</button>
          </div>
        </div>
        <div id="azul-table-body" class="azul-table-body"></div>
      </section>

      <section class="azul-panel azul-panel-board">
        <div class="azul-panel-hdr">
          <span id="azul-board-owner">กระดานศาลาฤดูร้อน</span>
          <div class="azul-hdr-actions">
            <span id="azul-peek-badge" class="badge-peek hidden">กำลังดูคู่แข่ง</span>
            <button id="azul-btn-my-board" class="btn btn-sm btn-outline hidden" type="button">กลับกระดานฉัน</button>
            <button id="azul-btn-expand-board" class="btn btn-sm azul-expand-btn" type="button">${azulExpandMode === 'board' ? '✕ ย่อกลับ' : '⤢ ขยายกระดาน'}</button>
          </div>
        </div>
        <div id="azul-board-wrap" class="azul-board-wrap"></div>
      </section>

      <section class="azul-panel azul-panel-feed">
        <div class="azul-panel-hdr">
          <span>📜 บันทึกศาลา &amp; แชท</span>
        </div>
        <div class="azul-feed-body">
          <div class="feed-tabs">
            <button id="azul-tab-all" class="feed-tab ${azulFeedMode === 'all' ? 'active' : ''}" type="button">📜 ทั้งหมด</button>
            <button id="azul-tab-vp" class="feed-tab ${azulFeedMode === 'vp' ? 'active' : ''}" type="button">⭐ คะแนน</button>
            <button id="azul-tab-chat" class="feed-tab ${azulFeedMode === 'chat' ? 'active' : ''}" type="button">💬 แชท</button>
          </div>
          <div id="azul-log-list" class="game-log ${azulFeedMode === 'chat' ? 'hidden' : ''}"></div>
          <div id="azul-chat-wrap" class="chat-box-wrap ${azulFeedMode === 'chat' ? '' : 'hidden'}">
            <div id="azul-chat-messages" class="chat-messages"></div>
            <form id="azul-chat-form" class="chat-form">
              <input id="azul-chat-input" type="text" maxlength="200" placeholder="พิมพ์ข้อความ..." />
              <button type="submit" class="btn btn-sm btn-primary">ส่ง</button>
            </form>
          </div>
        </div>
      </section>
    </main>
  `;

  // Wire HUD buttons
  root.querySelector('#azul-btn-order').onclick = () => {
    ctx.SFX.click();
    openAzulTurnOrderOverlay(game, self, ctx, { animateShuffle: false });
  };
  root.querySelector('#azul-btn-practice').onclick = () => {
    ctx.SFX.click();
    ctx.openGameGuideModal?.('azul', { initialTab: 'practice' });
  };
  root.querySelector('#azul-btn-rules').onclick = () => {
    ctx.SFX.click();
    showAzulRulesModal(ctx);
  };
  root.querySelector('#azul-btn-lang').onclick = () => {
    ctx.toggleLang?.();
  };
  const azulCoachDismiss = root.querySelector('[data-coach-dismiss]');
  if (azulCoachDismiss) {
    azulCoachDismiss.onclick = () => {
      ctx.SFX.click();
      ctx.setPracticeCoachEnabled?.(false);
    };
  }
  const azulCoachGuide = root.querySelector('[data-coach-open-guide]');
  if (azulCoachGuide) {
    azulCoachGuide.onclick = () => {
      ctx.SFX.click();
      ctx.openGameGuideModal?.('azul', { initialTab: 'guide' });
    };
  }
  root.querySelector('#azul-btn-sound').onclick = () => {
    ctx.onToggleSound();
    root.querySelector('#azul-btn-sound').textContent = ctx.soundEnabled
      ? (ctx.t ? ctx.t('soundOn') : '🔊 เสียง')
      : (ctx.t ? ctx.t('soundOff') : '🔇 ปิดเสียง');
  };
  root.querySelector('#azul-btn-menu').onclick = () => {
    ctx.SFX.click();
    ctx.openGameMenuModal();
  };
  root.querySelector('#azul-btn-spectators').onclick = () => {
    ctx.SFX.click();
    ctx.openSpectatorRosterModal();
  };
  root.querySelector('#azul-btn-expand-table').onclick = () => {
    ctx.SFX.click();
    azulExpandMode = azulExpandMode === 'table' ? null : 'table';
    renderAzulGame(root, snapshot, ctx);
  };
  root.querySelector('#azul-btn-expand-board').onclick = () => {
    ctx.SFX.click();
    azulExpandMode = azulExpandMode === 'board' ? null : 'board';
    renderAzulGame(root, snapshot, ctx);
  };

  // Render Scoreboard strip strictly LEFT -> RIGHT in active round turn order (#1 -> #2 -> #3 -> #4)
  const scoreStrip = root.querySelector('#azul-score-strip');
  const orderedPlayers = getOrderedPlayersForRound(game);
  const selfOrderIdx = self ? orderedPlayers.findIndex((p) => p.id === self.id) : -1;
  const totalSeats = orderedPlayers.length;

  orderedPlayers.forEach((p, idx) => {
    if (idx > 0) {
      const arrow = document.createElement('span');
      arrow.className = 'azul-order-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '➜';
      scoreStrip.appendChild(arrow);
    }

    const card = document.createElement('div');
    const cInfo = ctx.colorInfo(p.color);
    card.className = 'azul-score-card';
    card.dataset.playerId = p.id;
    card.dataset.turnRank = String(idx + 1);
    if (idx === 0) card.classList.add('is-round-starter');
    if (p.id === game.currentTurnPlayerId && game.phase !== 'gameover') card.classList.add('active-turn');
    if (p.id === targetPlayer?.id) card.classList.add('inspected');

    const tileCount = sumAzulTiles(p.tiles);
    const savedCount = sumAzulTiles(p.savedTiles);
    const placedCount = countPlacedTilesOnBoard(p.board);
    const isSelfCard = Boolean(self && p.id === self.id);

    let seatRelBadge = '';
    if (isSelfCard) {
      seatRelBadge = '<span class="azul-seat-rel is-self">คุณ</span>';
    } else if (selfOrderIdx >= 0 && totalSeats >= 3) {
      if (idx === (selfOrderIdx - 1 + totalSeats) % totalSeats) {
        seatRelBadge = '<span class="azul-seat-rel is-left" title="ผู้เล่นฝั่งซ้าย (เล่นก่อนตาคุณ)">← ซ้าย</span>';
      } else if (idx === (selfOrderIdx + 1) % totalSeats) {
        seatRelBadge = '<span class="azul-seat-rel is-right" title="ผู้เล่นฝั่งขวา (เล่นถัดจากตาคุณ)">ขวา →</span>';
      }
    }

    const botDiffMeta =
      p.isBot && ctx.getAzulBotDifficultyMeta
        ? ctx.getAzulBotDifficultyMeta(p.botDifficulty || game.botDifficulty || 'hard')
        : null;
    const botDiffBadgeHtml = botDiffMeta
      ? `<span class="azul-bot-diff-chip diff-${ctx.escapeHtml(botDiffMeta.id)}" data-no-i18n="1" title="${ctx.escapeHtml(botDiffMeta.desc)}">${ctx.escapeHtml(botDiffMeta.shortLabel)}</span>`
      : '';

    card.innerHTML = `
      <div class="azul-score-player-meta">
        <span class="azul-order-rank ${idx === 0 ? 'rank-first' : ''}" title="${idx === 0 ? 'อันดับที่ 1 — เริ่มเล่นคนแรกของรอบนี้' : `ลำดับการเล่นที่ ${idx + 1} (เรียงซ้ายไปขวา)`}">${idx === 0 ? '👑 #1' : `#${idx + 1}`}</span>
        <span class="azul-score-peg" style="background:${cInfo.hex}"></span>
        <strong class="azul-score-name">${ctx.escapeHtml(p.name)}${p.isBot ? ' 🤖' : ''}</strong>
        ${botDiffBadgeHtml}
        ${seatRelBadge}
        ${p.hasFirstPlayerToken ? firstPlayerTileHtml({ mini: true }) : ''}
        ${p.passed ? '<span class="badge-passed">✓ ผ่าน</span>' : ''}
      </div>
      <div class="azul-score-stats">
        <span class="azul-stat-chip" title="วางบนศาลาแล้ว ${placedCount}/42 ช่อง">✦ ${placedCount}/42</span>
        <span class="azul-stat-chip" title="กระเบื้องในมือ ${tileCount} ชิ้น${savedCount ? ` + เก็บมุมกระดาน ${savedCount} ชิ้น` : ''}">💎 ${tileCount}${savedCount ? `+${savedCount}` : ''}</span>
        ${ctx.thinkTimerChipHtml?.(snapshot, p.id, { compact: true }) || ''}
        <span class="azul-score-val">${p.score} แต้ม</span>
      </div>
    `;
    card.onclick = () => {
      ctx.SFX.tileClack?.(1.02);
      azulInspectedId = p.id;
      renderAzulGame(root, snapshot, ctx);
    };
    scoreStrip.appendChild(card);
  });

  // Render Left Table: Authentic Teal & Gold Central Supply Board + Circular Coaster Factories + Courtyard Center
  const tableBody = root.querySelector('#azul-table-body');
  const canPickBonus = Boolean(self && game.pendingBonusPick?.playerId === self.id);
  const canDraft = Boolean(self && game.phase === 'draft' && game.currentTurnPlayerId === self.id && !game.pendingBonusPick && !game.pendingKeepTiles);

  const supplyBox = document.createElement('div');
  supplyBox.className = `azul-supply-box ${canPickBonus ? 'bonus-active' : ''}`;
  const wildWheelHtml = AZ.WILD_ORDER.map((c, idx) => {
    const r = idx + 1;
    const stateCls = r === game.round ? 'active' : r < game.round ? 'past' : '';
    return `
      <span class="azul-wheel-pip ${stateCls}" title="รอบ ${r}: สีตัวแทนคือ ${AZ.COLOR_META[c].name}">
        <span class="azul-wheel-roman">${ROMAN_ROUNDS[idx]}</span>
        ${resinTileSvgHtml(c, ctx, { isWild: r === game.round, width: 12, height: 18, showWildMark: false })}
      </span>
    `;
  }).join('');

  supplyBox.innerHTML = `
    <div class="azul-supply-hdr">
      <span class="azul-supply-title">✨ กระดานอุปทานกลาง (10 ช่อง)</span>
      <span class="azul-supply-wild-pill">
        ${canPickBonus ? `🎁 เลือกโบนัสอีก ${game.pendingBonusPick.remaining} ชิ้น` : `Wild รอบ ${game.round}: ${AZ.COLOR_META[game.wildColor].short}`}
      </span>
    </div>
    <div class="azul-wild-wheel-bar">${wildWheelHtml}</div>
  `;

  const supplyGrid = document.createElement('div');
  supplyGrid.className = 'azul-supply-grid';
  game.supply.forEach((c, idx) => {
    const slotWrap = document.createElement('div');
    slotWrap.className = `azul-supply-socket ${canPickBonus && c ? 'selectable' : ''}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `azul-tile-btn ${canPickBonus && c ? 'clickable preview-take' : ''} ${c === game.wildColor ? 'is-wild' : ''}`;
    btn.disabled = !canPickBonus || !c;
    btn.innerHTML = resinTileSvgHtml(c, ctx, { isWild: c === game.wildColor, width: 19, height: 29 });
    if (canPickBonus && c) {
      btn.title = `หยิบกระเบื้องโบนัสสี${AZ.COLOR_META[c].short}`;
      btn.onclick = () => {
        const r = btn.getBoundingClientRect();
        const trayRect = document.getElementById('azul-self-tray')?.getBoundingClientRect();
        ctx.sendAction(
          { type: 'pick_bonus_tile', supplyIndex: idx },
          {
            onConfirmed: () => {
              if (trayRect) {
                spawnFlyingTiles(
                  [
                    {
                      color: c,
                      isWild: c === game.wildColor,
                      fromX: r.left + r.width / 2,
                      fromY: r.top + r.height / 2,
                      toX: trayRect.left + trayRect.width * 0.45,
                      toY: trayRect.top + trayRect.height / 2,
                    },
                  ],
                  ctx
                );
              }
              ctx.SFX.tileClack?.(1.18);
            },
          }
        );
      };
    }
    slotWrap.appendChild(btn);
    supplyGrid.appendChild(slotWrap);
  });
  supplyBox.appendChild(supplyGrid);
  tableBody.appendChild(supplyBox);

  renderAzulFactories(tableBody, game, self, canDraft, ctx);

  // Render Center Column: Museum-Grade Stone Pavilion SVG Board + Hover Scoring Preview + Tray
  const isViewingSelf = Boolean(self && targetPlayer?.id === self.id);
  root.querySelector('#azul-board-owner').textContent = isViewingSelf
    ? `กระดานศาลาของคุณ (${targetPlayer.name})`
    : `กระดานศาลาของ ${targetPlayer.name}`;
  root.querySelector('#azul-peek-badge').classList.toggle('hidden', isViewingSelf);
  const backMyBtn = root.querySelector('#azul-btn-my-board');
  backMyBtn.classList.toggle('hidden', !self || isViewingSelf);
  backMyBtn.onclick = () => {
    ctx.SFX.tileClack?.(1);
    azulInspectedId = self.id;
    renderAzulGame(root, snapshot, ctx);
  };

  const canPlaceNow = Boolean(
    self &&
      isViewingSelf &&
      game.phase === 'place' &&
      game.currentTurnPlayerId === self.id &&
      !self.passed &&
      !game.pendingBonusPick &&
      !game.pendingKeepTiles
  );
  const legalMap = getLegalMovesMap(game, self, ctx);
  const boardWrap = root.querySelector('#azul-board-wrap');

  // Mobile / iPad Regional Zoom & Focus Toolbar for the 7-Star Pavilion SVG
  const zoomBar = document.createElement('div');
  zoomBar.className = 'azul-zoom-bar';
  zoomBar.innerHTML = `
    <div class="azul-zoom-zones">
      <button type="button" class="azul-zbtn ${azulBoardZone === 'all' ? 'active' : ''}" data-azone="all">ทั้งหมด</button>
      <button type="button" class="azul-zbtn ${azulBoardZone === 'top' ? 'active' : ''}" data-azone="top">บน (แดง/ส้ม/น้ำเงิน)</button>
      <button type="button" class="azul-zbtn ${azulBoardZone === 'center' ? 'active' : ''}" data-azone="center">กลาง</button>
      <button type="button" class="azul-zbtn ${azulBoardZone === 'bottom' ? 'active' : ''}" data-azone="bottom">ล่าง (เขียว/ม่วง/เหลือง)</button>
    </div>
    <div class="azul-zoom-stepper">
      <button id="azul-btn-zout" type="button" class="azul-zbtn" aria-label="ย่อกระดาน">−</button>
      <button id="azul-btn-zreset" type="button" class="azul-zbtn azul-zpct" title="รีเซ็ตซูม">${Math.round(azulBoardZoom * 100)}%</button>
      <button id="azul-btn-zin" type="button" class="azul-zbtn" aria-label="ขยายกระดาน">+</button>
    </div>
  `;
  boardWrap.appendChild(zoomBar);

  const stage = document.createElement('div');
  stage.className = 'azul-svg-stage';
  stage.innerHTML = buildPavilionSvg(
    AZ.BOARD_LAYOUT,
    targetPlayer,
    legalMap,
    game.wildColor,
    canPlaceNow,
    diffs.justPlacedSet,
    diffs.justClaimedSet,
    ctx
  );

  const svgEl = stage.querySelector('.azul-pavilion-svg');
  const pctEl = zoomBar.querySelector('#azul-btn-zreset');
  attachAzulSvgZoomPan(stage, svgEl, pctEl);

  const updateZoneActive = (zone) => {
    azulBoardZone = zone;
    zoomBar.querySelectorAll('[data-azone]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-azone') === zone);
    });
  };
  zoomBar.querySelectorAll('[data-azone]').forEach((b) => {
    b.onclick = () => {
      ctx.SFX.click();
      const zone = b.getAttribute('data-azone');
      updateZoneActive(zone);
      if (zone === 'all') {
        azulBoardZoom = 1;
        azulBoardPanX = AZUL_BASE_VB.cx;
        azulBoardPanY = AZUL_BASE_VB.cy;
      } else if (zone === 'top') {
        azulBoardZoom = Math.max(azulBoardZoom, 1.72);
        azulBoardPanX = 250;
        azulBoardPanY = 132;
      } else if (zone === 'center') {
        azulBoardZoom = Math.max(azulBoardZoom, 1.85);
        azulBoardPanX = 250;
        azulBoardPanY = 235;
      } else if (zone === 'bottom') {
        azulBoardZoom = Math.max(azulBoardZoom, 1.72);
        azulBoardPanX = 250;
        azulBoardPanY = 338;
      }
      applyAzulSvgViewBox(svgEl, pctEl);
    };
  });
  zoomBar.querySelector('#azul-btn-zin').onclick = () => {
    ctx.SFX.click();
    azulBoardZoom = Math.min(2.5, azulBoardZoom + 0.35);
    applyAzulSvgViewBox(svgEl, pctEl);
  };
  zoomBar.querySelector('#azul-btn-zout').onclick = () => {
    ctx.SFX.click();
    azulBoardZoom = Math.max(1, azulBoardZoom - 0.35);
    if (azulBoardZoom <= 1.02) {
      azulBoardPanX = AZUL_BASE_VB.cx;
      azulBoardPanY = AZUL_BASE_VB.cy;
      updateZoneActive('all');
    }
    applyAzulSvgViewBox(svgEl, pctEl);
  };
  pctEl.onclick = () => {
    ctx.SFX.click();
    azulBoardZoom = 1;
    azulBoardPanX = AZUL_BASE_VB.cx;
    azulBoardPanY = AZUL_BASE_VB.cy;
    updateZoneActive('all');
    applyAzulSvgViewBox(svgEl, pctEl);
  };

  // Floating live score-chain preview pill over the SVG stage
  const hoverTip = document.createElement('div');
  hoverTip.className = 'azul-hover-score-tip hidden';
  stage.appendChild(hoverTip);

  if (canPlaceNow) {
    const clearChainHighlight = () => {
      stage.querySelectorAll('.azul-space-group.chain-linked').forEach((el) => el.classList.remove('chain-linked'));
      stage.querySelectorAll('.azul-feature-badge.will-trigger').forEach((el) => el.classList.remove('will-trigger'));
      hoverTip.classList.add('hidden');
    };

    stage.querySelectorAll('.azul-space-group.legal').forEach((gEl) => {
      const starId = gEl.getAttribute('data-star');
      const spaceIndex = Number(gEl.getAttribute('data-space'));
      const moves = legalMap.get(`${starId}:${spaceIndex}`) || [];

      gEl.onmouseenter = () => {
        clearChainHighlight();
        const impact = previewPlacementImpact(AZ.BOARD_LAYOUT, targetPlayer, starId, spaceIndex);
        impact.connected.forEach((spIdx) => {
          if (spIdx === spaceIndex) return;
          const neighbor = stage.querySelector(`.azul-space-group[data-star="${starId}"][data-space="${spIdx}"]`);
          if (neighbor) neighbor.classList.add('chain-linked');
        });
        impact.triggeredFeatures.forEach((feat) => {
          const fNode = stage.querySelector(`.azul-feature-badge[data-feat-id="${feat.id}"]`);
          if (fNode) fNode.classList.add('will-trigger');
        });

        const parts = [`+${impact.points} คะแนน`];
        impact.triggeredFeatures.forEach((f) => {
          const kLabel = f.kind === 'window' ? 'หน้าต่าง' : f.kind === 'statue' ? 'รูปปั้น' : 'เสา';
          parts.push(`✨ ครบ${kLabel} (+${f.reward} ชิ้น)`);
        });
        if (impact.completesStar) {
          parts.push(`⭐ ครบดาว (+${AZ.BOARD_LAYOUT.stars[starId].bonus} ท้ายเกม)`);
        }
        hoverTip.textContent = parts.join(' • ');
        hoverTip.classList.remove('hidden');
      };

      gEl.onmouseleave = clearChainHighlight;

      gEl.onclick = () => {
        if (azulDraggedRecently) return;
        clearChainHighlight();
        const gRect = gEl.getBoundingClientRect();
        const targetPos = { x: gRect.left + gRect.width / 2, y: gRect.top + gRect.height / 2 };

        if (moves.length === 1 && moves[0].minWild === moves[0].maxWild) {
          const trayRect = document.getElementById('azul-self-tray')?.getBoundingClientRect();
          ctx.sendAction(
            {
              type: 'place_tile',
              starId,
              spaceIndex,
              tileColor: moves[0].tileColor,
              wildCount: moves[0].minWild,
            },
            {
              onConfirmed: () => {
                if (trayRect) {
                  spawnFlyingTiles(
                    [
                      {
                        color: moves[0].tileColor,
                        isWild: moves[0].tileColor === game.wildColor,
                        fromX: trayRect.left + trayRect.width * 0.45,
                        fromY: trayRect.top + trayRect.height / 2,
                        toX: targetPos.x,
                        toY: targetPos.y,
                        duration: 360,
                      },
                    ],
                    ctx
                  );
                }
                ctx.SFX.tilePlace?.();
              },
            }
          );
        } else {
          ctx.SFX.tileClack?.(1.05);
          openPlacementChoiceModal(game, self, starId, spaceIndex, moves, targetPos, ctx);
        }
      };
    });
  }
  boardWrap.appendChild(stage);

  // Corner saved tiles summary strip (mirrors the 4 physical board corner pockets)
  const savedColors = [];
  for (const c of AZ.COLORS) {
    for (let i = 0; i < (targetPlayer.savedTiles?.[c] || 0); i++) savedColors.push(c);
  }
  const cornerBar = document.createElement('div');
  cornerBar.className = 'azul-corner-pills';
  cornerBar.innerHTML = `
    <span>มุมกระดาน (เก็บข้ามรอบ ${savedColors.length}/4):</span>
    ${Array.from({ length: 4 }, (_, i) =>
      savedColors[i]
        ? resinTileSvgHtml(savedColors[i], ctx, { isWild: savedColors[i] === game.wildColor, width: 12, height: 18, showWildMark: false })
        : '<span class="azul-empty-slot"></span>'
    ).join('')}
  `;
  boardWrap.appendChild(cornerBar);

  // Tile Inventory Tray + Pass Button
  const trayBar = document.createElement('div');
  trayBar.id = 'azul-self-tray';
  trayBar.className = 'azul-tray-bar';
  const trayTiles = document.createElement('div');
  trayTiles.className = 'azul-tray-tiles';
  for (const c of AZ.COLORS) {
    const qty = targetPlayer.tiles[c] || 0;
    const isWild = c === game.wildColor;
    const chip = document.createElement('span');
    chip.className = `azul-tray-chip ${isWild ? 'is-wild' : ''} ${qty === 0 ? 'zero' : ''}`;
    chip.innerHTML = `${resinTileSvgHtml(c, ctx, { isWild, width: 15, height: 22 })} <span class="azul-tray-qty">${qty}</span>`;
    chip.title = `${AZ.COLOR_META[c].name}: ${qty} ชิ้น${isWild ? ' (สีตัวแทน ใช้แทนสีอื่นได้ในรอบนี้)' : ''}`;
    trayTiles.appendChild(chip);
  }
  trayBar.appendChild(trayTiles);

  if (self) {
    const passBtn = document.createElement('button');
    passBtn.type = 'button';
    passBtn.className = 'btn btn-sm azul-pass-btn';
    const canPass = Boolean(game.phase === 'place' && game.currentTurnPlayerId === self.id && !self.passed && !game.pendingBonusPick && !game.pendingKeepTiles);
    passBtn.disabled = !canPass;
    passBtn.textContent = self.passed ? '✓ ผ่านรอบนี้แล้ว' : '⏭️ ผ่านรอบนี้';
    passBtn.onclick = () => {
      ctx.sendAction({ type: 'pass' }, { onConfirmed: () => ctx.SFX.tileClack?.(0.88) });
    };
    trayBar.appendChild(passBtn);
  }
  boardWrap.appendChild(trayBar);

  // Trigger floating score/bonus callouts cleanly after DOM mounts
  if (diffs.isNewVersion) {
    requestAnimationFrame(() => {
      diffs.scoreDeltas.forEach((delta, playerId) => {
        const cardEl = scoreStrip.querySelector(`.azul-score-card[data-player-id="${playerId}"]`);
        if (!cardEl) return;
        const r = cardEl.getBoundingClientRect();
        spawnFloatingCallout(
          r.left + r.width * 0.82,
          r.top + 8,
          delta > 0 ? `+${delta} แต้ม` : `${delta} แต้ม`,
          delta > 0 ? 'gain' : 'loss'
        );
      });

      const stageRect = stage.getBoundingClientRect();
      diffs.newlyClaimedEvents.forEach((ev, idx) => {
        if (ev.playerId !== targetPlayer?.id) return;
        const feat = AZ.BOARD_LAYOUT.features.find((f) => f.id === ev.featId);
        if (!feat) return;
        const kLabel = feat.kind === 'window' ? '🪟 ล้อมหน้าต่างครบ!' : feat.kind === 'statue' ? '🗿 ล้อมรูปปั้นครบ!' : '🏛️ ล้อมเสาครบ!';
        spawnFloatingCallout(
          stageRect.left + stageRect.width / 2,
          stageRect.top + stageRect.height * 0.36 - idx * 24,
          `${kLabel} หยิบโบนัส +${feat.reward} ชิ้น`,
          'gold'
        );
      });

      diffs.newlyCompletedStars.forEach((ev, idx) => {
        if (ev.playerId !== targetPlayer?.id) return;
        const st = AZ.BOARD_LAYOUT.stars[ev.starId];
        spawnFloatingCallout(
          stageRect.left + stageRect.width / 2,
          stageRect.top + stageRect.height * 0.25 - idx * 24,
          `⭐ ${st?.name || 'ดาว'}สมบูรณ์! (+${st?.bonus || 0} ท้ายเกม)`,
          'star'
        );
      });
    });
  }

  // Render Right Feed (Logs + VP tab + Chat)
  const renderFeed = () => {
    const logListEl = root.querySelector('#azul-log-list');
    const entries =
      azulFeedMode === 'vp'
        ? (game.log || []).filter((e) => e.kind === 'vp_gain' || e.kind === 'vp_loss')
        : game.log || [];
    if (entries.length === 0 && azulFeedMode === 'vp') {
      logListEl.innerHTML = '<div class="log-entry">ยังไม่มีการเปลี่ยนแปลงคะแนน</div>';
    } else {
      logListEl.innerHTML = entries
        .map((e) => {
          const cls = e.kind === 'vp_gain' ? 'log-entry log-vp-gain' : e.kind === 'vp_loss' ? 'log-entry log-vp-loss' : 'log-entry';
          return `<div class="${cls}"><strong>รอบ ${e.round || e.year || 1}:</strong> ${ctx.escapeHtml(e.text)}</div>`;
        })
        .join('');
    }
    const chatMsgs = root.querySelector('#azul-chat-messages');
    chatMsgs.innerHTML = ctx.formatChatMessagesHtml(snapshot.chat);
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
  };
  renderFeed();

  const switchFeed = (mode) => {
    ctx.SFX.click();
    azulFeedMode = mode;
    root.querySelector('#azul-tab-all').classList.toggle('active', mode === 'all');
    root.querySelector('#azul-tab-vp').classList.toggle('active', mode === 'vp');
    root.querySelector('#azul-tab-chat').classList.toggle('active', mode === 'chat');
    root.querySelector('#azul-log-list').classList.toggle('hidden', mode === 'chat');
    root.querySelector('#azul-chat-wrap').classList.toggle('hidden', mode !== 'chat');
    renderFeed();
  };
  root.querySelector('#azul-tab-all').onclick = () => switchFeed('all');
  root.querySelector('#azul-tab-vp').onclick = () => switchFeed('vp');
  root.querySelector('#azul-tab-chat').onclick = () => switchFeed('chat');

  const chatForm = root.querySelector('#azul-chat-form');
  chatForm.onsubmit = async (ev) => {
    ev.preventDefault();
    const input = root.querySelector('#azul-chat-input');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    try {
      const res = await ctx.api(`/api/rooms/${snapshot.code}/chat`, { text });
      ctx.applyApiSnapshot(res);
    } catch (err) {
      ctx.showToast(err.message, true);
    }
  };

  // Automatic Modals (Keep-4 tiles, GameOver)
  if (ctx.isZh?.()) ctx.localizeSubtree?.(root, 'zh');
  if (self && game.pendingKeepTiles?.playerId === self.id) {
    const k = `azul_keep_${game.round}_${sumAzulTiles(self.tiles)}`;
    if (!ctx.isModalOpen() || azulModalLockKey !== k) {
      azulModalLockKey = k;
      openKeepTilesModal(game, self, ctx);
    }
    return;
  }

  if (game.phase === 'gameover') {
    const k = `azul_gameover_${game.round}`;
    if (!azulDismissedGameOver && (!ctx.isModalOpen() || azulModalLockKey !== k)) {
      azulModalLockKey = k;
      openAzulGameOverModal(game, snapshot, isHost, isSpec, ctx);
    }
    return;
  }

  // Start-of-game random first player & left-to-right seating order roulette reveal (once per game)
  const revealKey = `${snapshot.code}_${game.gameInstanceId || (game.seatingOrder || []).join(',')}`;
  if (game.round === 1 && game.phase === 'draft' && azulRevealedGameKey !== revealKey) {
    azulRevealedGameKey = revealKey;
    openAzulTurnOrderOverlay(game, self, ctx, { animateShuffle: true });
    if (ctx.isZh?.()) {
      const ov = document.getElementById('azul-order-overlay');
      if (ov) ctx.localizeSubtree?.(ov, 'zh');
    }
  }

  azulDismissedGameOver = false;
  azulModalLockKey = null;
}
