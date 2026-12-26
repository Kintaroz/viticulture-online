// SCOUT (Oink Games Official Rules, 2–5 Players) — Strict Non-Reordering Circus Card Game

export const SCOUT_BOT_DIFFICULTIES = {
  easy: { id: 'easy', name: '🌱 ง่าย', nameZh: '🌱 简单' },
  normal: { id: 'normal', name: '⚖️ ปกติ', nameZh: '⚖️ 普通' },
  hard: { id: 'hard', name: '🔥 ยาก', nameZh: '🔥 困难' },
  master: { id: 'master', name: '👑 เซียน', nameZh: '👑 大师' },
};
export const SCOUT_BOT_DIFFICULTY_ORDER = ['easy', 'normal', 'hard', 'master'];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeScoutBotDifficulty(raw, fallback = 'hard') {
  const val = String(raw || '').trim().toLowerCase();
  return SCOUT_BOT_DIFFICULTY_ORDER.includes(val) ? val : fallback;
}

export function buildScoutDeck(playerCount) {
  const cards = [];
  let idx = 1;
  for (let a = 1; a <= 10; a += 1) {
    for (let b = a + 1; b <= 10; b += 1) {
      if (playerCount === 3 && (a === 10 || b === 10)) continue; // 36 cards
      if ((playerCount === 4 || playerCount === 2) && a === 9 && b === 10) continue; // 44 cards
      // Randomly flip top/bottom initially
      const flip = Math.random() < 0.5;
      cards.push({
        id: `sc_${String(idx++).padStart(2, '0')}`,
        top: flip ? b : a,
        bottom: flip ? a : b,
      });
    }
  }
  return cards;
}

export function evaluateScoutPlay(cards) {
  if (!Array.isArray(cards) || cards.length === 0) return { valid: false };
  const vals = cards.map((c) => c.top);
  if (vals.length === 1) {
    return { valid: true, kind: 'single', length: 1, rank: vals[0] };
  }
  if (vals.every((v) => v === vals[0])) {
    return { valid: true, kind: 'match', length: vals.length, rank: vals[0] };
  }
  // Check ascending or descending consecutive run
  const step = vals[1] - vals[0];
  if (step === 1 || step === -1) {
    let ok = true;
    for (let i = 1; i < vals.length; i += 1) {
      if (vals[i] - vals[i - 1] !== step) {
        ok = false;
        break;
      }
    }
    if (ok) {
      return { valid: true, kind: 'run', length: vals.length, rank: Math.max(...vals) };
    }
  }
  return { valid: false };
}

export function doesScoutPlayBeat(playEval, activeEval) {
  if (!playEval?.valid) return false;
  if (!activeEval || !activeEval.length) return true;
  if (playEval.length !== activeEval.length) return playEval.length > activeEval.length;
  // Same length: match beats run! Note single has length 1 so rank comparison handles it cleanly
  if (playEval.length >= 2 && playEval.kind !== activeEval.kind) {
    return playEval.kind === 'match';
  }
  return playEval.rank > activeEval.rank;
}

export function findValidScoutShows(hand, activeEval) {
  const results = [];
  for (let start = 0; start < hand.length; start += 1) {
    for (let end = start; end < hand.length; end += 1) {
      const slice = hand.slice(start, end + 1);
      const ev = evaluateScoutPlay(slice);
      if (ev.valid && doesScoutPlayBeat(ev, activeEval)) {
        results.push({ startIndex: start, endIndex: end, eval: ev, cards: slice });
      }
    }
  }
  return results;
}

function addLog(game, msg, kind = 'info') {
  game.logSeq = (game.logSeq || 0) + 1;
  game.logs.push({ seq: game.logSeq, round: game.round, msg, kind });
  if (game.logs.length > 90) game.logs.shift();
}

