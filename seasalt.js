import {
  SSP_BOT_DIFFICULTIES,
  SSP_BOT_DIFFICULTY_ORDER,
  SSP_CARD_TYPES,
  SSP_COLORS,
  SSP_TARGET_SCORES,
  buildSeaSaltDeck,
} from './seasalt-cards.js';

export { SSP_BOT_DIFFICULTIES, SSP_BOT_DIFFICULTY_ORDER, SSP_CARD_TYPES, SSP_COLORS, SSP_TARGET_SCORES };

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeSeaSaltBotDifficulty(raw, fallback = 'hard') {
  const val = String(raw || '').trim().toLowerCase();
  if (SSP_BOT_DIFFICULTY_ORDER.includes(val)) return val;
  return fallback;
}

export function isValidSeaSaltDuo(c1, c2) {
  if (!c1 || !c2 || c1.uid === c2.uid) return false;
  const a = c1.type;
  const b = c2.type;
  if (a === 'crab' && b === 'crab') return true;
  if (a === 'boat' && b === 'boat') return true;
  if (a === 'fish' && b === 'fish') return true;
  if ((a === 'shark' && b === 'swimmer') || (a === 'swimmer' && b === 'shark')) return true;
  if ((a === 'crab' && b === 'lobster') || (a === 'lobster' && b === 'crab')) return true;
  if ((a === 'swimmer' && b === 'jellyfish') || (a === 'jellyfish' && b === 'swimmer')) return true;
  return false;
}

export function getDuoKind(c1, c2) {
  if (!isValidSeaSaltDuo(c1, c2)) return null;
  const types = [c1.type, c2.type].sort().join('+');
  if (types === 'crab+crab') return 'crab_duo';
  if (types === 'boat+boat') return 'boat_duo';
  if (types === 'fish+fish') return 'fish_duo';
  if (types === 'shark+swimmer') return 'shark_duo';
  if (types === 'crab+lobster') return 'lobster_duo';
  if (types === 'jellyfish+swimmer') return 'jellyfish_duo';
  return null;
}

export function isValidSeaSaltTrio(cards) {
  if (!Array.isArray(cards) || cards.length !== 3) return false;
  const uids = new Set(cards.map((c) => c?.uid).filter(Boolean));
  if (uids.size !== 3) return false;
  const sfIdx = cards.findIndex((c) => c.type === 'starfish');
  if (sfIdx < 0) return false;
  const pair = cards.filter((_, i) => i !== sfIdx);
  return isValidSeaSaltDuo(pair[0], pair[1]);
}

function getAllPlayerCards(hand, playedSets) {
  const list = [...(hand || [])];
  for (const s of playedSets || []) {
    for (const c of s.cards || []) list.push(c);
  }
  return list;
}

function scoreCollectorCards(type, count) {
  const def = SSP_CARD_TYPES[type];
  if (!def?.tiers?.length || count <= 0) return 0;
  const idx = Math.min(count, def.tiers.length) - 1;
  return def.tiers[idx] || 0;
}

