// Acquire — Corporate Boardroom Hotel Merger & Stock Table UI

const AQ_CHAIN_ORDER = ['worldwide', 'sackson', 'festival', 'imperial', 'american', 'continental', 'tower'];
const AQ_CHAIN_META = {
  worldwide: { name: 'Worldwide', short: 'W', tier: 1, color: '#b45309' },
  sackson: { name: 'Sackson', short: 'S', tier: 1, color: '#dc2626' },
  festival: { name: 'Festival', short: 'F', tier: 2, color: '#16a34a' },
  imperial: { name: 'Imperial', short: 'I', tier: 2, color: '#ca8a04' },
  american: { name: 'American', short: 'A', tier: 2, color: '#2563eb' },
  continental: { name: 'Continental', short: 'C', tier: 3, color: '#0891b2' },
  tower: { name: 'Tower', short: 'T', tier: 3, color: '#9333ea' },
};
const AQ_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

let aqFeedTab = 'log';
let aqMobTab = 'board';
let aqLastModalKey = null;
let aqBuyDraft = {};
let aqMergerSell = 0;
let aqMergerTrade = 0;
let aqLastPhaseKey = '';
let aqHoverTile = null;

export function resetAcquireUiState() {
  aqFeedTab = 'log';
  aqMobTab = 'board';
  aqLastModalKey = null;
  aqBuyDraft = {};
  aqMergerSell = 0;
  aqMergerTrade = 0;
  aqLastPhaseKey = '';
  aqHoverTile = null;
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function phaseLabel(phase, ctx) {
  const m = {
    place_tile: L(ctx, '1. วางแผ่นพื้นที่', '1. 放置地块'),
    found_chain: L(ctx, 'ก่อตั้งเครือโรงแรมใหม่', '创立新连锁酒店'),
    choose_merger_survivor: L(ctx, 'เลือกเครือที่จะอยู่รอด', '选择保留连锁'),
    choose_merger_order: L(ctx, 'เลือกลำดับควบรวม', '选择兼并顺序'),
    merger_decision: L(ctx, 'จัดการหุ้นควบรวม (ขาย/แลก/เก็บ)', '处理兼并股票（卖/换/留）'),
    buy_stocks: L(ctx, '2. ซื้อหุ้น (สูงสุด 3 หุ้น)', '2. 购买股票（最多3股）'),
    gameover: L(ctx, '🏆 จบเกม Acquire', '🏆 Acquire 结束'),
  };
  return m[phase] || phase;
}

function openGameOverIfNeeded(game, snapshot, ctx, force = false) {
  if (game.phase !== 'gameover') return;
  const key = `aq:gameover:${game.winnerIds?.join(',') || ''}`;
  if (!force && aqLastModalKey === key) return;
  aqLastModalKey = key;

  ctx.openModal(L(ctx, '🏆 จบเกม Acquire!', '🏆 Acquire 终局结算！'), (body, footer) => {
    const standings = game.finalStandings || [];
    const winNames = standings.filter((s) => game.winnerIds?.includes(s.id)).map((s) => s.name).join(', ');
    body.innerHTML = `
      <p style="font-size:1rem;margin-bottom:8px">🎉 ${L(ctx, 'ผู้ชนะ:', '冠军：')} <strong>${ctx.escapeHtml(winNames)}</strong></p>
      <table style="width:100%;border-collapse:collapse;font-size:0.88rem">
        <thead><tr style="border-bottom:2px solid #cbd5e1;text-align:left">
          <th style="padding:6px">${L(ctx, 'ผู้เล่น', '玩家')}</th>
          <th style="padding:6px;text-align:right">${L(ctx, 'ทรัพย์สินสุทธิ (รวมโบนัส+ขายหุ้น)', '最终总资产')}</th>
        </tr></thead>
        <tbody>
          ${standings
            .map((s) => {
              const isW = game.winnerIds?.includes(s.id);
              return `<tr style="${isW ? 'background:rgba(34,197,94,0.2);font-weight:800' : ''}">
                <td style="padding:6px">${isW ? '👑 ' : ''}${ctx.escapeHtml(s.name)}</td>
                <td style="padding:6px;text-align:right;font-weight:900">$${s.cash.toLocaleString()}</td>
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    `;
    if (snapshot.hostId === snapshot.viewerId && snapshot.viewerRole !== 'spectator') {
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

export function renderAcquireGame(root, snapshot, ctx) {
  const game = snapshot?.game;
  if (!root || !game) return;

  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';
  const isMyTurn = !isSpec && game.currentPlayerId === self.id && game.phase !== 'gameover';
  const curPlayer = game.players.find((p) => p.id === game.currentPlayerId);

  const phaseKey = `${game.turnNumber}:${game.phase}:${game.pendingMerger?.currentDefunct || ''}:${game.currentPlayerId || ''}`;
  if (phaseKey !== aqLastPhaseKey) {
    aqLastPhaseKey = phaseKey;
    aqBuyDraft = {};
    aqMergerSell = 0;
    aqMergerTrade = 0;
    aqHoverTile = null;
  }

  const playableMap = new Map();
  if (self?.handDetails) {
    for (const hd of self.handDetails) playableMap.set(hd.id, hd.status);
  }
  const hasPlayable = [...playableMap.values()].some((s) => s !== 'dead' && s !== 'temp_unplayable' && s !== 'occupied');

  const turnText =
    game.phase === 'gameover'
      ? L(ctx, '🏆 จบเกมแล้ว', '🏆 游戏已结束')
      : isMyTurn
        ? `👉 ${L(ctx, 'ตาของคุณ!', '轮到你了！')} ${phaseLabel(game.phase, ctx)}`
        : `${L(ctx, 'กำลังรอ', '等待')} ${curPlayer?.name || ''} — ${phaseLabel(game.phase, ctx)}`;

  const playerCardsHtml = game.players
    .map((p) => {
      const dotColor = ctx.colorHex?.(p.color) || '#64748b';
      const holdChips = AQ_CHAIN_ORDER.filter((c) => p.shares[c] > 0)
        .map((c) => `<span style="padding:1px 5px;border-radius:4px;background:${AQ_CHAIN_META[c].color};color:#fff;font-weight:800">${AQ_CHAIN_META[c].short}${p.shares[c]}</span>`)
        .join(' ');
      return `<div class="aq-player-card ${p.id === game.currentPlayerId ? 'is-turn' : ''} ${p.id === self?.id ? 'is-me' : ''}" data-player-id="${p.id}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
          <span style="display:flex;align-items:center;gap:5px;font-weight:800;font-size:0.86rem"><span style="width:10px;height:10px;border-radius:50%;background:${dotColor};display:inline-block"></span>${ctx.escapeHtml(p.name)}${p.isBot ? ' 🤖' : ''}</span>
          <span class="aq-cash-pill">$${p.cash.toLocaleString()}</span>
        </div>
        <div class="aq-player-meta">
          <span>💼 $${p.netWorth.toLocaleString()}</span>
          <span>🀆 ${p.handCount}</span>
          ${holdChips || ''}
        </div>
      </div>`;
    })
    .join('');

  // 9x12 Grid
  const cellsHtml = [];
  for (let r = 0; r < AQ_ROWS.length; r += 1) {
    for (let c = 1; c <= 12; c += 1) {
      const tid = `${c}${AQ_ROWS[r]}`;
      const occ = game.board[tid];
      const handStatus = playableMap.get(tid);
      if (occ === 'independent') {
        cellsHtml.push(`<div class="aq-cell is-indep">${tid}</div>`);
      } else if (occ && AQ_CHAIN_META[occ]) {
        const m = AQ_CHAIN_META[occ];
        const safe = game.market[occ]?.safe;
        cellsHtml.push(`<div class="aq-cell is-chain ${safe ? 'is-safe' : ''}" style="--aq-bg:${m.color}">${m.short}${safe ? `<span class="aq-cell-badge">🛡</span>` : ''}</div>`);
      } else if (isMyTurn && game.phase === 'place_tile' && handStatus && handStatus !== 'dead' && handStatus !== 'temp_unplayable') {
        cellsHtml.push(`<button type="button" class="aq-cell is-playable ${aqHoverTile === tid ? 'is-hover' : ''}" data-aq-place="${tid}">${tid}</button>`);
      } else if (handStatus === 'dead') {
        cellsHtml.push(`<div class="aq-cell is-dead" title="Dead tile">${tid}</div>`);
      } else {
        cellsHtml.push(`<div class="aq-cell">${tid}</div>`);
      }
    }
  }

  // Action Panel
  let actionHtml = '';
  if (game.phase === 'gameover') {
    actionHtml = `<div class="aq-action-box">
      <div style="font-weight:800;color:#fde68a">🏆 ${L(ctx, 'จบเกม Acquire แล้ว!', 'Acquire 已结束！')}</div>
      <button type="button" class="btn btn-primary" id="aq-inline-open-summary">🏆 ${L(ctx, 'ดูสรุปผลผู้ชนะ', '查看冠军榜')}</button>
    </div>`;
  } else if (isMyTurn && game.phase === 'place_tile') {
    const tilesHtml = (self.handDetails || [])
      .map((hd) => {
        const tag = hd.status === 'found' ? '✨' : hd.status === 'merge' ? '⚔️' : hd.status === 'grow' ? '📈' : hd.status === 'dead' ? '☠️' : hd.status === 'temp_unplayable' ? '⏳' : '';
        const disabled = hd.status === 'dead' || hd.status === 'temp_unplayable';
        return `<button type="button" class="aq-tile-btn is-${hd.status}" data-aq-place="${hd.id}" data-aq-hover="${hd.id}" ${disabled ? 'disabled' : ''}>${hd.id} ${tag}</button>`;
      })
      .join('');
    actionHtml = `<div class="aq-action-box">
      <div style="font-weight:800;color:#fde68a">🧱 ${L(ctx, 'เลือกวางแผ่นพื้นที่ 1 แผ่น (แตะการ์ดหรือกดช่องกะพริบบนกระดาน)', '选择 1 个地块放置（点击手牌或棋盘高亮格）')}</div>
      <div class="aq-hand-row">${tilesHtml}</div>
      ${!hasPlayable ? `<button type="button" class="btn btn-primary" id="aq-skip-place">⏭️ ${L(ctx, 'ไม่มีแผ่นที่วางได้ — ข้ามไปซื้อหุ้น', '无合法地块 — 跳过至买股')}</button>` : ''}
    </div>`;
  } else if (isMyTurn && game.phase === 'found_chain') {
    const inactive = AQ_CHAIN_ORDER.filter((cid) => !game.market[cid].active);
    actionHtml = `<div class="aq-action-box">
      <div style="font-weight:800;color:#fde68a">✨ ${L(ctx, `เลือกเครือโรงแรมที่จะก่อตั้งที่ ${game.pendingFoundTile} (รับหุ้นผู้ก่อตั้งฟรี 1 หุ้น!)`, `选择在 ${game.pendingFoundTile} 创立的连锁酒店（赠 1 创始股！）`)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        ${inactive.map((cid) => `<button type="button" class="btn btn-sm" style="background:${AQ_CHAIN_META[cid].color};color:#fff;border:2px solid #fde68a" data-aq-found="${cid}">${AQ_CHAIN_META[cid].name} (T${AQ_CHAIN_META[cid].tier})</button>`).join('')}
      </div>
    </div>`;
  } else if (isMyTurn && game.phase === 'choose_merger_survivor') {
    const cands = game.pendingMerger?.candidates || [];
    actionHtml = `<div class="aq-action-box">
      <div style="font-weight:800;color:#fde68a">👑 ${L(ctx, 'ขนาดเท่ากัน! เลือกเครือโรงแรมที่จะอยู่รอด (Surviving Chain)', '规模相同！选择保留的连锁酒店')}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        ${cands.map((cid) => `<button type="button" class="btn btn-sm" style="background:${AQ_CHAIN_META[cid].color};color:#fff" data-aq-surv="${cid}">${AQ_CHAIN_META[cid].name} (${game.market[cid].size})</button>`).join('')}
      </div>
    </div>`;
  } else if (isMyTurn && game.phase === 'choose_merger_order') {
    const cands = game.pendingMerger?.orderChoices || [];
    actionHtml = `<div class="aq-action-box">
      <div style="font-weight:800;color:#fde68a">📋 ${L(ctx, 'เครือที่จะถูกควบรวมขนาดเท่ากัน — เลือกเครือที่จะคิดโบนัสก่อน', '被兼并连锁规模相同 — 选择先结算哪一家')}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        ${cands.map((cid) => `<button type="button" class="btn btn-sm" style="background:${AQ_CHAIN_META[cid].color};color:#fff" data-aq-ord="${cid}">${AQ_CHAIN_META[cid].name}</button>`).join('')}
      </div>
    </div>`;
  } else if (isMyTurn && game.phase === 'merger_decision') {
    const pm = game.pendingMerger;
    const defCid = pm.currentDefunct;
    const survCid = pm.survivor;
    const owned = self.shares[defCid] || 0;
    const maxTrade = Math.min(Math.floor(owned / 2), game.market[survCid].bankRemaining);
    if (aqMergerTrade > maxTrade) aqMergerTrade = maxTrade;
    const maxSell = owned - aqMergerTrade * 2;
    if (aqMergerSell > maxSell) aqMergerSell = maxSell;
    const keep = owned - aqMergerSell - aqMergerTrade * 2;
    const gain = aqMergerSell * pm.currentDefunctPrice;
    actionHtml = `<div class="aq-action-box">
      <div style="font-weight:800;color:#fde68a">⚔️ ${L(ctx, 'จัดการหุ้นควบรวม:', '处理兼并股份：')} ${AQ_CHAIN_META[defCid].name} ($${pm.currentDefunctPrice}) → ${AQ_CHAIN_META[survCid].name}</div>
      <div style="font-size:0.82rem">${L(ctx, `คุณถืออยู่ ${owned} หุ้น • หุ้น ${AQ_CHAIN_META[survCid].name} ในธนาคารเหลือ ${game.market[survCid].bankRemaining}`, `持有 ${owned} 股 • 银行剩余 ${AQ_CHAIN_META[survCid].name}: ${game.market[survCid].bankRemaining}`)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center">
        <div>
          <strong>${L(ctx, 'ขาย', '出售')}</strong>:
          <button type="button" class="aq-mini-btn" id="aq-m-sell-dec" ${aqMergerSell <= 0 ? 'disabled' : ''}>−</button>
          <span style="margin:0 6px;font-weight:900">${aqMergerSell} (+$${gain.toLocaleString()})</span>
          <button type="button" class="aq-mini-btn" id="aq-m-sell-inc" ${aqMergerSell >= maxSell ? 'disabled' : ''}>+</button>
        </div>
        <div>
          <strong>${L(ctx, 'แลก 2:1', '2:1 置换')}</strong>:
          <button type="button" class="aq-mini-btn" id="aq-m-trd-dec" ${aqMergerTrade <= 0 ? 'disabled' : ''}>−</button>
          <span style="margin:0 6px;font-weight:900">${aqMergerTrade} (${aqMergerTrade * 2}→${aqMergerTrade})</span>
          <button type="button" class="aq-mini-btn" id="aq-m-trd-inc" ${aqMergerTrade >= maxTrade ? 'disabled' : ''}>+</button>
        </div>
        <div><strong>${L(ctx, 'เก็บไว้:', '保留：')} ${keep}</strong></div>
      </div>
      <button type="button" class="btn btn-primary" id="aq-m-submit">✓ ${L(ctx, 'ยืนยันจัดการหุ้น', '确认处理股份')}</button>
    </div>`;
  } else if (isMyTurn && game.phase === 'buy_stocks') {
    let totalQty = 0;
    let totalCost = 0;
    for (const cid of AQ_CHAIN_ORDER) {
      const q = aqBuyDraft[cid] || 0;
      totalQty += q;
      totalCost += q * (game.market[cid]?.price || 0);
    }
    actionHtml = `<div class="aq-action-box">
      <div style="font-weight:800;color:#fde68a">📈 ${L(ctx, `ซื้อหุ้นได้สูงสุด 3 หุ้น (เลือกแล้ว ${totalQty}/3 • รวม $${totalCost.toLocaleString()} / มี $${self.cash.toLocaleString()})`, `最多买 3 股（已选 ${totalQty}/3 • 共 $${totalCost.toLocaleString()} / 现金 $${self.cash.toLocaleString()}）`)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button type="button" class="btn btn-primary" id="aq-buy-confirm">✓ ${totalQty > 0 ? L(ctx, `ซื้อหุ้น ${totalQty} ใบ ($${totalCost.toLocaleString()})`, `买入 ${totalQty} 股 ($${totalCost.toLocaleString()})`) : L(ctx, 'ผ่าน (ไม่ซื้อหุ้น)', '跳过不买')}</button>
        ${game.canDeclareEnd ? `<button type="button" class="btn btn-secondary" id="aq-declare-end" style="background:#dc2626;color:#fff;border-color:#fde047">🏁 ${L(ctx, 'ซื้อแล้วประกาศจบเกมเลย!', '买入并立刻终局！')}</button>` : ''}
      </div>
    </div>`;
  } else if (!isSpec && self?.hand?.length && game.phase !== 'gameover') {
    actionHtml = `<div class="aq-panel">
      <div style="font-size:0.78rem;color:#cbd5e1;margin-bottom:6px">🀆 ${L(ctx, 'แผ่นพื้นที่ในมือของคุณ:', '你的手牌地块：')}</div>
      <div class="aq-hand-row">${self.hand.map((tid) => `<span class="aq-tile-btn" style="cursor:default;padding:5px 10px;font-size:0.8rem">${tid}</span>`).join('')}</div>
    </div>`;
  }

  // Stock Market Table
  let draftQtyTotal = 0;
  let draftCostTotal = 0;
  for (const cid of AQ_CHAIN_ORDER) {
    draftQtyTotal += aqBuyDraft[cid] || 0;
    draftCostTotal += (aqBuyDraft[cid] || 0) * (game.market[cid]?.price || 0);
  }

  const marketRows = AQ_CHAIN_ORDER.map((cid) => {
    const m = AQ_CHAIN_META[cid];
    const info = game.market[cid];
    const dq = aqBuyDraft[cid] || 0;
    const canInc = isMyTurn && game.phase === 'buy_stocks' && info.active && draftQtyTotal < 3 && dq < info.bankRemaining && draftCostTotal + info.price <= self.cash;
    return `<tr>
      <td><span class="aq-chain-dot" style="background:${m.color}"></span><strong>${m.name}</strong>${info.safe ? ' 🛡️' : ''}</td>
      <td style="text-align:center">${info.size}</td>
      <td style="text-align:right">${info.active ? `$${info.price}` : '—'}</td>
      <td style="text-align:center">${info.bankRemaining}</td>
      <td style="text-align:center">${self?.shares?.[cid] || 0}</td>
      ${isMyTurn && game.phase === 'buy_stocks' ? `<td style="text-align:center">
        <button type="button" class="aq-mini-btn" data-aq-bdec="${cid}" ${dq <= 0 ? 'disabled' : ''}>−</button>
        <strong style="margin:0 4px;color:#fde68a">${dq}</strong>
        <button type="button" class="aq-mini-btn" data-aq-binc="${cid}" ${!canInc ? 'disabled' : ''}>+</button>
      </td>` : `<td style="text-align:right;font-size:0.7rem;color:#cbd5e1">${info.active ? `$${info.majority}/$${info.minority}` : '—'}</td>`}
    </tr>`;
  }).join('');

  const logHtml = (game.log || [])
    .map((l) => `<div class="aq-log-item ${l.kind || 'info'}"><span class="log-yr">T${l.turn}</span>${ctx.escapeHtml(l.text)}</div>`)
    .join('');
  const chatHtml = ctx.renderChatHtml ? ctx.renderChatHtml(snapshot) : '';

  root.innerHTML = `
    <header class="aq-topbar">
      <div class="aq-topbar-left">
        <span class="aq-brand">🏨 Acquire</span>
        <span class="aq-pill">${L(ctx, `ห้อง ${snapshot.code}`, `房间 ${snapshot.code}`)}</span>
        <span class="aq-pill">${L(ctx, `ตาที่ ${game.turnNumber}`, `第 ${game.turnNumber} 回合`)}</span>
        <span class="aq-pill">🀆 ${game.bagCount}</span>
        ${game.canDeclareEnd ? `<span class="aq-pill" style="background:rgba(220,38,38,0.35);border-color:#f87171;color:#fecaca">🏁 ${L(ctx, 'ประกาศจบเกมได้แล้ว!', '可宣布终局！')}</span>` : ''}
        <span class="aq-turn-banner ${isMyTurn ? 'is-mine' : ''}">${turnText}</span>
      </div>
      <div class="aq-topbar-right">
        <button type="button" class="btn btn-sm btn-outline" id="aq-btn-guide">📖 ${L(ctx, 'คู่มือละเอียด', '详细规则')}</button>
        <button type="button" class="btn btn-sm ${ctx.isPracticeCoachEnabled?.() ? 'btn-primary' : 'btn-outline'}" id="aq-btn-coach">🧭 ${L(ctx, 'โค้ช', '教练')}</button>
        ${ctx.renderLangSwitcher ? ctx.renderLangSwitcher() : ''}
        <button type="button" class="btn btn-sm btn-outline" id="aq-btn-sound">${ctx.soundEnabled === false ? '🔇' : '🔊'}</button>
        <button type="button" class="btn btn-sm btn-secondary" id="aq-btn-menu">☰ ${L(ctx, 'เมนู', '菜单')}</button>
      </div>
    </header>
    ${ctx.renderCoachBar ? ctx.renderCoachBar(snapshot) : ''}
    <section class="aq-players-strip">${playerCardsHtml}</section>

    <nav class="aq-mob-tabs">
      <button type="button" class="aq-mob-tab ${aqMobTab === 'board' ? 'active' : ''}" data-aq-mob="board">🗺️ ${L(ctx, 'กระดาน', '棋盘')}</button>
      <button type="button" class="aq-mob-tab ${aqMobTab === 'market' ? 'active' : ''}" data-aq-mob="market">📈 ${L(ctx, 'หุ้น', '股市')}</button>
      <button type="button" class="aq-mob-tab ${aqMobTab === 'log' ? 'active' : ''}" data-aq-mob="log">📜 ${L(ctx, 'บันทึก/แชท', '日志')}</button>
    </nav>

    <main class="aq-main-grid">
      <div class="aq-left-col">
        ${actionHtml}
        <section class="aq-panel ${aqMobTab === 'board' ? '' : 'aq-hide-mob'}">
          <div class="aq-panel-title">
            <span>🗺️ ${L(ctx, 'ผังเมือง Acquire (9×12 • ช่อง 1A–12I • 🛡️ = ปลอดภัย ≥11 ช่อง)', 'Acquire 城市棋盘 (9×12 • 🛡️=安全 ≥11 格)')}</span>
          </div>
          <div class="aq-board-wrap"><div class="aq-board">${cellsHtml.join('')}</div></div>
        </section>
      </div>

      <aside class="aq-left-col">
        <section class="aq-panel ${aqMobTab === 'market' ? '' : 'aq-hide-mob'}">
          <div class="aq-panel-title"><span>📈 ${L(ctx, 'ตลาดหุ้น 7 เครือโรงแรม', '7 大酒店股市行情')}</span></div>
          <table class="aq-market-table">
            <thead><tr>
              <th>${L(ctx, 'เครือ', '连锁')}</th>
              <th style="text-align:center">${L(ctx, 'ขนาด', '规模')}</th>
              <th style="text-align:right">${L(ctx, 'ราคา', '股价')}</th>
              <th style="text-align:center">${L(ctx, 'คลัง', '余股')}</th>
              <th style="text-align:center">${L(ctx, 'ถือ', '持有')}</th>
              <th style="text-align:center">${isMyTurn && game.phase === 'buy_stocks' ? L(ctx, 'ซื้อ', '买') : L(ctx, 'โบนัส 1/2', '奖金 1/2')}</th>
            </tr></thead>
            <tbody>${marketRows}</tbody>
          </table>
        </section>
        <section class="aq-feed-panel ${aqMobTab === 'log' ? '' : 'aq-hide-mob'}">
          <div class="sp-feed-tabs aq-feed-tabs">
            <button type="button" class="aq-feed-tab ${aqFeedTab === 'log' ? 'active' : ''}" data-aq-feed="log">📜 ${L(ctx, 'เหตุการณ์', '日志')}</button>
            <button type="button" class="aq-feed-tab ${aqFeedTab === 'chat' ? 'active' : ''}" data-aq-feed="chat">💬 ${L(ctx, 'แชท', '聊天')}</button>
          </div>
          ${aqFeedTab === 'log' ? `<div class="aq-log-list">${logHtml}</div>` : chatHtml}
        </section>
      </aside>
    </main>
  `;

  root.querySelector('#aq-btn-guide')?.addEventListener('click', () => ctx.openGuide?.('acquire'));
  root.querySelector('#aq-btn-coach')?.addEventListener('click', () => ctx.toggleCoach?.());
  root.querySelector('#aq-btn-sound')?.addEventListener('click', () => { ctx.toggleSound?.(); renderAcquireGame(root, snapshot, ctx); });
  root.querySelector('#aq-btn-menu')?.addEventListener('click', () => ctx.openMenu?.());
  root.querySelector('#aq-inline-open-summary')?.addEventListener('click', () => openGameOverIfNeeded(game, snapshot, ctx, true));
  ctx.bindLangSwitchers?.(root);
  ctx.bindChatForm?.(root, snapshot);

  root.querySelectorAll('[data-aq-feed]').forEach((b) => {
    b.onclick = () => { aqFeedTab = b.getAttribute('data-aq-feed'); renderAcquireGame(root, snapshot, ctx); };
  });
  root.querySelectorAll('[data-aq-mob]').forEach((b) => {
    b.onclick = () => { aqMobTab = b.getAttribute('data-aq-mob'); renderAcquireGame(root, snapshot, ctx); };
  });

  if (isMyTurn && game.phase === 'place_tile') {
    root.querySelectorAll('[data-aq-hover]').forEach((b) => {
      b.onmouseenter = () => { aqHoverTile = b.getAttribute('data-aq-hover'); const cell = root.querySelector(`.aq-cell[data-aq-place="${aqHoverTile}"]`); cell?.classList.add('is-hover'); };
      b.onmouseleave = () => { const cell = root.querySelector(`.aq-cell[data-aq-place="${aqHoverTile}"]`); cell?.classList.remove('is-hover'); aqHoverTile = null; };
    });
    root.querySelectorAll('[data-aq-place]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        await ctx.sendAction({ type: 'place_tile', tileId: b.getAttribute('data-aq-place') });
      };
    });
    root.querySelector('#aq-skip-place')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({ type: 'skip_place_tile' });
    });
  }

  if (isMyTurn && game.phase === 'found_chain') {
    root.querySelectorAll('[data-aq-found]').forEach((b) => {
      b.onclick = async () => { b.disabled = true; await ctx.sendAction({ type: 'found_chain', chainId: b.getAttribute('data-aq-found') }); };
    });
  }
  if (isMyTurn && game.phase === 'choose_merger_survivor') {
    root.querySelectorAll('[data-aq-surv]').forEach((b) => {
      b.onclick = async () => { b.disabled = true; await ctx.sendAction({ type: 'choose_merger_survivor', chainId: b.getAttribute('data-aq-surv') }); };
    });
  }
  if (isMyTurn && game.phase === 'choose_merger_order') {
    root.querySelectorAll('[data-aq-ord]').forEach((b) => {
      b.onclick = async () => { b.disabled = true; await ctx.sendAction({ type: 'choose_merger_order', chainId: b.getAttribute('data-aq-ord') }); };
    });
  }
  if (isMyTurn && game.phase === 'merger_decision') {
    root.querySelector('#aq-m-sell-inc')?.addEventListener('click', () => { aqMergerSell += 1; renderAcquireGame(root, snapshot, ctx); });
    root.querySelector('#aq-m-sell-dec')?.addEventListener('click', () => { aqMergerSell = Math.max(0, aqMergerSell - 1); renderAcquireGame(root, snapshot, ctx); });
    root.querySelector('#aq-m-trd-inc')?.addEventListener('click', () => { aqMergerTrade += 1; aqMergerSell = Math.min(aqMergerSell, (self.shares[game.pendingMerger.currentDefunct] || 0) - aqMergerTrade * 2); renderAcquireGame(root, snapshot, ctx); });
    root.querySelector('#aq-m-trd-dec')?.addEventListener('click', () => { aqMergerTrade = Math.max(0, aqMergerTrade - 1); renderAcquireGame(root, snapshot, ctx); });
    root.querySelector('#aq-m-submit')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({ type: 'resolve_merger_stock', sell: aqMergerSell, tradePairs: aqMergerTrade });
    });
  }
  if (isMyTurn && game.phase === 'buy_stocks') {
    root.querySelectorAll('[data-aq-binc]').forEach((b) => {
      b.onclick = () => { const c = b.getAttribute('data-aq-binc'); aqBuyDraft[c] = (aqBuyDraft[c] || 0) + 1; renderAcquireGame(root, snapshot, ctx); };
    });
    root.querySelectorAll('[data-aq-bdec]').forEach((b) => {
      b.onclick = () => { const c = b.getAttribute('data-aq-bdec'); aqBuyDraft[c] = Math.max(0, (aqBuyDraft[c] || 0) - 1); renderAcquireGame(root, snapshot, ctx); };
    });
    root.querySelector('#aq-buy-confirm')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({ type: 'buy_stocks', purchases: { ...aqBuyDraft }, declareEnd: false });
    });
    root.querySelector('#aq-declare-end')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({ type: 'buy_stocks', purchases: { ...aqBuyDraft }, declareEnd: true });
    });
  }

  openGameOverIfNeeded(game, snapshot, ctx);
}
