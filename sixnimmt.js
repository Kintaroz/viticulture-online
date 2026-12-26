// 6 Nimmt! (Take 5) — Official 104-Card Rules (2–6 Players)

export const SIX_BOT_DIFFICULTIES = {
  easy: { id: 'easy', name: '🌱 ง่าย', nameZh: '🌱 简单' },
  normal: { id: 'normal', name: '⚖️ ปกติ', nameZh: '⚖️ 普通' },
  hard: { id: 'hard', name: '🔥 ยาก', nameZh: '🔥 困难' },
  master: { id: 'master', name: '👑 เซียน', nameZh: '👑 大师' },
};
export const SIX_BOT_DIFFICULTY_ORDER = ['easy', 'normal', 'hard', 'master'];
export const SIX_TARGET_BULLHEADS = 66;

export function getBullheadCount(num) {
  if (num === 55) return 7;
  if (num % 11 === 0) return 5;
  if (num % 10 === 0) return 3;
  if (num % 5 === 0) return 2;
  return 1;
}

export function buildSixNimmtDeck() {
  const cards = [];
  for (let n = 1; n <= 104; n += 1) {
    cards.push({ number: n, bullheads: getBullheadCount(n) });
  }
  return cards;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeSixNimmtBotDifficulty(raw, fallback = 'hard') {
  const val = String(raw || '').trim().toLowerCase();
  return SIX_BOT_DIFFICULTY_ORDER.includes(val) ? val : fallback;
}

function addLog(game, msg, kind = 'info') {
  game.logSeq = (game.logSeq || 0) + 1;
  game.logs.push({ seq: game.logSeq, round: game.round, msg, kind });
  if (game.logs.length > 90) game.logs.shift();
}

function dealSixNimmtRound(game, roundNum) {
  const deck = shuffle(buildSixNimmtDeck());
  const rows = [deck.pop(), deck.pop(), deck.pop(), deck.pop()]
    .sort((a, b) => a.number - b.number)
    .map((c) => [c]);

  for (const p of game.players) {
    const hand = [];
    for (let i = 0; i < 10; i += 1) hand.push(deck.pop());
    hand.sort((a, b) => a.number - b.number);
    p.hand = hand;
    p.selectedCard = null;
    p.roundBullheads = 0;
  }

  game.round = roundNum;
  game.trick = 1;
  game.rows = rows;
  game.phase = 'selecting';
  game.pendingQueue = [];
  game.pendingRowChooserId = null;
  game.pendingChoosingCard = null;
  game.lastRevealed = [];
  game.roundSummary = null;
  addLog(
    game,
    `🐂 เริ่มรอบที่ ${roundNum} — แถวเริ่มต้น: ${rows.map((r) => r[0].number).join(' | ')}`,
    'round'
  );
}

export function createSixNimmtGame(lobbyPlayers, options = {}) {
  const botDifficulty = normalizeSixNimmtBotDifficulty(options.botDifficulty, 'hard');
  const ordered = shuffle(lobbyPlayers);

  const game = {
    gameType: 'sixnimmt',
    botDifficulty,
    targetBullheads: SIX_TARGET_BULLHEADS,
    round: 1,
    trick: 1,
    phase: 'selecting',
    rows: [],
    pendingQueue: [],
    pendingRowChooserId: null,
    pendingChoosingCard: null,
    lastRevealed: [],
    roundSummary: null,
    winnerIds: [],
    logs: [],
    logSeq: 0,
    players: ordered.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      isBot: Boolean(p.isBot),
      bullheads: 0,
      roundBullheads: 0,
      hand: [],
      selectedCard: null,
    })),
  };

  dealSixNimmtRound(game, 1);
  return game;
}

export function getSixNimmtCurrentPlayer(game) {
  if (!game || game.phase === 'gameover' || game.phase === 'round_summary') return null;
  if (game.phase === 'choose_row' && game.pendingRowChooserId) {
    return game.players.find((p) => p.id === game.pendingRowChooserId) || null;
  }
  if (game.phase === 'selecting') {
    return game.players.find((p) => !p.selectedCard) || null;
  }
  return null;
}

function rowBullheadSum(row) {
  return (row || []).reduce((s, c) => s + (c.bullheads || 0), 0);
}