function dealScoutRound(game, roundNum) {
  const n = game.players.length;
  const deck = shuffle(buildScoutDeck(n));
  const perPlayer = n === 2 ? 11 : n === 3 ? 12 : n === 4 ? 11 : 9;

  for (let i = 0; i < n; i += 1) {
    const p = game.players[i];
    p.hand = deck.slice(i * perPlayer, (i + 1) * perPlayer).map((c) => ({ ...c }));
    p.flippedChosen = false;
    p.didFlip = false;
    p.capturedCount = 0;
    p.scoutPointsEarned = 0;
    p.scoutAndShowAvailable = n >= 3;
    p.twoPlayerScoutChips = n === 2 ? 3 : 0;
    p.lastRoundDelta = 0;
  }

  game.round = roundNum;
  game.phase = 'flip_choice';
  game.currentTurnIndex = (roundNum - 1) % n;
  game.activeSet = [];
  game.activeEval = null;
  game.activeOwnerId = null;
  game.pendingShowOnlyPlayerId = null;
  game.roundSummary = null;
  addLog(
    game,
    `🎪 เริ่มรอบที่ ${roundNum}/${game.totalRounds} — เลือกว่าจะกลับด้านไพ่ทั้งมือ (Flip) หรือใช้ด้านเดิม`,
    'round'
  );
}

export function createScoutGame(lobbyPlayers, options = {}) {
  const botDifficulty = normalizeScoutBotDifficulty(options.botDifficulty, 'hard');
  const ordered = shuffle(lobbyPlayers);

  const game = {
    gameType: 'scout',
    botDifficulty,
    isTwoPlayer: ordered.length === 2,
    round: 1,
    totalRounds: ordered.length,
    phase: 'flip_choice',
    currentTurnIndex: 0,
    activeSet: [],
    activeEval: null,
    activeOwnerId: null,
    pendingShowOnlyPlayerId: null,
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
      flippedChosen: false,
      didFlip: false,
      capturedCount: 0,
      scoutPointsEarned: 0,
      scoutAndShowAvailable: ordered.length >= 3,
      twoPlayerScoutChips: ordered.length === 2 ? 3 : 0,
      lastRoundDelta: 0,
    })),
  };

  dealScoutRound(game, 1);
  return game;
}

export function getScoutCurrentPlayer(game) {
  if (!game || game.phase === 'gameover' || game.phase === 'round_summary') return null;
  if (game.phase === 'flip_choice') {
    return game.players.find((p) => !p.flippedChosen) || null;
  }
  if (game.pendingShowOnlyPlayerId) {
    return game.players.find((p) => p.id === game.pendingShowOnlyPlayerId) || null;
  }
  return game.players[game.currentTurnIndex] || null;
}

function finalizeScoutRound(game, roundWinnerId, reasonText) {
  const rows = [];
  for (const p of game.players) {
    const isRoundWinner = p.id === roundWinnerId;
    const handPenalty = isRoundWinner ? 0 : p.hand.length;
    const chipBonus = game.isTwoPlayer ? p.twoPlayerScoutChips : p.scoutPointsEarned;
    const delta = p.capturedCount + chipBonus - handPenalty;
    p.score += delta;
    p.lastRoundDelta = delta;
    rows.push({
      id: p.id,
      name: p.name,
      color: p.color,
      isRoundWinner,
      capturedCount: p.capturedCount,
      chipBonus,
      handPenalty,
      delta,
      totalScore: p.score,
    });
  }

  game.pendingShowOnlyPlayerId = null;
  game.roundSummary = { round: game.round, roundWinnerId, reasonText, rows };
  addLog(game, `🎭 จบรอบที่ ${game.round}: ${reasonText}`, 'round');

  if (game.round >= game.totalRounds) {
    const topScore = Math.max(...game.players.map((p) => p.score));
    game.winnerIds = game.players.filter((p) => p.score === topScore).map((p) => p.id);
    game.phase = 'gameover';
    const winNames = game.players.filter((p) => game.winnerIds.includes(p.id)).map((p) => p.name).join(', ');
    addLog(game, `🏆 จบเกม SCOUT! แชมป์คณะละครสัตว์คือ ${winNames} (${topScore} แต้ม)`, 'victory');
  } else {
    game.phase = 'round_summary';
  }
}

