import { randomInt } from 'node:crypto';
import {
  BOARD_ACTIONS,
  MAMAS,
  PAPAS,
  STRUCTURES,
  WAKE_UP_CHART,
  getAllDecks,
} from './cards.js';

const MIN_VP = -5;
export const MAMA_PORTRAIT_COUNT = 5;
export const PAPA_PORTRAIT_COUNT = 6;

export function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getSlotCount(playerCount) {
  if (playerCount <= 2) return 1;
  if (playerCount <= 4) return 2;
  return 3;
}

export function getCellarMax(player) {
  if (player.structures.large_cellar) return 9;
  if (player.structures.medium_cellar) return 6;
  return 3;
}

export function hasAnyWine(player) {
  return ['red', 'white', 'blush', 'sparkling'].some((c) => player.cellar[c].some(Boolean));
}

export function getHandCount(player) {
  return (
    player.hand.vine.length +
    player.hand.order.length +
    player.hand.summerVisitor.length +
    player.hand.winterVisitor.length
  );
}

export function getAvailableWorkersTotal(player) {
  return (
    player.workersAvailable.regular +
    player.workersAvailable.grande +
    player.workersAvailable.gray
  );
}

export function placeTokenDevalued(arr, targetVal, minVal, maxVal) {
  const start = Math.min(targetVal, maxVal);
  for (let v = start; v >= minVal; v--) {
    if (!arr[v - 1]) {
      arr[v - 1] = true;
      return v;
    }
  }
  return null;
}

function createEmptyBoardSlots(playerCount) {
  const count = getSlotCount(playerCount);
  const slots = { gain_lira: [] };
  for (const act of [...BOARD_ACTIONS.summer, ...BOARD_ACTIONS.winter]) {
    slots[act.id] = { slots: Array(count).fill(null), grandeOverflow: [] };
  }
  return slots;
}

function createEmptyWakeUp() {
  return { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null };
}

function addLog(state, message, meta = null) {
  const entry = { year: state.year, phase: state.phase, text: message };
  if (meta) Object.assign(entry, meta);
  state.log.unshift(entry);
  if (state.log.length > 120) state.log.length = 120;
}

function adjustVp(state, player, delta, reason) {
  const n = Number(delta || 0);
  if (!n) return 0;
  const before = player.vp;
  const after = Math.max(MIN_VP, before + n);
  const actual = after - before;
  player.vp = after;
  if (actual !== 0 && state) {
    const sign = actual > 0 ? `+${actual}` : `${actual}`;
    const icon = actual > 0 ? '📈' : '📉';
    addLog(state, `${icon} ${player.name} ${sign} VP (${before} → ${after} VP) จาก${reason}`, {
      kind: actual > 0 ? 'vp_gain' : 'vp_loss',
      playerId: player.id,
      delta: actual,
      before,
      after,
      reason,
    });
  }
  return actual;
}

function spendVp(state, player, amount, reason = 'การใช้คะแนน VP') {
  if (player.vp - amount < MIN_VP) {
    throw new Error(`คะแนน VP ไม่สามารถต่ำกว่า ${MIN_VP} ได้`);
  }
  return adjustVp(state, player, -amount, reason);
}

function drawTopCard(state, deckKey) {
  if (state.decks[deckKey].length === 0) {
    if (state.discards[deckKey].length === 0) return null;
    state.decks[deckKey] = shuffle(state.discards[deckKey]);
    state.discards[deckKey] = [];
  }
  return state.decks[deckKey].pop() || null;
}

export function drawCards(state, player, deckKey, count) {
  const drawn = [];
  for (let i = 0; i < count; i++) {
    const card = drawTopCard(state, deckKey);
    if (!card) break;
    player.hand[deckKey].push(card);
    drawn.push(card);
  }
  if (drawn.length > 0) {
    state.drawSeq = (state.drawSeq || 0) + 1;
    state.recentDraws.push({ seq: state.drawSeq, playerId: player.id, deck: deckKey, count: drawn.length });
    if (state.recentDraws.length > 10) state.recentDraws.shift();
  }
  return drawn;
}

function discardFromHand(state, player, deckKey, cardId) {
  const idx = player.hand[deckKey].findIndex((c) => c.id === cardId);
  if (idx === -1) return null;
  const [card] = player.hand[deckKey].splice(idx, 1);
  state.discards[deckKey].push(card);
  return card;
}

function discardAnyFromHand(state, player, cardIds) {
  const unique = new Set(cardIds);
  if (unique.size !== cardIds.length) throw new Error('เลือกการ์ดซ้ำกัน');
  const found = [];
  for (const cid of cardIds) {
    let match = null;
    for (const dk of ['vine', 'order', 'summerVisitor', 'winterVisitor']) {
      const idx = player.hand[dk].findIndex((c) => c.id === cid);
      if (idx !== -1) {
        match = { dk, cid };
        break;
      }
    }
    if (!match) throw new Error('ไม่พบการ์ดที่ต้องการทิ้งในมือ');
    found.push(match);
  }
  for (const m of found) discardFromHand(state, player, m.dk, m.cid);
}

const CHRONICLE_FOUNDERS = [
  {
    founderName: 'ท่านเคานต์ ลอเรนโซ แห่งเคียนติ',
    founderTitle: 'ปฐมบรมครูผู้สร้างไร่องุ่นทัสคานี',
    premise: 'หลังท่านเคานต์จากไปโดยไม่ระบุชื่อทายาทผู้ครองไร่องุ่นทองคำ พินัยกรรมจึงท้าทายให้สายเลือดทั้งปวงประชันฝีมือ — ตระกูลใดแตะ 20 VP ก่อน จะได้สิทธิ์ขาดเหนืออาณาจักรไวน์ทั้งหมด!',
  },
  {
    founderName: 'คุณทวด อิซาเบลลา มอนตาลชิโน',
    founderTitle: 'ราชินีแห่งห้องบ่มโบราณ',
    premise: 'คุณทวดเก็บกุญแจห้องบ่มประวัติศาสตร์ไว้เป็นรางวัลแด่ทายาทผู้ยิ่งใหญ่ที่สุด สายตระกูลใดสร้างเกียรติยศครบ 20 VP เมื่อสิ้นปี จะได้สืบทอดตราประจำตระกูลอย่างเป็นทางการ!',
  },
  {
    founderName: 'ดอน มาร์โค วาเลนติโน',
    founderTitle: 'พ่อค้าไวน์ในตำนานแห่งฟลอเรนซ์',
    premise: 'อาณาจักรไวน์มูลค่านับพันลีราถูกวางเป็นเดิมพันกลางงานเลี้ยง สายเลือดและเครือญาติทุกแขนงต่างหมายปองตำแหน่งผู้นำ — ใครพิชิต 20 VP ได้ก่อนคือผู้ชนะ!',
  },
  {
    founderName: 'ท่านหญิง บีอาทริซ เดล มอนเต',
    founderTitle: 'ผู้บุกเบิกดินแดงแห่งซานจีมีญาโน',
    premise: 'ทันทีที่พินัยกรรมถูกเปิดผนึก รอยร้าวในงานเลี้ยงตระกูลก็ปะทุขึ้น ทุกสายเลือดต้องจับมือกับพ่อแม่คู่ใจสร้างไร่จากศูนย์ เพื่อชิงบัลลังก์ไวน์อันดับ 1 แห่งทัสคานี!',
  },
];

const HOUSE_TITLES = [
  'สายหลัก • ทายาทสายตรง',
  'สายรอง • ขุนพลห้องบ่ม',
  'สายลูกพี่ลูกน้อง • ผู้ท้าชิงจากฟลอเรนซ์',
  'สายเขย/สะใภ้ • คหบดีหน้าใหม่',
  'สายศิษย์เอก • ผู้กุมสูตรลับ',
  'สายหวนคืน • ทายาทผู้กลับมาทวงสิทธิ์',
];

const CONFLICT_TEMPLATES = [
  {
    tag: 'ศึกแย่งทางน้ำและที่ดิน',
    makeText: (a, b) =>
      `ลำธารหลังเนินเขาเคยหล่อเลี้ยงทั้งสองไร่ แต่ตั้งแต่ ${a.papaName} ปักหมุดขยายแปลงจนชนเขตของ ${b.mamaName} ทั้ง ${a.name} (#${a.order}) และ ${b.name} (#${b.order}) ก็ประกาศไม่ยอมก้มหัวให้กันอีกต่อไป!`,
  },
  {
    tag: 'สูตรหมักลับที่หายไป',
    makeText: (a, b) =>
      `สมุดบันทึกสูตรไวน์ในตำนานฉีกขาดออกเป็นสองซีก — ซีกหนึ่งอยู่กับ ${a.mamaName} ส่วนอีกซีกตกอยู่ในมือของ ${b.papaName} ทำให้ ${a.name} กับ ${b.name} ต่างเชื่อว่าอีกฝ่ายแอบขโมยเคล็ดลับประจำตระกูลไป!`,
  },
  {
    tag: 'แผลเก่าโต๊ะชิมไวน์',
    makeText: (a, b) =>
      `ในงานเทศกาลเก็บเกี่ยวปีก่อน ไวน์ของบ้าน ${a.name} ถูกวิจารณ์กลางโต๊ะใหญ่ต่อหน้าคณะทูต ทำให้สายเลือดของ ${b.name} (ภายใต้การผลักดันของ ${b.mamaName}) ถูกมองว่าเป็นคู่แข่งตัวฉกาจตั้งแต่นั้นมา`,
  },
  {
    tag: 'ชิงตัวคนงานฝีมือดี',
    makeText: (a, b) =>
      `${a.papaName} ยื่นข้อเสนองามเพื่อดึงตัวช่างเถาองุ่นคนเก่งออกจากไร่ของ ${b.name} ส่งผลให้ในฤดูวางคนงานปีนี้ ${a.name} และ ${b.name} ต้องแย่งชิงทุกช่องพื้นที่บนกระดานอย่างดุเดือด!`,
  },
  {
    tag: 'เดิมพันศักดิ์ศรีลำดับตระกูล',
    makeText: (a, b) => {
      const [first, later] = a.order < b.order ? [a, b] : [b, a];
      return `${later.name} (#${later.order}) ไม่พอใจที่ ${first.name} (#${first.order}) ได้จับฉลากเปิดฉากก่อตั้งไร่ก่อน จึงลั่นวาจาต่อหน้า ${later.mamaName} ว่าจะใช้สายตาอันเฉียบคมด้านออเดอร์โค่นให้ได้ภายในปีนี้`;
    },
  },
  {
    tag: 'ข้อพิพาทออเดอร์หลวง',
    makeText: (a, b) =>
      `พ่อค้าไวน์จากโรมเคยสัญญามอบออเดอร์ก้อนโตให้เพียงสายเดียว ระหว่าง ${a.name} กับ ${b.name} ทั้ง ${a.papaName} และ ${b.papaName} จึงทุ่มสุดตัวเพื่อพิสูจน์ว่าห้องบ่มของใครคู่ควรที่สุด!`,
  },
  {
    tag: 'ศึกไม้โอ๊คฝรั่งเศส',
    makeText: (a, b) =>
      `ช่างถังไม้ส่งถังไม้โอ๊คชั้นดีล็อตสุดท้ายมาถึงทัสคานี ${a.name} จึงให้ ${a.papaName} รีบวางมัดจำตัดหน้าไร่ของ ${b.name} เพียงก้าวเดียว ทำให้ ${b.mamaName} ประกาศว่าจะทวงคืนด้วยชัยชนะบนกระดาน!`,
  },
  {
    tag: 'คำท้าชิมกลางงานเลี้ยง',
    makeText: (a, b) =>
      `กลางคืนฉลององุ่นแรก ${a.name} (#${a.order}) ชูแก้วท้าชนศักดิ์ศรีตระกูลกับ ${b.name} (#${b.order}) ต่อหน้าชาวบ้าน — มีเพียงผู้คว้า 20 VP ก่อนเท่านั้นที่จะได้ครองตำแหน่งสูงสุด!`,
  },
];

export function generateFamilyChronicle(players) {
  const founder = CHRONICLE_FOUNDERS[randomInt(CHRONICLE_FOUNDERS.length)];
  const houses = shuffle(HOUSE_TITLES);
  const count = players.length;
  const tier1Count = count <= 3 ? count : Math.ceil(count / 2);

  const tier1Indices = shuffle(players.map((_, i) => i)).slice(0, tier1Count);
  const tier1Set = new Set(tier1Indices);
  const tier1Ids = tier1Indices.map((idx) => players[idx].id);
  const shuffledParents = shuffle(tier1Ids);

  let tier2Ptr = 0;
  const nodes = players.map((p, i) => {
    const isTier1 = tier1Set.has(i);
    const parentId = isTier1 ? 'root' : shuffledParents[tier2Ptr++ % shuffledParents.length];
    return {
      playerId: p.id,
      name: p.name,
      color: p.color,
      order: i + 1,
      mamaName: p.mama.name,
      papaName: p.papa.name,
      mamaArtIndex: p.mama.artIndex || 1,
      papaArtIndex: p.papa.artIndex || 1,
      houseTitle: houses[i % houses.length],
      tier: isTier1 ? 1 : 2,
      parentId,
    };
  });

  const conflicts = [];
  if (count === 1) {
    const p = nodes[0];
    conflicts.push({
      aId: p.playerId,
      bId: p.playerId,
      aName: p.name,
      bName: '',
      aOrder: p.order,
      bOrder: p.order,
      aColor: p.color,
      bColor: p.color,
      tag: 'คำสาบานทายาทเดี่ยว',
      text: `${p.name} (สายเลือด ${p.mamaName} × ${p.papaName}) สาบานว่าจะกอบกู้ไร่องุ่นมรดกของ${founder.founderName} ให้รุ่งเรืองแตะ 20 VP ภายใน 7 ปี ก่อนเจ้าหนี้จะยึดที่ดินทั้งหมด!`,
    });
  } else {
    const templates = shuffle(CONFLICT_TEMPLATES);
    const ring = shuffle(nodes);
    const pairCount = count === 2 ? 2 : count;
    for (let k = 0; k < pairCount; k++) {
      const a = ring[k % count];
      const b = ring[(k + 1) % count];
      const tpl = templates[k % templates.length];
      conflicts.push({
        aId: a.playerId,
        bId: b.playerId,
        aName: a.name,
        bName: b.name,
        aOrder: a.order,
        bOrder: b.order,
        aColor: a.color,
        bColor: b.color,
        tag: tpl.tag,
        text: tpl.makeText(a, b),
      });
    }
  }

  return {
    id: `chr_${Date.now()}_${randomInt(100000)}`,
    founderName: founder.founderName,
    founderTitle: founder.founderTitle,
    premise: founder.premise,
    nodes,
    conflicts,
  };
}

export function createGame(lobbyPlayers, { randomizeOrder = true } = {}) {
  if (!Array.isArray(lobbyPlayers) || lobbyPlayers.length < 1 || lobbyPlayers.length > 6) {
    throw new Error('จำนวนผู้เล่นต้องอยู่ระหว่าง 1–6 คน');
  }
  const orderedPlayers =
    randomizeOrder && lobbyPlayers.length > 1 ? shuffle(lobbyPlayers) : [...lobbyPlayers];
  const mamas = shuffle(MAMAS);
  const papas = shuffle(PAPAS);
  const mamaArtPool = shuffle(Array.from({ length: MAMA_PORTRAIT_COUNT }, (_, k) => k + 1));
  const papaArtPool = shuffle(Array.from({ length: PAPA_PORTRAIT_COUNT }, (_, k) => k + 1));
  const rawDecks = getAllDecks();

  const state = {
    year: 1,
    maxSoloYears: 7,
    solo: orderedPlayers.length === 1,
    phase: 'setup',
    firstPlayerIndex: 0,
    turnOrder: orderedPlayers.map((p) => p.id),
    currentTurnIndex: 0,
    wakeUp: createEmptyWakeUp(),
    boardSlots: createEmptyBoardSlots(orderedPlayers.length),
    decks: {
      vine: shuffle(rawDecks.vine),
      order: shuffle(rawDecks.order),
      summerVisitor: shuffle(rawDecks.summerVisitor),
      winterVisitor: shuffle(rawDecks.winterVisitor),
    },
    discards: { vine: [], order: [], summerVisitor: [], winterVisitor: [] },
    players: [],
    log: [],
    standings: null,
    pendingBonusVisitor: null,
    pendingCaravan: null,
    pendingSwindler: null,
    pendingQueen: null,
    pendingGuestSpeaker: null,
    pendingOpponentChoice: null,
    pendingVisitorStep: null,
    drawSeq: 0,
    recentDraws: [],
  };

  for (let i = 0; i < orderedPlayers.length; i++) {
    const lp = orderedPlayers[i];
    const mama = { ...mamas[i], artIndex: mamaArtPool[i % MAMA_PORTRAIT_COUNT] };
    const papa = { ...papas[i], artIndex: papaArtPool[i % PAPA_PORTRAIT_COUNT] };
    const player = {
      id: lp.id,
      name: lp.name,
      color: lp.color,
      isBot: Boolean(lp.isBot),
      vp: 0,
      lira: papa.baseLira + (mama.lira || 0),
      residual: 0,
      totalWorkers: mama.workers,
      hasGrande: true,
      hasGrayWorker: false,
      workersAvailable: { regular: mama.workers, grande: 1, gray: 0 },
      workersTrainedThisYear: 0,
      fields: [
        { id: 0, maxVal: 5, price: 5, sold: false, vines: [], harvestedThisYear: false },
        { id: 1, maxVal: 6, price: 6, sold: false, vines: [], harvestedThisYear: false },
        { id: 2, maxVal: 7, price: 7, sold: false, vines: [], harvestedThisYear: false },
      ],
      structures: {
        trellis: false,
        irrigation: false,
        yoke: false,
        medium_cellar: false,
        large_cellar: false,
        cottage: false,
        windmill: false,
        tasting_room: false,
      },
      crushPad: { red: Array(9).fill(false), white: Array(9).fill(false) },
      cellar: {
        red: Array(9).fill(false),
        white: Array(9).fill(false),
        blush: Array(9).fill(false),
        sparkling: Array(9).fill(false),
      },
      hand: { vine: [], order: [], summerVisitor: [], winterVisitor: [] },
      mama,
      papa,
      papaChosen: false,
      autumnDrawsRemaining: 0,
      passed: false,
      usedWindmillThisYear: false,
      usedTastingRoomThisYear: false,
      usedYokeThisYear: false,
    };
    for (const [deckKey, count] of Object.entries(mama.cards || {})) {
      drawCards(state, player, deckKey, count);
    }
    for (const [deckKey, count] of Object.entries(papa.cards || {})) {
      drawCards(state, player, deckKey, count);
    }
    state.players.push(player);
  }

  state.recentDraws = [];
  state.drawSeq = 0;
  state.familyChronicle = generateFamilyChronicle(state.players);
  if (state.players.length > 1) {
    addLog(
      state,
      `เริ่มเกมวิถีแห่งไวน์! สุ่มลำดับการเล่น: ${state.players.map((p, i) => `${i + 1}.${p.name}`).join(' → ')} — ผู้เล่นทุกคนเลือกทรัพยากรตั้งต้นจากการ์ด Papa`
    );
  } else {
    addLog(state, 'เริ่มเกมวิถีแห่งไวน์! ผู้เล่นทุกคนเลือกทรัพยากรตั้งต้นจากการ์ด Papa');
  }
  return state;
}

