// Pure Web Audio API Engine: Action-Tailored SFX + 16-Theme Gentle Ambient BGM
// Zero external audio assets required; automatically unlocks on first user gesture.

let sfxEnabled = true;
let sharedCtx = null;

function ensureAudioCtx(allowWhenMuted = false) {
  if (!allowWhenMuted && !sfxEnabled) return null;
  if (!sharedCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) sharedCtx = new AC();
  }
  if (sharedCtx && sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export const SFX = {
  setEnabled(v) {
    sfxEnabled = Boolean(v);
  },
  isEnabled() {
    return sfxEnabled;
  },
  ensure() {
    return ensureAudioCtx(false);
  },
  tone(freq, dur, type = 'sine', gain = 0.08, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.025);
  },
  click() {
    this.tone(420, 0.06, 'triangle', 0.06);
  },
  coin() {
    this.tone(1320, 0.14, 'triangle', 0.08, 0);
    this.tone(1980, 0.18, 'sine', 0.07, 0.04);
  },
  whoosh() {
    const ctx = this.ensure();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * 0.24);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1900, ctx.currentTime + 0.22);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start();
  },
  yourTurn() {
    this.tone(523.25, 0.16, 'triangle', 0.1, 0);
    this.tone(659.25, 0.18, 'triangle', 0.105, 0.085);
    this.tone(783.99, 0.2, 'triangle', 0.11, 0.17);
    this.tone(1046.5, 0.34, 'sine', 0.12, 0.255);
  },
  clockTick(step = 0, urgency = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const isTick = step % 2 === 0;
    const u = Math.max(0, Math.min(1, Number(urgency) || 0));
    const gainScale = 0.095 + u * 0.055;
    const len = Math.floor(ctx.sampleRate * 0.016);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(isTick ? 2450 : 1850, t0);
    bp.Q.setValueAtTime(4.0, t0);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(gainScale * 1.35, t0);
    ng.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.016);
    noise.connect(bp).connect(ng).connect(ctx.destination);
    noise.start(t0);
    this.tone(isTick ? 2450 : 1850, 0.032, 'triangle', gainScale, 0);
    this.tone(isTick ? 1120 : 880, 0.04, 'sine', gainScale * 0.55, 0.002);
  },
  cardSwoosh() {
    this.whoosh();
    this.tone(115, 0.14, 'sine', 0.09, 0.08);
    this.tone(58, 0.16, 'triangle', 0.07, 0.1);
  },
  fanfare() {
    this.tone(523.25, 0.14, 'triangle', 0.08, 0);
    this.tone(659.25, 0.14, 'triangle', 0.08, 0.08);
    this.tone(783.99, 0.16, 'triangle', 0.09, 0.16);
    this.tone(1046.5, 0.34, 'sine', 0.1, 0.24);
  },
  dramaChord() {
    this.tone(146.83, 0.65, 'triangle', 0.08, 0);
    this.tone(220.0, 0.6, 'sine', 0.07, 0.04);
    this.tone(349.23, 0.55, 'triangle', 0.06, 0.08);
    this.tone(440.0, 0.55, 'sine', 0.06, 0.12);
    this.tone(73.42, 0.45, 'sine', 0.09, 0);
  },
  tileClack(pitchScale = 1, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.floor(ctx.sampleRate * 0.018);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400 * pitchScale, t0);
    bp.Q.setValueAtTime(3.2, t0);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.16, t0);
    ng.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.018);
    noise.connect(bp).connect(ng).connect(ctx.destination);
    noise.start(t0);
    this.tone(1740 * pitchScale, 0.055, 'triangle', 0.055, delay);
    this.tone(3080 * pitchScale, 0.042, 'sine', 0.04, delay + 0.004);
  },
  tileSlide(count = 2) {
    const n = Math.max(1, Math.min(4, Number(count) || 2));
    for (let i = 0; i < n; i++) {
      const pitch = 0.92 + i * 0.065 + (i % 2 === 0 ? 0.02 : -0.02);
      this.tileClack(pitch, i * 0.048);
    }
  },
  tilePlace() {
    this.tone(210, 0.09, 'sine', 0.1, 0);
    this.tileClack(1.06, 0.008);
    this.tone(880, 0.16, 'triangle', 0.045, 0.025);
    this.tone(1318.5, 0.2, 'sine', 0.035, 0.055);
  },
  bonusChime(tier = 1) {
    const notes =
      tier >= 3
        ? [587.33, 739.99, 880, 1174.66, 1479.98]
        : tier === 2
          ? [523.25, 659.25, 783.99, 1046.5]
          : [523.25, 659.25, 783.99];
    notes.forEach((f, idx) => {
      this.tone(f, 0.26 + idx * 0.04, idx === notes.length - 1 ? 'sine' : 'triangle', 0.075, idx * 0.065);
    });
  },
  suspenseDrum() {
    const beats = [
      { t: 0, f: 74, g: 0.1 },
      { t: 0.24, f: 80, g: 0.11 },
      { t: 0.48, f: 88, g: 0.12 },
      { t: 0.7, f: 96, g: 0.13 },
      { t: 0.9, f: 104, g: 0.145 },
      { t: 1.08, f: 112, g: 0.155 },
      { t: 1.22, f: 124, g: 0.17 },
    ];
    for (const b of beats) {
      this.tone(b.f, 0.14, 'sine', b.g, b.t);
      this.tone(b.f * 1.5, 0.09, 'triangle', b.g * 0.5, b.t + 0.01);
    }
  },
  arrowFly() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, t0);
    osc.frequency.exponentialRampToValueAtTime(125, t0 + 0.18);
    og.gain.setValueAtTime(0.11, t0);
    og.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.18);
    osc.connect(og).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.19);
    const len = Math.floor(ctx.sampleRate * 0.26);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.3);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, t0);
    filter.frequency.exponentialRampToValueAtTime(360, t0 + 0.25);
    filter.Q.setValueAtTime(2.0, t0);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(t0);
  },
  swordStrike() {
    this.tone(1950, 0.16, 'triangle', 0.09, 0);
    this.tone(2980, 0.18, 'sine', 0.065, 0.012);
    this.tone(80, 0.24, 'triangle', 0.18, 0.02);
    this.tone(146.83, 0.42, 'triangle', 0.08, 0.04);
    this.tone(174.61, 0.42, 'sine', 0.07, 0.06);
    this.tone(220, 0.45, 'triangle', 0.065, 0.08);
    this.tone(293.66, 0.45, 'sine', 0.06, 0.1);
  },
  missDeflect() {
    this.tone(520, 0.1, 'triangle', 0.085, 0);
    this.tone(480, 0.12, 'sine', 0.08, 0.04);
    this.tone(340, 0.14, 'triangle', 0.075, 0.13);
    this.tone(240, 0.22, 'sine', 0.07, 0.22);
  },
  diceRoll() {
    this.diceClatter();
  },
  shipBell() {
    this.tone(880, 0.24, 'triangle', 0.085, 0);
    this.tone(1318.5, 0.32, 'sine', 0.065, 0.08);
  },
  auctionGavel() {
    this.gavelBid();
  },
  stockBell() {
    this.tone(1046.5, 0.16, 'triangle', 0.08, 0);
    this.tone(1568, 0.22, 'sine', 0.07, 0.05);
  },
  sharkBite() {
    this.tone(110, 0.18, 'sawtooth', 0.08, 0);
    this.tone(116.5, 0.22, 'sawtooth', 0.085, 0.16);
    this.tone(73.4, 0.35, 'triangle', 0.12, 0.3);
  },
  meeplePlace() {
    this.woodThock();
  },
  hammerBuild() {
    this.tone(180, 0.07, 'square', 0.065, 0);
    this.tone(220, 0.08, 'triangle', 0.08, 0.09);
    this.tone(523.25, 0.16, 'sine', 0.07, 0.16);
  },
  prisonClang() {
    this.arrestClang();
  },
  cathedralBell() {
    this.tone(587.33, 0.35, 'sine', 0.09, 0);
    this.tone(880, 0.42, 'triangle', 0.07, 0.1);
    this.tone(1174.66, 0.5, 'sine', 0.06, 0.18);
  },
  taxSteal() {
    this.coin();
    this.tone(220, 0.18, 'triangle', 0.07, 0.09);
  },

  // --- NEW ACTION-TAILORED SFX ---
  cardFlip() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.065);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1850, t0);
    bp.Q.setValueAtTime(1.6, t0);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.065);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(t0);
    this.tone(620, 0.045, 'triangle', 0.04, 0.005);
  },
  gavelBid() {
    this.tone(185, 0.09, 'triangle', 0.12, 0);
    this.tone(120, 0.07, 'sine', 0.08, 0.01);
    this.tone(320, 0.065, 'triangle', 0.07, 0.07);
    this.tone(920, 0.09, 'sine', 0.035, 0.08);
  },
  cashRegister() {
    this.tone(1046.5, 0.12, 'triangle', 0.085, 0);
    this.tone(1567.98, 0.18, 'sine', 0.08, 0.045);
    this.tone(2093, 0.28, 'sine', 0.07, 0.09);
  },
  tradeBell() {
    this.tone(783.99, 0.16, 'sine', 0.07, 0);
    this.tone(1046.5, 0.24, 'triangle', 0.065, 0.075);
  },
  dealHandshake() {
    this.tone(440, 0.14, 'triangle', 0.075, 0);
    this.tone(554.37, 0.16, 'triangle', 0.075, 0.06);
    this.tone(659.25, 0.26, 'sine', 0.085, 0.12);
  },
  softDeny() {
    this.tone(310, 0.12, 'triangle', 0.06, 0);
    this.tone(235, 0.16, 'sine', 0.055, 0.08);
  },
  woodThock() {
    this.tone(215, 0.06, 'triangle', 0.11, 0);
    this.tone(110, 0.08, 'sine', 0.08, 0.01);
    this.tone(370, 0.05, 'sine', 0.05, 0.025);
  },
  trainChug() {
    this.woodThock();
    this.tone(293.66, 0.1, 'triangle', 0.05, 0.07);
    this.tone(440, 0.14, 'sine', 0.055, 0.13);
    this.tone(587.33, 0.18, 'triangle', 0.05, 0.19);
  },
  gemClink() {
    this.tone(1760, 0.12, 'sine', 0.06, 0);
    this.tone(2637, 0.18, 'sine', 0.05, 0.035);
    this.tone(3520, 0.2, 'triangle', 0.03, 0.07);
  },
  plantPop() {
    this.tone(280, 0.07, 'sine', 0.075, 0);
    this.tone(520, 0.11, 'triangle', 0.06, 0.035);
  },
  harvestChime() {
    this.tone(523.25, 0.14, 'triangle', 0.07, 0);
    this.tone(659.25, 0.16, 'triangle', 0.07, 0.06);
    this.tone(783.99, 0.18, 'sine', 0.075, 0.12);
    this.tone(1046.5, 0.28, 'sine', 0.08, 0.18);
  },
  boomAlert() {
    this.tone(392, 0.12, 'triangle', 0.075, 0);
    this.tone(523.25, 0.14, 'triangle', 0.08, 0.06);
    this.tone(659.25, 0.16, 'triangle', 0.085, 0.12);
    this.tone(1046.5, 0.3, 'sine', 0.095, 0.18);
  },
  bustDrop() {
    this.tone(440, 0.14, 'sawtooth', 0.055, 0);
    this.tone(311, 0.16, 'sawtooth', 0.055, 0.09);
    this.tone(185, 0.28, 'triangle', 0.09, 0.18);
  },
  arrestClang() {
    this.tone(320, 0.12, 'sawtooth', 0.055, 0);
    this.tone(155, 0.22, 'triangle', 0.1, 0.06);
  },
  passSoft() {
    this.tone(340, 0.1, 'sine', 0.045, 0);
    this.tone(290, 0.12, 'sine', 0.04, 0.06);
  },
  diceClatter() {
    const offsets = [0, 0.065, 0.135, 0.22, 0.32, 0.44];
    offsets.forEach((off, idx) => {
      const pitch = 0.85 + Math.random() * 0.38 - idx * 0.03;
      this.tileClack(Math.max(0.65, pitch), off);
    });
  },
  suspenseRoll() {
    this.diceClatter();
    this.suspenseDrum();
    // Rising crystalline shimmer during slow-mo suspense
    this.tone(440, 0.45, 'sine', 0.035, 0.55);
    this.tone(554.37, 0.45, 'sine', 0.04, 0.82);
    this.tone(659.25, 0.5, 'triangle', 0.045, 1.08);
  },
  rareHit() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((f, i) => {
      this.tone(f, 0.32 + i * 0.04, i >= 3 ? 'sine' : 'triangle', 0.08, i * 0.055);
    });
  },
  dramaticSting() {
    this.tone(110, 0.45, 'sawtooth', 0.075, 0);
    this.tone(116.54, 0.48, 'sawtooth', 0.075, 0.04);
    this.tone(73.42, 0.58, 'triangle', 0.12, 0.08);
    this.tone(233.08, 0.42, 'triangle', 0.06, 0.14);
  },

  playForAction(gameType, action, snapshot = null) {
    const t = action?.type || '';
    if (!t) return this.click();
    if (t === 'next_round' || t === 'next_year' || t === 'start') return this.fanfare();
    if (t === 'pass' || t === 'pass_bid' || t === 'skip_place_tile' || t === 'end_turn' || t === 'skip_second_draw' || t === 'finish_planting' || t === 'end_trading' || t === 'end_year_ready') {
      return this.passSoft();
    }
    if (t === 'roll_dice') return this.diceClatter();
    if (t === 'propose_trade') return this.tradeBell();
    if (t === 'respond_trade') return action.accept ? this.dealHandshake() : this.softDeny();
    if (t === 'cancel_trade') return this.softDeny();

    switch (gameType) {
      case 'stockpile':
        if (t === 'place_supply') return this.cardFlip();
        if (t === 'place_bid') return this.gavelBid();
        if (t === 'play_action_card') return this.boomAlert();
        if (t === 'sell_stocks') return this.cashRegister();
        break;
      case 'acquire':
        if (t === 'place_tile') return this.woodThock();
        if (t === 'found_chain') return this.bonusChime(2);
        if (t === 'choose_merger_survivor' || t === 'choose_merger_order') return this.dramaChord();
        if (t === 'resolve_merger_stock') return this.cashRegister();
        if (t === 'buy_stocks') return action.declareEnd ? this.fanfare() : this.stockBell();
        break;
      case 'chinatown':
        if (t === 'choose_lots') return this.cardFlip();
        if (t === 'place_shop') return this.hammerBuild();
        break;
      case 'bohnanza':
        if (t === 'plant_from_hand' || t === 'plant_queued') return this.plantPop();
        if (t === 'harvest_field') return this.harvestChime();
        if (t === 'buy_third_field') return this.hammerBuild();
        break;
      case 'ttr':
        if (t === 'claim_route') return this.trainChug();
        if (t === 'draw_train_card' || t === 'draw_tickets' || t === 'keep_tickets') return this.cardFlip();
        break;
      case 'splendor':
        if (t === 'take_tokens' || t === 'return_tokens') return this.gemClink();
        if (t === 'buy_card') return this.bonusChime(1);
        if (t === 'reserve_card') return this.cardFlip();
        break;
      case 'seasalt':
        if (t === 'call_stop' || t === 'call_last_chance') return this.dramaChord();
        if (t === 'play_duo' || t === 'play_trio') return this.bonusChime(1);
        return this.cardFlip();
      case 'scout':
        if (t === 'show') return this.bonusChime(2);
        if (t === 'scout' || t === 'scout_and_show') return this.cardFlip();
        return this.click();
      case 'sixnimmt':
        if (t === 'choose_row') return this.bustDrop();
        return this.cardFlip();
      case 'azul':
        if (t === 'take_tiles') return this.tileSlide(2);
        if (t === 'place_tile' || t === 'bonus_pick') return this.tilePlace();
        break;
      case 'loveletter':
        return this.cardFlip();
      case 'manila':
        if (t === 'bid') return this.gavelBid();
        if (t === 'place_worker') return this.woodThock();
        if (t === 'buy_share' || t === 'mortgage_share' || t === 'redeem_share') return this.coin();
        if (t === 'navigate') return this.shipBell();
        break;
      case 'shark':
        if (t === 'place_building') return this.hammerBuild();
        if (t === 'buy_share' || t === 'sell_share') return this.stockBell();
        break;
      case 'architects':
        if (t === 'place_worker') return this.meeplePlace();
        if (t === 'build_building' || t === 'contribute_cathedral') return this.cathedralBell();
        if (t === 'capture' || t === 'imprison') return this.arrestClang();
        break;
      case 'viticulture':
        if (t === 'place_worker') return this.meeplePlace();
        if (t === 'harvest' || t === 'make_wine') return this.plantPop();
        if (t === 'fill_order') return this.bonusChime(2);
        break;
      default:
        break;
    }
    return this.coin();
  },
};

