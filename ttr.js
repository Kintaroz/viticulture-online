import {
  TTR_BOT_DIFFICULTIES,
  TTR_BOT_DIFFICULTY_ORDER,
  TTR_CITIES,
  TTR_COLOR_ORDER,
  TTR_ROUTES,
  TTR_ROUTE_POINTS,
  TTR_STARTING_TRAINS,
  TTR_TICKETS,
  TTR_TRAIN_COLORS,
  buildTtrTrainDeck,
} from './ttr-data.js';

export {
  TTR_BOT_DIFFICULTIES,
  TTR_BOT_DIFFICULTY_ORDER,
  TTR_CITIES,
  TTR_COLOR_ORDER,
  TTR_ROUTES,
  TTR_ROUTE_POINTS,
  TTR_STARTING_TRAINS,
  TTR_TICKETS,
  TTR_TRAIN_COLORS,
};

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeTtrBotDifficulty(raw, fallback = 'hard') {
  const val = String(raw || '').trim().toLowerCase();
  return TTR_BOT_DIFFICULTY_ORDER.includes(val) ? val : fallback;
}

function addLog(game, msg, kind = 'info') {
  game.logSeq = (game.logSeq || 0) + 1;
  game.logs.push({ seq: game.logSeq, turn: game.turnNumber || 1, msg, kind });
  if (game.logs.length > 90) game.logs.shift();
}

function drawFromTrainDeck(game) {
  if (game.trainDeck.length === 0 && game.trainDiscard.length > 0) {
    game.trainDeck = shuffle(game.trainDiscard);
    game.trainDiscard = [];
  }
  if (game.trainDeck.length === 0) return null;
  return game.trainDeck.pop();
}

function refillAndValidateFaceUp(game, logFlush = true) {
  let safety = 0;
  while (safety < 12) {
    safety += 1;
    for (let i = 0; i < 5; i += 1) {
      if (!game.faceUpTrains[i]) {
        const card = drawFromTrainDeck(game);
        if (card) game.faceUpTrains[i] = card;
      }
    }
    const activeCards = game.faceUpTrains.filter(Boolean);
    const locoCount = activeCards.filter((c) => c === 'loco').length;
    if (locoCount < 3) break;

    // Prevent infinite loop when total remaining non-locos across deck+discard+faceUp <= 2
    const pool = [...game.trainDeck, ...game.trainDiscard, ...activeCards];
    const nonLocoCount = pool.filter((c) => c !== 'loco').length;
    if (nonLocoCount <= 2) break;

    for (let i = 0; i < 5; i += 1) {
      if (game.faceUpTrains[i]) {
        game.trainDiscard.push(game.faceUpTrains[i]);
        game.faceUpTrains[i] = null;
      }
    }
    if (logFlush) {
      addLog(game, '🚂 มีหัวจักรหงาย ≥ 3 ใบ! ล้างตลาดรถไฟและแจกใหม่ 5 ใบ', 'info');
    }
  }
}

export function isCitiesConnected(claimedRoutes, cityA, cityB) {
  if (cityA === cityB) return true;
  const adj = new Map();
  for (const r of claimedRoutes || []) {
    if (!adj.has(r.from)) adj.set(r.from, []);
    if (!adj.has(r.to)) adj.set(r.to, []);
    adj.get(r.from).push(r.to);
    adj.get(r.to).push(r.from);
  }
  if (!adj.has(cityA)) return false;
  const visited = new Set([cityA]);
  const q = [cityA];
  while (q.length > 0) {
    const cur = q.shift();
    for (const nxt of adj.get(cur) || []) {
      if (nxt === cityB) return true;
      if (!visited.has(nxt)) {
        visited.add(nxt);
        q.push(nxt);
      }
    }
  }
  return false;
}

export function computeLongestContinuousPath(claimedRoutes) {
  if (!claimedRoutes || claimedRoutes.length === 0) return 0;
  const adj = new Map();
  for (const r of claimedRoutes) {
    if (!adj.has(r.from)) adj.set(r.from, []);
    if (!adj.has(r.to)) adj.set(r.to, []);
    adj.get(r.from).push({ id: r.id, to: r.to, len: r.length });
    adj.get(r.to).push({ id: r.id, to: r.from, len: r.length });
  }
  const usedEdges = new Set();
  let best = 0;

  function dfs(city, acc) {
    if (acc > best) best = acc;
    for (const edge of adj.get(city) || []) {
      if (usedEdges.has(edge.id)) continue;
      usedEdges.add(edge.id);
      dfs(edge.to, acc + edge.len);
      usedEdges.delete(edge.id);
    }
  }

  for (const startCity of adj.keys()) {
    dfs(startCity, 0);
  }
  return best;
}

