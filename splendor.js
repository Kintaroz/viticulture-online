import {
  SPL_ALL_TOKENS,
  SPL_BASIC_COLORS,
  SPL_BOT_DIFFICULTIES,
  SPL_BOT_DIFFICULTY_ORDER,
  SPL_CARDS,
  SPL_GEMS,
  SPL_GEM_SUPPLY_BY_PLAYERS,
  SPL_NOBLES,
} from './splendor-cards.js';

export { SPL_ALL_TOKENS, SPL_BASIC_COLORS, SPL_BOT_DIFFICULTIES, SPL_BOT_DIFFICULTY_ORDER, SPL_CARDS, SPL_GEMS, SPL_NOBLES };

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeSplendorBotDifficulty(raw, fallback = 'hard') {
  const val = String(raw || '').trim().toLowerCase();
  return SPL_BOT_DIFFICULTY_ORDER.includes(val) ? val : fallback;
}

function addLog(game, msg, kind = 'info') {
  game.logSeq = (game.logSeq || 0) + 1;
  game.logs.push({ seq: game.logSeq, round: game.round, msg, kind });
  if (game.logs.length > 90) game.logs.shift();
}

export function getPlayerTokenTotal(p) {
  return SPL_ALL_TOKENS.reduce((s, c) => s + (p.tokens?.[c] || 0), 0);
}

export function canAffordSplendorCard(player, card) {
  if (!player || !card) return { ok: false, goldNeeded: 0, pay: {} };
  let goldNeeded = 0;
  const pay = {};
  for (const c of SPL_BASIC_COLORS) {
    const need = Math.max(0, (card.cost?.[c] || 0) - (player.bonuses?.[c] || 0));
    const have = player.tokens?.[c] || 0;
    const fromColor = Math.min(need, have);
    pay[c] = fromColor;
    goldNeeded += need - fromColor;
  }
  if (goldNeeded > (player.tokens?.gold || 0)) return { ok: false, goldNeeded, pay };
  pay.gold = goldNeeded;
  return { ok: true, goldNeeded, pay };
}

export function createSplendorGame(lobbyPlayers, options = {}) {
  const botDifficulty = normalizeSplendorBotDifficulty(options.botDifficulty, 'hard');
  const ordered = shuffle(lobbyPlayers);
  const perColor = SPL_GEM_SUPPLY_BY_PLAYERS[ordered.length] || 5;

  const supply = { gold: 5 };
  for (const c of SPL_BASIC_COLORS) supply[c] = perColor;

  const decks = {
    1: shuffle(SPL_CARDS.filter((c) => c.tier === 1)),
    2: shuffle(SPL_CARDS.filter((c) => c.tier === 2)),
    3: shuffle(SPL_CARDS.filter((c) => c.tier === 3)),
  };
  const market = { 1: [], 2: [], 3: [] };
  for (const t of [1, 2, 3]) {
    for (let i = 0; i < 4; i += 1) {
      market[t].push(decks[t].pop() || null);
    }
  }

  const nobleCount = ordered.length + 1;
  const nobles = shuffle(SPL_NOBLES.map((n) => ({ ...n }))).slice(0, nobleCount);

  const game = {
    gameType: 'splendor',
    botDifficulty,
    phase: 'playing',
    round: 1,
    turnNumber: 1,
    currentTurnIndex: 0,
    finalRoundTriggered: false,
    supply,
    decks,
    market,
    nobles,
    pendingNoblePlayerId: null,
    eligibleNobleIds: [],
    winnerIds: [],
    logs: [],
    logSeq: 0,
    players: ordered.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      isBot: Boolean(p.isBot),
      score: 0,
      tokens: { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 },
      bonuses: { white: 0, blue: 0, green: 0, red: 0, black: 0 },
      purchasedCards: [],
      reservedCards: [],
      nobles: [],
    })),
  };

  addLog(game, `💎 เริ่มเกม Splendor (${ordered.length} คน) — เป้าหมาย 15 คะแนน (เปิดขุนนาง ${nobleCount} ใบ)`, 'round');
  return game;
}

export function getSplendorCurrentPlayer(game) {
  if (!game || game.phase === 'gameover') return null;
  if (game.pendingNoblePlayerId) {
    return game.players.find((p) => p.id === game.pendingNoblePlayerId) || null;
  }
  return game.players[game.currentTurnIndex] || null;
}