// ============================================================
// GENTLE PROCEDURAL AMBIENT BGM SYNTHESIZER (16 THEMES)
// ============================================================
const BGM_THEMES = {
  lobby: { nameTh: 'ล็อบบี้', bpm: 78, wave: 'sine', gain: 0.036, filter: 980, notes: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 392.0] },
  viticulture: { nameTh: 'ทัสคานี (วอลทซ์)', bpm: 74, wave: 'triangle', gain: 0.032, filter: 920, notes: [293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 329.63, 440.0] },
  azul: { nameTh: 'คาลิมบามัวร์', bpm: 84, wave: 'sine', gain: 0.034, filter: 1200, notes: [329.63, 440.0, 493.88, 659.25, 493.88, 392.0, 440.0, 329.63] },
  loveletter: { nameTh: 'บาโรกในวัง', bpm: 82, wave: 'triangle', gain: 0.026, filter: 1100, notes: [392.0, 493.88, 587.33, 493.88, 440.0, 523.25, 493.88, 392.0] },
  manila: { nameTh: 'มาริมบาท่าเรือ', bpm: 92, wave: 'sine', gain: 0.036, filter: 1050, notes: [261.63, 329.63, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66] },
  shark: { nameTh: 'แจ๊สเลานจ์', bpm: 76, wave: 'sine', gain: 0.034, filter: 820, notes: [220.0, 261.63, 311.13, 392.0, 293.66, 349.23, 329.63, 246.94] },
  architects: { nameTh: 'พิณยุคกลาง', bpm: 72, wave: 'triangle', gain: 0.028, filter: 900, notes: [220.0, 329.63, 440.0, 329.63, 261.63, 392.0, 329.63, 220.0] },
  seasalt: { nameTh: 'สายลมทะเล', bpm: 68, wave: 'sine', gain: 0.034, filter: 1150, notes: [329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 349.23, 440.0] },
  ttr: { nameTh: 'โฟล์ครถไฟ', bpm: 96, wave: 'triangle', gain: 0.028, filter: 1050, notes: [293.66, 440.0, 369.99, 440.0, 329.63, 440.0, 392.0, 493.88] },
  splendor: { nameTh: 'เซลเลสตาอัญมณี', bpm: 76, wave: 'sine', gain: 0.03, filter: 1350, notes: [523.25, 659.25, 783.99, 659.25, 587.33, 739.99, 659.25, 493.88] },
  scout: { nameTh: 'กล่องดนตรีละครสัตว์', bpm: 98, wave: 'sine', gain: 0.026, filter: 1200, notes: [392.0, 493.88, 523.25, 587.33, 523.25, 440.0, 493.88, 392.0] },
  sixnimmt: { nameTh: 'พิซซิคาโตขี้เล่น', bpm: 94, wave: 'triangle', gain: 0.026, filter: 1000, notes: [261.63, 392.0, 329.63, 392.0, 293.66, 392.0, 349.23, 440.0] },
  stockpile: { nameTh: 'วอลล์สตรีทชิลล์', bpm: 86, wave: 'sine', gain: 0.034, filter: 920, notes: [246.94, 293.66, 369.99, 440.0, 369.99, 329.63, 293.66, 220.0] },
  acquire: { nameTh: 'บอสซาโนวา 60s', bpm: 88, wave: 'sine', gain: 0.032, filter: 960, notes: [261.63, 329.63, 392.0, 493.88, 440.0, 349.23, 329.63, 293.66] },
  chinatown: { nameTh: 'กู่เจิงเยาวราช', bpm: 78, wave: 'triangle', gain: 0.028, filter: 1120, notes: [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63] },
  bohnanza: { nameTh: 'อูคูเลเล่ไร่ถั่ว', bpm: 90, wave: 'sine', gain: 0.034, filter: 1180, notes: [349.23, 440.0, 523.25, 440.0, 392.0, 493.88, 523.25, 392.0] },
};

