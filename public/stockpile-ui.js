// Stockpile — Authentic Wall Street Tabletop UI with Drag & Drop Supply, Insider Pop-up & Spotlight Coach

const SP_COMP_META = {
  amber: {
    name: 'A-Bank',
    color: '#b45309',
    stripBg: '#f6dfad',
    icon: '🏦',
    img: '/assets/sp-card-amber.svg',
  },
  blue: {
    name: 'BlueChip',
    color: '#1d4ed8',
    stripBg: '#cfe6fa',
    icon: '💻',
    img: '/assets/sp-card-blue.svg',
  },
  crimson: {
    name: 'Crimson',
    color: '#b91c1c',
    stripBg: '#f8cbc2',
    icon: '🛢️',
    img: '/assets/sp-card-crimson.svg',
  },
  emerald: {
    name: 'Emerald',
    color: '#15803d',
    stripBg: '#cdeed7',
    icon: '🚂',
    img: '/assets/sp-card-emerald.svg',
  },
  purple: {
    name: 'Royal',
    color: '#7e22ce',
    stripBg: '#e2d2f0',
    icon: '💊',
    img: '/assets/sp-card-purple.svg',
  },
  silver: {
    name: 'Silver',
    color: '#0e7490',
    stripBg: '#d8e4ec',
    icon: '🚗',
    img: '/assets/sp-card-silver.svg',
  },
};
const SP_COMP_ORDER = ['amber', 'blue', 'crimson', 'emerald', 'purple', 'silver'];

const SP_SPECIAL_ART = {
  boom: '/assets/sp-card-boom.svg',
  bust: '/assets/sp-card-bust.svg',
  fee: '/assets/sp-card-fee.svg',
  back: '/assets/sp-card-back.svg',
};

const SP_INVESTOR_META = {
  insider: {
    icon: '🕵️',
    img: '/assets/sp-inv-insider.svg',
    th: 'เจ้าพ่อวงใน (แอบดูเพิ่ม 1)',
    zh: '内幕大亨 (多看1项)',
  },
  baron: {
    icon: '💰',
    img: '/assets/sp-inv-baron.svg',
    th: 'เจ้าสัวปันผล (DIV +$1k/หุ้น)',
    zh: '分红男爵 (DIV+$1k/股)',
  },
  bargain: {
    icon: '🏷️',
    img: '/assets/sp-inv-bargain.svg',
    th: 'นักล่าของถูก (ประมูล≥2 ลด$1k)',
    zh: '抄底猎手 (≥2减$1k)',
  },
  shark: {
    icon: '⚡',
    img: '/assets/sp-inv-shark.svg',
    th: 'พ่อค้าหุ้นไว (ขายหุ้น +$1k)',
    zh: '快手操盘 (卖股+$1k)',
  },
  tycoon: {
    icon: '🎩',
    img: '/assets/sp-inv-tycoon.svg',
    th: 'มหาเศรษฐี (เริ่ม $23k)',
    zh: '现金巨富 (开局$23k)',
  },
  split_king: {
    icon: '👑',
    img: '/assets/sp-inv-split_king.svg',
    th: 'ราชาแตกพาร์ (SPLIT +$3k)',
    zh: '拆股之王 (拆股+$3k)',
  },
};

let spFeedTab = 'log';
let spMobTab = 'piles';
let spLastModalKey = null;
let spLastPhaseKey = '';

// Phase 1 (Supply) drag & drop + independent face-up/face-down assignment keyed by card ID
let spSupplyFaceUpId = null;
let spSupplyPileByCard = {};
let spSelectedCardId = null;
let spDragCardId = null;

// Insider Intel round-start pop-up
let spLastIntelPopupKey = '';
let spIntelPopupOpen = false;
let spIntelAnimateOnce = false;
let spIntelPopupTimer = null;

// Phase 2 (Demand) per-pile custom bid toggle
let spCustomBidPile = null;
let spCustomBidAmt = 0;

// Phase 4 (Selling) draft
let spSellDraft = {};