export function getPlayerClaimedRoutes(game, playerId) {
  return TTR_ROUTES.filter((r) => game.claimed[r.id] === playerId);
}

export function canPlayerClaimRoute(game, player, route) {
  if (!game || !player || !route) return { ok: false, reason: 'ไม่พบเส้นทาง' };
  if (game.claimed[route.id]) return { ok: false, reason: 'เส้นทางนี้ถูกยึดแล้ว' };
  if (player.trainsLeft < route.length) return { ok: false, reason: `รถไฟเหลือไม่พอ (${player.trainsLeft}/${route.length})` };

  if (route.isDouble) {
    const twin = TTR_ROUTES.find((r) => r.pairId === route.pairId && r.id !== route.id);
    const twinOwner = twin ? game.claimed[twin.id] : null;
    if (twinOwner) {
      if (game.players.length <= 3) {
        return { ok: false, reason: 'เกม 2–3 คนยึดรางคู่ได้เพียง 1 เส้น' };
      }
      if (twinOwner === player.id) {
        return { ok: false, reason: 'ไม่สามารถยึดรางคู่ทั้ง 2 เส้นคนเดียวได้' };
      }
    }
  }

  const counts = countTrainCards(player.hand);
  const locos = counts.loco || 0;
  if (route.color !== 'gray') {
    if ((counts[route.color] || 0) + locos < route.length) {
      return { ok: false, reason: 'การ์ดสีและหัวจักรไม่พอ' };
    }
    return { ok: true, validColors: [route.color] };
  }

  const validColors = [];
  for (const c of ['pink', 'white', 'blue', 'yellow', 'orange', 'black', 'red', 'green']) {
    if ((counts[c] || 0) + locos >= route.length) validColors.push(c);
  }
  // Allow paying purely with locomotives on gray routes if locos >= length
  if (locos >= route.length && !validColors.includes('loco')) {
    validColors.push('loco');
  }
  if (validColors.length === 0) return { ok: false, reason: 'การ์ดในมือไม่พอสำหรับเส้นทางสีเทานี้' };
  return { ok: true, validColors };
}

export function countTrainCards(hand) {
  const counts = {};
  for (const c of TTR_COLOR_ORDER) counts[c] = 0;
  for (const card of hand || []) {
    if (counts[card] !== undefined) counts[card] += 1;
  }
  return counts;
}

export function createTtrGame(lobbyPlayers, options = {}) {
  const botDifficulty = normalizeTtrBotDifficulty(options.botDifficulty, 'hard');
  const ordered = shuffle(lobbyPlayers);
  const trainDeck = shuffle(buildTtrTrainDeck());
  const ticketDeck = shuffle(TTR_TICKETS.map((t) => ({ ...t })));

  const players = ordered.map((p) => {
    const hand = [];
    for (let i = 0; i < 4; i += 1) {
      const card = trainDeck.pop();
      if (card) hand.push(card);
    }
    const offeredTickets = [];
    for (let i = 0; i < 3; i += 1) {
      const tk = ticketDeck.pop();
      if (tk) offeredTickets.push(tk);
    }
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      isBot: Boolean(p.isBot),
      score: 0,
      trainsLeft: TTR_STARTING_TRAINS,
      hand,
      tickets: [],
      offeredTickets,
      initialDone: false,
    };
  });

  const game = {
    gameType: 'ttr',
    botDifficulty,
    phase: 'initial_tickets',
    turnNumber: 1,
    currentTurnIndex: 0,
    drawsLeft: 2,
    pendingTicketPlayerId: null,
    finalRoundTriggerId: null,
    finalTurnsRemaining: null,
    trainDeck,
    trainDiscard: [],
    faceUpTrains: [null, null, null, null, null],
    ticketDeck,
    claimed: {},
    winnerIds: [],
    finalScores: [],
    longestPathLength: 0,
    longestPathPlayerIds: [],
    logs: [],
    logSeq: 0,
    players,
  };

  refillAndValidateFaceUp(game, false);
  addLog(game, '🚂 เริ่มเกม Ticket to Ride (USA)! ทุกคนเลือกเก็บตั๋วภารกิจอย่างน้อย 2 จาก 3 ใบ', 'round');
  return game;
}

