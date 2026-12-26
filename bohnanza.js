import { randomInt } from 'node:crypto';
import {
  STANDARD_BOT_DIFFICULTIES,
  STANDARD_BOT_DIFFICULTY_ORDER,
  normalizeBotDifficulty,
  pushCappedLog,
  shuffle,
} from './engine-utils.js';

export const BH_BOT_DIFFICULTIES = STANDARD_BOT_DIFFICULTIES;
export const BH_BOT_DIFFICULTY_ORDER = STANDARD_BOT_DIFFICULTY_ORDER;
export const normalizeBohnanzaBotDifficulty = normalizeBotDifficulty;

export const BH_BEAN_ORDER = [
  'blue',
  'chili',
  'stink',
  'green',
  'soy',
  'blackeyed',
  'red',
  'garden',
];

export const BH_BEANS = {
  blue: {
    id: 'blue',
    name: 'Blue Bean',
    nameTh: 'ถั่วฟ้า',
    nameZh: '蓝豆',
    icon: '🫐',
    copies: 20,
    color: '#2563eb',
    bg: '#dbeafe',
    text: '#1e3a8a',
    meter: { 4: 1, 6: 2, 8: 3, 10: 4 },
  },
  chili: {
    id: 'chili',
    name: 'Chili Bean',
    nameTh: 'ถั่วพริก',
    nameZh: '红椒豆',
    icon: '🌶️',
    copies: 18,
    color: '#dc2626',
    bg: '#fee2e2',
    text: '#991b1b',
    meter: { 3: 1, 6: 2, 8: 3, 9: 4 },
  },
  stink: {
    id: 'stink',
    name: 'Stink Bean',
    nameTh: 'ถั่วเหม็น',
    nameZh: '臭豆',
    icon: '🤢',
    copies: 16,
    color: '#65a30d',
    bg: '#ecfccb',
    text: '#365314',
    meter: { 3: 1, 5: 2, 7: 3, 8: 4 },
  },
  green: {
    id: 'green',
    name: 'Green Bean',
    nameTh: 'ถั่วเขียว',
    nameZh: '绿豆',
    icon: '🫛',
    copies: 14,
    color: '#16a34a',
    bg: '#dcfce7',
    text: '#14532d',
    meter: { 3: 1, 5: 2, 6: 3, 7: 4 },
  },
  soy: {
    id: 'soy',
    name: 'Soy Bean',
    nameTh: 'ถั่วเหลือง',
    nameZh: '大豆',
    icon: '🫘',
    copies: 12,
    color: '#ca8a04',
    bg: '#fef9c3',
    text: '#713f12',
    meter: { 2: 1, 4: 2, 6: 3, 7: 4 },
  },
  blackeyed: {
    id: 'blackeyed',
    name: 'Black-Eyed',
    nameTh: 'ถั่วตาดำ',
    nameZh: '黑眼豆',
    icon: '👁️',
    copies: 10,
    color: '#7c3aed',
    bg: '#ede9fe',
    text: '#4c1d95',
    meter: { 2: 1, 4: 2, 5: 3, 6: 4 },
  },
  red: {
    id: 'red',
    name: 'Red Bean',
    nameTh: 'ถั่วแดง',
    nameZh: '红豆',
    icon: '🍒',
    copies: 8,
    color: '#b91c1c',
    bg: '#ffe4e6',
    text: '#881337',
    meter: { 2: 1, 3: 2, 4: 3, 5: 4 },
  },
  garden: {
    id: 'garden',
    name: 'Garden Bean',
    nameTh: 'ถั่วสวน',
    nameZh: '花园豆',
    icon: '🌻',
    copies: 6,
    color: '#0891b2',
    bg: '#cffafe',
    text: '#164e63',
    meter: { 2: 2, 3: 3 },
  },
};

export function getBeanPayout(beanType, count) {
  const meta = BH_BEANS[beanType];
  if (!meta || count <= 0) return 0;
  let coins = 0;
  for (const [reqStr, val] of Object.entries(meta.meter)) {
    if (count >= Number(reqStr) && val > coins) coins = val;
  }
  return coins;
}

