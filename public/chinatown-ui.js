// Chinatown — Authentic 1960s NYC 6-District Tabletop Board, Illustrated Shop Tiles, 3D Ownership Discs & Negotiation Desk

const CT_YEARS_UI = [
  { year: 1, label: '1965', zodiacTh: 'ปีมะเส็ง (งู)', zodiacZh: '蛇年', icon: '🐍' },
  { year: 2, label: '1966', zodiacTh: 'ปีมะเมีย (ม้า)', zodiacZh: '马年', icon: '🐴' },
  { year: 3, label: '1967', zodiacTh: 'ปีมะแม (แพะ)', zodiacZh: '羊年', icon: '🐐' },
  { year: 4, label: '1968', zodiacTh: 'ปีวอก (ลิง)', zodiacZh: '猴年', icon: '🐒' },
  { year: 5, label: '1969', zodiacTh: 'ปีระกา (ไก่)', zodiacZh: '鸡年', icon: '🐓' },
  { year: 6, label: '1970', zodiacTh: 'ปีจอ (สุนัข)', zodiacZh: '狗年', icon: '🐕' },
];

// Official Z-Man Games PDF Page 2 6-District Street Matrices (Lots 1-85)
const CT_BLOCKS_UI = [
  {
    id: 'A',
    th: 'เขต 1 (1–15)',
    zh: '第 1 街区 (1–15)',
    cols: 4,
    matrix: [
      [null, 1, 2, null],
      [null, 3, 4, 5],
      [6, 7, 8, 9],
      [10, 11, 12, null],
      [13, 14, 15, null],
    ],
  },
  {
    id: 'B',
    th: 'เขต 2 (16–27)',
    zh: '第 2 街区 (16–27)',
    cols: 3,
    matrix: [
      [16, 17, 18],
      [19, 20, 21],
      [22, 23, null],
      [24, 25, null],
      [26, 27, null],
    ],
  },
  {
    id: 'C',
    th: 'เขต 3 (28–42)',
    zh: '第 3 街区 (28–42)',
    cols: 4,
    matrix: [
      [28, 29, 30, null],
      [31, 32, 33, null],
      [34, 35, 36, null],
      [null, 37, 38, 39],
      [null, 40, 41, 42],
    ],
  },
  {
    id: 'D',
    th: 'เขต 4 (43–58)',
    zh: '第 4 街区 (43–58)',
    cols: 4,
    matrix: [
      [43, 44, 45, 46],
      [47, 48, 49, 50],
      [51, 52, 53, 54],
      [null, null, 55, 56],
      [null, null, 57, 58],
    ],
  },
  {
    id: 'E',
    th: 'เขต 5 (59–70)',
    zh: '第 5 街区 (59–70)',
    cols: 3,
    matrix: [
      [59, 60, null],
      [61, 62, null],
      [63, 64, 65],
      [66, 67, 68],
      [null, 69, 70],
    ],
  },
  {
    id: 'F',
    th: 'เขต 6 (71–85)',
    zh: '第 6 街区 (71–85)',
    cols: 4,
    matrix: [
      [71, 72, 73, 74],
      [75, 76, 77, 78],
      [79, 80, 81, 82],
      [83, 84, 85, null],
    ],
  },
];

const CT_BLOCK_NUM = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6 };

const CT_LOT_BLOCK = {};
for (const b of CT_BLOCKS_UI) {
  for (const row of b.matrix) {
    for (const lid of row) {
      if (lid) CT_LOT_BLOCK[lid] = b.id;
    }
  }
}

const CT_SHOP_META = {
  photo: { icon: '📷', name: 'ร้านถ่ายรูป', en: 'Photo', zh: '照相馆', max: 3, color: '#65a30d', img: '/assets/ct-shop-photo.svg' },
  tea: { icon: '🍵', name: 'โรงน้ำชา', en: 'Tea House', zh: '茶庄', max: 3, color: '#0f766e', img: '/assets/ct-shop-tea.svg' },
  seafood: { icon: '🦐', name: 'ซีฟู้ด', en: 'Sea Food', zh: '海鲜楼', max: 3, color: '#4d7c0f', img: '/assets/ct-shop-seafood.svg' },
  jewelry: { icon: '💍', name: 'ร้านเพชร', en: 'Jewellery', zh: '珠宝行', max: 4, color: '#0284c7', img: '/assets/ct-shop-jewelry.svg' },
  tropical_fish: { icon: '🐠', name: 'ปลาสวยงาม', en: 'Tropical Fish', zh: '热带鱼店', max: 4, color: '#1d4ed8', img: '/assets/ct-shop-tropical_fish.svg' },
  florist: { icon: '🌺', name: 'ร้านดอกไม้', en: 'Florist', zh: '花店', max: 4, color: '#0369a1', img: '/assets/ct-shop-florist.svg' },
  takeout: { icon: '🥡', name: 'อาหารกล่อง', en: 'Take Out', zh: '外卖店', max: 5, color: '#ea580c', img: '/assets/ct-shop-takeout.svg' },
  laundry: { icon: '🧺', name: 'ซักรีด', en: 'Laundry', zh: '洗衣店', max: 5, color: '#7c2d12', img: '/assets/ct-shop-laundry.svg' },
  dimsum: { icon: '🥟', name: 'ติ่มซำ', en: 'Dim Sum', zh: '点心轩', max: 5, color: '#b91c1c', img: '/assets/ct-shop-dimsum.svg' },
  antique: { icon: '🏺', name: 'ของเก่า', en: 'Antiques', zh: '古董店', max: 6, color: '#a16207', img: '/assets/ct-shop-antique.svg' },
  factory: { icon: '🧵', name: 'โรงงาน', en: 'Factory', zh: '制衣厂', max: 6, color: '#92400e', img: '/assets/ct-shop-factory.svg' },
  restaurant: { icon: '🍜', name: 'ภัตตาคาร', en: 'Restaurant', zh: '大酒楼', max: 6, color: '#ca8a04', img: '/assets/ct-shop-restaurant.svg' },
};

let ctFeedTab = 'log';
let ctMobTab = 'map';
let ctLastModalKey = null;
let ctPickedDealtLots = [];
let ctSelectedShopId = null;
let ctDragShopId = null;
let ctHighlightPlayerId = null; // null = show all owners clearly, id = spotlight 1 owner
let ctTradeOpen = false;
let ctTradeToId = '';
let ctGiveCash = 0;
let ctWantCash = 0;
let ctGiveLots = [];
let ctWantLots = [];
let ctGiveShops = [];
let ctWantShops = [];
let ctTradeError = '';
let ctLastOutgoingSnapshot = null;
let ctLastRejectedOffer = null;
let ctLastPhaseKey = '';