function finishTurnAfterNobleAndEndCheck(game, cur) {
  if (cur.score >= 15 && !game.finalRoundTriggered) {
    game.finalRoundTriggered = true;
    addLog(game, `🔔 ${cur.name} ทำแต้มถึง ${cur.score} VP! เล่นให้จบรอบนี้ครบทุกคนแล้วตัดสินแชมป์`, 'round');
  }

  const nextIdx = (game.currentTurnIndex + 1) % game.players.length;
  if (nextIdx === 0) {
    if (game.finalRoundTriggered) {
      // Final ranking: highest score, tiebreaker fewest purchasedCards
      const sorted = game.players
        .slice()
        .sort((a, b) => b.score - a.score || a.purchasedCards.length - b.purchasedCards.length);
      const topScore = sorted[0].score;
      const topCards = sorted[0].purchasedCards.length;
      game.winnerIds = sorted
        .filter((p) => p.score === topScore && p.purchasedCards.length === topCards)
        .map((p) => p.id);
      game.phase = 'gameover';
      const winNames = sorted.filter((p) => game.winnerIds.includes(p.id)).map((p) => p.name).join(', ');
      addLog(game, `🏆 จบเกม Splendor! ผู้ชนะคือ ${winNames} (${topScore} คะแนน, ${topCards} การ์ด)`, 'victory');
      return;
    }
    game.round += 1;
  }
  game.currentTurnIndex = nextIdx;
  game.turnNumber += 1;
  game.phase = 'playing';
}

function checkNoblesOrFinishTurn(game, cur) {
  const qualifying = game.nobles.filter((n) =>
    Object.entries(n.cost).every(([c, req]) => (cur.bonuses[c] || 0) >= req)
  );
  if (qualifying.length === 1) {
    const nb = qualifying[0];
    game.nobles = game.nobles.filter((x) => x.id !== nb.id);
    cur.nobles.push(nb);
    cur.score += nb.vp;
    addLog(game, `👑 ขุนนาง "${nb.name}" เสด็จเยี่ยม ${cur.name}! (+${nb.vp} VP)`, 'noble');
    finishTurnAfterNobleAndEndCheck(game, cur);
    return;
  }
  if (qualifying.length > 1) {
    game.pendingNoblePlayerId = cur.id;
    game.eligibleNobleIds = qualifying.map((n) => n.id);
    game.phase = 'choose_noble';
    return;
  }
  finishTurnAfterNobleAndEndCheck(game, cur);
}

