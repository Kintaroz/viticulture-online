// True CSS 3D Six-Faced Dice Renderer with Realistic Tumble & Low-Probability Suspense Effects

const PIP_LAYOUTS = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

// Rotation so face #1..#6 points directly toward the viewer (+Z)
const FACE_ROTATIONS = {
  1: 'rotateX(0deg) rotateY(0deg)',       // front
  2: 'rotateY(180deg)',                   // back
  3: 'rotateY(-90deg)',                   // right
  4: 'rotateY(90deg)',                    // left
  5: 'rotateX(-90deg)',                   // top
  6: 'rotateX(90deg)',                    // bottom
};

const FACE_EULER = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: 180 },
  3: { x: 0, y: -90 },
  4: { x: 0, y: 90 },
  5: { x: -90, y: 0 },
  6: { x: 90, y: 0 },
};

const FACE_POS_CLASS = ['is-front', 'is-back', 'is-right', 'is-left', 'is-top', 'is-bottom'];

function pipDotsHtml(val, pipColor = '#ffffff') {
  const pts = PIP_LAYOUTS[val] || PIP_LAYOUTS[1];
  return `<svg viewBox="0 0 100 100" class="d3-pips-svg" aria-hidden="true">${pts
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${pipColor}" />`)
    .join('')}</svg>`;
}

/**
 * Renders a true 3D 6-sided pip die (1-6) with CSS preserve-3d.
 * @param {object} opts
 * @param {number} opts.value - landed value 1..6
 * @param {string} opts.color - base hex color of die
 * @param {string} [opts.label] - caption below die
 * @param {boolean} [opts.tumbling] - true while rolling in mid-air
 * @param {'normal'|'rare'|'miracle'|'danger'} [opts.rarity] - suspense aura mode
 * @param {number} [opts.delayMs] - stagger animation delay
 */
export function render3dPipDieHtml({ value = 1, color = '#1e293b', label = '', tumbling = false, rarity = 'normal', delayMs = 0 } = {}) {
  const safeVal = Math.max(1, Math.min(6, Math.round(Number(value) || 1)));
  const finalRot = FACE_ROTATIONS[safeVal];
  const isSuspense = rarity !== 'normal';
  const cubeCls = tumbling
    ? `d3-cube ${isSuspense ? 'is-suspense-tumble' : 'is-tumble'}`
    : `d3-cube is-landed${rarity === 'miracle' ? ' is-miracle' : rarity === 'rare' ? ' is-rare' : rarity === 'danger' ? ' is-danger' : ''}`;

  const facesHtml = [1, 2, 3, 4, 5, 6]
    .map((v, i) => `<div class="d3-face ${FACE_POS_CLASS[i]}" style="--d3-bg:${color}">${pipDotsHtml(v, '#fff')}</div>`)
    .join('');

  return `
    <div class="d3-die-wrap ${rarity !== 'normal' ? `d3-wrap-${rarity}` : ''}">
      <div class="d3-scene">
        <div class="${cubeCls}" style="--d3-target:${finalRot};animation-delay:${delayMs}ms">
          ${facesHtml}
        </div>
        <div class="d3-shadow ${tumbling ? 'is-air' : ''}"></div>
      </div>
      ${label ? `<div class="d3-caption">${label}</div>` : ''}
    </div>
  `;
}

/**
 * Renders a true 3D 6-sided custom-face die (for Shark Company / Zone dice).
 * @param {object} opts
 * @param {Array<{icon:string,label:string,bg:string}>} opts.faces - exactly 6 faces
 * @param {number} opts.targetIndex - landed face index 0..5
 * @param {string} [opts.label] - caption below die
 * @param {boolean} [opts.tumbling]
 * @param {'normal'|'rare'|'miracle'|'danger'} [opts.rarity]
 * @param {number} [opts.delayMs]
 */
export function render3dCustomDieHtml({ faces = [], targetIndex = 0, label = '', tumbling = false, rarity = 'normal', delayMs = 0 } = {}) {
  const safeIdx = Math.max(0, Math.min(5, Math.round(Number(targetIndex) || 0)));
  const finalRot = FACE_ROTATIONS[safeIdx + 1];
  const isSuspense = rarity !== 'normal';
  const cubeCls = tumbling
    ? `d3-cube ${isSuspense ? 'is-suspense-tumble' : 'is-tumble'}`
    : `d3-cube is-landed${rarity === 'miracle' ? ' is-miracle' : rarity === 'rare' ? ' is-rare' : rarity === 'danger' ? ' is-danger' : ''}`;

  const padded = Array.from({ length: 6 }, (_, i) => faces[i] || faces[0] || { icon: '?', label: '?', bg: '#334155' });
  const facesHtml = padded
    .map(
      (f, i) => `<div class="d3-face d3-face-custom ${FACE_POS_CLASS[i]}" style="--d3-bg:${f.bg}">
        <span class="d3-c-icon">${f.icon}</span>
        <span class="d3-c-lbl">${f.label}</span>
      </div>`
    )
    .join('');

  return `
    <div class="d3-die-wrap ${rarity !== 'normal' ? `d3-wrap-${rarity}` : ''}">
      <div class="d3-scene">
        <div class="${cubeCls}" style="--d3-target:${finalRot};animation-delay:${delayMs}ms">
          ${facesHtml}
        </div>
        <div class="d3-shadow ${tumbling ? 'is-air' : ''}"></div>
      </div>
      ${label ? `<div class="d3-caption">${label}</div>` : ''}
    </div>
  `;
}

/**
 * Builds a persistent 3D rolling tray for physics-based RAF throwing (zero DOM-swap snap).
 * Each spec supports { kind:'pip', value, color, label, rarity } OR { kind:'custom', faces, targetIndex, label, rarity, skin }.
 */
export function create3dDiceTrayHtml(diceSpecs = []) {
  const slotsHtml = diceSpecs
    .map((spec, idx) => {
      const rarity = spec.rarity || 'normal';
      const skin = spec.skin || '';
      const faceSkinCls = skin ? ` d3-face-${skin}` : '';
      let facesHtml = '';
      if (spec.kind === 'custom') {
        const faces = Array.from({ length: 6 }, (_, i) => spec.faces?.[i] || spec.faces?.[0] || { icon: '?', label: '?', bg: '#334155' });
        facesHtml = faces
          .map(
            (f, i) => `<div class="d3-face d3-face-custom${faceSkinCls} ${FACE_POS_CLASS[i]}" style="--d3-bg:${f.bg}">
              <span class="d3-c-icon">${f.icon}</span>
              ${f.label ? `<span class="d3-c-lbl">${f.label}</span>` : ''}
            </div>`
          )
          .join('');
      } else {
        const col = spec.color || '#1e293b';
        facesHtml = [1, 2, 3, 4, 5, 6]
          .map((v, i) => `<div class="d3-face${faceSkinCls} ${FACE_POS_CLASS[i]}" style="--d3-bg:${col}">${pipDotsHtml(v, '#fff')}</div>`)
          .join('');
      }
      return `
        <div class="d3-throw-slot ${rarity !== 'normal' ? `d3-wrap-${rarity}` : ''}" data-d3-slot="${idx}">
          <div class="d3-scene">
            <div class="d3-shadow"></div>
            <div class="d3-rig">
              <div class="d3-cube is-physics">${facesHtml}</div>
            </div>
          </div>
          ${spec.label ? `<div class="d3-caption">${spec.label}</div>` : ''}
        </div>
      `;
    })
    .join('');

  return `<div class="d3-tray">${slotsHtml}</div>`;
}

/**
 * Drives 60fps requestAnimationFrame 3-bounce parabolic gravity throw + horizontal glide + continuous 3-axis deceleration
 * locking seamlessly onto each die's exact target face without any DOM rebuild or jump.
 */
export function animate3dDiceThrow(trayEl, diceSpecs = [], { dramatic = false, onBounce = null, onLanded = null } = {}) {
  if (!trayEl || !diceSpecs.length) {
    return { cancel: () => {}, finishNow: () => {} };
  }
  const slotEls = Array.from(trayEl.querySelectorAll('.d3-throw-slot'));
  const totalRollMs = dramatic ? 1680 : 1180;
  const maxStagger = Math.max(0, diceSpecs.length - 1) * 90;

  const sims = diceSpecs.map((spec, idx) => {
    const slot = slotEls[idx];
    const rig = slot?.querySelector('.d3-rig');
    const cube = slot?.querySelector('.d3-cube');
    const shadow = slot?.querySelector('.d3-shadow');
    const cap = slot?.querySelector('.d3-caption');
    const targetFace =
      spec.kind === 'custom'
        ? Math.max(1, Math.min(6, Math.round(Number(spec.targetIndex || 0) + 1)))
        : Math.max(1, Math.min(6, Math.round(Number(spec.value || 1))));
    const euler = FACE_EULER[targetFace] || FACE_EULER[1];
    const spinsX = (dramatic ? 3 : 2) + (idx % 2);
    const spinsY = (dramatic ? 3 : 2) + ((idx + 1) % 2);
    const spinsZ = dramatic ? 2 : 1;
    const dir = idx % 2 === 0 ? -1 : 1;
    return {
      idx,
      slot,
      rig,
      cube,
      shadow,
      cap,
      target: euler,
      delayMs: idx * 90,
      startX: -112 - (idx % 3) * 14,
      startY: dir * (16 + (idx % 2) * 8),
      startRx: euler.x - spinsX * 360 - (54 + idx * 17),
      startRy: euler.y - spinsY * 360 + (42 + idx * 19) * dir,
      startRz: -spinsZ * 360 * dir,
      bounced: [false, false, false],
      settled: false,
      rarity: spec.rarity || 'normal',
      landedLabel: spec.landedLabel || null,
    };
  });

  const startTs = performance.now();
  let rafId = 0;
  let cancelled = false;
  let completed = false;

  const computeHeight = (u) => {
    if (u < 0.44) {
      const k = u / 0.44;
      return 118 * 4 * k * (1 - k);
    }
    if (u < 0.72) {
      const k = (u - 0.44) / 0.28;
      return 44 * 4 * k * (1 - k);
    }
    if (u < 0.88) {
      const k = (u - 0.72) / 0.16;
      return 13 * 4 * k * (1 - k);
    }
    return 0;
  };

  const computeWobble = (u) => {
    if (u < 0.88 || u >= 1) return 0;
    const k = (u - 0.88) / 0.12;
    return Math.sin(k * Math.PI * 2.5) * 5.2 * (1 - k);
  };

  const renderSimAt = (s, u) => {
    const cu = Math.max(0, Math.min(1, u));
    const z = computeHeight(cu);
    const wobble = computeWobble(cu);
    const hT = Math.min(1, cu / 0.90);
    const hEase = 1 - Math.pow(1 - hT, 2.65);
    const x = s.startX * (1 - hEase);
    const y = s.startY * (1 - hEase);

    const spinT = Math.min(1, cu / 0.92);
    const spinRem = Math.pow(1 - spinT, dramatic ? 3.8 : 3.1);
    const rx = s.target.x + (s.startRx - s.target.x) * spinRem;
    const ry = s.target.y + (s.startRy - s.target.y) * spinRem;
    const rz = s.startRz * spinRem;

    if (s.rig) {
      s.rig.style.transform = `translate3d(${x.toFixed(1)}px, ${(y * 0.45 - z).toFixed(1)}px, 0) rotateZ(${wobble.toFixed(2)}deg)`;
    }
    if (s.cube) {
      s.cube.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
    }
    if (s.shadow) {
      const shScale = Math.max(0.52, 1 - z / 245);
      const shOp = Math.max(0.24, 0.72 - z / 235);
      s.shadow.style.transform = `translate3d(${x.toFixed(1)}px, ${(y * 0.45).toFixed(1)}px, 0) scale(${shScale.toFixed(2)})`;
      s.shadow.style.opacity = shOp.toFixed(2);
    }

    const bounceThresholds = [0.44, 0.72, 0.88];
    for (let b = 0; b < 3; b += 1) {
      if (cu >= bounceThresholds[b] && !s.bounced[b]) {
        s.bounced[b] = true;
        if (typeof onBounce === 'function') onBounce(b + 1, s.idx);
      }
    }

    if (cu >= 1 && !s.settled) {
      s.settled = true;
      s.slot?.classList.add('d3-landed-glow');
      if (s.cap && s.landedLabel) s.cap.innerHTML = s.landedLabel;
    }
  };

  const finishNow = () => {
    if (completed) return;
    completed = true;
    cancelAnimationFrame(rafId);
    for (const s of sims) renderSimAt(s, 1);
    if (!cancelled && typeof onLanded === 'function') onLanded();
  };

  const tick = (now) => {
    if (cancelled || !trayEl.isConnected) return;
    const elapsed = now - startTs;
    let allDone = true;
    for (const s of sims) {
      const localElapsed = Math.max(0, elapsed - s.delayMs);
      const u = Math.min(1, localElapsed / totalRollMs);
      renderSimAt(s, u);
      if (u < 1) allDone = false;
    }
    if (allDone || elapsed >= totalRollMs + maxStagger + 40) {
      finishNow();
    } else {
      rafId = requestAnimationFrame(tick);
    }
  };

  // Paint frame 0 synchronously before first RAF so dice never flash unrotated
  for (const s of sims) renderSimAt(s, 0);
  rafId = requestAnimationFrame(tick);

  return {
    cancel: () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    },
    finishNow,
  };
}
