// Architects of the West Kingdom (สถาปนิกแห่งนครตะวันตก) — Complete Engine + 4-Tier Bot AI

import {
  ARCH_APPRENTICES,
  ARCH_BLACK_MARKET_CARDS,
  ARCH_BOARD_SIDES,
  ARCH_BOT_DIFFICULTIES,
  ARCH_BOT_DIFFICULTY_ORDER,
  ARCH_BUILDINGS,
  ARCH_CATHEDRAL_TIERS,
  ARCH_CHARACTERS,
  ARCH_LOCATIONS,
  ARCH_LOCATION_ORDER,
  ARCH_MAX_HAND_BUILDINGS,
  ARCH_OPEN_CIRCLE_LOCATIONS,
  ARCH_RESOURCES,
  ARCH_RESOURCE_META,
  ARCH_REWARDS,
  ARCH_SIDE_B_IDS,
  ARCH_SKILLS,
  ARCH_SKILL_META,
  ARCH_TOTAL_DEBT_CARDS,
  ARCH_TOTAL_WORKERS,
  ARCH_VIRTUE_TRACK,
} from './architects-cards.js';

export {
  ARCH_APPRENTICES,
  ARCH_BLACK_MARKET_CARDS,
  ARCH_BOARD_SIDES,
  ARCH_BOT_DIFFICULTIES,
  ARCH_BOT_DIFFICULTY_ORDER,
  ARCH_BUILDINGS,
  ARCH_CATHEDRAL_TIERS,
  ARCH_CHARACTERS,
  ARCH_LOCATIONS,
  ARCH_LOCATION_ORDER,
  ARCH_MAX_HAND_BUILDINGS,
  ARCH_OPEN_CIRCLE_LOCATIONS,
  ARCH_RESOURCES,
  ARCH_RESOURCE_META,
  ARCH_REWARDS,
  ARCH_SIDE_B_IDS,
  ARCH_SKILLS,
  ARCH_SKILL_META,
  ARCH_TOTAL_DEBT_CARDS,
  ARCH_TOTAL_WORKERS,
  ARCH_VIRTUE_TRACK,
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function normalizeArchitectsBotDifficulty(raw, fallback = 'hard') {
  const key = String(raw || '').trim().toLowerCase();
  if (ARCH_BOT_DIFFICULTIES[key]) return key;
  return fallback;
}

export function normalizeArchitectsBoardSide(raw) {
  const key = String(raw || '').trim().toUpperCase();
  return key === 'B' ? 'B' : 'A';
}

export function getCharacterMeta(characterId) {
  return ARCH_CHARACTERS[characterId] || ARCH_CHARACTERS.standard;
}

export function getPlayerSkills(player) {
  const totals = { carpentry: 0, masonry: 0, tiling: 0 };
  for (const app of player?.apprentices || []) {
    for (const sk of ARCH_SKILLS) {
      totals[sk] += Number(app.skills?.[sk] || 0);
    }
  }
  return totals;
}

export function getMaxApprentices(player) {
  return getCharacterMeta(player?.characterId).maxApprentices || 5;
}

export function getTaxDiscountInfo(player) {
  const virtueEntry = ARCH_VIRTUE_TRACK[Math.max(0, Math.min(14, Number(player?.virtue ?? 7)))] || ARCH_VIRTUE_TRACK[7];
  const charMeta = getCharacterMeta(player?.characterId);
  let apprenticeTaxDiscount = 0;
  for (const app of player?.apprentices || []) {
    if (app.effect?.type === 'tax_evasion') {
      apprenticeTaxDiscount += Number(app.effect.amount || 1);
    }
  }
  return {
    virtueDiscount: virtueEntry.taxDiscount || 0,
    charDiscount: charMeta.taxDiscount || 0,
    apprenticeDiscount: apprenticeTaxDiscount,
    totalDiscount: (virtueEntry.taxDiscount || 0) + (charMeta.taxDiscount || 0) + apprenticeTaxDiscount,
  };
}

export function calculateEffectiveTax(player, baseTax) {
  const b = Math.max(0, Number(baseTax) || 0);
  if (b === 0) return 0;
  const { totalDiscount } = getTaxDiscountInfo(player);
  return Math.max(0, b - totalDiscount);
}

export function getEffectiveBuildingCost(player, building) {
  const base = building?.cost || {};
  const out = { clay: 0, wood: 0, stone: 0, gold: 0, marble: 0 };
  for (const res of ARCH_RESOURCES) {
    out[res] = Math.max(0, Number(base[res] || 0));
  }
  for (const app of player?.apprentices || []) {
    if (app.effect?.type === 'build_discount') {
      const r = app.effect.resource;
      if (r && out[r] > 0) {
        out[r] = Math.max(0, out[r] - Number(app.effect.amount || 1));
      }
    }
  }
  return out;
}

export function hasRequiredSkills(player, building) {
  const pSkills = getPlayerSkills(player);
  const req = building?.skills || {};
  for (const sk of ARCH_SKILLS) {
    if (pSkills[sk] < (req[sk] || 0)) return false;
  }
  return true;
}

export function canAffordResourceBundle(player, cost, { goldMarbleWild = false } = {}) {
  const res = player?.resources || {};
  if ((res.clay || 0) < (cost.clay || 0)) return false;
  if ((res.wood || 0) < (cost.wood || 0)) return false;
  if ((res.stone || 0) < (cost.stone || 0)) return false;
  if (goldMarbleWild) {
    const haveRare = (res.gold || 0) + (res.marble || 0);
    const needRare = (cost.gold || 0) + (cost.marble || 0);
    if (haveRare < needRare) return false;
  } else {
    if ((res.gold || 0) < (cost.gold || 0)) return false;
    if ((res.marble || 0) < (cost.marble || 0)) return false;
  }
  return true;
}

function payResourceBundle(player, cost, { goldMarbleWild = false } = {}) {
  player.resources.clay -= cost.clay || 0;
  player.resources.wood -= cost.wood || 0;
  player.resources.stone -= cost.stone || 0;
  if (!goldMarbleWild) {
    player.resources.gold -= cost.gold || 0;
    player.resources.marble -= cost.marble || 0;
    return;
  }
  let needGold = cost.gold || 0;
  let needMarble = cost.marble || 0;
  const takeGold = Math.min(player.resources.gold, needGold);
  player.resources.gold -= takeGold;
  needGold -= takeGold;
  const takeMarble = Math.min(player.resources.marble, needMarble);
  player.resources.marble -= takeMarble;
  needMarble -= takeMarble;
  if (needGold > 0) {
    player.resources.marble -= needGold;
  }
  if (needMarble > 0) {
    player.resources.gold -= needMarble;
  }
}

export function canAffordBuilding(player, building) {
  if (!player || !building) return false;
  if (!hasRequiredSkills(player, building)) return false;
  const charMeta = getCharacterMeta(player.characterId);
  const cost = getEffectiveBuildingCost(player, building);
  return canAffordResourceBundle(player, cost, { goldMarbleWild: Boolean(charMeta.goldMarbleWild) });
}

export function getNextCathedralTier(state, player) {
  if (!state || !player) return null;
  const nextLvl = (player.cathedralLevel || 0) + 1;
  if (nextLvl > 5) return null;
  return ARCH_CATHEDRAL_TIERS[nextLvl - 1] || null;
}

export function canContributeCathedral(state, player) {
  if (!state || !player) return { ok: false, reason: 'ไม่พบผู้เล่น' };
  const virtueInfo = ARCH_VIRTUE_TRACK[player.virtue] || ARCH_VIRTUE_TRACK[7];
  if (!virtueInfo.canCathedral) {
    return { ok: false, reason: 'คุณธรรมต่ำเกินไป (ต้อง ≥ 5 จึงจะร่วมสร้างมหาวิหารได้)' };
  }
  const tier = getNextCathedralTier(state, player);
  if (!tier) {
    return { ok: false, reason: 'คุณสร้างมหาวิหารครบถึงยอดสูงสุด (ชั้น 5) แล้ว' };
  }
  const occupants = state.cathedralOccupants?.[tier.level] || [];
  if (occupants.length >= tier.slots) {
    return { ok: false, reason: `มหาวิหารชั้น ${tier.level} เต็มแล้ว (${tier.slots}/${tier.slots})` };
  }
  const charMeta = getCharacterMeta(player.characterId);
  if (!charMeta.freeCathedralDiscard && (player.hand?.length || 0) < 1) {
    return { ok: false, reason: 'ต้องมีการ์ดสิ่งก่อสร้างอย่างน้อย 1 ใบในมือเพื่อทิ้ง' };
  }
  if (!canAffordResourceBundle(player, tier.cost, { goldMarbleWild: Boolean(charMeta.goldMarbleWild) })) {
    return { ok: false, reason: `ทรัพยากรไม่พอสำหรับมหาวิหารชั้น ${tier.level}` };
  }
  return { ok: true, tier };
}

export function getWorkshopHirePreview(state, player, slotIndex) {
  const entry = state.workshopDisplay?.[slotIndex];
  if (!entry || !entry.card) return { ok: false, reason: 'ไม่มีการ์ดลูกมือในช่องนี้' };
  if ((player.apprentices?.length || 0) >= getMaxApprentices(player)) {
    // Allowed to hire and discard 1 apprentice unless strict? Official rulebook: you MAY hire and immediately discard 1 down to limit!
  }
  const col = slotIndex % 4;
  const row = Math.floor(slotIndex / 4);
  const w = Math.max(1, state.boardWorkers?.workshop?.[player.id] || 1);
  const startFreeSkip = Math.min(3, w - 1);
  const skippedIndices = [];
  for (let c = startFreeSkip; c < col; c++) {
    skippedIndices.push(row * 4 + c);
  }
  const skipCost = skippedIndices.length;

  const charMeta = getCharacterMeta(player.characterId);
  let appHireDisc = charMeta.apprenticeDiscount || 0;
  for (const app of player.apprentices || []) {
    if (app.effect?.type === 'hire_discount') appHireDisc += Number(app.effect.silver || 1);
  }
  const supplyCost = Math.max(0, 2 - appHireDisc);
  const taxCost = calculateEffectiveTax(player, 2);
  const totalSilverNeeded = supplyCost + taxCost + skipCost;
  const coinsOnCard = entry.coins || 0;

  if ((player.silver || 0) < totalSilverNeeded) {
    return {
      ok: false,
      supplyCost,
      taxCost,
      skipCost,
      skippedIndices,
      coinsOnCard,
      totalSilverNeeded,
      reason: `เงินไม่พอ (ต้องมี ${totalSilverNeeded} เงิน, มี ${player.silver || 0})`,
    };
  }
  return {
    ok: true,
    supplyCost,
    taxCost,
    skipCost,
    skippedIndices,
    coinsOnCard,
    totalSilverNeeded,
  };
}

export function getPlayerWorkerBreakdown(state, playerId) {
  const player = state.players.find((p) => p.id === playerId);
  const available = player?.availableWorkers || 0;
  let onBoard = 0;
  for (const locId of [...ARCH_OPEN_CIRCLE_LOCATIONS, 'tax_stand']) {
    onBoard += state.boardWorkers?.[locId]?.[playerId] || 0;
  }
  let onBlackMarket = 0;
  for (const slotOwner of state.blackMarket?.slots || []) {
    if (slotOwner === playerId) onBlackMarket += 1;
  }
  let capturedByOthers = 0;
  for (const other of state.players) {
    if (other.id === playerId) continue;
    capturedByOthers += other.captured?.[playerId] || 0;
  }
  const inPrison = state.prison?.[playerId] || 0;
  const inGuildhall = (state.guildhall?.slots || []).filter((s) => s.playerId === playerId).length;
  const total = available + onBoard + onBlackMarket + capturedByOthers + inPrison + inGuildhall;
  return { available, onBoard, onBlackMarket, capturedByOthers, inPrison, inGuildhall, total };
}

function drawBuildings(state, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    if (state.buildingDeck.length === 0 && state.buildingDiscard.length > 0) {
      state.buildingDeck = shuffle(state.buildingDiscard);
      state.buildingDiscard = [];
    }
    if (state.buildingDeck.length === 0) break;
    out.push(state.buildingDeck.pop());
  }
  return out;
}

function drawApprentice(state) {
  if (state.apprenticeDeck.length === 0 && state.apprenticeDiscard.length > 0) {
    state.apprenticeDeck = shuffle(state.apprenticeDiscard);
    state.apprenticeDiscard = [];
  }
  return state.apprenticeDeck.length > 0 ? state.apprenticeDeck.pop() : null;
}

function refillWorkshopRow(state, removedIndex) {
  const row = Math.floor(removedIndex / 4);
  const col = removedIndex % 4;
  for (let c = col; c < 3; c++) {
    const idx = row * 4 + c;
    const rightIdx = row * 4 + (c + 1);
    state.workshopDisplay[idx] = state.workshopDisplay[rightIdx];
  }
  const nextCard = drawApprentice(state);
  state.workshopDisplay[row * 4 + 3] = nextCard ? { card: nextCard, coins: 0 } : null;
}

