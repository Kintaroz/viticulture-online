// Manila (มะนิลา) — Enhanced 2.5D Tabletop Bay, Interactive Auction & Setup Popups,
// 60fps Physics 3D Dice with Suspense Rarity Effects, Step-by-Step Sailing Boats, Jumping Meeples & Live Change Feed
import { create3dDiceTrayHtml, animate3dDiceThrow } from './dice-3d.js';

let manilaFeedMode = 'all';
let manilaDismissedGameOver = false;
let manilaPrevVersion = -1;
let manilaPrevRoomCode = null;
let manilaPrevEventSeq = -1;
let manilaPrevRollSeq = -1;
let manilaPrevCashMap = new Map();
let manilaDismissedSummaryVoyage = 0;
let manilaVoyageRevealPending = 0; // Holds off showing settlement summary until Roll #3 boat sailing animation finishes!

// Persistent user drafts (survive re-renders cleanly!)
let manilaSetupDraft = null; // { key, buyWare, selectedWares: [], positions: { ware: n } }
let manilaNavDraft = null;
let manilaPlunderDraft = null;
let manilaBidInputVal = null;

// Active animation state for 3D Dice Roll + Step-by-Step Boat Sailing
let manilaRollAnim = null; // { seq, phase: 'rolling'|'sailing', displayPos: {ware: n}, diceFaces: {ware: n}, timers: [] }

function clearManilaRollAnim() {
  manilaRollAnim?.raf?.cancel?.();
  if (manilaRollAnim?.timers) {
    for (const id of manilaRollAnim.timers) clearTimeout(id);
  }
  manilaRollAnim = null;
}

