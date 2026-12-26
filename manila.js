// Official Manila (มะนิลา) board game engine + 4-Tier Probability Bot AI

export const MANILA_WARES = ['ginseng', 'nutmeg', 'silk', 'jade'];

export const MANILA_WARE_META = {
  ginseng: {
    id: 'ginseng',
    name: 'โสม (Ginseng)',
    short: 'โสม',
    nameZh: '人参',
    hex: '#d99b18',
    light: '#fef3c7',
    border: '#92400e',
    seats: [1, 2, 3],
    payout: 18,
    art: '/assets/manila-share-ginseng.svg',
  },
  nutmeg: {
    id: 'nutmeg',
    name: 'จันทน์เทศ (Nutmeg)',
    short: 'จันทน์เทศ',
    nameZh: '肉豆蔻',
    hex: '#a85520',
    light: '#ffedd5',
    border: '#6c2e0f',
    seats: [2, 3, 4],
    payout: 24,
    art: '/assets/manila-share-nutmeg.svg',
  },
  silk: {
    id: 'silk',
    name: 'ผ้าไหม (Silk)',
    short: 'ผ้าไหม',
    nameZh: '丝绸',
    hex: '#1d5bbf',
    light: '#dbeafe',
    border: '#1e3a8a',
    seats: [3, 4, 5],
    payout: 30,
    art: '/assets/manila-share-silk.svg',
  },
  jade: {
    id: 'jade',
    name: 'หยก (Jade)',
    short: 'หยก',
    nameZh: '玉石',
    hex: '#15803d',
    light: '#dcfce7',
    border: '#14532d',
    seats: [3, 4, 5, 5],
    payout: 36,
    art: '/assets/manila-share-jade.svg',
  },
};

export const MANILA_PRICE_STEPS = [0, 5, 10, 20, 30];

export const MANILA_BOARD_SPACES = {
  harbor_a: { id: 'harbor_a', kind: 'harbor', label: 'ท่าเรือ A (≥1 ลำ)', labelZh: '港口 A (≥1艘)', cost: 4, payout: 6, minBoats: 1 },
  harbor_b: { id: 'harbor_b', kind: 'harbor', label: 'ท่าเรือ B (≥2 ลำ)', labelZh: '港口 B (≥2艘)', cost: 3, payout: 8, minBoats: 2 },
  harbor_c: { id: 'harbor_c', kind: 'harbor', label: 'ท่าเรือ C (ครบ 3 ลำ)', labelZh: '港口 C (全3艘)', cost: 2, payout: 15, minBoats: 3 },
  shipyard_a: { id: 'shipyard_a', kind: 'shipyard', label: 'อู่ซ่อม A (ล่ม ≥1 ลำ)', labelZh: '船厂 A (≥1艘失事)', cost: 4, payout: 6, minBoats: 1 },
  shipyard_b: { id: 'shipyard_b', kind: 'shipyard', label: 'อู่ซ่อม B (ล่ม ≥2 ลำ)', labelZh: '船厂 B (≥2艘失事)', cost: 3, payout: 8, minBoats: 2 },
  shipyard_c: { id: 'shipyard_c', kind: 'shipyard', label: 'อู่ซ่อม C (ล่ม 3 ลำ)', labelZh: '船厂 C (全3艘失事)', cost: 2, payout: 15, minBoats: 3 },
  pirate_captain: { id: 'pirate_captain', kind: 'pirate', label: 'กัปตันโจรสลัด', labelZh: '海盗船长', cost: 5, payout: 0 },
  pirate_mate: { id: 'pirate_mate', kind: 'pirate', label: 'ลูกเรือโจรสลัด', labelZh: '海盗大副', cost: 5, payout: 0 },
  pilot_small: { id: 'pilot_small', kind: 'pilot', label: 'ต้นหนเล็ก (±1 ช่อง)', labelZh: '小领航员 (±1格)', cost: 2, payout: 0, maxSteps: 1 },
  pilot_large: { id: 'pilot_large', kind: 'pilot', label: 'ต้นหนใหญ่ (±2 ช่อง)', labelZh: '大领航员 (±2格)', cost: 5, payout: 0, maxSteps: 2 },
  insurance: { id: 'insurance', kind: 'insurance', label: 'บริษัทประกันภัย (+10 ทันที)', labelZh: '保险公司 (立得+10)', cost: 0, payout: 10 },
};

export const MANILA_BOT_DIFFICULTIES = {
  easy: {
    id: 'easy',
    name: 'ง่าย',
    nameZh: '简单',
    badge: '🌱',
    desc: 'เล่นสบายๆ ประมูลและลงเรือแบบพื้นฐาน เหมาะสำหรับมือใหม่',
    descZh: '轻松休闲，基础竞拍与上船，适合新手练习',
  },
  normal: {
    id: 'normal',
    name: 'ปกติ',
    nameZh: '普通',
    badge: '⚖️',
    desc: 'คำนวณความคุ้มค่าพื้นฐาน เล่นสมดุลกำลังดี',
    descZh: '按基础期望值决策，攻守平衡',
  },
  hard: {
    id: 'hard',
    name: 'ยาก',
    nameZh: '困难',
    badge: '🔥',
    desc: 'คำนวณโอกาสลูกเต๋าแท้จริง วางลูกน้องและใช้ต้นหนเรืออย่างแม่นยำ',
    descZh: '精确计算骰子概率，合理竞拍、布人并操控领航员',
  },
  master: {
    id: 'master',
    name: 'เซียน',
    nameZh: '大师',
    badge: '👑',
    desc: 'คำนวณมูลค่าพอร์ตหุ้น + ความน่าจะเป็นรวม + วางแผนประมูลเจ้าท่าและโจรสลัดระดับเซียน',
    descZh: '综合股票资产期望、联合航行概率与港务长控局的大师级AI',
  },
};

export const MANILA_BOT_DIFFICULTY_ORDER = ['easy', 'normal', 'hard', 'master'];