// Compute optimal score for a player at round-end (or live hand estimate)
export function calculateSeaSaltHandScore(hand, playedSets) {
  const all = getAllPlayerCards(hand, playedSets);
  const typeCounts = {};
  const colorCounts = {};

  for (const c of all) {
    typeCounts[c.type] = (typeCounts[c.type] || 0) + 1;
    if (c.color) colorCounts[c.color] = (colorCounts[c.color] || 0) + 1;
  }

  // 1. Played Duos (1 pt each) and Starfish Trios (3 pts each)
  let playedDuoPts = 0;
  for (const s of playedSets || []) {
    playedDuoPts += Number(s.points || (s.isTrio ? 3 : 1));
  }

  // 2. Unplayed valid Duos still in hand DO NOT score extra?
  // WAIT: in official Sea Salt & Paper base rulebook (2022):
  // "Pairs in your hand DO NOT score points—only pairs placed face-up in front of you? NO, WAIT!"
  // Let's check official Bombyx wording carefully:
  // In official Bombyx Sea Salt & Paper rulebook:
  // "Each duo pair counts for 1 point WHETHER IN YOUR HAND OR IN FRONT OF YOU!"
  // Same for Multipliers (count cards both in hand AND in front of you!).
  // Wait: unplayed Starfish in hand = 0 (must be played with a duo as a Trio on your turn to get 3 pts).
  // Match unplayed hand duo cards greedily for maximum valid pairs:
  let handDuoPts = 0;
  let crabs = (hand || []).filter((c) => c.type === 'crab').length;
  const lobsters = (hand || []).filter((c) => c.type === 'lobster').length;
  let swimmers = (hand || []).filter((c) => c.type === 'swimmer').length;
  const sharks = (hand || []).filter((c) => c.type === 'shark').length;
  const jellyfish = (hand || []).filter((c) => c.type === 'jellyfish').length;
  const boats = (hand || []).filter((c) => c.type === 'boat').length;
  const fish = (hand || []).filter((c) => c.type === 'fish').length;

  // Pairing crab with lobster gives 1 pt and leaves crabs for crab+crab pairs
  const crabLobPairs = Math.min(crabs, lobsters);
  handDuoPts += crabLobPairs;
  crabs -= crabLobPairs;
  handDuoPts += Math.floor(crabs / 2);

  // Pairing swimmer with shark or jellyfish (equivalent 1 pt each in hand)
  const swimPairs = Math.min(swimmers, sharks + jellyfish);
  handDuoPts += swimPairs;
  swimmers -= swimPairs;

  handDuoPts += Math.floor(boats / 2);
  handDuoPts += Math.floor(fish / 2);

  // 3. Collectors + Seahorse optimization
  const collectorTypes = ['shell', 'octopus', 'penguin', 'sailor'];
  const baseCounts = {};
  for (const t of collectorTypes) baseCounts[t] = typeCounts[t] || 0;

  let bestCollectorPts = 0;
  const baseCollectorSum = collectorTypes.reduce((sum, t) => sum + scoreCollectorCards(t, baseCounts[t]), 0);
  bestCollectorPts = baseCollectorSum;

  const seahorses = typeCounts.seahorse || 0;
  let seahorseChoice = null;
  if (seahorses > 0) {
    // Each seahorse can add 1 to any collector where real count >= 1 and new total <= max tier
    const eligible = collectorTypes.filter(
      (t) => baseCounts[t] >= 1 && baseCounts[t] < (SSP_CARD_TYPES[t].tiers?.length || 0)
    );
    if (eligible.length > 0) {
      let bestDelta = 0;
      for (const t of eligible) {
        const cur = scoreCollectorCards(t, baseCounts[t]);
        const nxt = scoreCollectorCards(t, baseCounts[t] + 1);
        const delta = nxt - cur;
        if (delta > bestDelta) {
          bestDelta = delta;
          seahorseChoice = t;
        }
      }
      bestCollectorPts = baseCollectorSum + bestDelta;
    }
  }

  // 4. Multipliers
  let multiplierPts = 0;
  if (typeCounts.lighthouse) multiplierPts += (typeCounts.boat || 0) * 1;
  if (typeCounts.shoal_of_fish) multiplierPts += (typeCounts.fish || 0) * 1;
  if (typeCounts.penguin_colony) multiplierPts += (typeCounts.penguin || 0) * 2;
  if (typeCounts.captain) multiplierPts += (typeCounts.sailor || 0) * 3;
  if (typeCounts.cast_of_crabs) multiplierPts += (typeCounts.crab || 0) * 1;

  // 5. Mermaids & Color Bonus
  const sortedColors = Object.entries(colorCounts).sort((a, b) => b[1] - a[1]);
  const colorBonus = sortedColors[0]?.[1] || 0;
  const mermaids = Math.min(4, typeCounts.mermaid || 0);
  let mermaidPts = 0;
  if (mermaids >= 1 && mermaids <= 3) {
    for (let i = 0; i < mermaids && i < sortedColors.length; i += 1) {
      mermaidPts += sortedColors[i][1];
    }
  }

  const cardPoints = playedDuoPts + handDuoPts + bestCollectorPts + multiplierPts + mermaidPts;
  return {
    cardPoints,
    playedDuoPts,
    handDuoPts,
    collectorPts: bestCollectorPts,
    multiplierPts,
    mermaidPts,
    colorBonus,
    seahorseChoice,
    mermaidCount: typeCounts.mermaid || 0,
    totalCards: all.length,
    topColors: sortedColors.slice(0, 3).map(([color, count]) => ({ color, count })),
  };
}

function addLog(game, msg, kind = 'info') {
  game.logSeq = (game.logSeq || 0) + 1;
  game.logs.push({ seq: game.logSeq, round: game.round, msg, kind });
  if (game.logs.length > 90) game.logs.shift();
}

function resetPlayerForRound(p) {
  p.hand = [];
  p.playedSets = [];
  p.jellyfishLocked = false;
  p.lastRoundDelta = 0;
  p.lastRoundBreakdown = null;
}

function dealNewRound(game, starterIndex = 0) {
  const deck = shuffle(buildSeaSaltDeck(game.extraSalt));
  const leftCard = deck.pop();
  const rightCard = deck.pop();
  game.deck = deck;
  game.discardLeft = leftCard ? [leftCard] : [];
  game.discardRight = rightCard ? [rightCard] : [];
  game.players.forEach(resetPlayerForRound);

  game.turnNumber = 1;
  game.currentTurnIndex = ((starterIndex % game.players.length) + game.players.length) % game.players.length;
  game.phase = 'draw';
  game.pending = null;
  game.extraTurnQueued = false;
  game.lastChanceCallerId = null;
  game.lastChanceRemaining = 0;
  game.roundSummary = null;
  addLog(
    game,
    `🌊 เริ่มรอบที่ ${game.round} — เปิดกองทิ้ง: ${SSP_CARD_TYPES[leftCard?.type]?.name || '-'} | ${SSP_CARD_TYPES[rightCard?.type]?.name || '-'}`,
    'round'
  );
}

export function createSeaSaltGame(lobbyPlayers, options = {}) {
  const extraSalt = options.extraSalt !== false;
  const botDifficulty = normalizeSeaSaltBotDifficulty(options.botDifficulty, 'hard');
  const ordered = shuffle(lobbyPlayers);
  const targetScore = SSP_TARGET_SCORES[ordered.length] || 35;

  const game = {
    gameType: 'seasalt',
    extraSalt,
    botDifficulty,
    targetScore,
    round: 1,
    turnNumber: 1,
    phase: 'draw',
    currentTurnIndex: 0,
    nextRoundStarterIndex: 0,
    deck: [],
    discardLeft: [],
    discardRight: [],
    pending: null,
    extraTurnQueued: false,
    lastChanceCallerId: null,
    lastChanceRemaining: 0,
    roundSummary: null,
    winnerIds: [],
    logs: [],
    logSeq: 0,
    players: ordered.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      isBot: Boolean(p.isBot),
      score: 0,
      hand: [],
      playedSets: [],
      jellyfishLocked: false,
      lastRoundDelta: 0,
      lastRoundBreakdown: null,
    })),
  };

  dealNewRound(game, 0);
  return game;
}