export function getPlayer(state, playerId) {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) throw new Error('ไม่พบผู้เล่นในเกม');
  return player;
}

export function getCurrentPlayer(state) {
  const id = state.turnOrder[state.currentTurnIndex];
  return state.players.find((p) => p.id === id) || null;
}

function assertCurrentTurn(state, playerId) {
  const active = getCurrentPlayer(state);
  if (!active || active.id !== playerId) {
    throw new Error('ยังไม่ถึงเทิร์นของคุณ');
  }
}

function buildWakeUpOrder(state) {
  const count = state.players.length;
  const order = [];
  for (let i = 0; i < count; i++) {
    const idx = (state.firstPlayerIndex + i) % count;
    order.push(state.players[idx].id);
  }
  return order;
}

function advanceTurnToNextUnpassed(state) {
  const n = state.turnOrder.length;
  for (let step = 1; step <= n; step++) {
    const idx = (state.currentTurnIndex + step) % n;
    const candidate = getPlayer(state, state.turnOrder[idx]);
    if (!candidate.passed) {
      state.currentTurnIndex = idx;
      return true;
    }
  }
  return false;
}

function autoPassZeroWorkerPlayers(state) {
  for (const pid of state.turnOrder) {
    const p = getPlayer(state, pid);
    if (getAvailableWorkersTotal(p) === 0 && !p.passed) {
      p.passed = true;
      addLog(state, `${p.name} หมดคนงานแล้ว (ผ่านอัตโนมัติ)`);
    }
  }
}

function enterSpring(state) {
  state.phase = 'spring';
  state.wakeUp = createEmptyWakeUp();
  state.turnOrder = buildWakeUpOrder(state);
  state.currentTurnIndex = 0;
  for (const p of state.players) p.passed = false;
  addLog(state, `--- ปีที่ ${state.year}: ฤดูใบไม้ผลิ (เลือกตารางตื่นนอน) ---`);
}

function enterSummer(state) {
  state.phase = 'summer';
  const rows = Object.entries(state.wakeUp)
    .filter(([, pid]) => pid !== null)
    .sort((a, b) => Number(a[0]) - Number(b[0]));
  state.turnOrder = rows.map(([, pid]) => pid);
  for (const p of state.players) p.passed = false;
  state.currentTurnIndex = 0;
  addLog(state, `--- ปีที่ ${state.year}: ฤดูร้อน ---`);
}

function enterAutumn(state) {
  state.phase = 'autumn';
  for (const p of state.players) {
    p.passed = false;
    p.autumnDrawsRemaining = p.structures.cottage ? 2 : 1;
  }
  addLog(state, `--- ปีที่ ${state.year}: ฤดูใบไม้ร่วง (รับการ์ดผู้มาเยือน) ---`);
}

function enterWinter(state) {
  state.phase = 'winter';
  const rows = Object.entries(state.wakeUp)
    .filter(([, pid]) => pid !== null)
    .sort((a, b) => Number(a[0]) - Number(b[0]));
  if (rows.length > 0) state.turnOrder = rows.map(([, pid]) => pid);
  for (const p of state.players) p.passed = false;
  autoPassZeroWorkerPlayers(state);
  const firstActive = state.turnOrder.findIndex((pid) => !getPlayer(state, pid).passed);
  if (firstActive === -1) {
    addLog(state, 'ผู้เล่นทุกคนไม่มีคนงานเหลือสำหรับฤดูหนาว ข้ามไปจบปี');
    endOfYear(state);
    return;
  }
  state.currentTurnIndex = firstActive;
  addLog(state, `--- ปีที่ ${state.year}: ฤดูหนาว ---`);
}

function finishTurnOrSeason(state) {
  autoPassZeroWorkerPlayers(state);
  if (!advanceTurnToNextUnpassed(state)) {
    if (state.phase === 'summer') enterAutumn(state);
    else if (state.phase === 'winter') endOfYear(state);
  }
}

function ageTokensArray(arr, minVal, maxVal, steps = 1) {
  for (let s = 0; s < steps; s++) {
    for (let v = maxVal - 1; v >= minVal; v--) {
      if (arr[v - 1] && !arr[v]) {
        arr[v - 1] = false;
        arr[v] = true;
      }
    }
  }
}

export function agePlayerGrapes(player, steps = 1) {
  ageTokensArray(player.crushPad.red, 1, 9, steps);
  ageTokensArray(player.crushPad.white, 1, 9, steps);
}

export function agePlayerWines(player, steps = 1) {
  const cap = getCellarMax(player);
  ageTokensArray(player.cellar.red, 1, cap, steps);
  ageTokensArray(player.cellar.white, 1, cap, steps);
  if (player.structures.medium_cellar || player.structures.large_cellar) {
    ageTokensArray(player.cellar.blush, 4, cap, steps);
  }
  if (player.structures.large_cellar) {
    ageTokensArray(player.cellar.sparkling, 7, 9, steps);
  }
}

function sumTokens(arr) {
  return arr.reduce((acc, has, idx) => (has ? acc + idx + 1 : acc), 0);
}

function computeStandings(state) {
  const rows = state.players.map((p) => {
    const cellarSum =
      sumTokens(p.cellar.red) +
      sumTokens(p.cellar.white) +
      sumTokens(p.cellar.blush) +
      sumTokens(p.cellar.sparkling);
    const grapeSum = sumTokens(p.crushPad.red) + sumTokens(p.crushPad.white);
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      vp: p.vp,
      lira: p.lira,
      cellarSum,
      grapeSum,
      residual: p.residual,
    };
  });
  rows.sort(
    (a, b) =>
      b.vp - a.vp ||
      b.lira - a.lira ||
      b.cellarSum - a.cellarSum ||
      b.grapeSum - a.grapeSum
  );
  return rows;
}

function finalizeYear(state) {
  const someoneWon = state.players.some((p) => p.vp >= 20);
  const soloEnded = state.solo && state.year >= state.maxSoloYears;
  if (someoneWon || soloEnded) {
    state.phase = 'gameover';
    state.standings = computeStandings(state);
    addLog(state, `จบเกม! ผู้ชนะคือ ${state.standings[0].name} (${state.standings[0].vp} คะแนน)`);
    return;
  }
  state.year += 1;
  state.firstPlayerIndex = (state.firstPlayerIndex + 1) % state.players.length;
  enterSpring(state);
}

export function endOfYear(state) {
  state.pendingBonusVisitor = null;
  state.pendingCaravan = null;
  state.pendingSwindler = null;
  state.pendingQueen = null;
  state.pendingGuestSpeaker = null;
  state.pendingOpponentChoice = null;
  state.pendingVisitorStep = null;
  for (const p of state.players) {
    agePlayerGrapes(p, 1);
    agePlayerWines(p, 1);
    p.totalWorkers += p.workersTrainedThisYear;
    p.workersTrainedThisYear = 0;
    p.workersAvailable = { regular: p.totalWorkers, grande: 1, gray: 0 };
    p.hasGrayWorker = false;
    p.lira += p.residual;
    p.passed = false;
    p.usedWindmillThisYear = false;
    p.usedTastingRoomThisYear = false;
    p.usedYokeThisYear = false;
    for (const f of p.fields) f.harvestedThisYear = false;
  }
  state.boardSlots = createEmptyBoardSlots(state.players.length);
  state.wakeUp = createEmptyWakeUp();
  addLog(state, `สิ้นปีที่ ${state.year}: บ่มองุ่น/ไวน์ +1, รับรายได้ต่อเนื่อง, ดึงคนงานกลับ`);

  const mustDiscard = state.players.some((p) => getHandCount(p) > 7);
  if (mustDiscard) {
    state.phase = 'discard';
    addLog(state, 'มีผู้เล่นถือการ์ดเกิน 7 ใบ กรุณาทิ้งการ์ดให้เหลือไม่เกิน 7 ใบ');
    return;
  }
  finalizeYear(state);
}

function buildStructure(player, structureId, discount = 0, { fixedCost = null, vpCost = 0, state = null, vpReason = '' } = {}) {
  const def = STRUCTURES[structureId];
  if (!def) throw new Error('ไม่พบสิ่งก่อสร้างนี้');
  if (player.structures[structureId]) throw new Error(`คุณสร้าง${def.name}ไปแล้ว`);
  if (def.requires && !player.structures[def.requires]) {
    throw new Error(`ต้องสร้าง${STRUCTURES[def.requires].name}ก่อน`);
  }
  const price = fixedCost !== null ? fixedCost : Math.max(0, def.cost - discount);
  if (player.lira < price) throw new Error(`เงินไม่พอ (ต้องการ ${price} ลีรา)`);
  if (vpCost > 0) spendVp(state, player, vpCost, vpReason || `สร้าง${def.name}`);
  player.lira -= price;
  player.structures[structureId] = true;
  return price;
}

function upgradeCellar(player, { discount = 0, fixedCost = null, vpCost = 0, state = null, vpReason = '' } = {}) {
  if (!player.structures.medium_cellar) {
    return buildStructure(player, 'medium_cellar', discount, { fixedCost, vpCost, state, vpReason });
  }
  if (!player.structures.large_cellar) {
    return buildStructure(player, 'large_cellar', discount, { fixedCost, vpCost, state, vpReason });
  }
  throw new Error('อัปเกรดห้องบ่มถึงขนาดสูงสุดแล้ว');
}

function trainWorker(player, cost, { usableThisYear = false, vpCost = 0, state = null, vpReason = '' } = {}) {
  if (player.totalWorkers + player.workersTrainedThisYear >= 5) {
    throw new Error('คุณมีคนงานทั่วไปครบสูงสุด 5 ตัวแล้ว');
  }
  if (player.lira < cost) throw new Error(`เงินไม่พอ (ต้องการ ${cost} ลีรา)`);
  if (vpCost > 0) spendVp(state, player, vpCost, vpReason || 'ฝึกคนงาน');
  player.lira -= cost;
  if (usableThisYear) {
    player.totalWorkers += 1;
    player.workersAvailable.regular += 1;
  } else {
    player.workersTrainedThisYear += 1;
  }
}

function findAffordableStructures(player, discount = 0) {
  return Object.values(STRUCTURES).filter(
    (s) => !player.structures[s.id] && (!s.requires || player.structures[s.requires]) && player.lira >= Math.max(0, s.cost - discount)
  );
}

function locateGrandeOnBoard(state, player) {
  if (player.passed || player.workersAvailable.grande > 0) return null;
  for (const [aid, sp] of Object.entries(state.boardSlots)) {
    if (aid === 'gain_lira') {
      const idx = sp.findIndex((t) => t.playerId === player.id && t.workerType === 'grande');
      if (idx !== -1) return { aid, kind: 'gain_lira', idx };
    } else {
      const si = sp.slots.findIndex((t) => t && t.playerId === player.id && t.workerType === 'grande');
      if (si !== -1) return { aid, kind: 'slot', idx: si };
      const oi = sp.grandeOverflow.findIndex((t) => t.playerId === player.id && t.workerType === 'grande');
      if (oi !== -1) return { aid, kind: 'overflow', idx: oi };
    }
  }
  return null;
}

function canRetrieveGrande(state, player) {
  return Boolean(locateGrandeOnBoard(state, player));
}

function retrieveGrandeWorker(state, player) {
  const loc = locateGrandeOnBoard(state, player);
  if (!loc) return false;
  const sp = state.boardSlots[loc.aid];
  if (loc.kind === 'gain_lira') sp.splice(loc.idx, 1);
  else if (loc.kind === 'slot') sp.slots[loc.idx] = null;
  else sp.grandeOverflow.splice(loc.idx, 1);
  player.workersAvailable.grande += 1;
  return true;
}

function plantVines(state, player, placements, { ignoreRequirements = false, ignoreCapacity = false } = {}) {
  if (!Array.isArray(placements) || placements.length === 0) {
    throw new Error('กรุณาเลือกต้นองุ่นและแปลงที่จะปลูก');
  }
  const simulatedFieldTotals = player.fields.map((f) =>
    f.vines.reduce((s, v) => s + v.red + v.white, 0)
  );
  const seenCardIds = new Set();
  for (const { cardId, fieldId } of placements) {
    if (seenCardIds.has(cardId)) throw new Error('ไม่สามารถปลูกการ์ดใบเดิมซ้ำได้');
    seenCardIds.add(cardId);
    const card = player.hand.vine.find((c) => c.id === cardId);
    if (!card) throw new Error('ไม่พบการ์ดต้นองุ่นในมือ');
    const field = player.fields[fieldId];
    if (!field) throw new Error('ไม่พบแปลงที่ดินที่เลือก');
    if (field.sold) throw new Error('ไม่สามารถปลูกบนที่ดินที่ขายไปแล้วได้');
    if (!ignoreRequirements) {
      for (const req of card.requires) {
        if (!player.structures[req]) {
          throw new Error(`ต้องมี${STRUCTURES[req].name}ก่อนปลูก ${card.name}`);
        }
      }
    }
    const nextTotal = simulatedFieldTotals[fieldId] + card.red + card.white;
    if (!ignoreCapacity && nextTotal > field.maxVal) {
      throw new Error(`ค่าองุ่นรวมเกินความจุแปลง ${field.maxVal}`);
    }
    simulatedFieldTotals[fieldId] = nextTotal;
  }

  const plantedCards = [];
  for (const { cardId, fieldId } of placements) {
    const idx = player.hand.vine.findIndex((c) => c.id === cardId);
    const [card] = player.hand.vine.splice(idx, 1);
    player.fields[fieldId].vines.push(card);
    plantedCards.push({ card, fieldId });
  }
  if (player.structures.windmill && !player.usedWindmillThisYear) {
    adjustVp(state, player, 1, 'กังหันลม (ปลูกต้นองุ่น)');
    player.usedWindmillThisYear = true;
  }
  return plantedCards;
}

function harvestFields(player, fieldIds) {
  if (!Array.isArray(fieldIds) || fieldIds.length === 0) {
    throw new Error('กรุณาเลือกแปลงองุ่นที่ต้องการเก็บเกี่ยว');
  }
  const unique = new Set(fieldIds);
  if (unique.size !== fieldIds.length) throw new Error('ไม่สามารถเก็บเกี่ยวแปลงเดิมซ้ำในปีเดียวกันได้');
  for (const fid of fieldIds) {
    const field = player.fields[fid];
    if (!field || field.sold) throw new Error('ไม่สามารถเก็บเกี่ยวแปลงที่ขายไปแล้วได้');
    if (field.harvestedThisYear) throw new Error('แปลงนี้ถูกเก็บเกี่ยวไปแล้วในปีนี้');
    if (field.vines.length === 0) throw new Error('แปลงนี้ยังไม่มีต้นองุ่น');
  }
  for (const fid of fieldIds) {
    const field = player.fields[fid];
    const redTotal = field.vines.reduce((s, v) => s + v.red, 0);
    const whiteTotal = field.vines.reduce((s, v) => s + v.white, 0);
    if (redTotal > 0) placeTokenDevalued(player.crushPad.red, redTotal, 1, 9);
    if (whiteTotal > 0) placeTokenDevalued(player.crushPad.white, whiteTotal, 1, 9);
    field.harvestedThisYear = true;
  }
}