function finishTrickOrRound(game) {
  game.pendingQueue = [];
  game.pendingRowChooserId = null;
  game.pendingChoosingCard = null;

  if (game.players[0].hand.length > 0) {
    game.trick += 1;
    game.phase = 'selecting';
    return;
  }

  // End of 10-trick round
  const rowsSummary = game.players
    .map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      roundBullheads: p.roundBullheads,
      totalBullheads: p.bullheads,
    }))
    .sort((a, b) => a.totalBullheads - b.totalBullheads);

  game.roundSummary = { round: game.round, rows: rowsSummary };
  const someoneHit66 = game.players.some((p) => p.bullheads >= game.targetBullheads);
  if (someoneHit66 || game.round >= 12) {
    const lowest = Math.min(...game.players.map((p) => p.bullheads));
    game.winnerIds = game.players.filter((p) => p.bullheads === lowest).map((p) => p.id);
    game.phase = 'gameover';
    const winNames = game.players.filter((p) => game.winnerIds.includes(p.id)).map((p) => p.name).join(', ');
    addLog(game, `🏆 จบเกม 6 Nimmt! ${winNames} กินวัวน้อยที่สุด (${lowest} หัววัว) คว้าแชมป์!`, 'victory');
  } else {
    game.phase = 'round_summary';
    addLog(game, `🔔 จบรอบที่ ${game.round} — ยังไม่มีใครถึง ${game.targetBullheads} หัววัว เล่นรอบถัดไปต่อ!`, 'round');
  }
}

function processPendingQueue(game) {
  while (game.pendingQueue.length > 0) {
    const nextItem = game.pendingQueue[0];
    const owner = game.players.find((p) => p.id === nextItem.playerId);
    const card = nextItem.card;

    // Find row with highest tail < card.number
    let bestRowIdx = -1;
    let bestTail = -1;
    for (let i = 0; i < 4; i += 1) {
      const tail = game.rows[i].at(-1).number;
      if (tail < card.number && tail > bestTail) {
        bestTail = tail;
        bestRowIdx = i;
      }
    }

    if (bestRowIdx === -1) {
      // Lower than all 4 row endings -> pause for owner to choose row!
      game.pendingQueue.shift();
      game.pendingRowChooserId = owner.id;
      game.pendingChoosingCard = card;
      game.phase = 'choose_row';
      addLog(game, `⚠️ ${owner.name} ลงเลข ${card.number} ต่ำกว่าทุกแถว! ต้องเลือกกิน 1 แถว`, 'warn');
      return;
    }

    game.pendingQueue.shift();
    const targetRow = game.rows[bestRowIdx];
    if (targetRow.length >= 5) {
      // 6th card capture!
      const gained = rowBullheadSum(targetRow);
      owner.roundBullheads += gained;
      owner.bullheads += gained;
      game.rows[bestRowIdx] = [card];
      addLog(
        game,
        `💥 ${owner.name} ลงใบที่ 6 (${card.number}) ในแถว ${bestRowIdx + 1} — กิน ${gained} หัววัว!`,
        'capture'
      );
    } else {
      targetRow.push(card);
    }
  }

  finishTrickOrRound(game);
}

export function applySixNimmtAction(game, playerId, action) {
  if (!game || game.phase === 'gameover') throw new Error('เกมจบแล้ว');
  const t = action?.type;

  if (game.phase === 'round_summary') {
    if (t !== 'next_round') throw new Error('กรุณากดเริ่มรอบถัดไป');
    dealSixNimmtRound(game, game.round + 1);
    return game;
  }

  if (game.phase === 'choose_row') {
    if (playerId !== game.pendingRowChooserId || t !== 'choose_row') {
      throw new Error('ยังไม่ถึงตาหรือคำสั่งเลือกแถวไม่ถูกต้อง');
    }
    const rowIdx = Number(action.rowIndex);
    if (!Number.isInteger(rowIdx) || rowIdx < 0 || rowIdx > 3) throw new Error('กรุณาเลือกแถว 1–4');
    const owner = game.players.find((p) => p.id === playerId);
    const gained = rowBullheadSum(game.rows[rowIdx]);
    owner.roundBullheads += gained;
    owner.bullheads += gained;
    game.rows[rowIdx] = [game.pendingChoosingCard];
    addLog(
      game,
      `🐂 ${owner.name} เลือกกินแถว ${rowIdx + 1} (+${gained} หัววัว) แล้ววางเลข ${game.pendingChoosingCard.number} แทน`,
      'capture'
    );
    game.pendingRowChooserId = null;
    game.pendingChoosingCard = null;
    processPendingQueue(game);
    return game;
  }

  if (game.phase === 'selecting') {
    const p = game.players.find((pl) => pl.id === playerId);
    if (!p) throw new Error('ไม่พบผู้เล่น');
    if (p.selectedCard) throw new Error('คุณเลือกการ์ดรอบนี้ไปแล้ว');
    if (t !== 'select_card') throw new Error('กรุณาเลือกการ์ด 1 ใบจากมือ');
    const num = Number(action.cardNumber);
    const idx = p.hand.findIndex((c) => c.number === num);
    if (idx < 0) throw new Error('ไม่พบการ์ดเลขนี้ในมือคุณ');
    const [card] = p.hand.splice(idx, 1);
    p.selectedCard = card;

    if (game.players.every((pl) => Boolean(pl.selectedCard))) {
      const revealed = game.players
        .map((pl) => ({ playerId: pl.id, name: pl.name, card: pl.selectedCard }))
        .sort((a, b) => a.card.number - b.card.number);
      game.players.forEach((pl) => {
        pl.selectedCard = null;
      });
      game.lastRevealed = revealed.map((r) => ({ playerId: r.playerId, name: r.name, ...r.card }));
      addLog(
        game,
        `🃏 เปิดไพ่ตา ${game.trick}/10: ${revealed.map((r) => `${r.name}(${r.card.number})`).join(' → ')}`,
        'reveal'
      );
      game.pendingQueue = revealed.map((r) => ({ playerId: r.playerId, card: r.card }));
      processPendingQueue(game);
    }
    return game;
  }

  throw new Error('สถานะเกมไม่ถูกต้อง');
}