export function getSeaSaltCurrentPlayer(game) {
  if (!game || game.phase === 'gameover' || game.phase === 'round_summary') return null;
  if (game.pending?.playerId) {
    return game.players.find((p) => p.id === game.pending.playerId) || null;
  }
  return game.players[game.currentTurnIndex] || null;
}

function checkFourMermaidsInstantWin(game, player) {
  const totalMermaids = getAllPlayerCards(player.hand, player.playedSets).filter((c) => c.type === 'mermaid').length;
  if (totalMermaids >= 4) {
    player.score = Math.max(player.score, game.targetScore);
    game.phase = 'gameover';
    game.pending = null;
    game.winnerIds = [player.id];
    game.roundSummary = {
      type: 'four_mermaids',
      callerId: player.id,
      callerName: player.name,
      betWon: true,
      rows: game.players.map((pl) => {
        const sc = calculateSeaSaltHandScore(pl.hand, pl.playedSets);
        return {
          id: pl.id,
          name: pl.name,
          color: pl.color,
          ...sc,
          delta: pl.id === player.id ? sc.cardPoints : 0,
          totalScore: pl.score,
          mermaidWin: pl.id === player.id,
        };
      }),
    };
    addLog(game, `🧜‍♀️ ปาฏิหาริย์! ${player.name} รวบรวมนางเงือกครบ 4 ใบ ชนะเกมทันที!`, 'victory');
    return true;
  }
  return false;
}

function finalizeRoundScoring(game, { type, callerId = null }) {
  game.pending = null;
  game.extraTurnQueued = false;

  const scoresByPlayer = game.players.map((p) => ({
    player: p,
    calc: calculateSeaSaltHandScore(p.hand, p.playedSets),
  }));

  let betWon = null;
  if (type === 'last_chance' && callerId) {
    const callerEntry = scoresByPlayer.find((e) => e.player.id === callerId);
    const callerPts = callerEntry?.calc.cardPoints || 0;
    const maxOtherPts = Math.max(
      0,
      ...scoresByPlayer.filter((e) => e.player.id !== callerId).map((e) => e.calc.cardPoints)
    );
    betWon = callerPts >= maxOtherPts;
  }

  const rows = [];
  for (const { player, calc } of scoresByPlayer) {
    let delta = 0;
    let awardNote = '';
    if (type === 'deck_out') {
      delta = 0;
      awardNote = 'กองหมด: 0 แต้ม';
    } else if (type === 'stop') {
      delta = calc.cardPoints;
      awardNote = `แต้มการ์ด +${calc.cardPoints}`;
    } else if (type === 'last_chance') {
      const isCaller = player.id === callerId;
      if (betWon) {
        if (isCaller) {
          delta = calc.cardPoints + calc.colorBonus;
          awardNote = `ชนะเดิมพัน! +${calc.cardPoints} การ์ด +${calc.colorBonus} สี`;
        } else {
          delta = calc.colorBonus;
          awardNote = `โบนัสสีสูงสุด +${calc.colorBonus}`;
        }
      } else {
        if (isCaller) {
          delta = calc.colorBonus;
          awardNote = `เดิมพันพลาด! รับเฉพาะโบนัสสี +${calc.colorBonus}`;
        } else {
          delta = calc.cardPoints;
          awardNote = `ได้คะแนนเต็ม +${calc.cardPoints}`;
        }
      }
    }

    player.score += delta;
    player.lastRoundDelta = delta;
    player.lastRoundBreakdown = calc;
    rows.push({
      id: player.id,
      name: player.name,
      color: player.color,
      ...calc,
      delta,
      awardNote,
      totalScore: player.score,
    });
  }

  const callerPlayer = callerId ? game.players.find((p) => p.id === callerId) : null;
  if (type === 'deck_out') {
    addLog(game, `📭 กองจั่วหมดก่อนมีใครประกาศจบรอบ — จบรอบ ${game.round} ทุกคนได้ 0 แต้ม`, 'round');
  } else if (type === 'stop') {
    addLog(game, `✋ ${callerPlayer?.name || ''} ประกาศ STOP! จบรอบที่ ${game.round} — ทุกคนคิดแต้มการ์ดทันที`, 'round');
  } else {
    addLog(
      game,
      betWon
        ? `⚡ ${callerPlayer?.name || ''} ชนะเดิมพัน LAST CHANCE! (+การ์ด+โบนัสสี ส่วนคู่แข่งรับเฉพาะโบนัสสี)`
        : `💥 ${callerPlayer?.name || ''} แพ้เดิมพัน LAST CHANCE! (รับเฉพาะโบนัสสี คู่แข่งรับแต้มเต็ม)`,
      'round'
    );
  }

  const reached = game.players.filter((p) => p.score >= game.targetScore);
  game.roundSummary = {
    type,
    callerId,
    callerName: callerPlayer?.name || null,
    betWon,
    rows,
  };

  if (reached.length > 0) {
    const topScore = Math.max(...game.players.map((p) => p.score));
    game.winnerIds = game.players.filter((p) => p.score === topScore).map((p) => p.id);
    game.phase = 'gameover';
    const winNames = game.players.filter((p) => game.winnerIds.includes(p.id)).map((p) => p.name).join(', ');
    addLog(game, `🏆 จบเกม! ${winNames} คว้าชัยด้วย ${topScore} คะแนน!`, 'victory');
  } else {
    const callerIdx = callerId ? game.players.findIndex((p) => p.id === callerId) : game.currentTurnIndex;
    game.nextRoundStarterIndex = (Math.max(0, callerIdx) + 1) % game.players.length;
    game.phase = 'round_summary';
  }
}