export function getTtrCurrentPlayer(game) {
  if (!game || game.phase === 'gameover') return null;
  if (game.phase === 'initial_tickets') {
    return game.players.find((p) => !p.initialDone) || null;
  }
  if (game.pendingTicketPlayerId) {
    return game.players.find((p) => p.id === game.pendingTicketPlayerId) || null;
  }
  return game.players[game.currentTurnIndex] || null;
}

function finalizeTtrGame(game) {
  const pathResults = game.players.map((p) => {
    const claimed = getPlayerClaimedRoutes(game, p.id);
    const longestPath = computeLongestContinuousPath(claimed);
    const routeScore = p.score;
    let ticketBonus = 0;
    let ticketPenalty = 0;
    let completedCount = 0;
    let failedCount = 0;
    const ticketDetails = p.tickets.map((tk) => {
      const done = isCitiesConnected(claimed, tk.from, tk.to);
      if (done) {
        ticketBonus += tk.points;
        completedCount += 1;
      } else {
        ticketPenalty += tk.points;
        failedCount += 1;
      }
      return { ...tk, completed: done };
    });
    return {
      player: p,
      routeScore,
      ticketBonus,
      ticketPenalty,
      completedCount,
      failedCount,
      ticketDetails,
      longestPath,
    };
  });

  const maxLen = Math.max(0, ...pathResults.map((r) => r.longestPath));
  const longestWinners = maxLen > 0 ? pathResults.filter((r) => r.longestPath === maxLen).map((r) => r.player.id) : [];

  game.longestPathLength = maxLen;
  game.longestPathPlayerIds = longestWinners;

  game.finalScores = pathResults
    .map((r) => {
      const hasLongest = longestWinners.includes(r.player.id);
      const longestBonus = hasLongest ? 10 : 0;
      const total = r.routeScore + r.ticketBonus - r.ticketPenalty + longestBonus;
      r.player.score = total;
      return {
        id: r.player.id,
        name: r.player.name,
        color: r.player.color,
        routeScore: r.routeScore,
        ticketBonus: r.ticketBonus,
        ticketPenalty: r.ticketPenalty,
        completedCount: r.completedCount,
        failedCount: r.failedCount,
        ticketDetails: r.ticketDetails,
        longestPath: r.longestPath,
        longestBonus,
        total,
      };
    })
    .sort((a, b) => b.total - a.total || b.completedCount - a.completedCount || b.longestPath - a.longestPath);

  const topTotal = game.finalScores[0]?.total ?? 0;
  const topCompleted = game.finalScores[0]?.completedCount ?? 0;
  const tiedTop = game.finalScores.filter((s) => s.total === topTotal);
  const maxCompAmongTied = Math.max(...tiedTop.map((s) => s.completedCount));
  const afterCompTie = tiedTop.filter((s) => s.completedCount === maxCompAmongTied);
  const maxLongAmongTied = Math.max(...afterCompTie.map((s) => (s.longestBonus > 0 ? 1 : 0)));
  game.winnerIds = afterCompTie
    .filter((s) => (s.longestBonus > 0 ? 1 : 0) === maxLongAmongTied)
    .map((s) => s.id);

  game.phase = 'gameover';
  const winNames = game.finalScores.filter((s) => game.winnerIds.includes(s.id)).map((s) => s.name).join(', ');
  addLog(game, `🏆 จบเกม Ticket to Ride! ผู้ชนะคือ ${winNames} (${topTotal} คะแนน)`, 'victory');
}