export function normalizeManilaBotDifficulty(raw, fallback = 'hard') {
  const key = String(raw || '').trim().toLowerCase();
  if (MANILA_BOT_DIFFICULTIES[key]) return key;
  return MANILA_BOT_DIFFICULTIES[fallback] ? fallback : 'hard';
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function emptyWareMap() {
  return { ginseng: 0, nutmeg: 0, silk: 0, jade: 0 };
}

function sumWareMap(map) {
  let n = 0;
  for (const w of MANILA_WARES) n += map?.[w] || 0;
  return n;
}

function addManilaLog(state, text, meta = null) {
  const entry = { round: state.voyage, year: state.voyage, phase: state.phase, text };
  if (meta) Object.assign(entry, meta);
  state.log.unshift(entry);
  if (state.log.length > 140) state.log.length = 140;
}

export function getManilaWarePrice(state, ware) {
  const step = Math.max(0, Math.min(MANILA_PRICE_STEPS.length - 1, state.marketSteps?.[ware] || 0));
  return MANILA_PRICE_STEPS[step];
}

export function getManilaPlayer(state, playerId) {
  const p = state.players.find((pl) => pl.id === playerId);
  if (!p) throw new Error('ไม่พบผู้เล่นในเกมนี้');
  return p;
}

export function getManilaCurrentPlayer(state) {
  if (!state || state.phase === 'gameover') return null;
  if (state.phase === 'voyage_end') {
    const human = state.players.find((p) => !p.isBot);
    return human || state.players[0] || null;
  }
  if (state.phase === 'auction') {
    return state.players.find((p) => p.id === state.auction?.activeBidderId) || null;
  }
  if (state.phase === 'harbor_setup' || state.phase === 'roll') {
    return state.players.find((p) => p.id === state.harborMasterId) || null;
  }
  if (state.phase === 'pirate_board' && state.pendingPirateBoard) {
    return state.players.find((p) => p.id === state.pendingPirateBoard.playerId) || null;
  }
  if (state.phase === 'navigator' && state.pendingNavigator) {
    return state.players.find((p) => p.id === state.pendingNavigator.playerId) || null;
  }
  if (state.phase === 'pirate_plunder' && state.pendingPiratePlunder) {
    return state.players.find((p) => p.id === state.pendingPiratePlunder.playerId) || null;
  }
  return state.players[state.currentTurnIndex] || null;
}

export function computeManilaPlayerNetWorth(state, player) {
  let worth = player.pesos || 0;
  for (const w of MANILA_WARES) {
    const totalOwned = (player.shares?.[w] || 0) + (player.mortgaged?.[w] || 0);
    worth += totalOwned * getManilaWarePrice(state, w);
    worth -= (player.mortgaged?.[w] || 0) * 15;
  }
  return worth;
}

function emptyBoardOccupancy() {
  const occ = {};
  for (const k of Object.keys(MANILA_BOARD_SPACES)) occ[k] = null;
  return occ;
}

function getNextAuctionBidderId(state, fromPlayerId) {
  const n = state.players.length;
  const idx = state.players.findIndex((p) => p.id === fromPlayerId);
  const passed = new Set(state.auction.passedIds);
  for (let offset = 1; offset <= n; offset++) {
    const cand = state.players[(idx + offset) % n];
    if (!passed.has(cand.id)) return cand.id;
  }
  return null;
}

function startNewVoyageAuction(state, starterId) {
  state.phase = 'auction';
  state.harborMasterId = null;
  state.harborMasterBid = 0;
  state.boats = [];
  state.boardSpaces = emptyBoardOccupancy();
  state.rollsDone = 0;
  state.lastDiceRoll = null;
  state.placementSubRound = 0;
  state.placementTurnsRemaining = 0;
  state.pendingPirateBoard = null;
  state.pendingNavigator = null;
  state.pendingPiratePlunder = null;

  const accomplicesPerPlayer = state.players.length === 3 ? 4 : 3;
  for (const p of state.players) {
    p.accomplicesLeft = accomplicesPerPlayer;
  }

  state.auctionStarterId = starterId;
  state.auction = {
    highestBid: 0,
    highestBidderId: null,
    passedIds: [],
    activeBidderId: starterId,
    bidsByPlayer: {},
    history: [],
  };
  const starterIdx = state.players.findIndex((p) => p.id === starterId);
  state.currentTurnIndex = starterIdx >= 0 ? starterIdx : 0;
  addManilaLog(
    state,
    `⚓ เริ่มเที่ยวเดินเรือที่ ${state.voyage} — เปิดประมูลตำแหน่งเจ้าท่า (${getManilaPlayer(state, starterId).name} เสนอราคาคนแรก)`
  );
}

function autoMortgageForLiability(state, player, neededPesos) {
  let mortgagedCount = 0;
  while (player.pesos < neededPesos) {
    // Mortgage lowest-price unmortgaged share first
    const availWares = MANILA_WARES.filter((w) => (player.shares[w] || 0) > 0).sort(
      (a, b) => getManilaWarePrice(state, a) - getManilaWarePrice(state, b)
    );
    if (availWares.length === 0) break;
    const w = availWares[0];
    player.shares[w] -= 1;
    player.mortgaged[w] += 1;
    player.pesos += 12;
    mortgagedCount += 1;
  }
  if (mortgagedCount > 0) {
    addManilaLog(state, `🏦 ${player.name} จำนองหุ้นอัตโนมัติ ${mortgagedCount} ใบ (+${mortgagedCount * 12} เปโซ) เพื่อชำระหนี้`);
  }
}

export function createManilaGame(lobbyPlayers, { randomizeOrder = true, botDifficulty = 'hard' } = {}) {
  if (!Array.isArray(lobbyPlayers) || lobbyPlayers.length < 3 || lobbyPlayers.length > 5) {
    throw new Error('Manila (มะนิลา) รองรับผู้เล่น 3–5 คน (กด + เพิ่มบอทได้)');
  }

  const roomBotDifficulty = normalizeManilaBotDifficulty(botDifficulty, 'hard');
  const ordered = randomizeOrder ? shuffle(lobbyPlayers) : [...lobbyPlayers];
  const accomplicesPerPlayer = ordered.length === 3 ? 4 : 3;

  // Build 20-share deck (5 of each ware) and deal 2 hidden shares per player
  const deck = [];
  for (const w of MANILA_WARES) {
    for (let i = 0; i < 5; i++) deck.push(w);
  }
  const shuffledDeck = shuffle(deck);

  const players = ordered.map((lp) => {
    const shares = emptyWareMap();
    for (let i = 0; i < 2; i++) {
      const card = shuffledDeck.pop();
      if (card) shares[card] += 1;
    }
    return {
      id: lp.id,
      name: lp.name,
      color: lp.color,
      isBot: Boolean(lp.isBot),
      botDifficulty: lp.isBot ? normalizeManilaBotDifficulty(lp.botDifficulty || roomBotDifficulty, roomBotDifficulty) : null,
      pesos: 30,
      shares,
      mortgaged: emptyWareMap(),
      accomplicesLeft: accomplicesPerPlayer,
    };
  });

  const shareBank = emptyWareMap();
  for (const c of shuffledDeck) shareBank[c] += 1;

  const state = {
    gameType: 'manila',
    gameInstanceId: `manila_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    botDifficulty: roomBotDifficulty,
    voyage: 1,
    round: 1,
    phase: 'auction',
    marketSteps: emptyWareMap(),
    shareBank,
    players,
    seatingOrder: players.map((p) => p.id),
    auctionStarterId: players[0].id,
    harborMasterId: null,
    harborMasterBid: 0,
    auction: null,
    boats: [],
    boardSpaces: emptyBoardOccupancy(),
    rollsDone: 0,
    lastDiceRoll: null,
    placementSubRound: 0,
    placementTurnsRemaining: 0,
    pendingPirateBoard: null,
    pendingNavigator: null,
    pendingPiratePlunder: null,
    lastVoyageSummary: null,
    lastEvent: null,
    eventSeq: 0,
    currentTurnIndex: 0,
    log: [],
    standings: null,
  };

  addManilaLog(
    state,
    `⛵ เริ่มเกม Manila (มะนิลา)! ทุกคนรับ 30 เปโซ + ใบหุ้นลับ 2 ใบ • ลำดับที่นั่ง: ${players.map((p, i) => `${i + 1}.${p.name}`).join(' → ')}`
  );
  startNewVoyageAuction(state, players[0].id);
  return state;
}

function beginPlacementSubRound(state, subRoundNum) {
  state.phase = 'place';
  state.placementSubRound = subRoundNum;
  const hmIdx = state.players.findIndex((p) => p.id === state.harborMasterId);
  state.currentTurnIndex = hmIdx >= 0 ? hmIdx : 0;
  // Official Manila: in 3-player games (4 accomplices each), Round 1 places 2 accomplices per player!
  const roundsPerPlayer = state.players.length === 3 && subRoundNum === 1 ? 2 : 1;
  state.placementTurnsRemaining = state.players.length * roundsPerPlayer;
  addManilaLog(
    state,
    `👥 เข้าสู่ช่วงวางลูกน้อง รอบที่ ${subRoundNum}/3 (${getManilaCurrentPlayer(state).name} เริ่มก่อน)`
  );
}

function advanceAfterPlacementRound(state) {
  if (state.rollsDone < 2) {
    state.phase = 'roll';
    const hmIdx = state.players.findIndex((p) => p.id === state.harborMasterId);
    state.currentTurnIndex = hmIdx >= 0 ? hmIdx : 0;
    return;
  }
  // Before Roll 3: check Small Pilot then Large Pilot
  if (state.boardSpaces.pilot_small) {
    state.phase = 'navigator';
    state.pendingNavigator = {
      playerId: state.boardSpaces.pilot_small,
      slot: 'pilot_small',
      maxSteps: 1,
    };
    return;
  }
  if (state.boardSpaces.pilot_large) {
    state.phase = 'navigator';
    state.pendingNavigator = {
      playerId: state.boardSpaces.pilot_large,
      slot: 'pilot_large',
      maxSteps: 2,
    };
    return;
  }
  state.phase = 'roll';
  const hmIdx = state.players.findIndex((p) => p.id === state.harborMasterId);
  state.currentTurnIndex = hmIdx >= 0 ? hmIdx : 0;
}

function finalizeManilaGame(state) {
  const scored = state.players.map((p) => {
    let shareValue = 0;
    let mortgagePenalty = 0;
    const shareDetails = {};
    for (const w of MANILA_WARES) {
      const price = getManilaWarePrice(state, w);
      const clean = p.shares[w] || 0;
      const mort = p.mortgaged[w] || 0;
      shareValue += (clean + mort) * price;
      mortgagePenalty += mort * 15;
      shareDetails[w] = { clean, mortgaged: mort, unitPrice: price };
    }
    const netWorth = p.pesos + shareValue - mortgagePenalty;
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      isBot: p.isBot,
      botDifficulty: p.botDifficulty,
      pesos: p.pesos,
      shareValue,
      mortgagePenalty,
      netWorth,
      score: netWorth,
      shareDetails,
    };
  });

  scored.sort((a, b) => b.netWorth - a.netWorth || b.pesos - a.pesos);
  const topScore = scored[0]?.netWorth ?? 0;
  state.standings = scored.map((s) => ({
    ...s,
    rank: s.netWorth === topScore ? 1 : scored.findIndex((x) => x.netWorth === s.netWorth) + 1,
  }));
  state.phase = 'gameover';

  const winners = state.standings.filter((s) => s.rank === 1);
  addManilaLog(
    state,
    `🏆 จบเกม Manila! ${winners.map((w) => w.name).join(' & ')} ชนะด้วยทรัพย์สินรวม ${topScore} เปโซ!`
  );
}

function resolveManilaVoyage(state, plunderDecisions = {}) {
  const arrivedWares = [];
  const wreckedWares = [];
  const payoutNotes = [];
  const deltaByPlayer = {};
  for (const p of state.players) deltaByPlayer[p.id] = 0;

  const credit = (pid, amt, reason, category = 'other', extra = {}) => {
    if (!amt) return;
    const pl = getManilaPlayer(state, pid);
    pl.pesos += amt;
    deltaByPlayer[pid] = (deltaByPlayer[pid] || 0) + amt;
    payoutNotes.push({ playerId: pid, name: pl.name, delta: amt, reason, category, ...extra });
  };

  // 1. Resolve each boat: Arrived (>=14), Plundered (==13 with pirates), or Wrecked (<=13 without pirates)
  const pirateIds = [state.boardSpaces.pirate_captain, state.boardSpaces.pirate_mate].filter(Boolean);

  for (const boat of state.boats) {
    const meta = MANILA_WARE_META[boat.ware];
    if (boat.position >= 14) {
      arrivedWares.push(boat.ware);
      boat.outcome = 'harbor';
      const crew = boat.crew.filter(Boolean);
      if (crew.length > 0) {
        const shareEach = Math.floor(meta.payout / crew.length);
        for (const pid of crew) {
          credit(pid, shareEach, `⛵ เรือ${meta.short}เข้าท่า (${meta.payout}÷${crew.length})`, 'boat', {
            ware: boat.ware,
          });
        }
      }
    } else if (boat.position === 13 && pirateIds.length > 0) {
      // Plundered by pirates! Crew gets nothing; pirates split payout; Captain chooses Harbor vs Shipyard
      const dest = plunderDecisions[boat.ware] === 'harbor' ? 'harbor' : 'shipyard';
      boat.outcome = dest === 'harbor' ? 'plunder_harbor' : 'plunder_shipyard';
      if (dest === 'harbor') arrivedWares.push(boat.ware);
      else wreckedWares.push(boat.ware);
      const lootEach = Math.floor(meta.payout / pirateIds.length);
      for (const pid of pirateIds) {
        credit(pid, lootEach, `🏴‍☠️ ปล้นเรือ${meta.short} (${meta.payout}÷${pirateIds.length})`, 'pirate', {
          ware: boat.ware,
        });
      }
    } else {
      wreckedWares.push(boat.ware);
      boat.outcome = 'shipyard';
    }
  }

  // 2. Advance Black Market Price Track for every arrived ware (capture before->after prices!)
  const marketChanges = [];
  for (const w of arrivedWares) {
    const beforeStep = state.marketSteps[w] || 0;
    const afterStep = Math.min(MANILA_PRICE_STEPS.length - 1, beforeStep + 1);
    state.marketSteps[w] = afterStep;
    marketChanges.push({
      ware: w,
      beforeStep,
      afterStep,
      beforePrice: MANILA_PRICE_STEPS[beforeStep],
      afterPrice: MANILA_PRICE_STEPS[afterStep],
    });
  }

  // 3. Harbor A/B/C payouts
  const harborSlots = ['harbor_a', 'harbor_b', 'harbor_c'];
  for (const slotId of harborSlots) {
    const pid = state.boardSpaces[slotId];
    const def = MANILA_BOARD_SPACES[slotId];
    if (pid && arrivedWares.length >= def.minBoats) {
      credit(pid, def.payout, `⚓ ${def.label}`, 'harbor', { spaceId: slotId });
    }
  }

  // 4. Shipyard A/B/C payouts (funded by Insurance owner if occupied!)
  const shipyardSlots = ['shipyard_a', 'shipyard_b', 'shipyard_c'];
  let totalShipyardOwed = 0;
  for (const slotId of shipyardSlots) {
    const pid = state.boardSpaces[slotId];
    const def = MANILA_BOARD_SPACES[slotId];
    if (wreckedWares.length >= def.minBoats) {
      totalShipyardOwed += def.payout;
      if (pid) credit(pid, def.payout, `🔧 ${def.label}`, 'shipyard', { spaceId: slotId });
    }
  }

  const insPid = state.boardSpaces.insurance;
  if (insPid && totalShipyardOwed > 0) {
    const insPlayer = getManilaPlayer(state, insPid);
    autoMortgageForLiability(state, insPlayer, totalShipyardOwed);
    const paid = Math.min(insPlayer.pesos, totalShipyardOwed);
    insPlayer.pesos -= paid;
    deltaByPlayer[insPid] = (deltaByPlayer[insPid] || 0) - paid;
    payoutNotes.push({
      playerId: insPid,
      name: insPlayer.name,
      delta: -paid,
      reason: `🛡️ จ่ายค่าซ่อมเรืออู่ (${wreckedWares.length} ลำ)`,
      category: 'insurance_pay',
    });
  }

  state.lastVoyageSummary = {
    voyage: state.voyage,
    arrivedWares,
    wreckedWares,
    marketChanges,
    payoutNotes,
    deltaByPlayer,
    insuranceOwnerId: insPid || null,
    finalBoats: state.boats.map((b) => ({
      ware: b.ware,
      position: b.position,
      startPos: b.startPos,
      outcome: b.outcome,
      crew: [...b.crew],
      payout: MANILA_WARE_META[b.ware].payout,
    })),
    finalRoll: state.lastDiceRoll ? { ...state.lastDiceRoll } : null,
  };

  const arrivedNames = arrivedWares.map((w) => MANILA_WARE_META[w].short).join(', ') || 'ไม่มี';
  const wreckedNames = wreckedWares.map((w) => MANILA_WARE_META[w].short).join(', ') || 'ไม่มี';
  addManilaLog(
    state,
    `💰 สรุปเที่ยวเรือที่ ${state.voyage}: เข้าท่า [${arrivedNames}] • ล่มเข้าอู่ [${wreckedNames}]`,
    { kind: 'vp_gain' }
  );

  // 5. Check Endgame: any ware reached 30 Pesos (step index 4)
  const hitMax = MANILA_WARES.some((w) => (state.marketSteps[w] || 0) >= MANILA_PRICE_STEPS.length - 1);
  if (hitMax) {
    finalizeManilaGame(state);
    return;
  }

  // Hold on voyage_end so players can watch boats cross the finish line & inspect itemized payouts before starting next auction!
  state.phase = 'voyage_end';
}

export function getManilaLegalPlacements(state, player) {
  if (!state || state.phase !== 'place' || !player || player.accomplicesLeft <= 0) return [];
  const moves = [];
  const pesos = player.pesos;

  // 1. Boats: next empty seat only (cannot board boats that have already reached Manila harbor >= 14)
  for (const boat of state.boats) {
    if (boat.position >= 14) continue;
    const nextSeatIdx = boat.crew.findIndex((c) => c === null);
    if (nextSeatIdx !== -1) {
      const cost = MANILA_WARE_META[boat.ware].seats[nextSeatIdx];
      if (pesos >= cost) {
        moves.push({ target: 'boat', ware: boat.ware, seatIndex: nextSeatIdx, cost });
      }
    }
  }

  // 2. Fixed board spaces
  for (const [spaceId, def] of Object.entries(MANILA_BOARD_SPACES)) {
    if (state.boardSpaces[spaceId] !== null) continue;
    // Pirate mate only opens after Captain is occupied
    if (spaceId === 'pirate_mate' && !state.boardSpaces.pirate_captain) continue;
    if (pesos >= def.cost) {
      moves.push({ target: 'space', spaceId, cost: def.cost });
    }
  }

  return moves;
}

export function applyManilaAction(state, playerId, action) {
  if (!state || state.phase === 'gameover') throw new Error('เกมจบลงแล้ว');
  const player = getManilaPlayer(state, playerId);

  // Mortgage / Redeem share allowed anytime on your turn
  if (action.type === 'mortgage_share') {
    const active = getManilaCurrentPlayer(state);
    if (!active || active.id !== playerId) throw new Error('สามารถจำนองหุ้นได้เฉพาะในตาของคุณ');
    const ware = action.ware;
    if (!MANILA_WARES.includes(ware) || (player.shares[ware] || 0) <= 0) {
      throw new Error('ไม่มีใบหุ้นสินค้าชนิดนี้สำหรับจำนอง');
    }
    player.shares[ware] -= 1;
    player.mortgaged[ware] += 1;
    player.pesos += 12;
    addManilaLog(state, `🏦 ${player.name} จำนองใบหุ้น 1 ใบ รับเงินกู้ +12 เปโซ`);
    return state;
  }

  if (action.type === 'redeem_share') {
    const active = getManilaCurrentPlayer(state);
    if (!active || active.id !== playerId) throw new Error('สามารถไถ่ถอนหุ้นได้เฉพาะในตาของคุณ');
    const ware = action.ware;
    if (!MANILA_WARES.includes(ware) || (player.mortgaged[ware] || 0) <= 0) {
      throw new Error('ไม่มีใบหุ้นจำนองของสินค้าชนิดนี้');
    }
    if (player.pesos < 15) throw new Error('ต้องมีเงินอย่างน้อย 15 เปโซเพื่อไถ่ถอนหุ้น');
    if (
      state.phase === 'auction' &&
      state.auction?.highestBidderId === player.id &&
      player.pesos - 15 < (state.auction.highestBid || 0)
    ) {
      throw new Error(`ไม่สามารถไถ่ถอนหุ้นได้ขณะนำประมูลอยู่ที่ ${state.auction.highestBid} เปโซ (เงินสดจะไม่พอจ่าย)`);
    }
    player.mortgaged[ware] -= 1;
    player.shares[ware] += 1;
    player.pesos -= 15;
    addManilaLog(state, `🏦 ${player.name} ไถ่ถอนหุ้นคืน 1 ใบ (-15 เปโซ)`);
    return state;
  }

  // Advance from Voyage End Summary -> Next Voyage Auction (any player in room can click Continue)
  if (state.phase === 'voyage_end') {
    if (action.type !== 'next_voyage') {
      throw new Error('กรุณากดเริ่มเที่ยวเรือถัดไปเพื่อเปิดประมูลเจ้าท่า');
    }
    state.voyage += 1;
    state.round = state.voyage;
    const prevStarterIdx = state.players.findIndex((p) => p.id === state.auctionStarterId);
    const nextStarter = state.players[(prevStarterIdx + 1) % state.players.length];
    startNewVoyageAuction(state, nextStarter.id);
    return state;
  }

  const current = getManilaCurrentPlayer(state);
  if (!current || current.id !== playerId) {
    throw new Error(`ยังไม่ถึงตาของคุณ (ขณะนี้เป็นตาของ ${current?.name || 'ผู้เล่นอื่น'})`);
  }

  // 1. AUCTION PHASE
  if (state.phase === 'auction') {
    const auc = state.auction;
    if (action.type === 'bid') {
      const amount = Number(action.amount);
      if (!Number.isInteger(amount) || amount <= auc.highestBid) {
        throw new Error(`ต้องเสนอราคาสูงกว่า ${auc.highestBid} เปโซ`);
      }
      const maxAffordable = player.pesos;
      if (amount > maxAffordable) {
        throw new Error(`เงินสดของคุณไม่พอประมูล (มีเงินสด ${maxAffordable} เปโซ — หากต้องการเงินเพิ่มให้กดจำนองหุ้นก่อน)`);
      }
      auc.highestBid = amount;
      auc.highestBidderId = player.id;
      if (!auc.bidsByPlayer) auc.bidsByPlayer = {};
      if (!Array.isArray(auc.history)) auc.history = [];
      auc.bidsByPlayer[player.id] = amount;
      auc.history.push({ playerId: player.id, name: player.name, color: player.color, type: 'bid', amount });
      state.eventSeq = (state.eventSeq || 0) + 1;
      state.lastEvent = {
        seq: state.eventSeq,
        kind: 'bid',
        playerId: player.id,
        playerName: player.name,
        playerColor: player.color,
        amount,
        text: `🔨 ${player.name} เสนอประมูล ${amount} เปโซ!`,
      };
      addManilaLog(state, `🔨 ${player.name} ประมูลเจ้าท่าที่ ${amount} เปโซ`);
      const nextId = getNextAuctionBidderId(state, player.id);
      if (!nextId || nextId === player.id) {
        // Won immediately
        autoMortgageForLiability(state, player, amount);
        player.pesos -= amount;
        state.harborMasterId = player.id;
        state.harborMasterBid = amount;
        state.phase = 'harbor_setup';
        state.eventSeq = (state.eventSeq || 0) + 1;
        state.lastEvent = {
          seq: state.eventSeq,
          kind: 'auction_won',
          playerId: player.id,
          playerName: player.name,
          playerColor: player.color,
          amount,
          text: `👑 ${player.name} ชนะประมูลเจ้าท่าที่ ${amount} เปโซ!`,
        };
        addManilaLog(state, `👑 ${player.name} ชนะประมูลเป็นเจ้าท่าในราคา ${amount} เปโซ!`);
      } else {
        auc.activeBidderId = nextId;
      }
      return state;
    }

    if (action.type === 'pass_bid') {
      if (!auc.passedIds.includes(player.id)) auc.passedIds.push(player.id);
      if (!Array.isArray(auc.history)) auc.history = [];
      auc.history.push({ playerId: player.id, name: player.name, color: player.color, type: 'pass', amount: 0 });
      state.eventSeq = (state.eventSeq || 0) + 1;
      state.lastEvent = {
        seq: state.eventSeq,
        kind: 'pass_bid',
        playerId: player.id,
        playerName: player.name,
        playerColor: player.color,
        text: `🏳️ ${player.name} ผ่านการประมูล`,
      };
      addManilaLog(state, `${player.name} ผ่านการประมูลเจ้าท่า`);

      const remaining = state.players.filter((p) => !auc.passedIds.includes(p.id));
      if (remaining.length === 0) {
        // Everyone passed at 0 -> starter gets Harbor Master free!
        const hm = getManilaPlayer(state, state.auctionStarterId);
        state.harborMasterId = hm.id;
        state.harborMasterBid = 0;
        state.phase = 'harbor_setup';
        state.eventSeq = (state.eventSeq || 0) + 1;
        state.lastEvent = {
          seq: state.eventSeq,
          kind: 'auction_won',
          playerId: hm.id,
          playerName: hm.name,
          playerColor: hm.color,
          amount: 0,
          text: `👑 ${hm.name} รับตำแหน่งเจ้าท่าฟรี (0 เปโซ)!`,
        };
        addManilaLog(state, `👑 ทุกคนผ่านการประมูล — ${hm.name} รับตำแหน่งเจ้าท่าฟรี (0 เปโซ)`);
        return state;
      }
      if (remaining.length === 1 && auc.highestBidderId === remaining[0].id) {
        const winner = remaining[0];
        autoMortgageForLiability(state, winner, auc.highestBid);
        winner.pesos -= auc.highestBid;
        state.harborMasterId = winner.id;
        state.harborMasterBid = auc.highestBid;
        state.phase = 'harbor_setup';
        state.eventSeq = (state.eventSeq || 0) + 1;
        state.lastEvent = {
          seq: state.eventSeq,
          kind: 'auction_won',
          playerId: winner.id,
          playerName: winner.name,
          playerColor: winner.color,
          amount: auc.highestBid,
          text: `👑 ${winner.name} ชนะประมูลเจ้าท่าที่ ${auc.highestBid} เปโซ!`,
        };
        addManilaLog(state, `👑 ${winner.name} ชนะประมูลเป็นเจ้าท่าในราคา ${auc.highestBid} เปโซ!`);
        return state;
      }
      auc.activeBidderId = getNextAuctionBidderId(state, player.id);
      return state;
    }
    throw new Error('กรุณาเสนอราคาประมูลหรือกดผ่าน');
  }

  // 2. HARBOR MASTER SETUP PHASE
  if (state.phase === 'harbor_setup') {
    if (action.type !== 'setup_voyage') throw new Error('เจ้าท่าต้องเลือกซื้อหุ้นและจัดเรือ 3 ลำ');

    if (action.buyWare) {
      const w = action.buyWare;
      if (!MANILA_WARES.includes(w)) throw new Error('ชนิดสินค้าไม่ถูกต้อง');
      if ((state.shareBank[w] || 0) <= 0) throw new Error(`ใบหุ้น${MANILA_WARE_META[w].short}หมดธนาคารแล้ว`);
      const cost = Math.max(5, getManilaWarePrice(state, w));
      if (player.pesos < cost) throw new Error(`เงินไม่พอซื้อหุ้น${MANILA_WARE_META[w].short} (ต้องใช้ ${cost} เปโซ)`);
      player.pesos -= cost;
      state.shareBank[w] -= 1;
      player.shares[w] += 1;
      addManilaLog(state, `📜 เจ้าท่า ${player.name} ซื้อหุ้น${MANILA_WARE_META[w].short} 1 ใบ (${cost} เปโซ)`);
    }

    const boatsInput = action.boats;
    if (!Array.isArray(boatsInput) || boatsInput.length !== 3) {
      throw new Error('กรุณาเลือกเรือสินค้า 3 ลำจาก 4 ชนิด');
    }
    const seen = new Set();
    let totalPos = 0;
    const builtBoats = [];
    for (let i = 0; i < 3; i++) {
      const item = boatsInput[i];
      const w = item?.ware;
      const pos = Number(item?.startPos);
      if (!MANILA_WARES.includes(w) || seen.has(w)) throw new Error('ต้องเลือกสินค้า 3 ชนิดไม่ซ้ำกัน');
      if (!Number.isInteger(pos) || pos < 0 || pos > 5) {
        throw new Error('ตำแหน่งเริ่มต้นของเรือแต่ละลำต้องอยู่ระหว่าง 0–5');
      }
      seen.add(w);
      totalPos += pos;
      builtBoats.push({
        lane: i,
        ware: w,
        position: pos,
        startPos: pos,
        crew: Array(MANILA_WARE_META[w].seats.length).fill(null),
        outcome: null,
      });
    }
    if (totalPos !== 9) {
      throw new Error(`ผลรวมตำแหน่งเริ่มต้นของเรือทั้ง 3 ลำต้องเท่ากับ 9 (ขณะนี้คือ ${totalPos})`);
    }

    state.boats = builtBoats;
    addManilaLog(
      state,
      `⛵ เจ้าท่า ${player.name} จัดเรือ: ${builtBoats.map((b) => `${MANILA_WARE_META[b.ware].short} (ช่อง ${b.position})`).join(' • ')}`
    );
    beginPlacementSubRound(state, 1);
    return state;
  }

  // 3. WORKER PLACEMENT PHASE
  if (state.phase === 'place') {
    if (action.type === 'place_accomplice') {
      if (player.accomplicesLeft <= 0) throw new Error('ไม่มีลูกน้องเหลือในรอบนี้แล้ว');
      if (action.target === 'boat') {
        const boat = state.boats.find((b) => b.ware === action.ware);
        if (!boat) throw new Error('ไม่พบเรือสินค้าลำนี้ในเที่ยวปัจจุบัน');
        if (boat.position >= 14) throw new Error('เรือลำนี้ถึงท่าเรือแล้ว ไม่สามารถขึ้นเรือได้');
        const nextIdx = boat.crew.findIndex((c) => c === null);
        if (nextIdx === -1) throw new Error('เรือลำนี้เต็มแล้ว');
        const cost = MANILA_WARE_META[boat.ware].seats[nextIdx];
        if (player.pesos < cost) throw new Error(`เงินไม่พอลงเรือ (ต้องใช้ ${cost} เปโซ)`);
        player.pesos -= cost;
        player.accomplicesLeft -= 1;
        boat.crew[nextIdx] = player.id;
        state.eventSeq = (state.eventSeq || 0) + 1;
        state.lastEvent = {
          seq: state.eventSeq,
          kind: 'place_boat',
          playerId: player.id,
          playerName: player.name,
          playerColor: player.color,
          ware: boat.ware,
          seatIndex: nextIdx,
          cost,
          text: `🧍 ${player.name} โดดขึ้นเรือ${MANILA_WARE_META[boat.ware].short} ช่อง #${nextIdx + 1} (-${cost} เปโซ)`,
        };
        addManilaLog(state, `⛵ ${player.name} ส่งลูกน้องขึ้นเรือ${MANILA_WARE_META[boat.ware].short} ช่อง #${nextIdx + 1} (-${cost} เปโซ)`);
      } else if (action.target === 'space') {
        const sid = action.spaceId;
        const def = MANILA_BOARD_SPACES[sid];
        if (!def) throw new Error('ช่องวางลูกน้องไม่ถูกต้อง');
        if (state.boardSpaces[sid] !== null) throw new Error('ช่องนี้มีผู้เล่นวางไปแล้ว');
        if (sid === 'pirate_mate' && !state.boardSpaces.pirate_captain) {
          throw new Error('ต้องมีผู้เล่นลงช่องกัปตันโจรสลัดก่อน');
        }
        if (player.pesos < def.cost) throw new Error(`เงินไม่พอวางช่องนี้ (ต้องใช้ ${def.cost} เปโซ)`);
        player.pesos -= def.cost;
        player.accomplicesLeft -= 1;
        state.boardSpaces[sid] = player.id;
        state.eventSeq = (state.eventSeq || 0) + 1;
        if (sid === 'insurance') {
          player.pesos += 10;
          state.lastEvent = {
            seq: state.eventSeq,
            kind: 'place_space',
            playerId: player.id,
            playerName: player.name,
            playerColor: player.color,
            spaceId: sid,
            cost: 0,
            gain: 10,
            text: `🛡️ ${player.name} ลงบริษัทประกันภัย (+10 เปโซทันที!)`,
          };
          addManilaLog(state, `🛡️ ${player.name} รับตำแหน่งบริษัทประกันภัย (+10 เปโซทันที!)`);
        } else {
          state.lastEvent = {
            seq: state.eventSeq,
            kind: 'place_space',
            playerId: player.id,
            playerName: player.name,
            playerColor: player.color,
            spaceId: sid,
            cost: def.cost,
            text: `📍 ${player.name} วางลูกน้องที่ ${def.label} (-${def.cost} เปโซ)`,
          };
          addManilaLog(state, `📍 ${player.name} วางลูกน้องที่ ${def.label} (-${def.cost} เปโซ)`);
        }
      } else {
        throw new Error('เป้าหมายการวางลูกน้องไม่ถูกต้อง');
      }
    } else if (action.type === 'pass_place') {
      addManilaLog(state, `${player.name} ข้ามการวางลูกน้องในรอบนี้`);
    } else {
      throw new Error('คำสั่งไม่ถูกต้องสำหรับช่วงวางลูกน้อง');
    }

    state.placementTurnsRemaining -= 1;
    if (state.placementTurnsRemaining <= 0) {
      advanceAfterPlacementRound(state);
    } else {
      state.currentTurnIndex = (state.currentTurnIndex + 1) % state.players.length;
    }
    return state;
  }

  // 4. NAVIGATOR (PILOT) PHASE BEFORE ROLL 3
  if (state.phase === 'navigator') {
    if (action.type !== 'navigate') throw new Error('ต้นหนเรือต้องเลือกขยับเรือ (หรือข้าม)');
    const pend = state.pendingNavigator;
    const moves = Array.isArray(action.moves) ? action.moves : [];
    let stepsUsed = 0;
    const seen = new Set();
    for (const m of moves) {
      const boat = state.boats.find((b) => b.ware === m.ware);
      const delta = Number(m.delta);
      if (!boat) throw new Error('ไม่พบเรือที่เลือก');
      if (boat.position >= 14) throw new Error('เรือลำนี้ถึงท่าเรือแล้ว ต้นหนไม่สามารถขยับได้');
      if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > pend.maxSteps) {
        throw new Error('ระยะขยับเรือไม่ถูกต้อง');
      }
      if (seen.has(m.ware)) throw new Error('ห้ามระบุเรือลำเดียวกันซ้ำ');
      seen.add(m.ware);
      stepsUsed += Math.abs(delta);
    }
    if (stepsUsed > pend.maxSteps) {
      throw new Error(`ต้นหนขยับได้รวมไม่เกิน ${pend.maxSteps} ช่อง`);
    }
    const moveDesc = [];
    for (const m of moves) {
      const boat = state.boats.find((b) => b.ware === m.ware);
      const before = boat.position;
      boat.position = Math.max(0, Math.min(14, boat.position + Number(m.delta)));
      moveDesc.push(`${MANILA_WARE_META[boat.ware].short} ${before}→${boat.position}`);
    }
    addManilaLog(
      state,
      moveDesc.length > 0
        ? `🧭 ต้นหน ${player.name} ขยับเรือ: ${moveDesc.join(', ')}`
        : `🧭 ต้นหน ${player.name} ไม่ขยับเรือ`
    );

    if (pend.slot === 'pilot_small' && state.boardSpaces.pilot_large) {
      state.pendingNavigator = {
        playerId: state.boardSpaces.pilot_large,
        slot: 'pilot_large',
        maxSteps: 2,
      };
      return state;
    }
    state.pendingNavigator = null;
    state.phase = 'roll';
    const hmIdx = state.players.findIndex((p) => p.id === state.harborMasterId);
    state.currentTurnIndex = hmIdx >= 0 ? hmIdx : 0;
    return state;
  }

  // 5. DICE ROLL PHASE
  if (state.phase === 'roll') {
    if (action.type !== 'roll_dice') throw new Error('เจ้าท่าต้องทอยลูกเต๋าเดินเรือ');
    const rolls = {};
    const prevPositions = {};
    const nextPositions = {};
    const parts = [];
    for (const boat of state.boats) {
      const die = Math.floor(Math.random() * 6) + 1;
      rolls[boat.ware] = die;
      const before = boat.position;
      prevPositions[boat.ware] = before;
      boat.position = Math.min(14, boat.position + die);
      nextPositions[boat.ware] = boat.position;
      parts.push(`${MANILA_WARE_META[boat.ware].short} +${die} (${before}→${boat.position >= 14 ? 'ท่าเรือ!' : boat.position})`);
    }
    state.rollsDone += 1;
    state.eventSeq = (state.eventSeq || 0) + 1;
    state.lastDiceRoll = {
      voyage: state.voyage,
      rollNum: state.rollsDone,
      seq: state.eventSeq,
      rolls,
      prevPositions,
      nextPositions,
    };
    state.lastEvent = {
      seq: state.eventSeq,
      kind: 'roll_dice',
      playerId: player.id,
      playerName: player.name,
      playerColor: player.color,
      rollNum: state.rollsDone,
      rolls,
      prevPositions,
      nextPositions,
      text: `🎲 ทอยลูกเต๋าครั้งที่ ${state.rollsDone}/3: ${parts.join(' • ')}`,
    };
    addManilaLog(state, `🎲 ทอยลูกเต๋าครั้งที่ ${state.rollsDone}/3: ${parts.join(' • ')}`);

    if (state.rollsDone === 1) {
      beginPlacementSubRound(state, 2);
      return state;
    }

    if (state.rollsDone === 2) {
      // Check Pirate Boarding: ANY boat at exact 13 with pirate available (free seat OR kick off on full boat)
      const boardable = state.boats.filter((b) => b.position === 13);
      if (boardable.length > 0 && state.boardSpaces.pirate_captain) {
        state.phase = 'pirate_board';
        state.pendingPirateBoard = {
          playerId: state.boardSpaces.pirate_captain,
          slot: 'pirate_captain',
          pirateStep: 1,
          eligibleWares: boardable.map((b) => b.ware),
          protectedSeats: {},
        };
        addManilaLog(state, `🏴‍☠️ เรือจอดที่ช่อง 13! กัปตันโจรสลัดเลือกบุกขึ้นเรือได้`);
        return state;
      }
      beginPlacementSubRound(state, 3);
      return state;
    }

    // After Roll 3: check Pirate Plunder on boats at exact 13
    const plunderable = state.boats.filter((b) => b.position === 13);
    if (plunderable.length > 0 && state.boardSpaces.pirate_captain) {
      state.phase = 'pirate_plunder';
      state.pendingPiratePlunder = {
        playerId: state.boardSpaces.pirate_captain,
        wares: plunderable.map((b) => b.ware),
      };
      addManilaLog(state, `🏴‍☠️ โจรสลัดปล้นเรือที่ช่อง 13! กัปตันเลือกส่งเรือเข้าท่าหรือจมลงอู่`);
      return state;
    }

    resolveManilaVoyage(state);
    return state;
  }

  // 6. PIRATE BOARDING AFTER ROLL 2
  if (state.phase === 'pirate_board') {
    if (action.type !== 'pirate_board') throw new Error('โจรสลัดต้องเลือกเรือที่จะบุกขึ้นหรือข้าม');
    const pend = state.pendingPirateBoard;
    const ware = action.ware || null;
    const nextProtectedSeats = { ...(pend.protectedSeats || {}) };

    if (ware) {
      if (!pend.eligibleWares.includes(ware)) throw new Error('เรือลำนี้ไม่สามารถบุกขึ้นได้');
      const boat = state.boats.find((b) => b.ware === ware);
      const openIdx = boat.crew.findIndex((c) => c === null);
      let boardedSeatIdx = -1;
      let kickedPlayer = null;

      if (openIdx !== -1) {
        if (action.kickSeatIndex !== undefined && action.kickSeatIndex !== null) {
          throw new Error('เรือยังมีที่ว่าง ต้องขึ้นนั่งช่องว่างก่อนเตะลูกเรือ');
        }
        boardedSeatIdx = openIdx;
        boat.crew[openIdx] = player.id;
      } else {
        const kickIdx = Number(action.kickSeatIndex);
        if (
          action.kickSeatIndex === undefined ||
          action.kickSeatIndex === null ||
          !Number.isInteger(kickIdx) ||
          kickIdx < 0 ||
          kickIdx >= boat.crew.length
        ) {
          throw new Error('เรือเต็มแล้ว กรุณาเลือกตำแหน่งลูกเรือที่จะเตะออก');
        }
        const prot = pend.protectedSeats?.[ware] || [];
        if (prot.includes(kickIdx)) {
          throw new Error('ลูกเรือโจรสลัดห้ามเตะกัปตันโจรสลัดที่เพิ่งบุกขึ้นเรือออก');
        }
        kickedPlayer = getManilaPlayer(state, boat.crew[kickIdx]);
        boardedSeatIdx = kickIdx;
        boat.crew[kickIdx] = player.id;
      }

      if ((pend.pirateStep || 1) === 1) {
        nextProtectedSeats[ware] = [...(nextProtectedSeats[ware] || []), boardedSeatIdx];
      }

      state.boardSpaces[pend.slot] = null;
      // Promote Mate to Captain if Captain boarded
      if (pend.slot === 'pirate_captain' && state.boardSpaces.pirate_mate) {
        state.boardSpaces.pirate_captain = state.boardSpaces.pirate_mate;
        state.boardSpaces.pirate_mate = null;
      }

      state.eventSeq = (state.eventSeq || 0) + 1;
      const msg = kickedPlayer
        ? `🏴‍☠️ โจรสลัด ${player.name} เตะ ${kickedPlayer.name} ตกน้ำ แล้วเสียบขึ้นเรือ${MANILA_WARE_META[ware].short} ช่อง #${boardedSeatIdx + 1}!`
        : `🏴‍☠️ โจรสลัด ${player.name} บุกขึ้นเรือ${MANILA_WARE_META[ware].short} ช่อง #${boardedSeatIdx + 1}!`;
      state.lastEvent = {
        seq: state.eventSeq,
        kind: 'place_boat',
        playerId: player.id,
        playerName: player.name,
        playerColor: player.color,
        ware,
        seatIndex: boardedSeatIdx,
        cost: 0,
        text: msg,
      };
      addManilaLog(state, msg);
    } else {
      addManilaLog(state, `🏴‍☠️ โจรสลัด ${player.name} เลือกเฝ้าเรือโจรสลัดต่อ`);
    }

    // Check if the 2nd pirate (Mate) still exists & has a valid seat/kick target on a pos-13 boat
    if ((pend.pirateStep || 1) === 1) {
      const nextPirateSlot = ware
        ? state.boardSpaces.pirate_captain
          ? 'pirate_captain'
          : null
        : state.boardSpaces.pirate_mate
          ? 'pirate_mate'
          : null;
      const remainingBoardable = state.boats.filter(
        (b) =>
          b.position === 13 &&
          (b.crew.some((c) => c === null) ||
            b.crew.some((c, idx) => c !== null && !(nextProtectedSeats[b.ware] || []).includes(idx)))
      );
      if (nextPirateSlot && state.boardSpaces[nextPirateSlot] && remainingBoardable.length > 0) {
        state.pendingPirateBoard = {
          playerId: state.boardSpaces[nextPirateSlot],
          slot: nextPirateSlot,
          pirateStep: 2,
          eligibleWares: remainingBoardable.map((b) => b.ware),
          protectedSeats: nextProtectedSeats,
        };
        return state;
      }
    }

    state.pendingPirateBoard = null;
    beginPlacementSubRound(state, 3);
    return state;
  }

  // 7. PIRATE PLUNDER AFTER ROLL 3
  if (state.phase === 'pirate_plunder') {
    if (action.type !== 'pirate_plunder') throw new Error('กัปตันโจรสลัดต้องเลือกปลายทางของเรือที่ปล้น');
    const pend = state.pendingPiratePlunder;
    const decisions = action.decisions || {};
    const normalized = {};
    for (const w of pend.wares) {
      normalized[w] = decisions[w] === 'harbor' ? 'harbor' : 'shipyard';
    }
    state.pendingPiratePlunder = null;
    resolveManilaVoyage(state, normalized);
    return state;
  }

  throw new Error('คำสั่งเกม Manila ไม่ถูกต้อง');
}