function makeWines(player, recipes, { minValOverride = null, ignoreCellarCap = false } = {}) {
  if (!Array.isArray(recipes) || recipes.length === 0) {
    throw new Error('กรุณาเลือกสูตรทำไวน์อย่างน้อย 1 ขวด');
  }
  const cap = ignoreCellarCap ? 9 : getCellarMax(player);
  const pad = { red: [...player.crushPad.red], white: [...player.crushPad.white] };
  const cellar = {
    red: [...player.cellar.red],
    white: [...player.cellar.white],
    blush: [...player.cellar.blush],
    sparkling: [...player.cellar.sparkling],
  };

  for (const r of recipes) {
    const grapes = r.grapes || [];
    for (const g of grapes) {
      if ((g.color !== 'red' && g.color !== 'white') || g.value < 1 || g.value > 9) {
        throw new Error('ข้อมูลองุ่นไม่ถูกต้อง');
      }
      if (!pad[g.color][g.value - 1]) {
        throw new Error(`ไม่มีองุ่น${g.color === 'red' ? 'แดง' : 'ขาว'}ค่า ${g.value} บนแท่นบีบ`);
      }
      pad[g.color][g.value - 1] = false;
    }

    const total = grapes.reduce((s, g) => s + g.value, 0);
    if (minValOverride !== null && total < minValOverride) {
      throw new Error(`ไวน์ต้องมีค่าอย่างน้อย ${minValOverride}`);
    }

    if (r.type === 'red') {
      if (grapes.length !== 1 || grapes[0].color !== 'red') throw new Error('ไวน์แดงต้องใช้องุ่นแดง 1 ลูก');
      if (placeTokenDevalued(cellar.red, total, minValOverride || 1, cap) === null) throw new Error('ช่องไวน์แดงในห้องบ่มเต็ม');
    } else if (r.type === 'white') {
      if (grapes.length !== 1 || grapes[0].color !== 'white') throw new Error('ไวน์ขาวต้องใช้องุ่นขาว 1 ลูก');
      if (placeTokenDevalued(cellar.white, total, minValOverride || 1, cap) === null) throw new Error('ช่องไวน์ขาวในห้องบ่มเต็ม');
    } else if (r.type === 'blush') {
      if (!ignoreCellarCap && !player.structures.medium_cellar && !player.structures.large_cellar) {
        throw new Error('ต้องมีห้องบ่มขนาดกลางขึ้นไปจึงจะทำไวน์โรเซ่ได้');
      }
      const reds = grapes.filter((g) => g.color === 'red').length;
      const whites = grapes.filter((g) => g.color === 'white').length;
      if (grapes.length !== 2 || reds !== 1 || whites !== 1) {
        throw new Error('ไวน์โรเซ่ต้องใช้องุ่นแดง 1 ลูก + องุ่นขาว 1 ลูก');
      }
      if (total < 4) throw new Error('ไวน์โรเซ่ต้องมีค่ารวมอย่างน้อย 4');
      if (placeTokenDevalued(cellar.blush, total, 4, cap) === null) throw new Error('ช่องไวน์โรเซ่ในห้องบ่มเต็ม');
    } else if (r.type === 'sparkling') {
      if (!ignoreCellarCap && !player.structures.large_cellar) {
        throw new Error('ต้องมีห้องบ่มขนาดใหญ่จึงจะทำสปาร์กลิงไวน์ได้');
      }
      const reds = grapes.filter((g) => g.color === 'red').length;
      const whites = grapes.filter((g) => g.color === 'white').length;
      if (grapes.length !== 3 || reds !== 2 || whites !== 1) {
        throw new Error('สปาร์กลิงไวน์ต้องใช้องุ่นแดง 2 ลูก + องุ่นขาว 1 ลูก');
      }
      if (total < 7) throw new Error('สปาร์กลิงไวน์ต้องมีค่ารวมอย่างน้อย 7');
      if (placeTokenDevalued(cellar.sparkling, total, 7, 9) === null) throw new Error('ช่องสปาร์กลิงไวน์ในห้องบ่มเต็ม');
    } else {
      throw new Error('ชนิดไวน์ไม่ถูกต้อง');
    }
  }

  player.crushPad = pad;
  player.cellar = cellar;
}

function fulfillOrder(state, player, payload, bonusVp = 0) {
  const { cardId, bottles } = payload || {};
  const card = player.hand.order.find((c) => c.id === cardId);
  if (!card) throw new Error('ไม่พบใบสั่งซื้อไวน์นี้ในมือ');
  if (!Array.isArray(bottles) || bottles.length !== card.wines.length) {
    throw new Error('จำนวนขวดไวน์ไม่ตรงกับใบสั่งซื้อ');
  }
  const cellarCopy = {
    red: [...player.cellar.red],
    white: [...player.cellar.white],
    blush: [...player.cellar.blush],
    sparkling: [...player.cellar.sparkling],
  };

  for (let i = 0; i < card.wines.length; i++) {
    const req = card.wines[i];
    const b = bottles[i];
    if (!b || b.color !== req.color || b.value < req.minVal || b.value > 9) {
      throw new Error(`ไวน์ขวดที่ ${i + 1} ไม่ตรงตามเงื่อนไขใบสั่งซื้อ`);
    }
    if (!cellarCopy[b.color][b.value - 1]) {
      throw new Error(`ไม่มีไวน์ ${b.color} ค่า ${b.value} ในห้องบ่ม`);
    }
    cellarCopy[b.color][b.value - 1] = false;
  }

  player.cellar = cellarCopy;
  discardFromHand(state, player, 'order', cardId);
  const gainedVp = card.vp + bonusVp;
  const vpReason = bonusVp > 0 ? `ส่งออเดอร์ "${card.name}" (${card.vp} + โบนัส ${bonusVp} VP)` : `ส่งออเดอร์ "${card.name}"`;
  adjustVp(state, player, gainedVp, vpReason);
  player.residual = Math.min(5, player.residual + card.residual);
  return { card, gainedVp };
}

function uprootAndDiscardVines(state, player, items) {
  for (const { fieldId, vineId } of items) {
    const field = player.fields[fieldId];
    const vIdx = field?.vines.findIndex((v) => v.id === vineId) ?? -1;
    if (vIdx === -1) throw new Error('ไม่พบต้นองุ่นที่จะถอน');
  }
  for (const { fieldId, vineId } of items) {
    const field = player.fields[fieldId];
    const vIdx = field.vines.findIndex((v) => v.id === vineId);
    const [vine] = field.vines.splice(vIdx, 1);
    state.discards.vine.push(vine);
  }
}

function applyWakeUpBonus(state, player, row, visitorType = 'summer') {
  const entry = WAKE_UP_CHART.find((w) => w.row === row);
  const b = entry.bonus;
  if (b.type === 'draw') drawCards(state, player, b.deck, b.count);
  else if (b.type === 'lira') player.lira += b.amount;
  else if (b.type === 'vp') adjustVp(state, player, b.amount, `ตารางตื่นนอนแถว ${row}`);
  else if (b.type === 'gray_worker') {
    player.workersAvailable.gray += 1;
    player.hasGrayWorker = true;
  } else if (b.type === 'visitor_choice') {
    const deckKey = visitorType === 'winter' ? 'winterVisitor' : 'summerVisitor';
    drawCards(state, player, deckKey, 1);
  }
  return entry;
}

function formatWineLabelTh(color) {
  return { red: 'ไวน์แดง', white: 'ไวน์ขาว', blush: 'ไวน์โรเซ่', sparkling: 'สปาร์กลิง' }[color] || color;
}

function formatVisitorChoiceSummary(player, card, payload = {}) {
  const parts = [];
  if (payload.choice) {
    if (payload.choice === 'ab') parts.push('ทำทั้ง 2 อย่าง (-1 VP)');
    else {
      const ch = card.choices?.find((c) => c.key === payload.choice);
      parts.push(ch ? ch.label : `ตัวเลือก ${payload.choice}`);
    }
  }
  if (payload.mode) {
    if (card.id === 'sv_08') {
      parts.push(payload.mode === 'buy' ? 'จ่าย 2 ลีรา รับองุ่น' : 'ทิ้งองุ่นรับ +2 ลีรา/+1 VP');
    } else if (card.id === 'sv_11' && payload.mode === 'draw') {
      parts.push('จ่าย 4 ลีรา จั่วผู้มาเยือนหนาว 3 ใบ');
    } else if (card.id === 'sv_17' && payload.mode === 'switch') {
      parts.push('สลับต้นองุ่น 2 แปลง');
    } else {
      const modeMap = {
        build: 'สร้างสิ่งก่อสร้าง',
        plant: 'ปลูกองุ่น',
        both: 'ทำทั้ง 2 อย่าง',
        switch: 'ย้ายคนงาน',
        harvest: 'เก็บเกี่ยว',
        draw_plant: 'จั่วพันธุ์องุ่น 1 ใบ แล้วเลือกปลูก',
        order_make_wine: 'จั่วออเดอร์ไวน์ 1 ใบ แล้วทำไวน์',
        lira_visitor: 'รับ 3 ลีรา + จั่วผู้มาเยือนฤดูร้อน',
      };
      if (modeMap[payload.mode]) parts.push(modeMap[payload.mode]);
    }
  }
  if (Array.isArray(payload.picks) && payload.picks.length > 0) {
    const pickMap = { build: 'สร้างสิ่งก่อสร้าง', plant: 'ปลูกองุ่น', vp: '+1 VP', harvest: 'เก็บเกี่ยว', make_wine: 'ทำไวน์', fill_order: 'ส่งออเดอร์' };
    parts.push(payload.picks.map((k) => pickMap[k] || k).join(' + '));
  }
  if (payload.structureId) {
    parts.push(`สร้าง${STRUCTURES[payload.structureId]?.name || payload.structureId}`);
  }
  if (Array.isArray(payload.structureIds) && payload.structureIds.length > 0) {
    parts.push(`สร้าง${payload.structureIds.map((s) => STRUCTURES[s]?.name || s).join(', ')}`);
  }
  if (Array.isArray(payload.placements) && payload.placements.length > 0) {
    parts.push(`ปลูกองุ่น ${payload.placements.length} ใบ (แปลง ${payload.placements.map((pl) => player.fields[pl.fieldId]?.maxVal ?? pl.fieldId).join(', ')})`);
  }
  if (Array.isArray(payload.fieldIds) && payload.fieldIds.length > 0) {
    parts.push(`เก็บเกี่ยวแปลง ${payload.fieldIds.map((id) => player.fields[id]?.maxVal ?? id).join(', ')}`);
  } else if (payload.fieldId !== undefined) {
    parts.push(`แปลง ${player.fields[payload.fieldId]?.maxVal ?? payload.fieldId}`);
  }
  if (Array.isArray(payload.recipes) && payload.recipes.length > 0) {
    parts.push(`ทำไวน์ ${payload.recipes.length} ขวด`);
  }
  if (payload.order || (payload.cardId && Array.isArray(payload.bottles))) {
    parts.push('ส่งออเดอร์ไวน์');
  }
  const w = payload.wine || payload.ageWine;
  if (w && w.color) {
    parts.push(`${formatWineLabelTh(w.color)} ค่า ${w.value}`);
  }
  if (payload.grape && payload.grape.color) {
    parts.push(`${payload.grape.color === 'red' ? 'องุ่นแดง' : 'องุ่นขาว'} ค่า ${payload.grape.value}`);
  }
  if (Array.isArray(payload.grapes) && payload.grapes.length > 0) {
    parts.push(`องุ่น ${payload.grapes.length} ลูก`);
  }
  if (Array.isArray(payload.cardIds) && payload.cardIds.length > 0) {
    parts.push(`ทิ้งการ์ด ${payload.cardIds.length} ใบ`);
  }
  if (Array.isArray(payload.discardCardIds) && payload.discardCardIds.length > 0) {
    parts.push(`ทิ้งการ์ด ${payload.discardCardIds.length} ใบ`);
  }
  if (Array.isArray(payload.targets) && payload.targets.length > 0) {
    parts.push(`เลือกเป้าหมาย ${payload.targets.length} คน`);
  }
  if (card.id === 'sv_37' && payload.count !== undefined) {
    parts.push(`จ่ายให้ผู้เล่นอื่น ${payload.count} คน`);
  }
  if (payload.drawDeck) {
    parts.push(`จั่ว${payload.drawDeck === 'summerVisitor' ? 'ผู้มาเยือนร้อน' : 'ต้นองุ่น'}`);
  }
  if (payload.visitorType) {
    parts.push(`เลือกผู้มาเยือน${payload.visitorType === 'winter' ? 'หนาว' : 'ร้อน'}`);
  }
  if (parts.length === 0) {
    if (card.id === 'sv_32') parts.push('รับ 4 ลีรา');
    else if (card.id === 'sv_38') parts.push('จั่วผู้มาเยือนหนาว 2 ใบ');
    else if (card.id === 'wv_35') parts.push('ฝึกคนงาน (2 ลีรา)');
  }
  return parts.join(', ');
}

function formatVisitorLogMessage(player, card, payload, bonusMode = '') {
  const rolePrefix = bonusMode === 'bonus' ? 'การ์ดโบนัส ' : '';
  const slotSuffix = bonusMode === 'slot' ? ' (ช่องโบนัส)' : '';
  const chosen = formatVisitorChoiceSummary(player, card, payload);
  return `${player.name} เล่น${rolePrefix}${card.name}${slotSuffix} — เอฟเฟกต์: ${card.desc}${chosen ? ` | เลือก: ${chosen}` : ''}`;
}

