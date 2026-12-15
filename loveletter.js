// Official Love Letter (2019 Revised 21-Card Edition, 2–6 Players) Engine + Deduction Bot AI

export const LOVELETTER_CARDS = [
  {
    value: 0,
    id: 'spy',
    count: 2,
    name: 'สายลับ',
    en: 'Spy',
    art: '/assets/ll-card-0.jpg',
    color: '#334155',
    badgeBg: '#475569',
    shortRule: 'จบรอบถ้าคุณเป็นคนเดียวที่รอดและเคยลงสายลับ รับ +1 ตราประทับ',
    desc: 'ไม่มีเอฟเฟกต์ตอนลง แต่เมื่อจบรอบ หากคุณเป็นผู้เล่นที่ยังอยู่เพียงคนเดียวที่เคยเล่นหรือทิ้งสายลับ รับโบนัส +1 ตราประทับความโปรดปราน!',
  },
  {
    value: 1,
    id: 'guard',
    count: 6,
    name: 'ทหารยาม',
    en: 'Guard',
    art: '/assets/ll-card-1.jpg',
    color: '#991b1b',
    badgeBg: '#b91c1c',
    shortRule: 'เลือก 1 คน ทายการ์ดในมือ (ไม่ใช่ทหารยาม) ถูกตกรอบ!',
    desc: 'เลือกผู้เล่นอื่น 1 คนแล้วทายการ์ดในมือของเขา (ห้ามทายทหารยาม 1) หากทายถูกต้อง ผู้เล่นคนนั้นตกรอบทันที!',
  },
  {
    value: 2,
    id: 'priest',
    count: 2,
    name: 'นักบวช',
    en: 'Priest',
    art: '/assets/ll-card-2.jpg',
    color: '#b45309',
    badgeBg: '#d97706',
    shortRule: 'แอบดูการ์ดในมือของผู้เล่นอื่น 1 คน',
    desc: 'เลือกผู้เล่นอื่น 1 คน แล้วแอบดูการ์ดในมือของเขาแบบเป็นความลับเฉพาะคุณเท่านั้น',
  },
  {
    value: 3,
    id: 'baron',
    count: 2,
    name: 'บารอน',
    en: 'Baron',
    art: '/assets/ll-card-3.jpg',
    color: '#166534',
    badgeBg: '#15803d',
    shortRule: 'แอบเทียบแต้มกับผู้เล่นอื่น 1 คน ใครน้อยกว่าตกรอบ!',
    desc: 'เลือกผู้เล่นอื่น 1 คนมาแอบเทียบค่าการ์ดในมือกัน ฝ่ายที่มีแต้มน้อยกว่าตกรอบทันที (หากเท่ากันไม่มีใครตกรอบ)',
  },
  {
    value: 4,
    id: 'handmaid',
    count: 2,
    name: 'สาวรับใช้',
    en: 'Handmaid',
    art: '/assets/ll-card-4.jpg',
    color: '#1e40af',
    badgeBg: '#2563eb',
    shortRule: 'คุ้มครองตัวคุณจากเอฟเฟกต์ทุกใบจนกว่าจะถึงตาหน้า',
    desc: 'คุ้มครองคุณจากเอฟเฟกต์การ์ดทุกใบของผู้เล่นอื่นจนกว่าจะวนกลับมาถึงตาถัดไปของคุณ',
  },
  {
    value: 5,
    id: 'prince',
    count: 2,
    name: 'เจ้าชาย',
    en: 'Prince',
    art: '/assets/ll-card-5.jpg',
    color: '#0369a1',
    badgeBg: '#0284c7',
    shortRule: 'เลือกใครก็ได้ (รวมตัวเอง) ทิ้งมือแล้วจั่วใหม่ 1 ใบ',
    desc: 'เลือกผู้เล่นใดก็ได้ (รวมถึงตัวคุณเอง) ให้ทิ้งการ์ดในมือแล้วจั่วใหม่ 1 ใบ (หากถูกบังคับทิ้งเจ้าหญิง ตกรอบทันที!)',
  },
  {
    value: 6,
    id: 'chancellor',
    count: 2,
    name: 'เสนาบดี',
    en: 'Chancellor',
    art: '/assets/ll-card-6.jpg',
    color: '#6b21a8',
    badgeBg: '#7e22ce',
    shortRule: 'จั่ว 2 ใบ เก็บไว้ 1 ใบ คืนอีก 2 ใบใต้กองตามลำดับ',
    desc: 'จั่วเพิ่มจากกอง 2 ใบ (ถือรวม 3 ใบ) เลือกเก็บไว้ในมือ 1 ใบ และนำอีก 2 ใบวางคืนไว้ใต้กองตามลำดับที่ต้องการ',
  },
  {
    value: 7,
    id: 'king',
    count: 1,
    name: 'พระราชา',
    en: 'King',
    art: '/assets/ll-card-7.jpg',
    color: '#9f1239',
    badgeBg: '#be123c',
    shortRule: 'เลือกผู้เล่นอื่น 1 คน แล้วสลับการ์ดในมือกัน',
    desc: 'เลือกผู้เล่นอื่น 1 คน แล้วแลกเปลี่ยนการ์ดในมือของคุณกับของเขาทันที',
  },
  {
    value: 8,
    id: 'countess',
    count: 1,
    name: 'เคาน์เตส',
    en: 'Countess',
    art: '/assets/ll-card-8.jpg',
    color: '#701a75',
    badgeBg: '#9333ea',
    shortRule: 'หากถือคู่พระราชา (7) หรือเจ้าชาย (5) บังคับต้องลงใบนี้!',
    desc: 'ไม่มีเอฟเฟกต์ตอนลง แต่หากคุณถือเคาน์เตสคู่กับพระราชา (7) หรือเจ้าชาย (5) คุณต้องบังคับลงเคาน์เตสเท่านั้น',
  },
  {
    value: 9,
    id: 'princess',
    count: 1,
    name: 'เจ้าหญิง',
    en: 'Princess',
    art: '/assets/ll-card-9.jpg',
    color: '#be185d',
    badgeBg: '#db2777',
    shortRule: 'แต้มสูงสุด (9) แต่ถ้าลงหรือถูกทิ้ง ตกรอบทันที!',
    desc: 'การ์ดแต้มสูงสุดในเกม (9 แต้ม) แต่หากคุณเล่นหรือถูกบังคับทิ้งเจ้าหญิงด้วยเหตุใดก็ตาม คุณจะตกรอบทันที!',
  },
];