function advanceTtrTurn(game, justFinishedPlayer) {
  // Check final round trigger (trainsLeft <= 2)
  if (!game.finalRoundTriggerId && justFinishedPlayer.trainsLeft <= 2) {
    game.finalRoundTriggerId = justFinishedPlayer.id;
    // Everyone gets 1 more turn INCLUDING the triggering player (N total turns remaining starting with next player)
    game.finalTurnsRemaining = game.players.length;
    addLog(
      game,
      `⚠️ ${justFinishedPlayer.name} เหลือรถไฟ ${justFinishedPlayer.trainsLeft} คัน! เข้าสู่รอบสุดท้าย (ทุกคนได้เล่นอีก 1 เทิร์น)`,
      'round'
    );
  } else if (game.finalRoundTriggerId) {
    game.finalTurnsRemaining -= 1;
    if (game.finalTurnsRemaining <= 0) {
      finalizeTtrGame(game);
      return;
    }
  }

  game.currentTurnIndex = (game.currentTurnIndex + 1) % game.players.length;
  game.turnNumber += 1;
  game.drawsLeft = 2;
  game.pendingTicketPlayerId = null;
}

export function applyTtrAction(game, playerId, action) {
  if (!game || game.phase === 'gameover') throw new Error('เกมจบแล้ว');
  const t = action?.type;

  if (game.phase === 'initial_tickets') {
    const p = game.players.find((pl) => pl.id === playerId);
    if (!p || p.initialDone) throw new Error('คุณเลือกตั๋วเริ่มต้นไปแล้ว');
    if (t !== 'keep_tickets') throw new Error('กรุณาเลือกเก็บตั๋วอย่างน้อย 2 ใบ');
    const keepIds = new Set(Array.isArray(action.ticketIds) ? action.ticketIds : []);
    const kept = p.offeredTickets.filter((tk) => keepIds.has(tk.id));
    if (kept.length < 2) throw new Error('ต้องเก็บตั๋วเริ่มต้นอย่างน้อย 2 ใบ');
    const returned = p.offeredTickets.filter((tk) => !keepIds.has(tk.id));
    p.tickets.push(...kept);
    game.ticketDeck.unshift(...returned); // back to bottom
    p.offeredTickets = [];
    p.initialDone = true;
    addLog(game, `🎫 ${p.name} เก็บตั๋วเริ่มต้น ${kept.length} ใบ`, 'info');
    if (game.players.every((pl) => pl.initialDone)) {
      game.phase = 'playing';
      game.drawsLeft = 2;
      addLog(game, `🚦 เริ่มวางรางจริง! ตาแรกของ ${game.players[0].name}`, 'round');
    }
    return game;
  }

  const cur = game.players[game.currentTurnIndex];
  if (!cur || cur.id !== playerId) throw new Error('ยังไม่ถึงตาของคุณ');

  if (game.pendingTicketPlayerId) {
    if (game.pendingTicketPlayerId !== playerId || t !== 'keep_tickets') {
      throw new Error('กรุณาเลือกเก็บตั๋วอย่างน้อย 1 ใบ');
    }
    const keepIds = new Set(Array.isArray(action.ticketIds) ? action.ticketIds : []);
    const kept = cur.offeredTickets.filter((tk) => keepIds.has(tk.id));
    if (kept.length < 1) throw new Error('ต้องเก็บตั๋วอย่างน้อย 1 ใบ');
    const returned = cur.offeredTickets.filter((tk) => !keepIds.has(tk.id));
    cur.tickets.push(...kept);
    game.ticketDeck.unshift(...returned);
    cur.offeredTickets = [];
    game.pendingTicketPlayerId = null;
    addLog(game, `🎫 ${cur.name} เก็บตั๋วภารกิจเพิ่ม ${kept.length} ใบ`, 'ticket');
    advanceTtrTurn(game, cur);
    return game;
  }

  if (t === 'draw_train_faceup') {
    const slotIdx = Number(action.slotIndex);
    if (!Number.isInteger(slotIdx) || slotIdx < 0 || slotIdx > 4) throw new Error('ช่องการ์ดรถไฟไม่ถูกต้อง');
    const card = game.faceUpTrains[slotIdx];
    if (!card) throw new Error('ไม่มีการ์ดในช่องนี้');
    if (card === 'loco' && game.drawsLeft < 2) {
      throw new Error('ห้ามหยิบหัวจักรหงายหน้าเป็นใบที่ 2 ในเทิร์นเดียวกัน');
    }
    game.consecutivePasses = 0;
    cur.hand.push(card);
    game.faceUpTrains[slotIdx] = null;
    refillAndValidateFaceUp(game, true);
    if (card === 'loco') {
      addLog(game, `🚂 ${cur.name} หยิบหัวจักรหงายหน้า (ใช้ครบ 2 สิทธิ์)`, 'draw');
      advanceTtrTurn(game, cur);
    } else {
      game.drawsLeft -= 1;
      addLog(
        game,
        `🎴 ${cur.name} หยิบการ์ดรถไฟสี ${TTR_TRAIN_COLORS[card]?.name || card} จากหน้าตลาด`,
        'draw'
      );
      if (game.drawsLeft <= 0) advanceTtrTurn(game, cur);
    }
    return game;
  }

  if (t === 'draw_train_deck') {
    const card = drawFromTrainDeck(game);
    if (!card) {
      if (game.drawsLeft === 2 && game.faceUpTrains.every((c) => !c)) {
        throw new Error('การ์ดรถไฟหมดกองแล้ว');
      }
      // If deck+discard empty on 2nd draw, gracefully finish turn
      if (game.drawsLeft < 2) {
        addLog(game, `🎴 ${cur.name} กองจั่วหมดในสิทธิ์ที่ 2 จึงจบเทิร์น`, 'draw');
        advanceTtrTurn(game, cur);
        return game;
      }
      throw new Error('กองจั่วการ์ดรถไฟหมดแล้ว');
    }
    game.consecutivePasses = 0;
    cur.hand.push(card);
    game.drawsLeft -= 1;
    addLog(game, `🃏 ${cur.name} จั่วการ์ดรถไฟลับ 1 ใบจากกอง`, 'draw');
    if (game.drawsLeft <= 0) advanceTtrTurn(game, cur);
    return game;
  }

  if (t === 'claim_route') {
    if (game.drawsLeft < 2) {
      throw new Error('จั่วการ์ดรถไฟค้างอยู่ กรุณาจั่วใบที่ 2 ให้ครบก่อน');
    }
    const route = TTR_ROUTES.find((r) => r.id === action.routeId);
    const check = canPlayerClaimRoute(game, cur, route);
    if (!check.ok) throw new Error(check.reason);

    let payColor = route.color === 'gray' ? String(action.payColor || check.validColors[0]) : route.color;
    if (!check.validColors.includes(payColor)) {
      throw new Error('สีการ์ดที่เลือกไม่ตรงกับเส้นทางหรือมีในมือไม่พอ');
    }
    const counts = countTrainCards(cur.hand);
    const colorAvail = payColor === 'loco' ? 0 : counts[payColor] || 0;
    const minLocos = Math.max(0, route.length - colorAvail);
    const maxLocos = Math.min(route.length, counts.loco || 0);
    let locoCount = action.locoCount !== undefined ? Number(action.locoCount) : minLocos;
    if (!Number.isInteger(locoCount) || locoCount < minLocos || locoCount > maxLocos) {
      throw new Error('จำนวนหัวจักร (Locomotive) ที่จ่ายไม่ถูกต้อง');
    }
    const colorNeeded = route.length - locoCount;

    // Deduct cards into discard pile
    let remColor = colorNeeded;
    let remLoco = locoCount;
    const nextHand = [];
    for (const c of cur.hand) {
      if (remLoco > 0 && c === 'loco') {
        remLoco -= 1;
        game.trainDiscard.push('loco');
      } else if (remColor > 0 && c === payColor) {
        remColor -= 1;
        game.trainDiscard.push(payColor);
      } else {
        nextHand.push(c);
      }
    }
    game.consecutivePasses = 0;
    cur.hand = nextHand;
    cur.trainsLeft -= route.length;
    const pts = TTR_ROUTE_POINTS[route.length] || 0;
    cur.score += pts;
    game.claimed[route.id] = cur.id;
    refillAndValidateFaceUp(game, false);

    addLog(
      game,
      `🛤️ ${cur.name} วางราง ${TTR_CITIES[route.from]?.name || route.from} ↔ ${TTR_CITIES[route.to]?.name || route.to} (${route.length} คัน, +${pts} แต้ม)`,
      'claim'
    );
    advanceTtrTurn(game, cur);
    return game;
  }

  if (t === 'draw_tickets') {
    if (game.drawsLeft < 2) throw new Error('จั่วการ์ดรถไฟค้างอยู่ กรุณาจั่วใบที่ 2 ให้ครบก่อน');
    if (game.ticketDeck.length === 0) throw new Error('กองตั๋วภารกิจหมดแล้ว');
    game.consecutivePasses = 0;
    const drawn = [];
    for (let i = 0; i < 3 && game.ticketDeck.length > 0; i += 1) {
      drawn.push(game.ticketDeck.pop());
    }
    cur.offeredTickets = drawn;
    game.pendingTicketPlayerId = cur.id;
    addLog(game, `🎫 ${cur.name} จั่วตั๋วภารกิจใหม่ ${drawn.length} ใบเพื่อเลือกเก็บ`, 'ticket');
    return game;
  }

  if (t === 'skip_second_draw') {
    if (
      game.drawsLeft === 1 &&
      game.trainDeck.length + game.trainDiscard.length === 0 &&
      !game.faceUpTrains.some((c) => c && c !== 'loco')
    ) {
      addLog(game, `🎴 ${cur.name} ไม่มีการ์ดสีให้จั่วเพิ่ม จึงจบเทิร์น`, 'draw');
      advanceTtrTurn(game, cur);
      return game;
    }
    throw new Error('ยังมีการ์ดให้จั่วต่อได้');
  }

  if (t === 'pass_turn') {
    if (
      game.drawsLeft === 2 &&
      game.trainDeck.length + game.trainDiscard.length === 0 &&
      !game.faceUpTrains.some(Boolean) &&
      game.ticketDeck.length === 0 &&
      !TTR_ROUTES.some((r) => canPlayerClaimRoute(game, cur, r).ok)
    ) {
      game.consecutivePasses = (game.consecutivePasses || 0) + 1;
      addLog(game, `⏭️ ${cur.name} ไม่มีการ์ดให้จั่วหรือเส้นทางที่วางได้ จึงผ่านเทิร์น`, 'draw');
      if (game.consecutivePasses >= game.players.length) {
        finalizeTtrGame(game);
      } else {
        advanceTtrTurn(game, cur);
      }
      return game;
    }
    throw new Error('ยังมีการกระทำที่ทำได้อยู่');
  }

  throw new Error('คำสั่งไม่ถูกต้อง');
}