export function canHarvestField(player, fieldIdx) {
  const field = player?.fields?.[fieldIdx];
  if (!field || field.count <= 0) return false;
  if (field.count === 1) {
    // Authentic Bean Protection Rule: cannot harvest a 1-bean field if another field has >= 2 beans
    const hasBiggerField = player.fields.some((f, idx) => idx !== fieldIdx && f.count >= 2);
    if (hasBiggerField) return false;
  }
  return true;
}

function addLog(game, text, kind = 'info') {
  pushCappedLog(game.log, {
    id: `bh-log-${++game.logSeq}`,
    turn: game.turnNumber,
    text,
    kind,
  }, 140);
}

function buildBeanDeck() {
  const cards = [];
  let seq = 1;
  for (const bt of BH_BEAN_ORDER) {
    const meta = BH_BEANS[bt];
    for (let i = 0; i < meta.copies; i += 1) {
      cards.push({ id: `b${seq++}`, type: bt });
    }
  }
  return shuffle(cards);
}

function harvestFieldInternal(game, player, fieldIdx, silent = false) {
  const field = player.fields[fieldIdx];
  if (!field || field.count <= 0) return 0;
  const bt = field.beanType;
  const cnt = field.count;
  const coins = getBeanPayout(bt, cnt);
  const meta = BH_BEANS[bt];
  player.coins += coins;
  // Return (cnt - coins) bean cards to discard pile; coins stay as gold!
  const toDiscard = Math.max(0, cnt - coins);
  for (let i = 0; i < toDiscard; i += 1) {
    game.discard.push({ id: `d-${game.turnNumber}-${randomInt(1e9)}`, type: bt });
  }
  field.beanType = null;
  field.count = 0;
  if (!silent) {
    addLog(game, `🌾 ${player.name} เก็บเกี่ยว ${meta.icon}${meta.nameTh} ${cnt} ต้น → รับ +${coins} 🪙`, coins > 0 ? 'victory' : 'warn');
  }
  return coins;
}

function finalizeBohnanzaGame(game, reason) {
  addLog(game, `🏁 ${reason} — เก็บเกี่ยวแปลงถั่วทั้งหมดของทุกคนเป็นครั้งสุดท้าย!`, 'round');
  for (const p of game.players) {
    for (let i = 0; i < p.fields.length; i += 1) {
      if (p.fields[i].count > 0) harvestFieldInternal(game, p, i, false);
    }
  }
  const standings = game.players
    .map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      coins: p.coins,
      handCount: p.hand.length,
    }))
    .sort((a, b) => b.coins - a.coins || b.handCount - a.handCount);
  const topCoins = standings[0].coins;
  const topHand = Math.max(...standings.filter((s) => s.coins === topCoins).map((s) => s.handCount));
  game.winnerIds = standings.filter((s) => s.coins === topCoins && s.handCount === topHand).map((s) => s.id);
  game.finalStandings = standings;
  game.pendingTrades = [];
  game.market = [];
  game.phase = 'gameover';
  const winNames = standings.filter((s) => game.winnerIds.includes(s.id)).map((s) => s.name).join(', ');
  addLog(game, `🏆 จบเกม Bohnanza! ${winNames} สะสมเหรียญทองได้มากที่สุด ${topCoins} 🪙 คว้าแชมป์ไร่ถั่ว!`, 'victory');
}

function drawOneBean(game) {
  if (game.phase === 'gameover') return null;
  if (game.deck.length === 0) {
    game.deckPasses += 1;
    if (game.deckPasses >= game.maxDeckPasses) {
      finalizeBohnanzaGame(game, `กองจั่วหมดครบ ${game.maxDeckPasses} รอบแล้ว`);
      return null;
    }
    if (game.discard.length === 0) {
      finalizeBohnanzaGame(game, 'กองจั่วและกองทิ้งว่างเปล่า');
      return null;
    }
    game.deck = shuffle(game.discard);
    game.discard = [];
    addLog(game, `🔄 สับกองทิ้งกลับเป็นกองจั่วใหม่ (รอบกองที่ ${game.deckPasses + 1}/${game.maxDeckPasses})`, 'round');
  }
  return game.deck.pop();
}