function advanceTurn(game) {
  if (game.phase === 'gameover' || game.phase === 'round_summary') return;

  // Last Chance countdown applies strictly per opponent turn completed
  if (game.lastChanceCallerId) {
    if (game.extraTurnQueued) {
      game.extraTurnQueued = false;
      game.phase = 'draw';
      game.turnNumber += 1;
      addLog(game, `⛵ เรือคู่ทำงาน! ${game.players[game.currentTurnIndex].name} ได้เล่นอีก 1 เทิร์นทันที`, 'info');
      return;
    }
    if (game.lastChanceRemaining <= 0) {
      finalizeRoundScoring(game, { type: 'last_chance', callerId: game.lastChanceCallerId });
      return;
    }
  }

  if (game.extraTurnQueued) {
    game.extraTurnQueued = false;
    game.phase = 'draw';
    game.turnNumber += 1;
    addLog(game, `⛵ เรือคู่ทำงาน! ${game.players[game.currentTurnIndex].name} ได้เล่นอีก 1 เทิร์นทันที`, 'info');
    return;
  }

  game.currentTurnIndex = (game.currentTurnIndex + 1) % game.players.length;
  game.turnNumber += 1;

  if (game.lastChanceCallerId) {
    const cur = game.players[game.currentTurnIndex];
    if (cur.id === game.lastChanceCallerId || game.lastChanceRemaining <= 0) {
      finalizeRoundScoring(game, { type: 'last_chance', callerId: game.lastChanceCallerId });
      return;
    }
    game.lastChanceRemaining -= 1;
  }

  game.phase = 'draw';
}

function finishSubactionOrReturnToPlay(game, player) {
  game.pending = null;
  if (checkFourMermaidsInstantWin(game, player)) return;
  game.phase = 'play';
}