export function resetChinatownUiState() {
  ctFeedTab = 'log';
  ctMobTab = 'map';
  ctLastModalKey = null;
  ctPickedDealtLots = [];
  ctSelectedShopId = null;
  ctDragShopId = null;
  ctHighlightPlayerId = null;
  ctTradeOpen = false;
  ctTradeToId = '';
  ctGiveCash = 0;
  ctWantCash = 0;
  ctGiveLots = [];
  ctWantLots = [];
  ctGiveShops = [];
  ctWantShops = [];
  ctTradeError = '';
  ctLastOutgoingSnapshot = null;
  ctLastRejectedOffer = null;
  ctLastPhaseKey = '';
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function shopLabel(type, ctx) {
  const m = CT_SHOP_META[type];
  return m ? `${m.icon} ${L(ctx, m.name, m.zh)}` : type;
}

function playerInitial(name) {
  return String(name || 'P').trim().charAt(0).toUpperCase();
}

function renderPhaseStepper(phase, ctx) {
  const steps = [
    ['choose_lots', L(ctx, '1. เลือกโฉนด', '1. 选地皮')],
    ['trade_build', L(ctx, '2. เจรจา & สร้างร้าน', '2. 交易建店')],
    ['year_summary', L(ctx, '3. รับรายได้สิ้นปี', '3. 年度结算')],
    ['gameover', L(ctx, '4. ปิดตลาด (1970)', '4. 终局')],
  ];
  const curIdx = steps.findIndex(([k]) => k === phase);
  return `<div class="ct-stepper">${steps
    .map(([k, lbl], idx) => {
      const cls = phase === 'gameover' || idx < curIdx ? 'done' : idx === curIdx ? 'active' : '';
      return `<span class="ct-step-pill ${cls}">${lbl}</span>`;
    })
    .join('<span class="ct-step-sep">›</span>')}</div>`;
}

function renderZodiacWheel(yearNum, ctx) {
  const curYear = CT_YEARS_UI[Math.max(0, Math.min(5, (yearNum || 1) - 1))];
  return `<div class="ct-zodiac-card">
    <div class="ct-zodiac-hdr">🏮 ${L(ctx, 'ปฏิทินปีนักษัตร (1965–1970)', '生肖年历')}</div>
    <div class="ct-zodiac-grid">
      ${CT_YEARS_UI.map((y) => {
        const cls = y.year < yearNum ? 'is-past' : y.year === yearNum ? 'is-now' : '';
        return `<div class="ct-zod-cell ${cls}">
          <span class="ct-zod-yr">${y.label}</span>
          <span class="ct-zod-ico">${y.year === yearNum ? '♟️' : y.icon}</span>
        </div>`;
      }).join('')}
    </div>
    <div class="ct-zodiac-now">${curYear.icon} ${curYear.label} · ${L(ctx, curYear.zodiacTh, curYear.zodiacZh)}</div>
  </div>`;
}

function renderShopTileChip(shop, ctx, { selected = false, draggable = false, tradeBtnAttr = '' } = {}) {
  const m = CT_SHOP_META[shop.type] || { icon: '🏪', name: shop.type, zh: shop.type, max: 3, color: '#475569', img: '' };
  const label = L(ctx, m.name, m.zh);
  return `<button type="button" class="ct-shop-tile-card ${selected ? 'is-selected' : ''}" style="--shop-col:${m.color}" ${draggable ? `draggable="true" data-ct-drag-shop="${shop.id}"` : ''} ${tradeBtnAttr || `data-ct-pick-shop="${shop.id}"`} title="${ctx.escapeHtml(`${m.icon} ${label} (${L(ctx, `ครบชุด ${m.max} ช่อง`, `满组 ${m.max} 格`)})`)}">
    <img src="${m.img}" alt="" draggable="false" />
    <span class="ct-stc-name">${m.icon} ${label}</span>
    <span class="ct-stc-max">${m.max}</span>
  </button>`;
}

function getLotDistrictNum(lid) {
  const blk = CT_LOT_BLOCK[lid];
  return CT_BLOCK_NUM[blk] || blk || '?';
}

function buildShopTileLookup(game) {
  const map = new Map();
  for (const p of game.players || []) {
    for (const s of p.unplacedShops || []) map.set(s.id, s);
  }
  for (const s of Object.values(game.lotShops || {})) {
    if (s?.id && !map.has(s.id)) map.set(s.id, s);
  }
  return map;
}

function renderLotItemChip(lid, game, ctx, { selected = false, btnAttr = '', compact = false } = {}) {
  const distNum = getLotDistrictNum(lid);
  const shop = game.lotShops?.[lid];
  const info = game.lotClusterInfo?.[lid];
  const m = shop ? CT_SHOP_META[shop.type] : null;
  const distLabel = L(ctx, `เขต ${distNum}`, `${distNum}区`);
  const content = m
    ? `<img class="ct-lc-thumb" src="${m.img}" alt="" draggable="false" />
       <span class="ct-lc-text">
         <span class="ct-lc-top"><strong>#${lid}</strong> <span class="ct-lc-dist">${distLabel}</span></span>
         <span class="ct-lc-sub is-shop">${m.icon} ${L(ctx, m.name, m.zh)} (${info?.size || 1}/${m.max}${info?.complete ? '★' : ''})</span>
       </span>`
    : `<span class="ct-lc-empty-ico">◻️</span>
       <span class="ct-lc-text">
         <span class="ct-lc-top"><strong>#${lid}</strong> <span class="ct-lc-dist">${distLabel}</span></span>
         <span class="ct-lc-sub is-empty">${L(ctx, 'ที่ดินเปล่า', '空地')}</span>
       </span>`;
  const cls = `ct-lot-chip ${m ? 'has-shop' : 'is-empty'} ${selected ? 'is-selected' : ''} ${compact ? 'is-compact' : ''}`;
  if (btnAttr) {
    return `<button type="button" class="${cls}" style="${m ? `--shop-col:${m.color}` : ''}" ${btnAttr} data-ct-hover-lot="${lid}">${content}</button>`;
  }
  return `<span class="${cls}" style="${m ? `--shop-col:${m.color}` : ''}" data-ct-hover-lot="${lid}">${content}</span>`;
}

function renderShopMiniPill(shop, ctx, { count = 1, badgeLabel = '' } = {}) {
  const m = shop ? CT_SHOP_META[shop.type] : null;
  if (!m) {
    return `<span class="ct-shop-mini-pill">${L(ctx, 'ไทล์ร้านค้า', '店铺牌')}</span>`;
  }
  return `<span class="ct-shop-mini-pill" style="--shop-col:${m.color}">
    <img src="${m.img}" alt="" draggable="false" />
    <span>${m.icon} ${L(ctx, m.name, m.zh)}</span>
    <span class="ct-smp-meta">${badgeLabel || (count > 1 ? `×${count} · ` : '') + `${L(ctx, 'เต็ม', '满')}${m.max}`}</span>
  </span>`;
}

function renderTradeSideSummary(title, cash, lotIds, shopIds, game, shopById, ctx, variant = 'give') {
  const hasAnything = cash > 0 || lotIds.length > 0 || shopIds.length > 0;
  return `<div class="ct-tc-side is-${variant}">
    <div class="ct-tc-side-hdr">${title}</div>
    ${!hasAnything ? `<div class="ct-tc-empty">${L(ctx, '— ไม่ได้ระบุ —', '— 无 —')}</div>` : ''}
    ${cash > 0 ? `<div class="ct-tc-row"><span class="ct-banknote">💵 $${cash}k</span></div>` : ''}
    ${lotIds.length > 0
      ? `<div class="ct-tc-section">
          <div class="ct-tc-sec-lbl">📍 ${L(ctx, `ที่ดิน (${lotIds.length} แปลง)`, `地块 (${lotIds.length})`)}</div>
          <div class="ct-tc-items">${lotIds.map((lid) => renderLotItemChip(lid, game, ctx, { compact: true })).join('')}</div>
        </div>`
      : ''}
    ${shopIds.length > 0
      ? `<div class="ct-tc-section">
          <div class="ct-tc-sec-lbl">🏷️ ${L(ctx, `ไทล์ร้านรอเปิด (${shopIds.length})`, `待建店铺 (${shopIds.length})`)}</div>
          <div class="ct-tc-items">${shopIds.map((sid) => renderShopMiniPill(shopById.get(sid), ctx)).join('')}</div>
        </div>`
      : ''}
  </div>`;
}

function renderPlayerSpotlightPanel(player, game, pColor, pInit, ctx, { canTradeWith, isSelf }) {
  if (!player) return '';
  const col = pColor.get(player.id);
  const init = pInit.get(player.id);

  // Group unplaced shops by type
  const unplacedByType = new Map();
  for (const s of player.unplacedShops || []) {
    unplacedByType.set(s.type, (unplacedByType.get(s.type) || 0) + 1);
  }
  const unplacedHtml = unplacedByType.size > 0
    ? [...unplacedByType.entries()]
        .map(([type, count]) => renderShopMiniPill({ type }, ctx, { count }))
        .join('')
    : `<span class="ct-sp-muted">${L(ctx, 'ไม่มีร้านที่รอเปิด', '无待建店铺')}</span>`;

  // Group active shop chains on the board (connected components using game.lotClusterInfo)
  const visited = new Set();
  const chains = [];
  const blkById = {};
  for (const b of CT_BLOCKS_UI) {
    for (const row of b.matrix) {
      for (const lid of row) {
        if (lid) blkById[lid] = b.id;
      }
    }
  }
  const ownedLots = player.ownedLots || [];
  const ownedSet = new Set(ownedLots);
  for (const lid of ownedLots) {
    if (visited.has(lid)) continue;
    const sh = game.lotShops?.[lid];
    if (!sh) continue;
    // BFS over same-owner same-shopType same-district neighbors
    const info = game.lotClusterInfo?.[lid];
    const blkId = blkById[lid];
    const blk = CT_BLOCKS_UI.find((b) => b.id === blkId);
    const coord = new Map();
    const posByLot = {};
    if (blk) {
      for (let r = 0; r < blk.matrix.length; r += 1) {
        for (let c = 0; c < blk.matrix[r].length; c += 1) {
          const id = blk.matrix[r][c];
          if (id) {
            coord.set(`${r},${c}`, id);
            posByLot[id] = [r, c];
          }
        }
      }
    }
    const comp = [];
    const q = [lid];
    visited.add(lid);
    while (q.length > 0) {
      const cur = q.shift();
      comp.push(cur);
      const pos = posByLot[cur];
      if (!pos) continue;
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nb = coord.get(`${pos[0] + dr},${pos[1] + dc}`);
        if (nb && !visited.has(nb) && ownedSet.has(nb) && game.lotShops?.[nb]?.type === sh.type) {
          visited.add(nb);
          q.push(nb);
        }
      }
    }
    comp.sort((a, b) => a - b);
    chains.push({
      type: sh.type,
      dist: CT_BLOCK_NUM[blkId] || blkId,
      lots: comp,
      size: info?.size || comp.length,
      maxSize: info?.maxSize || CT_SHOP_META[sh.type]?.max || 3,
      complete: Boolean(info?.complete),
      income: info?.income || 0,
    });
  }
  chains.sort((a, b) => (b.complete - a.complete) || (b.size / b.maxSize - a.size / a.maxSize) || a.dist - b.dist);

  const chainsHtml = chains.length > 0
    ? chains
        .map((c) => {
          const m = CT_SHOP_META[c.type];
          return `<span class="ct-sp-chain-pill ${c.complete ? 'is-complete' : ''}" style="--shop-col:${m?.color || '#64748b'}" data-ct-hover-lot="${c.lots[0]}">
            ${m ? `<img src="${m.img}" alt="" draggable="false" />` : ''}
            <strong>${m ? `${m.icon} ${L(ctx, m.name, m.zh)}` : c.type}</strong>
            <span>${c.size}/${c.maxSize}${c.complete ? '★' : ''}</span>
            <span class="ct-sp-chain-dist">${L(ctx, `เขต ${c.dist}`, `${c.dist}区`)} (#${c.lots.join(', #')})</span>
            <span class="ct-sp-chain-inc">+$${c.income}k</span>
          </span>`;
        })
        .join('')
    : `<span class="ct-sp-muted">${L(ctx, 'ยังไม่มีร้านที่เปิดบนกระดาน', '尚未开业')}</span>`;

  const emptyLots = ownedLots.filter((lid) => !game.lotShops?.[lid]);
  const emptyLotsHtml = emptyLots.length > 0
    ? emptyLots.map((lid) => renderLotItemChip(lid, game, ctx, { compact: true })).join('')
    : `<span class="ct-sp-muted">${L(ctx, 'ไม่มีที่ดินเปล่า', '无空地')}</span>`;

  return `<div class="ct-spotlight-panel" style="--p-col:${col}">
    <div class="ct-sp-hdr">
      <div class="ct-sp-title">
        <span class="ct-marker-disc is-sm" style="--lot-owner:${col}">${init}</span>
        <strong>${ctx.escapeHtml(player.name)}${isSelf ? ` (${L(ctx, 'คุณ', '你')})` : ''}${player.isBot ? ' 🤖' : ''}</strong>
        <span class="ct-banknote">$${player.cash}k</span>
        <span class="ct-sp-inc">+${player.annualIncome ? `$${player.annualIncome}k` : '$0k'}/${L(ctx, 'ปี', '年')}</span>
      </div>
      <div class="ct-sp-actions">
        ${canTradeWith ? `<button type="button" class="btn btn-sm btn-primary" data-ct-quick-trade="${player.id}">🤝 ${L(ctx, `เจรจากับ ${player.name}`, `与 ${player.name} 交易`)}</button>` : ''}
        <button type="button" class="btn btn-sm btn-outline" data-ct-filter-player="">✕ ${L(ctx, 'ปิด', '关闭')}</button>
      </div>
    </div>
    <div class="ct-sp-grid">
      <div class="ct-sp-section">
        <div class="ct-sp-sec-lbl">🏷️ ${L(ctx, `ร้านที่รอเปิด (${player.unplacedShops?.length || 0})`, `待建店铺 (${player.unplacedShops?.length || 0})`)}</div>
        <div class="ct-sp-items">${unplacedHtml}</div>
      </div>
      <div class="ct-sp-section">
        <div class="ct-sp-sec-lbl">🔗 ${L(ctx, `เชนร้านบนกระดาน (${chains.length})`, `场上连片店铺 (${chains.length})`)}</div>
        <div class="ct-sp-items">${chainsHtml}</div>
      </div>
      <div class="ct-sp-section">
        <div class="ct-sp-sec-lbl">◻️ ${L(ctx, `ที่ดินเปล่า (${emptyLots.length})`, `持有空地 (${emptyLots.length})`)}</div>
        <div class="ct-sp-items">${emptyLotsHtml}</div>
      </div>
    </div>
  </div>`;
}

