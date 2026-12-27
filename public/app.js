import { renderAzulGame, resetAzulUiState, showAzulRulesModal } from './azul-ui.js';
import { renderLoveLetterGame, resetLoveLetterUiState, showLoveLetterRulesModal } from './loveletter-ui.js';
import { renderManilaGame, resetManilaUiState } from './manila-ui.js';
import { renderSharkGame, resetSharkUiState } from './shark-ui.js';
import { renderArchitectsGame, resetArchitectsUiState } from './architects-ui.js';
import { renderSeaSaltGame, resetSeaSaltUiState } from './seasalt-ui.js';
import { renderTtrGame, resetTtrUiState } from './ttr-ui.js';
import { renderSplendorGame, resetSplendorUiState } from './splendor-ui.js';
import { renderScoutGame, resetScoutUiState } from './scout-ui.js';
import { renderSixNimmtGame, resetSixNimmtUiState } from './sixnimmt-ui.js';
import { renderStockpileGame, resetStockpileUiState } from './stockpile-ui.js';
import { renderAcquireGame, resetAcquireUiState } from './acquire-ui.js';
import { renderChinatownGame, resetChinatownUiState } from './chinatown-ui.js';
import { renderBohnanzaGame, resetBohnanzaUiState } from './bohnanza-ui.js';
import { SFX, BGM } from './audio.js';
import {
  bindLangSwitchers,
  getLang,
  isZh,
  localizeCard,
  localizeConfig,
  localizeSubtree,
  localizeText,
  onLangChange,
  renderLangSwitcherHtml,
  t,
  toggleLang,
} from './i18n.js';
import {
  isPracticeCoachEnabled,
  openGameGuideModal,
  refreshOpenGuideModal,
  renderCoachBarHtml,
  setPracticeCoachEnabled,
} from './tutorial.js';

let RAW_CONFIG = null;
let CONFIG = null;
let AUTH = loadAuth();
let GUEST_ID = getOrCreateGuestId();
let SESSION = loadSession();
let ACCOUNT_OVERVIEW = { user: null, isAdmin: false, activeRooms: [], saves: [] };
let RAW_SNAPSHOT = null;
let SNAPSHOT = null;
let SNAPSHOT_TIMER_RECEIVED_AT = Date.now();
let EVENT_SOURCE = null;
let POLL_TIMER = null;
let PUBLIC_ROOMS_TIMER = null;
let RECONNECT_TIMER = null;
let POLL_IN_FLIGHT = false;
let LAST_ROOM_VERSION = null;
let ACTION_IN_FLIGHT = false;
let SYNC_GENERATION = 0;
let IS_UNLOADING = false;
let GIS_INITIALIZED = false;
const savedGameType = (() => {
  try {
    return localStorage.getItem('boardgame_selected_game');
  } catch {
    return null;
  }
})();
const NON_VITI_GAME_TYPES = [
  'azul', 'loveletter', 'manila', 'shark', 'architects', 'seasalt', 'ttr',
  'splendor', 'scout', 'sixnimmt', 'stockpile', 'acquire', 'chinatown', 'bohnanza',
];
const ALL_GAME_TYPES = ['viticulture', ...NON_VITI_GAME_TYPES];
const ALL_GAME_VIEW_IDS = [
  'game-view', 'azul-game-view', 'loveletter-game-view', 'manila-game-view', 'shark-game-view',
  'architects-game-view', 'seasalt-game-view', 'ttr-game-view', 'splendor-game-view', 'scout-game-view',
  'sixnimmt-game-view', 'stockpile-game-view', 'acquire-game-view', 'chinatown-game-view', 'bohnanza-game-view',
];
const GAME_UI_RESETS = [
  resetAzulUiState, resetLoveLetterUiState, resetManilaUiState, resetSharkUiState, resetArchitectsUiState,
  resetSeaSaltUiState, resetTtrUiState, resetSplendorUiState, resetScoutUiState, resetSixNimmtUiState,
  resetStockpileUiState, resetAcquireUiState, resetChinatownUiState, resetBohnanzaUiState,
];
const GAME_RENDERERS = {
  azul: { render: renderAzulGame, localize: true },
  loveletter: { render: renderLoveLetterGame, localize: true },
  manila: { render: renderManilaGame },
  shark: { render: renderSharkGame },
  architects: { render: renderArchitectsGame },
  seasalt: { render: renderSeaSaltGame },
  ttr: { render: renderTtrGame },
  splendor: { render: renderSplendorGame },
  scout: { render: renderScoutGame },
  sixnimmt: { render: renderSixNimmtGame },
  stockpile: { render: renderStockpileGame },
  acquire: { render: renderAcquireGame },
  chinatown: { render: renderChinatownGame },
  bohnanza: { render: renderBohnanzaGame },
};

function hideAllGameViews() {
  for (const vid of ALL_GAME_VIEW_IDS) $(vid)?.classList.add('hidden');
}

function resetAllGameUiStates() {
  for (const fn of GAME_UI_RESETS) fn();
}

function buildSaveTitle(snap) {
  const g = snap?.game || {};
  const c = snap?.code || '';
  switch (snap?.gameType) {
    case 'azul': return `Azul รอบที่ ${g.round} — ห้อง ${c}`;
    case 'loveletter': return `Love Letter รอบที่ ${g.round} — ห้อง ${c}`;
    case 'manila': return `Manila เที่ยวที่ ${g.voyage} — ห้อง ${c}`;
    case 'shark': return `Shark รอบที่ ${g.round} — ห้อง ${c}`;
    case 'architects': return `Architects ตาที่ ${g.turnNumber} — ห้อง ${c}`;
    case 'seasalt': return `Sea Salt รอบที่ ${g.round} — ห้อง ${c}`;
    case 'ttr': return `Ticket to Ride ตาที่ ${g.turnNumber} — ห้อง ${c}`;
    case 'splendor': return `Splendor รอบที่ ${g.round} — ห้อง ${c}`;
    case 'scout': return `SCOUT รอบที่ ${g.round} — ห้อง ${c}`;
    case 'sixnimmt': return `6 Nimmt รอบที่ ${g.round} — ห้อง ${c}`;
    case 'stockpile': return `Stockpile รอบที่ ${g.round} — ห้อง ${c}`;
    case 'acquire': return `Acquire ตาที่ ${g.turnNumber} — ห้อง ${c}`;
    case 'chinatown': return `Chinatown ปีที่ ${g.year} — ห้อง ${c}`;
    case 'bohnanza': return `Bohnanza ตาที่ ${g.turnNumber} — ห้อง ${c}`;
    default: return `ปีที่ ${g.year} — ${phaseLabel(g.phase)} (${c})`;
  }
}

let selectedGameType = NON_VITI_GAME_TYPES.includes(savedGameType) ? savedGameType : 'viticulture';
const savedLLMode = (() => {
  try {
    return localStorage.getItem('boardgame_ll_mode');
  } catch {
    return null;
  }
})();
let selectedLoveLetterMode = savedLLMode === 'long' || savedLLMode === 'classic' ? savedLLMode : 'short';
const savedAzulBotDiff = (() => {
  try {
    return localStorage.getItem('boardgame_azul_bot_difficulty');
  } catch {
    return null;
  }
})();
let selectedAzulBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedAzulBotDiff) ? savedAzulBotDiff : 'hard';
const savedManilaBotDiff = (() => {
  try {
    return localStorage.getItem('boardgame_manila_bot_difficulty');
  } catch {
    return null;
  }
})();
let selectedManilaBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedManilaBotDiff) ? savedManilaBotDiff : 'hard';
const savedSharkBotDiff = (() => {
  try {
    return localStorage.getItem('boardgame_shark_bot_difficulty');
  } catch {
    return null;
  }
})();
let selectedSharkBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedSharkBotDiff) ? savedSharkBotDiff : 'hard';
const savedSharkMode = (() => {
  try {
    return localStorage.getItem('boardgame_shark_mode');
  } catch {
    return null;
  }
})();
let selectedSharkMode = savedSharkMode === 'classic' ? 'classic' : 'modern';
const savedArchSide = (() => {
  try {
    return localStorage.getItem('boardgame_arch_side');
  } catch {
    return null;
  }
})();
let selectedArchBoardSide = savedArchSide === 'B' ? 'B' : 'A';
const savedArchBga = (() => {
  try {
    return localStorage.getItem('boardgame_arch_bga') === '1';
  } catch {
    return false;
  }
})();
let selectedArchBgaTweaks = savedArchBga;
const savedArchBotDiff = (() => {
  try {
    return localStorage.getItem('boardgame_arch_bot_difficulty');
  } catch {
    return null;
  }
})();
let selectedArchBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedArchBotDiff) ? savedArchBotDiff : 'hard';
const savedSspExtra = (() => {
  try {
    return localStorage.getItem('boardgame_ssp_extrasalt') !== '0';
  } catch {
    return true;
  }
})();
let selectedSeaSaltExtraSalt = savedSspExtra;
const savedSspBotDiff = (() => {
  try {
    return localStorage.getItem('boardgame_ssp_bot_difficulty');
  } catch {
    return null;
  }
})();
let selectedSeaSaltBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedSspBotDiff) ? savedSspBotDiff : 'hard';
const savedTtrBotDiff = (() => {
  try {
    return localStorage.getItem('boardgame_ttr_bot_difficulty');
  } catch {
    return null;
  }
})();
let selectedTtrBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedTtrBotDiff) ? savedTtrBotDiff : 'hard';
const savedSplBotDiff = (() => {
  try {
    return localStorage.getItem('boardgame_spl_bot_difficulty');
  } catch {
    return null;
  }
})();
let selectedSplBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedSplBotDiff) ? savedSplBotDiff : 'hard';
const savedScBotDiff = (() => {
  try {
    return localStorage.getItem('boardgame_sc_bot_difficulty');
  } catch {
    return null;
  }
})();
let selectedScoutBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedScBotDiff) ? savedScBotDiff : 'hard';
const savedSnBotDiff = (() => {
  try {
    return localStorage.getItem('boardgame_sn_bot_difficulty');
  } catch {
    return null;
  }
})();
let selectedSixNimmtBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedSnBotDiff) ? savedSnBotDiff : 'hard';
const savedSpBotDiff = (() => { try { return localStorage.getItem('boardgame_sp_bot_difficulty'); } catch { return null; } })();
let selectedStockpileBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedSpBotDiff) ? savedSpBotDiff : 'hard';
const savedSpInvestors = (() => { try { return localStorage.getItem('boardgame_sp_investors') !== '0'; } catch { return true; } })();
let selectedStockpileInvestors = savedSpInvestors;
const savedAqBotDiff = (() => { try { return localStorage.getItem('boardgame_aq_bot_difficulty'); } catch { return null; } })();
let selectedAcquireBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedAqBotDiff) ? savedAqBotDiff : 'hard';
const savedCtBotDiff = (() => { try { return localStorage.getItem('boardgame_ct_bot_difficulty'); } catch { return null; } })();
let selectedChinatownBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedCtBotDiff) ? savedCtBotDiff : 'hard';
const savedBhBotDiff = (() => { try { return localStorage.getItem('boardgame_bh_bot_difficulty'); } catch { return null; } })();
let selectedBohnanzaBotDifficulty = ['easy', 'normal', 'hard', 'master'].includes(savedBhBotDiff) ? savedBhBotDiff : 'hard';
let roomFilterGame = 'all';
let openGameMenuFn = null;

window.addEventListener('beforeunload', () => {
  IS_UNLOADING = true;
});

let selectedColor = 'red';
let selectedWorkerType = 'regular';
let heldWorkerType = null;
let dragState = null;
let inspectedPlayerId = null;
let activeHandTab = 'all';
let feedLogMode = 'all';
let handCollapsed = window.matchMedia('(max-height: 540px), (max-width: 820px)').matches;
let lastDrawSeq = 0;
let modalOpen = false;
let modalLockKey = null;
let modalSeq = 0;
let modalOnClose = null;
let dismissedGameOverKey = null;
let lastPhaseKey = null;
let wasMyTurn = false;
let soundEnabled = true;
let prevHandCardIds = null;
let newCardIds = new Set();
let lastTrackedYear = null;
let introActive = false;
let introTimer = null;
let introSubTimer = null;
let introStepIndex = 0;
let introReplayMode = false;
let introPaused = false;
const prevPlayerStats = new Map();

const $ = (id) => document.getElementById(id);

function updateFloatingBgmBtn() {
  const btn = $('floating-bgm-btn');
  if (!btn) return;
  const on = BGM.isEnabled();
  btn.classList.toggle('is-muted', !on);
  btn.title = on ? `เพลงประกอบ: ${BGM.getThemeNameTh()} (แตะเพื่อปิด)` : 'เพลงประกอบปิดอยู่ (แตะเพื่อเปิด)';
  btn.textContent = on ? '🎵' : '🔇';
}

window.addEventListener('pointerdown', () => { SFX.ensure(); BGM.unlock(); updateFloatingBgmBtn(); }, { once: true });
window.addEventListener('keydown', () => { SFX.ensure(); BGM.unlock(); updateFloatingBgmBtn(); }, { once: true });

function getOrCreateGuestId() {
  try {
    let id = localStorage.getItem('viticulture_guest_id');
    if (!id || !/^[a-zA-Z0-9_-]{8,64}$/.test(id)) {
      const bytes = new Uint8Array(12);
      crypto.getRandomValues(bytes);
      id = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      localStorage.setItem('viticulture_guest_id', id);
    }
    return id;
  } catch {
    return `tmp_${Math.random().toString(36).slice(2, 14)}`;
  }
}

function loadAuth() {
  try {
    return JSON.parse(localStorage.getItem('viticulture_auth') || 'null');
  } catch {
    return null;
  }
}

function saveAuth(data) {
  AUTH = data;
  try {
    if (data) localStorage.setItem('viticulture_auth', JSON.stringify(data));
    else localStorage.removeItem('viticulture_auth');
  } catch {
    // Ignore storage quota errors
  }
}

function loadSession() {
  try {
    const raw = localStorage.getItem('viticulture_session') || sessionStorage.getItem('viticulture_session');
    if (raw && !localStorage.getItem('viticulture_session')) {
      localStorage.setItem('viticulture_session', raw);
    }
    return JSON.parse(raw || 'null');
  } catch {
    return null;
  }
}

function saveSession(data) {
  SESSION = data;
  try {
    if (data) localStorage.setItem('viticulture_session', JSON.stringify(data));
    else {
      localStorage.removeItem('viticulture_session');
      sessionStorage.removeItem('viticulture_session');
    }
  } catch {
    // Ignore storage errors
  }
}

function showToast(msg, isError = false) {
  const el = $('toast');
  el.textContent = localizeText(String(msg || ''));
  el.classList.toggle('error', isError);
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 3200);
}

function authHeaders() {
  const headers = { 'X-Guest-Id': GUEST_ID };
  if (AUTH?.authToken) headers['X-Auth-Token'] = AUTH.authToken;
  if (SESSION?.token) headers.Authorization = `Bearer ${SESSION.token}`;
  return headers;
}

async function api(path, body = null, method = null) {
  const resolvedMethod = method || (body ? 'POST' : 'GET');
  const opts = { method: resolvedMethod, headers: authHeaders(), cache: 'no-store' };
  if (body) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(path, opts);
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error || 'เกิดข้อผิดพลาด'), { status: res.status, data });
  return data;
}

function colorInfo(colorId) {
  return CONFIG.PLAYER_COLORS.find((c) => c.id === colorId) || CONFIG.PLAYER_COLORS[0];
}

function isSpectatorViewer() {
  return Boolean(SNAPSHOT && SNAPSHOT.viewerRole === 'spectator');
}

function getSelf(game) {
  return game.players.find((p) => p.id === SNAPSHOT.viewerId);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// --- UNIFIED VISUAL ICON HELPERS ---

function wineColorTh(c) {
  return { red: 'ไวน์แดง', white: 'ไวน์ขาว', blush: 'ไวน์โรเซ่', sparkling: 'สปาร์กลิง' }[c] || c;
}

function wineIcon(color, valText = '') {
  const glyph = { red: '🍷', white: '🥂', blush: '🌸', sparkling: '✨' }[color] || '🍷';
  const label = valText !== '' ? ` ${escapeHtml(valText)}` : ` ${wineColorTh(color)}`;
  return `<span class="ico-wine ${escapeHtml(color)}" title="${wineColorTh(color)}">${glyph}${label}</span>`;
}

function grapeIcon(color, valText = '') {
  const glyph = color === 'red' ? '🍇' : '🟢';
  const text = valText !== '' ? `${color === 'red' ? 'แดง' : 'ขาว'} ${escapeHtml(valText)}` : (color === 'red' ? 'องุ่นแดง' : 'องุ่นขาว');
  return `<span class="ico-grape ${escapeHtml(color)}">${glyph} ${text}</span>`;
}

function liraIcon(amount) {
  return `<span class="ico-lira" title="${amount} ลีรา">₤${escapeHtml(amount)}</span>`;
}

function vpIcon(amount) {
  return `<span class="ico-vp" title="${amount} คะแนนเกียรติยศ">${escapeHtml(amount)} VP</span>`;
}

function residualIcon(amount) {
  return `<span class="ico-res" title="รายได้ต่อเนื่องปีละ ${amount} ลีรา">🍾+${escapeHtml(amount)}₤</span>`;
}

function cardIcon(deckKey, countText = '', showName = false) {
  const meta = {
    vine: { em: '🌱', name: 'ต้นองุ่น', title: 'การ์ดต้นองุ่น (เขียว)' },
    summerVisitor: { em: '☀️', name: 'ร้อน', title: 'ผู้มาเยือนฤดูร้อน (เหลือง)' },
    order: { em: '📜', name: 'ออเดอร์', title: 'ใบสั่งซื้อไวน์ (ม่วง)' },
    winterVisitor: { em: '❄️', name: 'หนาว', title: 'ผู้มาเยือนฤดูหนาว (น้ำเงิน)' },
  }[deckKey] || { em: '🃏', name: '', title: '' };
  const label = showName ? `${meta.name}${countText !== '' ? ` ${escapeHtml(countText)}` : ''}` : escapeHtml(countText);
  return `<span class="ico-card ${escapeHtml(deckKey)}" title="${meta.title}">${meta.em}${label ? ` ${label}` : ''}</span>`;
}

const STRUCTURE_EMOJI = {
  trellis: '🪜',
  irrigation: '💧',
  yoke: '🐂',
  medium_cellar: '🏚️',
  large_cellar: '🏰',
  cottage: '🏡',
  windmill: '🌬️',
  tasting_room: '🍷🏛️',
};

function structureIcon(sid, withName = true) {
  const def = CONFIG?.STRUCTURES?.[sid];
  const em = STRUCTURE_EMOJI[sid] || '🏛️';
  return `<span class="ico-struct" title="${escapeHtml(def?.desc || '')}">${em}${withName ? ` ${escapeHtml(def?.name || sid)}` : ''}</span>`;
}

function formatOrderReqsHtml(order) {
  return order.wines.map((w) => wineIcon(w.color, `≥${w.minVal}`)).join(' ');
}

function formatVineSummaryHtml(v) {
  const parts = [];
  if (v.red) parts.push(grapeIcon('red', v.red));
  if (v.white) parts.push(grapeIcon('white', v.white));
  for (const r of v.requires) parts.push(structureIcon(r, true));
  return parts.join(' ');
}

function deriveVisitorIconsHtml(card) {
  const d = card.desc || '';
  const tags = [];
  if (d.includes('Lira') || d.includes('ลีรา')) tags.push(liraIcon('₤'));
  if (d.includes('VP')) tags.push(vpIcon('VP'));
  if (d.includes('องุ่น') && !d.includes('ปลูกองุ่น')) tags.push(grapeIcon('red', ''));
  if (d.includes('ปลูกองุ่น') || d.includes('การ์ดองุ่น')) tags.push(cardIcon('vine', '', true));
  if (d.includes('ออเดอร์')) tags.push(cardIcon('order', '', true));
  if (d.includes('ผู้มาเยือนร้อน') || d.includes('ผู้มาเยือนฤดูร้อน')) tags.push(cardIcon('summerVisitor', '', true));
  if (d.includes('ผู้มาเยือนหนาว') || d.includes('ผู้มาเยือนฤดูหนาว')) tags.push(cardIcon('winterVisitor', '', true));
  if (d.includes('ไวน์') || d.includes('ห้องบ่ม')) tags.push(wineIcon('red', ''));
  if (d.includes('สิ่งปลูกสร้าง')) tags.push(structureIcon('trellis', false));
  if (d.includes('คนงาน')) tags.push('<span class="ico-struct">👷 คนงาน</span>');
  return tags.join(' ');
}

function phaseLabel(phase) {
  return (
    {
      setup: 'เตรียมตัว (Mama & Papa)',
      spring: '🌸 ฤดูใบไม้ผลิ',
      summer: '☀️ ฤดูร้อน',
      autumn: '🍂 ฤดูใบไม้ร่วง',
      winter: '❄️ ฤดูหนาว',
      discard: '🃏 ทิ้งการ์ดสิ้นปี',
      draft: '💠 หยิบกระเบื้อง',
      place: '💠 วางกระเบื้อง',
      play: '💌 ลงการ์ด',
      round_end: '💌 สรุปรอบ',
      auction: '🔨 ประมูลเจ้าท่า',
      harbor_setup: '⛵ เจ้าท่าจัดเรือ',
      roll: '🎲 ทอยลูกเต๋า',
      navigator: '🧭 ต้นหนเรือ',
      pirate_board: '🏴‍☠️ โจรสลัดขึ้นเรือ',
      pirate_plunder: '🏴‍☠️ โจรสลัดปล้น',
      voyage_end: '💰 สรุปเที่ยวเรือ',
      trade_before: '💹 ซื้อขายหุ้น',
      initial_pick: '🎁 เลือกหุ้นฟรี',
      place_building: '🏗️ วางตึก',
      trade_after: '💹 ปิดตลาด',
      draft_buildings: '🃏 ดราฟต์การ์ด',
      draft_apprentices: '🔨 ดราฟต์ลูกมือ',
      playing: '⚒️ กำลังก่อสร้าง',
      final_round: '🔔 รอบสุดท้าย',
      gameover: '🏆 จบเกม',
    }[phase] || phase
  );
}

function phaseSplashInfo(phase) {
  return (
    {
      spring: { title: '🌸 ฤดูใบไม้ผลิ (Spring)', sub: 'เลือกแถวตารางตื่นนอน 1–7 เพื่อจัดลำดับและรับโบนัส' },
      summer: { title: '☀️ ฤดูร้อน (Summer)', sub: 'วางคนงานช่องสีเหลือง • ปลูกองุ่น สร้างสิ่งก่อสร้าง ทัวร์ไร่' },
      autumn: { title: '🍂 ฤดูใบไม้ร่วง (Autumn)', sub: 'จั่วการ์ดผู้มาเยือนฤดูร้อนหรือฤดูหนาว' },
      winter: { title: '❄️ ฤดูหนาว (Winter)', sub: 'วางคนงานช่องสีน้ำเงิน • เก็บเกี่ยว ทำไวน์ ส่งออเดอร์' },
      discard: { title: '⏳ สิ้นปี — ทิ้งการ์ดส่วนเกิน', sub: 'บ่มองุ่น/ไวน์ +1, รับรายได้ประจำปี, เหลือการ์ดไม่เกิน 7 ใบ' },
      gameover: { title: '🏆 จบเกม!', sub: 'สรุปผลคะแนนผู้ชนะแห่งทัสคานี' },
    }[phase] || null
  );
}

function getCellarMax(player) {
  if (player.structures.large_cellar) return 9;
  if (player.structures.medium_cellar) return 6;
  return 3;
}

function meepleSvg(fill, stroke, type = 'regular', size = 22) {
  const w = type === 'grande' ? Math.round(size * 1.18) : size;
  const h = type === 'grande' ? Math.round(size * 1.18) : size;
  const ring = type === 'grande' ? `<circle cx="16" cy="18" r="14" fill="none" stroke="#ffd86b" stroke-width="2" stroke-dasharray="3 2"/>` : '';
  const bodyFill = type === 'gray' ? '#8c949e' : fill;
  const rimStroke = type === 'gray' ? '#2c333b' : stroke;
  return `
    <svg width="${w}" height="${h}" viewBox="0 0 32 32" aria-hidden="true">
      ${ring}
      <ellipse cx="16" cy="9" rx="9" ry="2.6" fill="${bodyFill}" stroke="${rimStroke}" stroke-width="1.3"/>
      <circle cx="16" cy="7.2" r="4.3" fill="${bodyFill}" stroke="${rimStroke}" stroke-width="1.3"/>
      <path d="M9 13 C9 10.5 23 10.5 23 13 L25.5 27.5 C25.5 29 22 29.5 16 29.5 C10 29.5 6.5 29 6.5 27.5 Z"
        fill="${bodyFill}" stroke="${rimStroke}" stroke-width="1.5"/>
    </svg>
  `;
}

function deckBackPath(deckKey) {
  return {
    vine: '/assets/card-back-vine.jpg',
    summerVisitor: '/assets/card-back-summer.jpg',
    winterVisitor: '/assets/card-back-winter.jpg',
    order: '/assets/card-back-order.jpg',
  }[deckKey];
}

function cardArtPath(card) {
  if (card.type === 'vine') return card.red >= card.white ? '/assets/art-vine-red.jpg' : '/assets/art-vine-white.jpg';
  if (card.type === 'summerVisitor') {
    const num = Number(String(card?.id || '').replace(/\D+/g, ''));
    return num > 0 && num % 2 === 0 ? '/assets/art-visitor-summer-2.jpg' : '/assets/art-visitor-summer.jpg';
  }
  if (card.type === 'winterVisitor') return '/assets/art-visitor-winter.jpg';
  return '/assets/art-wine-order.jpg';
}

const MAMA_PORTRAIT_COUNT = 5;
const PAPA_PORTRAIT_COUNT = 6;

function resolvePortraitIndex(card, explicitIndex = null, maxCount = 6) {
  const idx = Number(explicitIndex || card?.artIndex);
  if (Number.isInteger(idx) && idx >= 1 && idx <= maxCount) return idx;
  const num = Number(String(card?.id || '').replace(/\D+/g, ''));
  return num > 0 ? ((num - 1) % maxCount) + 1 : 1;
}

function mamaArtPath(card, explicitIndex = null) {
  const idx = resolvePortraitIndex(card, explicitIndex, MAMA_PORTRAIT_COUNT);
  return idx === 1 ? '/assets/art-mama.jpg' : `/assets/art-mama-${idx}.jpg`;
}

function papaArtPath(card, explicitIndex = null) {
  const idx = resolvePortraitIndex(card, explicitIndex, PAPA_PORTRAIT_COUNT);
  return idx === 1 ? '/assets/art-papa.jpg' : `/assets/art-papa-${idx}.jpg`;
}

function closeModal() {
  const onClose = modalOnClose;
  modalOnClose = null;
  modalOpen = false;
  modalLockKey = null;
  $('modal-backdrop').classList.add('hidden');
  $('modal-body').innerHTML = '';
  $('modal-footer').innerHTML = '';
  if (onClose) onClose();
}

function openModal(title, renderFn, closable = true, onClose = null) {
  modalSeq += 1;
  modalOpen = true;
  modalOnClose = onClose;
  $('modal-title').textContent = localizeText(String(title || ''));
  $('modal-close').classList.toggle('hidden', !closable);
  const body = $('modal-body');
  const footer = $('modal-footer');
  body.classList.remove('tut-modal-body');
  body.innerHTML = '';
  footer.innerHTML = '';
  renderFn(body, footer);
  if (isZh()) localizeSubtree($('modal-box'), 'zh');
  $('modal-backdrop').classList.remove('hidden');
}

function stopRoomSync() {
  SYNC_GENERATION += 1;
  if (EVENT_SOURCE) {
    EVENT_SOURCE.close();
    EVENT_SOURCE = null;
  }
  if (POLL_TIMER) {
    clearInterval(POLL_TIMER);
    POLL_TIMER = null;
  }
  if (RECONNECT_TIMER) {
    clearTimeout(RECONNECT_TIMER);
    RECONNECT_TIMER = null;
  }
  POLL_IN_FLIGHT = false;
}

function localizeSnapshot(rawSnap, lang = getLang()) {
  if (!rawSnap || lang !== 'zh') return rawSnap;
  const g = rawSnap.game;
  if (!g || (rawSnap.gameType && rawSnap.gameType !== 'viticulture')) return rawSnap;
  const clone = structuredClone(rawSnap);
  const cg = clone.game;
  for (const p of cg.players || []) {
    if (p.mama) p.mama = localizeCard(p.mama, 'zh');
    if (p.papa) p.papa = localizeCard(p.papa, 'zh');
    if (p.hand && typeof p.hand === 'object') {
      for (const dk of ['vine', 'order', 'summerVisitor', 'winterVisitor']) {
        if (Array.isArray(p.hand[dk])) p.hand[dk] = p.hand[dk].map((c) => localizeCard(c, 'zh'));
      }
    }
    for (const f of p.fields || []) {
      if (Array.isArray(f.vines)) f.vines = f.vines.map((v) => localizeCard(v, 'zh'));
    }
  }
  if (cg.discards && typeof cg.discards === 'object') {
    for (const dk of Object.keys(cg.discards)) {
      if (Array.isArray(cg.discards[dk])) cg.discards[dk] = cg.discards[dk].map((c) => localizeCard(c, 'zh'));
    }
  }
  if (cg.pendingCaravan?.cards) {
    cg.pendingCaravan.cards = cg.pendingCaravan.cards.map((c) => localizeCard(c, 'zh'));
  }
  if (cg.pendingVisitor?.card) {
    cg.pendingVisitor.card = localizeCard(cg.pendingVisitor.card, 'zh');
  }
  return clone;
}

function formatThinkTime(ms) {
  const totalSec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad2 = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad2(mins)}:${pad2(secs)}` : `${mins}:${pad2(secs)}`;
}

function getPlayerThinkMs(snapshot, playerId, now = Date.now()) {
  const tt = snapshot?.turnTimers;
  if (!tt || !playerId) return 0;
  let ms = Math.max(0, Number(tt.totalsMs?.[playerId]) || 0);
  if (Array.isArray(tt.activeIds) && tt.activeIds.includes(playerId)) {
    ms += Math.max(0, now - SNAPSHOT_TIMER_RECEIVED_AT);
  }
  return ms;
}

function thinkTimerChipHtml(snapshot, playerId, { compact = false } = {}) {
  if (!snapshot?.turnTimers || !playerId) return '';
  const isActive = Array.isArray(snapshot.turnTimers.activeIds) && snapshot.turnTimers.activeIds.includes(playerId);
  const ms = getPlayerThinkMs(snapshot, playerId);
  const label = isZh() ? '累计思考时间（分:秒）' : 'เวลาคิดสะสมทั้งหมด (นาที:วินาที)';
  return `<span class="think-timer-chip ${compact ? 'is-compact' : ''} ${isActive ? 'is-ticking' : ''}" data-timer-player-id="${escapeHtml(playerId)}" data-no-i18n="1" title="${label}">⏱️ ${formatThinkTime(ms)}</span>`;
}

const TURN_IDLE_TICK_THRESHOLD_MS = 20000;
let turnAlertRoomKey = null;
let turnAlertWasMyTurn = false;
let turnAlertIdleSinceMs = null;
let turnAlertTickStep = 0;

function resetTurnAlertState() {
  turnAlertRoomKey = null;
  turnAlertWasMyTurn = false;
  turnAlertIdleSinceMs = null;
  turnAlertTickStep = 0;
  document.querySelectorAll('[data-timer-player-id].is-turn-urgent').forEach((el) => {
    el.classList.remove('is-turn-urgent');
  });
}

function resetTurnIdleClock() {
  if (!turnAlertWasMyTurn) return;
  turnAlertIdleSinceMs = Date.now();
  turnAlertTickStep = 0;
  document.querySelectorAll('[data-timer-player-id].is-turn-urgent').forEach((el) => {
    el.classList.remove('is-turn-urgent');
  });
}

function isViewerActiveTurn(snapshot) {
  return Boolean(
    snapshot?.started &&
      snapshot?.game &&
      snapshot.game.phase !== 'gameover' &&
      snapshot.viewerRole !== 'spectator' &&
      snapshot.viewerId &&
      Array.isArray(snapshot.turnTimers?.activeIds) &&
      snapshot.turnTimers.activeIds.includes(snapshot.viewerId)
  );
}

function syncUniversalTurnAlert(snapshot) {
  if (!snapshot?.started || !snapshot?.game || snapshot.game.phase === 'gameover') {
    resetTurnAlertState();
    return;
  }
  const roomKey = `${snapshot.code}:${snapshot.gameType}:${snapshot.game?.gameInstanceId || ''}`;
  const isMine = isViewerActiveTurn(snapshot);
  if (roomKey !== turnAlertRoomKey) {
    turnAlertRoomKey = roomKey;
    turnAlertWasMyTurn = false;
    turnAlertIdleSinceMs = null;
    turnAlertTickStep = 0;
  }
  if (isMine && !turnAlertWasMyTurn) {
    turnAlertIdleSinceMs = Date.now();
    turnAlertTickStep = 0;
    SFX.yourTurn();
  } else if (!isMine) {
    turnAlertIdleSinceMs = null;
    turnAlertTickStep = 0;
  }
  turnAlertWasMyTurn = isMine;
}

function updateLiveThinkTimers() {
  if (!SNAPSHOT?.started || !SNAPSHOT?.turnTimers) return;
  const now = Date.now();
  const activeSet = new Set(SNAPSHOT.turnTimers.activeIds || []);
  const myActive = isViewerActiveTurn(SNAPSHOT) && !ACTION_IN_FLIGHT && turnAlertIdleSinceMs !== null;
  const idleMs = myActive ? now - turnAlertIdleSinceMs : 0;
  const isUrgent = myActive && idleMs >= TURN_IDLE_TICK_THRESHOLD_MS;
  if (isUrgent) {
    const urgency = Math.min(1, (idleMs - TURN_IDLE_TICK_THRESHOLD_MS) / 25000);
    SFX.clockTick(turnAlertTickStep++, urgency);
  }
  document.querySelectorAll('[data-timer-player-id]').forEach((el) => {
    const pid = el.getAttribute('data-timer-player-id');
    if (!pid) return;
    const ms = getPlayerThinkMs(SNAPSHOT, pid, now);
    const nextText = `⏱️ ${formatThinkTime(ms)}`;
    if (el.textContent !== nextText) el.textContent = nextText;
    el.classList.toggle('is-ticking', activeSet.has(pid));
    el.classList.toggle('is-turn-urgent', Boolean(isUrgent && pid === SNAPSHOT.viewerId));
  });
}

setInterval(updateLiveThinkTimers, 1000);

function applyRoomSnapshot(snapshot, version = null, { force = false } = {}) {
  if (!snapshot) return false;
  const rawVer = version !== undefined && version !== null ? version : snapshot.version;
  const incomingVersion =
    rawVer !== undefined && rawVer !== null && Number.isFinite(Number(rawVer))
      ? Number(rawVer)
      : null;
  const sameRoom = Boolean(SNAPSHOT && SNAPSHOT.code === snapshot.code);
  if (!force && sameRoom && incomingVersion !== null && LAST_ROOM_VERSION !== null) {
    if (incomingVersion <= LAST_ROOM_VERSION) return false;
  }
  if (incomingVersion !== null) LAST_ROOM_VERSION = incomingVersion;
  else if (!sameRoom) LAST_ROOM_VERSION = null;
  RAW_SNAPSHOT = snapshot;
  SNAPSHOT = localizeSnapshot(snapshot, getLang());
  SNAPSHOT_TIMER_RECEIVED_AT = Date.now();
  render();
  syncUniversalTurnAlert(SNAPSHOT);
  processIncomingChatBubbles(SNAPSHOT);
  return true;
}

function applyApiSnapshot(res) {
  if (!res) return;
  if (res.snapshot) {
    applyRoomSnapshot(res.snapshot, res.version);
  } else if (res.version !== undefined && res.version !== null) {
    const v = Number(res.version);
    if (Number.isFinite(v) && (LAST_ROOM_VERSION === null || v > LAST_ROOM_VERSION)) {
      LAST_ROOM_VERSION = v;
    }
  }
}

function resetHandTracker() {
  prevHandCardIds = null;
  newCardIds.clear();
  lastTrackedYear = null;
  prevPlayerStats.clear();
}

function handleKickedFromRoom(msg = 'คุณถูกหัวหน้าห้องเตะออกจากห้อง', isError = true) {
  stopRoomSync();
  LAST_ROOM_VERSION = null;
  saveSession(null);
  RAW_SNAPSHOT = null;
  SNAPSHOT = null;
  setPracticeCoachEnabled(false);
  inspectedPlayerId = null;
  heldWorkerType = null;
  selectedWorkerType = 'regular';
  lastDrawSeq = 0;
  lastPhaseKey = null;
  dismissedGameOverKey = null;
  wasMyTurn = false;
  resetHandTracker();
  resetTurnAlertState();
  resetAzulUiState();
  resetLoveLetterUiState();
  resetViticultureZoomState();
  cancelPendingTouchConfirm();
  closeModal();
  closeIntroOverlay(false);
  showToast(msg, isError);
  render();
}

function stopPublicRoomsPoll() {
  if (PUBLIC_ROOMS_TIMER) {
    clearInterval(PUBLIC_ROOMS_TIMER);
    PUBLIC_ROOMS_TIMER = null;
  }
}

async function tryRejoinSessionRoom(code, showErrors = false) {
  try {
    const res = await api(`/api/rooms/${encodeURIComponent(code)}/rejoin`, {
      asSpectator: SESSION?.role === 'spectator',
    });
    saveSession({ code: res.code, playerId: res.playerId, token: res.token, role: res.viewerRole || 'player' });
    applyRoomSnapshot(res.snapshot, res.version, { force: true });
    connectSSE();
    showToast(res.viewerRole === 'spectator' ? `เชื่อมต่อกลับเข้าชมห้อง ${res.code} แล้ว!` : `เชื่อมต่อกลับเข้าห้อง ${res.code} แล้ว!`);
    return true;
  } catch (err) {
    if (err.data?.kicked) {
      handleKickedFromRoom(err.message);
      return false;
    }
    if (err.status === 403 || err.status === 404) {
      stopRoomSync();
      saveSession(null);
      RAW_SNAPSHOT = null;
      SNAPSHOT = null;
      LAST_ROOM_VERSION = null;
      resetHandTracker();
      if (showErrors) showToast(err.message || 'ไม่พบห้องเดิมแล้ว', true);
      render();
      fetchAccountOverview();
    }
    return false;
  }
}

async function verifyAndReconnectRoom() {
  if (!SESSION || IS_UNLOADING || ACTION_IN_FLIGHT) return;
  const targetCode = SESSION.code;
  const gen = SYNC_GENERATION;
  try {
    const res = await fetch(`/api/rooms/${encodeURIComponent(targetCode)}/state`, {
      headers: authHeaders(),
      cache: 'no-store',
    });
    if (!SESSION || SESSION.code !== targetCode || gen !== SYNC_GENERATION || ACTION_IN_FLIGHT) return;
    if (res.status === 403) {
      const errData = await res.json().catch(() => ({}));
      if (errData.kicked) return handleKickedFromRoom(errData.error);
    }
    if (res.status === 401) {
      await tryRejoinSessionRoom(targetCode, true);
      return;
    }
    if (res.status === 404) {
      const errData = await res.json().catch(() => ({}));
      handleKickedFromRoom(errData.error || 'ห้องนี้ถูกปิดแล้ว', true);
      return;
    }
    if (res.ok) {
      const data = await res.json();
      if (!SESSION || SESSION.code !== targetCode || gen !== SYNC_GENERATION || ACTION_IN_FLIGHT) return;
      if (data.snapshot) applyRoomSnapshot(data.snapshot, data.version);
      else if (data.version !== undefined && Number(data.version) > (LAST_ROOM_VERSION ?? -1)) {
        LAST_ROOM_VERSION = Number(data.version);
      }
      connectSSE();
      return;
    }
  } catch {
    if (!IS_UNLOADING && SESSION) {
      showToast('สัญญาณขาดหาย กำลังเชื่อมต่อกลับเข้าห้อง...', true);
      if (!RECONNECT_TIMER) {
        RECONNECT_TIMER = setTimeout(() => {
          RECONNECT_TIMER = null;
          verifyAndReconnectRoom();
        }, 2500);
      }
    }
  }
}

async function pollOnce() {
  if (!SESSION || POLL_IN_FLIGHT || ACTION_IN_FLIGHT || document.hidden) return;
  POLL_IN_FLIGHT = true;
  const targetCode = SESSION.code;
  const gen = SYNC_GENERATION;
  try {
    const sinceParam = LAST_ROOM_VERSION !== null ? `?since=${encodeURIComponent(LAST_ROOM_VERSION)}` : '';
    const res = await fetch(`/api/rooms/${encodeURIComponent(targetCode)}/state${sinceParam}`, {
      headers: authHeaders(),
      cache: 'no-store',
    });
    if (!SESSION || SESSION.code !== targetCode || gen !== SYNC_GENERATION || ACTION_IN_FLIGHT) return;
    if (res.status === 403) {
      const errData = await res.json().catch(() => ({}));
      if (errData.kicked) return handleKickedFromRoom(errData.error);
    }
    if (res.status === 401) {
      stopRoomSync();
      await tryRejoinSessionRoom(targetCode, true);
      return;
    }
    if (res.status === 404) {
      const errData = await res.json().catch(() => ({}));
      handleKickedFromRoom(errData.error || 'ห้องนี้ถูกปิดแล้ว', true);
      return;
    }
    if (res.ok) {
      const data = await res.json();
      if (!SESSION || SESSION.code !== targetCode || gen !== SYNC_GENERATION || ACTION_IN_FLIGHT) return;
      if (data.unchanged) {
        if (data.version !== undefined) {
          const v = Number(data.version);
          if (Number.isFinite(v) && (LAST_ROOM_VERSION === null || v > LAST_ROOM_VERSION)) {
            LAST_ROOM_VERSION = v;
          }
        }
      } else if (data.snapshot) {
        applyRoomSnapshot(data.snapshot, data.version);
      }
    }
  } catch {
    // Keep session and retry on next poll interval
  } finally {
    POLL_IN_FLIGHT = false;
  }
}

function connectSSE() {
  stopRoomSync();
  if (!SESSION) return;

  if (CONFIG?.realtime === 'poll') {
    pollOnce();
    POLL_TIMER = setInterval(pollOnce, 1500);
    return;
  }

  EVENT_SOURCE = new EventSource(
    `/api/rooms/${encodeURIComponent(SESSION.code)}/events?token=${encodeURIComponent(SESSION.token)}`
  );
  EVENT_SOURCE.addEventListener('state', (ev) => {
    if (ACTION_IN_FLIGHT) return;
    const snap = JSON.parse(ev.data);
    applyRoomSnapshot(snap, snap.version);
  });
  EVENT_SOURCE.addEventListener('kicked', (ev) => {
    const d = JSON.parse(ev.data || '{}');
    handleKickedFromRoom(d.message);
  });
  EVENT_SOURCE.onerror = () => {
    if (!IS_UNLOADING && EVENT_SOURCE?.readyState === EventSource.CLOSED) {
      EVENT_SOURCE.close();
      EVENT_SOURCE = null;
      verifyAndReconnectRoom();
    }
  };
}

// --- MOBILE / IPAD DETECTION, TOUCH ACTION CONFIRMATION & VITICULTURE BOARD ZOOM ---

const TOUCH_CONFIRM_STORAGE_KEY = 'bg_touch_confirm_pref'; // 'auto' | 'on' | 'off'
let pendingTouchConfirmResolve = null;

function isMobileOrTabletMode() {
  const coarse = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
  const noHover = Boolean(window.matchMedia?.('(hover: none)')?.matches);
  const touchPts = navigator.maxTouchPoints || 0;
  const ua = navigator.userAgent || '';
  const mobileUa = /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua);
  const ipadDesktopUa = /Macintosh/i.test(ua) && touchPts > 1;
  const tabletOrPhoneViewport =
    window.innerWidth <= 1024 || (window.innerWidth <= 1194 && window.innerHeight <= 860);
  return Boolean(coarse || noHover || mobileUa || ipadDesktopUa || tabletOrPhoneViewport);
}

function getTouchConfirmPref() {
  try {
    const raw = localStorage.getItem(TOUCH_CONFIRM_STORAGE_KEY);
    if (raw === 'on' || raw === 'off' || raw === 'auto') return raw;
  } catch {}
  return 'auto';
}

function setTouchConfirmPref(val) {
  try {
    localStorage.setItem(TOUCH_CONFIRM_STORAGE_KEY, val);
  } catch {}
}

function shouldConfirmTouchActions() {
  const pref = getTouchConfirmPref();
  if (pref === 'on') return true;
  if (pref === 'off') return false;
  return isMobileOrTabletMode();
}

function syncTouchLayoutClass() {
  document.body.classList.toggle('is-touch-layout', isMobileOrTabletMode());
}

function cancelPendingTouchConfirm() {
  const backdrop = $('touch-confirm-backdrop');
  if (backdrop) backdrop.classList.add('hidden');
  if (pendingTouchConfirmResolve) {
    const fn = pendingTouchConfirmResolve;
    pendingTouchConfirmResolve = null;
    fn(false);
  }
}

const VITI_ACTION_THAI_NAMES = {
  play_summer_visitor: 'เล่นผู้มาเยือนหน้าร้อน',
  draw_vine: 'จั่วการ์ดต้นองุ่น',
  sell_buy: 'ขายองุ่น / ถอนต้นองุ่น / ซื้อ-ขายแปลง',
  tour: 'จัดทัวร์ไร่องุ่น (+2 Lira)',
  plant: 'ปลูกต้นองุ่นลงแปลง',
  build: 'สร้างสิ่งก่อสร้าง',
  draw_order: 'จั่วการ์ดออเดอร์ไวน์',
  play_winter_visitor: 'เล่นผู้มาเยือนหน้าหนาว',
  harvest: 'เก็บเกี่ยวองุ่นจากแปลง',
  make_wine: 'บ่มและทำไวน์',
  train_worker: 'ฝึกคนงานใหม่',
  fill_order: 'ส่งออเดอร์ไวน์',
  gain_lira: 'รับเงิน 1 Lira (เกวียนวัว)',
  yoke_harvest: 'ใช้แอกไถ (เก็บเกี่ยวแปลง)',
  yoke_uproot: 'ใช้แอกไถ (ถอนต้นองุ่น)',
};

function describeActionForConfirm(action, snapshot) {
  const game = snapshot?.game;
  const self = game?.players?.find((p) => p.id === snapshot?.viewerId) || null;

  if (snapshot?.gameType === 'shark' && CONFIG?.SHARK) {
    const SH = CONFIG.SHARK;
    const pieceLabel = (pt) =>
      pt === 'black'
        ? '⬛ ตึกดำ'
        : pt === 'gray'
          ? '⬜ ตึกเทา'
          : `ตึก${SH.COMPANY_META?.[pt]?.name || pt}`;
    if (action.type === 'place_building') {
      return {
        title: `วาง${pieceLabel(action.pieceType)}`,
        detail: `สร้าง<strong>${escapeHtml(pieceLabel(action.pieceType))}</strong> ที่ช่อง (${Number(action.r) + 1}, ${Number(action.c) + 1})`,
        warn: '',
      };
    }
    if (action.type === 'roll_dice') {
      return {
        title: 'ทอยลูกเต๋า Shark 2 ลูก',
        detail: 'สุ่มเลือกบริษัทและเขตพื้นที่สำหรับวางตึก',
        warn: '',
      };
    }
    if (action.type === 'pick_initial_share') {
      const comp = SH.COMPANY_META?.[action.company]?.name || action.company;
      return {
        title: 'เลือกหุ้นฟรีเริ่มต้น',
        detail: `รับหุ้นฟรีบริษัท <strong>${escapeHtml(comp)}</strong> 1 ใบ`,
        warn: '',
      };
    }
    if (action.type === 'execute_trade') {
      const entries = Object.entries(action.changes || {}).filter(([, qty]) => Number(qty) !== 0);
      const summary = entries
        .map(([col, qty]) => {
          const nm = SH.COMPANY_META?.[col]?.short || col;
          const n = Number(qty);
          return n > 0 ? `ซื้อ ${nm} ×${n}` : `ขาย ${nm} ×${Math.abs(n)}`;
        })
        .join(', ');
      return {
        title: 'ยืนยันรายการซื้อ-ขายหุ้น',
        detail: summary ? `<strong>${escapeHtml(summary)}</strong>` : 'ยืนยันคำสั่งซื้อ-ขายหุ้น',
        warn: '',
      };
    }
    if (action.type === 'end_turn') {
      return {
        title: 'จบตาของคุณ',
        detail: 'ส่งต่อให้ผู้เล่นคนถัดไป',
        warn: '',
      };
    }
  }

  if (snapshot?.gameType === 'architects' && CONFIG?.ARCHITECTS) {
    const AR = CONFIG.ARCHITECTS;
    if (action.type === 'place_worker') {
      const lm = AR.LOCATIONS?.[action.locationId];
      return {
        title: `วางคนงานที่ ${lm ? lm.name : action.locationId}`,
        detail: `ส่งคนงาน 1 ตัวไปยัง <strong>${escapeHtml(lm?.name || action.locationId)}</strong>${action.slotIndex !== undefined ? ` (ช่อง ${Number(action.slotIndex) + 1})` : ''}`,
        warn: action.locationId === 'guildhall' ? 'คนงานที่หอสมาคมช่างจะประจำอยู่ถาวรจนจบเกม!' : '',
      };
    }
    if (action.type === 'draft_pick') {
      return { title: 'ยืนยันเลือกการ์ดสิ่งก่อสร้าง', detail: 'เก็บการ์ดสิ่งก่อสร้างนี้ไว้ในมือและส่งใบที่เหลือต่อ', warn: '' };
    }
    if (action.type === 'draft_apprentice_pick') {
      return { title: 'ยืนยันเลือกลูกมือเริ่มต้น', detail: 'รับลูกมือคนนี้เข้าทีมของคุณ', warn: '' };
    }
    return { title: 'ยืนยันการกระทำ Architects', detail: 'ต้องการดำเนินการนี้ใช่หรือไม่?', warn: '' };
  }

  if (snapshot?.gameType === 'loveletter' && CONFIG?.LOVELETTER) {
    const findDef = (val) => CONFIG.LOVELETTER.CARDS?.find((c) => c.value === Number(val));
    if (action.type === 'play_card') {
      const cardObj = self?.hand?.[action.handIndex];
      const def = cardObj ? findDef(cardObj.value) : null;
      const targetPlayer = action.targetId ? game?.players?.find((p) => p.id === action.targetId) : null;
      const guessDef = action.guessValue !== undefined && action.guessValue !== null ? findDef(action.guessValue) : null;
      let detail = `เล่นการ์ด <strong>${def ? `${def.value}. ${escapeHtml(def.name)}` : 'การ์ดในมือ'}</strong>`;
      if (targetPlayer) {
        detail += ` → เป้าหมาย: <strong>${escapeHtml(targetPlayer.name)}${targetPlayer.id === self?.id ? ' (ตัวเอง)' : ''}</strong>`;
      }
      if (guessDef) {
        detail += ` • ทายว่าเป็น <strong>${guessDef.value}. ${escapeHtml(guessDef.name)}</strong>`;
      }
      const warn = def?.value === 9 ? '⚠️ คำเตือน: หากลงเจ้าหญิง (9) คุณจะตกรอบทันที!' : '';
      return {
        title: `ลงการ์ด ${def ? `${def.name} (${def.value})` : ''}`,
        detail,
        warn,
      };
    }
    if (action.type === 'resolve_chancellor') {
      const keptObj = self?.hand?.[action.keepIndex];
      const keptDef = keptObj ? findDef(keptObj.value) : null;
      return {
        title: 'ยืนยันเลือกการ์ดเสนาบดี (6)',
        detail: `เก็บ <strong>${keptDef ? `${keptDef.value}. ${escapeHtml(keptDef.name)}` : 'การ์ดที่เลือก'}</strong> ไว้ในมือ และคืนใบที่เหลือไว้ใต้กองจั่ว`,
        warn: '',
      };
    }
    if (action.type === 'next_round') {
      return {
        title: `เริ่มรอบที่ ${(game?.round || 1) + 1}`,
        detail: 'สับสำรับ 21 ใบใหม่และแจกไพ่รอบถัดไป',
        warn: '',
      };
    }
    return { title: 'ยืนยันการกระทำ Love Letter', detail: 'ต้องการดำเนินการนี้ใช่หรือไม่?', warn: '' };
  }

  if (snapshot?.gameType === 'azul' && CONFIG?.AZUL) {
    const AZ = CONFIG.AZUL;
    const wild = game?.wildColor;
    const colorName = (c) => AZ.COLOR_META?.[c]?.short || c || '';

    if (action.type === 'draft') {
      const pool = action.source === 'factory' ? game.factories?.[action.factoryIndex] || [] : game.center || [];
      const isWildPick = action.color === wild;
      const mainCnt = isWildPick ? 1 : pool.filter((c) => c === action.color).length;
      const wildCnt = !isWildPick && pool.includes(wild) ? 1 : 0;
      const totalCnt = mainCnt + wildCnt;
      const srcLabel = action.source === 'factory' ? `จานหยิบที่ ${(action.factoryIndex ?? 0) + 1}` : 'ลานกลาง';
      const warn =
        action.source === 'center' && game.firstPlayerTokenInCenter
          ? `⚠️ หยิบจากลานกลางคนแรก: รับโทเคน 1 (เริ่มก่อนรอบถัดไป) และเสีย -${totalCnt} คะแนน`
          : '';
      return {
        title: `หยิบกระเบื้องจาก${srcLabel}`,
        detail: `รับสี<strong>${escapeHtml(colorName(action.color))} ×${mainCnt}</strong>${wildCnt ? ` + โจ๊กเกอร์<strong>${escapeHtml(colorName(wild))} ×1</strong>` : ''} (รวม ${totalCnt} ชิ้น)`,
        warn,
      };
    }

    if (action.type === 'place_tile') {
      const starName = AZ.STAR_NAMES?.[action.starId] || action.starId;
      const cost = (action.spaceIndex ?? 0) + 1;
      const tileColor = action.tileColor || action.starId;
      const w = Number(action.wildCount || 0);
      const cUsed = cost - w;
      return {
        title: `วางกระเบื้องบน ${starName} ช่อง ${cost}`,
        detail: `วางสี<strong>${escapeHtml(colorName(tileColor))}</strong> • จ่ายสี${escapeHtml(colorName(tileColor))} ×${cUsed}${w > 0 ? ` + โจ๊กเกอร์${escapeHtml(colorName(wild))} ×${w}` : ''}`,
        warn: '',
      };
    }

    if (action.type === 'pick_bonus_tile') {
      const c = game?.supply?.[action.supplyIndex];
      return {
        title: 'หยิบกระเบื้องโบนัสจากอุปทานกลาง',
        detail: `เลือกรับกระเบื้องสี<strong>${escapeHtml(colorName(c))}</strong> 1 ชิ้น${c === wild ? ' (สีโจ๊กเกอร์รอบนี้!)' : ''}`,
        warn: '',
      };
    }

    if (action.type === 'keep_tiles') {
      const keptList = Object.entries(action.keepColors || {})
        .filter(([, n]) => n > 0)
        .map(([c, n]) => `${colorName(c)} ×${n}`)
        .join(', ');
      return {
        title: 'ยืนยันเก็บกระเบื้องข้ามรอบ (4 ชิ้น)',
        detail: `เก็บไว้ที่มุมกระดาน: <strong>${escapeHtml(keptList || '-')}</strong>`,
        warn: 'กระเบื้องส่วนเกินที่ไม่ได้เลือกจะถูกทิ้งและหัก -1 คะแนนต่อชิ้น',
      };
    }

    if (action.type === 'pass') {
      let ownTotal = 0;
      for (const v of Object.values(self?.tiles || {})) ownTotal += v || 0;
      const warn =
        game.round === game.maxRounds && ownTotal > 0
          ? `⚠️ รอบสุดท้าย: กระเบื้องเหลือ ${ownTotal} ชิ้นจะถูกทิ้งทั้งหมด (-${ownTotal} คะแนน)`
          : ownTotal > 4
            ? `เหลือกระเบื้อง ${ownTotal} ชิ้น (จะต้องเลือกเก็บ 4 ชิ้น และทิ้งส่วนเกิน -${ownTotal - 4} คะแนน)`
            : ownTotal > 0
              ? `เก็บกระเบื้องเหลือ ${ownTotal} ชิ้นไว้ที่มุมกระดานสำหรับรอบถัดไป`
              : '';
      return {
        title: `ผ่านรอบที่ ${game?.round || 1}`,
        detail: 'หยุดวางกระเบื้องในรอบนี้และรอผู้เล่นคนอื่นจบตา',
        warn,
      };
    }

    return { title: 'ยืนยันการกระทำ Azul', detail: 'ต้องการดำเนินการนี้ใช่หรือไม่?', warn: '' };
  }

  // Viticulture action descriptions
  const workerLabels = { regular: 'คนงานทั่วไป', grande: 'Grande Worker', temp: 'คนงานเทาชั่วคราว' };
  if (action.type === 'place_worker') {
    const actName = VITI_ACTION_THAI_NAMES[action.actionId] || action.actionId;
    const wLabel = workerLabels[action.workerType] || 'คนงาน';
    const extraParts = [];
    if (action.payload?.structureId && CONFIG?.STRUCTURES?.[action.payload.structureId]) {
      extraParts.push(`สร้าง ${CONFIG.STRUCTURES[action.payload.structureId].name}`);
    }
    if (action.payload?.cardId && self?.hand) {
      const allCards = [
        ...(self.hand.vines || []),
        ...(self.hand.orders || []),
        ...(self.hand.summerVisitors || []),
        ...(self.hand.winterVisitors || []),
      ];
      const found = allCards.find((c) => c.id === action.payload.cardId);
      if (found) extraParts.push(`การ์ด "${found.name}"`);
    }
    if (action.payload?.fieldIndex !== undefined) {
      extraParts.push(`แปลงที่ ${Number(action.payload.fieldIndex) + 1}`);
    }
    if (Array.isArray(action.payload?.recipes) && action.payload.recipes.length > 0) {
      extraParts.push(`ทำไวน์ ${action.payload.recipes.length} ขวด`);
    }
    if (action.slotIndex === 0 && action.actionId !== 'gain_lira') {
      extraParts.push('ช่องโบนัส');
    }
    return {
      title: `วาง${wLabel}`,
      detail: `ช่อง <strong>${escapeHtml(actName)}</strong>${extraParts.length ? ` • ${escapeHtml(extraParts.join(' / '))}` : ''}`,
      warn: '',
    };
  }
  if (action.type === 'choose_wakeup') {
    const rowMeta = CONFIG?.WAKEUP?.[action.row];
    return {
      title: `เลือกแถวตื่นนอนหมายเลข ${action.row}`,
      detail: `รับสิทธิ์ลำดับการเล่นแถวที่ <strong>${action.row}</strong>${rowMeta?.label ? ` (${escapeHtml(rowMeta.label)})` : ''}`,
      warn: '',
    };
  }
  if (action.type === 'choose_papa') {
    return {
      title: 'เลือกทรัพยากรตั้งต้น (Papa)',
      detail: action.choice === 'lira' ? 'เลือกรับเงิน <strong>Lira</strong>' : 'เลือก<strong>สร้างสิ่งก่อสร้างฟรี</strong>',
      warn: '',
    };
  }
  if (action.type === 'draw_autumn') {
    return {
      title: 'จั่วการ์ดฤดูใบไม้ร่วง',
      detail: action.deck === 'summerVisitor' ? 'จั่ว<strong>ผู้มาเยือนหน้าร้อน</strong>' : 'จั่ว<strong>ผู้มาเยือนหน้าหนาว</strong>',
      warn: '',
    };
  }
  if (action.type === 'pass') {
    return {
      title: `ผ่าน${phaseLabel(game?.phase)}`,
      detail: 'จบการวางคนงานในฤดูนี้ (คนงานที่เหลือจะเก็บไว้ใช้ต่อในฤดูถัดไป)',
      warn: '',
    };
  }
  if (action.type === 'play_bonus_visitor') {
    return { title: 'เล่นการ์ดผู้มาเยือนโบนัส', detail: 'ใช้สิทธิ์การ์ดผู้มาเยือนเพิ่มเติมตามที่เลือก', warn: '' };
  }
  if (action.type === 'skip_bonus_visitor') {
    return { title: 'ข้ามการ์ดผู้มาเยือนโบนัส', detail: 'ไม่เล่นการ์ดผู้มาเยือนเพิ่มเติมในรอบนี้', warn: '' };
  }
  if (action.type === 'respond_swindler') {
    return {
      title: 'ตอบรับการ์ดนักต้มตุ๋น (Swindler)',
      detail: action.choice === 'pay' ? 'จ่าย <strong>2 Lira</strong>' : 'ปฏิเสธไม่จ่าย (ผู้เล่นอื่นรับ +1 VP)',
      warn: '',
    };
  }
  if (action.type === 'respond_guest_speaker') {
    return {
      title: 'ตอบรับการ์ดวิทยากร (Guest Speaker)',
      detail: action.choice === 'train' ? 'จ่าย <strong>1 Lira</strong> เพื่อฝึกคนงาน 1 ตัว' : 'ไม่ฝึกคนงาน',
      warn: '',
    };
  }
  if (action.type === 'respond_queen') {
    const d =
      action.choice === 'pay'
        ? 'จ่าย <strong>3 Lira</strong>'
        : action.choice === 'lose_vp'
          ? 'เสีย <strong>1 VP</strong>'
          : 'มอบการ์ดผู้มาเยือน <strong>2 ใบ</strong>';
    return { title: 'ตอบรับการ์ดราชินี (Queen)', detail: d, warn: '' };
  }
  if (action.type === 'respond_opponent_choice') {
    return {
      title: 'ยืนยันการตอบรับการ์ดผู้มาเยือน',
      detail: action.skip ? 'เลือก<strong>ข้าม / ไม่ทำรายการ</strong>' : 'ยืนยัน<strong>ทำรายการตามที่เลือก</strong>',
      warn: '',
    };
  }
  if (action.type === 'choose_caravan') {
    return { title: 'เลือกการ์ดคาราวาน', detail: `ยืนยันเก็บการ์ดที่เลือก (${(action.keepIds || []).length} ใบ)`, warn: '' };
  }
  if (action.type === 'discard_cards') {
    return { title: 'ยืนยันทิ้งการ์ดส่วนเกิน', detail: `ทิ้งการ์ดที่เลือกจำนวน <strong>${(action.cardIds || []).length} ใบ</strong>`, warn: '' };
  }
  return { title: 'ยืนยันการกระทำ', detail: 'ต้องการดำเนินการนี้ใช่หรือไม่?', warn: '' };
}

function requestTouchActionConfirmation(action, snapshot) {
  return new Promise((resolve) => {
    const backdrop = $('touch-confirm-backdrop');
    const titleEl = $('touch-confirm-title');
    const bodyEl = $('touch-confirm-body');
    const okBtn = $('touch-confirm-ok');
    const cancelBtn = $('touch-confirm-cancel');
    if (!backdrop || !titleEl || !bodyEl || !okBtn || !cancelBtn) {
      resolve(true);
      return;
    }

    cancelPendingTouchConfirm();
    const desc = describeActionForConfirm(action, snapshot);
    titleEl.textContent = desc.title;
    bodyEl.innerHTML = `
      <div class="touch-confirm-detail">${desc.detail}</div>
      ${desc.warn ? `<div class="touch-confirm-warn">${escapeHtml(desc.warn)}</div>` : ''}
    `;

    const finish = (accepted) => {
      backdrop.classList.add('hidden');
      okBtn.onclick = null;
      cancelBtn.onclick = null;
      backdrop.onclick = null;
      if (pendingTouchConfirmResolve === finish) pendingTouchConfirmResolve = null;
      resolve(accepted);
    };
    pendingTouchConfirmResolve = finish;

    okBtn.onclick = () => {
      SFX.click();
      finish(true);
    };
    cancelBtn.onclick = () => {
      SFX.click();
      finish(false);
    };
    backdrop.onclick = (ev) => {
      if (ev.target === backdrop) {
        SFX.click();
        finish(false);
      }
    };

    backdrop.classList.remove('hidden');
    localizeSubtree(backdrop, getLang());
  });
}

// Viticulture Board Zoom, Section Focus & Vineyard Mat Expand Controller
let vitiBoardZoom = 1;
let vitiBoardExpanded = false;
let vitiMatExpanded = false;
let vitiActiveZone = 'all';

function applyViticultureBoardZoom(nextZoom, scrollZone = null) {
  const fit = $('board-viewport-fit');
  const pct = $('viti-zoom-pct');
  const clamped = Math.max(1, Math.min(2.2, Math.round(nextZoom * 100) / 100));
  vitiBoardZoom = clamped;
  if (fit) {
    fit.style.setProperty('--viti-zoom', String(clamped));
    fit.classList.toggle('is-zoomed', clamped > 1.02);
  }
  if (pct) pct.textContent = `${Math.round(clamped * 100)}%`;

  if (scrollZone) {
    vitiActiveZone = scrollZone;
    document.querySelectorAll('.viti-zone-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.zone === scrollZone);
    });
    if (fit) {
      requestAnimationFrame(() => {
        const maxX = Math.max(0, fit.scrollWidth - fit.clientWidth);
        const maxY = Math.max(0, fit.scrollHeight - fit.clientHeight);
        if (scrollZone === 'all') {
          fit.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
        } else if (scrollZone === 'wakeup') {
          fit.scrollTo({ left: 0, top: maxY * 0.44, behavior: 'smooth' });
        } else if (scrollZone === 'summer') {
          fit.scrollTo({ left: maxX * 0.24, top: maxY * 0.28, behavior: 'smooth' });
        } else if (scrollZone === 'winter') {
          fit.scrollTo({ left: maxX * 0.72, top: maxY * 0.46, behavior: 'smooth' });
        }
      });
    }
  }
}

function setViticultureBoardExpanded(expanded) {
  vitiBoardExpanded = Boolean(expanded);
  const gv = $('game-view');
  const btn = $('btn-viti-expand');
  if (vitiBoardExpanded && vitiMatExpanded) setViticultureMatExpanded(false);
  if (gv) gv.classList.toggle('viti-expanded-board', vitiBoardExpanded);
  if (btn) btn.textContent = vitiBoardExpanded ? '✕ ย่อกลับ' : '⤢ ขยายเต็มจอ';
  if (!vitiBoardExpanded && vitiBoardZoom > 1 && vitiActiveZone === 'all') {
    applyViticultureBoardZoom(1, 'all');
  }
}

function setViticultureMatExpanded(expanded) {
  vitiMatExpanded = Boolean(expanded);
  const gv = $('game-view');
  const btn = $('btn-viti-expand-mat');
  if (vitiMatExpanded && vitiBoardExpanded) setViticultureBoardExpanded(false);
  if (gv) gv.classList.toggle('viti-expanded-mat', vitiMatExpanded);
  if (btn) btn.textContent = vitiMatExpanded ? '✕ ย่อไร่' : '⤢ ขยายไร่';
}

function resetViticultureZoomState() {
  setViticultureBoardExpanded(false);
  setViticultureMatExpanded(false);
  applyViticultureBoardZoom(1, 'all');
}

function initViticultureZoomControls() {
  syncTouchLayoutClass();
  window.addEventListener('resize', syncTouchLayoutClass);

  const expandBtn = $('btn-viti-expand');
  if (expandBtn) {
    expandBtn.onclick = () => {
      SFX.click();
      setViticultureBoardExpanded(!vitiBoardExpanded);
    };
  }
  const matExpandBtn = $('btn-viti-expand-mat');
  if (matExpandBtn) {
    matExpandBtn.onclick = () => {
      SFX.click();
      setViticultureMatExpanded(!vitiMatExpanded);
    };
  }
  const zoomInBtn = $('btn-viti-zoom-in');
  if (zoomInBtn) {
    zoomInBtn.onclick = () => {
      SFX.click();
      applyViticultureBoardZoom(vitiBoardZoom + 0.35);
    };
  }
  const zoomOutBtn = $('btn-viti-zoom-out');
  if (zoomOutBtn) {
    zoomOutBtn.onclick = () => {
      SFX.click();
      const next = Math.max(1, vitiBoardZoom - 0.35);
      applyViticultureBoardZoom(next, next <= 1.02 ? 'all' : null);
    };
  }

  document.querySelectorAll('.viti-zone-btn').forEach((btn) => {
    btn.onclick = () => {
      SFX.click();
      const zone = btn.dataset.zone || 'all';
      if (zone === 'all') {
        applyViticultureBoardZoom(1, 'all');
      } else {
        const targetZoom = zone === 'wakeup' ? 1.85 : 1.7;
        applyViticultureBoardZoom(Math.max(vitiBoardZoom, targetZoom), zone);
      }
    };
  });

  // Two-finger pinch-to-zoom on Viticulture board
  const fit = $('board-viewport-fit');
  if (fit) {
    let pinchStartDist = 0;
    let pinchStartZoom = 1;
    fit.addEventListener(
      'touchstart',
      (ev) => {
        if (ev.touches.length === 2) {
          pinchStartDist = Math.hypot(
            ev.touches[0].clientX - ev.touches[1].clientX,
            ev.touches[0].clientY - ev.touches[1].clientY
          );
          pinchStartZoom = vitiBoardZoom;
        }
      },
      { passive: true }
    );
    fit.addEventListener(
      'touchmove',
      (ev) => {
        if (ev.touches.length === 2 && pinchStartDist > 10) {
          const curDist = Math.hypot(
            ev.touches[0].clientX - ev.touches[1].clientX,
            ev.touches[0].clientY - ev.touches[1].clientY
          );
          const ratio = curDist / pinchStartDist;
          applyViticultureBoardZoom(pinchStartZoom * ratio);
        }
      },
      { passive: true }
    );
  }
}

async function sendAction(action, options = {}) {
  if (ACTION_IN_FLIGHT || !SNAPSHOT) return false;
  if (!options.skipConfirm && shouldConfirmTouchActions()) {
    const approved = await requestTouchActionConfirmation(action, SNAPSHOT);
    if (!approved) return false;
  }
  if (ACTION_IN_FLIGHT || !SNAPSHOT) return false;
  resetTurnIdleClock();
  if (typeof options.onConfirmed === 'function') {
    try {
      options.onConfirmed();
    } catch {}
  }
  ACTION_IN_FLIGHT = true;
  SYNC_GENERATION += 1;
  document.body.classList.add('action-busy');
  const beforeSeq = modalSeq;
  let needsResync = false;
  try {
    heldWorkerType = null;
    selectedWorkerType = 'regular';
    SFX.playForAction(SNAPSHOT?.gameType, action, SNAPSHOT);
    const res = await api(`/api/rooms/${SNAPSHOT.code}/action`, { action });
    SYNC_GENERATION += 1;
    if (modalSeq === beforeSeq) closeModal();
    applyApiSnapshot(res);
    resetTurnIdleClock();
    return true;
  } catch (err) {
    needsResync = true;
    showToast(err.message, true);
    return false;
  } finally {
    ACTION_IN_FLIGHT = false;
    document.body.classList.remove('action-busy');
    if (needsResync && SESSION) {
      if (CONFIG?.realtime === 'poll') pollOnce();
      else verifyAndReconnectRoom();
    }
  }
}

// --- Flying Card Animation & Season Splash ---

function triggerFlyingDraws(game, self) {
  if (!self || !game.recentDraws || game.drawSeq <= lastDrawSeq) {
    lastDrawSeq = game.drawSeq || 0;
    return;
  }
  const newEvents = game.recentDraws.filter((d) => d.seq > lastDrawSeq && d.playerId === self.id);
  lastDrawSeq = game.drawSeq;
  if (newEvents.length === 0) return;

  SFX.whoosh();
  const layer = $('flying-layer');
  const targetRect = $('hand-dock').getBoundingClientRect();

  for (const ev of newEvents) {
    const srcEl = document.querySelector(`[data-deck-stack="${ev.deck}"]`);
    if (!srcEl) continue;
    const srcRect = srcEl.getBoundingClientRect();
    const count = Math.min(ev.count, 3);
    for (let i = 0; i < count; i++) {
      const card = document.createElement('div');
      card.className = 'flying-card';
      card.style.backgroundImage = `url('${deckBackPath(ev.deck)}')`;
      card.style.left = `${srcRect.left}px`;
      card.style.top = `${srcRect.top}px`;
      layer.appendChild(card);

      requestAnimationFrame(() => {
        setTimeout(() => {
          const dx = targetRect.left + targetRect.width / 2 - srcRect.left - 34 + i * 18;
          const dy = targetRect.top + 30 - srcRect.top;
          card.style.transform = `translate(${dx}px, ${dy}px) scale(0.85) rotate(${(i - 1) * 7}deg)`;
          card.style.opacity = '0.15';
        }, i * 90);
      });
      setTimeout(() => card.remove(), 800 + i * 90);
    }
  }
}

function checkSeasonAndTurnFeedback(game, self, isMyAction) {
  const phaseKey = `${game.year}_${game.phase}`;
  if (lastPhaseKey !== null && lastPhaseKey !== phaseKey) {
    selectedWorkerType = 'regular';
    heldWorkerType = null;
    const info = phaseSplashInfo(game.phase);
    if (info) {
      SFX.whoosh();
      const splash = $('season-splash');
      let subText = info.sub;
      const founderName = game.familyChronicle?.founderName;
      if (game.year === 1 && game.phase === 'spring' && founderName) {
        subText = `มรดกของ${founderName} — ${info.sub}`;
      } else if (game.phase === 'summer' || game.phase === 'winter') {
        const sorted = [...(game.players || [])].sort((a, b) => b.vp - a.vp || b.lira - a.lira);
        const top = sorted[0];
        if (top && top.vp > 0 && sorted.filter((p) => p.vp === top.vp).length === 1) {
          subText = `${info.sub} • 👑 ผู้นำ: ${top.name} (${top.vp} VP)`;
        }
      }
      $('season-splash-badge').textContent = `ปีที่ ${game.year}`;
      $('season-splash-title').textContent = info.title;
      $('season-splash-sub').textContent = subText;
      splash.classList.remove('hidden');
      const card = splash.querySelector('.season-splash-card');
      card.style.animation = 'none';
      void card.offsetWidth;
      card.style.animation = '';
      clearTimeout(checkSeasonAndTurnFeedback._t);
      checkSeasonAndTurnFeedback._t = setTimeout(() => splash.classList.add('hidden'), 1850);
    }
  }
  lastPhaseKey = phaseKey;

  if (isMyAction && !wasMyTurn) {
    selectedWorkerType = 'regular';
    heldWorkerType = null;
  }
  wasMyTurn = isMyAction;
}

// --- Rendering: Lobby ---

async function joinRoomByCode(code) {
  const nameInput = $('player-name');
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.focus();
    showToast('กรุณากรอกชื่อผู้เล่นก่อนเข้าร่วมห้อง', true);
    return;
  }
  const res = await api(`/api/rooms/${encodeURIComponent(code)}/join`, { name, color: selectedColor });
  saveSession({ code: res.code, playerId: res.playerId, token: res.token, role: 'player' });
  applyRoomSnapshot(res.snapshot, res.version, { force: true });
  connectSSE();
}

async function spectateRoomByCode(code) {
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) {
    showToast('กรุณากรอกรหัสห้องที่ต้องการเข้าชม', true);
    return;
  }
  const name = $('player-name')?.value?.trim() || '';
  const res = await api(`/api/rooms/${encodeURIComponent(cleanCode)}/spectate`, { name });
  saveSession({ code: res.code, playerId: res.playerId, token: res.token, role: 'spectator' });
  applyRoomSnapshot(res.snapshot, res.version, { force: true });
  connectSSE();
  showToast(`เข้าชมห้อง ${res.code} ในโหมดผู้เข้าชมแล้ว`);
}

function formatChatMessagesHtml(chatList) {
  const list = Array.isArray(chatList) ? chatList : [];
  if (list.length === 0) {
    return '<div class="muted-label" style="font-size:0.78rem">ยังไม่มีข้อความแชทในห้องนี้</div>';
  }
  return list
    .map((m) => {
      if (m.isSpectator || m.color === 'spectator') {
        return `<div class="chat-msg"><span class="chat-spectator-tag">ผู้เข้าชม</span><strong class="chat-spectator-name">${escapeHtml(m.name)}:</strong> ${escapeHtml(m.text)}</div>`;
      }
      return `<div class="chat-msg"><strong style="color:${colorInfo(m.color).hex}">${escapeHtml(m.name)}:</strong> ${escapeHtml(m.text)}</div>`;
    })
    .join('');
}

let chatBubbleRoomCode = null;
let seenChatIds = new Set();
const activeChatBubbleBySender = new Map();

function clearPlayerChatBubbles() {
  for (const entry of activeChatBubbleBySender.values()) {
    clearTimeout(entry.fadeTimer);
    clearTimeout(entry.removeTimer);
    entry.el?.remove();
  }
  activeChatBubbleBySender.clear();
  const layer = $('player-chat-bubbles-layer');
  if (layer) layer.innerHTML = '';
  chatBubbleRoomCode = null;
  seenChatIds.clear();
}

function findChatAnchorElement(msg) {
  const isVisible = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  if (msg?.senderId) {
    const safeId = msg.senderId.replace(/"/g, '\\"');
    const selectors = [
      `[data-player-id="${safeId}"]`,
      `[data-shark-player="${safeId}"]`,
      `[data-arch-peek="${safeId}"]`,
      `[data-seat-player-id="${safeId}"]`,
    ];
    for (const sel of selectors) {
      const candidates = document.querySelectorAll(sel);
      for (const el of candidates) {
        if (isVisible(el)) return el;
      }
    }
  }
  if (msg?.name) {
    const needle = String(msg.name).trim();
    const cards = document.querySelectorAll(
      '.score-card, .azul-score-card, .manila-score-card, .shark-score-card, .arch-score-card, .ssp-player-card, .ttr-player-card, .spl-player-card, .sc-player-card, .sn-player-card, .sp-player-card, .aq-player-card, .ct-player-card, .bh-player-card, .ll-table-seat'
    );
    for (const el of cards) {
      if (isVisible(el) && el.textContent?.includes(needle)) return el;
    }
  }
  return null;
}

function showPlayerChatBubble(msg) {
  const layer = $('player-chat-bubbles-layer');
  if (!layer || !msg?.text) return;
  const senderKey = msg.senderId || `name:${msg.name || 'anon'}`;
  const prev = activeChatBubbleBySender.get(senderKey);
  if (prev) {
    clearTimeout(prev.fadeTimer);
    clearTimeout(prev.removeTimer);
    prev.el?.remove();
    activeChatBubbleBySender.delete(senderKey);
  }

  const isSpec = Boolean(msg.isSpectator || msg.color === 'spectator');
  const accentHex = isSpec ? '#64748b' : colorInfo(msg.color).hex;
  const bubble = document.createElement('div');
  bubble.className = 'player-chat-bubble no-arrow';
  bubble.style.setProperty('--bubble-accent', accentHex);
  bubble.style.visibility = 'hidden';
  bubble.innerHTML = `
    <div class="player-chat-bubble-hdr">
      <span class="color-dot" style="background:${accentHex}"></span>
      <span style="color:${accentHex}">${escapeHtml(msg.name || '')}</span>
      ${isSpec ? '<span class="chat-spectator-tag">ผู้ชม</span>' : ''}
    </div>
    <div class="player-chat-bubble-text">${escapeHtml(msg.text)}</div>
  `;
  layer.appendChild(bubble);

  const bw = bubble.offsetWidth || 220;
  const bh = bubble.offsetHeight || 52;
  const anchor = findChatAnchorElement(msg);
  if (anchor) {
    const rect = anchor.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const left = Math.max(10, Math.min(window.innerWidth - bw - 10, cx - bw / 2));
    bubble.classList.remove('no-arrow');
    bubble.style.setProperty('--arrow-left', `${Math.max(16, Math.min(bw - 16, cx - left))}px`);
    if (rect.bottom + bh + 18 <= window.innerHeight) {
      bubble.classList.add('arrow-top');
      bubble.style.top = `${Math.round(rect.bottom + 8)}px`;
    } else {
      bubble.classList.add('arrow-bottom');
      bubble.style.top = `${Math.max(8, Math.round(rect.top - bh - 10))}px`;
    }
    bubble.style.left = `${Math.round(left)}px`;
  } else {
    const left = Math.max(10, Math.min(window.innerWidth - bw - 10, (window.innerWidth - bw) / 2));
    bubble.style.left = `${Math.round(left)}px`;
    bubble.style.top = '58px';
  }
  bubble.style.visibility = 'visible';

  const fadeTimer = setTimeout(() => {
    bubble.classList.add('is-fading');
  }, 4550);
  const removeTimer = setTimeout(() => {
    bubble.remove();
    if (activeChatBubbleBySender.get(senderKey)?.el === bubble) {
      activeChatBubbleBySender.delete(senderKey);
    }
  }, 5000);
  activeChatBubbleBySender.set(senderKey, { el: bubble, fadeTimer, removeTimer });
}

function processIncomingChatBubbles(snapshot) {
  if (!snapshot || !snapshot.code) {
    clearPlayerChatBubbles();
    return;
  }
  const chatList = Array.isArray(snapshot.chat) ? snapshot.chat : [];
  if (chatBubbleRoomCode !== snapshot.code) {
    chatBubbleRoomCode = snapshot.code;
    seenChatIds = new Set(chatList.map((m) => m.id).filter(Boolean));
    return;
  }
  for (const m of chatList) {
    if (!m?.id || seenChatIds.has(m.id)) continue;
    seenChatIds.add(m.id);
    showPlayerChatBubble(m);
  }
}

function openSpectatorRosterModal() {
  if (!SNAPSHOT) return;
  const spectators = SNAPSHOT.spectators || [];
  openModal(`👁️ รายชื่อผู้เข้าชมในห้อง ${SNAPSHOT.code} (${spectators.length})`, (body, footer) => {
    if (spectators.length === 0) {
      body.innerHTML = '<div class="muted-label">ยังไม่มีผู้เข้าชมในห้องนี้ขณะนี้</div>';
    } else {
      const list = document.createElement('div');
      list.className = 'spectator-roster-list';
      for (const s of spectators) {
        const isMe = s.id === SNAPSHOT.viewerId;
        const item = document.createElement('div');
        item.className = `spectator-name-item ${isMe ? 'is-self' : ''}`;
        item.textContent = `👁️ ${s.name}${isMe ? ' (คุณ)' : ''}`;
        list.appendChild(item);
      }
      body.appendChild(list);
    }

    const hint = document.createElement('div');
    hint.className = 'muted-label';
    hint.style.marginTop = '10px';
    hint.textContent = 'ผู้เข้าชมสามารถดูบอร์ด ไร่องุ่นของทุกคน และร่วมแชทในห้องได้ (ระบบซ่อนไพ่ในมือผู้เล่นทุกคน)';
    body.appendChild(hint);

    const copyBtn = document.createElement('button');
    copyBtn.className = 'btn btn-outline';
    copyBtn.textContent = '🔗 คัดลอกลิงก์เข้าชม';
    copyBtn.onclick = () => {
      SFX.click();
      const url = `${location.origin}/?room=${SNAPSHOT.code}&spectate=1`;
      navigator.clipboard?.writeText(url).then(() => showToast(`คัดลอกลิงก์เข้าชมห้อง ${SNAPSHOT.code} แล้ว!`))
        .catch(() => showToast(`รหัสห้อง: ${SNAPSHOT.code}`));
    };

    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn btn-primary';
    closeBtn.textContent = 'ปิด';
    closeBtn.onclick = closeModal;
    footer.append(copyBtn, closeBtn);
  });
}

function openGoogleSetupHelpModal() {
  openModal('🔐 วิธีเปิดใช้งาน Google Sign-In', (body, footer) => {
    body.innerHTML = `
      <div style="font-size:0.9rem;line-height:1.55;display:flex;flex-direction:column;gap:8px">
        <div class="log-entry"><strong>หมายเหตุ:</strong> ระบบจดจำเซสชัน, กลับเข้าห้องอัตโนมัติ (กันหลุด/รีเฟรช) และเซฟเกมบนเครื่องนี้เปิดใช้งานอยู่แล้วในโหมดผู้เยี่ยมชม</div>
        <p style="margin:4px 0">หากต้องการให้ผู้เล่นล็อกอินด้วย <strong>Google Account</strong> เพื่อเก็บเซฟเกมและกลับเข้าห้องจากเครื่องอื่นได้:</p>
        <ol style="margin:0;padding-left:20px">
          <li>สร้าง OAuth 2.0 Client ID (Web application) ใน Google Cloud Console และใส่ URL เว็บของคุณใน <em>Authorized JavaScript origins</em></li>
          <li>ตั้งค่า Environment Variable <code>GOOGLE_CLIENT_ID</code> (และ <code>AUTH_SECRET</code>) ในไฟล์ <code>.env</code> หรือ Vercel Settings</li>
          <li>รีสตาร์ตเซิร์ฟเวอร์ หรือ Redeploy บน Vercel — ปุ่มเข้าสู่ระบบด้วย Google จะปรากฏโดยอัตโนมัติ</li>
        </ol>
      </div>
    `;
    const ok = document.createElement('button');
    ok.className = 'btn btn-primary';
    ok.textContent = 'เข้าใจแล้ว';
    ok.onclick = closeModal;
    footer.appendChild(ok);
  });
}

function initGoogleSignIn() {
  const slot = $('google-signin-slot');
  if (!slot) return;
  if (AUTH?.authToken) {
    delete slot.dataset.gisRendered;
    slot.innerHTML = '';
    return;
  }
  if (!CONFIG?.googleClientId) {
    delete slot.dataset.gisRendered;
    slot.innerHTML = '';
    const helpBtn = document.createElement('button');
    helpBtn.type = 'button';
    helpBtn.className = 'btn btn-sm btn-outline';
    helpBtn.textContent = '🔐 ตั้งค่า Google Login';
    helpBtn.onclick = () => {
      SFX.click();
      openGoogleSetupHelpModal();
    };
    slot.appendChild(helpBtn);
    return;
  }
  const renderBtn = () => {
    if (!window.google?.accounts?.id) return;
    if (slot.dataset.gisRendered === '1' && slot.childElementCount > 0) return;
    if (!GIS_INITIALIZED) {
      window.google.accounts.id.initialize({
        client_id: CONFIG.googleClientId,
        callback: async ({ credential }) => {
          try {
            const res = await api('/api/auth/google', { credential });
            saveAuth({ authToken: res.authToken, user: res.user });
            const nameInput = $('player-name');
            if (nameInput && !nameInput.value.trim() && res.user?.name) {
              nameInput.value = res.user.name.slice(0, 20);
            }
            showToast(`เข้าสู่ระบบด้วย Google สำเร็จ (${res.user.name})`);
            await fetchAccountOverview();
          } catch (err) {
            showToast(err.message, true);
          }
        },
      });
      GIS_INITIALIZED = true;
    }
    slot.innerHTML = '';
    window.google.accounts.id.renderButton(slot, {
      theme: 'outline',
      size: 'medium',
      shape: 'pill',
      text: 'signin_with',
    });
    slot.dataset.gisRendered = '1';
  };

  if (window.google?.accounts?.id) {
    renderBtn();
  } else if (!document.getElementById('gis-client-script')) {
    const script = document.createElement('script');
    script.id = 'gis-client-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderBtn;
    document.head.appendChild(script);
  }
}

function isAdminUser() {
  return Boolean(ACCOUNT_OVERVIEW?.isAdmin);
}

function formatIdleHint(lastActivityAt, idleTimeoutMs = 600000) {
  if (!lastActivityAt) return 'กำลังเปิดอยู่';
  const idleMin = Math.max(0, Math.floor((Date.now() - Number(lastActivityAt)) / 60000));
  const timeoutMin = Math.max(1, Math.round(Number(idleTimeoutMs || 600000) / 60000));
  if (idleMin <= 0) return 'เพิ่งเคลื่อนไหว';
  const remainMin = Math.max(1, timeoutMin - idleMin);
  return `นิ่ง ${idleMin} นาที (ปิดอัตโนมัติใน ${remainMin} นาที)`;
}

function gameTypeBadgeHtml(gameType) {
  if (gameType === 'azul') return `<span class="game-type-badge azul">${t('gameBadge_azul')}</span>`;
  if (gameType === 'loveletter') return `<span class="game-type-badge loveletter">${t('gameBadge_loveletter')}</span>`;
  if (gameType === 'manila') return `<span class="game-type-badge manila">${t('gameBadge_manila')}</span>`;
  if (gameType === 'shark') return `<span class="game-type-badge shark">${t('gameBadge_shark')}</span>`;
  if (gameType === 'architects') return `<span class="game-type-badge architects">${t('gameBadge_architects')}</span>`;
  if (gameType === 'seasalt') return `<span class="game-type-badge seasalt">${t('gameBadge_seasalt')}</span>`;
  if (gameType === 'ttr') return `<span class="game-type-badge ttr">${t('gameBadge_ttr')}</span>`;
  if (gameType === 'splendor') return `<span class="game-type-badge splendor">${t('gameBadge_splendor')}</span>`;
  if (gameType === 'scout') return `<span class="game-type-badge scout">${t('gameBadge_scout')}</span>`;
  if (gameType === 'sixnimmt') return `<span class="game-type-badge sixnimmt">${t('gameBadge_sixnimmt')}</span>`;
  if (gameType === 'stockpile') return `<span class="game-type-badge stockpile">${t('gameBadge_stockpile')}</span>`;
  if (gameType === 'acquire') return `<span class="game-type-badge acquire">${t('gameBadge_acquire')}</span>`;
  if (gameType === 'chinatown') return `<span class="game-type-badge chinatown">${t('gameBadge_chinatown')}</span>`;
  if (gameType === 'bohnanza') return `<span class="game-type-badge bohnanza">${t('gameBadge_bohnanza')}</span>`;
  return `<span class="game-type-badge">${t('gameBadge_viticulture')}</span>`;
}

function getGameDisplayName(gameType) {
  if (gameType === 'azul') return t('gameName_azul');
  if (gameType === 'loveletter') return t('gameName_loveletter');
  if (gameType === 'manila') return t('gameName_manila');
  if (gameType === 'shark') return t('gameName_shark');
  if (gameType === 'architects') return t('gameName_architects');
  if (gameType === 'seasalt') return t('gameName_seasalt');
  if (gameType === 'ttr') return t('gameName_ttr');
  if (gameType === 'splendor') return t('gameName_splendor');
  if (gameType === 'scout') return t('gameName_scout');
  if (gameType === 'sixnimmt') return t('gameName_sixnimmt');
  if (gameType === 'stockpile') return t('gameName_stockpile');
  if (gameType === 'acquire') return t('gameName_acquire');
  if (gameType === 'chinatown') return t('gameName_chinatown');
  if (gameType === 'bohnanza') return t('gameName_bohnanza');
  return t('gameName_viticulture');
}

function renderLobbyLanguageControls() {
  const slot = $('lobby-lang-slot');
  if (slot) {
    slot.innerHTML = renderLangSwitcherHtml('lobby-lang');
    bindLangSwitchers(slot);
  }
  const hint = $('lobby-top-hint');
  if (hint) {
    hint.textContent = isZh()
      ? '🎲 桌游大厅 • 支持 简体中文 / ภาษาไทย 随时切换'
      : '🎲 Board Game Lounge • รองรับ ภาษาไทย / 简体中文 เปลี่ยนภาษาได้ทันที';
  }
  // Update all 6 game hub cards in lobby
  for (const gt of ALL_GAME_TYPES) {
    const card = document.querySelector(`.game-hub-card[data-game="${gt}"]`);
    if (!card) continue;
    const titleEl = card.querySelector('.game-hub-title');
    const playersEl = card.querySelector('.game-hub-players');
    const subEl = card.querySelector('.game-hub-sub');
    if (titleEl) titleEl.textContent = t(`hubTitle_${gt}`);
    if (playersEl) playersEl.textContent = t(`hubPlayers_${gt}`);
    if (subEl) subEl.textContent = t(`hubSub_${gt}`);
  }
  if ($('btn-lobby-guide')) $('btn-lobby-guide').textContent = t('btnGuide');
  if ($('btn-lobby-practice')) $('btn-lobby-practice').textContent = t('btnPractice');
  if ($('btn-lobby-bot-practice')) $('btn-lobby-bot-practice').textContent = t('btnPlayBotPractice');
}

function getLoveLetterModeMeta(mode) {
  const zh = isZh();
  if (mode === 'long') {
    return {
      shortLabel: zh ? '👑 长局 (8分)' : '👑 เกมยาว (8 แต้ม)',
      desc: zh
        ? '先达 8 分获胜 • 侍卫猜中额外 +1 分 • 牌库抽空比点赢 +2 分 • 间谍存活 +1 分'
        : 'ครบ 8 แต้มก่อนชนะ • ทายทหารยามถูก +1 แต้ม • ปล่อยหมดกองชนะเทียบแต้ม +2 แต้ม • สายลับ +1',
    };
  }
  if (mode === 'classic') {
    return {
      shortLabel: zh ? '📜 经典规则' : '📜 คลาสสิก',
      desc: zh
        ? '2019 标准原版规则（2人=6 / 3人=5 / 4人=4 / 5–6人=3 印章 • 赢轮 +1 • 间谍 +1）'
        : 'กติกามาตรฐาน 2019 (2 คน=6 • 3 คน=5 • 4 คน=4 • 5–6 คน=3 ตรา • ชนะรอบ +1 • สายลับ +1)',
    };
  }
  return {
    shortLabel: zh ? '⚡ 快速局 (5分)' : '⚡ เกมสั้น (5 แต้ม)',
    desc: zh
      ? '先达 5 分获胜 • 侍卫猜中额外 +1 分 • 牌库抽空比点赢 +2 分 • 间谍存活 +1 分'
      : 'ครบ 5 แต้มก่อนชนะ • ทายทหารยามถูก +1 แต้ม • ปล่อยหมดกองชนะเทียบแต้ม +2 แต้ม • สายลับ +1',
  };
}

function renderLobbyLoveLetterModeControls() {
  const grp = $('ll-mode-group');
  if (!grp) return;
  const isLL = selectedGameType === 'loveletter';
  grp.classList.toggle('hidden', !isLL);
  if (!isLL) return;
  const lbl = $('ll-mode-label');
  if (lbl) lbl.textContent = isZh() ? '情书局制（短局 / 长局 / 经典）' : 'รูปแบบเกม Love Letter (สั้น / ยาว / คลาสสิก)';
  document.querySelectorAll('#ll-mode-pills [data-ll-mode]').forEach((btn) => {
    const m = btn.getAttribute('data-ll-mode');
    btn.textContent = getLoveLetterModeMeta(m).shortLabel;
    btn.classList.toggle('active', m === selectedLoveLetterMode);
    btn.onclick = () => {
      SFX.click();
      selectedLoveLetterMode = m;
      try {
        localStorage.setItem('boardgame_ll_mode', m);
      } catch {
        // Ignore storage errors
      }
      renderLobbyLoveLetterModeControls();
    };
  });
  const descEl = $('ll-mode-desc');
  if (descEl) descEl.textContent = getLoveLetterModeMeta(selectedLoveLetterMode).desc;
}

function getAzulBotDifficultyMeta(diff, gameType = 'azul') {
  const key = ['easy', 'normal', 'hard', 'master'].includes(diff) ? diff : 'hard';
  const zh = isZh();
  const labels = {
    easy: { badge: '🌱', shortLabel: zh ? '🌱 简单' : '🌱 ง่าย' },
    normal: { badge: '⚖️', shortLabel: zh ? '⚖️ 普通' : '⚖️ ปกติ' },
    hard: { badge: '🔥', shortLabel: zh ? '🔥 困难' : '🔥 ยาก' },
    master: { badge: '👑', shortLabel: zh ? '👑 大师' : '👑 เซียน' },
  };
  const descs = {
    azul: {
      easy: zh ? '轻松休闲，不做深度规划，适合新手练习基本规则' : 'เล่นสบายๆ ไม่คำนวณล่วงหน้า เหมาะสำหรับมือใหม่ฝึกหัด',
      normal: zh ? '均衡的基础策略，按单步得分与奖励选择，节奏舒适' : 'เล่นตามแผนพื้นฐาน สมดุล สนุกกำลังดี (ระดับบอทดั้งเดิม)',
      hard: zh ? '多步连招规划，精准抢占柱子/雕像/窗户奖励并合理分配百搭' : 'วางแผนหลายจังหวะ เก็บโบนัสเสา/รูปปั้น/หน้าต่างแม่นยำ บริหารตัวแทนดี',
      master: zh ? '全局连招推演、极限百搭拆分、冲刺高分星芒并针对性卡对手颜色' : 'คำนวณคอมโบทั้งรอบ บริหารโจ๊กเกอร์สุดคม เก็บดาวเต็ม และอ่านเกมตัดสีคู่แข่ง',
    },
    manila: {
      easy: zh ? '轻松休闲，基础竞拍与登船，适合新手体验海运规则' : 'เล่นสบายๆ ประมูลและลงเรือแบบพื้นฐาน เหมาะสำหรับมือใหม่',
      normal: zh ? '按基础赔率决策，攻守平衡，节奏舒适' : 'คำนวณความคุ้มค่าพื้นฐาน เล่นสมดุลกำลังดี',
      hard: zh ? '精确计算骰子进港概率，精准押注货船、保险与操控领航员' : 'คำนวณโอกาสลูกเต๋าแท้จริง วางลูกน้องลงเรือ ประกันภัย และใช้ต้นหนแม่นยำ',
      master: zh ? '综合黑市股票资产、联合进港概率、精准控盘港务长与海盗博弈' : 'คำนวณมูลค่าพอร์ตหุ้น + ความน่าจะเป็นรวม + วางแผนประมูลเจ้าท่าและโจรสลัดระดับเซียน',
    },
    shark: {
      easy: zh ? '轻松买卖股票与建楼，不刻意设计商业吞并' : 'ซื้อขายหุ้นและวางตึกแบบสบายๆ ไม่วางแผนกลืนกิจการ',
      normal: zh ? '扩张持股公司并买入上涨股票，风格均衡' : 'ขยายกลุ่มบริษัทที่ถือหุ้นและซื้อหุ้นขาขึ้นแบบสมดุล',
      hard: zh ? '全盘推演落点收益，主动连片拉升股价并寻找吞并机会' : 'จำลองทุกช่องวางตึก หาจังหวะเชื่อมกลุ่มใหญ่และกลืนหุ้นคู่แข่ง',
      master: zh ? '洞悉全员仓位、提前埋伏吃分红、精准策划鲨鱼吞并令对手崩盘' : 'อ่านพอร์ตคู่แข่ง ซื้อดักรับปันผล และวางกับดักฉลามกลืนหุ้นแม่นยำ',
    },
    architects: {
      easy: zh ? '轻松建造体验规则，适合新手熟悉地点效果' : 'เล่นสบายๆ ไม่เร่งปิดเกม เหมาะสำหรับฝึกฝนกติกา',
      normal: zh ? '均衡采集资源、雇佣学徒与建造大教堂' : 'สมดุลระหว่างเก็บทรัพยากร จ้างลูกมือ และสร้างมหาวิหาร',
      hard: zh ? '高效堆叠工人、配齐技能建造并适时抓捕对手' : 'วางแผนซ้อนคนงาน เก็บลูกมือตรงการ์ด และจับกุมคู่แข่งคุ้มทุน',
      master: zh ? '精密计算黑市重置时机塞债务，强势冲刺大教堂高分与行会终局' : 'อ่านจังหวะรีเซ็ตตลาดมืดยัดหนี้คู่แข่ง และคำนวณปิดเกมหอสมาคมระดับเซียน',
    },
    seasalt: {
      easy: zh ? '轻松抽牌配对，不刻意抢叫 STOP' : 'เล่นสบายๆ จั่วไพ่และลงคู่แบบเป็นกันเอง',
      normal: zh ? '适时吃弃牌、凑收集分，平稳推进得分' : 'สมดุลระหว่างหยิบกองทิ้งและสะสมเซ็ตทำแต้ม',
      hard: zh ? '积极组合强力对子与海星三星，精准时机叫停' : 'อ่านจังหวะคู่ Duo / ปลาดาว Trio และประกาศจบรอบแม่นยำ',
      master: zh ? '敏锐估算花色奖励与美人鱼胜势，大胆押注 LAST CHANCE 绝杀' : 'คำนวณโบนัสสี นางเงือก และจังหวะเดิมพัน LAST CHANCE ระดับเซียน',
    },
    ttr: {
      easy: zh ? '休闲修建短线，较少抢占关键通道' : 'ต่อรางสั้นสบายๆ ไม่เน้นดักแย่งเส้นทางสำคัญ',
      normal: zh ? '沿目的车票稳步连接城市，平衡攒牌与修路' : 'วางรางเชื่อมเมืองตามตั๋วภารกิจแบบสมดุล',
      hard: zh ? '利用最短路径算法优选颜色，优先抢占咽喉路线' : 'คำนวณเส้นทางสั้นสุด เก็บสีตรงสาย และชิงเส้นสำคัญก่อนคู่แข่ง',
      master: zh ? '高效联结多张长途车票，竞逐最长连续铁路并冲刺末轮' : 'เชื่อมตั๋วยาวหลายใบพร้อมชิงโบนัสเส้นทางยาวสุด (+10 VP)',
    },
    splendor: {
      easy: zh ? '轻松拿取宝石购买低级矿脉' : 'เล่นสบายๆ หยิบอัญมณีซื้อการ์ดพื้นฐาน',
      normal: zh ? '平衡积累永久折扣与贵族需求' : 'สมดุลระหว่างสะสมส่วนลดและตามเป้าขุนนาง',
      hard: zh ? '精准规划宝石路线、适时预留高分卡并冲刺贵族' : 'วางแผนเก็บเพชรตรงสาย จองการ์ดแต้มสูง และดึงขุนนางแม่นยำ',
      master: zh ? '敏锐卡位抢高分发展卡，高速直冲 15 分并优化少卡胜率' : 'อ่านจังหวะตัดหน้าจองการ์ดและปิดเกม 15 VP โดยใช้จำนวนการ์ดน้อยสุด',
    },
    scout: {
      easy: zh ? '凭直觉打牌，较弱手牌也不刻意保留连招' : 'เล่นตามมือสบายๆ ไม่เก็บไพ่รอคอมโบใหญ่',
      normal: zh ? '会分析手牌正反面并收集顺子/对子' : 'ดูด้านไพ่ Flip เหมาะสมและเชื่อมชุดสเต็ปพื้นฐาน',
      hard: zh ? '精算插牌位置构建超长连牌，善用 Scout & Show 翻盘' : 'คำนวณตำแหน่งเสียบ Scout ปั้นตอง/เรียงยาว และใช้ Scout & Show คม',
      master: zh ? '极致控手牌清零、精准诱导对手送分与抢轮末绝杀' : 'วางแผนล้างมือหมดก่อนและหลอกดูดไพ่เพิ่มแต้มระดับเซียน',
    },
    sixnimmt: {
      easy: zh ? '随机出牌，轻松欢乐' : 'ลงไพ่แบบสุ่ม เล่นสนุกเฮฮา',
      normal: zh ? '尽量靠近行尾放置，避开满行' : 'เลือกเลขต่อท้ายแถวใกล้ๆ หลบช่องที่ 6',
      hard: zh ? '计算各行间距与人数，主动用小牌安全吃少牛头' : 'ประเมินช่องว่างแถวกับจำนวนคน เล่นเลขต่ำเก็บแถวน้อยหัววัวแทนการโดนยัดแถวใหญ่',
      master: zh ? '读牌控节奏、诱导对手撞上 5 张高牛头长龙' : 'อ่านจังหวะจำนวนผู้เล่น ล่อคู่แข่งชนใบที่ 6 กินแถวใหญ่',
    },
    stockpile: {
      easy: zh ? '凭公开消息简单出价与卖股' : 'ประมูลและขายหุ้นตามข่าวสาธารณะสบายๆ',
      normal: zh ? '结合秘密情报避雷并抢低价股堆' : 'ใช้ข้อมูลวงในหลบหุ้นร่วงและเลือกกองคุ้มค่า',
      hard: zh ? '把坏牌暗藏热门堆、好牌藏冷堆，精准拆股' : 'ซ่อนกับดักในกองเด่น ซ่อนหุ้นดีในกองเงียบ กดดันแตกพาร์คม',
      master: zh ? '极致控盘、利用 BOOM/BUST 强制对手破产或自己拆股' : 'ปั่นราคาด้วย BOOM/BUST ทำหุ้นตัวเองแตกพาร์และล่มหุ้นคู่แข่ง',
    },
    acquire: {
      easy: zh ? '随手铺地与买活跃连锁' : 'วางแผ่นและซื้อหุ้นเครือที่เปิดอยู่แบบสบายๆ',
      normal: zh ? '优先扩张已持股连锁酒店' : 'เน้นขยายเครือที่ตัวเองถือหุ้นอยู่',
      hard: zh ? '积极创立连锁抢创始股，争夺大/二股东奖金' : 'เร่งก่อตั้งเครือเอาหุ้นฟรี สู้ชิงโบนัสผู้ถือหุ้นใหญ่และรอง',
      master: zh ? '精算 2:1 换股时机与终局宣言，最大化净资产' : 'คำนวณจังหวะแลกหุ้น 2:1 และชิงประกาศจบเกมเมื่อนำขาด',
    },
    chinatown: {
      easy: zh ? '选邻地开店，较容易接受交易' : 'เลือกที่ติดกัน เปิดร้านง่าย ใจดีรับดีลง่าย',
      normal: zh ? '计算剩余年份公平评估报价' : 'คำนวณรายได้ตามจำนวนปีที่เหลือ รับเฉพาะดีลแฟร์',
      hard: zh ? '积极主动出价收购相邻地块拼凑满组' : 'เดินเกมเสนอซื้อที่ดินข้างเคียงเพื่อปิดเชนครบชุด',
      master: zh ? '精算每回合期望收益，只接受明显有利或双赢交易' : 'ประเมินมูลค่าอนาคตแม่นยำ รับดีลคุ้มค่าเท่านั้น',
    },
    bohnanza: {
      easy: zh ? '基础种植，偶尔赠送多余豆子' : 'ปลูกตามลำดับพื้นฐาน แจกถั่วเกินบ้าง',
      normal: zh ? '优先保住大田并适时买第 3 块田' : 'เน้นรักษากลุ่มถั่วใหญ่และซื้อแปลงที่ 3 เมื่อคุ้ม',
      hard: zh ? '善用免费赠送清掉集市废牌，最大化豆表收益' : 'แจก/แลกถั่วตลาดกลางที่ขวางแปลง ปั่นยอดเก็บเกี่ยวสูง',
      master: zh ? '严格控节奏、避开豆田保护陷阱并精准收割' : 'คุมคิวปลูกและกฎคุ้มครองต้นถั่วแบบเซียน',
    },
  };
  const bank = descs[gameType] || descs.azul;
  return {
    id: key,
    badge: labels[key].badge,
    shortLabel: labels[key].shortLabel,
    desc: bank[key],
  };
}

function renderLobbyAzulBotControls() {
  renderSimpleBotGroup('azul-bot-group', 'azul', 'azul', () => selectedAzulBotDifficulty, (v) => { selectedAzulBotDifficulty = v; }, 'boardgame_azul_bot_difficulty', 'ระดับความเก่งของบอท Azul', '花砖物语 AI 机器人难度');
}

function getSharkModeMeta(mode) {
  const zh = isZh();
  if (mode === 'classic') {
    return {
      shortLabel: zh ? '📜 经典版（四巨头）' : '📜 คลาสสิก (4 บริษัทล้วน)',
      desc: zh
        ? '4大区 + 鲨鱼广场，无黑白特殊塔，公司骰含自由任选面 ★'
        : '4 เขต + Shark Plaza ไม่มีตึกดำ/เทา เต๋าบริษัทมีหน้าเลือกสีอิสระ ★',
    };
  }
  return {
    shortLabel: zh ? '🦈 2022 新版（黑/灰塔）' : '🦈 รุ่นใหม่ 2022 (ตึกดำ/เทา)',
    desc: zh
      ? '4大区 + 鲨鱼广场 + 黑塔现金兼并 / 灰塔阻断路线（推荐）'
      : '4 เขต + Shark Plaza + ตึกดำรับเงินสด & ดูดเชื่อมกลุ่ม / ตึกเทาบล็อกคู่แข่ง (แนะนำ)',
  };
}

function renderLobbyManilaBotControls() {
  renderSimpleBotGroup('manila-bot-group', 'manila', 'manila', () => selectedManilaBotDifficulty, (v) => { selectedManilaBotDifficulty = v; }, 'boardgame_manila_bot_difficulty', 'ระดับความเก่งของบอท Manila', '马尼拉 AI 机器人难度');
}

function renderLobbySharkControls() {
  const grp = $('shark-options-group');
  if (!grp) return;
  const isShark = selectedGameType === 'shark';
  grp.classList.toggle('hidden', !isShark);
  if (!isShark) return;
  if ($('shark-mode-label')) $('shark-mode-label').textContent = isZh() ? '鲨鱼大亨版本规则' : 'รุ่นกติกา Shark';
  document.querySelectorAll('#shark-mode-pills [data-shark-mode]').forEach((btn) => {
    const m = btn.getAttribute('data-shark-mode');
    btn.textContent = getSharkModeMeta(m).shortLabel;
    btn.classList.toggle('active', m === selectedSharkMode);
    btn.onclick = () => {
      SFX.click();
      selectedSharkMode = m;
      try {
        localStorage.setItem('boardgame_shark_mode', m);
      } catch {}
      renderLobbySharkControls();
    };
  });
  if ($('shark-mode-desc')) $('shark-mode-desc').textContent = getSharkModeMeta(selectedSharkMode).desc;

  if ($('shark-bot-label')) $('shark-bot-label').textContent = isZh() ? '鲨鱼大亨 AI 机器人难度' : 'ระดับความเก่งของบอท Shark';
  document.querySelectorAll('#shark-bot-pills [data-shark-diff]').forEach((btn) => {
    const d = btn.getAttribute('data-shark-diff');
    btn.textContent = getAzulBotDifficultyMeta(d).shortLabel;
    btn.classList.toggle('active', d === selectedSharkBotDifficulty);
    btn.onclick = () => {
      SFX.click();
      selectedSharkBotDifficulty = d;
      try {
        localStorage.setItem('boardgame_shark_bot_difficulty', d);
      } catch {}
      renderLobbySharkControls();
    };
  });
  if ($('shark-bot-desc')) $('shark-bot-desc').textContent = getAzulBotDifficultyMeta(selectedSharkBotDifficulty, 'shark').desc;
}

function getArchSideMeta(side) {
  const zh = isZh();
  if (side === 'B') {
    return {
      shortLabel: zh ? '👑 B 面：5 位建筑师' : '👑 Side B (ตัวละคร 5 คน)',
      desc: zh
        ? '每位玩家扮演不同能力的西国建筑师（阿达、卡洛琳、弗雷德里克、鲁道夫、特蕾丝）'
        : 'ผู้เล่นได้กระดานตัวละครเฉพาะตัว 5 แบบ (Ada, Caroline, Frederick, Rudolf, Therese)',
    };
  }
  return {
    shortLabel: zh ? '🏛️ A 面：标准平衡' : '🏛️ Side A (มาตรฐาน)',
    desc: zh
      ? '全员初始美德 7，按顺位获得 3–7 银币，公平竞技'
      : 'ทุกคนเริ่มคุณธรรม 7 เท่ากัน ได้เงินตามลำดับ (3–7 เหรียญ) เล่นง่ายสมดุล',
  };
}

function renderLobbyArchitectsControls() {
  const grp = $('architects-options-group');
  if (!grp) return;
  const isArch = selectedGameType === 'architects';
  grp.classList.toggle('hidden', !isArch);
  if (!isArch) return;

  if ($('arch-side-label')) $('arch-side-label').textContent = isZh() ? '玩家图板 (A 面 / B 面)' : 'กระดานผู้เล่น (Side A / Side B)';
  document.querySelectorAll('#arch-side-pills [data-arch-side]').forEach((btn) => {
    const s = btn.getAttribute('data-arch-side');
    btn.textContent = getArchSideMeta(s).shortLabel;
    btn.classList.toggle('active', s === selectedArchBoardSide);
    btn.onclick = () => {
      SFX.click();
      selectedArchBoardSide = s;
      try {
        localStorage.setItem('boardgame_arch_side', s);
      } catch {}
      renderLobbyArchitectsControls();
    };
  });
  if ($('arch-side-desc')) $('arch-side-desc').textContent = getArchSideMeta(selectedArchBoardSide).desc;

  const bgaBtn = $('arch-bga-toggle');
  if (bgaBtn) {
    bgaBtn.textContent = isZh()
      ? `✨ BGA 扩展微调（轮抽初始学徒 + 自动刷新）：${selectedArchBgaTweaks ? '开启' : '关闭'}`
      : `✨ กติกาเสริม BGA (ดราฟต์ลูกมือเริ่มต้น + รีเฟรชคอลัมน์): ${selectedArchBgaTweaks ? 'เปิด' : 'ปิด'}`;
    bgaBtn.classList.toggle('active', selectedArchBgaTweaks);
    bgaBtn.onclick = () => {
      SFX.click();
      selectedArchBgaTweaks = !selectedArchBgaTweaks;
      try {
        localStorage.setItem('boardgame_arch_bga', selectedArchBgaTweaks ? '1' : '0');
      } catch {}
      renderLobbyArchitectsControls();
    };
  }

  if ($('arch-bot-label')) $('arch-bot-label').textContent = isZh() ? '西国建筑师 AI 机器人难度' : 'ระดับความเก่งของบอท Architects';
  document.querySelectorAll('#arch-bot-pills [data-arch-diff]').forEach((btn) => {
    const d = btn.getAttribute('data-arch-diff');
    btn.textContent = getAzulBotDifficultyMeta(d).shortLabel;
    btn.classList.toggle('active', d === selectedArchBotDifficulty);
    btn.onclick = () => {
      SFX.click();
      selectedArchBotDifficulty = d;
      try {
        localStorage.setItem('boardgame_arch_bot_difficulty', d);
      } catch {}
      renderLobbyArchitectsControls();
    };
  });
  if ($('arch-bot-desc')) $('arch-bot-desc').textContent = getAzulBotDifficultyMeta(selectedArchBotDifficulty, 'architects').desc;
}

function buildLobbyGameOptions(gt) {
  if (gt === 'loveletter') return { gameMode: selectedLoveLetterMode };
  if (gt === 'azul') return { botDifficulty: selectedAzulBotDifficulty };
  if (gt === 'manila') return { botDifficulty: selectedManilaBotDifficulty };
  if (gt === 'shark') return { botDifficulty: selectedSharkBotDifficulty, sharkMode: selectedSharkMode };
  if (gt === 'architects') {
    return {
      botDifficulty: selectedArchBotDifficulty,
      boardSide: selectedArchBoardSide,
      bgaTweaks: selectedArchBgaTweaks,
    };
  }
  if (gt === 'seasalt') {
    return {
      extraSalt: selectedSeaSaltExtraSalt,
      botDifficulty: selectedSeaSaltBotDifficulty,
    };
  }
  if (gt === 'ttr') {
    return { botDifficulty: selectedTtrBotDifficulty };
  }
  if (gt === 'splendor') {
    return { botDifficulty: selectedSplBotDifficulty };
  }
  if (gt === 'scout') {
    return { botDifficulty: selectedScoutBotDifficulty };
  }
  if (gt === 'sixnimmt') {
    return { botDifficulty: selectedSixNimmtBotDifficulty };
  }
  if (gt === 'stockpile') {
    return { botDifficulty: selectedStockpileBotDifficulty, investorPowers: selectedStockpileInvestors };
  }
  if (gt === 'acquire') {
    return { botDifficulty: selectedAcquireBotDifficulty };
  }
  if (gt === 'chinatown') {
    return { botDifficulty: selectedChinatownBotDifficulty };
  }
  if (gt === 'bohnanza') {
    return { botDifficulty: selectedBohnanzaBotDifficulty };
  }
  return {};
}

function renderSimpleBotGroup(groupId, gameKey, prefix, getter, setter, storageKey, labelTh, labelZh) {
  const grp = $(groupId);
  if (!grp) return;
  const active = selectedGameType === gameKey;
  grp.classList.toggle('hidden', !active);
  if (!active) return;
  const lbl = $(`${prefix}-bot-label`);
  if (lbl) lbl.textContent = isZh() ? labelZh : labelTh;
  document.querySelectorAll(`#${prefix}-bot-pills [data-${prefix}-diff]`).forEach((btn) => {
    const d = btn.getAttribute(`data-${prefix}-diff`);
    btn.textContent = getAzulBotDifficultyMeta(d, gameKey).shortLabel;
    btn.classList.toggle('active', d === getter());
    btn.onclick = () => {
      SFX.click();
      setter(d);
      try { localStorage.setItem(storageKey, d); } catch {}
      renderSimpleBotGroup(groupId, gameKey, prefix, getter, setter, storageKey, labelTh, labelZh);
    };
  });
  const desc = $(`${prefix}-bot-desc`);
  if (desc) desc.textContent = getAzulBotDifficultyMeta(getter(), gameKey).desc;
}

function renderLobbyStockpileControls() {
  renderSimpleBotGroup(
    'stockpile-options-group',
    'stockpile',
    'sp',
    () => selectedStockpileBotDifficulty,
    (v) => { selectedStockpileBotDifficulty = v; },
    'boardgame_sp_bot_difficulty',
    'ระดับความเก่งของบอท Stockpile',
    '股票内幕 AI 难度'
  );
  const invBtn = $('sp-investors-toggle');
  if (invBtn && selectedGameType === 'stockpile') {
    invBtn.classList.toggle('active', selectedStockpileInvestors);
    invBtn.textContent = isZh()
      ? (selectedStockpileInvestors ? '🎩 已开启 6 位投资者专属技能' : '🎩 普通模式（无投资者技能）')
      : (selectedStockpileInvestors ? '🎩 เปิดใช้การ์ดนักลงทุน 6 คน (สกิลเฉพาะตัว)' : '🎩 โหมดมาตรฐาน (ปิดพลังนักลงทุน)');
    invBtn.onclick = () => {
      SFX.click();
      selectedStockpileInvestors = !selectedStockpileInvestors;
      try { localStorage.setItem('boardgame_sp_investors', selectedStockpileInvestors ? '1' : '0'); } catch {}
      renderLobbyStockpileControls();
    };
  }
}

function renderLobbyAcquireControls() {
  renderSimpleBotGroup('acquire-options-group', 'acquire', 'aq', () => selectedAcquireBotDifficulty, (v) => { selectedAcquireBotDifficulty = v; }, 'boardgame_aq_bot_difficulty', 'ระดับความเก่งของบอท Acquire', '并购大亨 AI 难度');
}
function renderLobbyChinatownControls() {
  renderSimpleBotGroup('chinatown-options-group', 'chinatown', 'ct', () => selectedChinatownBotDifficulty, (v) => { selectedChinatownBotDifficulty = v; }, 'boardgame_ct_bot_difficulty', 'ระดับความเก่งของบอท Chinatown', '唐人街 AI 难度');
}
function renderLobbyBohnanzaControls() {
  renderSimpleBotGroup('bohnanza-options-group', 'bohnanza', 'bh', () => selectedBohnanzaBotDifficulty, (v) => { selectedBohnanzaBotDifficulty = v; }, 'boardgame_bh_bot_difficulty', 'ระดับความเก่งของบอท Bohnanza', '种豆得豆 AI 难度');
}

function renderLobbySixNimmtControls() {
  renderSimpleBotGroup('sixnimmt-options-group', 'sixnimmt', 'sn', () => selectedSixNimmtBotDifficulty, (v) => { selectedSixNimmtBotDifficulty = v; }, 'boardgame_sn_bot_difficulty', 'ระดับความเก่งของบอท 6 Nimmt!', '谁是牛头王 AI 难度');
}

function renderLobbyScoutControls() {
  renderSimpleBotGroup('scout-options-group', 'scout', 'sc', () => selectedScoutBotDifficulty, (v) => { selectedScoutBotDifficulty = v; }, 'boardgame_sc_bot_difficulty', 'ระดับความเก่งของบอท SCOUT', 'SCOUT 杂技团 AI 难度');
}

function renderLobbySplendorControls() {
  renderSimpleBotGroup('splendor-options-group', 'splendor', 'spl', () => selectedSplBotDifficulty, (v) => { selectedSplBotDifficulty = v; }, 'boardgame_spl_bot_difficulty', 'ระดับความเก่งของบอท Splendor', '璀璨宝石 AI 难度');
}

function renderLobbyTtrControls() {
  renderSimpleBotGroup('ttr-options-group', 'ttr', 'ttr', () => selectedTtrBotDifficulty, (v) => { selectedTtrBotDifficulty = v; }, 'boardgame_ttr_bot_difficulty', 'ระดับความเก่งของบอท Ticket to Ride', '车票之旅 AI 难度');
}

function renderLobbySeaSaltControls() {
  const grp = $('seasalt-options-group');
  if (!grp) return;
  const isSsp = selectedGameType === 'seasalt';
  grp.classList.toggle('hidden', !isSsp);
  if (!isSsp) return;

  if ($('ssp-exp-label')) $('ssp-exp-label').textContent = isZh() ? '海盐与纸牌扩展包设置' : 'ภาคเสริม Sea Salt & Paper';
  const expBtn = $('ssp-extrasalt-toggle');
  if (expBtn) {
    expBtn.textContent = isZh()
      ? `★ 包含 Extra Salt 扩展包（8张新牌：海星/龙虾/水母/海马/蟹群）：${selectedSeaSaltExtraSalt ? '开启' : '关闭'}`
      : `★ รวมภาคเสริม Extra Salt (8 ใบ: ปลาดาว, ล็อบสเตอร์, แมงกะพรุน, ม้าน้ำ, ฝูงปู): ${selectedSeaSaltExtraSalt ? 'เปิด' : 'ปิด'}`;
    expBtn.classList.toggle('active', selectedSeaSaltExtraSalt);
    expBtn.onclick = () => {
      SFX.click();
      selectedSeaSaltExtraSalt = !selectedSeaSaltExtraSalt;
      try {
        localStorage.setItem('boardgame_ssp_extrasalt', selectedSeaSaltExtraSalt ? '1' : '0');
      } catch {}
      renderLobbySeaSaltControls();
    };
  }

  if ($('ssp-bot-label')) $('ssp-bot-label').textContent = isZh() ? '海盐与纸牌 AI 难度' : 'ระดับความเก่งของบอท Sea Salt & Paper';
  document.querySelectorAll('#ssp-bot-pills [data-ssp-diff]').forEach((btn) => {
    const d = btn.getAttribute('data-ssp-diff');
    btn.textContent = getAzulBotDifficultyMeta(d, 'seasalt').shortLabel;
    btn.classList.toggle('active', d === selectedSeaSaltBotDifficulty);
    btn.onclick = () => {
      SFX.click();
      selectedSeaSaltBotDifficulty = d;
      try {
        localStorage.setItem('boardgame_ssp_bot_difficulty', d);
      } catch {}
      renderLobbySeaSaltControls();
    };
  });
  if ($('ssp-bot-desc')) $('ssp-bot-desc').textContent = getAzulBotDifficultyMeta(selectedSeaSaltBotDifficulty, 'seasalt').desc;
}

async function startPracticeVsBot(gameType = selectedGameType) {
  const gt = ['azul', 'loveletter', 'manila', 'shark', 'architects', 'seasalt', 'ttr', 'splendor', 'scout', 'sixnimmt', 'stockpile', 'acquire', 'chinatown', 'bohnanza'].includes(gameType) ? gameType : 'viticulture';
  try {
    SFX.click();
    showToast(t('practiceStarting'));
    const nameInput = $('player-name')?.value?.trim();
    const playerName = nameInput || (isZh() ? '新手玩家' : 'ผู้เล่นฝึกหัด');
    const gameOptions = buildLobbyGameOptions(gt);
    const created = await api('/api/rooms', { name: playerName, color: selectedColor, gameType: gt, gameOptions });
    saveSession({ code: created.code, playerId: created.playerId, token: created.token, role: 'player' });
    const botCount = ['loveletter', 'manila', 'shark', 'architects', 'seasalt', 'ttr', 'splendor', 'scout', 'sixnimmt', 'stockpile', 'acquire', 'chinatown', 'bohnanza'].includes(gt) ? 2 : 1;
    for (let i = 0; i < botCount; i++) {
      await api(`/api/rooms/${created.code}/bot`, {});
    }
    const started = await api(`/api/rooms/${created.code}/start`, {});
    setPracticeCoachEnabled(true);
    applyRoomSnapshot(started.snapshot, started.version, { force: true });
    connectSSE();
    showToast(t('practiceStarted'));
  } catch (err) {
    showToast(err.message, true);
  }
}

function selectLobbyGame(gameType) {
  selectedGameType = ['azul', 'loveletter', 'manila', 'shark', 'architects', 'seasalt', 'ttr', 'splendor', 'scout', 'sixnimmt', 'stockpile', 'acquire', 'chinatown', 'bohnanza'].includes(gameType) ? gameType : 'viticulture';
  try {
    localStorage.setItem('boardgame_selected_game', selectedGameType);
  } catch {
    // Ignore storage errors
  }

  document.querySelectorAll('.game-hub-card').forEach((card) => {
    card.classList.toggle('selected', card.getAttribute('data-game') === selectedGameType);
  });

  const isAzul = selectedGameType === 'azul';
  const isLL = selectedGameType === 'loveletter';
  const isManila = selectedGameType === 'manila';
  const isShark = selectedGameType === 'shark';
  const isArch = selectedGameType === 'architects';
  const isSsp = selectedGameType === 'seasalt';
  const isTtr = selectedGameType === 'ttr';
  const isSpl = selectedGameType === 'splendor';
  const isSc = selectedGameType === 'scout';
  const isSn = selectedGameType === 'sixnimmt';
  const isSp = selectedGameType === 'stockpile';
  const isAq = selectedGameType === 'acquire';
  const isCt = selectedGameType === 'chinatown';
  const isBh = selectedGameType === 'bohnanza';
  const hero = $('hero-banner');
  if (hero) {
    hero.classList.toggle('azul-theme', isAzul);
    hero.classList.toggle('ll-theme', isLL);
    hero.classList.toggle('manila-theme', isManila);
    hero.classList.toggle('shark-theme', isShark);
    hero.classList.toggle('arch-theme', isArch);
    hero.classList.toggle('seasalt-theme', isSsp);
    hero.classList.toggle('ttr-theme', isTtr);
    hero.classList.toggle('splendor-theme', isSpl);
    hero.classList.toggle('scout-theme', isSc);
    hero.classList.toggle('sixnimmt-theme', isSn);
    hero.classList.toggle('stockpile-theme', isSp);
    hero.classList.toggle('acquire-theme', isAq);
    hero.classList.toggle('chinatown-theme', isCt);
    hero.classList.toggle('bohnanza-theme', isBh);
  }

  if ($('hero-badge')) $('hero-badge').textContent = t(`heroBadge_${selectedGameType}`);
  if ($('hero-title')) $('hero-title').textContent = t(`heroTitle_${selectedGameType}`);
  if ($('hero-desc')) $('hero-desc').textContent = t(`heroDesc_${selectedGameType}`);
  if ($('lobby-color-label')) $('lobby-color-label').textContent = selectedGameType === 'viticulture' ? t('colorLabelViti') : t('colorLabelPlayer');
  if ($('btn-create-room')) $('btn-create-room').textContent = t(`createRoom_${selectedGameType}`);
  if ($('guide-rules-title')) $('guide-rules-title').textContent = t(`guideTitle_${selectedGameType}`);
  if ($('guide-rules-list')) $('guide-rules-list').innerHTML = t(`guideHtml_${selectedGameType}`);
  renderLobbyLoveLetterModeControls();
  renderLobbyAzulBotControls();
  renderLobbyManilaBotControls();
  renderLobbySharkControls();
  renderLobbyArchitectsControls();
  renderLobbySeaSaltControls();
  renderLobbyTtrControls();
  renderLobbySplendorControls();
  renderLobbyScoutControls();
  renderLobbySixNimmtControls();
  renderLobbyStockpileControls();
  renderLobbyAcquireControls();
  renderLobbyChinatownControls();
  renderLobbyBohnanzaControls();
  renderLobbyLanguageControls();
}

function getAzulCtx() {
  return {
    CONFIG,
    api,
    sendAction,
    openModal,
    closeModal,
    isModalOpen: () => modalOpen,
    showToast,
    escapeHtml,
    formatChatMessagesHtml,
    colorInfo,
    SFX,
    BGM,
    get soundEnabled() {
      return soundEnabled;
    },
    isMobileOrTabletMode,
    shouldConfirmTouchActions,
    applyApiSnapshot,
    openGameMenuModal: () => openGameMenuFn?.(),
    openSpectatorRosterModal,
    onToggleSound: () => {
      soundEnabled = !soundEnabled;
      SFX.setEnabled(soundEnabled);
      const vBtn = $('btn-hud-sound');
      if (vBtn) vBtn.textContent = soundEnabled ? t('soundOn') : t('soundOff');
      if (soundEnabled) SFX.click();
    },
    t,
    isZh,
    getLang,
    toggleLang,
    localizeText,
    localizeSubtree,
    renderLangSwitcherHtml,
    bindLangSwitchers,
    openGameGuideModal: (gt, opts = {}) => openGameGuideModal(gt, getAzulCtx(), opts),
    startPracticeVsBot,
    canStartPracticeVsBot: () => !SNAPSHOT || !SNAPSHOT.started,
    renderCoachBarHtml,
    isPracticeCoachEnabled,
    setPracticeCoachEnabled: (v) => {
      setPracticeCoachEnabled(v);
      render();
    },
    formatThinkTime,
    getPlayerThinkMs,
    thinkTimerChipHtml,
    getAzulBotDifficultyMeta,
    getBotDifficultyMeta: getAzulBotDifficultyMeta,
    onRefreshRender: () => render(),
    // Clean convenience aliases used by Stockpile / Acquire / Chinatown / Bohnanza UIs
    colorHex: (c) => colorInfo(c)?.hex || '#64748b',
    openGuide: (gt, opts = {}) => openGameGuideModal(gt, getAzulCtx(), opts),
    toggleCoach: () => { setPracticeCoachEnabled(!isPracticeCoachEnabled()); render(); },
    renderCoachBar: (snap) => renderCoachBarHtml(snap),
    toggleSound: () => {
      soundEnabled = !soundEnabled;
      SFX.setEnabled(soundEnabled);
      const vBtn = $('btn-hud-sound');
      if (vBtn) vBtn.textContent = soundEnabled ? t('soundOn') : t('soundOff');
      if (soundEnabled) SFX.click();
    },
    openMenu: () => openGameMenuFn?.(),
    renderLangSwitcher: () => renderLangSwitcherHtml(),
    renderChatHtml: (snap) => `
      <div class="chat-box-wrap" style="display:flex;flex-direction:column;gap:8px">
        <div class="chat-messages">${formatChatMessagesHtml(snap?.chat || [])}</div>
        <form class="chat-form" data-bg-chat-form="1">
          <input type="text" maxlength="200" placeholder="${isZh() ? '输入消息...' : 'พิมพ์ข้อความ...'}" />
          <button type="submit" class="btn btn-sm btn-primary">${isZh() ? '发送' : 'ส่ง'}</button>
        </form>
      </div>`,
    bindChatForm: (rootEl, snap) => {
      const f = rootEl.querySelector('[data-bg-chat-form]');
      if (!f) return;
      f.onsubmit = async (e) => {
        e.preventDefault();
        const inp = f.querySelector('input');
        const text = inp?.value?.trim();
        if (!text) return;
        inp.value = '';
        try {
          const res = await api(`/api/rooms/${snap.code}/chat`, { text });
          applyApiSnapshot(res);
        } catch (err) {
          showToast(err.message, true);
        }
      };
    },
  };
}

function updatePageTitle(game, isMyAction) {
  if (!SNAPSHOT) {
    document.title = t('pageTitleLobby');
    return;
  }
  const gameTitle = getGameDisplayName(SNAPSHOT.gameType);
  if (!game) {
    document.title = isZh() ? `等待房间 ${SNAPSHOT.code} — ${gameTitle}` : `ห้องรอ ${SNAPSHOT.code} — ${gameTitle}`;
    return;
  }
  if (['azul', 'loveletter', 'manila', 'shark', 'architects', 'seasalt', 'ttr', 'splendor', 'scout', 'sixnimmt', 'stockpile', 'acquire', 'chinatown', 'bohnanza'].includes(SNAPSHOT.gameType)) return;
  if (isMyAction) {
    document.title = isZh() ? `🔔 轮到你了！ — ${gameTitle}` : `🔔 ตาคุณแล้ว! — ${gameTitle}`;
    return;
  }
  if (game.phase === 'gameover') {
    document.title = isZh() ? `🏆 游戏结束 — ${gameTitle}` : `🏆 จบเกม — ${gameTitle}`;
    return;
  }
  document.title = isZh()
    ? `第 ${game.year} 年 (${localizeText(phaseLabel(game.phase))}) — ${gameTitle}`
    : `ปีที่ ${game.year} (${phaseLabel(game.phase)}) — ${gameTitle}`;
}

function renderAccountUi() {
  const prof = $('account-profile');
  const logoutBtn = $('btn-google-logout');
  if (prof) {
    if (AUTH?.user) {
      const adminBadge = isAdminUser() ? '<span class="badge-admin">👑 แอดมิน</span>' : '';
      prof.innerHTML = `
        <div class="account-user">
          ${AUTH.user.picture ? `<img class="account-avatar" referrerpolicy="no-referrer" src="${escapeHtml(AUTH.user.picture)}" alt="" />` : '<span class="badge-passed">G</span>'}
          <div>
            <strong>${escapeHtml(AUTH.user.name)}</strong>${adminBadge}
            <div class="muted-label">${escapeHtml(AUTH.user.email || '')} • ผูกบัญชี Google แล้ว</div>
          </div>
        </div>
      `;
      logoutBtn?.classList.remove('hidden');
      const nameInput = $('player-name');
      if (nameInput && !nameInput.value.trim() && AUTH.user.name) {
        nameInput.value = AUTH.user.name.slice(0, 20);
      }
    } else {
      prof.innerHTML = `
        <div>
          <span class="badge-passed">👤 โหมดผู้เยี่ยมชม</span>
          <span class="muted-label">จำเซสชันและเซฟเกมในเบราว์เซอร์นี้อัตโนมัติ (กันหลุด/รีเฟรช)</span>
        </div>
      `;
      logoutBtn?.classList.add('hidden');
    }
  }
  initGoogleSignIn();

  const resumeBanner = $('resume-banner');
  if (resumeBanner) {
    const activeRooms = (ACCOUNT_OVERVIEW.activeRooms || []).filter((r) => !SNAPSHOT || r.code !== SNAPSHOT.code);
    if (!SNAPSHOT && activeRooms.length > 0) {
      resumeBanner.classList.remove('hidden');
      resumeBanner.innerHTML = '<strong>🔄 คุณมีเกมที่เล่นค้างอยู่ — กลับเข้าเล่นต่อได้ทันที:</strong>';
      for (const r of activeRooms) {
        const row = document.createElement('div');
        row.className = 'resume-row';
        row.innerHTML = `
          <div>
            ${gameTypeBadgeHtml(r.gameType)}
            <strong>ห้อง ${escapeHtml(r.code)}</strong> (หัวหน้าห้อง: ${escapeHtml(r.hostName)})
            <span class="muted-label">• ${r.started ? `${phaseLabel(r.phase)} ${r.gameType === 'azul' || r.gameType === 'loveletter' ? `รอบ ${r.year}` : `ปี ${r.year}`}` : `รอเริ่มเกม (${r.playerCount} คน)`}</span>
          </div>
        `;
        const btn = document.createElement('button');
        btn.className = 'btn btn-sm btn-secondary';
        btn.textContent = `🔄 กลับเข้าเกม (${r.code})`;
        btn.onclick = () => {
          SFX.click();
          tryRejoinSessionRoom(r.code, true);
        };
        row.appendChild(btn);
        resumeBanner.appendChild(row);
      }
    } else {
      resumeBanner.classList.add('hidden');
      resumeBanner.innerHTML = '';
    }
  }

  const savesPanel = $('saved-games-panel');
  const savesList = $('saved-games-list');
  if (savesPanel && savesList) {
    const saves = ACCOUNT_OVERVIEW.saves || [];
    if (!SNAPSHOT && saves.length > 0) {
      savesPanel.classList.remove('hidden');
      savesList.innerHTML = '';
      for (const s of saves) {
        const card = document.createElement('div');
        card.className = 'saved-game-card';
        const dt = new Date(s.savedAt).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' });
        const playerBadges = (s.players || [])
          .map((p) => `<span class="badge-passed">${escapeHtml(p.name)}</span>`)
          .join(' ');
        card.innerHTML = `
          <div>
            <div style="font-weight:700;display:flex;align-items:center;gap:6px;flex-wrap:wrap">${gameTypeBadgeHtml(s.gameType)} <span>${escapeHtml(s.title)}</span></div>
            <div class="muted-label">บันทึกเมื่อ ${escapeHtml(dt)} • ${s.gameType === 'azul' || s.gameType === 'loveletter' ? `รอบที่ ${s.year}` : `ปีที่ ${s.year}`} (${phaseLabel(s.phase)})</div>
            <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">${playerBadges}</div>
          </div>
        `;
        const actions = document.createElement('div');
        actions.className = 'saved-game-actions';

        const loadBtn = document.createElement('button');
        loadBtn.className = 'btn btn-sm btn-primary';
        loadBtn.textContent = '▶️ โหลดเล่นต่อ';
        loadBtn.onclick = async () => {
          SFX.coin();
          try {
            const res = await api(`/api/saves/${encodeURIComponent(s.id)}/load`, {});
            saveSession({ code: res.code, playerId: res.playerId, token: res.token });
            applyRoomSnapshot(res.snapshot, res.version, { force: true });
            connectSSE();
            showToast(`โหลดเซฟเข้าห้อง ${res.code} แล้ว! ส่งรหัสให้เพื่อนเข้าที่นั่งเดิมได้เลย`);
          } catch (err) {
            showToast(err.message, true);
          }
        };

        const delBtn = document.createElement('button');
        delBtn.className = 'btn btn-sm btn-kick';
        delBtn.textContent = '🗑️ ลบ';
        delBtn.onclick = () =>
          openConfirmModal('ลบไฟล์เซฟนี้?', `ต้องการลบเซฟ "${s.title}" ถาวรหรือไม่?`, 'ยืนยันลบเซฟ', async () => {
            await api(`/api/saves/${encodeURIComponent(s.id)}`, null, 'DELETE');
            closeModal();
            showToast('ลบไฟล์เซฟแล้ว');
            fetchAccountOverview();
          });

        actions.append(loadBtn, delBtn);
        card.appendChild(actions);
        savesList.appendChild(card);
      }
    } else {
      savesPanel.classList.add('hidden');
      savesList.innerHTML = '';
    }
  }
  if (isZh()) {
    localizeSubtree($('account-bar'), 'zh');
    localizeSubtree($('resume-banner'), 'zh');
    localizeSubtree($('saved-games-panel'), 'zh');
  }
}

async function fetchAccountOverview() {
  try {
    const data = await api('/api/auth/me');
    ACCOUNT_OVERVIEW = data;
    if (AUTH?.authToken && !data.user) {
      saveAuth(null);
    }
  } catch {
    // Ignore transient account check failures
  }
  renderAccountUi();
  if (!SNAPSHOT) refreshPublicRooms();
}

async function refreshPublicRooms() {
  if (SNAPSHOT) return;
  const list = $('public-rooms-list');
  if (!list) return;
  try {
    const data = await api('/api/rooms');
    const allRooms = data.rooms || [];
    const rooms = roomFilterGame === 'all' ? allRooms : allRooms.filter((r) => (r.gameType || 'viticulture') === roomFilterGame);
    if (rooms.length === 0) {
      list.innerHTML = `<div class="muted-label">${
        isZh() ? '当前暂无公开房间，请点击上方按钮「创建房间」开始游戏' : 'ยังไม่มีห้องที่เปิดอยู่ กด "สร้างห้องใหม่" ด้านบนได้เลย'
      }</div>`;
      return;
    }
    list.innerHTML = '';
    const admin = isAdminUser();
    for (const r of rooms) {
      const c = colorInfo(r.hostColor);
      const hasOpenSaveSeat = Boolean(r.fromSave && r.openSeats?.length > 0);
      const canJoin = (!r.started && r.playerCount < r.maxPlayers) || hasOpenSaveSeat;
      const idleHint = formatIdleHint(r.lastActivityAt, r.idleTimeoutMs);
      const card = document.createElement('div');
      card.className = 'public-room-card';
      card.innerHTML = `
        <div class="public-room-meta">
          <div class="public-room-title">
            ${gameTypeBadgeHtml(r.gameType)}
            <span class="color-dot" style="background:${c.hex}"></span>
            <span>ห้องของ ${escapeHtml(r.hostName)}</span>
            <span class="badge-passed">${escapeHtml(r.code)}</span>
          </div>
          <div class="public-room-sub">
            <span>👥 ${r.playerCount}/${r.maxPlayers} คน</span>
            <span>•</span>
            <span>👁️ ผู้ชม ${r.spectatorCount || 0}</span>
            <span>•</span>
            <span>${hasOpenSaveSeat ? `💾 โหลดเซฟ (ว่าง ${r.openSeats.length} ที่นั่ง)` : r.started ? '🎮 กำลังเล่นอยู่' : r.playerCount >= r.maxPlayers ? '🚫 เต็มแล้ว' : '🟢 รอผู้เล่น'}</span>
            <span>•</span>
            <span>🕒 ${escapeHtml(idleHint)}</span>
          </div>
        </div>
      `;
      const actions = document.createElement('div');
      actions.className = 'public-room-actions';

      const btn = document.createElement('button');
      btn.className = `btn btn-sm ${canJoin ? 'btn-secondary' : 'btn-outline'}`;
      btn.textContent = canJoin ? 'เข้าร่วม' : r.started ? 'เล่นอยู่' : 'เต็ม';
      btn.disabled = !canJoin;
      if (canJoin) {
        btn.onclick = () => {
          SFX.click();
          joinRoomByCode(r.code).catch((err) => showToast(err.message, true));
        };
      }
      actions.appendChild(btn);

      const specBtn = document.createElement('button');
      specBtn.className = 'btn btn-sm btn-outline';
      specBtn.textContent = '👁️ เข้าชม';
      specBtn.title = `เข้าชมห้อง ${r.code} ในโหมดผู้เข้าชม`;
      specBtn.onclick = () => {
        SFX.click();
        spectateRoomByCode(r.code).catch((err) => showToast(err.message, true));
      };
      actions.appendChild(specBtn);

      if (admin) {
        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn btn-sm btn-kick';
        closeBtn.textContent = '🗑️ ปิดห้อง';
        closeBtn.title = `ปิดห้อง ${r.code} (สิทธิ์แอดมิน)`;
        closeBtn.onclick = () =>
          openConfirmModal(
            '🛡️ ปิดห้องนี้ (แอดมิน)?',
            `ต้องการปิดห้อง ${r.code} (หัวหน้าห้อง: ${r.hostName}) ทันทีหรือไม่? ผู้เล่นในห้องจะถูกพากลับหน้าแรก`,
            'ยืนยันปิดห้อง',
            async () => {
              await api(`/api/rooms/${encodeURIComponent(r.code)}/close`, {});
              closeModal();
              showToast(`ปิดห้อง ${r.code} เรียบร้อยแล้ว`);
              refreshPublicRooms();
              fetchAccountOverview();
            }
          );
        actions.appendChild(closeBtn);
      }

      card.appendChild(actions);
      list.appendChild(card);
    }
    if (isZh()) localizeSubtree(list, 'zh');
  } catch {
    list.innerHTML = `<div class="muted-label">${isZh() ? '暂时无法加载房间列表' : 'ไม่สามารถโหลดรายการห้องได้ในขณะนี้'}</div>`;
  }
}

function renderColorPicker() {
  const wrap = $('color-picker');
  wrap.innerHTML = '';
  for (const c of CONFIG.PLAYER_COLORS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `color-chip ${selectedColor === c.id ? 'selected' : ''}`;
    btn.innerHTML = `<span class="color-dot" style="background:${c.hex}"></span>${c.name.split(' ')[0]}`;
    btn.onclick = () => {
      SFX.click();
      selectedColor = c.id;
      renderColorPicker();
    };
    wrap.appendChild(btn);
  }
}

function renderLobby() {
  $('lobby-view').classList.remove('hidden');
  hideAllGameViews();
  lastPhaseKey = null;
  wasMyTurn = false;
  resetHandTracker();
  resetTurnAlertState();
  resetAllGameUiStates();
  resetViticultureZoomState();
  cancelPendingTouchConfirm();
  updatePageTitle(null, false);

  if (!SNAPSHOT) {
    clearPlayerChatBubbles();
    $('game-selector-hub')?.classList.remove('hidden');
    $('hero-banner')?.classList.remove('hidden');
    selectLobbyGame(selectedGameType);
    $('account-bar').classList.remove('hidden');
    $('entry-card').classList.remove('hidden');
    $('public-rooms-panel').classList.remove('hidden');
    $('waiting-card').classList.add('hidden');
    fetchAccountOverview();
    refreshPublicRooms();
    if (!PUBLIC_ROOMS_TIMER) {
      PUBLIC_ROOMS_TIMER = setInterval(() => {
        if (!SNAPSHOT && !document.hidden) refreshPublicRooms();
      }, 4000);
    }
    localizeSubtree($('lobby-view'), getLang());
    return;
  }

  stopPublicRoomsPoll();
  $('game-selector-hub')?.classList.add('hidden');
  $('hero-banner')?.classList.add('hidden');
  $('account-bar').classList.add('hidden');
  $('resume-banner').classList.add('hidden');
  $('saved-games-panel').classList.add('hidden');
  $('entry-card').classList.add('hidden');
  $('public-rooms-panel').classList.add('hidden');
  $('waiting-card').classList.remove('hidden');
  const maxPlayers = SNAPSHOT.maxPlayers || (SNAPSHOT.gameType === 'azul' ? 4 : 6);
  const badgeEl = $('waiting-game-badge');
  if (badgeEl) {
    badgeEl.className = `game-type-badge ${SNAPSHOT.gameType !== 'viticulture' ? SNAPSHOT.gameType : ''}`;
    badgeEl.textContent = t(`gameBadge_${SNAPSHOT.gameType || 'viticulture'}`);
  }
  if ($('waiting-max-players')) $('waiting-max-players').textContent = maxPlayers;
  $('waiting-room-code').textContent = SNAPSHOT.code;
  $('waiting-count').textContent = SNAPSHOT.lobby.length;

  const list = $('waiting-player-list');
  list.innerHTML = '';
  const isHost = SNAPSHOT.hostId === SNAPSHOT.viewerId;

  for (const p of SNAPSHOT.lobby) {
    const c = colorInfo(p.color);
    const row = document.createElement('div');
    row.className = 'waiting-player-row';
    const left = document.createElement('div');
    left.className = 'waiting-player-left';
    left.innerHTML = `<span class="color-dot" style="background:${c.hex}"></span><strong>${escapeHtml(p.name)}</strong>`;
    if (p.id === SNAPSHOT.hostId) left.innerHTML += ' <span class="badge-passed">หัวหน้าห้อง</span>';
    if (p.isBot) {
      left.innerHTML += ' <span class="badge-passed">🤖 BOT</span>';
      if (['azul', 'manila', 'shark', 'architects'].includes(SNAPSHOT.gameType)) {
        const diffKey = SNAPSHOT.gameOptions?.botDifficulty || 'hard';
        const diffMeta = getAzulBotDifficultyMeta(diffKey);
        left.innerHTML += ` <span class="azul-bot-diff-chip diff-${escapeHtml(diffMeta.id)}" data-no-i18n="1">${escapeHtml(diffMeta.shortLabel)}</span>`;
      }
    }
    row.appendChild(left);

    if (isHost && p.id !== SNAPSHOT.hostId) {
      if (p.isBot) {
        const rm = document.createElement('button');
        rm.className = 'btn btn-sm btn-ghost';
        rm.textContent = 'ลบ';
        rm.onclick = () =>
          api(`/api/rooms/${SNAPSHOT.code}/bot`, { removeId: p.id })
            .then(applyApiSnapshot)
            .catch((e) => showToast(e.message, true));
        row.appendChild(rm);
      } else {
        const kickBtn = document.createElement('button');
        kickBtn.className = 'btn btn-sm btn-kick';
        kickBtn.textContent = 'เตะออก';
        kickBtn.onclick = () => {
          SFX.click();
          api(`/api/rooms/${SNAPSHOT.code}/kick`, { targetId: p.id })
            .then(applyApiSnapshot)
            .catch((e) => showToast(e.message, true));
        };
        row.appendChild(kickBtn);
      }
    }
    list.appendChild(row);
  }

  const spectators = SNAPSHOT.spectators || [];
  const isSpec = isSpectatorViewer();
  const specBox = $('waiting-spectators-box');
  if (specBox) {
    specBox.classList.toggle('hidden', spectators.length === 0 && !isSpec);
    $('waiting-spectator-count').textContent = spectators.length;
    const specList = $('waiting-spectator-list');
    specList.innerHTML = '';
    for (const s of spectators) {
      const item = document.createElement('span');
      item.className = `spectator-name-item ${s.id === SNAPSHOT.viewerId ? 'is-self' : ''}`;
      item.textContent = `👁️ ${s.name}${s.id === SNAPSHOT.viewerId ? ' (คุณ)' : ''}`;
      specList.appendChild(item);
    }
  }

  const waitLlOpts = $('waiting-ll-options');
  if (waitLlOpts) {
    const isLLRoom = SNAPSHOT.gameType === 'loveletter';
    waitLlOpts.classList.toggle('hidden', !isLLRoom);
    if (isLLRoom) {
      const curMode = SNAPSHOT.gameOptions?.gameMode || 'short';
      const canEdit = isHost && !isSpec;
      const meta = getLoveLetterModeMeta(curMode);
      waitLlOpts.innerHTML = `
        <div class="waiting-ll-options-title">💌 ${isZh() ? '局制与计分规则' : 'รูปแบบเกม & กติกาแต้ม'}</div>
        <div class="ll-mode-pills">
          ${['short', 'long', 'classic']
            .map(
              (m) => `
            <button type="button" class="ll-mode-pill ${m === curMode ? 'active' : ''}" data-wait-ll-mode="${m}" ${canEdit ? '' : 'disabled'}>
              ${getLoveLetterModeMeta(m).shortLabel}
            </button>
          `
            )
            .join('')}
        </div>
        <div class="ll-mode-desc">${meta.desc}</div>
      `;
      if (canEdit) {
        waitLlOpts.querySelectorAll('[data-wait-ll-mode]').forEach((btn) => {
          btn.onclick = async () => {
            const nextMode = btn.getAttribute('data-wait-ll-mode');
            if (!nextMode || nextMode === curMode) return;
            SFX.click();
            selectedLoveLetterMode = nextMode;
            try {
              localStorage.setItem('boardgame_ll_mode', nextMode);
            } catch {}
            try {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, { gameOptions: { gameMode: nextMode } });
              applyApiSnapshot(res);
            } catch (err) {
              showToast(err.message, true);
            }
          };
        });
      }
    }
  }

  const waitAzulOpts = $('waiting-azul-options');
  if (waitAzulOpts) {
    const isAzulRoom = SNAPSHOT.gameType === 'azul';
    waitAzulOpts.classList.toggle('hidden', !isAzulRoom);
    if (isAzulRoom) {
      const curDiff = SNAPSHOT.gameOptions?.botDifficulty || 'hard';
      const canEdit = isHost && !isSpec;
      const meta = getAzulBotDifficultyMeta(curDiff, 'manila');
      waitAzulOpts.innerHTML = `
        <div class="waiting-azul-options-title">🤖 ${isZh() ? 'AI 机器人难度等级' : 'ระดับความเก่งของบอท Azul'}</div>
        <div class="azul-opt-pills">
          ${['easy', 'normal', 'hard', 'master']
            .map(
              (d) => `
            <button type="button" class="azul-opt-pill ${d === curDiff ? 'active' : ''}" data-wait-azul-diff="${d}" ${canEdit ? '' : 'disabled'}>
              ${getAzulBotDifficultyMeta(d).shortLabel}
            </button>
          `
            )
            .join('')}
        </div>
        <div class="azul-opt-desc">${meta.desc}</div>
      `;
      if (canEdit) {
        waitAzulOpts.querySelectorAll('[data-wait-azul-diff]').forEach((btn) => {
          btn.onclick = async () => {
            const nextDiff = btn.getAttribute('data-wait-azul-diff');
            if (!nextDiff || nextDiff === curDiff) return;
            SFX.click();
            selectedAzulBotDifficulty = nextDiff;
            try {
              localStorage.setItem('boardgame_azul_bot_difficulty', nextDiff);
            } catch {}
            try {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, { gameOptions: { botDifficulty: nextDiff } });
              applyApiSnapshot(res);
            } catch (err) {
              showToast(err.message, true);
            }
          };
        });
      }
    }
  }

  const waitManilaOpts = $('waiting-manila-options');
  if (waitManilaOpts) {
    const isManilaRoom = SNAPSHOT.gameType === 'manila';
    waitManilaOpts.classList.toggle('hidden', !isManilaRoom);
    if (isManilaRoom) {
      const curDiff = SNAPSHOT.gameOptions?.botDifficulty || 'hard';
      const canEdit = isHost && !isSpec;
      const meta = getAzulBotDifficultyMeta(curDiff, 'manila');
      waitManilaOpts.innerHTML = `
        <div class="waiting-azul-options-title">⚓ ${isZh() ? '马尼拉 AI 机器人难度等级' : 'ระดับความเก่งของบอท Manila'}</div>
        <div class="azul-opt-pills">
          ${['easy', 'normal', 'hard', 'master']
            .map(
              (d) => `
            <button type="button" class="azul-opt-pill ${d === curDiff ? 'active' : ''}" data-wait-manila-diff="${d}" ${canEdit ? '' : 'disabled'}>
              ${getAzulBotDifficultyMeta(d).shortLabel}
            </button>
          `
            )
            .join('')}
        </div>
        <div class="azul-opt-desc">${meta.desc}</div>
      `;
      if (canEdit) {
        waitManilaOpts.querySelectorAll('[data-wait-manila-diff]').forEach((btn) => {
          btn.onclick = async () => {
            const nextDiff = btn.getAttribute('data-wait-manila-diff');
            if (!nextDiff || nextDiff === curDiff) return;
            SFX.click();
            selectedManilaBotDifficulty = nextDiff;
            try {
              localStorage.setItem('boardgame_manila_bot_difficulty', nextDiff);
            } catch {}
            try {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, { gameOptions: { botDifficulty: nextDiff } });
              applyApiSnapshot(res);
            } catch (err) {
              showToast(err.message, true);
            }
          };
        });
      }
    }
  }

  const waitSharkOpts = $('waiting-shark-options');
  if (waitSharkOpts) {
    const isSharkRoom = SNAPSHOT.gameType === 'shark';
    waitSharkOpts.classList.toggle('hidden', !isSharkRoom);
    if (isSharkRoom) {
      const curDiff = SNAPSHOT.gameOptions?.botDifficulty || 'hard';
      const curMode = SNAPSHOT.gameOptions?.sharkMode || 'modern';
      const canEdit = isHost && !isSpec;
      waitSharkOpts.innerHTML = `
        <div class="waiting-azul-options-title">🦈 ${isZh() ? '鲨鱼大亨版本与 AI 难度' : 'รุ่นกติกา Shark & ระดับบอท'}</div>
        <div class="shark-mode-pills" style="margin-bottom:6px">
          ${['modern', 'classic']
            .map(
              (m) => `
            <button type="button" class="azul-opt-pill ${m === curMode ? 'active' : ''}" data-wait-shark-mode="${m}" ${canEdit ? '' : 'disabled'}>
              ${getSharkModeMeta(m).shortLabel}
            </button>
          `
            )
            .join('')}
        </div>
        <div class="azul-opt-pills">
          ${['easy', 'normal', 'hard', 'master']
            .map(
              (d) => `
            <button type="button" class="azul-opt-pill ${d === curDiff ? 'active' : ''}" data-wait-shark-diff="${d}" ${canEdit ? '' : 'disabled'}>
              ${getAzulBotDifficultyMeta(d).shortLabel}
            </button>
          `
            )
            .join('')}
        </div>
        <div class="azul-opt-desc">${getSharkModeMeta(curMode).desc}</div>
      `;
      if (canEdit) {
        waitSharkOpts.querySelectorAll('[data-wait-shark-mode]').forEach((btn) => {
          btn.onclick = async () => {
            const nextMode = btn.getAttribute('data-wait-shark-mode');
            if (!nextMode || nextMode === curMode) return;
            SFX.click();
            selectedSharkMode = nextMode;
            try {
              localStorage.setItem('boardgame_shark_mode', nextMode);
            } catch {}
            try {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, {
                gameOptions: { sharkMode: nextMode, botDifficulty: curDiff },
              });
              applyApiSnapshot(res);
            } catch (err) {
              showToast(err.message, true);
            }
          };
        });
        waitSharkOpts.querySelectorAll('[data-wait-shark-diff]').forEach((btn) => {
          btn.onclick = async () => {
            const nextDiff = btn.getAttribute('data-wait-shark-diff');
            if (!nextDiff || nextDiff === curDiff) return;
            SFX.click();
            selectedSharkBotDifficulty = nextDiff;
            try {
              localStorage.setItem('boardgame_shark_bot_difficulty', nextDiff);
            } catch {}
            try {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, {
                gameOptions: { sharkMode: curMode, botDifficulty: nextDiff },
              });
              applyApiSnapshot(res);
            } catch (err) {
              showToast(err.message, true);
            }
          };
        });
      }
    }
  }

  const waitArchOpts = $('waiting-arch-options');
  if (waitArchOpts) {
    const isArchRoom = SNAPSHOT.gameType === 'architects';
    waitArchOpts.classList.toggle('hidden', !isArchRoom);
    if (isArchRoom) {
      const curDiff = SNAPSHOT.gameOptions?.botDifficulty || 'hard';
      const curSide = SNAPSHOT.gameOptions?.boardSide || 'A';
      const curBga = Boolean(SNAPSHOT.gameOptions?.bgaTweaks);
      const canEdit = isHost && !isSpec;
      waitArchOpts.innerHTML = `
        <div class="waiting-azul-options-title">🏰 ${isZh() ? '西国建筑师模式与 AI 难度' : 'ตั้งค่า Architects & ระดับบอท'}</div>
        <div class="shark-mode-pills" style="margin-bottom:6px">
          ${['A', 'B']
            .map(
              (s) => `
            <button type="button" class="azul-opt-pill ${s === curSide ? 'active' : ''}" data-wait-arch-side="${s}" ${canEdit ? '' : 'disabled'}>
              ${getArchSideMeta(s).shortLabel}
            </button>
          `
            )
            .join('')}
        </div>
        <div style="margin-bottom:6px">
          <button type="button" class="azul-opt-pill ${curBga ? 'active' : ''}" data-wait-arch-bga="1" ${canEdit ? '' : 'disabled'}>
            ✨ ${isZh() ? 'BGA 扩展微调' : 'กติกาเสริม BGA'}: ${curBga ? (isZh() ? '开启' : 'เปิด') : (isZh() ? '关闭' : 'ปิด')}
          </button>
        </div>
        <div class="azul-opt-pills">
          ${['easy', 'normal', 'hard', 'master']
            .map(
              (d) => `
            <button type="button" class="azul-opt-pill ${d === curDiff ? 'active' : ''}" data-wait-arch-diff="${d}" ${canEdit ? '' : 'disabled'}>
              ${getAzulBotDifficultyMeta(d).shortLabel}
            </button>
          `
            )
            .join('')}
        </div>
        <div class="azul-opt-desc">${getArchSideMeta(curSide).desc}</div>
      `;
      if (canEdit) {
        waitArchOpts.querySelectorAll('[data-wait-arch-side]').forEach((btn) => {
          btn.onclick = async () => {
            const nextSide = btn.getAttribute('data-wait-arch-side');
            if (!nextSide || nextSide === curSide) return;
            SFX.click();
            selectedArchBoardSide = nextSide;
            try {
              localStorage.setItem('boardgame_arch_side', nextSide);
            } catch {}
            try {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, {
                gameOptions: { boardSide: nextSide, bgaTweaks: curBga, botDifficulty: curDiff },
              });
              applyApiSnapshot(res);
            } catch (err) {
              showToast(err.message, true);
            }
          };
        });
        const waitBgaBtn = waitArchOpts.querySelector('[data-wait-arch-bga]');
        if (waitBgaBtn) {
          waitBgaBtn.onclick = async () => {
            SFX.click();
            const nextBga = !curBga;
            selectedArchBgaTweaks = nextBga;
            try {
              localStorage.setItem('boardgame_arch_bga', nextBga ? '1' : '0');
            } catch {}
            try {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, {
                gameOptions: { boardSide: curSide, bgaTweaks: nextBga, botDifficulty: curDiff },
              });
              applyApiSnapshot(res);
            } catch (err) {
              showToast(err.message, true);
            }
          };
        }
        waitArchOpts.querySelectorAll('[data-wait-arch-diff]').forEach((btn) => {
          btn.onclick = async () => {
            const nextDiff = btn.getAttribute('data-wait-arch-diff');
            if (!nextDiff || nextDiff === curDiff) return;
            SFX.click();
            selectedArchBotDifficulty = nextDiff;
            try {
              localStorage.setItem('boardgame_arch_bot_difficulty', nextDiff);
            } catch {}
            try {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, {
                gameOptions: { boardSide: curSide, bgaTweaks: curBga, botDifficulty: nextDiff },
              });
              applyApiSnapshot(res);
            } catch (err) {
              showToast(err.message, true);
            }
          };
        });
      }
    }
  }

  const waitSspOpts = $('waiting-seasalt-options');
  if (waitSspOpts) {
    const isSspRoom = SNAPSHOT.gameType === 'seasalt';
    waitSspOpts.classList.toggle('hidden', !isSspRoom);
    if (isSspRoom) {
      const curDiff = SNAPSHOT.gameOptions?.botDifficulty || 'hard';
      const curExtra = SNAPSHOT.gameOptions?.extraSalt !== false;
      const canEdit = isHost && !isSpec;
      waitSspOpts.innerHTML = `
        <div class="waiting-azul-options-title">🦀 ${isZh() ? '海盐与纸牌设置与 AI 难度' : 'ตั้งค่า Sea Salt & ระดับบอท'}</div>
        <div style="margin-bottom:6px">
          <button type="button" class="azul-opt-pill ${curExtra ? 'active' : ''}" data-wait-ssp-extra="1" ${canEdit ? '' : 'disabled'}>
            ★ ${isZh() ? '包含 Extra Salt 扩展包 (8张)' : 'รวมภาคเสริม Extra Salt (8 ใบ)'}: ${curExtra ? (isZh() ? '开启' : 'เปิด') : (isZh() ? '关闭' : 'ปิด')}
          </button>
        </div>
        <div class="azul-opt-pills">
          ${['easy', 'normal', 'hard', 'master']
            .map(
              (d) => `<button type="button" class="azul-opt-pill ${d === curDiff ? 'active' : ''}" data-wait-ssp-diff="${d}" ${canEdit ? '' : 'disabled'}>
                ${getAzulBotDifficultyMeta(d, 'seasalt').shortLabel}
              </button>`
            )
            .join('')}
        </div>
      `;
      if (canEdit) {
        const expBtn = waitSspOpts.querySelector('[data-wait-ssp-extra]');
        if (expBtn) {
          expBtn.onclick = async () => {
            SFX.click();
            const nextExtra = !curExtra;
            selectedSeaSaltExtraSalt = nextExtra;
            try {
              localStorage.setItem('boardgame_ssp_extrasalt', nextExtra ? '1' : '0');
            } catch {}
            try {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, {
                gameOptions: { extraSalt: nextExtra, botDifficulty: curDiff },
              });
              applyApiSnapshot(res);
            } catch (err) {
              showToast(err.message, true);
            }
          };
        }
        waitSspOpts.querySelectorAll('[data-wait-ssp-diff]').forEach((btn) => {
          btn.onclick = async () => {
            const nextDiff = btn.getAttribute('data-wait-ssp-diff');
            if (!nextDiff || nextDiff === curDiff) return;
            SFX.click();
            selectedSeaSaltBotDifficulty = nextDiff;
            try {
              localStorage.setItem('boardgame_ssp_bot_difficulty', nextDiff);
            } catch {}
            try {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, {
                gameOptions: { extraSalt: curExtra, botDifficulty: nextDiff },
              });
              applyApiSnapshot(res);
            } catch (err) {
              showToast(err.message, true);
            }
          };
        });
      }
    }
  }

  const renderWaitingSimpleBotOptions = (elId, gameKey, prefix, titleTh, titleZh, storageKey, setter) => {
    const el = $(elId);
    if (!el) return;
    const isMatch = SNAPSHOT.gameType === gameKey;
    el.classList.toggle('hidden', !isMatch);
    if (!isMatch) return;
    const curDiff = SNAPSHOT.gameOptions?.botDifficulty || 'hard';
    const canEdit = isHost && !isSpec;
    el.innerHTML = `
      <div class="waiting-azul-options-title">${isZh() ? titleZh : titleTh}</div>
      <div class="azul-opt-pills">
        ${['easy', 'normal', 'hard', 'master']
          .map((d) => `<button type="button" class="azul-opt-pill ${d === curDiff ? 'active' : ''}" data-wait-${prefix}-diff="${d}" ${canEdit ? '' : 'disabled'}>${getAzulBotDifficultyMeta(d, gameKey).shortLabel}</button>`)
          .join('')}
      </div>
    `;
    if (canEdit) {
      el.querySelectorAll(`[data-wait-${prefix}-diff]`).forEach((btn) => {
        btn.onclick = async () => {
          const nextDiff = btn.getAttribute(`data-wait-${prefix}-diff`);
          if (!nextDiff || nextDiff === curDiff) return;
          SFX.click();
          setter(nextDiff);
          try { localStorage.setItem(storageKey, nextDiff); } catch {}
          try {
            const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, { gameOptions: { botDifficulty: nextDiff } });
            applyApiSnapshot(res);
          } catch (err) { showToast(err.message, true); }
        };
      });
    }
  };

  renderWaitingSimpleBotOptions('waiting-ttr-options', 'ttr', 'ttr', '🚂 ระดับบอท Ticket to Ride', '🚂 车票之旅 AI 难度', 'boardgame_ttr_bot_difficulty', (v) => { selectedTtrBotDifficulty = v; });
  renderWaitingSimpleBotOptions('waiting-splendor-options', 'splendor', 'spl', '💎 ระดับบอท Splendor', '💎 璀璨宝石 AI 难度', 'boardgame_spl_bot_difficulty', (v) => { selectedSplBotDifficulty = v; });
  renderWaitingSimpleBotOptions('waiting-scout-options', 'scout', 'sc', '🎪 ระดับบอท SCOUT', '🎪 SCOUT AI 难度', 'boardgame_sc_bot_difficulty', (v) => { selectedScoutBotDifficulty = v; });
  renderWaitingSimpleBotOptions('waiting-sixnimmt-options', 'sixnimmt', 'sn', '🐂 ระดับบอท 6 Nimmt!', '🐂 谁是牛头王 AI 难度', 'boardgame_sn_bot_difficulty', (v) => { selectedSixNimmtBotDifficulty = v; });
  renderWaitingSimpleBotOptions('waiting-acquire-options', 'acquire', 'aq', '🏨 ระดับบอท Acquire', '🏨 并购大亨 AI 难度', 'boardgame_aq_bot_difficulty', (v) => { selectedAcquireBotDifficulty = v; });
  renderWaitingSimpleBotOptions('waiting-chinatown-options', 'chinatown', 'ct', '🏮 ระดับบอท Chinatown', '🏮 唐人街 AI 难度', 'boardgame_ct_bot_difficulty', (v) => { selectedChinatownBotDifficulty = v; });
  renderWaitingSimpleBotOptions('waiting-bohnanza-options', 'bohnanza', 'bh', '🫘 ระดับบอท Bohnanza', '🫘 种豆得豆 AI 难度', 'boardgame_bh_bot_difficulty', (v) => { selectedBohnanzaBotDifficulty = v; });

  const waitSpOpts = $('waiting-stockpile-options');
  if (waitSpOpts) {
    const isSpRoom = SNAPSHOT.gameType === 'stockpile';
    waitSpOpts.classList.toggle('hidden', !isSpRoom);
    if (isSpRoom) {
      const curDiff = SNAPSHOT.gameOptions?.botDifficulty || 'hard';
      const curInv = SNAPSHOT.gameOptions?.investorPowers !== false;
      const canEdit = isHost && !isSpec;
      waitSpOpts.innerHTML = `
        <div class="waiting-azul-options-title">📈 ${isZh() ? '股票内幕设置与 AI 难度' : 'ตั้งค่า Stockpile & ระดับบอท'}</div>
        <div style="margin-bottom:6px">
          <button type="button" class="azul-opt-pill ${curInv ? 'active' : ''}" data-wait-sp-inv="1" ${canEdit ? '' : 'disabled'}>
            🎩 ${isZh() ? '投资者技能' : 'พลังนักลงทุน 6 คน'}: ${curInv ? (isZh() ? '开启' : 'เปิด') : (isZh() ? '关闭' : 'ปิด')}
          </button>
        </div>
        <div class="azul-opt-pills">
          ${['easy', 'normal', 'hard', 'master']
            .map((d) => `<button type="button" class="azul-opt-pill ${d === curDiff ? 'active' : ''}" data-wait-sp-diff="${d}" ${canEdit ? '' : 'disabled'}>${getAzulBotDifficultyMeta(d, 'stockpile').shortLabel}</button>`)
            .join('')}
        </div>
      `;
      if (canEdit) {
        waitSpOpts.querySelector('[data-wait-sp-inv]')?.addEventListener('click', async () => {
          SFX.click();
          const nextInv = !curInv;
          selectedStockpileInvestors = nextInv;
          try { localStorage.setItem('boardgame_sp_investors', nextInv ? '1' : '0'); } catch {}
          try {
            const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, { gameOptions: { investorPowers: nextInv, botDifficulty: curDiff } });
            applyApiSnapshot(res);
          } catch (err) { showToast(err.message, true); }
        });
        waitSpOpts.querySelectorAll('[data-wait-sp-diff]').forEach((btn) => {
          btn.onclick = async () => {
            const nextDiff = btn.getAttribute('data-wait-sp-diff');
            if (!nextDiff || nextDiff === curDiff) return;
            SFX.click();
            selectedStockpileBotDifficulty = nextDiff;
            try { localStorage.setItem('boardgame_sp_bot_difficulty', nextDiff); } catch {}
            try {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/options`, { gameOptions: { investorPowers: curInv, botDifficulty: nextDiff } });
              applyApiSnapshot(res);
            } catch (err) { showToast(err.message, true); }
          };
        });
      }
    }
  }

  $('host-controls').classList.toggle('hidden', !isHost || isSpec);
  const guestMsg = $('guest-wait-msg');
  guestMsg.classList.toggle('hidden', isHost && !isSpec);
  guestMsg.textContent = isSpec
    ? '👁️ คุณกำลังอยู่ในโหมดผู้เข้าชม — รอหัวหน้าห้องเริ่มเกม หรือพูดคุยในแชทด้านล่างได้เลย'
    : 'รอหัวหน้าห้องกดเริ่มเกม...';
  $('btn-add-bot').disabled = SNAPSHOT.lobby.length >= maxPlayers;
  const minPlayers = SNAPSHOT.minPlayers || (SNAPSHOT.gameType === 'azul' || SNAPSHOT.gameType === 'loveletter' ? 2 : 1);
  const startBtn = $('btn-start-game');
  if (startBtn) {
    startBtn.disabled = SNAPSHOT.lobby.length < minPlayers;
    startBtn.textContent =
      SNAPSHOT.lobby.length < minPlayers
        ? `เริ่มเกม (ต้องมีอย่างน้อย ${minPlayers} คน — กด + เพิ่มบอทได้)`
        : 'เริ่มเกมเลย!';
  }

  const waitChat = $('waiting-chat-messages');
  if (waitChat) {
    waitChat.innerHTML = formatChatMessagesHtml(SNAPSHOT.chat);
    waitChat.scrollTop = waitChat.scrollHeight;
  }
  renderLobbyLanguageControls();
  localizeSubtree($('lobby-view'), getLang());
}

// --- Rendering: Active Game ---

function ensureValidWorkerSelection(self) {
  if (!heldWorkerType && self.workersAvailable.regular > 0) {
    selectedWorkerType = 'regular';
    return;
  }
  if (self.workersAvailable[selectedWorkerType] > 0) return;
  heldWorkerType = null;
  for (const wt of ['regular', 'gray', 'grande']) {
    if (self.workersAvailable[wt] > 0) {
      selectedWorkerType = wt;
      return;
    }
  }
}

function getActiveWorkerType() {
  return heldWorkerType || selectedWorkerType;
}

function renderTurnHero(game, self) {
  const banner = $('turn-hero-banner');
  const crest = $('turn-hero-crest');
  const titleEl = $('turn-hero-title');
  const objEl = $('turn-hero-objective');

  const activePlayer = game.players.find((p) => p.id === game.currentTurnPlayerId);
  const fallbackPlayer = activePlayer || self || game.players[0];
  let focusPlayer = fallbackPlayer;
  let isMyAction = false;
  let title = '';
  let objective = '';

  if (game.phase === 'setup') {
    isMyAction = Boolean(self && !self.papaChosen);
    focusPlayer = self || game.players[0];
    title = !self ? '👁️ กำลังชม: เตรียมตัวเล่น' : isMyAction ? '✨ ตาของคุณ: เลือก Papa' : '⏳ รอผู้เล่นอื่น';
    objective = !self ? 'ผู้เล่นกำลังเลือกการ์ด Mama & Papa' : isMyAction ? 'เลือกเงินเพิ่มหรือสิ่งก่อสร้างฟรี' : 'กำลังตั้งค่าเริ่มต้น';
  } else if (game.pendingSwindler) {
    const swindler = game.players.find((p) => p.id === game.pendingSwindler.swindlerId) || fallbackPlayer;
    isMyAction = Boolean(self && game.pendingSwindler.pendingOpponentIds.includes(self.id));
    focusPlayer = isMyAction ? self : swindler;
    title = isMyAction ? '✨ ตาของคุณ: นักต้มตุ๋น!' : '⏳ รอผู้เล่นตอบรับนักต้มตุ๋น';
    objective = isMyAction ? `เลือกว่าจะจ่าย ${swindler.name} 2 ลีรา หรือปล่อยให้ได้ +1 VP` : `${swindler.name} เล่นการ์ดนักต้มตุ๋น`;
  } else if (game.pendingQueen) {
    const queen = game.players.find((p) => p.id === game.pendingQueen.queenPlayerId) || fallbackPlayer;
    const target = game.players.find((p) => p.id === game.pendingQueen.targetPlayerId) || fallbackPlayer;
    isMyAction = Boolean(self && target.id === self.id);
    focusPlayer = isMyAction ? self : queen;
    title = isMyAction ? '✨ ตาของคุณ: ราชินี!' : '⏳ รอผู้เล่นตอบรับราชินี';
    objective = isMyAction
      ? `คุณอยู่ทางขวาของ ${queen.name}: เลือกจ่าย 3 ลีรา, มอบผู้มาเยือน 2 ใบ หรือเสีย 1 VP`
      : `รอ ${target.name} ตอบรับราชินีจาก ${queen.name}`;
  } else if (game.pendingGuestSpeaker) {
    const speaker = game.players.find((p) => p.id === game.pendingGuestSpeaker.speakerId) || fallbackPlayer;
    isMyAction = Boolean(self && game.pendingGuestSpeaker.pendingOpponentIds.includes(self.id));
    focusPlayer = isMyAction ? self : speaker;
    const waitingNames = game.pendingGuestSpeaker.pendingOpponentIds
      .map((id) => game.players.find((p) => p.id === id)?.name)
      .filter(Boolean)
      .join(', ');
    title = isMyAction ? '✨ ตาของคุณ: วิทยากร!' : '⏳ รอผู้เล่นตอบรับวิทยากร';
    objective = isMyAction
      ? `เลือกว่าจะจ่าย 1 ลีรา ฝึกคนงาน 1 ตัว (${speaker.name} ได้ +1 VP) หรือไม่ฝึก`
      : `รอ ${waitingNames || 'ผู้เล่นอื่น'} เลือกฝึกคนงานจากการ์ดวิทยากรของ ${speaker.name}`;
  } else if (game.pendingOpponentChoice) {
    const ch = game.pendingOpponentChoice;
    const source = game.players.find((p) => p.id === ch.sourcePlayerId) || fallbackPlayer;
    isMyAction = Boolean(self && ch.pendingOpponentIds.includes(self.id));
    focusPlayer = isMyAction ? self : source;
    const waitingNames = ch.pendingOpponentIds
      .map((id) => game.players.find((p) => p.id === id)?.name)
      .filter(Boolean)
      .join(', ');
    const cardLabel = ch.visitorName || 'การ์ดผู้มาเยือน';
    const objectiveByType = {
      handyman: isMyAction
        ? `เลือกสร้างสิ่งปลูกสร้างลด ${ch.discount ?? 2} ลีรา (${source.name} ได้ +1 VP) หรือไม่สร้าง`
        : `รอ ${waitingNames || 'ผู้เล่นอื่น'} เลือกสร้างสิ่งปลูกสร้าง (${cardLabel})`,
      banker: isMyAction
        ? `เลือกว่าจะเสีย 1 VP รับ +3 ลีรา หรือไม่แลก`
        : `รอ ${waitingNames || 'ผู้เล่นอื่น'} ตอบรับ (${cardLabel})`,
      volunteer_crew: isMyAction
        ? `เลือกปลูกต้นองุ่น 1 ใบ (${source.name} ได้ +2 ลีรา) หรือไม่ปลูก`
        : `รอ ${waitingNames || 'ผู้เล่นอื่น'} เลือกปลูกต้นองุ่น (${cardLabel})`,
      governor: isMyAction
        ? `เลือกมอบการ์ดผู้มาเยือนฤดูร้อน 1 ใบให้ ${source.name}`
        : `รอ ${waitingNames || 'ผู้เล่นอื่น'} เลือกมอบการ์ดผู้มาเยือน (${cardLabel})`,
      mentor: isMyAction
        ? `เลือกผลิตไวน์สูงสุด 2 ขวด (${source.name} ได้จั่วการ์ด) หรือไม่ทำ`
        : `รอ ${waitingNames || 'ผู้เล่นอื่น'} เลือกผลิตไวน์ (${cardLabel})`,
      motivator: isMyAction
        ? `เลือกว่าจะดึง Grande Worker กลับมาใช้ใหม่ (${source.name} ได้ +1 VP) หรือไม่ดึง`
        : `รอ ${waitingNames || 'ผู้เล่นอื่น'} ตอบรับดึง Grande Worker (${cardLabel})`,
    };
    title = isMyAction ? `✨ ตาของคุณ: ${cardLabel}` : `⏳ รอผู้เล่นตอบรับ ${cardLabel}`;
    objective = objectiveByType[ch.type] || `รอ ${waitingNames || 'ผู้เล่นอื่น'} ตอบรับ (${cardLabel})`;
  } else if (game.pendingVisitorStep) {
    focusPlayer = game.players.find((p) => p.id === game.pendingVisitorStep.playerId) || fallbackPlayer;
    isMyAction = Boolean(self && focusPlayer.id === self.id);
    const vName = game.pendingVisitorStep.visitorName || 'การ์ดผู้มาเยือน';
    title = isMyAction ? `✨ ตาของคุณ: ${vName}` : `⏳ ${focusPlayer.name} กำลังทำขั้นที่ 2`;
    objective =
      game.pendingVisitorStep.type === 'landscaper_plant'
        ? isMyAction
          ? 'จั่วพันธุ์องุ่นแล้ว — เลือกปลูกสูงสุด 1 ใบ หรือกดข้าม'
          : `${focusPlayer.name} จั่วพันธุ์องุ่นแล้ว กำลังเลือกปลูก (${vName})`
        : isMyAction
          ? 'จั่วออเดอร์ไวน์แล้ว — เลือกทำไวน์สูงสุด 2 ขวด หรือกดข้าม'
          : `${focusPlayer.name} จั่วออเดอร์แล้ว กำลังเลือกทำไวน์ (${vName})`;
  } else if (game.pendingCaravan) {
    focusPlayer = game.players.find((p) => p.id === game.pendingCaravan.playerId) || fallbackPlayer;
    isMyAction = Boolean(self && focusPlayer.id === self.id);
    title = isMyAction ? '✨ ตาของคุณ: กองคาราวาน' : `⏳ ${focusPlayer.name} เลือกคาราวาน`;
    objective = 'เลือกเก็บ 2 ใบจาก 4 ใบ';
  } else if (game.pendingBonusVisitor) {
    focusPlayer = game.players.find((p) => p.id === game.pendingBonusVisitor.playerId) || fallbackPlayer;
    isMyAction = Boolean(self && focusPlayer.id === self.id);
    title = isMyAction ? '✨ ตาของคุณ: ผู้มาเยือนใบที่ 2!' : `⏳ ${focusPlayer.name} เล่นใบโบนัส`;
    objective = 'เล่นผู้มาเยือนเพิ่มได้อีก 1 ใบ หรือกดข้าม';
  } else if (game.phase === 'spring') {
    isMyAction = Boolean(self && activePlayer?.id === self.id);
    title = isMyAction ? '✨ ตาของคุณ! (ใบไม้ผลิ)' : `⏳ ตาของ ${activePlayer?.name}`;
    objective = isMyAction ? 'คลิกแถวตื่นนอน (1–7) ที่ส่องแสง' : 'กำลังเลือกแถวตื่นนอน';
  } else if (game.phase === 'summer') {
    isMyAction = Boolean(self && activePlayer?.id === self.id);
    title = isMyAction ? '✨ ตาของคุณ! (ฤดูร้อน)' : `⏳ ตาของ ${activePlayer?.name}`;
    objective = isMyAction ? 'ลาก/คลิกวางคนงานบนช่องสีเหลืองที่ส่องแสง' : 'กำลังวางคนงานฤดูร้อน';
  } else if (game.phase === 'autumn') {
    isMyAction = Boolean(self && self.autumnDrawsRemaining > 0);
    focusPlayer = self || game.players[0];
    title = !self ? '👁️ กำลังชม: ฤดูใบไม้ร่วง' : isMyAction ? `✨ จั่วผู้มาเยือน (${self.autumnDrawsRemaining})` : '⏳ รอจั่วฤดูใบไม้ร่วง';
    objective = isMyAction ? 'เลือกจั่วผู้มาเยือนร้อนหรือหนาว' : 'ทุกคนกำลังจั่วการ์ดผู้มาเยือน';
  } else if (game.phase === 'winter') {
    isMyAction = Boolean(self && activePlayer?.id === self.id);
    title = isMyAction ? '✨ ตาของคุณ! (ฤดูหนาว)' : `⏳ ตาของ ${activePlayer?.name}`;
    objective = isMyAction ? 'ลาก/คลิกวางคนงานบนช่องสีน้ำเงินที่ส่องแสง' : 'กำลังวางคนงานฤดูหนาว';
  } else if (game.phase === 'discard') {
    isMyAction = Boolean(self && self.handCount > 7);
    focusPlayer = self || game.players[0];
    title = !self ? '👁️ กำลังชม: เคลียร์การ์ดสิ้นปี' : isMyAction ? `✨ ทิ้งการ์ดให้เหลือ 7 ใบ` : '⏳ รอทิ้งการ์ดสิ้นปี';
    objective = isMyAction ? `เกินอยู่ ${self.handCount - 7} ใบ` : 'เคลียร์การ์ดสิ้นปี';
  } else if (game.phase === 'gameover') {
    focusPlayer = game.players.find((p) => p.id === game.standings?.[0]?.id) || fallbackPlayer;
    title = `🏆 ผู้ชนะ: ${game.standings?.[0]?.name || ''}`;
    objective = `${game.standings?.[0]?.vp || 0} VP`;
  }

  banner.classList.toggle('my-turn', isMyAction);
  crest.style.background = colorInfo(focusPlayer?.color).hex;
  titleEl.textContent = title;
  objEl.textContent = objective;

  const heldEl = $('held-worker-indicator');
  if (heldWorkerType && isMyAction) {
    const label = heldWorkerType === 'grande' ? 'Grande' : heldWorkerType === 'gray' ? 'เทา' : 'ทั่วไป';
    heldEl.textContent = `✋ ถือ: ${label} (คลิกช่องส่องแสง / Esc)`;
    heldEl.classList.remove('hidden');
  } else {
    heldEl.classList.add('hidden');
  }
  return isMyAction;
}

function updateNewCardTracker(game, self) {
  if (!self.hand) return;
  if (lastTrackedYear !== null && game.year !== lastTrackedYear) {
    newCardIds.clear();
  }
  lastTrackedYear = game.year;
  const currentIds = new Set();
  for (const dk of ['vine', 'summerVisitor', 'order', 'winterVisitor']) {
    for (const c of self.hand[dk] || []) currentIds.add(c.id);
  }
  if (prevHandCardIds === null) {
    prevHandCardIds = currentIds;
    return;
  }
  for (const id of currentIds) {
    if (!prevHandCardIds.has(id)) newCardIds.add(id);
  }
  for (const id of [...newCardIds]) {
    if (!currentIds.has(id)) newCardIds.delete(id);
  }
  prevHandCardIds = currentIds;
}

function updateToggleHandLabel() {
  const newPill = handCollapsed && newCardIds.size > 0 ? ` <span class="hand-new-pill">NEW ${newCardIds.size}</span>` : '';
  $('btn-toggle-hand').innerHTML = handCollapsed ? `🃏 กางไพ่${newPill} ▴` : 'พับลง ▾';
}

function getSeenIntroIds() {
  try {
    return JSON.parse(sessionStorage.getItem('viticulture_seen_intros_v1') || '[]');
  } catch {
    return [];
  }
}

function hasSeenIntro(chronicleId) {
  return Boolean(chronicleId && getSeenIntroIds().includes(chronicleId));
}

function markIntroSeen(chronicleId) {
  if (!chronicleId) return;
  try {
    const next = [...new Set([...getSeenIntroIds(), chronicleId])].slice(-20);
    sessionStorage.setItem('viticulture_seen_intros_v1', JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

function stopIntroTimers() {
  if (introTimer) {
    clearTimeout(introTimer);
    introTimer = null;
  }
  if (introSubTimer) {
    clearTimeout(introSubTimer);
    introSubTimer = null;
  }
}

function closeIntroOverlay(rerender = true) {
  stopIntroTimers();
  introActive = false;
  introReplayMode = false;
  introPaused = false;
  $('intro-overlay')?.classList.add('hidden');
  if (rerender && SNAPSHOT?.game) render();
}

function renderFamilyTreeHtml(chronicle, selfId, game = null) {
  const nodes = chronicle.nodes || [];
  const nodeById = Object.fromEntries(nodes.map((n) => [n.playerId, n]));
  const playerById = Object.fromEntries((game?.players || []).map((p) => [p.id, p]));
  const maxVp = Math.max(0, ...(game?.players || []).map((p) => p.vp || 0));
  const tier1 = nodes.filter((n) => n.tier === 1);
  const tier2 = nodes.filter((n) => n.tier === 2);

  let cardStagger = 0;
  const renderNodeCard = (n) => {
    const c = colorInfo(n.color);
    const parent = n.parentId !== 'root' ? nodeById[n.parentId] : null;
    const isSelf = n.playerId === selfId;
    const liveP = playerById[n.playerId];
    const isLeader = Boolean(liveP && maxVp > 0 && liveP.vp === maxVp);
    const staggerIdx = cardStagger++;
    return `
      <div class="tree-node-card ${isSelf ? 'is-self' : ''} ${isLeader ? 'is-leader' : ''}" style="--stagger:${staggerIdx}">
        <div class="tree-node-color" style="background:${c.hex}"></div>
        <div class="tree-node-head">
          <span class="tree-node-order">ลำดับที่ #${n.order}</span>
          <span class="tree-node-house">${escapeHtml(n.houseTitle)}</span>
        </div>
        <div class="tree-node-name">${escapeHtml(n.name)}${isSelf ? ' (คุณ)' : ''}</div>
        ${
          liveP
            ? `<div class="tree-node-live">${vpIcon(liveP.vp)} ${liraIcon(liveP.lira)}${isLeader ? '<span class="tree-leader-badge">👑 ผู้นำ</span>' : ''}</div>`
            : ''
        }
        <div class="tree-node-parents">
          <img class="tree-mini-avatar" src="${mamaArtPath(null, n.mamaArtIndex)}" alt="Mama" />
          <span>${escapeHtml(n.mamaName)}</span>
          <span>×</span>
          <img class="tree-mini-avatar" src="${papaArtPath(null, n.papaArtIndex)}" alt="Papa" />
          <span>${escapeHtml(n.papaName)}</span>
        </div>
        ${parent ? `<div class="tree-node-parent-link">↳ สืบสายจาก ${escapeHtml(parent.name)} (#${parent.order})</div>` : ''}
      </div>
    `;
  };

  const conflictsHtml = (chronicle.conflicts || [])
    .map((cf, idx) => {
      const pa = nodeById[cf.aId];
      const pb = nodeById[cf.bId];
      const liveA = playerById[cf.aId];
      const liveB = playerById[cf.bId];
      const hasMatchup = cf.aId !== cf.bId && pa && pb;
      const matchupHtml = hasMatchup
        ? `
          <div class="conflict-matchup">
            <span class="conflict-side"><span class="color-dot" style="background:${colorInfo(pa.color).hex}"></span><strong>${escapeHtml(pa.name)}</strong>${liveA ? ` <small>${liveA.vp} VP</small>` : ''}</span>
            <span class="conflict-vs">⚔️</span>
            <span class="conflict-side"><span class="color-dot" style="background:${colorInfo(pb.color).hex}"></span><strong>${escapeHtml(pb.name)}</strong>${liveB ? ` <small>${liveB.vp} VP</small>` : ''}</span>
          </div>
        `
        : '';
      return `
        <div class="conflict-card" style="--stagger:${idx + cardStagger}">
          <div class="conflict-tag">🔥 ${escapeHtml(cf.tag)}</div>
          ${matchupHtml}
          <div class="conflict-text">${escapeHtml(cf.text)}</div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="dynasty-tree">
      <div class="tree-root-card">
        <div class="tree-root-art" style="background-image:url('/assets/art-founder-crest.jpg')"></div>
        <div class="tree-root-content">
          <div class="tree-root-title">🏛️ ${escapeHtml(chronicle.founderTitle)}</div>
          <div class="tree-root-name">${escapeHtml(chronicle.founderName)}</div>
          <div class="tree-root-premise">${escapeHtml(chronicle.premise)}</div>
        </div>
      </div>
      <div class="tree-tier">${tier1.map(renderNodeCard).join('')}</div>
      ${tier2.length > 0 ? `<div class="tree-tier tier-two">${tier2.map(renderNodeCard).join('')}</div>` : ''}
    </div>
    <div class="conflict-scroll">
      <div class="conflict-header">⚔️ เรื่องราวความขัดแย้งระหว่างสายตระกูล</div>
      <div class="conflict-grid">${conflictsHtml}</div>
    </div>
  `;
}

function startGameIntro(game, { startAtTree = false } = {}) {
  const overlay = $('intro-overlay');
  const chronicle = game?.familyChronicle;
  if (!overlay || !chronicle || !game.players?.length) return;

  stopIntroTimers();
  closeModal();
  introActive = true;
  introPaused = false;
  introReplayMode = startAtTree || game.phase !== 'setup' || Boolean(getSelf(game)?.papaChosen);
  introStepIndex = startAtTree ? game.players.length : 0;
  overlay.classList.remove('hidden');

  const renderIntroStep = () => {
    stopIntroTimers();
    overlay.scrollTop = 0;
    const curGame = SNAPSHOT?.game || game;
    const players = curGame.players || [];
    const curChronicle = curGame.familyChronicle || chronicle;
    const self = getSelf(curGame);
    const total = players.length;

    const dotsHtml = [
      ...players.map(
        (pl, i) =>
          `<button class="intro-dot ${i < introStepIndex ? 'done' : i === introStepIndex ? 'active' : ''}" type="button" data-intro-step="${i}" title="ดู ${escapeHtml(pl.name)}"></button>`
      ),
      `<button class="intro-dot ${introStepIndex >= total ? 'active' : ''}" type="button" data-intro-step="${total}" title="ดูผังตระกูลและปมขัดแย้ง"></button>`,
    ].join('');

    const bindDotClicks = () => {
      overlay.querySelectorAll('[data-intro-step]').forEach((dot) => {
        dot.onclick = () => {
          SFX.click();
          introStepIndex = Number(dot.dataset.introStep);
          renderIntroStep();
        };
      });
    };

    if (introStepIndex < total) {
      const p = players[introStepIndex];
      const node = curChronicle.nodes?.find((n) => n.playerId === p.id);
      const icons = mamaPapaIconsHtml(p);
      const c = colorInfo(p.color);
      const isLastPlayer = introStepIndex === total - 1;

      SFX.cardSwoosh();
      introSubTimer = setTimeout(() => {
        SFX.cardSwoosh();
        SFX.coin();
      }, 220);

      overlay.innerHTML = `
        <div class="intro-stage">
          <div class="intro-topbar">
            <span class="intro-step-pill">🎭 เปิดตัวพ่อแม่ผู้ก่อตั้งไร่ (${introStepIndex + 1}/${total})</span>
            <div class="intro-dots">${dotsHtml}</div>
            <button id="intro-btn-skip-all" class="btn btn-sm btn-ghost" type="button">ข้ามทั้งหมด ✕</button>
          </div>

          <div class="intro-player-banner">
            <div class="intro-player-left">
              <span class="intro-order-badge">ลำดับที่ #${introStepIndex + 1}</span>
              <span class="color-dot" style="background:${c.hex};width:14px;height:14px"></span>
              <span class="intro-player-name">${escapeHtml(p.name)}${self && p.id === self.id ? ' (คุณ)' : ''}</span>
            </div>
            <span class="intro-house-badge">${escapeHtml(node?.houseTitle || '')}</span>
          </div>

          <div class="intro-cards-stage" key="${introStepIndex}">
            <div class="intro-portrait-slot fly-left">
              <div class="portrait-oval"><img src="${mamaArtPath(p.mama)}" alt="Mama" /></div>
              <div class="ribbon-banner">MAMA ${escapeHtml(p.mama.name)}</div>
              <div class="portrait-icons">${icons.mamaIcons}</div>
              <div class="portrait-desc">${escapeHtml(p.mama.desc)}</div>
            </div>
            <div class="intro-crest-mid">&amp;</div>
            <div class="intro-portrait-slot fly-right">
              <div class="portrait-oval"><img src="${papaArtPath(p.papa)}" alt="Papa" /></div>
              <div class="ribbon-banner">PAPA ${escapeHtml(p.papa.name)}</div>
              <div class="portrait-icons">${icons.papaIcons}</div>
              <div class="portrait-desc">${escapeHtml(p.papa.desc)}</div>
            </div>
          </div>

          <div class="intro-progress-track"><div id="intro-progress-fill" class="intro-progress-fill ${introPaused ? 'is-paused' : ''}"></div></div>

          <div class="intro-footer">
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button id="intro-btn-to-tree" class="btn btn-sm btn-outline" type="button">🌳 ข้ามไปดูผังตระกูล</button>
              <button id="intro-btn-pause" class="btn btn-sm btn-outline" type="button">${introPaused ? '▶️ เล่นต่อ' : '⏸️ พักดู'}</button>
            </div>
            <div class="intro-footer-actions">
              <button id="intro-btn-next" class="btn btn-primary" type="button">${isLastPlayer ? '🌳 ดูผังตระกูล ➔' : 'คนถัดไป ➔'}</button>
            </div>
          </div>
        </div>
      `;

      bindDotClicks();
      overlay.querySelector('#intro-btn-skip-all').onclick = () => {
        SFX.click();
        closeIntroOverlay(true);
      };
      overlay.querySelector('#intro-btn-to-tree').onclick = () => {
        SFX.click();
        introStepIndex = total;
        renderIntroStep();
      };
      overlay.querySelector('#intro-btn-next').onclick = () => {
        SFX.click();
        introStepIndex += 1;
        renderIntroStep();
      };

      const scheduleAdvance = (delayMs = 3400) => {
        clearTimeout(introTimer);
        if (introPaused) return;
        introTimer = setTimeout(() => {
          introStepIndex += 1;
          renderIntroStep();
        }, delayMs);
      };

      const pauseBtn = overlay.querySelector('#intro-btn-pause');
      const fillEl = overlay.querySelector('#intro-progress-fill');
      pauseBtn.onclick = () => {
        SFX.click();
        introPaused = !introPaused;
        pauseBtn.textContent = introPaused ? '▶️ เล่นต่อ' : '⏸️ พักดู';
        fillEl?.classList.toggle('is-paused', introPaused);
        if (introPaused) {
          clearTimeout(introTimer);
        } else {
          scheduleAdvance(2000);
        }
      };

      scheduleAdvance(3400);
      return;
    }

    SFX.dramaChord();
    SFX.fanfare();
    const canChoosePapa = !introReplayMode && Boolean(self) && curGame.phase === 'setup' && !self.papaChosen;

    overlay.innerHTML = `
      <div class="intro-stage">
        <div class="intro-topbar">
          <span class="intro-step-pill">🌳 แผนผังลำดับตระกูล &amp; ปมความขัดแย้ง</span>
          <div class="intro-dots">${dotsHtml}</div>
          <button id="intro-btn-close-top" class="btn btn-sm btn-ghost" type="button">✕</button>
        </div>

        ${renderFamilyTreeHtml(curChronicle, self?.id, curGame)}

        <div class="intro-footer">
          <button id="intro-btn-replay" class="btn btn-outline" type="button">🎬 ดูเปิดตัวพ่อแม่อีกครั้ง</button>
          <div class="intro-footer-actions">
            <button id="intro-btn-enter" class="btn btn-primary btn-lg" type="button">${canChoosePapa ? '🍷 เข้าสู่เกม (เลือกการ์ด Papa)' : '✓ เข้าสู่กระดาน'}</button>
          </div>
        </div>
      </div>
    `;

    bindDotClicks();
    overlay.querySelector('#intro-btn-close-top').onclick = () => {
      SFX.click();
      closeIntroOverlay(true);
    };
    overlay.querySelector('#intro-btn-replay').onclick = () => {
      SFX.click();
      introPaused = false;
      introStepIndex = 0;
      renderIntroStep();
    };
    overlay.querySelector('#intro-btn-enter').onclick = () => {
      SFX.coin();
      closeIntroOverlay(true);
    };
  };

  renderIntroStep();
}

function render() {
  if (!CONFIG) return;
  if (!SNAPSHOT || !SNAPSHOT.started || !SNAPSHOT.game) {
    BGM.setTheme('lobby');
    updateFloatingBgmBtn();
    closeIntroOverlay(false);
    renderLobby();
    return;
  }

  stopPublicRoomsPoll();
  $('lobby-view').classList.add('hidden');

  const activeGt = SNAPSHOT.gameType || SNAPSHOT.game.gameType || 'viticulture';
  BGM.setTheme(activeGt);
  updateFloatingBgmBtn();
  const entry = GAME_RENDERERS[activeGt];
  if (entry) {
    hideAllGameViews();
    closeIntroOverlay(false);
    const viewRoot = $(`${activeGt}-game-view`);
    viewRoot.classList.remove('hidden');
    entry.render(viewRoot, SNAPSHOT, getAzulCtx());
    if (entry.localize) localizeSubtree(viewRoot, getLang());
    return;
  }

  hideAllGameViews();
  $('game-view').classList.remove('hidden');

  const game = SNAPSHOT.game;
  const self = getSelf(game) || null;
  const isSpec = !self || isSpectatorViewer();
  const spectators = SNAPSHOT.spectators || [];

  $('hand-dock').classList.toggle('collapsed', !isSpec && handCollapsed);
  $('hand-dock').classList.toggle('spectator-mode', isSpec);

  const hudSpecBtn = $('btn-hud-spectators');
  if (hudSpecBtn) {
    hudSpecBtn.classList.toggle('hidden', spectators.length === 0 && !isSpec);
    $('hud-spectator-count').textContent = spectators.length;
  }
  const dockSpecCount = $('spectator-dock-count');
  if (dockSpecCount) dockSpecCount.textContent = spectators.length;

  if (self) {
    ensureValidWorkerSelection(self);
    updateNewCardTracker(game, self);
    updateToggleHandLabel();
  }

  const isMyTurn = Boolean(self && game.currentTurnPlayerId === self.id);
  $('hud-year').textContent = game.solo ? `ปีที่ ${game.year}/${game.maxSoloYears}` : `ปีที่ ${game.year}`;
  $('hud-phase').textContent = phaseLabel(game.phase);
  $('hud-code').textContent = SNAPSHOT.code;
  $('board-container').setAttribute('data-phase', game.phase);

  const isMyAction = renderTurnHero(game, self);
  updatePageTitle(game, isMyAction);
  checkSeasonAndTurnFeedback(game, self, isMyAction);
  renderScoreboard(game, self);
  renderHandCenterStatus(game, self, isMyTurn);
  renderDecksBar(game, self);
  renderWakeUp(game, self, isMyTurn);
  renderSpatialSeasonActions(game, self, isMyTurn);
  renderOxCart(game, self, isMyTurn);
  renderSeasonScroll(game);
  renderResidualCompass(game);
  renderVpTrack(game);
  renderVineyardMat(game, self);
  renderHandDock(self);
  renderSidebar(game);
  triggerFlyingDraws(game, self);
  if (
    !introActive &&
    game.familyChronicle?.id &&
    !hasSeenIntro(game.familyChronicle.id) &&
    !modalOpen
  ) {
    if (self && game.phase === 'setup' && !self.papaChosen) {
      markIntroSeen(game.familyChronicle.id);
      startGameIntro(game, { startAtTree: false });
    } else if (!self) {
      markIntroSeen(game.familyChronicle.id);
      startGameIntro(game, { startAtTree: game.phase !== 'setup' });
    } else {
      const hasUrgentPrompt =
        game.phase === 'discard' ||
        game.phase === 'gameover' ||
        (game.pendingSwindler && game.pendingSwindler.pendingOpponentIds.includes(self.id)) ||
        (game.pendingQueen && game.pendingQueen.targetPlayerId === self.id) ||
        (game.pendingGuestSpeaker && game.pendingGuestSpeaker.pendingOpponentIds.includes(self.id)) ||
        (game.pendingOpponentChoice && game.pendingOpponentChoice.pendingOpponentIds.includes(self.id)) ||
        (game.pendingCaravan && game.pendingCaravan.playerId === self.id) ||
        (game.pendingVisitorStep && game.pendingVisitorStep.playerId === self.id);
      if (!hasUrgentPrompt) {
        markIntroSeen(game.familyChronicle.id);
        startGameIntro(game, { startAtTree: game.phase !== 'setup' });
      }
    }
  }
  const hudLangBtn = $('btn-hud-lang');
  if (hudLangBtn) {
    hudLangBtn.textContent = t('langSwitchLabel');
    hudLangBtn.title = t('langSwitchTitle');
  }
  const hudPracBtn = $('btn-hud-practice');
  if (hudPracBtn) hudPracBtn.textContent = t('btnPracticeShort');
  const coachSlot = $('viti-coach-slot');
  if (coachSlot) {
    coachSlot.innerHTML = renderCoachBarHtml(SNAPSHOT);
    const dismissBtn = coachSlot.querySelector('[data-coach-dismiss]');
    if (dismissBtn) {
      dismissBtn.onclick = () => {
        SFX.click();
        setPracticeCoachEnabled(false);
        render();
      };
    }
    const openBtn = coachSlot.querySelector('[data-coach-open-guide]');
    if (openBtn) {
      openBtn.onclick = () => {
        SFX.click();
        openGameGuideModal('viticulture', getAzulCtx(), { initialTab: 'guide' });
      };
    }
  }
  handleAutomaticModals(game, self);
  localizeSubtree($('game-view'), getLang());
  if ($('season-splash')) localizeSubtree($('season-splash'), getLang());
  if ($('intro-overlay') && !$('intro-overlay').classList.contains('hidden')) {
    localizeSubtree($('intro-overlay'), getLang());
  }
}

function renderScoreboard(game, self) {
  const strip = $('scoreboard-strip');
  strip.innerHTML = '';
  const targetId = inspectedPlayerId || self?.id || game.currentTurnPlayerId || game.players[0]?.id;
  const maxVp = Math.max(0, ...game.players.map((pl) => pl.vp || 0));

  for (const p of game.players) {
    const c = colorInfo(p.color);
    const prev = prevPlayerStats.get(p.id);
    const gainedStat = Boolean(prev && (p.vp > prev.vp || p.lira > prev.lira));
    prevPlayerStats.set(p.id, { vp: p.vp, lira: p.lira });

    const card = document.createElement('div');
    card.className = 'score-card';
    card.dataset.playerId = p.id;
    if (p.id === game.currentTurnPlayerId && ['spring', 'summer', 'winter'].includes(game.phase)) {
      card.classList.add('active-turn');
    }
    if (p.id === targetId) card.classList.add('inspected');
    if (gainedStat) card.classList.add('stat-bump');

    const wTotal = p.workersAvailable.regular + p.workersAvailable.grande + p.workersAvailable.gray;
    const hc = p.handCounts || { vine: 0, summerVisitor: 0, order: 0, winterVisitor: 0 };
    const leaderCrown = maxVp > 0 && p.vp === maxVp ? '<span class="score-leader-crown" title="ผู้นำคะแนนตระกูล">👑</span>' : '';
    card.innerHTML = `
      <span class="score-name"><span class="color-dot" style="background:${c.hex}"></span>${leaderCrown}<span class="score-name-label">${escapeHtml(p.name)}</span>${self && p.id === self.id ? ' <small>(คุณ)</small>' : ''}</span>
      <div class="score-metrics">
        ${vpIcon(p.vp)}
        ${liraIcon(p.lira)}
        ${residualIcon(p.residual)}
        <span title="คนงานเหลือ">${meepleSvg(c.hex, '#24140a', 'regular', 14)} ${wTotal}</span>
        <span>${cardIcon('vine', hc.vine)}${cardIcon('summerVisitor', hc.summerVisitor)}${cardIcon('order', hc.order)}${cardIcon('winterVisitor', hc.winterVisitor)}</span>
        ${thinkTimerChipHtml(SNAPSHOT, p.id, { compact: true })}
        ${p.passed ? '<span class="badge-passed">ผ่าน</span>' : ''}
      </div>
    `;
    card.onclick = () => {
      SFX.click();
      inspectedPlayerId = self && p.id === self.id ? null : p.id;
      renderVineyardMat(game, self);
      renderScoreboard(game, self);
    };
    strip.appendChild(card);
  }
}

function renderDecksBar(game, self) {
  const bar = $('board-decks-bar');
  bar.innerHTML = '';
  const autumnPick = Boolean(self && game.phase === 'autumn' && self.autumnDrawsRemaining > 0);
  const defs = [
    { key: 'vine', title: '🌱 ต้นองุ่น' },
    { key: 'summerVisitor', title: '☀️ ร้อน', autumn: true },
    { key: 'order', title: '📜 ออเดอร์' },
    { key: 'winterVisitor', title: '❄️ หนาว', autumn: true },
  ];

  for (const d of defs) {
    const canDrawHere = autumnPick && d.autumn;
    const pair = document.createElement('div');
    pair.className = `deck-pair ${canDrawHere ? 'spotlight-deck glow-action' : ''}`;
    const topDiscard = game.discardTops?.[d.key];
    const discardCnt = game.discardCounts?.[d.key] || 0;
    pair.innerHTML = `
      <div class="deck-stack-box" data-deck-stack="${d.key}" style="background-image:url('${deckBackPath(d.key)}')">
        <span class="deck-count-pill">${game.deckCounts[d.key]}</span>
      </div>
      <div class="discard-recess ${d.key}">
        <span style="font-weight:700">${d.title}</span>
        <span class="discard-top-name">${topDiscard ? escapeHtml(topDiscard.name) : `ทิ้ง (${discardCnt})`}</span>
      </div>
    `;
    if (canDrawHere) {
      pair.onclick = () => sendAction({ type: 'draw_autumn', deck: d.key });
    }
    bar.appendChild(pair);
  }
}

function wakeUpBonusHtml(row) {
  switch (row) {
    case 1: return '<span style="color:#654c3b">—</span>';
    case 2: return `${cardIcon('vine', '+1')}`;
    case 3: return `${cardIcon('order', '+1')}`;
    case 4: return `${liraIcon(1)}`;
    case 5: return `${cardIcon('summerVisitor', '?')}/${cardIcon('winterVisitor', '?')}`;
    case 6: return `${vpIcon('+1')}`;
    case 7: return `<span>🩶👷</span>`;
    default: return '';
  }
}

function renderWakeUp(game, self, isMyTurn) {
  const wrap = $('wakeup-rows');
  wrap.innerHTML = '';
  const canPick = game.phase === 'spring' && isMyTurn;

  for (const item of CONFIG.WAKE_UP_CHART) {
    const occupantId = game.wakeUp[item.row];
    const occ = occupantId ? game.players.find((p) => p.id === occupantId) : null;
    const btn = document.createElement('button');
    const available = canPick && !occ;
    btn.className = `wakeup-row ${available ? 'glow-action' : ''}`;
    btn.disabled = !available;
    btn.title = item.bonusText;
    const occHtml = occ
      ? `<span class="rooster-token ${occ.passed && game.phase === 'summer' ? 'passed' : ''}" style="background:${colorInfo(occ.color).hex};color:${colorInfo(occ.color).text}">🐓</span>`
      : '';
    btn.innerHTML = `
      <span class="wakeup-num">${item.row}</span>
      <span class="wakeup-bonus">${wakeUpBonusHtml(item.row)}</span>
      <span class="rooster-track">${occHtml}</span>
    `;
    if (available) {
      btn.onclick = () => {
        SFX.click();
        if (item.bonus.type === 'visitor_choice') {
          openModal('🌅 ยืนยันเลือกตื่นนอน — แถวที่ 5', (body, footer) => {
            const p = document.createElement('p');
            p.innerHTML = `<strong>ลำดับที่ 5:</strong> ได้เล่นเป็นลำดับ 5 ของฤดูกาล พร้อมเลือกจั่วการ์ดผู้มาเยือน 1 ใบ:`;
            body.appendChild(p);
            for (const opt of [
              { type: 'summer', label: `${cardIcon('summerVisitor', '+1', true)} ยืนยันแถว 5 + จั่วผู้มาเยือนฤดูร้อน 1 ใบ` },
              { type: 'winter', label: `${cardIcon('winterVisitor', '+1', true)} ยืนยันแถว 5 + จั่วผู้มาเยือนฤดูหนาว 1 ใบ` },
            ]) {
              const b = document.createElement('button');
              b.className = 'choice-card';
              b.innerHTML = opt.label;
              b.onclick = () => sendAction({ type: 'choose_wakeup', row: item.row, visitorType: opt.type });
              body.appendChild(b);
            }
            const cancelBtn = document.createElement('button');
            cancelBtn.className = 'btn btn-outline';
            cancelBtn.textContent = 'ยกเลิก';
            cancelBtn.onclick = closeModal;
            footer.appendChild(cancelBtn);
          });
        } else {
          openModal(`🌅 ยืนยันเลือกตื่นนอน — แถวที่ ${item.row}`, (body, footer) => {
            body.innerHTML = `
              <div style="display:flex;flex-direction:column;gap:8px;font-size:0.94rem">
                <div>คุณกำลังจะเลือกวางไก่ใน <strong>แถวที่ ${item.row}</strong> (ได้ลำดับการเล่นที่ ${item.row})</div>
                <div style="padding:10px;border-radius:8px;background:#fbf5e8;border:1px solid var(--border);display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <span>โบนัสที่ได้รับ:</span>
                  ${wakeUpBonusHtml(item.row)}
                  <strong>${escapeHtml(item.bonusText)}</strong>
                </div>
              </div>
            `;
            const cancelBtn = document.createElement('button');
            cancelBtn.className = 'btn btn-outline';
            cancelBtn.textContent = 'ยกเลิก';
            cancelBtn.onclick = closeModal;

            const okBtn = document.createElement('button');
            okBtn.className = 'btn btn-primary';
            okBtn.textContent = `✅ ยืนยันเลือกแถวที่ ${item.row}`;
            okBtn.onclick = () => sendAction({ type: 'choose_wakeup', row: item.row }, { skipConfirm: true });

            footer.append(cancelBtn, okBtn);
          });
        }
      };
    }
    wrap.appendChild(btn);
  }
}

function getSpatialClusters() {
  return {
    summer: [
      { id: 'play_summer_visitor', left: '24.5%', top: '17%', labelHtml: `เล่น ${cardIcon('summerVisitor', '1')}`, bonusHtml: cardIcon('summerVisitor', '+1') },
      { id: 'draw_vine', left: '16.5%', top: '34%', labelHtml: `จั่ว ${cardIcon('vine', '1')}`, bonusHtml: cardIcon('vine', '+1') },
      { id: 'sell_buy', left: '31.5%', top: '39%', labelHtml: `ขาย ${grapeIcon('red', '')}/ถอน/ที่ดิน`, bonusHtml: vpIcon('+1') },
      { id: 'tour', left: '16.5%', top: '55.5%', labelHtml: `ทัวร์ ${liraIcon('+2')}`, bonusHtml: liraIcon('+1') },
      { id: 'plant', left: '33.5%', top: '57%', labelHtml: `ปลูก ${cardIcon('vine', '')}`, bonusHtml: cardIcon('vine', '+1') },
      { id: 'build', left: '18.5%', top: '73%', labelHtml: `สร้าง ${structureIcon('trellis', false)}`, bonusHtml: liraIcon('-1') },
    ],
    winter: [
      { id: 'draw_order', left: '48.5%', top: '27%', labelHtml: `จั่ว ${cardIcon('order', '1')}`, bonusHtml: cardIcon('order', '+1') },
      { id: 'play_winter_visitor', left: '66.5%', top: '17%', labelHtml: `เล่น ${cardIcon('winterVisitor', '1')}`, bonusHtml: cardIcon('winterVisitor', '+1') },
      { id: 'harvest', left: '52.5%', top: '44.5%', labelHtml: `เก็บเกี่ยว 🌾`, bonusHtml: '+1' },
      { id: 'make_wine', left: '67.5%', top: '44.5%', labelHtml: `ทำไวน์ ${wineIcon('red', '')}${wineIcon('white', '')}`, bonusHtml: '+1' },
      { id: 'train_worker', left: '53.5%', top: '70%', labelHtml: `ฝึก ${liraIcon(4)}→👷`, bonusHtml: liraIcon('-1') },
      { id: 'fill_order', left: '68.5%', top: '65%', labelHtml: `ส่ง ${cardIcon('order', '1')}→${vpIcon('')}`, bonusHtml: vpIcon('+1') },
    ],
  };
}

function renderWorkerSlotVisual(token, game) {
  const p = game.players.find((x) => x.id === token.playerId);
  const c = colorInfo(p?.color);
  return {
    svg: meepleSvg(c.hex, '#24140a', token.workerType, 20),
    title: `${p?.name} (${token.workerType})`,
  };
}

function renderSpatialSeasonActions(game, self, isMyTurn) {
  const activeWt = getActiveWorkerType();
  const totalWorkers = self ? self.workersAvailable.regular + self.workersAvailable.grande + self.workersAvailable.gray : 0;
  const blockedByPending = Boolean(
    game.pendingBonusVisitor || game.pendingCaravan || game.pendingSwindler || game.pendingQueen || game.pendingGuestSpeaker || game.pendingOpponentChoice || game.pendingVisitorStep
  );
  const clusters = getSpatialClusters();

  for (const season of ['summer', 'winter']) {
    const layer = $(`${season}-actions`);
    layer.innerHTML = '';
    const activeSeason = Boolean(self && game.phase === season && isMyTurn && !self.passed && !blockedByPending && totalWorkers > 0);

    for (const meta of clusters[season]) {
      const actDef = CONFIG.BOARD_ACTIONS[season].find((a) => a.id === meta.id);
      const stateSlots = game.boardSlots[meta.id];
      const cluster = document.createElement('div');
      cluster.className = `action-cluster ${season === 'winter' ? 'winter-cluster' : ''}`;
      cluster.style.left = meta.left;
      cluster.style.top = meta.top;
      cluster.title = `${actDef.title}: ${actDef.baseDesc} | โบนัส: ${actDef.bonusDesc}`;

      const ovals = document.createElement('div');
      ovals.className = 'cluster-ovals';

      stateSlots.slots.forEach((occ, idx) => {
        const isBonus = stateSlots.slots.length >= 2 && idx === 1;
        const btn = document.createElement('button');
        btn.className = `oval-slot ${season}-oval ${isBonus ? 'bonus-oval' : ''} ${occ ? 'occupied' : ''}`;
        if (occ) {
          const vis = renderWorkerSlotVisual(occ, game);
          btn.innerHTML = vis.svg;
          btn.title = vis.title;
          btn.disabled = true;
        } else {
          btn.innerHTML = isBonus ? meta.bonusHtml : '';
          btn.title = isBonus ? `ช่องโบนัส: ${actDef.bonusDesc}` : `${actDef.title}: ${actDef.baseDesc}`;
          btn.disabled = !activeSeason;
          if (activeSeason) {
            btn.classList.add('glow-action');
            if (heldWorkerType) btn.classList.add('drop-target-hot');
            btn.setAttribute('data-drop-action', meta.id);
            btn.setAttribute('data-drop-slot', String(idx));
            btn.setAttribute('data-drop-bonus', isBonus ? '1' : '0');
            btn.onclick = () => triggerBoardAction(meta.id, idx, isBonus, activeWt);
          }
        }
        ovals.appendChild(btn);
      });

      for (const extra of stateSlots.grandeOverflow) {
        const vis = renderWorkerSlotVisual(extra, game);
        const badge = document.createElement('span');
        badge.className = `oval-slot ${season}-oval occupied`;
        badge.innerHTML = vis.svg;
        badge.title = vis.title;
        ovals.appendChild(badge);
      }

      const anyOccupied = stateSlots.slots.some(Boolean);
      if (activeSeason && anyOccupied && activeWt === 'grande' && self.workersAvailable.grande > 0) {
        const overBtn = document.createElement('button');
        overBtn.className = 'slot-overflow-btn glow-action';
        if (heldWorkerType === 'grande') overBtn.classList.add('drop-target-hot');
        overBtn.textContent = '+G';
        overBtn.title = 'วาง Grande Worker ลงช่องที่เต็มแล้ว (ไม่ได้โบนัส)';
        overBtn.setAttribute('data-drop-action', meta.id);
        overBtn.setAttribute('data-drop-slot', 'overflow');
        overBtn.setAttribute('data-drop-bonus', '0');
        overBtn.onclick = () => triggerBoardAction(meta.id, 'overflow', false, 'grande');
        ovals.appendChild(overBtn);
      }

      const label = document.createElement('div');
      label.className = 'cluster-label';
      label.innerHTML = meta.labelHtml;
      cluster.append(ovals, label);
      layer.appendChild(cluster);
    }
  }
}

function renderOxCart(game, self, isMyTurn) {
  const zone = $('ox-cart-zone');
  const inActionSeason = Boolean(
    self &&
      (game.phase === 'summer' || game.phase === 'winter') &&
      isMyTurn &&
      !self.passed &&
      !game.pendingBonusVisitor &&
      !game.pendingCaravan &&
      !game.pendingSwindler &&
      !game.pendingQueen &&
      !game.pendingGuestSpeaker &&
      !game.pendingOpponentChoice &&
      !game.pendingVisitorStep
  );
  const hasAnyWorker = self ? self.workersAvailable.regular + self.workersAvailable.grande + self.workersAvailable.gray > 0 : false;
  const active = inActionSeason && hasAnyWorker;

  zone.classList.toggle('glow-action', active);
  zone.classList.toggle('drop-target-hot', Boolean(heldWorkerType && active));

  const tokensHtml = game.boardSlots.gain_lira
    .map((t) => renderWorkerSlotVisual(t, game).svg)
    .join('');
  zone.innerHTML = `
    <div class="ox-cart-title">🐂 รับจ้าง ${liraIcon('+1')}</div>
    <div class="ox-cart-workers">${tokensHtml || '<span style="font-size:0.58rem;color:#654c3b">(ไม่จำกัด)</span>'}</div>
  `;
  zone.onclick = active
    ? () => sendAction({ type: 'place_worker', actionId: 'gain_lira', slotIndex: 0, workerType: getActiveWorkerType(), payload: {} })
    : null;
}

function renderSeasonScroll(game) {
  const el = $('season-scroll');
  const steps = [
    { key: 'spring', label: '🌸 ใบไม้ผลิ: ตื่นนอน' },
    { key: 'summer', label: '☀️ ฤดูร้อน: วางคนงาน' },
    { key: 'autumn', label: '🍂 ใบไม้ร่วง: จั่วผู้มาเยือน' },
    { key: 'winter', label: '❄️ ฤดูหนาว: ทำไวน์/ออเดอร์' },
    { key: 'discard', label: '⏳ สิ้นปี: บ่ม+1/Residual' },
  ];
  el.innerHTML = `
    <div style="font-weight:800;text-align:center;border-bottom:1px solid #8a6236;padding-bottom:2px;color:#4f1017">📜 ลำดับ 1 ปี</div>
    ${steps.map((s) => `<div class="scroll-step ${game.phase === s.key ? 'active-season' : ''}">${s.label}</div>`).join('')}
  `;
}

function renderResidualCompass(game) {
  const el = $('residual-compass');
  el.innerHTML = `<div class="compass-center" title="Residual Payment Track">₤</div>`;

  const coords = {
    1: { angle: -52, numR: 37, tokR: 24 },
    2: { angle: 12, numR: 37, tokR: 24 },
    3: { angle: 78, numR: 37, tokR: 24 },
    4: { angle: 145, numR: 37, tokR: 24 },
    5: { angle: 215, numR: 37, tokR: 24 },
  };

  for (let v = 1; v <= 5; v++) {
    const rad = (coords[v].angle * Math.PI) / 180;
    const nx = 50 + Math.cos(rad) * coords[v].numR;
    const ny = 50 + Math.sin(rad) * coords[v].numR;
    const numEl = document.createElement('span');
    numEl.className = 'compass-num';
    numEl.style.left = `${nx}%`;
    numEl.style.top = `${ny}%`;
    numEl.textContent = v;
    el.appendChild(numEl);
  }

  for (let level = 0; level <= 5; level++) {
    const playersHere = game.players.filter((p) => p.residual === level);
    if (playersHere.length === 0) continue;
    const holder = document.createElement('div');
    holder.className = 'compass-bottles';
    if (level === 0) {
      holder.style.left = '50%';
      holder.style.top = '62%';
    } else {
      const rad = (coords[level].angle * Math.PI) / 180;
      holder.style.left = `${50 + Math.cos(rad) * coords[level].tokR}%`;
      holder.style.top = `${50 + Math.sin(rad) * coords[level].tokR}%`;
    }
    holder.innerHTML = playersHere
      .map((p) => `<span class="mini-bottle-token" style="background:${colorInfo(p.color).hex}" title="${escapeHtml(p.name)}: +${level} ลีรา/ปี"></span>`)
      .join('');
    el.appendChild(holder);
  }
}

function renderVpTrack(game) {
  const bar = $('vp-track-bar');
  bar.innerHTML = '';
  for (let vp = -5; vp <= 25; vp++) {
    const cell = document.createElement('div');
    const isMilestone = [5, 10, 15, 20, 25].includes(vp);
    cell.className = `vp-cell ${isMilestone ? 'milestone' : ''} ${vp === 20 ? 'end-goal' : ''}`;
    const label = vp === 0 ? '0' : vp === 20 ? '20★' : (isMilestone || vp === -5 ? String(vp) : '');
    const playersHere = game.players.filter((p) => {
      const clamped = Math.max(-5, Math.min(25, p.vp));
      return clamped === vp;
    });
    const corks = playersHere.length
      ? `<div class="vp-corks">${playersHere.map((p) => `<span class="vp-cork-dot" style="background:${colorInfo(p.color).hex}" title="${escapeHtml(p.name)}: ${p.vp} VP"></span>`).join('')}</div>`
      : '';
    cell.innerHTML = `${corks}<span>${label}</span>`;
    bar.appendChild(cell);
  }
}

function attachMeepleDrag(el, workerType, self) {
  el.onpointerdown = (ev) => {
    if (self.workersAvailable[workerType] <= 0) return;
    ev.preventDefault();
    SFX.click();
    const startX = ev.clientX;
    const startY = ev.clientY;
    let moved = false;

    const onMove = (mEv) => {
      const dist = Math.hypot(mEv.clientX - startX, mEv.clientY - startY);
      if (!moved && dist > 6) {
        moved = true;
        dragState = { workerType };
        selectedWorkerType = workerType;
        heldWorkerType = workerType;
        const ghost = $('drag-meeple-ghost');
        ghost.innerHTML = meepleSvg(colorInfo(self.color).hex, '#24140a', workerType, 36);
        ghost.classList.remove('hidden');
        document.querySelectorAll('[data-drop-action]').forEach((t) => {
          const slot = t.getAttribute('data-drop-slot');
          if (slot === 'overflow' && workerType !== 'grande') return;
          t.classList.add('drop-target-hot');
        });
      }
      if (moved) {
        const ghost = $('drag-meeple-ghost');
        ghost.style.left = `${mEv.clientX}px`;
        ghost.style.top = `${mEv.clientY}px`;
      }
    };

    const onUp = (uEv) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      $('drag-meeple-ghost').classList.add('hidden');
      document.querySelectorAll('.drop-target-hot').forEach((t) => t.classList.remove('drop-target-hot'));

      if (moved) {
        dragState = null;
        const els = document.elementsFromPoint(uEv.clientX, uEv.clientY);
        const dropTarget = els.find((node) => node.hasAttribute && node.hasAttribute('data-drop-action'));
        if (dropTarget) {
          const aid = dropTarget.getAttribute('data-drop-action');
          const rawSlot = dropTarget.getAttribute('data-drop-slot');
          const slot = rawSlot === 'overflow' ? 'overflow' : Number(rawSlot || 0);
          const hasBonus = dropTarget.getAttribute('data-drop-bonus') === '1';
          if (aid === 'gain_lira') {
            sendAction({ type: 'place_worker', actionId: 'gain_lira', slotIndex: 0, workerType, payload: {} });
          } else if (aid === 'yoke') {
            openYokeModal(self, workerType);
          } else {
            triggerBoardAction(aid, slot, hasBonus, workerType);
          }
          return;
        }
        heldWorkerType = null;
        selectedWorkerType = self.workersAvailable.regular > 0 ? 'regular' : workerType;
        render();
      } else {
        const cancelingHold = heldWorkerType === workerType;
        heldWorkerType = cancelingHold ? null : workerType;
        selectedWorkerType = cancelingHold && self.workersAvailable.regular > 0 ? 'regular' : workerType;
        render();
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };
}

function renderHandCenterStatus(game, self, isMyTurn) {
  if (!self) return;
  $('my-money-pill').innerHTML = `${liraIcon(self.lira)} ${vpIcon(self.vp)} ${residualIcon(self.residual)}`;

  const wrap = $('worker-selector');
  wrap.innerHTML = '';
  const c = colorInfo(self.color);
  const defs = [
    { key: 'regular', label: `ทั่วไป ${self.workersAvailable.regular}` },
    { key: 'grande', label: `Grande ${self.workersAvailable.grande}` },
    { key: 'gray', label: `เทา ${self.workersAvailable.gray}` },
  ];

  for (const d of defs) {
    const count = self.workersAvailable[d.key];
    const chip = document.createElement('div');
    chip.className = `meeple-chip ${count === 0 ? 'empty' : ''} ${selectedWorkerType === d.key ? 'selected' : ''} ${heldWorkerType === d.key ? 'held' : ''}`;
    chip.innerHTML = `${meepleSvg(c.hex, '#24140a', d.key, 18)}<span>${d.label}</span>`;
    if (count > 0) attachMeepleDrag(chip, d.key, self);
    wrap.appendChild(chip);
  }

  const inActionSeason =
    (game.phase === 'summer' || game.phase === 'winter') &&
    isMyTurn &&
    !self.passed &&
    !game.pendingBonusVisitor &&
    !game.pendingCaravan &&
    !game.pendingSwindler &&
    !game.pendingQueen &&
    !game.pendingGuestSpeaker &&
    !game.pendingOpponentChoice &&
    !game.pendingVisitorStep;
  $('btn-pass-season').disabled = !inActionSeason;
}

function renderVineyardMat(game, self) {
  const defaultTarget = self || game.players.find((p) => p.id === game.currentTurnPlayerId) || game.players[0];
  const target = game.players.find((p) => p.id === inspectedPlayerId) || defaultTarget;
  if (!target) return;
  const isSelf = Boolean(self && target.id === self.id);

  const mobMatTab = $('mob-tab-mat');
  if (mobMatTab) mobMatTab.textContent = self ? '🌿 ไร่ฉัน' : '🌿 ไร่องุ่น';

  $('mat-owner-title').textContent = isSelf ? `ไร่องุ่นของคุณ (${target.name})` : `ไร่องุ่นของ ${target.name}`;
  const peekBadge = $('mat-peek-badge');
  peekBadge.textContent = self ? 'กำลังดูไร่คู่แข่ง' : 'กำลังชมไร่';
  peekBadge.classList.toggle('hidden', isSelf);
  $('btn-back-my-mat').classList.toggle('hidden', !self || isSelf);

  $('mat-stats').innerHTML = `
    ${vpIcon(target.vp)}
    ${liraIcon(target.lira)}
    ${residualIcon(target.residual)}
    ${target.workersTrainedThisYear > 0 ? `<span class="badge-passed">🎓+${target.workersTrainedThisYear} ปีหน้า</span>` : ''}
  `;

  const fieldsEl = $('mat-fields');
  fieldsEl.innerHTML = '';
  for (const f of target.fields) {
    const used = f.vines.reduce((s, v) => s + v.red + v.white, 0);
    const card = document.createElement('div');
    card.className = `field-card ${f.sold ? 'sold' : ''}`;
    card.innerHTML = `
      <div class="field-top">
        <span>แปลง ${f.maxVal}</span>
        <span>${f.sold ? `ขาย (${liraIcon(f.price)})` : `${used}/${f.maxVal}`}</span>
      </div>
      <div>${f.harvestedThisYear ? '✅ เก็บแล้ว' : f.sold ? '—' : 'พร้อมเก็บ'}</div>
      <div class="field-vines">
        ${f.vines.map((v) => `<div class="vine-chip"><span>${escapeHtml(v.name.split(' ')[0])}</span> ${v.red ? grapeIcon('red', v.red) : ''}${v.white ? grapeIcon('white', v.white) : ''}</div>`).join('')}
      </div>
    `;
    fieldsEl.appendChild(card);
  }

  const structEl = $('mat-structures');
  structEl.innerHTML = '';
  const isMyTurn = Boolean(self && game.currentTurnPlayerId === self.id);
  const canUseYoke = Boolean(
    self &&
      isSelf &&
      target.structures.yoke &&
      !target.usedYokeThisYear &&
      (game.phase === 'summer' || game.phase === 'winter') &&
      isMyTurn &&
      !self.passed &&
      !game.pendingBonusVisitor &&
      !game.pendingCaravan &&
      !game.pendingSwindler &&
      !game.pendingQueen &&
      !game.pendingGuestSpeaker &&
      !game.pendingOpponentChoice &&
      !game.pendingVisitorStep &&
      self.workersAvailable.regular + self.workersAvailable.grande + self.workersAvailable.gray > 0
  );

  for (const sid of CONFIG.STRUCTURE_ORDER) {
    const def = CONFIG.STRUCTURES[sid];
    const built = target.structures[sid];
    const item = document.createElement('div');
    item.className = `struct-item ${built ? 'built' : ''}`;
    item.title = def.desc;
    item.innerHTML = `
      <div class="struct-top">
        <span>${built ? '✅ ' : ''}${STRUCTURE_EMOJI[sid] || ''} ${def.name}</span>
        <span>${built ? '' : liraIcon(def.cost)}</span>
      </div>
    `;
    if (sid === 'yoke' && built) {
      const btn = document.createElement('button');
      btn.className = `btn btn-outline yoke-btn ${canUseYoke ? 'glow-action' : ''}`;
      if (canUseYoke) {
        btn.setAttribute('data-drop-action', 'yoke');
        btn.setAttribute('data-drop-slot', '0');
        if (heldWorkerType) btn.classList.add('drop-target-hot');
      }
      btn.textContent = target.usedYokeThisYear ? 'ใช้แอกไถปีนี้แล้ว' : '🐂 ใช้แอกไถ';
      btn.disabled = !canUseYoke;
      btn.onclick = () => openYokeModal(self, getActiveWorkerType());
      item.appendChild(btn);
    }
    structEl.appendChild(item);
  }

  const padEl = $('mat-crushpad');
  padEl.innerHTML = '';
  for (const color of ['red', 'white']) {
    const row = document.createElement('div');
    row.className = 'track-row';
    row.innerHTML = `<span class="track-label">${grapeIcon(color, '')}</span>`;
    for (let v = 1; v <= 9; v++) {
      const active = target.crushPad[color][v - 1];
      const pip = document.createElement('span');
      pip.className = `pip ${active ? `active-${color}` : ''}`;
      pip.textContent = v;
      row.appendChild(pip);
    }
    padEl.appendChild(row);
  }

  const celEl = $('mat-cellar');
  celEl.innerHTML = '';
  const maxCap = getCellarMax(target);
  const cellarTracks = [
    { key: 'red', min: 1, unlocked: true, cap: maxCap },
    { key: 'white', min: 1, unlocked: true, cap: maxCap },
    { key: 'blush', min: 4, unlocked: target.structures.medium_cellar || target.structures.large_cellar, cap: maxCap },
    { key: 'sparkling', min: 7, unlocked: target.structures.large_cellar, cap: 9 },
  ];
  for (const tr of cellarTracks) {
    const row = document.createElement('div');
    row.className = 'track-row';
    row.innerHTML = `<span class="track-label">${wineIcon(tr.key, '')}</span>`;
    for (let v = 1; v <= 9; v++) {
      const pip = document.createElement('span');
      const allowed = tr.unlocked && v >= tr.min && v <= tr.cap;
      const active = target.cellar[tr.key][v - 1];
      pip.className = `pip ${!allowed ? 'locked' : active ? `active-${tr.key}` : ''}`;
      pip.textContent = v;
      row.appendChild(pip);
    }
    celEl.appendChild(row);
  }
}

function renderHandDock(self) {
  const playerBar = $('hand-dock-bar');
  const fanEl = $('hand-fan');
  const specBar = $('spectator-dock-bar');
  const isSpec = !self || !self.hand;
  if (playerBar) playerBar.classList.toggle('hidden', isSpec);
  if (fanEl) fanEl.classList.toggle('hidden', isSpec);
  if (specBar) specBar.classList.toggle('hidden', !isSpec);
  if (isSpec) return;

  $('hand-total-badge').textContent = self.handCount;
  const tabsEl = $('hand-tabs');
  tabsEl.innerHTML = '';
  const tabs = [
    { key: 'all', label: `ทั้งหมด (${self.handCount})` },
    { key: 'vine', label: cardIcon('vine', self.hand.vine.length, true) },
    { key: 'summerVisitor', label: cardIcon('summerVisitor', self.hand.summerVisitor.length, true) },
    { key: 'order', label: cardIcon('order', self.hand.order.length, true) },
    { key: 'winterVisitor', label: cardIcon('winterVisitor', self.hand.winterVisitor.length, true) },
  ];
  for (const t of tabs) {
    const groupKeys = t.key === 'all' ? ['vine', 'summerVisitor', 'order', 'winterVisitor'] : [t.key];
    const hasNewInTab = groupKeys.some((gk) => (self.hand[gk] || []).some((c) => newCardIds.has(c.id)));
    const b = document.createElement('button');
    b.className = `hand-tab ${activeHandTab === t.key ? 'active' : ''}`;
    b.innerHTML = `${t.label}${hasNewInTab ? '<span class="tab-new-dot" title="มีการ์ดที่จั่วใหม่"></span>' : ''}`;
    b.onclick = () => {
      SFX.click();
      activeHandTab = t.key;
      renderHandDock(self);
    };
    tabsEl.appendChild(b);
  }

  fanEl.innerHTML = '';
  const groups = activeHandTab === 'all' ? ['vine', 'summerVisitor', 'order', 'winterVisitor'] : [activeHandTab];
  const cards = [];
  for (const g of groups) {
    for (const c of self.hand[g]) cards.push({ card: c, group: g });
  }

  if (cards.length === 0) {
    fanEl.innerHTML = '<div style="color:#f0dfbf;font-size:0.8rem;padding-bottom:44px">ไม่มีการ์ดในหมวดนี้</div>';
    return;
  }

  const n = cards.length;
  const maxSpread = Math.min(22, n * 3.2);
  cards.forEach(({ card, group }, idx) => {
    const ratio = n === 1 ? 0 : (idx / (n - 1)) * 2 - 1;
    const deg = ratio * maxSpread;
    const arcY = Math.abs(ratio) * Math.abs(ratio) * 12;

    const isNewCard = newCardIds.has(card.id);
    const el = document.createElement('div');
    el.className = `physical-card type-${group} ${isNewCard ? 'is-new' : ''}`;
    el.style.transform = `rotate(${deg.toFixed(1)}deg) translateY(${arcY.toFixed(1)}px)`;
    el.style.zIndex = String(10 + idx);

    let badgesHtml = '';
    let descHtml = '';
    if (group === 'vine') {
      badgesHtml = formatVineSummaryHtml(card);
      descHtml = card.requires.length ? '' : '<span style="color:#386641;font-weight:600">ปลูกได้ทันที</span>';
    } else if (group === 'order') {
      badgesHtml = `${vpIcon(card.vp)} ${residualIcon(card.residual)}`;
      descHtml = `<div style="display:flex;flex-wrap:wrap;gap:2px;margin-top:2px">${formatOrderReqsHtml(card)}</div>`;
    } else {
      badgesHtml = cardIcon(group, '', true);
      descHtml = escapeHtml(card.desc);
    }

    el.innerHTML = `
      ${isNewCard ? '<span class="card-new-badge">NEW</span>' : ''}
      <div class="pcard-head">${escapeHtml(card.name)}</div>
      <div class="pcard-art"><img src="${cardArtPath(card)}" alt="" loading="lazy" /></div>
      <div class="pcard-body">
        <div class="pcard-badges">${badgesHtml}</div>
        <div>${descHtml}</div>
      </div>
    `;
    el.onclick = () => {
      SFX.click();
      if (newCardIds.delete(card.id)) {
        updateToggleHandLabel();
        renderHandDock(self);
      }
      openModal(card.name, (body) => {
        body.innerHTML = `
          <div style="display:flex;gap:12px;align-items:center">
            <img src="${cardArtPath(card)}" style="width:128px;height:94px;object-fit:cover;border-radius:8px;border:1px solid var(--border)" />
            <div>
              <strong>${escapeHtml(card.name)}</strong>
              <div class="hand-card-meta">${badgesHtml}</div>
              <div style="margin-top:6px;font-size:0.9rem">${descHtml}</div>
            </div>
          </div>
        `;
      });
    };
    fanEl.appendChild(el);
  });
}

function renderSidebar(game) {
  const logEl = $('game-log');
  if (logEl && game) {
    const entries =
      feedLogMode === 'vp'
        ? (game.log || []).filter((e) => e.kind === 'vp_gain' || e.kind === 'vp_loss')
        : game.log || [];
    if (entries.length === 0 && feedLogMode === 'vp') {
      logEl.innerHTML = '<div class="log-entry">ยังไม่มีการเปลี่ยนแปลงคะแนน</div>';
    } else {
      logEl.innerHTML = entries
        .map((entry) => {
          const cls =
            entry.kind === 'vp_gain'
              ? 'log-entry log-vp-gain'
              : entry.kind === 'vp_loss'
                ? 'log-entry log-vp-loss'
                : 'log-entry';
          return `<div class="${cls}"><strong>ปี ${entry.year}:</strong> ${escapeHtml(entry.text)}</div>`;
        })
        .join('');
    }
  }

  const chatEl = $('chat-messages');
  chatEl.innerHTML = formatChatMessagesHtml(SNAPSHOT.chat);
  chatEl.scrollTop = chatEl.scrollHeight;
}

// --- Automatic Phase Modals ---

function mamaPapaIconsHtml(self) {
  const cHex = colorInfo(self.color).hex;
  const regWorkers = Array.from({ length: self.mama.workers }, () => meepleSvg(cHex, '#24140a', 'regular', 20)).join('');
  const mamaCards = Object.entries(self.mama.cards || {})
    .flatMap(([dk, cnt]) => Array.from({ length: cnt }, () => cardIcon(dk, '1', true)))
    .join(' ');
  const mamaLira = self.mama.lira ? liraIcon(self.mama.lira) : '';

  const papaCards = Object.entries(self.papa.cards || {})
    .flatMap(([dk, cnt]) => Array.from({ length: cnt }, () => cardIcon(dk, '1', true)))
    .join(' ');
  const papaIcons = `
    ${meepleSvg(cHex, '#24140a', 'grande', 22)}
    ${liraIcon(self.papa.baseLira)}
    ${papaCards}
    <span>→</span>
    ${liraIcon(`+${self.papa.choiceLira}`)}
    <span>/</span>
    ${structureIcon(self.papa.choiceStructure, true)}
  `;
  return { mamaIcons: `${regWorkers} ${mamaCards} ${mamaLira}`, papaIcons };
}

function handleAutomaticModals(game, self) {
  if (introActive) return;
  if (!self) {
    if (game.phase === 'gameover') {
      const key = `gameover_${game.year}`;
      if (dismissedGameOverKey !== key && (!modalOpen || modalLockKey !== key)) {
        modalLockKey = key;
        openGameOverModal(game, key);
      }
      return;
    }
    dismissedGameOverKey = null;
    modalLockKey = null;
    return;
  }
  if (game.phase === 'setup' && !self.papaChosen) {
    const key = `setup_${game.year}`;
    if (!modalOpen || modalLockKey !== key) {
      modalLockKey = key;
      openModal('เตรียมตัวเล่น — การ์ด Mama & Papa', (body) => {
        const icons = mamaPapaIconsHtml(self);
        const stage = document.createElement('div');
        stage.className = 'mama-papa-stage';
        stage.innerHTML = `
          <div class="portrait-card">
            <div class="portrait-oval"><img src="${mamaArtPath(self.mama)}" alt="Mama" /></div>
            <div class="ribbon-banner">MAMA ${escapeHtml(self.mama.name)}</div>
            <div class="portrait-icons">${icons.mamaIcons}</div>
            <div class="portrait-desc">${escapeHtml(self.mama.desc)}</div>
          </div>
          <div class="portrait-card">
            <div class="portrait-oval"><img src="${papaArtPath(self.papa)}" alt="Papa" /></div>
            <div class="ribbon-banner">PAPA ${escapeHtml(self.papa.name)}</div>
            <div class="portrait-icons">${icons.papaIcons}</div>
            <div class="portrait-desc">${escapeHtml(self.papa.desc)}</div>
          </div>
        `;
        body.appendChild(stage);

        const sName = CONFIG.STRUCTURES[self.papa.choiceStructure].name;
        for (const opt of [
          { choice: 'lira', label: `${liraIcon(`+${self.papa.choiceLira}`)} รับเงินเพิ่ม +${self.papa.choiceLira} ลีรา (รวมเป็น ${liraIcon(self.papa.baseLira + self.papa.choiceLira + (self.mama.lira || 0))})` },
          { choice: 'structure', label: `${structureIcon(self.papa.choiceStructure)} รับสิ่งก่อสร้าง "${sName}" ฟรีทันที` },
        ]) {
          const btn = document.createElement('button');
          btn.className = 'choice-card';
          btn.innerHTML = opt.label;
          btn.onclick = () => sendAction({ type: 'choose_papa', choice: opt.choice });
          body.appendChild(btn);
        }
      }, false);
    }
    return;
  }

  if (game.pendingSwindler && game.pendingSwindler.pendingOpponentIds.includes(self.id)) {
    const swindler = game.players.find((p) => p.id === game.pendingSwindler.swindlerId);
    const key = `swindler_${game.year}_${game.pendingSwindler.swindlerId}_${game.pendingSwindler.pendingOpponentIds.join('_')}`;
    if (!modalOpen || modalLockKey !== key) {
      modalLockKey = key;
      openModal('🕵️ นักต้มตุ๋น (Swindler)', (body) => {
        const hdr = document.createElement('div');
        hdr.className = 'visitor-modal-header';
        hdr.innerHTML = `
          <img src="/assets/art-visitor-summer.jpg" alt="Swindler" />
          <div>
            <strong>${escapeHtml(swindler?.name || 'ผู้เล่น')} เล่นการ์ด นักต้มตุ๋น (Swindler)</strong>
            <div class="hand-card-meta">เลือกว่าจะจ่าย 2 ลีรา ให้คู่แข่ง หรือไม่จ่าย (คู่แข่งรับ +1 VP) • เงินของคุณ: ${liraIcon(self.lira)}</div>
          </div>
        `;
        body.appendChild(hdr);

        const payBtn = document.createElement('button');
        payBtn.className = 'choice-card';
        payBtn.disabled = self.lira < 2;
        payBtn.innerHTML = `💰 จ่าย ${liraIcon(2)} ให้ ${escapeHtml(swindler?.name || 'ผู้เล่น')} (กันไม่ให้ได้ VP)`;
        payBtn.onclick = () => sendAction({ type: 'respond_swindler', choice: 'pay' });

        const refuseBtn = document.createElement('button');
        refuseBtn.className = 'choice-card';
        refuseBtn.innerHTML = `🚫 ไม่จ่ายเงิน — ปล่อยให้ ${escapeHtml(swindler?.name || 'ผู้เล่น')} รับ ${vpIcon('+1')}`;
        refuseBtn.onclick = () => sendAction({ type: 'respond_swindler', choice: 'refuse' });

        body.append(payBtn, refuseBtn);
      }, false);
    }
    return;
  }

  if (game.pendingQueen && game.pendingQueen.targetPlayerId === self.id) {
    const key = `queen_${game.year}_${game.pendingQueen.queenPlayerId}_${game.pendingQueen.targetPlayerId}`;
    if (!modalOpen || modalLockKey !== key) {
      modalLockKey = key;
      openQueenModal(game, self);
    }
    return;
  }

  if (game.pendingGuestSpeaker && game.pendingGuestSpeaker.pendingOpponentIds.includes(self.id)) {
    const speaker = game.players.find((p) => p.id === game.pendingGuestSpeaker.speakerId);
    const key = `guestspeaker_${game.year}_${game.pendingGuestSpeaker.speakerId}_${game.pendingGuestSpeaker.pendingOpponentIds.join('_')}`;
    if (!modalOpen || modalLockKey !== key) {
      modalLockKey = key;
      const regularCount = self.totalWorkers + (self.workersTrainedThisYear || 0);
      openModal('🎓 วิทยากร (Guest Speaker)', (body) => {
        const hdr = document.createElement('div');
        hdr.className = 'visitor-modal-header';
        hdr.innerHTML = `
          <img src="/assets/art-visitor-winter.jpg" alt="Guest Speaker" />
          <div>
            <strong>${escapeHtml(speaker?.name || 'ผู้เล่น')} เล่นการ์ด วิทยากร (Guest Speaker)</strong>
            <div class="hand-card-meta">เงินของคุณ: ${liraIcon(self.lira)} | คนงานทั่วไป: ${regularCount}/5</div>
          </div>
        `;
        body.appendChild(hdr);

        const trainBtn = document.createElement('button');
        trainBtn.className = 'choice-card';
        trainBtn.disabled = self.lira < 1 || regularCount >= 5;
        trainBtn.innerHTML = `🎓 จ่าย ${liraIcon(1)} ฝึกคนงาน 1 ตัว (พร้อมใช้ปีหน้า) — ${escapeHtml(speaker?.name || 'ผู้เล่น')} รับ ${vpIcon('+1')}`;
        trainBtn.onclick = () => sendAction({ type: 'respond_guest_speaker', choice: 'train' });

        const skipBtn = document.createElement('button');
        skipBtn.className = 'choice-card';
        skipBtn.innerHTML = `🚫 ไม่ฝึกคนงาน (${escapeHtml(speaker?.name || 'ผู้เล่น')} ไม่ได้รับ VP จากคุณ)`;
        skipBtn.onclick = () => sendAction({ type: 'respond_guest_speaker', choice: 'skip' });

        body.append(trainBtn, skipBtn);
      }, false);
    }
    return;
  }

  if (game.pendingOpponentChoice && game.pendingOpponentChoice.pendingOpponentIds.includes(self.id)) {
    const ch = game.pendingOpponentChoice;
    const key = `oppchoice_${game.year}_${ch.type}_${ch.visitorId}_${ch.sourcePlayerId}_${self.id}`;
    if (!modalOpen || modalLockKey !== key) {
      modalLockKey = key;
      openOpponentChoiceModal(game, self, ch);
    }
    return;
  }

  if (game.pendingVisitorStep && game.pendingVisitorStep.playerId === self.id) {
    const step = game.pendingVisitorStep;
    const key = `vstep_${game.year}_${step.type}_${step.drawnCardId || 'none'}`;
    if (!modalOpen || modalLockKey !== key) {
      modalLockKey = key;
      if (step.type === 'landscaper_plant') {
        openPlantModal(
          self,
          step.maxCount || 1,
          {
            optional: true,
            nonClosable: true,
            spotlightCardId: step.drawnCardId,
            title: `🌿 ${step.visitorName || 'นักจัดภูมิทัศน์'} — จั่วพันธุ์องุ่นแล้ว! เลือกปลูกสูงสุด ${step.maxCount || 1} ใบ`,
            skipLabel: 'ไม่ปลูก (ข้าม)',
          },
          (placements) => sendAction({ type: 'resolve_visitor_step', placements })
        );
      } else if (step.type === 'crusher_make_wine') {
        openMakeWineModal(
          self,
          step.maxCount || 2,
          {
            optional: true,
            nonClosable: true,
            spotlightOrderId: step.drawnCardId,
            title: `🍇 ${step.visitorName || 'ผู้ช่วยบดองุ่น'} — จั่วออเดอร์แล้ว! ทำไวน์สูงสุด ${step.maxCount || 2} ขวด`,
            skipLabel: 'ข้ามการทำไวน์',
          },
          (recipes) => sendAction({ type: 'resolve_visitor_step', recipes })
        );
      }
    }
    return;
  }

  if (game.pendingCaravan && game.pendingCaravan.playerId === self.id) {
    const key = `caravan_${game.pendingCaravan.items.map((i) => i.card.id).join('_')}`;
    if (!modalOpen || modalLockKey !== key) {
      modalLockKey = key;
      openCaravanModal(game.pendingCaravan.items);
    }
    return;
  }

  if (game.pendingBonusVisitor && game.pendingBonusVisitor.playerId === self.id) {
    const deckKey = game.pendingBonusVisitor.season === 'summer' ? 'summerVisitor' : 'winterVisitor';
    const key = `bonusvis_${game.year}_${game.pendingBonusVisitor.season}_${self.hand[deckKey].length}`;
    if (!modalOpen || modalLockKey !== key) {
      modalLockKey = key;
      openVisitorSelectModal(
        self,
        deckKey,
        false,
        (payload) => sendAction({ type: 'play_bonus_visitor', payload }),
        () => sendAction({ type: 'skip_bonus_visitor' })
      );
    }
    return;
  }

  if (game.phase === 'autumn' && self.autumnDrawsRemaining > 0) {
    const key = `autumn_${game.year}_${self.autumnDrawsRemaining}`;
    if (!modalOpen || modalLockKey !== key) {
      modalLockKey = key;
      openModal(`🍂 ฤดูใบไม้ร่วง (เหลือจั่วอีก ${self.autumnDrawsRemaining} ใบ)`, (body) => {
        for (const opt of [
          { deck: 'summerVisitor', label: `${cardIcon('summerVisitor', '+1', true)} จั่วการ์ดผู้มาเยือนฤดูร้อน 1 ใบ` },
          { deck: 'winterVisitor', label: `${cardIcon('winterVisitor', '+1', true)} จั่วการ์ดผู้มาเยือนฤดูหนาว 1 ใบ` },
        ]) {
          const btn = document.createElement('button');
          btn.className = 'choice-card';
          btn.innerHTML = opt.label;
          btn.onclick = () => sendAction({ type: 'draw_autumn', deck: opt.deck });
          body.appendChild(btn);
        }
      }, false);
    }
    return;
  }

  if (game.phase === 'discard' && self.handCount > 7) {
    const excess = self.handCount - 7;
    const key = `discard_${game.year}_${self.handCount}`;
    if (!modalOpen || modalLockKey !== key) {
      modalLockKey = key;
      openDiscardModal(self, excess);
    }
    return;
  }

  if (game.phase === 'gameover') {
    const key = `gameover_${game.year}`;
    if (dismissedGameOverKey !== key && (!modalOpen || modalLockKey !== key)) {
      modalLockKey = key;
      openGameOverModal(game, key);
    }
    return;
  }

  dismissedGameOverKey = null;
  modalLockKey = null;
}

function cardSummaryHtml(c) {
  if (c.desc) return `${deriveVisitorIconsHtml(c)} <span>${escapeHtml(c.desc)}</span>`;
  if (c.wines) return `${formatOrderReqsHtml(c)} ${vpIcon(c.vp)} ${residualIcon(c.residual)}`;
  return formatVineSummaryHtml(c);
}

function openQueenModal(game, self) {
  const queen = game.players.find((p) => p.id === game.pendingQueen?.queenPlayerId);
  const allVisitors = [
    ...self.hand.summerVisitor.map((c) => ({ ...c, dk: 'summerVisitor' })),
    ...self.hand.winterVisitor.map((c) => ({ ...c, dk: 'winterVisitor' })),
  ];

  openModal('👑 ราชินี (Queen)', (body, footer) => {
    const buildHeader = () => {
      const hdr = document.createElement('div');
      hdr.className = 'visitor-modal-header';
      hdr.innerHTML = `
        <img src="/assets/art-visitor-winter.jpg" alt="Queen" />
        <div>
          <strong>${escapeHtml(queen?.name || 'ผู้เล่น')} เล่นการ์ด ราชินี (Queen)</strong>
          <div class="hand-card-meta">คุณคือผู้เล่นทางขวา กรุณาเลือก 1 อย่าง • เงิน: ${liraIcon(self.lira)} | ผู้มาเยือน: ${allVisitors.length} ใบ | VP: ${vpIcon(self.vp)}</div>
        </div>
      `;
      return hdr;
    };

    const renderVisitorPicker = () => {
      const chosen = new Set();
      body.innerHTML = '';
      footer.innerHTML = '';
      body.appendChild(buildHeader());

      const hint = document.createElement('div');
      hint.className = 'muted-label';
      hint.textContent = `เลือกการ์ดผู้มาเยือน 2 ใบเพื่อมอบให้ ${queen?.name || 'ผู้เล่น'}:`;
      body.appendChild(hint);

      const submit = document.createElement('button');
      submit.className = 'btn btn-primary';
      submit.disabled = true;
      submit.textContent = 'ยืนยันมอบ 2 ใบ (0/2)';
      submit.onclick = () => sendAction({ type: 'respond_queen', choice: 'visitors', cardIds: [...chosen] });

      const back = document.createElement('button');
      back.className = 'btn btn-outline';
      back.textContent = '← ย้อนกลับ';
      back.onclick = () => {
        SFX.click();
        renderMainChoices();
      };

      for (const c of allVisitors) {
        const btn = document.createElement('button');
        btn.className = 'choice-card';
        btn.innerHTML = `${cardIcon(c.dk, '', true)} <strong>${escapeHtml(c.name)}</strong><div class="hand-card-meta">${cardSummaryHtml(c)}</div>`;
        btn.onclick = () => {
          SFX.click();
          if (chosen.has(c.id)) chosen.delete(c.id);
          else if (chosen.size < 2) chosen.add(c.id);
          btn.classList.toggle('selected', chosen.has(c.id));
          submit.textContent = `ยืนยันมอบ 2 ใบ (${chosen.size}/2)`;
          submit.disabled = chosen.size !== 2;
        };
        body.appendChild(btn);
      }

      footer.append(back, submit);
    };

    const renderMainChoices = () => {
      body.innerHTML = '';
      footer.innerHTML = '';
      body.appendChild(buildHeader());

      const payBtn = document.createElement('button');
      payBtn.className = 'choice-card';
      payBtn.disabled = self.lira < 3;
      payBtn.innerHTML = `💰 จ่าย ${liraIcon(3)} ให้ ${escapeHtml(queen?.name || 'ผู้เล่น')}`;
      payBtn.onclick = () => sendAction({ type: 'respond_queen', choice: 'pay' });

      const visBtn = document.createElement('button');
      visBtn.className = 'choice-card';
      visBtn.disabled = allVisitors.length < 2;
      visBtn.innerHTML = `🃏 มอบการ์ดผู้มาเยือน 2 ใบให้ ${escapeHtml(queen?.name || 'ผู้เล่น')} <span class="muted-label">(มี ${allVisitors.length} ใบ)</span>`;
      visBtn.onclick = () => {
        SFX.click();
        renderVisitorPicker();
      };

      const vpBtn = document.createElement('button');
      vpBtn.className = 'choice-card';
      vpBtn.innerHTML = `⭐ เสีย ${vpIcon(1)}`;
      vpBtn.onclick = () => sendAction({ type: 'respond_queen', choice: 'lose_vp' });

      body.append(payBtn, visBtn, vpBtn);
    };

    renderMainChoices();
  }, false);
}

function openOpponentChoiceModal(game, self, choice) {
  const source = game.players.find((p) => p.id === choice.sourcePlayerId);
  const sourceName = escapeHtml(source?.name || 'ผู้เล่น');
  const cardLabel = choice.visitorName || 'การ์ดผู้มาเยือน';
  const artImg = choice.season === 'winter' ? '/assets/art-visitor-winter.jpg' : '/assets/art-visitor-summer.jpg';

  switch (choice.type) {
    case 'handyman': {
      const discount = choice.discount ?? 2;
      const headerHtml = `
        <div class="visitor-modal-header">
          <img src="${artImg}" alt="Handyman" />
          <div>
            <strong>${sourceName} เล่นการ์ด ${escapeHtml(cardLabel)}</strong>
            <div class="hand-card-meta">เลือกสร้างสิ่งปลูกสร้างลด ${liraIcon(discount)} (${sourceName} รับ ${vpIcon('+1')}) หรือไม่สร้าง • เงินของคุณ: ${liraIcon(self.lira)}</div>
          </div>
        </div>
      `;
      const skipBtn = document.createElement('button');
      skipBtn.className = 'btn btn-outline';
      skipBtn.textContent = '🚫 ไม่สร้างสิ่งปลูกสร้าง';
      skipBtn.onclick = () => sendAction({ type: 'respond_opponent_choice', skip: true });
      openBuildModal(
        self,
        discount,
        (sid) => sendAction({ type: 'respond_opponent_choice', structureId: sid }),
        skipBtn,
        null,
        {
          title: '🔧 ช่างซ่อมบำรุง (Handyman) — สร้างสิ่งปลูกสร้างลด 2 ลีรา',
          closable: false,
          headerHtml,
        }
      );
      return;
    }
    case 'banker': {
      openModal('🏦 นายธนาคาร (Banker)', (body) => {
        const hdr = document.createElement('div');
        hdr.className = 'visitor-modal-header';
        hdr.innerHTML = `
          <img src="${artImg}" alt="Banker" />
          <div>
            <strong>${sourceName} เล่นการ์ด ${escapeHtml(cardLabel)}</strong>
            <div class="hand-card-meta">ของคุณ: ${vpIcon(self.vp)} | ${liraIcon(self.lira)}</div>
          </div>
        `;
        body.appendChild(hdr);

        const acceptBtn = document.createElement('button');
        acceptBtn.className = 'choice-card';
        acceptBtn.disabled = self.vp <= -5;
        acceptBtn.innerHTML = `💰 เสีย ${vpIcon(1)} เพื่อรับ ${liraIcon('+3')}`;
        acceptBtn.onclick = () => sendAction({ type: 'respond_opponent_choice', choice: 'accept' });

        const skipBtn = document.createElement('button');
        skipBtn.className = 'choice-card';
        skipBtn.innerHTML = '🚫 ไม่แลก (เก็บ VP ไว้)';
        skipBtn.onclick = () => sendAction({ type: 'respond_opponent_choice', skip: true });

        body.append(acceptBtn, skipBtn);
      }, false);
      return;
    }
    case 'volunteer_crew': {
      openPlantModal(
        self,
        1,
        {
          optional: true,
          nonClosable: true,
          title: `🌱 ${cardLabel} — ${sourceName} ชวนปลูกต้นองุ่น 1 ใบ (ผู้เล่นการ์ดได้ +2 ลีรา)`,
          skipLabel: '🚫 ไม่ปลูก (ข้าม)',
        },
        (placements) =>
          sendAction(
            placements.length ? { type: 'respond_opponent_choice', placements } : { type: 'respond_opponent_choice', skip: true }
          )
      );
      return;
    }
    case 'governor': {
      openModal('🏛️ ผู้ว่าการ (Governor)', (body) => {
        const hintText =
          self.hand.summerVisitor.length === 1
            ? `คุณมีผู้มาเยือนฤดูร้อน 1 ใบ — คลิกเพื่อมอบให้ ${sourceName}`
            : `เลือกการ์ดผู้มาเยือนฤดูร้อน 1 ใบเพื่อมอบให้ ${sourceName}`;
        const hdr = document.createElement('div');
        hdr.className = 'visitor-modal-header';
        hdr.innerHTML = `
          <img src="${artImg}" alt="Governor" />
          <div>
            <strong>${sourceName} เล่นการ์ด ${escapeHtml(cardLabel)}</strong>
            <div class="hand-card-meta">${hintText}</div>
          </div>
        `;
        body.appendChild(hdr);

        for (const c of self.hand.summerVisitor) {
          const btn = document.createElement('button');
          btn.className = 'choice-card';
          btn.innerHTML = `${cardIcon('summerVisitor', '', true)} <strong>${escapeHtml(c.name)}</strong><div class="hand-card-meta">${cardSummaryHtml(c)}</div>`;
          btn.onclick = () => sendAction({ type: 'respond_opponent_choice', cardId: c.id });
          body.appendChild(btn);
        }
      }, false);
      return;
    }
    case 'mentor': {
      openMakeWineModal(
        self,
        2,
        {
          optional: true,
          nonClosable: true,
          title: `🍷 ${cardLabel} — ผลิตไวน์สูงสุด 2 ขวด (${source?.name || 'ผู้เล่น'} ได้จั่วการ์ด)`,
          skipLabel: '🚫 ไม่ทำไวน์ (ข้าม)',
        },
        (recipes) =>
          sendAction(
            recipes.length ? { type: 'respond_opponent_choice', recipes } : { type: 'respond_opponent_choice', skip: true }
          )
      );
      return;
    }
    case 'motivator': {
      openModal('🔥 ผู้ปลุกใจ (Motivator)', (body) => {
        const hdr = document.createElement('div');
        hdr.className = 'visitor-modal-header';
        hdr.innerHTML = `
          <img src="${artImg}" alt="Motivator" />
          <div>
            <strong>${sourceName} เล่นการ์ด ${escapeHtml(cardLabel)}</strong>
            <div class="hand-card-meta">เลือกว่าจะดึง Grande Worker กลับมาใช้ใหม่ในปีนี้ (${sourceName} รับ +1 VP) หรือไม่</div>
          </div>
        `;
        body.appendChild(hdr);

        const acceptBtn = document.createElement('button');
        acceptBtn.className = 'choice-card';
        acceptBtn.innerHTML = `♻️ ดึง Grande Worker กลับมาใช้ใหม่ (${sourceName} รับ ${vpIcon('+1')})`;
        acceptBtn.onclick = () => sendAction({ type: 'respond_opponent_choice', choice: 'accept' });

        const skipBtn = document.createElement('button');
        skipBtn.className = 'choice-card';
        skipBtn.innerHTML = '🚫 ไม่ดึง Grande Worker กลับ';
        skipBtn.onclick = () => sendAction({ type: 'respond_opponent_choice', skip: true });

        body.append(acceptBtn, skipBtn);
      }, false);
      return;
    }
  }
}

function openCaravanModal(items) {
  const chosen = new Set();
  const targetKeep = Math.min(2, items.length);
  openModal(`🐪 กองคาราวาน — เลือกเก็บ ${targetKeep} ใบ`, (body, footer) => {
    const submit = document.createElement('button');
    submit.className = 'btn btn-primary';
    submit.disabled = true;
    submit.textContent = `ยืนยันเก็บ (${chosen.size}/${targetKeep})`;
    submit.onclick = () => sendAction({ type: 'choose_caravan', keepIds: [...chosen] });

    for (const it of items) {
      const c = it.card;
      const btn = document.createElement('button');
      btn.className = 'choice-card';
      btn.innerHTML = `${cardIcon(it.deck, '', true)} <strong>${escapeHtml(c.name)}</strong><div class="hand-card-meta">${cardSummaryHtml(c)}</div>`;
      btn.onclick = () => {
        SFX.click();
        if (chosen.has(c.id)) chosen.delete(c.id);
        else if (chosen.size < targetKeep) chosen.add(c.id);
        btn.classList.toggle('selected', chosen.has(c.id));
        submit.textContent = `ยืนยันเก็บ (${chosen.size}/${targetKeep})`;
        submit.disabled = chosen.size !== targetKeep;
      };
      body.appendChild(btn);
    }
    footer.appendChild(submit);
  }, false);
}

function openDiscardModal(self, excess) {
  const chosen = new Set();
  openModal(`🃏 ทิ้งการ์ดส่วนเกิน (เลือก ${excess} ใบ)`, (body, footer) => {
    const all = [
      ...self.hand.vine.map((c) => ({ ...c, dk: 'vine' })),
      ...self.hand.summerVisitor.map((c) => ({ ...c, dk: 'summerVisitor' })),
      ...self.hand.winterVisitor.map((c) => ({ ...c, dk: 'winterVisitor' })),
      ...self.hand.order.map((c) => ({ ...c, dk: 'order' })),
    ];

    const submit = document.createElement('button');
    submit.className = 'btn btn-primary';
    submit.textContent = `ยืนยันทิ้ง (${chosen.size}/${excess})`;
    submit.disabled = true;
    submit.onclick = () => sendAction({ type: 'discard_cards', cardIds: [...chosen] });

    for (const c of all) {
      const btn = document.createElement('button');
      btn.className = 'choice-card';
      btn.innerHTML = `${cardIcon(c.dk, '', true)} <strong>${escapeHtml(c.name)}</strong><div class="hand-card-meta">${cardSummaryHtml(c)}</div>`;
      btn.onclick = () => {
        SFX.click();
        if (chosen.has(c.id)) chosen.delete(c.id);
        else if (chosen.size < excess) chosen.add(c.id);
        btn.classList.toggle('selected', chosen.has(c.id));
        submit.textContent = `ยืนยันทิ้ง (${chosen.size}/${excess})`;
        submit.disabled = chosen.size !== excess;
      };
      body.appendChild(btn);
    }
    footer.appendChild(submit);
  }, false);
}

function openGameOverModal(game, gameOverKey = `gameover_${game.year}`) {
  openModal('🏆 สรุปผลการแข่งขัน', (body, footer) => {
    const table = document.createElement('table');
    table.className = 'standings-table';
    table.innerHTML = `
      <thead><tr><th>อันดับ</th><th>ผู้เล่น</th><th>VP</th><th>ลีรา</th><th>ค่าไวน์</th><th>ค่างุ่น</th><th>⏱️ เวลาคิด</th></tr></thead>
      <tbody>
        ${game.standings.map((s, idx) => `
          <tr>
            <td>${idx === 0 ? '🥇 1' : idx + 1}</td>
            <td><span class="color-dot" style="background:${colorInfo(s.color).hex}"></span> ${escapeHtml(s.name)}</td>
            <td>${vpIcon(s.vp)}</td>
            <td>${liraIcon(s.lira)}</td>
            <td>${s.cellarSum}</td>
            <td>${s.grapeSum}</td>
            <td>${thinkTimerChipHtml(SNAPSHOT, s.id, { compact: true })}</td>
          </tr>
        `).join('')}
      </tbody>
    `;
    body.appendChild(table);

    if (SNAPSHOT.hostId === SNAPSHOT.viewerId) {
      const btnLobby = document.createElement('button');
      btnLobby.className = 'btn btn-outline';
      btnLobby.textContent = 'กลับหน้าห้องรอ';
      btnLobby.onclick = () =>
        api(`/api/rooms/${SNAPSHOT.code}/restart`, { mode: 'lobby' })
          .then((res) => {
            dismissedGameOverKey = null;
            modalOnClose = null;
            closeModal();
            applyApiSnapshot(res);
          })
          .catch((err) => showToast(err.message, true));

      const btnRematch = document.createElement('button');
      btnRematch.className = 'btn btn-primary';
      btnRematch.textContent = 'เล่นใหม่อีกครั้ง';
      btnRematch.onclick = () =>
        api(`/api/rooms/${SNAPSHOT.code}/restart`, { mode: 'rematch' })
          .then((res) => {
            dismissedGameOverKey = null;
            modalOnClose = null;
            closeModal();
            applyApiSnapshot(res);
          })
          .catch((err) => showToast(err.message, true));

      footer.append(btnLobby, btnRematch);
    }
  }, true, () => {
    dismissedGameOverKey = gameOverKey;
  });
}

// --- Interactive Action Modals ---

function triggerBoardAction(actionId, slotIndex, hasBonus, workerType = getActiveWorkerType()) {
  SFX.click();
  const game = SNAPSHOT.game;
  const self = getSelf(game);
  const place = (payload = {}) =>
    sendAction({ type: 'place_worker', actionId, slotIndex, workerType, payload });

  if (['draw_vine', 'tour', 'draw_order', 'train_worker'].includes(actionId)) {
    return place({});
  }
  if (actionId === 'build') {
    return openBuildModal(self, hasBonus ? 1 : 0, (structureId) => place({ structureId }));
  }
  if (actionId === 'plant') {
    return openPlantModal(self, hasBonus ? 2 : 1, { ignoreReqs: false, ignoreCap: false }, (placements) => place({ placements }));
  }
  if (actionId === 'sell_buy') {
    return openSellBuyModal(self, hasBonus, place);
  }
  if (actionId === 'harvest') {
    return openHarvestModal(self, hasBonus ? 2 : 1, (fieldIds) => place({ fieldIds }));
  }
  if (actionId === 'make_wine') {
    return openMakeWineModal(self, hasBonus ? 3 : 2, {}, (recipes) => place({ recipes }));
  }
  if (actionId === 'fill_order') {
    return openFillOrderModal(self, hasBonus ? 1 : 0, place);
  }
  if (actionId === 'play_summer_visitor' || actionId === 'play_winter_visitor') {
    const deckKey = actionId === 'play_summer_visitor' ? 'summerVisitor' : 'winterVisitor';
    return openVisitorSelectModal(self, deckKey, hasBonus, place, null, workerType);
  }
}

function openBuildModal(self, discount, onConfirm, extraBtn = null, filterFn = null, opts = {}) {
  const modalTitle = opts.title || `สร้างสิ่งก่อสร้าง${discount ? ` (ลด ${discount} ลีรา)` : ''}`;
  const closable = opts.closable !== false;
  openModal(modalTitle, (body, footer) => {
    if (opts.headerHtml) body.insertAdjacentHTML('beforeend', opts.headerHtml);
    for (const sid of CONFIG.STRUCTURE_ORDER) {
      const def = CONFIG.STRUCTURES[sid];
      if (filterFn && !filterFn(def)) continue;
      const built = self.structures[sid];
      const reqOk = !def.requires || self.structures[def.requires];
      const price = Math.max(0, def.cost - discount);
      const canAfford = self.lira >= price;

      const btn = document.createElement('button');
      btn.className = 'choice-card';
      btn.disabled = built || !reqOk || !canAfford;
      btn.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>${structureIcon(sid)} ${built ? ' (สร้างแล้ว)' : !reqOk ? ` (ต้องมี${CONFIG.STRUCTURES[def.requires].name}ก่อน)` : !canAfford ? ' (เงินไม่พอ)' : ''}</span>
          ${liraIcon(price)}
        </div>
        <div class="hand-card-meta">${escapeHtml(def.desc)}</div>
      `;
      btn.onclick = () => onConfirm(sid);
      body.appendChild(btn);
    }
    if (extraBtn) footer.appendChild(extraBtn);
  }, closable);
}

// Visual 3-Field Drag-and-Drop / Click Planting Modal
function openPlantModal(
  self,
  maxPlant,
  { ignoreReqs = false, ignoreCap = false, optional = false, nonClosable = false, spotlightCardId = null, title = null, skipLabel = null } = {},
  onConfirm
) {
  const placements = [];
  let pickedCardId = spotlightCardId && self.hand.vine.some((v) => v.id === spotlightCardId) ? spotlightCardId : null;

  openModal(title || `🌱 ปลูกต้นองุ่น (สูงสุด ${maxPlant} ใบ — ลากต้นองุ่นลงแปลงหรือคลิกเลือก)`, (body, footer) => {
    const renderForm = () => {
      body.innerHTML = '';
      footer.innerHTML = '';

      if (spotlightCardId) {
        const drawnVine = self.hand.vine.find((v) => v.id === spotlightCardId);
        if (drawnVine) {
          const reqOk = ignoreReqs || drawnVine.requires.every((r) => self.structures[r]);
          const spot = document.createElement('div');
          spot.className = 'drawn-spotlight-box';
          spot.innerHTML = `
            <img src="${cardArtPath(drawnVine)}" alt="" />
            <div>
              <div class="drawn-spotlight-label">✨ การ์ดพันธุ์องุ่นที่เพิ่งจั่วได้</div>
              <div class="drawn-spotlight-title">${escapeHtml(drawnVine.name)}</div>
              <div class="hand-card-meta">${formatVineSummaryHtml(drawnVine)}</div>
              <div style="font-size:0.74rem;margin-top:3px;color:${reqOk ? '#386641' : '#9e2a2b'}">
                ${reqOk ? 'สามารถปลูกใบนี้ได้ทันที (เลือกไว้ให้แล้ว — คลิกแปลงด้านล่างเพื่อปลูก)' : 'ยังไม่สามารถปลูกใบนี้ได้ (ขาดสิ่งก่อสร้าง) แต่เลือกปลูกใบอื่นในมือหรือกดข้ามได้'}
              </div>
            </div>
          `;
          body.appendChild(spot);
          if (!reqOk && pickedCardId === spotlightCardId) pickedCardId = null;
        }
      }

      const totals = self.fields.map((f) => f.vines.reduce((s, v) => s + v.red + v.white, 0));
      for (const pl of placements) {
        const c = self.hand.vine.find((v) => v.id === pl.cardId);
        if (c) totals[pl.fieldId] += c.red + c.white;
      }

      const hFields = document.createElement('strong');
      hFields.textContent = '1) แปลงองุ่นทั้ง 3 แปลงของคุณ (แสดงต้นที่ปลูกไว้แล้ว + ความจุที่เหลือ):';
      body.appendChild(hFields);

      const fieldsRow = document.createElement('div');
      fieldsRow.className = 'plant-fields-row';
      const pickedCard = pickedCardId ? self.hand.vine.find((v) => v.id === pickedCardId) : null;

      for (const f of self.fields) {
        const queuedHere = placements
          .map((pl, idx) => ({ ...pl, idx }))
          .filter((pl) => pl.fieldId === f.id);
        const canFit = (cardObj) => !f.sold && cardObj && (ignoreCap || totals[f.id] + cardObj.red + cardObj.white <= f.maxVal);

        const box = document.createElement('div');
        box.className = `plant-field-box ${f.sold ? 'sold' : ''} ${pickedCard && canFit(pickedCard) ? 'can-drop' : ''}`;

        const queuedHtml = queuedHere.map((q) => {
          const c = self.hand.vine.find((v) => v.id === q.cardId);
          return `<div class="vine-chip" style="background:#fff4d1;border-color:#d4a017">
            <span>+ ${escapeHtml(c.name.split(' ')[0])}</span>
            ${formatVineSummaryHtml(c)}
            <button type="button" data-unqueue="${q.idx}" style="border:none;background:none;cursor:pointer;font-weight:800;color:#7c1d26">✕</button>
          </div>`;
        }).join('');

        box.innerHTML = `
          <div style="display:flex;justify-content:space-between;font-weight:700;font-size:0.84rem">
            <span>🌿 แปลงที่ ${f.id + 1} (ความจุ ${f.maxVal})</span>
            <span>${f.sold ? 'ขายไปแล้ว' : `ใช้ ${totals[f.id]}/${f.maxVal}`}</span>
          </div>
          <div class="field-vines">
            ${f.vines.length === 0 && queuedHere.length === 0 ? '<span class="muted-label">ยังว่าง</span>' : ''}
            ${f.vines.map((v) => `<div class="vine-chip"><span>${escapeHtml(v.name.split(' ')[0])}</span> ${formatVineSummaryHtml(v)}</div>`).join('')}
            ${queuedHtml}
          </div>
        `;

        box.querySelectorAll('[data-unqueue]').forEach((rm) => {
          rm.onclick = (e) => {
            e.stopPropagation();
            placements.splice(Number(rm.getAttribute('data-unqueue')), 1);
            renderForm();
          };
        });

        const placeCardOnField = (cid) => {
          const cObj = self.hand.vine.find((v) => v.id === cid);
          if (!cObj || placements.length >= maxPlant) return;
          if (!canFit(cObj)) {
            showToast(`แปลงที่ ${f.id + 1} ความจุไม่พอ`, true);
            return;
          }
          SFX.plantPop();
          placements.push({ cardId: cid, fieldId: f.id });
          pickedCardId = null;
          renderForm();
        };

        if (pickedCard && canFit(pickedCard)) {
          box.onclick = () => placeCardOnField(pickedCard.id);
        }

        box.ondragover = (e) => {
          if (placements.length < maxPlant && !f.sold) {
            e.preventDefault();
            box.classList.add('drag-over');
          }
        };
        box.ondragleave = () => box.classList.remove('drag-over');
        box.ondrop = (e) => {
          e.preventDefault();
          box.classList.remove('drag-over');
          const cid = e.dataTransfer.getData('text/plain');
          if (cid) placeCardOnField(cid);
        };
        fieldsRow.appendChild(box);
      }
      body.appendChild(fieldsRow);

      if (placements.length < maxPlant) {
        const hVines = document.createElement('strong');
        hVines.textContent = `2) เลือกหรือลากการ์ดต้นองุ่นจากมือ (${placements.length}/${maxPlant}):`;
        body.appendChild(hVines);

        const remaining = self.hand.vine
          .filter((c) => !placements.some((p) => p.cardId === c.id))
          .sort((a, b) => (a.id === spotlightCardId ? -1 : b.id === spotlightCardId ? 1 : 0));
        if (remaining.length === 0) {
          body.appendChild(Object.assign(document.createElement('div'), { textContent: 'ไม่มีการ์ดต้นองุ่นเหลือในมือ' }));
        } else {
          const grid = document.createElement('div');
          grid.className = 'plant-vines-grid';
          for (const c of remaining) {
            const reqOk = ignoreReqs || c.requires.every((r) => self.structures[r]);
            const isSpotlight = spotlightCardId && c.id === spotlightCardId;
            const cardBtn = document.createElement('button');
            cardBtn.type = 'button';
            cardBtn.className = `plant-vine-card ${pickedCardId === c.id ? 'selected' : ''} ${isSpotlight ? 'is-drawn-spotlight' : ''}`;
            cardBtn.disabled = !reqOk;
            cardBtn.draggable = reqOk;
            cardBtn.innerHTML = `
              <img src="${cardArtPath(c)}" alt="" />
              <div class="plant-vine-info">
                <strong>${escapeHtml(c.name)}${isSpotlight ? '<span class="drawn-new-tag">เพิ่งจั่ว</span>' : ''}</strong>
                <div class="hand-card-meta">${formatVineSummaryHtml(c)}</div>
                <div style="font-size:0.7rem;margin-top:3px;color:${reqOk ? '#386641' : '#9e2a2b'}">${reqOk ? 'ลากลงแปลง หรือคลิกเลือก' : 'ขาดสิ่งก่อสร้าง'}</div>
              </div>
            `;
            cardBtn.onclick = () => {
              SFX.click();
              pickedCardId = pickedCardId === c.id ? null : c.id;
              renderForm();
            };
            cardBtn.ondragstart = (e) => {
              e.dataTransfer.setData('text/plain', c.id);
              pickedCardId = c.id;
            };
            grid.appendChild(cardBtn);
          }
          body.appendChild(grid);
        }
      }

      if (optional && skipLabel && placements.length === 0) {
        const skipBtn = document.createElement('button');
        skipBtn.className = 'btn btn-outline';
        skipBtn.textContent = skipLabel;
        skipBtn.onclick = () => onConfirm([]);
        footer.appendChild(skipBtn);
      }

      const submit = document.createElement('button');
      submit.className = 'btn btn-primary';
      submit.textContent =
        optional && placements.length === 0 && !skipLabel
          ? 'ยืนยัน (ไม่ปลูก)'
          : `ยืนยันปลูกองุ่น (${placements.length} ใบ)`;
      submit.disabled = skipLabel ? placements.length === 0 : !optional && placements.length === 0;
      submit.onclick = () => onConfirm(placements);
      footer.appendChild(submit);
    };
    renderForm();
  }, !nonClosable);
}

function openSellBuyModal(self, hasBonus, placeFn) {
  const selectedGrapes = new Set();
  openModal(`ขายองุ่น / ถอนต้นองุ่น / ซื้อ-ขายที่ดิน${hasBonus ? ' (+1 VP โบนัส)' : ''}`, (body, footer) => {
    const grapes = [];
    for (const color of ['red', 'white']) {
      for (let v = 1; v <= 9; v++) {
        if (self.crushPad[color][v - 1]) grapes.push({ color, value: v, price: Math.ceil(v / 3) });
      }
    }

    const h1 = document.createElement('strong');
    h1.textContent = '🍇 ขายองุ่นบนแท่นบีบ (เลือกได้หลายลูก):';
    body.appendChild(h1);

    const sellBtn = document.createElement('button');
    sellBtn.className = 'btn btn-primary';
    sellBtn.disabled = true;
    sellBtn.textContent = 'ขายองุ่นที่เลือก';
    sellBtn.onclick = () => {
      const list = [...selectedGrapes].map((k) => {
        const [color, value] = k.split(':');
        return { color, value: Number(value) };
      });
      placeFn({ mode: 'sell_grape', grapes: list });
    };

    if (grapes.length === 0) {
      const p = document.createElement('div');
      p.className = 'muted-label';
      p.textContent = 'ไม่มีองุ่นบนแท่นบีบ';
      body.appendChild(p);
    } else {
      const row = document.createElement('div');
      row.className = 'grape-picker';
      for (const g of grapes) {
        const key = `${g.color}:${g.value}`;
        const gb = document.createElement('button');
        gb.className = `grape-btn ${g.color === 'white' ? 'white-btn' : ''}`;
        gb.innerHTML = `${grapeIcon(g.color, g.value)} ${liraIcon(`+${g.price}`)}`;
        gb.onclick = () => {
          SFX.click();
          if (selectedGrapes.has(key)) selectedGrapes.delete(key);
          else selectedGrapes.add(key);
          gb.classList.toggle('selected', selectedGrapes.has(key));
          sellBtn.disabled = selectedGrapes.size === 0;
          sellBtn.textContent = `ขายองุ่น ${selectedGrapes.size} ลูก`;
        };
        row.appendChild(gb);
      }
      body.appendChild(row);
      footer.appendChild(sellBtn);
    }

    const h2 = document.createElement('strong');
    h2.textContent = '🌿 ถอนต้นองุ่นที่ปลูกไว้คืนมือ (1 ต้น):';
    body.appendChild(h2);
    let anyVine = false;
    for (const f of self.fields) {
      for (const v of f.vines) {
        anyVine = true;
        const ub = document.createElement('button');
        ub.className = 'choice-card';
        ub.innerHTML = `ถอน ${escapeHtml(v.name)} (แปลง ${f.maxVal}) คืนมือ ${formatVineSummaryHtml(v)}`;
        ub.onclick = () => placeFn({ mode: 'uproot_vine', fieldId: f.id, vineId: v.id });
        body.appendChild(ub);
      }
    }
    if (!anyVine) {
      body.appendChild(Object.assign(document.createElement('div'), { className: 'muted-label', textContent: 'ยังไม่มีต้นองุ่นปลูกในแปลง' }));
    }

    const h3 = document.createElement('strong');
    h3.textContent = '🏞️ ซื้อ หรือ ขายที่ดิน 1 แปลง:';
    body.appendChild(h3);
    for (const f of self.fields) {
      const b = document.createElement('button');
      b.className = 'choice-card';
      if (f.sold) {
        b.disabled = self.lira < f.price;
        b.innerHTML = `ซื้อที่ดินแปลงค่า ${f.maxVal} คืน (${liraIcon(f.price)})`;
        b.onclick = () => placeFn({ mode: 'buy_field', fieldId: f.id });
      } else {
        b.disabled = f.vines.length > 0;
        b.innerHTML = `ขายที่ดินแปลงค่า ${f.maxVal} (รับ ${liraIcon(`+${f.price}`)})${f.vines.length > 0 ? ' — ต้องถอนต้นองุ่นออกก่อน' : ''}`;
        b.onclick = () => placeFn({ mode: 'sell_field', fieldId: f.id });
      }
      body.appendChild(b);
    }
  });
}

function openHarvestModal(self, maxHarvest, onConfirm, extraChoiceFn = null) {
  const chosen = new Set();
  openModal(`เก็บเกี่ยวองุ่น (สูงสุด ${maxHarvest} แปลง)`, (body, footer) => {
    const eligible = self.fields.filter((f) => !f.sold && !f.harvestedThisYear && f.vines.length > 0);
    const submit = document.createElement('button');
    submit.className = 'btn btn-primary';
    submit.textContent = 'ยืนยันเก็บเกี่ยว';
    submit.disabled = true;

    if (eligible.length === 0) {
      const msg = document.createElement('div');
      msg.textContent = 'ไม่มีแปลงที่พร้อมเก็บเกี่ยว (ต้องมีต้นองุ่นและยังไม่ถูกเก็บเกี่ยวปีนี้)';
      body.appendChild(msg);
    }

    for (const f of eligible) {
      const rSum = f.vines.reduce((s, v) => s + v.red, 0);
      const wSum = f.vines.reduce((s, v) => s + v.white, 0);
      const btn = document.createElement('button');
      btn.className = 'choice-card';
      btn.innerHTML = `<strong>แปลงค่า ${f.maxVal}</strong> — ผลผลิต: ${rSum ? grapeIcon('red', rSum) : ''} ${wSum ? grapeIcon('white', wSum) : ''}`;
      btn.onclick = () => {
        SFX.click();
        if (chosen.has(f.id)) chosen.delete(f.id);
        else if (chosen.size < maxHarvest) chosen.add(f.id);
        btn.classList.toggle('selected', chosen.has(f.id));
        submit.disabled = chosen.size === 0;
      };
      body.appendChild(btn);
    }

    const extraEl = extraChoiceFn ? extraChoiceFn(body) : null;
    submit.onclick = () => onConfirm([...chosen], extraEl ? extraEl() : null);
    footer.appendChild(submit);
  });
}

function openMakeWineModal(
  self,
  maxBottles,
  { minValOverride = null, ignoreCellarCap = false, optional = false, nonClosable = false, spotlightOrderId = null, title = null, skipLabel = null } = {},
  onConfirm
) {
  const recipes = [];
  let draftType = 'red';
  let draftGrapes = [];
  const cap = ignoreCellarCap ? 9 : getCellarMax(self);
  const canBlush = ignoreCellarCap || self.structures.medium_cellar || self.structures.large_cellar;
  const canSparkling = ignoreCellarCap || self.structures.large_cellar;

  openModal(title || `ทำไวน์ (สูงสุด ${maxBottles} ขวด • เพดานห้องบ่ม ${cap})`, (body, footer) => {
    const renderBuilder = () => {
      body.innerHTML = '';
      footer.innerHTML = '';

      if (spotlightOrderId) {
        const drawnOrder = self.hand.order.find((o) => o.id === spotlightOrderId);
        if (drawnOrder) {
          const spot = document.createElement('div');
          spot.className = 'drawn-spotlight-box';
          spot.innerHTML = `
            <img src="${cardArtPath(drawnOrder)}" alt="" />
            <div>
              <div class="drawn-spotlight-label">✨ ใบสั่งซื้อไวน์ที่เพิ่งจั่วได้</div>
              <div class="drawn-spotlight-title">${escapeHtml(drawnOrder.name)} • ${vpIcon(drawnOrder.vp)} ${residualIcon(drawnOrder.residual)}</div>
              <div class="hand-card-meta" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${formatOrderReqsHtml(drawnOrder)}</div>
            </div>
          `;
          body.appendChild(spot);
        }
      }

      if (recipes.length > 0) {
        const list = document.createElement('div');
        list.className = 'recipe-box';
        list.innerHTML = `<strong>ไวน์ที่จะผลิต (${recipes.length}/${maxBottles}):</strong>` +
          recipes.map((r, i) => `<div>${i + 1}. ${wineIcon(r.type, Math.min(r.grapes.reduce((s, g) => s + g.value, 0), r.type === 'sparkling' ? 9 : cap))}</div>`).join('');
        body.appendChild(list);
      }

      if (recipes.length < maxBottles) {
        const box = document.createElement('div');
        box.className = 'recipe-box';
        box.innerHTML = '<strong>เลือกชนิดไวน์:</strong>';
        const typeRow = document.createElement('div');
        typeRow.className = 'grape-picker';
        const types = [
          { id: 'red', label: `${wineIcon('red')} (แดง 1)`, ok: true },
          { id: 'white', label: `${wineIcon('white')} (ขาว 1)`, ok: true },
          { id: 'blush', label: `${wineIcon('blush')} (แดง1+ขาว1, ≥4)`, ok: canBlush },
          { id: 'sparkling', label: `${wineIcon('sparkling')} (แดง2+ขาว1, ≥7)`, ok: canSparkling },
        ];
        for (const t of types) {
          const tb = document.createElement('button');
          tb.className = `grape-btn ${draftType === t.id ? 'selected' : ''}`;
          tb.disabled = !t.ok;
          tb.innerHTML = t.label;
          tb.onclick = () => {
            SFX.click();
            draftType = t.id;
            draftGrapes = [];
            renderBuilder();
          };
          typeRow.appendChild(tb);
        }
        box.appendChild(typeRow);

        const pickerWrap = document.createElement('div');
        pickerWrap.className = 'grape-picker';
        for (const color of ['red', 'white']) {
          for (let v = 1; v <= 9; v++) {
            if (!self.crushPad[color][v - 1]) continue;
            const usedInPrev = recipes.some((r) => r.grapes.some((g) => g.color === color && g.value === v));
            if (usedInPrev) continue;
            const selIdx = draftGrapes.findIndex((g) => g.color === color && g.value === v);
            const gb = document.createElement('button');
            gb.className = `grape-btn ${color === 'white' ? 'white-btn' : ''} ${selIdx !== -1 ? 'selected' : ''}`;
            gb.innerHTML = grapeIcon(color, v);
            gb.onclick = () => {
              SFX.click();
              if (selIdx !== -1) draftGrapes.splice(selIdx, 1);
              else draftGrapes.push({ color, value: v });
              renderBuilder();
            };
            pickerWrap.appendChild(gb);
          }
        }
        box.appendChild(pickerWrap);

        const reds = draftGrapes.filter((g) => g.color === 'red').length;
        const whites = draftGrapes.filter((g) => g.color === 'white').length;
        const sumVal = draftGrapes.reduce((s, g) => s + g.value, 0);
        const minOk = minValOverride === null || sumVal >= minValOverride;
        const validRecipe =
          minOk &&
          ((draftType === 'red' && draftGrapes.length === 1 && reds === 1) ||
            (draftType === 'white' && draftGrapes.length === 1 && whites === 1) ||
            (draftType === 'blush' && draftGrapes.length === 2 && reds === 1 && whites === 1 && sumVal >= 4) ||
            (draftType === 'sparkling' && draftGrapes.length === 3 && reds === 2 && whites === 1 && sumVal >= 7));

        const addBtn = document.createElement('button');
        addBtn.className = 'btn btn-sm btn-secondary';
        addBtn.disabled = !validRecipe;
        addBtn.innerHTML = validRecipe
          ? `+ เพิ่ม ${wineIcon(draftType, Math.min(sumVal, draftType === 'sparkling' ? 9 : cap))}`
          : minValOverride ? `เลือกองุ่นให้ตรงสูตร (รวม ≥${minValOverride})` : 'เลือกองุ่นให้ตรงสูตร';
        addBtn.onclick = () => {
          SFX.click();
          recipes.push({ type: draftType, grapes: [...draftGrapes] });
          draftGrapes = [];
          renderBuilder();
        };
        box.appendChild(addBtn);
        body.appendChild(box);
      }

      if (optional) {
        const skipBtn = document.createElement('button');
        skipBtn.className = 'btn btn-outline';
        skipBtn.textContent = skipLabel || 'ข้ามการทำไวน์';
        skipBtn.onclick = () => onConfirm([]);
        footer.appendChild(skipBtn);
      }

      const submit = document.createElement('button');
      submit.className = 'btn btn-primary';
      submit.disabled = recipes.length === 0;
      submit.textContent = `ยืนยันทำไวน์ (${recipes.length} ขวด)`;
      submit.onclick = () => onConfirm(recipes);
      footer.appendChild(submit);
    };
    renderBuilder();
  }, !nonClosable);
}

function matchOrderAuto(self, order) {
  const temp = {
    red: [...self.cellar.red],
    white: [...self.cellar.white],
    blush: [...self.cellar.blush],
    sparkling: [...self.cellar.sparkling],
  };
  const bottles = [];
  for (const req of order.wines) {
    let picked = null;
    for (let v = req.minVal; v <= 9; v++) {
      if (temp[req.color][v - 1]) {
        temp[req.color][v - 1] = false;
        picked = { color: req.color, value: v };
        break;
      }
    }
    if (!picked) return null;
    bottles.push(picked);
  }
  return bottles;
}

function openFillOrderModal(self, bonusVp, onConfirm) {
  openModal(`ส่งออเดอร์ไวน์${bonusVp ? ` (+${bonusVp} VP โบนัส)` : ''}`, (body) => {
    if (self.hand.order.length === 0) {
      const m = document.createElement('div');
      m.textContent = 'คุณไม่มีใบสั่งซื้อไวน์ในมือ';
      body.appendChild(m);
      return;
    }
    for (const order of self.hand.order) {
      const matched = matchOrderAuto(self, order);
      const btn = document.createElement('button');
      btn.className = 'choice-card';
      btn.disabled = !matched;
      btn.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
          <strong>${cardIcon('order', '', true)} ${escapeHtml(order.name)}</strong>
          <span>${vpIcon(order.vp + bonusVp)} ${residualIcon(order.residual)}</span>
        </div>
        <div class="hand-card-meta">ต้องการ: ${formatOrderReqsHtml(order)} ${matched ? `→ ใช้: ${matched.map((b) => wineIcon(b.color, b.value)).join(' ')}` : ' (ไวน์ในห้องบ่มไม่พอ)'}</div>
      `;
      btn.onclick = () => onConfirm({ cardId: order.id, bottles: matched });
      body.appendChild(btn);
    }
  });
}

function openCardDiscardPicker(self, count, excludeId, filterFn, title, onConfirm) {
  const chosen = new Set();
  openModal(title, (body, footer) => {
    const all = [
      ...self.hand.vine.map((c) => ({ ...c, dk: 'vine' })),
      ...self.hand.summerVisitor.map((c) => ({ ...c, dk: 'summerVisitor' })),
      ...self.hand.winterVisitor.map((c) => ({ ...c, dk: 'winterVisitor' })),
      ...self.hand.order.map((c) => ({ ...c, dk: 'order' })),
    ].filter((c) => c.id !== excludeId && (!filterFn || filterFn(c)));

    const submit = document.createElement('button');
    submit.className = 'btn btn-primary';
    submit.disabled = true;
    submit.textContent = `ยืนยัน (${chosen.size}/${count})`;
    submit.onclick = () => onConfirm([...chosen]);

    if (all.length < count) {
      const msg = document.createElement('div');
      msg.textContent = `การ์ดที่เข้าเงื่อนไขไม่ครบ ${count} ใบ`;
      body.appendChild(msg);
    }

    for (const c of all) {
      const btn = document.createElement('button');
      btn.className = 'choice-card';
      btn.innerHTML = `${cardIcon(c.dk, '', true)} <strong>${escapeHtml(c.name)}</strong>`;
      btn.onclick = () => {
        SFX.click();
        if (chosen.has(c.id)) chosen.delete(c.id);
        else if (chosen.size < count) chosen.add(c.id);
        btn.classList.toggle('selected', chosen.has(c.id));
        submit.textContent = `ยืนยัน (${chosen.size}/${count})`;
        submit.disabled = chosen.size !== count;
      };
      body.appendChild(btn);
    }
    footer.appendChild(submit);
  });
}

function openUprootPicker(self, count, title, onConfirm) {
  const chosen = [];
  openModal(title, (body, footer) => {
    const submit = document.createElement('button');
    submit.className = 'btn btn-primary';
    submit.disabled = true;
    submit.textContent = `ยืนยัน (${chosen.length}/${count})`;
    submit.onclick = () => onConfirm(chosen);

    for (const f of self.fields) {
      for (const v of f.vines) {
        const b = document.createElement('button');
        b.className = 'choice-card';
        b.innerHTML = `🌿 ${escapeHtml(v.name)} (แปลง ${f.maxVal}) ${formatVineSummaryHtml(v)}`;
        b.onclick = () => {
          SFX.click();
          const idx = chosen.findIndex((x) => x.vineId === v.id && x.fieldId === f.id);
          if (idx !== -1) chosen.splice(idx, 1);
          else if (chosen.length < count) chosen.push({ fieldId: f.id, vineId: v.id });
          b.classList.toggle('selected', idx === -1 && chosen.some((x) => x.vineId === v.id && x.fieldId === f.id));
          submit.textContent = `ยืนยัน (${chosen.length}/${count})`;
          submit.disabled = chosen.length !== count;
        };
        body.appendChild(b);
      }
    }
    footer.appendChild(submit);
  });
}

function openWineTokenPicker(self, minVal, title, onConfirm) {
  openModal(title, (body) => {
    let any = false;
    for (const color of ['red', 'white', 'blush', 'sparkling']) {
      for (let v = minVal; v <= 9; v++) {
        if (!self.cellar[color][v - 1]) continue;
        any = true;
        const wb = document.createElement('button');
        wb.className = 'choice-card';
        wb.innerHTML = wineIcon(color, v);
        wb.onclick = () => onConfirm({ color, value: v });
        body.appendChild(wb);
      }
    }
    if (!any) body.innerHTML = '<div>ไม่มีไวน์ตามเงื่อนไขในห้องบ่ม</div>';
  });
}

function openGrapeTokenPicker(self, title, onConfirm) {
  openModal(title, (body) => {
    let any = false;
    for (const color of ['red', 'white']) {
      for (let v = 1; v <= 9; v++) {
        if (!self.crushPad[color][v - 1]) continue;
        any = true;
        const gb = document.createElement('button');
        gb.className = 'choice-card';
        gb.innerHTML = grapeIcon(color, v);
        gb.onclick = () => onConfirm({ color, value: v });
        body.appendChild(gb);
      }
    }
    if (!any) body.innerHTML = '<div>ไม่มีองุ่นบนแท่นบีบ</div>';
  });
}

// Visual 2-Column Illustrated Visitor Picker
function openVisitorSelectModal(self, deckKey, hasBonus, placeFn, skipFn = null, placedWorkerType = null) {
  const cards = self.hand[deckKey];
  const title = skipFn
    ? '🌟 โบนัส: เลือกเล่นการ์ดผู้มาเยือนใบที่ 2 หรือข้าม'
    : `เลือกใช้การ์ดผู้มาเยือน${deckKey === 'summerVisitor' ? 'ฤดูร้อน' : 'ฤดูหนาว'}`;

  openModal(title, (body, footer) => {
    if (cards.length === 0) {
      const m = document.createElement('div');
      m.textContent = 'คุณไม่มีการ์ดผู้มาเยือนของฤดูนี้ในมือ';
      body.appendChild(m);
    } else {
      const grid = document.createElement('div');
      grid.className = 'visitor-picker-grid';
      for (const c of cards) {
        const cardBtn = document.createElement('button');
        cardBtn.type = 'button';
        cardBtn.className = 'visitor-visual-card';
        cardBtn.innerHTML = `
          <img src="${cardArtPath(c)}" alt="" />
          <div class="visitor-visual-body">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
              <strong>${escapeHtml(c.name)}</strong>
              ${cardIcon(deckKey, '', true)}
            </div>
            <div class="visitor-effects-strip">${deriveVisitorIconsHtml(c)}</div>
            <div style="font-size:0.78rem;color:var(--ink-muted);line-height:1.3">${escapeHtml(c.desc)}</div>
            <div style="margin-top:auto;padding-top:4px"><span class="btn btn-sm btn-primary" style="display:inline-block">เลือกใช้ใบนี้</span></div>
          </div>
        `;
        cardBtn.onclick = () => {
          SFX.click();
          openVisitorInputModal(self, c, placeFn, placedWorkerType);
        };
        grid.appendChild(cardBtn);
      }
      body.appendChild(grid);
    }

    if (skipFn) {
      const sb = document.createElement('button');
      sb.className = 'btn btn-outline';
      sb.textContent = 'ข้าม (ไม่เล่นใบที่ 2)';
      sb.onclick = skipFn;
      footer.appendChild(sb);
    }
  }, !skipFn);
}

function appendVisitorHeader(body, card) {
  const hdr = document.createElement('div');
  hdr.className = 'visitor-modal-header';
  hdr.innerHTML = `
    <img src="${cardArtPath(card)}" alt="" />
    <div>
      <strong>${escapeHtml(card.name)}</strong>
      <div class="visitor-effects-strip" style="margin:3px 0">${deriveVisitorIconsHtml(card)}</div>
      <div style="font-size:0.78rem;color:var(--ink-muted)">${escapeHtml(card.desc)}</div>
    </div>
  `;
  body.appendChild(hdr);
}

function cloneSimPlayer(self) {
  return {
    ...self,
    structures: { ...self.structures },
    fields: self.fields.map((f) => ({ ...f })),
    crushPad: { red: [...self.crushPad.red], white: [...self.crushPad.white] },
    cellar: {
      red: [...self.cellar.red],
      white: [...self.cellar.white],
      blush: [...self.cellar.blush],
      sparkling: [...self.cellar.sparkling],
    },
    hand: {
      ...self.hand,
      vine: [...self.hand.vine],
      order: [...self.hand.order],
      summerVisitor: [...self.hand.summerVisitor],
      winterVisitor: [...self.hand.winterVisitor],
    },
  };
}

function simPlaceTokenDevalued(arr, targetVal, minVal, maxVal) {
  const start = Math.min(targetVal, maxVal);
  for (let v = start; v >= minVal; v--) {
    if (!arr[v - 1]) {
      arr[v - 1] = true;
      return v;
    }
  }
  return null;
}

function simulateHarvest(self, fieldIds = []) {
  const next = cloneSimPlayer(self);
  for (const fid of fieldIds) {
    const f = next.fields[fid];
    if (!f || f.sold || f.harvestedThisYear || f.vines.length === 0) continue;
    const redTotal = f.vines.reduce((s, v) => s + v.red, 0);
    const whiteTotal = f.vines.reduce((s, v) => s + v.white, 0);
    if (redTotal > 0) simPlaceTokenDevalued(next.crushPad.red, redTotal, 1, 9);
    if (whiteTotal > 0) simPlaceTokenDevalued(next.crushPad.white, whiteTotal, 1, 9);
    f.harvestedThisYear = true;
  }
  return next;
}

function simulateMakeWine(self, recipes = [], { minValOverride = null, ignoreCellarCap = false } = {}) {
  const next = cloneSimPlayer(self);
  const cap = ignoreCellarCap ? 9 : getCellarMax(next);
  for (const r of recipes) {
    for (const g of r.grapes || []) {
      if (next.crushPad[g.color]?.[g.value - 1]) {
        next.crushPad[g.color][g.value - 1] = false;
      }
    }
    const total = (r.grapes || []).reduce((s, g) => s + g.value, 0);
    if (r.type === 'red') simPlaceTokenDevalued(next.cellar.red, total, minValOverride || 1, cap);
    else if (r.type === 'white') simPlaceTokenDevalued(next.cellar.white, total, minValOverride || 1, cap);
    else if (r.type === 'blush') simPlaceTokenDevalued(next.cellar.blush, total, 4, cap);
    else if (r.type === 'sparkling') simPlaceTokenDevalued(next.cellar.sparkling, total, 7, 9);
  }
  return next;
}

function simulateAgeWine(self, ageWine) {
  const next = cloneSimPlayer(self);
  if (ageWine && next.cellar[ageWine.color]?.[ageWine.value - 1]) {
    const cap = getCellarMax(next);
    const nextVal = ageWine.value + 1;
    if (nextVal <= cap && !next.cellar[ageWine.color][nextVal - 1]) {
      next.cellar[ageWine.color][ageWine.value - 1] = false;
      next.cellar[ageWine.color][nextVal - 1] = true;
    }
  }
  return next;
}

function openVisitorInputModal(self, card, placeFn, placedWorkerType = null) {
  const send = (extra = {}) => placeFn({ cardId: card.id, ...extra });

  switch (card.inputType) {
    case 'none':
      return send();
    case 'choice':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        for (const ch of card.choices) {
          const b = document.createElement('button');
          b.className = 'choice-card';
          b.textContent = ch.label;
          b.onclick = () => send({ choice: ch.key });
          body.appendChild(b);
        }
      });
    case 'build':
      return openBuildModal(self, card.discount || 0, (sid) => send({ structureId: sid }));
    case 'build_or_skip': {
      const skipBtn = document.createElement('button');
      skipBtn.className = 'btn btn-outline';
      skipBtn.textContent = 'ไม่สร้างสิ่งปลูกสร้าง';
      skipBtn.onclick = () => send();
      return openBuildModal(self, card.discount || 0, (sid) => send({ structureId: sid }), skipBtn);
    }
    case 'build_or_vp': {
      const vpBtn = document.createElement('button');
      vpBtn.className = 'btn btn-secondary';
      vpBtn.textContent = 'รับ +1 VP ต่อสิ่งปลูกสร้างราคา 4 ลีราแทน';
      vpBtn.onclick = () => send();
      return openBuildModal(self, card.discount || 0, (sid) => send({ structureId: sid }), vpBtn);
    }
    case 'plant':
      return openPlantModal(self, card.maxPlant || 1, {
        ignoreReqs: Boolean(card.ignoreRequirements),
        ignoreCap: Boolean(card.ignoreCapacity),
      }, (placements) => send({ placements }));
    case 'harvest':
      return openHarvestModal(self, card.maxHarvest || 1, (fieldIds) => send({ fieldIds }));
    case 'harvest_choice': {
      let chosenKey = card.choices[0].key;
      return openHarvestModal(self, card.maxHarvest || 1, (fieldIds) => send({ fieldIds, choice: chosenKey }), (body) => {
        const wrap = document.createElement('div');
        wrap.innerHTML = '<strong>เลือกเพิ่มเติม:</strong>';
        for (const ch of card.choices) {
          const rb = document.createElement('button');
          rb.className = `choice-card ${chosenKey === ch.key ? 'selected' : ''}`;
          rb.textContent = ch.label;
          rb.onclick = () => {
            chosenKey = ch.key;
            [...wrap.querySelectorAll('.choice-card')].forEach((x) => x.classList.remove('selected'));
            rb.classList.add('selected');
          };
          wrap.appendChild(rb);
        }
        body.appendChild(wrap);
        return () => chosenKey;
      });
    }
    case 'make_wine':
      return openMakeWineModal(self, card.maxWines || 2, {
        minValOverride: card.minVal || null,
        ignoreCellarCap: Boolean(card.ignoreCellarCap),
      }, (recipes) => send({ recipes }));
    case 'discard_for':
      return openCardDiscardPicker(self, card.count, card.id, null, `${card.name} — ${card.label}`, (cardIds) => send({ cardIds }));
    case 'artisan':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${liraIcon('+3')} รับ 3 ลีรา` });
        b1.onclick = () => send({ mode: 'lira' });
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🏛️ สร้างสิ่งปลูกสร้างลด ${liraIcon(1)}` });
        b2.onclick = () => openBuildModal(self, 1, (sid) => send({ mode: 'build', structureId: sid }));
        const b3 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('vine', '2', true)} ปลูกต้นองุ่นได้สูงสุด 2 ใบ` });
        b3.onclick = () => openPlantModal(self, 2, {}, (placements) => send({ mode: 'plant', placements }));
        body.append(b1, b2, b3);
      });
    case 'auctioneer':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `ทิ้งการ์ด 2 ใบ → ${liraIcon('+4')}` });
        b1.onclick = () => openCardDiscardPicker(self, 2, card.id, null, card.name, (cardIds) => send({ cardIds }));
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `ทิ้งการ์ด 4 ใบ → ${vpIcon('+3')}` });
        b2.onclick = () => openCardDiscardPicker(self, 4, card.id, null, card.name, (cardIds) => send({ cardIds }));
        body.append(b1, b2);
      });
    case 'buyer':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const br = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `จ่าย ${liraIcon(2)} วาง ${grapeIcon('red', 1)}` });
        br.onclick = () => send({ mode: 'buy', color: 'red' });
        const bw = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `จ่าย ${liraIcon(2)} วาง ${grapeIcon('white', 1)}` });
        bw.onclick = () => send({ mode: 'buy', color: 'white' });
        const bd = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `ทิ้งองุ่น 1 ลูก → ${liraIcon('+2')} ${vpIcon('+1')}` });
        bd.onclick = () => openGrapeTokenPicker(self, card.name, (grape) => send({ grape }));
        body.append(br, bw, bd);
      });
    case 'contractor':
      return openModal(`${card.name} — เลือกทำ 2 อย่าง`, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${vpIcon('+1')} และ 🏛️ สร้างสิ่งปลูกสร้าง` });
        b1.onclick = () => openBuildModal(self, 0, (structureId) => send({ picks: ['vp', 'build'], structureId }));
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${vpIcon('+1')} และ ${cardIcon('vine', '1', true)} ปลูกองุ่น 1 ใบ` });
        b2.onclick = () => openPlantModal(self, 1, {}, (placements) => send({ picks: ['vp', 'plant'], placements }));
        const b3 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🏛️ สร้างสิ่งปลูกสร้าง และ ${cardIcon('vine', '1', true)} ปลูกองุ่น 1 ใบ` });
        b3.onclick = () => openBuildModal(self, 0, (structureId) =>
          openPlantModal({ ...self, structures: { ...self.structures, [structureId]: true } }, 1, {}, (placements) => send({ picks: ['build', 'plant'], structureId, placements }))
        );
        body.append(b1, b2, b3);
      });
    case 'entertainer':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `จ่าย ${liraIcon(4)} จั่ว ${cardIcon('winterVisitor', '+3', true)}` });
        b1.onclick = () => send({ mode: 'draw' });
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `ทิ้งไวน์ 1 ขวด + ผู้มาเยือน 3 ใบ → ${vpIcon('+3')}` });
        b2.onclick = () => openWineTokenPicker(self, 1, card.name, (wine) =>
          openCardDiscardPicker(self, 3, card.id, (c) => c.type.endsWith('Visitor'), 'เลือกผู้มาเยือน 3 ใบ', (cardIds) => send({ wine, cardIds }))
        );
        body.append(b1, b2);
      });
    case 'homesteader':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🏛️ สร้างสิ่งปลูกสร้างลด ${liraIcon(3)}` });
        b1.onclick = () => openBuildModal(self, 3, (structureId) => send({ mode: 'build', structureId }));
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('vine', '2', true)} ปลูกองุ่นได้สูงสุด 2 ใบ` });
        b2.onclick = () => openPlantModal(self, 2, {}, (placements) => send({ mode: 'plant', placements }));
        const b3 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `⚡ เสีย ${vpIcon(1)} เพื่อทำทั้งสองอย่าง` });
        b3.onclick = () => openBuildModal(self, 3, (structureId) =>
          openPlantModal({ ...self, structures: { ...self.structures, [structureId]: true } }, 2, {}, (placements) => send({ mode: 'both', structureId, placements }))
        );
        body.append(b1, b2, b3);
      });
    case 'horticulturist':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('vine', '1', true)} ปลูกองุ่น 1 ใบ (ไม่สนสิ่งปลูกสร้าง)` });
        b1.onclick = () => openPlantModal(self, 1, { ignoreReqs: true }, (placements) => send({ placements }));
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🌿 ถอนและทิ้งการ์ดองุ่น 2 ใบ → ${vpIcon('+3')}` });
        b2.onclick = () => openUprootPicker(self, 2, card.name, (uprootList) => send({ uprootList }));
        body.append(b1, b2);
      });
    case 'landscaper':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('vine', '+1', true)} จั่วการ์ดองุ่น 1 ใบก่อน แล้วเลือกปลูกสูงสุด 1 ใบ` });
        b1.onclick = () => send({ mode: 'draw_plant' });
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', textContent: '🔄 สลับตำแหน่งการ์ดองุ่น 2 ใบระหว่างแปลง' });
        b2.onclick = () => {
          const picked = [];
          openModal('สลับต้นองุ่น 2 ใบ', (sb, sf) => {
            const btn = Object.assign(document.createElement('button'), { className: 'btn btn-primary', textContent: 'ยืนยันสลับ', disabled: true });
            btn.onclick = () => send({ mode: 'switch', a: picked[0], b: picked[1] });
            for (const f of self.fields) {
              for (const v of f.vines) {
                const cb = Object.assign(document.createElement('button'), { className: 'choice-card', textContent: `${v.name} (แปลง ${f.maxVal})` });
                cb.onclick = () => {
                  SFX.click();
                  const existIdx = picked.findIndex((x) => x.fieldId === f.id && x.vineId === v.id);
                  if (existIdx !== -1) {
                    picked.splice(existIdx, 1);
                    cb.classList.remove('selected');
                  } else if (picked.length < 2 && !picked.some((x) => x.fieldId === f.id)) {
                    picked.push({ fieldId: f.id, vineId: v.id });
                    cb.classList.add('selected');
                  } else if (picked.some((x) => x.fieldId === f.id)) {
                    showToast('กรุณาเลือกต้นองุ่นจากคนละแปลงกัน', true);
                  }
                  btn.disabled = picked.length !== 2;
                };
                sb.appendChild(cb);
              }
            }
            sf.appendChild(btn);
          });
        };
        body.append(b1, b2);
      });
    case 'negotiator':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `ทิ้งองุ่น 1 ลูก → ${residualIcon(1)}` });
        b1.onclick = () => openGrapeTokenPicker(self, card.name, (grape) => send({ grape }));
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `ทิ้งไวน์ 1 ขวด → ${residualIcon(2)}` });
        b2.onclick = () => openWineTokenPicker(self, 1, card.name, (wine) => send({ wine }));
        body.append(b1, b2);
      });
    case 'novice_guide':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${liraIcon('+3')} รับ 3 ลีรา` });
        b1.onclick = () => send({});
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${wineIcon('red', '')}${wineIcon('white', '')} ทำไวน์ได้สูงสุด 2 ขวด` });
        b2.onclick = () => openMakeWineModal(self, 2, {}, (recipes) => send({ recipes }));
        body.append(b1, b2);
      });
    case 'organizer':
      return openModal(card.name, (body) => {
        const renderRowList = () => {
          body.innerHTML = '';
          appendVisitorHeader(body, card);
          const game = SNAPSHOT.game;
          for (const item of CONFIG.WAKE_UP_CHART) {
            if (game.wakeUp[item.row] !== null) continue;
            const b = Object.assign(document.createElement('button'), { className: 'choice-card', textContent: `แถว ${item.row}: ${item.bonusText}` });
            b.onclick = () => {
              if (item.bonus.type === 'visitor_choice') {
                body.innerHTML = '';
                appendVisitorHeader(body, card);
                const p = document.createElement('p');
                p.innerHTML = `<strong>เลือกย้ายไปแถวที่ 5:</strong> เลือกจั่วการ์ดผู้มาเยือน 1 ใบ`;
                body.appendChild(p);
                for (const opt of [
                  { type: 'summer', label: `${cardIcon('summerVisitor', '+1', true)} ย้ายไปแถว 5 + จั่วผู้มาเยือนฤดูร้อน 1 ใบ` },
                  { type: 'winter', label: `${cardIcon('winterVisitor', '+1', true)} ย้ายไปแถว 5 + จั่วผู้มาเยือนฤดูหนาว 1 ใบ` },
                ]) {
                  const vb = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: opt.label });
                  vb.onclick = () => send({ row: item.row, visitorType: opt.type });
                  body.appendChild(vb);
                }
                const back = Object.assign(document.createElement('button'), { className: 'btn btn-outline', textContent: '← ย้อนกลับ' });
                back.onclick = renderRowList;
                body.appendChild(back);
              } else {
                send({ row: item.row });
              }
            };
            body.appendChild(b);
          }
        };
        renderRowList();
      });
    case 'overseer':
      return openBuildModal(self, 0, (structureId) =>
        openPlantModal({ ...self, structures: { ...self.structures, [structureId]: true } }, 1, {}, (placements) => send({ structureId, placements }))
      );
    case 'planner': {
      const remWorkers = {
        regular: Math.max(0, (self.workersAvailable.regular || 0) - (placedWorkerType === 'regular' ? 1 : 0)),
        grande: Math.max(0, (self.workersAvailable.grande || 0) - (placedWorkerType === 'grande' ? 1 : 0)),
        gray: Math.max(0, (self.workersAvailable.gray || 0) - (placedWorkerType === 'gray' ? 1 : 0)),
      };
      const workerOrder = ['regular', 'gray', 'grande'];
      let chosenWt = workerOrder.find((wt) => remWorkers[wt] > 0) || null;
      return openModal(`${card.name} — เลือกแอ็กชันฤดูหนาว`, (body) => {
        const renderPlanner = () => {
          body.innerHTML = '';
          appendVisitorHeader(body, card);
          if (!chosenWt) {
            const warn = document.createElement('div');
            warn.className = 'muted-label';
            warn.style.color = '#9e2a2b';
            warn.textContent = 'ไม่มีคนงานเหลือพอสำหรับส่งไปทำแอ็กชันฤดูหนาว (ต้องมีคนงานเหลืออย่างน้อย 1 ตัว)';
            body.appendChild(warn);
            return;
          }
          const wtLabelMap = { regular: 'คนงานทั่วไป', gray: 'คนงานเทา', grande: 'Grande Worker' };
          const wtRow = document.createElement('div');
          wtRow.className = 'grape-picker';
          wtRow.style.marginBottom = '8px';
          for (const wt of workerOrder) {
            const wb = Object.assign(document.createElement('button'), {
              className: `grape-btn ${chosenWt === wt ? 'selected' : ''}`,
              disabled: remWorkers[wt] < 1,
              textContent: `${wtLabelMap[wt]} (${remWorkers[wt]})`,
            });
            wb.onclick = () => {
              SFX.click();
              chosenWt = wt;
              renderPlanner();
            };
            wtRow.appendChild(wb);
          }
          body.appendChild(wtRow);

          const game = SNAPSHOT.game;
          const winterActs = CONFIG.BOARD_ACTIONS.winter.filter((a) => !a.id.includes('visitor'));
          for (const act of winterActs) {
            const sp = game.boardSlots[act.id];
            const hasFreeSlot = sp ? sp.slots.some((s) => s === null) : true;
            const needsGrande = !hasFreeSlot;
            const b = Object.assign(document.createElement('button'), {
              className: 'choice-card',
              disabled: needsGrande && chosenWt !== 'grande',
              textContent: `❄️ ${act.title} (${act.baseDesc})${needsGrande ? (chosenWt === 'grande' ? ' [Grande ทับช่อง]' : ' [ช่องเต็ม — ต้องใช้ Grande]') : ''}`,
            });
            b.onclick = () => {
              const wt = chosenWt;
              if (act.id === 'draw_order' || act.id === 'train_worker') return send({ winterAction: { actionId: act.id, workerType: wt } });
              if (act.id === 'harvest') return openHarvestModal(self, 1, (fieldIds) => send({ winterAction: { actionId: 'harvest', workerType: wt, subPayload: { fieldIds } } }));
              if (act.id === 'make_wine') return openMakeWineModal(self, 2, {}, (recipes) => send({ winterAction: { actionId: 'make_wine', workerType: wt, subPayload: { recipes } } }));
              if (act.id === 'fill_order') return openFillOrderModal(self, 0, (op) => send({ winterAction: { actionId: 'fill_order', workerType: wt, subPayload: op } }));
            };
            body.appendChild(b);
          }
        };
        renderPlanner();
      });
    }
    case 'planter':
    case 'sharecropper':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const maxP = card.inputType === 'planter' ? 2 : 1;
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('vine', maxP, true)} ปลูกองุ่นสูงสุด ${maxP} ใบ` });
        b1.onclick = () => openPlantModal(self, maxP, { ignoreReqs: card.inputType === 'sharecropper' }, (placements) => send({ placements }));
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🌿 ถอนและทิ้งการ์ดองุ่น 1 ใบ → ${vpIcon('+2')}` });
        b2.onclick = () => openUprootPicker(self, 1, card.name, (uprootList) => send({ uprootList }));
        body.append(b1, b2);
      });
    case 'producer':
      return openModal(`${card.name} — จ่าย ${liraIcon(2)} ดึงคนงานคืน (สูงสุด 2 ตัว)`, (body, footer) => {
        appendVisitorHeader(body, card);
        const actionTitleMap = {};
        for (const a of [...CONFIG.BOARD_ACTIONS.summer, ...CONFIG.BOARD_ACTIONS.winter]) {
          actionTitleMap[a.id] = a.title;
        }
        const game = SNAPSHOT.game;
        const mine = [];
        for (const [aid, sp] of Object.entries(game.boardSlots)) {
          if (aid === 'gain_lira') {
            sp.forEach((t, i) => { if (t.playerId === self.id) mine.push({ actionId: aid, slotIndex: i, isOverflow: false, label: 'รับจ้าง +1 ลีรา', wt: t.workerType }); });
          } else {
            const title = actionTitleMap[aid] || aid;
            sp.slots.forEach((t, i) => { if (t && t.playerId === self.id) mine.push({ actionId: aid, slotIndex: i, isOverflow: false, label: title, wt: t.workerType }); });
            sp.grandeOverflow.forEach((t, i) => { if (t.playerId === self.id) mine.push({ actionId: aid, slotIndex: i, isOverflow: true, label: `${title} (Grande)`, wt: t.workerType }); });
          }
        }
        if (self.lira < 2) {
          const warn = document.createElement('div');
          warn.className = 'muted-label';
          warn.style.color = '#9e2a2b';
          warn.textContent = `เงินไม่พอจ่าย 2 ลีรา (ปัจจุบันมี ₤${self.lira})`;
          body.appendChild(warn);
        }
        if (mine.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'muted-label';
          empty.textContent = 'ยังไม่มีคนงานของคุณวางอยู่บนกระดาน';
          body.appendChild(empty);
        }
        const chosen = [];
        const submit = Object.assign(document.createElement('button'), { className: 'btn btn-primary', textContent: 'ยืนยันดึงคืน (0/2)', disabled: true });
        submit.onclick = () => send({ targets: chosen });
        for (const m of mine) {
          const b = Object.assign(document.createElement('button'), {
            className: 'choice-card',
            disabled: self.lira < 2,
            textContent: `👷 ${m.label} (${m.wt})`,
          });
          b.onclick = () => {
            SFX.click();
            const idx = chosen.findIndex((x) => x.actionId === m.actionId && x.slotIndex === m.slotIndex && Boolean(x.isOverflow) === Boolean(m.isOverflow));
            if (idx !== -1) {
              chosen.splice(idx, 1);
              b.classList.remove('selected');
            } else if (chosen.length < 2) {
              chosen.push({ actionId: m.actionId, slotIndex: m.slotIndex, isOverflow: m.isOverflow });
              b.classList.add('selected');
            }
            submit.textContent = `ยืนยันดึงคืน (${chosen.length}/2)`;
            submit.disabled = self.lira < 2 || chosen.length === 0;
          };
          body.appendChild(b);
        }
        footer.appendChild(submit);
      });
    case 'stonemason': {
      let sid1 = null;
      return openModal(`${card.name} — สร้างสิ่งปลูกสร้าง 2 อย่าง (รวม ₤8)`, (body, footer) => {
        const renderStep = () => {
          body.innerHTML = '';
          footer.innerHTML = '';
          appendVisitorHeader(body, card);
          if (self.lira < 8) {
            const warn = document.createElement('div');
            warn.className = 'muted-label';
            warn.style.color = '#9e2a2b';
            warn.textContent = `เงินไม่พอจ่าย 8 ลีรา (ปัจจุบันมี ₤${self.lira})`;
            body.appendChild(warn);
          }
          const h = document.createElement('strong');
          h.textContent = sid1 ? `เลือกสิ่งปลูกสร้างชิ้นที่ 2 (ชิ้นที่ 1: ${CONFIG.STRUCTURES[sid1].name}):` : 'เลือกสิ่งปลูกสร้างชิ้นที่ 1 (จ่ายรวม ₤8):';
          body.appendChild(h);

          const simStructs = sid1 ? { ...self.structures, [sid1]: true } : self.structures;
          for (const sid of CONFIG.STRUCTURE_ORDER) {
            const def = CONFIG.STRUCTURES[sid];
            const built = self.structures[sid];
            const pickedFirst = sid === sid1;
            const reqOk = !def.requires || simStructs[def.requires];
            const btn = document.createElement('button');
            btn.className = 'choice-card';
            btn.disabled = self.lira < 8 || built || pickedFirst || !reqOk;
            btn.innerHTML = `
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span>${structureIcon(sid)} ${built ? ' (สร้างแล้ว)' : pickedFirst ? ' (เลือกเป็นชิ้นที่ 1 แล้ว)' : !reqOk ? ` (ต้องมี${CONFIG.STRUCTURES[def.requires].name}ก่อน)` : ''}</span>
                ${liraIcon(sid1 ? 0 : 8)}
              </div>
              <div class="hand-card-meta">${escapeHtml(def.desc)}</div>
            `;
            btn.onclick = () => {
              SFX.click();
              if (!sid1) {
                sid1 = sid;
                renderStep();
              } else {
                send({ structureIds: [sid1, sid] });
              }
            };
            body.appendChild(btn);
          }
          if (sid1) {
            const back = Object.assign(document.createElement('button'), { className: 'btn btn-outline', textContent: '← เลือกชิ้นที่ 1 ใหม่' });
            back.onclick = () => {
              SFX.click();
              sid1 = null;
              renderStep();
            };
            footer.appendChild(back);
          }
        };
        renderStep();
      });
    }
    case 'tour_guide':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${liraIcon('+4')} รับ 4 ลีรา` });
        b1.onclick = () => send({});
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', textContent: '🌾 เก็บเกี่ยว 1 แปลง' });
        b2.onclick = () => openHarvestModal(self, 1, (fieldIds) => send({ fieldIds }));
        body.append(b1, b2);
      });
    case 'uncertified_architect':
      return openModal(`${card.name} — สร้างสิ่งปลูกสร้างโดยเสีย VP แทนเงิน`, (body) => {
        appendVisitorHeader(body, card);
        for (const sid of CONFIG.STRUCTURE_ORDER) {
          const def = CONFIG.STRUCTURES[sid];
          const built = self.structures[sid];
          const reqOk = !def.requires || self.structures[def.requires];
          const vpLoss = def.cost <= 3 ? 1 : 2;
          const canAffordVp = self.vp - vpLoss >= -5;
          const btn = document.createElement('button');
          btn.className = 'choice-card';
          btn.disabled = built || !reqOk || !canAffordVp;
          btn.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span>${structureIcon(sid)} ${built ? ' (สร้างแล้ว)' : !reqOk ? ` (ต้องมี${CONFIG.STRUCTURES[def.requires].name}ก่อน)` : !canAffordVp ? ' (VP ไม่พอ)' : ''}</span>
              ${vpIcon(`-${vpLoss}`)}
            </div>
            <div class="hand-card-meta">${escapeHtml(def.desc)}</div>
          `;
          btn.onclick = () => send({ structureId: sid });
          body.appendChild(btn);
        }
      });
    case 'volunteer_crew':
      return openPlantModal(self, 1, { optional: true }, (placements) => send({ placements }));
    case 'wedding_party':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const oppMax = Math.min(3, SNAPSHOT.game.players.length - 1);
        for (let k = 0; k <= oppMax; k++) {
          const b = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `จ่าย ${liraIcon(k * 2)} ให้คู่แข่ง ${k} คน → ${vpIcon(`+${k}`)}` });
          b.onclick = () => send({ count: k });
          body.appendChild(b);
        }
      });
    case 'wine_critic':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('winterVisitor', '+2', true)} จั่วผู้มาเยือนฤดูหนาว 2 ใบ` });
        b1.onclick = () => send({});
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🍾 ทิ้งไวน์ค่า 7+ 1 ขวด → ${vpIcon('+4')}` });
        b2.onclick = () => openWineTokenPicker(self, 7, card.name, (wine) => send({ wine }));
        body.append(b1, b2);
      });
    case 'benefactor':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `จั่ว ${cardIcon('vine', '+1', true)} + ${cardIcon('summerVisitor', '+1', true)}` });
        b1.onclick = () => send({});
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🗑️ ทิ้งการ์ดผู้มาเยือน 2 ใบ → ${vpIcon('+2')}` });
        b2.onclick = () => openCardDiscardPicker(self, 2, card.id, (c) => c.type.endsWith('Visitor'), card.name, (cardIds) => send({ cardIds }));
        body.append(b1, b2);
      });
    case 'craftsman':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('order', '+1', true)} จั่วออเดอร์ 1 + ${vpIcon('+1')}` });
        b1.onclick = () => send({ picks: ['order', 'vp'] });
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${structureIcon('medium_cellar', false)} อัปเกรดห้องบ่ม + ${vpIcon('+1')}` });
        b2.onclick = () => send({ picks: ['upgrade', 'vp'] });
        const b3 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('order', '+1', true)} จั่วออเดอร์ 1 + อัปเกรดห้องบ่ม` });
        b3.onclick = () => send({ picks: ['order', 'upgrade'] });
        body.append(b1, b2, b3);
      });
    case 'crush_expert':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${liraIcon('+3')} + ${cardIcon('order', '+1', true)} จั่วออเดอร์ 1 ใบ` });
        b1.onclick = () => send({});
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${wineIcon('red', '')}${wineIcon('white', '')} ทำไวน์สูงสุด 3 ขวด` });
        b2.onclick = () => openMakeWineModal(self, 3, {}, (recipes) => send({ recipes }));
        body.append(b1, b2);
      });
    case 'crusher':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${liraIcon('+3')} + ${cardIcon('summerVisitor', '+1', true)} จั่วผู้มาเยือนร้อน 1 ใบ` });
        b1.onclick = () => send({ mode: 'lira_visitor' });
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('order', '+1', true)} จั่วออเดอร์ 1 ใบก่อน แล้วทำไวน์สูงสุด 2 ขวด` });
        b2.onclick = () => send({ mode: 'order_make_wine' });
        body.append(b1, b2);
      });
    case 'exporter':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${wineIcon('red', '')}${wineIcon('white', '')} ทำไวน์สูงสุด 2 ขวด` });
        b1.onclick = () => openMakeWineModal(self, 2, {}, (recipes) => send({ recipes }));
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('order', '1', true)} ส่งออเดอร์ไวน์ 1 ใบ` });
        b2.onclick = () => openFillOrderModal(self, 0, (order) => send({ order }));
        const b3 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `ทิ้งองุ่น 1 ลูก → ${vpIcon('+2')}` });
        b3.onclick = () => openGrapeTokenPicker(self, card.name, (grape) => send({ grape }));
        body.append(b1, b2, b3);
      });
    case 'governess':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `จ่าย ${liraIcon(3)} ฝึกคนงาน 1 ตัว (ใช้ได้ปีนี้ทันที!)` });
        b1.onclick = () => send({});
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🍾 ทิ้งไวน์ 1 ขวด → ${vpIcon('+2')}` });
        b2.onclick = () => openWineTokenPicker(self, 1, card.name, (wine) => send({ wine }));
        body.append(b1, b2);
      });
    case 'innkeeper':
      return openModal(`${card.name} — เลือกหยิบใบบนสุดจากกองทิ้ง 2 กอง`, (body, footer) => {
        appendVisitorHeader(body, card);
        const game = SNAPSHOT.game;
        const chosen = [];
        const submit = Object.assign(document.createElement('button'), { className: 'btn btn-primary', textContent: 'ยืนยัน (0/2)', disabled: true });
        submit.onclick = () => send({ decks: chosen });
        for (const dk of ['vine', 'summerVisitor', 'winterVisitor', 'order']) {
          const top = game.discardTops[dk];
          const b = Object.assign(document.createElement('button'), {
            className: 'choice-card',
            disabled: !top,
            innerHTML: `${cardIcon(dk, '', true)} ${top ? escapeHtml(top.name) : '(ว่าง)'}`,
          });
          b.onclick = () => {
            SFX.click();
            const idx = chosen.indexOf(dk);
            if (idx !== -1) {
              chosen.splice(idx, 1);
              b.classList.remove('selected');
            } else if (chosen.length < 2) {
              chosen.push(dk);
              b.classList.add('selected');
            }
            submit.textContent = `ยืนยัน (${chosen.length}/2)`;
            submit.disabled = chosen.length === 0;
          };
          body.appendChild(b);
        }
        footer.appendChild(submit);
      });
    case 'jack':
      return openModal(`${card.name} — เลือกทำ 2 อย่าง`, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', textContent: '🌾 เก็บเกี่ยว 1 แปลง + 🍾 ทำไวน์' });
        b1.onclick = () => openHarvestModal(self, 1, (fieldIds) => openMakeWineModal(simulateHarvest(self, fieldIds), 2, {}, (recipes) => send({ picks: ['harvest', 'make_wine'], fieldIds, recipes })));
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', textContent: '🍾 ทำไวน์ + 📜 ส่งออเดอร์ 1 ใบ' });
        b2.onclick = () => openMakeWineModal(self, 2, {}, (recipes) => openFillOrderModal(simulateMakeWine(self, recipes), 0, (order) => send({ picks: ['make_wine', 'fill_order'], recipes, order })));
        const b3 = Object.assign(document.createElement('button'), { className: 'choice-card', textContent: '🌾 เก็บเกี่ยว 1 แปลง + 📜 ส่งออเดอร์ 1 ใบ' });
        b3.onclick = () => openHarvestModal(self, 1, (fieldIds) => openFillOrderModal(self, 0, (order) => send({ picks: ['harvest', 'fill_order'], fieldIds, order })));
        body.append(b1, b2, b3);
      });
    case 'judge':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('summerVisitor', '+2', true)} จั่วผู้มาเยือนฤดูร้อน 2 ใบ` });
        b1.onclick = () => send({});
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🍾 ทิ้งไวน์ค่า 4+ 1 ขวด → ${vpIcon('+3')}` });
        b2.onclick = () => openWineTokenPicker(self, 4, card.name, (wine) => send({ wine }));
        body.append(b1, b2);
      });
    case 'laborer':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', textContent: '🌾 เก็บเกี่ยวสูงสุด 2 แปลง' });
        b1.onclick = () => openHarvestModal(self, 2, (fieldIds) => send({ mode: 'harvest', fieldIds }));
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', textContent: '🍾 ทำไวน์สูงสุด 3 ขวด' });
        b2.onclick = () => openMakeWineModal(self, 3, {}, (recipes) => send({ mode: 'make_wine', recipes }));
        const b3 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `⚡ เสีย ${vpIcon(1)} ทำทั้งสองอย่าง` });
        b3.onclick = () => openHarvestModal(self, 2, (fieldIds) => openMakeWineModal(simulateHarvest(self, fieldIds), 3, {}, (recipes) => send({ mode: 'both', fieldIds, recipes })));
        body.append(b1, b2, b3);
      });
    case 'manager':
      return openModal(`${card.name} — ทำแอ็กชันฤดูร้อนฟรี`, (body) => {
        appendVisitorHeader(body, card);
        for (const act of CONFIG.BOARD_ACTIONS.summer.filter((a) => !a.id.includes('visitor'))) {
          const b = Object.assign(document.createElement('button'), { className: 'choice-card', textContent: `☀️ ${act.title}` });
          b.onclick = () => {
            if (act.id === 'draw_vine' || act.id === 'tour') return send({ summerAction: { actionId: act.id } });
            if (act.id === 'build') return openBuildModal(self, 0, (structureId) => send({ summerAction: { actionId: 'build', subPayload: { structureId } } }));
            if (act.id === 'plant') return openPlantModal(self, 1, {}, (placements) => send({ summerAction: { actionId: 'plant', subPayload: { placements } } }));
            if (act.id === 'sell_buy') return openSellBuyModal(self, false, (subPayload) => send({ summerAction: { actionId: 'sell_buy', subPayload } }));
          };
          body.appendChild(b);
        }
      });
    case 'marketer':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('summerVisitor', '+2', true)} + ${liraIcon('+1')}` });
        b1.onclick = () => send({});
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('order', '1', true)} ส่งออเดอร์ 1 ใบ (+${vpIcon(1)} พิเศษ)` });
        b2.onclick = () => openFillOrderModal(self, 1, (order) => send({ order }));
        body.append(b1, b2);
      });
    case 'master_vintner':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🏛️ อัปเกรดห้องบ่มขั้นถัดไปลด ${liraIcon(2)}` });
        b1.onclick = () => send({});
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🍾 บ่มไวน์ 1 ขวด (+1) แล้วส่ง ${cardIcon('order', '1', true)}` });
        b2.onclick = () => openWineTokenPicker(self, 1, 'เลือกไวน์ที่จะบ่ม +1', (ageWine) =>
          openFillOrderModal(simulateAgeWine(self, ageWine), 0, (order) => send({ ageWine, order }))
        );
        body.append(b1, b2);
      });
    case 'mentor':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🍾 ทำไวน์สูงสุด 2 ขวด (คู่แข่งทำด้วย -> ${cardIcon('vine', '+1', true)})` });
        b1.onclick = () => openMakeWineModal(self, 2, {}, (recipes) => send({ recipes, drawDeck: 'vine' }));
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🍾 ทำไวน์สูงสุด 2 ขวด (คู่แข่งทำด้วย -> ${cardIcon('summerVisitor', '+1', true)})` });
        b2.onclick = () => openMakeWineModal(self, 2, {}, (recipes) => send({ recipes, drawDeck: 'summerVisitor' }));
        body.append(b1, b2);
      });
    case 'merchant':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `จ่าย ${liraIcon(3)} วาง ${grapeIcon('red', 1)} + ${grapeIcon('white', 1)}` });
        b1.onclick = () => send({});
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `${cardIcon('order', '1', true)} ส่งออเดอร์ 1 ใบ (+${vpIcon(1)} พิเศษ)` });
        b2.onclick = () => openFillOrderModal(self, 1, (order) => send({ order }));
        body.append(b1, b2);
      });
    case 'promoter':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `ทิ้งองุ่น 1 ลูก → ${vpIcon('+1')} & ${residualIcon(1)}` });
        b1.onclick = () => openGrapeTokenPicker(self, card.name, (grape) => send({ grape }));
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `ทิ้งไวน์ 1 ขวด → ${vpIcon('+1')} & ${residualIcon(1)}` });
        b2.onclick = () => openWineTokenPicker(self, 1, card.name, (wine) => send({ wine }));
        body.append(b1, b2);
      });
    case 'taster':
      return openWineTokenPicker(self, 1, `${card.name} — ทิ้งไวน์ 1 ขวด`, (wine) => send({ wine }));
    case 'teacher':
      return openModal(card.name, (body) => {
        appendVisitorHeader(body, card);
        const b1 = Object.assign(document.createElement('button'), { className: 'choice-card', textContent: '🍾 ทำไวน์สูงสุด 2 ขวด' });
        b1.onclick = () => openMakeWineModal(self, 2, {}, (recipes) => send({ recipes }));
        const b2 = Object.assign(document.createElement('button'), { className: 'choice-card', innerHTML: `🎓 จ่าย ${liraIcon(2)} ฝึกคนงาน 1 ตัว` });
        b2.onclick = () => send({});
        body.append(b1, b2);
      });
    default:
      return send();
  }
}

function openYokeModal(self, workerType = getActiveWorkerType()) {
  openModal('🐂 แอกไถ (Yoke — ช่องส่วนตัว)', (body) => {
    const hBtn = document.createElement('button');
    hBtn.className = 'choice-card';
    hBtn.textContent = '🌾 เก็บเกี่ยวองุ่น 1 แปลง (ใช้ได้ทั้งฤดูร้อนและหนาว)';
    hBtn.onclick = () =>
      openHarvestModal(self, 1, (fieldIds) =>
        sendAction({
          type: 'place_worker',
          actionId: 'yoke',
          slotIndex: 0,
          workerType,
          payload: { mode: 'harvest', fieldIds },
        })
      );
    body.appendChild(hBtn);

    for (const f of self.fields) {
      for (const v of f.vines) {
        const ub = document.createElement('button');
        ub.className = 'choice-card';
        ub.innerHTML = `🌿 ถอนต้นองุ่น ${escapeHtml(v.name)} (แปลง ${f.maxVal}) คืนมือ ${formatVineSummaryHtml(v)}`;
        ub.onclick = () =>
          sendAction({
            type: 'place_worker',
            actionId: 'yoke',
            slotIndex: 0,
            workerType,
            payload: { mode: 'uproot', fieldId: f.id, vineId: v.id },
          });
        body.appendChild(ub);
      }
    }
  });
}

// --- Confirm Modals, Hamburger Game Menu & Boot Wiring ---

function openConfirmModal(title, message, confirmLabel, onConfirm, isDanger = true) {
  SFX.click();
  openModal(title, (body, footer) => {
    body.innerHTML = `<div style="font-size:0.95rem;line-height:1.5">${escapeHtml(message)}</div>`;

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn btn-outline';
    cancelBtn.textContent = 'ยกเลิก';
    cancelBtn.onclick = closeModal;

    const okBtn = document.createElement('button');
    okBtn.className = `btn ${isDanger ? 'btn-danger' : 'btn-primary'}`;
    okBtn.textContent = confirmLabel;
    okBtn.onclick = async () => {
      okBtn.disabled = true;
      try {
        await onConfirm();
      } catch (err) {
        showToast(err.message, true);
        okBtn.disabled = false;
      }
    };
    footer.append(cancelBtn, okBtn);
  });
}

async function init() {
  RAW_CONFIG = await api('/api/config');
  CONFIG = localizeConfig(RAW_CONFIG, getLang());
  renderColorPicker();
  selectLobbyGame(selectedGameType);

  onLangChange(() => {
    SFX.click();
    CONFIG = localizeConfig(RAW_CONFIG, getLang());
    if (SNAPSHOT && RAW_SNAPSHOT) {
      SNAPSHOT = localizeSnapshot(RAW_SNAPSHOT, getLang());
    } else {
      RAW_SNAPSHOT = null;
      SNAPSHOT = null;
    }
    renderColorPicker();
    if (!SNAPSHOT || !SNAPSHOT.started || !SNAPSHOT.game) {
      if (!SNAPSHOT) selectLobbyGame(selectedGameType);
      renderLobby();
    } else {
      render();
    }
    refreshOpenGuideModal(getAzulCtx());
  });

  if ($('btn-lobby-guide')) {
    $('btn-lobby-guide').onclick = () => {
      SFX.click();
      openGameGuideModal(selectedGameType, getAzulCtx(), { initialTab: 'guide' });
    };
  }
  if ($('btn-lobby-practice')) {
    $('btn-lobby-practice').onclick = () => {
      SFX.click();
      openGameGuideModal(selectedGameType, getAzulCtx(), { initialTab: 'practice' });
    };
  }
  if ($('btn-lobby-bot-practice')) {
    $('btn-lobby-bot-practice').onclick = () => startPracticeVsBot(selectedGameType);
  }
  if ($('btn-hud-lang')) {
    $('btn-hud-lang').onclick = () => toggleLang();
  }
  if ($('btn-hud-practice')) {
    $('btn-hud-practice').onclick = () => {
      SFX.click();
      openGameGuideModal('viticulture', getAzulCtx(), { initialTab: 'practice' });
    };
  }

  document.querySelectorAll('.game-hub-card').forEach((card) => {
    card.onclick = () => {
      SFX.click();
      selectLobbyGame(card.getAttribute('data-game'));
    };
  });

  document.querySelectorAll('.room-filter-btn').forEach((btn) => {
    btn.onclick = () => {
      SFX.click();
      roomFilterGame = btn.getAttribute('data-filter') || 'all';
      document.querySelectorAll('.room-filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
      refreshPublicRooms();
    };
  });

  const params = new URLSearchParams(location.search);
  const urlRoom = params.get('room');
  const urlSpectate = params.get('spectate') === '1' || params.get('spectate') === 'true';
  if (urlRoom) $('room-code-input').value = urlRoom.toUpperCase();

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('rules-backdrop').classList.contains('hidden')) {
      $('rules-backdrop').classList.add('hidden');
      return;
    }
    if (introActive) {
      closeIntroOverlay(true);
      return;
    }
    if (modalOpen && !$('modal-close').classList.contains('hidden')) {
      closeModal();
      return;
    }
    if (heldWorkerType && !dragState) {
      heldWorkerType = null;
      selectedWorkerType = 'regular';
      render();
    }
  });

  $('room-code-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('btn-join-room').click();
    }
  });

  $('player-name').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if ($('room-code-input').value.trim()) $('btn-join-room').click();
      else $('btn-create-room').click();
    }
  });

  $('held-worker-indicator').onclick = () => {
    heldWorkerType = null;
    selectedWorkerType = 'regular';
    render();
  };

  $('btn-refresh-rooms').onclick = () => {
    SFX.click();
    refreshPublicRooms();
    fetchAccountOverview();
  };

  $('btn-google-logout').onclick = () => {
    SFX.click();
    saveAuth(null);
    ACCOUNT_OVERVIEW = { user: null, isAdmin: false, activeRooms: [], saves: [] };
    window.google?.accounts?.id?.disableAutoSelect?.();
    showToast('ออกจากระบบ Google แล้ว (กลับสู่โหมดผู้เยี่ยมชม)');
    fetchAccountOverview();
  };

  $('floating-bgm-btn')?.addEventListener('click', () => {
    BGM.toggle();
    updateFloatingBgmBtn();
    showToast(BGM.isEnabled() ? `🎵 เปิดเพลงประกอบ: ${BGM.getThemeNameTh()}` : '🔇 ปิดเพลงประกอบแล้ว');
  });
  updateFloatingBgmBtn();

  $('btn-hud-sound').onclick = () => {
    soundEnabled = !soundEnabled;
    SFX.setEnabled(soundEnabled);
    $('btn-hud-sound').textContent = soundEnabled ? '🔊 เสียง' : '🔇 ปิดเสียง';
    if (soundEnabled) SFX.click();
  };

  const setFeedTab = (tab) => {
    SFX.click();
    $('tab-feed-log').classList.toggle('active', tab === 'log');
    $('tab-feed-vp').classList.toggle('active', tab === 'vp');
    $('tab-feed-chat').classList.toggle('active', tab === 'chat');
    if (tab === 'chat') {
      $('chat-box-wrap').classList.remove('hidden');
      $('game-log').classList.add('hidden');
    } else {
      feedLogMode = tab === 'vp' ? 'vp' : 'all';
      $('game-log').classList.remove('hidden');
      $('chat-box-wrap').classList.add('hidden');
      if (SNAPSHOT?.game) renderSidebar(SNAPSHOT.game);
    }
  };
  $('tab-feed-log').onclick = () => setFeedTab('log');
  $('tab-feed-vp').onclick = () => setFeedTab('vp');
  $('tab-feed-chat').onclick = () => setFeedTab('chat');

  const switchMobTab = (tab) => {
    SFX.click();
    $('right-estate-column').dataset.mobTab = tab;
    $('mob-tab-mat').classList.toggle('active', tab === 'mat');
    $('mob-tab-log').classList.toggle('active', tab === 'log');
    $('mob-tab-chat').classList.toggle('active', tab === 'chat');
    if (tab === 'log') $('tab-feed-log').click();
    if (tab === 'chat') $('tab-feed-chat').click();
  };
  $('mob-tab-mat').onclick = () => switchMobTab('mat');
  $('mob-tab-log').onclick = () => switchMobTab('log');
  $('mob-tab-chat').onclick = () => switchMobTab('chat');
  $('rotate-hint-close').onclick = () => $('rotate-hint').classList.add('hidden');

  $('btn-toggle-hand').onclick = () => {
    SFX.click();
    handCollapsed = !handCollapsed;
    render();
  };

  $('btn-create-room').onclick = async () => {
    try {
      SFX.click();
      const name = $('player-name').value.trim();
      const gameOptions = buildLobbyGameOptions(selectedGameType);
      const res = await api('/api/rooms', { name, color: selectedColor, gameType: selectedGameType, gameOptions });
      saveSession({ code: res.code, playerId: res.playerId, token: res.token, role: 'player' });
      applyRoomSnapshot(res.snapshot, res.version, { force: true });
      connectSSE();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  $('btn-join-room').onclick = async () => {
    try {
      SFX.click();
      const name = $('player-name').value.trim();
      const code = $('room-code-input').value.trim().toUpperCase();
      if (!code) return showToast('กรุณากรอกรหัสห้อง', true);
      const res = await api(`/api/rooms/${code}/join`, { name, color: selectedColor });
      saveSession({ code: res.code, playerId: res.playerId, token: res.token, role: 'player' });
      applyRoomSnapshot(res.snapshot, res.version, { force: true });
      connectSSE();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  $('btn-spectate-room').onclick = async () => {
    try {
      SFX.click();
      const code = $('room-code-input').value.trim().toUpperCase();
      await spectateRoomByCode(code);
    } catch (err) {
      showToast(err.message, true);
    }
  };

  $('btn-add-bot').onclick = () => {
    SFX.click();
    api(`/api/rooms/${SNAPSHOT.code}/bot`, {}).then(applyApiSnapshot).catch((e) => showToast(e.message, true));
  };

  $('btn-start-game').onclick = () => {
    SFX.fanfare();
    api(`/api/rooms/${SNAPSHOT.code}/start`, {}).then(applyApiSnapshot).catch((e) => showToast(e.message, true));
  };

  const copyInvite = () => {
    SFX.click();
    const url = `${location.origin}/?room=${SNAPSHOT.code}`;
    navigator.clipboard?.writeText(url).then(() => showToast(`คัดลอกลิงก์ห้อง ${SNAPSHOT.code} แล้ว!`))
      .catch(() => showToast(`รหัสห้อง: ${SNAPSHOT.code}`));
  };
  $('btn-copy-link').onclick = copyInvite;
  $('btn-hud-copy').onclick = copyInvite;

  const leaveRoom = async () => {
    if (SNAPSHOT && (!SNAPSHOT.started || isSpectatorViewer())) {
      await api(`/api/rooms/${SNAPSHOT.code}/leave`, {}).catch(() => {});
    }
    stopRoomSync();
    LAST_ROOM_VERSION = null;
    saveSession(null);
    RAW_SNAPSHOT = null;
    SNAPSHOT = null;
    setPracticeCoachEnabled(false);
    inspectedPlayerId = null;
    heldWorkerType = null;
    selectedWorkerType = 'regular';
    lastDrawSeq = 0;
    lastPhaseKey = null;
    dismissedGameOverKey = null;
    wasMyTurn = false;
    resetHandTracker();
    resetAllGameUiStates();
  resetViticultureZoomState();
  cancelPendingTouchConfirm();
  clearPlayerChatBubbles();
    closeModal();
    closeIntroOverlay(false);
    render();
  };
  $('btn-leave-room').onclick = () =>
    openConfirmModal(
      isSpectatorViewer() ? '🚪 ออกจากการเข้าชม?' : '🚪 ออกจากห้องรอ?',
      `ต้องการออกจากห้อง ${SNAPSHOT?.code || ''} ใช่หรือไม่?`,
      'ยืนยันออกจากห้อง',
      leaveRoom,
      true
    );
  $('btn-back-my-mat').onclick = () => {
    SFX.click();
    inspectedPlayerId = null;
    render();
  };

  const openSpectatorRosterHandler = () => {
    SFX.click();
    openSpectatorRosterModal();
  };
  $('btn-hud-spectators').onclick = openSpectatorRosterHandler;
  $('btn-spectator-roster').onclick = openSpectatorRosterHandler;
  $('btn-spectator-chat').onclick = () => {
    SFX.click();
    switchMobTab('chat');
    $('tab-feed-chat').click();
    $('chat-input')?.focus();
  };
  $('btn-spectator-leave').onclick = () =>
    openConfirmModal('🚪 ออกจากการเข้าชม?', `ต้องการหยุดเข้าชมห้อง ${SNAPSHOT?.code || ''} และกลับหน้าแรกหรือไม่?`, 'ยืนยันออกจากห้อง', leaveRoom, true);

  const openGameMenuModal = () => {
    const isSpec = isSpectatorViewer();
    const isHost = !isSpec && SNAPSHOT?.hostId === SNAPSHOT?.viewerId;
    openModal(`☰ เมนูเกม (ห้อง ${SNAPSHOT?.code || ''})${isSpec ? ' • ผู้เข้าชม' : ''}`, (body, footer) => {
      const sec = document.createElement('div');
      sec.className = 'menu-section';

      if (!isSpec) {
        const saveBtn = document.createElement('button');
        saveBtn.className = 'choice-card';
        saveBtn.innerHTML = '<strong>💾 เซฟเกมนี้เก็บไว้</strong><div class="muted-label">บันทึกกระดานและข้อมูลทั้งหมดเพื่อกลับมาเล่นต่อภายหลัง</div>';
        saveBtn.onclick = async () => {
          saveBtn.disabled = true;
          try {
            const title = buildSaveTitle(SNAPSHOT);
            await api('/api/saves', { roomCode: SNAPSHOT.code, title });
            closeModal();
            showToast('💾 เซฟเกมเก็บไว้เรียบร้อยแล้ว!');
          } catch (err) {
            showToast(err.message, true);
            saveBtn.disabled = false;
          }
        };
        sec.appendChild(saveBtn);
      }

      const rosterBtn = document.createElement('button');
      rosterBtn.className = 'choice-card';
      rosterBtn.innerHTML = `<strong>👁️ รายชื่อผู้เข้าชม (${(SNAPSHOT?.spectators || []).length})</strong><div class="muted-label">ดูรายชื่อผู้ที่กำลังเข้าชมและคัดลอกลิงก์เข้าชม</div>`;
      rosterBtn.onclick = () => {
        closeModal();
        openSpectatorRosterModal();
      };

      const copyBtn = document.createElement('button');
      copyBtn.className = 'choice-card';
      copyBtn.innerHTML = isSpec
        ? `<strong>🔗 คัดลอกลิงก์เข้าชมห้อง</strong><div class="muted-label">รหัสห้อง: ${escapeHtml(SNAPSHOT?.code || '')}</div>`
        : `<strong>🔗 คัดลอกลิงก์ชวนเพื่อน</strong><div class="muted-label">รหัสห้อง: ${escapeHtml(SNAPSHOT?.code || '')}</div>`;
      copyBtn.onclick = () => {
        if (isSpec) {
          SFX.click();
          const url = `${location.origin}/?room=${SNAPSHOT.code}&spectate=1`;
          navigator.clipboard?.writeText(url).then(() => showToast(`คัดลอกลิงก์เข้าชมห้อง ${SNAPSHOT.code} แล้ว!`))
            .catch(() => showToast(`รหัสห้อง: ${SNAPSHOT.code}`));
        } else {
          copyInvite();
        }
        closeModal();
      };

      sec.append(rosterBtn, copyBtn);

      if (SNAPSHOT?.gameType === 'viticulture' && SNAPSHOT?.game?.familyChronicle) {
        const treeBtn = document.createElement('button');
        treeBtn.className = 'choice-card';
        treeBtn.innerHTML = '<strong>🌳 ผังตระกูล &amp; ปมขัดแย้ง</strong><div class="muted-label">ดูลำดับสายเลือด พ่อแม่ของแต่ละคน และเรื่องราวความขัดแย้งประจำเกม</div>';
        treeBtn.onclick = () => {
          closeModal();
          if (SNAPSHOT?.game) startGameIntro(SNAPSHOT.game, { startAtTree: true });
        };
        sec.appendChild(treeBtn);
      }

      const confirmOn = shouldConfirmTouchActions();
      const confirmPref = getTouchConfirmPref();
      const confirmBtn = document.createElement('button');
      confirmBtn.className = 'choice-card';
      confirmBtn.innerHTML = `<strong>🛡️ ยืนยันทุกการกระทำ (มือถือ/iPad): ${confirmOn ? 'เปิดอยู่' : 'ปิดอยู่'}</strong><div class="muted-label">${confirmPref === 'auto' ? 'โหมดอัตโนมัติ (เปิดบนมือถือ/iPad, ปิดบนคอมพิวเตอร์) — แตะเพื่อสลับ' : 'ตั้งค่าด้วยตนเอง — แตะเพื่อสลับเปิด/ปิด'}</div>`;
      confirmBtn.onclick = () => {
        SFX.click();
        setTouchConfirmPref(confirmOn ? 'off' : 'on');
        closeModal();
        showToast(confirmOn ? 'ปิดการยืนยันทุกการกระทำแล้ว' : '🛡️ เปิดการยืนยันทุกการกระทำแล้ว');
      };

      const soundBtn = document.createElement('button');
      soundBtn.className = 'choice-card';
      soundBtn.innerHTML = `<strong>${soundEnabled ? '🔇 ปิดเสียงเอฟเฟกต์' : '🔊 เปิดเสียงเอฟเฟกต์'}</strong>`;
      soundBtn.onclick = () => {
        $('btn-hud-sound').click();
        closeModal();
      };

      const bgmBtn = document.createElement('button');
      bgmBtn.className = 'choice-card';
      bgmBtn.innerHTML = `<strong>${BGM.isEnabled() ? '🔇 ปิดเพลงประกอบพื้นหลัง' : '🎵 เปิดเพลงประกอบพื้นหลัง'}</strong><div class="muted-label">${BGM.getThemeNameTh()}</div>`;
      bgmBtn.onclick = () => {
        BGM.toggle();
        updateFloatingBgmBtn();
        closeModal();
      };
      sec.appendChild(bgmBtn);

      const langBtn = document.createElement('button');
      langBtn.className = 'choice-card';
      langBtn.setAttribute('data-no-i18n', '1');
      langBtn.innerHTML = `<strong>${t('langMenuTitle')}</strong><div class="muted-label">${t('langMenuSub')}</div>`;
      langBtn.onclick = () => {
        closeModal();
        toggleLang();
      };

      const coachOn = isPracticeCoachEnabled();
      const coachBtn = document.createElement('button');
      coachBtn.className = 'choice-card';
      coachBtn.setAttribute('data-no-i18n', '1');
      coachBtn.innerHTML = `<strong>${coachOn ? t('coachToggleOn') : t('coachToggleOff')}</strong><div class="muted-label">${
        isZh()
          ? '在游戏顶部显示实时回合教学提示栏（新手推荐）'
          : 'แสดงแถบโค้ชแนะนำวิธีเล่นทีละตาด้านบนของหน้าจอ (เหมาะสำหรับมือใหม่)'
      }</div>`;
      coachBtn.onclick = () => {
        SFX.click();
        setPracticeCoachEnabled(!coachOn);
        closeModal();
        render();
      };

      const rulesBtn = document.createElement('button');
      rulesBtn.className = 'choice-card';
      rulesBtn.innerHTML = '<strong>📖 เปิดคู่มือ ตัวอย่าง และฝึกสอนการเล่น</strong>';
      rulesBtn.onclick = () => {
        closeModal();
        openGameGuideModal(SNAPSHOT?.gameType || 'viticulture', getAzulCtx(), { initialTab: 'guide' });
      };

      sec.append(langBtn, coachBtn, confirmBtn, soundBtn, rulesBtn);

      const dangerZone = document.createElement('div');
      dangerZone.className = 'menu-danger-zone';
      dangerZone.innerHTML = '<div class="menu-danger-title">⚠️ จัดการห้องและออกจากเกม (ต้องยืนยันอีกครั้ง)</div>';

      if (isHost) {
        const rematchBtn = document.createElement('button');
        rematchBtn.className = 'choice-card';
        rematchBtn.textContent = '🔄 เริ่มเกมใหม่ทันที (Rematch)';
        rematchBtn.onclick = () =>
          openConfirmModal(
            '🔄 ยืนยันเริ่มเกมใหม่?',
            'กระดาน คะแนน และไพ่ในเกมปัจจุบันจะถูกรีเซ็ตทั้งหมด ต้องการเริ่มใหม่ใช่หรือไม่?',
            'ยืนยันเริ่มเกมใหม่',
            async () => {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/restart`, { mode: 'rematch' });
              closeModal();
              applyApiSnapshot(res);
            }
          );

        const lobbyBtn = document.createElement('button');
        lobbyBtn.className = 'choice-card';
        lobbyBtn.textContent = '🏠 กลับไปยังหน้าห้องรอ (เพื่อเพิ่ม/ลดผู้เล่น)';
        lobbyBtn.onclick = () =>
          openConfirmModal(
            '🏠 ยืนยันกลับหน้าห้องรอ?',
            'เกมที่กำลังเล่นอยู่จะถูกปิดและกลับไปหน้าล็อบบี้ห้องรอ (แนะนำให้กดเซฟก่อน) ยืนยันหรือไม่?',
            'ยืนยันกลับหน้าห้องรอ',
            async () => {
              const res = await api(`/api/rooms/${SNAPSHOT.code}/restart`, { mode: 'lobby' });
              closeModal();
              applyApiSnapshot(res);
            }
          );

        dangerZone.append(rematchBtn, lobbyBtn);
      }

      if (isAdminUser()) {
        const adminCloseBtn = document.createElement('button');
        adminCloseBtn.className = 'choice-card';
        adminCloseBtn.style.borderColor = '#e1b242';
        adminCloseBtn.style.color = '#7c1d26';
        adminCloseBtn.innerHTML = '<strong>🛡️ ปิดห้องนี้ถาวร (แอดมิน)</strong>';
        adminCloseBtn.onclick = () =>
          openConfirmModal(
            '🛡️ ยืนยันปิดห้องถาวร (แอดมิน)?',
            `ต้องการปิดห้อง ${SNAPSHOT.code} และนำผู้เล่นทุกคนกลับหน้าแรกทันทีหรือไม่?`,
            'ยืนยันปิดห้อง',
            async () => {
              await api(`/api/rooms/${encodeURIComponent(SNAPSHOT.code)}/close`, {});
              handleKickedFromRoom(`ปิดห้อง ${SNAPSHOT.code} เรียบร้อยแล้ว (แอดมิน)`, false);
            }
          );
        dangerZone.appendChild(adminCloseBtn);
      }

      const otherHumans = (SNAPSHOT?.lobby || []).filter((p) => !p.isBot && p.id !== SNAPSHOT?.viewerId);
      if (isHost && otherHumans.length === 0) {
        const hostCloseBtn = document.createElement('button');
        hostCloseBtn.className = 'choice-card';
        hostCloseBtn.style.borderColor = '#ef4444';
        hostCloseBtn.style.color = '#991b1b';
        hostCloseBtn.innerHTML = '<strong>🗑️ ปิดห้องนี้และกลับหน้าแรก</strong><div class="muted-label">ลบห้องเล่นกับบอทนี้ทิ้งแล้วกลับหน้าเลือกเกมทันที</div>';
        hostCloseBtn.onclick = () =>
          openConfirmModal(
            '🗑️ ยืนยันปิดห้องนี้ถาวร?',
            `ต้องการปิดห้อง ${SNAPSHOT.code} ทิ้งและกลับหน้าแรกใช่หรือไม่?`,
            'ยืนยันปิดห้อง',
            async () => {
              if (SNAPSHOT.started) {
                await api(`/api/rooms/${encodeURIComponent(SNAPSHOT.code)}/restart`, { mode: 'lobby' });
              }
              await api(`/api/rooms/${encodeURIComponent(SNAPSHOT.code)}/leave`, {});
              await leaveRoom();
            },
            true
          );
        dangerZone.appendChild(hostCloseBtn);
      }

      const exitBtn = document.createElement('button');
      exitBtn.className = 'choice-card';
      exitBtn.style.borderColor = '#ef9a9a';
      exitBtn.style.color = '#b71c1c';
      exitBtn.innerHTML = '<strong>🚪 ออกจากห้องนี้กลับหน้าแรก</strong>';
      exitBtn.onclick = () =>
        openConfirmModal(
          '🚪 ยืนยันออกจากห้อง?',
          'หากออกจากหน้านี้ระหว่างเกม ยังสามารถกดกลับเข้าห้องเดิมได้จากหน้าแรกหากเกมยังไม่ปิด ยืนยันออกจากห้องหรือไม่?',
          'ยืนยันออกจากห้อง',
          leaveRoom,
          true
        );

      dangerZone.appendChild(exitBtn);
      sec.appendChild(dangerZone);
      body.appendChild(sec);

      const closeBtn = document.createElement('button');
      closeBtn.className = 'btn btn-outline';
      closeBtn.textContent = 'ปิดเมนู';
      closeBtn.onclick = closeModal;
      footer.appendChild(closeBtn);
    });
  };

  openGameMenuFn = openGameMenuModal;
  $('btn-hud-menu').onclick = () => {
    SFX.click();
    openGameMenuModal();
  };

  $('btn-pass-season').onclick = () => sendAction({ type: 'pass' });

  const bindChatForm = (formId, inputId) => {
    const form = $(formId);
    if (!form) return;
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const input = $(inputId);
      const text = input.value.trim();
      if (!text || !SNAPSHOT) return;
      input.value = '';
      try {
        const res = await api(`/api/rooms/${SNAPSHOT.code}/chat`, { text });
        applyApiSnapshot(res);
      } catch (err) {
        showToast(err.message, true);
      }
    };
  };
  bindChatForm('chat-form', 'chat-input');
  bindChatForm('waiting-chat-form', 'waiting-chat-input');

  $('modal-close').onclick = closeModal;
  $('modal-backdrop').addEventListener('click', (e) => {
    if (e.target === $('modal-backdrop') && !$('modal-close').classList.contains('hidden')) {
      closeModal();
    }
  });
  $('btn-hud-rules').onclick = () => {
    SFX.click();
    openGameGuideModal('viticulture', getAzulCtx(), { initialTab: 'guide' });
  };
  $('btn-hud-chronicle').onclick = () => {
    SFX.click();
    if (SNAPSHOT?.game) startGameIntro(SNAPSHOT.game, { startAtTree: true });
  };
  $('rules-close').onclick = () => $('rules-backdrop').classList.add('hidden');
  $('rules-backdrop').addEventListener('click', (e) => {
    if (e.target === $('rules-backdrop')) $('rules-backdrop').classList.add('hidden');
  });
  document.addEventListener('click', (e) => {
    const dismissBtn = e.target.closest?.('[data-coach-dismiss]');
    if (dismissBtn && !dismissBtn.onclick) {
      SFX.click();
      setPracticeCoachEnabled(false);
      render();
      return;
    }
    const guideBtn = e.target.closest?.('[data-coach-open-guide]');
    if (guideBtn && !guideBtn.onclick) {
      SFX.click();
      openGameGuideModal(SNAPSHOT?.gameType || selectedGameType || 'viticulture', getAzulCtx(), { initialTab: 'guide' });
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && CONFIG?.realtime === 'poll' && SESSION) pollOnce();
  });
  window.addEventListener('online', () => {
    if (SESSION) verifyAndReconnectRoom();
  });

  initViticultureZoomControls();
  if (SESSION) {
    connectSSE();
  } else if (urlRoom && urlSpectate) {
    render();
    spectateRoomByCode(urlRoom).catch((err) => showToast(err.message, true));
  } else {
    render();
  }
}

init();