export const LOVELETTER_CARD_BY_VALUE = Object.fromEntries(LOVELETTER_CARDS.map((c) => [c.value, c]));

export const LOVELETTER_TARGET_TOKENS = {
  2: 6,
  3: 5,
  4: 4,
  5: 3,
  6: 3,
};

export const LOVELETTER_MODES = {
  short: {
    id: 'short',
    targetTokens: 5,
    bonusScoring: true,
    deckOutPoints: 2,
    guardHitPoints: 1,
  },
  long: {
    id: 'long',
    targetTokens: 8,
    bonusScoring: true,
    deckOutPoints: 2,
    guardHitPoints: 1,
  },
  classic: {
    id: 'classic',
    targetTokens: null,
    bonusScoring: false,
    deckOutPoints: 1,
    guardHitPoints: 0,
  },
};

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildFreshDeck() {
  const deck = [];
  let seq = 1;
  for (const def of LOVELETTER_CARDS) {
    for (let i = 0; i < def.count; i++) {
      deck.push({ uid: `ll_${def.id}_${seq++}`, value: def.value, id: def.id });
    }
  }
  return shuffle(deck);
}

function cardLabel(val) {
  const def = LOVELETTER_CARD_BY_VALUE[val];
  return def ? `${def.name} (${def.value})` : `การ์ด (${val})`;
}

function nextPlaySeq(state) {
  state.playSeq = (state.playSeq || 0) + 1;
  return state.playSeq;
}

function addLLLog(state, message, meta = null) {
  const entry = { round: state.round, year: state.round, phase: state.phase, text: message };
  if (meta) Object.assign(entry, meta);
  state.log.unshift(entry);
  if (state.log.length > 140) state.log.length = 140;
}

function pushPrivateSecret(state, viewerId, secret) {
  if (!state.privateSecrets) state.privateSecrets = {};
  if (!state.privateSecrets[viewerId]) state.privateSecrets[viewerId] = [];
  state.secretSeq = (state.secretSeq || 0) + 1;
  state.privateSecrets[viewerId].unshift({
    seq: state.secretSeq,
    round: state.round,
    ...secret,
  });
  if (state.privateSecrets[viewerId].length > 30) state.privateSecrets[viewerId].length = 30;
}

export function getLoveLetterCurrentPlayer(state) {
  return state.players[state.currentTurnIndex] || null;
}

export function computeLoveLetterTurnOrder(state) {
  const n = state.players?.length || 0;
  if (n === 0) return [];
  const startIdx = state.players.findIndex((p) => p.id === state.roundStarterId);
  const base = startIdx >= 0 ? startIdx : 0;
  return Array.from({ length: n }, (_, offset) => state.players[(base + offset) % n].id);
}

function getPlayerById(state, playerId) {
  const p = state.players.find((pl) => pl.id === playerId);
  if (!p) throw new Error('ไม่พบผู้เล่นในเกมนี้');
  return p;
}

export function hasMandatoryCountess(hand) {
  const vals = (hand || []).map((c) => c.value);
  return vals.includes(8) && (vals.includes(5) || vals.includes(7));
}

export function getLoveLetterValidTargets(state, actorId, cardValue) {
  const allowSelf = cardValue === 5;
  return state.players.filter((p) => {
    if (p.eliminated) return false;
    if (p.id === actorId) return allowSelf;
    return !p.protected;
  });
}

function eliminatePlayer(state, target, reasonText) {
  if (target.eliminated) return;
  target.eliminated = true;
  target.protected = false;
  while (target.hand.length > 0) {
    const dropped = target.hand.pop();
    target.discards.push(dropped);
    if (dropped.value === 0) target.playedSpy = true;
  }
  addLLLog(state, `💀 ${target.name} ตกรอบ! (${reasonText})`);
}

function dealLoveLetterRound(state, starterId) {
  const deck = buildFreshDeck();
  const burnedCard = deck.pop() || null;
  const revealedBurnedCards = [];
  if (state.players.length === 2) {
    for (let i = 0; i < 3; i++) {
      if (deck.length > 0) revealedBurnedCards.push(deck.pop());
    }
  }

  state.deck = deck;
  state.burnedCard = burnedCard;
  state.revealedBurnedCards = revealedBurnedCards;
  state.phase = 'play';
  state.pendingChancellor = null;
  state.roundSummary = null;
  state.lastPlay = null;
  state.roundStarterId = starterId || state.players[0].id;
  state.turnOrder = computeLoveLetterTurnOrder(state);

  for (const p of state.players) {
    p.hand = [];
    p.discards = [];
    p.eliminated = false;
    p.protected = false;
    p.playedSpy = false;
    const dealt = state.deck.pop();
    if (dealt) p.hand.push(dealt);
  }

  const startIdx = state.players.findIndex((p) => p.id === state.roundStarterId);
  state.currentTurnIndex = startIdx >= 0 ? startIdx : 0;

  // Starting player draws their 2nd card to begin Turn 1 of the round
  const starter = state.players[state.currentTurnIndex];
  if (starter && state.deck.length > 0) {
    starter.hand.push(state.deck.pop());
  }

  const faceUpText =
    revealedBurnedCards.length > 0
      ? ` • เปิดไพ่หงาย 3 ใบ (2 คน): ${revealedBurnedCards.map((c) => cardLabel(c.value)).join(', ')}`
      : '';
  addLLLog(
    state,
    `💌 เริ่มรอบที่ ${state.round} — ${starter.name} เริ่มเล่นก่อน (ลำดับ: ${state.turnOrder.map((id, i) => `${i + 1}.${getPlayerById(state, id).name}`).join(' → ')})${faceUpText}`
  );
}