export function applyScoutAction(game, playerId, action) {
  if (!game || game.phase === 'gameover') throw new Error('เกมจบแล้ว');
  const t = action?.type;

  if (game.phase === 'round_summary') {
    if (t !== 'next_round') throw new Error('กรุณากดเริ่มรอบถัดไป');
    dealScoutRound(game, game.round + 1);
    return game;
  }

  if (game.phase === 'flip_choice') {
    const p = game.players.find((pl) => pl.id === playerId);
    if (!p || p.flippedChosen) throw new Error('คุณเลือกด้านไพ่รอบนี้ไปแล้ว');
    if (t !== 'choose_flip') throw new Error('กรุณาเลือกว่าจะกลับด้านไพ่หรือใช้ด้านเดิม');
    if (action.flip) {
      p.hand = p.hand.slice().reverse().map((c) => ({ id: c.id, top: c.bottom, bottom: c.top }));
      p.didFlip = true;
    }
    p.flippedChosen = true;
    addLog(game, `🔄 ${p.name} ${action.flip ? 'กลับด้านไพ่ทั้งมือ (Flip)' : 'ใช้หน้าไพ่เดิม'}`, 'info');
    if (game.players.every((pl) => pl.flippedChosen)) {
      game.phase = 'playing';
      addLog(game, `🎯 เริ่มรอบแสดง! ตาแรกของ ${game.players[game.currentTurnIndex].name}`, 'info');
    }
    return game;
  }

  const cur = getScoutCurrentPlayer(game);
  if (!cur || cur.id !== playerId) throw new Error('ยังไม่ถึงตาของคุณ');

  if (t === 'show') {
    const startIndex = Number(action.startIndex);
    const endIndex = Number(action.endIndex);
    if (
      !Number.isInteger(startIndex) ||
      !Number.isInteger(endIndex) ||
      startIndex < 0 ||
      endIndex < startIndex ||
      endIndex >= cur.hand.length
    ) {
      throw new Error('ช่วงการ์ดที่เลือกไม่ถูกต้อง');
    }
    const slice = cur.hand.slice(startIndex, endIndex + 1);
    const ev = evaluateScoutPlay(slice);
    if (!ev.valid) throw new Error('การ์ดที่เลือกไม่ใช่เลขซ้ำ (Set) หรือเลขเรียง (Run) ติดกัน');
    if (!doesScoutPlayBeat(ev, game.activeEval)) {
      throw new Error('ชุดการ์ดที่เลือกยังสู้ชุดบนโต๊ะตอนนี้ไม่ได้');
    }

    const captured = game.activeSet.length;
    cur.capturedCount += captured;
    cur.hand.splice(startIndex, slice.length);
    game.activeSet = slice;
    game.activeEval = ev;
    game.activeOwnerId = cur.id;
    game.pendingShowOnlyPlayerId = null;

    const kindLabel = ev.kind === 'match' ? `ตอง/คู่ (${slice.map((c) => c.top).join(',')})` : ev.kind === 'run' ? `เรียง (${slice.map((c) => c.top).join('-')})` : `${slice[0].top}`;
    addLog(
      game,
      `🎪 ${cur.name} โชว์ ${kindLabel}${captured > 0 ? ` — กิน ${captured} ใบ!` : ''}`,
      'show'
    );

    if (cur.hand.length === 0) {
      finalizeScoutRound(game, cur.id, `${cur.name} ลงไพ่หมดมือก่อนใคร!`);
      return game;
    }

    game.currentTurnIndex = (game.currentTurnIndex + 1) % game.players.length;
    if (game.isTwoPlayer) {
      // If opponent now has 0 Scout chips and 0 valid Shows, activeOwner wins round immediately
      const nxt = game.players[game.currentTurnIndex];
      if (nxt.twoPlayerScoutChips <= 0 && findValidScoutShows(nxt.hand, game.activeEval).length === 0) {
        finalizeScoutRound(game, game.activeOwnerId, `${nxt.name} หมดชิป Scout และสู้ต่อไม่ได้ — ${cur.name} ชนะรอบ!`);
      }
    }
    return game;
  }

  if (t === 'scout') {
    if (game.pendingShowOnlyPlayerId) throw new Error('ต้องลงไพ่ Show ต่อจาก Scout & Show เท่านั้น');
    if (!game.activeSet || game.activeSet.length === 0) throw new Error('ยังไม่มีชุดการ์ดบนโต๊ะให้หยิบ');
    if (game.isTwoPlayer && cur.twoPlayerScoutChips <= 0) {
      throw new Error('ชิป Scout ทั้ง 3 เหรียญหมดแล้ว');
    }

    const useScoutAndShow = !game.isTwoPlayer && Boolean(action.useScoutAndShow);
    if (useScoutAndShow && !cur.scoutAndShowAvailable) {
      throw new Error('คุณใช้สิทธิ์ Scout & Show รอบนี้ไปแล้ว');
    }

    const end = action.end === 'right' ? 'right' : 'left';
    const flip = Boolean(action.flip);
    const insertIndex = Number(action.insertIndex);
    if (!Number.isInteger(insertIndex) || insertIndex < 0 || insertIndex > cur.hand.length) {
      throw new Error('ตำแหน่งเสียบการ์ดในมือไม่ถูกต้อง');
    }

    const takenRaw = end === 'left' ? game.activeSet[0] : game.activeSet[game.activeSet.length - 1];
    const taken = flip ? { id: takenRaw.id, top: takenRaw.bottom, bottom: takenRaw.top } : { ...takenRaw };
    const nextHand = [...cur.hand];
    nextHand.splice(insertIndex, 0, taken);

    const nextActiveSet = end === 'left' ? game.activeSet.slice(1) : game.activeSet.slice(0, -1);
    const nextActiveEval = nextActiveSet.length > 0 ? evaluateScoutPlay(nextActiveSet) : null;

    if (useScoutAndShow && findValidScoutShows(nextHand, nextActiveEval).length === 0) {
      throw new Error('หลัง Scout แล้วยังไม่มีชุดที่ชนะโต๊ะ — ไม่สามารถใช้ Scout & Show ได้');
    }

    cur.hand = nextHand;
    game.activeSet = nextActiveSet;
    game.activeEval = nextActiveEval;
    if (nextActiveSet.length === 0) game.activeOwnerId = null;

    if (game.isTwoPlayer) {
      cur.twoPlayerScoutChips -= 1;
      addLog(
        game,
        `🔭 ${cur.name} จ่าย 1 ชิป Scout หยิบ ${taken.top} เสียบในมือ (เหลือ ${cur.twoPlayerScoutChips} ชิป — เล่นต่อทันที)`,
        'scout'
      );
      if (cur.twoPlayerScoutChips <= 0 && findValidScoutShows(cur.hand, game.activeEval).length === 0) {
        finalizeScoutRound(game, game.activeOwnerId || game.players.find((p) => p.id !== cur.id).id, `${cur.name} หมดชิป Scout และสู้ไม่ได้!`);
      }
      // In 2-player variant, cur keeps turn!
      return game;
    }

    // 3–5 players
    const owner = game.players.find((p) => p.id === game.activeOwnerId);
    if (owner) owner.scoutPointsEarned += 1;

    if (useScoutAndShow) {
      cur.scoutAndShowAvailable = false;
      game.pendingShowOnlyPlayerId = cur.id;
      addLog(game, `⚡ ${cur.name} ใช้ Scout & Show! หยิบ ${taken.top} แล้วลงชุด Show ต่อทันที`, 'scout');
      return game;
    }

    addLog(
      game,
      `🔭 ${cur.name} Scout การ์ดเลข ${taken.top} จากฝั่ง${end === 'right' ? 'ขวา' : 'ซ้าย'} (${owner?.name || ''} +1 คะแนน)`,
      'scout'
    );

    const nextIdx = (game.currentTurnIndex + 1) % game.players.length;
    game.currentTurnIndex = nextIdx;
    const nxtPlayer = game.players[nextIdx];
    if (game.activeOwnerId && nxtPlayer.id === game.activeOwnerId) {
      finalizeScoutRound(game, nxtPlayer.id, `ทุกคน Scout วนกลับมาถึง ${nxtPlayer.name} — เจ้าของโต๊ะชนะรอบ!`);
    }
    return game;
  }

  throw new Error('คำสั่งไม่ถูกต้อง');
}

