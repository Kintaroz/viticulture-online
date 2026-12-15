// Love Letter (2019 Revised 21-Card Edition) — Banquet Table, Seat Targeting & Combat Cinematics

let llFeedMode = 'all'; // 'all' | 'vp' | 'chat'
let llLastTurnPhaseKey = null;
let llWasMyTurn = false;
let llModalLockKey = null;
let llDismissedRoundSummaryKey = null;
let llDismissedGameOver = false;
let llRevealedGameKey = null;
let llLastSeenSecretSeq = 0;
let llExpandMode = null; // null | 'hand' | 'table'
let llOrderShuffleTimer = null;
let llOrderAutoCloseTimer = null;

// Interactive table targeting & cinematic playback state
let llPendingPlayIndex = null;
let llLastAnimatedSeq = 0;
let llCinematicGameKey = null;
let llCinematicTimers = [];
let llShowdownHoldUntil = 0;
let llShowdownHoldTimer = null;

function clearCinematicTimers() {
  for (const t of llCinematicTimers) clearTimeout(t);
  llCinematicTimers = [];
}

function clearShowdownHoldTimer() {
  if (llShowdownHoldTimer) {
    clearTimeout(llShowdownHoldTimer);
    llShowdownHoldTimer = null;
  }
  llShowdownHoldUntil = 0;
}

function closeLoveLetterOrderOverlay() {
  if (llOrderAutoCloseTimer) {
    clearTimeout(llOrderAutoCloseTimer);
    llOrderAutoCloseTimer = null;
  }
  if (llOrderShuffleTimer) {
    clearInterval(llOrderShuffleTimer);
    llOrderShuffleTimer = null;
  }
  document.getElementById('ll-order-overlay')?.remove();
}

export function resetLoveLetterUiState() {
  llFeedMode = 'all';
  llLastTurnPhaseKey = null;
  llWasMyTurn = false;
  llModalLockKey = null;
  llDismissedRoundSummaryKey = null;
  llDismissedGameOver = false;
  llRevealedGameKey = null;
  llLastSeenSecretSeq = 0;
  llExpandMode = null;
  llPendingPlayIndex = null;
  llLastAnimatedSeq = 0;
  llCinematicGameKey = null;
  clearCinematicTimers();
  clearShowdownHoldTimer();
  closeLoveLetterOrderOverlay();
  document.getElementById('ll-cinematic-layer')?.replaceChildren();
}

function getOrderedPlayers(game) {
  const byId = new Map((game.players || []).map((p) => [p.id, p]));
  const ids =
    Array.isArray(game.turnOrder) && game.turnOrder.length === byId.size
      ? game.turnOrder
      : (game.players || []).map((p) => p.id);
  const out = [];
  for (const id of ids) if (byId.has(id)) out.push(byId.get(id));
  for (const p of game.players || []) if (!out.includes(p)) out.push(p);
  return out;
}

// Rotate seats so self sits at bottom (6 o'clock), opponents arranged clockwise in exact turn order
function getTableSeatedPlayers(orderedPlayers, self) {
  const n = orderedPlayers.length;
  if (n === 0) return [];
  const baseIdx = self ? Math.max(0, orderedPlayers.findIndex((p) => p.id === self.id)) : 0;
  const oppSlotsByCount = {
    1: ['top'],
    2: ['top-left', 'top-right'],
    3: ['left', 'top', 'right'],
    4: ['bottom-left', 'top-left', 'top-right', 'bottom-right'],
    5: ['bottom-left', 'top-left', 'top', 'top-right', 'bottom-right'],
  };
  const oppSlots = oppSlotsByCount[Math.min(5, Math.max(1, n - 1))] || oppSlotsByCount[5];

  const seated = [];
  for (let offset = 0; offset < n; offset++) {
    const rankIdx = (baseIdx + offset) % n;
    const player = orderedPlayers[rankIdx];
    const seatPos = offset === 0 ? 'bottom' : oppSlots[offset - 1] || 'top';
    seated.push({ player, rankIdx, seatPos });
  }
  return seated;
}

function cardMeta(val, ctx) {
  const cards = ctx.CONFIG.LOVELETTER?.CARDS || [];
  return (
    cards.find((c) => c.value === Number(val)) || {
      value: val,
      name: `การ์ด ${val}`,
      en: '',
      art: '/assets/ll-card-back.jpg',
      color: '#5b1824',
      badgeBg: '#7c1d26',
      count: 1,
      shortRule: '',
      desc: '',
    }
  );
}

function getRemainingCounts(game, self, ctx) {
  const cards = ctx.CONFIG.LOVELETTER?.CARDS || [];
  const counts = {};
  for (const c of cards) counts[c.value] = c.count;
  for (const b of game.revealedBurnedCards || []) {
    counts[b.value] = Math.max(0, (counts[b.value] || 0) - 1);
  }
  for (const p of game.players || []) {
    for (const d of p.discards || []) {
      counts[d.value] = Math.max(0, (counts[d.value] || 0) - 1);
    }
  }
  if (self && Array.isArray(self.hand)) {
    for (const h of self.hand) {
      counts[h.value] = Math.max(0, (counts[h.value] || 0) - 1);
    }
  }
  return counts;
}

function hasCountessLock(hand) {
  if (!Array.isArray(hand)) return false;
  const vals = hand.map((c) => c.value);
  return vals.includes(8) && (vals.includes(5) || vals.includes(7));
}

function getValidTargets(game, actorId, cardValue) {
  const allowSelf = cardValue === 5;
  return (game.players || []).filter((p) => {
    if (p.eliminated) return false;
    if (p.id === actorId) return allowSelf;
    return !p.protected;
  });
}

function ensureOverlayLayer() {
  let layer = document.getElementById('ll-overlay-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'll-overlay-layer';
    layer.className = 'azul-vfx-layer';
    document.body.appendChild(layer);
  }
  return layer;
}

function ensureCinematicLayer() {
  let layer = document.getElementById('ll-cinematic-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'll-cinematic-layer';
    layer.className = 'll-cinematic-layer';
    document.body.appendChild(layer);
  }
  return layer;
}

