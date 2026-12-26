// Bohnanza — Rustic Bean Farm Trading & Fixed-Order Hand Table UI

const BH_META = {
  blue: { name: 'Blue', th: 'ถั่วฟ้า', zh: '蓝豆', icon: '🫐', copies: 20, color: '#2563eb', bg: '#dbeafe', fg: '#1e3a8a', meter: '4→1 6→2 8→3 10→4' },
  chili: { name: 'Chili', th: 'ถั่วพริก', zh: '红椒豆', icon: '🌶️', copies: 18, color: '#dc2626', bg: '#fee2e2', fg: '#991b1b', meter: '3→1 6→2 8→3 9→4' },
  stink: { name: 'Stink', th: 'ถั่วเหม็น', zh: '臭豆', icon: '🤢', copies: 16, color: '#65a30d', bg: '#ecfccb', fg: '#365314', meter: '3→1 5→2 7→3 8→4' },
  green: { name: 'Green', th: 'ถั่วเขียว', zh: '绿豆', icon: '🫛', copies: 14, color: '#16a34a', bg: '#dcfce7', fg: '#14532d', meter: '3→1 5→2 6→3 7→4' },
  soy: { name: 'Soy', th: 'ถั่วเหลือง', zh: '大豆', icon: '🫘', copies: 12, color: '#ca8a04', bg: '#fef9c3', fg: '#713f12', meter: '2→1 4→2 6→3 7→4' },
  blackeyed: { name: 'Black-Eyed', th: 'ถั่วตาดำ', zh: '黑眼豆', icon: '👁️', copies: 10, color: '#7c3aed', bg: '#ede9fe', fg: '#4c1d95', meter: '2→1 4→2 5→3 6→4' },
  red: { name: 'Red', th: 'ถั่วแดง', zh: '红豆', icon: '🍒', copies: 8, color: '#b91c1c', bg: '#ffe4e6', fg: '#881337', meter: '2→1 3→2 4→3 5→4' },
  garden: { name: 'Garden', th: 'ถั่วสวน', zh: '花园豆', icon: '🌻', copies: 6, color: '#0891b2', bg: '#cffafe', fg: '#164e63', meter: '2→2 3→3' },
};

let bhFeedTab = 'log';
let bhMobTab = 'board';
let bhLastModalKey = null;
let bhSelectedQueueIdx = 0;
let bhTradeOpen = false;
let bhTradeToId = '';
let bhGiveMkt = [];
let bhGiveHand = [];
let bhWantMkt = [];
let bhWantHand = [];
let bhLastPhaseKey = '';

