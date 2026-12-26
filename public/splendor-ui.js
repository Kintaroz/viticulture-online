// Splendor — Interactive Renaissance Gem-Merchant Tabletop UI

let splSelectedGems = []; // up to 3 distinct basic colors or [c, c] for double pick
let splFeedTab = 'log';
let splMobTab = 'board';
let splLastModalKey = null;

export function resetSplendorUiState() {
  splSelectedGems = [];
  splFeedTab = 'log';
  splMobTab = 'board';
  splLastModalKey = null;
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function gemMeta(colorId, ctx) {
  const g = ctx.CONFIG?.SPLENDOR?.GEMS?.[colorId];
  if (!g) return { name: colorId, hex: '#cbd5e1', fg: '#0f172a', border: '#64748b', icon: '💎' };
  return { ...g, label: ctx.isZh?.() ? g.nameZh : g.name };
}

function canAffordClient(player, card, ctx) {
  if (!player || !card) return false;
  const basics = ctx.CONFIG?.SPLENDOR?.BASIC_COLORS || ['white', 'blue', 'green', 'red', 'black'];
  let goldNeed = 0;
  for (const c of basics) {
    const net = Math.max(0, (card.cost?.[c] || 0) - (player.bonuses?.[c] || 0));
    const have = player.tokens?.[c] || 0;
    if (have < net) goldNeed += net - have;
  }
  return goldNeed <= (player.tokens?.gold || 0);
}

function renderDevCardHtml(card, self, canPlay, ctx, { tier = null, slotIndex = null, reservedIndex = null } = {}) {
  if (!card) return `<div class="spl-dev-card" style="opacity:0.3"></div>`;
  const gm = gemMeta(card.bonus, ctx);
  const affordable = canPlay && canAffordClient(self, card, ctx);
  const canReserve = canPlay && reservedIndex === null && (self?.reservedCount || 0) < 3;

  const costHtml = Object.entries(card.cost || {})
    .filter(([, v]) => v > 0)
    .map(([col, amt]) => {
      const cg = gemMeta(col, ctx);
      const disc = self?.bonuses?.[col] || 0;
      return `<span class="spl-cost-dot" style="--gem-bg:${cg.hex};--gem-fg:${cg.fg};--gem-bd:${cg.border}" title="${ctx.escapeHtml(cg.label)}">${cg.icon} ${amt}${disc > 0 ? `<small style="opacity:0.8"> (-${Math.min(disc, amt)})</small>` : ''}</span>`;
    })
    .join('');

  const buyAttr =
    reservedIndex !== null
      ? `data-spl-buy-res="${reservedIndex}"`
      : `data-spl-buy-tier="${tier}" data-spl-buy-slot="${slotIndex}"`;

  return `
    <div class="spl-dev-card ${affordable ? 'can-buy' : ''}">
      <div class="spl-dev-top">
        <span class="spl-vp-badge">${card.vp > 0 ? `${card.vp} VP` : ''}</span>
        <span class="spl-bonus-gem" style="--gem-bg:${gm.hex};--gem-fg:${gm.fg};--gem-bd:${gm.border}">${gm.icon}</span>
      </div>
      <div class="spl-cost-dots">${costHtml}</div>
      ${
        canPlay
          ? `<div class="spl-dev-actions">
               <button type="button" class="btn btn-sm ${affordable ? 'btn-primary' : 'btn-outline'}" ${buyAttr} ${affordable ? '' : 'disabled'}>${L(ctx, 'ซื้อ', '购买')}</button>
               ${
                 canReserve
                   ? `<button type="button" class="btn btn-sm btn-secondary" data-spl-res-tier="${tier}" data-spl-res-slot="${slotIndex}" title="${L(ctx, 'จอง + ทอง 1', '预留+1黄金')}">🔒</button>`
                   : ''
               }
             </div>`
          : ''
      }
    </div>
  `;
}

function openSubModalIfNeeded(game, snapshot, ctx) {
  const viewerId = snapshot.viewerId;
  const self = game.players.find((p) => p.id === viewerId);
  if (!self) return;

  if (game.phase === 'discard_gems' && game.currentTurnPlayerId === viewerId) {
    const key = `discard:${game.turnNumber}:${Object.values(self.tokens).reduce((a, b) => a + b, 0)}`;
    if (splLastModalKey === key && ctx.isModalOpen?.()) return;
    splLastModalKey = key;

    const totalNow = Object.values(self.tokens).reduce((a, b) => a + b, 0);
    const mustDrop = Math.max(0, totalNow - 10);
    const drop = { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 };
    const allTokens = ctx.CONFIG?.SPLENDOR?.ALL_TOKENS || ['white', 'blue', 'green', 'red', 'black', 'gold'];

    ctx.openModal(L(ctx, `💎 คืนอัญมณีส่วนเกิน (${mustDrop} เม็ด)`, `💎 归还多余宝石（${mustDrop} 颗）`), (body, footer) => {
      const paint = () => {
        const picked = Object.values(drop).reduce((a, b) => a + b, 0);
        body.innerHTML = `
          <div class="muted-label" style="margin-bottom:8px">${L(ctx, `คุณถืออัญมณีเกิน 10 เม็ด เลือกคืนให้ครบ ${mustDrop} เม็ด (เลือกแล้ว ${picked}/${mustDrop}):`, `手牌宝石超过 10 颗，请选择退还 ${mustDrop} 颗（已选 ${picked}/${mustDrop}）：`)}</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
            ${allTokens
              .map((col) => {
                const gm = gemMeta(col, ctx);
                const avail = (self.tokens[col] || 0) - drop[col];
                return `<div style="padding:8px;border-radius:10px;border:1px solid #cbd5e1;text-align:center">
                  <div>${gm.icon} <strong>${ctx.escapeHtml(gm.label)}</strong></div>
                  <div style="margin:4px 0">${L(ctx, 'เหลือ', '剩')}: ${avail} • ${L(ctx, 'คืน', '退')}: <strong>${drop[col]}</strong></div>
                  <div style="display:flex;justify-content:center;gap:4px">
                    <button type="button" class="btn btn-sm btn-outline" data-drop-sub="${col}" ${drop[col] <= 0 ? 'disabled' : ''}>−</button>
                    <button type="button" class="btn btn-sm btn-primary" data-drop-add="${col}" ${avail <= 0 || picked >= mustDrop ? 'disabled' : ''}>+</button>
                  </div>
                </div>`;
              })
              .join('')}
          </div>
        `;
        body.querySelectorAll('[data-drop-add]').forEach((b) => {
          b.onclick = () => {
            drop[b.getAttribute('data-drop-add')] += 1;
            paint();
          };
        });
        body.querySelectorAll('[data-drop-sub]').forEach((b) => {
          b.onclick = () => {
            drop[b.getAttribute('data-drop-sub')] -= 1;
            paint();
          };
        });
        okBtn.disabled = picked !== mustDrop;
      };
      const okBtn = document.createElement('button');
      okBtn.className = 'btn btn-primary';
      okBtn.textContent = L(ctx, 'ยืนยันคืนอัญมณี', '确认归还宝石');
      okBtn.onclick = async () => {
        okBtn.disabled = true;
        await ctx.sendAction({ type: 'discard_gems', counts: drop });
        ctx.closeModal();
      };
      footer.appendChild(okBtn);
      paint();
    });
    return;
  }

  if (game.phase === 'choose_noble' && game.pendingNoblePlayerId === viewerId) {
    const key = `noble:${game.turnNumber}:${game.eligibleNobleIds?.join(',')}`;
    if (splLastModalKey === key && ctx.isModalOpen?.()) return;
    splLastModalKey = key;
    const choices = (game.nobles || []).filter((n) => game.eligibleNobleIds?.includes(n.id));
    ctx.openModal(L(ctx, '👑 เลือกขุนนางเข้าเยี่ยม (+3 VP)', '👑 选择 1 位贵族造访 (+3 分)'), (body) => {
      body.innerHTML = choices
        .map(
          (nb) => `<button type="button" class="choice-card" data-pick-noble="${nb.id}">
            <strong>👑 ${ctx.escapeHtml(ctx.isZh?.() ? nb.nameZh : nb.name)} (+3 VP)</strong>
          </button>`
        )
        .join('');
      body.querySelectorAll('[data-pick-noble]').forEach((b) => {
        b.onclick = async () => {
          await ctx.sendAction({ type: 'choose_noble', nobleId: b.getAttribute('data-pick-noble') });
          ctx.closeModal();
        };
      });
    });
    return;
  }

  if (game.phase === 'gameover') {
    const key = `over:${game.turnNumber}:${game.winnerIds?.join(',')}`;
    if (splLastModalKey === key) return;
    splLastModalKey = key;
    const sorted = game.players.slice().sort((a, b) => b.score - a.score || a.purchasedCount - b.purchasedCount);
    const winNames = sorted.filter((p) => game.winnerIds?.includes(p.id)).map((p) => p.name).join(', ');
    ctx.openModal(L(ctx, '🏆 จบเกม Splendor!', '🏆 璀璨宝石 对局结束！'), (body, footer) => {
      body.innerHTML = `
        <p style="margin-bottom:10px">🎉 ${L(ctx, 'ผู้ชนะ:', '获胜者：')} <strong>${ctx.escapeHtml(winNames)}</strong></p>
        <table style="width:100%;border-collapse:collapse;font-size:0.86rem">
          <thead><tr style="border-bottom:2px solid #cbd5e1;text-align:left">
            <th style="padding:5px">${L(ctx, 'ผู้เล่น', '玩家')}</th>
            <th style="padding:5px;text-align:center">VP</th>
            <th style="padding:5px;text-align:center">${L(ctx, 'การ์ดพัฒนา', '发展卡')}</th>
            <th style="padding:5px;text-align:center">${L(ctx, 'ขุนนาง', '贵族')}</th>
          </tr></thead>
          <tbody>
            ${sorted
              .map((p) => {
                const isW = game.winnerIds?.includes(p.id);
                return `<tr style="${isW ? 'background:rgba(250,204,21,0.2);font-weight:800' : ''}">
                  <td style="padding:5px">${isW ? '👑 ' : ''}${ctx.escapeHtml(p.name)}</td>
                  <td style="padding:5px;text-align:center;font-weight:900">${p.score}</td>
                  <td style="padding:5px;text-align:center">${p.purchasedCount}</td>
                  <td style="padding:5px;text-align:center">${p.nobles.length}</td>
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
        ok.textContent = L(ctx, 'ดูผลบนกระดาน', '查看桌面');
        ok.onclick = () => ctx.closeModal();
        footer.appendChild(ok);
      }
    });
  }
}

