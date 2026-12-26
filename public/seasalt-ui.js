// Sea Salt & Paper (+ Extra Salt Expansion) — Origami Tabletop Frontend UI

let sspSelectedUids = new Set();
let sspFeedTab = 'log';
let sspMobTab = 'board';
let sspLastModalKey = null;

export function resetSeaSaltUiState() {
  sspSelectedUids = new Set();
  sspFeedTab = 'log';
  sspMobTab = 'board';
  sspLastModalKey = null;
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function getCardTypeMeta(typeId, ctx) {
  const meta = ctx.CONFIG?.SEASALT?.CARD_TYPES?.[typeId];
  if (!meta) return { name: typeId, shortDesc: '' };
  return {
    ...meta,
    label: ctx.isZh?.() ? meta.nameZh : meta.name,
    desc: ctx.isZh?.() ? meta.shortDescZh : meta.shortDesc,
  };
}

function getColorMeta(colorId, ctx) {
  const c = ctx.CONFIG?.SEASALT?.COLORS?.[colorId];
  if (!c) return { name: colorId, bg: '#cbd5e1', fg: '#0f172a', border: '#64748b', symbol: '◆' };
  return { ...c, label: ctx.isZh?.() ? c.nameZh : c.name };
}

function origamiSvg(type) {
  const shapes = {
    crab: `<polygon points="36,12 56,28 49,48 23,48 16,28" fill="#ea580c" stroke="#431407" stroke-width="2"/><polygon points="16,28 5,15 15,9 24,22" fill="#fb923c" stroke="#431407" stroke-width="1.8"/><polygon points="56,28 67,15 57,9 48,22" fill="#fb923c" stroke="#431407" stroke-width="1.8"/><circle cx="30" cy="26" r="2.2" fill="#1e293b"/><circle cx="42" cy="26" r="2.2" fill="#1e293b"/>`,
    boat: `<polygon points="12,38 60,38 50,52 22,52" fill="#fde68a" stroke="#1e293b" stroke-width="2"/><polygon points="36,8 17,36 36,36" fill="#0284c7" stroke="#1e293b" stroke-width="2"/><polygon points="36,8 55,36 36,36" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>`,
    fish: `<polygon points="12,30 34,15 52,30 34,45" fill="#facc15" stroke="#422006" stroke-width="2"/><polygon points="50,30 64,17 60,30 64,43" fill="#fde047" stroke="#422006" stroke-width="2"/><circle cx="24" cy="27" r="2.2" fill="#0f172a"/>`,
    shark: `<polygon points="8,34 30,18 44,10 43,21 63,29 44,44 18,42" fill="#334155" stroke="#0f172a" stroke-width="2"/><polygon points="22,34 38,34 32,42" fill="#e2e8f0"/><circle cx="20" cy="29" r="2" fill="#fef08a"/>`,
    swimmer: `<polygon points="12,38 30,26 48,30 60,38 34,46" fill="#fdba74" stroke="#7c2d12" stroke-width="2"/><polygon points="30,26 24,14 38,20" fill="#fb923c" stroke="#7c2d12" stroke-width="1.8"/><circle cx="48" cy="22" r="5" fill="#fed7aa" stroke="#7c2d12" stroke-width="1.8"/>`,
    shell: `<polygon points="36,12 58,28 50,48 22,48 14,28" fill="#fef3c7" stroke="#78350f" stroke-width="2"/><line x1="36" y1="48" x2="22" y2="20" stroke="#b45309" stroke-width="1.6"/><line x1="36" y1="48" x2="36" y2="12" stroke="#b45309" stroke-width="1.6"/><line x1="36" y1="48" x2="50" y2="20" stroke="#b45309" stroke-width="1.6"/>`,
    octopus: `<polygon points="36,8 52,20 46,35 26,35 20,20" fill="#a855f7" stroke="#3b0764" stroke-width="2"/><polygon points="24,35 14,50 22,50 30,35" fill="#c084fc" stroke="#3b0764" stroke-width="1.6"/><polygon points="36,35 32,52 40,52" fill="#c084fc" stroke="#3b0764" stroke-width="1.6"/><polygon points="48,35 58,50 50,50 42,35" fill="#c084fc" stroke="#3b0764" stroke-width="1.6"/><circle cx="31" cy="24" r="2" fill="#fff"/><circle cx="41" cy="24" r="2" fill="#fff"/>`,
    penguin: `<polygon points="36,8 48,22 46,48 26,48 24,22" fill="#1e293b" stroke="#0f172a" stroke-width="2"/><polygon points="36,22 43,32 41,47 31,47 29,32" fill="#ffffff"/><polygon points="36,16 44,19 36,22" fill="#f97316"/>`,
    sailor: `<polygon points="24,26 48,26 54,50 18,50" fill="#1d4ed8" stroke="#0f172a" stroke-width="2"/><polygon points="27,16 45,16 42,26 30,26" fill="#fed7aa" stroke="#0f172a" stroke-width="1.8"/><polygon points="25,16 47,16 42,9 30,9" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>`,
    mermaid: `<polygon points="36,14 48,28 42,42 30,42 24,28" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><polygon points="30,42 18,54 36,48 54,54 42,42" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/><polygon points="28,10 36,6 44,10 36,16" fill="#facc15" stroke="#854d0e" stroke-width="1.5"/>`,
    lighthouse: `<polygon points="28,50 44,50 40,18 32,18" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/><polygon points="31,18 41,18 36,8" fill="#ef4444" stroke="#0f172a" stroke-width="2"/><polygon points="41,15 62,10 62,22" fill="#fef08a" opacity="0.85"/>`,
    shoal_of_fish: `<polygon points="10,20 26,13 33,20 26,27" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.6"/><polygon points="36,30 54,22 61,30 54,38" fill="#0284c7" stroke="#0c4a6e" stroke-width="1.6"/><polygon points="16,42 34,35 41,42 34,49" fill="#7dd3fc" stroke="#0c4a6e" stroke-width="1.6"/>`,
    penguin_colony: `<polygon points="24,14 33,26 31,48 17,48 15,26" fill="#1e293b" stroke="#0f172a" stroke-width="1.8"/><polygon points="47,16 56,28 54,48 40,48 38,28" fill="#334155" stroke="#0f172a" stroke-width="1.8"/>`,
    captain: `<polygon points="22,26 50,26 56,50 16,50" fill="#0f172a" stroke="#facc15" stroke-width="2"/><polygon points="24,15 48,15 45,9 27,9" fill="#0f172a" stroke="#facc15" stroke-width="2"/><circle cx="36" cy="21" r="5.5" fill="#fed7aa" stroke="#7c2d12" stroke-width="1.6"/>`,
    cast_of_crabs: `<polygon points="24,18 35,28 30,40 18,40 13,28" fill="#ea580c" stroke="#431407" stroke-width="1.8"/><polygon points="48,18 59,28 54,40 42,40 37,28" fill="#f97316" stroke="#431407" stroke-width="1.8"/>`,
    lobster: `<polygon points="36,10 47,26 42,48 30,48 25,26" fill="#dc2626" stroke="#450a0a" stroke-width="2"/><polygon points="25,22 10,12 16,7 28,18" fill="#ef4444" stroke="#450a0a" stroke-width="1.8"/><polygon points="47,22 62,12 56,7 44,18" fill="#ef4444" stroke="#450a0a" stroke-width="1.8"/>`,
    jellyfish: `<polygon points="18,28 24,13 48,13 54,28" fill="#f472b6" stroke="#500724" stroke-width="2"/><line x1="25" y1="28" x2="22" y2="50" stroke="#db2777" stroke-width="2.2"/><line x1="36" y1="28" x2="36" y2="52" stroke="#db2777" stroke-width="2.2"/><line x1="47" y1="28" x2="50" y2="50" stroke="#db2777" stroke-width="2.2"/>`,
    starfish: `<polygon points="36,8 42,23 58,23 45,33 50,49 36,39 22,49 27,33 14,23 30,23" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>`,
    seahorse: `<polygon points="36,9 49,17 44,29 48,40 36,51 28,45 34,34 26,23" fill="#fef08a" stroke="#713f12" stroke-width="2"/><polygon points="48,16 57,17 49,21" fill="#fde047" stroke="#713f12" stroke-width="1.6"/>`,
  };
  return `<svg width="68" height="54" viewBox="0 0 72 58" aria-hidden="true">${shapes[type] || shapes.fish}</svg>`;
}

function renderCardHtml(card, ctx, { interactive = false, selected = false, pairHint = false, extraAttr = '' } = {}) {
  if (!card) return '';
  const tm = getCardTypeMeta(card.type, ctx);
  const cm = getColorMeta(card.color, ctx);
  const classes = ['ssp-card'];
  if (interactive) classes.push('is-interactive');
  if (selected) classes.push('is-selected');
  if (pairHint) classes.push('is-pair-hint');

  return `
    <div class="${classes.join(' ')}" ${extraAttr}
      style="--card-bg:${cm.bg};--card-fg:${cm.fg};--card-border:${cm.border}"
      title="${ctx.escapeHtml(tm.desc)}">
      <div class="ssp-card-top">
        <span class="ssp-card-color-badge">${cm.symbol} ${ctx.escapeHtml(cm.label)}</span>
        ${card.expansion ? '<span class="ssp-star-tag">★</span>' : ''}
      </div>
      <div class="ssp-card-art">${origamiSvg(card.type)}</div>
      <div class="ssp-card-title">${ctx.escapeHtml(tm.label)}</div>
      <div class="ssp-card-sub">${ctx.escapeHtml(tm.desc)}</div>
    </div>
  `;
}

function checkSelectedCombo(hand) {
  const chosen = (hand || []).filter((c) => sspSelectedUids.has(c.uid));
  if (chosen.length === 2) {
    const [a, b] = chosen;
    const t = [a.type, b.type].sort().join('+');
    if (
      t === 'crab+crab' ||
      t === 'boat+boat' ||
      t === 'fish+fish' ||
      t === 'shark+swimmer' ||
      t === 'crab+lobster' ||
      t === 'jellyfish+swimmer'
    ) {
      return { valid: true, mode: 'duo', cards: chosen };
    }
  }
  if (chosen.length === 3) {
    const sfIdx = chosen.findIndex((c) => c.type === 'starfish');
    if (sfIdx >= 0) {
      const rest = chosen.filter((_, i) => i !== sfIdx);
      const t = [rest[0].type, rest[1].type].sort().join('+');
      if (
        t === 'crab+crab' ||
        t === 'boat+boat' ||
        t === 'fish+fish' ||
        t === 'shark+swimmer' ||
        t === 'crab+lobster' ||
        t === 'jellyfish+swimmer'
      ) {
        return { valid: true, mode: 'trio', cards: chosen };
      }
    }
  }
  return { valid: false, mode: null, cards: chosen };
}

function openSubactionModalIfNeeded(game, snapshot, ctx) {
  const pend = game.pending;
  const viewerId = snapshot.viewerId;
  if (!pend || pend.playerId !== viewerId) return;

  const modalKey = `${game.round}:${game.turnNumber}:${pend.type}:${pend.cards?.length || 0}`;
  if (sspLastModalKey === modalKey && ctx.isModalOpen?.()) return;
  sspLastModalKey = modalKey;

  if (pend.type === 'draw_keep') {
    let keepIdx = 0;
    let pile = game.discardLeftCount === 0 ? 'left' : game.discardRightCount === 0 ? 'right' : 'left';
    const leftForced = game.discardLeftCount === 0 && game.discardRightCount > 0;
    const rightForced = game.discardRightCount === 0 && game.discardLeftCount > 0;

    ctx.openModal(L(ctx, '🃏 จั่ว 2 ใบ — เลือกเก็บ 1 ทิ้ง 1', '🃏 抽 2 选 1 留牌'), (body, footer) => {
      const renderPicker = () => {
        body.innerHTML = `
          <div class="muted-label" style="margin-bottom:8px">${L(ctx, 'แตะการ์ดที่ต้องการเก็บเข้ามือ (อีกใบจะถูกทิ้งลงกองหงาย):', '点击选择要收入手牌的卡牌（另一张将放入明牌弃牌堆）：')}</div>
          <div class="ssp-modal-cards-grid">
            ${pend.cards
              .map((c, idx) =>
                renderCardHtml(c, ctx, {
                  interactive: true,
                  selected: idx === keepIdx,
                  extraAttr: `data-pick-keep="${idx}"`,
                })
              )
              .join('')}
          </div>
          <div style="margin-top:10px;text-align:center">
            <div class="muted-label" style="margin-bottom:6px">${
              leftForced
                ? L(ctx, 'กองทิ้งซ้ายว่างอยู่ — บังคับทิ้งลงกองซ้าย', '左侧弃牌堆为空 — 须放入左侧堆')
                : rightForced
                  ? L(ctx, 'กองทิ้งขวาว่างอยู่ — บังคับทิ้งลงกองขวา', '右侧弃牌堆为空 — 须放入右侧堆')
                  : L(ctx, 'เลือกกองทิ้งสำหรับใบที่เหลือ:', '选择放置弃牌的一侧：')
            }</div>
            <div style="display:flex;justify-content:center;gap:8px">
              <button type="button" class="btn btn-sm ${pile === 'left' ? 'btn-primary' : 'btn-outline'}" data-pile="left" ${rightForced ? 'disabled' : ''}>⬅️ ${L(ctx, 'ทิ้งกองซ้าย', '放入左侧堆')}</button>
              <button type="button" class="btn btn-sm ${pile === 'right' ? 'btn-primary' : 'btn-outline'}" data-pile="right" ${leftForced ? 'disabled' : ''}>${L(ctx, 'ทิ้งกองขวา', '放入右侧堆')} ➡️</button>
            </div>
          </div>
        `;
        body.querySelectorAll('[data-pick-keep]').forEach((el) => {
          el.onclick = () => {
            ctx.SFX?.click?.();
            keepIdx = Number(el.getAttribute('data-pick-keep'));
            renderPicker();
          };
        });
        body.querySelectorAll('[data-pile]').forEach((el) => {
          el.onclick = () => {
            ctx.SFX?.click?.();
            pile = el.getAttribute('data-pile');
            renderPicker();
          };
        });
      };
      renderPicker();

      const okBtn = document.createElement('button');
      okBtn.className = 'btn btn-primary';
      okBtn.textContent = L(ctx, 'ยืนยันเก็บการ์ดนี้', '确认留牌');
      okBtn.onclick = async () => {
        okBtn.disabled = true;
        await ctx.sendAction({ type: 'keep_drawn', keepIndex: keepIdx, discardPile: pile });
        ctx.closeModal();
      };
      footer.appendChild(okBtn);
    });
    return;
  }

  if (pend.type === 'crab_pick_discard') {
    ctx.openModal(L(ctx, '🦀 คู่ปู — เลือกหยิบไพ่ 1 ใบจากกองทิ้ง', '🦀 双蟹效果 — 从弃牌堆任选 1 张'), (body) => {
      const renderSide = (cards, side, title) =>
        cards.length
          ? `<div style="margin-bottom:10px"><strong>${title} (${cards.length})</strong><div class="ssp-modal-cards-grid">${cards
              .map((c, idx) => renderCardHtml(c, ctx, { interactive: true, extraAttr: `data-crab-side="${side}" data-crab-idx="${idx}"` }))
              .join('')}</div></div>`
          : '';
      body.innerHTML =
        renderSide(game.discardLeftCards || [], 'left', L(ctx, 'กองทิ้งซ้าย', '左侧弃牌堆')) +
        renderSide(game.discardRightCards || [], 'right', L(ctx, 'กองทิ้งขวา', '右侧弃牌堆'));
      body.querySelectorAll('[data-crab-idx]').forEach((el) => {
        el.onclick = async () => {
          ctx.SFX?.click?.();
          const pile = el.getAttribute('data-crab-side');
          const cardIndex = Number(el.getAttribute('data-crab-idx'));
          await ctx.sendAction({ type: 'resolve_crab', pile, cardIndex });
          ctx.closeModal();
        };
      });
    });
    return;
  }

  if (pend.type === 'shark_pick_target') {
    const targets = game.players.filter((p) => p.id !== viewerId && p.handCount > 0);
    ctx.openModal(L(ctx, '🦈 ฉลาม+นักว่ายน้ำ — เลือกคู่แข่งที่จะขโมยไพ่ลับ 1 ใบ', '🦈 鲨鱼+泳者 — 选择 1 位对手偷取手牌'), (body) => {
      body.innerHTML = targets
        .map(
          (t) => `<button type="button" class="choice-card" data-shark-target="${ctx.escapeHtml(t.id)}">
            <strong>${ctx.escapeHtml(t.name)}</strong> (${t.handCount} ${L(ctx, 'ใบในมือ', '张手牌')})
          </button>`
        )
        .join('');
      body.querySelectorAll('[data-shark-target]').forEach((btn) => {
        btn.onclick = async () => {
          ctx.SFX?.click?.();
          await ctx.sendAction({ type: 'resolve_shark', targetPlayerId: btn.getAttribute('data-shark-target') });
          ctx.closeModal();
        };
      });
    });
    return;
  }

  if (pend.type === 'lobster_pick_deck') {
    let keepIdx = 0;
    ctx.openModal(L(ctx, '🦞 ล็อบสเตอร์+ปู — เปิดดู 5 ใบ เลือกเก็บ 1 ใบ', '🦞 龙虾+螃蟹 — 看 5 张留 1 张'), (body, footer) => {
      const paint = () => {
        body.innerHTML = `<div class="ssp-modal-cards-grid">${pend.cards
          .map((c, idx) =>
            renderCardHtml(c, ctx, { interactive: true, selected: idx === keepIdx, extraAttr: `data-lob-idx="${idx}"` })
          )
          .join('')}</div>`;
        body.querySelectorAll('[data-lob-idx]').forEach((el) => {
          el.onclick = () => {
            ctx.SFX?.click?.();
            keepIdx = Number(el.getAttribute('data-lob-idx'));
            paint();
          };
        });
      };
      paint();
      const okBtn = document.createElement('button');
      okBtn.className = 'btn btn-primary';
      okBtn.textContent = L(ctx, 'เก็บใบนี้ & สับคืนกอง', '留下此牌并洗回其余');
      okBtn.onclick = async () => {
        okBtn.disabled = true;
        await ctx.sendAction({ type: 'resolve_lobster', keepIndex: keepIdx });
        ctx.closeModal();
      };
      footer.appendChild(okBtn);
    });
  }
}

function openRoundOrGameOverModalIfNeeded(game, snapshot, ctx) {
  if (game.phase !== 'round_summary' && game.phase !== 'gameover') return;
  const key = `summary:${game.phase}:${game.round}:${game.winnerIds?.join(',') || ''}`;
  if (sspLastModalKey === key) return;
  sspLastModalKey = key;

  const rs = game.roundSummary;
  const isOver = game.phase === 'gameover';
  const title = isOver
    ? L(ctx, '🏆 จบเกม Sea Salt & Paper!', '🏆 海盐与纸牌 对局结束！')
    : L(ctx, `📊 สรุปคะแนนรอบที่ ${game.round}`, `📊 第 ${game.round} 轮计分总结`);

  ctx.openModal(title, (body, footer) => {
    const winNames = game.players
      .filter((p) => game.winnerIds?.includes(p.id))
      .map((p) => p.name)
      .join(', ');
    const subtitle = isOver
      ? `🎉 ${L(ctx, 'ผู้ชนะ:', '获胜者：')} <strong>${ctx.escapeHtml(winNames)}</strong>`
      : rs?.type === 'last_chance'
        ? rs.betWon
          ? `⚡ ${ctx.escapeHtml(rs.callerName || '')} ${L(ctx, 'ชนะเดิมพัน LAST CHANCE!', '押注 LAST CHANCE 成功！')}`
          : `💥 ${ctx.escapeHtml(rs.callerName || '')} ${L(ctx, 'แพ้เดิมพัน LAST CHANCE!', '押注 LAST CHANCE 失败！')}`
        : rs?.type === 'deck_out'
          ? `📭 ${L(ctx, 'กองจั่วหมด — จบรอบแบบ 0 แต้มทุกคน', '牌库抽空 — 本轮全员 0 分')}`
          : `✋ ${ctx.escapeHtml(rs?.callerName || '')} ${L(ctx, 'ประกาศ STOP! คิดแต้มการ์ด', '宣告 STOP！结算卡牌分')}`;

    const rowsHtml = (rs?.rows || [])
      .map((r) => {
        const isW = game.winnerIds?.includes(r.id);
        return `<tr style="${isW ? 'background:rgba(250,204,21,0.18);font-weight:800' : ''}">
          <td>${isW ? '👑 ' : ''}${ctx.escapeHtml(r.name)}</td>
          <td style="text-align:center">${r.cardPoints}</td>
          <td style="text-align:center">${r.colorBonus}</td>
          <td style="text-align:center;font-weight:800;color:#15803d">+${r.delta}</td>
          <td style="text-align:center;font-weight:900">${r.totalScore} / ${game.targetScore}</td>
        </tr>`;
      })
      .join('');

    body.innerHTML = `
      <p style="margin-bottom:10px">${subtitle}</p>
      <table style="width:100%;border-collapse:collapse;font-size:0.86rem">
        <thead>
          <tr style="border-bottom:2px solid #cbd5e1;text-align:left">
            <th style="padding:6px 4px">${L(ctx, 'ผู้เล่น', '玩家')}</th>
            <th style="padding:6px 4px;text-align:center">${L(ctx, 'แต้มการ์ด', '牌分')}</th>
            <th style="padding:6px 4px;text-align:center">${L(ctx, 'โบนัสสี', '颜色奖')}</th>
            <th style="padding:6px 4px;text-align:center">${L(ctx, 'ได้รอบนี้', '本轮')}</th>
            <th style="padding:6px 4px;text-align:center">${L(ctx, 'รวม', '总分')}</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;

    const isHost = snapshot.hostId === snapshot.viewerId;
    if (!isOver && snapshot.viewerRole !== 'spectator') {
      const nextBtn = document.createElement('button');
      nextBtn.className = 'btn btn-primary';
      nextBtn.textContent = L(ctx, '🌊 เริ่มรอบถัดไป', '🌊 开始下一轮');
      nextBtn.onclick = async () => {
        nextBtn.disabled = true;
        await ctx.sendAction({ type: 'next_round' });
        ctx.closeModal();
      };
      footer.appendChild(nextBtn);
    } else if (isOver && isHost) {
      const rematchBtn = document.createElement('button');
      rematchBtn.className = 'btn btn-primary';
      rematchBtn.textContent = L(ctx, '🔄 เล่นใหม่อีกครั้ง', '🔄 再来一局');
      rematchBtn.onclick = async () => {
        rematchBtn.disabled = true;
        const res = await ctx.api(`/api/rooms/${snapshot.code}/restart`, { mode: 'rematch' });
        ctx.applyApiSnapshot(res);
        ctx.closeModal();
      };
      footer.appendChild(rematchBtn);
    } else {
      const okBtn = document.createElement('button');
      okBtn.className = 'btn btn-outline';
      okBtn.textContent = L(ctx, 'ดูผลบนกระดาน', '查看桌面');
      okBtn.onclick = () => ctx.closeModal();
      footer.appendChild(okBtn);
    }
  });
}

export function renderSeaSaltGame(root, snapshot, ctx) {
  const game = snapshot?.game;
  if (!root || !game) return;

  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';
  const curId = game.currentTurnPlayerId;
  const isMyTurn = !isSpec && curId === self?.id && game.phase !== 'round_summary' && game.phase !== 'gameover';
  const isMinePhase = isMyTurn ? 'is-mine' : '';

  // Clean stale selection UIDs when hand changes
  if (self?.hand) {
    const ownSet = new Set(self.hand.map((c) => c.uid));
    sspSelectedUids = new Set([...sspSelectedUids].filter((u) => ownSet.has(u)));
  }

  let turnStatusText = L(ctx, 'จบรอบแล้ว', '本轮已结束');
  const curPlayer = game.players.find((p) => p.id === curId);
  if (game.phase === 'gameover') {
    const winners = game.players.filter((p) => game.winnerIds?.includes(p.id)).map((p) => p.name).join(', ');
    turnStatusText = `🏆 ${L(ctx, 'จบเกม — ผู้ชนะ:', '终局胜者：')} ${winners}`;
  } else if (game.phase === 'round_summary') {
    turnStatusText = L(ctx, '📊 รอเริ่มรอบถัดไป...', '📊 等待进入下一轮...');
  } else if (curPlayer) {
    const verb =
      game.phase === 'draw'
        ? curPlayer.jellyfishLocked
          ? L(ctx, 'ติดพิษแมงกะพรุน: จั่วบนกอง 1 ใบ', '受水母限制：只能抽 1 张牌库顶')
          : L(ctx, 'เลือกจั่ว 2 เก็บ 1 หรือหยิบกองทิ้ง', '抽 2 选 1 或拿取弃牌堆顶')
        : game.phase === 'draw_keep'
          ? L(ctx, 'กำลังเลือกเก็บ 1 ทิ้ง 1', '正在挑选保留的牌')
          : game.phase === 'subaction'
            ? L(ctx, 'กำลังใช้เอฟเฟกต์คู่ Duo', '正在结算对子效果')
            : L(ctx, 'ลงคู่ Duo / Trio หรือจบเทิร์น / ประกาศจบรอบ', '可打出对子/三星组合、结束回合或宣告结束本轮');
    turnStatusText = `${curPlayer.id === self?.id ? L(ctx, '🔔 ตาคุณ:', '🔔 你的回合：') : L(ctx, `ตาของ ${curPlayer.name}:`, `${curPlayer.name} 的回合：`)} ${verb}`;
  }

  const playersHtml = game.players
    .map((p) => {
      const hex = ctx.colorInfo?.(p.color)?.hex || '#38bdf8';
      const thinkHtml = ctx.thinkTimerChipHtml ? ctx.thinkTimerChipHtml(p.id) : '';
      const setsHtml = (p.playedSets || [])
        .map((s) => {
          const labels = (s.cards || []).map((c) => getCardTypeMeta(c.type, ctx).label).join('+');
          return `<span class="ssp-mini-set ${s.isTrio ? 'is-trio' : ''}">${s.isTrio ? '🌟' : '🃏'} ${ctx.escapeHtml(labels)} (+${s.points})</span>`;
        })
        .join('');
      return `
        <div class="ssp-player-card ${p.id === curId ? 'is-turn' : ''} ${p.id === self?.id ? 'is-me' : ''}" data-player-id="${ctx.escapeHtml(p.id)}">
          <div class="ssp-player-top">
            <span class="ssp-player-name">
              <span class="color-dot" style="background:${hex}"></span>
              ${ctx.escapeHtml(p.name)}
              ${thinkHtml}
            </span>
            <span class="ssp-score-pill">${p.score} / ${game.targetScore}</span>
          </div>
          <div class="ssp-player-meta">
            <span>🃏 ${L(ctx, 'ในมือ', '手牌')}: <strong>${p.handCount}</strong></span>
            ${p.jellyfishLocked ? `<span class="ssp-lock-badge">🪼 ${L(ctx, 'ล็อกจั่ว 1', '水母锁')}</span>` : ''}
            ${game.lastChanceCallerId === p.id ? `<span class="ssp-lastchance-badge">⚡ LAST CHANCE</span>` : ''}
          </div>
          <div class="ssp-table-sets">${setsHtml || `<span style="font-size:0.7rem;color:#94a3b8">${L(ctx, 'ยังไม่ลงคู่หน้าโต๊ะ', '暂未打出组合')}</span>`}</div>
        </div>
      `;
    })
    .join('');

  const canDrawDeck = isMyTurn && game.phase === 'draw';
  const canDrawLeft = isMyTurn && game.phase === 'draw' && !self?.jellyfishLocked && game.discardLeftCount > 0;
  const canDrawRight = isMyTurn && game.phase === 'draw' && !self?.jellyfishLocked && game.discardRightCount > 0;

  const myLive = self?.liveScore || { cardPoints: 0, colorBonus: 0, mermaidCount: 0 };
  const canPlayPhase = isMyTurn && game.phase === 'play';
  const combo = checkSelectedCombo(self?.hand || []);
  const canCallEnd = canPlayPhase && !game.lastChanceCallerId && myLive.cardPoints >= 7;

  // Detect any pair matches in hand to hint subtly
  const pairHints = new Set();
  const myHand = self?.hand || [];
  for (let i = 0; i < myHand.length; i += 1) {
    for (let j = i + 1; j < myHand.length; j += 1) {
      const pairKey = [myHand[i].type, myHand[j].type].sort().join('+');
      if (['crab+crab', 'boat+boat', 'fish+fish', 'shark+swimmer', 'crab+lobster', 'jellyfish+swimmer'].includes(pairKey)) {
        pairHints.add(myHand[i].uid);
        pairHints.add(myHand[j].uid);
      }
    }
  }

  const logsHtml = (game.logs || [])
    .slice()
    .reverse()
    .map(
      (entry) =>
        `<div class="log-entry kind-${entry.kind || 'info'}"><span class="log-yr">R${entry.round}</span><span>${ctx.escapeHtml(ctx.localizeText?.(entry.msg) || entry.msg)}</span></div>`
    )
    .join('');

  root.dataset.sspMob = sspMobTab;
  root.innerHTML = `
    <header class="ssp-topbar">
      <div class="ssp-topbar-left">
        <span class="ssp-brand">🦀 Sea Salt &amp; Paper</span>
        <span class="ssp-pill">${L(ctx, 'รอบที่', '第')} ${game.round} • ${L(ctx, 'ตา', '回合')} ${game.turnNumber}</span>
        <span class="ssp-pill ssp-pill-target">🎯 ${L(ctx, 'เป้าหมาย', '目标')} ${game.targetScore} ${L(ctx, 'แต้ม', '分')}${game.extraSalt ? ' • ★ Extra Salt' : ''}</span>
        <div class="ssp-turn-banner ${isMinePhase}">${turnStatusText}</div>
      </div>
      <div class="ssp-topbar-right">
        <button id="btn-ssp-sound" class="btn btn-sm btn-outline" type="button">${ctx.soundEnabled ? ctx.t('soundOn') : ctx.t('soundOff')}</button>
        <button id="btn-ssp-practice" class="btn btn-sm btn-practice-accent" type="button">🎓 ${L(ctx, 'ฝึกสอน', '教学')}</button>
        <button id="btn-ssp-rules" class="btn btn-sm btn-outline" type="button">📖 ${L(ctx, 'กติกา', '规则')}</button>
        <button id="btn-ssp-lang" class="btn btn-sm btn-outline" type="button">${ctx.isZh?.() ? '🌐 ไทย' : '🌐 中文'}</button>
        <button id="btn-ssp-menu" class="btn btn-sm btn-outline" type="button">☰ ${L(ctx, 'เมนู', '菜单')}</button>
      </div>
    </header>

    ${ctx.renderCoachBarHtml ? ctx.renderCoachBarHtml(snapshot) : ''}

    <section class="ssp-players-strip">${playersHtml}</section>

    <div class="ssp-mob-tabs">
      <button type="button" class="ssp-mob-btn ${sspMobTab === 'board' ? 'active' : ''}" data-ssp-mob="board">🦀 ${L(ctx, 'กระดาน & ไพ่ฉัน', '桌面与手牌')}</button>
      <button type="button" class="ssp-mob-btn ${sspMobTab === 'log' ? 'active' : ''}" data-ssp-mob="log">📜 ${L(ctx, 'บันทึก & แชท', '记录与聊天')}</button>
    </div>

    <div class="ssp-main-grid">
      <div class="ssp-board-area">
        <section class="ssp-ocean-table">
          <div class="ssp-piles-row">
            <div id="ssp-pile-deck" class="ssp-pile-slot ${canDrawDeck ? 'is-clickable' : ''}">
              <div class="ssp-pile-hdr">
                <span>🃏 ${L(ctx, 'กองจั่ว', '抽牌堆')}</span>
                <span>${game.deckCount} ${L(ctx, 'ใบ', '张')}</span>
              </div>
              <div class="ssp-deck-back">
                <div style="font-size:1.8rem">🌊</div>
                <div>${game.deckCount}</div>
                <div style="font-size:0.68rem">${canDrawDeck ? (self?.jellyfishLocked ? L(ctx, 'แตะจั่ว 1 ใบ', '点抽1张') : L(ctx, 'แตะจั่ว 2 เก็บ 1', '点抽2选1')) : L(ctx, 'รอจั่ว', '牌库')}</div>
              </div>
            </div>

            <div id="ssp-pile-left" class="ssp-pile-slot ${canDrawLeft ? 'is-clickable' : ''}">
              <div class="ssp-pile-hdr">
                <span>⬅️ ${L(ctx, 'กองทิ้งซ้าย', '左侧弃牌')}</span>
                <span>${game.discardLeftCount} ${L(ctx, 'ใบ', '张')}</span>
              </div>
              ${
                game.discardLeftTop
                  ? renderCardHtml(game.discardLeftTop, ctx, { interactive: canDrawLeft })
                  : `<div class="ssp-empty-pile">${L(ctx, 'กองว่าง', '空堆')}</div>`
              }
            </div>

            <div id="ssp-pile-right" class="ssp-pile-slot ${canDrawRight ? 'is-clickable' : ''}">
              <div class="ssp-pile-hdr">
                <span>➡️ ${L(ctx, 'กองทิ้งขวา', '右侧弃牌')}</span>
                <span>${game.discardRightCount} ${L(ctx, 'ใบ', '张')}</span>
              </div>
              ${
                game.discardRightTop
                  ? renderCardHtml(game.discardRightTop, ctx, { interactive: canDrawRight })
                  : `<div class="ssp-empty-pile">${L(ctx, 'กองว่าง', '空堆')}</div>`
              }
            </div>
          </div>

          <div class="ssp-action-bar">
            <div class="ssp-live-score-box">
              ${
                isSpec
                  ? `<span class="ssp-score-chip">👁️ ${L(ctx, 'โหมดผู้เข้าชม (ซ่อนไพ่มือผู้เล่น)', '观战模式（隐藏手牌）')}</span>`
                  : `<span class="ssp-score-chip ${myLive.cardPoints >= 7 ? 'can-call' : ''}">⭐ ${L(ctx, 'แต้มการ์ดรอบนี้', '本轮牌分')}: <strong>${myLive.cardPoints}</strong> / 7</span>
                     <span class="ssp-score-chip">🎨 ${L(ctx, 'โบนัสสีสูงสุด', '最多颜色奖')}: +${myLive.colorBonus}</span>
                     ${myLive.mermaidCount > 0 ? `<span class="ssp-score-chip">🧜‍♀️ ${myLive.mermaidCount}/4</span>` : ''}`
              }
            </div>
            <div class="ssp-action-buttons">
              ${
                canPlayPhase && combo.valid
                  ? `<button id="btn-ssp-play-combo" class="btn btn-sm btn-primary" type="button">${
                      combo.mode === 'trio' ? L(ctx, '🌟 ลงปลาดาว Trio (+3)', '🌟 打出三星 (+3)') : L(ctx, '✨ ลงคู่ Duo ที่เลือก', '✨ 打出所选对子')
                    }</button>`
                  : ''
              }
              ${
                canCallEnd
                  ? `<button id="btn-ssp-stop" class="btn btn-sm btn-secondary" type="button">✋ STOP</button>
                     <button id="btn-ssp-lastchance" class="btn btn-sm btn-danger" type="button">⚡ LAST CHANCE</button>`
                  : ''
              }
              ${
                canPlayPhase
                  ? `<button id="btn-ssp-end-turn" class="btn btn-sm btn-outline" type="button">⏭️ ${L(ctx, 'จบเทิร์น', '结束回合')}</button>`
                  : ''
              }
            </div>
          </div>
        </section>

        ${
          isSpec
            ? ''
            : `<section class="ssp-hand-section">
                <div class="ssp-hand-hdr">
                  <strong>✋ ${L(ctx, `ไพ่ในมือของคุณ (${myHand.length} ใบ)`, `你的手牌 (${myHand.length} 张)`)}</strong>
                  <span style="font-size:0.76rem;color:#cbd5e1">${L(ctx, 'แตะเลือกไพ่คู่ Duo (หรือ +ปลาดาว เป็น Trio) เพื่อลงหน้าโต๊ะ', '点击选择 2 张对子（或加海星组 3 张）打出')}</span>
                </div>
                <div class="ssp-hand-cards">
                  ${
                    myHand.length
                      ? myHand
                          .map((c) =>
                            renderCardHtml(c, ctx, {
                              interactive: canPlayPhase,
                              selected: sspSelectedUids.has(c.uid),
                              pairHint: pairHints.has(c.uid),
                              extraAttr: `data-ssp-hand-uid="${ctx.escapeHtml(c.uid)}"`,
                            })
                          )
                          .join('')
                      : `<span class="muted-label" style="color:#94a3b8">${L(ctx, 'ยังไม่มีไพ่ในมือ — จั่วจากกองเพื่อเริ่มรอบ!', '手牌为空 — 从牌库抽牌开始！')}</span>`
                  }
                </div>
              </section>`
        }
      </div>

      <aside class="ssp-feed-panel">
        <div class="feed-tabs">
          <button type="button" class="feed-tab ${sspFeedTab === 'log' ? 'active' : ''}" data-ssp-feed="log">📜 ${L(ctx, 'บันทึกเหตุการณ์', '对局记录')}</button>
          <button type="button" class="feed-tab ${sspFeedTab === 'chat' ? 'active' : ''}" data-ssp-feed="chat">💬 ${L(ctx, 'แชทในห้อง', '聊天')} (${(snapshot.chat || []).length})</button>
        </div>
        ${
          sspFeedTab === 'log'
            ? `<div class="game-log">${logsHtml || `<div class="muted-label">${L(ctx, 'ยังไม่มีเหตุการณ์', '暂无记录')}</div>`}</div>`
            : `<div class="chat-box-wrap" style="display:flex;flex-direction:column;gap:8px">
                 <div class="chat-messages">${ctx.formatChatMessagesHtml ? ctx.formatChatMessagesHtml(snapshot.chat || []) : ''}</div>
                 <form id="ssp-chat-form" class="chat-form">
                   <input id="ssp-chat-input" type="text" maxlength="200" placeholder="${L(ctx, 'พิมพ์ข้อความ...', '输入消息...')}" />
                   <button type="submit" class="btn btn-sm btn-primary">${L(ctx, 'ส่ง', '发送')}</button>
                 </form>
               </div>`
        }
      </aside>
    </div>
  `;

  // Bind top bar buttons
  root.querySelector('#btn-ssp-sound').onclick = () => ctx.onToggleSound?.();
  root.querySelector('#btn-ssp-practice').onclick = () => ctx.openGameGuideModal?.('seasalt', { initialTab: 'practice' });
  root.querySelector('#btn-ssp-rules').onclick = () => ctx.openGameGuideModal?.('seasalt', { initialTab: 'guide' });
  root.querySelector('#btn-ssp-lang').onclick = () => ctx.toggleLang?.();
  root.querySelector('#btn-ssp-menu').onclick = () => ctx.openGameMenuModal?.();

  // Mob & Feed tabs
  root.querySelectorAll('[data-ssp-mob]').forEach((btn) => {
    btn.onclick = () => {
      sspMobTab = btn.getAttribute('data-ssp-mob');
      renderSeaSaltGame(root, snapshot, ctx);
    };
  });
  root.querySelectorAll('[data-ssp-feed]').forEach((btn) => {
    btn.onclick = () => {
      sspFeedTab = btn.getAttribute('data-ssp-feed');
      renderSeaSaltGame(root, snapshot, ctx);
    };
  });

  // Piles
  if (canDrawDeck) {
    root.querySelector('#ssp-pile-deck').onclick = () => {
      ctx.SFX?.click?.();
      ctx.sendAction({ type: self?.jellyfishLocked ? 'draw_deck_forced' : 'draw_deck' });
    };
  }
  if (canDrawLeft) {
    root.querySelector('#ssp-pile-left').onclick = () => {
      ctx.SFX?.click?.();
      ctx.sendAction({ type: 'draw_discard', pile: 'left' });
    };
  }
  if (canDrawRight) {
    root.querySelector('#ssp-pile-right').onclick = () => {
      ctx.SFX?.click?.();
      ctx.sendAction({ type: 'draw_discard', pile: 'right' });
    };
  }

  // Hand card selection
  if (canPlayPhase) {
    root.querySelectorAll('[data-ssp-hand-uid]').forEach((cardEl) => {
      cardEl.onclick = () => {
        ctx.SFX?.click?.();
        const uid = cardEl.getAttribute('data-ssp-hand-uid');
        if (sspSelectedUids.has(uid)) sspSelectedUids.delete(uid);
        else {
          if (sspSelectedUids.size >= 3) sspSelectedUids.clear();
          sspSelectedUids.add(uid);
        }
        renderSeaSaltGame(root, snapshot, ctx);
      };
    });
  }

  const playBtn = root.querySelector('#btn-ssp-play-combo');
  if (playBtn) {
    playBtn.onclick = () => {
      ctx.SFX?.click?.();
      const uids = combo.cards.map((c) => c.uid);
      sspSelectedUids.clear();
      ctx.sendAction({ type: combo.mode === 'trio' ? 'play_trio' : 'play_duo', cardUids: uids });
    };
  }

  const stopBtn = root.querySelector('#btn-ssp-stop');
  if (stopBtn) {
    stopBtn.onclick = () => {
      ctx.SFX?.click?.();
      ctx.sendAction({ type: 'call_stop' });
    };
  }
  const lcBtn = root.querySelector('#btn-ssp-lastchance');
  if (lcBtn) {
    lcBtn.onclick = () => {
      ctx.SFX?.click?.();
      ctx.sendAction({ type: 'call_last_chance' });
    };
  }
  const endBtn = root.querySelector('#btn-ssp-end-turn');
  if (endBtn) {
    endBtn.onclick = () => {
      ctx.SFX?.click?.();
      sspSelectedUids.clear();
      ctx.sendAction({ type: 'end_turn' });
    };
  }

  const chatForm = root.querySelector('#ssp-chat-form');
  if (chatForm) {
    chatForm.onsubmit = async (e) => {
      e.preventDefault();
      const inp = root.querySelector('#ssp-chat-input');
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

  if (isMyTurn && game.phase === 'subaction') openSubactionModalIfNeeded(game, snapshot, ctx);
  if (isMyTurn && game.phase === 'draw_keep') openSubactionModalIfNeeded(game, snapshot, ctx);
  openRoundOrGameOverModalIfNeeded(game, snapshot, ctx);
}