function addLog(state, text, kind = 'info') {
  state.log.unshift({
    id: `lg_${++state.logSeq}`,
    turn: state.turnNumber,
    kind,
    text,
  });
  if (state.log.length > 100) state.log.length = 100;
}

function setLastEvent(state, kind, payload = {}) {
  state.eventSeq = (state.eventSeq || 0) + 1;
  state.lastEvent = { seq: state.eventSeq, kind, ...payload };
}

function grantDebtCard(state, player) {
  if (state.debtSupply > 0) {
    state.debtSupply -= 1;
    player.unpaidDebts += 1;
    return true;
  }
  return false;
}

function destroyDebtCard(state, player) {
  if (player.unpaidDebts > 0) {
    player.unpaidDebts -= 1;
    state.debtSupply += 1;
    return true;
  }
  return false;
}

function releaseAllOwnPrison(state, player) {
  const count = state.prison[player.id] || 0;
  if (count > 0) {
    state.prison[player.id] = 0;
    player.availableWorkers += count;
  }
  return count;
}

function adjustVirtue(state, player, delta, sourceLabel = '') {
  const d = Number(delta || 0);
  if (d === 0) return;
  if (d > 0) {
    for (let i = 0; i < d; i++) {
      if (player.virtue < 14) {
        player.virtue += 1;
      } else if (destroyDebtCard(state, player)) {
        addLog(state, `${player.name} คุณธรรมเต็ม 14 — ทำลายหนี้ค้างชำระ 1 ใบ${sourceLabel ? ` (${sourceLabel})` : ''}!`, 'virtue');
      }
    }
  } else {
    for (let i = 0; i < Math.abs(d); i++) {
      if (player.virtue > 0) {
        player.virtue -= 1;
      } else if (grantDebtCard(state, player)) {
        addLog(state, `${player.name} คุณธรรมต่ำกว่า 0 — รับการ์ดหนี้ค้างชำระ 1 ใบ${sourceLabel ? ` (${sourceLabel})` : ''}!`, 'debt');
      }
    }
  }
}

function applyGainBundle(state, player, grant, reason = '') {
  if (!grant) return;
  if (grant.silver) {
    player.silver += grant.silver;
  }
  if (grant.resources) {
    for (const res of ARCH_RESOURCES) {
      if (grant.resources[res]) {
        player.resources[res] += grant.resources[res];
      }
    }
  }
  if (grant.virtue) {
    adjustVirtue(state, player, grant.virtue, reason);
  }
  if (grant.drawBuilding) {
    const drawn = drawBuildings(state, grant.drawBuilding);
    player.hand.push(...drawn);
  }
  if (grant.destroyDebt) {
    for (let i = 0; i < grant.destroyDebt; i++) {
      destroyDebtCard(state, player);
    }
  }
  if (grant.freePrison) {
    releaseAllOwnPrison(state, player);
  }
}

function triggerApprenticeLocationBonuses(state, player, locationKey) {
  for (const app of player.apprentices || []) {
    if (app.effect?.type === 'location_bonus' && app.effect.location === locationKey) {
      const g = app.effect.gain || {};
      applyGainBundle(state, player, {
        silver: g.silver,
        virtue: g.virtue,
        resources: {
          clay: g.clay || 0,
          wood: g.wood || 0,
          stone: g.stone || 0,
          gold: g.gold || 0,
          marble: g.marble || 0,
        },
      }, app.name);
    }
  }
}

function triggerBlackMarketReset(state, causeLabel = 'ตลาดมืดเต็ม 3 ช่อง') {
  // 1. Send all Black Market workers to Prison
  let movedCount = 0;
  for (let i = 0; i < 3; i++) {
    const ownerId = state.blackMarket.slots[i];
    if (ownerId) {
      state.prison[ownerId] = (state.prison[ownerId] || 0) + 1;
      state.blackMarket.slots[i] = null;
      movedCount += 1;
    }
  }

  // 2. Rotate Black Market Cards (Small flips to Large, draw new Small)
  if (state.blackMarket.largeCard) {
    state.blackMarket.discard.push(state.blackMarket.largeCard);
  }
  state.blackMarket.largeCard = state.blackMarket.smallCard;
  if (state.blackMarket.deck.length === 0 && state.blackMarket.discard.length > 0) {
    state.blackMarket.deck = shuffle(state.blackMarket.discard);
    state.blackMarket.discard = [];
  }
  state.blackMarket.smallCard = state.blackMarket.deck.pop() || state.blackMarket.largeCard;

  // 3. Evaluate effective prison counts (respecting Gatekeeper app_14)
  const effectiveCounts = {};
  let maxEffective = 0;
  for (const p of state.players) {
    const rawInPrison = state.prison[p.id] || 0;
    const protect = (p.apprentices || []).reduce(
      (sum, a) => sum + (a.effect?.type === 'prison_protect' ? Number(a.effect.amount || 2) : 0),
      0
    );
    const eff = Math.max(0, rawInPrison - protect);
    effectiveCounts[p.id] = eff;
    if (eff > maxEffective) maxEffective = eff;
  }

  const virtueLosers = [];
  const debtTakers = [];
  for (const p of state.players) {
    if (effectiveCounts[p.id] >= 3) {
      adjustVirtue(state, p, -1, 'รีเซ็ตตลาดมืด');
      virtueLosers.push(p.name);
    }
    if (maxEffective > 0 && effectiveCounts[p.id] === maxEffective) {
      if (grantDebtCard(state, p)) {
        debtTakers.push(p.name);
      }
    }
    // Gatekeeper releases 1 worker for free on reset
    const hasGatekeeper = (p.apprentices || []).some((a) => a.effect?.type === 'prison_protect');
    if (hasGatekeeper && (state.prison[p.id] || 0) > 0) {
      state.prison[p.id] -= 1;
      p.availableWorkers += 1;
    }
  }

  addLog(
    state,
    `🌑 รีเซ็ตตลาดมืด (${causeLabel})! ส่งคนงาน ${movedCount} ตัวเข้าคุก` +
      (virtueLosers.length ? ` • เสียคุณธรรม: ${virtueLosers.join(', ')}` : '') +
      (debtTakers.length ? ` • รับหนี้: ${debtTakers.join(', ')}` : ''),
    'reset'
  );
  setLastEvent(state, 'black_market_reset', { movedCount, virtueLosers, debtTakers });
}

function advanceTurnOrCleanup(state, actingPlayer) {
  // Check excess hand limit (> 6) or apprentice limit before moving to next turn
  const maxApps = getMaxApprentices(actingPlayer);
  if (actingPlayer.apprentices.length > maxApps) {
    state.pending = {
      type: 'discard_apprentice',
      playerId: actingPlayer.id,
      excess: actingPlayer.apprentices.length - maxApps,
    };
    return;
  }
  if (actingPlayer.hand.length > ARCH_MAX_HAND_BUILDINGS) {
    state.pending = {
      type: 'discard_hand',
      playerId: actingPlayer.id,
      excess: actingPlayer.hand.length - ARCH_MAX_HAND_BUILDINGS,
    };
    return;
  }

  state.pending = null;
  if (state.phase === 'final_round') {
    state.finalRoundRemainingTurns -= 1;
    if (state.finalRoundRemainingTurns <= 0) {
      finalizeGame(state);
      return;
    }
  }

  state.currentTurnIndex = (state.currentTurnIndex + 1) % state.players.length;
  state.turnNumber += 1;
}

export function computeArchitectsScores(state) {
  const rows = [];
  for (const p of state.players) {
    const pSkills = getPlayerSkills(p);
    const skillSets = Math.min(pSkills.carpentry, pSkills.masonry, pSkills.tiling);
    let buildingsVp = 0;
    for (const b of p.builtBuildings || []) {
      buildingsVp += b.vp || 0;
      if (b.endGame) {
        if (b.endGame.type === 'perApprentice') buildingsVp += (p.apprentices?.length || 0) * b.endGame.vp;
        else if (b.endGame.type === 'perBuilding') buildingsVp += (p.builtBuildings?.length || 0) * b.endGame.vp;
        else if (b.endGame.type === 'perCathedralTier') buildingsVp += (p.cathedralLevel || 0) * b.endGame.vp;
        else if (b.endGame.type === 'perPaidDebt') buildingsVp += (p.paidDebts || 0) * b.endGame.vp;
        else if (b.endGame.type === 'highVirtue' && p.virtue >= 10) buildingsVp += b.endGame.vp;
        else if (b.endGame.type === 'perSkillSet') buildingsVp += skillSets * b.endGame.vp;
      }
    }
    const tierInfo = p.cathedralLevel > 0 ? ARCH_CATHEDRAL_TIERS[p.cathedralLevel - 1] : null;
    const cathedralVp = tierInfo ? tierInfo.vp : 0;
    const virtueVp = (ARCH_VIRTUE_TRACK[p.virtue] || ARCH_VIRTUE_TRACK[7]).vp;
    const goldMarbleVp = (p.resources?.gold || 0) + (p.resources?.marble || 0);
    const silverVp = Math.floor((p.silver || 0) / 10);
    const debtPenalty = -2 * (p.unpaidDebts || 0);
    const prisonCount = state.prison?.[p.id] || 0;
    const prisonPenalty = -Math.floor(prisonCount / 2);
    const totalVp = buildingsVp + cathedralVp + virtueVp + goldMarbleVp + silverVp + debtPenalty + prisonPenalty;
    const totalResources = ARCH_RESOURCES.reduce((s, r) => s + (p.resources?.[r] || 0), 0);

    rows.push({
      playerId: p.id,
      name: p.name,
      color: p.color,
      characterId: p.characterId,
      isBot: Boolean(p.isBot),
      buildingsVp,
      cathedralVp,
      virtueVp,
      goldMarbleVp,
      silverVp,
      debtPenalty,
      prisonPenalty,
      totalVp,
      virtue: p.virtue,
      silver: p.silver || 0,
      totalResources,
    });
  }

  rows.sort((a, b) => {
    if (b.totalVp !== a.totalVp) return b.totalVp - a.totalVp;
    if (b.virtue !== a.virtue) return b.virtue - a.virtue;
    if (b.silver !== a.silver) return b.silver - a.silver;
    return b.totalResources - a.totalResources;
  });

  const top = rows[0];
  const winnerIds = top
    ? rows
        .filter(
          (r) =>
            r.totalVp === top.totalVp &&
            r.virtue === top.virtue &&
            r.silver === top.silver &&
            r.totalResources === top.totalResources
        )
        .map((r) => r.playerId)
    : [];

  return { rows, winnerIds };
}

function finalizeGame(state) {
  state.phase = 'gameover';
  state.pending = null;
  const { rows, winnerIds } = computeArchitectsScores(state);
  state.finalScores = rows;
  state.winnerIds = winnerIds;
  for (const r of rows) {
    const p = state.players.find((pl) => pl.id === r.playerId);
    if (p) p.vp = r.totalVp;
  }
  const winnerNames = rows.filter((r) => winnerIds.includes(r.playerId)).map((r) => r.name).join(', ');
  addLog(state, `🏆 จบเกมแล้ว! ผู้ชนะคือ ${winnerNames} (${rows[0]?.totalVp || 0} คะแนน)`, 'gameover');
  setLastEvent(state, 'gameover', { winnerIds });
}

function updateLivePlayerVps(state) {
  const { rows } = computeArchitectsScores(state);
  for (const r of rows) {
    const p = state.players.find((pl) => pl.id === r.playerId);
    if (p) p.vp = r.totalVp;
  }
}