function finalizeLoveLetterGame(state) {
  state.phase = 'gameover';
  const sorted = [...state.players].sort((a, b) => {
    if (b.tokens !== a.tokens) return b.tokens - a.tokens;
    const aHand = a.eliminated ? -1 : a.hand[0]?.value ?? -1;
    const bHand = b.eliminated ? -1 : b.hand[0]?.value ?? -1;
    if (bHand !== aHand) return bHand - aHand;
    const aSum = a.discards.reduce((s, c) => s + c.value, 0);
    const bSum = b.discards.reduce((s, c) => s + c.value, 0);
    return bSum - aSum;
  });

  let rank = 1;
  state.standings = sorted.map((p, idx) => {
    if (idx > 0 && sorted[idx - 1].tokens !== p.tokens) rank = idx + 1;
    return {
      rank,
      id: p.id,
      name: p.name,
      color: p.color,
      isBot: p.isBot,
      tokens: p.tokens,
      score: p.tokens,
    };
  });
  const topRank = state.standings.filter((s) => s.rank === 1);
  addLLLog(
    state,
    `🏆 จบเกม Love Letter! ผู้ชนะคือ ${topRank.map((w) => `${w.name} (${w.tokens} ตราประทับ)`).join(' & ')}!`
  );
}

function resolveRoundEnd(state, endReason, { isDeckOut = false } = {}) {
  const survivors = state.players.filter((p) => !p.eliminated);
  let winners = [];

  if (survivors.length === 1) {
    winners = [survivors[0]];
  } else if (survivors.length > 1) {
    let bestVal = -1;
    for (const p of survivors) {
      const v = p.hand[0]?.value ?? -1;
      if (v > bestVal) bestVal = v;
    }
    const topByCard = survivors.filter((p) => (p.hand[0]?.value ?? -1) === bestVal);
    if (topByCard.length === 1) {
      winners = topByCard;
    } else {
      // Tie-breaker: highest sum of discarded card values; if still tied, all tied winners earn a token
      let bestDiscSum = -1;
      for (const p of topByCard) {
        const sum = p.discards.reduce((acc, c) => acc + c.value, 0);
        if (sum > bestDiscSum) bestDiscSum = sum;
      }
      winners = topByCard.filter((p) => p.discards.reduce((acc, c) => acc + c.value, 0) === bestDiscSum);
    }
  }

  const winPoints = isDeckOut && state.deckOutPoints > 1 ? state.deckOutPoints : 1;
  const tokensAwarded = [];
  for (const w of winners) {
    const before = w.tokens;
    w.tokens += winPoints;
    const winReason = isDeckOut && winPoints > 1 ? 'ชนะรอบ (ปล่อยหมดกอง)' : 'ชนะรอบ';
    tokensAwarded.push({ playerId: w.id, name: w.name, points: winPoints, reason: winReason });
    addLLLog(
      state,
      `💌 ${w.name} +${winPoints} ${state.bonusScoring ? 'แต้ม' : 'ตราประทับ'} (${before} → ${w.tokens}) จากชนะรอบที่ ${state.round} (${endReason})`,
      {
        kind: 'vp_gain',
        playerId: w.id,
        delta: winPoints,
        before,
        after: w.tokens,
        reason: `ชนะรอบที่ ${state.round}`,
      }
    );
  }

  // Official 2019 Spy (0) Bonus: if EXACTLY ONE surviving player played or discarded a Spy, they gain +1 Favor Token
  const spySurvivors = survivors.filter((p) => p.playedSpy);
  let spyWinnerId = null;
  if (spySurvivors.length === 1) {
    const sp = spySurvivors[0];
    spyWinnerId = sp.id;
    const before = sp.tokens;
    sp.tokens += 1;
    tokensAwarded.push({ playerId: sp.id, name: sp.name, points: 1, reason: 'โบนัสสายลับ (0)' });
    addLLLog(
      state,
      `🕵️ ${sp.name} +1 ${state.bonusScoring ? 'แต้มโบนัส' : 'ตราประทับโบนัส'} (${before} → ${sp.tokens}) จากสายลับ (0) เพียงผู้เดียวที่รอดจนจบรอบ!`,
      {
        kind: 'vp_gain',
        playerId: sp.id,
        delta: 1,
        before,
        after: sp.tokens,
        reason: 'โบนัสสายลับ (0)',
      }
    );
  }

  const revealedHands = state.players.map((p) => ({
    playerId: p.id,
    name: p.name,
    color: p.color,
    eliminated: p.eliminated,
    card: p.eliminated ? null : p.hand[0] || null,
    discardSum: p.discards.reduce((acc, c) => acc + c.value, 0),
    playedSpy: p.playedSpy,
    tokens: p.tokens,
  }));

  state.roundSummary = {
    round: state.round,
    reason: endReason,
    isDeckOut: Boolean(isDeckOut),
    winPoints,
    winnerIds: winners.map((w) => w.id),
    spyWinnerId,
    tokensAwarded,
    revealedHands,
    burnedCard: state.burnedCard,
  };
  state.nextRoundStarterId = winners[0]?.id || state.roundStarterId;

  const reachedGoal = state.players.some((p) => p.tokens >= state.targetTokens);
  if (reachedGoal) {
    finalizeLoveLetterGame(state);
    return;
  }

  state.phase = 'round_end';
}