export function applySplendorAction(game, playerId, action) {
  if (!game || game.phase === 'gameover') throw new Error('เกมจบแล้ว');
  const cur = getSplendorCurrentPlayer(game);
  if (!cur || cur.id !== playerId) throw new Error('ยังไม่ถึงตาของคุณ');
  const t = action?.type;

  if (game.phase === 'choose_noble') {
    if (t !== 'choose_noble') throw new Error('กรุณาเลือกขุนนาง 1 ใบ');
    if (!game.eligibleNobleIds.includes(action.nobleId)) throw new Error('ขุนนางที่เลือกไม่ผ่านเงื่อนไข');
    const nb = game.nobles.find((n) => n.id === action.nobleId);
    game.nobles = game.nobles.filter((x) => x.id !== nb.id);
    cur.nobles.push(nb);
    cur.score += nb.vp;
    game.pendingNoblePlayerId = null;
    game.eligibleNobleIds = [];
    addLog(game, `👑 ขุนนาง "${nb.name}" เสด็จเยี่ยม ${cur.name}! (+${nb.vp} VP)`, 'noble');
    finishTurnAfterNobleAndEndCheck(game, cur);
    return game;
  }

  if (game.phase === 'discard_gems') {
    if (t !== 'discard_gems') throw new Error('คุณถืออัญมณีเกิน 10 เม็ด กรุณาคืนส่วนเกิน');
    const totalNow = getPlayerTokenTotal(cur);
    const mustReturn = Math.max(0, totalNow - 10);
    const drop = action.counts || {};
    let returning = 0;
    for (const c of SPL_ALL_TOKENS) {
      const amt = Math.max(0, Math.floor(Number(drop[c]) || 0));
      if (amt > (cur.tokens[c] || 0)) throw new Error('จำนวนอัญมณีที่จะคืนไม่ถูกต้อง');
      returning += amt;
    }
    if (returning !== mustReturn) throw new Error(`กรุณาคืนให้ครบ ${mustReturn} เม็ด (เลือกแล้ว ${returning})`);
    for (const c of SPL_ALL_TOKENS) {
      const amt = Math.max(0, Math.floor(Number(drop[c]) || 0));
      if (amt > 0) {
        cur.tokens[c] -= amt;
        game.supply[c] += amt;
      }
    }
    addLog(game, `💎 ${cur.name} คืนอัญมณีส่วนเกิน ${mustReturn} เม็ดกลับคลัง (เหลือ 10 เม็ด)`, 'info');
    checkNoblesOrFinishTurn(game, cur);
    return game;
  }

  if (t === 'take_three') {
    const colors = [...new Set(Array.isArray(action.colors) ? action.colors : [])].filter((c) => SPL_BASIC_COLORS.includes(c));
    const availableColors = SPL_BASIC_COLORS.filter((c) => (game.supply[c] || 0) > 0);
    const expected = Math.min(3, availableColors.length);
    if (expected === 0) throw new Error('คลังอัญมณีว่างเปล่าแล้ว');
    if (colors.length !== expected) {
      throw new Error(`ต้องเลือกอัญมณีต่างสี ${expected} สี`);
    }
    for (const c of colors) {
      if ((game.supply[c] || 0) <= 0) throw new Error(`อัญมณี ${SPL_GEMS[c]?.name || c} หมดแล้ว`);
    }
    for (const c of colors) {
      game.supply[c] -= 1;
      cur.tokens[c] += 1;
    }
    addLog(game, `💎 ${cur.name} หยิบอัญมณีต่างสี ${colors.map((c) => SPL_GEMS[c].icon).join(' ')}`, 'gem');
  } else if (t === 'take_two') {
    const color = action.color;
    if (!SPL_BASIC_COLORS.includes(color)) throw new Error('สีอัญมณีไม่ถูกต้อง');
    if ((game.supply[color] || 0) < 4) throw new Error('ต้องมีในคลังอย่างน้อย 4 เม็ดจึงจะหยิบสีซ้ำ 2 เม็ดได้');
    game.supply[color] -= 2;
    cur.tokens[color] += 2;
    addLog(game, `💎 ${cur.name} หยิบ ${SPL_GEMS[color].icon} ${SPL_GEMS[color].name} ×2`, 'gem');
  } else if (t === 'reserve_card') {
    if (cur.reservedCards.length >= 3) throw new Error('จองการ์ดได้สูงสุด 3 ใบเท่านั้น');
    let card = null;
    let sourceLabel = '';
    if (action.blindTier) {
      const tier = Number(action.blindTier);
      if (![1, 2, 3].includes(tier) || game.decks[tier].length === 0) throw new Error('กองจั่วระดับนี้หมดแล้ว');
      card = game.decks[tier].pop();
      sourceLabel = `ระดับ ${tier} (คว่ำหน้า)`;
    } else {
      const tier = Number(action.tier);
      const slotIndex = Number(action.slotIndex);
      if (![1, 2, 3].includes(tier) || !game.market[tier]?.[slotIndex]) throw new Error('ไม่พบการ์ดในตลาด');
      card = game.market[tier][slotIndex];
      game.market[tier][slotIndex] = game.decks[tier].pop() || null;
      sourceLabel = `ระดับ ${tier}`;
    }
    cur.reservedCards.push(card);
    const gotGold = (game.supply.gold || 0) > 0;
    if (gotGold) {
      game.supply.gold -= 1;
      cur.tokens.gold += 1;
    }
    addLog(game, `🔒 ${cur.name} จองการ์ด${sourceLabel}${gotGold ? ' + รับทอง ⭐ 1 เม็ด' : ''}`, 'reserve');
  } else if (t === 'buy_card') {
    let card = null;
    let fromReservedIdx = -1;
    let tier = null;
    let slotIndex = -1;
    if (action.reservedIndex !== undefined && action.reservedIndex !== null) {
      fromReservedIdx = Number(action.reservedIndex);
      card = cur.reservedCards[fromReservedIdx];
    } else {
      tier = Number(action.tier);
      slotIndex = Number(action.slotIndex);
      card = game.market[tier]?.[slotIndex];
    }
    if (!card) throw new Error('ไม่พบการ์ดที่ต้องการซื้อ');
    const chk = canAffordSplendorCard(cur, card);
    if (!chk.ok) throw new Error('อัญมณีและส่วนลดไม่พอซื้อการ์ดนี้');

    for (const c of SPL_ALL_TOKENS) {
      const paid = chk.pay[c] || 0;
      if (paid > 0) {
        cur.tokens[c] -= paid;
        game.supply[c] += paid;
      }
    }
    if (fromReservedIdx >= 0) {
      cur.reservedCards.splice(fromReservedIdx, 1);
    } else {
      game.market[tier][slotIndex] = game.decks[tier].pop() || null;
    }
    cur.purchasedCards.push(card);
    cur.bonuses[card.bonus] += 1;
    cur.score += card.vp || 0;
    addLog(
      game,
      `🛍️ ${cur.name} ซื้อการ์ดระดับ ${card.tier} (${SPL_GEMS[card.bonus].icon}${card.vp ? ` +${card.vp} VP` : ''})`,
      'buy'
    );
  } else if (t === 'pass') {
    const anyGem = SPL_BASIC_COLORS.some((c) => (game.supply[c] || 0) > 0);
    if (anyGem || cur.reservedCards.length < 3) {
      throw new Error('ยังสามารถหยิบอัญมณีหรือจองการ์ดได้');
    }
    addLog(game, `⏭️ ${cur.name} ผ่านตา (คลังอัญมณีหมดและจองครบ 3 ใบ)`, 'info');
  } else {
    throw new Error('คำสั่งไม่ถูกต้อง');
  }

  if (getPlayerTokenTotal(cur) > 10) {
    game.phase = 'discard_gems';
    return game;
  }

  checkNoblesOrFinishTurn(game, cur);
  return game;
}