export function createArchitectsGame(lobbyPlayers, options = {}) {
  if (!Array.isArray(lobbyPlayers) || lobbyPlayers.length < 2 || lobbyPlayers.length > 5) {
    throw new Error('Architects of the West Kingdom รองรับ 2–5 ผู้เล่น');
  }
  const boardSide = normalizeArchitectsBoardSide(options.boardSide);
  const botDifficulty = normalizeArchitectsBotDifficulty(options.botDifficulty, 'hard');
  const bgaTweaks = Boolean(options.bgaTweaks);

  const buildingDeck = shuffle(ARCH_BUILDINGS);
  const apprenticeDeck = shuffle(ARCH_APPRENTICES);
  const rewardCount = 2 * lobbyPlayers.length + 1;
  const rewardDeck = shuffle(ARCH_REWARDS).slice(0, rewardCount);
  const bmDeck = shuffle(ARCH_BLACK_MARKET_CARDS);

  const sideBIds = shuffle(ARCH_SIDE_B_IDS);
  const turnOrderPlayers = shuffle(lobbyPlayers);

  let debtSupply = ARCH_TOTAL_DEBT_CARDS;
  const players = turnOrderPlayers.map((lp, idx) => {
    const charId = boardSide === 'B' ? sideBIds[idx] : 'standard';
    const charMeta = getCharacterMeta(charId);
    const startSilver = charMeta.startSilver !== null ? charMeta.startSilver : 3 + idx;
    const startPrison = charMeta.prisonWorkers || 0;
    const startDebt = charMeta.startDebt || 0;
    if (startDebt > 0) debtSupply = Math.max(0, debtSupply - startDebt);

    const resources = { clay: 0, wood: 0, stone: 0, gold: 0, marble: 0 };
    for (const r of ARCH_RESOURCES) {
      resources[r] = charMeta.startResources?.[r] || 0;
    }

    const captured = {};
    for (const other of turnOrderPlayers) {
      if (other.id !== lp.id) captured[other.id] = 0;
    }

    return {
      id: lp.id,
      name: lp.name,
      color: lp.color,
      isBot: Boolean(lp.isBot),
      characterId: charId,
      virtue: charMeta.startVirtue,
      silver: startSilver,
      resources,
      availableWorkers: ARCH_TOTAL_WORKERS - startPrison,
      captured,
      hand: [],
      draftHand: [],
      apprentices: [],
      builtBuildings: [],
      unpaidDebts: startDebt,
      paidDebts: 0,
      cathedralLevel: 0,
      vp: 0,
      _startPrison: startPrison,
    };
  });

  // Side B turn order: highest starting Virtue goes first, keeping clockwise order
  if (boardSide === 'B') {
    let bestIdx = 0;
    for (let i = 1; i < players.length; i++) {
      if (players[i].virtue > players[bestIdx].virtue) bestIdx = i;
    }
    if (bestIdx > 0) {
      const rotated = [...players.slice(bestIdx), ...players.slice(0, bestIdx)];
      players.splice(0, players.length, ...rotated);
    }
  }

  const prison = {};
  for (const p of players) {
    prison[p.id] = p._startPrison || 0;
    delete p._startPrison;
  }

  // Deal 4 buildings to each player for initial draft
  for (const p of players) {
    for (let i = 0; i < 4; i++) {
      p.draftHand.push(buildingDeck.pop());
    }
  }

  const boardWorkers = {};
  for (const locId of [...ARCH_OPEN_CIRCLE_LOCATIONS, 'tax_stand']) {
    boardWorkers[locId] = {};
    for (const p of players) boardWorkers[locId][p.id] = 0;
  }

  const cols = players.length + 1;
  const rows = 4;

  const state = {
    gameType: 'architects',
    boardSide,
    bgaTweaks,
    botDifficulty,
    phase: 'draft_buildings',
    draftStep: 0,
    draftSubTurn: 0,
    draftApprenticePool: [],
    turnNumber: 1,
    currentTurnIndex: 0,
    finalRoundTriggered: false,
    finalRoundRemainingTurns: 0,
    players,
    buildingDeck,
    buildingDiscard: [],
    apprenticeDeck,
    apprenticeDiscard: [],
    workshopDisplay: Array(8).fill(null),
    rewardDeck,
    blackMarket: {
      smallCard: bmDeck.pop(),
      largeCard: bmDeck.pop(),
      deck: bmDeck,
      discard: [],
      slots: [null, null, null],
    },
    taxStand: 0,
    debtSupply,
    boardWorkers,
    prison,
    guildhall: {
      rows,
      cols,
      totalSlots: rows * cols,
      slots: [],
    },
    cathedralOccupants: { 1: [], 2: [], 3: [], 4: [], 5: [] },
    pending: null,
    finalScores: null,
    winnerIds: [],
    log: [],
    logSeq: 0,
    eventSeq: 0,
    lastEvent: null,
  };

  // Pre-fill workshop display only after optional BGA apprentice draft (or immediately if not bgaTweaks)
  if (!bgaTweaks) {
    for (let i = 0; i < 8; i++) {
      const card = state.apprenticeDeck.pop();
      state.workshopDisplay[i] = card ? { card, coins: 0 } : null;
    }
  }

  updateLivePlayerVps(state);
  addLog(
    state,
    `🏰 เริ่มเกม Architects of the West Kingdom (${boardSide === 'B' ? 'Side B ตัวละครพิเศษ' : 'Side A มาตรฐาน'}${bgaTweaks ? ' + BGA QOL' : ''}) — ดราฟต์การ์ดสิ่งก่อสร้างเริ่มต้น`,
    'phase'
  );
  return state;
}

export function getArchitectsCurrentPlayer(state) {
  if (!state || state.phase === 'gameover' || !state.players?.length) return null;
  if (state.pending?.playerId) {
    return state.players.find((p) => p.id === state.pending.playerId) || null;
  }
  return state.players[state.currentTurnIndex] || null;
}

export function canCancelArchitectsPending(pnd) {
  if (!pnd) return false;
  if (pnd.type === 'mines' || pnd.type === 'workshop' || pnd.type === 'guildhall') return true;
  if (pnd.type === 'storehouse') return (pnd.actionsDone || 0) === 0;
  if (pnd.type === 'town_centre') return (pnd.capturesDone || 0) === 0;
  if (pnd.type === 'guardhouse') return (pnd.actionsDone || 0) === 0;
  return false;
}

function finishDraftPhaseIntoPlaying(state) {
  // Deal Side B extra starting buildings AFTER the draft
  for (const p of state.players) {
    const charMeta = getCharacterMeta(p.characterId);
    if (charMeta.extraBuilding > 0) {
      const drawn = drawBuildings(state, charMeta.extraBuilding);
      p.hand.push(...drawn);
    }
  }

  if (state.bgaTweaks) {
    state.phase = 'draft_apprentices';
    state.draftApprenticePool = [];
    const count = state.players.length + 2;
    for (let i = 0; i < count; i++) {
      const c = drawApprentice(state);
      if (c) state.draftApprenticePool.push(c);
    }
    state.draftSubTurn = 0;
    state.currentTurnIndex = state.players.length - 1; // Reverse turn order
    addLog(state, '✨ ดราฟต์ลูกมือเริ่มต้น 1 คน (ตามลำดับย้อนกลับ)', 'phase');
    return;
  }

  state.phase = 'playing';
  state.currentTurnIndex = 0;
  addLog(state, `🎮 เริ่มเล่นจริง! ตาแรกของ ${state.players[0].name}`, 'phase');
}

function finishApprenticeDraftIntoPlaying(state) {
  if (state.draftApprenticePool.length > 0) {
    state.apprenticeDeck.unshift(...state.draftApprenticePool);
    state.draftApprenticePool = [];
  }
  for (let i = 0; i < 8; i++) {
    const card = drawApprentice(state);
    state.workshopDisplay[i] = card ? { card, coins: 0 } : null;
  }
  state.phase = 'playing';
  state.currentTurnIndex = 0;
  addLog(state, `🎮 ดราฟต์เสร็จสิ้น! เริ่มเล่นจริง ตาแรกของ ${state.players[0].name}`, 'phase');
}

function resolveGuildhallPlacementPostEffects(state, player, slotInfo) {
  // Check BGA Workshop leftmost column refresh (3rd col [col===2] of first 3 rows [row < 3])
  if (state.bgaTweaks && slotInfo.col === 2 && slotInfo.row >= 0 && slotInfo.row < 3) {
    for (const idx of [0, 4]) {
      const entry = state.workshopDisplay[idx];
      if (entry?.card) state.apprenticeDiscard.push(entry.card);
      refillWorkshopRow(state, idx);
    }
    addLog(state, '✨ BGA Refresh: ล้างคอลัมน์ซ้ายสุดของลูกมือและเปิดใบใหม่ 2 ใบ', 'info');
  }

  // Check Guildhall Black Market Reset icon (leftmost space [col===0] of rows 3 and 4 [row===2 || row===3])
  if (slotInfo.col === 0 && (slotInfo.row === 2 || slotInfo.row === 3)) {
    triggerBlackMarketReset(state, `หอสมาคมแถวที่ ${slotInfo.row + 1}`);
  }

  // Check End-Game Trigger
  if (!state.finalRoundTriggered && state.guildhall.slots.length >= state.guildhall.totalSlots) {
    state.finalRoundTriggered = true;
    state.phase = 'final_round';
    state.finalRoundRemainingTurns = state.players.length; // decremented by 1 inside advanceTurnOrCleanup -> exact N-1 remaining turns
    addLog(
      state,
      `🔔 หอสมาคมช่างเต็มครบ ${state.guildhall.totalSlots} ช่องแล้ว! ผู้เล่นคนอื่นจะได้เล่นอีกคนละ 1 เทิร์นสุดท้าย!`,
      'phase'
    );
    setLastEvent(state, 'final_round_triggered', { byPlayerId: player.id });
  }
}