const savedBgm = (() => {
  try {
    return localStorage.getItem('boardgame_bgm_enabled') !== '0';
  } catch {
    return true;
  }
})();

let bgmEnabled = savedBgm;
let bgmTheme = 'lobby';
let bgmTimer = null;
let bgmStep = 0;
let bgmBus = null;
let bgmFilter = null;
let bgmStarted = false;

function ensureBgmBus() {
  const ctx = ensureAudioCtx(true);
  if (!ctx) return null;
  if (!bgmBus) {
    bgmFilter = ctx.createBiquadFilter();
    bgmFilter.type = 'lowpass';
    bgmFilter.frequency.setValueAtTime(1000, ctx.currentTime);
    bgmBus = ctx.createGain();
    bgmBus.gain.setValueAtTime(0.0001, ctx.currentTime);
    bgmFilter.connect(bgmBus).connect(ctx.destination);
  }
  return ctx;
}

function stopBgmLoop() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
}

function startBgmLoop() {
  stopBgmLoop();
  if (!bgmEnabled || !bgmStarted) return;
  const ctx = ensureBgmBus();
  if (!ctx || !bgmBus) return;
  const theme = BGM_THEMES[bgmTheme] || BGM_THEMES.lobby;
  bgmFilter.frequency.setTargetAtTime(theme.filter, ctx.currentTime, 0.3);
  bgmBus.gain.setTargetAtTime(theme.gain, ctx.currentTime, 0.45);
  const stepMs = Math.round((60 / theme.bpm) * 1000);
  const playNote = () => {
    if (!bgmEnabled || !bgmBus) return;
    const freq = theme.notes[bgmStep % theme.notes.length];
    bgmStep += 1;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = theme.wave;
    osc.frequency.setValueAtTime(freq, t0);
    const dur = Math.min(1.6, (stepMs / 1000) * 1.65);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.9, t0 + 0.045);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(bgmFilter);
    osc.start(t0);
    osc.stop(t0 + dur + 0.04);
    // Soft harmonic root pedal every 4 beats
    if ((bgmStep - 1) % 4 === 0) {
      const bass = ctx.createOscillator();
      const bg = ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(freq / 2, t0);
      bg.gain.setValueAtTime(0.0001, t0);
      bg.gain.exponentialRampToValueAtTime(0.55, t0 + 0.12);
      bg.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 1.8);
      bass.connect(bg).connect(bgmFilter);
      bass.start(t0);
      bass.stop(t0 + dur * 1.9);
    }
  };
  playNote();
  bgmTimer = setInterval(playNote, stepMs);
}