function getCoachSpotlight(game, self, { isChooseLots, isTradeBuild }, ctx) {
  if (!ctx.isPracticeCoachEnabled?.()) return { target: null, text: '' };
  if (isChooseLots) {
    return {
      target: 'action-box',
      text: L(
        ctx,
        `ขั้นที่ 1 เลือกโฉนด: แตะเลือกใบโฉนดสีแดงหรือช่องที่ดินกะพริบสีทองบนแผนที่ให้ครบ ${game.currentKeepCount} แปลง แล้วกดปุ่มยืนยันครับ`,
        `第 1 步选地皮：点击下方地契卡或地图高亮空地凑齐 ${game.currentKeepCount} 块后确认。`
      ),
    };
  }
  if (isTradeBuild) {
    if (game.pendingTrades.some((tr) => tr.toId === self?.id)) {
      return {
        target: 'action-box',
        text: L(
          ctx,
          'มีข้อเสนอเจรจาส่งถึงคุณ! ตรวจสอบรายการและสีเจ้าของคุณด้านบน แล้วกดตกลงหรือปฏิเสธได้เลยครับ',
          '你有新的交易报价！查看上方双方筹码后选择接受或拒绝。'
        ),
      };
    }
    return {
      target: ctSelectedShopId ? 'map-panel' : 'action-box',
      text: ctSelectedShopId
        ? L(
            ctx,
            'เลือกไทล์ร้านค้าแล้ว! แตะลงบนแปลงที่ดินว่างที่มีเหรียญสีของคุณเพื่อเปิดร้าน (หรือจับลากมาวางได้โดยตรงเลยครับ)',
            '已选好店铺！点击属于你颜色的空地（或直接拖拽到空地上）即可开业。'
          )
        : L(
            ctx,
            'ขั้นที่ 2 เจรจา & สร้างร้าน: ลากไทล์ร้านค้าลงแปลงที่ดินสีของคุณ (หรือเปิดโต๊ะเจรจาแลกเปลี่ยน) เสร็จแล้วกด "พร้อมรับรายได้สิ้นปี" ครับ',
            '第 2 步交易与开店：将店铺拖入你颜色的空地或发起交易，完成后点击准备结算。'
          ),
    };
  }
  if (game.phase === 'year_summary') {
    return {
      target: 'action-box',
      text: L(ctx, 'ขั้นที่ 3 สรุปรายได้สิ้นปี: ตรวจดูรายได้รอบนี้ แล้วกดปุ่ม "เริ่มปีถัดไป" เพื่อเลื่อนปฏิทินครับ', '第 3 步年终结算：核对本年收益后点击进入下一年。'),
    };
  }
  return {
    target: 'waiting',
    text: L(ctx, 'กำลังรอผู้เล่นคนอื่นเลือกโฉนดหรือกดพร้อมครับ สามารถกดที่ชื่อผู้เล่นด้านบนเพื่อส่องดูสีที่ดินของแต่ละคนได้', '正在等待其他玩家，您可以点击上方玩家头像筛选查看各地盘颜色归属。'),
  };
}