function enterTradeDonatePhase(game) {
  game.phase = 'trade_donate';
  game.market = [];
  game.pendingTrades = [];
  game.botTradeAttemptsThisTurn = {};
  for (let i = 0; i < 2; i += 1) {
    const c = drawOneBean(game);
    if (!c) return; // Game ended due to deck exhaustion
    game.market.push(c);
  }
  const active = game.players[game.currentTurnIndex];
  const mText = game.market.map((c) => `${BH_BEANS[c.type].icon}${BH_BEANS[c.type].nameTh}`).join(' + ');
  addLog(game, `🛒 ${active.name} เปิดตลาด 2 ใบ: [${mText}] — เจรจาแลกหรือแจกฟรีได้เลย!`, 'round');
}

function completeTurnDrawAndAdvance(game) {
  const active = game.players[game.currentTurnIndex];
  for (let i = 0; i < 3; i += 1) {
    const c = drawOneBean(game);
    if (!c) return; // Game ended
    active.hand.push(c); // Always push to BACK of hand!
  }
  addLog(game, `📥 ${active.name} จั่วไพ่ 3 ใบเข้าท้ายมือ`, 'info');
  game.currentTurnIndex = (game.currentTurnIndex + 1) % game.players.length;
  game.turnNumber += 1;
  game.plantedFromHandCount = 0;
  game.pendingTrades = [];
  game.market = [];

  const next = game.players[game.currentTurnIndex];
  if (next.hand.length === 0) {
    addLog(game, `⏭️ ${next.name} ไม่มีไพ่ในมือ ข้ามไปเปิดตลาด 2 ใบทันที`, 'info');
    enterTradeDonatePhase(game);
  } else {
    game.phase = 'plant_hand';
    addLog(game, `🌱 ตาของ ${next.name} — ต้องปลูกใบบนสุด (${BH_BEANS[next.hand[0].type].icon}${BH_BEANS[next.hand[0].type].nameTh})`, 'round');
  }
}

function cancelTradesInvolvingCardOrPlayer(game, playerId = null) {
  if (playerId) {
    game.pendingTrades = game.pendingTrades.filter((tr) => tr.fromId !== playerId && tr.toId !== playerId);
  } else {
    game.pendingTrades = [];
  }
}

export function createBohnanzaGame(lobbyPlayers, options = {}) {
  if (lobbyPlayers.length < 2 || lobbyPlayers.length > 5) {
    throw new Error('Bohnanza รองรับผู้เล่น 2–5 คน');
  }
  const botDifficulty = normalizeBohnanzaBotDifficulty(options.botDifficulty, 'hard');
  const deck = buildBeanDeck();
  const startingFields = lobbyPlayers.length === 3 ? 3 : 2;
  const maxDeckPasses = lobbyPlayers.length === 2 ? 2 : 3;

  const players = lobbyPlayers.map((lp) => {
    const hand = [];
    for (let i = 0; i < 5; i += 1) hand.push(deck.pop());
    const fields = [];
    for (let i = 0; i < startingFields; i += 1) fields.push({ beanType: null, count: 0 });
    return {
      id: lp.id,
      name: lp.name,
      color: lp.color,
      isBot: Boolean(lp.isBot),
      coins: 0,
      fields,
      hand, // hand[0] is front (must plant first)
      plantingQueue: [],
      hasThirdField: startingFields === 3,
    };
  });

  const game = {
    gameType: 'bohnanza',
    botDifficulty,
    phase: 'plant_hand',
    turnNumber: 1,
    currentTurnIndex: 0,
    deck,
    discard: [],
    deckPasses: 0,
    maxDeckPasses,
    market: [],
    plantedFromHandCount: 0,
    pendingTrades: [],
    tradeSeq: 0,
    botTradeAttemptsThisTurn: {},
    winnerIds: [],
    finalStandings: [],
    players,
    log: [],
    logSeq: 0,
  };

  addLog(
    game,
    `🫘 เปิดไร่ Bohnanza (${players.length} คน, ${startingFields} แปลงเริ่มต้น, กองหมด ${maxDeckPasses} รอบจบ) — ${players[0].name} เริ่มก่อน!`,
    'round'
  );
  return game;
}