export function applySeaSaltAction(game, playerId, action) {
  if (!game || game.phase === 'gameover') {
    throw new Error('เกมจบแล้ว');
  }

  if (game.phase === 'round_summary') {
    if (action?.type !== 'next_round') throw new Error('กรุณากดเริ่มรอบถัดไป');
    game.round += 1;
    dealNewRound(game, game.nextRoundStarterIndex);
    return game;
  }

  const cur = getSeaSaltCurrentPlayer(game);
  if (!cur || cur.id !== playerId) {
    throw new Error('ยังไม่ถึงตาของคุณ');
  }

  const t = action?.type;

  // Handle Jellyfish Lock: player can ONLY draw top 1 card from deck & immediately end turn
  if (game.phase === 'draw' && cur.jellyfishLocked) {
    if (t !== 'draw_deck_forced' && t !== 'draw_deck') {
      throw new Error('คุณติดพิษแมงกะพรุน: ทำได้เพียงจั่วบนกอง 1 ใบเท่านั้น');
    }
    cur.jellyfishLocked = false;
    if (game.deck.length === 0) {
      finalizeRoundScoring(game, { type: 'deck_out' });
      return game;
    }
    const card = game.deck.pop();
    cur.hand.push(card);
    addLog(game, `🪼 ${cur.name} ติดพิษแมงกะพรุน — จั่วบนกอง 1 ใบและจบเทิร์นทันที`, 'info');
    if (checkFourMermaidsInstantWin(game, cur)) return game;
    advanceTurn(game);
    return game;
  }

  if (game.phase === 'draw') {
    if (t === 'draw_deck') {
      if (game.deck.length === 0) {
        finalizeRoundScoring(game, { type: 'deck_out' });
        return game;
      }
      if (game.deck.length === 1) {
        const only = game.deck.pop();
        cur.hand.push(only);
        addLog(game, `🃏 ${cur.name} จั่วไพ่ใบสุดท้ายจากกอง (${SSP_CARD_TYPES[only.type]?.name})`, 'info');
        if (checkFourMermaidsInstantWin(game, cur)) return game;
        game.phase = 'play';
        return game;
      }
      const c1 = game.deck.pop();
      const c2 = game.deck.pop();
      game.pending = { type: 'draw_keep', playerId: cur.id, cards: [c1, c2] };
      game.phase = 'draw_keep';
      return game;
    }

    if (t === 'draw_discard') {
      const pileKey = action.pile === 'right' ? 'discardRight' : 'discardLeft';
      const pile = game[pileKey];
      if (!pile || pile.length === 0) throw new Error('กองทิ้งฝั่งนี้ว่างเปล่า');
      const card = pile.pop();
      cur.hand.push(card);
      addLog(
        game,
        `📥 ${cur.name} หยิบ ${SSP_CARD_TYPES[card.type]?.name || card.type} (${SSP_COLORS[card.color]?.name || ''}) จากกองทิ้ง${action.pile === 'right' ? 'ขวา' : 'ซ้าย'}`,
        'info'
      );
      if (checkFourMermaidsInstantWin(game, cur)) return game;
      game.phase = 'play';
      return game;
    }

    throw new Error('กรุณาเลือกจั่วจากกองจั่ว หรือหยิบจากกองทิ้ง');
  }

  if (game.phase === 'draw_keep') {
    if (t !== 'keep_drawn') throw new Error('กรุณาเลือกเก็บ 1 ใบ และทิ้งอีก 1 ใบลงกองทิ้ง');
    const pend = game.pending;
    const idx = Number(action.keepIndex) === 1 ? 1 : 0;
    const kept = pend.cards[idx];
    const tossed = pend.cards[idx === 0 ? 1 : 0];

    let pileSide = action.discardPile === 'right' ? 'right' : 'left';
    if (game.discardLeft.length === 0 && game.discardRight.length > 0) pileSide = 'left';
    else if (game.discardRight.length === 0 && game.discardLeft.length > 0) pileSide = 'right';

    cur.hand.push(kept);
    if (pileSide === 'right') game.discardRight.push(tossed);
    else game.discardLeft.push(tossed);
    game.pending = null;
    addLog(
      game,
      `🃏 ${cur.name} จั่ว 2 เก็บ 1 ใบ และทิ้ง ${SSP_CARD_TYPES[tossed.type]?.name || tossed.type} (${SSP_COLORS[tossed.color]?.name || ''}) ลงกอง${pileSide === 'right' ? 'ขวา' : 'ซ้าย'}`,
      'info'
    );
    if (checkFourMermaidsInstantWin(game, cur)) return game;
    game.phase = 'play';
    return game;
  }

  if (game.phase === 'subaction') {
    const pend = game.pending;
    if (pend?.type === 'crab_pick_discard') {
      if (t !== 'resolve_crab') throw new Error('กรุณาเลือกไพ่จากกองทิ้ง 1 ใบ');
      const pile = action.pile === 'right' ? game.discardRight : game.discardLeft;
      const cardIndex = Number(action.cardIndex);
      if (!pile || cardIndex < 0 || cardIndex >= pile.length) {
        throw new Error('ไม่พบไพ่ที่เลือกในกองทิ้ง');
      }
      const [picked] = pile.splice(cardIndex, 1);
      cur.hand.push(picked);
      addLog(
        game,
        `🦀 ${cur.name} ใช้คู่ปูหยิบ ${SSP_CARD_TYPES[picked.type]?.name || picked.type} จากกองทิ้ง${action.pile === 'right' ? 'ขวา' : 'ซ้าย'}`,
        'duo'
      );
      finishSubactionOrReturnToPlay(game, cur);
      return game;
    }

    if (pend?.type === 'shark_pick_target') {
      if (t !== 'resolve_shark') throw new Error('กรุณาเลือกผู้เล่นที่จะขโมยไพ่');
      const target = game.players.find((p) => p.id === action.targetPlayerId);
      if (!target || target.id === cur.id || target.hand.length === 0) {
        throw new Error('ผู้เล่นเป้าหมายไม่มีไพ่ในมือให้ขโมย');
      }
      const rIdx = Math.floor(Math.random() * target.hand.length);
      const [stolen] = target.hand.splice(rIdx, 1);
      cur.hand.push(stolen);
      addLog(game, `🦈 ${cur.name} ใช้คู่ฉลาม+นักว่ายน้ำ ขโมยไพ่ลับ 1 ใบจากมือ ${target.name}!`, 'duo');
      finishSubactionOrReturnToPlay(game, cur);
      return game;
    }

    if (pend?.type === 'lobster_pick_deck') {
      if (t !== 'resolve_lobster') throw new Error('กรุณาเลือกไพ่ 1 ใบจากที่เปิดดู');
      const keepIdx = Number(action.keepIndex);
      if (!Number.isInteger(keepIdx) || keepIdx < 0 || keepIdx >= pend.cards.length) {
        throw new Error('กรุณาเลือกไพ่ที่ถูกต้อง');
      }
      const kept = pend.cards[keepIdx];
      const rest = pend.cards.filter((_, i) => i !== keepIdx);
      cur.hand.push(kept);
      game.deck = shuffle([...game.deck, ...rest]);
      addLog(game, `🦞 ${cur.name} ใช้ล็อบสเตอร์+ปู เปิดกอง 5 ใบ เก็บ 1 ใบและสับคืน 4 ใบ`, 'duo');
      finishSubactionOrReturnToPlay(game, cur);
      return game;
    }

    throw new Error('สถานะแอ็กชันย่อยไม่ถูกต้อง');
  }

  if (game.phase === 'play') {
    if (t === 'play_duo' || t === 'play_set') {
      const uids = Array.isArray(action.cardUids) ? action.cardUids : [];
      if (uids.length === 3) {
        // Redirect to trio handler
        return applySeaSaltAction(game, playerId, { type: 'play_trio', cardUids: uids });
      }
      if (uids.length !== 2) throw new Error('ต้องเลือกการ์ด 2 ใบที่เข้าคู่กัน');
      const c1 = cur.hand.find((c) => c.uid === uids[0]);
      const c2 = cur.hand.find((c) => c.uid === uids[1]);
      if (!isValidSeaSaltDuo(c1, c2)) {
        throw new Error('การ์ดทั้ง 2 ใบไม่สามารถจับคู่ Duo กันได้');
      }
      const duoKind = getDuoKind(c1, c2);
      cur.hand = cur.hand.filter((c) => c.uid !== c1.uid && c.uid !== c2.uid);
      cur.playedSets.push({
        id: `set_${cur.playedSets.length + 1}`,
        duoKind,
        isTrio: false,
        points: 1,
        cards: [c1, c2],
      });

      if (duoKind === 'boat_duo') {
        game.extraTurnQueued = true;
        addLog(game, `⛵ ${cur.name} ลงคู่เรือใบ! (+1 แต้ม และได้เล่นเพิ่มอีก 1 เทิร์น)`, 'duo');
        return game;
      }

      if (duoKind === 'fish_duo') {
        if (game.deck.length > 0) {
          const top = game.deck.pop();
          cur.hand.push(top);
          addLog(game, `🐟 ${cur.name} ลงคู่ปลา! (+1 แต้ม และจั่วบนกองเพิ่ม 1 ใบ)`, 'duo');
          checkFourMermaidsInstantWin(game, cur);
        } else {
          addLog(game, `🐟 ${cur.name} ลงคู่ปลา! (+1 แต้ม กองจั่วหมดแล้ว)`, 'duo');
        }
        return game;
      }

      if (duoKind === 'crab_duo') {
        if (game.discardLeft.length === 0 && game.discardRight.length === 0) {
          addLog(game, `🦀 ${cur.name} ลงคู่ปู! (+1 แต้ม กองทิ้งยังว่าง)`, 'duo');
          return game;
        }
        game.pending = { type: 'crab_pick_discard', playerId: cur.id };
        game.phase = 'subaction';
        return game;
      }

      if (duoKind === 'shark_duo') {
        const eligible = game.players.filter((p) => p.id !== cur.id && p.hand.length > 0).map((p) => p.id);
        if (eligible.length === 0) {
          addLog(game, `🦈 ${cur.name} ลงคู่ฉลาม+นักว่ายน้ำ! (+1 แต้ม คู่แข่งไม่มีไพ่ให้ขโมย)`, 'duo');
          return game;
        }
        game.pending = { type: 'shark_pick_target', playerId: cur.id, eligibleTargetIds: eligible };
        game.phase = 'subaction';
        return game;
      }

      if (duoKind === 'lobster_duo') {
        if (game.deck.length === 0) {
          addLog(game, `🦞 ${cur.name} ลงล็อบสเตอร์+ปู! (+1 แต้ม กองจั่วหมดแล้ว)`, 'duo');
          return game;
        }
        if (game.deck.length === 1) {
          const only = game.deck.pop();
          cur.hand.push(only);
          addLog(game, `🦞 ${cur.name} ลงล็อบสเตอร์+ปู เก็บไพ่ใบสุดท้ายจากกอง`, 'duo');
          checkFourMermaidsInstantWin(game, cur);
          return game;
        }
        const peek = [];
        for (let i = 0; i < 5 && game.deck.length > 0; i += 1) {
          peek.push(game.deck.pop());
        }
        game.pending = { type: 'lobster_pick_deck', playerId: cur.id, cards: peek };
        game.phase = 'subaction';
        return game;
      }

      if (duoKind === 'jellyfish_duo') {
        for (const opp of game.players) {
          if (opp.id !== cur.id) opp.jellyfishLocked = true;
        }
        addLog(
          game,
          `🪼 ${cur.name} ลงแมงกะพรุน+นักว่ายน้ำ! (+1 แต้ม และล็อกเทิร์นหน้าของทุกคนให้จั่วบนกองได้ 1 ใบเท่านั้น)`,
          'duo'
        );
        return game;
      }
      return game;
    }

    if (t === 'play_trio') {
      const uids = Array.isArray(action.cardUids) ? action.cardUids : [];
      if (uids.length !== 3) throw new Error('Trio ต้องเลือกการ์ด 3 ใบ (คู่ Duo + ปลาดาว)');
      const picked = uids.map((uid) => cur.hand.find((c) => c.uid === uid)).filter(Boolean);
      if (!isValidSeaSaltTrio(picked)) {
        throw new Error('การ์ดทั้ง 3 ใบไม่สามารถรวมเป็นปลาดาว Trio ได้');
      }
      const setUids = new Set(uids);
      cur.hand = cur.hand.filter((c) => !setUids.has(c.uid));
      cur.playedSets.push({
        id: `trio_${cur.playedSets.length + 1}`,
        duoKind: 'starfish_trio',
        isTrio: true,
        points: 3,
        cards: picked,
      });
      addLog(game, `🌟 ${cur.name} ลงปลาดาว Trio (+3 แต้มทันที • ยกเลิกเอฟเฟกต์คู่)`, 'duo');
      return game;
    }

    if (t === 'call_stop' || t === 'call_last_chance') {
      if (game.lastChanceCallerId) {
        throw new Error('มีคนประกาศ LAST CHANCE ไปแล้วในรอบนี้');
      }
      const calc = calculateSeaSaltHandScore(cur.hand, cur.playedSets);
      if (calc.cardPoints < 7) {
        throw new Error(`ต้องมีอย่างน้อย 7 แต้มจึงจะประกาศจบรอบได้ (ตอนนี้มี ${calc.cardPoints} แต้ม)`);
      }
      if (t === 'call_stop') {
        finalizeRoundScoring(game, { type: 'stop', callerId: cur.id });
        return game;
      }
      game.lastChanceCallerId = cur.id;
      game.lastChanceRemaining = game.players.length - 1;
      game.extraTurnQueued = false; // calling Last Chance ends caller turn
      addLog(
        game,
        `⚡ ${cur.name} ประกาศ LAST CHANCE (${calc.cardPoints} แต้ม)! ผู้เล่นอื่นได้เล่นอีกคนละ 1 เทิร์นสุดท้าย`,
        'round'
      );
      advanceTurn(game);
      return game;
    }

    if (t === 'end_turn') {
      addLog(game, `⏭️ ${cur.name} จบเทิร์น`, 'turn');
      advanceTurn(game);
      return game;
    }

    throw new Error('การกระทำไม่ถูกต้องในช่วงลงการ์ด');
  }

  throw new Error('สถานะเกมไม่รองรับการกระทำนี้');
}