export function applyArchitectsAction(state, playerId, action) {
  if (!state || state.phase === 'gameover') {
    throw Object.assign(new Error('เกมจบแล้ว'), { status: 400 });
  }
  const active = getArchitectsCurrentPlayer(state);
  if (!active || active.id !== playerId) {
    throw Object.assign(new Error('ยังไม่ถึงตาของคุณ'), { status: 403 });
  }

  const player = state.players.find((p) => p.id === playerId);
  const type = String(action?.type || '');

  // 1. INITIAL BUILDING DRAFT
  if (state.phase === 'draft_buildings') {
    if (type !== 'draft_pick') throw Object.assign(new Error('ต้องเลือกการ์ดสิ่งก่อสร้างในเฟสดราฟต์'), { status: 400 });
    const idx = player.draftHand.findIndex((c) => c.id === action.cardId);
    if (idx === -1) throw Object.assign(new Error('ไม่พบการ์ดใบนี้ในมือดราฟต์ของคุณ'), { status: 400 });
    const [picked] = player.draftHand.splice(idx, 1);
    player.hand.push(picked);
    state.draftSubTurn += 1;

    if (state.draftSubTurn < state.players.length) {
      state.currentTurnIndex = (state.currentTurnIndex + 1) % state.players.length;
    } else {
      state.draftSubTurn = 0;
      state.draftStep += 1;
      if (state.draftStep < 3) {
        // Pass remaining draftHands clockwise
        const n = state.players.length;
        const rotatedHands = state.players.map((_, i) => state.players[(i - 1 + n) % n].draftHand);
        state.players.forEach((p, i) => {
          p.draftHand = rotatedHands[i];
        });
        state.currentTurnIndex = 0;
      } else {
        // Discard final unpicked 4th card from each player
        for (const p of state.players) {
          if (p.draftHand.length > 0) {
            state.buildingDiscard.push(...p.draftHand);
            p.draftHand = [];
          }
        }
        finishDraftPhaseIntoPlaying(state);
      }
    }
    updateLivePlayerVps(state);
    return state;
  }

  // 2. OPTIONAL BGA STARTING APPRENTICE DRAFT
  if (state.phase === 'draft_apprentices') {
    if (type !== 'draft_apprentice_pick') {
      throw Object.assign(new Error('ต้องเลือกลูกมือเริ่มต้น 1 คน'), { status: 400 });
    }
    const idx = state.draftApprenticePool.findIndex((c) => c.id === action.cardId);
    if (idx === -1) throw Object.assign(new Error('ไม่พบลูกมือคนนี้ในกองดราฟต์'), { status: 400 });
    const [picked] = state.draftApprenticePool.splice(idx, 1);
    player.apprentices.push(picked);
    addLog(state, `${player.name} เลือกลูกมือเริ่มต้น: ${picked.name}`, 'apprentice');
    state.draftSubTurn += 1;
    if (state.draftSubTurn < state.players.length) {
      state.currentTurnIndex = (state.currentTurnIndex - 1 + state.players.length) % state.players.length;
    } else {
      finishApprenticeDraftIntoPlaying(state);
    }
    updateLivePlayerVps(state);
    return state;
  }

  // 3. PENDING SUB-ACTIONS
  if (state.pending) {
    const pnd = state.pending;

    if (type === 'cancel_pending') {
      if (!canCancelArchitectsPending(pnd)) {
        throw Object.assign(new Error('ไม่สามารถยกเลิกการวางคนงานในขั้นตอนนี้ได้'), { status: 400 });
      }
      if (pnd.type === 'guildhall') {
        let removeIdx = -1;
        for (let i = state.guildhall.slots.length - 1; i >= 0; i--) {
          if (state.guildhall.slots[i]?.playerId === player.id) {
            removeIdx = i;
            break;
          }
        }
        if (removeIdx !== -1) state.guildhall.slots.splice(removeIdx, 1);
        player.availableWorkers += 1;
      } else {
        const cur = state.boardWorkers?.[pnd.type]?.[player.id] || 0;
        if (cur > 0) state.boardWorkers[pnd.type][player.id] = cur - 1;
        player.availableWorkers += 1;
      }
      const cancelledLoc = pnd.type;
      state.pending = null;
      setLastEvent(state, 'cancel_placement', { playerId: player.id, locationId: cancelledLoc });
      updateLivePlayerVps(state);
      return state;
    }

    if (pnd.type === 'discard_hand') {
      if (type !== 'discard_hand') throw Object.assign(new Error('ต้องทิ้งการ์ดสิ่งก่อสร้างให้เหลือไม่เกิน 6 ใบ'), { status: 400 });
      const ids = Array.isArray(action.cardIds) ? action.cardIds : action.cardId ? [action.cardId] : [];
      if (ids.length === 0) throw Object.assign(new Error('กรุณาเลือกการ์ดที่จะทิ้ง'), { status: 400 });
      for (const cid of ids) {
        const idx = player.hand.findIndex((c) => c.id === cid);
        if (idx === -1) throw Object.assign(new Error('ไม่พบการ์ดในมือ'), { status: 400 });
        const [removed] = player.hand.splice(idx, 1);
        state.buildingDiscard.push(removed);
      }
      if (player.hand.length > ARCH_MAX_HAND_BUILDINGS) {
        pnd.excess = player.hand.length - ARCH_MAX_HAND_BUILDINGS;
        updateLivePlayerVps(state);
        return state;
      }
      advanceTurnOrCleanup(state, player);
      updateLivePlayerVps(state);
      return state;
    }

    if (pnd.type === 'discard_apprentice') {
      if (type !== 'discard_apprentice') {
        throw Object.assign(new Error(`ต้องปลดลูกมือออกให้เหลือไม่เกิน ${getMaxApprentices(player)} คน`), { status: 400 });
      }
      const idx = player.apprentices.findIndex((a) => a.id === action.cardId);
      if (idx === -1) throw Object.assign(new Error('ไม่พบลูกมือคนนี้'), { status: 400 });
      const [removed] = player.apprentices.splice(idx, 1);
      state.apprenticeDiscard.push(removed);
      addLog(state, `${player.name} ปลดลูกมือ ${removed.name} ออกจากทีม`, 'apprentice');
      advanceTurnOrCleanup(state, player);
      updateLivePlayerVps(state);
      return state;
    }

    if (pnd.type === 'mines') {
      if (type !== 'resolve_mines') throw Object.assign(new Error('กรุณาเลือกขุดดินเหนียวหรือทองคำ'), { status: 400 });
      const w = pnd.workers;
      if (action.choice === 'gold') {
        const gold = Math.floor(w / 2);
        player.resources.gold += gold;
        triggerApprenticeLocationBonuses(state, player, 'mines');
        triggerApprenticeLocationBonuses(state, player, 'mines_gold');
        addLog(state, `${player.name} ขุดเหมืองแร่ (${w} คนงาน) ได้รับ ${gold} ทองคำ`, 'resource');
      } else if (action.choice === 'clay') {
        player.resources.clay += w;
        triggerApprenticeLocationBonuses(state, player, 'mines');
        triggerApprenticeLocationBonuses(state, player, 'mines_clay');
        addLog(state, `${player.name} ขุดเหมืองแร่ (${w} คนงาน) ได้รับ ${w} ดินเหนียว`, 'resource');
      } else {
        throw Object.assign(new Error('ตัวเลือกเหมืองแร่ไม่ถูกต้อง'), { status: 400 });
      }
      advanceTurnOrCleanup(state, player);
      updateLivePlayerVps(state);
      return state;
    }

    if (pnd.type === 'storehouse') {
      if (type === 'end_subaction') {
        if (!pnd.bonusTriggered) {
          pnd.bonusTriggered = true;
          triggerApprenticeLocationBonuses(state, player, 'storehouse');
        }
        advanceTurnOrCleanup(state, player);
        updateLivePlayerVps(state);
        return state;
      }
      if (type !== 'resolve_storehouse') throw Object.assign(new Error('กรุณาเลือกการแลกเปลี่ยนที่คลังหลวง หรือกดจบเทิร์น'), { status: 400 });
      const mode = action.mode;
      if (mode === 'virtue') {
        const pay = action.pay || {};
        const total = (pay.clay || 0) + (pay.wood || 0) + (pay.stone || 0);
        if (total !== 2) throw Object.assign(new Error('ต้องเลือก 2 ชิ้น (ดิน/ไม้/หิน รวม 2 ชิ้น)'), { status: 400 });
        for (const r of ['clay', 'wood', 'stone']) {
          if ((pay[r] || 0) < 0 || player.resources[r] < (pay[r] || 0)) {
            throw Object.assign(new Error('ทรัพยากรไม่เพียงพอ'), { status: 400 });
          }
        }
        for (const r of ['clay', 'wood', 'stone']) player.resources[r] -= pay[r] || 0;
        adjustVirtue(state, player, 1, 'คลังหลวง');
        addLog(state, `${player.name} ถวายทรัพยากรที่คลังหลวง (+1 คุณธรรม)`, 'virtue');
      } else if (mode === 'marble_basic') {
        const pay = action.pay || {};
        const total = (pay.wood || 0) + (pay.stone || 0);
        if (total !== 3) throw Object.assign(new Error('ต้องเลือก ไม้/หิน รวม 3 ชิ้น'), { status: 400 });
        for (const r of ['wood', 'stone']) {
          if ((pay[r] || 0) < 0 || player.resources[r] < (pay[r] || 0)) {
            throw Object.assign(new Error('ไม้หรือหินไม่เพียงพอ'), { status: 400 });
          }
        }
        for (const r of ['wood', 'stone']) player.resources[r] -= pay[r] || 0;
        player.resources.marble += 1;
        addLog(state, `${player.name} แลก 3 ไม้/หิน ที่คลังหลวง รับ 1 หินอ่อน`, 'resource');
      } else if (mode === 'marble_gold') {
        if (player.resources.gold < 1) throw Object.assign(new Error('ทองคำไม่พอ'), { status: 400 });
        player.resources.gold -= 1;
        player.resources.marble += 1;
        addLog(state, `${player.name} แลก 1 ทองคำ เป็น 1 หินอ่อน ที่คลังหลวง`, 'resource');
      } else {
        throw Object.assign(new Error('โหมดคลังหลวงไม่ถูกต้อง'), { status: 400 });
      }
      if (!pnd.bonusTriggered) {
        pnd.bonusTriggered = true;
        triggerApprenticeLocationBonuses(state, player, 'storehouse');
      }
      pnd.actionsDone = (pnd.actionsDone || 0) + 1;
      pnd.remaining -= 1;
      if (pnd.remaining <= 0) {
        advanceTurnOrCleanup(state, player);
      }
      updateLivePlayerVps(state);
      return state;
    }

    if (pnd.type === 'workshop') {
      if (type !== 'resolve_workshop') throw Object.assign(new Error('กรุณาเลือกจ้างลูกมือหรือจั่วการ์ดสิ่งก่อสร้าง'), { status: 400 });
      if (action.mode === 'draw_buildings') {
        let count = 1 + Math.floor(pnd.workers / 2);
        for (const app of player.apprentices || []) {
          if (app.effect?.type === 'draw_building_extra') count += Number(app.effect.amount || 1);
        }
        const drawn = drawBuildings(state, count);
        player.hand.push(...drawn);
        addLog(state, `${player.name} จั่วการ์ดสิ่งก่อสร้างที่โรงช่าง ${drawn.length} ใบ`, 'card');
        advanceTurnOrCleanup(state, player);
        updateLivePlayerVps(state);
        return state;
      }
      if (action.mode === 'hire_apprentice') {
        const slotIndex = Number(action.slotIndex);
        if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex > 7) {
          throw Object.assign(new Error('ช่องลูกมือไม่ถูกต้อง'), { status: 400 });
        }
        const preview = getWorkshopHirePreview(state, player, slotIndex);
        if (!preview.ok) throw Object.assign(new Error(preview.reason), { status: 400 });

        player.silver -= preview.totalSilverNeeded;
        state.taxStand += preview.taxCost;
        for (const skIdx of preview.skippedIndices) {
          if (state.workshopDisplay[skIdx]) {
            state.workshopDisplay[skIdx].coins += 1;
          }
        }
        const hiredCard = state.workshopDisplay[slotIndex].card;
        const collectedCoins = state.workshopDisplay[slotIndex].coins || 0;
        player.silver += collectedCoins;
        player.apprentices.push(hiredCard);
        refillWorkshopRow(state, slotIndex);
        addLog(
          state,
          `${player.name} จ้างลูกมือ ${hiredCard.name} (จ่าย ${preview.totalSilverNeeded} เงิน${collectedCoins ? `, เก็บเงินบนการ์ด +${collectedCoins}` : ''})`,
          'apprentice'
        );
        advanceTurnOrCleanup(state, player);
        updateLivePlayerVps(state);
        return state;
      }
      throw Object.assign(new Error('ตัวเลือกโรงช่างไม่ถูกต้อง'), { status: 400 });
    }

    if (pnd.type === 'town_centre') {
      if (type === 'end_subaction') {
        advanceTurnOrCleanup(state, player);
        updateLivePlayerVps(state);
        return state;
      }
      if (type !== 'resolve_town_centre') throw Object.assign(new Error('กรุณาเลือกกลุ่มคนงานที่จะจับกุมหรือกดเสร็จสิ้น'), { status: 400 });
      const { locationId, targetPlayerId } = action;
      if (!ARCH_OPEN_CIRCLE_LOCATIONS.includes(locationId)) {
        throw Object.assign(new Error('ไม่สามารถจับกุมจากสถานที่นี้ได้'), { status: 400 });
      }
      if (locationId === 'town_centre' && targetPlayerId === player.id) {
        throw Object.assign(new Error('ไม่สามารถจับคนงานของตัวเองในจัตุรัสกลางเมืองระหว่างทำแอ็กชันนี้ได้'), { status: 400 });
      }
      const count = state.boardWorkers?.[locationId]?.[targetPlayerId] || 0;
      if (count <= 0) throw Object.assign(new Error('ไม่มีคนงานเป้าหมายในสถานที่นี้'), { status: 400 });
      if (!pnd.usedLocations.includes(locationId) && pnd.usedLocations.length >= pnd.maxLocations) {
        throw Object.assign(new Error(`จับกุมได้สูงสุด ${pnd.maxLocations} สถานที่ในเทิร์นนี้`), { status: 400 });
      }

      // Cost: 1 silver per capture (first capture in turn is tax), reduced by Conspirator & tax discount
      const isFirstCapture = pnd.capturesDone === 0;
      let captureAppDiscount = 0;
      for (const app of player.apprentices || []) {
        if (app.effect?.type === 'capture_discount') captureAppDiscount += Number(app.effect.silver || 1);
      }
      let silverCost = 0;
      let taxPaid = 0;
      if (isFirstCapture) {
        const effTax = calculateEffectiveTax(player, 1);
        silverCost = Math.max(0, effTax - captureAppDiscount);
        taxPaid = Math.min(effTax, silverCost);
      } else {
        silverCost = Math.max(0, 1 - captureAppDiscount);
      }
      if (player.silver < silverCost) {
        throw Object.assign(new Error(`เงินไม่พอจับกุม (ต้องใช้ ${silverCost} เงิน)`), { status: 400 });
      }

      player.silver -= silverCost;
      state.taxStand += taxPaid;
      state.boardWorkers[locationId][targetPlayerId] = 0;
      const targetPlayer = state.players.find((pl) => pl.id === targetPlayerId);
      if (targetPlayerId === player.id) {
        player.availableWorkers += count;
        addLog(state, `${player.name} เรียกคนงานของตัวเอง ${count} ตัวกลับจาก${ARCH_LOCATIONS[locationId].name}`, 'capture');
      } else {
        player.captured[targetPlayerId] = (player.captured[targetPlayerId] || 0) + count;
        addLog(
          state,
          `${player.name} จับกุมคนงานของ ${targetPlayer?.name || ''} ${count} ตัวจาก${ARCH_LOCATIONS[locationId].name}!`,
          'capture'
        );
      }
      setLastEvent(state, 'capture', { byPlayerId: player.id, targetPlayerId, locationId, count });

      if (!pnd.usedLocations.includes(locationId)) pnd.usedLocations.push(locationId);
      pnd.capturesDone += 1;
      pnd.remaining -= 1;
      if (pnd.remaining <= 0) {
        advanceTurnOrCleanup(state, player);
      }
      updateLivePlayerVps(state);
      return state;
    }

    if (pnd.type === 'guardhouse') {
      if (type === 'end_subaction') {
        advanceTurnOrCleanup(state, player);
        updateLivePlayerVps(state);
        return state;
      }
      if (type !== 'resolve_guardhouse') throw Object.assign(new Error('กรุณาเลือกแอ็กชันป้อมยาม หรือกดเสร็จสิ้น'), { status: 400 });
      const mode = action.mode;

      if (mode === 'imprison_captured') {
        let totalCaptured = 0;
        for (const [oppId, cnt] of Object.entries(player.captured || {})) {
          if (cnt > 0) {
            state.prison[oppId] = (state.prison[oppId] || 0) + cnt;
            player.captured[oppId] = 0;
            totalCaptured += cnt;
          }
        }
        if (totalCaptured === 0) throw Object.assign(new Error('ไม่มีเชลยบนกระดานของคุณ'), { status: 400 });
        let bonusPerWorker = 0;
        for (const app of player.apprentices || []) {
          if (app.effect?.type === 'on_imprison') bonusPerWorker += Number(app.effect.perWorkerSilver || 0);
        }
        const earned = totalCaptured * (1 + bonusPerWorker);
        player.silver += earned;
        addLog(state, `${player.name} ส่งเชลย ${totalCaptured} ตัวเข้าคุก รับ ${earned} เงิน!`, 'prison');
      } else if (mode === 'release_own_prison') {
        const freed = releaseAllOwnPrison(state, player);
        if (freed === 0) throw Object.assign(new Error('ไม่มีคนงานของคุณอยู่ในคุก'), { status: 400 });
        addLog(state, `${player.name} ปล่อยคนงานตัวเองออกจากคุก ${freed} ตัวฟรี`, 'prison');
      } else if (mode === 'ransom_from_opponent') {
        const opp = state.players.find((pl) => pl.id === action.opponentId && pl.id !== player.id);
        const held = opp ? opp.captured?.[player.id] || 0 : 0;
        if (!opp || held <= 0) throw Object.assign(new Error('คู่แข่งคนนี้ไม่ได้จับคนงานของคุณไว้'), { status: 400 });
        if (action.payWithDebt) {
          if (!grantDebtCard(state, player)) throw Object.assign(new Error('การ์ดหนี้ในกองกลางหมดแล้ว'), { status: 400 });
          opp.captured[player.id] = 0;
          player.availableWorkers += held;
          addLog(state, `${player.name} กู้หนี้ 1 ใบเพื่อไถ่คนงาน ${held} ตัวคืนจาก ${opp.name}`, 'debt');
        } else {
          const effTax = calculateEffectiveTax(player, 2);
          const totalCost = 3 + effTax;
          if (player.silver < totalCost) throw Object.assign(new Error(`ต้องใช้ ${totalCost} เงินในการไถ่ตัว`), { status: 400 });
          player.silver -= totalCost;
          state.taxStand += effTax;
          opp.captured[player.id] = 0;
          player.availableWorkers += held;
          addLog(state, `${player.name} จ่าย ${totalCost} เงิน ไถ่คนงาน ${held} ตัวคืนจาก ${opp.name}`, 'prison');
        }
      } else if (mode === 'pay_debt') {
        if (player.unpaidDebts <= 0) throw Object.assign(new Error('คุณไม่มีหนี้ค้างชำระ'), { status: 400 });
        const effTax = calculateEffectiveTax(player, 3);
        const totalCost = 3 + effTax;
        if (player.silver < totalCost) throw Object.assign(new Error(`ต้องใช้ ${totalCost} เงินในการใช้หนี้`), { status: 400 });
        player.silver -= totalCost;
        state.taxStand += effTax;
        player.unpaidDebts -= 1;
        player.paidDebts += 1;
        adjustVirtue(state, player, 1, 'ชำระหนี้');
        for (const app of player.apprentices || []) {
          if (app.effect?.type === 'on_pay_debt') applyGainBundle(state, player, { resources: app.effect.gain }, app.name);
        }
        addLog(state, `${player.name} ชำระหนี้ 1 ใบ (${totalCost} เงิน, +1 คุณธรรม)`, 'debt');
      } else {
        throw Object.assign(new Error('ตัวเลือกป้อมยามไม่ถูกต้อง'), { status: 400 });
      }

      pnd.actionsDone = (pnd.actionsDone || 0) + 1;
      pnd.remaining -= 1;
      if (pnd.remaining <= 0) {
        advanceTurnOrCleanup(state, player);
      }
      updateLivePlayerVps(state);
      return state;
    }

    if (pnd.type === 'black_market_slot2') {
      if (type !== 'resolve_black_market_slot2') {
        throw Object.assign(new Error('กรุณาเลือกรับลูกมือฟรี หรือเลือกการ์ดสิ่งก่อสร้าง'), { status: 400 });
      }
      if (action.mode === 'hire_free') {
        const slotIndex = Number(action.slotIndex);
        const entry = state.workshopDisplay?.[slotIndex];
        if (!entry?.card) throw Object.assign(new Error('ไม่มีการ์ดลูกมือในช่องนี้'), { status: 400 });
        const hiredCard = entry.card;
        const coins = entry.coins || 0;
        player.silver += coins;
        player.apprentices.push(hiredCard);
        refillWorkshopRow(state, slotIndex);
        addLog(state, `${player.name} จ้างลูกมือฟรีจากตลาดมืด: ${hiredCard.name}`, 'apprentice');
      } else if (action.mode === 'keep_building') {
        const pickedIdx = pnd.peekCards.findIndex((c) => c.id === action.cardId);
        if (pickedIdx === -1) throw Object.assign(new Error('ไม่พบการ์ดใน 5 ใบที่เปิดดู'), { status: 400 });
        const [picked] = pnd.peekCards.splice(pickedIdx, 1);
        player.hand.push(picked);
        // Put the rest at bottom of buildingDeck
        state.buildingDeck.unshift(...pnd.peekCards);
        addLog(state, `${player.name} เลือกเก็บการ์ดสิ่งก่อสร้าง 1 ใบจากตลาดมืด`, 'card');
      } else {
        throw Object.assign(new Error('ตัวเลือกตลาดมืดช่อง 2 ไม่ถูกต้อง'), { status: 400 });
      }

      if (state.blackMarket.slots.every((s) => s !== null)) {
        triggerBlackMarketReset(state, 'ตลาดมืดเต็ม 3 ช่อง');
      }
      advanceTurnOrCleanup(state, player);
      updateLivePlayerVps(state);
      return state;
    }

    if (pnd.type === 'guildhall') {
      if (type !== 'resolve_guildhall') throw Object.assign(new Error('กรุณาเลือกสร้างสิ่งก่อสร้างหรือร่วมสร้างมหาวิหาร'), { status: 400 });

      if (action.mode === 'build') {
        const bIdx = player.hand.findIndex((c) => c.id === action.cardId);
        if (bIdx === -1) throw Object.assign(new Error('ไม่พบการ์ดสิ่งก่อสร้างในมือ'), { status: 400 });
        const bld = player.hand[bIdx];
        if (!canAffordBuilding(player, bld)) {
          throw Object.assign(new Error('ทักษะลูกมือหรือทรัพยากรไม่พอสร้างสิ่งก่อสร้างนี้'), { status: 400 });
        }
        const charMeta = getCharacterMeta(player.characterId);
        const effCost = getEffectiveBuildingCost(player, bld);
        payResourceBundle(player, effCost, { goldMarbleWild: Boolean(charMeta.goldMarbleWild) });
        player.hand.splice(bIdx, 1);
        player.builtBuildings.push(bld);
        if (bld.virtueDelta) adjustVirtue(state, player, bld.virtueDelta, bld.name);
        if (bld.onBuild) {
          applyGainBundle(state, player, bld.onBuild, bld.name);
          if (bld.onBuild.freeApprentice) {
            const firstAvail = state.workshopDisplay.findIndex((e) => Boolean(e?.card));
            if (firstAvail !== -1) {
              const targetIdx =
                Number.isInteger(action.freeApprenticeIndex) && state.workshopDisplay[action.freeApprenticeIndex]?.card
                  ? action.freeApprenticeIndex
                  : firstAvail;
              const entry = state.workshopDisplay[targetIdx];
              player.silver += entry.coins || 0;
              player.apprentices.push(entry.card);
              refillWorkshopRow(state, targetIdx);
            }
          }
        }
        for (const app of player.apprentices || []) {
          if (app.effect?.type === 'on_build') applyGainBundle(state, player, app.effect.gain, app.name);
        }
        addLog(state, `${player.name} ก่อสร้าง "${bld.name}" สำเร็จ (+${bld.vp} VP)!`, 'build');
        setLastEvent(state, 'build', { playerId: player.id, buildingId: bld.id, vp: bld.vp });
      } else if (action.mode === 'cathedral') {
        const check = canContributeCathedral(state, player);
        if (!check.ok) throw Object.assign(new Error(check.reason), { status: 400 });
        const tier = check.tier;
        const charMeta = getCharacterMeta(player.characterId);
        if (!charMeta.freeCathedralDiscard) {
          const dIdx = player.hand.findIndex((c) => c.id === action.discardCardId);
          if (dIdx === -1) throw Object.assign(new Error('กรุณาเลือกการ์ดสิ่งก่อสร้าง 1 ใบเพื่อทิ้ง'), { status: 400 });
          const [discarded] = player.hand.splice(dIdx, 1);
          state.buildingDiscard.push(discarded);
        }
        payResourceBundle(player, tier.cost, { goldMarbleWild: Boolean(charMeta.goldMarbleWild) });
        player.cathedralLevel = tier.level;
        state.cathedralOccupants[tier.level].push(player.id);
        adjustVirtue(state, player, 1, 'มหาวิหาร');

        let rewardText = '';
        if (state.rewardDeck.length > 0) {
          const rew = state.rewardDeck.pop();
          applyGainBundle(state, player, rew.grant, rew.name);
          rewardText = ` • รางวัล: ${rew.name} (${rew.desc})`;
        }
        for (const app of player.apprentices || []) {
          if (app.effect?.type === 'on_cathedral') applyGainBundle(state, player, app.effect.gain, app.name);
        }
        addLog(state, `${player.name} ร่วมสร้างมหาวิหารขึ้นชั้น ${tier.level} (${tier.vp} VP, +1 คุณธรรม)${rewardText}`, 'cathedral');
        setLastEvent(state, 'cathedral', { playerId: player.id, level: tier.level, vp: tier.vp });
      } else {
        throw Object.assign(new Error('ตัวเลือกหอสมาคมไม่ถูกต้อง'), { status: 400 });
      }

      triggerApprenticeLocationBonuses(state, player, 'guildhall');
      resolveGuildhallPlacementPostEffects(state, player, pnd.slotInfo);
      advanceTurnOrCleanup(state, player);
      updateLivePlayerVps(state);
      return state;
    }

    throw Object.assign(new Error('สถานะย่อยไม่ถูกต้อง'), { status: 400 });
  }

  // 4. MAIN TURN: EMERGENCY RECALL OR PLACE WORKER
  if (type === 'emergency_recall') {
    if (player.availableWorkers > 0) {
      throw Object.assign(new Error('ยังมีคนงานพร้อมใช้อยู่บนกระดานส่วนตัว'), { status: 400 });
    }
    let recalled = releaseAllOwnPrison(state, player);
    for (const locId of [...ARCH_OPEN_CIRCLE_LOCATIONS, 'tax_stand']) {
      const cnt = state.boardWorkers[locId][player.id] || 0;
      if (cnt > 0) {
        state.boardWorkers[locId][player.id] = 0;
        player.availableWorkers += cnt;
        recalled += cnt;
      }
    }
    if (recalled === 0) {
      for (const opp of state.players) {
        const cnt = opp.captured?.[player.id] || 0;
        if (cnt > 0) {
          opp.captured[player.id] = 0;
          player.availableWorkers += cnt;
          recalled += cnt;
        }
      }
    }
    if (recalled === 0) {
      for (let i = 0; i < 3; i++) {
        if (state.blackMarket.slots[i] === player.id) {
          state.blackMarket.slots[i] = null;
          player.availableWorkers += 1;
          recalled += 1;
        }
      }
    }
    addLog(state, `${player.name} เรียกคนงานฉุกเฉินกลับคลัง ${recalled} ตัว`, 'info');
    advanceTurnOrCleanup(state, player);
    updateLivePlayerVps(state);
    return state;
  }

  if (type !== 'place_worker') {
    throw Object.assign(new Error('ต้องวางคนงานลงสถานที่บนกระดาน'), { status: 400 });
  }
  if (player.availableWorkers < 1) {
    throw Object.assign(new Error('ไม่มีคนงานเหลือบนกระดานส่วนตัว — กรุณากดเรียกคนงานฉุกเฉิน'), { status: 400 });
  }

  const locId = String(action.locationId || '');
  const loc = ARCH_LOCATIONS[locId];
  if (!loc) throw Object.assign(new Error('ไม่พบสถานที่นี้บนกระดาน'), { status: 400 });

  // Validate placement restrictions BEFORE consuming worker
  const virtueInfo = ARCH_VIRTUE_TRACK[player.virtue] || ARCH_VIRTUE_TRACK[7];

  if (locId === 'tax_stand') {
    if (!virtueInfo.canBlackMarket) {
      throw Object.assign(new Error('คุณธรรม ≥ 10 ไม่สามารถปล้นด่านภาษีได้'), { status: 400 });
    }
    if (state.taxStand <= 0) {
      throw Object.assign(new Error('ไม่มีเงินภาษีสะสมอยู่บนด่านภาษี'), { status: 400 });
    }
    if (Object.values(state.boardWorkers.tax_stand).some((v) => v > 0)) {
      throw Object.assign(new Error('มีคนงานอยู่บนด่านภาษีแล้ว — ต้องให้คนอื่นมาจับกุมที่จัตุรัสกลางเมืองก่อน'), { status: 400 });
    }
    player.availableWorkers -= 1;
    state.boardWorkers.tax_stand[player.id] = 1;
    const loot = state.taxStand;
    state.taxStand = 0;
    let extra = 0;
    for (const app of player.apprentices || []) {
      if (app.effect?.type === 'tax_stand_bonus') extra += Number(app.effect.silver || 2);
    }
    player.silver += loot + extra;
    adjustVirtue(state, player, -2, 'ด่านภาษี');
    addLog(state, `${player.name} ปล้นด่านภาษี! ได้ ${loot}${extra ? `+${extra}` : ''} เงิน (-2 คุณธรรม)`, 'shady');
    setLastEvent(state, 'place_worker', { playerId: player.id, locationId: locId });
    advanceTurnOrCleanup(state, player);
    updateLivePlayerVps(state);
    return state;
  }

  if (locId === 'black_market') {
    if (!virtueInfo.canBlackMarket) {
      throw Object.assign(new Error('คุณธรรม ≥ 10 ไม่สามารถเข้าตลาดมืดได้'), { status: 400 });
    }
    const slotIndex = Number(action.slotIndex ?? -1);
    if (![0, 1, 2].includes(slotIndex)) {
      throw Object.assign(new Error('กรุณาเลือกช่องตลาดมืด (1, 2 หรือ 3 เงิน)'), { status: 400 });
    }
    if (state.blackMarket.slots[slotIndex] !== null) {
      throw Object.assign(new Error(`ช่องตลาดมืด #${slotIndex + 1} มีคนงานวางอยู่แล้ว`), { status: 400 });
    }
    let bmDiscount = 0;
    for (const app of player.apprentices || []) {
      if (app.effect?.type === 'black_market_discount') bmDiscount += Number(app.effect.silver || 1);
    }
    const costSilver = Math.max(0, slotIndex + 1 - bmDiscount);
    if (player.silver < costSilver) {
      throw Object.assign(new Error(`เงินไม่พอลงตลาดมืดช่อง ${slotIndex + 1} (ต้องใช้ ${costSilver} เงิน)`), { status: 400 });
    }

    player.availableWorkers -= 1;
    player.silver -= costSilver;
    state.blackMarket.slots[slotIndex] = player.id;
    adjustVirtue(state, player, -1, 'ตลาดมืด');
    triggerApprenticeLocationBonuses(state, player, 'black_market');

    const charMeta = getCharacterMeta(player.characterId);
    if (charMeta.blackMarketDrawBuilding) {
      const drawn = drawBuildings(state, 1);
      player.hand.push(...drawn);
    }
    setLastEvent(state, 'place_worker', { playerId: player.id, locationId: locId, slotIndex });

    if (slotIndex === 0) {
      const sm = state.blackMarket.smallCard.small;
      applyGainBundle(state, player, sm, 'ตลาดมืด (เล็ก)');
      addLog(state, `${player.name} ลงตลาดมืดช่อง 1 (${costSilver} เงิน, -1 คุณธรรม): ${sm.desc}`, 'shady');
      if (state.blackMarket.slots.every((s) => s !== null)) {
        triggerBlackMarketReset(state, 'ตลาดมืดเต็ม 3 ช่อง');
      }
      advanceTurnOrCleanup(state, player);
      updateLivePlayerVps(state);
      return state;
    }

    if (slotIndex === 2) {
      const lg = state.blackMarket.largeCard.large;
      applyGainBundle(state, player, lg, 'ตลาดมืด (ใหญ่)');
      addLog(state, `${player.name} ลงตลาดมืดช่อง 3 (${costSilver} เงิน, -1 คุณธรรม): ${lg.desc}`, 'shady');
      if (state.blackMarket.slots.every((s) => s !== null)) {
        triggerBlackMarketReset(state, 'ตลาดมืดเต็ม 3 ช่อง');
      }
      advanceTurnOrCleanup(state, player);
      updateLivePlayerVps(state);
      return state;
    }

    // Slot 2 (index 1): open interactive sub-choice (free apprentice OR peek 5 buildings)
    const peekCards = drawBuildings(state, 5);
    addLog(state, `${player.name} ลงตลาดมืดช่อง 2 (${costSilver} เงิน, -1 คุณธรรม)`, 'shady');
    state.pending = {
      type: 'black_market_slot2',
      playerId: player.id,
      peekCards,
    };
    updateLivePlayerVps(state);
    return state;
  }

  if (locId === 'guildhall') {
    const canBuildAny = player.hand.some((b) => canAffordBuilding(player, b));
    const canCath = canContributeCathedral(state, player).ok;
    if (!canBuildAny && !canCath) {
      throw Object.assign(new Error('คุณยังไม่สามารถสร้างสิ่งก่อสร้างในมือ หรือร่วมสร้างมหาวิหารได้ในตอนนี้'), { status: 400 });
    }
    player.availableWorkers -= 1;
    const idx = state.guildhall.slots.length;
    let slotInfo;
    if (idx < state.guildhall.totalSlots) {
      const col = idx % state.guildhall.cols;
      const row = Math.floor(idx / state.guildhall.cols);
      slotInfo = { playerId: player.id, row, col };
    } else {
      slotInfo = { playerId: player.id, row: -1, col: -1, overflow: true };
    }
    state.guildhall.slots.push(slotInfo);
    setLastEvent(state, 'place_worker', { playerId: player.id, locationId: locId });
    state.pending = {
      type: 'guildhall',
      playerId: player.id,
      slotInfo,
    };
    updateLivePlayerVps(state);
    return state;
  }

  // Open circle locations
  player.availableWorkers -= 1;
  state.boardWorkers[locId][player.id] = (state.boardWorkers[locId][player.id] || 0) + 1;
  const w = state.boardWorkers[locId][player.id];
  setLastEvent(state, 'place_worker', { playerId: player.id, locationId: locId, workers: w });

  if (locId === 'forest') {
    player.resources.wood += w;
    triggerApprenticeLocationBonuses(state, player, 'forest');
    addLog(state, `${player.name} วางคนงานที่ป่าไม้ (${w} คน) รับ ${w} ไม้`, 'resource');
    advanceTurnOrCleanup(state, player);
    updateLivePlayerVps(state);
    return state;
  }

  if (locId === 'quarry') {
    player.resources.stone += w;
    triggerApprenticeLocationBonuses(state, player, 'quarry');
    addLog(state, `${player.name} วางคนงานที่เหมืองหิน (${w} คน) รับ ${w} หิน`, 'resource');
    advanceTurnOrCleanup(state, player);
    updateLivePlayerVps(state);
    return state;
  }

  if (locId === 'silversmith') {
    const gain = 1 + w;
    player.silver += gain;
    triggerApprenticeLocationBonuses(state, player, 'silversmith');
    addLog(state, `${player.name} วางคนงานที่โรงกษาปณ์ (${w} คน) รับ ${gain} เงิน`, 'resource');
    advanceTurnOrCleanup(state, player);
    updateLivePlayerVps(state);
    return state;
  }

  if (locId === 'mines') {
    state.pending = { type: 'mines', playerId: player.id, workers: w };
    updateLivePlayerVps(state);
    return state;
  }

  if (locId === 'storehouse') {
    let extra = 0;
    for (const app of player.apprentices || []) {
      if (app.effect?.type === 'extra_action' && app.effect.location === 'storehouse') extra += Number(app.effect.amount || 1);
    }
    state.pending = {
      type: 'storehouse',
      playerId: player.id,
      workers: w,
      remaining: w + extra,
      actionsDone: 0,
      bonusTriggered: false,
    };
    updateLivePlayerVps(state);
    return state;
  }

  if (locId === 'workshop') {
    state.pending = { type: 'workshop', playerId: player.id, workers: w };
    updateLivePlayerVps(state);
    return state;
  }

  if (locId === 'town_centre') {
    let extra = 0;
    for (const app of player.apprentices || []) {
      if (app.effect?.type === 'extra_action' && app.effect.location === 'town_centre') extra += Number(app.effect.amount || 1);
    }
    const maxLocations = (state.players.length <= 3 ? 2 : 1) + extra;
    state.pending = {
      type: 'town_centre',
      playerId: player.id,
      workers: w,
      remaining: w + extra,
      maxLocations,
      usedLocations: [],
      capturesDone: 0,
    };
    updateLivePlayerVps(state);
    return state;
  }

  if (locId === 'guardhouse') {
    let extra = 0;
    for (const app of player.apprentices || []) {
      if (app.effect?.type === 'extra_action' && app.effect.location === 'guardhouse') extra += Number(app.effect.amount || 1);
    }
    state.pending = { type: 'guardhouse', playerId: player.id, workers: w, remaining: w + extra, actionsDone: 0 };
    updateLivePlayerVps(state);
    return state;
  }

  throw Object.assign(new Error('สถานที่นี้ยังไม่รองรับ'), { status: 400 });
}