export function sanitizeSixNimmtStateForPlayer(game, viewerId) {
  if (!game) return null;
  const active = getSixNimmtCurrentPlayer(game);
  return {
    gameType: 'sixnimmt',
    botDifficulty: game.botDifficulty,
    targetBullheads: game.targetBullheads,
    round: game.round,
    trick: game.trick,
    phase: game.phase,
    rows: game.rows,
    pendingRowChooserId: game.pendingRowChooserId,
    pendingChoosingCard: game.pendingChoosingCard,
    lastRevealed: game.lastRevealed,
    roundSummary: game.roundSummary,
    winnerIds: game.winnerIds,
    logs: game.logs,
    currentTurnPlayerId: active?.id || null,
    players: game.players.map((p) => {
      const isSelf = p.id === viewerId;
      return {
        id: p.id,
        name: p.name,
        color: p.color,
        isBot: p.isBot,
        bullheads: p.bullheads,
        roundBullheads: p.roundBullheads,
        handCount: p.hand.length,
        hand: isSelf ? p.hand : [],
        hasSelected: Boolean(p.selectedCard),
        selectedCard: isSelf ? p.selectedCard : null,
      };
    }),
  };
}

// --- Smart AI Bot (Easy / Normal / Hard / Master) ---

export function computeSixNimmtBotAction(game, botId) {
  if (!game || game.phase === 'gameover') return null;
  if (game.phase === 'round_summary') return { type: 'next_round' };

  if (game.phase === 'choose_row' && game.pendingRowChooserId === botId) {
    let bestRow = 0;
    let minSum = Infinity;
    game.rows.forEach((r, idx) => {
      const s = rowBullheadSum(r);
      if (s < minSum) {
        minSum = s;
        bestRow = idx;
      }
    });
    return { type: 'choose_row', rowIndex: bestRow };
  }

  if (game.phase === 'selecting') {
    const bot = game.players.find((p) => p.id === botId);
    if (!bot || bot.selectedCard || bot.hand.length === 0) return null;
    const diff = game.botDifficulty || 'hard';
    if (diff === 'easy') {
      const pick = bot.hand[Math.floor(Math.random() * bot.hand.length)];
      return { type: 'select_card', cardNumber: pick.number };
    }

    const rowSummaries = game.rows.map((r) => ({
      tail: r.at(-1).number,
      len: r.length,
      bulls: rowBullheadSum(r),
    }));
    const minRowBulls = Math.min(...rowSummaries.map((r) => r.bulls));
    const playerCnt = game.players.length;

    let bestCard = bot.hand[0];
    let bestRisk = Infinity;
    for (const c of bot.hand) {
      let target = null;
      let maxTail = -1;
      for (const rs of rowSummaries) {
        if (rs.tail < c.number && rs.tail > maxTail) {
          maxTail = rs.tail;
          target = rs;
        }
      }
      let risk = 0;
      if (!target) {
        // Lower than all rows: guaranteed capture of cheapest row (sometimes smart sacrifice if cheap!)
        risk = minRowBulls * 2.2 + 1.5;
      } else {
        const diffNum = c.number - target.tail;
        if (target.len === 5) risk = target.bulls * 3.5 + 15;
        else if (target.len === 4) risk = target.bulls * 1.1 + (diffNum <= playerCnt ? 0.5 : 4.5);
        else risk = diffNum * 0.18 + target.len * 0.4;
      }
      if (risk < bestRisk) {
        bestRisk = risk;
        bestCard = c;
      }
    }
    return { type: 'select_card', cardNumber: bestCard.number };
  }

  return null;
}