export function getBohnanzaCurrentPlayer(game) {
  if (!game || game.phase === 'gameover') return null;
  if (game.phase === 'plant_traded') {
    return game.players.find((p) => p.plantingQueue.length > 0) || null;
  }
  if (game.phase === 'trade_donate') {
    const pendingTo = game.pendingTrades.find((tr) => tr.status === 'pending')?.toId;
    if (pendingTo) return game.players.find((p) => p.id === pendingTo) || null;
  }
  return game.players[game.currentTurnIndex] || null;
}

function plantCardIntoField(game, player, card, fieldIdx) {
  const field = player.fields[fieldIdx];
  if (!field) throw new Error('หมายเลขแปลงไม่ถูกต้อง');
  if (field.count > 0 && field.beanType !== card.type) {
    throw new Error(`แปลงนี้ปลูก${BH_BEANS[field.beanType].nameTh}อยู่ (เก็บเกี่ยวก่อนปลูกพันธุ์ใหม่!)`);
  }
  field.beanType = card.type;
  field.count += 1;
}

export function applyBohnanzaAction(game, playerId, action) {
  if (!game) throw new Error('ไม่พบเกม Bohnanza');
  if (game.phase === 'gameover') throw new Error('เกมจบแล้ว');
  const player = game.players.find((p) => p.id === playerId);
  if (!player) throw new Error('ไม่พบผู้เล่นนี้ในห้อง');
  const active = game.players[game.currentTurnIndex];
  const t = action?.type;

  // Anytime actions: buy 3rd field & harvest own field
  if (t === 'buy_third_field') {
    if (player.fields.length >= 3) throw new Error('คุณมีแปลงปลูกครบ 3 แปลงแล้ว');
    if (player.coins < 3) throw new Error('ต้องใช้ 3 เหรียญทองในการซื้อแปลงที่ 3');
    player.coins -= 3;
    player.fields.push({ beanType: null, count: 0 });
    player.hasThirdField = true;
    addLog(game, `➕ ${player.name} จ่าย 3 🪙 ซื้อแปลงปลูกที่ 3 สำเร็จ!`, 'victory');
    return game;
  }

  if (t === 'harvest_field') {
    const fieldIdx = Number(action.fieldIdx);
    const field = player.fields[fieldIdx];
    if (!field || field.count <= 0) throw new Error('แปลงนี้ว่างอยู่');
    if (!canHarvestField(player, fieldIdx)) {
      throw new Error('กฎคุ้มครองต้นถั่ว (Bean Protection): ห้ามเก็บเกี่ยวแปลงที่มี 1 ต้น หากมีแปลงอื่นที่ปลูกตั้งแต่ 2 ต้นขึ้นไป!');
    }
    harvestFieldInternal(game, player, fieldIdx, false);
    return game;
  }

  if (game.phase === 'plant_hand') {
    if (playerId !== active.id) throw new Error('ยังไม่ถึงตาของคุณ');
    if (t === 'plant_from_hand') {
      if (game.plantedFromHandCount >= 2) throw new Error('ปลูกไพ่จากมือครบ 2 ใบแล้ว');
      if (player.hand.length === 0) throw new Error('ไม่มีไพ่ในมือแล้ว');
      const fieldIdx = Number(action.fieldIdx);
      const card = player.hand[0];
      plantCardIntoField(game, player, card, fieldIdx);
      player.hand.shift();
      game.plantedFromHandCount += 1;
      addLog(game, `🌱 ${player.name} ปลูก ${BH_BEANS[card.type].icon}${BH_BEANS[card.type].nameTh} ลงแปลง ${fieldIdx + 1}`, 'info');
      if (game.plantedFromHandCount >= 2 || player.hand.length === 0) {
        enterTradeDonatePhase(game);
      }
      return game;
    }
    if (t === 'finish_planting') {
      if (game.plantedFromHandCount < 1 && player.hand.length > 0) {
        throw new Error('ต้องปลูกไพ่ใบบนสุดจากมืออย่างน้อย 1 ใบก่อน!');
      }
      enterTradeDonatePhase(game);
      return game;
    }
    throw new Error('อยู่ในช่วงปลูกไพ่จากมือ (Phase 1)');
  }

  if (game.phase === 'trade_donate') {
    if (t === 'propose_trade') {
      const toId = action.toId;
      const partner = game.players.find((p) => p.id === toId);
      if (!partner || partner.id === playerId) throw new Error('คู่เจรจาไม่ถูกต้อง');
      // Authentic rule: one party MUST be the active player
      if (playerId !== active.id && toId !== active.id) {
        throw new Error('การแลกเปลี่ยนต้องเกี่ยวข้องกับเจ้าของตาปัจจุบันเท่านั้น');
      }
      if (game.pendingTrades.some((tr) => tr.status === 'pending' && tr.fromId === playerId)) {
        throw new Error('คุณมีข้อเสนอที่รอคำตอบอยู่แล้ว');
      }

      const giveMarketIdx = [...new Set((action.giveMarketIndices || []).map(Number))];
      const giveHandIdx = [...new Set((action.giveHandIndices || []).map(Number))];
      const wantMarketIdx = [...new Set((action.wantMarketIndices || []).map(Number))];
      const wantHandIdx = [...new Set((action.wantHandIndices || []).map(Number))];

      // Validate ownership
      if (giveMarketIdx.length && playerId !== active.id) throw new Error('เฉพาะเจ้าของตาเท่านั้นที่เสนอการ์ดจากตลาดกลางได้');
      if (wantMarketIdx.length && toId !== active.id) throw new Error('ขอการ์ดจากตลาดกลางได้เฉพาะจากเจ้าของตาเท่านั้น');
      for (const i of giveMarketIdx) if (!game.market[i]) throw new Error('ไม่พบการ์ดตลาดกลางที่เลือก');
      for (const i of wantMarketIdx) if (!game.market[i]) throw new Error('ไม่พบการ์ดตลาดกลางที่ขอ');
      for (const i of giveHandIdx) if (!player.hand[i]) throw new Error('ไม่พบการ์ดในมือที่เลือก');
      for (const i of wantHandIdx) if (!partner.hand[i]) throw new Error('ไม่พบการ์ดในมือคู่เจรจาที่ขอ');

      const total = giveMarketIdx.length + giveHandIdx.length + wantMarketIdx.length + wantHandIdx.length;
      if (total === 0) throw new Error('กรุณาเลือกอย่างน้อย 1 ใบ (แลกเปลี่ยนหรือให้ฟรีก็ได้)');

      const trade = {
        id: `btr-${++game.tradeSeq}`,
        fromId: playerId,
        toId,
        giveMarketCardIds: giveMarketIdx.map((i) => game.market[i].id),
        giveHandCardIds: giveHandIdx.map((i) => player.hand[i].id),
        wantMarketCardIds: wantMarketIdx.map((i) => game.market[i].id),
        wantHandCardIds: wantHandIdx.map((i) => partner.hand[i].id),
        givePreview: [
          ...giveMarketIdx.map((i) => game.market[i].type),
          ...giveHandIdx.map((i) => player.hand[i].type),
        ],
        wantPreview: [
          ...wantMarketIdx.map((i) => game.market[i].type),
          ...wantHandIdx.map((i) => partner.hand[i].type),
        ],
        status: 'pending',
      };
      game.pendingTrades.push(trade);
      const isGift = trade.wantPreview.length === 0;
      addLog(
        game,
        `${isGift ? '🎁' : '🤝'} ${player.name} ${isGift ? 'ขอให้ฟรี' : 'เสนอแลก'}กับ ${partner.name}: [${trade.givePreview.map((x) => BH_BEANS[x].icon).join('') || '-'}] ⇄ [${trade.wantPreview.map((x) => BH_BEANS[x].icon).join('') || 'ฟรี'}]`,
        'warn'
      );
      return game;
    }

    if (t === 'respond_trade') {
      const idx = game.pendingTrades.findIndex((tr) => tr.id === action.tradeId && tr.status === 'pending');
      if (idx < 0) throw new Error('ไม่พบข้อเสนอนี้');
      const tr = game.pendingTrades[idx];
      if (tr.toId !== playerId) throw new Error('ข้อเสนอนี้ไม่ได้ส่งถึงคุณ');
      const sender = game.players.find((p) => p.id === tr.fromId);
      game.pendingTrades.splice(idx, 1);

      if (!action.accept) {
        addLog(game, `✖️ ${player.name} ปฏิเสธข้อเสนอของ ${sender?.name || '?'}`, 'info');
        return game;
      }

      // Extract cards atomically into recipients' plantingQueues (NEVER back into hand!)
      const pullByIds = (arr, ids) => {
        const out = [];
        for (const id of ids) {
          const ci = arr.findIndex((c) => c.id === id);
          if (ci < 0) throw new Error('การ์ดบางใบถูกใช้หรือแลกไปแล้ว');
          out.push(arr.splice(ci, 1)[0]);
        }
        return out;
      };

      // Validate presence before mutating
      const allIdsPresent =
        tr.giveMarketCardIds.every((id) => game.market.some((c) => c.id === id)) &&
        tr.wantMarketCardIds.every((id) => game.market.some((c) => c.id === id)) &&
        tr.giveHandCardIds.every((id) => sender.hand.some((c) => c.id === id)) &&
        tr.wantHandCardIds.every((id) => player.hand.some((c) => c.id === id));
      if (!allIdsPresent) throw new Error('เงื่อนไขข้อเสนอเปลี่ยนไปแล้ว');

      const toPartner = [
        ...pullByIds(game.market, tr.giveMarketCardIds),
        ...pullByIds(sender.hand, tr.giveHandCardIds),
      ];
      const toSender = [
        ...pullByIds(game.market, tr.wantMarketCardIds),
        ...pullByIds(player.hand, tr.wantHandCardIds),
      ];
      player.plantingQueue.push(...toPartner);
      sender.plantingQueue.push(...toSender);
      // Clear conflicting pending trades
      game.pendingTrades = [];

      addLog(
        game,
        `✅ ดีลสำเร็จ! ${sender.name} ⇄ ${player.name} (${toPartner.map((c) => BH_BEANS[c.type].icon).join('') || '-'} ⇄ ${toSender.map((c) => BH_BEANS[c.type].icon).join('') || 'ฟรี'}) — เข้าคิวปลูกทันที!`,
        'victory'
      );
      return game;
    }

    if (t === 'cancel_trade') {
      const idx = game.pendingTrades.findIndex((tr) => tr.id === action.tradeId && tr.status === 'pending');
      if (idx < 0) throw new Error('ไม่พบข้อเสนอที่จะยกเลิก');
      if (game.pendingTrades[idx].fromId !== playerId) throw new Error('ยกเลิกได้เฉพาะข้อเสนอของคุณเอง');
      game.pendingTrades.splice(idx, 1);
      addLog(game, `↩️ ${player.name} ยกเลิกข้อเสนอ`, 'info');
      return game;
    }

    if (t === 'end_trading') {
      if (playerId !== active.id) throw new Error('เฉพาะเจ้าของตาเท่านั้นที่จบช่วงเจรจาได้');
      cancelTradesInvolvingCardOrPlayer(game);
      if (game.market.length > 0) {
        active.plantingQueue.push(...game.market);
        game.market = [];
      }
      if (game.players.some((p) => p.plantingQueue.length > 0)) {
        game.phase = 'plant_traded';
        addLog(game, '🌿 เข้าช่วงปลูกถั่วที่แลก/ได้รับทั้งหมด (Phase 3)', 'round');
      } else {
        completeTurnDrawAndAdvance(game);
      }
      return game;
    }

    throw new Error('อยู่ในช่วงเปิดตลาด & เจรจา (Phase 2)');
  }

  if (game.phase === 'plant_traded') {
    if (t !== 'plant_queued') throw new Error('กรุณาปลูกถั่วในคิวของคุณให้ครบ');
    const qIdx = Number(action.queueIdx ?? 0);
    const fieldIdx = Number(action.fieldIdx);
    const card = player.plantingQueue[qIdx];
    if (!card) throw new Error('ไม่พบถั่วใบนี้ในคิวปลูก');
    plantCardIntoField(game, player, card, fieldIdx);
    player.plantingQueue.splice(qIdx, 1);
    addLog(game, `🌿 ${player.name} ปลูกถั่วจากคิว (${BH_BEANS[card.type].icon}${BH_BEANS[card.type].nameTh}) ลงแปลง ${fieldIdx + 1}`, 'info');

    if (game.players.every((p) => p.plantingQueue.length === 0)) {
      completeTurnDrawAndAdvance(game);
    }
    return game;
  }

  throw new Error(`ไม่รู้จักคำสั่ง ${t}`);
}