export function sanitizeArchitectsStateForPlayer(state, viewerId) {
  const isViewerPlayer = state.players.some((p) => p.id === viewerId);
  const peekVisible =
    state.pending?.type === 'black_market_slot2' && state.pending.playerId === viewerId
      ? state.pending.peekCards
      : [];

  return {
    gameType: 'architects',
    boardSide: state.boardSide,
    bgaTweaks: state.bgaTweaks,
    botDifficulty: state.botDifficulty,
    phase: state.phase,
    draftStep: state.draftStep,
    draftSubTurn: state.draftSubTurn,
    draftApprenticePool: state.draftApprenticePool,
    turnNumber: state.turnNumber,
    currentTurnIndex: state.currentTurnIndex,
    currentTurnPlayerId: getArchitectsCurrentPlayer(state)?.id || null,
    finalRoundTriggered: state.finalRoundTriggered,
    finalRoundRemainingTurns: state.finalRoundRemainingTurns,
    buildingDeckCount: state.buildingDeck.length,
    buildingDiscardCount: state.buildingDiscard.length,
    apprenticeDeckCount: state.apprenticeDeck.length,
    rewardDeckCount: state.rewardDeck.length,
    workshopDisplay: state.workshopDisplay,
    blackMarket: {
      smallCard: state.blackMarket.smallCard,
      largeCard: state.blackMarket.largeCard,
      deckCount: state.blackMarket.deck.length,
      slots: [...state.blackMarket.slots],
    },
    taxStand: state.taxStand,
    debtSupply: state.debtSupply,
    boardWorkers: state.boardWorkers,
    prison: state.prison,
    guildhall: state.guildhall,
    cathedralOccupants: state.cathedralOccupants,
    pending: state.pending
      ? {
          ...state.pending,
          canCancel: canCancelArchitectsPending(state.pending),
          peekCards: peekVisible,
        }
      : null,
    finalScores: state.finalScores,
    winnerIds: state.winnerIds,
    log: state.log,
    eventSeq: state.eventSeq,
    lastEvent: state.lastEvent,
    players: state.players.map((p) => {
      const isSelf = isViewerPlayer && p.id === viewerId;
      return {
        id: p.id,
        name: p.name,
        color: p.color,
        isBot: p.isBot,
        characterId: p.characterId,
        virtue: p.virtue,
        silver: p.silver,
        resources: { ...p.resources },
        availableWorkers: p.availableWorkers,
        captured: { ...p.captured },
        hand: isSelf ? [...p.hand] : [],
        handCount: p.hand.length,
        draftHand: isSelf ? [...p.draftHand] : [],
        draftHandCount: p.draftHand.length,
        apprentices: [...p.apprentices],
        builtBuildings: [...p.builtBuildings],
        unpaidDebts: p.unpaidDebts,
        paidDebts: p.paidDebts,
        cathedralLevel: p.cathedralLevel,
        vp: p.vp,
      };
    }),
  };
}