function resolveVisitorCard(state, player, deckKey, payload, { bonusPending = false, placedWorkerType = null } = {}) {
  const { cardId } = payload || {};
  const card = player.hand[deckKey].find((c) => c.id === cardId);
  if (!card) throw new Error('ไม่พบการ์ดผู้มาเยือนในมือ');
  const opponents = state.players.filter((p) => p.id !== player.id);

  switch (card.id) {
    // --- 38 SUMMER VISITORS ---
    case 'sv_01': {
      const planted = plantVines(state, player, (payload.placements || []).slice(0, 1));
      const f = player.fields[planted[0].fieldId];
      const uniqueTypes = new Set(f.vines.map((v) => v.name.split(' ')[0]));
      if (uniqueTypes.size >= 3) adjustVp(state, player, 2, `${card.name} (ปลูก 3 พันธุ์ในแปลงเดียว)`);
      break;
    }
    case 'sv_02': {
      if (payload.structureId) buildStructure(player, payload.structureId, 3);
      else {
        const fourLiraCount = ['medium_cellar', 'cottage'].filter((s) => player.structures[s]).length;
        adjustVp(state, player, fourLiraCount, `${card.name} (สิ่งปลูกสร้างราคา 4 ลีรา)`);
      }
      break;
    }
    case 'sv_03': {
      if (payload.mode === 'build') buildStructure(player, payload.structureId, 1);
      else if (payload.mode === 'plant') plantVines(state, player, (payload.placements || []).slice(0, 2));
      else player.lira += 3;
      break;
    }
    case 'sv_04': {
      const ids = payload.cardIds || [];
      if (ids.length === 2) {
        discardAnyFromHand(state, player, ids);
        player.lira += 4;
      } else if (ids.length === 4) {
        discardAnyFromHand(state, player, ids);
        adjustVp(state, player, 3, `${card.name} (ทิ้งการ์ด 4 ใบ)`);
      } else throw new Error('กรุณาเลือกทิ้งการ์ด 2 ใบ หรือ 4 ใบ');
      break;
    }
    case 'sv_05': {
      player.lira += 5;
      const eligibleIds = opponents.filter((op) => op.vp > MIN_VP).map((op) => op.id);
      if (eligibleIds.length > 0) {
        state.pendingOpponentChoice = {
          type: 'banker',
          sourcePlayerId: player.id,
          visitorId: card.id,
          visitorName: card.name,
          season: 'summer',
          pendingOpponentIds: eligibleIds,
          grantBonusVisitorAfter: Boolean(bonusPending),
        };
        const names = eligibleIds.map((id) => getPlayer(state, id).name).join(', ');
        addLog(state, `นายธนาคาร: รอ ${names} เลือกว่าจะเสีย 1 VP รับ 3 ลีราหรือไม่`);
      }
      break;
    }
    case 'sv_06': {
      buildStructure(player, payload.structureId, 2);
      const cost = STRUCTURES[payload.structureId].cost;
      if (cost === 5 || cost === 6) adjustVp(state, player, 1, `${card.name} (สร้างสิ่งปลูกสร้างราคา ${cost} ลีรา)`);
      break;
    }
    case 'sv_07': {
      if (payload.choice === 'a') {
        if (player.lira < 9) throw new Error('ต้องมีอย่างน้อย 9 ลีรา');
        player.lira -= 9;
        adjustVp(state, player, 3, `${card.name} (จ่าย 9 ลีรา)`);
      } else if (payload.choice === 'b') {
        spendVp(state, player, 2, `${card.name} (แลก +6 ลีรา)`);
        player.lira += 6;
      } else throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      break;
    }
    case 'sv_08': {
      if (payload.mode === 'buy') {
        if (player.lira < 2) throw new Error('ต้องมีอย่างน้อย 2 ลีรา');
        const col = payload.color === 'white' ? 'white' : 'red';
        if (player.crushPad[col][0]) throw new Error('ช่ององุ่นค่า 1 บนแท่นบีบเต็มแล้ว');
        player.lira -= 2;
        player.crushPad[col][0] = true;
      } else if (payload.grape) {
        const { color, value } = payload.grape;
        if (!player.crushPad[color]?.[value - 1]) throw new Error('ไม่มีองุ่นลูกนั้นบนแท่นบีบ');
        player.crushPad[color][value - 1] = false;
        player.lira += 2;
        adjustVp(state, player, 1, `${card.name} (ทิ้งองุ่น 1 ลูก)`);
      } else throw new Error('กรุณาเลือกซื้อหรือทิ้งองุ่น');
      break;
    }
    case 'sv_09': {
      const picks = payload.picks || [];
      const uniq = new Set(picks);
      if (picks.length !== 2 || uniq.size !== 2) throw new Error('กรุณาเลือกทำ 2 อย่างที่ต่างกัน');
      if (uniq.has('build') && !payload.structureId) throw new Error('กรุณาเลือกสิ่งปลูกสร้าง');
      if (uniq.has('plant') && !(payload.placements || []).length) throw new Error('กรุณาเลือกต้นองุ่นที่จะปลูก');
      if (uniq.has('build')) buildStructure(player, payload.structureId, 0);
      if (uniq.has('plant')) plantVines(state, player, payload.placements.slice(0, 1));
      if (uniq.has('vp')) adjustVp(state, player, 1, `${card.name}`);
      break;
    }
    case 'sv_10': {
      plantVines(state, player, (payload.placements || []).slice(0, 1), { ignoreCapacity: true });
      break;
    }
    case 'sv_11': {
      if (payload.mode === 'draw') {
        if (player.lira < 4) throw new Error('ต้องมีอย่างน้อย 4 ลีรา');
        player.lira -= 4;
        drawCards(state, player, 'winterVisitor', 3);
      } else {
        const w = payload.wine;
        const ids = payload.cardIds || [];
        if (!w || !player.cellar[w.color]?.[w.value - 1]) throw new Error('กรุณาเลือกไวน์ 1 ขวด');
        if (ids.length !== 3) throw new Error('กรุณาเลือกการ์ดผู้มาเยือน 3 ใบ');
        for (const id of ids) {
          const isVis = player.hand.summerVisitor.some((c) => c.id === id) || player.hand.winterVisitor.some((c) => c.id === id);
          if (!isVis || id === card.id) throw new Error('ต้องเลือกการ์ดผู้มาเยือน 3 ใบ (ไม่รวมใบนี้)');
        }
        discardAnyFromHand(state, player, ids);
        player.cellar[w.color][w.value - 1] = false;
        adjustVp(state, player, 3, `${card.name} (ทิ้งไวน์และผู้มาเยือน 3 ใบ)`);
      }
      break;
    }
    case 'sv_12': {
      plantVines(state, player, (payload.placements || []).slice(0, 1));
      const totalPlanted = player.fields.reduce((s, f) => s + f.vines.length, 0);
      if (totalPlanted >= 6) adjustVp(state, player, 2, `${card.name} (มีต้นองุ่นครบ ${totalPlanted} ใบ)`);
      break;
    }
    case 'sv_13': {
      if (payload.structureId) buildStructure(player, payload.structureId, 2);
      const eligibleIds = opponents.filter((op) => findAffordableStructures(op, 2).length > 0).map((op) => op.id);
      if (eligibleIds.length > 0) {
        state.pendingOpponentChoice = {
          type: 'handyman',
          sourcePlayerId: player.id,
          visitorId: card.id,
          visitorName: card.name,
          season: 'summer',
          discount: 2,
          pendingOpponentIds: eligibleIds,
          grantBonusVisitorAfter: Boolean(bonusPending),
        };
        const names = eligibleIds.map((id) => getPlayer(state, id).name).join(', ');
        addLog(state, `ช่างซ่อมบำรุง: รอ ${names} เลือกสร้างสิ่งปลูกสร้างลด 2 ลีรา หรือไม่สร้าง`);
      }
      break;
    }
    case 'sv_14': {
      if (payload.mode === 'both') {
        spendVp(state, player, 1, `${card.name} (ทำทั้งสร้างและปลูก)`);
        buildStructure(player, payload.structureId, 3);
        plantVines(state, player, (payload.placements || []).slice(0, 2));
      } else if (payload.mode === 'build') {
        buildStructure(player, payload.structureId, 3);
      } else {
        plantVines(state, player, (payload.placements || []).slice(0, 2));
      }
      break;
    }
    case 'sv_15': {
      if (payload.uprootList?.length === 2) {
        uprootAndDiscardVines(state, player, payload.uprootList);
        adjustVp(state, player, 3, `${card.name} (ถอนต้นองุ่น 2 ใบ)`);
      } else {
        plantVines(state, player, (payload.placements || []).slice(0, 1), { ignoreRequirements: true });
      }
      break;
    }
    case 'sv_16': {
      drawCards(state, player, 'winterVisitor', 3);
      break;
    }
    case 'sv_17': {
      if (payload.mode === 'switch') {
        const { a, b } = payload;
        const fa = player.fields[a?.fieldId];
        const fb = player.fields[b?.fieldId];
        if (!fa || !fb || fa.sold || fb.sold || fa.id === fb.id) throw new Error('ต้องเลือกต้นองุ่นจาก 2 แปลงที่ต่างกัน');
        const ia = fa.vines.findIndex((v) => v.id === a.vineId);
        const ib = fb.vines.findIndex((v) => v.id === b.vineId);
        if (ia === -1 || ib === -1) throw new Error('ไม่พบต้นองุ่นที่จะสลับ');
        const va = fa.vines[ia];
        const vb = fb.vines[ib];
        const sumA = fa.vines.reduce((s, v) => s + v.red + v.white, 0) - (va.red + va.white) + (vb.red + vb.white);
        const sumB = fb.vines.reduce((s, v) => s + v.red + v.white, 0) - (vb.red + vb.white) + (va.red + va.white);
        if (sumA > fa.maxVal || sumB > fb.maxVal) throw new Error('สลับแล้วค่าองุ่นเกินความจุแปลง');
        fa.vines[ia] = vb;
        fb.vines[ib] = va;
      } else {
        const drawn = drawCards(state, player, 'vine', 1);
        if (Array.isArray(payload.placements)) {
          if (payload.placements.length > 0) {
            plantVines(state, player, payload.placements.slice(0, 1));
          }
        } else if (player.hand.vine.length > 0) {
          state.pendingVisitorStep = {
            type: 'landscaper_plant',
            playerId: player.id,
            visitorId: card.id,
            visitorName: card.name,
            season: 'summer',
            drawnCardId: drawn[0]?.id || null,
            maxCount: 1,
            grantBonusVisitorAfter: bonusPending,
          };
        }
      }
      break;
    }
    case 'sv_18': {
      if (payload.grape) {
        const { color, value } = payload.grape;
        if (!player.crushPad[color]?.[value - 1]) throw new Error('ไม่มีองุ่นลูกนั้น');
        player.crushPad[color][value - 1] = false;
        player.residual = Math.min(5, player.residual + 1);
      } else if (payload.wine) {
        const { color, value } = payload.wine;
        if (!player.cellar[color]?.[value - 1]) throw new Error('ไม่มีไวน์ขวดนั้น');
        player.cellar[color][value - 1] = false;
        player.residual = Math.min(5, player.residual + 2);
      } else throw new Error('กรุณาเลือกทิ้งองุ่นหรือไวน์ 1 ชิ้น');
      break;
    }
    case 'sv_19': {
      if (payload.recipes?.length) makeWines(player, payload.recipes.slice(0, 2));
      else player.lira += 3;
      break;
    }
    case 'sv_20': {
      const row = Number(payload.row);
      const entry = WAKE_UP_CHART.find((w) => w.row === row);
      if (!entry) throw new Error('แถวตารางตื่นนอนไม่ถูกต้อง');
      if (state.wakeUp[row] !== null) throw new Error('แถวนี้มีผู้เล่นอื่นอยู่แล้ว');
      for (const r of Object.keys(state.wakeUp)) {
        if (state.wakeUp[r] === player.id) state.wakeUp[r] = null;
      }
      state.wakeUp[row] = player.id;
      applyWakeUpBonus(state, player, row, payload.visitorType);
      player.passed = true;
      break;
    }
    case 'sv_21': {
      buildStructure(player, payload.structureId, 0);
      const planted = plantVines(state, player, (payload.placements || []).slice(0, 1));
      const v = planted[0].card;
      if (v.red + v.white >= 4) adjustVp(state, player, 1, `${card.name} (ปลูกองุ่นค่ารวม ${v.red + v.white})`);
      break;
    }
    case 'sv_22': {
      if (payload.choice === 'a') player.lira += 4;
      else if (payload.choice === 'b') {
        drawCards(state, player, 'order', 1);
        drawCards(state, player, 'winterVisitor', 1);
      } else throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      break;
    }
    case 'sv_23': {
      const ids = payload.cardIds || [];
      if (ids.length !== 2) throw new Error('กรุณาเลือกทิ้งการ์ด 2 ใบ');
      if (ids.includes(card.id)) throw new Error('ไม่สามารถเลือกทิ้งการ์ดใบที่กำลังเล่นได้');
      discardAnyFromHand(state, player, ids);
      drawCards(state, player, 'vine', 1);
      drawCards(state, player, 'order', 1);
      drawCards(state, player, 'summerVisitor', 1);
      drawCards(state, player, 'winterVisitor', 1);
      break;
    }
    case 'sv_24': {
      // executes chosen Winter action immediately in Summer without bonus using 1 remaining available worker
      const wa = payload.winterAction || {};
      const wt = wa.workerType || 'regular';
      if (!['regular', 'grande', 'gray'].includes(wt)) {
        throw new Error('ชนิดคนงานไม่ถูกต้อง');
      }
      const remainingOfType = player.workersAvailable[wt] - (wt === placedWorkerType ? 1 : 0);
      if (remainingOfType < 1) throw new Error('ไม่มีคนงานเหลือสำหรับนักวางแผน');
      const validIds = BOARD_ACTIONS.winter.map((a) => a.id);
      if (!validIds.includes(wa.actionId)) throw new Error('กรุณาเลือกช่องแอ็กชันฤดูหนาว');
      const space = state.boardSlots[wa.actionId];
      const idx = wa.slotIndex ?? space.slots.findIndex((s) => s === null);
      let useOverflow = false;
      if (idx === -1 || idx === 'overflow') {
        if (wt !== 'grande') throw new Error('ช่องฤดูหนาวนี้เต็มแล้ว (ต้องใช้ Grande)');
        useOverflow = true;
      } else {
        if (typeof idx !== 'number' || idx < 0 || idx >= space.slots.length) {
          throw new Error('ตำแหน่งช่องฤดูหนาวไม่ถูกต้อง');
        }
        if (space.slots[idx] !== null) {
          if (wt !== 'grande') throw new Error('ช่องนี้มีคนวางอยู่แล้ว');
          useOverflow = true;
        }
      }
      executeWorkerAction(state, player, wa.actionId, false, wa.subPayload || {}, { placedWorkerType: null });
      if (useOverflow) {
        space.grandeOverflow.push({ playerId: player.id, workerType: wt });
      } else {
        space.slots[idx] = { playerId: player.id, workerType: wt };
      }
      player.workersAvailable[wt] -= 1;
      break;
    }
    case 'sv_25': {
      if (payload.uprootList?.length === 1) {
        uprootAndDiscardVines(state, player, payload.uprootList);
        adjustVp(state, player, 2, `${card.name} (ถอนต้นองุ่น 1 ใบ)`);
      } else {
        plantVines(state, player, (payload.placements || []).slice(0, 2));
        player.lira += 1;
      }
      break;
    }
    case 'sv_26': {
      const targets = payload.targets || [];
      if (targets.length === 0 || targets.length > 2) throw new Error('กรุณาเลือกดึงคนงาน 1–2 ตัว');
      if (player.lira < 2) throw new Error('ต้องมีอย่างน้อย 2 ลีรา');
      // Validate all targets (including uniqueness) before mutating
      const seenTargets = new Set();
      for (const t of targets) {
        const key = `${t.actionId}:${Boolean(t.isOverflow)}:${t.slotIndex}`;
        if (seenTargets.has(key)) throw new Error('เลือกคนงานซ้ำกัน');
        seenTargets.add(key);
        if (t.actionId === 'gain_lira') {
          const tok = state.boardSlots.gain_lira[t.slotIndex];
          if (!tok || tok.playerId !== player.id) throw new Error('ไม่พบคนงานของคุณในช่องนั้น');
        } else {
          const sp = state.boardSlots[t.actionId];
          if (!sp) throw new Error('ไม่พบช่องแอ็กชัน');
          const tok = t.isOverflow ? sp.grandeOverflow[t.slotIndex] : sp.slots[t.slotIndex];
          if (!tok || tok.playerId !== player.id) throw new Error('ไม่พบคนงานของคุณในช่องนั้น');
        }
      }
      player.lira -= 2;
      // Sort descending indices so splice doesn't shift earlier targets
      const sorted = [...targets].sort((a, b) => b.slotIndex - a.slotIndex);
      for (const t of sorted) {
        if (t.actionId === 'gain_lira') {
          const [tok] = state.boardSlots.gain_lira.splice(t.slotIndex, 1);
          player.workersAvailable[tok.workerType] += 1;
        } else {
          const sp = state.boardSlots[t.actionId];
          if (t.isOverflow) {
            const [tok] = sp.grandeOverflow.splice(t.slotIndex, 1);
            player.workersAvailable[tok.workerType] += 1;
          } else {
            const tok = sp.slots[t.slotIndex];
            sp.slots[t.slotIndex] = null;
            player.workersAvailable[tok.workerType] += 1;
          }
        }
      }
      break;
    }
    case 'sv_27': {
      if (payload.uprootList?.length === 1) {
        uprootAndDiscardVines(state, player, payload.uprootList);
        adjustVp(state, player, 2, `${card.name} (ถอนต้นองุ่น 1 ใบ)`);
      } else {
        plantVines(state, player, (payload.placements || []).slice(0, 1), { ignoreRequirements: true });
      }
      break;
    }
    case 'sv_28': {
      if (payload.choice === 'a') drawCards(state, player, 'vine', 2);
      else if (payload.choice === 'b') player.lira += 3;
      else if (payload.choice === 'ab') {
        spendVp(state, player, 1, `${card.name} (ทำทั้ง 2 อย่าง)`);
        drawCards(state, player, 'vine', 2);
        player.lira += 3;
      } else throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      break;
    }
    case 'sv_29': {
      const sids = payload.structureIds || [];
      if (sids.length !== 2 || sids[0] === sids[1]) throw new Error('กรุณาเลือกสิ่งปลูกสร้าง 2 อย่างที่ต่างกัน');
      if (player.lira < 8) throw new Error('ต้องมีอย่างน้อย 8 ลีรา');
      buildStructure(player, sids[0], 0, { fixedCost: 8 });
      buildStructure(player, sids[1], 0, { fixedCost: 0 });
      break;
    }
    case 'sv_30': {
      if (payload.choice === 'a') {
        const empty = player.fields.filter((f) => !f.sold && f.vines.length === 0).length;
        player.lira += empty * 2;
      } else if (payload.choice === 'b') {
        const planted = player.fields.filter((f) => !f.sold && f.vines.length > 0).length;
        adjustVp(state, player, planted, `${card.name} (แปลงที่มีองุ่น ${planted} แปลง)`);
      } else throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      break;
    }
    case 'sv_31': {
      const eligibleIds = [];
      for (const op of opponents) {
        if (op.lira < 2) {
          adjustVp(state, player, 1, `${card.name} (${op.name} มีเงินไม่ถึง 2 ลีรา)`);
        } else {
          eligibleIds.push(op.id);
        }
      }
      if (eligibleIds.length > 0) {
        state.pendingSwindler = {
          swindlerId: player.id,
          pendingOpponentIds: eligibleIds,
          grantBonusVisitorAfter: Boolean(bonusPending),
        };
      }
      break;
    }
    case 'sv_32': {
      if (payload.fieldIds?.length) harvestFields(player, payload.fieldIds.slice(0, 1));
      else player.lira += 4;
      break;
    }
    case 'sv_33': {
      const def = STRUCTURES[payload.structureId];
      if (!def) throw new Error('กรุณาเลือกสิ่งปลูกสร้าง');
      const vpLoss = def.cost <= 3 ? 1 : 2;
      buildStructure(player, payload.structureId, 0, {
        fixedCost: 0,
        vpCost: vpLoss,
        state,
        vpReason: `${card.name} (สร้าง${def.name}ฟรี)`,
      });
      break;
    }
    case 'sv_34': {
      if (payload.choice === 'a') {
        spendVp(state, player, 3, `${card.name} (แลก +9 ลีรา)`);
        player.lira += 9;
      } else if (payload.choice === 'b') {
        if (player.lira < 6) throw new Error('ต้องมีอย่างน้อย 6 ลีรา');
        player.lira -= 6;
        adjustVp(state, player, 2, `${card.name} (จ่าย 6 ลีรา)`);
      } else throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      break;
    }
    case 'sv_35': {
      drawCards(state, player, 'vine', 1);
      drawCards(state, player, 'order', 1);
      drawCards(state, player, 'winterVisitor', 1);
      for (const op of opponents) drawCards(state, op, 'summerVisitor', 1);
      break;
    }
    case 'sv_36': {
      if (payload.placements?.length) plantVines(state, player, payload.placements.slice(0, 1));
      const eligibleIds = opponents.filter((op) => findPlantablePlacements(op, 1).length > 0).map((op) => op.id);
      if (eligibleIds.length > 0) {
        state.pendingOpponentChoice = {
          type: 'volunteer_crew',
          sourcePlayerId: player.id,
          visitorId: card.id,
          visitorName: card.name,
          season: 'summer',
          pendingOpponentIds: eligibleIds,
          grantBonusVisitorAfter: Boolean(bonusPending),
        };
        const names = eligibleIds.map((id) => getPlayer(state, id).name).join(', ');
        addLog(state, `อาสาสมัคร: รอ ${names} เลือกปลูกต้นองุ่น 1 ใบ หรือไม่ปลูก`);
      }
      break;
    }
    case 'sv_37': {
      const count = Math.min(3, Math.max(0, Number(payload.count || 0)));
      const eligible = opponents.slice(0, count);
      const totalCost = eligible.length * 2;
      if (player.lira < totalCost) throw new Error(`ต้องมีอย่างน้อย ${totalCost} ลีรา`);
      player.lira -= totalCost;
      for (const op of eligible) {
        op.lira += 2;
      }
      if (eligible.length > 0) {
        adjustVp(state, player, eligible.length, `${card.name} (จ่ายให้ผู้เล่นอื่น ${eligible.length} คน)`);
      }
      break;
    }
    case 'sv_38': {
      if (payload.wine) {
        const { color, value } = payload.wine;
        if (value < 7) throw new Error('ต้องทิ้งไวน์ค่า 7 ขึ้นไป');
        if (!player.cellar[color]?.[value - 1]) throw new Error('ไม่มีไวน์ขวดนั้นในห้องบ่ม');
        player.cellar[color][value - 1] = false;
        adjustVp(state, player, 4, `${card.name} (ทิ้งไวน์ค่า ${value})`);
      } else {
        drawCards(state, player, 'winterVisitor', 2);
      }
      break;
    }

    // --- 38 WINTER VISITORS ---
    case 'wv_01': {
      if (payload.choice === 'a') {
        player.lira += Math.max(0, getHandCount(player) - 1);
      } else if (payload.choice === 'b') {
        const otherIds = [
          ...player.hand.vine,
          ...player.hand.order,
          ...player.hand.summerVisitor,
          ...player.hand.winterVisitor,
        ]
          .filter((c) => c.id !== card.id)
          .map((c) => c.id);
        if (otherIds.length < 1) throw new Error('ต้องมีอย่างน้อย 1 ใบอื่นในมือให้ทิ้ง');
        discardAnyFromHand(state, player, otherIds);
        adjustVp(state, player, 2, `${card.name} (ทิ้งการ์ดทั้งหมดในมือ)`);
      } else throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      break;
    }
    case 'wv_02': {
      if (payload.cardIds?.length === 2) {
        for (const id of payload.cardIds) {
          const isVis = player.hand.summerVisitor.some((c) => c.id === id) || player.hand.winterVisitor.some((c) => c.id === id);
          if (!isVis || id === card.id) throw new Error('ต้องเลือกการ์ดผู้มาเยือน 2 ใบ (ไม่รวมใบนี้)');
        }
        discardAnyFromHand(state, player, payload.cardIds);
        adjustVp(state, player, 2, `${card.name} (ทิ้งผู้มาเยือน 2 ใบ)`);
      } else {
        drawCards(state, player, 'vine', 1);
        drawCards(state, player, 'summerVisitor', 1);
      }
      break;
    }
    case 'wv_03': {
      const recs = (payload.recipes || []).slice(0, 3);
      makeWines(player, recs);
      const typesMade = new Set(recs.map((r) => r.type));
      if (typesMade.size > 0) adjustVp(state, player, typesMade.size, `${card.name} (ทำไวน์ ${typesMade.size} ชนิด)`);
      break;
    }
    case 'wv_04': {
      const items = [];
      for (const dk of ['vine', 'order', 'summerVisitor', 'winterVisitor']) {
        const c = drawTopCard(state, dk);
        if (c) items.push({ deck: dk, card: c });
      }
      if (items.length <= 2) {
        for (const it of items) player.hand[it.deck].push(it.card);
      } else {
        state.pendingCaravan = { playerId: player.id, items, grantBonusVisitorAfter: bonusPending };
      }
      break;
    }
    case 'wv_05': {
      const picks = payload.picks || [];
      const uniq = new Set(picks);
      if (picks.length !== 2 || uniq.size !== 2) throw new Error('กรุณาเลือกทำ 2 อย่างที่ต่างกัน');
      if (uniq.has('upgrade')) upgradeCellar(player, { discount: 0 });
      if (uniq.has('order')) drawCards(state, player, 'order', 1);
      if (uniq.has('vp')) adjustVp(state, player, 1, `${card.name}`);
      break;
    }
    case 'wv_06': {
      if (payload.recipes?.length) {
        makeWines(player, payload.recipes.slice(0, 3));
      } else {
        player.lira += 3;
        drawCards(state, player, 'order', 1);
      }
      break;
    }
    case 'wv_07': {
      if (payload.mode === 'order_make_wine') {
        const drawn = drawCards(state, player, 'order', 1);
        state.pendingVisitorStep = {
          type: 'crusher_make_wine',
          playerId: player.id,
          visitorId: card.id,
          visitorName: card.name,
          season: 'winter',
          drawnCardId: drawn[0]?.id || null,
          maxCount: 2,
          grantBonusVisitorAfter: bonusPending,
        };
      } else if (payload.recipes?.length) {
        drawCards(state, player, 'order', 1);
        makeWines(player, payload.recipes.slice(0, 2));
      } else {
        player.lira += 3;
        drawCards(state, player, 'summerVisitor', 1);
      }
      break;
    }
    case 'wv_08': {
      buildStructure(player, payload.structureId, 0);
      const count = Object.values(player.structures).filter(Boolean).length;
      if (count >= 6) adjustVp(state, player, 2, `${card.name} (มีสิ่งปลูกสร้างครบ ${count} อย่าง)`);
      break;
    }
    case 'wv_09': {
      if (payload.recipes?.length) makeWines(player, payload.recipes.slice(0, 2));
      else if (payload.order) fulfillOrder(state, player, payload.order, 0);
      else if (payload.grape) {
        const { color, value } = payload.grape;
        if (!player.crushPad[color]?.[value - 1]) throw new Error('ไม่มีองุ่นลูกนั้นบนแท่นบีบ');
        player.crushPad[color][value - 1] = false;
        adjustVp(state, player, 2, `${card.name} (ทิ้งองุ่น 1 ลูก)`);
      } else throw new Error('กรุณาเลือกรูปแบบการใช้งาน');
      break;
    }
    case 'wv_10': {
      if (payload.wine) {
        const { color, value } = payload.wine;
        if (!player.cellar[color]?.[value - 1]) throw new Error('ไม่มีไวน์ขวดนั้นในห้องบ่ม');
        player.cellar[color][value - 1] = false;
        adjustVp(state, player, 2, `${card.name} (ทิ้งไวน์ 1 ขวด)`);
      } else {
        trainWorker(player, 3, { usableThisYear: true });
      }
      break;
    }
    case 'wv_11': {
      const eligibleIds = [];
      for (const op of opponents.slice(0, 3)) {
        if (op.hand.summerVisitor.length === 0) {
          adjustVp(state, player, 1, `${card.name} (${op.name} ไม่มีผู้มาเยือนฤดูร้อน)`);
        } else {
          eligibleIds.push(op.id);
        }
      }
      if (eligibleIds.length > 0) {
        state.pendingOpponentChoice = {
          type: 'governor',
          sourcePlayerId: player.id,
          visitorId: card.id,
          visitorName: card.name,
          season: 'winter',
          pendingOpponentIds: eligibleIds,
          grantBonusVisitorAfter: Boolean(bonusPending),
        };
        const names = eligibleIds.map((id) => getPlayer(state, id).name).join(', ');
        addLog(state, `ผู้ว่าการ: รอ ${names} เลือกมอบผู้มาเยือนฤดูร้อน 1 ใบให้ ${player.name}`);
      }
      break;
    }
    case 'wv_12': {
      if (payload.choice === 'a') {
        trainWorker(player, 1);
      } else if (payload.choice !== 'b') {
        throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      }
      const eligibleIds = opponents
        .filter((op) => op.lira >= 1 && op.totalWorkers + op.workersTrainedThisYear < 5)
        .map((op) => op.id);
      if (eligibleIds.length > 0) {
        state.pendingGuestSpeaker = {
          speakerId: player.id,
          pendingOpponentIds: eligibleIds,
          grantBonusVisitorAfter: Boolean(bonusPending),
        };
        const names = eligibleIds.map((id) => getPlayer(state, id).name).join(', ');
        addLog(state, `วิทยากร: รอ ${names} เลือกว่าจะจ่าย 1 ลีรา ฝึกคนงานหรือไม่`);
      }
      break;
    }
    case 'wv_13': {
      harvestFields(player, (payload.fieldIds || []).slice(0, 1));
      if (payload.choice === 'b') buildStructure(player, 'yoke', 0, { fixedCost: 1 });
      else drawCards(state, player, 'vine', 1);
      break;
    }
    case 'wv_14': {
      harvestFields(player, (payload.fieldIds || []).slice(0, 2));
      if (payload.choice === 'b') adjustVp(state, player, 1, `${card.name} (หลังเก็บเกี่ยว)`);
      else player.lira += 2;
      break;
    }
    case 'wv_15': {
      const decks = payload.decks || [];
      const uniq = new Set(decks);
      if (decks.length === 0 || decks.length > 2 || uniq.size !== decks.length) {
        throw new Error('กรุณาเลือกกองทิ้งที่ต่างกัน 1–2 กอง');
      }
      for (const dk of decks) {
        if (!state.discards[dk] || state.discards[dk].length === 0) {
          throw new Error(`กองทิ้ง ${dk} ว่างอยู่`);
        }
      }
      for (const dk of decks) {
        const taken = state.discards[dk].pop();
        player.hand[dk].push(taken);
      }
      break;
    }
    case 'wv_16': {
      const picks = payload.picks || [];
      const uniq = new Set(picks);
      if (picks.length !== 2 || uniq.size !== 2) throw new Error('กรุณาเลือกทำ 2 อย่างที่ต่างกัน');
      if (uniq.has('harvest')) harvestFields(player, (payload.fieldIds || []).slice(0, 1));
      if (uniq.has('make_wine')) makeWines(player, (payload.recipes || []).slice(0, 2));
      if (uniq.has('fill_order')) fulfillOrder(state, player, payload.order, 0);
      break;
    }
    case 'wv_17': {
      if (payload.wine) {
        const { color, value } = payload.wine;
        if (value < 4) throw new Error('ต้องทิ้งไวน์ค่า 4 ขึ้นไป');
        if (!player.cellar[color]?.[value - 1]) throw new Error('ไม่มีไวน์ขวดนั้นในห้องบ่ม');
        player.cellar[color][value - 1] = false;
        adjustVp(state, player, 3, `${card.name} (ทิ้งไวน์ค่า ${value})`);
      } else {
        drawCards(state, player, 'summerVisitor', 2);
      }
      break;
    }
    case 'wv_18': {
      if (payload.mode === 'both') {
        spendVp(state, player, 1, `${card.name} (ทำทั้งเก็บเกี่ยวและทำไวน์)`);
        harvestFields(player, (payload.fieldIds || []).slice(0, 2));
        makeWines(player, (payload.recipes || []).slice(0, 3));
      } else if (payload.mode === 'harvest') {
        harvestFields(player, (payload.fieldIds || []).slice(0, 2));
      } else {
        makeWines(player, (payload.recipes || []).slice(0, 3));
      }
      break;
    }
    case 'wv_19': {
      const sa = payload.summerAction || {};
      const validIds = BOARD_ACTIONS.summer.map((a) => a.id);
      if (!validIds.includes(sa.actionId)) throw new Error('กรุณาเลือกแอ็กชันฤดูร้อน');
      executeWorkerAction(state, player, sa.actionId, false, sa.subPayload || {});
      break;
    }
    case 'wv_20': {
      if (payload.order) {
        fulfillOrder(state, player, payload.order, 1);
      } else {
        drawCards(state, player, 'summerVisitor', 2);
        player.lira += 1;
      }
      break;
    }
    case 'wv_21': {
      if (payload.order) {
        const w = payload.ageWine;
        if (w) {
          const cap = getCellarMax(player);
          if (!player.cellar[w.color]?.[w.value - 1]) throw new Error('ไม่พบไวน์ที่จะบ่ม');
          const nextVal = w.value + 1;
          if (nextVal <= cap && !player.cellar[w.color][nextVal - 1]) {
            player.cellar[w.color][w.value - 1] = false;
            player.cellar[w.color][nextVal - 1] = true;
          }
        }
        fulfillOrder(state, player, payload.order, 0);
      } else {
        upgradeCellar(player, { discount: 2 });
      }
      break;
    }
    case 'wv_22': {
      if (payload.recipes?.length) makeWines(player, payload.recipes.slice(0, 2));
      const drawDeck = payload.drawDeck === 'summerVisitor' ? 'summerVisitor' : 'vine';
      const eligibleIds = opponents.filter((op) => findValidRecipes(op, 2).length > 0).map((op) => op.id);
      if (eligibleIds.length > 0) {
        state.pendingOpponentChoice = {
          type: 'mentor',
          sourcePlayerId: player.id,
          visitorId: card.id,
          visitorName: card.name,
          season: 'winter',
          drawDeck,
          pendingOpponentIds: eligibleIds,
          grantBonusVisitorAfter: Boolean(bonusPending),
        };
        const names = eligibleIds.map((id) => getPlayer(state, id).name).join(', ');
        addLog(state, `ที่ปรึกษา: รอ ${names} เลือกผลิตไวน์สูงสุด 2 ขวด หรือไม่ทำ`);
      }
      break;
    }
    case 'wv_23': {
      if (payload.order) {
        fulfillOrder(state, player, payload.order, 1);
      } else {
        if (player.lira < 3) throw new Error('ต้องมีอย่างน้อย 3 ลีรา');
        if (player.crushPad.red[0] || player.crushPad.white[0]) {
          throw new Error('ช่ององุ่นแดง/ขาวค่า 1 บนแท่นบีบต้องว่างทั้งคู่');
        }
        player.lira -= 3;
        player.crushPad.red[0] = true;
        player.crushPad.white[0] = true;
      }
      break;
    }
    case 'wv_24': {
      retrieveGrandeWorker(state, player);
      const eligibleIds = opponents.filter((op) => canRetrieveGrande(state, op)).map((op) => op.id);
      if (eligibleIds.length > 0) {
        state.pendingOpponentChoice = {
          type: 'motivator',
          sourcePlayerId: player.id,
          visitorId: card.id,
          visitorName: card.name,
          season: 'winter',
          pendingOpponentIds: eligibleIds,
          grantBonusVisitorAfter: Boolean(bonusPending),
        };
        const names = eligibleIds.map((id) => getPlayer(state, id).name).join(', ');
        addLog(state, `ผู้ปลุกใจ: รอ ${names} เลือกว่าจะดึง Grande Worker กลับหรือไม่`);
      }
      break;
    }
    case 'wv_25': {
      if (payload.choice === 'a') {
        if (player.lira < 1) throw new Error('ต้องมีอย่างน้อย 1 ลีรา');
        if (player.residual >= 5) throw new Error('รายได้ประจำปีเต็มสูงสุด 5 แล้ว');
        player.lira -= 1;
        player.residual += 1;
      } else if (payload.choice === 'b') {
        if (player.residual < 2) throw new Error('ต้องมีรายได้ประจำปีอย่างน้อย 2');
        player.residual -= 2;
        adjustVp(state, player, 2, `${card.name} (ลดรายได้ประจำปี 2)`);
      } else throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      break;
    }
    case 'wv_26': {
      if (payload.choice === 'a') agePlayerWines(player, 2);
      else if (payload.choice === 'b') upgradeCellar(player, { fixedCost: 3 });
      else throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      break;
    }
    case 'wv_27': {
      if (player.vp < 0) player.lira += 6;
      else {
        drawCards(state, player, 'vine', 1);
        drawCards(state, player, 'summerVisitor', 1);
        drawCards(state, player, 'order', 1);
      }
      break;
    }
    case 'wv_28': {
      if (payload.choice === 'a') trainWorker(player, 2);
      else if (payload.choice === 'b') {
        if (player.totalWorkers + (player.hasGrande ? 1 : 0) < 6) {
          throw new Error('ต้องมีคนงานครบ 6 ตัวก่อน (ทั่วไป 5 + Grande 1)');
        }
        adjustVp(state, player, 2, `${card.name} (มีคนงานครบ 6 ตัว)`);
      } else throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      break;
    }
    case 'wv_29': {
      if (payload.grape) {
        const { color, value } = payload.grape;
        if (!player.crushPad[color]?.[value - 1]) throw new Error('ไม่มีองุ่นลูกนั้น');
        player.crushPad[color][value - 1] = false;
      } else if (payload.wine) {
        const { color, value } = payload.wine;
        if (!player.cellar[color]?.[value - 1]) throw new Error('ไม่มีไวน์ขวดนั้น');
        player.cellar[color][value - 1] = false;
      } else throw new Error('กรุณาเลือกทิ้งองุ่นหรือไวน์ 1 ชิ้น');
      adjustVp(state, player, 1, `${card.name} (ทิ้ง${payload.grape ? 'องุ่น' : 'ไวน์'} 1 ชิ้น)`);
      player.residual = Math.min(5, player.residual + 1);
      break;
    }
    case 'wv_30': {
      if (state.players.length <= 1) {
        throw new Error('ไม่มีผู้เล่นทางขวาในโหมดเล่นคนเดียว');
      }
      const idx = state.players.findIndex((p) => p.id === player.id);
      const right = state.players[(idx + 1) % state.players.length];
      state.pendingQueen = {
        queenPlayerId: player.id,
        targetPlayerId: right.id,
        grantBonusVisitorAfter: Boolean(bonusPending),
      };
      addLog(state, `ราชินี: รอ ${right.name} (ผู้เล่นทางขวา) เลือกจ่าย 3 ลีรา, มอบผู้มาเยือน 2 ใบ หรือเสีย 1 VP`);
      break;
    }
    case 'wv_31': {
      const fids = (payload.fieldIds || []).slice(0, 3);
      harvestFields(player, fids);
      if (fids.length === 3) adjustVp(state, player, 2, `${card.name} (เก็บเกี่ยวครบ 3 แปลง)`);
      break;
    }
    case 'wv_32': {
      if (payload.choice === 'a') drawCards(state, player, 'order', 2);
      else if (payload.choice === 'b') trainWorker(player, 3);
      else if (payload.choice === 'ab') {
        spendVp(state, player, 1, `${card.name} (ทำทั้ง 2 อย่าง)`);
        trainWorker(player, 3);
        drawCards(state, player, 'order', 2);
      } else throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      break;
    }
    case 'wv_33': {
      const recs = (payload.recipes || []).slice(0, 2);
      makeWines(player, recs);
      const sparklingCount = recs.filter((r) => r.type === 'sparkling').length;
      if (sparklingCount > 0) adjustVp(state, player, sparklingCount, `${card.name} (ทำสปาร์กลิง ${sparklingCount} ขวด)`);
      break;
    }
    case 'wv_34': {
      const w = payload.wine;
      if (!w || !player.cellar[w.color]?.[w.value - 1]) throw new Error('กรุณาเลือกไวน์ 1 ขวดในห้องบ่ม');
      let maxOpp = 0;
      for (const op of opponents) {
        for (const col of ['red', 'white', 'blush', 'sparkling']) {
          for (let v = 1; v <= 9; v++) {
            if (op.cellar[col][v - 1] && v > maxOpp) maxOpp = v;
          }
        }
      }
      player.cellar[w.color][w.value - 1] = false;
      player.lira += 4;
      if (w.value > maxOpp) adjustVp(state, player, 2, `${card.name} (ทิ้งไวน์ค่า ${w.value} สูงสุดในวง)`);
      break;
    }
    case 'wv_35': {
      if (payload.recipes?.length) makeWines(player, payload.recipes.slice(0, 2));
      else trainWorker(player, 2);
      break;
    }
    case 'wv_36': {
      if (payload.choice === 'a') agePlayerWines(player, 2);
      else if (payload.choice === 'b') upgradeCellar(player, { fixedCost: 0, vpCost: 1, state, vpReason: `${card.name} (อัปเกรดห้องบ่ม)` });
      else throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      break;
    }
    case 'wv_37': {
      if (payload.choice === 'a') trainWorker(player, 0, { vpCost: 1, state, vpReason: `${card.name} (ฝึกคนงาน)` });
      else if (payload.choice === 'b') {
        const maxedOpps = opponents.filter((op) => op.totalWorkers + (op.hasGrande ? 1 : 0) >= 6).length;
        if (maxedOpps > 0) adjustVp(state, player, maxedOpps, `${card.name} (คู่แข่งมีคนงานครบ 6 ตัว ${maxedOpps} คน)`);
      } else throw new Error('กรุณาเลือกตัวเลือกของการ์ด');
      break;
    }
    case 'wv_38': {
      makeWines(player, (payload.recipes || []).slice(0, 2), { minValOverride: 4, ignoreCellarCap: true });
      break;
    }
    default:
      throw new Error(`การ์ด ${card.id} ไม่รองรับ`);
  }

  discardFromHand(state, player, deckKey, cardId);
  return card;
}