export function sanitizeSeaSaltStateForPlayer(game, viewerId) {
  if (!game) return null;
  const activePlayer = getSeaSaltCurrentPlayer(game);
  const revealAll = game.phase === 'round_summary' || game.phase === 'gameover';
  const showLastChanceCaller = Boolean(game.lastChanceCallerId);

  return {
    gameType: 'seasalt',
    extraSalt: game.extraSalt,
    botDifficulty: game.botDifficulty,
    targetScore: game.targetScore,
    round: game.round,
    turnNumber: game.turnNumber,
    phase: game.phase,
    currentTurnIndex: game.currentTurnIndex,
    currentTurnPlayerId: activePlayer?.id || null,
    deckCount: game.deck.length,
    discardLeftTop: game.discardLeft.at(-1) || null,
    discardLeftCount: game.discardLeft.length,
    discardLeftCards: game.pending?.type === 'crab_pick_discard' && game.pending.playerId === viewerId ? [...game.discardLeft] : [],
    discardRightTop: game.discardRight.at(-1) || null,
    discardRightCount: game.discardRight.length,
    discardRightCards: game.pending?.type === 'crab_pick_discard' && game.pending.playerId === viewerId ? [...game.discardRight] : [],
    pending:
      game.pending && game.pending.playerId === viewerId
        ? game.pending
        : game.pending
          ? { type: game.pending.type, playerId: game.pending.playerId }
          : null,
    extraTurnQueued: game.extraTurnQueued,
    lastChanceCallerId: game.lastChanceCallerId,
    lastChanceRemaining: game.lastChanceRemaining,
    roundSummary: game.roundSummary,
    winnerIds: game.winnerIds,
    logs: game.logs,
    players: game.players.map((p) => {
      const canSeeHand = revealAll || p.id === viewerId || (showLastChanceCaller && p.id === game.lastChanceCallerId);
      const calc = canSeeHand ? calculateSeaSaltHandScore(p.hand, p.playedSets) : null;
      return {
        id: p.id,
        name: p.name,
        color: p.color,
        isBot: p.isBot,
        score: p.score,
        handCount: p.hand.length,
        hand: canSeeHand ? p.hand : [],
        playedSets: p.playedSets,
        jellyfishLocked: p.jellyfishLocked,
        lastRoundDelta: p.lastRoundDelta,
        liveScore: calc,
      };
    }),
  };
}