export function sanitizeManilaStateForPlayer(state, viewerPlayerId) {
  const revealAll = state.phase === 'gameover';
  return {
    gameType: 'manila',
    gameInstanceId: state.gameInstanceId || null,
    botDifficulty: normalizeManilaBotDifficulty(state.botDifficulty, 'hard'),
    voyage: state.voyage,
    round: state.voyage,
    phase: state.phase,
    marketSteps: state.marketSteps,
    shareBank: state.shareBank,
    seatingOrder: state.seatingOrder,
    auctionStarterId: state.auctionStarterId,
    harborMasterId: state.harborMasterId,
    harborMasterBid: state.harborMasterBid,
    auction: state.auction,
    boats: state.boats,
    boardSpaces: state.boardSpaces,
    rollsDone: state.rollsDone,
    lastDiceRoll: state.lastDiceRoll,
    placementSubRound: state.placementSubRound,
    placementTurnsRemaining: state.placementTurnsRemaining,
    pendingPirateBoard: state.pendingPirateBoard,
    pendingNavigator: state.pendingNavigator,
    pendingPiratePlunder: state.pendingPiratePlunder,
    lastVoyageSummary: state.lastVoyageSummary,
    lastEvent: state.lastEvent || null,
    currentTurnIndex: state.currentTurnIndex,
    currentTurnPlayerId: getManilaCurrentPlayer(state)?.id || null,
    players: state.players.map((p) => {
      const isSelf = p.id === viewerPlayerId;
      const totalShares = sumWareMap(p.shares) + sumWareMap(p.mortgaged);
      const mortgagedCount = sumWareMap(p.mortgaged);
      return {
        id: p.id,
        name: p.name,
        color: p.color,
        isBot: p.isBot,
        botDifficulty: p.botDifficulty || null,
        pesos: p.pesos,
        accomplicesLeft: p.accomplicesLeft,
        shareCount: totalShares,
        mortgagedCount,
        shares: isSelf || revealAll ? p.shares : null,
        mortgaged: isSelf || revealAll ? p.mortgaged : null,
      };
    }),
    log: state.log,
    standings: state.standings,
  };
}