function openModalIfNeeded(game, snapshot, ctx, force = false) {
  if (game.phase !== 'year_summary' && game.phase !== 'gameover') return;
  const key = `ct:${game.phase}:${game.year}:${game.winnerIds?.join(',') || ''}`;
  if (!force && ctLastModalKey === key) return;
  ctLastModalKey = key;

  const isOver = game.phase === 'gameover';
  const curYr = CT_YEARS_UI[Math.max(0, Math.min(5, (game.year || 1) - 1))];
  const title = isOver
    ? L(ctx, '🏆 จบเกม Chinatown (ปี 1970)!', '🏆 唐人街 (Chinatown) 终局结算！')
    : L(ctx, `🏮 สรุปรายได้สิ้นปีที่ ${game.year}/${game.totalYears} (${curYr.label})`, `🏮 第 ${game.year}/${game.totalYears} 年 (${curYr.label}) 结算`);

  ctx.openModal(title, (body, footer) => {
    const rows = game.yearSummary?.rows || [];
    const winNames = rows.filter((r) => game.winnerIds?.includes(r.id)).map((r) => r.name).join(', ');
    body.innerHTML = `
      ${isOver ? `<p style="font-size:1rem;margin-bottom:8px">🎉 ${L(ctx, 'ผู้ชนะ:', '冠军：')} <strong>${ctx.escapeHtml(winNames)}</strong></p>` : ''}
      <table style="width:100%;border-collapse:collapse;font-size:0.86rem">
        <thead><tr style="border-bottom:2px solid #cbd5e1;text-align:left">
          <th style="padding:5px">${L(ctx, 'ผู้เล่น', '玩家')}</th>
          <th style="padding:5px;text-align:right">${L(ctx, 'รายได้ปีนี้', '本年收入')}</th>
          <th style="padding:5px;text-align:center">${L(ctx, 'ร้านที่เปิด', '已建店铺')}</th>
          <th style="padding:5px;text-align:center">${L(ctx, 'ที่ดิน', '地块')}</th>
          <th style="padding:5px;text-align:right">${L(ctx, 'เงินสดรวม', '总现金')}</th>
        </tr></thead>
        <tbody>
          ${rows
            .map((r) => {
              const isW = game.winnerIds?.includes(r.id);
              return `<tr style="${isW ? 'background:rgba(34,197,94,0.2);font-weight:800' : ''}">
                <td style="padding:5px">${isW ? '👑 ' : ''}${ctx.escapeHtml(r.name)}</td>
                <td style="padding:5px;text-align:right">+$${r.income}k</td>
                <td style="padding:5px;text-align:center">${r.builtShopsCount ?? 0}</td>
                <td style="padding:5px;text-align:center">${r.ownedLotsCount}</td>
                <td style="padding:5px;text-align:right;font-weight:900">$${r.cash}k</td>
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    `;

    if (!isOver && snapshot.viewerRole !== 'spectator') {
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      btn.textContent = L(ctx, '▶ เริ่มปีถัดไป', '▶ 开始下一年');
      btn.onclick = async () => {
        btn.disabled = true;
        await ctx.sendAction({ type: 'next_year' });
        ctx.closeModal();
      };
      footer.appendChild(btn);
    } else if (isOver && snapshot.hostId === snapshot.viewerId && snapshot.viewerRole !== 'spectator') {
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      btn.textContent = L(ctx, '🔄 เล่นใหม่อีกครั้ง', '🔄 再来一局');
      btn.onclick = async () => {
        btn.disabled = true;
        const res = await ctx.api(`/api/rooms/${snapshot.code}/restart`, { mode: 'rematch' });
        ctx.applyApiSnapshot(res);
        ctx.closeModal();
      };
      footer.appendChild(btn);
    } else {
      const ok = document.createElement('button');
      ok.className = 'btn btn-outline';
      ok.textContent = L(ctx, 'ตกลง', '确定');
      ok.onclick = () => ctx.closeModal();
      footer.appendChild(ok);
    }
  });
}

export function renderChinatownGame(root, snapshot, ctx) {
  const game = snapshot?.game;
  if (!root || !game) return;

  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';

  const phaseKey = `${game.year}:${game.phase}`;
  if (phaseKey !== ctLastPhaseKey) {
    ctLastPhaseKey = phaseKey;
    ctPickedDealtLots = [];
    ctSelectedShopId = null;
    ctDragShopId = null;
    ctTradeOpen = false;
    ctTradeError = '';
    ctLastOutgoingSnapshot = null;
    ctLastRejectedOffer = null;
  }

  const pColor = new Map(game.players.map((p) => [p.id, ctx.colorHex?.(p.color) || '#64748b']));
  const pName = new Map(game.players.map((p) => [p.id, p.name]));
  const pInit = new Map(game.players.map((p) => [p.id, playerInitial(p.name)]));
  const shopById = buildShopTileLookup(game);

  const isChooseLots = !isSpec && game.phase === 'choose_lots' && !self.lotsChosen;
  const isTradeBuild = !isSpec && game.phase === 'trade_build';
  const myIncoming = !isSpec ? game.pendingTrades.filter((tr) => tr.toId === self.id) : [];
  const myOutgoing = !isSpec ? game.pendingTrades.filter((tr) => tr.fromId === self.id) : [];
  const needAct = isChooseLots || myIncoming.length > 0 || (isTradeBuild && !self.yearReady);

  // Detect when our outgoing trade disappears because the partner rejected it
  if (isTradeBuild) {
    if (myOutgoing.length > 0) {
      const tr = myOutgoing[0];
      ctLastOutgoingSnapshot = {
        id: tr.id,
        toId: tr.toId,
        giveCash: tr.giveCash || 0,
        wantCash: tr.wantCash || 0,
        giveLotIds: [...(tr.giveLotIds || [])],
        wantLotIds: [...(tr.wantLotIds || [])],
        giveShopIds: [...(tr.giveShopIds || [])],
        wantShopIds: [...(tr.wantShopIds || [])],
      };
      ctLastRejectedOffer = null;
    } else if (ctLastOutgoingSnapshot) {
      const prev = ctLastOutgoingSnapshot;
      ctLastOutgoingSnapshot = null;
      const partnerName = pName.get(prev.toId) || '';
      const latestLogText = (game.log || []).slice(0, 4).map((l) => l.text || '').join(' ');
      if (latestLogText.includes('ปฏิเสธ') || latestLogText.includes(partnerName)) {
        const wasAccepted = (game.log || []).slice(0, 2).some((l) => l.kind === 'victory' && (l.text || '').includes('ดีลสำเร็จ'));
        if (!wasAccepted) {
          ctLastRejectedOffer = prev;
        }
      }
    }
  }

  // Collect lots involved in active trades or currently selected in the trade desk
  const tradeGiveLotSet = new Set();
  const tradeWantLotSet = new Set();
  for (const tr of myIncoming) {
    for (const lid of tr.giveLotIds || []) tradeGiveLotSet.add(lid);
    for (const lid of tr.wantLotIds || []) tradeWantLotSet.add(lid);
  }
  for (const tr of myOutgoing) {
    for (const lid of tr.giveLotIds || []) tradeGiveLotSet.add(lid);
    for (const lid of tr.wantLotIds || []) tradeWantLotSet.add(lid);
  }
  if (ctTradeOpen) {
    for (const lid of ctGiveLots) tradeGiveLotSet.add(lid);
    for (const lid of ctWantLots) tradeWantLotSet.add(lid);
  }

  const coach = getCoachSpotlight(game, self, { isChooseLots, isTradeBuild }, ctx);
  const ringCls = (k) => (coach.target === k ? ' ct-coach-ring' : '');

  const curYrMeta = CT_YEARS_UI[Math.max(0, Math.min(5, (game.year || 1) - 1))];
  const turnText =
    game.phase === 'gameover'
      ? L(ctx, '🏆 จบเกมแล้ว', '🏆 游戏已结束')
      : game.phase === 'year_summary'
        ? L(ctx, '💰 สรุปรายได้สิ้นปี', '💰 年末结算中')
        : isChooseLots
          ? `📜 ${L(ctx, `เลือกโฉนดที่ดิน ${game.currentKeepCount} แปลง`, `选择保留 ${game.currentKeepCount} 块地皮`)}`
          : game.phase === 'trade_build'
            ? `🤝 ${L(ctx, 'เจรจา & เปิดร้านค้าพร้อมกัน!', '自由谈判与开店！')}`
            : L(ctx, '⏳ รอผู้เล่นคนอื่น...', '⏳ 等待其他玩家...');

  // Unmistakable Player Strip with Glossy 3D Ownership Disc + Click-to-Spotlight Filter
  const playerCardsHtml = game.players
    .map((p) => {
      const col = pColor.get(p.id);
      const init = pInit.get(p.id);
      const isSpot = ctHighlightPlayerId === p.id;
      return `<button type="button" class="ct-player-card ${p.yearReady ? 'is-ready' : ''} ${p.id === self?.id ? 'is-me' : ''} ${isSpot ? 'is-spot-player' : ''}" data-player-id="${p.id}" data-ct-filter-player="${p.id}" style="--p-col:${col}" title="${L(ctx, 'แตะเพื่อดูที่ดินและเชนร้านที่รอเปิดของคนนี้', '点击查看该玩家的地皮与待建店铺')}">
        <span class="ct-marker-disc is-lg" style="--lot-owner:${col}">${init}</span>
        <div class="ct-pcard-body">
          <div class="ct-pcard-top">
            <span class="ct-pcard-name">${ctx.escapeHtml(p.name)}${p.isBot ? ' 🤖' : ''}</span>
            <span class="ct-banknote">$${p.cash}k</span>
          </div>
          <div class="ct-pcard-meta">
            <span>💰 +$${p.annualIncome}k/${L(ctx, 'ปี', '年')}</span>
            <span>📍 ${p.ownedLots.length}</span>
            <span>🏪 ${p.builtShopsCount ?? 0}</span>
            <span>🏷️ ${p.unplacedShops.length}</span>
            ${p.yearReady ? '<span style="color:#4ade80">✓</span>' : ''}
          </div>
        </div>
      </button>`;
    })
    .join('');

  const spotlightPlayer = ctHighlightPlayerId ? game.players.find((p) => p.id === ctHighlightPlayerId) : null;
  const spotlightPanelHtml = spotlightPlayer
    ? renderPlayerSpotlightPanel(spotlightPlayer, game, pColor, pInit, ctx, {
        canTradeWith: isTradeBuild && spotlightPlayer.id !== self?.id && myOutgoing.length === 0,
        isSelf: spotlightPlayer.id === self?.id,
      })
    : '';

  // Ownership Legend Filter Bar above Map
  const legendBarHtml = `<div class="ct-owner-legend">
    <span class="ct-ol-label">🎨 ${L(ctx, 'สีเจ้าของ:', '颜色归属：')}</span>
    <button type="button" class="ct-ol-btn ${!ctHighlightPlayerId ? 'active' : ''}" data-ct-filter-player="">${L(ctx, 'ทั้งหมด', '全部')}</button>
    ${game.players
      .map((p) => {
        const col = pColor.get(p.id);
        const init = pInit.get(p.id);
        return `<button type="button" class="ct-ol-btn ${ctHighlightPlayerId === p.id ? 'active' : ''}" data-ct-filter-player="${p.id}" style="--p-col:${col}">
          <span class="ct-marker-disc is-sm" style="--lot-owner:${col}">${init}</span>
          <span>${ctx.escapeHtml(p.name)} (${p.ownedLots.length})</span>
        </button>`;
      })
      .join('')}
  </div>`;

  // Authentic 6-District Street Matrix Builder (preserves exact PDF layout with void corners)
  const renderBlockHtml = (blk) => {
    const rowsHtml = blk.matrix
      .map((row) => {
        const cells = row
          .map((curId) => {
            if (!curId) return `<div class="ct-lot-void" aria-hidden="true"></div>`;
            const ownerId = game.lotOwners[curId];
            const shop = game.lotShops[curId];
            const info = game.lotClusterInfo[curId];
            const isDealt = isChooseLots && self.dealtLots.includes(curId);
            const isPicked = ctPickedDealtLots.includes(curId);
            const canDropHere = isTradeBuild && ownerId === self.id && !shop;
            const canPlaceTap = canDropHere && Boolean(ctSelectedShopId);

            let cls = 'ct-lot';
            if (isDealt) cls += isPicked ? ' is-dealt-picked' : ' is-dealt';
            else if (ownerId) cls += ' is-owned';
            if (shop) cls += ' has-shop';
            if (canPlaceTap) cls += ' is-target';
            if (info?.complete) cls += ' is-complete';
            if (ctHighlightPlayerId) {
              cls += ownerId === ctHighlightPlayerId ? ' is-spot' : ' is-dimmed';
            }
            if (tradeGiveLotSet.has(curId)) cls += ' is-trade-give';
            if (tradeWantLotSet.has(curId)) cls += ' is-trade-want';

            const ownerCol = ownerId ? pColor.get(ownerId) : '';
            const ownerName = ownerId ? pName.get(ownerId) : '';
            const ownerInit = ownerId ? pInit.get(ownerId) : '';
            const style = ownerCol ? `--lot-owner:${ownerCol}` : '';
            const sm = shop ? CT_SHOP_META[shop.type] : null;
            const distNum = getLotDistrictNum(curId);
            const tipTitle = sm
              ? `#${curId} (${L(ctx, `เขต ${distNum}`, `${distNum}区`)}) · ${sm.icon} ${L(ctx, sm.name, sm.zh)} (${info?.size || 1}/${sm.max}${info?.complete ? '★' : ''}) — ${ownerName}`
              : ownerId
                ? `#${curId} (${L(ctx, `เขต ${distNum}`, `${distNum}区`)}) · ${L(ctx, 'ที่ดินเปล่า', '空地')} — ${ownerName}`
                : `#${curId} (${L(ctx, `เขต ${distNum}`, `${distNum}区`)}) · ${L(ctx, 'ไม่มีเจ้าของ', '无主')}`;

            return `<button type="button" class="${cls}" style="${style}" data-ct-lot="${curId}" ${canDropHere ? `data-ct-lot-drop="${curId}"` : ''} title="${ctx.escapeHtml(tipTitle)}">
              <span class="ct-lot-num">${curId}</span>
              ${sm ? `<img class="ct-lot-shop-art" src="${sm.img}" alt="" draggable="false" />` : ''}
              ${ownerId ? `<span class="ct-marker-disc ${sm ? 'is-corner' : ''}" style="--lot-owner:${ownerCol}">${ownerInit}</span>` : ''}
              ${sm ? `<span class="ct-lot-badge ${info?.complete ? 'is-star' : ''}">${info?.size || 1}/${sm.max}${info?.complete ? '★' : ''}</span>` : isPicked ? '<span class="ct-lot-pick">✓</span>' : ''}
            </button>`;
          })
          .join('');
        return `<div class="ct-block-row" style="grid-template-columns:repeat(${blk.cols}, minmax(0, 1fr))">${cells}</div>`;
      })
      .join('');

    return `<div class="ct-block">
      <div class="ct-block-hdr"><span>${L(ctx, blk.th, blk.zh)}</span></div>
      <div class="ct-block-rows">${rowsHtml}</div>
    </div>`;
  };

  const upperBlocksHtml = CT_BLOCKS_UI.slice(0, 4).map(renderBlockHtml).join('');
  const lowerDistrict5Html = renderBlockHtml(CT_BLOCKS_UI[4]);
  const lowerDistrict6Html = renderBlockHtml(CT_BLOCKS_UI[5]);

  // Action Panel (Phase 1 Building Cards, Phase 2 Draggable Shop Tiles & Visual Negotiation Desk)
  let actionHtml = '';
  if (game.phase === 'year_summary' && !isSpec) {
    actionHtml = `<div class="ct-action-box${ringCls('action-box')}">
      <div style="font-weight:800;color:#fde68a">💰 ${L(ctx, `สรุปรายได้ปีที่ ${game.year}/${game.totalYears} (${curYrMeta.label}) เรียบร้อยแล้ว`, `第 ${game.year}/${game.totalYears} 年 (${curYrMeta.label}) 收入已结算`)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button type="button" class="btn btn-primary" id="ct-inline-next-year">▶ ${L(ctx, 'เริ่มปีถัดไป', '开始下一年')}</button>
        <button type="button" class="btn btn-outline" id="ct-inline-open-summary">📊 ${L(ctx, 'ดูตารางสรุป', '查看统计')}</button>
      </div>
    </div>`;
  } else if (game.phase === 'gameover') {
    actionHtml = `<div class="ct-action-box">
      <div style="font-weight:800;color:#fde68a">🏆 ${L(ctx, 'จบเกม Chinatown (1970) แล้ว!', '唐人街 (Chinatown) 已结束！')}</div>
      <button type="button" class="btn btn-primary" id="ct-inline-open-summary">🏆 ${L(ctx, 'ดูสรุปผลผู้ชนะ', '查看冠军榜')}</button>
    </div>`;
  } else if (isChooseLots) {
    const need = Math.min(game.currentKeepCount, self.dealtLots.length);
    const bldgCards = self.dealtLots
      .map((lid) => {
        const blkId = CT_LOT_BLOCK[lid] || '';
        const picked = ctPickedDealtLots.includes(lid);
        return `<button type="button" class="ct-bldg-card ${picked ? 'is-picked' : ''}" data-ct-lot="${lid}">
          <span class="ct-bc-dist">D${blkId}</span>
          <strong class="ct-bc-num">${lid}</strong>
          <span class="ct-bc-tick">${picked ? '✓' : '+'}</span>
        </button>`;
      })
      .join('');
    actionHtml = `<div class="ct-action-box${ringCls('action-box')}">
      <div class="ct-action-hdr">
        <span>📜 ${L(ctx, `เลือกเก็บโฉนดที่ดิน ${need} แปลง (เลือกแล้ว ${ctPickedDealtLots.length}/${need})`, `选择保留 ${need} 块地皮（已选 ${ctPickedDealtLots.length}/${need}）`)}</span>
        <button type="button" class="btn btn-primary" id="ct-confirm-lots" ${ctPickedDealtLots.length === need ? '' : 'disabled'}>✓ ${L(ctx, 'ยืนยันโฉนดที่ดิน', '确认地皮')}</button>
      </div>
      <div style="font-size:0.78rem;color:#fef3c7">${L(ctx, 'แตะการ์ดโฉนดสีแดงด้านล่าง หรือแตะแปลงสีทองกะพริบตรงแผนที่ได้เลย:', '点击下方地契卡或地图上虚线金色地块：')}</div>
      <div class="ct-bldg-rack">${bldgCards}</div>
    </div>`;
  } else if (isTradeBuild) {
    const incomingHtml = myIncoming
      .map((tr) => `<div class="ct-trade-card">
        <div class="ct-tc-hdr">
          <span class="ct-tc-who">
            <span class="ct-marker-disc is-sm" style="--lot-owner:${pColor.get(tr.fromId)}">${pInit.get(tr.fromId)}</span>
            <strong>${ctx.escapeHtml(pName.get(tr.fromId))}</strong> ${L(ctx, 'ยื่นข้อเสนอเจรจาถึงคุณ', '向你发送了交易报价')}
          </span>
          <div class="ct-tc-btns">
            <button type="button" class="btn btn-sm btn-primary" data-ct-accept="${tr.id}">✅ ${L(ctx, 'ตกลง', '接受')}</button>
            <button type="button" class="btn btn-sm btn-outline" data-ct-reject="${tr.id}">✖️ ${L(ctx, 'ปฏิเสธ', '拒绝')}</button>
          </div>
        </div>
        <div class="ct-tc-sides">
          ${renderTradeSideSummary(`📤 ${L(ctx, `${pName.get(tr.fromId)} ให้คุณ`, `${pName.get(tr.fromId)} 给你`)}`, tr.giveCash || 0, tr.giveLotIds || [], tr.giveShopIds || [], game, shopById, ctx, 'give')}
          <div class="ct-tc-arrow">⇄</div>
          ${renderTradeSideSummary(`📥 ${L(ctx, 'ขอแลกจากคุณ', '向你索要')}`, tr.wantCash || 0, tr.wantLotIds || [], tr.wantShopIds || [], game, shopById, ctx, 'want')}
        </div>
      </div>`)
      .join('');

    const outgoingHtml = myOutgoing
      .map((tr) => `<div class="ct-trade-card is-outgoing">
        <div class="ct-tc-hdr">
          <span class="ct-tc-who">⏳ ${L(ctx, `รอ ${pName.get(tr.toId)} ตอบข้อเสนอของคุณ`, `等待 ${pName.get(tr.toId)} 回复你的报价`)}</span>
          <button type="button" class="btn btn-sm btn-outline" data-ct-cancel="${tr.id}">↩️ ${L(ctx, 'ยกเลิกข้อเสนอ', '撤回报价')}</button>
        </div>
        <div class="ct-tc-sides">
          ${renderTradeSideSummary(`📤 ${L(ctx, 'คุณเสนอให้', '你给出')}`, tr.giveCash || 0, tr.giveLotIds || [], tr.giveShopIds || [], game, shopById, ctx, 'give')}
          <div class="ct-tc-arrow">⇄</div>
          ${renderTradeSideSummary(`📥 ${L(ctx, `คุณขอจาก ${pName.get(tr.toId)}`, `向 ${pName.get(tr.toId)} 索要`)}`, tr.wantCash || 0, tr.wantLotIds || [], tr.wantShopIds || [], game, shopById, ctx, 'want')}
        </div>
      </div>`)
      .join('');

    const rejectedBannerHtml = ctLastRejectedOffer && myOutgoing.length === 0 && !ctTradeOpen
      ? `<div class="ct-trade-rejected-banner">
          <span>✖️ ${L(ctx, `${pName.get(ctLastRejectedOffer.toId) || 'คู่เจรจา'} ปฏิเสธข้อเสนอล่าสุดของคุณ`, `${pName.get(ctLastRejectedOffer.toId) || '对方'} 拒绝了你上次的报价`)}</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-sm btn-primary" id="ct-reopen-rejected">🔁 ${L(ctx, 'ปรับข้อเสนอ & เจรจาต่อ', '修改并继续谈判')}</button>
            <button type="button" class="btn btn-sm btn-outline" id="ct-dismiss-rejected">✕</button>
          </div>
        </div>`
      : '';

    const shopsHtml = self.unplacedShops
      .map((s) => renderShopTileChip(s, ctx, { selected: ctSelectedShopId === s.id, draggable: true }))
      .join('');

    let tradeBuilderHtml = '';
    if (ctTradeOpen) {
      const others = game.players.filter((p) => p.id !== self.id);
      if (!ctTradeToId || !others.some((o) => o.id === ctTradeToId)) ctTradeToId = others[0]?.id || '';
      const partner = game.players.find((p) => p.id === ctTradeToId);
      const liveGiveText = renderTradeSideSummary(`📤 ${L(ctx, 'คุณให้', '你给出')}`, ctGiveCash, ctGiveLots, ctGiveShops, game, shopById, ctx, 'give');
      const liveWantText = renderTradeSideSummary(`📥 ${L(ctx, `ขอจาก ${partner?.name || ''}`, `向 ${partner?.name || ''} 索要`)}`, ctWantCash, ctWantLots, ctWantShops, game, shopById, ctx, 'want');
      tradeBuilderHtml = `<div class="ct-trade-desk">
        <div class="ct-td-partners">
          <strong>🤝 ${L(ctx, 'เจรจากับ:', '交易对象：')}</strong>
          ${others
            .map((o) => {
              const col = pColor.get(o.id);
              return `<button type="button" class="ct-partner-btn ${o.id === ctTradeToId ? 'active' : ''}" data-ct-partner="${o.id}" style="--p-col:${col}">
                <span class="ct-marker-disc is-sm" style="--lot-owner:${col}">${pInit.get(o.id)}</span>
                <span>${ctx.escapeHtml(o.name)} ($${o.cash}k · 🏷️${o.unplacedShops.length})</span>
              </button>`;
            })
            .join('')}
        </div>
        ${ctTradeError ? `<div class="ct-trade-error">⚠️ ${ctx.escapeHtml(ctTradeError)}</div>` : ''}
        <div class="ct-td-cols">
          <div class="ct-td-col">
            <strong>📤 ${L(ctx, 'ฝั่งคุณให้:', '你给出：')}</strong>
            <div class="ct-td-cash-row">
              <span>${L(ctx, 'เงิน:', '现金:')}</span>
              <button type="button" class="ct-qcash-btn" data-ct-gcash="-10">-10k</button>
              <input id="ct-give-cash" type="number" min="0" max="${self.cash}" value="${ctGiveCash}" />
              <button type="button" class="ct-qcash-btn" data-ct-gcash="10">+10k</button>
              <button type="button" class="ct-qcash-btn" data-ct-gcash="50">+50k</button>
            </div>
            <div class="ct-td-sub-lbl">📍 ${L(ctx, 'ที่ดินของคุณ (ชี้เพื่อดูตำแหน่งบนแผนที่):', '你的地块（悬停高亮地图）：')}</div>
            <div class="ct-td-chips">${self.ownedLots.length ? self.ownedLots.map((lid) => renderLotItemChip(lid, game, ctx, { selected: ctGiveLots.includes(lid), btnAttr: `data-ct-gl="${lid}"` })).join('') : `<span class="ct-sp-muted">${L(ctx, 'ไม่มีที่ดิน', '无地块')}</span>`}</div>
            ${self.unplacedShops.length ? `<div class="ct-td-sub-lbl">🏷️ ${L(ctx, 'ไทล์ร้านค้าที่รอเปิดของคุณ:', '你的待建店铺：')}</div><div class="ct-td-chips">${self.unplacedShops.map((s) => renderShopTileChip(s, ctx, { selected: ctGiveShops.includes(s.id), tradeBtnAttr: `data-ct-gs="${s.id}"` })).join('')}</div>` : ''}
          </div>
          <div class="ct-td-col">
            <strong>📥 ${L(ctx, `ขอจาก ${partner?.name || ''}:`, `向 ${partner?.name || ''} 索要：`)}</strong>
            <div class="ct-td-cash-row">
              <span>${L(ctx, 'เงิน:', '现金:')}</span>
              <button type="button" class="ct-qcash-btn" data-ct-wcash="-10">-10k</button>
              <input id="ct-want-cash" type="number" min="0" max="${partner?.cash || 0}" value="${ctWantCash}" />
              <button type="button" class="ct-qcash-btn" data-ct-wcash="10">+10k</button>
              <button type="button" class="ct-qcash-btn" data-ct-wcash="50">+50k</button>
            </div>
            <div class="ct-td-sub-lbl">📍 ${L(ctx, `ที่ดินของ ${partner?.name || ''} (ชี้เพื่อดูตำแหน่งบนแผนที่):`, `${partner?.name || ''} 的地块：`)}</div>
            <div class="ct-td-chips">${(partner?.ownedLots || []).length ? partner.ownedLots.map((lid) => renderLotItemChip(lid, game, ctx, { selected: ctWantLots.includes(lid), btnAttr: `data-ct-wl="${lid}"` })).join('') : `<span class="ct-sp-muted">${L(ctx, 'ไม่มีที่ดิน', '无地块')}</span>`}</div>
            ${(partner?.unplacedShops || []).length ? `<div class="ct-td-sub-lbl">🏷️ ${L(ctx, `ไทล์ร้านค้าที่รอเปิดของ ${partner?.name || ''}:`, `${partner?.name || ''} 的待建店铺：`)}</div><div class="ct-td-chips">${partner.unplacedShops.map((s) => renderShopTileChip(s, ctx, { selected: ctWantShops.includes(s.id), tradeBtnAttr: `data-ct-ws="${s.id}"` })).join('')}</div>` : ''}
          </div>
        </div>
        <div class="ct-td-preview">
          <div class="ct-td-preview-hdr">🔎 ${L(ctx, 'สรุปข้อเสนอก่อนส่ง:', '报价预览：')}</div>
          <div class="ct-tc-sides">${liveGiveText}<div class="ct-tc-arrow">⇄</div>${liveWantText}</div>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-outline" id="ct-close-trade">✕ ${L(ctx, 'ปิด', '关闭')}</button>
          <button type="button" class="btn btn-sm btn-primary" id="ct-send-trade">📤 ${L(ctx, 'ส่งข้อเสนอ', '发送报价')}</button>
        </div>
      </div>`;
    }

    actionHtml = `<div class="ct-action-box${ringCls('action-box')}">
      ${incomingHtml}
      ${outgoingHtml}
      ${rejectedBannerHtml}
      <div class="ct-action-hdr">
        <span>🏷️ ${L(ctx, 'ไทล์ร้านค้าที่รอเปิดของคุณ (ลากลงช่องสีของคุณ หรือแตะเลือกร้าน → แตะแปลงว่าง)', '你的待建店铺（直接拖到己方空地，或点击后再点空地）')}</span>
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          <button type="button" class="btn btn-sm btn-outline" id="ct-toggle-trade" ${myOutgoing.length > 0 ? 'disabled' : ''}>🤝 ${L(ctx, 'โต๊ะเจรจา', '发起交易')}</button>
          <button type="button" class="btn btn-sm btn-primary" id="ct-end-year">${self.yearReady ? L(ctx, '✓ รอคนอื่นกดพร้อม...', '✓ 等待他人就绪...') : L(ctx, '💰 พร้อมรับรายได้สิ้นปี', '💰 准备收租结算')}</button>
        </div>
      </div>
      <div class="ct-shop-rack">${shopsHtml || `<span style="font-size:0.78rem;color:#cbd5e1">${L(ctx, 'วางร้านค้าครบหมดแล้ว', '所有店铺已放置')}</span>`}</div>
      ${tradeBuilderHtml}
    </div>`;
  }

  const logHtml = (game.log || [])
    .map((l) => `<div class="ct-log-item ${l.kind || 'info'}"><span class="log-yr">Y${l.year}</span>${ctx.escapeHtml(l.text)}</div>`)
    .join('');
  const chatHtml = ctx.renderChatHtml ? ctx.renderChatHtml(snapshot) : '';

  const guideWidgetHtml = coach.target
    ? `<aside class="ct-guide-widget" role="status" aria-live="polite">
        <img class="ct-guide-avatar" src="/assets/ct-shop-restaurant.svg" alt="" />
        <div class="ct-guide-body">
          <div class="ct-guide-top">
            <strong>🎓 ${L(ctx, 'ผู้ช่วยสอนเล่น', '玩法引导')}</strong>
            <div class="ct-guide-btns">
              <button type="button" class="ct-guide-mini" id="ct-guide-manual">📖 ${L(ctx, 'คู่มือ', '规则')}</button>
              <button type="button" class="ct-guide-close" id="ct-guide-close" title="${L(ctx, 'ปิดผู้ช่วยสอน', '关闭引导')}">✕</button>
            </div>
          </div>
          <div class="ct-guide-text">${coach.text}</div>
        </div>
      </aside>`
    : '';

  root.innerHTML = `
    <header class="ct-topbar">
      <div class="ct-topbar-left">
        <span class="ct-brand">🏮 Chinatown</span>
        <span class="ct-pill">${L(ctx, `ห้อง ${snapshot.code}`, `房间 ${snapshot.code}`)}</span>
        <span class="ct-pill">${curYrMeta.icon} ${curYrMeta.label} (${L(ctx, `ปี ${game.year}/${game.totalYears}`, `第 ${game.year}/${game.totalYears} 年`)})</span>
        <span class="ct-pill">📜 ${game.lotDeckCount} · 🏪 ${game.shopDeckCount}</span>
        <span class="ct-turn-banner ${needAct ? 'is-mine' : ''}">${turnText}</span>
      </div>
      <div class="ct-topbar-right">
        <button type="button" class="btn btn-sm btn-outline" id="ct-btn-guide">📖 ${L(ctx, 'คู่มือละเอียด', '详细规则')}</button>
        <button type="button" class="btn btn-sm ${ctx.isPracticeCoachEnabled?.() ? 'btn-primary' : 'btn-outline'}" id="ct-btn-coach">🎓 ${L(ctx, 'สอนเล่น', '引导')}</button>
        ${ctx.renderLangSwitcher ? ctx.renderLangSwitcher() : ''}
        <button type="button" class="btn btn-sm btn-outline" id="ct-btn-sound">${ctx.soundEnabled === false ? '🔇' : '🔊'}</button>
        <button type="button" class="btn btn-sm btn-secondary" id="ct-btn-menu">☰ ${L(ctx, 'เมนู', '菜单')}</button>
      </div>
    </header>
    <section class="ct-players-strip">${playerCardsHtml}</section>
    ${spotlightPanelHtml}
    ${renderPhaseStepper(game.phase, ctx)}

    <nav class="ct-mob-tabs">
      <button type="button" class="ct-mob-tab ${ctMobTab === 'map' ? 'active' : ''}" data-ct-mob="map">🗺️ ${L(ctx, 'แผนที่เมือง', '地图')}</button>
      <button type="button" class="ct-mob-tab ${ctMobTab === 'action' ? 'active' : ''}" data-ct-mob="action">🤝 ${L(ctx, 'เจรจา/สร้าง', '操作')}</button>
      <button type="button" class="ct-mob-tab ${ctMobTab === 'log' ? 'active' : ''}" data-ct-mob="log">📜 ${L(ctx, 'บันทึก/แชท', '日志')}</button>
    </nav>

    <main class="ct-main-grid">
      <div class="ct-left-col">
        <div class="${ctMobTab === 'log' ? 'ct-hide-mob' : ''}">${actionHtml}</div>
        <section class="ct-panel ct-map-panel ${ctMobTab === 'map' ? '' : 'ct-hide-mob'}${ringCls('map-panel')}">
          <div class="ct-panel-title">
            <span>🗺️ ${L(ctx, 'ผังถนน Chinatown 1965 (6 เขต / 85 แปลง — นับติดกันเฉพาะในเขตเดียว)', '1965 纽约唐人街 6 区地图（85 地块 — 仅同区相邻连片）')}</span>
            <span class="ct-payout-ref">1→$10k · 2→$20k · 3→$40k/50k★ · 4→$60k/80k★ · 5→$80k/110k★ · 6→$140k★</span>
          </div>
          ${legendBarHtml}
          <div class="ct-city-board">
            <div class="ct-avenue-bar is-top"><span>CANAL ST.</span><span>MOTT ST.</span><span>BOWERY ST.</span></div>
            <div class="ct-city-row is-upper">${upperBlocksHtml}</div>
            <div class="ct-avenue-bar is-mid"><span>BAYARD ST.</span><span>PELL ST.</span><span>Doyers St.</span></div>
            <div class="ct-city-row is-lower">
              <div class="ct-park-box">
                <img src="/assets/ct-park.svg" class="ct-park-art" alt="" draggable="false" />
                <span class="ct-park-label">🌳 Columbus Park</span>
              </div>
              ${lowerDistrict5Html}
              ${lowerDistrict6Html}
              ${renderZodiacWheel(game.year, ctx)}
            </div>
            <div class="ct-avenue-bar is-bot"><span>WORTH ST.</span><span>CHATHAM SQ.</span></div>
          </div>
        </section>
      </div>
      <aside class="ct-feed-panel ${ctMobTab === 'log' ? '' : 'ct-hide-mob'}">
        <div class="ct-feed-tabs">
          <button type="button" class="ct-feed-tab ${ctFeedTab === 'log' ? 'active' : ''}" data-ct-feed="log">📜 ${L(ctx, 'เหตุการณ์', '日志')}</button>
          <button type="button" class="ct-feed-tab ${ctFeedTab === 'chat' ? 'active' : ''}" data-ct-feed="chat">💬 ${L(ctx, 'แชท', '聊天')}</button>
        </div>
        ${ctFeedTab === 'log' ? `<div class="ct-log-list">${logHtml}</div>` : chatHtml}
      </aside>
    </main>
    ${guideWidgetHtml}
  `;

  root.querySelector('#ct-btn-guide')?.addEventListener('click', () => ctx.openGuide?.('chinatown'));
  root.querySelector('#ct-btn-coach')?.addEventListener('click', () => ctx.toggleCoach?.());
  root.querySelector('#ct-guide-close')?.addEventListener('click', () => ctx.toggleCoach?.());
  root.querySelector('#ct-guide-manual')?.addEventListener('click', () => ctx.openGuide?.('chinatown'));
  root.querySelector('#ct-btn-sound')?.addEventListener('click', () => { ctx.toggleSound?.(); renderChinatownGame(root, snapshot, ctx); });
  root.querySelector('#ct-btn-menu')?.addEventListener('click', () => ctx.openMenu?.());
  root.querySelector('#ct-inline-next-year')?.addEventListener('click', async (ev) => { ev.target.disabled = true; await ctx.sendAction({ type: 'next_year' }); });
  root.querySelector('#ct-inline-open-summary')?.addEventListener('click', () => openModalIfNeeded(game, snapshot, ctx, true));
  ctx.bindLangSwitchers?.(root);
  ctx.bindChatForm?.(root, snapshot);

  // Player Territory Filter Toggle (Player Cards + Legend Pills)
  root.querySelectorAll('[data-ct-filter-player]').forEach((btn) => {
    btn.onclick = () => {
      const pid = btn.getAttribute('data-ct-filter-player') || null;
      ctHighlightPlayerId = pid === ctHighlightPlayerId ? null : pid;
      ctx.SFX?.click?.();
      renderChinatownGame(root, snapshot, ctx);
    };
  });

  // Hover any lot chip / chain pill to highlight that lot on the board instantly
  root.querySelectorAll('[data-ct-hover-lot]').forEach((el) => {
    const lid = el.getAttribute('data-ct-hover-lot');
    el.addEventListener('pointerenter', () => {
      root.querySelectorAll(`.ct-lot[data-ct-lot="${lid}"]`).forEach((l) => l.classList.add('is-lot-hover'));
    });
    el.addEventListener('pointerleave', () => {
      root.querySelectorAll(`.ct-lot[data-ct-lot="${lid}"]`).forEach((l) => l.classList.remove('is-lot-hover'));
    });
  });

  // Quick-trade button from player spotlight panel
  root.querySelectorAll('[data-ct-quick-trade]').forEach((btn) => {
    btn.onclick = () => {
      const pid = btn.getAttribute('data-ct-quick-trade');
      ctTradeToId = pid;
      ctWantLots = [];
      ctWantShops = [];
      ctWantCash = 0;
      ctTradeError = '';
      ctTradeOpen = true;
      ctMobTab = 'action';
      ctx.SFX?.click?.();
      renderChinatownGame(root, snapshot, ctx);
    };
  });

  root.querySelectorAll('[data-ct-feed]').forEach((b) => {
    b.onclick = () => { ctFeedTab = b.getAttribute('data-ct-feed'); renderChinatownGame(root, snapshot, ctx); };
  });
  root.querySelectorAll('[data-ct-mob]').forEach((b) => {
    b.onclick = () => { ctMobTab = b.getAttribute('data-ct-mob'); renderChinatownGame(root, snapshot, ctx); };
  });

  if (isChooseLots) {
    const need = Math.min(game.currentKeepCount, self.dealtLots.length);
    root.querySelectorAll('[data-ct-lot]').forEach((b) => {
      const lid = Number(b.getAttribute('data-ct-lot'));
      if (!self.dealtLots.includes(lid)) return;
      b.onclick = () => {
        ctx.SFX?.click?.();
        if (ctPickedDealtLots.includes(lid)) {
          ctPickedDealtLots = ctPickedDealtLots.filter((x) => x !== lid);
        } else if (ctPickedDealtLots.length < need) {
          ctPickedDealtLots.push(lid);
        }
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelector('#ct-confirm-lots')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({ type: 'choose_lots', lotIds: [...ctPickedDealtLots] });
    });
  }

  if (isTradeBuild) {
    root.querySelectorAll('[data-ct-pick-shop]').forEach((b) => {
      b.onclick = () => {
        const sid = b.getAttribute('data-ct-pick-shop');
        ctSelectedShopId = ctSelectedShopId === sid ? null : sid;
        ctx.SFX?.click?.();
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-ct-drag-shop]').forEach((el) => {
      el.addEventListener('dragstart', (e) => {
        const sid = el.getAttribute('data-ct-drag-shop');
        ctDragShopId = sid;
        ctSelectedShopId = sid;
        el.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', sid);
          e.dataTransfer.effectAllowed = 'move';
        }
      });
      el.addEventListener('dragend', () => {
        ctDragShopId = null;
        el.classList.remove('is-dragging');
        root.querySelectorAll('.ct-lot.is-drag-over').forEach((l) => l.classList.remove('is-drag-over'));
      });
    });
    root.querySelectorAll('[data-ct-lot-drop]').forEach((lotBtn) => {
      const lid = Number(lotBtn.getAttribute('data-ct-lot-drop'));
      if (ctSelectedShopId) {
        lotBtn.onclick = async () => {
          const sid = ctSelectedShopId;
          ctSelectedShopId = null;
          await ctx.sendAction({ type: 'place_shop', lotId: lid, shopId: sid });
        };
      }
      lotBtn.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        lotBtn.classList.add('is-drag-over');
      });
      lotBtn.addEventListener('dragleave', (e) => {
        if (!lotBtn.contains(e.relatedTarget)) lotBtn.classList.remove('is-drag-over');
      });
      lotBtn.addEventListener('drop', async (e) => {
        e.preventDefault();
        lotBtn.classList.remove('is-drag-over');
        const sid = e.dataTransfer?.getData('text/plain') || ctDragShopId || ctSelectedShopId;
        ctDragShopId = null;
        ctSelectedShopId = null;
        if (sid && self.unplacedShops.some((s) => s.id === sid)) {
          await ctx.sendAction({ type: 'place_shop', lotId: lid, shopId: sid });
        }
      });
    });

    root.querySelectorAll('[data-ct-accept]').forEach((b) => {
      b.onclick = async () => { b.disabled = true; await ctx.sendAction({ type: 'respond_trade', tradeId: b.getAttribute('data-ct-accept'), accept: true }); };
    });
    root.querySelectorAll('[data-ct-reject]').forEach((b) => {
      b.onclick = async () => { b.disabled = true; await ctx.sendAction({ type: 'respond_trade', tradeId: b.getAttribute('data-ct-reject'), accept: false }); };
    });
    root.querySelectorAll('[data-ct-cancel]').forEach((b) => {
      b.onclick = async () => { b.disabled = true; await ctx.sendAction({ type: 'cancel_trade', tradeId: b.getAttribute('data-ct-cancel') }); };
    });
    root.querySelector('#ct-toggle-trade')?.addEventListener('click', () => {
      ctTradeOpen = !ctTradeOpen;
      ctTradeError = '';
      renderChinatownGame(root, snapshot, ctx);
    });
    root.querySelector('#ct-close-trade')?.addEventListener('click', () => {
      ctTradeOpen = false;
      ctTradeError = '';
      renderChinatownGame(root, snapshot, ctx);
    });
    root.querySelector('#ct-reopen-rejected')?.addEventListener('click', () => {
      if (ctLastRejectedOffer) {
        const prev = ctLastRejectedOffer;
        const partner = game.players.find((p) => p.id === prev.toId);
        ctTradeToId = prev.toId;
        ctGiveCash = Math.min(self.cash, prev.giveCash || 0);
        ctWantCash = Math.min(partner?.cash || 0, prev.wantCash || 0);
        ctGiveLots = (prev.giveLotIds || []).filter((lid) => self.ownedLots.includes(lid));
        ctWantLots = (prev.wantLotIds || []).filter((lid) => partner?.ownedLots?.includes(lid));
        ctGiveShops = (prev.giveShopIds || []).filter((sid) => self.unplacedShops.some((s) => s.id === sid));
        ctWantShops = (prev.wantShopIds || []).filter((sid) => partner?.unplacedShops?.some((s) => s.id === sid));
        ctLastRejectedOffer = null;
      }
      ctTradeError = '';
      ctTradeOpen = true;
      renderChinatownGame(root, snapshot, ctx);
    });
    root.querySelector('#ct-dismiss-rejected')?.addEventListener('click', () => {
      ctLastRejectedOffer = null;
      renderChinatownGame(root, snapshot, ctx);
    });
    root.querySelectorAll('[data-ct-partner]').forEach((b) => {
      b.onclick = () => {
        ctTradeToId = b.getAttribute('data-ct-partner');
        ctWantLots = [];
        ctWantShops = [];
        ctWantCash = 0;
        ctTradeError = '';
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-ct-gcash]').forEach((b) => {
      b.onclick = () => {
        const d = Number(b.getAttribute('data-ct-gcash'));
        ctGiveCash = Math.max(0, Math.min(self.cash, ctGiveCash + d));
        ctTradeError = '';
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-ct-wcash]').forEach((b) => {
      b.onclick = () => {
        const partner = game.players.find((p) => p.id === ctTradeToId);
        const d = Number(b.getAttribute('data-ct-wcash'));
        ctWantCash = Math.max(0, Math.min(partner?.cash || 0, ctWantCash + d));
        ctTradeError = '';
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelector('#ct-give-cash')?.addEventListener('input', (ev) => {
      ctGiveCash = Math.max(0, Math.min(self.cash, Math.floor(Number(ev.target.value) || 0)));
      ctTradeError = '';
    });
    root.querySelector('#ct-give-cash')?.addEventListener('change', (ev) => {
      ctGiveCash = Math.max(0, Math.min(self.cash, Math.floor(Number(ev.target.value) || 0)));
      renderChinatownGame(root, snapshot, ctx);
    });
    root.querySelector('#ct-want-cash')?.addEventListener('input', (ev) => {
      const partner = game.players.find((p) => p.id === ctTradeToId);
      ctWantCash = Math.max(0, Math.min(partner?.cash || 0, Math.floor(Number(ev.target.value) || 0)));
      ctTradeError = '';
    });
    root.querySelector('#ct-want-cash')?.addEventListener('change', (ev) => {
      const partner = game.players.find((p) => p.id === ctTradeToId);
      ctWantCash = Math.max(0, Math.min(partner?.cash || 0, Math.floor(Number(ev.target.value) || 0)));
      renderChinatownGame(root, snapshot, ctx);
    });
    root.querySelectorAll('[data-ct-gl]').forEach((b) => {
      b.onclick = () => {
        const lid = Number(b.getAttribute('data-ct-gl'));
        ctGiveLots = ctGiveLots.includes(lid) ? ctGiveLots.filter((x) => x !== lid) : [...ctGiveLots, lid];
        ctTradeError = '';
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-ct-wl]').forEach((b) => {
      b.onclick = () => {
        const lid = Number(b.getAttribute('data-ct-wl'));
        ctWantLots = ctWantLots.includes(lid) ? ctWantLots.filter((x) => x !== lid) : [...ctWantLots, lid];
        ctTradeError = '';
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-ct-gs]').forEach((b) => {
      b.onclick = () => {
        const sid = b.getAttribute('data-ct-gs');
        ctGiveShops = ctGiveShops.includes(sid) ? ctGiveShops.filter((x) => x !== sid) : [...ctGiveShops, sid];
        ctTradeError = '';
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-ct-ws]').forEach((b) => {
      b.onclick = () => {
        const sid = b.getAttribute('data-ct-ws');
        ctWantShops = ctWantShops.includes(sid) ? ctWantShops.filter((x) => x !== sid) : [...ctWantShops, sid];
        ctTradeError = '';
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelector('#ct-send-trade')?.addEventListener('click', async (ev) => {
      const btn = ev.currentTarget;
      const gInput = root.querySelector('#ct-give-cash');
      const wInput = root.querySelector('#ct-want-cash');
      const partner = game.players.find((p) => p.id === ctTradeToId);
      if (gInput) ctGiveCash = Math.max(0, Math.min(self.cash, Math.floor(Number(gInput.value) || 0)));
      if (wInput) ctWantCash = Math.max(0, Math.min(partner?.cash || 0, Math.floor(Number(wInput.value) || 0)));

      const totalItems = ctGiveCash + ctWantCash + ctGiveLots.length + ctWantLots.length + ctGiveShops.length + ctWantShops.length;
      if (totalItems <= 0) {
        ctTradeError = L(ctx, 'กรุณาเลือกเงินสด ที่ดิน หรือไทล์ร้านค้าอย่างน้อย 1 รายการ', '请至少选择一项现金、地块或店铺');
        renderChinatownGame(root, snapshot, ctx);
        return;
      }

      btn.disabled = true;
      ctTradeError = '';
      const ok = await ctx.sendAction({
        type: 'propose_trade',
        toId: ctTradeToId,
        giveCash: ctGiveCash,
        giveLotIds: [...ctGiveLots],
        giveShopIds: [...ctGiveShops],
        wantCash: ctWantCash,
        wantLotIds: [...ctWantLots],
        wantShopIds: [...ctWantShops],
      });
      if (ok) {
        ctTradeOpen = false;
        ctGiveCash = 0;
        ctWantCash = 0;
        ctGiveLots = [];
        ctWantLots = [];
        ctGiveShops = [];
        ctWantShops = [];
        ctTradeError = '';
      } else {
        // Keep trade desk open with all chosen items intact so user can fix & retry immediately!
        ctTradeOpen = true;
        ctTradeError = L(ctx, 'ส่งข้อเสนอไม่สำเร็จ กรุณาตรวจสอบรายการแล้วกดส่งใหม่อีกครั้ง', '报价发送失败，请检查内容后重试');
        if (btn) btn.disabled = false;
        renderChinatownGame(root, snapshot, ctx);
      }
    });
    root.querySelector('#ct-end-year')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({ type: 'end_year_ready' });
    });
  }

  openModalIfNeeded(game, snapshot, ctx);
}