// ============================================================================
// 4-TIER BOT AI (easy / normal / hard / master)
// ============================================================================

function getNeededSkillsAndResources(player) {
  const skills = getPlayerSkills(player);
  const needSkill = { carpentry: 0, masonry: 0, tiling: 0 };
  const needRes = { clay: 0, wood: 0, stone: 0, gold: 0, marble: 0 };
  const hand = player.hand || [];
  const skillMatched = hand.filter((b) => hasRequiredSkills(player, b));
  const atAppCap = (player.apprentices?.length || 0) >= getMaxApprentices(player);
  const resTargets = atAppCap && skillMatched.length > 0 ? skillMatched : hand;

  for (const b of hand) {
    for (const sk of ARCH_SKILLS) {
      needSkill[sk] += Math.max(0, (b.skills?.[sk] || 0) - skills[sk]);
    }
  }
  for (const b of resTargets) {
    const eff = getEffectiveBuildingCost(player, b);
    for (const r of ARCH_RESOURCES) {
      needRes[r] += Math.max(0, eff[r] - (player.resources[r] || 0));
    }
  }
  return { needSkill, needRes, hasSkillMatchedBuilding: skillMatched.length > 0 };
}

function scoreBotDraftBuilding(card, player, diff) {
  if (diff === 'easy') return Math.random() * 10;
  let score = card.vp * 2.2;
  const skillCount = (card.skills?.carpentry || 0) + (card.skills?.masonry || 0) + (card.skills?.tiling || 0);
  score -= skillCount * 1.1;
  const resCost = ARCH_RESOURCES.reduce((s, r) => s + (card.cost?.[r] || 0), 0);
  score -= resCost * 0.6;
  if (card.onBuild) score += 2.5;
  if (card.endGame) score += diff === 'master' ? 4.0 : 2.5;
  // Synergy with already held cards
  for (const held of player.hand || []) {
    for (const sk of ARCH_SKILLS) {
      if ((card.skills?.[sk] || 0) > 0 && (held.skills?.[sk] || 0) > 0) score += 1.6;
    }
  }
  // Character synergy
  if (player.characterId === 'ada' || player.virtue >= 9) {
    if ((card.virtueDelta || 0) > 0) score += 1.5;
  }
  return score;
}