export function renderSplendorGame(root, snapshot, ctx) {
  const game = snapshot?.game;
  if (!root || !game) return;

  const basics = ctx.CONFIG?.SPLENDOR?.BASIC_COLORS || ['white', 'blue', 'green', 'red', 'black'];
  const allTokens = ctx.CONFIG?.SPLENDOR?.ALL_TOKENS || [...basics, 'gold'];
  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';
  const curId = game.currentTurnPlayerId;
  const isMyTurn = !isSpec && game.phase === 'playing' && curId === self?.id;

  const availColors = basics.filter((c) => (game.supply?.[c] || 0) > 0);
  const maxDistinctPick = Math.min(3, availColors.length);

  let turnStatus = L(ctx, 'เตรียมตัว', '准备中');
  const curP = game.players.find((p) => p.id === curId);
  if (game.phase === 'gameover') {
    const winNames = game.players.filter((p) => game.winnerIds?.includes(p.id)).map((p) => p.name).join(', ');
    turnStatus = `🏆 ${L(ctx, 'จบเกม — ผู้ชนะ:', '终局胜者：')} ${winNames}`;
  } else if (curP) {
    const verb =
      game.phase === 'discard_gems'
        ? L(ctx, 'คืนอัญมณีให้เหลือ ≤ 10 เม็ด', '归还宝石至 ≤ 10 颗')
        : game.phase === 'choose_noble'
          ? L(ctx, 'เลือกขุนนาง 1 ใบ', '选择 1 位贵族')
          : L(ctx, 'หยิบอัญมณี / ซื้อการ์ด / จองการ์ด', '拿取宝石 / 购买发展卡 / 预留卡牌');
    turnStatus = `${curP.id === self?.id ? L(ctx, '🔔 ตาคุณ:', '🔔 你的回合：') : `${curP.name}:`} ${verb}`;
  }

  const playersHtml = game.players
    .map((p) => {
      const hex = ctx.colorInfo?.(p.color)?.hex || '#a855f7';
      const thinkHtml = ctx.thinkTimerChipHtml ? ctx.thinkTimerChipHtml(p.id) : '';
      const totalGems = allTokens.reduce((s, c) => s + (p.tokens?.[c] || 0), 0);
      const chipsHtml = allTokens
        .map((c) => {
          const t = p.tokens?.[c] || 0;
          const b = p.bonuses?.[c] || 0;
          if (t === 0 && b === 0) return '';
          const gm = gemMeta(c, ctx);
          return `<span class="spl-mini-chip" style="--gem-bg:${gm.hex};--gem-fg:${gm.fg};--gem-bd:${gm.border}">${gm.icon} ${t}${b > 0 ? `+${b}🃏` : ''}</span>`;
        })
        .join('');
      return `
        <div class="spl-player-card ${p.id === curId ? 'is-turn' : ''} ${p.id === self?.id ? 'is-me' : ''}" data-player-id="${ctx.escapeHtml(p.id)}">
          <div class="spl-player-top">
            <span class="spl-player-name"><span class="color-dot" style="background:${hex}"></span>${ctx.escapeHtml(p.name)} ${thinkHtml}</span>
            <span class="spl-score-pill">${p.score} / 15 VP</span>
          </div>
          <div style="font-size:0.74rem;color:#e9d5ff">💎 ${totalGems}/10 • 🃏 ${p.purchasedCount} • 🔒 ${p.reservedCount}/3 • 👑 ${p.nobles.length}</div>
          <div class="spl-mini-assets">${chipsHtml || `<span style="font-size:0.7rem;color:#94a3b8">${L(ctx, 'ยังไม่มีอัญมณี/การ์ด', '暂无宝石/卡牌')}</span>`}</div>
        </div>
      `;
    })
    .join('');

  const nobleTilesHtml = (game.nobles || [])
    .map((nb) => {
      const reqs = Object.entries(nb.cost || {})
        .map(([col, amt]) => {
          const gm = gemMeta(col, ctx);
          const have = self?.bonuses?.[col] || 0;
          return `<span class="spl-cost-dot" style="--gem-bg:${gm.hex};--gem-fg:${gm.fg};--gem-bd:${gm.border}">${gm.icon} ${amt}${self ? ` (${Math.min(have, amt)}/${amt})` : ''}</span>`;
        })
        .join('');
      return `
        <div class="spl-noble-tile">
          <div class="spl-noble-hdr"><span>👑 ${ctx.escapeHtml(ctx.isZh?.() ? nb.nameZh : nb.name)}</span><span>+3 VP</span></div>
          <div class="spl-cost-dots">${reqs}</div>
        </div>
      `;
    })
    .join('');

  const canTakeSelected =
    isMyTurn &&
    ((splSelectedGems.length === 2 && splSelectedGems[0] === splSelectedGems[1] && (game.supply[splSelectedGems[0]] || 0) >= 4) ||
      (splSelectedGems.length === maxDistinctPick && new Set(splSelectedGems).size === maxDistinctPick && maxDistinctPick > 0));

  const tierRowsHtml = [3, 2, 1]
    .map((tier) => {
      const canBlind = isMyTurn && (self?.reservedCount || 0) < 3 && (game.deckCounts?.[tier] || 0) > 0;
      const deckCard = `
        <div class="spl-deck-tile">
          <div>${L(ctx, `ระดับ ${tier}`, `${tier} 级牌库`)}</div>
          <div style="font-size:1.1rem">${game.deckCounts?.[tier] || 0}</div>
          ${
            canBlind
              ? `<button type="button" class="btn btn-sm btn-outline" data-spl-blind="${tier}" style="font-size:0.68rem">🔒 ${L(ctx, 'จองคว่ำ', '盲留')}</button>`
              : ''
          }
        </div>
      `;
      const slots = (game.market?.[tier] || [])
        .map((c, idx) => renderDevCardHtml(c, self, isMyTurn, ctx, { tier, slotIndex: idx }))
        .join('');
      return `<div class="spl-tier-row">${deckCard}${slots}</div>`;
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

  root.dataset.splMob = splMobTab;
  root.innerHTML = `
    <header class="spl-topbar">
      <div class="spl-topbar-left">
        <span class="spl-brand">💎 Splendor</span>
        <span class="spl-pill">${L(ctx, 'รอบที่', '第')} ${game.round}${game.finalRoundTriggered ? ` • 🚨 ${L(ctx, 'รอบสุดท้าย!', '最终轮！')}` : ''}</span>
        <div class="spl-turn-banner ${isMyTurn ? 'is-mine' : ''}">${turnStatus}</div>
      </div>
      <div class="spl-topbar-right">
        <button id="btn-spl-sound" class="btn btn-sm btn-outline" type="button">${ctx.soundEnabled ? ctx.t('soundOn') : ctx.t('soundOff')}</button>
        <button id="btn-spl-practice" class="btn btn-sm btn-practice-accent" type="button">🎓 ${L(ctx, 'ฝึกสอน', '教学')}</button>
        <button id="btn-spl-rules" class="btn btn-sm btn-outline" type="button">📖 ${L(ctx, 'กติกา', '规则')}</button>
        <button id="btn-spl-lang" class="btn btn-sm btn-outline" type="button">${ctx.isZh?.() ? '🌐 ไทย' : '🌐 中文'}</button>
        <button id="btn-spl-menu" class="btn btn-sm btn-outline" type="button">☰ ${L(ctx, 'เมนู', '菜单')}</button>
      </div>
    </header>

    ${ctx.renderCoachBarHtml ? ctx.renderCoachBarHtml(snapshot) : ''}

    <section class="spl-players-strip">${playersHtml}</section>

    <div class="spl-mob-tabs">
      <button type="button" class="spl-mob-btn ${splMobTab === 'board' ? 'active' : ''}" data-spl-mob="board">💎 ${L(ctx, 'กระดานอัญมณี', '桌面牌局')}</button>
      <button type="button" class="spl-mob-btn ${splMobTab === 'log' ? 'active' : ''}" data-spl-mob="log">📜 ${L(ctx, 'บันทึก & แชท', '记录与聊天')}</button>
    </div>

    <div class="spl-main-grid">
      <div class="spl-left-col">
        <section class="spl-bank-panel">
          <div class="spl-bank-row">
            <strong>🏦 ${L(ctx, 'คลังอัญมณีกลาง', '中央宝石银行')}</strong>
            <div style="display:flex;gap:6px;align-items:center">
              ${
                canTakeSelected
                  ? `<button id="btn-spl-take-gems" class="btn btn-sm btn-primary" type="button">${
                      splSelectedGems.length === 2 && splSelectedGems[0] === splSelectedGems[1]
                        ? L(ctx, `✨ ยืนยันหยิบ 2 เม็ดซ้ำ`, `✨ 拿取 2 颗同色`)
                        : L(ctx, `✨ ยืนยันหยิบ ${splSelectedGems.length} สี`, `✨ 拿取 ${splSelectedGems.length} 颗异色`)
                    }</button>`
                  : ''
              }
              ${
                splSelectedGems.length > 0
                  ? `<button id="btn-spl-clear-gems" class="btn btn-sm btn-ghost" type="button">✕ ${L(ctx, 'ล้าง', '清空')}</button>`
                  : ''
              }
            </div>
          </div>
          <div class="spl-gem-coins">
            ${basics
              .map((c) => {
                const gm = gemMeta(c, ctx);
                const cnt = game.supply?.[c] || 0;
                const pickedCount = splSelectedGems.filter((x) => x === c).length;
                return `<button type="button" class="spl-gem-btn ${pickedCount > 0 ? 'is-selected' : ''}" data-spl-gem="${c}" ${!isMyTurn || cnt <= 0 ? 'disabled' : ''}
                  style="--gem-bg:${gm.hex};--gem-fg:${gm.fg};--gem-bd:${gm.border}">
                  ${gm.icon} ${ctx.escapeHtml(gm.label)} ×<strong>${cnt}</strong>${pickedCount > 0 ? ` (${pickedCount})` : ''}
                </button>`;
              })
              .join('')}
            <span class="spl-gem-btn" style="--gem-bg:${gemMeta('gold', ctx).hex};--gem-fg:${gemMeta('gold', ctx).fg};--gem-bd:${gemMeta('gold', ctx).border};cursor:default">
              ⭐ ${L(ctx, 'ทอง (จองรับฟรี)', '黄金（预留得）')} ×<strong>${game.supply?.gold || 0}</strong>
            </span>
          </div>
          <div class="spl-nobles-row">
            <strong style="font-size:0.78rem;color:#fde68a">👑 ${L(ctx, 'ขุนนาง (+3 VP):', '贵族 (+3 分)：')}</strong>
            ${nobleTilesHtml || `<span class="muted-label">${L(ctx, 'ถูกเชิญหมดแล้ว', '已被全部吸引')}</span>`}
          </div>
        </section>

        ${tierRowsHtml}

        ${
          !isSpec && (self?.reservedCards?.length || 0) > 0
            ? `<section class="spl-reserved-box">
                 <strong>🔒 ${L(ctx, `การ์ดที่คุณจองไว้ (${self.reservedCards.length}/3)`, `你预留的卡牌 (${self.reservedCards.length}/3)`)}</strong>
                 <div class="spl-reserved-grid">
                   ${self.reservedCards.map((c, idx) => renderDevCardHtml(c, self, isMyTurn, ctx, { reservedIndex: idx })).join('')}
                 </div>
               </section>`
            : ''
        }
      </div>

      <aside class="spl-feed-panel">
        <div class="feed-tabs">
          <button type="button" class="feed-tab ${splFeedTab === 'log' ? 'active' : ''}" data-spl-feed="log">📜 ${L(ctx, 'บันทึกเหตุการณ์', '对局记录')}</button>
          <button type="button" class="feed-tab ${splFeedTab === 'chat' ? 'active' : ''}" data-spl-feed="chat">💬 ${L(ctx, 'แชทในห้อง', '聊天')} (${(snapshot.chat || []).length})</button>
        </div>
        ${
          splFeedTab === 'log'
            ? `<div class="game-log">${logsHtml}</div>`
            : `<div class="chat-box-wrap" style="display:flex;flex-direction:column;gap:8px">
                 <div class="chat-messages">${ctx.formatChatMessagesHtml ? ctx.formatChatMessagesHtml(snapshot.chat || []) : ''}</div>
                 <form id="spl-chat-form" class="chat-form">
                   <input id="spl-chat-input" type="text" maxlength="200" placeholder="${L(ctx, 'พิมพ์ข้อความ...', '输入消息...')}" />
                   <button type="submit" class="btn btn-sm btn-primary">${L(ctx, 'ส่ง', '发送')}</button>
                 </form>
               </div>`
        }
      </aside>
    </div>
  `;

  root.querySelector('#btn-spl-sound').onclick = () => ctx.onToggleSound?.();
  root.querySelector('#btn-spl-practice').onclick = () => ctx.openGameGuideModal?.('splendor', { initialTab: 'practice' });
  root.querySelector('#btn-spl-rules').onclick = () => ctx.openGameGuideModal?.('splendor', { initialTab: 'guide' });
  root.querySelector('#btn-spl-lang').onclick = () => ctx.toggleLang?.();
  root.querySelector('#btn-spl-menu').onclick = () => ctx.openGameMenuModal?.();

  root.querySelectorAll('[data-spl-mob]').forEach((b) => {
    b.onclick = () => {
      splMobTab = b.getAttribute('data-spl-mob');
      renderSplendorGame(root, snapshot, ctx);
    };
  });
  root.querySelectorAll('[data-spl-feed]').forEach((b) => {
    b.onclick = () => {
      splFeedTab = b.getAttribute('data-spl-feed');
      renderSplendorGame(root, snapshot, ctx);
    };
  });

  if (isMyTurn) {
    root.querySelectorAll('[data-spl-gem]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX?.click?.();
        const col = b.getAttribute('data-spl-gem');
        const cnt = game.supply?.[col] || 0;
        const already = splSelectedGems.filter((x) => x === col).length;
        if (splSelectedGems.length === 1 && splSelectedGems[0] === col && cnt >= 4) {
          // Click same color a 2nd time -> pick 2 identical!
          splSelectedGems = [col, col];
        } else if (already > 0) {
          splSelectedGems = splSelectedGems.filter((x) => x !== col);
        } else if (splSelectedGems.length === 2 && splSelectedGems[0] === splSelectedGems[1]) {
          splSelectedGems = [col];
        } else if (splSelectedGems.length < maxDistinctPick) {
          splSelectedGems.push(col);
        }
        renderSplendorGame(root, snapshot, ctx);
      };
    });

    const clr = root.querySelector('#btn-spl-clear-gems');
    if (clr) {
      clr.onclick = () => {
        splSelectedGems = [];
        renderSplendorGame(root, snapshot, ctx);
      };
    }

    const takeBtn = root.querySelector('#btn-spl-take-gems');
    if (takeBtn) {
      takeBtn.onclick = () => {
        ctx.SFX?.click?.();
        const chosen = [...splSelectedGems];
        splSelectedGems = [];
        if (chosen.length === 2 && chosen[0] === chosen[1]) {
          ctx.sendAction({ type: 'take_two', color: chosen[0] });
        } else {
          ctx.sendAction({ type: 'take_three', colors: chosen });
        }
      };
    }

    root.querySelectorAll('[data-spl-buy-tier]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX?.click?.();
        splSelectedGems = [];
        ctx.sendAction({
          type: 'buy_card',
          tier: Number(b.getAttribute('data-spl-buy-tier')),
          slotIndex: Number(b.getAttribute('data-spl-buy-slot')),
        });
      };
    });
    root.querySelectorAll('[data-spl-buy-res]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX?.click?.();
        splSelectedGems = [];
        ctx.sendAction({ type: 'buy_card', reservedIndex: Number(b.getAttribute('data-spl-buy-res')) });
      };
    });
    root.querySelectorAll('[data-spl-res-tier]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX?.click?.();
        splSelectedGems = [];
        ctx.sendAction({
          type: 'reserve_card',
          tier: Number(b.getAttribute('data-spl-res-tier')),
          slotIndex: Number(b.getAttribute('data-spl-res-slot')),
        });
      };
    });
    root.querySelectorAll('[data-spl-blind]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX?.click?.();
        splSelectedGems = [];
        ctx.sendAction({ type: 'reserve_card', blindTier: Number(b.getAttribute('data-spl-blind')) });
      };
    });
  }

  const chatForm = root.querySelector('#spl-chat-form');
  if (chatForm) {
    chatForm.onsubmit = async (e) => {
      e.preventDefault();
      const inp = root.querySelector('#spl-chat-input');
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

  openSubModalIfNeeded(game, snapshot, ctx);
}