function getSeatCenter(playerId) {
  const el = playerId ? document.querySelector(`.ll-table-seat[data-seat-player-id="${playerId}"]`) : null;
  if (el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  const tableEl = document.querySelector('.ll-oval-table');
  if (tableEl) {
    const r = tableEl.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { x: window.innerWidth * 0.42, y: window.innerHeight * 0.4 };
}

function scheduleCinematic(fn, delayMs) {
  const t = setTimeout(fn, delayMs);
  llCinematicTimers.push(t);
  return t;
}

function buildWeaponSvg(kind) {
  if (kind === 'arrow') {
    return `
      <svg viewBox="0 0 80 80" width="68" height="68" aria-hidden="true">
        <defs>
          <linearGradient id="llArrowBlade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#fde047"/>
            <stop offset="65%" stop-color="#f97316"/>
            <stop offset="100%" stop-color="#ef4444"/>
          </linearGradient>
        </defs>
        <path d="M6 34 L20 40 L6 46 L14 40 Z" fill="#fef08a" stroke="#b91c1c" stroke-width="1.5"/>
        <rect x="14" y="38" width="44" height="4" rx="2" fill="#f59e0b" stroke="#7c2d12" stroke-width="1"/>
        <polygon points="52,29 76,40 52,51 58,40" fill="url(#llArrowBlade)" stroke="#fff7ed" stroke-width="1.8"/>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 80 80" width="68" height="68" aria-hidden="true">
      <defs>
        <linearGradient id="llSwordSteel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fffbeb"/>
          <stop offset="55%" stop-color="#cbd5e1"/>
          <stop offset="100%" stop-color="#ef4444"/>
        </linearGradient>
      </defs>
      <rect x="8" y="37" width="14" height="6" rx="2" fill="#7c2d12" stroke="#fde047" stroke-width="1.4"/>
      <rect x="20" y="26" width="5" height="28" rx="2" fill="#f59e0b" stroke="#fef08a" stroke-width="1.4"/>
      <polygon points="25,35 66,35 77,40 66,45 25,45" fill="url(#llSwordSteel)" stroke="#fff" stroke-width="1.5"/>
    </svg>
  `;
}

function spawnImpactOnSeat(layer, targetId, stampText = '💀 ตกรอบ!', stampClass = 'is-hit') {
  const pt = getSeatCenter(targetId);
  const burst = document.createElement('div');
  burst.className = 'll-impact-burst';
  burst.style.left = `${pt.x}px`;
  burst.style.top = `${pt.y}px`;
  layer.appendChild(burst);

  const stamp = document.createElement('div');
  stamp.className = `ll-seat-verdict-float ${stampClass}`;
  stamp.style.left = `${pt.x}px`;
  stamp.style.top = `${pt.y - 12}px`;
  stamp.textContent = stampText;
  layer.appendChild(stamp);

  const seatEl = targetId ? document.querySelector(`.ll-table-seat[data-seat-player-id="${targetId}"]`) : null;
  if (seatEl) {
    seatEl.classList.remove('ll-seat-hit-shake');
    void seatEl.offsetWidth;
    seatEl.classList.add('ll-seat-hit-shake');
    scheduleCinematic(() => seatEl.classList.remove('ll-seat-hit-shake'), 550);
  }

  const panelEl = document.querySelector('.ll-banquet-panel');
  if (panelEl) {
    panelEl.classList.remove('ll-impact-shake');
    void panelEl.offsetWidth;
    panelEl.classList.add('ll-impact-shake');
    scheduleCinematic(() => panelEl.classList.remove('ll-impact-shake'), 500);
  }

  scheduleCinematic(() => {
    burst.remove();
    stamp.remove();
  }, 1350);
}

function spawnFlyingWeapon(layer, fromId, toId, kind, onImpact) {
  const fromPt = getSeatCenter(fromId);
  const toPt = getSeatCenter(toId);
  const dx = toPt.x - fromPt.x;
  const dy = toPt.y - fromPt.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 24 || fromId === toId) {
    spawnImpactOnSeat(layer, toId, '💀 ตกรอบ!', 'is-hit');
    if (onImpact) onImpact();
    return;
  }

  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const wrap = document.createElement('div');
  wrap.className = 'll-projectile-wrap';
  wrap.innerHTML = buildWeaponSvg(kind);
  layer.appendChild(wrap);

  const anim = wrap.animate(
    [
      { transform: `translate(${fromPt.x}px, ${fromPt.y}px) rotate(${angleDeg}deg) scale(0.75)`, opacity: 0.9 },
      { transform: `translate(${fromPt.x + dx * 0.52}px, ${fromPt.y + dy * 0.52}px) rotate(${angleDeg}deg) scale(1.22)`, opacity: 1 },
      { transform: `translate(${toPt.x}px, ${toPt.y}px) rotate(${angleDeg}deg) scale(1.1)`, opacity: 1 },
    ],
    { duration: 330, easing: 'cubic-bezier(0.22, 0.78, 0.35, 1)', fill: 'forwards' }
  );

  const finishHit = () => {
    wrap.remove();
    spawnImpactOnSeat(layer, toId, '💀 ตกรอบ!', 'is-hit');
    if (onImpact) onImpact();
  };
  anim.onfinish = finishHit;
  scheduleCinematic(() => {
    if (wrap.isConnected) finishHit();
  }, 360);
}

function spawnDeflectVfx(layer, targetId, labelText = '🛡️ รอดตัวไป!', stampClass = 'is-miss') {
  const pt = getSeatCenter(targetId);
  const dome = document.createElement('div');
  dome.className = 'll-shield-dome';
  dome.style.left = `${pt.x}px`;
  dome.style.top = `${pt.y}px`;
  layer.appendChild(dome);

  const stamp = document.createElement('div');
  stamp.className = `ll-seat-verdict-float ${stampClass}`;
  stamp.style.left = `${pt.x}px`;
  stamp.style.top = `${pt.y - 12}px`;
  stamp.textContent = labelText;
  layer.appendChild(stamp);

  scheduleCinematic(() => {
    dome.remove();
    stamp.remove();
  }, 1350);
}

function spawnSwapCardsVfx(layer, p1Id, p2Id) {
  const pt1 = getSeatCenter(p1Id);
  const pt2 = getSeatCenter(p2Id);
  const c1 = document.createElement('div');
  const c2 = document.createElement('div');
  c1.className = 'll-swap-cardback';
  c2.className = 'll-swap-cardback';
  layer.append(c1, c2);

  c1.animate(
    [
      { transform: `translate(${pt1.x}px, ${pt1.y}px) rotate(-12deg) scale(1)`, opacity: 1 },
      { transform: `translate(${(pt1.x + pt2.x) / 2}px, ${(pt1.y + pt2.y) / 2 - 38}px) rotate(10deg) scale(1.25)`, opacity: 1 },
      { transform: `translate(${pt2.x}px, ${pt2.y}px) rotate(0deg) scale(0.95)`, opacity: 0.2 },
    ],
    { duration: 680, easing: 'ease-in-out', fill: 'forwards' }
  );
  c2.animate(
    [
      { transform: `translate(${pt2.x}px, ${pt2.y}px) rotate(12deg) scale(1)`, opacity: 1 },
      { transform: `translate(${(pt1.x + pt2.x) / 2}px, ${(pt1.y + pt2.y) / 2 + 38}px) rotate(-10deg) scale(1.25)`, opacity: 1 },
      { transform: `translate(${pt1.x}px, ${pt1.y}px) rotate(0deg) scale(0.95)`, opacity: 0.2 },
    ],
    { duration: 680, easing: 'ease-in-out', fill: 'forwards' }
  );
  scheduleCinematic(() => {
    c1.remove();
    c2.remove();
  }, 750);
}

function createCinematicCard({ thumbArt, badgeText, kicker, title, sub, showTension = false }) {
  const card = document.createElement('div');
  card.className = 'll-cinematic-card';
  card.innerHTML = `
    <div class="ll-cine-row">
      <div class="ll-cine-thumb-wrap">
        <img class="ll-cine-thumb" src="${thumbArt}" alt="" />
        ${badgeText ? `<span class="ll-cine-q-badge" data-role="badge">${badgeText}</span>` : ''}
      </div>
      <div class="ll-cine-body">
        <div class="ll-cine-kicker" data-role="kicker">${kicker}</div>
        <div class="ll-cine-title" data-role="title">${title}</div>
        <div class="ll-cine-sub" data-role="sub">${sub}</div>
        ${showTension ? '<div class="ll-tension-bar" data-role="tension"><div class="ll-tension-fill"></div></div>' : ''}
      </div>
    </div>
  `;
  return card;
}

function triggerLoveLetterCinematic(lp, game, ctx) {
  if (!lp) return false;
  clearCinematicTimers();
  const layer = ensureCinematicLayer();
  layer.replaceChildren();

  const cardDef = cardMeta(lp.cardValue, ctx);
  const esc = ctx.escapeHtml;

  // 1) Guard (1) with Target -> 1.45s Suspense Drum + Arrow Strike on Hit OR Deflect on Miss
  if (lp.cardValue === 1 && lp.targetId) {
    const gDef = cardMeta(lp.guessValue, ctx);
    const cardEl = createCinematicCard({
      thumbArt: gDef.art,
      badgeText: '?',
      kicker: `⚔️ ${esc(lp.playerName)} ใช้ ทหารยาม (1) เล็งเป้าหมาย`,
      title: `เดาว่า ${esc(lp.targetName)} ถือ ${esc(gDef.name)} (${gDef.value})!`,
      sub: '⏳ กำลังลุ้น... ใช่หรือไม่ใช่?!',
      showTension: true,
    });
    layer.appendChild(cardEl);
    requestAnimationFrame(() => cardEl.classList.add('is-visible'));
    ctx.SFX.suspenseDrum?.();

    const badgeEl = cardEl.querySelector('[data-role="badge"]');
    const kickerEl = cardEl.querySelector('[data-role="kicker"]');
    const titleEl = cardEl.querySelector('[data-role="title"]');
    const subEl = cardEl.querySelector('[data-role="sub"]');
    const tensionEl = cardEl.querySelector('[data-role="tension"]');

    scheduleCinematic(() => {
      if (tensionEl) tensionEl.style.display = 'none';
      if (lp.hit) {
        ctx.SFX.arrowFly?.();
        spawnFlyingWeapon(layer, lp.playerId, lp.targetId, 'arrow', () => {
          ctx.SFX.swordStrike?.();
        });
        cardEl.classList.add('is-hit');
        if (badgeEl) badgeEl.textContent = '✓';
        if (kickerEl) kickerEl.textContent = '🏹💥 ถูกต้อง!! เป้าตรงเป๊ะ!';
        if (titleEl) titleEl.textContent = `💀 ${lp.targetName} ถือ ${gDef.name} (${gDef.value}) จริง!`;
        if (subEl) subEl.textContent = `${lp.targetName} ถูกยิงธนูตกรอบทันที!`;
      } else {
        ctx.SFX.missDeflect?.();
        spawnDeflectVfx(layer, lp.targetId, '❌ ไม่ใช่!', 'is-miss');
        cardEl.classList.add('is-miss');
        if (badgeEl) {
          badgeEl.textContent = '✕';
          badgeEl.style.background = '#2563eb';
        }
        if (kickerEl) kickerEl.textContent = '🛡️ ทายไม่ถูก!';
        if (titleEl) titleEl.textContent = `❌ ไม่ใช่! ${lp.targetName} ไม่ได้ถือ ${gDef.name}`;
        if (subEl) subEl.textContent = `${lp.targetName} รอดตัวไปได้หวุดหวิด!`;
      }
    }, 1420);

    scheduleCinematic(() => {
      cardEl.classList.remove('is-visible');
      scheduleCinematic(() => cardEl.remove(), 260);
    }, 2680);
    return true;
  }

  // 2) Baron (3) with Target -> 1.35s Clash Suspense + Crossed Sword Elimination or Golden Tie
  if (lp.cardValue === 3 && lp.targetId) {
    const cardEl = createCinematicCard({
      thumbArt: cardDef.art,
      badgeText: 'VS',
      kicker: '⚜️ บารอน (3) ประลองแต้มความลับ',
      title: `${esc(lp.playerName)} ⚡ ปะทะ ⚡ ${esc(lp.targetName)}`,
      sub: '⏳ กำลังแอบเทียบแต้มการ์ดในมือ... ใครต่ำกว่าตกรอบ!',
      showTension: true,
    });
    layer.appendChild(cardEl);
    requestAnimationFrame(() => cardEl.classList.add('is-visible'));
    ctx.SFX.suspenseDrum?.();

    const badgeEl = cardEl.querySelector('[data-role="badge"]');
    const kickerEl = cardEl.querySelector('[data-role="kicker"]');
    const titleEl = cardEl.querySelector('[data-role="title"]');
    const subEl = cardEl.querySelector('[data-role="sub"]');
    const tensionEl = cardEl.querySelector('[data-role="tension"]');

    scheduleCinematic(() => {
      if (tensionEl) tensionEl.style.display = 'none';
      if (lp.baronResult === 'attacker_win' || lp.baronResult === 'target_win') {
        const winnerId = lp.baronResult === 'attacker_win' ? lp.playerId : lp.targetId;
        const loserId = lp.eliminatedId || (lp.baronResult === 'attacker_win' ? lp.targetId : lp.playerId);
        const elimDef = lp.eliminatedCardValue !== null && lp.eliminatedCardValue !== undefined
          ? cardMeta(lp.eliminatedCardValue, ctx)
          : null;
        ctx.SFX.arrowFly?.();
        spawnFlyingWeapon(layer, winnerId, loserId, 'sword', () => {
          ctx.SFX.swordStrike?.();
        });
        cardEl.classList.add('is-hit');
        if (badgeEl) badgeEl.textContent = '⚔️';
        if (kickerEl) kickerEl.textContent = '⚔️💥 รู้ผลแพ้ชนะแล้ว!';
        if (titleEl) titleEl.textContent = `💀 ${lp.eliminatedName} แต้มน้อยกว่า — ตกรอบ!`;
        if (subEl) subEl.textContent = elimDef ? `จำใจเปิดการ์ด ${elimDef.name} (${elimDef.value}) ทิ้งจากมือ` : 'แพ้การประลองบารอน';
      } else {
        ctx.SFX.missDeflect?.();
        spawnDeflectVfx(layer, lp.targetId, '🤝 แต้มเท่ากัน!', 'is-tie');
        cardEl.classList.add('is-tie');
        if (badgeEl) badgeEl.textContent = '=';
        if (kickerEl) kickerEl.textContent = '🤝 เสมอกัน!';
        if (titleEl) titleEl.textContent = 'ทั้งสองคนถือการ์ดแต้มเท่ากัน';
        if (subEl) subEl.textContent = 'ไม่มีผู้เล่นใดตกรอบในการประลองครั้งนี้';
      }
    }, 1350);

    scheduleCinematic(() => {
      cardEl.classList.remove('is-visible');
      scheduleCinematic(() => cardEl.remove(), 260);
    }, 2600);
    return true;
  }

  // 3) Prince (5) forcing Princess (9) elimination OR normal discard
  if (lp.cardValue === 5 && lp.targetId) {
    const discDef = lp.princeDiscardedValue !== null && lp.princeDiscardedValue !== undefined
      ? cardMeta(lp.princeDiscardedValue, ctx)
      : cardDef;
    const isKill = lp.princeDiscardedValue === 9 || Boolean(lp.eliminatedId);
    const cardEl = createCinematicCard({
      thumbArt: discDef.art,
      badgeText: isKill ? '💀' : '👑',
      kicker: `👑 ${esc(lp.playerName)} ใช้ เจ้าชาย (5)`,
      title: isKill
        ? `💥 บังคับ ${esc(lp.targetName)} ทิ้ง เจ้าหญิง (9)!`
        : `${esc(lp.targetName)} ทิ้ง ${esc(discDef.name)} (${discDef.value})`,
      sub: isKill ? `💀 ${esc(lp.targetName)} ตกรอบทันที!` : 'แล้วจั่วการ์ดใหม่ 1 ใบทันที',
    });
    if (isKill) cardEl.classList.add('is-hit');
    layer.appendChild(cardEl);
    requestAnimationFrame(() => cardEl.classList.add('is-visible'));
    if (isKill) {
      ctx.SFX.arrowFly?.();
      spawnFlyingWeapon(layer, lp.playerId, lp.targetId, 'sword', () => {
        ctx.SFX.swordStrike?.();
      });
    } else {
      ctx.SFX.cardSwoosh?.();
      spawnDeflectVfx(layer, lp.targetId, `ทิ้ง ${discDef.name}`, 'is-tie');
    }
    scheduleCinematic(() => {
      cardEl.classList.remove('is-visible');
      scheduleCinematic(() => cardEl.remove(), 250);
    }, isKill ? 2250 : 1450);
    return isKill;
  }

  // 4) Princess (9) self-play elimination
  if (lp.cardValue === 9) {
    const cardEl = createCinematicCard({
      thumbArt: cardDef.art,
      badgeText: '💔',
      kicker: '👸 เจ้าหญิง (9)',
      title: `💀 ${esc(lp.playerName)} ลงการ์ดเจ้าหญิง!`,
      sub: 'ผู้ถือจดหมายรักทำผิดกฎ — ตกรอบทันที!',
    });
    cardEl.classList.add('is-hit');
    layer.appendChild(cardEl);
    requestAnimationFrame(() => cardEl.classList.add('is-visible'));
    ctx.SFX.swordStrike?.();
    spawnImpactOnSeat(layer, lp.playerId, '💀 ตกรอบ!', 'is-hit');
    scheduleCinematic(() => {
      cardEl.classList.remove('is-visible');
      scheduleCinematic(() => cardEl.remove(), 250);
    }, 2200);
    return true;
  }

  // 5) King (7) swap cards animation
  if (lp.cardValue === 7 && lp.targetId) {
    spawnSwapCardsVfx(layer, lp.playerId, lp.targetId);
    const cardEl = createCinematicCard({
      thumbArt: cardDef.art,
      badgeText: '⇄',
      kicker: '🤴 พระราชา (7)',
      title: `${esc(lp.playerName)} ⇄ ${esc(lp.targetName)}`,
      sub: 'แลกเปลี่ยนการ์ดในมือกันทันที!',
    });
    layer.appendChild(cardEl);
    requestAnimationFrame(() => cardEl.classList.add('is-visible'));
    ctx.SFX.cardSwoosh?.();
    scheduleCinematic(() => {
      cardEl.classList.remove('is-visible');
      scheduleCinematic(() => cardEl.remove(), 240);
    }, 1550);
    return false;
  }

  // 6) Priest (2) & Handmaid (4) quick subtle VFX
  if (lp.cardValue === 2 && lp.targetId) {
    spawnDeflectVfx(layer, lp.targetId, `👁️ ${lp.playerName} แอบดู`, 'is-tie');
    return false;
  }
  if (lp.cardValue === 4) {
    const pt = getSeatCenter(lp.playerId);
    const dome = document.createElement('div');
    dome.className = 'll-shield-dome';
    dome.style.left = `${pt.x}px`;
    dome.style.top = `${pt.y}px`;
    layer.appendChild(dome);
    scheduleCinematic(() => dome.remove(), 1100);
    return false;
  }

  return false;
}

export function showLoveLetterRulesModal(ctx) {
  if (ctx.openGameGuideModal) {
    ctx.openGameGuideModal('loveletter', { initialTab: 'guide' });
    return;
  }
  const cards = ctx.CONFIG.LOVELETTER?.CARDS || [];
  const targets = ctx.CONFIG.LOVELETTER?.TARGET_TOKENS || { 2: 6, 3: 5, 4: 4, 5: 3, 6: 3 };
  ctx.openModal('📖 คู่มือการเล่น Love Letter (จดหมายรัก 21 ใบ)', (body, footer) => {
    body.innerHTML = `
      <div class="rules-body">
        <p><strong>เป้าหมาย:</strong> ส่งจดหมายรักให้ถึงมือเจ้าหญิง เก็บ <strong>ตราประทับความโปรดปราน</strong> ให้ครบตามจำนวนผู้เล่น:
          2 คน = <strong>${targets[2]}</strong> • 3 คน = <strong>${targets[3]}</strong> • 4 คน = <strong>${targets[4]}</strong> • 5–6 คน = <strong>${targets[5]}</strong> ตรา
        </p>
        <h4>วิธีเล่นในแต่ละตา</h4>
        <ol>
          <li>เริ่มรอบทุกคนมีไพ่ลับ 1 ใบ (สุ่มคว่ำทิ้งไว้ 1 ใบ และถ้าเล่น 2 คนจะเปิดหงายทิ้งอีก 3 ใบ)</li>
          <li>ถึงตาคุณ: จั่วเพิ่ม 1 ใบ (ถือ 2 ใบ) แตะเลือกการ์ดที่ต้องการลง แล้วกด<strong>เลือกผู้เล่นที่นั่งรอบโต๊ะ</strong>เพื่อใช้เอฟเฟกต์</li>
          <li><strong>จบรอบ:</strong> เมื่อเหลือผู้เล่นรอดคนเดียว <em>หรือ</em> กองจั่วหมด (เปิดไพ่เทียบแต้ม ใครสูงกว่าชนะ! เท่ากันดูผลรวมไพ่ที่ทิ้งไว้)</li>
          <li><strong>โบนัสสายลับ (0):</strong> หากจบรอบแล้วคุณเป็น<em>ผู้รอดชีวิตเพียงคนเดียว</em>ที่เคยลงหรือทิ้งสายลับ รับ +1 ตราประทับเพิ่ม!</li>
        </ol>
        <h4>ความสามารถการ์ดทั้ง 10 แบบ (รวม 21 ใบ)</h4>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px">
          ${cards
            .map(
              (c) => `
            <div style="display:flex;align-items:center;gap:8px;padding:6px;border:1px solid #d4c4a8;border-radius:8px;background:#faf5ea">
              <img src="${c.art}" alt="${ctx.escapeHtml(c.name)}" style="width:36px;height:52px;object-fit:cover;border-radius:5px;border:1px solid #cfa35a;flex-shrink:0" />
              <div style="font-size:0.75rem;line-height:1.3">
                <strong>${c.value}. ${ctx.escapeHtml(c.name)} (${ctx.escapeHtml(c.en)})</strong> <span class="muted-label">×${c.count}</span>
                <div>${ctx.escapeHtml(c.desc)}</div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.textContent = 'เข้าใจแล้ว';
    btn.onclick = ctx.closeModal;
    footer.appendChild(btn);
  });
}

function showCardDeckReferenceModal(game, self, ctx) {
  const cards = ctx.CONFIG.LOVELETTER?.CARDS || [];
  const unseen = getRemainingCounts(game, self, ctx);
  ctx.openModal('📋 ตารางการ์ดทั้งหมด & นับไพ่ที่ยังไม่โผล่ (21 ใบ)', (body, footer) => {
    body.innerHTML = `
      <div class="muted-label" style="margin-bottom:8px">จำนวนที่แสดงคือไพ่ที่ยังไม่ออก (รวมอยู่ในกองจั่ว, มือคู่แข่ง และใบคว่ำลับ 1 ใบ)</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:7px">
        ${cards
          .map((c) => {
            const rem = unseen[c.value] || 0;
            return `
            <div style="display:flex;align-items:center;gap:8px;padding:6px;border:1.5px solid ${rem === 0 ? '#cbd5e1' : '#cfa35a'};border-radius:9px;background:${rem === 0 ? '#f1f5f9' : '#fffaf0'};opacity:${rem === 0 ? '0.6' : '1'}">
              <img src="${c.art}" alt="${ctx.escapeHtml(c.name)}" style="width:42px;height:60px;object-fit:cover;border-radius:5px;border:1px solid #cfa35a;flex-shrink:0" />
              <div style="font-size:0.74rem;line-height:1.3;flex:1">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <strong>${c.value}. ${ctx.escapeHtml(c.name)}</strong>
                  <span style="font-weight:800;color:${rem > 0 ? '#991b1b' : '#64748b'}">เหลือ ${rem}/${c.count}</span>
                </div>
                <div class="muted-label">${ctx.escapeHtml(c.shortRule)}</div>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.textContent = 'ปิด';
    btn.onclick = ctx.closeModal;
    footer.appendChild(btn);
  });
}

function openLoveLetterOrderOverlay(game, self, ctx, { animateShuffle = false } = {}) {
  closeLoveLetterOrderOverlay();
  const layer = ensureOverlayLayer();
  const finalOrder = getOrderedPlayers(game);
  if (finalOrder.length === 0) return;

  const selfIdx = self ? finalOrder.findIndex((p) => p.id === self.id) : -1;
  const n = finalOrder.length;

  const overlay = document.createElement('div');
  overlay.id = 'll-order-overlay';
  overlay.className = 'azul-order-overlay';
  overlay.innerHTML = `
    <div class="azul-order-modal" role="dialog" aria-label="สุ่มผู้เล่นคนแรกและลำดับการเล่น Love Letter">
      <div class="azul-order-modal-hdr" style="background:linear-gradient(135deg,#3c0c18 0%,#681326 65%,#460e1c 100%)">
        <div class="azul-order-modal-title" id="ll-order-title">
          ${animateShuffle ? '🎲 กำลังสุ่มผู้เริ่มคนแรก & เรียงลำดับบนโต๊ะ...' : `🎲 ลำดับการเล่น รอบที่ ${game.round}`}
        </div>
        <div class="azul-order-modal-sub" id="ll-order-sub">
          ${animateShuffle ? 'Love Letter • เก็บครบ ' + game.targetTokens + ' ตราประทับชนะ' : `ผู้เริ่มรอบนี้คือ ${ctx.escapeHtml(finalOrder[0].name)}`}
        </div>
      </div>
      <div class="azul-order-direction-bar">
        <span>🪑 ที่นั่ง #1 (เริ่มก่อน)</span>
        <span class="azul-order-dir-line">เล่นวนตามเข็มนาฬิการอบโต๊ะ ➜</span>
        <span>วนกลับมาที่ #1 ➡️</span>
      </div>
      <div id="ll-order-slots" class="azul-order-slots"></div>
      <div id="ll-order-banner" class="azul-order-winner-banner"></div>
      <div class="azul-order-modal-foot">
        <button id="ll-order-close-btn" type="button" class="btn btn-primary">${animateShuffle ? 'เริ่มส่งจดหมายรัก!' : 'ปิดหน้าต่าง'}</button>
      </div>
    </div>
  `;

  const slotsEl = overlay.querySelector('#ll-order-slots');
  const titleEl = overlay.querySelector('#ll-order-title');
  const subEl = overlay.querySelector('#ll-order-sub');
  const bannerEl = overlay.querySelector('#ll-order-banner');
  const closeBtn = overlay.querySelector('#ll-order-close-btn');

  const renderSlots = (list, locked) => {
    slotsEl.innerHTML = '';
    list.forEach((p, idx) => {
      if (idx > 0) {
        const arrow = document.createElement('div');
        arrow.className = 'azul-order-slot-arrow';
        arrow.textContent = '➜';
        slotsEl.appendChild(arrow);
      }
      const cInfo = ctx.colorInfo(p.color);
      const isSelf = Boolean(self && p.id === self.id);
      let relTag = '';
      if (locked && selfIdx >= 0) {
        if (isSelf) relTag = '<span class="azul-seat-tag is-self">คุณ</span>';
        else if (n >= 3 && idx === (selfIdx - 1 + n) % n) relTag = '<span class="azul-seat-tag is-left">← ก่อนคุณ</span>';
        else if (n >= 3 && idx === (selfIdx + 1) % n) relTag = '<span class="azul-seat-tag is-right">ถัดจากคุณ →</span>';
        else if (n === 2) relTag = '<span class="azul-seat-tag">ฝั่งตรงข้าม</span>';
      }

      const card = document.createElement('div');
      card.className = `azul-order-slot-card ${idx === 0 ? 'is-first' : ''} ${isSelf ? 'is-me' : ''} ${locked ? 'locked-in' : 'shuffling'}`;
      card.innerHTML = `
        <div class="azul-order-slot-rank">${idx === 0 ? '👑 อันดับ #1' : `อันดับ #${idx + 1}`}</div>
        <div class="azul-order-slot-avatar" style="background:${cInfo.hex}">${ctx.escapeHtml((p.name || '?').slice(0, 2).toUpperCase())}</div>
        <div class="azul-order-slot-name">${ctx.escapeHtml(p.name)}${p.isBot ? ' 🤖' : ''}</div>
        <div class="azul-order-slot-role">${idx === 0 ? '⭐ เริ่มเล่นคนแรก' : `ลำดับที่ ${idx + 1}`}</div>
        ${relTag}
      `;
      slotsEl.appendChild(card);
    });

    bannerEl.innerHTML = locked
      ? `👑 สุ่มได้ <strong>${ctx.escapeHtml(list[0].name)}</strong> เริ่มเล่นคนแรก! • ลำดับรอบโต๊ะ: <strong>${list.map((p, i) => `${i + 1}.${ctx.escapeHtml(p.name)}`).join(' ➜ ')}</strong>`
      : '🎲 กำลังสุ่มลำดับการเล่น...';
  };

  closeBtn.onclick = () => {
    ctx.SFX.click();
    closeLoveLetterOrderOverlay();
  };
  overlay.onclick = (ev) => {
    if (ev.target === overlay) closeLoveLetterOrderOverlay();
  };

  layer.appendChild(overlay);

  if (!animateShuffle) {
    renderSlots(finalOrder, true);
    return;
  }

  let tick = 0;
  const shuffledView = () => {
    const arr = [...finalOrder];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  renderSlots(shuffledView(), false);
  ctx.SFX.whoosh();

  llOrderShuffleTimer = setInterval(() => {
    tick += 1;
    if (tick < 6) {
      renderSlots(shuffledView(), false);
      ctx.SFX.click();
    } else {
      clearInterval(llOrderShuffleTimer);
      llOrderShuffleTimer = null;
      titleEl.textContent = '🎲 ผลสุ่มผู้เริ่มคนแรก & ที่นั่งรอบโต๊ะ';
      subEl.textContent = `นั่งรอบโต๊ะเล่นตามเข็มนาฬิกา • เล่นครบ ${game.targetTokens} ตราประทับชนะ`;
      renderSlots(finalOrder, true);
      ctx.SFX.fanfare();
      llOrderAutoCloseTimer = setTimeout(() => {
        closeLoveLetterOrderOverlay();
      }, 3600);
    }
  }, 115);
}

// Step 2 of Guard (1): after user tapped a seated player on the round table, pick which character to guess
function openGuardGuessModal(game, self, cardDef, handIndex, targetPlayer, ctx, onChangeTarget) {
  const allCards = ctx.CONFIG.LOVELETTER?.CARDS || [];
  const unseen = getRemainingCounts(game, self, ctx);
  const cInfo = ctx.colorInfo(targetPlayer.color);
  let selectedGuess = null;

  ctx.openModal(`⚔️ ทหารยาม (1) — ทายการ์ดในมือของ ${targetPlayer.name}`, (body, footer) => {
    const renderContent = () => {
      body.innerHTML = `
        <div class="ll-guard-target-chip">
          <div style="display:flex;align-items:center;gap:8px">
            <span class="color-dot" style="background:${cInfo.hex}"></span>
            <div>
              <strong>🎯 เป้าหมายที่เลือก: ${ctx.escapeHtml(targetPlayer.name)}${targetPlayer.isBot ? ' 🤖' : ''}</strong>
              <div class="muted-label">กำลังถือการ์ด <strong>${targetPlayer.handCount} ใบ</strong> • ตราประทับ ${targetPlayer.tokens}/${game.targetTokens}</div>
            </div>
          </div>
          <button id="ll-guard-change-seat" type="button" class="btn btn-sm btn-outline">🪑 เปลี่ยนคนบนโต๊ะ</button>
        </div>
        <div style="font-weight:800;font-size:0.84rem;margin-bottom:6px">เลือกทายว่าเขาถือการ์ดใบใด (ห้ามทาย 1 ทหารยาม):</div>
      `;

      body.querySelector('#ll-guard-change-seat').onclick = () => {
        ctx.SFX.click();
        ctx.closeModal();
        if (onChangeTarget) onChangeTarget();
      };

      const gGrid = document.createElement('div');
      gGrid.className = 'll-guess-grid';

      for (const c of allCards) {
        if (c.value === 1) continue;
        const rem = unseen[c.value] || 0;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `ll-guess-card ${selectedGuess === c.value ? 'selected' : ''}`;
        btn.innerHTML = `
          <img src="${c.art}" alt="${ctx.escapeHtml(c.name)}" />
          <div class="ll-guess-name">${c.value}. ${ctx.escapeHtml(c.name)}</div>
          <div class="ll-guess-rem">${rem > 0 ? `ยังไม่โผล่ ${rem}/${c.count}` : 'ออกครบแล้ว (0)'}</div>
        `;
        btn.onclick = () => {
          ctx.SFX.click();
          selectedGuess = c.value;
          renderContent();
        };
        gGrid.appendChild(btn);
      }
      body.appendChild(gGrid);

      footer.innerHTML = '';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-outline';
      cancelBtn.textContent = 'ยกเลิก';
      cancelBtn.onclick = () => {
        llPendingPlayIndex = null;
        ctx.closeModal();
        if (onChangeTarget) onChangeTarget();
      };

      const submitBtn = document.createElement('button');
      submitBtn.type = 'button';
      submitBtn.className = 'btn btn-primary';
      submitBtn.disabled = selectedGuess === null;
      const gName = selectedGuess !== null ? cardMeta(selectedGuess, ctx).name : '';
      submitBtn.textContent =
        selectedGuess !== null
          ? `🏹 ทายว่า ${targetPlayer.name} ถือ ${gName} (${selectedGuess})!`
          : 'แตะเลือกการ์ดที่ต้องการทาย';
      submitBtn.onclick = () => {
        if (selectedGuess === null) return;
        ctx.sendAction(
          { type: 'play_card', handIndex, targetId: targetPlayer.id, guessValue: selectedGuess },
          {
            skipConfirm: true,
            onConfirmed: () => {
              llPendingPlayIndex = null;
              ctx.SFX.cardSwoosh?.();
            },
          }
        );
      };
      footer.append(cancelBtn, submitBtn);
    };
    renderContent();
  });
}

function openSelfPrincessWarningModal(handIndex, targetPlayer, ctx, onCancel) {
  ctx.openModal('⚠️ ยืนยันใช้ เจ้าชาย (5) กับตัวเอง', (body, footer) => {
    body.innerHTML = `
      <div style="text-align:center;padding:8px 4px">
        <div style="font-size:1.1rem;font-weight:800;color:#991b1b;margin-bottom:6px">
          คุณถือ เจ้าหญิง (9) อยู่ในมืออีกใบ!
        </div>
        <div class="muted-label">หากเลือกบังคับตัวเองทิ้งการ์ด คุณจะทิ้งเจ้าหญิงและ <strong>ตกรอบทันที!</strong></div>
      </div>
    `;
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn-outline';
    cancelBtn.textContent = 'เปลี่ยนใจ';
    cancelBtn.onclick = () => {
      ctx.closeModal();
      if (onCancel) onCancel();
    };
    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'btn btn-primary';
    okBtn.textContent = 'ยืนยันทิ้งเจ้าหญิง (ตกรอบ)';
    okBtn.onclick = () => {
      ctx.sendAction(
        { type: 'play_card', handIndex, targetId: targetPlayer.id },
        {
          skipConfirm: true,
          onConfirmed: () => {
            llPendingPlayIndex = null;
            ctx.SFX.cardSwoosh?.();
          },
        }
      );
    };
    footer.append(cancelBtn, okBtn);
  });
}

function openChancellorModal(game, self, ctx) {
  let keepIndex = 0;
  let swapOrder = false;

  ctx.openModal('📜 เสนาบดี (6) — เลือกเก็บ 1 ใบ และคืนส่วนที่เหลือใต้กอง', (body, footer) => {
    const renderBody = () => {
      body.innerHTML = `
        <div class="muted-label" style="margin-bottom:8px">
          คุณถือไพ่ <strong>${self.hand.length} ใบ</strong> — แตะเลือกการ์ดที่ต้องการ<strong>เก็บไว้ในมือ 1 ใบ</strong>
        </div>
      `;
      const grid = document.createElement('div');
      grid.className = 'll-chancellor-grid';
      self.hand.forEach((c, idx) => {
        const def = cardMeta(c.value, ctx);
        const isKeep = keepIndex === idx;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `ll-chancellor-pick ${isKeep ? 'selected' : ''}`;
        btn.innerHTML = `
          <img src="${def.art}" alt="${ctx.escapeHtml(def.name)}" />
          <div style="padding:6px">
            <div style="font-weight:800;font-size:0.84rem">${def.value}. ${ctx.escapeHtml(def.name)}</div>
            <div class="muted-label">${isKeep ? '✅ เก็บใบนี้ไว้ในมือ' : 'คืนใต้กองจั่ว'}</div>
          </div>
        `;
        btn.onclick = () => {
          ctx.SFX.click();
          keepIndex = idx;
          swapOrder = false;
          renderBody();
        };
        grid.appendChild(btn);
      });
      body.appendChild(grid);

      const rest = [];
      for (let i = 0; i < self.hand.length; i++) if (i !== keepIndex) rest.push(i);
      const orderedRest = swapOrder && rest.length === 2 ? [rest[1], rest[0]] : rest;

      if (orderedRest.length === 2) {
        const d0 = cardMeta(self.hand[orderedRest[0]].value, ctx);
        const d1 = cardMeta(self.hand[orderedRest[1]].value, ctx);
        const orderBox = document.createElement('div');
        orderBox.style.cssText =
          'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:9px;background:#faf5ea;border:1px solid #d4c4a8';
        orderBox.innerHTML = `
          <div style="font-size:0.78rem">
            <div><strong>ลำดับคืนใต้กอง:</strong></div>
            <div>1) <strong>${d0.value}. ${ctx.escapeHtml(d0.name)}</strong> (จั่วออกก่อน) → 2) <strong>${d1.value}. ${ctx.escapeHtml(d1.name)}</strong> (อยู่ใต้สุด)</div>
          </div>
        `;
        const swapBtn = document.createElement('button');
        swapBtn.type = 'button';
        swapBtn.className = 'btn btn-sm btn-outline';
        swapBtn.textContent = '⇅ สลับ 2 ใบนี้';
        swapBtn.onclick = () => {
          ctx.SFX.click();
          swapOrder = !swapOrder;
          renderBody();
        };
        orderBox.appendChild(swapBtn);
        body.appendChild(orderBox);
      }

      footer.innerHTML = '';
      const submitBtn = document.createElement('button');
      submitBtn.type = 'button';
      submitBtn.className = 'btn btn-primary';
      const keptDef = cardMeta(self.hand[keepIndex].value, ctx);
      submitBtn.textContent = `ยืนยันเก็บ ${keptDef.name} (${keptDef.value})`;
      submitBtn.onclick = () => {
        ctx.sendAction(
          { type: 'resolve_chancellor', keepIndex, bottomOrder: orderedRest },
          { onConfirmed: () => ctx.SFX.cardSwoosh?.() }
        );
      };
      footer.appendChild(submitBtn);
    };
    renderBody();
  }, false);
}

function openSecretsHistoryModal(secrets, ctx) {
  ctx.openModal('🔒 ความลับที่คุณล่วงรู้ในเกมนี้ (เห็นเฉพาะคุณ)', (body, footer) => {
    if (!secrets || secrets.length === 0) {
      body.innerHTML = '<div class="muted-label">ยังไม่มีข้อมูลลับ (จะได้เมื่อใช้ นักบวช 2, บารอน 3 หรือ พระราชา 7)</div>';
    } else {
      body.innerHTML = secrets
        .map((s) => {
          const def = s.cardValue !== undefined ? cardMeta(s.cardValue, ctx) : null;
          return `
            <div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border:1.5px solid #d4a652;border-radius:10px;background:#fffaf0;margin-bottom:7px">
              ${def ? `<img src="${def.art}" alt="${ctx.escapeHtml(def.name)}" style="width:46px;height:66px;object-fit:cover;border-radius:6px;border:1.5px solid #cfa35a;flex-shrink:0" />` : ''}
              <div>
                <div style="font-weight:800;font-size:0.86rem;color:#7c1d26">รอบที่ ${s.round} • ${ctx.escapeHtml(s.title)}</div>
                <div style="font-size:0.82rem;color:#24140e">${ctx.escapeHtml(s.text)}</div>
              </div>
            </div>
          `;
        })
        .join('');
    }
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.textContent = 'ปิด';
    btn.onclick = ctx.closeModal;
    footer.appendChild(btn);
  });
}

async function triggerLoveLetterRestart(snapshot, mode, ctx, btn = null) {
  if (btn) btn.disabled = true;
  try {
    ctx.SFX.click();
    const res = await ctx.api(`/api/rooms/${snapshot.code}/restart`, { mode });
    ctx.closeModal();
    llDismissedGameOver = false;
    llDismissedRoundSummaryKey = null;
    llModalLockKey = null;
    llPendingPlayIndex = null;
    clearShowdownHoldTimer();
    ctx.applyApiSnapshot(res);
  } catch (err) {
    ctx.showToast(err.message, true);
    if (btn) btn.disabled = false;
  }
}

function openRoundSummaryModal(game, snapshot, isSpec, ctx) {
  const sum = game.roundSummary;
  if (!sum) return;
  ctx.openModal(`💌 สรุปผลรอบที่ ${sum.round} — เปิดไพ่ลับทั้งหมด!`, (body, footer) => {
    const winNames = (sum.winnerIds || [])
      .map((id) => sum.revealedHands.find((h) => h.playerId === id)?.name)
      .filter(Boolean)
      .join(' & ');
    const spyWinner = sum.spyWinnerId
      ? sum.revealedHands.find((h) => h.playerId === sum.spyWinnerId)?.name
      : null;

    const burnedDef = sum.burnedCard ? cardMeta(sum.burnedCard.value, ctx) : null;

    const winPts = sum.winPoints || 1;
    const winPtsLabel =
      sum.isDeckOut && winPts > 1
        ? `+${winPts} แต้ม (ปล่อยหมดกอง!)`
        : game.bonusScoring
          ? `+${winPts} แต้ม`
          : `+${winPts} ตราประทับ`;

    body.innerHTML = `
      <div style="text-align:center;margin-bottom:10px">
        <div style="font-size:1.12rem;font-weight:800;color:#7c1d26">👑 ผู้ชนะรอบที่ ${sum.round}: ${ctx.escapeHtml(winNames)} (${winPtsLabel})</div>
        <div class="muted-label">${ctx.escapeHtml(sum.reason)}</div>
        ${spyWinner ? `<div style="margin-top:4px;font-weight:800;color:#1e3a8a">🕵️ โบนัสสายลับ (0): ${ctx.escapeHtml(spyWinner)} ได้เพิ่ม +1 ตราประทับ!</div>` : ''}
        ${burnedDef ? `<div class="muted-label" style="margin-top:4px">ไพ่ลับที่คว่ำไว้ข้างกองตั้งแต่ต้นรอบคือ: <strong>${burnedDef.value}. ${ctx.escapeHtml(burnedDef.name)}</strong></div>` : ''}
      </div>
      <div class="ll-showdown-grid">
        ${(sum.revealedHands || [])
          .map((h) => {
            const isW = (sum.winnerIds || []).includes(h.playerId);
            const def = h.card ? cardMeta(h.card.value, ctx) : null;
            return `
            <div class="ll-showdown-card ${isW ? 'is-winner' : ''}">
              <strong>${ctx.escapeHtml(h.name)} ${isW ? '👑' : ''}</strong>
              ${
                h.eliminated
                  ? '<div class="muted-label" style="padding:26px 0">💀 ตกรอบแล้ว</div>'
                  : def
                    ? `<img src="${def.art}" alt="${ctx.escapeHtml(def.name)}" /><strong>${def.value}. ${ctx.escapeHtml(def.name)}</strong>`
                    : ''
              }
              <div class="muted-label">ผลรวมไพ่ที่ทิ้ง: ${h.discardSum} • 🔴 ${h.tokens}/${game.targetTokens}</div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;

    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'btn btn-outline';
    viewBtn.textContent = 'ดูโต๊ะ';
    viewBtn.onclick = () => {
      llDismissedRoundSummaryKey = `${game.round}_${game.gameInstanceId}`;
      ctx.closeModal();
    };
    footer.appendChild(viewBtn);

    if (!isSpec) {
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn btn-primary';
      nextBtn.textContent = '💌 เริ่มรอบถัดไป';
      nextBtn.onclick = () => {
        ctx.sendAction({ type: 'next_round' }, { skipConfirm: true, onConfirmed: () => ctx.SFX.cardSwoosh?.() });
      };
      footer.appendChild(nextBtn);
    }
  }, true, () => {
    llDismissedRoundSummaryKey = `${game.round}_${game.gameInstanceId}`;
  });
}

function openLoveLetterGameOverModal(game, snapshot, isHost, isSpec, ctx) {
  ctx.openModal('🏆 จบเกม Love Letter — สรุปผลคะแนน', (body, footer) => {
    const standings = game.standings || [];
    const winners = standings.filter((s) => s.rank === 1);
    const hero = document.createElement('div');
    hero.style.textAlign = 'center';
    hero.style.marginBottom = '10px';
    hero.innerHTML = `
      <div style="font-size:1.3rem;font-weight:800;color:#7c1d26">
        👑 ${winners.length > 1 ? `ผู้ชนะร่วม: ${winners.map((w) => ctx.escapeHtml(w.name)).join(' & ')}` : `ผู้ชนะ: ${ctx.escapeHtml(winners[0]?.name || '')}`}
      </div>
      <div class="muted-label">เก็บตราประทับความโปรดปรานครบเป้าหมาย ${game.targetTokens} ดวง!</div>
    `;
    body.appendChild(hero);

    for (const s of standings) {
      const row = document.createElement('div');
      row.className = 'standing-row';
      row.innerHTML = `
        <div><strong>#${s.rank} ${ctx.escapeHtml(s.name)}</strong>${s.isBot ? ' 🤖' : ''} ${ctx.thinkTimerChipHtml?.(snapshot, s.id, { compact: true }) || ''}</div>
        <span style="font-weight:800;color:#991b1b">🔴 ${s.tokens} / ${game.targetTokens} ${game.bonusScoring ? 'แต้ม' : 'ตราประทับ'}</span>
      `;
      body.appendChild(row);
    }

    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'btn btn-outline';
    viewBtn.textContent = 'ดูโต๊ะ';
    viewBtn.onclick = () => {
      llDismissedGameOver = true;
      ctx.closeModal();
    };
    footer.appendChild(viewBtn);

    if (isHost && !isSpec) {
      const lobbyBtn = document.createElement('button');
      lobbyBtn.type = 'button';
      lobbyBtn.className = 'btn btn-outline';
      lobbyBtn.textContent = '🏠 กลับห้องรอ';
      lobbyBtn.onclick = () => triggerLoveLetterRestart(snapshot, 'lobby', ctx, lobbyBtn);
      footer.appendChild(lobbyBtn);

      const rematch = document.createElement('button');
      rematch.type = 'button';
      rematch.className = 'btn btn-primary';
      rematch.textContent = '🔄 เล่นใหม่อีกครั้ง';
      rematch.onclick = () => triggerLoveLetterRestart(snapshot, 'rematch', ctx, rematch);
      footer.appendChild(rematch);
    } else if (!isSpec) {
      const waitTag = document.createElement('span');
      waitTag.className = 'muted-label';
      waitTag.textContent = '⏳ รอหัวหน้าห้องกดเล่นใหม่อีกครั้ง...';
      footer.appendChild(waitTag);
    }
  }, true, () => {
    llDismissedGameOver = true;
  });
}

function buildHandFanHtml(p) {
  if (p.eliminated) {
    return '<span class="ll-badge-out">💀 ตกรอบ</span>';
  }
  const n = Math.max(0, Number(p.handCount) || 0);
  const fanAngles = n === 1 ? [0] : n === 2 ? [-9, 9] : [-14, 0, 14];
  const cardsHtml = Array.from({ length: n }, (_, i) => {
    const deg = fanAngles[i] ?? (i - (n - 1) / 2) * 10;
    return `<span class="ll-mini-cardback" style="--fan-deg:${deg}deg"></span>`;
  }).join('');
  return `
    <div class="ll-seat-hand-wrap">
      <div class="ll-seat-hand-fan" aria-hidden="true">${cardsHtml}</div>
      <span class="ll-hand-count-pill ${n >= 2 ? 'is-multi' : ''}">ถือ ${n} ใบ</span>
    </div>
  `;
}

export function renderLoveLetterGame(root, snapshot, ctx) {
  const game = snapshot.game;
  const self = (game.players || []).find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';
  const isHost = !isSpec && snapshot.hostId === snapshot.viewerId;
  const active = (game.players || []).find((p) => p.id === game.currentTurnPlayerId) || game.players[0];

  // Validate pending table-targeting state
  const canPlayTurn = Boolean(
    !isSpec &&
      self &&
      !self.eliminated &&
      game.phase === 'play' &&
      game.currentTurnPlayerId === self.id &&
      !game.pendingChancellor
  );
  const countessLocked = canPlayTurn && hasCountessLock(self?.hand);
  if (!canPlayTurn || llPendingPlayIndex === null) {
    llPendingPlayIndex = null;
  } else {
    const picked = self?.hand?.[llPendingPlayIndex];
    if (!picked || (countessLocked && picked.value !== 8) || ![1, 2, 3, 5, 7].includes(picked.value)) {
      llPendingPlayIndex = null;
    } else if (getValidTargets(game, self.id, picked.value).length === 0) {
      llPendingPlayIndex = null;
    }
  }

  let isMyAction = false;
  let bannerTitle = '';
  let bannerObjective = '';
  let focusPlayer = active;

  if (game.phase === 'gameover') {
    const winners = (game.standings || []).filter((s) => s.rank === 1);
    focusPlayer = game.players.find((p) => p.id === winners[0]?.id) || game.players[0];
    bannerTitle = `🏆 จบเกม: ${winners.map((w) => w.name).join(' & ')}`;
    bannerObjective = `ครบ ${winners[0]?.tokens || game.targetTokens} ตราประทับ`;
  } else if (game.phase === 'round_end') {
    const winId = game.roundSummary?.winnerIds?.[0];
    focusPlayer = game.players.find((p) => p.id === winId) || active;
    isMyAction = !isSpec;
    bannerTitle = `💌 จบรอบที่ ${game.round} — ${focusPlayer?.name || ''} ชนะรอบนี้`;
    bannerObjective = 'กด "เริ่มรอบถัดไป" เพื่อแจกไพ่รอบใหม่';
  } else if (game.pendingChancellor) {
    focusPlayer = game.players.find((p) => p.id === game.pendingChancellor.playerId) || active;
    isMyAction = Boolean(self && focusPlayer?.id === self.id);
    bannerTitle = isMyAction ? '📜 เลือกเก็บการ์ดจากเสนาบดี (6)' : `⏳ รอ ${focusPlayer?.name} เลือกการ์ดเสนาบดี`;
    bannerObjective = isMyAction ? 'เลือกเก็บไว้ 1 ใบ คืนอีก 2 ใบใต้กอง' : 'กำลังเลือกการ์ด...';
  } else if (llPendingPlayIndex !== null && self?.hand?.[llPendingPlayIndex]) {
    const pickedDef = cardMeta(self.hand[llPendingPlayIndex].value, ctx);
    isMyAction = true;
    bannerTitle = `🎯 เลือกเป้าหมายสำหรับ ${pickedDef.name} (${pickedDef.value})`;
    bannerObjective = 'แตะที่ผู้เล่นที่นั่งรอบโต๊ะด้านบนเพื่อใช้การ์ด';
  } else {
    isMyAction = Boolean(self && active?.id === self.id);
    bannerTitle = isMyAction ? '✨ ตาของคุณ: เลือกลงการ์ด 1 ใบ' : `⏳ ตาของ ${active?.name}`;
    bannerObjective = isMyAction ? 'แตะการ์ดในมือแล้วเลือกเป้าหมายบนโต๊ะ' : 'รอผู้เล่นคนอื่นลงการ์ด';
  }

  const phaseKey = `${snapshot.code}_${game.round}_${game.phase}_${game.currentTurnPlayerId}`;
  if (llLastTurnPhaseKey && llLastTurnPhaseKey !== phaseKey) ctx.SFX.whoosh();
  llLastTurnPhaseKey = phaseKey;
  if (isMyAction && !llWasMyTurn) ctx.SFX.yourTurn();
  llWasMyTurn = isMyAction;

  const llTitleName = ctx.t ? ctx.t('gameName_loveletter') : 'Love Letter';
  document.title = isMyAction
    ? (ctx.isZh?.() ? `🔔 轮到你了！ — ${llTitleName}` : `🔔 ตาคุณแล้ว! — ${llTitleName}`)
    : (ctx.isZh?.() ? `第 ${game.round} 轮 — ${llTitleName}` : `รอบที่ ${game.round} — Love Letter (จดหมายรัก)`);

  root.classList.toggle('ll-expand-table', llExpandMode === 'table');
  root.classList.toggle('ll-expand-hand', llExpandMode === 'hand');

  const spectators = snapshot.spectators || [];
  const allCards = ctx.CONFIG.LOVELETTER?.CARDS || [];
  const unseen = getRemainingCounts(game, self, ctx);
  const orderedPlayers = getOrderedPlayers(game);
  const seatedPlayers = getTableSeatedPlayers(orderedPlayers, self);

  const selectedCard = llPendingPlayIndex !== null ? self?.hand?.[llPendingPlayIndex] || null : null;
  const selectedDef = selectedCard ? cardMeta(selectedCard.value, ctx) : null;
  const validTargetSet = selectedCard
    ? new Set(getValidTargets(game, self.id, selectedCard.value).map((p) => p.id))
    : null;

  const tableHdrHtml =
    selectedDef && selectedCard
      ? `
          <div class="ll-panel-hdr ll-target-banner is-targeting">
            <div class="ll-target-banner-info">
              <img class="ll-target-banner-thumb" src="${selectedDef.art}" alt="${ctx.escapeHtml(selectedDef.name)}" />
              <span class="ll-target-banner-text">
                🎯 กำลังใช้ ${selectedDef.value}. ${ctx.escapeHtml(selectedDef.name)} — กดเลือกผู้เล่นที่นั่งรอบโต๊ะ
              </span>
            </div>
            <div class="ll-hdr-actions">
              <button id="ll-btn-cancel-target" type="button" class="btn btn-sm ll-target-cancel-btn">✕ ยกเลิก</button>
              <button id="ll-btn-expand-table" class="btn btn-sm ll-expand-btn" type="button">${llExpandMode === 'table' ? '✕ ย่อกลับ' : '⤢ ขยายโต๊ะ'}</button>
            </div>
          </div>
        `
      : `
          <div class="ll-panel-hdr">
            <span>🏰 โต๊ะพระราชวัง (${orderedPlayers.length} ที่นั่งรอบโต๊ะ) • จั่วเหลือ ${game.deckCount} ใบ</span>
            <div class="ll-hdr-actions">
              <button id="ll-btn-expand-table" class="btn btn-sm ll-expand-btn" type="button">${llExpandMode === 'table' ? '✕ ย่อกลับ' : '⤢ ขยายโต๊ะ'}</button>
            </div>
          </div>
        `;

  const llModeTag =
    game.gameMode === 'short'
      ? '⚡ สั้น'
      : game.gameMode === 'long'
        ? '👑 ยาว'
        : '📜 คลาสสิก';
  const llGoalText = game.bonusScoring
    ? `🎯 ${llModeTag} • ครบ ${game.targetTokens} แต้ม (ทายถูก +${game.guardHitPoints} / หมดกอง +${game.deckOutPoints})`
    : `🎯 ครบ ${game.targetTokens} ตราประทับ`;

  root.innerHTML = `
    <header class="ll-hud-bar">
      <div class="ll-hud-left">
        <span class="brand-mini">💌 Love Letter</span>
        <span class="pill pill-year">รอบ ${game.round}</span>
        <span class="pill ll-pill-goal">${llGoalText}</span>
        <div class="turn-pill-banner ${isMyAction ? 'my-turn' : ''}">
          <span class="turn-hero-crest" style="background:${ctx.colorInfo(focusPlayer?.color).hex}"></span>
          <span class="turn-hero-title">${ctx.escapeHtml(bannerTitle)}</span>
          <span class="turn-hero-objective">${ctx.escapeHtml(bannerObjective)}</span>
        </div>
      </div>
      <div class="ll-hud-right">
        <span class="pill pill-code">${ctx.escapeHtml(snapshot.code)}</span>
        <button id="ll-btn-order" class="btn btn-sm btn-hud" type="button">🎲 ลำดับ</button>
        <button id="ll-btn-ref" class="btn btn-sm btn-hud" type="button">📋 การ์ดทั้งหมด</button>
        <button id="ll-btn-spectators" class="btn btn-sm btn-hud ${spectators.length === 0 && !isSpec ? 'hidden' : ''}" type="button">👁️ <span>${spectators.length}</span></button>
        <button id="ll-btn-practice" class="btn btn-sm btn-practice-accent" type="button" data-no-i18n="1">${ctx.t ? ctx.t('btnPracticeShort') : '🎓 ฝึกสอน'}</button>
        <button id="ll-btn-rules" class="btn btn-sm btn-hud" type="button">📖 กติกา</button>
        <button id="ll-btn-lang" class="btn btn-sm btn-hud" type="button" data-no-i18n="1" title="${ctx.t ? ctx.t('langSwitchTitle') : ''}">${ctx.t ? ctx.t('langSwitchLabel') : '🌐 中文'}</button>
        <button id="ll-btn-sound" class="btn btn-sm btn-hud" type="button">${ctx.soundEnabled ? '🔊 เสียง' : '🔇 ปิดเสียง'}</button>
        <button id="ll-btn-menu" class="btn btn-sm btn-hud" type="button">☰ เมนู</button>
      </div>
    </header>
    ${ctx.renderCoachBarHtml?.(snapshot) || ''}

    <main class="ll-arena">
      <div class="ll-main-stage">
        <section class="ll-panel ll-banquet-panel">
          ${tableHdrHtml}
          <div id="ll-table-stage" class="ll-table-stage" data-seat-count="${seatedPlayers.length}">
            <div class="ll-oval-table">
              <div id="ll-table-center" class="ll-table-center"></div>
              <div class="ll-clockwise-cue">↻ เล่นวนตามเข็มนาฬิการอบโต๊ะ</div>
            </div>
          </div>
          <div id="ll-ref-strip" class="ll-ref-strip"></div>
        </section>

        <section class="ll-panel ll-hand-stage">
          <div class="ll-panel-hdr">
            <span>${isSpec ? '👁️ มุมมองผู้เข้าชม (ซ่อนไพ่ลับในมือผู้เล่น)' : `🃏 การ์ดในมือของคุณ (${self?.name || ''}) — ถือ ${self?.hand?.length || 0} ใบ`}</span>
            <div class="ll-hdr-actions">
              <button id="ll-btn-secrets" class="btn btn-sm btn-hud ${(game.mySecrets || []).length === 0 ? 'hidden' : ''}" type="button">🔒 ความลับ (${(game.mySecrets || []).length})</button>
              <button id="ll-btn-expand-hand" class="btn btn-sm ll-expand-btn" type="button">${llExpandMode === 'hand' ? '✕ ย่อกลับ' : '⤢ ขยายไพ่มือ'}</button>
            </div>
          </div>
          <div id="ll-hand-body" class="ll-hand-body"></div>
        </section>
      </div>

      <section class="ll-panel ll-feed-panel">
        <div class="azul-panel-hdr" style="background:linear-gradient(180deg,#561221 0%,#3d0b16 100%);border-bottom:1.5px solid #cfa048">
          <span>📜 บันทึกพระราชวัง &amp; แชท</span>
        </div>
        <div class="ll-feed-body">
          <div class="feed-tabs">
            <button id="ll-tab-all" class="feed-tab ${llFeedMode === 'all' ? 'active' : ''}" type="button">📜 ทั้งหมด</button>
            <button id="ll-tab-vp" class="feed-tab ${llFeedMode === 'vp' ? 'active' : ''}" type="button">🔴 แต้ม</button>
            <button id="ll-tab-chat" class="feed-tab ${llFeedMode === 'chat' ? 'active' : ''}" type="button">💬 แชท</button>
          </div>
          <div id="ll-log-list" class="game-log ${llFeedMode === 'chat' ? 'hidden' : ''}"></div>
          <div id="ll-chat-wrap" class="chat-box-wrap ${llFeedMode === 'chat' ? '' : 'hidden'}">
            <div id="ll-chat-messages" class="chat-messages"></div>
            <form id="ll-chat-form" class="chat-form">
              <input id="ll-chat-input" type="text" maxlength="200" placeholder="พิมพ์ข้อความ..." />
              <button type="submit" class="btn btn-sm btn-primary">ส่ง</button>
            </form>
          </div>
        </div>
      </section>
    </main>
  `;

  // Wire HUD buttons
  root.querySelector('#ll-btn-order').onclick = () => {
    ctx.SFX.click();
    openLoveLetterOrderOverlay(game, self, ctx, { animateShuffle: false });
  };
  root.querySelector('#ll-btn-ref').onclick = () => {
    ctx.SFX.click();
    showCardDeckReferenceModal(game, self, ctx);
  };
  root.querySelector('#ll-btn-practice').onclick = () => {
    ctx.SFX.click();
    ctx.openGameGuideModal?.('loveletter', { initialTab: 'practice' });
  };
  root.querySelector('#ll-btn-rules').onclick = () => {
    ctx.SFX.click();
    showLoveLetterRulesModal(ctx);
  };
  root.querySelector('#ll-btn-lang').onclick = () => {
    ctx.toggleLang?.();
  };
  const llCoachDismiss = root.querySelector('[data-coach-dismiss]');
  if (llCoachDismiss) {
    llCoachDismiss.onclick = () => {
      ctx.SFX.click();
      ctx.setPracticeCoachEnabled?.(false);
    };
  }
  const llCoachGuide = root.querySelector('[data-coach-open-guide]');
  if (llCoachGuide) {
    llCoachGuide.onclick = () => {
      ctx.SFX.click();
      ctx.openGameGuideModal?.('loveletter', { initialTab: 'guide' });
    };
  }
  root.querySelector('#ll-btn-sound').onclick = () => {
    ctx.onToggleSound();
    root.querySelector('#ll-btn-sound').textContent = ctx.soundEnabled
      ? (ctx.t ? ctx.t('soundOn') : '🔊 เสียง')
      : (ctx.t ? ctx.t('soundOff') : '🔇 ปิดเสียง');
  };
  root.querySelector('#ll-btn-menu').onclick = () => {
    ctx.SFX.click();
    ctx.openGameMenuModal();
  };
  root.querySelector('#ll-btn-spectators').onclick = () => {
    ctx.SFX.click();
    ctx.openSpectatorRosterModal();
  };
  root.querySelector('#ll-btn-secrets').onclick = () => {
    ctx.SFX.click();
    openSecretsHistoryModal(game.mySecrets || [], ctx);
  };
  root.querySelector('#ll-btn-expand-table').onclick = () => {
    ctx.SFX.click();
    llExpandMode = llExpandMode === 'table' ? null : 'table';
    renderLoveLetterGame(root, snapshot, ctx);
  };
  root.querySelector('#ll-btn-expand-hand').onclick = () => {
    ctx.SFX.click();
    llExpandMode = llExpandMode === 'hand' ? null : 'hand';
    renderLoveLetterGame(root, snapshot, ctx);
  };
  root.querySelector('#ll-btn-cancel-target')?.addEventListener('click', () => {
    ctx.SFX.click();
    llPendingPlayIndex = null;
    renderLoveLetterGame(root, snapshot, ctx);
  });

  // Render Seated Players around the Round Oval Banquet Table
  const tableStage = root.querySelector('#ll-table-stage');
  seatedPlayers.forEach(({ player: p, rankIdx, seatPos }) => {
    const isTargetMode = Boolean(validTargetSet);
    const isTargetable = isTargetMode && validTargetSet.has(p.id);

    const seatEl = document.createElement(isTargetable ? 'button' : 'div');
    if (isTargetable) seatEl.type = 'button';
    seatEl.className = `ll-table-seat seat-pos-${seatPos}`;
    seatEl.dataset.seatPlayerId = p.id;
    if (p.id === game.currentTurnPlayerId && game.phase === 'play' && !p.eliminated) seatEl.classList.add('active-turn');
    if (self && p.id === self.id) seatEl.classList.add('is-self-seat');
    if (p.protected) seatEl.classList.add('is-protected');
    if (p.eliminated) seatEl.classList.add('is-eliminated');
    if (isTargetMode) {
      seatEl.classList.add(isTargetable ? 'is-targetable' : 'is-untargetable');
    }

    const cInfo = ctx.colorInfo(p.color);
    const isSelfSeat = Boolean(self && p.id === self.id);
    const sealsHtml = Array.from({ length: game.targetTokens }, (_, i) =>
      `<span class="ll-wax-seal ${i < p.tokens ? 'filled' : ''}"></span>`
    ).join('');

    const recentDiscards = p.discards || [];
    const discardsHtml =
      recentDiscards.length > 0
        ? recentDiscards
            .map((d) => {
              const def = cardMeta(d.value, ctx);
              return `<span class="ll-discard-chip" style="background:${def.badgeBg}" title="${def.value}. ${ctx.escapeHtml(def.name)} — ${ctx.escapeHtml(def.shortRule)}">${def.value} ${ctx.escapeHtml(def.name)}</span>`;
            })
            .join('')
        : '<span class="ll-discard-empty">ยังไม่ทิ้งการ์ด</span>';

    const targetCtaText = isSelfSeat && selectedCard?.value === 5 ? '🎯 แตะเลือกตัวเอง' : '🎯 แตะเลือกคนนี้';

    seatEl.innerHTML = `
      ${isTargetable ? `<span class="ll-seat-target-cta">${targetCtaText}</span>` : ''}
      <div class="ll-seat-top">
        <span class="ll-seat-rank ${rankIdx === 0 ? 'rank-first' : ''}">${rankIdx === 0 ? '👑 #1' : `#${rankIdx + 1}`}</span>
        <span class="color-dot" style="background:${cInfo.hex}"></span>
        <strong class="ll-seat-name">${ctx.escapeHtml(p.name)}${isSelfSeat ? ' (คุณ)' : p.isBot ? ' 🤖' : ''}</strong>
        ${ctx.thinkTimerChipHtml?.(snapshot, p.id, { compact: true }) || ''}
      </div>
      <div class="ll-seat-hand-row">
        ${buildHandFanHtml(p)}
        <div class="ll-status-pills">
          <span class="ll-compact-token-pill" title="ตราประทับ">🔴${p.tokens}/${game.targetTokens}</span>
          ${p.protected ? '<span class="ll-badge-shield">🛡️ คุ้มครอง</span>' : ''}
          ${p.playedSpy && !p.eliminated ? '<span class="ll-badge-spy" title="ลงสายลับ (0) แล้วในรอบนี้">🕵️</span>' : ''}
        </div>
      </div>
      <div class="ll-seat-mid">
        <div class="ll-tokens-row ${game.targetTokens >= 7 ? 'is-long' : ''}" title="${game.bonusScoring ? 'คะแนน' : 'ตราประทับ'} ${p.tokens}/${game.targetTokens}">${sealsHtml}<span class="ll-token-count">${p.tokens}/${game.targetTokens}</span></div>
      </div>
      <div class="ll-seat-discards">${discardsHtml}</div>
    `;

    if (isTargetable && llPendingPlayIndex !== null && selectedCard) {
      const handIdx = llPendingPlayIndex;
      const cardDef = selectedDef;
      seatEl.onclick = () => {
        ctx.SFX.click();
        if (cardDef.value === 1) {
          openGuardGuessModal(game, self, cardDef, handIdx, p, ctx, () => {
            renderLoveLetterGame(root, snapshot, ctx);
          });
          return;
        }
        if (cardDef.value === 5 && isSelfSeat) {
          const otherHeld = (self.hand || []).find((_, i) => i !== handIdx);
          if (otherHeld?.value === 9) {
            openSelfPrincessWarningModal(handIdx, p, ctx, () => {
              renderLoveLetterGame(root, snapshot, ctx);
            });
            return;
          }
        }
        ctx.sendAction(
          { type: 'play_card', handIndex: handIdx, targetId: p.id },
          {
            onConfirmed: () => {
              llPendingPlayIndex = null;
              ctx.SFX.cardSwoosh?.();
            },
          }
        );
      };
    }

    tableStage.appendChild(seatEl);
  });

  // Render Center Hub inside the Oval Table
  const centerEl = root.querySelector('#ll-table-center');
  const faceUpHtml =
    (game.revealedBurnedCards || []).length > 0
      ? `<div>เปิดทิ้ง 3 ใบ (2 คน):</div><div class="ll-burned-faceup-row">${game.revealedBurnedCards
          .map((b) => {
            const def = cardMeta(b.value, ctx);
            return `<span class="ll-discard-chip" style="background:${def.badgeBg}">${def.value} ${ctx.escapeHtml(def.name)}</span>`;
          })
          .join('')}</div>`
      : `<div>ไพ่คว่ำสำรอง: <strong>${game.burnedAvailable ? '1 ใบ' : 'ถูกจั่วแล้ว'}</strong></div>`;

  let spotlightHtml = '';
  if (game.phase === 'gameover') {
    const winners = (game.standings || []).filter((s) => s.rank === 1);
    const winNames = winners.map((w) => w.name).join(' & ');
    spotlightHtml = `
      <div class="ll-spotlight-card">
        <div class="ll-round-end-banner">
          <div>
            <div class="ll-spotlight-title">🏆 จบเกม: ${ctx.escapeHtml(winNames)} ชนะ!</div>
            <div class="ll-spotlight-desc">ครบ ${winners[0]?.tokens || game.targetTokens} ตราประทับ</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button id="ll-btn-show-gameover" type="button" class="btn btn-sm btn-outline" style="color:#fff8ee;border-color:#e2b862">🏆 สรุปผล</button>
            ${isHost && !isSpec ? '<button id="ll-btn-rematch-inline" type="button" class="btn btn-sm btn-primary">🔄 เล่นใหม่อีกครั้ง</button>' : ''}
          </div>
        </div>
      </div>
    `;
  } else if (game.phase === 'round_end' && game.roundSummary) {
    const winNames = (game.roundSummary.winnerIds || [])
      .map((id) => game.roundSummary.revealedHands.find((h) => h.playerId === id)?.name)
      .filter(Boolean)
      .join(' & ');
    spotlightHtml = `
      <div class="ll-spotlight-card">
        <div class="ll-round-end-banner">
          <div>
            <div class="ll-spotlight-title">💌 จบรอบที่ ${game.round}: ${ctx.escapeHtml(winNames)} ชนะรอบ!</div>
            <div class="ll-spotlight-desc">${ctx.escapeHtml(game.roundSummary.reason)}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button id="ll-btn-show-summary" type="button" class="btn btn-sm btn-outline" style="color:#fff8ee;border-color:#e2b862">🔍 ดูไพ่ทุกคน</button>
            ${!isSpec ? '<button id="ll-btn-next-round-inline" type="button" class="btn btn-sm btn-primary">💌 เริ่มรอบถัดไป</button>' : ''}
          </div>
        </div>
      </div>
    `;
  } else if (game.lastPlay) {
    const lpDef = cardMeta(game.lastPlay.cardValue, ctx);
    spotlightHtml = `
      <div class="ll-spotlight-card">
        <img class="ll-spotlight-thumb" src="${lpDef.art}" alt="${ctx.escapeHtml(lpDef.name)}" />
        <div class="ll-spotlight-text">
          <div class="ll-spotlight-title">ล่าสุด: ${ctx.escapeHtml(game.lastPlay.playerName)} ลง ${lpDef.value}. ${ctx.escapeHtml(lpDef.name)}</div>
          <div class="ll-spotlight-desc">${ctx.escapeHtml(game.lastPlay.outcome || lpDef.shortRule)}</div>
        </div>
      </div>
    `;
  } else {
    spotlightHtml = `
      <div class="ll-spotlight-card">
        <div class="ll-spotlight-text">
          <div class="ll-spotlight-title">💌 เริ่มรอบที่ ${game.round} แล้ว!</div>
          <div class="ll-spotlight-desc">${ctx.escapeHtml(orderedPlayers[0]?.name || '')} จั่วเพิ่มเป็น 2 ใบและเริ่มก่อน</div>
        </div>
      </div>
    `;
  }

  centerEl.innerHTML = `
    <div class="ll-center-top-row">
      <div class="ll-deck-stack ${game.deckCount === 0 ? 'empty' : ''}">
        <span class="ll-deck-count-pill">จั่ว ${game.deckCount} ใบ</span>
      </div>
      <div class="ll-burned-box">${faceUpHtml}</div>
    </div>
    ${spotlightHtml}
  `;

  centerEl.querySelector('#ll-btn-show-summary')?.addEventListener('click', () => {
    ctx.SFX.click();
    openRoundSummaryModal(game, snapshot, isSpec, ctx);
  });
  centerEl.querySelector('#ll-btn-next-round-inline')?.addEventListener('click', () => {
    ctx.sendAction({ type: 'next_round' }, { skipConfirm: true, onConfirmed: () => ctx.SFX.cardSwoosh?.() });
  });
  centerEl.querySelector('#ll-btn-show-gameover')?.addEventListener('click', () => {
    ctx.SFX.click();
    llDismissedGameOver = false;
    openLoveLetterGameOverModal(game, snapshot, isHost, isSpec, ctx);
  });
  centerEl.querySelector('#ll-btn-rematch-inline')?.addEventListener('click', (ev) => {
    triggerLoveLetterRestart(snapshot, 'rematch', ctx, ev.currentTarget);
  });

  // Render 10-card Deduction Reference Strip
  const refStrip = root.querySelector('#ll-ref-strip');
  refStrip.innerHTML = allCards
    .map((c) => {
      const rem = unseen[c.value] || 0;
      return `
      <button type="button" class="ll-ref-pill ${rem === 0 ? 'depleted' : ''}" title="${c.value}. ${ctx.escapeHtml(c.name)} — ${ctx.escapeHtml(c.shortRule)} (ยังไม่โผล่ ${rem}/${c.count})">
        <span class="ll-ref-num" style="background:${c.badgeBg}">${c.value}</span>
        <span>${ctx.escapeHtml(c.name)}</span>
        <span class="ll-ref-cnt">${rem}/${c.count}</span>
      </button>
    `;
    })
    .join('');

  refStrip.querySelectorAll('.ll-ref-pill').forEach((btn) => {
    btn.onclick = () => {
      ctx.SFX.click();
      showCardDeckReferenceModal(game, self, ctx);
    };
  });

  // Render Hand Stage
  const handBody = root.querySelector('#ll-hand-body');
  if (game.phase === 'gameover') {
    const winners = (game.standings || []).filter((s) => s.rank === 1);
    const winNames = winners.map((w) => w.name).join(' & ');
    handBody.innerHTML = `
      <div class="ll-phase-action-bar">
        <div>
          <div class="ll-phase-action-bar-title">🏆 จบเกม Love Letter — ${ctx.escapeHtml(winNames)} ชนะ!</div>
          <div class="ll-phase-action-bar-sub">เก็บครบ ${winners[0]?.tokens || game.targetTokens} ตราประทับความโปรดปราน</div>
        </div>
        <div class="ll-phase-action-bar-btns">
          <button id="ll-hand-btn-gameover" type="button" class="btn btn-sm btn-outline" style="color:#fff8ee;border-color:#e2b862">🏆 ดูผลสรุป</button>
          ${isHost && !isSpec ? '<button id="ll-hand-btn-lobby" type="button" class="btn btn-sm btn-outline" style="color:#fff8ee;border-color:#e2b862">🏠 กลับห้องรอ</button>' : ''}
          ${isHost && !isSpec ? '<button id="ll-hand-btn-rematch" type="button" class="btn btn-sm btn-primary">🔄 เล่นใหม่อีกครั้ง</button>' : ''}
        </div>
      </div>
    `;
    handBody.querySelector('#ll-hand-btn-gameover')?.addEventListener('click', () => {
      ctx.SFX.click();
      llDismissedGameOver = false;
      openLoveLetterGameOverModal(game, snapshot, isHost, isSpec, ctx);
    });
    handBody.querySelector('#ll-hand-btn-lobby')?.addEventListener('click', (ev) => {
      triggerLoveLetterRestart(snapshot, 'lobby', ctx, ev.currentTarget);
    });
    handBody.querySelector('#ll-hand-btn-rematch')?.addEventListener('click', (ev) => {
      triggerLoveLetterRestart(snapshot, 'rematch', ctx, ev.currentTarget);
    });
  } else if (game.phase === 'round_end' && game.roundSummary) {
    const winNames = (game.roundSummary.winnerIds || [])
      .map((id) => game.roundSummary.revealedHands.find((h) => h.playerId === id)?.name)
      .filter(Boolean)
      .join(' & ');
    handBody.innerHTML = `
      <div class="ll-phase-action-bar">
        <div>
          <div class="ll-phase-action-bar-title">💌 จบรอบที่ ${game.round} — ${ctx.escapeHtml(winNames)} ชนะรอบ!</div>
          <div class="ll-phase-action-bar-sub">${ctx.escapeHtml(game.roundSummary.reason)}</div>
        </div>
        <div class="ll-phase-action-bar-btns">
          <button id="ll-hand-btn-summary" type="button" class="btn btn-sm btn-outline" style="color:#fff8ee;border-color:#e2b862">🔍 ดูไพ่ทุกคน</button>
          ${!isSpec ? '<button id="ll-hand-btn-next-round" type="button" class="btn btn-sm btn-primary">💌 เริ่มรอบถัดไป</button>' : ''}
        </div>
      </div>
    `;
    handBody.querySelector('#ll-hand-btn-summary')?.addEventListener('click', () => {
      ctx.SFX.click();
      openRoundSummaryModal(game, snapshot, isSpec, ctx);
    });
    handBody.querySelector('#ll-hand-btn-next-round')?.addEventListener('click', () => {
      ctx.sendAction({ type: 'next_round' }, { skipConfirm: true, onConfirmed: () => ctx.SFX.cardSwoosh?.() });
    });
  } else if (isSpec) {
    handBody.innerHTML = '<div class="muted-label" style="color:#f4dfc0">👁️ คุณกำลังเข้าชมเกมในฐานะผู้ชม ไพ่ลับในมือผู้เล่นทุกคนถูกซ่อนอยู่</div>';
  } else if (self.eliminated) {
    handBody.innerHTML = '<div class="muted-label" style="color:#fecaca;font-size:0.9rem;font-weight:700">💀 คุณตกรอบในรอบนี้แล้ว — รอรอบถัดไป!</div>';
  } else {
    const latestSecret = (game.mySecrets || []).find((s) => s.round === game.round);
    if (latestSecret) {
      const sb = document.createElement('div');
      sb.className = 'll-secret-banner';
      sb.innerHTML = `
        <span>🔒 <strong>${ctx.escapeHtml(latestSecret.title)}:</strong> ${ctx.escapeHtml(latestSecret.text)}</span>
        <button type="button" class="btn btn-sm btn-outline" style="color:#fef3c7;border-color:#fde68a">ดูความลับทั้งหมด</button>
      `;
      sb.querySelector('button').onclick = () => {
        ctx.SFX.click();
        openSecretsHistoryModal(game.mySecrets || [], ctx);
      };
      handBody.appendChild(sb);
    }

    const countessAlert = canPlayTurn && countessLocked;
    if (countessAlert) {
      const alert = document.createElement('div');
      alert.className = 'll-countess-alert';
      alert.textContent = '⚠️ คุณถือ เคาน์เตส (8) คู่กับ เจ้าชาย (5) หรือ พระราชา (7) — บังคับต้องลง เคาน์เตส (8) เท่านั้น!';
      handBody.appendChild(alert);
    }

    const handRow = document.createElement('div');
    handRow.className = 'll-hand-cards';
    (self.hand || []).forEach((c, idx) => {
      const def = cardMeta(c.value, ctx);
      const lockedOut = countessLocked && c.value !== 8;
      const playable = canPlayTurn && !lockedOut;
      const isSelectedTargetCard = playable && llPendingPlayIndex === idx;
      const isTargetedCard = [1, 2, 3, 5, 7].includes(c.value);

      const cardEl = document.createElement('button');
      cardEl.type = 'button';
      cardEl.className = `ll-char-card ${playable ? 'is-playable' : ''} ${lockedOut ? 'is-locked-countess' : ''} ${isSelectedTargetCard ? 'is-selected-for-target' : ''}`;
      cardEl.disabled = !playable;
      cardEl.dataset.handIndex = String(idx);
      cardEl.dataset.cardValue = String(c.value);

      const ctaText = !canPlayTurn
        ? 'การ์ดลับในมือของคุณ'
        : lockedOut
          ? '🔒 ต้องลงเคาน์เตส (8) ก่อน'
          : isSelectedTargetCard
            ? '🎯 กดเลือกคนที่นั่งโต๊ะ (แตะซ้ำยกเลิก)'
            : c.value === 9
              ? '⚠️ ห้ามลง! (ลงแล้วตกรอบทันที)'
              : isTargetedCard
                ? '👆 แตะใช้ → เลือกคนที่โต๊ะ'
                : '👆 แตะเพื่อลงการ์ดใบนี้';

      cardEl.innerHTML = `
        <div class="ll-char-art-wrap">
          <img src="${def.art}" alt="${ctx.escapeHtml(def.name)}" />
          <span class="ll-char-seal" style="background:${def.badgeBg}">${def.value}</span>
          <span class="ll-char-count-tag">ในสำรับ ${def.count} ใบ</span>
        </div>
        <div class="ll-char-body">
          <div class="ll-char-title-row">
            <span class="ll-char-title">${ctx.escapeHtml(def.name)}</span>
            <span class="ll-char-en">${ctx.escapeHtml(def.en)}</span>
          </div>
          <div class="ll-char-rule">${ctx.escapeHtml(def.shortRule)}</div>
          <div class="ll-char-cta">${ctaText}</div>
        </div>
      `;

      if (playable) {
        cardEl.onclick = () => {
          ctx.SFX.click();
          if ([1, 2, 3, 5, 7].includes(c.value)) {
            const targets = getValidTargets(game, self.id, c.value);
            if (targets.length === 0) {
              llPendingPlayIndex = null;
              ctx.sendAction({ type: 'play_card', handIndex: idx }, { onConfirmed: () => ctx.SFX.cardSwoosh?.() });
            } else {
              llPendingPlayIndex = llPendingPlayIndex === idx ? null : idx;
              if (llExpandMode === 'hand') llExpandMode = null;
              renderLoveLetterGame(root, snapshot, ctx);
            }
            return;
          }
          // 0 Spy, 4 Handmaid, 6 Chancellor, 8 Countess, 9 Princess
          llPendingPlayIndex = null;
          ctx.sendAction({ type: 'play_card', handIndex: idx }, { onConfirmed: () => ctx.SFX.cardSwoosh?.() });
        };
      }
      handRow.appendChild(cardEl);
    });
    handBody.appendChild(handRow);
  }

  // Feed & Chat
  const renderFeed = () => {
    const logList = root.querySelector('#ll-log-list');
    const entries =
      llFeedMode === 'vp'
        ? (game.log || []).filter((e) => e.kind === 'vp_gain' || e.kind === 'vp_loss')
        : game.log || [];
    if (entries.length === 0 && llFeedMode === 'vp') {
      logList.innerHTML = '<div class="log-entry">ยังไม่มีตราประทับที่ได้รับในเกมนี้</div>';
    } else {
      logList.innerHTML = entries
        .map((e) => {
          const cls = e.kind === 'vp_gain' ? 'log-entry log-vp-gain' : 'log-entry';
          return `<div class="${cls}"><strong>รอบ ${e.round || 1}:</strong> ${ctx.escapeHtml(e.text)}</div>`;
        })
        .join('');
    }
    const chatMsgs = root.querySelector('#ll-chat-messages');
    chatMsgs.innerHTML = ctx.formatChatMessagesHtml(snapshot.chat);
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
  };
  renderFeed();

  const switchFeed = (mode) => {
    ctx.SFX.click();
    llFeedMode = mode;
    root.querySelector('#ll-tab-all').classList.toggle('active', mode === 'all');
    root.querySelector('#ll-tab-vp').classList.toggle('active', mode === 'vp');
    root.querySelector('#ll-tab-chat').classList.toggle('active', mode === 'chat');
    root.querySelector('#ll-log-list').classList.toggle('hidden', mode === 'chat');
    root.querySelector('#ll-chat-wrap').classList.toggle('hidden', mode !== 'chat');
    renderFeed();
  };
  root.querySelector('#ll-tab-all').onclick = () => switchFeed('all');
  root.querySelector('#ll-tab-vp').onclick = () => switchFeed('vp');
  root.querySelector('#ll-tab-chat').onclick = () => switchFeed('chat');

  root.querySelector('#ll-chat-form').onsubmit = async (ev) => {
    ev.preventDefault();
    const input = root.querySelector('#ll-chat-input');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    try {
      const res = await ctx.api(`/api/rooms/${snapshot.code}/chat`, { text });
      ctx.applyApiSnapshot(res);
    } catch (err) {
      ctx.showToast(err.message, true);
    }
  };

  // Secrets notification
  const mySecrets = game.mySecrets || [];
  const topSecretSeq = mySecrets[0]?.seq || 0;
  if (topSecretSeq > llLastSeenSecretSeq) {
    const isInitialLoad = llLastSeenSecretSeq === 0 && (game.log || []).length > 6;
    llLastSeenSecretSeq = topSecretSeq;
    if (!isInitialLoad && !isSpec) {
      ctx.SFX.cardSwoosh?.();
      ctx.showToast(`🔒 ${mySecrets[0].title}: ${mySecrets[0].text}`);
    }
  }

  // Dramatic Suspense + Arrow/Sword Strike & Miss Deflect Cinematics (triggered strictly once per playSeq)
  const gameKey = `${snapshot.code}_${game.gameInstanceId || ''}`;
  const currentSeq = game.lastPlay?.seq || game.playSeq || 0;
  if (llCinematicGameKey !== gameKey) {
    llCinematicGameKey = gameKey;
    llLastAnimatedSeq = currentSeq;
    clearCinematicTimers();
    clearShowdownHoldTimer();
  } else if (game.lastPlay && game.lastPlay.seq > llLastAnimatedSeq) {
    llLastAnimatedSeq = game.lastPlay.seq;
    closeLoveLetterOrderOverlay();
    const startedDramatic = triggerLoveLetterCinematic(game.lastPlay, game, ctx);
    if (startedDramatic && (game.phase === 'round_end' || game.phase === 'gameover')) {
      clearShowdownHoldTimer();
      llShowdownHoldUntil = Date.now() + 2650;
      const holdRound = game.round;
      const holdPhase = game.phase;
      llShowdownHoldTimer = setTimeout(() => {
        llShowdownHoldTimer = null;
        llShowdownHoldUntil = 0;
        if (llCinematicGameKey !== gameKey || game.round !== holdRound || game.phase !== holdPhase) return;
        if (holdPhase === 'round_end' && game.roundSummary) {
          const sk = `${game.round}_${game.gameInstanceId}`;
          const mk = `ll_roundend_${sk}`;
          if (llDismissedRoundSummaryKey !== sk && (!ctx.isModalOpen() || llModalLockKey !== mk)) {
            llModalLockKey = mk;
            openRoundSummaryModal(game, snapshot, isSpec, ctx);
          }
        } else if (holdPhase === 'gameover') {
          const mk = `ll_gameover_${game.round}`;
          if (!llDismissedGameOver && (!ctx.isModalOpen() || llModalLockKey !== mk)) {
            llModalLockKey = mk;
            openLoveLetterGameOverModal(game, snapshot, isHost, isSpec, ctx);
          }
        }
      }, 2680);
    }
  }

  if (ctx.isZh?.()) ctx.localizeSubtree?.(root, 'zh');
  if (self && game.pendingChancellor?.playerId === self.id) {
    const k = `ll_chancellor_${game.round}_${(self.hand || []).map((c) => c.value).join('_')}`;
    if (!ctx.isModalOpen() || llModalLockKey !== k) {
      llModalLockKey = k;
      openChancellorModal(game, self, ctx);
    }
    return;
  }

  if (game.phase === 'round_end' && game.roundSummary) {
    if (llShowdownHoldUntil > Date.now()) return;
    const sk = `${game.round}_${game.gameInstanceId}`;
    const mk = `ll_roundend_${sk}`;
    if (llDismissedRoundSummaryKey !== sk && (!ctx.isModalOpen() || llModalLockKey !== mk)) {
      llModalLockKey = mk;
      openRoundSummaryModal(game, snapshot, isSpec, ctx);
    }
    return;
  }

  if (game.phase === 'gameover') {
    if (llShowdownHoldUntil > Date.now()) return;
    const mk = `ll_gameover_${game.round}`;
    if (!llDismissedGameOver && (!ctx.isModalOpen() || llModalLockKey !== mk)) {
      llModalLockKey = mk;
      openLoveLetterGameOverModal(game, snapshot, isHost, isSpec, ctx);
    }
    return;
  }

  clearShowdownHoldTimer();
  llDismissedGameOver = false;
  llModalLockKey = null;

  // Start-of-game random first player & seating roulette (once per game)
  const revealKey = `${snapshot.code}_${game.gameInstanceId || (game.seatingOrder || []).join(',')}`;
  if (game.round === 1 && game.phase === 'play' && llRevealedGameKey !== revealKey) {
    llRevealedGameKey = revealKey;
    openLoveLetterOrderOverlay(game, self, ctx, { animateShuffle: true });
    if (ctx.isZh?.()) {
      const ov = document.getElementById('ll-order-overlay');
      if (ov) ctx.localizeSubtree?.(ov, 'zh');
    }
  }
}
