// SCOUT — Circus Double-Ended Ladder-Climbing UI

let scSelStart = null;
let scSelEnd = null;
let scScoutMode = null; // null | { end: 'left'|'right', flip: false, useScoutAndShow: false }
let scFeedTab = 'log';
let scMobTab = 'board';
let scLastModalKey = null;

export function resetScoutUiState() {
  scSelStart = null;
  scSelEnd = null;
  scScoutMode = null;
  scFeedTab = 'log';
  scMobTab = 'board';
  scLastModalKey = null;
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function evalPlayClient(cards) {
  if (!cards || !cards.length) return { valid: false };
  const vals = cards.map((c) => c.top);
  if (vals.length === 1) return { valid: true, kind: 'single', length: 1, rank: vals[0] };
  if (vals.every((v) => v === vals[0])) return { valid: true, kind: 'match', length: vals.length, rank: vals[0] };
  const step = vals[1] - vals[0];
  if (step === 1 || step === -1) {
    for (let i = 1; i < vals.length; i += 1) {
      if (vals[i] - vals[i - 1] !== step) return { valid: false };
    }
    return { valid: true, kind: 'run', length: vals.length, rank: Math.max(...vals) };
  }
  return { valid: false };
}

function beatsClient(playEval, activeEval) {
  if (!playEval?.valid) return false;
  if (!activeEval || !activeEval.length) return true;
  if (playEval.length !== activeEval.length) return playEval.length > activeEval.length;
  if (playEval.length >= 2 && playEval.kind !== activeEval.kind) return playEval.kind === 'match';
  return playEval.rank > activeEval.rank;
}

function fmtScNum(n) {
  return n === 6 || n === 9 ? `<span class="sc-under">${n}</span>` : `${n}`;
}

function scoutCardHtml(card, { clickable = false, selected = false, extraAttr = '' } = {}) {
  return `
    <div class="sc-card ${clickable ? 'is-clickable' : ''} ${selected ? 'is-selected' : ''}" ${extraAttr}>
      <div class="sc-card-top-val">${fmtScNum(card.top)}</div>
      <div class="sc-card-mid"></div>
      <div class="sc-card-bot-val">${fmtScNum(card.bottom)}</div>
    </div>
  `;
}

function openScoutModalsIfNeeded(game, snapshot, ctx) {
  if (game.phase !== 'round_summary' && game.phase !== 'gameover') return;
  const key = `sc:${game.phase}:${game.round}:${game.winnerIds?.join(',') || ''}`;
  if (scLastModalKey === key) return;
  scLastModalKey = key;

  const isOver = game.phase === 'gameover';
  const title = isOver
    ? L(ctx, '🏆 จบเกม SCOUT!', '🏆 杂技团巡演 (SCOUT) 结束！')
    : L(ctx, `🎪 สรุปคะแนนรอบที่ ${game.round}/${game.totalRounds}`, `🎪 第 ${game.round}/${game.totalRounds} 轮总结`);

  ctx.openModal(title, (body, footer) => {
    const rs = game.roundSummary;
    const winNames = game.players.filter((p) => game.winnerIds?.includes(p.id)).map((p) => p.name).join(', ');
    body.innerHTML = `
      <p style="margin-bottom:8px">${
        isOver
          ? `🎉 ${L(ctx, 'แชมป์:', '总冠军：')} <strong>${ctx.escapeHtml(winNames)}</strong>`
          : ctx.escapeHtml(ctx.localizeText?.(rs?.reasonText || '') || rs?.reasonText || '')
      }</p>
      <table style="width:100%;border-collapse:collapse;font-size:0.84rem">
        <thead><tr style="border-bottom:2px solid #cbd5e1;text-align:left">
          <th style="padding:5px">${L(ctx, 'ผู้เล่น', '玩家')}</th>
          <th style="padding:5px;text-align:center">+${L(ctx, 'กินไพ่', '吃牌')}</th>
          <th style="padding:5px;text-align:center">+${L(ctx, 'ชิป', '筹码')}</th>
          <th style="padding:5px;text-align:center">-${L(ctx, 'เหลือมือ', '余牌')}</th>
          <th style="padding:5px;text-align:center">${L(ctx, 'รอบนี้', '本轮')}</th>
          <th style="padding:5px;text-align:center">${L(ctx, 'รวม', '总分')}</th>
        </tr></thead>
        <tbody>
          ${(rs?.rows || [])
            .map((r) => {
              const isW = game.winnerIds?.includes(r.id);
              return `<tr style="${isW ? 'background:rgba(250,204,21,0.2);font-weight:800' : ''}">
                <td style="padding:5px">${r.isRoundWinner ? '⭐ ' : ''}${ctx.escapeHtml(r.name)}</td>
                <td style="padding:5px;text-align:center">${r.capturedCount}</td>
                <td style="padding:5px;text-align:center">${r.chipBonus}</td>
                <td style="padding:5px;text-align:center;color:#b91c1c">-${r.handPenalty}</td>
                <td style="padding:5px;text-align:center;font-weight:800">${r.delta >= 0 ? `+${r.delta}` : r.delta}</td>
                <td style="padding:5px;text-align:center;font-weight:900">${r.totalScore}</td>
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    `;

    if (!isOver && snapshot.viewerRole !== 'spectator') {
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      btn.textContent = L(ctx, '🎪 เริ่มรอบถัดไป', '🎪 开始下一轮');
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

export function renderScoutGame(root, snapshot, ctx) {
  const game = snapshot?.game;
  if (!root || !game) return;

  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';
  const curId = game.currentTurnPlayerId;
  const isFlipPhase = game.phase === 'flip_choice';
  const needsMyFlip = !isSpec && isFlipPhase && !self?.flippedChosen;
  const isMyTurn = !isSpec && game.phase === 'playing' && curId === self?.id;

  const myHand = self?.hand || [];
  if (scSelStart !== null && (scSelStart >= myHand.length || scSelEnd >= myHand.length)) {
    scSelStart = null;
    scSelEnd = null;
  }

  let turnStatus = '';
  const curP = game.players.find((p) => p.id === curId);
  if (game.phase === 'gameover') {
    const winNames = game.players.filter((p) => game.winnerIds?.includes(p.id)).map((p) => p.name).join(', ');
    turnStatus = `🏆 ${L(ctx, 'จบเกม — แชมป์:', '总冠军：')} ${winNames}`;
  } else if (isFlipPhase) {
    const waitCnt = game.players.filter((p) => !p.flippedChosen).length;
    turnStatus = needsMyFlip
      ? L(ctx, '🔄 ตาเตรียมตัว: เลือกกลับด้านไพ่ทั้งมือ (Flip) หรือใช้ด้านเดิม!', '🔄 准备阶段：选择是否翻转整副手牌！')
      : L(ctx, `🔄 รอผู้เล่นอื่นเลือก Flip (${waitCnt} คน)`, `🔄 等待其他玩家选择翻转 (${waitCnt} 人)`);
  } else if (game.phase === 'round_summary') {
    turnStatus = L(ctx, '📊 รอเริ่มรอบถัดไป...', '📊 等待进入下一轮...');
  } else if (curP) {
    turnStatus =
      curP.id === self?.id
        ? game.pendingShowOnlyPlayerId
          ? L(ctx, '⚡ Scout & Show: เลือกชุดไพ่ Show ที่ชนะโต๊ะเลย!', '⚡ 双重行动：请立即打出能压过桌面的 Show 组合！')
          : L(ctx, '🔔 ตาคุณ: แตะช่วงการ์ดติดกันในมือเพื่อ Show หรือกดหยิบจากขอบเวที (Scout)!', '🔔 你的回合：框选相邻手牌 Show 出场，或从桌面边缘 Scout！')
        : `${curP.name}: ${L(ctx, 'กำลังวางแผนแสดงโชว์...', '正在思考出牌...')}`;
  }

  const playersHtml = game.players
    .map((p) => {
      const hex = ctx.colorInfo?.(p.color)?.hex || '#e11d48';
      const thinkHtml = ctx.thinkTimerChipHtml ? ctx.thinkTimerChipHtml(p.id) : '';
      const isOwner = game.activeOwnerId === p.id;
      return `
        <div class="sc-player-card ${p.id === curId ? 'is-turn' : ''} ${p.id === self?.id ? 'is-me' : ''}" data-player-id="${ctx.escapeHtml(p.id)}">
          <div class="sc-player-top">
            <span class="sc-player-name"><span class="color-dot" style="background:${hex}"></span>${ctx.escapeHtml(p.name)} ${isOwner ? '🎭' : ''} ${thinkHtml}</span>
            <span class="sc-score-pill">${p.score} VP</span>
          </div>
          <div style="font-size:0.74rem;color:#fde68a">
            🖐️ ${p.handCount} • 🏆 +${p.capturedCount} • ${
              game.isTwoPlayer
                ? `🪙 ${p.twoPlayerScoutChips}/3`
                : `⚡ ${p.scoutAndShowAvailable ? L(ctx, 'พร้อมใช้', '可用') : L(ctx, 'ใช้แล้ว', '已用')}`
            }
          </div>
        </div>
      `;
    })
    .join('');

  const selSlice = scSelStart !== null && scSelEnd !== null ? myHand.slice(scSelStart, scSelEnd + 1) : [];
  const selEval = evalPlayClient(selSlice);
  const canShowSelected = isMyTurn && !scScoutMode && beatsClient(selEval, game.activeEval);

  const canScoutTable =
    isMyTurn &&
    !game.pendingShowOnlyPlayerId &&
    (game.activeSet?.length || 0) > 0 &&
    (!game.isTwoPlayer || (self?.twoPlayerScoutChips || 0) > 0);

  const ownerPlayer = game.players.find((p) => p.id === game.activeOwnerId);

  const handCardsOrSlots = [];
  if (scScoutMode) {
    for (let idx = 0; idx <= myHand.length; idx += 1) {
      handCardsOrSlots.push(`<button type="button" class="sc-insert-slot" data-sc-insert="${idx}" title="${L(ctx, 'เสียบตรงนี้', '插入此处')}">+</button>`);
      if (idx < myHand.length) handCardsOrSlots.push(scoutCardHtml(myHand[idx]));
    }
  } else {
    myHand.forEach((c, idx) => {
      const sel = scSelStart !== null && idx >= scSelStart && idx <= scSelEnd;
      handCardsOrSlots.push(
        scoutCardHtml(c, {
          clickable: isMyTurn,
          selected: sel,
          extraAttr: `data-sc-hand-idx="${idx}"`,
        })
      );
    });
  }

  const logsHtml = (game.logs || [])
    .slice()
    .reverse()
    .map(
      (entry) =>
        `<div class="log-entry"><span class="log-yr">R${entry.round || 1}</span><span>${ctx.escapeHtml(ctx.localizeText?.(entry.msg) || entry.msg)}</span></div>`
    )
    .join('');

  root.dataset.scMob = scMobTab;
  root.innerHTML = `
    <header class="sc-topbar">
      <div class="sc-topbar-left">
        <span class="sc-brand">🎪 SCOUT</span>
        <span class="sc-pill">${L(ctx, 'รอบที่', '第')} ${game.round}/${game.totalRounds}</span>
        <div class="sc-turn-banner ${isMyTurn || needsMyFlip ? 'is-mine' : ''}">${turnStatus}</div>
      </div>
      <div class="sc-topbar-right">
        <button id="btn-sc-sound" class="btn btn-sm btn-outline" type="button">${ctx.soundEnabled ? ctx.t('soundOn') : ctx.t('soundOff')}</button>
        <button id="btn-sc-practice" class="btn btn-sm btn-practice-accent" type="button">🎓 ${L(ctx, 'ฝึกสอน', '教学')}</button>
        <button id="btn-sc-rules" class="btn btn-sm btn-outline" type="button">📖 ${L(ctx, 'กติกา', '规则')}</button>
        <button id="btn-sc-lang" class="btn btn-sm btn-outline" type="button">${ctx.isZh?.() ? '🌐 ไทย' : '🌐 中文'}</button>
        <button id="btn-sc-menu" class="btn btn-sm btn-outline" type="button">☰ ${L(ctx, 'เมนู', '菜单')}</button>
      </div>
    </header>

    ${ctx.renderCoachBarHtml ? ctx.renderCoachBarHtml(snapshot) : ''}

    <section class="sc-players-strip">${playersHtml}</section>

    <div class="sc-mob-tabs">
      <button type="button" class="sc-mob-btn ${scMobTab === 'board' ? 'active' : ''}" data-sc-mob="board">🎪 ${L(ctx, 'เวที & ไพ่ฉัน', '舞台与手牌')}</button>
      <button type="button" class="sc-mob-btn ${scMobTab === 'log' ? 'active' : ''}" data-sc-mob="log">📜 ${L(ctx, 'บันทึก & แชท', '记录与聊天')}</button>
    </div>

    <div class="sc-main-grid">
      <div class="sc-left-col">
        <section class="sc-stage-panel">
          <div style="font-weight:800;font-size:0.88rem;color:#fde68a">
            🎭 ${L(ctx, 'ชุดแสดงบนเวทีกลาง', '舞台当前组合')}${ownerPlayer ? ` (${ctx.escapeHtml(ownerPlayer.name)})` : ''}
            ${game.activeEval ? `• ${game.activeEval.kind === 'match' ? L(ctx, 'เลขซ้ำ', '豹子/对子') : game.activeEval.kind === 'run' ? L(ctx, 'เลขเรียง', '顺子') : L(ctx, 'เดี่ยว', '单张')} ${game.activeEval.length} (Rank ${game.activeEval.rank})` : ''}
          </div>
          <div class="sc-cards-row">
            ${
              game.activeSet?.length
                ? game.activeSet.map((c) => scoutCardHtml(c)).join('')
                : `<span class="muted-label" style="color:#fda4af">${L(ctx, 'เวทียังว่าง — ลงชุดใดก็ได้!', '舞台为空 — 可任意打出一组！')}</span>`
            }
          </div>
          ${
            canScoutTable
              ? `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px">
                   <button type="button" class="btn btn-sm btn-secondary" data-sc-start-scout="left">⬅️ ${L(ctx, `หยิบซ้าย (${game.activeSet[0].top}/${game.activeSet[0].bottom})`, `拿最左 (${game.activeSet[0].top}/${game.activeSet[0].bottom})`)}</button>
                   ${
                     game.activeSet.length > 1
                       ? `<button type="button" class="btn btn-sm btn-secondary" data-sc-start-scout="right">${L(ctx, `หยิบขวา (${game.activeSet.at(-1).top}/${game.activeSet.at(-1).bottom})`, `拿最右 (${game.activeSet.at(-1).top}/${game.activeSet.at(-1).bottom})`)} ➡️</button>`
                       : ''
                   }
                 </div>`
              : ''
          }
        </section>

        ${
          isSpec
            ? ''
            : `<section class="sc-hand-panel">
                <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">
                  <strong>✋ ${L(ctx, `ไพ่ในมือ (${myHand.length} ใบ — ห้ามสลับลำดับ!)`, `你的手牌 (${myHand.length} 张 — 禁止调整顺序！)`)}</strong>
                  <div style="display:flex;flex-wrap:wrap;gap:6px">
                    ${
                      needsMyFlip
                        ? `<button type="button" id="btn-sc-keep-dir" class="btn btn-sm btn-primary">✓ ${L(ctx, 'ใช้ด้านนี้', '保持此面')}</button>
                           <button type="button" id="btn-sc-flip-dir" class="btn btn-sm btn-secondary">🔄 ${L(ctx, 'กลับด้านทั้งมือ (Flip)', '整手翻转上下')}</button>`
                        : ''
                    }
                    ${
                      canShowSelected
                        ? `<button type="button" id="btn-sc-show" class="btn btn-sm btn-primary">🎪 Show! (${selSlice.map((c) => c.top).join(', ')})</button>`
                        : ''
                    }
                    ${
                      scSelStart !== null
                        ? `<button type="button" id="btn-sc-clear-sel" class="btn btn-sm btn-ghost">✕ ${L(ctx, 'ยกเลิกเลือก', '取消')}</button>`
                        : ''
                    }
                    ${
                      scScoutMode
                        ? `<button type="button" id="btn-sc-flip-pick" class="btn btn-sm btn-secondary">🔄 ${L(ctx, 'สลับหัว-ท้าย', '翻转待插牌')}: ${scScoutMode.flip ? game.activeSet[scScoutMode.end === 'left' ? 0 : game.activeSet.length - 1]?.bottom : game.activeSet[scScoutMode.end === 'left' ? 0 : game.activeSet.length - 1]?.top}</button>
                           ${
                             !game.isTwoPlayer && self?.scoutAndShowAvailable
                               ? `<button type="button" id="btn-sc-toggle-combo" class="btn btn-sm ${scScoutMode.useScoutAndShow ? 'btn-primary' : 'btn-outline'}">⚡ Scout &amp; Show: ${scScoutMode.useScoutAndShow ? 'ON' : 'OFF'}</button>`
                               : ''
                           }
                           <button type="button" id="btn-sc-cancel-scout" class="btn btn-sm btn-ghost">✕ ${L(ctx, 'ยกเลิก', '取消')}</button>`
                        : ''
                    }
                  </div>
                </div>
                <div class="sc-cards-row">${handCardsOrSlots.join('')}</div>
              </section>`
        }
      </div>

      <aside class="sc-feed-panel">
        <div class="feed-tabs">
          <button type="button" class="feed-tab ${scFeedTab === 'log' ? 'active' : ''}" data-sc-feed="log">📜 ${L(ctx, 'บันทึกเหตุการณ์', '对局记录')}</button>
          <button type="button" class="feed-tab ${scFeedTab === 'chat' ? 'active' : ''}" data-sc-feed="chat">💬 ${L(ctx, 'แชทในห้อง', '聊天')} (${(snapshot.chat || []).length})</button>
        </div>
        ${
          scFeedTab === 'log'
            ? `<div class="game-log">${logsHtml}</div>`
            : `<div class="chat-box-wrap" style="display:flex;flex-direction:column;gap:8px">
                 <div class="chat-messages">${ctx.formatChatMessagesHtml ? ctx.formatChatMessagesHtml(snapshot.chat || []) : ''}</div>
                 <form id="sc-chat-form" class="chat-form">
                   <input id="sc-chat-input" type="text" maxlength="200" placeholder="${L(ctx, 'พิมพ์ข้อความ...', '输入消息...')}" />
                   <button type="submit" class="btn btn-sm btn-primary">${L(ctx, 'ส่ง', '发送')}</button>
                 </form>
               </div>`
        }
      </aside>
    </div>
  `;

  root.querySelector('#btn-sc-sound').onclick = () => ctx.onToggleSound?.();
  root.querySelector('#btn-sc-practice').onclick = () => ctx.openGameGuideModal?.('scout', { initialTab: 'practice' });
  root.querySelector('#btn-sc-rules').onclick = () => ctx.openGameGuideModal?.('scout', { initialTab: 'guide' });
  root.querySelector('#btn-sc-lang').onclick = () => ctx.toggleLang?.();
  root.querySelector('#btn-sc-menu').onclick = () => ctx.openGameMenuModal?.();

  root.querySelectorAll('[data-sc-mob]').forEach((b) => {
    b.onclick = () => {
      scMobTab = b.getAttribute('data-sc-mob');
      renderScoutGame(root, snapshot, ctx);
    };
  });
  root.querySelectorAll('[data-sc-feed]').forEach((b) => {
    b.onclick = () => {
      scFeedTab = b.getAttribute('data-sc-feed');
      renderScoutGame(root, snapshot, ctx);
    };
  });

  if (needsMyFlip) {
    root.querySelector('#btn-sc-keep-dir').onclick = () => ctx.sendAction({ type: 'choose_flip', flip: false });
    root.querySelector('#btn-sc-flip-dir').onclick = () => ctx.sendAction({ type: 'choose_flip', flip: true });
  }

  if (isMyTurn && !scScoutMode) {
    root.querySelectorAll('[data-sc-hand-idx]').forEach((el) => {
      el.onclick = () => {
        ctx.SFX?.click?.();
        const idx = Number(el.getAttribute('data-sc-hand-idx'));
        if (scSelStart === null) {
          scSelStart = idx;
          scSelEnd = idx;
        } else if (idx === scSelStart && scSelStart === scSelEnd) {
          scSelStart = null;
          scSelEnd = null;
        } else {
          const lo = Math.min(scSelStart, idx);
          const hi = Math.max(scSelEnd, idx);
          scSelStart = lo;
          scSelEnd = hi;
        }
        renderScoutGame(root, snapshot, ctx);
      };
    });
  }

  const showBtn = root.querySelector('#btn-sc-show');
  if (showBtn) {
    showBtn.onclick = () => {
      ctx.SFX?.click?.();
      const s = scSelStart;
      const e = scSelEnd;
      scSelStart = null;
      scSelEnd = null;
      ctx.sendAction({ type: 'show', startIndex: s, endIndex: e });
    };
  }
  const clrBtn = root.querySelector('#btn-sc-clear-sel');
  if (clrBtn) {
    clrBtn.onclick = () => {
      scSelStart = null;
      scSelEnd = null;
      renderScoutGame(root, snapshot, ctx);
    };
  }

  root.querySelectorAll('[data-sc-start-scout]').forEach((b) => {
    b.onclick = () => {
      ctx.SFX?.click?.();
      scSelStart = null;
      scSelEnd = null;
      scScoutMode = { end: b.getAttribute('data-sc-start-scout'), flip: false, useScoutAndShow: false };
      renderScoutGame(root, snapshot, ctx);
    };
  });

  if (scScoutMode) {
    const flipBtn = root.querySelector('#btn-sc-flip-pick');
    if (flipBtn) {
      flipBtn.onclick = () => {
        scScoutMode.flip = !scScoutMode.flip;
        renderScoutGame(root, snapshot, ctx);
      };
    }
    const comboBtn = root.querySelector('#btn-sc-toggle-combo');
    if (comboBtn) {
      comboBtn.onclick = () => {
        scScoutMode.useScoutAndShow = !scScoutMode.useScoutAndShow;
        renderScoutGame(root, snapshot, ctx);
      };
    }
    const cancelBtn = root.querySelector('#btn-sc-cancel-scout');
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        scScoutMode = null;
        renderScoutGame(root, snapshot, ctx);
      };
    }
    root.querySelectorAll('[data-sc-insert]').forEach((slotBtn) => {
      slotBtn.onclick = () => {
        ctx.SFX?.click?.();
        const cfg = scScoutMode;
        scScoutMode = null;
        ctx.sendAction({
          type: 'scout',
          end: cfg.end,
          flip: cfg.flip,
          insertIndex: Number(slotBtn.getAttribute('data-sc-insert')),
          useScoutAndShow: cfg.useScoutAndShow,
        });
      };
    });
  }

  const chatForm = root.querySelector('#sc-chat-form');
  if (chatForm) {
    chatForm.onsubmit = async (e) => {
      e.preventDefault();
      const inp = root.querySelector('#sc-chat-input');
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

  openScoutModalsIfNeeded(game, snapshot, ctx);
}