export function resetBohnanzaUiState() {
  bhFeedTab = 'log';
  bhMobTab = 'board';
  bhLastModalKey = null;
  bhSelectedQueueIdx = 0;
  bhTradeOpen = false;
  bhTradeToId = '';
  bhGiveMkt = [];
  bhGiveHand = [];
  bhWantMkt = [];
  bhWantHand = [];
  bhLastPhaseKey = '';
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function beanCardHtml(type, ctx, { orderLabel = '', front = false, selectable = false, selected = false, dataAttr = '' } = {}) {
  const m = BH_META[type] || BH_META.blue;
  const cls = `bh-bean-card${front ? ' is-front' : ''}${selectable ? ' is-selectable' : ''}${selected ? ' is-selected' : ''}`;
  return `<div class="${cls}" style="--bh-bg:${m.bg};--bh-fg:${m.fg};--bh-color:${m.color}" ${dataAttr}>
    ${orderLabel ? `<span class="bh-card-order">${orderLabel}</span>` : ''}
    <span class="bh-bean-icon">${m.icon}</span>
    <span class="bh-bean-name">${L(ctx, m.th, m.zh)}</span>
    <span class="bh-bean-count">${m.copies} ${L(ctx, 'ใบ', '张')}</span>
    <div class="bh-bean-meter">${m.meter.split(' ').map((x) => `<span>${x}</span>`).join('')}</div>
  </div>`;
}

function openGameOverIfNeeded(game, snapshot, ctx, force = false) {
  if (game.phase !== 'gameover') return;
  const key = `bh:gameover:${game.winnerIds?.join(',') || ''}`;
  if (!force && bhLastModalKey === key) return;
  bhLastModalKey = key;

  ctx.openModal(L(ctx, '🏆 จบเกม Bohnanza!', '🏆 种豆得豆 (Bohnanza) 终局结算！'), (body, footer) => {
    const standings = game.finalStandings || [];
    const winNames = standings.filter((s) => game.winnerIds?.includes(s.id)).map((s) => s.name).join(', ');
    body.innerHTML = `
      <p style="font-size:1rem;margin-bottom:8px">🎉 ${L(ctx, 'ผู้ชนะ:', '冠军：')} <strong>${ctx.escapeHtml(winNames)}</strong></p>
      <table style="width:100%;border-collapse:collapse;font-size:0.88rem">
        <thead><tr style="border-bottom:2px solid #cbd5e1;text-align:left">
          <th style="padding:6px">${L(ctx, 'ผู้เล่น', '玩家')}</th>
          <th style="padding:6px;text-align:center">${L(ctx, 'ไพ่เหลือในมือ', '手牌数')}</th>
          <th style="padding:6px;text-align:right">${L(ctx, 'เหรียญทอง', '金币')}</th>
        </tr></thead>
        <tbody>
          ${standings
            .map((s) => {
              const isW = game.winnerIds?.includes(s.id);
              return `<tr style="${isW ? 'background:rgba(34,197,94,0.2);font-weight:800' : ''}">
                <td style="padding:6px">${isW ? '👑 ' : ''}${ctx.escapeHtml(s.name)}</td>
                <td style="padding:6px;text-align:center">${s.handCount}</td>
                <td style="padding:6px;text-align:right;font-weight:900">${s.coins} 🪙</td>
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

export function renderBohnanzaGame(root, snapshot, ctx) {
  const game = snapshot?.game;
  if (!root || !game) return;

  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';
  const active = game.players.find((p) => p.id === game.activePlayerId);
  const isActive = !isSpec && game.activePlayerId === self.id;

  const phaseKey = `${game.turnNumber}:${game.phase}`;
  if (phaseKey !== bhLastPhaseKey) {
    bhLastPhaseKey = phaseKey;
    bhSelectedQueueIdx = 0;
    bhTradeOpen = false;
    bhGiveMkt = [];
    bhGiveHand = [];
    bhWantMkt = [];
    bhWantHand = [];
  }

  const pColor = new Map(game.players.map((p) => [p.id, ctx.colorHex?.(p.color) || '#64748b']));
  const pName = new Map(game.players.map((p) => [p.id, p.name]));

  const myIncoming = !isSpec ? game.pendingTrades.filter((tr) => tr.toId === self.id) : [];
  const myOutgoing = !isSpec ? game.pendingTrades.filter((tr) => tr.fromId === self.id) : [];
  const isPlantHand = isActive && game.phase === 'plant_hand';
  const isTrade = !isSpec && game.phase === 'trade_donate';
  const isPlantQueued = !isSpec && game.phase === 'plant_traded' && self.plantingQueue.length > 0;
  const isMyTurn = isPlantHand || isPlantQueued || myIncoming.length > 0 || (isActive && isTrade);

  const phaseText = {
    plant_hand: L(ctx, '1. ปลูกไพ่หน้าสุด (1–2 ใบ)', '1. 种植手牌首张（1–2 张）'),
    trade_donate: L(ctx, '2. เปิดตลาด & เจรจา/แจกฟรี', '2. 集市交易与赠送'),
    plant_traded: L(ctx, '3. ปลูกถั่วที่ได้รับทั้งหมด', '3. 种植全部获赠/交易豆'),
    gameover: L(ctx, '🏆 จบเกม Bohnanza', '🏆 游戏已结束'),
  }[game.phase] || game.phase;

  const turnText =
    game.phase === 'gameover'
      ? phaseText
      : isMyTurn
        ? `👉 ${L(ctx, 'ตาของคุณ!', '轮到你了！')} ${phaseText}`
        : `${L(ctx, 'ตาของ', '当前回合')} ${active?.name || ''} — ${phaseText}`;

  const playerCardsHtml = game.players
    .map((p) => {
      const fBrief = p.fields
        .map((f) => (f.beanType ? `${BH_META[f.beanType].icon}×${f.count}` : '🟫'))
        .join(' ');
      return `<div class="bh-player-card ${p.id === game.activePlayerId ? 'is-turn' : ''} ${p.id === self?.id ? 'is-me' : ''}" data-player-id="${p.id}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
          <span style="display:flex;align-items:center;gap:5px;font-weight:800;font-size:0.86rem"><span style="width:10px;height:10px;border-radius:50%;background:${pColor.get(p.id)};display:inline-block"></span>${ctx.escapeHtml(p.name)}${p.isBot ? ' 🤖' : ''}</span>
          <span class="bh-coin-pill">${p.coins} 🪙</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:0.74rem;color:#ecfccb">
          <span>${fBrief}</span>
          <span>🂠${p.handCount}</span>
          ${p.plantingQueue.length > 0 ? `<span style="color:#fde047">⏳คิว ${p.plantingQueue.length}</span>` : ''}
        </div>
      </div>`;
    })
    .join('');

  // Market + Trade / Action Box
  let actionHtml = '';
  const marketHtml = game.market.length
    ? `<div style="display:flex;flex-wrap:wrap;gap:9px">${game.market
        .map((c, idx) => beanCardHtml(c.type, ctx, { orderLabel: `${L(ctx, 'ตลาด', '集市')} #${idx + 1}` }))
        .join('')}</div>`
    : `<div style="font-size:0.8rem;color:#cbd5e1">${L(ctx, 'ไม่มีการ์ดในตลาดกลางตอนนี้', '当前集市无牌')}</div>`;

  if (game.phase === 'gameover') {
    actionHtml = `<div class="bh-action-box">
      <div style="font-weight:800;color:#fde047">🏆 ${L(ctx, 'จบเกม Bohnanza แล้ว!', '种豆得豆 (Bohnanza) 已结束！')}</div>
      <button type="button" class="btn btn-primary" id="bh-inline-open-summary">🏆 ${L(ctx, 'ดูสรุปผลผู้ชนะ', '查看冠军榜')}</button>
    </div>`;
  } else if (isPlantHand) {
    const mustFirst = game.plantedFromHandCount === 0;
    actionHtml = `<div class="bh-action-box">
      <div style="font-weight:800;color:#fde047">🌱 ${mustFirst
        ? L(ctx, 'บังคับปลูกไพ่หน้าสุด 1 ใบ (กดปุ่มปลูกที่แปลงด้านล่าง!)', '必须先种下最左侧第 1 张牌（点击下方田地！）')
        : L(ctx, 'จะปลูกใบหน้าสุดเพิ่มอีก 1 ใบ หรือจบช่วงปลูกเลย?', '再种第 2 张手牌，或直接进入交易阶段？')}</div>
      ${!mustFirst ? `<button type="button" class="btn btn-primary" id="bh-finish-plant">➡️ ${L(ctx, 'จบช่วงปลูก — เปิดตลาด 2 ใบ', '结束种植 — 翻开 2 张集市牌')}</button>` : ''}
    </div>`;
  } else if (isTrade) {
    const incomingHtml = myIncoming
      .map((tr) => `<div class="bh-trade-card">
        <div>
          <strong>🤝 ${ctx.escapeHtml(pName.get(tr.fromId))}</strong>:
          ${L(ctx, 'ให้คุณ', '给你')} [${tr.givePreview.map((x) => `${BH_META[x].icon}${L(ctx, BH_META[x].th, BH_META[x].zh)}`).join('+') || '-'}]
          ⇄ ${L(ctx, 'ขอ', '要')} [${tr.wantPreview.map((x) => `${BH_META[x].icon}${L(ctx, BH_META[x].th, BH_META[x].zh)}`).join('+') || L(ctx, 'ฟรี!', '免费赠送！')}]
        </div>
        <div style="display:flex;gap:6px">
          <button type="button" class="btn btn-sm btn-primary" data-bh-accept="${tr.id}">✅ ${L(ctx, 'ตกลง', '接受')}</button>
          <button type="button" class="btn btn-sm btn-outline" data-bh-reject="${tr.id}">✖️ ${L(ctx, 'ปฏิเสธ', '拒绝')}</button>
        </div>
      </div>`)
      .join('');

    const outgoingHtml = myOutgoing
      .map((tr) => `<div class="bh-trade-card" style="background:rgba(30,41,59,0.55);border-color:#94a3b8">
        <span>⏳ ${L(ctx, `รอ ${pName.get(tr.toId)} ตอบข้อเสนอ`, `等待 ${pName.get(tr.toId)} 回复`)}</span>
        <button type="button" class="btn btn-sm btn-outline" data-bh-cancel="${tr.id}">↩️ ${L(ctx, 'ยกเลิก', '撤回')}</button>
      </div>`)
      .join('');

    let composerHtml = '';
    if (bhTradeOpen) {
      const others = isActive ? game.players.filter((p) => p.id !== self.id) : [active].filter(Boolean);
      if (!bhTradeToId || !others.some((o) => o.id === bhTradeToId)) bhTradeToId = others[0]?.id || '';
      composerHtml = `<div style="padding:9px;border-radius:10px;background:rgba(15,23,42,0.78);border:1px solid #facc15;display:flex;flex-direction:column;gap:7px;font-size:0.78rem">
        <div style="display:flex;gap:6px;align-items:center">
          <strong>${L(ctx, 'แลกกับ:', '交易对象：')}</strong>
          <select id="bh-tr-partner" style="padding:4px;border-radius:6px;background:#1e293b;color:#f8fafc;border:1px solid #facc15">
            ${others.map((o) => `<option value="${o.id}" ${o.id === bhTradeToId ? 'selected' : ''}>${ctx.escapeHtml(o.name)}</option>`).join('')}
          </select>
        </div>
        ${isActive && game.market.length ? `<div><strong>${L(ctx, 'ให้จากตลาดกลาง:', '给出集市牌：')}</strong> ${game.market.map((c, i) => `<button type="button" class="btn btn-sm ${bhGiveMkt.includes(i) ? 'btn-primary' : 'btn-outline'}" data-bh-gm="${i}">${BH_META[c.type].icon}${L(ctx, BH_META[c.type].th, BH_META[c.type].zh)}</button>`).join(' ')}</div>` : ''}
        <div><strong>${L(ctx, 'ให้จากมือคุณ:', '给出手牌：')}</strong> ${self.hand.map((c, i) => `<button type="button" class="btn btn-sm ${bhGiveHand.includes(i) ? 'btn-primary' : 'btn-outline'}" data-bh-gh="${i}">#${i + 1} ${BH_META[c.type].icon}</button>`).join(' ')}</div>
        ${!isActive && game.market.length ? `<div><strong>${L(ctx, 'ขอจากตลาดกลาง:', '索要集市牌：')}</strong> ${game.market.map((c, i) => `<button type="button" class="btn btn-sm ${bhWantMkt.includes(i) ? 'btn-primary' : 'btn-outline'}" data-bh-wm="${i}">${BH_META[c.type].icon}${L(ctx, BH_META[c.type].th, BH_META[c.type].zh)}</button>`).join(' ')}</div>` : ''}
        ${!isActive ? `<div style="font-size:0.72rem;color:#fde68a">💡 ${L(ctx, 'ผู้เล่นที่ไม่ใช่เจ้าของตาสามารถเลือกให้ไพ่ในมือ (หรือขอไพ่จากตลาดกลาง) เพื่อเจรจากับเจ้าของตาได้', '非回合玩家可提供手牌交换，或向回合玩家索要集市牌')}</div>` : ''}
        <div style="display:flex;gap:6px">
          <button type="button" class="btn btn-sm btn-primary" id="bh-send-trade">📤 ${L(ctx, 'ส่งข้อเสนอ (ไม่ขอคืน = แจกฟรี!)', '发送报价（不索要=赠送！）')}</button>
          <button type="button" class="btn btn-sm btn-outline" id="bh-close-trade">✕ ${L(ctx, 'ปิด', '关闭')}</button>
        </div>
      </div>`;
    }

    actionHtml = `<div class="bh-action-box">
      ${incomingHtml}
      ${outgoingHtml}
      <div style="font-weight:800;color:#fde047">🛒 ${L(ctx, 'ตลาดกลาง (เปิด 2 ใบ — เลือกแลกเปลี่ยนหรือแจกฟรีเข้าคิวปลูก!)', '中央集市（翻开 2 张 — 交易/赠送直接进入种植队列！）')}</div>
      ${marketHtml}
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px">
        <button type="button" class="btn btn-sm btn-outline" id="bh-toggle-trade" ${myOutgoing.length > 0 ? 'disabled' : ''}>🤝 ${L(ctx, 'เสนอแลก / ให้ฟรี', '发起交易 / 赠送')}</button>
        ${isActive ? `<button type="button" class="btn btn-sm btn-primary" id="bh-end-trade">➡️ ${L(ctx, 'จบช่วงเจรจา (ปลูกที่เหลือ)', '结束交易（种植剩余豆）')}</button>` : ''}
      </div>
      ${composerHtml}
    </div>`;
  } else if (isPlantQueued) {
    if (bhSelectedQueueIdx >= self.plantingQueue.length) bhSelectedQueueIdx = 0;
    actionHtml = `<div class="bh-action-box">
      <div style="font-weight:800;color:#fde047">🌿 ${L(ctx, 'คิวถั่วที่ต้องปลูกทั้งหมด — เลือกถั่วด้านล่างแล้วกดปุ่มปลูกที่แปลง:', '待种植队列 — 点选一张豆牌后点击田地种植：')}</div>
      <div style="display:flex;flex-wrap:wrap;gap:9px;padding-top:8px">
        ${self.plantingQueue
          .map((c, idx) => beanCardHtml(c.type, ctx, { orderLabel: L(ctx, `คิว #${idx + 1}`, `队列 #${idx + 1}`), selectable: true, selected: idx === bhSelectedQueueIdx, dataAttr: `data-bh-q="${idx}"` }))
          .join('')}
      </div>
    </div>`;
  } else if (game.market.length) {
    actionHtml = `<div class="bh-panel"><div class="bh-panel-title"><span>🛒 ${L(ctx, 'ตลาดกลาง', '中央集市')}</span></div>${marketHtml}</div>`;
  }

  // Own Bean Fields
  let fieldsHtml = '';
  if (self) {
    const activeCardToPlant = isPlantHand
      ? self.hand[0]
      : isPlantQueued
        ? self.plantingQueue[bhSelectedQueueIdx]
        : null;
    fieldsHtml = `<section class="bh-panel">
      <div class="bh-panel-title">
        <span>🟫 ${L(ctx, `แปลงปลูกถั่วของคุณ (${self.fields.length}/3 แปลง)`, `你的豆田 (${self.fields.length}/3 块)`)}</span>
        ${self.fields.length < 3 ? `<button type="button" class="btn btn-sm btn-primary" id="bh-buy-field" ${self.coins < 3 ? 'disabled' : ''}>➕ ${L(ctx, 'ซื้อแปลงที่ 3 (3🪙)', '买第 3 块田 (3🪙)')}</button>` : ''}
      </div>
      <div class="bh-fields-grid">
        ${self.fields
          .map((f, idx) => {
            const canPlantHere = Boolean(activeCardToPlant && (f.count === 0 || f.beanType === activeCardToPlant.type));
            const m = f.beanType ? BH_META[f.beanType] : null;
            return `<div class="bh-field-plot ${canPlantHere ? 'can-plant' : ''}">
              <div style="font-size:0.74rem;color:#fde68a;font-weight:800">${L(ctx, `แปลงที่ ${idx + 1}`, `田地 #${idx + 1}`)}</div>
              ${m ? `${beanCardHtml(f.beanType, ctx, { orderLabel: `×${f.count} ${L(ctx, 'ต้น', '株')} • ${f.currentPayout}🪙` })}` : `<div style="color:#a8a29e;font-size:0.8rem">${L(ctx, 'แปลงว่าง พร้อมปลูก', '空田可种')}</div>`}
              <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">
                ${canPlantHere ? `<button type="button" class="btn btn-sm btn-primary" data-bh-plant="${idx}">🌱 ${L(ctx, 'ปลูกที่นี่', '种在这里')}</button>` : ''}
                ${f.count > 0 ? `<button type="button" class="btn btn-sm btn-outline" data-bh-harvest="${idx}" ${f.canHarvest ? '' : 'disabled title="Bean Protection"'}>🌾 ${f.canHarvest ? `+${f.currentPayout}🪙` : '🔒 คุ้มครอง'}</button>` : ''}
              </div>
            </div>`;
          })
          .join('')}
      </div>
    </section>`;
  }

  // Fixed-order Hand Strip
  const handHtml = self
    ? `<section class="bh-panel">
      <div class="bh-panel-title">
        <span>🂠 ${L(ctx, 'มือของคุณ — 🔒 ห้ามสลับลำดับไพ่ในมือ! (ปลูกจากซ้ายไปขวา)', '你的手牌 — 🔒 严禁重排！（从左至右依次种）')}</span>
        <span style="font-size:0.72rem;color:#ecfccb">${L(ctx, 'จั่วใหม่จะต่อท้ายด้านขวาเสมอ', '新摸的牌始终加在最右端')}</span>
      </div>
      <div class="bh-hand-strip">
        ${self.hand.length
          ? self.hand
              .map((c, idx) =>
                beanCardHtml(c.type, ctx, {
                  orderLabel: idx === 0 ? L(ctx, '1st บังคับปลูก →', '1st 必种 →') : `${idx + 1}th`,
                  front: idx === 0,
                })
              )
              .join('')
          : `<span style="font-size:0.8rem;color:#cbd5e1">${L(ctx, 'ไม่มีไพ่ในมือ', '手牌已空')}</span>`}
      </div>
    </section>`
    : '';

  const logHtml = (game.log || [])
    .map((l) => `<div class="bh-log-item ${l.kind || 'info'}"><span class="log-yr">T${l.turn}</span>${ctx.escapeHtml(l.text)}</div>`)
    .join('');
  const chatHtml = ctx.renderChatHtml ? ctx.renderChatHtml(snapshot) : '';

  root.innerHTML = `
    <header class="bh-topbar">
      <div class="bh-topbar-left">
        <span class="bh-brand">🫘 Bohnanza</span>
        <span class="bh-pill">${L(ctx, `ห้อง ${snapshot.code}`, `房间 ${snapshot.code}`)}</span>
        <span class="bh-pill">🂠 ${game.deckCount} • ${L(ctx, `กองรอบ ${game.deckPasses + 1}/${game.maxDeckPasses}`, `牌堆轮 ${game.deckPasses + 1}/${game.maxDeckPasses}`)}</span>
        <span class="bh-turn-banner ${isMyTurn ? 'is-mine' : ''}">${turnText}</span>
      </div>
      <div class="bh-topbar-right">
        <button type="button" class="btn btn-sm btn-outline" id="bh-btn-guide">📖 ${L(ctx, 'คู่มือละเอียด', '详细规则')}</button>
        <button type="button" class="btn btn-sm ${ctx.isPracticeCoachEnabled?.() ? 'btn-primary' : 'btn-outline'}" id="bh-btn-coach">🧭 ${L(ctx, 'โค้ช', '教练')}</button>
        ${ctx.renderLangSwitcher ? ctx.renderLangSwitcher() : ''}
        <button type="button" class="btn btn-sm btn-outline" id="bh-btn-sound">${ctx.soundEnabled === false ? '🔇' : '🔊'}</button>
        <button type="button" class="btn btn-sm btn-secondary" id="bh-btn-menu">☰ ${L(ctx, 'เมนู', '菜单')}</button>
      </div>
    </header>
    ${ctx.renderCoachBar ? ctx.renderCoachBar(snapshot) : ''}
    <section class="bh-players-strip">${playerCardsHtml}</section>

    <nav class="bh-mob-tabs">
      <button type="button" class="bh-mob-tab ${bhMobTab === 'board' ? 'active' : ''}" data-bh-mob="board">🟫 ${L(ctx, 'ไร่ถั่ว', '豆田')}</button>
      <button type="button" class="bh-mob-tab ${bhMobTab === 'hand' ? 'active' : ''}" data-bh-mob="hand">🂠 ${L(ctx, 'ไพ่ในมือ', '手牌')}</button>
      <button type="button" class="bh-mob-tab ${bhMobTab === 'log' ? 'active' : ''}" data-bh-mob="log">📜 ${L(ctx, 'บันทึก/แชท', '日志')}</button>
    </nav>

    <main class="bh-main-grid">
      <div class="bh-left-col">
        <div class="${bhMobTab === 'log' ? 'bh-hide-mob' : ''}">${actionHtml}</div>
        <div class="${bhMobTab === 'board' ? '' : 'bh-hide-mob'}">${fieldsHtml}</div>
        <div class="${bhMobTab === 'hand' || bhMobTab === 'board' ? '' : 'bh-hide-mob'}">${handHtml}</div>
      </div>
      <aside class="bh-feed-panel ${bhMobTab === 'log' ? '' : 'bh-hide-mob'}">
        <div class="bh-feed-tabs">
          <button type="button" class="bh-feed-tab ${bhFeedTab === 'log' ? 'active' : ''}" data-bh-feed="log">📜 ${L(ctx, 'เหตุการณ์', '日志')}</button>
          <button type="button" class="bh-feed-tab ${bhFeedTab === 'chat' ? 'active' : ''}" data-bh-feed="chat">💬 ${L(ctx, 'แชท', '聊天')}</button>
        </div>
        ${bhFeedTab === 'log' ? `<div class="bh-log-list">${logHtml}</div>` : chatHtml}
      </aside>
    </main>
  `;

  root.querySelector('#bh-btn-guide')?.addEventListener('click', () => ctx.openGuide?.('bohnanza'));
  root.querySelector('#bh-btn-coach')?.addEventListener('click', () => ctx.toggleCoach?.());
  root.querySelector('#bh-btn-sound')?.addEventListener('click', () => { ctx.toggleSound?.(); renderBohnanzaGame(root, snapshot, ctx); });
  root.querySelector('#bh-btn-menu')?.addEventListener('click', () => ctx.openMenu?.());
  root.querySelector('#bh-inline-open-summary')?.addEventListener('click', () => openGameOverIfNeeded(game, snapshot, ctx, true));
  ctx.bindLangSwitchers?.(root);
  ctx.bindChatForm?.(root, snapshot);

  root.querySelectorAll('[data-bh-feed]').forEach((b) => {
    b.onclick = () => { bhFeedTab = b.getAttribute('data-bh-feed'); renderBohnanzaGame(root, snapshot, ctx); };
  });
  root.querySelectorAll('[data-bh-mob]').forEach((b) => {
    b.onclick = () => { bhMobTab = b.getAttribute('data-bh-mob'); renderBohnanzaGame(root, snapshot, ctx); };
  });

  root.querySelector('#bh-buy-field')?.addEventListener('click', async (ev) => {
    ev.target.disabled = true;
    await ctx.sendAction({ type: 'buy_third_field' });
  });
  root.querySelectorAll('[data-bh-harvest]').forEach((b) => {
    b.onclick = async () => { b.disabled = true; await ctx.sendAction({ type: 'harvest_field', fieldIdx: Number(b.getAttribute('data-bh-harvest')) }); };
  });
  root.querySelectorAll('[data-bh-q]').forEach((b) => {
    b.onclick = () => { bhSelectedQueueIdx = Number(b.getAttribute('data-bh-q')); renderBohnanzaGame(root, snapshot, ctx); };
  });
  root.querySelectorAll('[data-bh-plant]').forEach((b) => {
    b.onclick = async () => {
      b.disabled = true;
      const fi = Number(b.getAttribute('data-bh-plant'));
      if (isPlantHand) await ctx.sendAction({ type: 'plant_from_hand', fieldIdx: fi });
      else if (isPlantQueued) await ctx.sendAction({ type: 'plant_queued', queueIdx: bhSelectedQueueIdx, fieldIdx: fi });
    };
  });
  root.querySelector('#bh-finish-plant')?.addEventListener('click', async (ev) => {
    ev.target.disabled = true;
    await ctx.sendAction({ type: 'finish_planting' });
  });

  if (isTrade) {
    root.querySelectorAll('[data-bh-accept]').forEach((b) => {
      b.onclick = async () => { b.disabled = true; await ctx.sendAction({ type: 'respond_trade', tradeId: b.getAttribute('data-bh-accept'), accept: true }); };
    });
    root.querySelectorAll('[data-bh-reject]').forEach((b) => {
      b.onclick = async () => { b.disabled = true; await ctx.sendAction({ type: 'respond_trade', tradeId: b.getAttribute('data-bh-reject'), accept: false }); };
    });
    root.querySelectorAll('[data-bh-cancel]').forEach((b) => {
      b.onclick = async () => { b.disabled = true; await ctx.sendAction({ type: 'cancel_trade', tradeId: b.getAttribute('data-bh-cancel') }); };
    });
    root.querySelector('#bh-toggle-trade')?.addEventListener('click', () => { bhTradeOpen = !bhTradeOpen; renderBohnanzaGame(root, snapshot, ctx); });
    root.querySelector('#bh-close-trade')?.addEventListener('click', () => { bhTradeOpen = false; renderBohnanzaGame(root, snapshot, ctx); });
    root.querySelector('#bh-tr-partner')?.addEventListener('change', (ev) => { bhTradeToId = ev.target.value; renderBohnanzaGame(root, snapshot, ctx); });
    const toggleIdx = (arr, v) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
    root.querySelectorAll('[data-bh-gm]').forEach((b) => { b.onclick = () => { bhGiveMkt = toggleIdx(bhGiveMkt, Number(b.getAttribute('data-bh-gm'))); renderBohnanzaGame(root, snapshot, ctx); }; });
    root.querySelectorAll('[data-bh-gh]').forEach((b) => { b.onclick = () => { bhGiveHand = toggleIdx(bhGiveHand, Number(b.getAttribute('data-bh-gh'))); renderBohnanzaGame(root, snapshot, ctx); }; });
    root.querySelectorAll('[data-bh-wm]').forEach((b) => { b.onclick = () => { bhWantMkt = toggleIdx(bhWantMkt, Number(b.getAttribute('data-bh-wm'))); renderBohnanzaGame(root, snapshot, ctx); }; });
    root.querySelector('#bh-send-trade')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({
        type: 'propose_trade',
        toId: bhTradeToId,
        giveMarketIndices: [...bhGiveMkt],
        giveHandIndices: [...bhGiveHand],
        wantMarketIndices: [...bhWantMkt],
        wantHandIndices: [...bhWantHand],
      });
      bhTradeOpen = false;
      bhGiveMkt = [];
      bhGiveHand = [];
      bhWantMkt = [];
      bhWantHand = [];
    });
    root.querySelector('#bh-end-trade')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({ type: 'end_trading' });
    });
  }

  openGameOverIfNeeded(game, snapshot, ctx);
}