// --- Smart AI Bot (Easy / Normal / Hard / Master) ---

function findPlayableSets(hand) {
  const duos = [];
  for (let i = 0; i < hand.length; i += 1) {
    for (let j = i + 1; j < hand.length; j += 1) {
      if (isValidSeaSaltDuo(hand[i], hand[j])) {
        duos.push({ type: 'play_duo', cards: [hand[i], hand[j]], duoKind: getDuoKind(hand[i], hand[j]) });
      }
    }
  }
  const starfish = hand.filter((c) => c.type === 'starfish');
  const trios = [];
  if (starfish.length > 0 && duos.length > 0) {
    for (const d of duos) {
      trios.push({ type: 'play_trio', cards: [...d.cards, starfish[0]], baseDuoKind: d.duoKind });
    }
  }
  return { duos, trios };
}

function estimateCardUtility(game, player, card) {
  if (!card) return -999;
  const hand = player.hand || [];
  let util = 1.0;
  if (card.type === 'mermaid') return 12;
  if (isValidSeaSaltDuo(card, hand.find((c) => isValidSeaSaltDuo(card, c)))) {
    util += 4.5;
  }
  const all = getAllPlayerCards(hand, player.playedSets);
  const sameType = all.filter((c) => c.type === card.type).length;
  if (['shell', 'octopus', 'penguin', 'sailor'].includes(card.type)) {
    const before = scoreCollectorCards(card.type, sameType);
    const after = scoreCollectorCards(card.type, sameType + 1);
    util += (after - before) * 1.4;
    if (sameType >= 1) util += 1.2;
  }
  if (['lighthouse', 'shoal_of_fish', 'penguin_colony', 'captain', 'cast_of_crabs'].includes(card.type)) {
    const targetType = SSP_CARD_TYPES[card.type].targetType;
    const targetCnt = all.filter((c) => c.type === targetType).length;
    util += targetCnt * (SSP_CARD_TYPES[card.type].perCard || 1) + 1.5;
  }
  if (card.type === 'starfish') {
    const { duos } = findPlayableSets(hand);
    util += duos.length > 0 ? 4.2 : 1.0;
  }
  if (card.type === 'seahorse') util += 3.0;
  // Color majority value
  const sameColor = all.filter((c) => c.color === card.color).length;
  util += sameColor * 0.35;
  return util;
}