export function sanitizeTtrStateForPlayer(game, viewerId) {
  if (!game) return null;
  const activePlayer = getTtrCurrentPlayer(game);
  const revealAll = game.phase === 'gameover';

  return {
    gameType: 'ttr',
    botDifficulty: game.botDifficulty,
    phase: game.phase,
    turnNumber: game.turnNumber,
    currentTurnIndex: game.currentTurnIndex,
    currentTurnPlayerId: activePlayer?.id || null,
    drawsLeft: game.drawsLeft,
    pendingTicketPlayerId: game.pendingTicketPlayerId,
    finalRoundTriggerId: game.finalRoundTriggerId,
    finalTurnsRemaining: game.finalTurnsRemaining,
    trainDeckCount: game.trainDeck.length,
    trainDiscardCount: game.trainDiscard.length,
    faceUpTrains: game.faceUpTrains,
    ticketDeckCount: game.ticketDeck.length,
    claimed: game.claimed,
    winnerIds: game.winnerIds,
    finalScores: game.finalScores,
    longestPathLength: game.longestPathLength,
    longestPathPlayerIds: game.longestPathPlayerIds,
    logs: game.logs,
    players: game.players.map((p) => {
      const isSelf = p.id === viewerId;
      const myClaimed = getPlayerClaimedRoutes(game, p.id);
      const ticketsWithStatus =
        isSelf || revealAll
          ? p.tickets.map((tk) => ({
              ...tk,
              completed: isCitiesConnected(myClaimed, tk.from, tk.to),
            }))
          : [];
      return {
        id: p.id,
        name: p.name,
        color: p.color,
        isBot: p.isBot,
        score: p.score,
        trainsLeft: p.trainsLeft,
        handCount: p.hand.length,
        hand: isSelf ? p.hand : [],
        handCounts: isSelf ? countTrainCards(p.hand) : null,
        ticketCount: p.tickets.length,
        tickets: ticketsWithStatus,
        offeredTickets: isSelf ? p.offeredTickets : [],
        offeredTicketCount: p.offeredTickets.length,
        initialDone: p.initialDone,
      };
    }),
  };
}