export function resetStockpileUiState() {
  spFeedTab = 'log';
  spMobTab = 'piles';
  spLastModalKey = null;
  spLastPhaseKey = '';
  spSupplyFaceUpId = null;
  spSupplyPileByCard = {};
  spSelectedCardId = null;
  spDragCardId = null;
  spLastIntelPopupKey = '';
  spIntelPopupOpen = false;
  spIntelAnimateOnce = false;
  clearTimeout(spIntelPopupTimer);
  spIntelPopupTimer = null;
  spCustomBidPile = null;
  spCustomBidAmt = 0;
  spSellDraft = {};
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function phaseName(phase, ctx) {
  const map = {
    supply: L(ctx, '1. วางการ์ดจัดกอง', '1. 放置筹码'),
    demand: L(ctx, '2. ประมูลกองหุ้น', '2. 竞拍股堆'),
    action: L(ctx, '3. ใช้การ์ด BOOM/BUST', '3. 使用事件卡'),
    selling: L(ctx, '4. ขายหุ้นทำกำไร', '4. 出售股票'),
    round_summary: L(ctx, '5. สรุปผลพยากรณ์', '5. 预测结算'),
    gameover: L(ctx, '🏆 จบเกม Stockpile', '🏆 游戏结束'),
  };
  return map[phase] || phase;
}

function estimatePileVisibleInfo(game, pile, self) {
  let visibleVal = 0;
  let unknownCount = 0;
  for (const c of pile.cards || []) {
    if (!c || c.kind === 'hidden') {
      unknownCount += 1;
      continue;
    }
    if (c.kind === 'stock') {
      const f = game.forecasts?.[c.companyId];
      const cur = game.prices[c.companyId] || 5;
      if (f && !f.hidden) {
        if (f.isDiv) {
          visibleVal += cur + 2 + (game.investorPowers && self?.investorId === 'baron' ? 1 : 0);
        } else {
          const nxt = cur + (f.delta || 0);
          visibleVal += nxt > 10 ? 12 : nxt < 1 ? 0 : nxt;
        }
      } else {
        visibleVal += cur;
      }
    } else if (c.kind === 'fee') {
      visibleVal -= c.amount || 1;
    } else if (c.kind === 'boom') {
      visibleVal += 3;
    } else if (c.kind === 'bust') {
      visibleVal += 2;
    }
  }
  return { visibleVal, unknownCount };
}

function describeCardMeta(c, ctx) {
  if (!c || c.kind === 'hidden') {
    return {
      title: L(ctx, 'การ์ดคว่ำ (ลับ)', '暗置牌'),
      icon: '🂠',
      val: '?',
      color: '#475569',
      art: SP_SPECIAL_ART.back,
      kindCls: ' is-hidden',
    };
  }
  if (c.kind === 'stock') {
    const m = SP_COMP_META[c.companyId] || { name: c.companyId, color: '#475569', icon: '📈', img: SP_SPECIAL_ART.back };
    return {
      title: m.name,
      icon: m.icon,
      val: c.faceUp ? '▲' : '🂠',
      color: m.color,
      art: m.img,
      kindCls: '',
    };
  }
  if (c.kind === 'fee') {
    return {
      title: L(ctx, 'ค่าธรรมเนียม', '手续费'),
      icon: '💸',
      val: `-$${c.amount}k`,
      color: '#dc2626',
      art: SP_SPECIAL_ART.fee,
      kindCls: ' is-fee',
    };
  }
  if (c.kind === 'boom') {
    return {
      title: 'BOOM!',
      icon: '🚀',
      val: '+2',
      color: '#16a34a',
      art: SP_SPECIAL_ART.boom,
      kindCls: ' is-boom',
    };
  }
  if (c.kind === 'bust') {
    return {
      title: 'BUST!',
      icon: '💣',
      val: '-2',
      color: '#b91c1c',
      art: SP_SPECIAL_ART.bust,
      kindCls: ' is-bust',
    };
  }
  return {
    title: ctx.escapeHtml(c.label || '?'),
    icon: '🃏',
    val: '•',
    color: '#475569',
    art: SP_SPECIAL_ART.back,
    kindCls: '',
  };
}

// Hand Showcase Card (illustrated) vs Compact Pile Chip (logo + emoji + name)
function marketCardHtml(c, ctx, extraOpts = {}) {
  const { stagedRole = null, size = 'pile' } = extraOpts;
  const info = describeCardMeta(c, ctx);

  if (size === 'hand') {
    const logoHtml = c?.kind === 'stock'
      ? `<img class="sp-chip-logo is-hand-logo" src="${info.art}" alt="" draggable="false" />`
      : `<span class="sp-chip-emoji is-hand-emoji">${info.icon}</span>`;
    return `<div class="sp-mcard sp-pile-chip is-hand-chip${info.kindCls}" style="--mc-color:${info.color}">
      <span class="sp-chip-left">
        ${logoHtml}
        <span class="sp-chip-name">${c?.kind === 'stock' ? `${info.icon} ${info.title}` : info.title}</span>
      </span>
      <span class="sp-chip-right"><span class="sp-chip-val">${info.val}</span></span>
    </div>`;
  }

  // Compact sleek card chip inside the 3 Stockpiles (logo + emoji + name, zero giant card clutter)
  if (!c || c.kind === 'hidden') {
    return `<div class="sp-mcard sp-pile-chip is-hidden">
      <span class="sp-chip-left"><span class="sp-chip-emoji">🂠</span><span class="sp-chip-name">${info.title}</span></span>
      <span class="sp-chip-right">?</span>
    </div>`;
  }

  const peekCls = c.placedByMe ? ' is-peek' : '';
  const stagedCls = stagedRole ? ' is-preview' : '';
  const logoHtml = c.kind === 'stock'
    ? `<img class="sp-chip-logo" src="${info.art}" alt="" draggable="false" />`
    : `<span class="sp-chip-emoji">${info.icon}</span>`;
  const peekBadge = c.placedByMe && !stagedRole ? `<span class="sp-chip-peek">👁️ ${L(ctx, 'คุณวาง', '你放的')}</span>` : '';
  const stagedToggle = stagedRole
    ? `<button type="button" class="sp-role-flip-mini ${stagedRole === 'up' ? 'is-up' : 'is-down'}" data-sp-toggle-role="${c.id}" title="${L(ctx, 'แตะเพื่อสลับ หงาย/คว่ำ', '点击切换 明置/暗置')}">${stagedRole === 'up' ? L(ctx, '📢 หงาย', '📢 明') : L(ctx, '🂠 คว่ำ', '🂠 暗')}</button>`
    : '';
  const removeBtn = stagedRole
    ? `<button type="button" class="sp-unstage-btn" data-sp-unstage="${c.id}" title="${L(ctx, 'เอาออก', '撤回')}">✕</button>`
    : '';

  return `<div class="sp-mcard sp-pile-chip${info.kindCls}${peekCls}${stagedCls}" style="--mc-color:${info.color}" ${stagedRole ? `draggable="true" data-sp-drag-card="${c.id}"` : ''}>
    <span class="sp-chip-left">
      ${logoHtml}
      <span class="sp-chip-name">${c.kind === 'stock' ? `${info.icon} ${info.title}` : info.title}</span>
      ${peekBadge}
    </span>
    <span class="sp-chip-right">
      ${stagedToggle}
      <span class="sp-chip-val">${c.kind === 'stock' ? info.val : info.val}</span>
      ${removeBtn}
    </span>
  </div>`;
}

function renderLedgerHeader(game, ctx) {
  const total = game.totalRounds || 6;
  const cells = [];
  for (let r = 1; r <= total; r += 1) {
    const cls = r < game.round ? 'is-past' : r === game.round ? 'is-now' : 'is-future';
    cells.push(`<div class="sp-cal-cell ${cls}" title="${L(ctx, `รอบที่ ${r}`, `第 ${r} 轮`)}"><span>R${r}</span></div>`);
  }
  return `<div class="sp-ledger-bar">
    <div class="sp-cal-wrap">
      <span class="sp-cal-title">🗓️ ${L(ctx, 'ปฏิทินรอบตลาด', '交易周期')}</span>
      <div class="sp-cal-grid">${cells.join('')}</div>
    </div>
    <div class="sp-ledger-pen" aria-hidden="true">
      <svg viewBox="0 0 180 26" width="146" height="22">
        <defs>
          <linearGradient id="spPenBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f8fafc"/>
            <stop offset="45%" stop-color="#94a3b8"/>
            <stop offset="100%" stop-color="#334155"/>
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="21" rx="78" ry="3" fill="#0f172a" opacity="0.18"/>
        <polygon points="8,13 28,9 28,17" fill="#d97706" stroke="#78350f" stroke-width="1"/>
        <rect x="28" y="8" width="128" height="10" rx="5" fill="url(#spPenBody)" stroke="#1e293b" stroke-width="1.2"/>
        <rect x="76" y="8" width="5" height="10" fill="#fbbf24"/>
        <path d="M104 8 L148 5 L146 9 Z" fill="#eab308" stroke="#78350f" stroke-width="0.8"/>
      </svg>
    </div>
    <div class="sp-ledger-forecast-hdr">
      <span>📈 FINANCIAL FORECAST</span>
    </div>
  </div>`;
}

function buildQuickBids(minBid, maxCash, isOccupied) {
  if (minBid > maxCash) return [];
  const raw = isOccupied ? [minBid, minBid + 1, minBid + 2, minBid + 4] : [0, 1, 2, 4];
  const unique = [];
  for (const amt of raw) {
    if (amt >= minBid && amt <= maxCash && !unique.includes(amt)) unique.push(amt);
  }
  return unique.slice(0, 4);
}

function renderPhaseStepper(phase, ctx) {
  const steps = [
    ['supply', L(ctx, '1. จัดกอง', '1. 放牌')],
    ['demand', L(ctx, '2. ประมูล', '2. 竞拍')],
    ['action', L(ctx, '3. ข่าวด่วน', '3. 事件')],
    ['selling', L(ctx, '4. ขายหุ้น', '4. 卖股')],
    ['round_summary', L(ctx, '5. เปิดข่าว', '5. 结算')],
  ];
  const curIdx = steps.findIndex(([k]) => k === phase);
  return `<div class="sp-stepper">${steps
    .map(([k, lbl], idx) => {
      const cls = phase === 'gameover' || idx < curIdx ? 'done' : idx === curIdx ? 'active' : '';
      return `<span class="sp-step-pill ${cls}">${lbl}</span>`;
    })
    .join('<span class="sp-step-sep">›</span>')}</div>`;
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

function getCoachSpotlight(game, self, { isMySupply, isMyDemand, isMyAction, isMySell, bothStaged }, ctx) {
  if (!ctx.isPracticeCoachEnabled?.()) return { target: null, text: '' };
  if (isMySupply) {
    if (!bothStaged) {
      return {
        target: 'supply-area',
        text: L(
          ctx,
          'ขั้นที่ 1 จัดกอง: ลากการ์ดทั้ง 2 ใบไปวางลงในกองที่ต้องการ (หรือกดเลือกการ์ดแล้วกดกอง) และเลือกให้ 1 ใบหงาย / 1 ใบคว่ำได้เลยครับ',
          '第 1 步放置筹码：将两张牌拖入或点选放入心仪股堆，并用下方按钮切换 1 张明置 / 1 张暗置。'
        ),
      };
    }
    return {
      target: 'supply-submit',
      text: L(
        ctx,
        'วางครบ 2 ใบแล้ว! ยังกดสลับหงาย/คว่ำหรือลากย้ายกองได้ หรือกดปุ่มยืนยันวางการ์ดทั้ง 2 ใบเพื่อไปขั้นตอนถัดไปครับ',
        '两张牌已放好！可随时切换明暗或拖拽调整，确认后点击提交按钮。'
      ),
    };
  }
  if (isMyDemand) {
    return {
      target: 'demand-piles',
      text: L(
        ctx,
        'ขั้นที่ 2 ประมูลกองหุ้น: กดปุ่มราคาบนเครื่องคิดเลขของกองหุ้นที่ต้องการ 1 กอง (กองว่างเริ่มที่ $0k กองที่มีคนนำต้องประมูลมากกว่า)',
        '第 2 步竞拍：点击任意一个股堆计算器上的价格按钮即可出价（空堆 $0k 起拍，已有领先者需加价）。'
      ),
    };
  }
  if (isMyAction) {
    return {
      target: 'action-board',
      text: L(
        ctx,
        'ขั้นที่ 3 ข่าวด่วน: คุณมีการ์ด BOOM (+2) หรือ BUST (-2) — กดเลือกที่แถวบริษัทใดก็ได้บนกระดานราคาหุ้นเพื่อปรับราคาทันทีครับ',
        '第 3 步事件卡：点击下方股价表中的任意公司行，立即使其股价变动 ±2 格。'
      ),
    };
  }
  if (isMySell) {
    return {
      target: 'selling-box',
      text: L(
        ctx,
        'ขั้นที่ 4 ขายหุ้น: เลือกจำนวนหุ้นที่ต้องการขายตามราคาปัจจุบัน (หรือกดยืนยันเพื่อถือต่อทั้งหมด) จากนั้นระบบจะเปิดข่าวพยากรณ์ครับ',
        '第 4 步出售：按当前股价调整想卖出的股票数量（也可全部保留不卖），点击确认进入结算。'
      ),
    };
  }
  if (game.phase === 'round_summary') {
    return {
      target: 'summary-box',
      text: L(
        ctx,
        'ขั้นที่ 5 สรุปรอบ: ข่าวพยากรณ์เปิดครบแล้ว ตรวจดูราคาหุ้นใหม่และทรัพย์สิน แล้วกดปุ่มเริ่มรอบถัดไปได้เลยครับ',
        '第 5 步结算：预测结果已揭晓，查看最新股价后点击进入下一轮。'
      ),
    };
  }
  return {
    target: 'waiting',
    text: L(
      ctx,
      'ตอนนี้กำลังรอผู้เล่นอื่นทำรายการอยู่ครับ ระหว่างนี้สามารถดูราคาหุ้นและข้อมูลวงในของคุณด้านบนได้',
      '当前正在等待其他玩家操作，您可以先查看上方股价与秘密情报。'
    ),
  };
}

export function renderStockpileGame(root, snapshot, ctx) {
  const game = snapshot?.game;
  if (!root || !game) return;

  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';

  const phaseKey = `${game.round}:${game.phase}:${game.demandQueue?.[0] || ''}:${game.actionQueue?.[0] || ''}:${game.sellingQueue?.[0] || ''}`;
  if (phaseKey !== spLastPhaseKey) {
    spLastPhaseKey = phaseKey;
    spCustomBidPile = null;
    if (game.phase === 'supply') {
      spSupplyFaceUpId = self?.supplyHand?.[0]?.id || null;
      spSupplyPileByCard = {};
      spSelectedCardId = self?.supplyHand?.[0]?.id || null;
      spDragCardId = null;
      spMobTab = 'piles';
    } else if (game.phase === 'demand') {
      spMobTab = 'piles';
    } else if (game.phase === 'action' || game.phase === 'selling') {
      spSellDraft = {};
      spMobTab = 'board';
    }
  }

  // Trigger round-start Insider Intel Pop-up once per round (flicker-free)
  const intelKey = `${snapshot.code}:${game.round}`;
  if (!isSpec && self && (self.privateForecasts?.length || 0) > 0 && game.phase !== 'gameover' && spLastIntelPopupKey !== intelKey) {
    spLastIntelPopupKey = intelKey;
    spIntelPopupOpen = true;
    spIntelAnimateOnce = true;
    clearTimeout(spIntelPopupTimer);
    spIntelPopupTimer = setTimeout(() => {
      spIntelPopupOpen = false;
      spIntelAnimateOnce = false;
      root.querySelector('#sp-intel-backdrop')?.remove();
    }, 5500);
  }

  const isMySupply = !isSpec && game.phase === 'supply' && !self.supplyDone && (self.supplyHand?.length || 0) === 2;
  const isMyDemand = !isSpec && game.phase === 'demand' && game.demandQueue[0] === self.id;
  const isMyAction = !isSpec && game.phase === 'action' && game.actionQueue[0] === self.id && (self.actionCards?.length || 0) > 0;
  const isMySell = !isSpec && game.phase === 'selling' && game.sellingQueue[0] === self.id;
  const isMyTurn = isMySupply || isMyDemand || isMyAction || isMySell;

  // Ensure card IDs stay valid during Supply
  let handCards = isMySupply ? self.supplyHand : [];
  if (isMySupply) {
    if (!handCards.some((c) => c.id === spSupplyFaceUpId)) {
      spSupplyFaceUpId = handCards[0].id;
    }
    if (!handCards.some((c) => c.id === spSelectedCardId)) {
      spSelectedCardId = handCards[0].id;
    }
  }
  const c0 = handCards[0];
  const c1 = handCards[1];
  const bothStaged = isMySupply && Number.isInteger(spSupplyPileByCard[c0.id]) && Number.isInteger(spSupplyPileByCard[c1.id]);

  const coach = getCoachSpotlight(game, self, { isMySupply, isMyDemand, isMyAction, isMySell, bothStaged }, ctx);
  const ringCls = (key) => (coach.target === key ? ' sp-coach-ring' : '');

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
      const isTurn = (game.phase === 'supply' && !p.supplyDone) || p.id === activePlayerId;
      const dotColor = ctx.colorHex?.(p.color) || '#64748b';
      const avatarHtml = inv
        ? `<img class="sp-inv-avatar" src="${inv.img}" alt="" style="--p-col:${dotColor}" />`
        : `<span class="sp-inv-monogram" style="--p-col:${dotColor}">${ctx.escapeHtml((p.name || 'P')[0].toUpperCase())}</span>`;
      const holdBrief = SP_COMP_ORDER.filter((c) => p.holdings[c] > 0)
        .map((c) => `<span class="sp-p-hchip" style="--mc-color:${SP_COMP_META[c].color}">${SP_COMP_META[c].icon}${p.holdings[c]}</span>`)
        .join('');
      return `<div class="sp-player-card ${isTurn ? 'is-turn' : ''} ${p.id === self?.id ? 'is-me' : ''}" data-player-id="${p.id}">
        ${avatarHtml}
        <div class="sp-player-body">
          <div class="sp-player-top">
            <span class="sp-player-name">${ctx.escapeHtml(p.name)}${p.isBot ? ' 🤖' : ''}</span>
            <span class="sp-banknote" title="${L(ctx, 'เงินสด', '现金')}">$${p.cash}k</span>
          </div>
          <div class="sp-player-meta">
            <span>💼 <strong>$${p.netWorth}k</strong></span>
            ${holdBrief || `<span style="opacity:0.7">${L(ctx, '0 หุ้น', '0 股')}</span>`}
            ${p.actionCardCount > 0 ? `<span class="sp-act-badge">⚡×${p.actionCardCount}</span>` : ''}
          </div>
        </div>
      </div>`;
    })
    .join('');

  // Insider Intel Top Dock + Animated Round-Start Pop-up
  let insiderHtml = '';
  let intelPopupHtml = '';
  if (!isSpec && self) {
    const tipsList = (self.privateForecasts || []).map((cid) => {
      const f = game.forecasts[cid];
      const m = SP_COMP_META[cid];
      const tipCls = f?.isDiv ? 'is-div' : (f?.delta || 0) > 0 ? 'is-up' : 'is-down';
      return { cid, f, m, tipCls };
    });
    const tips = tipsList
      .map(({ m, f, tipCls }) => `<span class="sp-tip-chip ${tipCls}">${m.icon} ${m.name} <strong>${f?.label || '?'}</strong></span>`)
      .join('');
    const inv = self.investorId ? SP_INVESTOR_META[self.investorId] : null;
    insiderHtml = `<div class="sp-insider-box" id="sp-insider-reopen" title="${L(ctx, 'แตะเพื่อดูข้อมูลวงในแบบขยาย', '点击放大查看秘密情报')}">
      <div class="sp-insider-who">
        ${inv ? `<img class="sp-inv-portrait-md" src="${inv.img}" alt="" />` : ''}
        <div>
          <strong style="color:#fde68a">🔒 ${L(ctx, 'ข้อมูลวงในของคุณ (คนอื่นมองไม่เห็น)', '你的内幕情报（他人不可见）')} <small style="font-weight:600;opacity:0.8">· ${L(ctx, 'แตะดูขยาย', '点击放大')}</small></strong>
          ${inv ? `<div style="font-size:0.75rem;color:#fef3c7;margin-top:2px">${inv.icon} ${L(ctx, inv.th, inv.zh)}</div>` : ''}
        </div>
      </div>
      <div class="sp-insider-chips">${tips || `<span class="sp-tip-chip">${L(ctx, 'ไม่มีข้อมูลลับรอบนี้', '本轮无秘密情报')}</span>`}</div>
    </div>`;

    if (spIntelPopupOpen && tipsList.length > 0) {
      const enterCls = spIntelAnimateOnce ? ' is-entering' : '';
      const bigCards = tipsList
        .map(
          ({ m, f, tipCls }) => `<div class="sp-intel-big-card ${tipCls}" style="--sp-color:${m.color}">
            <img src="${m.img}" alt="" />
            <div>
              <div class="sp-ib-name">${m.icon} ${m.name}</div>
              <div class="sp-ib-val">${f?.label || '?'}</div>
            </div>
          </div>`
        )
        .join('');
      intelPopupHtml = `<div class="sp-intel-popup-backdrop${enterCls}" id="sp-intel-backdrop">
        <div class="sp-intel-popup-card${enterCls}" role="dialog" aria-modal="true">
          <div class="sp-intel-pop-hdr">
            ${inv ? `<img class="sp-inv-portrait-md" src="${inv.img}" alt="" />` : ''}
            <div>
              <h3>🔒 ${L(ctx, `ข้อมูลวงในรอบที่ ${game.round} ของคุณ!`, `第 ${game.round} 轮你的秘密情报！`)}</h3>
              <p>${L(ctx, 'ข้อมูลนี้เห็นเฉพาะคุณคนเดียว เสร็จแล้วจะเก็บไว้ที่แถบด้านบนเสมอ', '此情报仅你可见，关闭后将保留在顶部情报栏')}</p>
            </div>
          </div>
          <div class="sp-intel-pop-grid">${bigCards}</div>
          <button type="button" class="btn btn-primary" id="sp-intel-ok">✓ ${L(ctx, 'รับทราบ เก็บขึ้นแถบด้านบน', '知道了，收起至顶部')}</button>
        </div>
      </div>`;
    }
  }

  // Phase Banner / Supply Drag & Drop Tray
  let phaseBannerHtml = '';
  if (isMySupply) {
    const faceUpCard = handCards.find((c) => c.id === spSupplyFaceUpId) || c0;
    const faceDownCard = handCards.find((c) => c.id !== faceUpCard.id) || c1;
    const guideTip = !bothStaged
      ? L(ctx, 'ลากการ์ดลงในกอง #1–#3 (หรือกดเลือกแล้วกดกอง) พร้อมกดสลับ 📢 หงาย / 🂠 คว่ำ ได้อิสระ!', '拖入股堆 #1–#3（或点击放置），可随时点击每张牌上的 明置/暗置 按钮！')
      : L(ctx, '✅ วางครบ 2 ใบแล้ว! กดสลับหงาย/คว่ำหรือลากย้ายกองได้ก่อนกดยืนยัน', '✅ 两张牌已就位！可直接切换明暗或拖拽修改后点击确认');

    const cardBox = (card) => {
      const isUp = card.id === spSupplyFaceUpId;
      const isSel = card.id === spSelectedCardId;
      const pileIdx = Number.isInteger(spSupplyPileByCard[card.id]) ? spSupplyPileByCard[card.id] : null;
      const placedBadge =
        pileIdx !== null
          ? `<span class="sp-stage-badge is-placed">✓ ${L(ctx, `กอง ${pileIdx + 1}`, `第 ${pileIdx + 1} 堆`)}</span>`
          : `<span class="sp-stage-badge">✋ ${L(ctx, 'ลากลงกอง / แตะเลือก', '拖拽或点击放置')}</span>`;

      return `<div class="sp-supply-hand-card ${isSel ? 'is-selected' : ''} ${pileIdx !== null ? 'is-staged' : ''}" draggable="true" data-sp-drag-card="${card.id}" data-sp-select-card="${card.id}" data-sp-select-slot="${isUp ? 'up' : 'down'}">
        <div class="sp-shc-top">
          <div class="sp-role-toggle" role="group">
            <button type="button" class="sp-rt-btn ${isUp ? 'is-active is-up' : ''}" data-sp-set-role="${card.id}:up">📢 ${L(ctx, 'หงาย', '明置')}</button>
            <button type="button" class="sp-rt-btn ${!isUp ? 'is-active is-down' : ''}" data-sp-set-role="${card.id}:down">🂠 ${L(ctx, 'คว่ำ', '暗置')}</button>
          </div>
          ${placedBadge}
        </div>
        ${marketCardHtml({ ...card, faceUp: true }, ctx, { size: 'hand' })}
      </div>`;
    };

    phaseBannerHtml = `<div class="sp-action-box${ringCls('supply-area')}">
      <div class="sp-action-hdr">
        <span>📥 ${L(ctx, '1. วางการ์ดจัดกองของคุณ', '1. 分配你的 2 张筹码')}</span>
        <span class="sp-action-sub">${guideTip}</span>
      </div>
      <div class="sp-supply-tray">
        ${cardBox(c0)}
        <button type="button" class="btn btn-sm btn-outline sp-swap-btn" id="sp-swap-supply" title="${L(ctx, 'สลับหงาย ↔ คว่ำ ระหว่างการ์ด 2 ใบ', '互换两张牌的明暗')}">🔄 ${L(ctx, 'สลับหงาย ↔ คว่ำ', '互换明暗')}</button>
        ${cardBox(c1)}
      </div>
      <div class="sp-row-btns" style="justify-content:space-between">
        <div class="sp-row-btns">
          <button type="button" class="btn btn-sm btn-outline" id="sp-auto-supply">⚡ ${L(ctx, 'จัดให้ด่วน', '快速摆放')}</button>
          ${Object.keys(spSupplyPileByCard).length > 0 ? `<button type="button" class="btn btn-sm btn-outline" id="sp-clear-supply">↩️ ${L(ctx, 'ล้างตำแหน่ง', '重选')}</button>` : ''}
        </div>
        <button type="button" class="btn btn-primary${ringCls('supply-submit')}" id="sp-submit-supply" ${bothStaged ? '' : 'disabled'}>✓ ${L(ctx, 'ยืนยันวางการ์ดทั้ง 2 ใบ', '确认提交两张筹码')} (${faceUpCard ? L(ctx, 'หงาย', '明') : ''}/${faceDownCard ? L(ctx, 'คว่ำ', '暗') : ''})</button>
      </div>
    </div>`;
  } else if (isMyDemand) {
    phaseBannerHtml = `<div class="sp-action-box is-compact-banner">
      <div class="sp-action-hdr">
        <span>🧮 ${L(ctx, '2. ถึงตาประมูลของคุณ! กดปุ่มบนเครื่องคิดเลขของกองที่ต้องการได้ทันที', '2. 轮到你竞拍！直接点击对应股堆上的计算器按键')}</span>
        <span class="sp-banknote">💵 $${self.cash}k</span>
      </div>
    </div>`;
  } else if (isMyAction) {
    const card = self.actionCards[0];
    phaseBannerHtml = `<div class="sp-action-box is-compact-banner">
      <div class="sp-action-hdr">
        <span>⚡ ${L(ctx, '3. ใช้การ์ดข่าวด่วน:', '3. 使用事件卡：')} <strong>${card.kind === 'boom' ? '🚀 BOOM (+2)' : '💣 BUST (-2)'}</strong> — ${L(ctx, 'แตะเลือกบริษัทบนตารางราคาด้านล่างทันที!', '直接点击下方对应公司行即可生效！')}</span>
        <span class="sp-pill">${L(ctx, `เหลือ ${self.actionCards.length} ใบ`, `剩余 ${self.actionCards.length} 张`)}</span>
      </div>
    </div>`;
  } else if (isMySell) {
    const ownedComps = SP_COMP_ORDER.filter((cid) => (self.holdings[cid] || 0) > 0);
    let totalProceeds = 0;
    let totalSold = 0;
    for (const cid of ownedComps) {
      const q = spSellDraft[cid] || 0;
      totalSold += q;
      totalProceeds += q * (game.prices[cid] || 0);
    }
    const sharkBonus = totalSold > 0 && game.investorPowers && self.investorId === 'shark' ? 1 : 0;
    phaseBannerHtml = `<div class="sp-action-box${ringCls('selling-box')}">
      <div class="sp-action-hdr">
        <span>💵 ${L(ctx, '4. ช่วงขายหุ้น — เลือกขายทำกำไร/หนีหุ้นร่วงก่อนเปิดข่าว!', '4. 出售阶段 — 趁预测揭晓前高抛或避险！')}</span>
        <button type="button" class="btn btn-primary" id="sp-submit-sell">✓ ${totalProceeds > 0 ? L(ctx, `ยืนยันขายรับ +$${totalProceeds + sharkBonus}k`, `确认卖出 +$${totalProceeds + sharkBonus}k`) : L(ctx, 'ถือหุ้นทั้งหมด (ไม่ขาย)', '全部持有（不卖）')}</button>
      </div>
      ${ownedComps.length === 0
        ? `<div style="font-size:0.84rem;color:#cbd5e1">${L(ctx, 'คุณยังไม่มีหุ้นในพอร์ตตอนนี้ กดยืนยันเพื่อเปิดข่าวพยากรณ์ได้เลยครับ', '当前暂无持股，点击右侧按钮直接进入结算')}</div>`
        : `<div class="sp-sell-grid">${ownedComps
            .map((cid) => {
              const m = SP_COMP_META[cid];
              const qty = self.holdings[cid] || 0;
              const sq = spSellDraft[cid] || 0;
              const p = game.prices[cid] || 5;
              const f = game.forecasts[cid];
              let warn = `<span class="sp-warn-pill">🔒 ${L(ctx, 'ไม่ทราบข่าว', '预测未知')}</span>`;
              if (f && !f.hidden) {
                if (f.isDiv) warn = `<span class="sp-warn-pill is-div">💰 DIV (+$${game.investorPowers && self.investorId === 'baron' ? 3 : 2}k/หุ้น)</span>`;
                else if (p + f.delta < 1) warn = `<span class="sp-warn-pill is-danger">💀 ${f.label} ล้มละลาย! รีบขาย!</span>`;
                else if (p + f.delta > 10) warn = `<span class="sp-warn-pill is-good">💥 ${f.label} แตกพาร์ ×2! น่าถือ!</span>`;
                else if (f.delta < 0) warn = `<span class="sp-warn-pill is-danger">📉 ${f.label} ข่าวลง</span>`;
                else warn = `<span class="sp-warn-pill is-good">📈 ${f.label} ข่าวขึ้น</span>`;
              }
              return `<div class="sp-sell-card" style="--sp-color:${m.color}">
                <div class="sp-sell-top">
                  <div class="sp-sell-who"><img class="sp-sell-thumb" src="${m.img}" alt="" /><strong>${m.name} ($${p}k)</strong></div>
                  <span>×${qty} ($${qty * p}k)</span>
                </div>
                ${warn}
                <div class="sp-sell-actions">
                  <button type="button" class="sp-mini-btn" data-sp-sell-dec="${cid}" ${sq <= 0 ? 'disabled' : ''}>−</button>
                  <strong style="color:#fde68a;font-size:0.84rem">${L(ctx, 'ขาย', '卖')} ${sq}</strong>
                  <button type="button" class="sp-mini-btn" data-sp-sell-inc="${cid}" ${sq >= qty ? 'disabled' : ''}>+</button>
                  <button type="button" class="sp-mini-btn" data-sp-sell-all="${cid}">${sq === qty ? L(ctx, 'ถือ', '保留') : L(ctx, 'ทั้งหมด', '全卖')}</button>
                </div>
              </div>`;
            })
            .join('')}</div>`}
    </div>`;
  } else if (game.phase === 'round_summary' && !isSpec) {
    phaseBannerHtml = `<div class="sp-action-box${ringCls('summary-box')}">
      <div class="sp-action-hdr"><span>📊 ${L(ctx, `สรุปผลพยากรณ์รอบที่ ${game.round}/${game.totalRounds} เรียบร้อยแล้ว`, `第 ${game.round}/${game.totalRounds} 轮预测已结算`)}</span></div>
      <div class="sp-row-btns">
        <button type="button" class="btn btn-primary" id="sp-inline-next-round">▶ ${L(ctx, 'เริ่มรอบถัดไป', '开始下一轮')}</button>
        <button type="button" class="btn btn-outline" id="sp-inline-open-summary">📊 ${L(ctx, 'ดูสรุปผลรอบ', '查看结算')}</button>
      </div>
    </div>`;
  } else if (game.phase === 'gameover') {
    phaseBannerHtml = `<div class="sp-action-box">
      <div class="sp-action-hdr"><span>🏆 ${L(ctx, 'จบเกม Stockpile แล้ว!', 'Stockpile 已结束！')}</span>
      <button type="button" class="btn btn-primary" id="sp-inline-open-summary">🏆 ${L(ctx, 'ดูสรุปผลผู้ชนะ', '查看冠军榜')}</button></div>
    </div>`;
  }

  // Authentic Pastel Stock Price Board + Black Ring Markers + Mini Forecast Cards
  const activeCard = isMyAction ? self.actionCards[0] : null;
  const tracksHtml = SP_COMP_ORDER.map((cid) => {
    const m = SP_COMP_META[cid];
    const price = game.prices[cid] || 5;
    const f = game.forecasts[cid];
    let fClass = '';
    let fArrow = '';
    let fText = '?';
    if (f && !f.hidden) {
      if (f.isDiv) {
        fClass = 'is-div';
        fArrow = '$$';
        fText = 'DIV';
      } else if (f.delta > 0) {
        fClass = 'is-up';
        fArrow = '↗';
        fText = f.label;
      } else {
        fClass = 'is-down';
        fArrow = '↘';
        fText = f.label;
      }
      if (f.isPrivate) fClass += ' is-private';
    } else {
      fClass = 'is-secret';
    }

    const cells = [`<div class="sp-cell is-bankrupt" title="${L(ctx, 'ล้มละลาย ($0 → ริบหุ้น & รีเซ็ต $5k)', '破产')}">🗑️</div>`];
    for (let v = 1; v <= 10; v += 1) {
      cells.push(`<div class="sp-cell ${v === price ? 'is-active' : ''}"><span>${v}</span></div>`);
    }
    cells.push(`<div class="sp-cell is-split" title="${L(ctx, 'แตกพาร์ (11+ → หุ้น ×2 & รีเซ็ต $6k)', '拆股 ×2')}">💲</div>`);

    let actionImpactHtml = '';
    if (activeCard) {
      const nxtRaw = price + activeCard.delta;
      if (nxtRaw > 10) actionImpactHtml = `<span class="sp-impact-badge is-good">💥 SPLIT ×2</span>`;
      else if (nxtRaw < 1) actionImpactHtml = `<span class="sp-impact-badge is-danger">💀 BANKRUPT</span>`;
      else actionImpactHtml = `<span class="sp-impact-badge">${activeCard.delta > 0 ? '▲' : '▼'} $${nxtRaw}k</span>`;
    }

    const forecastCardHtml =
      f && !f.hidden
        ? `<div class="sp-forecast-card ${fClass}">
            ${f.isPrivate ? '<span class="sp-fc-eye">👁️</span>' : ''}
            <span class="sp-fc-arrow">${fArrow}</span>
            <span class="sp-fc-val">${fText}</span>
          </div>`
        : `<div class="sp-forecast-card is-secret">
            <img src="${SP_SPECIAL_ART.back}" alt="" />
            <span class="sp-fc-q">?</span>
          </div>`;

    return `<div class="sp-track-row ${activeCard ? 'is-action-target' : ''}" ${activeCard ? `data-sp-play-comp="${cid}"` : ''} style="--sp-color:${m.color};--strip-bg:${m.stripBg}">
      <div class="sp-track-label">
        <img class="sp-track-emblem" src="${m.img}" alt="" />
        <div class="sp-track-txt">
          <strong>${m.name}</strong>
          <span class="sp-track-sub">$${price}k · ${L(ctx, 'ถือ', '持')} ${self?.holdings?.[cid] || 0}</span>
        </div>
      </div>
      <div class="sp-track-cells">${cells.join('')}</div>
      ${actionImpactHtml || forecastCardHtml}
    </div>`;
  }).join('');

  // Retro Calculator Pads + Compact Sleek Card Chips inside the 3 Stockpiles
  const pilesHtml = game.piles
    .map((pile) => {
      const bidder = pile.bidderId ? game.players.find((p) => p.id === pile.bidderId) : null;
      const isMine = bidder && bidder.id === self?.id;
      const { visibleVal, unknownCount } = estimatePileVisibleInfo(game, pile, self);
      const valBadge =
        pile.cards.length > 0 && game.phase === 'demand'
          ? `<span class="sp-val-hint" title="${L(ctx, 'มูลค่าที่ประเมินจากข้อมูลที่คุณเห็น', '基于已知信息的估值')}">~$${visibleVal}k${unknownCount > 0 ? `+${unknownCount}?` : ''}</span>`
          : '';

      const stagedCards = isMySupply
        ? handCards
            .filter((hc) => spSupplyPileByCard[hc.id] === pile.idx)
            .map((hc) => marketCardHtml({ ...hc, faceUp: true }, ctx, { stagedRole: hc.id === spSupplyFaceUpId ? 'up' : 'down', size: 'pile' }))
            .join('')
        : '';

      let keypadHtml = '';
      if (isMySupply) {
        const selCard = handCards.find((c) => c.id === spSelectedCardId) || c0;
        const selMeta = describeCardMeta(selCard, ctx);
        const selIsUp = selCard.id === spSupplyFaceUpId;
        const lbl = L(
          ctx,
          `📥 วาง ${selMeta.title} (${selIsUp ? 'หงาย' : 'คว่ำ'}) ลงกองนี้`,
          `📥 将 ${selMeta.title} (${selIsUp ? '明' : '暗'}) 放入此堆`
        );
        keypadHtml = `<div class="sp-calc-keys"><button type="button" class="sp-calc-drop-btn" data-sp-drop-pile="${pile.idx}">${lbl}</button></div>`;
      } else if (isMyDemand) {
        if (isMine) {
          keypadHtml = `<div class="sp-calc-keys"><div class="sp-leading-pill">✅ ${L(ctx, `คุณนำอยู่ที่ $${pile.bidAmount}k`, `你领先 $${pile.bidAmount}k`)}</div></div>`;
        } else {
          const isOccupied = bidder !== null;
          const minBid = isOccupied ? pile.bidAmount + 1 : 0;
          const quickBids = buildQuickBids(minBid, self.cash, isOccupied);
          if (quickBids.length === 0) {
            keypadHtml = `<div class="sp-calc-keys"><div class="sp-cant-bid">${L(ctx, `เงินไม่พอ (ต้อง > $${pile.bidAmount}k)`, `现金不足 (需 > $${pile.bidAmount}k)`)}</div></div>`;
          } else {
            const chips = quickBids
              .map((amt) => {
                const cls = amt === 0 ? 'is-free' : isOccupied ? 'is-outbid' : '';
                const text = amt === 0 ? L(ctx, 'ฟรี $0k', '免费 $0k') : isOccupied && amt === minBid ? L(ctx, `แย่ง $${amt}k`, `抢 $${amt}k`) : `$${amt}k`;
                return `<button type="button" class="sp-bid-chip ${cls}" data-sp-quick-bid="${pile.idx}:${amt}">${text}</button>`;
              })
              .join('');
            const isCustomOpen = spCustomBidPile === pile.idx;
            keypadHtml = `<div class="sp-calc-keys">
              <div class="sp-bid-ladder">
                ${chips}
                <button type="button" class="sp-bid-chip is-more" data-sp-open-custom="${pile.idx}" title="${L(ctx, 'กำหนดราคาเอง', '自定义出价')}">${isCustomOpen ? '✕' : '⋯'}</button>
              </div>
              ${isCustomOpen ? `<div class="sp-custom-bid-row">
                <button type="button" class="sp-mini-btn" data-sp-cdec="${minBid}">−</button>
                <strong>$${spCustomBidAmt}k</strong>
                <button type="button" class="sp-mini-btn" data-sp-cinc="${self.cash}">+</button>
                <button type="button" class="btn btn-sm btn-primary" data-sp-cgo="${pile.idx}">🔨 $${spCustomBidAmt}k</button>
              </div>` : ''}
            </div>`;
          }
        }
      }

      const lcdStatus = bidder
        ? `<span class="sp-leader-chip" style="--ld-col:${ctx.colorHex?.(bidder.color) || '#facc15'}">${ctx.escapeHtml(bidder.name)} · $${pile.bidAmount}k</span>`
        : `<span class="sp-open-chip">${L(ctx, 'OPEN $0k', '空位 $0k')}</span>`;

      return `<div class="sp-pile-card ${isMine ? 'is-mine' : ''} ${isMySupply ? 'is-drop-target' : ''}" data-sp-pile-box="${pile.idx}">
        <div class="sp-calc-pad">
          <div class="sp-calc-lcd">
            <span class="sp-lcd-num">#${pile.idx + 1} ${valBadge}</span>
            ${lcdStatus}
          </div>
          ${keypadHtml}
        </div>
        <div class="sp-pile-cards">
          ${pile.cards.length ? pile.cards.map((c) => marketCardHtml(c, ctx, { size: 'pile' })).join('') : (!stagedCards ? `<div class="sp-claimed-slot">${L(ctx, 'เคลมแล้ว', '已领走')}</div>` : '')}
          ${stagedCards}
        </div>
      </div>`;
    })
    .join('');

  const holdingsHtml = self
    ? SP_COMP_ORDER.map((cid) => {
        const m = SP_COMP_META[cid];
        const qty = self.holdings[cid] || 0;
        return `<div class="sp-hold-chip ${qty > 0 ? 'has-shares' : ''}" style="--sp-color:${m.color}">
          <div class="sp-hold-row">
            <img class="sp-hold-thumb" src="${m.img}" alt="" />
            <div style="flex:1;min-width:0">
              <div class="sp-hold-top"><span class="sp-hold-name">${m.name}</span><span class="sp-hold-qty">×${qty}</span></div>
              <div class="sp-hold-sub">$${game.prices[cid]}k · <strong>$${qty * game.prices[cid]}k</strong></div>
            </div>
          </div>
        </div>`;
      }).join('')
    : '';

  const portfolioSectionHtml = self
    ? `<section id="sp-portfolio-panel" class="sp-panel sp-portfolio-panel ${spMobTab === 'log' ? 'sp-hide-mob' : ''}">
        <div class="sp-panel-title" style="margin-bottom:6px">
          <span>💼 ${L(ctx, 'พอร์ตหุ้นของคุณ', '你的持仓')}</span>
          <span style="font-size:0.74rem;color:#fef3c7">${L(ctx, 'เงินสด', '现金')} $${self.cash}k · ${L(ctx, 'หุ้น', '股票')} $${self.stockValue}k · <strong>${L(ctx, 'รวม', '总计')} $${self.netWorth}k</strong></span>
        </div>
        <div class="sp-holdings-grid">${holdingsHtml}</div>
      </section>`
    : '';

  const pilesSectionHtml = `<section class="sp-panel sp-piles-panel ${spMobTab === 'piles' ? '' : 'sp-hide-mob'}${ringCls('demand-piles')}">
    <div class="sp-panel-title">
      <span>🧮 ${L(ctx, `กองหุ้นประมูล & เครื่องคิดเลข (${game.piles.length} กอง)`, `竞拍股堆与报价器 (${game.piles.length} 堆)`)}</span>
      <span style="font-size:0.72rem;color:#fde68a">${L(ctx, 'ประมูล≥$0k ได้อย่างน้อยคนละ 1 กอง', '每人保底获得 1 堆')}</span>
    </div>
    <div class="sp-piles-grid">${pilesHtml}</div>
  </section>`;

  const tracksSectionHtml = `<section class="sp-panel sp-board-panel ${spMobTab === 'board' ? '' : 'sp-hide-mob'}${ringCls('action-board')}">
    ${renderLedgerHeader(game, ctx)}
    <div class="sp-tracks">${tracksHtml}</div>
    <div class="sp-board-foot">
      <span>💀 0 = ${L(ctx, 'ล้มละลาย', '破产')}</span>
      <span>💲 11+ = ${L(ctx, 'แตกพาร์ ×2', '拆股 ×2')}</span>
      <span>🏅 ${L(ctx, 'ผู้ถือหุ้นใหญ่ +$10k/บริษัท', '最大股东 +$10k/家')}</span>
    </div>
  </section>`;

  const prioritizeBoard = game.phase === 'action' || game.phase === 'selling';
  const orderedBoardAndPiles = prioritizeBoard
    ? `${tracksSectionHtml}${pilesSectionHtml}`
    : `${pilesSectionHtml}${tracksSectionHtml}`;

  const logHtml = (game.log || [])
    .map((l) => `<div class="sp-log-item ${l.kind || 'info'}"><span class="log-yr">R${l.round}</span>${ctx.escapeHtml(l.text)}</div>`)
    .join('');
  const chatHtml = ctx.renderChatHtml ? ctx.renderChatHtml(snapshot) : '';

  const guideWidgetHtml = coach.target
    ? `<aside class="sp-guide-widget" role="status" aria-live="polite">
        <img class="sp-guide-avatar" src="/assets/sp-inv-bargain.svg" alt="" />
        <div class="sp-guide-body">
          <div class="sp-guide-top">
            <strong>🎓 ${L(ctx, 'ผู้ช่วยสอนเล่น', '玩法引导')}</strong>
            <div class="sp-guide-btns">
              <button type="button" class="sp-guide-mini" id="sp-guide-manual">📖 ${L(ctx, 'คู่มือ', '规则')}</button>
              <button type="button" class="sp-guide-close" id="sp-guide-close" title="${L(ctx, 'ปิดผู้ช่วยสอน', '关闭引导')}">✕</button>
            </div>
          </div>
          <div class="sp-guide-text">${coach.text}</div>
        </div>
      </aside>`
    : '';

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
        <button type="button" class="btn btn-sm ${ctx.isPracticeCoachEnabled?.() ? 'btn-primary' : 'btn-outline'}" id="sp-btn-coach">🎓 ${L(ctx, 'สอนเล่น', '引导')}</button>
        ${ctx.renderLangSwitcher ? ctx.renderLangSwitcher() : ''}
        <button type="button" class="btn btn-sm btn-outline" id="sp-btn-sound">${ctx.soundEnabled === false ? '🔇' : '🔊'}</button>
        <button type="button" class="btn btn-sm btn-secondary" id="sp-btn-menu">☰ ${L(ctx, 'เมนู', '菜单')}</button>
      </div>
    </header>
    <section class="sp-players-strip">${playerCardsHtml}</section>
    ${renderPhaseStepper(game.phase, ctx)}

    <nav class="sp-mob-tabs">
      <button type="button" class="sp-mob-tab ${spMobTab === 'piles' ? 'active' : ''}" data-sp-mob="piles">🧮 ${L(ctx, 'กองประมูล', '竞拍')}</button>
      <button type="button" class="sp-mob-tab ${spMobTab === 'board' ? 'active' : ''}" data-sp-mob="board">📊 ${L(ctx, 'กระดานหุ้น', '行情')}</button>
      <button type="button" class="sp-mob-tab ${spMobTab === 'log' ? 'active' : ''}" data-sp-mob="log">📜 ${L(ctx, 'บันทึก/แชท', '日志')}</button>
    </nav>

    <main class="sp-main-grid">
      <div class="sp-left-col">
        ${insiderHtml}
        ${portfolioSectionHtml}
        ${phaseBannerHtml}
        ${orderedBoardAndPiles}
      </div>

      <aside class="sp-feed-panel ${spMobTab === 'log' ? '' : 'sp-hide-mob'}">
        <div class="sp-feed-tabs">
          <button type="button" class="sp-feed-tab ${spFeedTab === 'log' ? 'active' : ''}" data-sp-feed="log">📜 ${L(ctx, 'เหตุการณ์', '日志')}</button>
          <button type="button" class="sp-feed-tab ${spFeedTab === 'chat' ? 'active' : ''}" data-sp-feed="chat">💬 ${L(ctx, 'แชท', '聊天')}</button>
        </div>
        ${spFeedTab === 'log' ? `<div class="sp-log-list">${logHtml}</div>` : chatHtml}
      </aside>
    </main>
    ${intelPopupHtml}
    ${guideWidgetHtml}
  `;

  // Play pop-in entrance animation strictly once per opening
  spIntelAnimateOnce = false;

  // Topbar & floating widget bindings
  root.querySelector('#sp-btn-guide')?.addEventListener('click', () => ctx.openGuide?.('stockpile'));
  root.querySelector('#sp-btn-coach')?.addEventListener('click', () => ctx.toggleCoach?.());
  root.querySelector('#sp-guide-close')?.addEventListener('click', () => ctx.toggleCoach?.());
  root.querySelector('#sp-guide-manual')?.addEventListener('click', () => ctx.openGuide?.('stockpile'));
  root.querySelector('#sp-btn-sound')?.addEventListener('click', () => { ctx.toggleSound?.(); renderStockpileGame(root, snapshot, ctx); });
  root.querySelector('#sp-btn-menu')?.addEventListener('click', () => ctx.openMenu?.());
  root.querySelector('#sp-inline-next-round')?.addEventListener('click', async (ev) => { ev.target.disabled = true; await ctx.sendAction({ type: 'next_round' }); });
  root.querySelector('#sp-inline-open-summary')?.addEventListener('click', () => openModalIfNeeded(game, snapshot, ctx, true));
  ctx.bindLangSwitchers?.(root);
  ctx.bindChatForm?.(root, snapshot);

  // Insider Intel pop-up controls (direct DOM removal — zero full re-render / zero flicker!)
  const dismissIntelPopup = () => {
    clearTimeout(spIntelPopupTimer);
    spIntelPopupTimer = null;
    spIntelPopupOpen = false;
    spIntelAnimateOnce = false;
    root.querySelector('#sp-intel-backdrop')?.remove();
  };
  root.querySelector('#sp-intel-ok')?.addEventListener('click', dismissIntelPopup);
  root.querySelector('#sp-intel-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) dismissIntelPopup();
  });
  root.querySelector('#sp-insider-reopen')?.addEventListener('click', () => {
    if ((self?.privateForecasts?.length || 0) === 0) return;
    clearTimeout(spIntelPopupTimer);
    spIntelPopupOpen = true;
    spIntelAnimateOnce = true;
    renderStockpileGame(root, snapshot, ctx);
  });

  root.querySelectorAll('[data-sp-feed]').forEach((b) => {
    b.onclick = () => { spFeedTab = b.getAttribute('data-sp-feed'); renderStockpileGame(root, snapshot, ctx); };
  });
  root.querySelectorAll('[data-sp-mob]').forEach((b) => {
    b.onclick = () => { spMobTab = b.getAttribute('data-sp-mob'); renderStockpileGame(root, snapshot, ctx); };
  });

  // Phase 1: Supply drag-and-drop, click-fallback, and per-card Face-Up / Face-Down flips
  if (isMySupply) {
    const setCardFaceRole = (cardId, role) => {
      const other = handCards.find((c) => c.id !== cardId);
      spSupplyFaceUpId = role === 'up' ? cardId : other?.id || cardId;
    };
    const assignCardToPile = (cardId, pileIdx) => {
      if (!handCards.some((c) => c.id === cardId)) return;
      ctx.SFX?.cardFlip?.();
      spSupplyPileByCard[cardId] = pileIdx;
      const unplaced = handCards.find((c) => !Number.isInteger(spSupplyPileByCard[c.id]));
      if (unplaced) spSelectedCardId = unplaced.id;
      else spSelectedCardId = cardId;
      renderStockpileGame(root, snapshot, ctx);
    };

    root.querySelectorAll('[data-sp-set-role]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        ctx.SFX?.click?.();
        const [cid, role] = btn.getAttribute('data-sp-set-role').split(':');
        setCardFaceRole(cid, role);
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-sp-toggle-role]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        ctx.SFX?.click?.();
        const cid = btn.getAttribute('data-sp-toggle-role');
        setCardFaceRole(cid, cid === spSupplyFaceUpId ? 'down' : 'up');
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-sp-select-card]').forEach((cardEl) => {
      cardEl.onclick = () => {
        ctx.SFX?.click?.();
        spSelectedCardId = cardEl.getAttribute('data-sp-select-card');
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-sp-drag-card]').forEach((dragEl) => {
      dragEl.addEventListener('dragstart', (e) => {
        const cid = dragEl.getAttribute('data-sp-drag-card');
        spDragCardId = cid;
        spSelectedCardId = cid;
        dragEl.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', cid);
          e.dataTransfer.effectAllowed = 'move';
        }
      });
      dragEl.addEventListener('dragend', () => {
        spDragCardId = null;
        dragEl.classList.remove('is-dragging');
        root.querySelectorAll('.sp-pile-card.is-drag-over').forEach((p) => p.classList.remove('is-drag-over'));
      });
    });

    root.querySelector('#sp-swap-supply')?.addEventListener('click', () => {
      ctx.SFX?.cardFlip?.();
      const other = handCards.find((c) => c.id !== spSupplyFaceUpId);
      if (other) spSupplyFaceUpId = other.id;
      renderStockpileGame(root, snapshot, ctx);
    });
    root.querySelectorAll('[data-sp-unstage]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        ctx.SFX?.click?.();
        const cid = btn.getAttribute('data-sp-unstage');
        delete spSupplyPileByCard[cid];
        spSelectedCardId = cid;
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-sp-drop-pile]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        assignCardToPile(spSelectedCardId || c0.id, Number(btn.getAttribute('data-sp-drop-pile')));
      };
    });
    root.querySelectorAll('[data-sp-pile-box]').forEach((box) => {
      const pi = Number(box.getAttribute('data-sp-pile-box'));
      box.onclick = () => assignCardToPile(spSelectedCardId || c0.id, pi);
      box.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        box.classList.add('is-drag-over');
      });
      box.addEventListener('dragleave', (e) => {
        if (!box.contains(e.relatedTarget)) box.classList.remove('is-drag-over');
      });
      box.addEventListener('drop', (e) => {
        e.preventDefault();
        box.classList.remove('is-drag-over');
        const cid = e.dataTransfer?.getData('text/plain') || spDragCardId || spSelectedCardId;
        spDragCardId = null;
        if (cid) assignCardToPile(cid, pi);
      });
    });

    root.querySelector('#sp-auto-supply')?.addEventListener('click', () => {
      ctx.SFX?.cardFlip?.();
      const score = (c) => (c.kind === 'fee' ? -4 : c.kind === 'bust' ? -1 : c.kind === 'boom' ? 4 : game.prices[c.companyId] || 5);
      const up = score(c0) >= score(c1) ? c0 : c1;
      const dn = up.id === c0.id ? c1 : c0;
      spSupplyFaceUpId = up.id;
      spSupplyPileByCard[up.id] = 0;
      spSupplyPileByCard[dn.id] = game.piles.length > 1 ? 1 : 0;
      renderStockpileGame(root, snapshot, ctx);
    });
    root.querySelector('#sp-clear-supply')?.addEventListener('click', () => {
      ctx.SFX?.click?.();
      spSupplyPileByCard = {};
      spSelectedCardId = c0.id;
      renderStockpileGame(root, snapshot, ctx);
    });
    root.querySelector('#sp-submit-supply')?.addEventListener('click', async (ev) => {
      if (!bothStaged) return;
      const faceUpCard = handCards.find((c) => c.id === spSupplyFaceUpId) || c0;
      const faceDownCard = handCards.find((c) => c.id !== faceUpCard.id) || c1;
      ev.target.disabled = true;
      await ctx.sendAction({
        type: 'place_supply',
        faceUpCardId: faceUpCard.id,
        faceUpPileIdx: spSupplyPileByCard[faceUpCard.id],
        faceDownCardId: faceDownCard.id,
        faceDownPileIdx: spSupplyPileByCard[faceDownCard.id],
      });
    });
  }

  // Phase 2: 1-Click Bid Ladder on each calculator
  if (isMyDemand) {
    root.querySelectorAll('[data-sp-quick-bid]').forEach((btn) => {
      btn.onclick = async () => {
        const [pStr, aStr] = btn.getAttribute('data-sp-quick-bid').split(':');
        btn.disabled = true;
        await ctx.sendAction({ type: 'place_bid', pileIdx: Number(pStr), amount: Number(aStr) });
      };
    });
    root.querySelectorAll('[data-sp-open-custom]').forEach((btn) => {
      btn.onclick = () => {
        const pi = Number(btn.getAttribute('data-sp-open-custom'));
        if (spCustomBidPile === pi) {
          spCustomBidPile = null;
        } else {
          const pile = game.piles[pi];
          spCustomBidPile = pi;
          spCustomBidAmt = pile?.bidderId ? pile.bidAmount + 1 : 0;
        }
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-sp-cdec]').forEach((b) => {
      b.onclick = () => {
        spCustomBidAmt = Math.max(Number(b.getAttribute('data-sp-cdec')), spCustomBidAmt - 1);
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-sp-cinc]').forEach((b) => {
      b.onclick = () => {
        spCustomBidAmt = Math.min(Number(b.getAttribute('data-sp-cinc')), spCustomBidAmt + 1);
        renderStockpileGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-sp-cgo]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        await ctx.sendAction({ type: 'place_bid', pileIdx: Number(b.getAttribute('data-sp-cgo')), amount: spCustomBidAmt });
      };
    });
  }

  // Phase 3: Direct click on Stock Price Track row
  if (isMyAction) {
    root.querySelectorAll('[data-sp-play-comp]').forEach((row) => {
      row.onclick = async () => {
        const cid = row.getAttribute('data-sp-play-comp');
        await ctx.sendAction({ type: 'play_action_card', cardId: self.actionCards[0].id, companyId: cid });
      };
    });
  }

  // Phase 4: Focused Selling Desk bindings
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
    root.querySelectorAll('[data-sp-sell-all]').forEach((b) => {
      b.onclick = () => {
        const cid = b.getAttribute('data-sp-sell-all');
        const qty = self.holdings[cid] || 0;
        spSellDraft[cid] = (spSellDraft[cid] || 0) === qty ? 0 : qty;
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