export function canPlaceWorker(state, player, actionId, slotIndex, workerType) {
  if (state.phase !== 'summer' && state.phase !== 'winter') return { ok: false, error: 'ไม่ใช่ฤดูวางคนงาน' };
  if (state.pendingBonusVisitor || state.pendingCaravan || state.pendingSwindler || state.pendingQueen || state.pendingGuestSpeaker || state.pendingOpponentChoice || state.pendingVisitorStep) {
    return { ok: false, error: 'กรุณาทำรายการการ์ดต่อเนื่องให้เสร็จก่อน' };
  }
  if (player.passed) return { ok: false, error: 'คุณผ่านฤดูนี้ไปแล้ว' };
  if (!['regular', 'grande', 'gray'].includes(workerType) || player.workersAvailable[workerType] < 1) {
    return { ok: false, error: 'ไม่มีคนงานชนิดนี้เหลืออยู่' };
  }
  if (actionId === 'gain_lira') return { ok: true, hasBonus: false, overflow: false };
  if (actionId === 'yoke') {
    if (!player.structures.yoke) return { ok: false, error: 'คุณยังไม่มีแอกไถ (Yoke)' };
    if (player.usedYokeThisYear) return { ok: false, error: 'ใช้แอกไถในปีนี้ไปแล้ว' };
    return { ok: true, hasBonus: false, overflow: false };
  }

  const seasonIds = BOARD_ACTIONS[state.phase].map((a) => a.id);
  if (!seasonIds.includes(actionId)) return { ok: false, error: 'ไม่สามารถใช้ช่องแอ็กชันของฤดูอื่นได้' };

  const space = state.boardSlots[actionId];
  const slotCount = space.slots.length;
  if (slotIndex === 'overflow') {
    if (workerType !== 'grande') return { ok: false, error: 'เฉพาะ Grande Worker เท่านั้นที่ลงช่องเต็มได้' };
    return { ok: true, hasBonus: false, overflow: true };
  }
  if (typeof slotIndex !== 'number' || slotIndex < 0 || slotIndex >= slotCount) {
    return { ok: false, error: 'ตำแหน่งช่องวางคนงานไม่ถูกต้อง' };
  }
  if (space.slots[slotIndex] !== null) {
    if (workerType !== 'grande') return { ok: false, error: 'ช่องนี้มีคนงานวางอยู่แล้ว' };
    return { ok: true, hasBonus: false, overflow: true };
  }
  return { ok: true, hasBonus: slotCount >= 2 && slotIndex === 1, overflow: false };
}