// --- Smart Shortest-Path AI Bot (Easy / Normal / Hard / Master) ---

function findShortestRemainingRoutes(game, player, targetFrom, targetTo) {
  // Dijkstra over city graph: player's own claimed routes cost 0; unclaimed legal routes cost length; blocked cost Inf
  const dist = new Map([[targetFrom, 0]]);
  const prev = new Map();
  const visited = new Set();

  while (true) {
    let u = null;
    let bestD = Infinity;
    for (const [city, d] of dist.entries()) {
      if (!visited.has(city) && d < bestD) {
        bestD = d;
        u = city;
      }
    }
    if (!u || u === targetTo) break;
    visited.add(u);

    for (const r of TTR_ROUTES) {
      if (r.from !== u && r.to !== u) continue;
      const v = r.from === u ? r.to : r.from;
      let cost = Infinity;
      if (game.claimed[r.id] === player.id) {
        cost = 0;
      } else if (!game.claimed[r.id]) {
        // Respect 2-3p / 4-5p double-route locks
        let locked = false;
        if (r.isDouble) {
          const twin = TTR_ROUTES.find((t) => t.pairId === r.pairId && t.id !== r.id);
          const owner = twin ? game.claimed[twin.id] : null;
          if (owner && (game.players.length <= 3 || owner === player.id)) locked = true;
        }
        if (!locked && r.length <= player.trainsLeft) {
          cost = r.length;
        }
      }
      if (cost === Infinity) continue;
      const nd = bestD + cost;
      if (nd < (dist.get(v) ?? Infinity)) {
        dist.set(v, nd);
        prev.set(v, { from: u, route: r });
      }
    }
  }

  if (!Number.isFinite(dist.get(targetTo))) return null;
  const needed = [];
  let cur = targetTo;
  while (cur !== targetFrom) {
    const step = prev.get(cur);
    if (!step) break;
    if (game.claimed[step.route.id] !== player.id) needed.push(step.route);
    cur = step.from;
  }
  return { totalCarsNeeded: dist.get(targetTo), routes: needed };
}