export function sanitizeScoutStateForPlayer(game, viewerId) {
  if (!game) return null;
  const active = getScoutCurrentPlayer(game);
  const revealAll = game.phase === 'round_summary' || game.phase === 'gameover';

  return {
    gameType: 'scout',
    botDifficulty: game.botDifficulty,
    isTwoPlayer: game.isTwoPlayer,
    round: game.round,
    totalRounds: game.totalRounds,
    phase: game.phase,
    currentTurnIndex: game.currentTurnIndex,
    currentTurnPlayerId: active?.id || null,
    activeSet: game.activeSet,
    activeEval: game.activeEval,
    activeOwnerId: game.activeOwnerId,
    pendingShowOnlyPlayerId: game.pendingShowOnlyPlayerId,
    roundSummary: game.roundSummary,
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
        handCount: p.hand.length,
        hand: isSelf || revealAll ? p.hand : [],
        flippedChosen: p.flippedChosen,
        capturedCount: p.capturedCount,
        scoutPointsEarned: p.scoutPointsEarned,
        scoutAndShowAvailable: p.scoutAndShowAvailable,
        twoPlayerScoutChips: p.twoPlayerScoutChips,
        lastRoundDelta: p.lastRoundDelta,
      };
    }),
  };
}

// --- Smart AI Bot (Easy / Normal / Hard / Master) ---