// ============================================================================
// Exact Dice Probability Engine & 4-Tier Manila Bot AI (easy/normal/hard/master)
// ============================================================================

const DICE_SUM_DIST = (() => {
  const dists = [[1]]; // 0 dice -> sum 0 with prob 1
  for (let d = 1; d <= 3; d++) {
    const prev = dists[d - 1];
    const next = Array(d * 6 + 1).fill(0);
    for (let s = 0; s < prev.length; s++) {
      if (!prev[s]) continue;
      for (let f = 1; f <= 6; f++) next[s + f] += prev[s] / 6;
    }
    dists.push(next);
  }
  return dists;
})();

function boatOutcomeProbs(pos, rollsLeft) {
  const dist = DICE_SUM_DIST[Math.max(0, Math.min(3, rollsLeft))];
  let arrive = 0;
  let pirate13 = 0;
  let wreck = 0;
  for (let s = 0; s < dist.length; s++) {
    const p = dist[s];
    if (!p) continue;
    const end = pos + s;
    if (end >= 14) arrive += p;
    else if (end === 13) pirate13 += p;
    else wreck += p;
  }
  return { arrive, pirate13, wreck };
}

function jointBoatArrivalProbs(boats, rollsLeft, hasPirates = false) {
  // Returns { arrAtLeast: [1, p>=1, p>=2, p>=3], wreckAtLeast: [1, p>=1, p>=2, p>=3] }
  let arrDist = [1, 0, 0, 0];
  for (const b of boats) {
    const pr = boatOutcomeProbs(b.position, rollsLeft);
    // If pirates exist and boat hits 13, ~50% chance sent to harbor vs shipyard
    const pArr = pr.arrive + (hasPirates ? pr.pirate13 * 0.45 : 0);
    const pFail = 1 - pArr;
    const next = [0, 0, 0, 0];
    for (let k = 0; k <= 3; k++) {
      if (!arrDist[k]) continue;
      next[k] += arrDist[k] * pFail;
      if (k + 1 <= 3) next[k + 1] += arrDist[k] * pArr;
    }
    arrDist = next;
  }
  const arrAtLeast = [
    1,
    arrDist[1] + arrDist[2] + arrDist[3],
    arrDist[2] + arrDist[3],
    arrDist[3],
  ];
  const wreckAtLeast = [
    1,
    arrDist[2] + arrDist[1] + arrDist[0],
    arrDist[1] + arrDist[0],
    arrDist[0],
  ];
  return { arrDist, arrAtLeast, wreckAtLeast };
}