function uprootToHand(player, fieldId, vineId) {
  const field = player.fields[fieldId];
  const idx = field?.vines.findIndex((v) => v.id === vineId) ?? -1;
  if (idx === -1) throw new Error('ไม่พบต้นองุ่นที่จะถอน');
  const [vine] = field.vines.splice(idx, 1);
  player.hand.vine.push(vine);
  return { field, vine };
}

function executeWorkerAction(state, player, actionId, hasBonus, payload, { placedWorkerType = null } = {}) {
  switch (actionId) {
    case 'gain_lira':
      player.lira += 1;
      addLog(state, `${player.name} รับจ้างทั่วไป +1 ลีรา`);
      break;
    case 'yoke': {
      if (payload?.mode === 'uproot') {
        uprootToHand(player, payload.fieldId, payload.vineId);
        addLog(state, `${player.name} ใช้แอกไถถอนต้นองุ่นคืนมือ`);
      } else {
        harvestFields(player, (payload?.fieldIds || []).slice(0, 1));
        addLog(state, `${player.name} ใช้แอกไถเก็บเกี่ยวองุ่น 1 แปลง`);
      }
      player.usedYokeThisYear = true;
      break;
    }
    case 'draw_vine': {
      const count = hasBonus ? 2 : 1;
      drawCards(state, player, 'vine', count);
      addLog(state, `${player.name} จั่วการ์ดต้นองุ่น ${count} ใบ`);
      break;
    }
    case 'tour': {
      const lira = hasBonus ? 3 : 2;
      player.lira += lira;
      let bonusText = '';
      if (player.structures.tasting_room && !player.usedTastingRoomThisYear && hasAnyWine(player)) {
        adjustVp(state, player, 1, 'ห้องชิมไวน์ (ทัวร์ไร่องุ่น)');
        player.usedTastingRoomThisYear = true;
        bonusText = ' + 1 VP (ห้องชิมไวน์)';
      }
      addLog(state, `${player.name} ทัวร์ไร่องุ่น +${lira} ลีรา${bonusText}`);
      break;
    }
    case 'build': {
      const discount = hasBonus ? 1 : 0;
      const paid = buildStructure(player, payload?.structureId, discount);
      addLog(state, `${player.name} สร้าง${STRUCTURES[payload.structureId].name} (${paid} ลีรา)`);
      break;
    }
    case 'play_summer_visitor': {
      if (!payload?.cardId) throw new Error('กรุณาเลือกการ์ดผู้มาเยือนฤดูร้อน');
      const card = resolveVisitorCard(state, player, 'summerVisitor', payload, { bonusPending: hasBonus, placedWorkerType });
      addLog(state, formatVisitorLogMessage(player, card, payload, hasBonus ? 'slot' : ''));
      if (hasBonus && !state.pendingSwindler && !state.pendingOpponentChoice && !state.pendingVisitorStep && !player.passed && player.hand.summerVisitor.length > 0) {
        state.pendingBonusVisitor = { playerId: player.id, season: 'summer' };
      }
      break;
    }
    case 'sell_buy': {
      if (payload?.mode === 'sell_grape') {
        const grapes = Array.isArray(payload.grapes) && payload.grapes.length > 0
          ? payload.grapes
          : payload.color && payload.value
            ? [{ color: payload.color, value: payload.value }]
            : [];
        if (grapes.length === 0) throw new Error('กรุณาเลือกองุ่นอย่างน้อย 1 ลูก');
        const copy = { red: [...player.crushPad.red], white: [...player.crushPad.white] };
        let gained = 0;
        for (const g of grapes) {
          if (!copy[g.color]?.[g.value - 1]) throw new Error('ไม่มีองุ่นลูกนั้นบนแท่นบีบ');
          copy[g.color][g.value - 1] = false;
          gained += Math.ceil(g.value / 3);
        }
        player.crushPad = copy;
        player.lira += gained;
        addLog(state, `${player.name} ขายองุ่น ${grapes.length} ลูก ได้ +${gained} ลีรา`);
      } else if (payload?.mode === 'sell_field') {
        const field = player.fields[payload.fieldId];
        if (!field || field.sold) throw new Error('ที่ดินแปลงนี้ถูกขายไปแล้ว');
        if (field.vines.length > 0) throw new Error('ต้องถอนต้นองุ่นออกก่อนขายที่ดิน');
        field.sold = true;
        player.lira += field.price;
        addLog(state, `${player.name} ขายที่ดินแปลง ${field.maxVal} ได้ +${field.price} ลีรา`);
      } else if (payload?.mode === 'buy_field') {
        const field = player.fields[payload.fieldId];
        if (!field || !field.sold) throw new Error('ที่ดินแปลงนี้ยังเป็นของคุณอยู่');
        if (player.lira < field.price) throw new Error(`เงินไม่พอซื้อที่ดิน (ต้องการ ${field.price} ลีรา)`);
        player.lira -= field.price;
        field.sold = false;
        addLog(state, `${player.name} ซื้อที่ดินแปลง ${field.maxVal} คืน (${field.price} ลีรา)`);
      } else if (payload?.mode === 'uproot_vine') {
        const { field, vine } = uprootToHand(player, payload.fieldId, payload.vineId);
        addLog(state, `${player.name} ถอนต้นองุ่น ${vine.name} จากแปลง ${field.maxVal} คืนมือ`);
      } else {
        throw new Error('กรุณาเลือกรูปแบบการขาย/ซื้อ');
      }
      if (hasBonus) {
        adjustVp(state, player, 1, 'โบนัสช่องขาย/ซื้อ');
      }
      break;
    }
    case 'plant': {
      const limit = hasBonus ? 2 : 1;
      const placements = (payload?.placements || []).slice(0, limit);
      plantVines(state, player, placements);
      addLog(state, `${player.name} ปลูกต้นองุ่น ${placements.length} ใบ`);
      break;
    }
    case 'draw_order': {
      const count = hasBonus ? 2 : 1;
      drawCards(state, player, 'order', count);
      addLog(state, `${player.name} จั่วใบสั่งซื้อไวน์ ${count} ใบ`);
      break;
    }
    case 'harvest': {
      const limit = hasBonus ? 2 : 1;
      const fieldIds = (payload?.fieldIds || []).slice(0, limit);
      harvestFields(player, fieldIds);
      addLog(state, `${player.name} เก็บเกี่ยวองุ่น ${fieldIds.length} แปลง`);
      break;
    }
    case 'play_winter_visitor': {
      if (!payload?.cardId) throw new Error('กรุณาเลือกการ์ดผู้มาเยือนฤดูหนาว');
      const card = resolveVisitorCard(state, player, 'winterVisitor', payload, { bonusPending: hasBonus, placedWorkerType });
      addLog(state, formatVisitorLogMessage(player, card, payload, hasBonus ? 'slot' : ''));
      if (hasBonus && !state.pendingCaravan && !state.pendingQueen && !state.pendingGuestSpeaker && !state.pendingOpponentChoice && !state.pendingVisitorStep && !player.passed && player.hand.winterVisitor.length > 0) {
        state.pendingBonusVisitor = { playerId: player.id, season: 'winter' };
      }
      break;
    }
    case 'make_wine': {
      const limit = hasBonus ? 3 : 2;
      const recipes = (payload?.recipes || []).slice(0, limit);
      makeWines(player, recipes);
      addLog(state, `${player.name} ทำไวน์ ${recipes.length} ขวด`);
      break;
    }
    case 'train_worker': {
      const cost = hasBonus ? 3 : 4;
      trainWorker(player, cost);
      addLog(state, `${player.name} ฝึกคนงานเพิ่ม (${cost} ลีรา, พร้อมใช้ปีหน้า)`);
      break;
    }
    case 'fill_order': {
      const { card, gainedVp } = fulfillOrder(state, player, payload, hasBonus ? 1 : 0);
      addLog(state, `${player.name} ส่งออเดอร์ "${card.name}" (+${gainedVp} VP, รายได้รวม ${player.residual})`);
      break;
    }
    default:
      throw new Error('ไม่พบแอ็กชันนี้');
  }
}

