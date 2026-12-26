// Stockpile — Interactive Wall Street Insider Trading Table UI

const SP_COMP_META = {
  amber: { name: 'A-Bank', color: '#d97706', icon: '🏦' },
  blue: { name: 'BlueChip', color: '#2563eb', icon: '💻' },
  crimson: { name: 'Crimson', color: '#dc2626', icon: '🛢️' },
  emerald: { name: 'Emerald', color: '#16a34a', icon: '🚂' },
  purple: { name: 'Royal', color: '#9333ea', icon: '💊' },
  silver: { name: 'Silver', color: '#0891b2', icon: '🚗' },
};
const SP_COMP_ORDER = ['amber', 'blue', 'crimson', 'emerald', 'purple', 'silver'];

const SP_INVESTOR_META = {
  insider: { icon: '🕵️', th: 'เจ้าพ่อวงใน (แอบดูเพิ่ม 1)', zh: '内幕大亨 (多看1项)' },
  baron: { icon: '💰', th: 'เจ้าสัวปันผล (DIV +$1k/หุ้น)', zh: '分红男爵 (DIV+$1k/股)' },
  bargain: { icon: '🏷️', th: 'นักล่าของถูก (ประมูล≥2 ลด$1k)', zh: '抄底猎手 (≥2减$1k)' },
  shark: { icon: '⚡', th: 'พ่อค้าหุ้นไว (ขายหุ้น +$1k)', zh: '快手操盘 (卖股+$1k)' },
  tycoon: { icon: '🎩', th: 'มหาเศรษฐี (เริ่ม $23k)', zh: '现金巨富 (开局$23k)' },
  split_king: { icon: '👑', th: 'ราชาแตกพาร์ (SPLIT +$3k)', zh: '拆股之王 (拆股+$3k)' },
};

let spFeedTab = 'log';
let spMobTab = 'board';
let spLastModalKey = null;
let spSupplyUpId = null;
let spSupplyUpPile = 0;
let spSupplyDownPile = 0;
let spSelectedPile = 0;
let spBidAmount = 0;
let spSellDraft = {};
let spLastPhaseKey = '';
let spActionTarget = 'amber';

