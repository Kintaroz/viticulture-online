// 6 Nimmt! / Take 5 — Interactive Bullhead Card Table UI

let snFeedTab = 'log';
let snMobTab = 'board';
let snLastModalKey = null;

export function resetSixNimmtUiState() {
  snFeedTab = 'log';
  snMobTab = 'board';
  snLastModalKey = null;
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function cardTheme(bullheads) {
  if (bullheads >= 7) return { bg: '#fee2e2', fg: '#991b1b', bd: '#dc2626' };
  if (bullheads >= 5) return { bg: '#ffedd5', fg: '#9a3412', bd: '#ea580c' };
  if (bullheads >= 3) return { bg: '#fef3c7', fg: '#78350f', bd: '#d97706' };
  if (bullheads >= 2) return { bg: '#e0f2fe', fg: '#075985', bd: '#0284c7' };
  return { bg: '#f8fafc', fg: '#0f172a', bd: '#64748b' };
}

function bullIcons(n) {
  if (n <= 3) return '🐂'.repeat(n);
  return `🐂×${n}`;
}

function cardHtml(card, { handBtn = false, selected = false, disabled = false } = {}) {
  const th = cardTheme(card.bullheads || 1);
  if (handBtn) {
    return `<button type="button" class="sn-card sn-card-hand ${selected ? 'is-selected' : ''}" data-sn-pick="${card.number}" ${disabled ? 'disabled' : ''} style="--sn-bg:${th.bg};--sn-fg:${th.fg};--sn-bd:${th.bd}">
      <span class="sn-card-num">${card.number}</span>
      <span class="sn-card-bulls">${bullIcons(card.bullheads)}</span>
    </button>`;
  }
  return `<div class="sn-card" style="--sn-bg:${th.bg};--sn-fg:${th.fg};--sn-bd:${th.bd}">
    <span class="sn-card-num">${card.number}</span>
    <span class="sn-card-bulls">${bullIcons(card.bullheads)}</span>
  </div>`;
}

function openSixNimmtModalIfNeeded(game, snapshot, ctx) {
  if (game.phase !== 'round_summary' && game.phase !== 'gameover') return;
  const key = `sn:${game.phase}:${game.round}:${game.winnerIds?.join(',') || ''}`;
  if (snLastModalKey === key) return;
  snLastModalKey = key;

  const isOver = game.phase === 'gameover';
  const title = isOver
    ? L(ctx, '🏆 จบเกม 6 Nimmt!', '🏆 谁是牛头王 (6 Nimmt!) 结束！')
    : L(ctx, `🐂 สรุปหัววัวรอบที่ ${game.round}`, `🐂 第 ${game.round} 轮牛头数统计`);

  ctx.openModal(title, (body, footer) => {
    const sorted = (game.roundSummary?.rows || []).slice().sort((a, b) => a.totalBullheads - b.totalBullheads);
    const winNames = sorted.filter((r) => game.winnerIds?.includes(r.id)).map((r) => r.name).join(', ');
    body.innerHTML = `
      <p style="margin-bottom:8px">${
        isOver
          ? `🎉 ${L(ctx, 'ผู้ชนะ (กินวัวน้อยสุด):', '冠军（最少牛头）：')} <strong>${ctx.escapeHtml(winNames)}</strong>`
          : L(ctx, `ยังไม่ถึง ${game.targetBullheads} หัววัว — แจกไพ่รอบถัดไปต่อ!`, `尚未有人达到 ${game.targetBullheads} 头牛 —— 继续下一轮！`)
      }</p>
      <table style="width:100%;border-collapse:collapse;font-size:0.86rem">
        <thead><tr style="border-bottom:2px solid #cbd5e1;text-align:left">
          <th style="padding:5px">${L(ctx, 'ผู้เล่น', '玩家')}</th>
          <th style="padding:5px;text-align:center">${L(ctx, 'รอบนี้', '本轮牛头')}</th>
          <th style="padding:5px;text-align:center">${L(ctx, 'สะสม', '累计牛头')}</th>
        </tr></thead>
        <tbody>
          ${sorted
            .map((r) => {
              const isW = game.winnerIds?.includes(r.id);
              return `<tr style="${isW ? 'background:rgba(34,197,94,0.2);font-weight:800' : ''}">
                <td style="padding:5px">${isW ? '👑 ' : ''}${ctx.escapeHtml(r.name)}</td>
                <td style="padding:5px;text-align:center">+${r.roundBullheads} 🐂</td>
                <td style="padding:5px;text-align:center;font-weight:900">${r.totalBullheads} / ${game.targetBullheads}</td>
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    `;
    if (!isOver && snapshot.viewerRole !== 'spectator') {
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      btn.textContent = L(ctx, '🐂 เริ่มรอบถัดไป', '🐂 开始下一轮');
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

export function renderSixNimmtGame(root, snapshot, ctx) {
  const game = snapshot?.game;
  if (!root || !game) return;

  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';
  const needChooseRow = !isSpec && game.phase === 'choose_row' && game.pendingRowChooserId === self?.id;
  const canPickCard = !isSpec && game.phase === 'selecting' && !self?.selectedCard && (self?.hand?.length || 0) > 0;

  let turnStatus = L(ctx, 'เลือกไพ่ 1 ใบพร้อมกัน', '全员同步选出 1 张牌');
  if (game.phase === 'gameover') {
    const winNames = game.players.filter((p) => game.winnerIds?.includes(p.id)).map((p) => p.name).join(', ');
    turnStatus = `🏆 ${L(ctx, 'แชมป์:', '冠军：')} ${winNames}`;
  } else if (game.phase === 'choose_row') {
    const chooser = game.players.find((p) => p.id === game.pendingRowChooserId);
    turnStatus = needChooseRow
      ? `⚠️ ${L(ctx, `เลข ${game.pendingChoosingCard?.number} ต่ำกว่าทุกแถว — กดเลือกกิน 1 แถว!`, `你出的 ${game.pendingChoosingCard?.number} 小于所有行 —— 点击选择收走一行！`)}`
      : `⏳ ${chooser?.name || ''} ${L(ctx, 'กำลังเลือกกิน 1 แถว...', '正在选择收走一行...')}`;
  } else if (game.phase === 'selecting') {
    const waitCnt = game.players.filter((p) => !p.hasSelected).length;
    turnStatus = canPickCard
      ? L(ctx, `🔔 ตา ${game.trick}/10: แตะเลือกไพ่ 1 ใบในมือ (รอ ${waitCnt} คน)`, `🔔 第 ${game.trick}/10 手：从手牌暗选 1 张 (还剩 ${waitCnt} 人)`)
      : `⏳ ${L(ctx, `เลือกไพ่แล้ว รอเพื่อนอีก ${waitCnt} คน...`, `已选牌，等待其余 ${waitCnt} 人...`)}`;
  }

  const playersHtml = game.players
    .map((p) => {
      const hex = ctx.colorInfo?.(p.color)?.hex || '#22c55e';
      const thinkHtml = ctx.thinkTimerChipHtml ? ctx.thinkTimerChipHtml(p.id) : '';
      const active =
        (game.phase === 'selecting' && !p.hasSelected) || (game.phase === 'choose_row' && game.pendingRowChooserId === p.id);
      return `
        <div class="sn-player-card ${active ? 'is-turn' : ''} ${p.id === self?.id ? 'is-me' : ''}" data-player-id="${ctx.escapeHtml(p.id)}">
          <div class="sn-player-top">
            <span class="sn-player-name"><span class="color-dot" style="background:${hex}"></span>${ctx.escapeHtml(p.name)} ${thinkHtml}</span>
            <span class="sn-bull-pill">🐂 ${p.bullheads}/${game.targetBullheads}</span>
          </div>
          <div style="font-size:0.73rem;color:#bbf7d0">
            🃏 ${p.handCount} • ${
              game.phase === 'selecting'
                ? p.hasSelected
                  ? `✅ ${L(ctx, 'เลือกแล้ว', '已选牌')}`
                  : `⏳ ${L(ctx, 'กำลังเลือก...', '思考中...')}`
                : `${L(ctx, 'รอบนี้', '本轮')}: +${p.roundBullheads} 🐂`
            }
          </div>
        </div>
      `;
    })
    .join('');

  const rowsHtml = (game.rows || [])
    .map((row, rIdx) => {
      const bSum = row.reduce((s, c) => s + (c.bullheads || 0), 0);
      const slots = [];
      for (let i = 0; i < 5; i += 1) {
        if (row[i]) slots.push(cardHtml(row[i]));
        else slots.push(`<div class="sn-slot-empty">${i + 1}/5</div>`);
      }
      slots.push(`<div class="sn-slot-danger">6! 💥</div>`);
      return `
        <div class="sn-row-lane ${needChooseRow ? 'can-choose' : ''}" ${needChooseRow ? `data-sn-choose-row="${rIdx}"` : ''}>
          <div class="sn-row-meta">
            <span>${L(ctx, 'แถว', '第')} ${rIdx + 1}${L(ctx, '', '行')}</span>
            <span style="color:#fca5a5">${bSum} 🐂</span>
          </div>
          ${slots.join('')}
        </div>
      `;
    })
    .join('');

  const logsHtml = (game.logs || [])
    .slice()
    .reverse()
    .map(
      (entry) =>
        `<div class="log-entry"><span class="log-yr">R${entry.round || 1}</span><span>${ctx.escapeHtml(ctx.localizeText?.(entry.msg) || entry.msg)}</span></div>`
    )
    .join('');

  root.dataset.snMob = snMobTab;
  root.innerHTML = `
    <header class="sn-topbar">
      <div class="sn-topbar-left">
        <span class="sn-brand">🐂 6 Nimmt!</span>
        <span class="sn-pill">${L(ctx, 'รอบ', '第')} ${game.round} • ${L(ctx, 'ตา', '手')} ${game.trick}/10</span>
        <div class="sn-turn-banner ${canPickCard || needChooseRow ? 'is-mine' : ''}">${turnStatus}</div>
      </div>
      <div class="sn-topbar-right">
        <button id="btn-sn-sound" class="btn btn-sm btn-outline" type="button">${ctx.soundEnabled ? ctx.t('soundOn') : ctx.t('soundOff')}</button>
        <button id="btn-sn-practice" class="btn btn-sm btn-practice-accent" type="button">🎓 ${L(ctx, 'ฝึกสอน', '教学')}</button>
        <button id="btn-sn-rules" class="btn btn-sm btn-outline" type="button">📖 ${L(ctx, 'กติกา', '规则')}</button>
        <button id="btn-sn-lang" class="btn btn-sm btn-outline" type="button">${ctx.isZh?.() ? '🌐 ไทย' : '🌐 中文'}</button>
        <button id="btn-sn-menu" class="btn btn-sm btn-outline" type="button">☰ ${L(ctx, 'เมนู', '菜单')}</button>
      </div>
    </header>

    ${ctx.renderCoachBarHtml ? ctx.renderCoachBarHtml(snapshot) : ''}

    <section class="sn-players-strip">${playersHtml}</section>

    <div class="sn-mob-tabs">
      <button type="button" class="sn-mob-btn ${snMobTab === 'board' ? 'active' : ''}" data-sn-mob="board">🐂 ${L(ctx, 'กระดาน & ไพ่ฉัน', '牌行与手牌')}</button>
      <button type="button" class="sn-mob-btn ${snMobTab === 'log' ? 'active' : ''}" data-sn-mob="log">📜 ${L(ctx, 'บันทึก & แชท', '记录与聊天')}</button>
    </div>

    <div class="sn-main-grid">
      <div class="sn-left-col">
        <section class="sn-rows-board">${rowsHtml}</section>

        ${
          isSpec
            ? ''
            : `<section class="sn-hand-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                  <strong>🖐️ ${L(ctx, `ไพ่ในมือ (${self?.handCount || 0} ใบ)`, `你的手牌 (${self?.handCount || 0} 张)`)}</strong>
                  ${
                    self?.selectedCard
                      ? `<span style="color:#fde047;font-weight:800">✅ ${L(ctx, `เลือกเลข ${self.selectedCard.number} แล้ว รอเปิดพร้อมกัน`, `已选 ${self.selectedCard.number}，等待亮牌`)}</span>`
                      : ''
                  }
                </div>
                <div class="sn-hand-grid">
                  ${(self?.hand || []).map((c) => cardHtml(c, { handBtn: true, disabled: !canPickCard })).join('')}
                </div>
              </section>`
        }
      </div>

      <aside class="sn-feed-panel">
        <div class="feed-tabs">
          <button type="button" class="feed-tab ${snFeedTab === 'log' ? 'active' : ''}" data-sn-feed="log">📜 ${L(ctx, 'บันทึกเหตุการณ์', '对局记录')}</button>
          <button type="button" class="feed-tab ${snFeedTab === 'chat' ? 'active' : ''}" data-sn-feed="chat">💬 ${L(ctx, 'แชทในห้อง', '聊天')} (${(snapshot.chat || []).length})</button>
        </div>
        ${
          snFeedTab === 'log'
            ? `<div class="game-log">${logsHtml}</div>`
            : `<div class="chat-box-wrap" style="display:flex;flex-direction:column;gap:8px">
                 <div class="chat-messages">${ctx.formatChatMessagesHtml ? ctx.formatChatMessagesHtml(snapshot.chat || []) : ''}</div>
                 <form id="sn-chat-form" class="chat-form">
                   <input id="sn-chat-input" type="text" maxlength="200" placeholder="${L(ctx, 'พิมพ์ข้อความ...', '输入消息...')}" />
                   <button type="submit" class="btn btn-sm btn-primary">${L(ctx, 'ส่ง', '发送')}</button>
                 </form>
               </div>`
        }
      </aside>
    </div>
  `;

  root.querySelector('#btn-sn-sound').onclick = () => ctx.onToggleSound?.();
  root.querySelector('#btn-sn-practice').onclick = () => ctx.openGameGuideModal?.('sixnimmt', { initialTab: 'practice' });
  root.querySelector('#btn-sn-rules').onclick = () => ctx.openGameGuideModal?.('sixnimmt', { initialTab: 'guide' });
  root.querySelector('#btn-sn-lang').onclick = () => ctx.toggleLang?.();
  root.querySelector('#btn-sn-menu').onclick = () => ctx.openGameMenuModal?.();

  root.querySelectorAll('[data-sn-mob]').forEach((b) => {
    b.onclick = () => {
      snMobTab = b.getAttribute('data-sn-mob');
      renderSixNimmtGame(root, snapshot, ctx);
    };
  });
  root.querySelectorAll('[data-sn-feed]').forEach((b) => {
    b.onclick = () => {
      snFeedTab = b.getAttribute('data-sn-feed');
      renderSixNimmtGame(root, snapshot, ctx);
    };
  });

  if (canPickCard) {
    root.querySelectorAll('[data-sn-pick]').forEach((btn) => {
      btn.onclick = () => {
        ctx.SFX?.click?.();
        ctx.sendAction({ type: 'select_card', cardNumber: Number(btn.getAttribute('data-sn-pick')) });
      };
    });
  }

  if (needChooseRow) {
    root.querySelectorAll('[data-sn-choose-row]').forEach((rowEl) => {
      rowEl.onclick = () => {
        ctx.SFX?.click?.();
        ctx.sendAction({ type: 'choose_row', rowIndex: Number(rowEl.getAttribute('data-sn-choose-row')) });
      };
    });
  }

  const chatForm = root.querySelector('#sn-chat-form');
  if (chatForm) {
    chatForm.onsubmit = async (e) => {
      e.preventDefault();
      const inp = root.querySelector('#sn-chat-input');
      const text = inp?.value?.trim();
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

  openSixNimmtModalIfNeeded(game, snapshot, ctx);
}
