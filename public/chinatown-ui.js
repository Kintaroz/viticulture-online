// Chinatown — Interactive 6-Block Street Map & Real-Estate Negotiation UI

const CT_BLOCKS_UI = [
  { id: 'A', label: 'Block A', rows: [4, 4, 4, 4], startId: 1 },
  { id: 'B', label: 'Block B', rows: [4, 4, 3, 3], startId: 17 },
  { id: 'C', label: 'Block C', rows: [4, 4, 3, 3], startId: 31 },
  { id: 'D', label: 'Block D', rows: [4, 4, 3, 3], startId: 45 },
  { id: 'E', label: 'Block E', rows: [4, 4, 3, 3], startId: 59 },
  { id: 'F', label: 'Block F', rows: [4, 3, 3, 3], startId: 73 },
];

const CT_SHOP_META = {
  photo: { icon: '📷', name: 'ถ่ายรูป', zh: '照相', max: 3 },
  jewelry: { icon: '💍', name: 'เพชร', zh: '珠宝', max: 3 },
  tropical_fish: { icon: '🐠', name: 'ปลา', zh: '热带鱼', max: 3 },
  florist: { icon: '💐', name: 'ดอกไม้', zh: '花店', max: 4 },
  tea: { icon: '🍵', name: 'น้ำชา', zh: '茶庄', max: 4 },
  takeout: { icon: '🥡', name: 'กล่อง', zh: '外卖', max: 4 },
  factory: { icon: '🧵', name: 'โรงงาน', zh: '工厂', max: 5 },
  laundry: { icon: '🧺', name: 'ซักรีด', zh: '洗衣', max: 5 },
  antique: { icon: '🏺', name: 'ของเก่า', zh: '古董', max: 5 },
  seafood: { icon: '🦞', name: 'ซีฟู้ด', zh: '海鲜', max: 6 },
  dimsum: { icon: '🥟', name: 'ติ่มซำ', zh: '点心', max: 6 },
  restaurant: { icon: '🏮', name: 'ภัตตาคาร', zh: '酒楼', max: 6 },
};

let ctFeedTab = 'log';
let ctMobTab = 'map';
let ctLastModalKey = null;
let ctPickedDealtLots = [];
let ctSelectedShopId = null;
let ctTradeOpen = false;
let ctTradeToId = '';
let ctGiveCash = 0;
let ctWantCash = 0;
let ctGiveLots = [];
let ctWantLots = [];
let ctGiveShops = [];
let ctWantShops = [];
let ctLastPhaseKey = '';