export function resetStockpileUiState() {
  spFeedTab = 'log';
  spMobTab = 'board';
  spLastModalKey = null;
  spSupplyUpId = null;
  spSupplyUpPile = 0;
  spSupplyDownPile = 0;
  spSelectedPile = 0;
  spBidAmount = 0;
  spSellDraft = {};
  spLastPhaseKey = '';
  spActionTarget = 'amber';
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function phaseName(phase, ctx) {
  const map = {
    supply: L(ctx, '1. วางการ์ดจัดกอง (Supply)', '1. 放置筹码 (Supply)'),
    demand: L(ctx, '2. ประมูลกองหุ้น (Demand)', '2. 竞拍股堆 (Demand)'),
    action: L(ctx, '3. ใช้การ์ด BOOM/BUST', '3. 使用事件卡 BOOM/BUST'),
    selling: L(ctx, '4. ขายหุ้น (Selling)', '4. 出售股票 (Selling)'),
    round_summary: L(ctx, 'สรุปผลพยากรณ์รอบ', '本轮预测结算'),
    gameover: L(ctx, '🏆 จบเกม Stockpile', '🏆 Stockpile 结束'),
  };
  return map[phase] || phase;
}

function marketCardHtml(c, ctx) {
  if (!c || c.kind === 'hidden') {
    return `<div class="sp-mcard is-hidden"><span>🂠 ${L(ctx, 'การ์ดลับ (คว่ำ)', '暗置卡')}</span><span>?</span></div>`;
  }
  const peekCls = c.placedByMe ? ' is-peek' : '';
  const peekTag = c.placedByMe ? ` <small>👁️${L(ctx, 'คุณวาง', '你放的')}</small>` : '';
  if (c.kind === 'stock') {
    const m = SP_COMP_META[c.companyId] || { name: c.companyId, color: '#475569', icon: '📈' };
    return `<div class="sp-mcard${peekCls}" style="--mc-color:${m.color}"><span>${m.icon} ${m.name}${peekTag}</span><span>${c.faceUp ? '▲' : '🂠'}</span></div>`;
  }
  if (c.kind === 'fee') {
    return `<div class="sp-mcard is-fee${peekCls}"><span>💸 ${L(ctx, 'ค่าธรรมเนียม', '手续费')}${peekTag}</span><span>-$${c.amount}k</span></div>`;
  }
  if (c.kind === 'boom') {
    return `<div class="sp-mcard is-boom${peekCls}"><span>🚀 BOOM${peekTag}</span><span>+2</span></div>`;
  }
  if (c.kind === 'bust') {
    return `<div class="sp-mcard is-bust${peekCls}"><span>💣 BUST${peekTag}</span><span>-2</span></div>`;
  }
  return `<div class="sp-mcard">${ctx.escapeHtml(c.label || '?')}</div>`;
}

function openModalIfNeeded(game, snapshot, ctx, force = false) {
  if (game.phase !== 'round_summary' && game.phase !== 'gameover') return;
  const key = `sp:${game.phase}:${game.round}:${game.winnerIds?.join(',') || ''}`;
  if (!force && spLastModalKey === key) return;
  spLastModalKey = key;

  const isOver = game.phase === 'gameover';
  const title = isOver
    ? L(ctx, '🏆 สรุปผลจบเกม Stockpile!', '🏆 Stockpile 终局结算！')
    : L(ctx, `📊 สรุปผลพยากรณ์รอบที่ ${game.round}/${game.totalRounds}`, `📊 第 ${game.round}/${game.totalRounds} 轮预测结算`);

  ctx.openModal(title, (body, footer) => {
    const sum = game.roundSummary || {};
    const fRows = (sum.forecastResults || [])
      .map((fr) => {
        const m = SP_COMP_META[fr.companyId] || { icon: '', name: fr.companyId };
        const ev = fr.event?.kind === 'split'
          ? ` • 💥 SPLIT! (×2 → $6k)`
          : fr.event?.kind === 'bankrupt'
            ? ` • 💀 BANKRUPT! (→ $5k)`
            : '';
        return `<div style="display:flex;justify-content:space-between;padding:4px 8px;border-radius:6px;background:rgba(15,23,42,0.08);margin-bottom:4px;font-size:0.84rem">
          <span><strong>${m.icon} ${m.name}</strong></span>
          <span><strong>${fr.label}</strong>${ev}</span>
        </div>`;
      })
      .join('');

    const standings = sum.standings || [];
    const winNames = standings.filter((s) => game.winnerIds?.includes(s.id)).map((s) => s.name).join(', ');
    const majHtml = (sum.majorityAwards || []).length
      ? `<div style="margin:8px 0;padding:8px;border-radius:8px;background:rgba(250,204,21,0.16);font-size:0.8rem">
          <strong>🏅 ${L(ctx, 'โบนัสผู้ถือหุ้นใหญ่ (+$10k/บริษัท)', '最大股东奖金 (+$10k/家)')}:</strong><br/>
          ${sum.majorityAwards.map((a) => `${SP_COMP_META[a.companyId]?.icon || ''} ${SP_COMP_META[a.companyId]?.name}: ${a.winners.join(', ')} (+$${a.bonusEach}k)`).join(' • ')}
        </div>`
      : '';

    body.innerHTML = `
      ${isOver ? `<p style="font-size:1rem;margin-bottom:8px">🎉 ${L(ctx, 'ผู้ชนะ:', '冠军：')} <strong>${ctx.escapeHtml(winNames)}</strong></p>` : ''}
      <div style="margin-bottom:8px"><strong>${L(ctx, 'ผลการเปิดข่าวพยากรณ์:', '本轮预测揭晓：')}</strong>${fRows}</div>
      ${majHtml}
      <table style="width:100%;border-collapse:collapse;font-size:0.85rem;margin-top:6px">
        <thead><tr style="border-bottom:2px solid #cbd5e1;text-align:left">
          <th style="padding:5px">${L(ctx, 'ผู้เล่น', '玩家')}</th>
          <th style="padding:5px;text-align:right">${L(ctx, 'เงินสด', '现金')}</th>
          <th style="padding:5px;text-align:right">${L(ctx, 'มูลค่าหุ้น', '股票市值')}</th>
          <th style="padding:5px;text-align:right">${L(ctx, 'ทรัพย์สินสุทธิ', '总资产')}</th>
        </tr></thead>
        <tbody>
          ${standings
            .map((s) => {
              const isW = game.winnerIds?.includes(s.id);
              return `<tr style="${isW ? 'background:rgba(34,197,94,0.2);font-weight:800' : ''}">
                <td style="padding:5px">${isW ? '👑 ' : ''}${ctx.escapeHtml(s.name)}</td>
                <td style="padding:5px;text-align:right">$${s.cash ?? s.cashBeforeLiquidate}k</td>
                <td style="padding:5px;text-align:right">$${s.stockValue}k</td>
                <td style="padding:5px;text-align:right;font-weight:900">$${s.netWorth}k</td>
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    `;

    if (!isOver && snapshot.viewerRole !== 'spectator') {
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      btn.textContent = L(ctx, '▶ เริ่มรอบถัดไป', '▶ 开始下一轮');
      btn.onclick = async () => {
        btn.disabled = true;
        await ctx.sendAction({ type: 'next_round' });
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

export function renderStockpileGame(root, snapshot, ctx) {
  const game = snapshot?.game;
  if (!root || !game) return;

  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';

  const phaseKey = `${game.round}:${game.phase}:${game.demandQueue?.[0] || ''}:${game.sellingQueue?.[0] || ''}`;
  if (phaseKey !== spLastPhaseKey) {
    spLastPhaseKey = phaseKey;
    if (game.phase === 'supply' && self?.supplyHand?.length) {
      spSupplyUpId = self.supplyHand[0].id;
    }
    if (game.phase === 'demand') {
      const openPile = game.piles.find((p) => p.bidderId === null);
      if (openPile) {
        spSelectedPile = openPile.idx;
        spBidAmount = 0;
      } else {
        const other = game.piles.find((p) => p.bidderId !== self?.id);
        spSelectedPile = other ? other.idx : 0;
        spBidAmount = other ? other.bidAmount + 1 : 0;
      }
    }
    if (game.phase === 'selling') {
      spSellDraft = {};
    }
  }

  const isMySupply = !isSpec && game.phase === 'supply' && !self.supplyDone;
  const isMyDemand = !isSpec && game.phase === 'demand' && game.demandQueue[0] === self.id;
  const isMyAction = !isSpec && game.phase === 'action' && game.actionQueue[0] === self.id;
  const isMySell = !isSpec && game.phase === 'selling' && game.sellingQueue[0] === self.id;
  const isMyTurn = isMySupply || isMyDemand || isMyAction || isMySell;

  const activePlayerId =
    game.phase === 'demand'
      ? game.demandQueue[0]
      : game.phase === 'action'
        ? game.actionQueue[0]
        : game.phase === 'selling'
          ? game.sellingQueue[0]
          : game.phase === 'supply'
            ? game.players.find((p) => !p.supplyDone)?.id
            : null;
  const activePlayer = game.players.find((p) => p.id === activePlayerId);

  const turnText =
    game.phase === 'gameover'
      ? L(ctx, '🏆 จบเกมแล้ว', '🏆 游戏已结束')
      : game.phase === 'round_summary'
        ? L(ctx, '📊 รอเริ่มรอบถัดไป', '📊 等待下一轮')
        : isMyTurn
          ? `👉 ${L(ctx, 'ตาของคุณ!', '轮到你了！')} ${phaseName(game.phase, ctx)}`
          : game.phase === 'supply'
            ? L(ctx, '⏳ รอผู้เล่นทุกคนวางการ์ดจัดกอง...', '⏳ 等待全员放置筹码...')
            : `${L(ctx, 'กำลังรอ', '等待')} ${activePlayer?.name || ''} — ${phaseName(game.phase, ctx)}`;

  const playerCardsHtml = game.players
    .map((p) => {
      const inv = p.investorId ? SP_INVESTOR_META[p.investorId] : null;
      const isTurn =
        (game.phase === 'supply' && !p.supplyDone) || p.id === activePlayerId;
      const dotColor = ctx.colorHex?.(p.color) || '#64748b';
      const holdBrief = SP_COMP_ORDER.filter((c) => p.holdings[c] > 0)
        .map((c) => `${SP_COMP_META[c].icon}${p.holdings[c]}`)
        .join(' ');
      return `<div class="sp-player-card ${isTurn ? 'is-turn' : ''} ${p.id === self?.id ? 'is-me' : ''}" data-player-id="${p.id}">
        <div class="sp-player-top">
          <span class="sp-player-name"><span style="width:10px;height:10px;border-radius:50%;background:${dotColor};display:inline-block"></span>${ctx.escapeHtml(p.name)}${p.isBot ? ' 🤖' : ''}</span>
          <span class="sp-cash-pill">$${p.cash}k</span>
        </div>
        <div class="sp-player-meta">
          <span>💼 ${L(ctx, 'สุทธิ', '净值')} <strong>$${p.netWorth}k</strong></span>
          <span>${holdBrief || L(ctx, 'ไม่มีหุ้น', '暂无股票')}</span>
          ${inv ? `<span>${inv.icon}</span>` : ''}
          ${p.actionCardCount > 0 ? `<span>⚡×${p.actionCardCount}</span>` : ''}
        </div>
      </div>`;
    })
    .join('');

  // Insider Intel Box
  let insiderHtml = '';
  if (!isSpec && self) {
    const tips = (self.privateForecasts || [])
      .map((cid) => {
        const f = game.forecasts[cid];
        const m = SP_COMP_META[cid];
        return `<span class="sp-tip-chip">${m.icon} ${m.name}: ${f?.label || '?'}</span>`;
      })
      .join('');
    const inv = self.investorId ? SP_INVESTOR_META[self.investorId] : null;
    insiderHtml = `<div class="sp-insider-box">
      <div>
        <strong style="color:#fde68a">🔒 ${L(ctx, 'ข้อมูลวงในของคุณ (คนอื่นมองไม่เห็น):', '你的内幕情报（他人不可见）：')}</strong>
        ${inv ? `<div style="font-size:0.74rem;color:#fef3c7;margin-top:2px">${inv.icon} ${L(ctx, inv.th, inv.zh)}</div>` : ''}
      </div>
      <div class="sp-insider-chips">${tips || `<span class="sp-tip-chip">${L(ctx, 'ไม่มีข้อมูลลับรอบนี้', '本轮无秘密情报')}</span>`}</div>
    </div>`;
  }

  // Stock Price Track
  const tracksHtml = SP_COMP_ORDER.map((cid) => {
    const m = SP_COMP_META[cid];
    const price = game.prices[cid] || 5;
    const f = game.forecasts[cid];
    let fClass = '';
    let fText = '🔒 ?';
    if (f && !f.hidden) {
      fText = `${f.isPrivate ? '👁️ ' : '📢 '}${f.label}`;
      if (f.isDiv) fClass = 'is-div';
      else if (f.delta > 0) fClass = 'is-up';
      else if (f.delta < 0) fClass = 'is-down';
      if (f.isPrivate) fClass += ' is-private';
    }
    const cells = [];
    cells.push(`<div class="sp-cell is-bankrupt">💀0</div>`);
    for (let v = 1; v <= 10; v += 1) {
      cells.push(`<div class="sp-cell ${v === price ? 'is-active' : ''}">${v}</div>`);
    }
    cells.push(`<div class="sp-cell is-split">💥11</div>`);
    return `<div class="sp-track-row" style="--sp-color:${m.color}">
      <div class="sp-track-label">
        <span>${m.icon} ${m.name}</span>
        <span class="sp-track-sub">$${price}k • ${L(ctx, 'ถือ', '持有')} ${self?.holdings?.[cid] || 0}</span>
      </div>
      <div class="sp-track-cells">${cells.join('')}</div>
      <div class="sp-forecast-badge ${fClass}">${fText}</div>
    </div>`;
  }).join('');

  // Stockpiles Grid
  const pilesHtml = game.piles
    .map((pile) => {
      const bidder = pile.bidderId ? game.players.find((p) => p.id === pile.bidderId) : null;
      const isMine = bidder && bidder.id === self?.id;
      const isSel = isMyDemand && spSelectedPile === pile.idx;
      return `<div class="sp-pile-card ${isMine ? 'is-mine' : ''} ${isSel ? 'is-selected' : ''}" data-sp-pile="${pile.idx}">
        <div class="sp-pile-hdr">
          <span>📦 ${L(ctx, `กองที่ ${pile.idx + 1}`, `第 ${pile.idx + 1} 堆`)}</span>
          <span>${bidder ? `${ctx.escapeHtml(bidder.name)} ($${pile.bidAmount}k)` : L(ctx, 'ยังว่าง ($0k)', '无人出价 ($0k)')}</span>
        </div>
        <div class="sp-pile-cards">
          ${pile.cards.length ? pile.cards.map((c) => marketCardHtml(c, ctx)).join('') : `<div style="font-size:0.74rem;color:#94a3b8">${L(ctx, 'เคลมแล้ว', '已领走')}</div>`}
        </div>
        ${isMyDemand && !isMine ? `<button type="button" class="btn btn-sm ${isSel ? 'btn-primary' : 'btn-outline'}" data-sp-pick-pile="${pile.idx}">${isSel ? L(ctx, '✓ เลือกกองนี้', '✓ 已选此堆') : L(ctx, 'เลือกประมูล', '选择竞拍')}</button>` : ''}
      </div>`;
    })
    .join('');

  // Phase Action Panel
  let actionHtml = '';
  if (game.phase === 'round_summary' && !isSpec) {
    actionHtml = `<div class="sp-action-box">
      <div style="font-weight:800;color:#fde68a">📊 ${L(ctx, `สรุปผลพยากรณ์รอบที่ ${game.round}/${game.totalRounds} เรียบร้อยแล้ว`, `第 ${game.round}/${game.totalRounds} 轮预测已结算`)}</div>
      <div class="sp-row-btns">
        <button type="button" class="btn btn-primary" id="sp-inline-next-round">▶ ${L(ctx, 'เริ่มรอบถัดไป', '开始下一轮')}</button>
        <button type="button" class="btn btn-outline" id="sp-inline-open-summary">📊 ${L(ctx, 'ดูสรุปผลรอบ', '查看结算')}</button>
      </div>
    </div>`;
  } else if (game.phase === 'gameover') {
    actionHtml = `<div class="sp-action-box">
      <div style="font-weight:800;color:#fde68a">🏆 ${L(ctx, 'จบเกม Stockpile แล้ว!', 'Stockpile 已结束！')}</div>
      <div class="sp-row-btns">
        <button type="button" class="btn btn-primary" id="sp-inline-open-summary">🏆 ${L(ctx, 'ดูสรุปผลผู้ชนะ', '查看冠军榜')}</button>
      </div>
    </div>`;
  } else if (isMySupply && self.supplyHand.length === 2) {
    const [c0, c1] = self.supplyHand;
    const upCard = self.supplyHand.find((c) => c.id === spSupplyUpId) || c0;
    const downCard = self.supplyHand.find((c) => c.id !== upCard.id) || c1;
    const pileOpts = game.piles.map((p) => `<option value="${p.idx}">${L(ctx, `กองที่ ${p.idx + 1}`, `第 ${p.idx + 1} 堆`)}</option>`).join('');
    actionHtml = `<div class="sp-action-box">
      <div style="font-weight:800;color:#fde68a">📥 ${L(ctx, 'วางการ์ดจัดกองของคุณ (เลือก 1 ใบหงาย + 1 ใบคว่ำ):', '分配你的 2 张筹码（1 张明置 + 1 张暗置）：')}</div>
      <div class="sp-row-btns">
        <button type="button" class="btn btn-sm btn-outline" id="sp-swap-supply">🔄 ${L(ctx, 'สลับใบหงาย ↔ ใบคว่ำ', '交换明暗牌')}</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px">
        <div>
          <div style="font-size:0.76rem;margin-bottom:4px">📢 ${L(ctx, 'วางหงาย (ทุกคนเห็น):', '明置（全员可见）：')}</div>
          ${marketCardHtml({ ...upCard, faceUp: true }, ctx)}
          <select id="sp-up-pile" style="margin-top:4px;width:100%;padding:5px;border-radius:7px;background:#0f172a;color:#f8fafc;border:1px solid #64748b">${pileOpts}</select>
        </div>
        <div>
          <div style="font-size:0.76rem;margin-bottom:4px">🂠 ${L(ctx, 'วางคว่ำ (ลับ — เฉพาะคุณจำได้):', '暗置（保密）：')}</div>
          ${marketCardHtml({ ...downCard, faceUp: true }, ctx)}
          <select id="sp-down-pile" style="margin-top:4px;width:100%;padding:5px;border-radius:7px;background:#0f172a;color:#f8fafc;border:1px solid #64748b">${pileOpts}</select>
        </div>
      </div>
      <button type="button" class="btn btn-primary" id="sp-submit-supply">✓ ${L(ctx, 'ยืนยันวางการ์ดจัดกอง', '确认放置筹码')}</button>
    </div>`;
  } else if (isMyDemand) {
    const pile = game.piles[spSelectedPile] || game.piles[0];
    const minBid = pile.bidderId === null ? 0 : pile.bidAmount + 1;
    if (spBidAmount < minBid) spBidAmount = minBid;
    if (spBidAmount > self.cash) spBidAmount = self.cash;
    const canBid = pile.bidderId !== self.id && minBid <= self.cash;
    actionHtml = `<div class="sp-action-box">
      <div style="font-weight:800;color:#fde68a">🔨 ${L(ctx, `ประมูลกองที่ ${pile.idx + 1}`, `竞拍第 ${pile.idx + 1} 堆`)} — ${L(ctx, `ขั้นต่ำ $${minBid}k • เงินคุณ $${self.cash}k`, `最低 $${minBid}k • 你的现金 $${self.cash}k`)}</div>
      <div class="sp-row-btns">
        <button type="button" class="sp-mini-btn" data-sp-bid-set="${minBid}">$${minBid}k</button>
        <button type="button" class="sp-mini-btn" data-sp-bid-add="1">+$1k</button>
        <button type="button" class="sp-mini-btn" data-sp-bid-add="2">+$2k</button>
        <button type="button" class="sp-mini-btn" data-sp-bid-add="5">+$5k</button>
        <input id="sp-bid-input" type="number" min="${minBid}" max="${self.cash}" value="${spBidAmount}" style="width:72px;padding:4px 6px;border-radius:7px;background:#0f172a;color:#f8fafc;border:1px solid #facc15;font-weight:800" />
        <button type="button" class="btn btn-primary" id="sp-submit-bid" ${canBid ? '' : 'disabled'}>🔨 ${L(ctx, `ยืนยันประมูล $${spBidAmount}k`, `确认出价 $${spBidAmount}k`)}</button>
      </div>
    </div>`;
  } else if (isMyAction && self.actionCards.length > 0) {
    const card = self.actionCards[0];
    actionHtml = `<div class="sp-action-box">
      <div style="font-weight:800;color:#fde68a">⚡ ${L(ctx, 'เลือกบริษัทที่จะใช้การ์ด', '选择要生效的公司')}: ${card.kind === 'boom' ? '🚀 BOOM (+2)' : '💣 BUST (-2)'}</div>
      <div class="sp-row-btns">
        ${SP_COMP_ORDER.map((cid) => `<button type="button" class="btn btn-sm ${spActionTarget === cid ? 'btn-primary' : 'btn-outline'}" data-sp-act-comp="${cid}">${SP_COMP_META[cid].icon} ${SP_COMP_META[cid].name} ($${game.prices[cid]}k)</button>`).join('')}
      </div>
      <button type="button" class="btn btn-primary" id="sp-submit-action">⚡ ${L(ctx, `ใช้การ์ดกับ ${SP_COMP_META[spActionTarget]?.name}`, `对 ${SP_COMP_META[spActionTarget]?.name} 使用事件卡`)}</button>
    </div>`;
  } else if (isMySell) {
    let totalProceeds = 0;
    for (const cid of SP_COMP_ORDER) totalProceeds += (spSellDraft[cid] || 0) * (game.prices[cid] || 0);
    actionHtml = `<div class="sp-action-box">
      <div style="font-weight:800;color:#fde68a">💵 ${L(ctx, 'ช่วงขายหุ้น — ปรับจำนวนด้านล่างแล้วกดยืนยัน (รับรวม', '出售阶段 — 调整数量后确认（预计入账')} +$${totalProceeds}k${L(ctx, ')', '）')}</div>
      <div class="sp-row-btns">
        <button type="button" class="btn btn-primary" id="sp-submit-sell">✓ ${totalProceeds > 0 ? L(ctx, `ยืนยันขายหุ้น (+$${totalProceeds}k)`, `确认出售 (+$${totalProceeds}k)`) : L(ctx, 'ถือหุ้นทั้งหมด (ไม่ขาย)', '全部持有（不卖）')}</button>
      </div>
    </div>`;
  }

  // Portfolio / Sell Controls
  const holdingsHtml = self
    ? SP_COMP_ORDER.map((cid) => {
        const m = SP_COMP_META[cid];
        const qty = self.holdings[cid] || 0;
        const sellQty = spSellDraft[cid] || 0;
        return `<div class="sp-hold-chip" style="--sp-color:${m.color}">
          <div style="display:flex;justify-content:space-between;font-weight:800"><span>${m.icon} ${m.name}</span><span>×${qty}</span></div>
          <div style="font-size:0.7rem;color:#cbd5e1">$${game.prices[cid]}k/ใบ (${L(ctx, 'มูลค่า', '市值')} $${qty * game.prices[cid]}k)</div>
          ${isMySell && qty > 0 ? `<div class="sp-sell-ctrl">
            <button type="button" class="sp-mini-btn" data-sp-sell-dec="${cid}" ${sellQty <= 0 ? 'disabled' : ''}>−</button>
            <strong style="color:#fde68a">${L(ctx, 'ขาย', '卖')} ${sellQty}</strong>
            <button type="button" class="sp-mini-btn" data-sp-sell-inc="${cid}" ${sellQty >= qty ? 'disabled' : ''}>+</button>
          </div>` : ''}
        </div>`;
      }).join('')
    : '';

  const logHtml = (game.log || [])
    .map((l) => `<div class="sp-log-item ${l.kind || 'info'}"><span class="log-yr">R${l.round}</span>${ctx.escapeHtml(l.text)}</div>`)
    .join('');

  const chatHtml = ctx.renderChatHtml ? ctx.renderChatHtml(snapshot) : '';

  root.innerHTML = `
    <header class="sp-topbar">
      <div class="sp-topbar-left">
        <span class="sp-brand">📈 Stockpile</span>
        <span class="sp-pill">${L(ctx, `ห้อง ${snapshot.code}`, `房间 ${snapshot.code}`)}</span>
        <span class="sp-pill">${L(ctx, `รอบ ${game.round}/${game.totalRounds}`, `第 ${game.round}/${game.totalRounds} 轮`)}</span>
        <span class="sp-pill">🂠 ${game.deckCount}</span>
        <span class="sp-turn-banner ${isMyTurn ? 'is-mine' : ''}">${turnText}</span>
      </div>
      <div class="sp-topbar-right">
        <button type="button" class="btn btn-sm btn-outline" id="sp-btn-guide">📖 ${L(ctx, 'คู่มือละเอียด', '详细规则')}</button>
        <button type="button" class="btn btn-sm ${ctx.isPracticeCoachEnabled?.() ? 'btn-primary' : 'btn-outline'}" id="sp-btn-coach">🧭 ${L(ctx, 'โค้ช', '教练')}</button>
        ${ctx.renderLangSwitcher ? ctx.renderLangSwitcher() : ''}
        <button type="button" class="btn btn-sm btn-outline" id="sp-btn-sound">${ctx.soundEnabled === false ? '🔇' : '🔊'}</button>
        <button type="button" class="btn btn-sm btn-secondary" id="sp-btn-menu">☰ ${L(ctx, 'เมนู', '菜单')}</button>
      </div>
    </header>
    ${ctx.renderCoachBar ? ctx.renderCoachBar(snapshot) : ''}
    <section class="sp-players-strip">${playerCardsHtml}</section>

    <nav class="sp-mob-tabs">
      <button type="button" class="sp-mob-tab ${spMobTab === 'board' ? 'active' : ''}" data-sp-mob="board">📊 ${L(ctx, 'กระดานหุ้น', '行情')}</button>
      <button type="button" class="sp-mob-tab ${spMobTab === 'piles' ? 'active' : ''}" data-sp-mob="piles">📦 ${L(ctx, 'กองประมูล', '竞拍')}</button>
      <button type="button" class="sp-mob-tab ${spMobTab === 'log' ? 'active' : ''}" data-sp-mob="log">📜 ${L(ctx, 'บันทึก/แชท', '日志')}</button>
    </nav>

    <main class="sp-main-grid">
      <div class="sp-left-col">
        ${insiderHtml}
        ${actionHtml}
        <section class="sp-panel ${spMobTab === 'board' ? '' : 'sp-hide-mob'}">
          <div class="sp-panel-title">
            <span>📊 ${L(ctx, 'กระดานราคาหุ้น (ล้มละลาย 0 ← $1–$10 → แตกพาร์ 11+)', '实时股价表（破产 0 ← $1–$10 → 拆股 11+）')}</span>
            <span style="font-size:0.74rem;color:#cbd5e1">${L(ctx, 'โบนัสผู้ถือหุ้นใหญ่ +$10k/บริษัท', '最大股东奖 +$10k/家')}</span>
          </div>
          <div class="sp-tracks">${tracksHtml}</div>
        </section>
        <section class="sp-panel ${spMobTab === 'piles' ? '' : 'sp-hide-mob'}">
          <div class="sp-panel-title"><span>📦 ${L(ctx, `กองหุ้นประมูล (${game.piles.length} กอง)`, `竞拍股堆 (${game.piles.length} 堆)`)}</span></div>
          <div class="sp-piles-grid">${pilesHtml}</div>
        </section>
        ${self ? `<section class="sp-panel ${spMobTab === 'log' ? 'sp-hide-mob' : ''}">
          <div class="sp-panel-title"><span>💼 ${L(ctx, 'พอร์ตหุ้นของคุณ', '你的持仓')} (${L(ctx, 'เงินสด', '现金')} $${self.cash}k • ${L(ctx, 'มูลค่าหุ้น', '市值')} $${self.stockValue}k • ${L(ctx, 'รวม', '总计')} $${self.netWorth}k)</span></div>
          <div class="sp-holdings-grid">${holdingsHtml}</div>
        </section>` : ''}
      </div>

      <aside class="sp-feed-panel ${spMobTab === 'log' ? '' : 'sp-hide-mob'}">
        <div class="sp-feed-tabs">
          <button type="button" class="sp-feed-tab ${spFeedTab === 'log' ? 'active' : ''}" data-sp-feed="log">📜 ${L(ctx, 'เหตุการณ์', '日志')}</button>
          <button type="button" class="sp-feed-tab ${spFeedTab === 'chat' ? 'active' : ''}" data-sp-feed="chat">💬 ${L(ctx, 'แชท', '聊天')}</button>
        </div>
        ${spFeedTab === 'log' ? `<div class="sp-log-list">${logHtml}</div>` : chatHtml}
      </aside>
    </main>
  `;

  // Bind controls
  root.querySelector('#sp-btn-guide')?.addEventListener('click', () => ctx.openGuide?.('stockpile'));
  root.querySelector('#sp-btn-coach')?.addEventListener('click', () => ctx.toggleCoach?.());
  root.querySelector('#sp-btn-sound')?.addEventListener('click', () => { ctx.toggleSound?.(); renderStockpileGame(root, snapshot, ctx); });
  root.querySelector('#sp-btn-menu')?.addEventListener('click', () => ctx.openMenu?.());
  root.querySelector('#sp-inline-next-round')?.addEventListener('click', async (ev) => { ev.target.disabled = true; await ctx.sendAction({ type: 'next_round' }); });
  root.querySelector('#sp-inline-open-summary')?.addEventListener('click', () => openModalIfNeeded(game, snapshot, ctx, true));
  ctx.bindLangSwitchers?.(root);
  ctx.bindChatForm?.(root, snapshot);

  root.querySelectorAll('[data-sp-feed]').forEach((b) => {
    b.onclick = () => {
      spFeedTab = b.getAttribute('data-sp-feed');
      renderStockpileGame(root, snapshot, ctx);
    };
  });
  root.querySelectorAll('[data-sp-mob]').forEach((b) => {
    b.onclick = () => {
      spMobTab = b.getAttribute('data-sp-mob');
      renderStockpileGame(root, snapshot, ctx);
    };
  });

  if (isMySupply) {
    const upSel = root.querySelector('#sp-up-pile');
    const downSel = root.querySelector('#sp-down-pile');
    if (upSel) {
      upSel.value = String(spSupplyUpPile);
      upSel.onchange = () => { spSupplyUpPile = Number(upSel.value); };
    }
    if (downSel) {
      downSel.value = String(spSupplyDownPile);
      downSel.onchange = () => { spSupplyDownPile = Number(downSel.value); };
    }
    root.querySelector('#sp-swap-supply')?.addEventListener('click', () => {
      const other = self.supplyHand.find((c) => c.id !== spSupplyUpId);
      if (other) spSupplyUpId = other.id;
      renderStockpileGame(root, snapshot, ctx);
    });
    root.querySelector('#sp-submit-supply')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      const upCard = self.supplyHand.find((c) => c.id === spSupplyUpId) || self.supplyHand[0];
      const downCard = self.supplyHand.find((c) => c.id !== upCard.id);
      await ctx.sendAction({
        type: 'place_supply',
        faceUpCardId: upCard.id,
        faceUpPileIdx: spSupplyUpPile,
        faceDownCardId: downCard.id,
        faceDownPileIdx: spSupplyDownPile,
      });
    });
  }

  if (isMyDemand) {
    root.querySelectorAll('[data-sp-pick-pile]').forEach((b) => {
      b.onclick = () => {
        spSelectedPile = Number(b.getAttribute('data-sp-pick-pile'));
        const pile = game.piles[spSelectedPile];
        spBidAmount = pile.bidderId === null ? 0 : pile.bidAmount + 1;
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-sp-bid-set]').forEach((b) => {
      b.onclick = () => {
        spBidAmount = Number(b.getAttribute('data-sp-bid-set'));
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-sp-bid-add]').forEach((b) => {
      b.onclick = () => {
        const pile = game.piles[spSelectedPile];
        const minBid = pile.bidderId === null ? 0 : pile.bidAmount + 1;
        spBidAmount = Math.max(minBid, Math.min(self.cash, spBidAmount + Number(b.getAttribute('data-sp-bid-add'))));
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    const bidInp = root.querySelector('#sp-bid-input');
    if (bidInp) {
      bidInp.onchange = () => {
        const pile = game.piles[spSelectedPile];
        const minBid = pile.bidderId === null ? 0 : pile.bidAmount + 1;
        spBidAmount = Math.max(minBid, Math.min(self.cash, Math.floor(Number(bidInp.value) || 0)));
        renderStockpileGame(root, snapshot, ctx);
      };
    }
    root.querySelector('#sp-submit-bid')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({ type: 'place_bid', pileIdx: spSelectedPile, amount: spBidAmount });
    });
  }

  if (isMyAction) {
    root.querySelectorAll('[data-sp-act-comp]').forEach((b) => {
      b.onclick = () => {
        spActionTarget = b.getAttribute('data-sp-act-comp');
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    root.querySelector('#sp-submit-action')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({ type: 'play_action_card', cardId: self.actionCards[0].id, companyId: spActionTarget });
    });
  }

  if (isMySell) {
    root.querySelectorAll('[data-sp-sell-inc]').forEach((b) => {
      b.onclick = () => {
        const cid = b.getAttribute('data-sp-sell-inc');
        spSellDraft[cid] = Math.min(self.holdings[cid] || 0, (spSellDraft[cid] || 0) + 1);
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-sp-sell-dec]').forEach((b) => {
      b.onclick = () => {
        const cid = b.getAttribute('data-sp-sell-dec');
        spSellDraft[cid] = Math.max(0, (spSellDraft[cid] || 0) - 1);
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    root.querySelector('#sp-submit-sell')?.addEventListener('click', async (ev) => {
      ev.target.disabled = true;
      await ctx.sendAction({ type: 'sell_stocks', sells: { ...spSellDraft } });
    });
  }

  openModalIfNeeded(game, snapshot, ctx);
}