export function applyAction(state, playerId, action) {
  if (state.phase === 'gameover') throw new Error('เกมจบลงแล้ว');
  const player = getPlayer(state, playerId);

  if (action.type === 'choose_caravan') {
    if (!state.pendingCaravan || state.pendingCaravan.playerId !== playerId) {
      throw new Error('ไม่มีการเลือกการ์ดกองคาราวาน');
    }
    const keepIds = action.keepIds || [];
    const items = state.pendingCaravan.items;
    const expectedKeep = Math.min(2, items.length);
    const uniq = new Set(keepIds);
    if (uniq.size !== expectedKeep || keepIds.length !== expectedKeep) {
      throw new Error(`กรุณาเลือกการ์ดเก็บไว้ ${expectedKeep} ใบ`);
    }
    for (const id of keepIds) {
      if (!items.some((it) => it.card.id === id)) throw new Error('การ์ดที่เลือกไม่ถูกต้อง');
    }
    for (const it of items) {
      if (uniq.has(it.card.id)) player.hand[it.deck].push(it.card);
      else state.discards[it.deck].push(it.card);
    }
    const grantBonusAfter = state.pendingCaravan.grantBonusVisitorAfter;
    state.pendingCaravan = null;
    addLog(state, `${player.name} เลือกการ์ดจากกองคาราวาน ${expectedKeep} ใบ`);

    if (grantBonusAfter && player.hand.winterVisitor.length > 0 && !player.passed) {
      state.pendingBonusVisitor = { playerId: player.id, season: 'winter' };
      return state;
    }
    finishTurnOrSeason(state);
    return state;
  }

  if (action.type === 'respond_swindler') {
    if (!state.pendingSwindler || !state.pendingSwindler.pendingOpponentIds.includes(playerId)) {
      throw new Error('ไม่มีรายการนักต้มตุ๋นที่ต้องตอบรับ');
    }
    const swindler = getPlayer(state, state.pendingSwindler.swindlerId);
    if (action.choice === 'pay') {
      if (player.lira < 2) throw new Error('เงินไม่พอจ่าย 2 ลีรา');
      player.lira -= 2;
      swindler.lira += 2;
      addLog(state, `${player.name} เลือกจ่าย 2 ลีรา ให้ ${swindler.name} (นักต้มตุ๋น)`);
    } else if (action.choice === 'refuse') {
      adjustVp(state, swindler, 1, `การ์ดนักต้มตุ๋น (${player.name} ไม่จ่ายเงิน)`);
      addLog(state, `${player.name} เลือกไม่จ่ายเงิน → ${swindler.name} รับ +1 VP (นักต้มตุ๋น)`);
    } else {
      throw new Error('กรุณาเลือกจ่าย 2 ลีรา หรือไม่จ่าย');
    }
    state.pendingSwindler.pendingOpponentIds = state.pendingSwindler.pendingOpponentIds.filter((id) => id !== playerId);
    if (state.pendingSwindler.pendingOpponentIds.length === 0) {
      const grantBonusAfter = state.pendingSwindler.grantBonusVisitorAfter;
      state.pendingSwindler = null;
      if (grantBonusAfter && !swindler.passed && swindler.hand.summerVisitor.length > 0) {
        state.pendingBonusVisitor = { playerId: swindler.id, season: 'summer' };
        return state;
      }
      finishTurnOrSeason(state);
    }
    return state;
  }

  if (action.type === 'respond_queen') {
    if (!state.pendingQueen || state.pendingQueen.targetPlayerId !== playerId) {
      throw new Error('ไม่มีรายการการ์ดราชินีที่ต้องตอบรับ');
    }
    const queen = getPlayer(state, state.pendingQueen.queenPlayerId);
    if (action.choice === 'pay') {
      if (player.lira < 3) throw new Error('เงินไม่พอจ่าย 3 ลีรา');
      player.lira -= 3;
      queen.lira += 3;
      addLog(state, `${player.name} เลือกจ่าย 3 ลีรา ให้ ${queen.name} (ราชินี)`);
    } else if (action.choice === 'visitors') {
      const cardIds = Array.isArray(action.cardIds) ? action.cardIds : [];
      const uniq = new Set(cardIds);
      if (uniq.size !== 2 || cardIds.length !== 2) {
        throw new Error('กรุณาเลือกการ์ดผู้มาเยือน 2 ใบ');
      }
      const transfers = [];
      for (const id of cardIds) {
        const dk = ['summerVisitor', 'winterVisitor'].find((k) => player.hand[k].some((c) => c.id === id));
        if (!dk) throw new Error('การ์ดผู้มาเยือนที่เลือกไม่ถูกต้อง');
        transfers.push({ dk, id });
      }
      for (const { dk, id } of transfers) {
        const i = player.hand[dk].findIndex((c) => c.id === id);
        const [card] = player.hand[dk].splice(i, 1);
        queen.hand[dk].push(card);
      }
      addLog(state, `${player.name} เลือกมอบการ์ดผู้มาเยือน 2 ใบให้ ${queen.name} (ราชินี)`);
    } else if (action.choice === 'lose_vp') {
      adjustVp(state, player, -1, `การ์ดราชินีของ ${queen.name}`);
      addLog(state, `${player.name} เลือกเสีย 1 VP (ราชินี)`);
    } else {
      throw new Error('กรุณาเลือกจ่าย 3 ลีรา, มอบผู้มาเยือน 2 ใบ หรือเสีย 1 VP');
    }
    const grantBonusAfter = state.pendingQueen.grantBonusVisitorAfter;
    state.pendingQueen = null;
    if (grantBonusAfter && !queen.passed && queen.hand.winterVisitor.length > 0) {
      state.pendingBonusVisitor = { playerId: queen.id, season: 'winter' };
      return state;
    }
    finishTurnOrSeason(state);
    return state;
  }

  if (action.type === 'respond_guest_speaker') {
    if (!state.pendingGuestSpeaker || !state.pendingGuestSpeaker.pendingOpponentIds.includes(playerId)) {
      throw new Error('ไม่มีรายการการ์ดวิทยากรที่ต้องตอบรับ');
    }
    const speaker = getPlayer(state, state.pendingGuestSpeaker.speakerId);
    if (action.choice === 'train') {
      trainWorker(player, 1);
      adjustVp(state, speaker, 1, `การ์ดวิทยากร (${player.name} ฝึกคนงาน)`);
      addLog(state, `${player.name} เลือกจ่าย 1 ลีรา ฝึกคนงาน 1 ตัว (พร้อมใช้ปีหน้า) → ${speaker.name} รับ +1 VP (วิทยากร)`);
    } else if (action.choice === 'skip') {
      addLog(state, `${player.name} เลือกไม่ฝึกคนงาน (วิทยากร)`);
    } else {
      throw new Error('กรุณาเลือกฝึกคนงาน (1 ลีรา) หรือไม่ฝึก');
    }
    state.pendingGuestSpeaker.pendingOpponentIds = state.pendingGuestSpeaker.pendingOpponentIds.filter((id) => id !== playerId);
    if (state.pendingGuestSpeaker.pendingOpponentIds.length === 0) {
      const grantBonusAfter = state.pendingGuestSpeaker.grantBonusVisitorAfter;
      state.pendingGuestSpeaker = null;
      if (grantBonusAfter && !speaker.passed && speaker.hand.winterVisitor.length > 0) {
        state.pendingBonusVisitor = { playerId: speaker.id, season: 'winter' };
        return state;
      }
      finishTurnOrSeason(state);
    }
    return state;
  }

  if (action.type === 'respond_opponent_choice') {
    const choice = state.pendingOpponentChoice;
    if (!choice || !choice.pendingOpponentIds.includes(playerId)) {
      throw new Error('ไม่มีรายการการ์ดผู้มาเยือนที่ต้องตอบรับ');
    }
    const source = getPlayer(state, choice.sourcePlayerId);
    switch (choice.type) {
      case 'handyman': {
        if (action.skip || !action.structureId) {
          addLog(state, `${player.name} เลือกไม่สร้างสิ่งปลูกสร้าง (ช่างซ่อมบำรุง)`);
        } else {
          const paid = buildStructure(player, action.structureId, choice.discount ?? 2);
          adjustVp(state, source, 1, `การ์ดช่างซ่อมบำรุง (${player.name} สร้าง${STRUCTURES[action.structureId].name})`);
          addLog(state, `${player.name} เลือกสร้าง${STRUCTURES[action.structureId].name} (${paid} ลีรา) → ${source.name} รับ +1 VP (ช่างซ่อมบำรุง)`);
        }
        break;
      }
      case 'banker': {
        if (action.choice === 'accept') {
          spendVp(state, player, 1, 'การ์ดนายธนาคาร (แลก +3 ลีรา)');
          player.lira += 3;
          addLog(state, `${player.name} เลือกเสีย 1 VP รับ +3 ลีรา (นายธนาคาร)`);
        } else if (action.skip || action.choice === 'skip') {
          addLog(state, `${player.name} เลือกไม่แลก VP เป็นเงิน (นายธนาคาร)`);
        } else {
          throw new Error('กรุณาเลือกแลก 1 VP รับ 3 ลีรา หรือไม่แลก');
        }
        break;
      }
      case 'volunteer_crew': {
        if (!action.skip && action.placements?.length) {
          plantVines(state, player, action.placements.slice(0, 1));
          source.lira += 2;
          addLog(state, `${player.name} เลือกปลูกต้นองุ่น 1 ใบ → ${source.name} รับ +2 ลีรา (อาสาสมัคร)`);
        } else {
          addLog(state, `${player.name} เลือกไม่ปลูกต้นองุ่น (อาสาสมัคร)`);
        }
        break;
      }
      case 'governor': {
        const idx = player.hand.summerVisitor.findIndex((c) => c.id === action.cardId);
        if (idx === -1) throw new Error('กรุณาเลือกการ์ดผู้มาเยือนฤดูร้อน 1 ใบที่จะมอบให้');
        const [given] = player.hand.summerVisitor.splice(idx, 1);
        source.hand.summerVisitor.push(given);
        addLog(state, `${player.name} เลือกมอบผู้มาเยือนฤดูร้อน 1 ใบให้ ${source.name} (ผู้ว่าการ)`);
        break;
      }
      case 'mentor': {
        if (!action.skip && action.recipes?.length) {
          const recs = action.recipes.slice(0, 2);
          makeWines(player, recs);
          drawCards(state, source, choice.drawDeck, 1);
          const dkLabel = choice.drawDeck === 'summerVisitor' ? 'ผู้มาเยือนร้อน' : 'พันธุ์องุ่น';
          addLog(state, `${player.name} เลือกทำไวน์ ${recs.length} ขวด → ${source.name} จั่ว${dkLabel} 1 ใบ (ที่ปรึกษา)`);
        } else {
          addLog(state, `${player.name} เลือกไม่ทำไวน์ (ที่ปรึกษา)`);
        }
        break;
      }
      case 'motivator': {
        if (action.choice === 'accept') {
          if (!retrieveGrandeWorker(state, player)) throw new Error('ไม่สามารถดึง Grande Worker กลับได้');
          adjustVp(state, source, 1, `การ์ดผู้ปลุกใจ (${player.name} ดึง Grande กลับ)`);
          addLog(state, `${player.name} เลือกดึง Grande Worker กลับมาใช้ใหม่ → ${source.name} รับ +1 VP (ผู้ปลุกใจ)`);
        } else if (action.skip || action.choice === 'skip') {
          addLog(state, `${player.name} เลือกไม่ดึง Grande Worker กลับ (ผู้ปลุกใจ)`);
        } else {
          throw new Error('กรุณาเลือกดึง Grande Worker กลับหรือไม่ดึง');
        }
        break;
      }
      default:
        throw new Error('ประเภทการ์ดตอบรับไม่ถูกต้อง');
    }

    choice.pendingOpponentIds = choice.pendingOpponentIds.filter((id) => id !== playerId);
    if (choice.pendingOpponentIds.length === 0) {
      const { grantBonusVisitorAfter, season } = choice;
      state.pendingOpponentChoice = null;
      const deckKey = season === 'summer' ? 'summerVisitor' : 'winterVisitor';
      if (grantBonusVisitorAfter && !source.passed && source.hand[deckKey].length > 0) {
        state.pendingBonusVisitor = { playerId: source.id, season };
        return state;
      }
      finishTurnOrSeason(state);
    }
    return state;
  }

  if (action.type === 'resolve_visitor_step') {
    const step = state.pendingVisitorStep;
    if (!step || step.playerId !== playerId) {
      throw new Error('ไม่มีขั้นตอนการ์ดผู้มาเยือนที่รออยู่');
    }
    if (step.type === 'landscaper_plant') {
      const placements = Array.isArray(action.placements) ? action.placements.slice(0, step.maxCount || 1) : [];
      if (placements.length > 0) {
        plantVines(state, player, placements);
        addLog(state, `${player.name} ปลูกต้นองุ่น ${placements.length} ใบ (${step.visitorName})`);
      } else {
        addLog(state, `${player.name} ข้ามการปลูกต้นองุ่น (${step.visitorName})`);
      }
    } else if (step.type === 'crusher_make_wine') {
      const recipes = Array.isArray(action.recipes) ? action.recipes.slice(0, step.maxCount || 2) : [];
      if (recipes.length > 0) {
        makeWines(player, recipes);
        addLog(state, `${player.name} ทำไวน์ ${recipes.length} ขวด (${step.visitorName})`);
      } else {
        addLog(state, `${player.name} ข้ามการทำไวน์ (${step.visitorName})`);
      }
    } else {
      throw new Error('ประเภทขั้นตอนการ์ดผู้มาเยือนไม่ถูกต้อง');
    }
    const grantBonusAfter = step.grantBonusVisitorAfter;
    const season = step.season;
    state.pendingVisitorStep = null;
    const deckKey = season === 'summer' ? 'summerVisitor' : 'winterVisitor';
    if (grantBonusAfter && !player.passed && player.hand[deckKey].length > 0) {
      state.pendingBonusVisitor = { playerId: player.id, season };
      return state;
    }
    finishTurnOrSeason(state);
    return state;
  }

  if (action.type === 'play_bonus_visitor') {
    if (!state.pendingBonusVisitor || state.pendingBonusVisitor.playerId !== playerId) {
      throw new Error('ไม่ได้อยู่ในช่วงเล่นการ์ดผู้มาเยือนโบนัส');
    }
    const deckKey = state.pendingBonusVisitor.season === 'summer' ? 'summerVisitor' : 'winterVisitor';
    const card = resolveVisitorCard(state, player, deckKey, action.payload || {}, { bonusPending: false });
    state.pendingBonusVisitor = null;
    addLog(state, formatVisitorLogMessage(player, card, action.payload || {}, 'bonus'));
    if (!state.pendingCaravan && !state.pendingSwindler && !state.pendingQueen && !state.pendingGuestSpeaker && !state.pendingOpponentChoice && !state.pendingVisitorStep) finishTurnOrSeason(state);
    return state;
  }

  if (action.type === 'skip_bonus_visitor') {
    if (!state.pendingBonusVisitor || state.pendingBonusVisitor.playerId !== playerId) {
      throw new Error('ไม่ได้อยู่ในช่วงเล่นการ์ดผู้มาเยือนโบนัส');
    }
    state.pendingBonusVisitor = null;
    finishTurnOrSeason(state);
    return state;
  }

  if (action.type === 'choose_papa') {
    if (state.phase !== 'setup') throw new Error('เลยช่วงเตรียมตัวเล่นแล้ว');
    if (player.papaChosen) throw new Error('คุณเลือกการ์ด Papa ไปแล้ว');
    if (action.choice === 'lira') {
      player.lira += player.papa.choiceLira;
      addLog(state, `${player.name} เลือกรับเงิน +${player.papa.choiceLira} ลีรา`);
    } else if (action.choice === 'structure') {
      const sid = player.papa.choiceStructure;
      player.structures[sid] = true;
      addLog(state, `${player.name} เลือกรับ${STRUCTURES[sid].name}ฟรี`);
    } else {
      throw new Error('ตัวเลือก Papa ไม่ถูกต้อง');
    }
    player.papaChosen = true;
    if (state.players.every((p) => p.papaChosen)) enterSpring(state);
    return state;
  }

  if (action.type === 'choose_wakeup') {
    if (state.phase !== 'spring') throw new Error('ไม่ใช่ฤดูใบไม้ผลิ');
    assertCurrentTurn(state, playerId);
    const row = Number(action.row);
    const entry = WAKE_UP_CHART.find((w) => w.row === row);
    if (!entry) throw new Error('ช่องตื่นนอนไม่ถูกต้อง');
    if (state.wakeUp[row] !== null) throw new Error('ช่องตื่นนอนนี้มีผู้เล่นอื่นเลือกแล้ว');

    state.wakeUp[row] = playerId;
    applyWakeUpBonus(state, player, row, action.visitorType);
    player.passed = true;
    addLog(state, `${player.name} เลือกตื่นนอนแถว ${row} (${entry.bonusText})`);

    if (!advanceTurnToNextUnpassed(state)) enterSummer(state);
    return state;
  }

  if (action.type === 'place_worker') {
    assertCurrentTurn(state, playerId);
    const { actionId, slotIndex = 0, workerType = 'regular', payload = {} } = action;
    const check = canPlaceWorker(state, player, actionId, slotIndex, workerType);
    if (!check.ok) throw new Error(check.error);

    executeWorkerAction(state, player, actionId, check.hasBonus, payload, { placedWorkerType: workerType });

    player.workersAvailable[workerType] -= 1;
    const token = { playerId, workerType };
    if (actionId === 'gain_lira') state.boardSlots.gain_lira.push(token);
    else if (actionId !== 'yoke') {
      if (check.overflow) state.boardSlots[actionId].grandeOverflow.push(token);
      else state.boardSlots[actionId].slots[slotIndex] = token;
    }

    if (state.pendingBonusVisitor || state.pendingCaravan || state.pendingSwindler || state.pendingQueen || state.pendingGuestSpeaker || state.pendingOpponentChoice || state.pendingVisitorStep) return state;
    finishTurnOrSeason(state);
    return state;
  }

  if (action.type === 'pass') {
    if (state.phase !== 'summer' && state.phase !== 'winter') {
      throw new Error('ไม่สามารถผ่านในขั้นตอนนี้ได้');
    }
    if (state.pendingBonusVisitor || state.pendingCaravan || state.pendingSwindler || state.pendingQueen || state.pendingGuestSpeaker || state.pendingOpponentChoice || state.pendingVisitorStep) {
      throw new Error('กรุณาทำรายการการ์ดต่อเนื่องให้เสร็จก่อน');
    }
    assertCurrentTurn(state, playerId);
    player.passed = true;
    addLog(state, `${player.name} ผ่าน${state.phase === 'summer' ? 'ฤดูร้อน' : 'ฤดูหนาว'}`);
    if (!advanceTurnToNextUnpassed(state)) {
      if (state.phase === 'summer') enterAutumn(state);
      else if (state.phase === 'winter') endOfYear(state);
    }
    return state;
  }

  if (action.type === 'draw_autumn') {
    if (state.phase !== 'autumn') throw new Error('ไม่ใช่ฤดูใบไม้ร่วง');
    if (player.autumnDrawsRemaining <= 0) throw new Error('คุณจั่วการ์ดฤดูใบไม้ร่วงครบแล้ว');
    const deckKey = action.deck === 'winterVisitor' ? 'winterVisitor' : 'summerVisitor';
    drawCards(state, player, deckKey, 1);
    player.autumnDrawsRemaining -= 1;
    addLog(state, `${player.name} จั่วผู้มาเยือน${deckKey === 'summerVisitor' ? 'ฤดูร้อน' : 'ฤดูหนาว'}`);
    if (state.players.every((p) => p.autumnDrawsRemaining === 0)) enterWinter(state);
    return state;
  }

  if (action.type === 'discard_cards') {
    if (state.phase !== 'discard') throw new Error('ไม่อยู่ในช่วงทิ้งการ์ดสิ้นปี');
    const total = getHandCount(player);
    const excess = total - 7;
    if (excess <= 0) throw new Error('การ์ดในมือของคุณไม่เกิน 7 ใบ');
    const ids = action.cardIds || [];
    if (ids.length !== excess) throw new Error(`กรุณาเลือกทิ้งการ์ดให้ครบ ${excess} ใบ`);
    discardAnyFromHand(state, player, ids);
    addLog(state, `${player.name} ทิ้งการ์ดส่วนเกิน ${excess} ใบ`);
    if (state.players.every((p) => getHandCount(p) <= 7)) finalizeYear(state);
    return state;
  }

  throw new Error('คำสั่งไม่ถูกต้อง');
}

export function sanitizeStateForPlayer(state, viewerPlayerId) {
  const discardTop = (dk) => {
    const pile = state.discards[dk];
    return pile.length > 0 ? pile[pile.length - 1] : null;
  };
  return {
    year: state.year,
    maxSoloYears: state.maxSoloYears,
    solo: state.solo,
    phase: state.phase,
    firstPlayerIndex: state.firstPlayerIndex,
    turnOrder: state.turnOrder,
    currentTurnIndex: state.currentTurnIndex,
    currentTurnPlayerId: state.turnOrder[state.currentTurnIndex] || null,
    wakeUp: state.wakeUp,
    boardSlots: state.boardSlots,
    pendingBonusVisitor: state.pendingBonusVisitor,
    pendingCaravan: state.pendingCaravan
      ? state.pendingCaravan.playerId === viewerPlayerId
        ? state.pendingCaravan
        : { playerId: state.pendingCaravan.playerId, count: state.pendingCaravan.items?.length || 0 }
      : null,
    pendingSwindler: state.pendingSwindler,
    pendingQueen: state.pendingQueen,
    pendingGuestSpeaker: state.pendingGuestSpeaker,
    pendingOpponentChoice: state.pendingOpponentChoice,
    pendingVisitorStep: state.pendingVisitorStep
      ? state.pendingVisitorStep.playerId === viewerPlayerId
        ? state.pendingVisitorStep
        : {
            type: state.pendingVisitorStep.type,
            playerId: state.pendingVisitorStep.playerId,
            visitorId: state.pendingVisitorStep.visitorId,
            visitorName: state.pendingVisitorStep.visitorName,
            season: state.pendingVisitorStep.season,
          }
      : null,
    familyChronicle: state.familyChronicle || null,
    drawSeq: state.drawSeq || 0,
    recentDraws: state.recentDraws || [],
    deckCounts: {
      vine: state.decks.vine.length,
      order: state.decks.order.length,
      summerVisitor: state.decks.summerVisitor.length,
      winterVisitor: state.decks.winterVisitor.length,
    },
    discardCounts: {
      vine: state.discards.vine.length,
      order: state.discards.order.length,
      summerVisitor: state.discards.summerVisitor.length,
      winterVisitor: state.discards.winterVisitor.length,
    },
    discardTops: {
      vine: discardTop('vine'),
      order: discardTop('order'),
      summerVisitor: discardTop('summerVisitor'),
      winterVisitor: discardTop('winterVisitor'),
    },
    players: state.players.map((p) => {
      const isSelf = p.id === viewerPlayerId;
      return {
        id: p.id,
        name: p.name,
        color: p.color,
        isBot: p.isBot,
        vp: p.vp,
        lira: p.lira,
        residual: p.residual,
        totalWorkers: p.totalWorkers,
        hasGrande: p.hasGrande,
        hasGrayWorker: p.hasGrayWorker,
        workersAvailable: p.workersAvailable,
        workersTrainedThisYear: p.workersTrainedThisYear,
        fields: p.fields,
        structures: p.structures,
        crushPad: p.crushPad,
        cellar: p.cellar,
        mama: p.mama,
        papa: p.papa,
        papaChosen: p.papaChosen,
        autumnDrawsRemaining: p.autumnDrawsRemaining,
        passed: p.passed,
        usedWindmillThisYear: p.usedWindmillThisYear,
        usedTastingRoomThisYear: p.usedTastingRoomThisYear,
        usedYokeThisYear: p.usedYokeThisYear,
        handCount: getHandCount(p),
        handCounts: {
          vine: p.hand.vine.length,
          order: p.hand.order.length,
          summerVisitor: p.hand.summerVisitor.length,
          winterVisitor: p.hand.winterVisitor.length,
        },
        hand: isSelf ? p.hand : null,
      };
    }),
    log: state.log,
    standings: state.standings,
  };
}