export function sanitizeSplendorStateForPlayer(game, viewerId) {
  if (!game) return null;
  const active = getSplendorCurrentPlayer(game);
  return {
    gameType: 'splendor',
    botDifficulty: game.botDifficulty,
    phase: game.phase,
    round: game.round,
    turnNumber: game.turnNumber,
    currentTurnIndex: game.currentTurnIndex,
    currentTurnPlayerId: active?.id || null,
    finalRoundTriggered: game.finalRoundTriggered,
    supply: game.supply,
    deckCounts: { 1: game.decks[1].length, 2: game.decks[2].length, 3: game.decks[3].length },
    market: game.market,
    nobles: game.nobles,
    pendingNoblePlayerId: game.pendingNoblePlayerId,
    eligibleNobleIds: game.eligibleNobleIds,
    winnerIds: game.winnerIds,
    logs: game.logs,
    players: game.players.map((p) => {
      const isSelf = p.id === viewerId;
      return {
        id: p.id,
        name: p.name,
        color: p.color,
        isBot: p.isBot,
        score: p.score,
        tokens: p.tokens,
        bonuses: p.bonuses,
        purchasedCount: p.purchasedCards.length,
        purchasedCards: p.purchasedCards,
        reservedCount: p.reservedCards.length,
        reservedCards: isSelf ? p.reservedCards : p.reservedCards.map((c) => ({ hidden: true, tier: c.tier })),
        nobles: p.nobles,
      };
    }),
  };
}

// --- Smart AI Bot (Easy / Normal / Hard / Master) ---