export function sanitizeBohnanzaStateForPlayer(game, viewerId) {
  const isOver = game.phase === 'gameover';
  const activeId = game.players[game.currentTurnIndex]?.id || null;
  const players = game.players.map((p) => {
    const isSelf = p.id === viewerId;
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      isBot: p.isBot,
      coins: p.coins,
      fields: p.fields.map((f, idx) => ({
        idx,
        beanType: f.beanType,
        count: f.count,
        currentPayout: getBeanPayout(f.beanType, f.count),
        canHarvest: canHarvestField(p, idx),
      })),
      hasThirdField: p.hasThirdField,
      hand: isSelf || isOver ? p.hand.map((c) => ({ ...c })) : [],
      handCount: p.hand.length,
      plantingQueue: p.plantingQueue.map((c) => ({ ...c })), // public: traded/market beans
    };
  });

  // Only reveal hand-card IDs in trades to participants, show bean type preview
  const pendingTrades = game.pendingTrades.map((tr) => ({
    id: tr.id,
    fromId: tr.fromId,
    toId: tr.toId,
    givePreview: [...tr.givePreview],
    wantPreview: [...tr.wantPreview],
    status: tr.status,
  }));

  return {
    gameType: 'bohnanza',
    botDifficulty: game.botDifficulty,
    phase: game.phase,
    turnNumber: game.turnNumber,
    currentTurnIndex: game.currentTurnIndex,
    activePlayerId: activeId,
    deckCount: game.deck.length,
    discardCount: game.discard.length,
    deckPasses: game.deckPasses,
    maxDeckPasses: game.maxDeckPasses,
    plantedFromHandCount: game.plantedFromHandCount,
    market: game.market.map((c) => ({ ...c })),
    pendingTrades,
    winnerIds: [...game.winnerIds],
    finalStandings: game.finalStandings,
    players,
    log: game.log.slice(0, 70),
  };
}