export const BGM = {
  unlock() {
    bgmStarted = true;
    if (bgmEnabled && !bgmTimer) startBgmLoop();
  },
  isEnabled() {
    return bgmEnabled;
  },
  getTheme() {
    return bgmTheme;
  },
  getThemeNameTh(key = bgmTheme) {
    return (BGM_THEMES[key] || BGM_THEMES.lobby).nameTh;
  },
  setTheme(themeKey) {
    const next = BGM_THEMES[themeKey] ? themeKey : 'lobby';
    if (next === bgmTheme && bgmTimer) return;
    bgmTheme = next;
    bgmStep = 0;
    if (bgmEnabled && bgmStarted) startBgmLoop();
  },
  setEnabled(v) {
    bgmEnabled = Boolean(v);
    try {
      localStorage.setItem('boardgame_bgm_enabled', bgmEnabled ? '1' : '0');
    } catch {}
    if (!bgmEnabled) {
      if (bgmBus && sharedCtx) {
        bgmBus.gain.setTargetAtTime(0.0001, sharedCtx.currentTime, 0.2);
      }
      stopBgmLoop();
    } else {
      bgmStarted = true;
      startBgmLoop();
    }
  },
  toggle() {
    this.setEnabled(!bgmEnabled);
    return bgmEnabled;
  },
};