function advanceTurnOrEndRound(state) {
  const survivors = state.players.filter((p) => !p.eliminated);
  if (survivors.length <= 1) {
    resolveRoundEnd(state, 'เหลือผู้เล่นคนสุดท้าย', { isDeckOut: false });
    return;
  }
  if (state.deck.length === 0) {
    resolveRoundEnd(state, 'กองจั่วหมด — เปิดไพ่เทียบแต้ม', { isDeckOut: true });
    return;
  }
  if (state.players.some((p) => p.tokens >= state.targetTokens)) {
    finalizeLoveLetterGame(state);
    return;
  }

  const n = state.players.length;
  for (let step = 1; step <= n; step++) {
    const idx = (state.currentTurnIndex + step) % n;
    if (!state.players[idx].eliminated) {
      state.currentTurnIndex = idx;
      const nextP = state.players[idx];
      nextP.protected = false;
      const drawn = state.deck.pop();
      if (drawn) nextP.hand.push(drawn);
      return;
    }
  }
  resolveRoundEnd(state, 'จบรอบ');
}

export function createLoveLetterGame(lobbyPlayers, { randomizeOrder = true, gameMode = 'classic' } = {}) {
  if (!Array.isArray(lobbyPlayers) || lobbyPlayers.length < 2 || lobbyPlayers.length > 6) {
    throw new Error('Love Letter รองรับผู้เล่น 2–6 คน (กด + เพิ่มบอทได้)');
  }

  const orderedPlayers = randomizeOrder ? shuffle(lobbyPlayers) : [...lobbyPlayers];
  const seatingOrder = orderedPlayers.map((p) => p.id);
  const modeCfg = LOVELETTER_MODES[gameMode] || LOVELETTER_MODES.classic;
  const targetTokens = modeCfg.targetTokens || LOVELETTER_TARGET_TOKENS[orderedPlayers.length] || 4;

  const state = {
    gameType: 'loveletter',
    gameInstanceId: `ll_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    gameMode: modeCfg.id,
    bonusScoring: Boolean(modeCfg.bonusScoring),
    deckOutPoints: modeCfg.deckOutPoints || 1,
    guardHitPoints: modeCfg.guardHitPoints || 0,
    round: 1,
    targetTokens,
    phase: 'play', // 'play' | 'round_end' | 'gameover'
    deck: [],
    burnedCard: null,
    revealedBurnedCards: [],
    initialFirstPlayerId: orderedPlayers[0].id,
    roundStarterId: orderedPlayers[0].id,
    nextRoundStarterId: orderedPlayers[0].id,
    seatingOrder,
    turnOrder: [...seatingOrder],
    currentTurnIndex: 0,
    pendingChancellor: null,
    playSeq: 0,
    lastPlay: null,
    roundSummary: null,
    privateSecrets: {},
    secretSeq: 0,
    players: orderedPlayers.map((lp) => ({
      id: lp.id,
      name: lp.name,
      color: lp.color,
      isBot: Boolean(lp.isBot),
      tokens: 0,
      hand: [],
      discards: [],
      eliminated: false,
      protected: false,
      playedSpy: false,
    })),
    log: [],
    standings: null,
  };

  addLLLog(
    state,
    `🎲 เริ่มเกม Love Letter! เก็บครบ ${targetTokens} ตราประทับเพื่อชนะ • สุ่มผู้เริ่มคนแรก: ${orderedPlayers[0].name} • ลำดับซ้าย→ขวา: ${orderedPlayers.map((p, i) => `${i + 1}.${p.name}`).join(' → ')}`
  );
  dealLoveLetterRound(state, orderedPlayers[0].id);
  return state;
}

export function applyLoveLetterAction(state, playerId, action) {
  if (!state || state.phase === 'gameover') throw new Error('เกมจบลงแล้ว');
  const player = getPlayerById(state, playerId);

  if (action.type === 'next_round') {
    if (state.phase !== 'round_end') throw new Error('ยังไม่ได้อยู่ในช่วงจบรอบ');
    state.round += 1;
    dealLoveLetterRound(state, state.nextRoundStarterId || state.players[0].id);
    return state;
  }

  if (state.phase !== 'play') throw new Error('ยังไม่ถึงช่วงเล่นการ์ด');

  if (action.type === 'resolve_chancellor') {
    if (!state.pendingChancellor || state.pendingChancellor.playerId !== playerId) {
      throw new Error('ไม่ได้อยู่ในช่วงเลือกการ์ดของเสนาบดี');
    }
    const keepIndex = Number(action.keepIndex);
    if (!Number.isInteger(keepIndex) || keepIndex < 0 || keepIndex >= player.hand.length) {
      throw new Error('กรุณาเลือกการ์ดที่ต้องการเก็บไว้ 1 ใบ');
    }

    const keptCard = player.hand[keepIndex];
    const remainingIndices = [];
    for (let i = 0; i < player.hand.length; i++) {
      if (i !== keepIndex) remainingIndices.push(i);
    }

    let orderedReturnIndices = remainingIndices;
    if (Array.isArray(action.bottomOrder) && action.bottomOrder.length === remainingIndices.length) {
      const normalized = action.bottomOrder.map(Number);
      const valid =
        normalized.every((idx) => remainingIndices.includes(idx)) &&
        new Set(normalized).size === remainingIndices.length;
      if (!valid) throw new Error('ลำดับการ์ดที่วางคืนใต้กองไม่ถูกต้อง');
      orderedReturnIndices = normalized;
    }

    // deck.pop() draws from the end; unshift(toBottom[0]) then unshift(toBottom[1]) puts toBottom[1] at index 0 (very bottom)
    const toBottom = orderedReturnIndices.map((idx) => player.hand[idx]);
    for (const c of toBottom) {
      state.deck.unshift(c);
    }
    player.hand = [keptCard];
    state.pendingChancellor = null;
    if (state.lastPlay && state.lastPlay.playerId === player.id && state.lastPlay.cardValue === 6) {
      state.lastPlay.outcome = `${player.name} เลือกเก็บการ์ด 1 ใบ และคืนอีก ${toBottom.length} ใบไว้ใต้กองจั่ว`;
    }
    addLLLog(state, `📜 ${player.name} เลือกเก็บการ์ด 1 ใบ และคืนอีก ${toBottom.length} ใบไว้ใต้กองจั่ว`);
    advanceTurnOrEndRound(state);
    return state;
  }

  if (state.pendingChancellor) {
    throw new Error('กรุณารอผู้เล่นเลือกการ์ดจากเอฟเฟกต์เสนาบดีให้เสร็จก่อน');
  }

  const current = getLoveLetterCurrentPlayer(state);
  if (!current || current.id !== playerId) {
    throw new Error(`ยังไม่ถึงตาของคุณ (ขณะนี้เป็นตาของ ${current?.name || 'ผู้เล่นอื่น'})`);
  }

  if (action.type !== 'play_card') {
    throw new Error('คำสั่งเกม Love Letter ไม่ถูกต้อง');
  }

  let idx = Number.isInteger(action.handIndex) ? action.handIndex : -1;
  if (idx < 0 || idx >= player.hand.length) {
    if (action.cardValue !== undefined && action.cardValue !== null) {
      idx = player.hand.findIndex((c) => c.value === Number(action.cardValue));
    }
  }
  if (idx < 0 || idx >= player.hand.length) {
    throw new Error('ไม่พบการ์ดใบนี้ในมือของคุณ');
  }

  const card = player.hand[idx];
  if (hasMandatoryCountess(player.hand) && card.value !== 8) {
    throw new Error('คุณถือเคาน์เตส (8) คู่กับเจ้าชาย (5) หรือพระราชา (7) — บังคับต้องลงเคาน์เตส (8) เท่านั้น!');
  }

  const validTargets = getLoveLetterValidTargets(state, player.id, card.value);
  let target = null;

  if ([1, 2, 3, 7].includes(card.value)) {
    if (validTargets.length > 0) {
      if (!action.targetId) throw new Error(`กรุณาเลือกเป้าหมายสำหรับการ์ด ${cardLabel(card.value)}`);
      target = validTargets.find((p) => p.id === action.targetId);
      if (!target) throw new Error('เป้าหมายที่เลือกไม่ถูกต้องหรือได้รับการคุ้มครองจากสาวรับใช้');
    }
  } else if (card.value === 5) {
    if (!action.targetId) throw new Error('กรุณาเลือกเป้าหมายสำหรับเจ้าชาย (5) (เลือกตัวเองได้)');
    target = validTargets.find((p) => p.id === action.targetId);
    if (!target) throw new Error('เป้าหมายที่เลือกไม่ถูกต้องหรือได้รับการคุ้มครองจากสาวรับใช้');
  }

  let guessValue = null;
  if (card.value === 1 && target) {
    guessValue = Number(action.guessValue);
    if (!Number.isInteger(guessValue) || guessValue < 0 || guessValue > 9 || guessValue === 1) {
      throw new Error('ทหารยาม (1) ต้องทายการ์ด 0 หรือ 2–9 (ห้ามทายทหารยาม)');
    }
  }

  player.hand.splice(idx, 1);
  player.discards.push(card);
  if (card.value === 0) player.playedSpy = true;

  let outcomeText = '';
  let guardHit = null;
  let eliminatedId = null;
  let eliminatedName = null;
  let eliminatedCardValue = null;
  let baronResult = null;
  let princeDiscardedValue = null;
  const noTarget = [1, 2, 3, 7].includes(card.value) && !target;

  if (card.value === 0) {
    outcomeText = 'บันทึกสิทธิ์โบนัสสายลับหากรอดจนจบรอบเพียงผู้เดียว';
    addLLLog(state, `🕵️ ${player.name} ลง สายลับ (0)`);
  } else if (card.value === 1) {
    if (!target) {
      outcomeText = 'ไม่มีเป้าหมาย (ทุกคนได้รับการคุ้มครองจากสาวรับใช้)';
      addLLLog(state, `🛡️ ${player.name} ลง ทหารยาม (1) — ไม่มีผล (ทุกคนได้รับการคุ้มครอง)`);
    } else {
      const targetCard = target.hand[0];
      if (targetCard && targetCard.value === guessValue) {
        guardHit = true;
        eliminatedId = target.id;
        eliminatedName = target.name;
        eliminatedCardValue = targetCard.value;
        let bonusNote = '';
        if (state.guardHitPoints > 0) {
          const before = player.tokens;
          player.tokens += state.guardHitPoints;
          bonusNote = ` (+${state.guardHitPoints} แต้มทายถูก!)`;
          addLLLog(
            state,
            `🎯 ${player.name} +${state.guardHitPoints} แต้มโบนัส (${before} → ${player.tokens}) จากทายทหารยามถูก!`,
            {
              kind: 'vp_gain',
              playerId: player.id,
              delta: state.guardHitPoints,
              before,
              after: player.tokens,
              reason: 'ทายทหารยามถูก',
            }
          );
        }
        outcomeText = `ทายถูกว่า ${target.name} ถือ ${cardLabel(guessValue)} — ตกรอบทันที!${bonusNote}`;
        addLLLog(
          state,
          `⚔️ ${player.name} ลง ทหารยาม (1) ทายว่า ${target.name} ถือ ${cardLabel(guessValue)} → ถูกต้อง!${bonusNote}`
        );
        eliminatePlayer(state, target, `ถูกทหารยามทายถูก (${cardLabel(guessValue)})`);
      } else {
        guardHit = false;
        outcomeText = `ทายว่า ${target.name} ถือ ${cardLabel(guessValue)} — ผิด!`;
        addLLLog(state, `🛡️ ${player.name} ลง ทหารยาม (1) ทายว่า ${target.name} ถือ ${cardLabel(guessValue)} → ไม่ใช่`);
      }
    }
  } else if (card.value === 2) {
    if (!target) {
      outcomeText = 'ไม่มีเป้าหมาย (ทุกคนได้รับการคุ้มครอง)';
      addLLLog(state, `⛪ ${player.name} ลง นักบวช (2) — ไม่มีผล (ทุกคนได้รับการคุ้มครอง)`);
    } else {
      const peekCard = target.hand[0];
      outcomeText = `${player.name} แอบดูการ์ดในมือของ ${target.name} แบบลับ`;
      addLLLog(state, `⛪ ${player.name} ลง นักบวช (2) แอบดูการ์ดในมือของ ${target.name}`);
      if (peekCard) {
        pushPrivateSecret(state, player.id, {
          kind: 'priest_peek',
          title: `⛪ ความลับจากนักบวช (2)`,
          text: `${target.name} กำลังถือ ${cardLabel(peekCard.value)} อยู่ในมือ`,
          targetId: target.id,
          targetName: target.name,
          cardValue: peekCard.value,
        });
      }
    }
  } else if (card.value === 3) {
    if (!target) {
      outcomeText = 'ไม่มีเป้าหมาย (ทุกคนได้รับการคุ้มครอง)';
      addLLLog(state, `⚜️ ${player.name} ลง บารอน (3) — ไม่มีผล (ทุกคนได้รับการคุ้มครอง)`);
    } else {
      const myCard = player.hand[0];
      const theirCard = target.hand[0];
      const myVal = myCard?.value ?? -1;
      const theirVal = theirCard?.value ?? -1;

      const cmpSummary = `${player.name} ถือ ${cardLabel(myVal)} vs ${target.name} ถือ ${cardLabel(theirVal)}`;
      pushPrivateSecret(state, player.id, {
        kind: 'baron_compare',
        title: `⚜️ ผลประลองบารอน (3)`,
        text: cmpSummary,
        myCardValue: myVal,
        otherName: target.name,
        otherCardValue: theirVal,
        result: myVal > theirVal ? 'win' : myVal < theirVal ? 'lose' : 'tie',
      });
      pushPrivateSecret(state, target.id, {
        kind: 'baron_compare',
        title: `⚜️ ผลประลองบารอน (3)`,
        text: cmpSummary,
        myCardValue: theirVal,
        otherName: player.name,
        otherCardValue: myVal,
        result: theirVal > myVal ? 'win' : theirVal < myVal ? 'lose' : 'tie',
      });

      if (myVal > theirVal) {
        baronResult = 'attacker_win';
        eliminatedId = target.id;
        eliminatedName = target.name;
        eliminatedCardValue = theirVal;
        outcomeText = `${player.name} ชนะเทียบแต้ม! ${target.name} ตกรอบ`;
        addLLLog(state, `⚜️ ${player.name} ลง บารอน (3) เทียบแต้มกับ ${target.name} → ${target.name} แพ้!`);
        eliminatePlayer(state, target, `แพ้เทียบแต้มบารอน (ถือ ${cardLabel(theirVal)})`);
      } else if (myVal < theirVal) {
        baronResult = 'target_win';
        eliminatedId = player.id;
        eliminatedName = player.name;
        eliminatedCardValue = myVal;
        outcomeText = `${target.name} ชนะเทียบแต้ม! ${player.name} ตกรอบ`;
        addLLLog(state, `⚜️ ${player.name} ลง บารอน (3) เทียบแต้มกับ ${target.name} → ${player.name} แพ้เอง!`);
        eliminatePlayer(state, player, `แพ้เทียบแต้มบารอน (ถือ ${cardLabel(myVal)})`);
      } else {
        baronResult = 'tie';
        outcomeText = `เสมอกัน! ไม่มีใครตกรอบ`;
        addLLLog(state, `⚜️ ${player.name} ลง บารอน (3) เทียบแต้มกับ ${target.name} → แต้มเท่ากัน ไม่มีใครตกรอบ`);
      }
    }
  } else if (card.value === 4) {
    player.protected = true;
    outcomeText = `${player.name} ได้รับการคุ้มครองจนถึงตาถัดไป`;
    addLLLog(state, `🛡️ ${player.name} ลง สาวรับใช้ (4) — ป้องกันเอฟเฟกต์ทุกใบจนถึงตาหน้า`);
  } else if (card.value === 5) {
    const discarded = target.hand.pop();
    princeDiscardedValue = discarded ? discarded.value : null;
    if (discarded) {
      target.discards.push(discarded);
      if (discarded.value === 0) target.playedSpy = true;
    }
    const targetDesc = target.id === player.id ? 'ตัวเอง' : target.name;
    if (discarded && discarded.value === 9) {
      eliminatedId = target.id;
      eliminatedName = target.name;
      eliminatedCardValue = 9;
      outcomeText = `${target.name} ถูกบังคับทิ้ง เจ้าหญิง (9) — ตกรอบทันที!`;
      addLLLog(state, `👑 ${player.name} ลง เจ้าชาย (5) สั่งให้ ${targetDesc} ทิ้งการ์ด → ทิ้ง เจ้าหญิง (9)!`);
      eliminatePlayer(state, target, 'ถูกเจ้าชายบังคับทิ้งเจ้าหญิง (9)');
    } else {
      let drawnFrom = 'กองจั่ว';
      let replacement = null;
      if (state.deck.length > 0) {
        replacement = state.deck.pop();
      } else if (state.burnedCard) {
        replacement = state.burnedCard;
        state.burnedCard = null;
        drawnFrom = 'ไพ่คว่ำสำรอง';
      }
      if (replacement) target.hand.push(replacement);
      outcomeText = `${target.name} ทิ้ง ${discarded ? cardLabel(discarded.value) : 'การ์ด'} แล้วจั่วใหม่จาก${drawnFrom}`;
      addLLLog(
        state,
        `👑 ${player.name} ลง เจ้าชาย (5) สั่งให้ ${targetDesc} ทิ้ง ${discarded ? cardLabel(discarded.value) : 'การ์ด'} และจั่วใหม่จาก${drawnFrom}`
      );
    }
  } else if (card.value === 6) {
    const drawCount = Math.min(2, state.deck.length);
    for (let i = 0; i < drawCount; i++) {
      player.hand.push(state.deck.pop());
    }
    state.lastPlay = {
      seq: nextPlaySeq(state),
      round: state.round,
      playerId: player.id,
      playerName: player.name,
      cardValue: card.value,
      targetId: null,
      targetName: null,
      guessValue: null,
      hit: null,
      noTarget: false,
      eliminatedId: null,
      eliminatedName: null,
      eliminatedCardValue: null,
      baronResult: null,
      princeDiscardedValue: null,
      outcome: drawCount > 0 ? `จั่วเพิ่ม ${drawCount} ใบ กำลังเลือกเก็บ 1 ใบ...` : 'กองจั่วว่างแล้ว ไม่มีใบให้จั่วเพิ่ม',
    };
    addLLLog(
      state,
      drawCount > 0
        ? `📜 ${player.name} ลง เสนาบดี (6) จั่วเพิ่ม ${drawCount} ใบ กำลังเลือกเก็บ 1 ใบ`
        : `📜 ${player.name} ลง เสนาบดี (6) (กองจั่วหมดแล้ว ไม่มีใบให้จั่วเพิ่ม)`
    );
    if (drawCount > 0) {
      state.pendingChancellor = { playerId: player.id, drawCount };
      return state;
    }
    advanceTurnOrEndRound(state);
    return state;
  } else if (card.value === 7) {
    if (!target) {
      outcomeText = 'ไม่มีเป้าหมาย (ทุกคนได้รับการคุ้มครอง)';
      addLLLog(state, `🤴 ${player.name} ลง พระราชา (7) — ไม่มีผล (ทุกคนได้รับการคุ้มครอง)`);
    } else {
      const pCard = player.hand[0];
      const tCard = target.hand[0];
      player.hand = tCard ? [tCard] : [];
      target.hand = pCard ? [pCard] : [];
      outcomeText = `${player.name} สลับการ์ดในมือกับ ${target.name}!`;
      addLLLog(state, `🤴 ${player.name} ลง พระราชา (7) สลับการ์ดในมือกับ ${target.name}`);
      if (pCard && tCard) {
        pushPrivateSecret(state, player.id, {
          kind: 'king_trade',
          title: `🤴 สลับการ์ดกับ ${target.name}`,
          text: `คุณมอบ ${cardLabel(pCard.value)} และได้รับ ${cardLabel(tCard.value)} มาแทน`,
          cardValue: tCard.value,
          givenValue: pCard.value,
          otherName: target.name,
        });
        pushPrivateSecret(state, target.id, {
          kind: 'king_trade',
          title: `🤴 ${player.name} ใช้พระราชาสลับการ์ดกับคุณ`,
          text: `คุณมอบ ${cardLabel(tCard.value)} และได้รับ ${cardLabel(pCard.value)} มาแทน`,
          cardValue: pCard.value,
          givenValue: tCard.value,
          otherName: player.name,
        });
      }
    }
  } else if (card.value === 8) {
    outcomeText = 'ทิ้งเคาน์เตสอย่างสง่างาม';
    addLLLog(state, `💃 ${player.name} ลง เคาน์เตส (8)`);
  } else if (card.value === 9) {
    eliminatedId = player.id;
    eliminatedName = player.name;
    eliminatedCardValue = 9;
    outcomeText = `${player.name} ลงเจ้าหญิง (9) — ตกรอบทันที!`;
    addLLLog(state, `👸 ${player.name} ลง เจ้าหญิง (9)!`);
    eliminatePlayer(state, player, 'เล่นการ์ดเจ้าหญิง (9)');
  }

  state.lastPlay = {
    seq: nextPlaySeq(state),
    round: state.round,
    playerId: player.id,
    playerName: player.name,
    cardValue: card.value,
    targetId: target?.id || null,
    targetName: target?.name || null,
    guessValue,
    hit: guardHit,
    noTarget,
    eliminatedId,
    eliminatedName,
    eliminatedCardValue,
    baronResult,
    princeDiscardedValue,
    outcome: outcomeText,
  };

  advanceTurnOrEndRound(state);
  return state;
}

export function sanitizeLoveLetterStateForPlayer(state, viewerPlayerId) {
  const showAllHands = state.phase === 'round_end' || state.phase === 'gameover';
  return {
    gameType: 'loveletter',
    gameInstanceId: state.gameInstanceId || null,
    gameMode: state.gameMode || 'classic',
    bonusScoring: Boolean(state.bonusScoring),
    deckOutPoints: state.deckOutPoints || 1,
    guardHitPoints: state.guardHitPoints || 0,
    round: state.round,
    targetTokens: state.targetTokens,
    phase: state.phase,
    deckCount: state.deck.length,
    burnedAvailable: Boolean(state.burnedCard),
    burnedCardRevealed: showAllHands ? state.burnedCard : null,
    revealedBurnedCards: state.revealedBurnedCards || [],
    initialFirstPlayerId: state.initialFirstPlayerId || state.players[0]?.id || null,
    roundStarterId: state.roundStarterId,
    nextRoundStarterId: state.nextRoundStarterId || null,
    seatingOrder: state.seatingOrder || state.players.map((p) => p.id),
    turnOrder: computeLoveLetterTurnOrder(state),
    currentTurnIndex: state.currentTurnIndex,
    currentTurnPlayerId: getLoveLetterCurrentPlayer(state)?.id || null,
    pendingChancellor: state.pendingChancellor,
    playSeq: state.playSeq || 0,
    lastPlay: state.lastPlay,
    roundSummary: state.roundSummary,
    mySecrets: viewerPlayerId && state.privateSecrets?.[viewerPlayerId] ? state.privateSecrets[viewerPlayerId] : [],
    players: state.players.map((p) => {
      const canSeeHand = showAllHands || (viewerPlayerId && p.id === viewerPlayerId);
      return {
        id: p.id,
        name: p.name,
        color: p.color,
        isBot: p.isBot,
        tokens: p.tokens,
        eliminated: p.eliminated,
        protected: p.protected,
        playedSpy: p.playedSpy,
        discards: p.discards,
        handCount: p.hand.length,
        hand: canSeeHand ? p.hand : null,
      };
    }),
    log: state.log,
    standings: state.standings,
  };
}

function getUnseenCardCounts(state, botPlayer) {
  const remaining = {};
  for (const def of LOVELETTER_CARDS) remaining[def.value] = def.count;
  for (const c of state.revealedBurnedCards || []) remaining[c.value] = Math.max(0, (remaining[c.value] || 0) - 1);
  for (const p of state.players) {
    for (const c of p.discards) remaining[c.value] = Math.max(0, (remaining[c.value] || 0) - 1);
  }
  for (const c of botPlayer.hand) remaining[c.value] = Math.max(0, (remaining[c.value] || 0) - 1);
  return remaining;
}

export function computeLoveLetterBotAction(state, playerId) {
  if (!state || state.phase === 'gameover') return null;
  const player = getPlayerById(state, playerId);

  if (state.phase === 'round_end') {
    const hasHuman = state.players.some((p) => !p.isBot);
    if (hasHuman) return null;
    if (state.players[0]?.id !== playerId) return null;
    return { type: 'next_round' };
  }

  if (state.pendingChancellor) {
    if (state.pendingChancellor.playerId !== playerId) return null;
    const keepPref = { 9: 95, 8: 88, 7: 82, 4: 80, 6: 75, 5: 72, 3: 66, 2: 58, 1: 54, 0: 62 };
    let bestIdx = 0;
    let bestScore = -1;
    player.hand.forEach((c, idx) => {
      const sc = (keepPref[c.value] || c.value * 10) + Math.random() * 2;
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = idx;
      }
    });
    const rest = [];
    for (let i = 0; i < player.hand.length; i++) if (i !== bestIdx) rest.push(i);
    rest.sort((a, b) => player.hand[b].value - player.hand[a].value);
    return { type: 'resolve_chancellor', keepIndex: bestIdx, bottomOrder: rest };
  }

  const current = getLoveLetterCurrentPlayer(state);
  if (!current || current.id !== playerId || player.hand.length === 0) return null;

  if (hasMandatoryCountess(player.hand)) {
    const idx = player.hand.findIndex((c) => c.value === 8);
    return { type: 'play_card', handIndex: idx };
  }

  const otherCardOf = (idx) => player.hand[idx === 0 ? 1 : 0];
  let chosenIdx = 0;
  if (player.hand.length === 2) {
    const c0 = player.hand[0];
    const c1 = player.hand[1];
    if (c0.value === 9) chosenIdx = 1;
    else if (c1.value === 9) chosenIdx = 0;
    else {
      const scorePlay = (card, kept) => {
        const targets = getLoveLetterValidTargets(state, player.id, card.value);
        if (card.value === 4) return 85;
        if (card.value === 0) return player.playedSpy ? 40 : 82;
        if (card.value === 6) return state.deck.length >= 2 ? 84 : 52;
        if (card.value === 1) return targets.length > 0 ? 78 : 42;
        if (card.value === 2) return targets.length > 0 ? 74 : 38;
        if (card.value === 3) return targets.length > 0 && kept.value >= 5 ? 80 : 25;
        if (card.value === 5) return kept.value <= 2 ? 70 : targets.some((t) => t.id !== player.id) ? 68 : 18;
        if (card.value === 7) return targets.length > 0 && kept.value <= 3 ? 72 : 30;
        if (card.value === 8) return 45;
        return 10;
      };
      chosenIdx = scorePlay(c0, c1) >= scorePlay(c1, c0) ? 0 : 1;
    }
  }

  const played = player.hand[chosenIdx];
  const kept = otherCardOf(chosenIdx);
  const targets = getLoveLetterValidTargets(state, player.id, played.value);

  const knownByTarget = new Map();
  for (const sec of state.privateSecrets?.[player.id] || []) {
    if (sec.round === state.round && sec.kind === 'priest_peek' && !knownByTarget.has(sec.targetId)) {
      knownByTarget.set(sec.targetId, sec.cardValue);
    }
  }

  if (played.value === 1) {
    if (targets.length === 0) return { type: 'play_card', handIndex: chosenIdx };
    for (const t of targets) {
      const kv = knownByTarget.get(t.id);
      if (kv !== undefined && kv !== 1) {
        return { type: 'play_card', handIndex: chosenIdx, targetId: t.id, guessValue: kv };
      }
    }
    const sortedTargets = [...targets].sort((a, b) => b.tokens - a.tokens);
    const target = sortedTargets[0];
    const unseen = getUnseenCardCounts(state, player);
    const guessPool = [];
    for (let v = 0; v <= 9; v++) {
      if (v === 1) continue;
      const w = (unseen[v] || 0) * (v >= 5 ? 2 : 1);
      for (let k = 0; k < w; k++) guessPool.push(v);
    }
    const guessValue = guessPool.length > 0 ? guessPool[Math.floor(Math.random() * guessPool.length)] : 5;
    return { type: 'play_card', handIndex: chosenIdx, targetId: target.id, guessValue };
  }

  if (played.value === 2 || played.value === 3 || played.value === 7) {
    if (targets.length === 0) return { type: 'play_card', handIndex: chosenIdx };
    if (played.value === 3 && kept) {
      const weak = targets.find((t) => knownByTarget.has(t.id) && knownByTarget.get(t.id) < kept.value);
      if (weak) return { type: 'play_card', handIndex: chosenIdx, targetId: weak.id };
    }
    const sortedTargets = [...targets].sort((a, b) => b.tokens - a.tokens);
    return { type: 'play_card', handIndex: chosenIdx, targetId: sortedTargets[0].id };
  }

  if (played.value === 5) {
    const others = targets.filter((t) => t.id !== player.id);
    if (others.length === 0) {
      return { type: 'play_card', handIndex: chosenIdx, targetId: player.id };
    }
    const princessHolder = others.find((t) => knownByTarget.get(t.id) === 9);
    if (princessHolder) {
      return { type: 'play_card', handIndex: chosenIdx, targetId: princessHolder.id };
    }
    const sortedOthers = [...others].sort((a, b) => b.tokens - a.tokens);
    return { type: 'play_card', handIndex: chosenIdx, targetId: sortedOthers[0].id };
  }

  return { type: 'play_card', handIndex: chosenIdx };
}