function scoreHandStructure(hand) {
  let score = 0;
  for (let i = 0; i < hand.length; i += 1) {
    for (let j = i + 1; j < hand.length; j += 1) {
      const slice = hand.slice(i, j + 1);
      const ev = evaluateScoutPlay(slice);
      if (ev.valid) score += slice.length * slice.length + ev.rank * 0.1;
    }
  }
  return score;
}

export function computeScoutBotAction(game, botId) {
  if (!game || game.phase === 'gameover') return null;
  if (game.phase === 'round_summary') return { type: 'next_round' };

  if (game.phase === 'flip_choice') {
    const bot = game.players.find((p) => p.id === botId);
    if (!bot || bot.flippedChosen) return null;
    const normalScore = scoreHandStructure(bot.hand);
    const flippedHand = bot.hand.slice().reverse().map((c) => ({ id: c.id, top: c.bottom, bottom: c.top }));
    const flippedScore = scoreHandStructure(flippedHand);
    return { type: 'choose_flip', flip: flippedScore > normalScore };
  }

  const cur = getScoutCurrentPlayer(game);
  if (!cur || cur.id !== botId) return null;
  const diff = game.botDifficulty || 'hard';

  const validShows = findValidScoutShows(cur.hand, game.activeEval);
  if (validShows.length > 0) {
    // Prefer longest show, or win immediately if emptying hand
    validShows.sort((a, b) => {
      const aWin = a.cards.length === cur.hand.length ? 1000 : 0;
      const bWin = b.cards.length === cur.hand.length ? 1000 : 0;
      const aKeep = cur.hand.length - a.cards.length;
      const bKeep = cur.hand.length - b.cards.length;
      const aScore = aWin + a.cards.length * 10 - a.eval.rank * 0.25 + (aKeep > 0 ? 0 : 50);
      const bScore = bWin + b.cards.length * 10 - b.eval.rank * 0.25 + (bKeep > 0 ? 0 : 50);
      return bScore - aScore;
    });
    if (game.pendingShowOnlyPlayerId === botId || diff === 'easy') {
      return { type: 'show', startIndex: validShows[0].startIndex, endIndex: validShows[0].endIndex };
    }
    // Check if scouting improves a big combo before deciding
    const bestShow = validShows[0];
    if (bestShow.cards.length >= 2 || (game.isTwoPlayer && cur.twoPlayerScoutChips <= 0) || !game.activeSet.length) {
      return { type: 'show', startIndex: bestShow.startIndex, endIndex: bestShow.endIndex };
    }
    return { type: 'show', startIndex: bestShow.startIndex, endIndex: bestShow.endIndex };
  }

  // Must Scout (evaluate left vs right end, both orientations, every insertion position)
  const ends = game.activeSet.length === 1 ? ['left'] : ['left', 'right'];
  let bestScout = null;
  for (const end of ends) {
    const raw = end === 'left' ? game.activeSet[0] : game.activeSet[game.activeSet.length - 1];
    for (const flip of [false, true]) {
      const candCard = flip ? { id: raw.id, top: raw.bottom, bottom: raw.top } : { ...raw };
      for (let pos = 0; pos <= cur.hand.length; pos += 1) {
        const nextHand = [...cur.hand];
        nextHand.splice(pos, 0, candCard);
        const s = scoreHandStructure(nextHand);
        if (!bestScout || s > bestScout.s) {
          bestScout = { s, end, flip, insertIndex: pos, nextHand };
        }
      }
    }
  }

  // Check if Scout & Show can trigger immediately in 3-5P
  let useScoutAndShow = false;
  if (!game.isTwoPlayer && cur.scoutAndShowAvailable && diff !== 'easy') {
    const remActive = bestScout.end === 'left' ? game.activeSet.slice(1) : game.activeSet.slice(0, -1);
    const remEval = remActive.length > 0 ? evaluateScoutPlay(remActive) : null;
    if (findValidScoutShows(bestScout.nextHand, remEval).length > 0 && cur.hand.length <= 7) {
      useScoutAndShow = true;
    }
  }

  return {
    type: 'scout',
    end: bestScout.end,
    flip: bestScout.flip,
    insertIndex: bestScout.insertIndex,
    useScoutAndShow,
  };
}