// --- Greedy Bot AI ---

function findValidOrderMatch(player) {
  for (const order of player.hand.order) {
    const temp = {
      red: [...player.cellar.red],
      white: [...player.cellar.white],
      blush: [...player.cellar.blush],
      sparkling: [...player.cellar.sparkling],
    };
    const bottles = [];
    let ok = true;
    for (const req of order.wines) {
      let picked = null;
      for (let v = req.minVal; v <= 9; v++) {
        if (temp[req.color][v - 1]) {
          temp[req.color][v - 1] = false;
          picked = { color: req.color, value: v };
          break;
        }
      }
      if (!picked) {
        ok = false;
        break;
      }
      bottles.push(picked);
    }
    if (ok) return { cardId: order.id, bottles };
  }
  return null;
}

function findValidRecipes(player, maxCount) {
  const recipes = [];
  const cap = getCellarMax(player);
  const pad = { red: [...player.crushPad.red], white: [...player.crushPad.white] };
  const cellar = {
    red: [...player.cellar.red],
    white: [...player.cellar.white],
    blush: [...player.cellar.blush],
    sparkling: [...player.cellar.sparkling],
  };

  const needsSparkling = player.hand.order.some((o) => o.wines.some((w) => w.color === 'sparkling'));
  if (needsSparkling && player.structures.large_cellar && recipes.length < maxCount) {
    const redVals = [];
    for (let v = 9; v >= 1 && redVals.length < 2; v--) {
      if (pad.red[v - 1]) redVals.push(v);
    }
    const w = pad.white.findLastIndex(Boolean) + 1;
    if (
      redVals.length === 2 &&
      w > 0 &&
      redVals[0] + redVals[1] + w >= 7 &&
      placeTokenDevalued(cellar.sparkling, redVals[0] + redVals[1] + w, 7, cap) !== null
    ) {
      pad.red[redVals[0] - 1] = false;
      pad.red[redVals[1] - 1] = false;
      pad.white[w - 1] = false;
      recipes.push({
        type: 'sparkling',
        grapes: [
          { color: 'red', value: redVals[0] },
          { color: 'red', value: redVals[1] },
          { color: 'white', value: w },
        ],
      });
    }
  }

  const tryAddBlush = () => {
    if (!(player.structures.medium_cellar || player.structures.large_cellar) || recipes.length >= maxCount) return;
    const r = pad.red.findLastIndex(Boolean) + 1;
    const w = pad.white.findLastIndex(Boolean) + 1;
    if (r > 0 && w > 0 && r + w >= 4 && placeTokenDevalued(cellar.blush, r + w, 4, cap) !== null) {
      pad.red[r - 1] = false;
      pad.white[w - 1] = false;
      recipes.push({ type: 'blush', grapes: [{ color: 'red', value: r }, { color: 'white', value: w }] });
    }
  };

  if (player.hand.order.some((o) => o.wines.some((w) => w.color === 'blush'))) {
    tryAddBlush();
  }

  for (let v = 9; v >= 1 && recipes.length < maxCount; v--) {
    if (pad.red[v - 1] && placeTokenDevalued(cellar.red, v, 1, cap) !== null) {
      pad.red[v - 1] = false;
      recipes.push({ type: 'red', grapes: [{ color: 'red', value: v }] });
    }
  }
  for (let v = 9; v >= 1 && recipes.length < maxCount; v--) {
    if (pad.white[v - 1] && placeTokenDevalued(cellar.white, v, 1, cap) !== null) {
      pad.white[v - 1] = false;
      recipes.push({ type: 'white', grapes: [{ color: 'white', value: v }] });
    }
  }
  tryAddBlush();
  return recipes;
}

function findPlantablePlacements(player, maxCount) {
  const placements = [];
  const totals = player.fields.map((f) => f.vines.reduce((s, v) => s + v.red + v.white, 0));
  for (const card of player.hand.vine) {
    if (placements.length >= maxCount) break;
    if (card.requires.some((r) => !player.structures[r])) continue;
    for (const f of player.fields) {
      if (!f.sold && totals[f.id] + card.red + card.white <= f.maxVal) {
        totals[f.id] += card.red + card.white;
        placements.push({ cardId: card.id, fieldId: f.id });
        break;
      }
    }
  }
  return placements;
}

function pickSlot(state, player, actionId) {
  const slotCount = state.boardSlots[actionId].slots.length;
  const preferredOrder = slotCount >= 2 ? [1, 0, 2] : [0];
  for (const idx of preferredOrder) {
    if (idx < slotCount && state.boardSlots[actionId].slots[idx] === null) {
      const wt = player.workersAvailable.regular > 0
        ? 'regular'
        : player.workersAvailable.gray > 0
          ? 'gray'
          : 'grande';
      return { slotIndex: idx, workerType: wt, hasBonus: slotCount >= 2 && idx === 1 };
    }
  }
  if (player.workersAvailable.grande > 0) {
    return { slotIndex: 'overflow', workerType: 'grande', hasBonus: false };
  }
  return null;
}

export function computeBotAction(state, playerId) {
  const player = getPlayer(state, playerId);

  if (state.pendingSwindler && state.pendingSwindler.pendingOpponentIds.includes(playerId)) {
    const swindler = getPlayer(state, state.pendingSwindler.swindlerId);
    const shouldPay = player.lira >= 4 || (swindler.vp >= 16 && player.lira >= 2);
    return { type: 'respond_swindler', choice: shouldPay ? 'pay' : 'refuse' };
  }

  if (state.pendingQueen && state.pendingQueen.targetPlayerId === playerId) {
    const allVis = [...player.hand.summerVisitor, ...player.hand.winterVisitor];
    if (player.lira >= 4) return { type: 'respond_queen', choice: 'pay' };
    if (allVis.length >= 3) {
      return { type: 'respond_queen', choice: 'visitors', cardIds: allVis.slice(0, 2).map((c) => c.id) };
    }
    if (player.lira >= 3) return { type: 'respond_queen', choice: 'pay' };
    if (allVis.length >= 2) {
      return { type: 'respond_queen', choice: 'visitors', cardIds: allVis.slice(0, 2).map((c) => c.id) };
    }
    return { type: 'respond_queen', choice: 'lose_vp' };
  }

  if (state.pendingGuestSpeaker && state.pendingGuestSpeaker.pendingOpponentIds.includes(playerId)) {
    const speaker = getPlayer(state, state.pendingGuestSpeaker.speakerId);
    const canTrain = player.lira >= 1 && player.totalWorkers + player.workersTrainedThisYear < 5;
    const shouldTrain = canTrain && speaker.vp < 19;
    return { type: 'respond_guest_speaker', choice: shouldTrain ? 'train' : 'skip' };
  }

  if (state.pendingOpponentChoice && state.pendingOpponentChoice.pendingOpponentIds.includes(playerId)) {
    const ch = state.pendingOpponentChoice;
    const source = getPlayer(state, ch.sourcePlayerId);
    switch (ch.type) {
      case 'handyman': {
        if (source.vp < 19) {
          const order = ['trellis', 'irrigation', 'medium_cellar', 'large_cellar', 'windmill', 'cottage', 'tasting_room', 'yoke'];
          const sid = order.find((id) => {
            if (player.structures[id]) return false;
            const def = STRUCTURES[id];
            if (def.requires && !player.structures[def.requires]) return false;
            return player.lira >= Math.max(0, def.cost - (ch.discount ?? 2));
          });
          if (sid) return { type: 'respond_opponent_choice', structureId: sid };
        }
        return { type: 'respond_opponent_choice', skip: true };
      }
      case 'banker': {
        return player.vp > MIN_VP && player.lira < 4
          ? { type: 'respond_opponent_choice', choice: 'accept' }
          : { type: 'respond_opponent_choice', skip: true };
      }
      case 'volunteer_crew': {
        const placements = findPlantablePlacements(player, 1);
        return placements.length
          ? { type: 'respond_opponent_choice', placements }
          : { type: 'respond_opponent_choice', skip: true };
      }
      case 'governor': {
        return { type: 'respond_opponent_choice', cardId: player.hand.summerVisitor[0].id };
      }
      case 'mentor': {
        const recipes = findValidRecipes(player, 2);
        return recipes.length
          ? { type: 'respond_opponent_choice', recipes }
          : { type: 'respond_opponent_choice', skip: true };
      }
      case 'motivator': {
        return canRetrieveGrande(state, player) && source.vp < 19
          ? { type: 'respond_opponent_choice', choice: 'accept' }
          : { type: 'respond_opponent_choice', skip: true };
      }
      default:
        return { type: 'respond_opponent_choice', skip: true };
    }
  }

  if (state.pendingCaravan && state.pendingCaravan.playerId === playerId) {
    const keepIds = state.pendingCaravan.items.slice(0, 2).map((it) => it.card.id);
    return { type: 'choose_caravan', keepIds };
  }

  if (state.pendingVisitorStep && state.pendingVisitorStep.playerId === playerId) {
    const step = state.pendingVisitorStep;
    if (step.type === 'landscaper_plant') {
      const drawnCard = step.drawnCardId ? player.hand.vine.find((c) => c.id === step.drawnCardId) : null;
      let placements = [];
      if (drawnCard && !drawnCard.requires.some((r) => !player.structures[r])) {
        const fit = player.fields.find(
          (f) => !f.sold && f.vines.reduce((s, v) => s + v.red + v.white, 0) + drawnCard.red + drawnCard.white <= f.maxVal
        );
        if (fit) placements = [{ cardId: drawnCard.id, fieldId: fit.id }];
      }
      if (placements.length === 0) {
        placements = findPlantablePlacements(player, step.maxCount || 1);
      }
      return { type: 'resolve_visitor_step', placements };
    }
    if (step.type === 'crusher_make_wine') {
      const recipes = findValidRecipes(player, step.maxCount || 2);
      return { type: 'resolve_visitor_step', recipes };
    }
    return { type: 'resolve_visitor_step' };
  }

  if (state.pendingBonusVisitor && state.pendingBonusVisitor.playerId === playerId) {
    return { type: 'skip_bonus_visitor' };
  }

  if (
    state.pendingSwindler ||
    state.pendingQueen ||
    state.pendingGuestSpeaker ||
    state.pendingOpponentChoice ||
    state.pendingCaravan ||
    state.pendingVisitorStep ||
    state.pendingBonusVisitor
  ) {
    return null;
  }

  if (state.phase === 'setup' && !player.papaChosen) {
    const structId = player.papa?.choiceStructure;
    const preferStruct =
      structId &&
      !player.structures[structId] &&
      (player.papa.choiceLira <= 3 || ['cottage', 'trellis', 'irrigation', 'medium_cellar', 'windmill'].includes(structId));
    return { type: 'choose_papa', choice: preferStruct ? 'structure' : 'lira' };
  }

  if (state.phase === 'autumn' && player.autumnDrawsRemaining > 0) {
    return {
      type: 'draw_autumn',
      deck: player.hand.summerVisitor.length <= player.hand.winterVisitor.length
        ? 'summerVisitor'
        : 'winterVisitor',
    };
  }

  if (state.phase === 'discard' && getHandCount(player) > 7) {
    const excess = getHandCount(player) - 7;
    const allIds = [
      ...player.hand.summerVisitor.map((c) => c.id),
      ...player.hand.winterVisitor.map((c) => c.id),
      ...player.hand.vine.map((c) => c.id),
      ...player.hand.order.map((c) => c.id),
    ];
    return { type: 'discard_cards', cardIds: allIds.slice(0, excess) };
  }

  const active = getCurrentPlayer(state);
  if (!active || active.id !== playerId) return null;

  if (state.phase === 'spring') {
    const prefs = [];
    if (player.totalWorkers < 4) prefs.push(7);
    if (player.hand.vine.length === 0) prefs.push(2);
    if (player.hand.order.length === 0) prefs.push(3);
    if (player.lira < 4) prefs.push(4);
    for (const row of [...prefs, 2, 3, 4, 6, 5, 1, 7]) {
      if (state.wakeUp[row] === null) {
        const visitorType =
          player.hand.summerVisitor.length < player.hand.winterVisitor.length ? 'summer' : 'winter';
        return { type: 'choose_wakeup', row, visitorType };
      }
    }
  }

  if (state.phase === 'summer') {
    if (getAvailableWorkersTotal(player) === 0) return { type: 'pass' };

    const plantSlot = pickSlot(state, player, 'plant');
    if (plantSlot) {
      const placements = findPlantablePlacements(player, plantSlot.hasBonus ? 2 : 1);
      if (placements.length > 0) {
        return {
          type: 'place_worker',
          actionId: 'plant',
          slotIndex: plantSlot.slotIndex,
          workerType: plantSlot.workerType,
          payload: { placements },
        };
      }
    }

    const buildSlot = pickSlot(state, player, 'build');
    if (buildSlot) {
      const discount = buildSlot.hasBonus ? 1 : 0;
      const order = ['trellis', 'irrigation', 'medium_cellar', 'large_cellar', 'windmill', 'cottage', 'tasting_room', 'yoke'];
      const sid = order.find((id) => {
        if (player.structures[id]) return false;
        const def = STRUCTURES[id];
        if (def.requires && !player.structures[def.requires]) return false;
        return player.lira >= Math.max(0, def.cost - discount);
      });
      if (sid) {
        return {
          type: 'place_worker',
          actionId: 'build',
          slotIndex: buildSlot.slotIndex,
          workerType: buildSlot.workerType,
          payload: { structureId: sid },
        };
      }
    }

    if (player.hand.vine.length < 2) {
      const drawSlot = pickSlot(state, player, 'draw_vine');
      if (drawSlot) {
        return {
          type: 'place_worker',
          actionId: 'draw_vine',
          slotIndex: drawSlot.slotIndex,
          workerType: drawSlot.workerType,
          payload: {},
        };
      }
    }

    if (getAvailableWorkersTotal(player) >= 2) {
      const tourSlot = pickSlot(state, player, 'tour');
      if (tourSlot) {
        return {
          type: 'place_worker',
          actionId: 'tour',
          slotIndex: tourSlot.slotIndex,
          workerType: tourSlot.workerType,
          payload: {},
        };
      }
    }
    return { type: 'pass' };
  }

  if (state.phase === 'winter') {
    if (getAvailableWorkersTotal(player) === 0) return { type: 'pass' };

    const orderMatch = findValidOrderMatch(player);
    if (orderMatch) {
      const slot = pickSlot(state, player, 'fill_order');
      if (slot) {
        return {
          type: 'place_worker',
          actionId: 'fill_order',
          slotIndex: slot.slotIndex,
          workerType: slot.workerType,
          payload: orderMatch,
        };
      }
    }

    const wineSlot = pickSlot(state, player, 'make_wine');
    if (wineSlot) {
      const recipes = findValidRecipes(player, wineSlot.hasBonus ? 3 : 2);
      if (recipes.length > 0) {
        return {
          type: 'place_worker',
          actionId: 'make_wine',
          slotIndex: wineSlot.slotIndex,
          workerType: wineSlot.workerType,
          payload: { recipes },
        };
      }
    }

    const harvestable = player.fields.filter((f) => !f.sold && !f.harvestedThisYear && f.vines.length > 0);
    if (harvestable.length > 0) {
      const slot = pickSlot(state, player, 'harvest');
      if (slot) {
        const ids = harvestable.slice(0, slot.hasBonus ? 2 : 1).map((f) => f.id);
        return {
          type: 'place_worker',
          actionId: 'harvest',
          slotIndex: slot.slotIndex,
          workerType: slot.workerType,
          payload: { fieldIds: ids },
        };
      }
    }

    if (player.totalWorkers + player.workersTrainedThisYear < 4) {
      const slot = pickSlot(state, player, 'train_worker');
      if (slot && player.lira >= (slot.hasBonus ? 3 : 4)) {
        return {
          type: 'place_worker',
          actionId: 'train_worker',
          slotIndex: slot.slotIndex,
          workerType: slot.workerType,
          payload: {},
        };
      }
    }

    if (player.hand.order.length < 3) {
      const slot = pickSlot(state, player, 'draw_order');
      if (slot) {
        return {
          type: 'place_worker',
          actionId: 'draw_order',
          slotIndex: slot.slotIndex,
          workerType: slot.workerType,
          payload: {},
        };
      }
    }

    const wt = player.workersAvailable.regular > 0
      ? 'regular'
      : player.workersAvailable.gray > 0
        ? 'gray'
        : 'grande';
    return { type: 'place_worker', actionId: 'gain_lira', slotIndex: 0, workerType: wt, payload: {} };
  }

  return null;
}