export function computeTtrBotAction(game, botId) {
  if (!game || game.phase === 'gameover') return null;

  if (game.phase === 'initial_tickets') {
    const bot = game.players.find((p) => p.id === botId);
    if (!bot || bot.initialDone) return null;
    const sorted = [...bot.offeredTickets].sort((a, b) => a.points - b.points);
    const keepCount = bot.offeredTickets.length <= 2 ? bot.offeredTickets.length : game.botDifficulty === 'easy' ? 2 : sorted[2].points <= 13 ? 3 : 2;
    const kept = sorted.slice(0, keepCount).map((t) => t.id);
    if (kept.length < 2) return { type: 'keep_tickets', ticketIds: bot.offeredTickets.slice(0, 2).map((t) => t.id) };
    return { type: 'keep_tickets', ticketIds: kept };
  }

  const cur = game.players[game.currentTurnIndex];
  if (!cur || cur.id !== botId) return null;
  const diff = game.botDifficulty || 'hard';

  if (game.pendingTicketPlayerId === botId) {
    const myClaimed = getPlayerClaimedRoutes(game, cur.id);
    const doneOnes = cur.offeredTickets.filter((tk) => isCitiesConnected(myClaimed, tk.from, tk.to));
    if (doneOnes.length > 0) return { type: 'keep_tickets', ticketIds: doneOnes.map((t) => t.id) };
    const sorted = [...cur.offeredTickets].sort((a, b) => a.points - b.points);
    return { type: 'keep_tickets', ticketIds: [sorted[0].id] };
  }

  const myClaimed = getPlayerClaimedRoutes(game, cur.id);
  const incompleteTickets = cur.tickets.filter((tk) => !isCitiesConnected(myClaimed, tk.from, tk.to));
  const desiredRoutes = new Set();
  const desiredColors = new Set();
  for (const tk of incompleteTickets) {
    const path = findShortestRemainingRoutes(game, cur, tk.from, tk.to);
    if (path) {
      for (const r of path.routes) {
        desiredRoutes.add(r.id);
        if (r.color !== 'gray') desiredColors.add(r.color);
      }
    }
  }

  // Only on first draw (drawsLeft === 2) consider claiming routes or drawing tickets
  if (game.drawsLeft === 2) {
    const legalClaims = [];
    for (const r of TTR_ROUTES) {
      const chk = canPlayerClaimRoute(game, cur, r);
      if (!chk.ok) continue;
      let priority = (TTR_ROUTE_POINTS[r.length] || 0) * 1.2;
      if (desiredRoutes.has(r.id)) priority += 25 + r.length * 2;
      else if (cur.trainsLeft <= 12 || incompleteTickets.length === 0) priority += r.length * 3;
      else if (r.length <= 2 && desiredRoutes.size > 0 && cur.hand.length < 10) priority -= 12;

      if (diff === 'easy') priority += Math.random() * 14;
      // Pick pay color preserving colors needed for other routes
      let payColor = chk.validColors[0];
      if (r.color === 'gray') {
        const counts = countTrainCards(cur.hand);
        payColor =
          chk.validColors
            .slice()
            .sort((a, b) => {
              const aWant = desiredColors.has(a) ? -3 : 0;
              const bWant = desiredColors.has(b) ? -3 : 0;
              const aLoco = a === 'loco' ? -8 : 0;
              const bLoco = b === 'loco' ? -8 : 0;
              return (counts[b] || 0) + bWant + bLoco - ((counts[a] || 0) + aWant + aLoco);
            })[0] || chk.validColors[0];
      }
      legalClaims.push({ route: r, payColor, priority });
    }

    legalClaims.sort((a, b) => b.priority - a.priority);
    const bestClaim = legalClaims[0];
    const shouldClaimNow =
      bestClaim &&
      (desiredRoutes.has(bestClaim.route.id) ||
        cur.hand.length >= 9 ||
        bestClaim.route.length >= 4 ||
        cur.trainsLeft <= 10 ||
        (game.trainDeck.length === 0 && game.trainDiscard.length === 0 && game.faceUpTrains.every((x) => !x)));

    if (shouldClaimNow) {
      const counts = countTrainCards(cur.hand);
      const colorAvail = bestClaim.payColor === 'loco' ? 0 : counts[bestClaim.payColor] || 0;
      const locoCount = Math.max(0, bestClaim.route.length - colorAvail);
      return {
        type: 'claim_route',
        routeId: bestClaim.route.id,
        payColor: bestClaim.payColor,
        locoCount,
      };
    }

    // Draw tickets if all tickets done and plenty of trains + ticketDeck non-empty
    if (incompleteTickets.length === 0 && cur.trainsLeft >= 14 && game.ticketDeck.length > 0 && diff !== 'easy') {
      return { type: 'draw_tickets' };
    }
  }

  // Draw Train Cards (1st or 2nd draw)
  const faceUp = game.faceUpTrains || [];
  let bestSlot = -1;
  let bestSlotScore = -1;
  for (let i = 0; i < 5; i += 1) {
    const c = faceUp[i];
    if (!c) continue;
    if (c === 'loco' && game.drawsLeft < 2) continue;
    let sc = desiredColors.has(c) ? 8 : 2;
    if (c === 'loco') sc = game.drawsLeft === 2 ? (desiredColors.size > 0 && diff !== 'easy' ? 7.5 : 5) : -99;
    if (diff === 'easy') sc += Math.random() * 5;
    if (sc > bestSlotScore) {
      bestSlotScore = sc;
      bestSlot = i;
    }
  }

  const counts = countTrainCards(cur.hand);
  if (bestSlot >= 0 && (bestSlotScore >= 6 || game.trainDeck.length + game.trainDiscard.length === 0)) {
    return { type: 'draw_train_faceup', slotIndex: bestSlot };
  }
  if (game.trainDeck.length + game.trainDiscard.length > 0) {
    return { type: 'draw_train_deck' };
  }
  if (game.drawsLeft === 1) {
    return { type: 'skip_second_draw' };
  }
  if (bestSlot >= 0) {
    return { type: 'draw_train_faceup', slotIndex: bestSlot };
  }

  // Ultimate fallback: claim ANY affordable route if hand is stacked and deck+faceUp empty
  for (const r of TTR_ROUTES) {
    const chk = canPlayerClaimRoute(game, cur, r);
    if (chk.ok) {
      const payColor = chk.validColors[0];
      const avail = payColor === 'loco' ? 0 : counts[payColor] || 0;
      return {
        type: 'claim_route',
        routeId: r.id,
        payColor,
        locoCount: Math.max(0, r.length - avail),
      };
    }
  }
  if (game.ticketDeck.length > 0 && game.drawsLeft === 2) return { type: 'draw_tickets' };
  if (game.drawsLeft === 2) return { type: 'pass_turn' };
  return null;
}