function shareEquityBonusForWare(state, player, ware, isMaster) {
  const owned = (player.shares?.[ware] || 0) + (player.mortgaged?.[ware] || 0);
  if (owned === 0) return 0;
  const step = state.marketSteps[ware] || 0;
  const nextStep = Math.min(MANILA_PRICE_STEPS.length - 1, step + 1);
  const priceGain = MANILA_PRICE_STEPS[nextStep] - MANILA_PRICE_STEPS[step];
  return owned * priceGain * (isMaster ? 0.85 : 0.45);
}

export function computeManilaBotAction(state, playerId, difficultyOverride = null) {
  if (!state || state.phase === 'gameover') return null;
  const current = getManilaCurrentPlayer(state);
  if (!current || current.id !== playerId) return null;
  const player = current;
  const diff = normalizeManilaBotDifficulty(
    difficultyOverride || player.botDifficulty || state.botDifficulty,
    'hard'
  );
  const isEasy = diff === 'easy';
  const isNormal = diff === 'normal';
  const isHard = diff === 'hard';
  const isMaster = diff === 'master';

  // 0. VOYAGE END (Pause for humans; auto-advance only in bot-only simulations)
  if (state.phase === 'voyage_end') {
    if (state.players.some((p) => !p.isBot)) return null;
    return { type: 'next_voyage' };
  }

  // 1. DICE ROLL
  if (state.phase === 'roll') {
    return { type: 'roll_dice' };
  }

  // 2. AUCTION
  if (state.phase === 'auction') {
    const curBid = state.auction.highestBid;
    const minNext = curBid + 1;

    const ownedCounts = MANILA_WARES.map((w) => ({
      w,
      owned: (player.shares[w] || 0) + (player.mortgaged[w] || 0),
      step: state.marketSteps[w] || 0,
      bank: state.shareBank[w] || 0,
    }));
    ownedCounts.sort((a, b) => b.owned - a.owned || b.step - a.step);
    const bestOwned = ownedCounts[0];

    let bestBuyValue = 0;
    for (const o of ownedCounts) {
      if (o.bank <= 0) continue;
      const buyCost = Math.max(5, MANILA_PRICE_STEPS[o.step]);
      const nextStep = Math.min(4, o.step + 1);
      const expectedFutureVal = MANILA_PRICE_STEPS[nextStep] + (o.step >= 2 ? 5 : 4);
      bestBuyValue = Math.max(bestBuyValue, expectedFutureVal - buyCost);
    }

    let maxBid = 6;
    if (isEasy) {
      maxBid = Math.floor(Math.random() * 18);
    } else if (isNormal) {
      maxBid = 5 + bestOwned.owned * 2 + Math.floor(Math.random() * 4);
    } else if (isHard) {
      maxBid = 5 + bestOwned.owned * 2.5 + (bestOwned.step >= 2 ? 3 : 0) + Math.round(bestBuyValue * 0.45);
    } else {
      // Master: disciplined auction valuation — never overpay! Only bid big when holding 2+ high-step shares or cheap 5-peso buy!
      const nextGain = MANILA_PRICE_STEPS[Math.min(4, bestOwned.step + 1)] - MANILA_PRICE_STEPS[bestOwned.step];
      const synergyVal = bestOwned.owned * nextGain * 0.42 + bestBuyValue * 0.52 + 2.5;
      maxBid = Math.min(18, Math.round(synergyVal));
      if (bestOwned.step === 3 && bestOwned.owned >= 2) maxBid = Math.min(22, maxBid + 5);
    }

    const cashReserve = isMaster ? 10 : isHard ? 8 : 3;
    const affordableNoMortgage = Math.max(0, player.pesos - cashReserve);
    const hardCap = Math.min(maxBid, affordableNoMortgage);

    if (minNext <= hardCap && minNext <= 22) {
      const bidAmt = minNext; // disciplined +1 increment saves cash!
      if (bidAmt <= player.pesos && bidAmt > curBid) {
        return { type: 'bid', amount: bidAmt };
      }
    }
    return { type: 'pass_bid' };
  }

  // 3. HARBOR MASTER SETUP
  if (state.phase === 'harbor_setup') {
    const scoredWares = MANILA_WARES.map((w) => {
      const owned = (player.shares[w] || 0) + (player.mortgaged[w] || 0);
      const step = state.marketSteps[w] || 0;
      const price = MANILA_PRICE_STEPS[step];
      const buyCost = Math.max(5, price);
      const nextPrice = MANILA_PRICE_STEPS[Math.min(4, step + 1)];
      const bank = state.shareBank[w] || 0;
      // Buying at 5 or 10 Pesos is huge long-term equity; at 20 only if we push it to 30!
      const buyScore =
        bank > 0 && player.pesos >= buyCost + (isMaster ? 5 : 2)
          ? (nextPrice - buyCost) + (step === 0 ? 7 : step === 1 ? 9 : step === 2 ? 6 : 2) + owned * 3.5 + (isEasy ? Math.random() * 12 : 0)
          : -999;
      const sailScore =
        owned * (isMaster ? 14 + (nextPrice - price) * 0.7 : 7) +
        step * (isMaster ? 3.5 : 2) +
        MANILA_WARE_META[w].payout * 0.14 +
        (isEasy ? Math.random() * 14 : 0);
      return { w, owned, step, buyCost, buyScore, sailScore };
    });

    scoredWares.sort((a, b) => b.buyScore - a.buyScore);
    const buyPick = scoredWares[0].buyScore > 2 ? scoredWares[0].w : null;

    const sailList = scoredWares
      .map((x) => ({
        w: x.w,
        score: x.sailScore + (x.w === buyPick ? (isMaster ? 18 : 8) : 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    let positions;
    if (isEasy) {
      positions = [3, 3, 3];
    } else if (isNormal) {
      positions = [4, 3, 2];
    } else if (isHard) {
      positions = [5, 3, 1];
    } else {
      // Master: put top 2 owned wares at [5, 4, 0] if we own #2 too, else [5, 2, 2] or [4, 3, 2] to make Insurance +10 profitable!
      const secondOwned = (player.shares[sailList[1].w] || 0) + (player.mortgaged[sailList[1].w] || 0) + (sailList[1].w === buyPick ? 1 : 0);
      positions = secondOwned >= 1 ? [5, 4, 0] : [5, 3, 1];
    }

    return {
      type: 'setup_voyage',
      buyWare: buyPick,
      boats: sailList.map((item, idx) => ({ ware: item.w, startPos: positions[idx] })),
    };
  }

  // 4. WORKER PLACEMENT
  if (state.phase === 'place') {
    const legal = getManilaLegalPlacements(state, player);
    if (legal.length === 0) return { type: 'pass_place' };

    const rollsLeft = 3 - state.rollsDone;
    const hasPirates = Boolean(state.boardSpaces.pirate_captain);
    const { arrAtLeast, wreckAtLeast } = jointBoatArrivalProbs(state.boats, rollsLeft, hasPirates);

    let bestMove = null;
    let bestEV = -1e9;

    for (const mv of legal) {
      let ev = -mv.cost;

      if (mv.target === 'boat') {
        const boat = state.boats.find((b) => b.ware === mv.ware);
        const meta = MANILA_WARE_META[mv.ware];
        const pr = boatOutcomeProbs(boat.position, rollsLeft);
        const curCrew = boat.crew.filter(Boolean).length;
        // Normal uses a rougher linear estimate; Hard/Master uses exact dice probabilities & realistic final crew splits
        if (isNormal) {
          const roughP = Math.max(0.05, Math.min(0.95, (boat.position + rollsLeft * 3.5 - 9) / 8));
          ev += roughP * (meta.payout / Math.max(1, curCrew + 1));
        } else {
          const expectedFutureCrew =
            rollsLeft === 3
              ? Math.min(meta.seats.length, curCrew + 1 + (pr.arrive > 0.7 ? 1.3 : pr.arrive > 0.45 ? 0.8 : 0.2))
              : rollsLeft === 2
                ? Math.min(meta.seats.length, curCrew + 1 + (pr.arrive > 0.65 ? 0.7 : 0.2))
                : curCrew + 1;
          // If player already owns a seat on this boat, taking another seat increases our share of the pie!
          const myExisting = boat.crew.filter((id) => id === player.id).length;
          const prevShare = myExisting > 0 ? (meta.payout * myExisting) / Math.max(1, expectedFutureCrew - 0.5) : 0;
          const nextShare = (meta.payout * (myExisting + 1)) / Math.max(1, expectedFutureCrew);
          const marginalGain = myExisting > 0 ? Math.max(meta.payout / expectedFutureCrew * 0.85, nextShare - prevShare) : nextShare;
          ev += pr.arrive * marginalGain;
          if (isMaster) ev += shareEquityBonusForWare(state, player, mv.ware, true) * 0.03;
        }
      } else {
        const def = MANILA_BOARD_SPACES[mv.spaceId];
        if (def.kind === 'harbor') {
          ev += (isNormal ? 0.5 : arrAtLeast[def.minBoats]) * def.payout;
        } else if (def.kind === 'shipyard') {
          ev += (isNormal ? 0.4 : wreckAtLeast[def.minBoats]) * def.payout;
        } else if (def.kind === 'insurance') {
          if (isNormal) {
            ev = 3.5;
          } else {
            // Exact expected liability: ONLY Shipyard slots that are occupied (or likely to be occupied) cost the insurer!
            const expectedShipyardLiability =
              wreckAtLeast[1] * 6 + wreckAtLeast[2] * 8 + wreckAtLeast[3] * 15;
            ev = 10 - expectedShipyardLiability;
          }
        } else if (def.kind === 'pirate') {
          let expectedLoot = 0;
          const pirateSplit = state.boardSpaces.pirate_captain ? 2 : 1.3;
          for (const b of state.boats) {
            const pr = boatOutcomeProbs(b.position, rollsLeft);
            expectedLoot += pr.pirate13 * (MANILA_WARE_META[b.ware].payout / pirateSplit);
            if (rollsLeft >= 2) {
              const prR2 = boatOutcomeProbs(b.position, rollsLeft - 1);
              expectedLoot += prR2.pirate13 * 4.2;
            }
          }
          ev += isNormal ? 3.5 : expectedLoot;
        } else if (def.kind === 'pilot') {
          let controlVal = def.maxSteps * 1.8;
          if (!isNormal) {
            for (const b of state.boats) {
              const mySeats = b.crew.filter((id) => id === player.id).length;
              const eq = shareEquityBonusForWare(state, player, b.ware, isMaster);
              if (mySeats > 0 || eq > 0) {
                const pBase = boatOutcomeProbs(b.position, rollsLeft).arrive;
                const pBoost = boatOutcomeProbs(Math.min(14, b.position + def.maxSteps), rollsLeft).arrive;
                const deltaP = Math.max(0, pBoost - pBase);
                const myShare = mySeats > 0 ? (MANILA_WARE_META[b.ware].payout * mySeats) / Math.max(1, b.crew.filter(Boolean).length) : 0;
                controlVal = Math.max(controlVal, deltaP * (myShare + eq));
              }
            }
          }
          ev += controlVal;
        }
      }

      if (isEasy) ev = Math.random() * 14 - mv.cost * 0.5;
      else if (isNormal) ev += (Math.random() - 0.5) * 4.5;
      else if (isHard) ev += (Math.random() - 0.5) * 1.2;

      if (ev > bestEV) {
        bestEV = ev;
        bestMove = mv;
      }
    }

    if ((isMaster || isHard) && bestEV < -0.5) {
      return { type: 'pass_place' };
    }
    if (!bestMove) return { type: 'pass_place' };
    return {
      type: 'place_accomplice',
      target: bestMove.target,
      ...(bestMove.target === 'boat' ? { ware: bestMove.ware } : { spaceId: bestMove.spaceId }),
    };
  }

  // 5. PIRATE BOARDING AFTER ROLL 2
  if (state.phase === 'pirate_board') {
    const elig = state.pendingPirateBoard.eligibleWares || [];
    const protectedSeats = state.pendingPirateBoard.protectedSeats || {};
    let bestAction = { type: 'pirate_board', ware: null };
    let bestVal = isEasy ? 3 : 6; // baseline value of staying for Roll 3 plunder
    for (const w of elig) {
      const boat = state.boats.find((b) => b.ware === w);
      if (!boat) continue;
      const openIdx = boat.crew.findIndex((c) => c === null);
      if (openIdx !== -1) {
        const crewAfter = boat.crew.filter(Boolean).length + 1;
        // Boat at 13 is 100% guaranteed to reach 14 on Roll 3 (min die is 1)!
        const guaranteedPay = MANILA_WARE_META[w].payout / crewAfter;
        if (guaranteedPay > bestVal) {
          bestVal = guaranteedPay;
          bestAction = { type: 'pirate_board', ware: w };
        }
      } else {
        // Full boat: kick a non-protected opponent off to grab their guaranteed seat!
        const prot = protectedSeats[w] || [];
        const seatPayout = MANILA_WARE_META[w].payout / boat.crew.length;
        for (let idx = 0; idx < boat.crew.length; idx++) {
          const occId = boat.crew[idx];
          if (!occId || occId === player.id || prot.includes(idx)) continue;
          const val = seatPayout + (isMaster ? 4 : isHard ? 2.5 : 1);
          if (val > bestVal) {
            bestVal = val;
            bestAction = { type: 'pirate_board', ware: w, kickSeatIndex: idx };
          }
        }
      }
    }
    return bestAction;
  }

  // 6. NAVIGATOR (PILOT) BEFORE ROLL 3
  if (state.phase === 'navigator') {
    const maxSteps = state.pendingNavigator.maxSteps;
    const evalBoatPositions = (posMap) => {
      const simBoats = state.boats.map((b) => ({ ...b, position: posMap[b.ware] }));
      const hasP = Boolean(state.boardSpaces.pirate_captain);
      const { arrAtLeast, wreckAtLeast } = jointBoatArrivalProbs(simBoats, 1, hasP);
      let score = 0;

      for (const b of simBoats) {
        const pr = boatOutcomeProbs(b.position, 1);
        const crewCount = Math.max(1, b.crew.filter(Boolean).length);
        const mySeats = b.crew.filter((id) => id === player.id).length;
        if (mySeats > 0) {
          score += pr.arrive * (MANILA_WARE_META[b.ware].payout * (mySeats / crewCount));
        }
        score += pr.arrive * shareEquityBonusForWare(state, player, b.ware, isMaster);
        if (state.boardSpaces.pirate_captain === player.id || state.boardSpaces.pirate_mate === player.id) {
          const pCount = (state.boardSpaces.pirate_captain ? 1 : 0) + (state.boardSpaces.pirate_mate ? 1 : 0);
          score += pr.pirate13 * (MANILA_WARE_META[b.ware].payout / Math.max(1, pCount));
        }
      }
      for (const sid of ['harbor_a', 'harbor_b', 'harbor_c']) {
        if (state.boardSpaces[sid] === player.id) {
          score += arrAtLeast[MANILA_BOARD_SPACES[sid].minBoats] * MANILA_BOARD_SPACES[sid].payout;
        }
      }
      for (const sid of ['shipyard_a', 'shipyard_b', 'shipyard_c']) {
        if (state.boardSpaces[sid] === player.id) {
          score += wreckAtLeast[MANILA_BOARD_SPACES[sid].minBoats] * MANILA_BOARD_SPACES[sid].payout;
        }
      }
      if (state.boardSpaces.insurance === player.id) {
        score -= wreckAtLeast[1] * 6 + wreckAtLeast[2] * 8 + wreckAtLeast[3] * 15;
      }
      return score;
    };

    const basePos = Object.fromEntries(state.boats.map((b) => [b.ware, b.position]));
    let bestMoves = [];
    let bestScore = evalBoatPositions(basePos);

    if (isEasy) {
      const activeBoats = state.boats.filter((b) => b.position < 14);
      if (activeBoats.length === 0) return { type: 'navigate', moves: [] };
      const rb = activeBoats[Math.floor(Math.random() * activeBoats.length)];
      return { type: 'navigate', moves: [{ ware: rb.ware, delta: 1 }] };
    }

    // Enumerate all single-boat moves (±1..±maxSteps) — boats already at harbor (>=14) cannot be moved
    for (const b of state.boats) {
      if (b.position >= 14) continue;
      for (let d = -maxSteps; d <= maxSteps; d++) {
        if (d === 0) continue;
        const nextPos = { ...basePos, [b.ware]: Math.max(0, Math.min(14, b.position + d)) };
        const sc = evalBoatPositions(nextPos);
        if (sc > bestScore + 1e-6) {
          bestScore = sc;
          bestMoves = [{ ware: b.ware, delta: d }];
        }
      }
    }
    // For Large Pilot (maxSteps=2), also enumerate all 2-boat (±1, ±1) combinations!
    if (maxSteps === 2) {
      for (let i = 0; i < state.boats.length; i++) {
        if (state.boats[i].position >= 14) continue;
        for (let j = i + 1; j < state.boats.length; j++) {
          if (state.boats[j].position >= 14) continue;
          for (const d1 of [-1, 1]) {
            for (const d2 of [-1, 1]) {
              const b1 = state.boats[i];
              const b2 = state.boats[j];
              const nextPos = {
                ...basePos,
                [b1.ware]: Math.max(0, Math.min(14, b1.position + d1)),
                [b2.ware]: Math.max(0, Math.min(14, b2.position + d2)),
              };
              const sc = evalBoatPositions(nextPos);
              if (sc > bestScore + 1e-6) {
                bestScore = sc;
                bestMoves = [
                  { ware: b1.ware, delta: d1 },
                  { ware: b2.ware, delta: d2 },
                ];
              }
            }
          }
        }
      }
    }

    return { type: 'navigate', moves: bestMoves };
  }

  // 7. PIRATE PLUNDER AFTER ROLL 3
  if (state.phase === 'pirate_plunder') {
    const decisions = {};
    for (const w of state.pendingPiratePlunder.wares) {
      const ownShares = (player.shares[w] || 0) + (player.mortgaged[w] || 0);
      const hasHarbor = ['harbor_a', 'harbor_b', 'harbor_c'].some((s) => state.boardSpaces[s] === player.id);
      const hasShipyard = ['shipyard_a', 'shipyard_b', 'shipyard_c'].some((s) => state.boardSpaces[s] === player.id);
      const isInsurer = state.boardSpaces.insurance === player.id;
      const preferHarbor = ownShares > 0 || hasHarbor || isInsurer || !hasShipyard;
      decisions[w] = preferHarbor ? 'harbor' : 'shipyard';
    }
    return { type: 'pirate_plunder', decisions };
  }

  return null;
}