export function computeSplendorBotAction(game, botId) {
  if (!game || game.phase === 'gameover') return null;
  const cur = getSplendorCurrentPlayer(game);
  if (!cur || cur.id !== botId) return null;
  const diff = game.botDifficulty || 'hard';

  if (game.phase === 'choose_noble') {
    return { type: 'choose_noble', nobleId: game.eligibleNobleIds[0] };
  }

  if (game.phase === 'discard_gems') {
    const excess = getPlayerTokenTotal(cur) - 10;
    const drop = { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 };
    const order = [...SPL_BASIC_COLORS, 'gold'].sort((a, b) => (cur.tokens[b] || 0) - (cur.tokens[a] || 0));
    let rem = excess;
    while (rem > 0) {
      let moved = false;
      for (const c of order) {
        if ((cur.tokens[c] || 0) - drop[c] > 0) {
          drop[c] += 1;
          rem -= 1;
          moved = true;
          if (rem === 0) break;
        }
      }
      if (!moved) break;
    }
    return { type: 'discard_gems', counts: drop };
  }

  // 1. Evaluate all buyable cards (reserved + market)
  const nobleWantedColors = {};
  for (const nb of game.nobles) {
    for (const [c, req] of Object.entries(nb.cost)) {
      if ((cur.bonuses[c] || 0) < req) {
        nobleWantedColors[c] = (nobleWantedColors[c] || 0) + 1;
      }
    }
  }

  const buyCandidates = [];
  cur.reservedCards.forEach((c, idx) => {
    const chk = canAffordSplendorCard(cur, c);
    if (chk.ok) buyCandidates.push({ card: c, action: { type: 'buy_card', reservedIndex: idx }, pay: chk.pay });
  });
  for (const tier of [3, 2, 1]) {
    game.market[tier].forEach((c, idx) => {
      if (!c) return;
      const chk = canAffordSplendorCard(cur, c);
      if (chk.ok) buyCandidates.push({ card: c, action: { type: 'buy_card', tier, slotIndex: idx }, pay: chk.pay });
    });
  }

  if (buyCandidates.length > 0) {
    buyCandidates.sort((a, b) => {
      const aNoble = nobleWantedColors[a.card.bonus] || 0;
      const bNoble = nobleWantedColors[b.card.bonus] || 0;
      const aScore = (a.card.vp || 0) * 4 + 2.5 + aNoble * 1.8 - (a.pay.gold || 0) * 0.4;
      const bScore = (b.card.vp || 0) * 4 + 2.5 + bNoble * 1.8 - (b.pay.gold || 0) * 0.4;
      return bScore - aScore;
    });
    if (diff === 'easy' && buyCandidates.length > 1) return buyCandidates[Math.floor(Math.random() * buyCandidates.length)].action;
    return buyCandidates[0].action;
  }

  // 2. Find closest desired market card to target gems toward
  const targets = [];
  for (const tier of [2, 3, 1]) {
    game.market[tier].forEach((c, idx) => {
      if (!c) return;
      let deficit = 0;
      const needMap = {};
      for (const col of SPL_BASIC_COLORS) {
        const net = Math.max(0, (c.cost[col] || 0) - (cur.bonuses[col] || 0));
        const miss = Math.max(0, net - (cur.tokens[col] || 0));
        needMap[col] = miss;
        deficit += miss;
      }
      deficit = Math.max(0, deficit - (cur.tokens.gold || 0));
      const prio = (c.vp || 0) * 2.5 + (nobleWantedColors[c.bonus] || 0) * 1.5 - deficit * 1.4;
      targets.push({ card: c, tier, slotIndex: idx, deficit, needMap, prio });
    });
  }
  targets.sort((a, b) => b.prio - a.prio);

  // Reserve a high-VP card if close & space < 3 & gold available
  if (
    diff !== 'easy' &&
    cur.reservedCards.length < 3 &&
    getPlayerTokenTotal(cur) < 10 &&
    (game.supply.gold || 0) > 0 &&
    targets[0]?.card.vp >= 3 &&
    targets[0]?.deficit <= 3
  ) {
    return { type: 'reserve_card', tier: targets[0].tier, slotIndex: targets[0].slotIndex };
  }

  // 3. Take 3 distinct gems prioritized toward top targets
  const availColors = SPL_BASIC_COLORS.filter((c) => (game.supply[c] || 0) > 0);
  if (availColors.length > 0 && getPlayerTokenTotal(cur) <= 9) {
    const colWeights = {};
    for (const c of availColors) colWeights[c] = nobleWantedColors[c] ? 1.5 : 0.5;
    for (const t of targets.slice(0, 3)) {
      for (const c of availColors) {
        if ((t.needMap[c] || 0) > 0) colWeights[c] += 4 / Math.max(1, t.deficit);
      }
    }
    const sortedCols = [...availColors].sort((a, b) => colWeights[b] - colWeights[a]);
    const pickCount = Math.min(3, availColors.length);
    if (sortedCols.length >= pickCount) {
      return { type: 'take_three', colors: sortedCols.slice(0, pickCount) };
    }
  }

  // 4. Fallback take_two or reserve or take_three
  const dblColor = SPL_BASIC_COLORS.find((c) => (game.supply[c] || 0) >= 4);
  if (dblColor) return { type: 'take_two', color: dblColor };
  if (availColors.length > 0) {
    return { type: 'take_three', colors: availColors.slice(0, Math.min(3, availColors.length)) };
  }
  if (cur.reservedCards.length < 3) {
    for (const tier of [1, 2, 3]) {
      const idx = game.market[tier].findIndex(Boolean);
      if (idx >= 0) return { type: 'reserve_card', tier, slotIndex: idx };
      if (game.decks[tier].length > 0) return { type: 'reserve_card', blindTier: tier };
    }
  }
  return { type: 'pass' };
}