function chooseFieldOrHarvestAction(game, bot, beanType) {
  // 1. Exact matching field
  const matchIdx = bot.fields.findIndex((f) => f.beanType === beanType);
  if (matchIdx >= 0) return { kind: 'plant', fieldIdx: matchIdx };

  // 2. Empty field
  const emptyIdx = bot.fields.findIndex((f) => f.count === 0);
  if (emptyIdx >= 0) return { kind: 'plant', fieldIdx: emptyIdx };

  // 3. Consider buying 3rd field if affordable and early/mid
  if (bot.fields.length < 3 && bot.coins >= 3 && game.deckPasses < game.maxDeckPasses - 1) {
    return { kind: 'buy_third_field' };
  }

  // 4. Must harvest a legal field (respecting Bean Protection!)
  const legal = bot.fields
    .map((f, idx) => ({ idx, f, payout: getBeanPayout(f.beanType, f.count), ok: canHarvestField(bot, idx) }))
    .filter((x) => x.ok);
  legal.sort((a, b) => b.payout - a.payout || a.f.count - b.f.count);
  return { kind: 'harvest', fieldIdx: legal[0].idx };
}

export function computeBohnanzaBotAction(game, botId) {
  if (!game || game.phase === 'gameover') return null;
  const bot = game.players.find((p) => p.id === botId);
  if (!bot) return null;
  const active = game.players[game.currentTurnIndex];

  if (game.phase === 'plant_hand' && botId === active.id) {
    if (bot.hand.length === 0) return { type: 'finish_planting' };
    const top = bot.hand[0];
    // Optional 2nd plant: only if matches existing field or empty field
    if (game.plantedFromHandCount === 1) {
      const fits = bot.fields.some((f) => f.beanType === top.type || f.count === 0);
      if (!fits) return { type: 'finish_planting' };
    }
    const move = chooseFieldOrHarvestAction(game, bot, top.type);
    if (move.kind === 'buy_third_field') return { type: 'buy_third_field' };
    if (move.kind === 'harvest') return { type: 'harvest_field', fieldIdx: move.fieldIdx };
    return { type: 'plant_from_hand', fieldIdx: move.fieldIdx };
  }

  if (game.phase === 'trade_donate') {
    // 1. Answer incoming trade offers
    const incoming = game.pendingTrades.find((tr) => tr.status === 'pending' && tr.toId === botId);
    if (incoming) {
      const wantsGood = incoming.givePreview.some((bt) => bot.fields.some((f) => f.beanType === bt || f.count === 0));
      const isGift = incoming.wantPreview.length === 0;
      const accept = isGift ? wantsGood : wantsGood && incoming.givePreview.length >= incoming.wantPreview.length;
      return { type: 'respond_trade', tradeId: incoming.id, accept };
    }

    // Wait if outgoing offer pending
    if (game.pendingTrades.some((tr) => tr.status === 'pending' && tr.fromId === botId)) return null;

    // 2. Active bot tries at most 1 smart trade/gift of unwanted market card
    if (botId === active.id) {
      const tried = game.botTradeAttemptsThisTurn[botId] || 0;
      if (tried < 1 && game.market.length > 0) {
        const unwantedIdx = game.market.findIndex((c) => !bot.fields.some((f) => f.beanType === c.type));
        if (unwantedIdx >= 0) {
          const card = game.market[unwantedIdx];
          const recipient = game.players.find((p) => p.id !== botId && p.fields.some((f) => f.beanType === card.type));
          if (recipient) {
            game.botTradeAttemptsThisTurn[botId] = tried + 1;
            return {
              type: 'propose_trade',
              toId: recipient.id,
              giveMarketIndices: [unwantedIdx],
              giveHandIndices: [],
              wantMarketIndices: [],
              wantHandIndices: [], // Offer as friendly gift if bot doesn't want it!
            };
          }
        }
      }
      return { type: 'end_trading' };
    }
  }

  if (game.phase === 'plant_traded' && bot.plantingQueue.length > 0) {
    // Prefer planting beans that match existing fields first
    let qIdx = bot.plantingQueue.findIndex((c) => bot.fields.some((f) => f.beanType === c.type));
    if (qIdx < 0) qIdx = 0;
    const card = bot.plantingQueue[qIdx];
    const move = chooseFieldOrHarvestAction(game, bot, card.type);
    if (move.kind === 'buy_third_field') return { type: 'buy_third_field' };
    if (move.kind === 'harvest') return { type: 'harvest_field', fieldIdx: move.fieldIdx };
    return { type: 'plant_queued', queueIdx: qIdx, fieldIdx: move.fieldIdx };
  }

  return null;
}
