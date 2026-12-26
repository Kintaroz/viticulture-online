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