export function computeSeaSaltBotAction(game, botId) {
  if (!game || game.phase === 'gameover') return null;

  if (game.phase === 'round_summary') {
    return { type: 'next_round' };
  }

  const cur = getSeaSaltCurrentPlayer(game);
  if (!cur || cur.id !== botId) return null;
  const diff = game.botDifficulty || 'hard';

  if (game.phase === 'draw') {
    if (cur.jellyfishLocked) return { type: 'draw_deck_forced' };
    if (game.deck.length === 0) {
      if (game.discardLeft.length > 0) return { type: 'draw_discard', pile: 'left' };
      if (game.discardRight.length > 0) return { type: 'draw_discard', pile: 'right' };
      return { type: 'draw_deck' };
    }
    const leftTop = game.discardLeft.at(-1);
    const rightTop = game.discardRight.at(-1);
    const lScore = leftTop ? estimateCardUtility(game, cur, leftTop) : -99;
    const rScore = rightTop ? estimateCardUtility(game, cur, rightTop) : -99;
    const threshold = diff === 'easy' ? 5.5 : diff === 'normal' ? 4.0 : 3.2;
    if (lScore >= rScore && lScore >= threshold) return { type: 'draw_discard', pile: 'left' };
    if (rScore > lScore && rScore >= threshold) return { type: 'draw_discard', pile: 'right' };
    return { type: 'draw_deck' };
  }

  if (game.phase === 'draw_keep') {
    const [c0, c1] = game.pending.cards;
    const u0 = diff === 'easy' ? Math.random() : estimateCardUtility(game, cur, c0);
    const u1 = diff === 'easy' ? Math.random() : estimateCardUtility(game, cur, c1);
    const keepIndex = u1 > u0 ? 1 : 0;
    let discardPile = 'left';
    if (game.discardLeft.length === 0) discardPile = 'left';
    else if (game.discardRight.length === 0) discardPile = 'right';
    else {
      discardPile = Math.random() < 0.5 ? 'left' : 'right';
    }
    return { type: 'keep_drawn', keepIndex, discardPile };
  }

  if (game.phase === 'subaction') {
    const pend = game.pending;
    if (pend.type === 'crab_pick_discard') {
      let best = null;
      for (const [pileName, arr] of [
        ['left', game.discardLeft],
        ['right', game.discardRight],
      ]) {
        arr.forEach((c, idx) => {
          const u = estimateCardUtility(game, cur, c);
          if (!best || u > best.u) best = { u, pile: pileName, cardIndex: idx };
        });
      }
      return { type: 'resolve_crab', pile: best.pile, cardIndex: best.cardIndex };
    }
    if (pend.type === 'shark_pick_target') {
      const targets = game.players
        .filter((p) => p.id !== cur.id && p.hand.length > 0)
        .sort((a, b) => b.score + b.hand.length - (a.score + a.hand.length));
      return { type: 'resolve_shark', targetPlayerId: targets[0].id };
    }
    if (pend.type === 'lobster_pick_deck') {
      let bestIdx = 0;
      let bestU = -999;
      pend.cards.forEach((c, idx) => {
        const u = estimateCardUtility(game, cur, c);
        if (u > bestU) {
          bestU = u;
          bestIdx = idx;
        }
      });
      return { type: 'resolve_lobster', keepIndex: bestIdx };
    }
  }

  if (game.phase === 'play') {
    const { duos, trios } = findPlayableSets(cur.hand);

    // If holding starfish and a duo whose effect isn't strictly better than +2 pts, play trio!
    if (trios.length > 0) {
      const preferred =
        trios.find((t) => t.baseDuoKind === 'fish_duo' || t.baseDuoKind === 'crab_duo') || trios[0];
      return { type: 'play_trio', cardUids: preferred.cards.map((c) => c.uid) };
    }

    if (duos.length > 0) {
      // Play boats, fish, jellyfish, crab (if discard exists), shark (if rival has cards), lobster
      for (const d of duos) {
        if (d.duoKind === 'crab_duo' && game.discardLeft.length === 0 && game.discardRight.length === 0) continue;
        if (d.duoKind === 'shark_duo' && !game.players.some((p) => p.id !== cur.id && p.hand.length > 0)) continue;
        return { type: 'play_duo', cardUids: d.cards.map((c) => c.uid) };
      }
      // Leftover duo with no active board target can still be dropped if easy/normal
      if (diff !== 'easy') {
        return { type: 'play_duo', cardUids: duos[0].cards.map((c) => c.uid) };
      }
    }

    // Evaluate round-ending calls if >= 7 pts and Last Chance hasn't started
    if (!game.lastChanceCallerId) {
      const calc = calculateSeaSaltHandScore(cur.hand, cur.playedSets);
      if (calc.cardPoints >= 7) {
        const willReachTarget = cur.score + calc.cardPoints >= game.targetScore;
        if (willReachTarget || calc.cardPoints >= 12) {
          if (calc.cardPoints >= 10 && calc.colorBonus >= 4 && cur.score + calc.cardPoints < game.targetScore && diff !== 'easy') {
            return { type: 'call_last_chance' };
          }
          return { type: 'call_stop' };
        }
        const maxOppCards = Math.max(0, ...game.players.filter((p) => p.id !== cur.id).map((p) => p.hand.length));
        if (diff === 'master' && maxOppCards <= 5 && calc.cardPoints >= 8) {
          return { type: 'call_last_chance' };
        }
        if (game.turnNumber >= 12 || maxOppCards >= 7) {
          return { type: 'call_stop' };
        }
      }
    }

    return { type: 'end_turn' };
  }

  return null;
}