export function resetChinatownUiState() {
  ctFeedTab = 'log';
  ctMobTab = 'map';
  ctLastModalKey = null;
  ctPickedDealtLots = [];
  ctSelectedShopId = null;
  ctTradeOpen = false;
  ctTradeToId = '';
  ctGiveCash = 0;
  ctWantCash = 0;
  ctGiveLots = [];
  ctWantLots = [];
  ctGiveShops = [];
  ctWantShops = [];
  ctLastPhaseKey = '';
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function shopLabel(type, ctx) {
  const m = CT_SHOP_META[type];
  return m ? `${m.icon} ${L(ctx, m.name, m.zh)}` : type;
}

function openModalIfNeeded(game, snapshot, ctx, force = false) {
  if (game.phase !== 'year_summary' && game.phase !== 'gameover') return;
  const key = `ct:${game.phase}:${game.year}:${game.winnerIds?.join(',') || ''}`;
  if (!force && ctLastModalKey === key) return;
  ctLastModalKey = key;

  const isOver = game.phase === 'gameover';
  const title = isOver
    ? L(ctx, '🏆 จบเกม Chinatown!', '🏆 唐人街 (Chinatown) 终局结算！')
    : L(ctx, `🏮 สรุปรายได้ปีที่ ${game.year}/${game.totalYears}`, `🏮 第 ${game.year}/${game.totalYears} 年收入结算`);

  ctx.openModal(title, (body, footer) => {
    const rows = game.yearSummary?.rows || [];
    const winNames = rows.filter((r) => game.winnerIds?.includes(r.id)).map((r) => r.name).join(', ');
    body.innerHTML = `
      ${isOver ? `<p style="font-size:1rem;margin-bottom:8px">🎉 ${L(ctx, 'ผู้ชนะ:', '冠军：')} <strong>${ctx.escapeHtml(winNames)}</strong></p>` : ''}
      <table style="width:100%;border-collapse:collapse;font-size:0.86rem">
        <thead><tr style="border-bottom:2px solid #cbd5e1;text-align:left">
          <th style="padding:5px">${L(ctx, 'ผู้เล่น', '玩家')}</th>
          <th style="padding:5px;text-align:right">${L(ctx, 'รายได้ปีนี้', '本年收入')}</th>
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
    ctTradeOpen = false;
  }

  const pColor = new Map(game.players.map((p) => [p.id, ctx.colorHex?.(p.color) || '#64748b']));
  const pName = new Map(game.players.map((p) => [p.id, p.name]));

  const isChooseLots = !isSpec && game.phase === 'choose_lots' && !self.lotsChosen;
  const isTradeBuild = !isSpec && game.phase === 'trade_build';
  const myIncoming = !isSpec ? game.pendingTrades.filter((tr) => tr.toId === self.id) : [];
  const myOutgoing = !isSpec ? game.pendingTrades.filter((tr) => tr.fromId === self.id) : [];
  const needAct = isChooseLots || myIncoming.length > 0 || (isTradeBuild && !self.yearReady);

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

  const playerCardsHtml = game.players
    .map((p) => `<div class="ct-player-card ${p.yearReady ? 'is-ready' : ''} ${p.id === self?.id ? 'is-me' : ''}" data-player-id="${p.id}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
        <span style="display:flex;align-items:center;gap:5px;font-weight:800;font-size:0.86rem"><span style="width:10px;height:10px;border-radius:50%;background:${pColor.get(p.id)};display:inline-block"></span>${ctx.escapeHtml(p.name)}${p.isBot ? ' 🤖' : ''}</span>
        <span class="ct-cash-pill">$${p.cash}k</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:0.72rem;color:#fde68a">
        <span>💰 +$${p.annualIncome}k/${L(ctx, 'ปี', '年')}</span>
        <span>📍 ${p.ownedLots.length}</span>
        <span>🏪 ${p.unplacedShops.length}</span>
        ${p.yearReady ? '<span style="color:#4ade80">✓ พร้อม</span>' : ''}
        ${game.phase === 'choose_lots' && p.lotsChosen ? '<span style="color:#4ade80">✓ เลือกแล้ว</span>' : ''}
      </div>
    </div>`)
    .join('');

  // 6-Block Street Map
  const mapHtml = CT_BLOCKS_UI.map((blk) => {
    let lid = blk.startId;
    const rowsHtml = blk.rows
      .map((cols) => {
        const items = [];
        for (let c = 0; c < cols; c += 1) {
          const curId = lid++;
          const ownerId = game.lotOwners[curId];
          const shop = game.lotShops[curId];
          const info = game.lotClusterInfo[curId];
          const isDealt = isChooseLots && self.dealtLots.includes(curId);
          const isPicked = ctPickedDealtLots.includes(curId);
          const canPlaceHere = isTradeBuild && ctSelectedShopId && ownerId === self.id && !shop;
          let cls = 'ct-lot';
          if (isDealt) cls += isPicked ? ' is-dealt-picked' : ' is-dealt';
          else if (ownerId) cls += ' is-owned';
          if (canPlaceHere) cls += ' is-target';
          if (info?.complete) cls += ' is-complete';
          const style = ownerId ? `--lot-owner:${pColor.get(ownerId)}` : '';
          const sm = shop ? CT_SHOP_META[shop.type] : null;
          items.push(`<button type="button" class="${cls}" style="${style}" data-ct-lot="${curId}">
            <span class="ct-lot-num">${curId}</span>
            ${sm ? `<span class="ct-lot-shop">${sm.icon}</span><span class="ct-lot-badge">${info?.size || 1}/${info?.maxSize || sm.max}${info?.complete ? '★' : ''}</span>` : isPicked ? '✓' : ''}
          </button>`);
        }
        return `<div class="ct-block-row">${items.join('')}</div>`;
      })
      .join('');
    return `<div class="ct-block"><div class="ct-block-hdr"><span>${blk.label}</span><span>${blk.startId}–${lid - 1}</span></div><div class="ct-block-rows">${rowsHtml}</div></div>`;
  }).join('');

  // Action Panel
  let actionHtml = '';
  if (game.phase === 'year_summary' && !isSpec) {
    actionHtml = `<div class="ct-action-box">
      <div style="font-weight:800;color:#fde68a">💰 ${L(ctx, `สรุปรายได้ปีที่ ${game.year}/${game.totalYears} เรียบร้อยแล้ว`, `第 ${game.year}/${game.totalYears} 年收入已结算`)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button type="button" class="btn btn-primary" id="ct-inline-next-year">▶ ${L(ctx, 'เริ่มปีถัดไป', '开始下一年')}</button>
        <button type="button" class="btn btn-outline" id="ct-inline-open-summary">📊 ${L(ctx, 'ดูตารางสรุป', '查看统计')}</button>
      </div>
    </div>`;
  } else if (game.phase === 'gameover') {
    actionHtml = `<div class="ct-action-box">
      <div style="font-weight:800;color:#fde68a">🏆 ${L(ctx, 'จบเกม Chinatown แล้ว!', '唐人街 (Chinatown) 已结束！')}</div>
      <button type="button" class="btn btn-primary" id="ct-inline-open-summary">🏆 ${L(ctx, 'ดูสรุปผลผู้ชนะ', '查看冠军榜')}</button>
    </div>`;
  } else if (isChooseLots) {
    const need = Math.min(game.currentKeepCount, self.dealtLots.length);
    actionHtml = `<div class="ct-action-box">
      <div style="font-weight:800;color:#fde68a">📜 ${L(ctx, `เลือกเก็บโฉนดที่ดิน ${need} แปลง (เลือกแล้ว ${ctPickedDealtLots.length}/${need})`, `选择保留 ${need} 块地皮（已选 ${ctPickedDealtLots.length}/${need}）`)}</div>
      <div style="font-size:0.78rem">${L(ctx, 'แตะแปลงที่กะพริบสีทองบนแผนที่ หรือแตะปุ่มด้านล่าง:', '点击地图上虚线高亮的地块或下方按钮：')}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px">
        ${self.dealtLots.map((lid) => `<button type="button" class="btn btn-sm ${ctPickedDealtLots.includes(lid) ? 'btn-primary' : 'btn-outline'}" data-ct-lot="${lid}">#${lid}</button>`).join('')}
      </div>
      <button type="button" class="btn btn-primary" id="ct-confirm-lots" ${ctPickedDealtLots.length === need ? '' : 'disabled'}>✓ ${L(ctx, 'ยืนยันโฉนดที่ดิน', '确认地皮')}</button>
    </div>`;
  } else if (isTradeBuild) {
    const incomingHtml = myIncoming
      .map((tr) => `<div class="ct-trade-card">
        <div>
          <strong>🤝 ${ctx.escapeHtml(pName.get(tr.fromId))}</strong> ${L(ctx, 'เสนอ:', '提议：')}
          ${L(ctx, 'ให้คุณ', '给你')} [$${tr.giveCash}k${tr.giveLotIds.length ? `, #${tr.giveLotIds.join('/#')}` : ''}${tr.giveShopIds.length ? `, ${tr.giveShopIds.length}🏪` : ''}]
          ⇄ ${L(ctx, 'ขอจากคุณ', '向你索要')} [$${tr.wantCash}k${tr.wantLotIds.length ? `, #${tr.wantLotIds.join('/#')}` : ''}${tr.wantShopIds.length ? `, ${tr.wantShopIds.length}🏪` : ''}]
        </div>
        <div style="display:flex;gap:6px">
          <button type="button" class="btn btn-sm btn-primary" data-ct-accept="${tr.id}">✅ ${L(ctx, 'ตกลง', '接受')}</button>
          <button type="button" class="btn btn-sm btn-outline" data-ct-reject="${tr.id}">✖️ ${L(ctx, 'ปฏิเสธ', '拒绝')}</button>
        </div>
      </div>`)
      .join('');

    const outgoingHtml = myOutgoing
      .map((tr) => `<div class="ct-trade-card" style="background:rgba(30,41,59,0.55);border-color:#94a3b8">
        <span>⏳ ${L(ctx, `รอ ${pName.get(tr.toId)} ตอบข้อเสนอของคุณ`, `等待 ${pName.get(tr.toId)} 回复报价`)}</span>
        <button type="button" class="btn btn-sm btn-outline" data-ct-cancel="${tr.id}">↩️ ${L(ctx, 'ยกเลิก', '撤回')}</button>
      </div>`)
      .join('');

    const shopsHtml = self.unplacedShops
      .map((s) => `<button type="button" class="ct-shop-chip ${ctSelectedShopId === s.id ? 'is-selected' : ''}" data-ct-pick-shop="${s.id}">${shopLabel(s.type, ctx)} (${CT_SHOP_META[s.type]?.max})</button>`)
      .join('');

    let tradeBuilderHtml = '';
    if (ctTradeOpen) {
      const others = game.players.filter((p) => p.id !== self.id);
      if (!ctTradeToId || !others.some((o) => o.id === ctTradeToId)) ctTradeToId = others[0]?.id || '';
      const partner = game.players.find((p) => p.id === ctTradeToId);
      tradeBuilderHtml = `<div style="padding:9px;border-radius:10px;background:rgba(15,23,42,0.75);border:1px solid #facc15;display:flex;flex-direction:column;gap:7px;font-size:0.78rem">
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">
          <strong>${L(ctx, 'เจรจากับ:', '交易对象：')}</strong>
          <select id="ct-tr-partner" style="padding:4px 6px;border-radius:6px;background:#1e293b;color:#f8fafc;border:1px solid #facc15">
            ${others.map((o) => `<option value="${o.id}" ${o.id === ctTradeToId ? 'selected' : ''}>${ctx.escapeHtml(o.name)} ($${o.cash}k)</option>`).join('')}
          </select>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px">
          <div>
            <strong>${L(ctx, 'คุณให้:', '你给出：')}</strong>
            <div>${L(ctx, 'เงิน $k:', '现金 $k:')} <input id="ct-give-cash" type="number" min="0" max="${self.cash}" value="${ctGiveCash}" style="width:60px;background:#0f172a;color:#fef3c7;border:1px solid #64748b;border-radius:5px;padding:2px 5px"/></div>
            <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${self.ownedLots.map((lid) => `<button type="button" class="btn btn-sm ${ctGiveLots.includes(lid) ? 'btn-primary' : 'btn-outline'}" data-ct-gl="${lid}">#${lid}</button>`).join('')}</div>
            ${self.unplacedShops.length ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${self.unplacedShops.map((s) => `<button type="button" class="btn btn-sm ${ctGiveShops.includes(s.id) ? 'btn-primary' : 'btn-outline'}" data-ct-gs="${s.id}">${shopLabel(s.type, ctx)}</button>`).join('')}</div>` : ''}
          </div>
          <div>
            <strong>${L(ctx, `ขอจาก ${partner?.name || ''}:`, `向 ${partner?.name || ''} 索要：`)}</strong>
            <div>${L(ctx, 'เงิน $k:', '现金 $k:')} <input id="ct-want-cash" type="number" min="0" max="${partner?.cash || 0}" value="${ctWantCash}" style="width:60px;background:#0f172a;color:#fef3c7;border:1px solid #64748b;border-radius:5px;padding:2px 5px"/></div>
            <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${(partner?.ownedLots || []).map((lid) => `<button type="button" class="btn btn-sm ${ctWantLots.includes(lid) ? 'btn-primary' : 'btn-outline'}" data-ct-wl="${lid}">#${lid}</button>`).join('')}</div>
            ${(partner?.unplacedShops || []).length ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${partner.unplacedShops.map((s) => `<button type="button" class="btn btn-sm ${ctWantShops.includes(s.id) ? 'btn-primary' : 'btn-outline'}" data-ct-ws="${s.id}">${shopLabel(s.type, ctx)}</button>`).join('')}</div>` : ''}
          </div>
        </div>
        <div style="display:flex;gap:6px">
          <button type="button" class="btn btn-sm btn-primary" id="ct-send-trade">📤 ${L(ctx, 'ส่งข้อเสนอ', '发送报价')}</button>
          <button type="button" class="btn btn-sm btn-outline" id="ct-close-trade">✕ ${L(ctx, 'ปิด', '关闭')}</button>
        </div>
      </div>`;
    }

    actionHtml = `<div class="ct-action-box">
      ${incomingHtml}
      ${outgoingHtml}
      <div style="font-weight:800;color:#fde68a">🏪 ${L(ctx, 'ร้านค้าในมือของคุณ (แตะเลือกร้าน → แตะแปลงที่ดินว่างของคุณบนแผนที่):', '你的待建店铺（点击店铺 → 点击己方空地放置）：')}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px">${shopsHtml || `<span style="font-size:0.78rem;color:#cbd5e1">${L(ctx, 'วางร้านค้าครบหมดแล้ว', '所有店铺已放置')}</span>`}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px">
        <button type="button" class="btn btn-sm btn-outline" id="ct-toggle-trade" ${myOutgoing.length > 0 ? 'disabled' : ''}>🤝 ${L(ctx, 'เปิดโต๊ะเจรจาแลกที่ดิน/เงิน', '发起交易谈判')}</button>
        <button type="button" class="btn btn-sm btn-primary" id="ct-end-year">${self.yearReady ? L(ctx, '✓ รอคนอื่นกดพร้อม...', '✓ 等待他人就绪...') : L(ctx, '💰 พร้อมรับรายได้สิ้นปี', '💰 完成本年并准备结算')}</button>
      </div>
      ${tradeBuilderHtml}
    </div>`;
  }

  const logHtml = (game.log || [])
    .map((l) => `<div class="ct-log-item ${l.kind || 'info'}"><span class="log-yr">Y${l.year}</span>${ctx.escapeHtml(l.text)}</div>`)
    .join('');
  const chatHtml = ctx.renderChatHtml ? ctx.renderChatHtml(snapshot) : '';

  root.innerHTML = `
    <header class="ct-topbar">
      <div class="ct-topbar-left">
        <span class="ct-brand">🏮 Chinatown</span>
        <span class="ct-pill">${L(ctx, `ห้อง ${snapshot.code}`, `房间 ${snapshot.code}`)}</span>
        <span class="ct-pill">${L(ctx, `ปีที่ ${game.year}/${game.totalYears}`, `第 ${game.year}/${game.totalYears} 年`)}</span>
        <span class="ct-pill">📜 ${game.lotDeckCount} • 🏪 ${game.shopDeckCount}</span>
        <span class="ct-turn-banner ${needAct ? 'is-mine' : ''}">${turnText}</span>
      </div>
      <div class="ct-topbar-right">
        <button type="button" class="btn btn-sm btn-outline" id="ct-btn-guide">📖 ${L(ctx, 'คู่มือละเอียด', '详细规则')}</button>
        <button type="button" class="btn btn-sm ${ctx.isPracticeCoachEnabled?.() ? 'btn-primary' : 'btn-outline'}" id="ct-btn-coach">🧭 ${L(ctx, 'โค้ช', '教练')}</button>
        ${ctx.renderLangSwitcher ? ctx.renderLangSwitcher() : ''}
        <button type="button" class="btn btn-sm btn-outline" id="ct-btn-sound">${ctx.soundEnabled === false ? '🔇' : '🔊'}</button>
        <button type="button" class="btn btn-sm btn-secondary" id="ct-btn-menu">☰ ${L(ctx, 'เมนู', '菜单')}</button>
      </div>
    </header>
    ${ctx.renderCoachBar ? ctx.renderCoachBar(snapshot) : ''}
    <section class="ct-players-strip">${playerCardsHtml}</section>

    <nav class="ct-mob-tabs">
      <button type="button" class="ct-mob-tab ${ctMobTab === 'map' ? 'active' : ''}" data-ct-mob="map">🗺️ ${L(ctx, 'แผนที่', '地图')}</button>
      <button type="button" class="ct-mob-tab ${ctMobTab === 'action' ? 'active' : ''}" data-ct-mob="action">🤝 ${L(ctx, 'เจรจา/สร้าง', '操作')}</button>
      <button type="button" class="ct-mob-tab ${ctMobTab === 'log' ? 'active' : ''}" data-ct-mob="log">📜 ${L(ctx, 'บันทึก/แชท', '日志')}</button>
    </nav>

    <main class="ct-main-grid">
      <div class="ct-left-col">
        <div class="${ctMobTab === 'log' ? 'ct-hide-mob' : ''}">${actionHtml}</div>
        <section class="ct-panel ${ctMobTab === 'map' ? '' : 'ct-hide-mob'}">
          <div class="ct-panel-title">
            <span>🗺️ ${L(ctx, 'ผังถนนเยาวราช 6 บล็อก (85 แปลง — นับติดกันเฉพาะในบล็อกเดียวกัน!)', '唐人街 6 街区地图 (85 地块 — 仅同街区算相邻！)')}</span>
            <span style="font-size:0.72rem;color:#fde68a">1→10k • 2→20k • 3→40k/50k★ • 4→60k/80k★ • 5→80k/110k★ • 6→140k★</span>
          </div>
          <div class="ct-map-grid">${mapHtml}</div>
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
  `;

  root.querySelector('#ct-btn-guide')?.addEventListener('click', () => ctx.openGuide?.('chinatown'));
  root.querySelector('#ct-btn-coach')?.addEventListener('click', () => ctx.toggleCoach?.());
  root.querySelector('#ct-btn-sound')?.addEventListener('click', () => { ctx.toggleSound?.(); renderChinatownGame(root, snapshot, ctx); });
  root.querySelector('#ct-btn-menu')?.addEventListener('click', () => ctx.openMenu?.());
  root.querySelector('#ct-inline-next-year')?.addEventListener('click', async (ev) => { ev.target.disabled = true; await ctx.sendAction({ type: 'next_year' }); });
  root.querySelector('#ct-inline-open-summary')?.addEventListener('click', () => openModalIfNeeded(game, snapshot, ctx, true));
  ctx.bindLangSwitchers?.(root);
  ctx.bindChatForm?.(root, snapshot);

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
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-ct-lot]').forEach((b) => {
      const lid = Number(b.getAttribute('data-ct-lot'));
      if (ctSelectedShopId && game.lotOwners[lid] === self.id && !game.lotShops[lid]) {
        b.onclick = async () => {
          const sid = ctSelectedShopId;
          ctSelectedShopId = null;
          await ctx.sendAction({ type: 'place_shop', lotId: lid, shopId: sid });
        };
      }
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
      renderChinatownGame(root, snapshot, ctx);
    });
    root.querySelector('#ct-close-trade')?.addEventListener('click', () => {
      ctTradeOpen = false;
      renderChinatownGame(root, snapshot, ctx);
    });
    root.querySelector('#ct-tr-partner')?.addEventListener('change', (ev) => {
      ctTradeToId = ev.target.value;
      ctWantLots = [];
      ctWantShops = [];
      renderChinatownGame(root, snapshot, ctx);
    });
    root.querySelector('#ct-give-cash')?.addEventListener('change', (ev) => { ctGiveCash = Math.max(0, Math.floor(Number(ev.target.value) || 0)); });
    root.querySelector('#ct-want-cash')?.addEventListener('change', (ev) => { ctWantCash = Math.max(0, Math.floor(Number(ev.target.value) || 0)); });
    root.querySelectorAll('[data-ct-gl]').forEach((b) => {
      b.onclick = () => {
        const lid = Number(b.getAttribute('data-ct-gl'));
        ctGiveLots = ctGiveLots.includes(lid) ? ctGiveLots.filter((x) => x !== lid) : [...ctGiveLots, lid];
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-ct-wl]').forEach((b) => {
      b.onclick = () => {
        const lid = Number(b.getAttribute('data-ct-wl'));
        ctWantLots = ctWantLots.includes(lid) ? ctWantLots.filter((x) => x !== lid) : [...ctWantLots, lid];
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-ct-gs]').forEach((b) => {
      b.onclick = () => {
        const sid = b.getAttribute('data-ct-gs');
        ctGiveShops = ctGiveShops.includes(sid) ? ctGiveShops.filter((x) => x !== sid) : [...ctGiveShops, sid];
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-ct-ws]').forEach((b) => {
      b.onclick = () => {
        const sid = b.getAttribute('data-ct-ws');
        ctWantShops = ctWantShops.includes(sid) ? ctWantShops.filter((x) => x !== sid) : [...ctWantShops, sid];
        renderChinatownGame(root, snapshot, ctx);
      };
    });
    root.querySelector('#ct-send-trade')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({
        type: 'propose_trade',
        toId: ctTradeToId,
        giveCash: ctGiveCash,
        giveLotIds: [...ctGiveLots],
        giveShopIds: [...ctGiveShops],
        wantCash: ctWantCash,
        wantLotIds: [...ctWantLots],
        wantShopIds: [...ctWantShops],
      });
      ctTradeOpen = false;
      ctGiveCash = 0;
      ctWantCash = 0;
      ctGiveLots = [];
      ctWantLots = [];
      ctGiveShops = [];
      ctWantShops = [];
    });
    root.querySelector('#ct-end-year')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({ type: 'end_year_ready' });
    });
  }

  openModalIfNeeded(game, snapshot, ctx);
}