function scoreBotApprentice(app, player, diff) {
  if (diff === 'easy') return Math.random() * 5;
  const { needSkill } = getNeededSkillsAndResources(player);
  let score = 2.0;
  for (const sk of ARCH_SKILLS) {
    const give = app.skills?.[sk] || 0;
    if (give > 0) {
      score += needSkill[sk] > 0 ? Math.min(needSkill[sk], give) * 6.5 : give * 1.5;
    }
  }
  if (app.effect?.type === 'location_bonus') score += 3.2;
  if (app.effect?.type === 'build_discount') score += 3.0;
  if (app.effect?.type === 'on_build' || app.effect?.type === 'on_cathedral') score += 3.4;
  if (app.effect?.type === 'prison_protect') score += diff === 'master' ? 3.5 : 2.0;
  if (app.effect?.type === 'tax_evasion') score += 3.2;
  return score;
}

function listValidTownCentreTargets(state, player, usedLocations) {
  const targets = [];
  for (const locId of ARCH_OPEN_CIRCLE_LOCATIONS) {
    if (usedLocations.length > 0 && !usedLocations.includes(locId)) {
      // Check maxLocations limit externally
    }
    for (const opp of state.players) {
      if (locId === 'town_centre' && opp.id === player.id) continue;
      const cnt = state.boardWorkers?.[locId]?.[opp.id] || 0;
      if (cnt > 0) {
        targets.push({ locationId: locId, targetPlayerId: opp.id, count: cnt, isSelf: opp.id === player.id });
      }
    }
  }
  return targets;
}

function computeTownCentreCaptureCost(state, player, capturesDone) {
  let captureAppDiscount = 0;
  for (const app of player.apprentices || []) {
    if (app.effect?.type === 'capture_discount') captureAppDiscount += Number(app.effect.silver || 1);
  }
  if (capturesDone === 0) {
    return Math.max(0, calculateEffectiveTax(player, 1) - captureAppDiscount);
  }
  return Math.max(0, 1 - captureAppDiscount);
}