export function resetManilaUiState() {
  clearManilaRollAnim();
  manilaFeedMode = 'all';
  manilaDismissedGameOver = false;
  manilaPrevVersion = -1;
  manilaPrevRoomCode = null;
  manilaPrevEventSeq = -1;
  manilaPrevRollSeq = -1;
  manilaPrevCashMap = new Map();
  manilaDismissedSummaryVoyage = 0;
  manilaVoyageRevealPending = 0;
  manilaSetupDraft = null;
  manilaNavDraft = null;
  manilaPlunderDraft = null;
  manilaBidInputVal = null;
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function wareLabel(ware, ctx) {
  const meta = ctx.CONFIG?.MANILA?.WARE_META?.[ware];
  if (!meta) return ware;
  return ctx.isZh?.() ? meta.nameZh : meta.short;
}

function getManilaPhaseLabel(phase, ctx) {
  const map = {
    auction: L(ctx, '🔨 ประมูลเจ้าท่า', '🔨 竞拍港务长'),
    harbor_setup: L(ctx, '⛵ เจ้าท่าจัดเรือ', '⛵ 港务长布船'),
    place: L(ctx, '👥 วางลูกน้อง', '👥 派遣船员'),
    roll: L(ctx, '🎲 ทอยลูกเต๋าเดินเรือ', '🎲 掷骰航行'),
    pirate_board: L(ctx, '🏴‍☠️ โจรสลัดบุกขึ้นเรือ', '🏴‍☠️ 海盗登船'),
    navigator: L(ctx, '🧭 ต้นหนเรือขยับเรือ', '🧭 领航员调船'),
    pirate_plunder: L(ctx, '🏴‍☠️ โจรสลัดปล้นเรือ', '🏴‍☠️ 海盗劫船'),
    voyage_end: L(ctx, '💰 สรุปผลเที่ยวเรือ', '💰 航次结算'),
    gameover: L(ctx, '🏆 จบเกม', '🏆 游戏结束'),
  };
  return map[phase] || phase;
}

const DICE_P = (() => {
  const d = [[1]];
  for (let k = 1; k <= 3; k++) {
    const prev = d[k - 1];
    const next = Array(k * 6 + 1).fill(0);
    for (let s = 0; s < prev.length; s++) {
      if (!prev[s]) continue;
      for (let f = 1; f <= 6; f++) next[s + f] += prev[s] / 6;
    }
    d.push(next);
  }
  return d;
})();

function calcArrivalPct(pos, rollsLeft) {
  const dist = DICE_P[Math.max(0, Math.min(3, rollsLeft))];
  let p = 0;
  for (let s = 0; s < dist.length; s++) {
    if (pos + s >= 14) p += dist[s];
  }
  return Math.round(p * 100);
}

// 3D Wooden Crew Meeple Pawn SVG
function crewPawnSvg(hex, size = 24) {
  return `
    <svg class="manila-pawn-svg" viewBox="0 0 28 34" width="${size}" height="${Math.round(size * 1.2)}" aria-hidden="true">
      <ellipse cx="14" cy="31" rx="9" ry="2.4" fill="rgba(0,0,0,0.42)"/>
      <path d="M7,29 C7,20 9.5,15 14,15 C18.5,15 21,20 21,29 Z" fill="${hex}" stroke="#fff8dc" stroke-width="1.6"/>
      <circle cx="14" cy="9.5" r="5.5" fill="${hex}" stroke="#fff8dc" stroke-width="1.6"/>
      <ellipse cx="12.2" cy="8" rx="1.6" ry="2.2" fill="#ffffff" fill-opacity="0.38"/>
    </svg>
  `;
}

// 3D Die SVG face
function dieFaceSvg(val, colorHex = '#d97706', size = 40) {
  const pipsMap = {
    1: [[20, 20]],
    2: [[11, 11], [29, 29]],
    3: [[11, 11], [20, 20], [29, 29]],
    4: [[11, 11], [29, 11], [11, 29], [29, 29]],
    5: [[11, 11], [29, 11], [20, 20], [11, 29], [29, 29]],
    6: [[11, 10], [29, 10], [11, 20], [29, 20], [11, 30], [29, 30]],
  };
  const pips = pipsMap[val] || pipsMap[1];
  return `
    <svg class="manila-die-svg" viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true">
      <rect x="2" y="2" width="36" height="36" rx="8" fill="${colorHex}" stroke="#fff7d6" stroke-width="2.2"/>
      <rect x="4" y="4" width="32" height="14" rx="6" fill="#ffffff" fill-opacity="0.22"/>
      ${pips.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#fffdf5"/>`).join('')}
    </svg>
  `;
}

function boatHullSvg(wareHex, seatCount) {
  return `
    <svg class="manila-boat-svg" viewBox="0 0 210 52" width="100%" height="44" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="hull_${wareHex.slice(1)}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c67b3c"/>
          <stop offset="55%" stop-color="#844318"/>
          <stop offset="100%" stop-color="#451f08"/>
        </linearGradient>
      </defs>
      <path d="M8,10 L170,6 L204,26 L170,46 L8,42 Q0,26 8,10 Z" fill="url(#hull_${wareHex.slice(1)})" stroke="#2d1405" stroke-width="2.4"/>
      <path d="M14,15 L164,12 L190,26 L164,40 L14,37 Z" fill="${wareHex}" fill-opacity="0.32" stroke="#f6d186" stroke-width="1.3" stroke-opacity="0.62"/>
      <circle cx="177" cy="26" r="5.5" fill="${wareHex}" stroke="#fff7d6" stroke-width="1.5"/>
      <line x1="20" y1="26" x2="${seatCount === 4 ? 158 : 146}" y2="26" stroke="#f6d186" stroke-opacity="0.24" stroke-width="1.2" stroke-dasharray="4 4"/>
    </svg>
  `;
}

function meepleBadgeHtml(playerId, game, ctx, { showPawn = true } = {}) {
  const pl = game.players.find((p) => p.id === playerId);
  if (!pl) return '';
  const c = ctx.colorInfo(pl.color);
  const dispName = ctx.localizeText?.(pl.name) || pl.name;
  return `
    <span class="manila-meeple-chip ${showPawn ? 'with-pawn' : ''}" style="--m-col:${c.hex}" title="${ctx.escapeHtml(dispName)}">
      ${showPawn ? crewPawnSvg(c.hex, 17) : '<span class="manila-meeple-dot"></span>'}
      <span>${ctx.escapeHtml(dispName.slice(0, 7))}</span>
    </span>
  `;
}

function ensureManilaVfxLayer() {
  let layer = document.getElementById('manila-vfx-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'manila-vfx-layer';
    layer.className = 'manila-vfx-layer';
    document.body.appendChild(layer);
  }
  return layer;
}

// Parabolic Jumping Meeple VFX: launches from player's scorecard and leaps right onto the boat seat or dock!
function spawnManilaMeepleJump(playerId, targetEl, playerHex, labelText, ctx) {
  if (!targetEl) return;
  const layer = ensureManilaVfxLayer();
  const toRect = targetEl.getBoundingClientRect();
  if (!toRect.width && !toRect.height) return;

  const fromCard = document.querySelector(`.manila-score-card[data-player-id="${playerId}"]`);
  const fromRect = fromCard?.getBoundingClientRect();
  const startX = fromRect ? fromRect.left + fromRect.width / 2 : toRect.left + toRect.width / 2;
  const startY = fromRect ? fromRect.top + fromRect.height / 2 : Math.max(40, toRect.top - 120);
  const endX = toRect.left + toRect.width / 2;
  const endY = toRect.top + toRect.height / 2;

  const dx = endX - startX;
  const dy = endY - startY;
  const apexY = Math.min(startY, endY) - Math.max(70, Math.min(135, Math.hypot(dx, dy) * 0.35));

  const jumper = document.createElement('div');
  jumper.className = 'manila-jumping-meeple';
  jumper.innerHTML = crewPawnSvg(playerHex, 34);
  jumper.style.left = `${startX}px`;
  jumper.style.top = `${startY}px`;
  layer.appendChild(jumper);

  const anim = jumper.animate(
    [
      { transform: 'translate(-50%, -50%) scale(0.85) rotate(-14deg)', opacity: 0.95 },
      {
        transform: `translate(${dx * 0.5}px, ${apexY - startY}px) translate(-50%, -50%) scale(1.38) rotate(12deg)`,
        opacity: 1,
        offset: 0.48,
      },
      {
        transform: `translate(${dx}px, ${dy - 6}px) translate(-50%, -50%) scale(1.12) rotate(0deg)`,
        opacity: 1,
        offset: 0.84,
      },
      {
        transform: `translate(${dx}px, ${dy}px) translate(-50%, -50%) scale(0.95) rotate(0deg)`,
        opacity: 0.1,
      },
    ],
    { duration: 640, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
  );

  anim.onfinish = () => {
    jumper.remove();
    // Landing splash ripple ring + floating callout!
    const ring = document.createElement('div');
    ring.className = 'manila-splash-ring';
    ring.style.left = `${endX}px`;
    ring.style.top = `${endY}px`;
    ring.style.borderColor = playerHex;
    layer.appendChild(ring);
    setTimeout(() => ring.remove(), 550);

    if (labelText) {
      const pop = document.createElement('div');
      pop.className = 'manila-float-pop';
      pop.textContent = labelText;
      pop.style.left = `${endX}px`;
      pop.style.top = `${Math.max(30, endY - 18)}px`;
      layer.appendChild(pop);
      setTimeout(() => pop.remove(), 1450);
    }
    ctx.SFX?.tilePlace?.();
  };
}

function spawnScoreCashDelta(playerId, delta, ctx) {
  if (!delta) return;
  const card = document.querySelector(`.manila-score-card[data-player-id="${playerId}"]`);
  if (!card) return;
  const r = card.getBoundingClientRect();
  const layer = ensureManilaVfxLayer();
  const el = document.createElement('div');
  el.className = `manila-cash-delta ${delta > 0 ? 'pos' : 'neg'}`;
  el.textContent = `${delta > 0 ? '+' : ''}${delta} ${L(ctx, 'เปโซ', '比索')}`;
  el.style.left = `${r.left + r.width * 0.5}px`;
  el.style.top = `${r.top + 8}px`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

// Launch 3D Rolling Dice Overlay + Step-by-Step Sailing Animation!
function triggerManilaDiceAndSailAnimation(rollData, root, snapshot, ctx, onComplete = null) {
  clearManilaRollAnim();
  const M = ctx.CONFIG.MANILA;
  const wares = Object.keys(rollData.rolls || {});
  if (wares.length === 0) {
    if (typeof onComplete === 'function') onComplete();
    return;
  }

  const displayPos = {};
  const diceFaces = {};
  for (const w of wares) {
    displayPos[w] = rollData.prevPositions?.[w] ?? 0;
    diceFaces[w] = 1 + Math.floor(Math.random() * 6);
  }

  manilaRollAnim = {
    seq: rollData.seq,
    rollNum: rollData.rollNum,
    phase: 'rolling',
    wares,
    targetRolls: { ...rollData.rolls },
    targetPos: { ...rollData.nextPositions },
    displayPos,
    diceFaces,
    timers: [],
  };

  // Overlay element over the bay
  const bay = root.querySelector('.manila-bay-canvas');
  let overlay = bay?.querySelector('.manila-dice-roll-overlay');
  if (bay && !overlay) {
    overlay = document.createElement('div');
    overlay.className = 'manila-dice-roll-overlay';
    bay.appendChild(overlay);
  }

  const vals = wares.map((w) => Number(rollData.rolls[w] || 1));
  const sum = vals.reduce((a, b) => a + b, 0);
  const allSame = vals.length >= 3 && vals.every((v) => v === vals[0]);
  const rollsLeftBefore = Math.max(0, 3 - Math.max(0, (rollData.rollNum || 1) - 1));
  const miracleWare = wares.find((w) => {
    const prev = rollData.prevPositions?.[w] ?? 0;
    const next = rollData.nextPositions?.[w] ?? 0;
    return next >= 14 && calcArrivalPct(prev, rollsLeftBefore) <= 25;
  });
  const pirateHit = wares.some((w) => (rollData.nextPositions?.[w] ?? 0) === 13);

  let rarity = 'normal';
  let suspenseText = '';
  let landedBadge = '';
  if (miracleWare) {
    rarity = 'miracle';
    suspenseText = L(ctx, '🌟 โอกาสต่ำมาก! ลุ้นปาฏิหาริย์เข้าท่า!!', '🌟 极低概率！奇迹冲港时刻！！');
    landedBadge = L(ctx, '🎉 ปาฏิหาริย์! เรือฝ่าคลื่นเข้าท่าสำเร็จ!', '🎉 奇迹！货船逆转成功进港！');
  } else if (allSame) {
    rarity = 'rare';
    suspenseText = L(ctx, '✨ ลุ้นตองสาม! โอกาสเพียง 2.8%!!', '✨ 罕见豹子！仅 2.8% 概率！！');
    landedBadge = L(ctx, `✨ ทอยได้ตอง ${vals[0]}-${vals[0]}-${vals[0]}!! (2.8%)`, `✨ 三同点 ${vals[0]}-${vals[0]}-${vals[0]}！！(2.8%)`);
  } else if (sum >= 16) {
    rarity = 'rare';
    suspenseText = L(ctx, '🔥 ลมแรงผิดปกติ! ลุ้นแต้มสูงระดับตำนาน!!', '🔥 顺风狂飙！超高点数来了！！');
    landedBadge = L(ctx, `🔥 แต้มรวมสูงมาก ${sum}! (4.6%)`, `🔥 超高总点 ${sum}！(4.6%)`);
  } else if (pirateHit) {
    rarity = 'danger';
    suspenseText = L(ctx, '☠️ ระวัง! เรือกำลังเข้าใกล้จุดโจรสลัดช่อง 13!!', '☠️ 危险！逼近 13 格海盗伏击点！！');
    landedBadge = L(ctx, '🏴‍☠️ จอดตรงช่อง 13! โจรสลัดบุก!!', '🏴‍☠️ 停靠 13 格！海盗来袭！！');
  } else if (sum <= 6) {
    rarity = 'danger';
    suspenseText = L(ctx, '⛈️ ทะเลเงียบกริบ! ลุ้นแต้มต่ำสุดขั้ว!!', '⛈️ 风浪骤停！超低点数危机！！');
    landedBadge = L(ctx, `⛈️ เรือคลานสุดๆ รวมแค่ ${sum}!`, `⛈️ 龟速航行，总计仅 ${sum}！`);
  }
  const isDramatic = rarity !== 'normal';

  const diceSpecs = wares.map((w) => {
    const meta = M.WARE_META[w];
    const target = Number(rollData.rolls[w] || 1);
    const baseName = ctx.escapeHtml(wareLabel(w, ctx));
    return {
      kind: 'pip',
      value: target,
      color: meta.hex,
      label: baseName,
      landedLabel: `${baseName} <strong>(+${target})</strong>`,
      rarity: isDramatic ? rarity : 'normal',
    };
  });

  const applyBoatPositionsToDom = (sailing = false) => {
    for (const w of wares) {
      const pos = manilaRollAnim?.displayPos?.[w] ?? rollData.nextPositions[w];
      const boatEl = root.querySelector(`.manila-boat-float[data-boat-ware="${w}"]`);
      if (boatEl) {
        const leftPct = Math.min(100, (pos / 14) * 100);
        boatEl.style.left = `calc(${leftPct}% * 0.64)`;
        boatEl.classList.toggle('is-sailing', sailing);
        boatEl.classList.toggle('arrived', pos >= 14);
        boatEl.classList.toggle('at-pirate', pos === 13);
      }
      const laneEl = root.querySelector(`.manila-lane-row[data-lane-ware="${w}"]`);
      if (laneEl) {
        laneEl.querySelectorAll('.manila-track-cell').forEach((cell, idx) => {
          cell.classList.toggle('is-here', idx === pos);
        });
      }
    }
  };

  // Start boats visually at prevPositions while 3D dice fly across the tray!
  applyBoatPositionsToDom(false);
  if (overlay) {
    overlay.innerHTML = `
      <div class="manila-dice-stage is-tumbling ${isDramatic ? `d3-stage-${rarity}` : ''}">
        ${isDramatic ? `<div class="d3-suspense-banner d3-banner-${rarity}">${suspenseText}</div>` : ''}
        <div class="manila-dice-stage-title">
          🎲 ${L(ctx, `กำลังโยนลูกเต๋า 3D ครั้งที่ ${rollData.rollNum}/3...`, `正在投掷第 ${rollData.rollNum}/3 次 3D 骰子...`)}
        </div>
        ${create3dDiceTrayHtml(diceSpecs)}
      </div>
    `;
  }

  if (isDramatic) ctx.SFX?.suspenseRoll?.();
  else ctx.SFX?.diceClatter?.();

  const startSailing = () => {
    if (overlay) {
      overlay.classList.add('fade-out');
      manilaRollAnim?.timers?.push(setTimeout(() => overlay.remove(), 300));
    }
    if (!manilaRollAnim || manilaRollAnim.seq !== rollData.seq) return;

    const maxSteps = Math.max(
      1,
      ...wares.map((w) => Math.max(0, (rollData.nextPositions[w] ?? 0) - (rollData.prevPositions[w] ?? 0)))
    );

    for (let step = 1; step <= maxSteps; step++) {
      manilaRollAnim.timers.push(
        setTimeout(() => {
          if (!manilaRollAnim || manilaRollAnim.seq !== rollData.seq) return;
          for (const w of wares) {
            const target = rollData.nextPositions[w] ?? 0;
            if (manilaRollAnim.displayPos[w] < target) {
              manilaRollAnim.displayPos[w] += 1;
            }
          }
          applyBoatPositionsToDom(true);
          ctx.SFX?.tileClack?.(1.15);
        }, (step - 1) * 235)
      );
    }

    manilaRollAnim.timers.push(
      setTimeout(() => {
        applyBoatPositionsToDom(false);
        manilaRollAnim = null;
        if (typeof onComplete === 'function') onComplete();
      }, maxSteps * 235 + 480)
    );
  };

  const trayEl = overlay?.querySelector('.d3-tray');
  const stageEl = overlay?.querySelector('.manila-dice-stage');
  const titleEl = overlay?.querySelector('.manila-dice-stage-title');
  const bannerEl = overlay?.querySelector('.d3-suspense-banner');

  if (!trayEl) {
    startSailing();
    return;
  }

  manilaRollAnim.raf = animate3dDiceThrow(trayEl, diceSpecs, {
    dramatic: isDramatic,
    onBounce: (bounceNum, dieIdx) => {
      if (dieIdx === 0) {
        if (bounceNum === 1) ctx.SFX?.woodThock?.();
        else ctx.SFX?.tileClack?.(1.06 + bounceNum * 0.14);
      } else if (bounceNum === 1) {
        ctx.SFX?.tileClack?.(0.96);
      }
    },
    onLanded: () => {
      if (!manilaRollAnim || manilaRollAnim.seq !== rollData.seq) return;
      manilaRollAnim.phase = 'sailing';
      stageEl?.classList.remove('is-tumbling');
      stageEl?.classList.add('is-landed');
      if (bannerEl) bannerEl.textContent = landedBadge;
      if (titleEl) {
        titleEl.textContent = `🎲 ${L(ctx, `ผลทอยลูกเต๋า 3D ครั้งที่ ${rollData.rollNum}/3 — เรือออกแล่น!`, `第 ${rollData.rollNum}/3 次 3D 掷骰结果 — 货船启航！`)}`;
      }
      if (rarity === 'miracle' || rarity === 'rare') ctx.SFX?.rareHit?.();
      else if (rarity === 'danger') ctx.SFX?.dramaticSting?.();
      else ctx.SFX?.shipBell?.();

      manilaRollAnim.timers.push(setTimeout(startSailing, isDramatic ? 1050 : 700));
    },
  });
}

function renderVoyageStepperHtml(game, ctx) {
  const steps = [
    { id: 'auction', label: L(ctx, '🔨 ประมูล', '🔨 竞拍') },
    { id: 'harbor_setup', label: L(ctx, '⛵ จัดเรือ', '⛵ 布船') },
    { id: 'p1', label: L(ctx, '🧍 วาง #1', '🧍 布人1') },
    { id: 'r1', label: L(ctx, '🎲 ทอย 1', '🎲 掷骰1') },
    { id: 'p2', label: L(ctx, '🧍 วาง #2', '🧍 布人2') },
    { id: 'r2', label: L(ctx, '🎲 ทอย 2', '🎲 掷骰2') },
    { id: 'p3', label: L(ctx, '🧍 วาง #3', '🧍 布人3') },
    { id: 'r3', label: L(ctx, '🎲 ทอย 3', '🎲 掷骰3') },
    { id: 'voyage_end', label: L(ctx, '💰 สรุปผล', '💰 结算') },
  ];
  let curKey = 'auction';
  if (game.phase === 'harbor_setup') curKey = 'harbor_setup';
  else if (game.phase === 'place') curKey = `p${Math.max(1, Math.min(3, game.placementSubRound || 1))}`;
  else if (game.phase === 'roll') curKey = `r${Math.max(1, Math.min(3, (game.rollsDone || 0) + 1))}`;
  else if (game.phase === 'pirate_board') curKey = 'r2';
  else if (game.phase === 'navigator' || game.phase === 'pirate_plunder') curKey = 'r3';
  else if (game.phase === 'voyage_end' || game.phase === 'gameover') curKey = 'voyage_end';

  const curIdx = steps.findIndex((s) => s.id === curKey);
  return `
    <div class="manila-stepper-bar" data-no-i18n="1">
      ${steps
        .map((s, idx) => {
          const cls = idx === curIdx ? 'active' : idx < curIdx ? 'done' : '';
          return `<span class="manila-step-pill ${cls}">${s.label}</span>`;
        })
        .join('<span class="manila-step-arrow">›</span>')}
    </div>
  `;
}

// Floating Center Auction Stage Popup right over the Bay during Auction Phase!
function renderAuctionStageHtml(game, self, isMyAction, isBotThinking, active, ctx) {
  const M = ctx.CONFIG.MANILA;
  const auc = game.auction || { highestBid: 0, highestBidderId: null, passedIds: [], bidsByPlayer: {}, history: [] };
  const passedSet = new Set(auc.passedIds || []);
  const minBid = (auc.highestBid || 0) + 1;
  const maxCash = self ? Math.max(0, self.pesos || 0) : 0;
  const canAffordMinBid = maxCash >= minBid;
  const curVal = canAffordMinBid ? Math.min(maxCash, Math.max(minBid, Number(manilaBidInputVal) || minBid)) : minBid;
  manilaBidInputVal = curVal;

  const biddersHtml = game.players
    .map((p) => {
      const c = ctx.colorInfo(p.color);
      const dispName = ctx.localizeText?.(p.name) || p.name;
      const isLeader = auc.highestBidderId === p.id;
      const isPassed = passedSet.has(p.id);
      const isActive = auc.activeBidderId === p.id;
      const myLastBid = auc.bidsByPlayer?.[p.id];
      const statusText = isPassed
        ? L(ctx, '🏳️ ผ่านแล้ว', '🏳️ 已放弃')
        : isLeader
          ? L(ctx, `👑 นำอยู่ที่ ${auc.highestBid} เปโซ`, `👑 领先 ${auc.highestBid} 比索`)
          : isActive && p.isBot
            ? L(ctx, '💭 กำลังคิดราคา...', '💭 思考出价...')
            : myLastBid
              ? L(ctx, `เคยสู้ ${myLastBid} เปโซ`, `曾出价 ${myLastBid}`)
              : L(ctx, '⏳ รอเสนอราคา', '⏳ 等待出价');
      return `
        <div class="manila-auc-seat ${isLeader ? 'is-leader' : ''} ${isPassed ? 'is-passed' : ''} ${isActive ? 'is-active' : ''}">
          <div class="manila-auc-seat-top">
            ${crewPawnSvg(c.hex, 20)}
            <strong>${ctx.escapeHtml(dispName)}${p.isBot ? ' 🤖' : ''}</strong>
            <span class="manila-auc-cash">💰 ${p.pesos}</span>
          </div>
          <div class="manila-auc-seat-status">${statusText}</div>
        </div>
      `;
    })
    .join('');

  const myShareSummary = self?.shares
    ? M.WARES.filter((w) => (self.shares[w] || 0) + (self.mortgaged?.[w] || 0) > 0)
        .map((w) => `<span class="manila-auc-share-chip"><img src="${M.WARE_META[w].art}" alt=""/>${ctx.escapeHtml(wareLabel(w, ctx))} ×${(self.shares[w] || 0) + (self.mortgaged?.[w] || 0)}</span>`)
        .join('')
    : '';

  const historyItems = (auc.history || [])
    .slice(-5)
    .map((h) => {
      const n = ctx.localizeText?.(h.name) || h.name;
      return h.type === 'bid'
        ? `<span class="manila-auc-hist-chip is-bid">🔨 ${ctx.escapeHtml(n)}: <strong>${h.amount}</strong></span>`
        : `<span class="manila-auc-hist-chip is-pass">🏳️ ${ctx.escapeHtml(n)}</span>`;
    })
    .join('');

  const unmortgagedCount = self?.shares
    ? M.WARES.reduce((s, w) => s + (self.shares[w] || 0), 0)
    : 0;

  const controlsHtml = isMyAction
    ? `
      <div class="manila-auc-controls">
        ${
          !canAffordMinBid
            ? `<div class="manila-place-alert is-warn" style="margin-bottom:6px">💸 ${L(
                ctx,
                `เงินสดไม่พอสู้ราคา (คุณมี ${maxCash} เปโซ • ต้องเสนออย่างน้อย ${minBid} เปโซ)${unmortgagedCount > 0 ? ' — กดจำนองหุ้น (+12) ด้านขวาหากต้องการกู้เงินมาประมูล หรือกดยอมแพ้/ผ่าน' : ' — กรุณากดยอมแพ้/ผ่าน'}`,
                `现金不足以加价（当前 ${maxCash} 比索 • 至少需出价 ${minBid} 比索）${unmortgagedCount > 0 ? ' — 可在右侧抵押股票 (+12) 筹资，或点击放弃竞拍' : ' — 请点击放弃竞拍'}`
              )}</div>`
            : ''
        }
        <div class="manila-auc-btn-grid">
          <button type="button" class="btn btn-primary manila-auc-tap" data-quick-bid="${minBid}" ${minBid > maxCash ? 'disabled' : ''}>🔨 ${L(ctx, `สู้ +1 (${minBid} เปโซ)`, `加价 +1 (${minBid})`)}</button>
          <button type="button" class="btn btn-secondary manila-auc-tap" data-quick-bid="${minBid + 1}" ${minBid + 1 > maxCash ? 'disabled' : ''}>🔨 +2 (${minBid + 1})</button>
          <button type="button" class="btn btn-secondary manila-auc-tap" data-quick-bid="${minBid + 2}" ${minBid + 2 > maxCash ? 'disabled' : ''}>🔨 +3 (${minBid + 2})</button>
          <button type="button" class="btn btn-outline manila-auc-tap" data-quick-bid="${minBid + 4}" ${minBid + 4 > maxCash ? 'disabled' : ''}>🔥 +5 (${minBid + 4})</button>
        </div>
        <div class="manila-auc-custom-row">
          <input id="manila-bid-num" type="number" min="${minBid}" max="${Math.max(minBid, maxCash)}" value="${curVal}" ${canAffordMinBid ? '' : 'disabled'} />
          <button type="button" id="manila-bid-submit" class="btn btn-primary" ${canAffordMinBid ? '' : 'disabled'}>${L(ctx, 'เสนอราคานี้', '确认此价')}</button>
          <button type="button" id="manila-bid-pass" class="btn btn-pass">🏳️ ${L(ctx, 'ยอมแพ้ / ผ่าน', '放弃竞拍')}</button>
        </div>
      </div>
    `
    : `
      <div class="manila-auc-wait">
        ${
          isBotThinking
            ? `<span class="bot-think-dots"><span></span><span></span><span></span></span> ${L(ctx, `${ctx.localizeText?.(active?.name) || active?.name} กำลังคิดราคาประมูล...`, `${ctx.localizeText?.(active?.name) || active?.name} 正在思考出价...`)}`
            : L(ctx, `รอ ${ctx.localizeText?.(active?.name) || active?.name} เสนอราคา...`, `等待 ${ctx.localizeText?.(active?.name) || active?.name} 出价...`)
        }
      </div>
    `;

  return `
    <div class="manila-center-stage auction-stage">
      <div class="manila-stage-hdr">
        <div>
          <div class="manila-stage-title">🔨 ${L(ctx, `เปิดประมูลตำแหน่งเจ้าท่า — เที่ยวเรือที่ ${game.voyage}`, `第 ${game.voyage} 航次 — 港务长拍卖会`)}</div>
          <div class="manila-stage-sub">${L(ctx, 'ผู้ชนะจะได้ซื้อหุ้น 1 ใบ + เลือกเรือ 3 ลำและกำหนดจุดเริ่มต้นเอง!', '胜者可购 1 张股票 + 自选 3 艘货船并决定起点！')}</div>
        </div>
        <div class="manila-auc-price-big">
          <small>${L(ctx, 'ราคาสูงสุด', '当前最高价')}</small>
          <strong>${auc.highestBid || 0} <span>${L(ctx, 'เปโซ', '比索')}</span></strong>
        </div>
      </div>
      <div class="manila-auc-seats-grid">${biddersHtml}</div>
      ${historyItems ? `<div class="manila-auc-history">${historyItems}</div>` : ''}
      ${myShareSummary ? `<div class="manila-auc-my-shares"><span>📜 ${L(ctx, 'หุ้นในมือคุณ:', '你的持股:')}</span> ${myShareSummary}</div>` : ''}
      ${controlsHtml}
    </div>
  `;
}

// Interactive Center Harbor Master Setup Stage with direct [0][1][2][3][4][5] number buttons & presets!
function renderHarborSetupStageHtml(game, self, ctx) {
  const M = ctx.CONFIG.MANILA;
  const key = `${game.voyage}_${self.id}`;
  if (!manilaSetupDraft || manilaSetupDraft.key !== key) {
    manilaSetupDraft = {
      key,
      buyWare: null,
      selectedWares: ['jade', 'silk', 'nutmeg'],
      positions: { jade: 4, silk: 3, nutmeg: 2, ginseng: 0 },
    };
  }
  const d = manilaSetupDraft;
  const totalPos = d.selectedWares.reduce((s, w) => s + (d.positions[w] || 0), 0);
  const diff = 9 - totalPos;
  const sumBadge =
    d.selectedWares.length !== 3
      ? `<span class="sum-warn">${L(ctx, `ต้องเลือกเรือให้ครบ 3 ลำ (เลือกแล้ว ${d.selectedWares.length}/3)`, `必须选择 3 艘船（已选 ${d.selectedWares.length}/3）`)}</span>`
      : diff === 0
        ? `<span class="sum-ok">✅ ${L(ctx, 'ผลรวมครบ 9/9 ช่อง พร้อมออกเรือ!', '起点合计 9/9 格，可以启航！')}</span>`
        : diff > 0
          ? `<span class="sum-warn">${L(ctx, `ผลรวม ${totalPos}/9 — เพิ่มอีก ${diff} ช่อง`, `合计 ${totalPos}/9 — 还需增加 ${diff} 格`)}</span>`
          : `<span class="sum-err">${L(ctx, `ผลรวม ${totalPos}/9 — เกินอยู่ ${-diff} ช่อง (ลดลง ${-diff})`, `合计 ${totalPos}/9 — 超出 ${-diff} 格（需减少 ${-diff}）`)}</span>`;

  const buyCardsHtml = [
    `<button type="button" class="manila-buy-card ${d.buyWare === null ? 'active' : ''}" data-buy-ware="">
       <div style="font-size:1.25rem">🚫</div>
       <strong>${L(ctx, 'ไม่ซื้อหุ้น', '暂不购股')}</strong>
       <small>${L(ctx, 'เก็บเงินไว้ลงเรือ', '保留现金')}</small>
     </button>`,
    ...M.WARES.map((w) => {
      const meta = M.WARE_META[w];
      const bank = game.shareBank[w] || 0;
      const cost = Math.max(5, M.PRICE_STEPS[game.marketSteps[w] || 0]);
      const owned = (self.shares?.[w] || 0) + (self.mortgaged?.[w] || 0);
      const dis = bank <= 0 || (self.pesos || 0) < cost;
      return `
        <button type="button" class="manila-buy-card ${d.buyWare === w ? 'active' : ''}" style="--ware-hex:${meta.hex}" data-buy-ware="${w}" ${dis ? 'disabled' : ''}>
          <img src="${meta.art}" alt="" />
          <strong>${ctx.escapeHtml(wareLabel(w, ctx))}</strong>
          <small>${cost} ${L(ctx, 'เปโซ', '比索')} • ${L(ctx, `ถือ ${owned}`, `持 ${owned}`)} • ${L(ctx, `เหลือ ${bank}`, `余 ${bank}`)}</small>
        </button>
      `;
    }),
  ].join('');

  const boatCardsHtml = M.WARES.map((w) => {
    const meta = M.WARE_META[w];
    const on = d.selectedWares.includes(w);
    const pos = d.positions[w] || 0;
    const owned = (self.shares?.[w] || 0) + (self.mortgaged?.[w] || 0) + (d.buyWare === w ? 1 : 0);
    const numBtns = [0, 1, 2, 3, 4, 5]
      .map(
        (n) =>
          `<button type="button" class="manila-num-pill ${pos === n ? 'active' : ''}" data-set-pos="${w}:${n}">${n}</button>`
      )
      .join('');
    return `
      <div class="manila-setup-card ${on ? 'is-sailing' : 'is-docked'}" style="--ware-hex:${meta.hex}">
        <div class="manila-setup-card-top">
          <div class="manila-setup-ware-id">
            <img src="${meta.art}" alt="" />
            <div>
              <strong>${ctx.escapeHtml(wareLabel(w, ctx))}</strong>
              <small>💰 ${meta.payout} • ${L(ctx, `หุ้นคุณ ${owned}`, `持股 ${owned}`)}</small>
            </div>
          </div>
          <button type="button" class="btn btn-sm ${on ? 'btn-primary' : 'btn-outline'}" data-toggle-boat="${w}">
            ${on ? `✓ ${L(ctx, 'ออกทะเล (คลิกเพื่อเอาออก)', '出航中（点击取消）')}` : `+ ${L(ctx, 'เลือกออกทะเล', '选择出航')}`}
          </button>
        </div>
        ${
          on
            ? `<div class="manila-num-row">
                 <span class="manila-num-lbl">${L(ctx, 'จุดเริ่ม (0–5):', '起点 (0–5):')}</span>
                 <div class="manila-num-pills">${numBtns}</div>
               </div>`
            : `<div class="manila-docked-hint">${L(ctx, 'พักที่ฝั่งรอบนี้ — หากต้องการเปลี่ยนเรือ ให้กดเอาเรืออื่นออก 1 ลำก่อน หรือคลิกปุ่มด้านบนเพื่อสลับ', '本航次停港 — 点击上方按钮即可替换上阵')}</div>`
        }
      </div>
    `;
  }).join('');

  return `
    <div class="manila-center-stage setup-stage">
      <div class="manila-stage-hdr">
        <div>
          <div class="manila-stage-title">👑 ${L(ctx, 'คุณคือเจ้าท่า! จัดซื้อหุ้นและวางเรือ 3 ลำ', '你是港务长！购股并安排 3 艘货船起点')}</div>
          <div class="manila-stage-sub">${L(ctx, `เงินสดคงเหลือ: ${self.pesos} เปโซ • กดตัวเลข 0–5 เพื่อกำหนดจุดเริ่มเรือแต่ละลำได้เองเลย!`, `剩余现金: ${self.pesos} 比索 • 直接点击数字 0–5 自由分配每艘船起点！`)}</div>
        </div>
      </div>

      <div class="manila-stage-sec">
        <div class="manila-stage-sec-hdr">1️⃣ ${L(ctx, 'เลือกซื้อหุ้นสินค้า 1 ใบ (ไม่บังคับ)', '步骤 1：可选购买 1 张股票')}</div>
        <div class="manila-buy-grid">${buyCardsHtml}</div>
      </div>

      <div class="manila-stage-sec">
        <div class="manila-stage-sec-hdr-row">
          <span>2️⃣ ${L(ctx, 'เลือกเรือ 3 ลำ & คลิกเลือกจุดเริ่มต้น 0–5 (รวม = 9)', '步骤 2：选择 3 艘船并点击 0–5 分配起点（合计 = 9）')}</span>
          <div class="manila-preset-row">
            <button type="button" class="manila-preset-btn" data-pos-preset="5,4,0">5-4-0</button>
            <button type="button" class="manila-preset-btn" data-pos-preset="5,3,1">5-3-1</button>
            <button type="button" class="manila-preset-btn" data-pos-preset="4,3,2">4-3-2</button>
            <button type="button" class="manila-preset-btn" data-pos-preset="3,3,3">3-3-3</button>
            <button type="button" class="manila-preset-btn" data-pos-preset="0,0,0">${L(ctx, 'ล้าง 0-0-0', '清零')}</button>
          </div>
        </div>
        <div class="manila-setup-grid">${boatCardsHtml}</div>
        <div class="manila-setup-footer">
          <div class="manila-sum-meter">${sumBadge}</div>
          <button type="button" id="manila-setup-confirm" class="btn btn-primary btn-lg" ${d.selectedWares.length === 3 && totalPos === 9 ? '' : 'disabled'}>
            ⛵ ${L(ctx, 'ยืนยันและออกเรือเลย!', '确认并启航出港！')}
          </button>
        </div>
      </div>
    </div>
  `;
}

function openManilaGameOverModal(game, snapshot, isHost, isSpec, ctx) {
  ctx.openModal(L(ctx, '🏆 สรุปผลเกม Manila (มะนิลา)', '🏆 马尼拉终局结算'), (body, footer) => {
    const standings = game.standings || [];
    const winners = standings.filter((s) => s.rank === 1);
    const hero = document.createElement('div');
    hero.style.textAlign = 'center';
    hero.style.marginBottom = '10px';
    hero.innerHTML = `
      <div style="font-size:1.22rem;font-weight:800;color:#14364a">
        👑 ${
          winners.length > 1
            ? `${L(ctx, 'แชมป์ร่วม', '并列冠军')}: ${winners.map((w) => ctx.escapeHtml(ctx.localizeText?.(w.name) || w.name)).join(' & ')}`
            : `${L(ctx, 'เจ้าพ่ออ่าวมะนิลา', '马尼拉首富')}: ${ctx.escapeHtml(ctx.localizeText?.(winners[0]?.name || '') || winners[0]?.name || '')}`
        }
      </div>
      <div class="muted-label">${L(ctx, `จบหลังเที่ยวเรือที่ ${game.voyage} • ทรัพย์สินสูงสุด ${winners[0]?.netWorth || 0} เปโซ`, `第 ${game.voyage} 航次结束 • 最高资产 ${winners[0]?.netWorth || 0} 比索`)}</div>
    `;
    body.appendChild(hero);

    for (const s of standings) {
      const botMeta =
        s.isBot && ctx.getBotDifficultyMeta
          ? ctx.getBotDifficultyMeta(s.botDifficulty || game.botDifficulty || 'hard', 'manila')
          : null;
      const botChip = botMeta
        ? ` <span class="azul-bot-diff-chip diff-${ctx.escapeHtml(botMeta.id)}" data-no-i18n="1">🤖 ${ctx.escapeHtml(botMeta.shortLabel)}</span>`
        : '';
      const row = document.createElement('div');
      row.className = 'standing-row';
      row.innerHTML = `
        <div>
          <strong>#${s.rank} ${ctx.escapeHtml(ctx.localizeText?.(s.name) || s.name)}</strong>${botChip} ${ctx.thinkTimerChipHtml?.(snapshot, s.id, { compact: true }) || ''}
          <div class="hand-card-meta">
            ${L(ctx, `เงินสด ${s.pesos} + หุ้น ${s.shareValue}${s.mortgagePenalty ? ` − หนี้จำนอง ${s.mortgagePenalty}` : ''}`, `现金 ${s.pesos} + 股票 ${s.shareValue}${s.mortgagePenalty ? ` − 抵押罚金 ${s.mortgagePenalty}` : ''}`)}
          </div>
        </div>
        <span class="azul-score-val">${s.netWorth} ${L(ctx, 'เปโซ', '比索')}</span>
      `;
      body.appendChild(row);
    }

    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn btn-outline';
    closeBtn.textContent = L(ctx, 'ดูกระดาน', '查看棋盘');
    closeBtn.onclick = () => {
      manilaDismissedGameOver = true;
      ctx.closeModal();
    };
    footer.appendChild(closeBtn);

    if (isHost && !isSpec) {
      const rematch = document.createElement('button');
      rematch.className = 'btn btn-primary';
      rematch.textContent = L(ctx, '🔄 เล่นใหม่อีกครั้ง', '🔄 再来一局');
      rematch.onclick = async () => {
        const res = await ctx.api(`/api/rooms/${snapshot.code}/restart`, { mode: 'rematch' });
        manilaDismissedGameOver = false;
        ctx.closeModal();
        ctx.applyApiSnapshot(res);
      };
      footer.appendChild(rematch);
    }
  });
}

export function renderManilaGame(root, snapshot, ctx) {
  const M = ctx.CONFIG.MANILA;
  const game = snapshot.game;
  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';
  const isHost = !isSpec && snapshot.hostId === snapshot.viewerId;
  const active = game.players.find((p) => p.id === game.currentTurnPlayerId) || game.players[0];
  const isMyAction = Boolean(self && active && active.id === self.id && game.phase !== 'gameover');
  const isBotThinking = Boolean(active && active.isBot && game.phase !== 'gameover');

  const isSameRoom = manilaPrevRoomCode === snapshot.code;
  const isNewVersion = isSameRoom && (snapshot.version || 0) > manilaPrevVersion;

  // Capture cash deltas before updating baseline
  const cashDeltas = [];
  if (isNewVersion && manilaPrevCashMap.size > 0) {
    for (const p of game.players) {
      const prev = manilaPrevCashMap.get(p.id);
      if (typeof prev === 'number' && p.pesos !== prev) {
        cashDeltas.push({ playerId: p.id, delta: p.pesos - prev });
      }
    }
  }
  const nextCashMap = new Map();
  for (const p of game.players) nextCashMap.set(p.id, p.pesos);
  manilaPrevCashMap = nextCashMap;

  // Detect brand-new event (meeple jump / dice roll / auction bid)
  const ev = game.lastEvent;
  const hasNewEvent = Boolean(isNewVersion && ev && ev.seq && ev.seq !== manilaPrevEventSeq);
  if (ev?.seq) manilaPrevEventSeq = ev.seq;

  // Detect brand-new dice roll (including Roll 3 stored in lastVoyageSummary.finalRoll!)
  const latestRollObj = game.lastDiceRoll?.seq
    ? game.lastDiceRoll
    : game.lastVoyageSummary?.finalRoll?.seq
      ? game.lastVoyageSummary.finalRoll
      : null;
  const shouldPlayRollAnim = Boolean(
    isNewVersion && latestRollObj && latestRollObj.seq !== manilaPrevRollSeq
  );
  if (latestRollObj?.seq) manilaPrevRollSeq = latestRollObj.seq;

  // Hold off settlement card / game-over modal until Roll #3 boat sailing finishes!
  if (shouldPlayRollAnim && (game.phase === 'voyage_end' || game.phase === 'gameover')) {
    manilaVoyageRevealPending = game.voyage;
  } else if (game.phase !== 'voyage_end' && game.phase !== 'gameover') {
    manilaVoyageRevealPending = 0;
  }
  const isWaitingRollReveal = Boolean(manilaVoyageRevealPending === game.voyage);

  if (isNewVersion && game.phase === 'gameover' && !isWaitingRollReveal) ctx.SFX?.fanfare?.();
  if (hasNewEvent && ev.kind === 'bid') ctx.SFX?.auctionGavel?.();
  if (hasNewEvent && ev.kind === 'auction_won') ctx.SFX?.shipBell?.();

  manilaPrevRoomCode = snapshot.code;
  manilaPrevVersion = snapshot.version || 0;

  document.title = isMyAction
    ? L(ctx, '🔔 ตาคุณแล้ว! — Manila', '🔔 轮到你了！ — 马尼拉')
    : L(ctx, `เที่ยวเรือ ${game.voyage} — Manila`, `第 ${game.voyage} 航次 — 马尼拉`);

  const activeDispName = ctx.localizeText?.(active?.name || '') || active?.name || '';
  const bannerTitle =
    game.phase === 'gameover'
      ? L(ctx, `🏆 จบเกม: ${game.standings?.[0]?.name || ''}`, `🏆 游戏结束: ${ctx.localizeText?.(game.standings?.[0]?.name || '') || game.standings?.[0]?.name || ''}`)
      : game.phase === 'voyage_end'
        ? L(ctx, `💰 จบเที่ยวเรือที่ ${game.voyage}! ตรวจเรือเข้าท่าและเงินรางวัล`, `💰 第 ${game.voyage} 航次结算！查看进港与分红`)
        : isMyAction
          ? L(ctx, `✨ ตาของคุณ: ${getManilaPhaseLabel(game.phase, ctx)}`, `✨ 轮到你: ${getManilaPhaseLabel(game.phase, ctx)}`)
          : isBotThinking
            ? L(ctx, `🤖 ${activeDispName} กำลังคิด...`, `🤖 ${activeDispName} 思考中...`)
            : L(ctx, `⏳ ตาของ ${activeDispName}`, `⏳ 等待 ${activeDispName}`);

  const bannerSub =
    game.phase === 'auction'
      ? L(ctx, `ราคาสูงสุดตอนนี้: ${game.auction?.highestBid || 0} เปโซ`, `当前最高出价: ${game.auction?.highestBid || 0} 比索`)
      : game.phase === 'harbor_setup'
        ? L(ctx, 'เลือกซื้อหุ้น + เลือกเรือ 3 ลำ & จุดเริ่มรวม 9 ช่อง', '购股 + 选择 3 艘货船并分配起点（合计 9）')
        : game.phase === 'place'
          ? L(ctx, `วางสลับกันทีละ 1 ตัว (รอบวาง ${game.placementSubRound}/3 • เหลืออีก ${game.placementTurnsRemaining} ตาก่อนทอยเต๋า)`, `轮流每次放 1 人（第 ${game.placementSubRound}/3 轮 • 距掷骰还剩 ${game.placementTurnsRemaining} 次）`)
          : game.phase === 'roll'
            ? L(ctx, `ทอยลูกเต๋าครั้งที่ ${game.rollsDone + 1}/3`, `第 ${game.rollsDone + 1}/3 次掷骰航行`)
            : game.phase === 'voyage_end'
              ? L(ctx, 'ตรวจเรือที่เข้าเส้นชัยและที่มาเงินรางวัล แล้วกดเริ่มเที่ยวถัดไป', '查看船只进港与各项收益，确认后开始下一航次')
              : getManilaPhaseLabel(game.phase, ctx);

  // Scoreboard strip
  const scoreCardsHtml = game.players
    .map((p) => {
      const c = ctx.colorInfo(p.color);
      const isTurn = p.id === game.currentTurnPlayerId && game.phase !== 'gameover';
      const isHM = p.id === game.harborMasterId;
      const botMeta =
        p.isBot && ctx.getBotDifficultyMeta
          ? ctx.getBotDifficultyMeta(p.botDifficulty || game.botDifficulty || 'hard', 'manila')
          : null;
      const botBadge = botMeta
        ? `<span class="azul-bot-diff-chip diff-${ctx.escapeHtml(botMeta.id)}" data-no-i18n="1">${ctx.escapeHtml(botMeta.shortLabel)}</span>`
        : '';
      const thinkPill =
        isTurn && p.isBot
          ? `<span class="bot-thinking-pill" data-no-i18n="1">${L(ctx, '💭 คิด...', '💭 思考...')}</span>`
          : '';
      const dispName = ctx.localizeText?.(p.name) || p.name;
      return `
        <div class="manila-score-card ${isTurn ? 'active-turn' : ''} ${p.id === self?.id ? 'is-self' : ''}" data-player-id="${p.id}">
          <div class="manila-score-top">
            ${crewPawnSvg(c.hex, 18)}
            <strong>${ctx.escapeHtml(dispName)}${p.isBot ? ' 🤖' : ''}</strong>
            ${isHM ? `<span class="manila-hm-badge">${L(ctx, '👑 เจ้าท่า', '👑 港务长')}</span>` : ''}
            ${botBadge}
            ${thinkPill}
          </div>
          <div class="manila-score-stats">
            <span class="manila-stat-cash">💰 ${p.pesos}</span>
            <span class="manila-stat-pill" title="${L(ctx, 'ใบหุ้นในมือ', '持有股票')}">📜 ${p.shareCount}${p.mortgagedCount ? ` (🏦${p.mortgagedCount})` : ''}</span>
            <span class="manila-stat-pill" title="${L(ctx, 'ลูกน้องเหลือรอบนี้', '本航次剩余船员')}">🧍 ${p.accomplicesLeft}</span>
            ${ctx.thinkTimerChipHtml?.(snapshot, p.id, { compact: true }) || ''}
          </div>
        </div>
      `;
    })
    .join('');

  // Can current viewer place an accomplice?
  const canPlace = Boolean(isMyAction && game.phase === 'place' && (self?.accomplicesLeft || 0) > 0);
  const myPesos = self?.pesos || 0;

  const renderSpaceSlot = (spaceId) => {
    const def = M.BOARD_SPACES[spaceId];
    const occ = game.boardSpaces[spaceId];
    const lockedMate = spaceId === 'pirate_mate' && !game.boardSpaces.pirate_captain;
    const tooPoor = canPlace && !occ && !lockedMate && myPesos < def.cost;
    const clickable = canPlace && !occ && !lockedMate && myPesos >= def.cost;
    const label = ctx.isZh?.() ? def.labelZh : def.label;
    const rewardTxt =
      def.kind === 'insurance'
        ? L(ctx, 'ฟรี → +10', '免费 → +10')
        : def.payout > 0
          ? `${L(ctx, 'จ่าย', '付')} ${def.cost} → +${def.payout}`
          : `${L(ctx, 'จ่าย', '付')} ${def.cost}`;
    const justLanded = Boolean(hasNewEvent && ev?.kind === 'place_space' && ev.spaceId === spaceId);
    const lockHint = tooPoor
      ? `<div class="manila-slot-reason">💸 ${L(ctx, `เงินไม่พอ (${def.cost})`, `现金不足 (${def.cost})`)}</div>`
      : lockedMate && canPlace
        ? `<div class="manila-slot-reason">🔒 ${L(ctx, 'รอกัปตันก่อน', '需先有船长')}</div>`
        : '';
    return `
      <button type="button" class="manila-space-slot kind-${def.kind} ${occ ? 'occupied' : ''} ${clickable ? 'selectable' : ''} ${tooPoor ? 'is-unaffordable' : ''} ${justLanded ? 'just-landed' : ''}" data-manila-space="${spaceId}" ${clickable ? '' : 'disabled'}>
        <div class="manila-space-title">${ctx.escapeHtml(label)}</div>
        <div class="manila-space-meta">${rewardTxt}</div>
        ${lockHint}
        ${occ ? `<div class="manila-space-occ">${meepleBadgeHtml(occ, game, ctx)}</div>` : ''}
      </button>
    `;
  };

  // Render the 3 Sea Lanes & Boats (Spaces 0..14) — or Interactive Center Stage during Auction / Harbor Setup!
  const rollsLeft = Math.max(0, 3 - (game.rollsDone || 0));
  let centerBayHtml = '';
  if (game.phase === 'auction') {
    centerBayHtml = renderAuctionStageHtml(game, self, isMyAction, isBotThinking, active, ctx);
  } else if (game.phase === 'harbor_setup' && isMyAction) {
    centerBayHtml = renderHarborSetupStageHtml(game, self, ctx);
  } else if (game.boats.length === 0) {
    centerBayHtml = `
      <div class="manila-lanes-empty">
        <div style="font-size:2rem">⛵</div>
        <div>${L(ctx, `รอเจ้าท่า ${activeDispName} เลือกซื้อหุ้นและจัดเรือ 3 ลำ (จุดเริ่มรวม 9 ช่อง)...`, `等待港务长 ${activeDispName} 购股并布船...`)}</div>
      </div>
    `;
  } else {
    centerBayHtml = game.boats
      .map((boat) => {
        const meta = M.WARE_META[boat.ware];
        const pct = calcArrivalPct(boat.position, rollsLeft);
        const boatDocked = boat.position >= 14;
        const nextEmptySeat = boat.crew.findIndex((c) => c === null);
        const nextSeatCost = nextEmptySeat !== -1 ? meta.seats[nextEmptySeat] : null;
        const canBoardBoat = canPlace && !boatDocked && nextEmptySeat !== -1 && myPesos >= nextSeatCost;
        // If about to animate a dice roll, initially paint boat at prevPositions so it sails smoothly!
        const visualPos = shouldPlayRollAnim && latestRollObj?.prevPositions?.[boat.ware] !== undefined
          ? latestRollObj.prevPositions[boat.ware]
          : boat.position;
        const leftPct = Math.min(100, (visualPos / 14) * 100);
        const rollVal = game.lastDiceRoll?.rolls?.[boat.ware];

        const trackCells = Array.from({ length: 15 }, (_, idx) => {
          const cls = idx === 14 ? 'is-harbor' : idx === 13 ? 'is-pirate' : idx <= 5 ? 'is-start' : '';
          const activeCls = visualPos === idx ? 'is-here' : '';
          return `<span class="manila-track-cell ${cls} ${activeCls}">${idx === 14 ? '⚓' : idx === 13 ? '13🏴‍☠️' : idx}</span>`;
        }).join('');

        const seatsHtml = boat.crew
          .map((pid, idx) => {
            const scost = meta.seats[idx];
            const justLanded = Boolean(
              hasNewEvent && ev?.kind === 'place_boat' && ev.ware === boat.ware && ev.seatIndex === idx
            );
            if (pid) {
              return `<span class="manila-seat-box filled ${justLanded ? 'just-landed' : ''}" data-boat-seat="${boat.ware}:${idx}">${meepleBadgeHtml(pid, game, ctx)}</span>`;
            }
            const isNext = idx === nextEmptySeat && canBoardBoat;
            return `<span class="manila-seat-box ${isNext ? 'next-open' : ''}" data-boat-seat="${boat.ware}:${idx}">${scost}₱</span>`;
          })
          .join('');

        const showFinishOutcome = Boolean(
          (game.phase === 'voyage_end' || game.phase === 'gameover') && !isWaitingRollReveal && boat.outcome
        );
        const isArrivedOutcome = boat.outcome === 'harbor' || boat.outcome === 'plunder_harbor';
        const isPlunderOutcome = boat.outcome === 'plunder_harbor' || boat.outcome === 'plunder_shipyard';
        const mktCh = showFinishOutcome
          ? game.lastVoyageSummary?.marketChanges?.find((m) => m.ware === boat.ware)
          : null;
        const finishBadgeHtml = showFinishOutcome
          ? isPlunderOutcome
            ? `<span class="manila-finish-pill is-plunder">🏴‍☠️ ${
                boat.outcome === 'plunder_harbor'
                  ? L(ctx, 'โดนโจรสลัดปล้น → เข้าท่า!', '海盗洗劫 → 进港！')
                  : L(ctx, 'โดนโจรสลัดปล้น → ล่มเข้าอู่!', '海盗洗劫 → 沉船厂！')
              }</span>`
            : isArrivedOutcome
              ? `<span class="manila-finish-pill is-arrived">⚓ ${L(ctx, 'เข้าท่าสำเร็จ!', '成功进港！')}${
                  mktCh ? ` 📈 ${mktCh.beforePrice}→${mktCh.afterPrice}` : ''
                }</span>`
              : `<span class="manila-finish-pill is-wrecked">🔧 ${L(ctx, `ล่มเข้าอู่ (หยุดช่อง ${boat.position})`, `失事进厂 (停于第${boat.position}格)`)}</span>`
          : '';

        const boardBtnLabel = boatDocked
          ? L(ctx, '⚓ ถึงท่าแล้ว', '⚓ 已进港')
          : nextEmptySeat === -1
            ? L(ctx, 'เต็มแล้ว', '已满员')
            : canPlace && myPesos < nextSeatCost
              ? L(ctx, `💸 เงินไม่พอ (${nextSeatCost} เปโซ)`, `💸 现金不足 (${nextSeatCost})`)
              : L(ctx, `🧍 โดดขึ้นเรือ (-${nextSeatCost} เปโซ)`, `🧍 登船 (-${nextSeatCost} 比索)`);

        return `
          <div class="manila-lane-row ${showFinishOutcome ? (isArrivedOutcome ? 'lane-arrived' : 'lane-wrecked') : ''}" data-lane-ware="${boat.ware}" style="--ware-hex:${meta.hex}">
            <div class="manila-lane-head">
              <div class="manila-lane-ware">
                <img class="manila-ware-thumb" src="${meta.art}" alt="" />
                <div>
                  <strong>${ctx.escapeHtml(wareLabel(boat.ware, ctx))}</strong>
                  <span class="manila-payout-tag">💰 ${meta.payout}</span>
                  ${showFinishOutcome ? finishBadgeHtml : `<span class="manila-prob-tag" title="${L(ctx, 'โอกาสเข้าท่าเรือมะนิลา', '进港概率')}">${pct}%</span>`}
                  ${rollVal ? `<span class="manila-roll-tag">🎲 +${rollVal}</span>` : ''}
                </div>
              </div>
              ${
                showFinishOutcome
                  ? ''
                  : `<button type="button" class="btn btn-sm manila-board-boat-btn ${canBoardBoat ? 'btn-primary pulse-cta' : 'btn-outline'}" data-manila-boat="${boat.ware}" ${canBoardBoat ? '' : 'disabled'}>${boardBtnLabel}</button>`
              }
            </div>

            <div class="manila-track-strip">${trackCells}</div>

            <div class="manila-water-channel">
              <div class="manila-boat-float ${visualPos >= 14 ? 'arrived' : visualPos === 13 ? 'at-pirate' : ''} ${showFinishOutcome && !isArrivedOutcome ? 'wrecked' : ''}" data-boat-ware="${boat.ware}" style="left:calc(${leftPct}% * 0.64)">
                ${boatHullSvg(meta.hex, boat.crew.length)}
                <div class="manila-boat-seats">${seatsHtml}</div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // Dice Tray
  const diceHtml = game.lastDiceRoll
    ? game.boats
        .map((b) => {
          const val = game.lastDiceRoll.rolls?.[b.ware] || 1;
          const meta = M.WARE_META[b.ware];
          return `
            <div class="manila-die-item">
              ${dieFaceSvg(val, meta.hex, 36)}
              <span>${ctx.escapeHtml(wareLabel(b.ware, ctx))} (+${val})</span>
            </div>
          `;
        })
        .join('')
    : `<span class="muted-label">${L(ctx, 'ยังไม่ได้ทอยลูกเต๋าในเที่ยวเรือนี้', '本航次尚未掷骰')}</span>`;

  // Black Market Price Track
  const marketHtml = M.WARES.map((w) => {
    const meta = M.WARE_META[w];
    const step = game.marketSteps[w] || 0;
    const bank = game.shareBank[w] || 0;
    const pips = M.PRICE_STEPS.map(
      (price, idx) => `<span class="manila-mkt-step ${idx === step ? 'current' : idx < step ? 'passed' : ''} ${idx === 4 ? 'max-end' : ''}">${price}</span>`
    ).join('');
    return `
      <div class="manila-mkt-row" style="--ware-hex:${meta.hex}">
        <div class="manila-mkt-name">
          <img class="manila-ware-mini" src="${meta.art}" alt="" />
          <span>${ctx.escapeHtml(wareLabel(w, ctx))}</span>
          <small title="${L(ctx, 'ใบหุ้นเหลือในธนาคาร', '银行剩余股票')}">(${bank})</small>
        </div>
        <div class="manila-mkt-steps">${pips}</div>
      </div>
    `;
  }).join('');

  // My Secret Shares & Mortgage
  let mySharesHtml = '';
  if (self && self.shares) {
    const shareCards = M.WARES.filter((w) => (self.shares[w] || 0) + (self.mortgaged?.[w] || 0) > 0)
      .map((w) => {
        const meta = M.WARE_META[w];
        const clean = self.shares[w] || 0;
        const mort = self.mortgaged?.[w] || 0;
        const curPrice = M.PRICE_STEPS[game.marketSteps[w] || 0];
        return `
          <div class="manila-share-card" style="--ware-hex:${meta.hex}">
            <img src="${meta.art}" alt="" />
            <div class="manila-share-info">
              <strong>${ctx.escapeHtml(wareLabel(w, ctx))}</strong>
              <div class="manila-share-counts">
                ${L(ctx, `ปกติ ×${clean}`, `正常 ×${clean}`)} ${mort > 0 ? `<span class="mort-tag">🏦 ×${mort}</span>` : ''}
                • ${L(ctx, `มูลค่า ${curPrice}`, `市价 ${curPrice}`)}
              </div>
              <div class="manila-share-btns">
                ${
                  isMyAction && clean > 0
                    ? `<button type="button" class="btn btn-sm btn-outline" data-manila-mortgage="${w}">${L(ctx, 'จำนอง +12', '抵押 +12')}</button>`
                    : ''
                }
                ${
                  isMyAction && mort > 0 && myPesos >= 15
                    ? `<button type="button" class="btn btn-sm btn-secondary" data-manila-redeem="${w}">${L(ctx, 'ไถ่คืน -15', '赎回 -15')}</button>`
                    : ''
                }
              </div>
            </div>
          </div>
        `;
      })
      .join('');
    mySharesHtml = shareCards || `<div class="muted-label">${L(ctx, 'ยังไม่มีใบหุ้น', '暂无股票')}</div>`;
  } else {
    mySharesHtml = `<div class="muted-label">${L(ctx, '👁️ โหมดผู้เข้าชม (ซ่อนใบหุ้นลับ)', '👁️ 观战模式（隐藏手牌股票）')}</div>`;
  }

  // Live Event Ticker Ribbon showing what JUST happened!
  const lastLogText = ev?.text || game.log?.[0]?.text || '';
  const liveEventHtml = lastLogText
    ? `<div class="manila-live-ticker ${hasNewEvent ? 'flash-new' : ''}"><span>📢</span> <span>${ctx.escapeHtml(ctx.localizeText?.(lastLogText) || lastLogText)}</span></div>`
    : '';

  // Detailed Itemized Voyage Settlement Panel (shown right below boats during voyage_end after Roll #3 sailing completes!)
  const sum = game.lastVoyageSummary;
  const isVoyageEnd = game.phase === 'voyage_end';
  const showItemizedSummary = Boolean(sum && !isWaitingRollReveal && (isVoyageEnd || sum.voyage > manilaDismissedSummaryVoyage));
  let voyageSettlementHtml = '';
  if (showItemizedSummary) {
    const boatOutcomeCards = (sum.finalBoats || [])
      .map((fb) => {
        const meta = M.WARE_META[fb.ware];
        const arrived = fb.outcome === 'harbor' || fb.outcome === 'plunder_harbor';
        const plundered = fb.outcome === 'plunder_harbor' || fb.outcome === 'plunder_shipyard';
        const mc = (sum.marketChanges || []).find((m) => m.ware === fb.ware);
        const crewList = (fb.crew || []).filter(Boolean);
        const crewHtml =
          crewList.length > 0
            ? crewList.map((pid) => meepleBadgeHtml(pid, game, ctx)).join('')
            : `<span class="muted-label">${L(ctx, 'ไม่มีลูกเรือ', '无船员')}</span>`;
        return `
          <div class="manila-vs-boat-card ${arrived ? 'is-arrived' : 'is-wrecked'}" style="--ware-hex:${meta.hex}">
            <div class="manila-vs-boat-top">
              <img src="${meta.art}" alt="" />
              <div>
                <strong>${ctx.escapeHtml(wareLabel(fb.ware, ctx))}</strong>
                <div class="manila-vs-boat-status">
                  ${
                    plundered
                      ? `🏴‍☠️ ${arrived ? L(ctx, 'โจรสลัดปล้น → ท่าเรือ', '海盗劫走 → 进港') : L(ctx, 'โจรสลัดปล้น → อู่ซ่อม', '海盗劫走 → 船厂')}`
                      : arrived
                        ? `⚓ ${L(ctx, `เข้าท่า! (ช่อง ${fb.position})`, `进港！(第${fb.position}格)`)}`
                        : `🔧 ${L(ctx, `ล่มเข้าอู่ (ช่อง ${fb.position})`, `失事 (第${fb.position}格)`)}`
                  }
                </div>
              </div>
              ${mc ? `<span class="manila-vs-mkt-bump">📈 ${mc.beforePrice}→${mc.afterPrice}</span>` : ''}
            </div>
            <div class="manila-vs-boat-crew">${crewHtml}</div>
          </div>
        `;
      })
      .join('');

    const playerBreakdownRows = game.players
      .map((p) => {
        const c = ctx.colorInfo(p.color);
        const nm = ctx.localizeText?.(p.name) || p.name;
        const net = sum.deltaByPlayer?.[p.id] || 0;
        const notes = (sum.payoutNotes || []).filter((n) => n.playerId === p.id);
        const itemsHtml =
          notes.length > 0
            ? notes
                .map((n) => {
                  const rTxt = ctx.localizeText?.(n.reason) || n.reason;
                  return `<span class="manila-vs-item ${n.delta > 0 ? 'pos' : 'neg'}">${ctx.escapeHtml(rTxt)}: <strong>${n.delta > 0 ? `+${n.delta}` : n.delta}</strong></span>`;
                })
                .join('')
            : `<span class="manila-vs-item none">${L(ctx, 'ไม่มีรายรับ/รายจ่ายในเที่ยวเรือนี้', '本航次无收支变化')}</span>`;
        return `
          <div class="manila-vs-player-row">
            <div class="manila-vs-player-id">
              ${crewPawnSvg(c.hex, 18)}
              <strong>${ctx.escapeHtml(nm)}</strong>
              <span class="manila-vs-net ${net > 0 ? 'pos' : net < 0 ? 'neg' : ''}">${net > 0 ? `+${net}` : net} ${L(ctx, 'เปโซ', '比索')}</span>
              <span class="manila-vs-bal">(${L(ctx, 'คงเหลือ', '余额')} 💰${p.pesos})</span>
            </div>
            <div class="manila-vs-items">${itemsHtml}</div>
          </div>
        `;
      })
      .join('');

    voyageSettlementHtml = `
      <div class="manila-voyage-summary-card ${isVoyageEnd ? 'is-featured-end' : ''}">
        <div class="manila-vs-head">
          <strong>💰 ${L(ctx, `สรุปผลเที่ยวเรือที่ ${sum.voyage} — แยกที่มาเงินของทุกคน`, `第 ${sum.voyage} 航次详细结算 — 各项收益明细`)}</strong>
          ${
            isVoyageEnd
              ? `<button type="button" id="manila-next-voyage-btn" class="btn btn-sm btn-primary pulse-cta">⛵ ${L(ctx, `เริ่มเที่ยวเรือที่ ${game.voyage + 1} (เปิดประมูลเจ้าท่า) →`, `开启第 ${game.voyage + 1} 航次（港务长竞拍）→`)}</button>`
              : `<button type="button" id="manila-dismiss-summary" class="btn btn-sm btn-ghost">✕</button>`
          }
        </div>
        ${boatOutcomeCards ? `<div class="manila-vs-boats-grid">${boatOutcomeCards}</div>` : ''}
        <div class="manila-vs-players-list">${playerBreakdownRows}</div>
      </div>
    `;
  }
  const summaryHtml = isVoyageEnd ? '' : voyageSettlementHtml;

  root.innerHTML = `
    <header class="manila-hud-bar" data-no-i18n="1">
      <div class="manila-hud-left">
        <span class="brand-mini">⚓ ${L(ctx, 'Manila: มะนิลา', '马尼拉')}</span>
        <span class="pill pill-year">${L(ctx, `เที่ยวที่ ${game.voyage}`, `第 ${game.voyage} 航次`)}</span>
        <span class="pill pill-phase">${ctx.escapeHtml(getManilaPhaseLabel(game.phase, ctx))}</span>
        <div class="turn-pill-banner ${isMyAction ? 'my-turn' : ''} ${isBotThinking ? 'bot-thinking' : ''}">
          <span class="turn-hero-crest" style="background:${ctx.colorInfo(active?.color).hex}"></span>
          <span class="turn-hero-title">${ctx.escapeHtml(bannerTitle)}</span>
          <span class="turn-hero-objective">${ctx.escapeHtml(bannerSub)}</span>
        </div>
      </div>
      <div class="manila-hud-right">
        <span class="pill pill-code">${ctx.escapeHtml(snapshot.code)}</span>
        <button id="manila-btn-practice" class="btn btn-sm btn-practice-accent" type="button">${ctx.t ? ctx.t('btnPracticeShort') : '🎓 ฝึกสอน'}</button>
        <button id="manila-btn-rules" class="btn btn-sm btn-outline" type="button">${L(ctx, '📖 กติกา', '📖 规则')}</button>
        <button id="manila-btn-lang" class="btn btn-sm btn-outline" type="button">${ctx.t ? ctx.t('langSwitchLabel') : '🌐 中文'}</button>
        <button id="manila-btn-sound" class="btn btn-sm btn-outline" type="button">${ctx.soundEnabled ? L(ctx, '🔊 เสียง', '🔊 音效') : L(ctx, '🔇 ปิดเสียง', '🔇 静音')}</button>
        <button id="manila-btn-menu" class="btn btn-sm btn-outline" type="button">${L(ctx, '☰ เมนู', '☰ 菜单')}</button>
      </div>
    </header>

    ${ctx.renderCoachBarHtml?.(snapshot) || ''}
    <div class="manila-score-strip" data-no-i18n="1">${scoreCardsHtml}</div>
    ${renderVoyageStepperHtml(game, ctx)}
    ${liveEventHtml}
    ${summaryHtml}

    <main class="manila-arena" data-no-i18n="1">
      <section class="manila-board-panel">
        <div class="manila-bay-canvas">
          <div class="manila-top-docks">
            <div class="manila-dock-group shipyard">
              <div class="manila-dock-hdr">🔧 ${L(ctx, 'อู่ซ่อมเรือ (เรือล่ม ≤12)', '修船厂（失事 ≤12）')}</div>
              <div class="manila-dock-grid">
                ${renderSpaceSlot('shipyard_a')}
                ${renderSpaceSlot('shipyard_b')}
                ${renderSpaceSlot('shipyard_c')}
              </div>
            </div>
            <div class="manila-dock-group harbor">
              <div class="manila-dock-hdr">⚓ ${L(ctx, 'ท่าเรือมะนิลา (เรือเข้าท่า ≥14)', '马尼拉港（进港 ≥14）')}</div>
              <div class="manila-dock-grid">
                ${renderSpaceSlot('harbor_a')}
                ${renderSpaceSlot('harbor_b')}
                ${renderSpaceSlot('harbor_c')}
              </div>
            </div>
          </div>

          <div class="manila-lanes-wrap">${centerBayHtml}</div>
          ${isVoyageEnd ? voyageSettlementHtml : ''}

          <div class="manila-bottom-specials">
            <div class="manila-special-box">
              <div class="manila-dock-hdr">🏴‍☠️ ${L(ctx, 'เรือโจรสลัด (ช่อง 13)', '海盗船（13格触发）')}</div>
              <div class="manila-special-row">
                ${renderSpaceSlot('pirate_captain')}
                ${renderSpaceSlot('pirate_mate')}
              </div>
            </div>
            <div class="manila-special-box">
              <div class="manila-dock-hdr">🧭 ${L(ctx, 'ต้นหนเรือ (ก่อนทอย 3)', '领航员（第3掷前）')}</div>
              <div class="manila-special-row">
                ${renderSpaceSlot('pilot_small')}
                ${renderSpaceSlot('pilot_large')}
              </div>
            </div>
            <div class="manila-special-box ins-box">
              <div class="manila-dock-hdr">🛡️ ${L(ctx, 'บริษัทประกันภัย', '保险公司')}</div>
              <div class="manila-special-row">
                ${renderSpaceSlot('insurance')}
              </div>
            </div>
          </div>

          <div class="manila-dice-bar">
            <div class="manila-dice-label">🎲 ${L(ctx, `ผลลูกเต๋า (${game.rollsDone}/3)`, `骰子结果 (${game.rollsDone}/3)`)}</div>
            <div class="manila-dice-tray">${diceHtml}</div>
          </div>
        </div>
      </section>

      <aside class="manila-side-panel">
        <div id="manila-action-card" class="manila-card manila-action-card"></div>

        <div class="manila-card">
          <div class="manila-card-hdr">📊 ${L(ctx, 'กระดานตลาดมืด (ถึง 30 จบเกม!)', '黑市行情表（达 30 结束！）')}</div>
          <div class="manila-market-list">${marketHtml}</div>
        </div>

        <div class="manila-card">
          <div class="manila-card-hdr">📜 ${L(ctx, 'ใบหุ้นลับของคุณ', '我的秘密股票')}</div>
          <div class="manila-shares-grid">${mySharesHtml}</div>
        </div>

        <div class="manila-card manila-feed-card">
          <div class="feed-tabs">
            <button id="manila-tab-all" class="feed-tab ${manilaFeedMode === 'all' ? 'active' : ''}" type="button">📜 ${L(ctx, 'บันทึก', '记录')}</button>
            <button id="manila-tab-chat" class="feed-tab ${manilaFeedMode === 'chat' ? 'active' : ''}" type="button">💬 ${L(ctx, 'แชท', '聊天')}</button>
          </div>
          <div id="manila-log-list" class="game-log ${manilaFeedMode === 'chat' ? 'hidden' : ''}"></div>
          <div id="manila-chat-wrap" class="chat-box-wrap ${manilaFeedMode === 'chat' ? '' : 'hidden'}">
            <div id="manila-chat-messages" class="chat-messages"></div>
            <form id="manila-chat-form" class="chat-form">
              <input id="manila-chat-input" type="text" maxlength="200" placeholder="${L(ctx, 'พิมพ์ข้อความ...', '输入消息...')}" />
              <button type="submit" class="btn btn-sm btn-primary">${L(ctx, 'ส่ง', '发送')}</button>
            </form>
          </div>
        </div>
      </aside>
    </main>
  `;

  // Wire Auction Center Stage Controls
  if (game.phase === 'auction' && isMyAction) {
    root.querySelectorAll('[data-quick-bid]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX.auctionGavel?.();
        manilaBidInputVal = null;
        ctx.sendAction({ type: 'bid', amount: Number(b.dataset.quickBid) });
      };
    });
    const bidSub = root.querySelector('#manila-bid-submit');
    if (bidSub) {
      bidSub.onclick = () => {
        const amt = Number(root.querySelector('#manila-bid-num')?.value);
        ctx.SFX.auctionGavel?.();
        manilaBidInputVal = null;
        ctx.sendAction({ type: 'bid', amount: amt });
      };
    }
    const bidPass = root.querySelector('#manila-bid-pass');
    if (bidPass) {
      bidPass.onclick = () => {
        ctx.SFX.click();
        manilaBidInputVal = null;
        ctx.sendAction({ type: 'pass_bid' });
      };
    }
  }

  // Wire Harbor Master Setup Center Stage Controls (Direct [0..5] buttons + presets + auto-swap!)
  if (game.phase === 'harbor_setup' && isMyAction && manilaSetupDraft) {
    const d = manilaSetupDraft;
    root.querySelectorAll('[data-buy-ware]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX.click();
        d.buyWare = b.dataset.buyWare || null;
        renderManilaGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-toggle-boat]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX.click();
        const w = b.dataset.toggleBoat;
        if (d.selectedWares.includes(w)) {
          d.selectedWares = d.selectedWares.filter((x) => x !== w);
        } else {
          // If already 3 boats selected, automatically swap out the last one so clicking NEVER feels stuck!
          if (d.selectedWares.length >= 3) {
            const removed = d.selectedWares.pop();
            const carriedPos = d.positions[removed] || 0;
            d.selectedWares.push(w);
            d.positions[w] = carriedPos;
          } else {
            d.selectedWares.push(w);
          }
        }
        renderManilaGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-set-pos]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX.tileClack?.(1.1);
        const [w, nStr] = b.dataset.setPos.split(':');
        d.positions[w] = Number(nStr);
        renderManilaGame(root, snapshot, ctx);
      };
    });
    root.querySelectorAll('[data-pos-preset]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX.click();
        const vals = b.dataset.posPreset.split(',').map(Number);
        d.selectedWares.forEach((w, idx) => {
          d.positions[w] = vals[idx] ?? 0;
        });
        renderManilaGame(root, snapshot, ctx);
      };
    });
    const confirmBtn = root.querySelector('#manila-setup-confirm');
    if (confirmBtn) {
      confirmBtn.onclick = () => {
        ctx.SFX.shipBell?.();
        const boats = d.selectedWares.map((w) => ({ ware: w, startPos: d.positions[w] || 0 }));
        const buyWare = d.buyWare;
        manilaSetupDraft = null;
        ctx.sendAction({ type: 'setup_voyage', buyWare, boats });
      };
    }
  }

  // Dismiss voyage summary banner OR advance from voyage_end -> next voyage auction!
  const disSum = root.querySelector('#manila-dismiss-summary');
  if (disSum && sum) {
    disSum.onclick = () => {
      manilaDismissedSummaryVoyage = sum.voyage;
      renderManilaGame(root, snapshot, ctx);
    };
  }
  const nextVoyBtn = root.querySelector('#manila-next-voyage-btn');
  if (nextVoyBtn) {
    nextVoyBtn.onclick = () => {
      ctx.SFX.shipBell?.();
      manilaVoyageRevealPending = 0;
      ctx.sendAction({ type: 'next_voyage' });
    };
  }

  // Render right sidebar Action Card
  const actionCard = root.querySelector('#manila-action-card');
  renderManilaActionPanel(actionCard, game, self, isMyAction, isBotThinking, active, ctx);

  // Wire HUD buttons
  root.querySelector('#manila-btn-practice').onclick = () => {
    ctx.SFX.click();
    ctx.openGameGuideModal?.('manila', { initialTab: 'practice' });
  };
  root.querySelector('#manila-btn-rules').onclick = () => {
    ctx.SFX.click();
    ctx.openGameGuideModal?.('manila', { initialTab: 'guide' });
  };
  root.querySelector('#manila-btn-lang').onclick = () => ctx.toggleLang?.();
  root.querySelector('#manila-btn-sound').onclick = () => {
    ctx.onToggleSound?.();
    renderManilaGame(root, snapshot, ctx);
  };
  root.querySelector('#manila-btn-menu').onclick = () => {
    ctx.SFX.click();
    ctx.openGameMenuModal?.();
  };

  const coachDismiss = root.querySelector('[data-coach-dismiss]');
  if (coachDismiss) coachDismiss.onclick = () => ctx.setPracticeCoachEnabled?.(false);
  const coachGuide = root.querySelector('[data-coach-open-guide]');
  if (coachGuide) coachGuide.onclick = () => ctx.openGameGuideModal?.('manila', { initialTab: 'guide' });

  // Wire Board Placement Buttons
  root.querySelectorAll('[data-manila-space]').forEach((btn) => {
    btn.onclick = () => {
      if (btn.disabled) return;
      ctx.SFX.click();
      ctx.sendAction({ type: 'place_accomplice', target: 'space', spaceId: btn.dataset.manilaSpace });
    };
  });
  root.querySelectorAll('[data-manila-boat]').forEach((btn) => {
    btn.onclick = () => {
      if (btn.disabled) return;
      ctx.SFX.shipBell?.();
      ctx.sendAction({ type: 'place_accomplice', target: 'boat', ware: btn.dataset.manilaBoat });
    };
  });
  root.querySelectorAll('[data-manila-mortgage]').forEach((btn) => {
    btn.onclick = () => {
      ctx.SFX.coin();
      ctx.sendAction({ type: 'mortgage_share', ware: btn.dataset.manilaMortgage });
    };
  });
  root.querySelectorAll('[data-manila-redeem]').forEach((btn) => {
    btn.onclick = () => {
      ctx.SFX.coin();
      ctx.sendAction({ type: 'redeem_share', ware: btn.dataset.manilaRedeem });
    };
  });

  // Log & Chat
  root.querySelector('#manila-tab-all').onclick = () => {
    manilaFeedMode = 'all';
    renderManilaGame(root, snapshot, ctx);
  };
  root.querySelector('#manila-tab-chat').onclick = () => {
    manilaFeedMode = 'chat';
    renderManilaGame(root, snapshot, ctx);
  };
  const logEl = root.querySelector('#manila-log-list');
  if (logEl) {
    logEl.innerHTML = (game.log || [])
      .slice(0, 45)
      .map(
        (e) =>
          `<div class="log-entry ${e.kind ? `log-${e.kind}` : ''}"><span class="log-yr">V${e.round || 1}</span> ${ctx.escapeHtml(ctx.localizeText?.(e.text) || e.text)}</div>`
      )
      .join('');
  }
  const chatMsgs = root.querySelector('#manila-chat-messages');
  if (chatMsgs) {
    chatMsgs.innerHTML = ctx.formatChatMessagesHtml?.(snapshot.chat || []) || '';
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
  }
  const chatForm = root.querySelector('#manila-chat-form');
  if (chatForm) {
    chatForm.onsubmit = async (ev) => {
      ev.preventDefault();
      const inp = root.querySelector('#manila-chat-input');
      const text = inp.value.trim();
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

  // Trigger Live VFX after DOM paint!
  requestAnimationFrame(() => {
    // 1. Floating Cash Deltas on Scorecards
    for (const cd of cashDeltas) spawnScoreCashDelta(cd.playerId, cd.delta, ctx);

    // 2. Jumping Meeple onto Boat Seat or Dock Space!
    if (hasNewEvent && (ev.kind === 'place_boat' || ev.kind === 'place_space')) {
      const targetEl =
        ev.kind === 'place_boat'
          ? root.querySelector(`[data-boat-seat="${ev.ware}:${ev.seatIndex}"]`)
          : root.querySelector(`[data-manila-space="${ev.spaceId}"]`);
      const pHex = ctx.colorInfo(ev.playerColor).hex;
      const pName = ctx.localizeText?.(ev.playerName) || ev.playerName;
      const callout =
        ev.kind === 'place_boat'
          ? `🧍 ${pName} → ${wareLabel(ev.ware, ctx)}!`
          : ev.gain
            ? `🛡️ ${pName} +${ev.gain}!`
            : `🧍 ${pName}!`;
      spawnManilaMeepleJump(ev.playerId, targetEl, pHex, callout, ctx);
    }

    // 3. 3D Rolling Dice Overlay + Step-by-Step Boat Sailing Animation!
    if (shouldPlayRollAnim && latestRollObj) {
      triggerManilaDiceAndSailAnimation(latestRollObj, root, snapshot, ctx, () => {
        if (manilaVoyageRevealPending === game.voyage) {
          manilaVoyageRevealPending = 0;
          if (game.phase === 'gameover') ctx.SFX?.fanfare?.();
          else ctx.SFX?.coin?.();
          renderManilaGame(root, snapshot, ctx);
        }
      });
    }
  });

  if (game.phase === 'gameover' && !isWaitingRollReveal && !manilaDismissedGameOver && !ctx.isModalOpen?.()) {
    openManilaGameOverModal(game, snapshot, isHost, isSpec, ctx);
  }
}

function renderManilaActionPanel(el, game, self, isMyAction, isBotThinking, active, ctx) {
  if (!el) return;
  const activeDisp = ctx.localizeText?.(active?.name || '') || active?.name || '';

  if (game.phase === 'gameover') {
    el.innerHTML = `
      <div class="manila-card-hdr">🏆 ${L(ctx, 'จบเกมแล้ว', '游戏结束')}</div>
      <div style="font-size:0.86rem;margin-bottom:8px">${L(ctx, 'กดปุ่มด้านล่างเพื่อดูตารางสรุปคะแนนหรือเริ่มเกมใหม่', '点击下方查看结算或开始新局')}</div>
      <button type="button" class="btn btn-primary btn-sm" id="manila-open-summary">${L(ctx, '🏆 ดูสรุปผล', '🏆 查看结算')}</button>
    `;
    el.querySelector('#manila-open-summary').onclick = () => {
      manilaDismissedGameOver = false;
      ctx.onRefreshRender?.();
    };
    return;
  }

  if (game.phase === 'voyage_end') {
    const isSpecViewer = !self;
    el.innerHTML = `
      <div class="manila-card-hdr">💰 ${L(ctx, `จบเที่ยวเรือที่ ${game.voyage}!`, `第 ${game.voyage} 航次结束！`)}</div>
      <div style="font-size:0.84rem;margin-bottom:10px;line-height:1.45">
        ${L(
          ctx,
          'เรือเข้าเส้นชัยและคำนวณเงินรางวัลเสร็จแล้ว ดูตำแหน่งเรือกับรายละเอียดเงินของแต่ละคนทางซ้ายได้เลยครับ',
          '货船已抵达终点并完成结算！可在左侧查看各船最终位置与每人详细收支。'
        )}
      </div>
      ${
        isSpecViewer
          ? `<div class="muted-label">${L(ctx, 'รอผู้เล่นกดเริ่มเที่ยวเรือถัดไป...', '等待玩家开启下一航次...')}</div>`
          : `<button type="button" id="manila-side-next-voyage" class="btn btn-primary btn-lg pulse-cta" style="width:100%">⛵ ${L(ctx, `เริ่มเที่ยวเรือที่ ${game.voyage + 1} →`, `开始第 ${game.voyage + 1} 航次 →`)}</button>`
      }
    `;
    const btn = el.querySelector('#manila-side-next-voyage');
    if (btn) {
      btn.onclick = () => {
        ctx.SFX.shipBell?.();
        manilaVoyageRevealPending = 0;
        ctx.sendAction({ type: 'next_voyage' });
      };
    }
    return;
  }

  if (game.phase === 'auction') {
    el.innerHTML = `
      <div class="manila-card-hdr">🔨 ${L(ctx, 'ช่วงประมูลเจ้าท่า', '港务长竞拍阶段')}</div>
      <div style="font-size:0.82rem;color:#78350f">
        ${L(ctx, 'ดูแผงประมูลใหญ่กลางกระดานทางซ้ายเพื่อกดสู้ราคาหรือผ่านได้เลย!', '请在左侧中央大面板查看实时出价并点击竞拍或放弃！')}
      </div>
    `;
    return;
  }

  if (game.phase === 'harbor_setup') {
    el.innerHTML = `
      <div class="manila-card-hdr">👑 ${L(ctx, 'ช่วงเจ้าท่าจัดเรือ', '港务长布船阶段')}</div>
      <div style="font-size:0.82rem;color:#78350f">
        ${
          isMyAction
            ? L(ctx, 'เลือกซื้อหุ้น + จิ้มตัวเลข 0–5 กำหนดจุดเริ่มเรือ 3 ลำที่แผงกลางจอทางซ้ายได้เลย!', '在左侧中央面板购股并点击 0–5 自由设置 3 艘船起点！')
            : L(ctx, `รอเจ้าท่า ${activeDisp} เลือกเรือ 3 ลำ...`, `等待港务长 ${activeDisp} 安排货船...`)
        }
      </div>
    `;
    return;
  }

  if (!isMyAction) {
    el.innerHTML = `
      <div class="manila-card-hdr">${isBotThinking ? '🤖' : '⏳'} ${ctx.escapeHtml(activeDisp)}</div>
      <div class="manila-wait-box">
        ${
          isBotThinking
            ? `<span class="bot-think-dots"><span></span><span></span><span></span></span> ${L(ctx, 'บอทกำลังคิดและตัดสินใจ...', '机器人正在思考策略...')}`
            : L(ctx, `รอ ${activeDisp} ดำเนินการ (${getManilaPhaseLabel(game.phase, ctx)})`, `等待 ${activeDisp} 操作 (${getManilaPhaseLabel(game.phase, ctx)})`)
        }
      </div>
    `;
    return;
  }

  // ROLL DICE
  if (game.phase === 'roll') {
    el.innerHTML = `
      <div class="manila-card-hdr">🎲 ${L(ctx, `ทอยลูกเต๋าครั้งที่ ${game.rollsDone + 1}/3`, `第 ${game.rollsDone + 1}/3 次掷骰`)}</div>
      <div style="font-size:0.84rem;margin-bottom:10px">${L(ctx, 'คุณคือเจ้าท่า! กดทอยลูกเต๋า 3 ลูกเพื่อดูลูกเต๋ากลิ้งและเรือแล่น!', '你是港务长！点击掷出 3 颗货船骰子推进航程')}</div>
      <button type="button" id="manila-roll-btn" class="btn btn-primary btn-lg pulse-cta" style="width:100%">🎲 ${L(ctx, 'ทอยลูกเต๋าเดินเรือ!', '掷骰航行！')}</button>
    `;
    el.querySelector('#manila-roll-btn').onclick = () => {
      ctx.SFX.diceRoll?.();
      ctx.sendAction({ type: 'roll_dice' });
    };
    return;
  }

  // PLACE ACCOMPLICE (with exact placement rule guide + cash shortage / quick-mortgage helper!)
  if (game.phase === 'place') {
    const M = ctx.CONFIG.MANILA;
    const myPesos = self?.pesos || 0;
    let legalCount = 0;
    let minOpenCost = Infinity;
    for (const b of game.boats || []) {
      if (b.position >= 14) continue;
      const idx = b.crew.findIndex((c) => c === null);
      if (idx !== -1) {
        const cost = M.WARE_META[b.ware].seats[idx];
        if (cost < minOpenCost) minOpenCost = cost;
        if (myPesos >= cost) legalCount += 1;
      }
    }
    for (const [sid, def] of Object.entries(M.BOARD_SPACES || {})) {
      if (game.boardSpaces[sid] !== null) continue;
      if (sid === 'pirate_mate' && !game.boardSpaces.pirate_captain) continue;
      if (def.cost < minOpenCost) minOpenCost = def.cost;
      if (myPesos >= def.cost) legalCount += 1;
    }

    const unmortgagedWares = M.WARES.filter((w) => (self?.shares?.[w] || 0) > 0);
    const is3pR1 = game.players.length === 3 && game.placementSubRound === 1;
    let alertHtml = '';
    if ((self?.accomplicesLeft || 0) <= 0) {
      alertHtml = `
        <div class="manila-place-alert">
          ℹ️ ${L(ctx, 'คุณวางลูกน้องครบทุกตัวในเที่ยวเรือนี้แล้ว — กดข้ามเพื่อผ่านรอบนี้', '本航次船员已全部派出 — 请点击跳过本轮')}
        </div>
      `;
    } else if (legalCount === 0) {
      const quickMortHtml =
        unmortgagedWares.length > 0
          ? `
            <div class="manila-quick-mort-row">
              ${unmortgagedWares
                .map(
                  (w) =>
                    `<button type="button" class="btn btn-sm btn-secondary" data-quick-mort="${w}">🏦 ${L(ctx, 'จำนอง', '抵押')}${ctx.escapeHtml(wareLabel(w, ctx))} (+12)</button>`
                )
                .join('')}
            </div>
          `
          : '';
      alertHtml = `
        <div class="manila-place-alert is-warn">
          <strong>💸 ${L(ctx, `วางไม่ได้เพราะเงินไม่พอ!`, `资金不足，无法放置！`)}</strong>
          <div>${L(
            ctx,
            `คุณมี ${myPesos} เปโซ (ช่องว่างที่ถูกที่สุดต้องใช้ ${Number.isFinite(minOpenCost) ? minOpenCost : '?'} เปโซ) ${unmortgagedWares.length > 0 ? '— กดจำนองหุ้นรับ +12 เปโซด้านล่างเพื่อวางต่อ หรือกดข้ามรอบนี้' : '— และไม่มีหุ้นให้จำนองแล้ว กรุณากดข้ามรอบนี้'}`,
            `你当前仅有 ${myPesos} 比索（最便宜空位需 ${Number.isFinite(minOpenCost) ? minOpenCost : '?'} 比索）${unmortgagedWares.length > 0 ? '— 可点击下方抵押股票获 +12 比索，或跳过本轮' : '— 且无股票可抵押，请跳过本轮'}`
          )}</div>
          ${quickMortHtml}
        </div>
      `;
    }

    el.innerHTML = `
      <div class="manila-card-hdr">👥 ${L(ctx, `รอบวาง ${game.placementSubRound}/3 • เหลือ ${self.accomplicesLeft} ตัว`, `第 ${game.placementSubRound}/3 轮布人 • 剩余 ${self.accomplicesLeft} 名`)}</div>
      ${alertHtml}
      <div style="font-size:0.8rem;margin-bottom:8px;line-height:1.45">
        ${L(
          ctx,
          `กติกา Manila: ทุกคน<strong>ผลัดกันวางทีละ 1 ตัว</strong>${is3pR1 ? ' (ห้อง 3 คน: รอบ #1 จะวนวางคนละ 2 ตัว ก่อนทอยเต๋า #1)' : ' ก่อนทอยลูกเต๋าแต่ละรอบ'} • คลิก <strong>🧍 โดดขึ้นเรือ</strong> หรือช่องที่ส่องแสงทองทางซ้าย`,
          `马尼拉规则：大家<strong>轮流每次放 1 名船员</strong>${is3pR1 ? '（3人局第1轮每人轮流放2人）' : ''}！点击左侧发光的 <strong>🧍 登船</strong> 或海域格即可。`
        )}
      </div>
      <button type="button" id="manila-pass-place" class="btn btn-sm ${legalCount === 0 ? 'btn-primary' : 'btn-outline'}">${L(ctx, '⏭️ ข้ามการวางรอบนี้', '⏭️ 本轮跳过派遣')}</button>
    `;
    el.querySelectorAll('[data-quick-mort]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX.coin();
        ctx.sendAction({ type: 'mortgage_share', ware: b.dataset.quickMort });
      };
    });
    el.querySelector('#manila-pass-place').onclick = () => {
      ctx.SFX.click();
      ctx.sendAction({ type: 'pass_place' });
    };
    return;
  }

  // NAVIGATOR (PILOT)
  if (game.phase === 'navigator') {
    const pend = game.pendingNavigator;
    const key = `${game.voyage}_${pend.slot}`;
    if (!manilaNavDraft || manilaNavDraft.key !== key) {
      manilaNavDraft = { key, moves: {} };
    }
    const used = Object.values(manilaNavDraft.moves).reduce((s, v) => s + Math.abs(v || 0), 0);
    const rem = pend.maxSteps - used;

    const rows = game.boats
      .map((b) => {
        const isDocked = b.position >= 14;
        const delta = isDocked ? 0 : manilaNavDraft.moves[b.ware] || 0;
        const nextPos = Math.max(0, Math.min(14, b.position + delta));
        const canMinus = !isDocked && (delta > 0 || rem > 0) && b.position + delta > 0;
        const canPlus = !isDocked && (delta < 0 || rem > 0) && b.position + delta < 14;
        const posInfo = isDocked ? `⚓ ${L(ctx, 'ถึงท่าแล้ว', '已进港')}` : `${b.position} → ${nextPos}`;
        return `
          <div class="manila-setup-boat-row ${isDocked ? '' : 'active'}">
            <strong>${ctx.escapeHtml(wareLabel(b.ware, ctx))} (${posInfo})</strong>
            <div class="manila-pos-stepper">
              <button type="button" class="btn btn-sm btn-outline" data-nav-step="${b.ware}:-1" ${canMinus ? '' : 'disabled'}>−1</button>
              <span>${delta > 0 ? `+${delta}` : delta}</span>
              <button type="button" class="btn btn-sm btn-outline" data-nav-step="${b.ware}:1" ${canPlus ? '' : 'disabled'}>+1</button>
            </div>
          </div>
        `;
      })
      .join('');

    el.innerHTML = `
      <div class="manila-card-hdr">🧭 ${L(ctx, `ต้นหนเรือ (ขยับได้อีก ${rem} ช่อง)`, `领航员调船（还可调 ${rem} 格）`)}</div>
      <div class="manila-setup-boats">${rows}</div>
      <button type="button" id="manila-nav-confirm" class="btn btn-primary" style="width:100%;margin-top:8px">✅ ${L(ctx, 'ยืนยันการขยับเรือ', '确认调船')}</button>
    `;
    el.querySelectorAll('[data-nav-step]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX.click();
        const [w, dStr] = b.dataset.navStep.split(':');
        manilaNavDraft.moves[w] = (manilaNavDraft.moves[w] || 0) + Number(dStr);
        if (manilaNavDraft.moves[w] === 0) delete manilaNavDraft.moves[w];
        renderManilaActionPanel(el, game, self, isMyAction, isBotThinking, active, ctx);
      };
    });
    el.querySelector('#manila-nav-confirm').onclick = () => {
      ctx.SFX.shipBell?.();
      const moves = Object.entries(manilaNavDraft.moves)
        .filter(([, d]) => d !== 0)
        .map(([ware, delta]) => ({ ware, delta }));
      manilaNavDraft = null;
      ctx.sendAction({ type: 'navigate', moves });
    };
    return;
  }

  // PIRATE BOARDING (AFTER ROLL 2)
  if (game.phase === 'pirate_board') {
    const pend = game.pendingPirateBoard || {};
    const elig = pend.eligibleWares || [];
    const protectedSeats = pend.protectedSeats || {};
    const boardOptionsHtml = elig
      .map((w) => {
        const boat = (game.boats || []).find((b) => b.ware === w);
        const hasOpen = !boat || boat.crew.some((c) => c === null);
        if (hasOpen) {
          return `<button type="button" class="btn btn-sm btn-primary" data-pboard="${w}">🏴‍☠️ ${L(ctx, 'ขึ้นเรือ', '登上')} ${ctx.escapeHtml(wareLabel(w, ctx))}</button>`;
        }
        const kickBtns = boat.crew
          .map((pid, idx) => {
            const seatPl = game.players.find((p) => p.id === pid);
            const seatName = ctx.escapeHtml(ctx.localizeText?.(seatPl?.name || '') || seatPl?.name || '');
            const isProtected = (protectedSeats[w] || []).includes(idx);
            return isProtected
              ? `<button type="button" class="btn btn-sm btn-outline" data-pboard-kick="${w}:${idx}" disabled>🛡️ ${L(ctx, 'กัปตัน (เตะไม่ได้)', '船长（不可踢）')} (#${idx + 1})</button>`
              : `<button type="button" class="btn btn-sm btn-primary" data-pboard-kick="${w}:${idx}">🥾 ${L(ctx, 'เตะ', '踢下')} ${seatName} (#${idx + 1})</button>`;
          })
          .join('');
        return `
          <div class="manila-setup-boat-row active" style="width:100%;flex-direction:column;align-items:stretch;gap:6px">
            <strong>🏴‍☠️ ${ctx.escapeHtml(wareLabel(w, ctx))} — ${L(ctx, 'เรือเต็มแล้ว เลือกเตะลูกเรือ 1 คนตกน้ำ:', '船已满员，选择 1 名船员踢下船：')}</strong>
            <div class="manila-chip-row">${kickBtns}</div>
          </div>
        `;
      })
      .join('');

    el.innerHTML = `
      <div class="manila-card-hdr">🏴‍☠️ ${L(ctx, 'โจรสลัดบุกขึ้นเรือ! (ช่อง 13)', '海盗登船！（13格）')}</div>
      <div style="font-size:0.84rem;margin-bottom:8px">${L(ctx, 'เลือกขึ้นเรือที่จอดช่อง 13 ฟรี (หากเรือเต็มสามารถเลือกเตะลูกเรือคนอื่นลงน้ำแทนที่ได้!) หรือเฝ้าเรือโจรสลัดต่อ', '可免费登上停在 13 格的货船（若船已满可踢下他人的船员顶替！），或继续留守海盗船')}</div>
      <div class="manila-chip-row">
        ${boardOptionsHtml}
        <button type="button" class="btn btn-sm btn-outline" data-pboard="">${L(ctx, 'ไม่ขึ้น (เฝ้าต่อ)', '留守海盗船')}</button>
      </div>
    `;
    el.querySelectorAll('[data-pboard]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX.swordStrike?.();
        ctx.sendAction({ type: 'pirate_board', ware: b.dataset.pboard || null });
      };
    });
    el.querySelectorAll('[data-pboard-kick]').forEach((b) => {
      b.onclick = () => {
        if (b.disabled) return;
        const [ware, idxStr] = b.dataset.pboardKick.split(':');
        ctx.SFX.swordStrike?.();
        ctx.sendAction({ type: 'pirate_board', ware, kickSeatIndex: Number(idxStr) });
      };
    });
    return;
  }

  // PIRATE PLUNDER (AFTER ROLL 3)
  if (game.phase === 'pirate_plunder') {
    const wares = game.pendingPiratePlunder?.wares || [];
    const key = `${game.voyage}_${wares.join(',')}`;
    if (!manilaPlunderDraft || manilaPlunderDraft.key !== key) {
      manilaPlunderDraft = { key, decisions: Object.fromEntries(wares.map((w) => [w, 'harbor'])) };
    }
    const rows = wares
      .map((w) => {
        const cur = manilaPlunderDraft.decisions[w];
        return `
          <div class="manila-setup-boat-row active">
            <strong>🏴‍☠️ ${ctx.escapeHtml(wareLabel(w, ctx))}</strong>
            <div class="manila-chip-row">
              <button type="button" class="manila-chip-btn ${cur === 'harbor' ? 'active' : ''}" data-plunder="${w}:harbor">⚓ ${L(ctx, 'ท่าเรือ', '送进港')}</button>
              <button type="button" class="manila-chip-btn ${cur === 'shipyard' ? 'active' : ''}" data-plunder="${w}:shipyard">🔧 ${L(ctx, 'อู่ซ่อม', '沉船厂')}</button>
            </div>
          </div>
        `;
      })
      .join('');
    el.innerHTML = `
      <div class="manila-card-hdr">🏴‍☠️ ${L(ctx, 'โจรสลัดปล้นเรือสำเร็จ!', '海盗洗劫成功！')}</div>
      <div class="manila-setup-boats">${rows}</div>
      <button type="button" id="manila-plunder-ok" class="btn btn-primary" style="width:100%;margin-top:8px">💰 ${L(ctx, 'ยืนยันและรับเงินปล้น!', '确认并分赃！')}</button>
    `;
    el.querySelectorAll('[data-plunder]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX.click();
        const [w, dest] = b.dataset.plunder.split(':');
        manilaPlunderDraft.decisions[w] = dest;
        renderManilaActionPanel(el, game, self, isMyAction, isBotThinking, active, ctx);
      };
    });
    el.querySelector('#manila-plunder-ok').onclick = () => {
      ctx.SFX.coin();
      const decisions = { ...manilaPlunderDraft.decisions };
      manilaPlunderDraft = null;
      ctx.sendAction({ type: 'pirate_plunder', decisions });
    };
  }
}