export function computeArchitectsBotAction(state, botId) {
  if (!state || state.phase === 'gameover') return null;
  const active = getArchitectsCurrentPlayer(state);
  if (!active || active.id !== botId) return null;
  const player = state.players.find((p) => p.id === botId);
  if (!player) return null;
  const diff = normalizeArchitectsBotDifficulty(state.botDifficulty, 'hard');

  // 1. Draft Buildings
  if (state.phase === 'draft_buildings') {
    const scored = [...player.draftHand].sort(
      (a, b) => scoreBotDraftBuilding(b, player, diff) - scoreBotDraftBuilding(a, player, diff)
    );
    return { type: 'draft_pick', cardId: scored[0].id };
  }

  // 2. BGA Apprentice Draft
  if (state.phase === 'draft_apprentices') {
    const scored = [...state.draftApprenticePool].sort(
      (a, b) => scoreBotApprentice(b, player, diff) - scoreBotApprentice(a, player, diff)
    );
    return { type: 'draft_apprentice_pick', cardId: scored[0].id };
  }

  // 3. Pending sub-phases
  if (state.pending) {
    const pnd = state.pending;

    if (pnd.type === 'discard_hand') {
      const sorted = [...player.hand].sort((a, b) => {
        const aBuild = (canAffordBuilding(player, a) ? 120 : 0) + (hasRequiredSkills(player, a) ? 60 : 0);
        const bBuild = (canAffordBuilding(player, b) ? 120 : 0) + (hasRequiredSkills(player, b) ? 60 : 0);
        return (aBuild + scoreBotDraftBuilding(a, player, diff)) - (bBuild + scoreBotDraftBuilding(b, player, diff));
      });
      return { type: 'discard_hand', cardIds: sorted.slice(0, pnd.excess).map((c) => c.id) };
    }

    if (pnd.type === 'discard_apprentice') {
      const sorted = [...player.apprentices].sort(
        (a, b) => scoreBotApprentice(a, player, diff) - scoreBotApprentice(b, player, diff)
      );
      return { type: 'discard_apprentice', cardId: sorted[0].id };
    }

    if (pnd.type === 'mines') {
      const { needRes } = getNeededSkillsAndResources(player);
      const nextTier = getNextCathedralTier(state, player);
      const needGold = needRes.gold + (nextTier?.cost?.gold || 0);
      const goldGain = Math.floor(pnd.workers / 2);
      if (goldGain > 0 && (needGold > 0 || pnd.workers >= 2 && (diff === 'hard' || diff === 'master') && player.resources.clay >= 3)) {
        return { type: 'resolve_mines', choice: 'gold' };
      }
      return { type: 'resolve_mines', choice: 'clay' };
    }

    if (pnd.type === 'storehouse') {
      const nextTier = getNextCathedralTier(state, player);
      const needMarble =
        getNeededSkillsAndResources(player).needRes.marble + (nextTier?.cost?.marble || 0);
      if (needMarble > 0 && player.resources.wood + player.resources.stone >= 3) {
        let rem = 3;
        const takeWood = Math.min(player.resources.wood, rem);
        rem -= takeWood;
        const takeStone = Math.min(player.resources.stone, rem);
        return { type: 'resolve_storehouse', mode: 'marble_basic', pay: { wood: takeWood, stone: takeStone } };
      }
      if (needMarble > 0 && player.resources.gold >= 1 && player.resources.marble === 0) {
        return { type: 'resolve_storehouse', mode: 'marble_gold' };
      }
      if (player.virtue < 12 && player.resources.clay + player.resources.wood + player.resources.stone >= 2) {
        const pay = { clay: 0, wood: 0, stone: 0 };
        let rem = 2;
        for (const r of ['clay', 'wood', 'stone']) {
          const take = Math.min(player.resources[r], rem);
          pay[r] = take;
          rem -= take;
        }
        return { type: 'resolve_storehouse', mode: 'virtue', pay };
      }
      return { type: 'end_subaction' };
    }

    if (pnd.type === 'workshop') {
      const canHireList = [];
      for (let i = 0; i < 8; i++) {
        const prev = getWorkshopHirePreview(state, player, i);
        if (prev.ok) {
          const card = state.workshopDisplay[i].card;
          const val = scoreBotApprentice(card, player, diff) + prev.coinsOnCard * 1.2 - prev.skipCost * 1.4;
          canHireList.push({ slotIndex: i, val });
        }
      }
      canHireList.sort((a, b) => b.val - a.val);
      const maxApps = getMaxApprentices(player);
      if (
        canHireList.length > 0 &&
        player.apprentices.length < maxApps &&
        (player.hand.length >= 2 || canHireList[0].val >= 4.5)
      ) {
        return { type: 'resolve_workshop', mode: 'hire_apprentice', slotIndex: canHireList[0].slotIndex };
      }
      return { type: 'resolve_workshop', mode: 'draw_buildings' };
    }

    if (pnd.type === 'town_centre') {
      const cost = computeTownCentreCaptureCost(state, player, pnd.capturesDone);
      if (player.silver >= cost) {
        const allTargets = listValidTownCentreTargets(state, player, pnd.usedLocations).filter(
          (t) => pnd.usedLocations.includes(t.locationId) || pnd.usedLocations.length < pnd.maxLocations
        );
        if (allTargets.length > 0) {
          allTargets.sort((a, b) => {
            const scoreA = (a.isSelf ? (player.availableWorkers <= 3 ? 2.5 : 0.8) : 2.0) * a.count;
            const scoreB = (b.isSelf ? (player.availableWorkers <= 3 ? 2.5 : 0.8) : 2.0) * b.count;
            return scoreB - scoreA;
          });
          if (allTargets[0].count >= 2 || player.availableWorkers <= 3 || pnd.capturesDone === 0) {
            return {
              type: 'resolve_town_centre',
              locationId: allTargets[0].locationId,
              targetPlayerId: allTargets[0].targetPlayerId,
            };
          }
        }
      }
      return { type: 'end_subaction' };
    }

    if (pnd.type === 'guardhouse') {
      const totalCaptured = Object.values(player.captured || {}).reduce((s, v) => s + v, 0);
      if (totalCaptured > 0) return { type: 'resolve_guardhouse', mode: 'imprison_captured' };
      const ownPrison = state.prison[player.id] || 0;
      if (ownPrison >= 2 || (ownPrison > 0 && player.availableWorkers <= 4)) {
        return { type: 'resolve_guardhouse', mode: 'release_own_prison' };
      }
      const debtCost = 3 + calculateEffectiveTax(player, 3);
      if (player.unpaidDebts > 0 && player.silver >= debtCost + 2) {
        return { type: 'resolve_guardhouse', mode: 'pay_debt' };
      }
      for (const opp of state.players) {
        if (opp.id === player.id) continue;
        const held = opp.captured?.[player.id] || 0;
        const ransomCost = 3 + calculateEffectiveTax(player, 2);
        if (held >= 3 && player.silver >= ransomCost) {
          return { type: 'resolve_guardhouse', mode: 'ransom_from_opponent', opponentId: opp.id, payWithDebt: false };
        }
      }
      if (ownPrison > 0) return { type: 'resolve_guardhouse', mode: 'release_own_prison' };
      return { type: 'end_subaction' };
    }

    if (pnd.type === 'black_market_slot2') {
      const maxApps = getMaxApprentices(player);
      const candidates = [];
      for (let i = 0; i < 8; i++) {
        const entry = state.workshopDisplay[i];
        if (entry?.card) {
          candidates.push({ i, val: scoreBotApprentice(entry.card, player, diff) + (entry.coins || 0) * 1.1 });
        }
      }
      candidates.sort((a, b) => b.val - a.val);
      if (candidates.length > 0 && (player.apprentices.length < maxApps || pnd.peekCards.length === 0)) {
        return { type: 'resolve_black_market_slot2', mode: 'hire_free', slotIndex: candidates[0].i };
      }
      if (pnd.peekCards.length > 0) {
        const sorted = [...pnd.peekCards].sort(
          (a, b) => scoreBotDraftBuilding(b, player, diff) - scoreBotDraftBuilding(a, player, diff)
        );
        return { type: 'resolve_black_market_slot2', mode: 'keep_building', cardId: sorted[0].id };
      }
      return { type: 'resolve_black_market_slot2', mode: 'hire_free', slotIndex: candidates[0].i };
    }

    if (pnd.type === 'guildhall') {
      const affordable = player.hand.filter((b) => canAffordBuilding(player, b));
      affordable.sort((a, b) => b.vp - a.vp);
      const cathCheck = canContributeCathedral(state, player);
      const charMeta = getCharacterMeta(player.characterId);

      // Compare highest VP building vs next cathedral tier jump
      const bestBuildVp = affordable.length > 0 ? affordable[0].vp + (affordable[0].onBuild ? 2 : 0) : -1;
      const prevTierVp = player.cathedralLevel > 0 ? ARCH_CATHEDRAL_TIERS[player.cathedralLevel - 1].vp : 0;
      const cathDeltaVp = cathCheck.ok ? cathCheck.tier.vp - prevTierVp + 2.5 : -1;

      if (cathCheck.ok && (affordable.length === 0 || (cathDeltaVp >= bestBuildVp && (diff !== 'easy' || Math.random() < 0.5)))) {
        let discardCardId = null;
        if (!charMeta.freeCathedralDiscard) {
          const sortedDiscard = [...player.hand].sort((a, b) => {
            const aOk = canAffordBuilding(player, a) ? 50 : 0;
            const bOk = canAffordBuilding(player, b) ? 50 : 0;
            return (aOk + scoreBotDraftBuilding(a, player, diff)) - (bOk + scoreBotDraftBuilding(b, player, diff));
          });
          discardCardId = sortedDiscard[0].id;
        }
        return { type: 'resolve_guildhall', mode: 'cathedral', discardCardId };
      }
      if (affordable.length > 0) {
        const chosen = affordable[0];
        let freeApprenticeIndex = null;
        if (chosen.onBuild?.freeApprentice) {
          let bestIdx = 0;
          let bestScore = -999;
          for (let i = 0; i < 8; i++) {
            const e = state.workshopDisplay[i];
            if (!e?.card) continue;
            const sc = scoreBotApprentice(e.card, player, diff);
            if (sc > bestScore) {
              bestScore = sc;
              bestIdx = i;
            }
          }
          freeApprenticeIndex = bestIdx;
        }
        return { type: 'resolve_guildhall', mode: 'build', cardId: chosen.id, freeApprenticeIndex };
      }
    }
  }

  // 4. Main turn: emergency recall if 0 workers left
  if (player.availableWorkers < 1) {
    return { type: 'emergency_recall' };
  }

  // Score all legal worker placements!
  const candidates = [];
  const virtueInfo = ARCH_VIRTUE_TRACK[player.virtue] || ARCH_VIRTUE_TRACK[7];
  const { needSkill, needRes, hasSkillMatchedBuilding } = getNeededSkillsAndResources(player);
  const nextTier = getNextCathedralTier(state, player);
  const slotsLeft = Math.max(1, state.guildhall.totalSlots - state.guildhall.slots.length);
  const maxApps = getMaxApprentices(player);

  // Guildhall
  const canBuildAny = player.hand.some((b) => canAffordBuilding(player, b));
  const canCath = canContributeCathedral(state, player).ok;
  if (canBuildAny || canCath) {
    let gScore = 50;
    if (canCath && nextTier && (state.cathedralOccupants[nextTier.level]?.length || 0) >= nextTier.slots - 1) {
      gScore += 8; // Race for last Cathedral slot!
    }
    if (canBuildAny) {
      const topBuild = [...player.hand].filter((b) => canAffordBuilding(player, b)).sort((a, b) => b.vp - a.vp)[0];
      gScore += (topBuild?.vp || 3) * 2.0;
    }
    if (slotsLeft <= 3 && diff === 'master') gScore += 6;
    candidates.push({ action: { type: 'place_worker', locationId: 'guildhall' }, score: gScore });
  }

  // Pick one concrete near-term resource target (either closest skill-matched building or next Cathedral tier)
  const targetMissing = { clay: 0, wood: 0, stone: 0, gold: 0, marble: 0 };
  const charMeta = getCharacterMeta(player.characterId);
  const goalOptions = [];

  for (const b of player.hand || []) {
    if (!hasRequiredSkills(player, b)) continue;
    const eff = getEffectiveBuildingCost(player, b);
    let miss = 0;
    const mMap = {};
    for (const r of ARCH_RESOURCES) {
      const d = Math.max(0, eff[r] - (player.resources[r] || 0));
      mMap[r] = d;
      miss += d * (r === 'gold' || r === 'marble' ? 2 : 1);
    }
    goalOptions.push({ score: b.vp * 1.5 - miss * 2.2, missing: mMap });
  }

  if (nextTier && (player.virtue >= 5 || player.resources.clay + player.resources.wood + player.resources.stone >= 2)) {
    const occCount = state.cathedralOccupants?.[nextTier.level]?.length || 0;
    if (occCount < nextTier.slots && (charMeta.freeCathedralDiscard || player.hand.length >= 1)) {
      let miss = 0;
      const mMap = {};
      for (const r of ARCH_RESOURCES) {
        const d = Math.max(0, (nextTier.cost?.[r] || 0) - (player.resources[r] || 0));
        mMap[r] = d;
        miss += d * (r === 'gold' || r === 'marble' ? 2 : 1);
      }
      goalOptions.push({ score: nextTier.vp * 1.3 - miss * 2.0, missing: mMap });
    }
  }

  goalOptions.sort((a, b) => b.score - a.score);
  if (goalOptions.length > 0) {
    Object.assign(targetMissing, goalOptions[0].missing);
  } else {
    for (const r of ARCH_RESOURCES) targetMissing[r] = needRes[r];
  }

  const blockedFromGuild = !canBuildAny && !canCath;
  const wantWood = targetMissing.wood > 0 || (targetMissing.marble > 0 && player.resources.wood + player.resources.stone < 3);
  const wantStone = targetMissing.stone > 0 || (targetMissing.marble > 0 && player.resources.wood + player.resources.stone < 3);
  const wantClay = targetMissing.clay > 0;
  const wantGold = targetMissing.gold > 0;

  // Gather locations
  const wForest = Math.min(4, (state.boardWorkers.forest[player.id] || 0) + 1);
  candidates.push({
    action: { type: 'place_worker', locationId: 'forest' },
    score:
      (wantWood ? 21 + wForest * 3.0 : Math.min(3, wForest) * 1.1) +
      (wantWood && player.apprentices.some((a) => a.effect?.location === 'forest') ? 2.5 : 0),
  });

  const wQuarry = Math.min(4, (state.boardWorkers.quarry[player.id] || 0) + 1);
  candidates.push({
    action: { type: 'place_worker', locationId: 'quarry' },
    score:
      (wantStone ? 21 + wQuarry * 3.0 : Math.min(3, wQuarry) * 1.1) +
      (wantStone && player.apprentices.some((a) => a.effect?.location === 'quarry') ? 2.5 : 0),
  });

  const wMines = Math.min(4, (state.boardWorkers.mines[player.id] || 0) + 1);
  const clayScore = wantClay ? 21 + wMines * 3.0 : Math.min(3, wMines) * 1.1;
  const goldScore = wantGold
    ? (wMines >= 2 ? 23 + Math.floor(wMines / 2) * 4.0 : 19 + wMines * 2.0)
    : Math.floor(wMines / 2) * 2.2;
  candidates.push({ action: { type: 'place_worker', locationId: 'mines' }, score: Math.max(clayScore, goldScore) });

  const wSilver = Math.min(4, (state.boardWorkers.silversmith[player.id] || 0) + 1);
  const needAppSkill = needSkill.carpentry + needSkill.masonry + needSkill.tiling > 0;
  let silverScore = Math.min(4, 1 + wSilver) * 1.0;
  if (player.silver < 5 && (needAppSkill || player.unpaidDebts > 0)) silverScore = 19 + wSilver;
  else if (player.silver < 5) silverScore = 14 + wSilver;
  candidates.push({
    action: { type: 'place_worker', locationId: 'silversmith' },
    score: silverScore,
  });

  // Workshop
  const wWorkshop = (state.boardWorkers.workshop[player.id] || 0) + 1;
  let workshopScore =
    player.hand.length < 2
      ? 23
      : blockedFromGuild && !hasSkillMatchedBuilding && player.hand.length < ARCH_MAX_HAND_BUILDINGS
        ? 22
        : 4.5 + Math.floor(Math.min(4, wWorkshop) / 2) * 1.5;
  if (player.apprentices.length < maxApps) {
    for (let i = 0; i < 8; i++) {
      const col = i % 4;
      const skip = Math.max(0, col - Math.min(3, wWorkshop - 1));
      const approxCost = 2 + calculateEffectiveTax(player, 2) + skip;
      if (state.workshopDisplay[i]?.card && player.silver >= approxCost) {
        const appVal = scoreBotApprentice(state.workshopDisplay[i].card, player, diff);
        const hireBase = blockedFromGuild && !hasSkillMatchedBuilding ? 24 : 11;
        workshopScore = Math.max(workshopScore, hireBase + appVal - skip * 1.2);
      }
    }
  }
  candidates.push({ action: { type: 'place_worker', locationId: 'workshop' }, score: workshopScore });

  // King's Storehouse
  const wStore = Math.min(4, (state.boardWorkers.storehouse[player.id] || 0) + 1);
  const basicTotal = player.resources.clay + player.resources.wood + player.resources.stone;
  if ((targetMissing.marble > 0 && (player.resources.wood + player.resources.stone >= 3 || player.resources.gold >= 1)) || (player.virtue < 6 && basicTotal >= 2)) {
    let storeScore = targetMissing.marble > 0 ? 25 + wStore * 2.0 : 8.5 + wStore * 1.5;
    if (blockedFromGuild && player.virtue <= 4 && basicTotal >= 2) storeScore = Math.max(storeScore, 26);
    candidates.push({
      action: { type: 'place_worker', locationId: 'storehouse' },
      score: storeScore,
    });
  }

  // Guardhouse (tactical cleanup, capped below urgent guild/resource goals)
  const totalCaptured = Object.values(player.captured || {}).reduce((s, v) => s + v, 0);
  const ownPrison = state.prison[player.id] || 0;
  const bmFilled = state.blackMarket.slots.filter((s) => s !== null).length;
  if (totalCaptured > 0 || ownPrison >= 2 || (player.unpaidDebts > 0 && player.silver >= 6)) {
    let ghScore = Math.min(4, totalCaptured) * 2.6 + Math.min(4, ownPrison) * (bmFilled >= 2 ? 4.2 : 1.6);
    if (ownPrison >= 4 || player.availableWorkers <= 4) ghScore = Math.max(ghScore, 19);
    if (player.unpaidDebts > 0 && player.silver >= 6) ghScore += 3.5;
    candidates.push({ action: { type: 'place_worker', locationId: 'guardhouse' }, score: ghScore });
  }

  // Town Centre (only target sizeable stacks >= 3 or low availableWorkers)
  const captureCost = computeTownCentreCaptureCost(state, player, 0);
  if (player.silver >= captureCost) {
    let bestStack = 0;
    for (const locId of ARCH_OPEN_CIRCLE_LOCATIONS) {
      for (const opp of state.players) {
        if (locId === 'town_centre' && opp.id === player.id) continue;
        const c = state.boardWorkers[locId][opp.id] || 0;
        if (c > bestStack) bestStack = c;
      }
    }
    if (bestStack >= 3 || (bestStack >= 2 && player.availableWorkers <= 5)) {
      candidates.push({
        action: { type: 'place_worker', locationId: 'town_centre' },
        score: 4 + Math.min(5, bestStack) * (diff === 'master' ? 2.8 : 2.3),
      });
    }
  }

  // Tax Stand
  if (
    virtueInfo.canBlackMarket &&
    state.taxStand >= 3 &&
    player.silver < 15 &&
    !Object.values(state.boardWorkers.tax_stand).some((v) => v > 0)
  ) {
    candidates.push({
      action: { type: 'place_worker', locationId: 'tax_stand' },
      score: Math.min(8, state.taxStand) * 1.2 - (player.virtue <= 5 ? 5.5 : 1.0),
    });
  }

  // Black Market
  if (virtueInfo.canBlackMarket) {
    let bmDiscount = 0;
    for (const app of player.apprentices || []) {
      if (app.effect?.type === 'black_market_discount') bmDiscount += Number(app.effect.silver || 1);
    }
    for (const slotIdx of [0, 1, 2]) {
      if (state.blackMarket.slots[slotIdx] !== null) continue;
      const cost = Math.max(0, slotIdx + 1 - bmDiscount);
      if (player.silver < cost) continue;
      let bmScore = slotIdx === 1 ? 10 : slotIdx === 2 ? 12 : 9;
      if (player.characterId === 'caroline') bmScore += 3.0;
      if (player.virtue <= 5) bmScore -= 5.0;
      if (bmFilled === 2 && diff === 'master') {
        const myPrison = state.prison[player.id] || 0;
        const maxOppPrison = Math.max(
          0,
          ...state.players.filter((o) => o.id !== player.id).map((o) => state.prison[o.id] || 0)
        );
        if (maxOppPrison > myPrison + 1 && maxOppPrison >= 2) bmScore += 5.5;
      }
      candidates.push({
        action: { type: 'place_worker', locationId: 'black_market', slotIndex: slotIdx },
        score: bmScore,
      });
    }
  }

  if (diff === 'easy') {
    const guildCand = candidates.find((c) => c.action.locationId === 'guildhall');
    if (guildCand && Math.random() < 0.7) return guildCand.action;
    const sorted = [...candidates].sort((a, b) => b.score - a.score);
    const pool = sorted.slice(0, Math.min(4, sorted.length));
    return pool[Math.floor(Math.random() * pool.length)].action;
  }

  candidates.sort((a, b) => b.score - a.score);
  if (diff === 'normal' && candidates.length > 1 && Math.random() < 0.2) {
    return candidates[1].action;
  }
  return candidates[0].action;
}
