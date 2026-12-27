import { randomInt } from 'node:crypto';
import {
  STANDARD_BOT_DIFFICULTIES,
  STANDARD_BOT_DIFFICULTY_ORDER,
  normalizeBotDifficulty,
  pushCappedLog,
  shuffle,
} from './engine-utils.js';
import {
  CT_LOTS,
  CT_LOT_MAP,
  CT_SHOPS,
  CT_SHOP_ORDER,
  CT_STARTING_CASH,
  CT_TOTAL_YEARS,
  CT_YEAR_DEALS,
  getShopClusterIncome,
} from './chinatown-data.js';

export { CT_BLOCKS, CT_LOTS, CT_LOT_MAP, CT_SHOPS, CT_SHOP_ORDER, CT_YEAR_DEALS, CT_YEARS } from './chinatown-data.js';

export const CT_BOT_DIFFICULTIES = STANDARD_BOT_DIFFICULTIES;
export const CT_BOT_DIFFICULTY_ORDER = STANDARD_BOT_DIFFICULTY_ORDER;
export const normalizeChinatownBotDifficulty = normalizeBotDifficulty;

const BLOCK_NUM = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6 };

function describeLotShort(game, lotId) {
  const lot = CT_LOT_MAP[lotId];
  const dist = lot ? `ข.${BLOCK_NUM[lot.block] || lot.block}` : '';
  const shop = game.lotShops[lotId];
  if (shop && CT_SHOPS[shop.type]) {
    const m = CT_SHOPS[shop.type];
    return `#${lotId}(${dist} ${m.icon}${m.nameTh})`;
  }
  return `#${lotId}(${dist} ที่ดินเปล่า)`;
}

function describeTradeSide(game, cash, lotIds, shopIds, ownerPlayer) {
  const parts = [];
  if (cash > 0) parts.push(`$${cash}k`);
  for (const lid of lotIds) parts.push(describeLotShort(game, lid));
  for (const sid of shopIds) {
    const sh = ownerPlayer?.unplacedShops?.find((s) => s.id === sid);
    const m = sh ? CT_SHOPS[sh.type] : null;
    parts.push(m ? `${m.icon}${m.nameTh}(รอเปิด)` : 'ไทล์ร้าน');
  }
  return parts.length > 0 ? parts.join(', ') : 'ไม่มี';
}

function addLog(game, text, kind = 'info') {
  pushCappedLog(game.log, {
    id: `ct-log-${++game.logSeq}`,
    year: game.year,
    text,
    kind,
  }, 140);
}

function buildShopDeck() {
  const tiles = [];
  let seq = 1;
  for (const st of CT_SHOP_ORDER) {
    const meta = CT_SHOPS[st];
    for (let i = 0; i < meta.copies; i += 1) {
      tiles.push({ id: `s${seq++}`, type: st });
    }
  }
  return shuffle(tiles);
}

// Compute connected components of same owner + same shopType within the same block
export function computePlayerClusters(game, playerId, hypothetical = null) {
  // hypothetical: { lotOwners: Map/obj, lotShops: Map/obj }
  const getOwner = (id) => (hypothetical?.owners ? hypothetical.owners[id] : game.lotOwners[id]);
  const getShop = (id) => (hypothetical?.shops ? hypothetical.shops[id] : game.lotShops[id]);

  const visited = new Set();
  const clusters = [];
  for (const lot of CT_LOTS) {
    if (visited.has(lot.id)) continue;
    if (getOwner(lot.id) !== playerId) continue;
    const shop = getShop(lot.id);
    if (!shop) continue;
    const comp = [];
    const queue = [lot.id];
    visited.add(lot.id);
    while (queue.length > 0) {
      const cid = queue.shift();
      comp.push(cid);
      const cl = CT_LOT_MAP[cid];
      for (const nb of cl.neighbors) {
        if (visited.has(nb)) continue;
        if (getOwner(nb) === playerId && getShop(nb)?.type === shop.type) {
          visited.add(nb);
          queue.push(nb);
        }
      }
    }
    const maxSize = CT_SHOPS[shop.type].maxSize;
    clusters.push({
      type: shop.type,
      lotIds: comp,
      size: comp.length,
      maxSize,
      complete: comp.length >= maxSize,
      income: getShopClusterIncome(shop.type, comp.length),
    });
  }
  return clusters;
}

export function computePlayerAnnualIncome(game, playerId, hypothetical = null) {
  return computePlayerClusters(game, playerId, hypothetical).reduce((s, c) => s + c.income, 0);
}

export function canPlaceShopOnLot(game, playerId, lotId, shopType) {
  return Boolean(CT_LOT_MAP[lotId] && game.lotOwners[lotId] === playerId && !game.lotShops[lotId] && CT_SHOPS[shopType]);
}

function getYearDeal(playerCount, year) {
  const table = CT_YEAR_DEALS[playerCount] || CT_YEAR_DEALS[4];
  const idx = Math.max(0, Math.min(5, year - 1));
  return {
    dealLots: table.lots[idx][0],
    keepLots: table.lots[idx][1],
    dealShops: table.shops[idx],
  };
}

function startYear(game, yearNum) {
  game.year = yearNum;
  game.phase = 'choose_lots';
  game.yearSummary = null;
  game.pendingTrades = [];
  game.botOffersSentThisYear = {};

  const { dealLots, keepLots } = getYearDeal(game.players.length, yearNum);
  game.currentKeepCount = keepLots;

  for (const p of game.players) {
    p.dealtLots = [];
    p.lotsChosen = false;
    p.yearReady = false;
    for (let i = 0; i < dealLots && game.lotDeck.length > 0; i += 1) {
      p.dealtLots.push(game.lotDeck.pop());
    }
  }

  addLog(
    game,
    `🏮 เริ่มปีที่ ${yearNum}/${CT_TOTAL_YEARS} — แจกใบโฉนดที่ดินคนละ ${dealLots} ใบ (เลือกเก็บ ${keepLots} ใบ)`,
    'round'
  );
}

function startTradeBuildPhase(game) {
  const { dealShops } = getYearDeal(game.players.length, game.year);
  for (const p of game.players) {
    for (let i = 0; i < dealShops && game.shopDeck.length > 0; i += 1) {
      p.unplacedShops.push(game.shopDeck.pop());
    }
    p.yearReady = false;
  }
  game.phase = 'trade_build';
  addLog(game, `🤝 แจกไทล์ร้านค้าคนละ ${dealShops} ร้าน — เปิดตลาดเจรจา & ก่อสร้างปีที่ ${game.year}!`, 'round');
}

function cancelTradesInvolving(game, playerId) {
  for (const tr of game.pendingTrades) {
    if (tr.status === 'pending' && (tr.fromId === playerId || tr.toId === playerId)) {
      tr.status = 'cancelled';
    }
  }
  game.pendingTrades = game.pendingTrades.filter((tr) => tr.status === 'pending');
}

function resolveYearIncome(game) {
  const rows = [];
  for (const p of game.players) {
    const clusters = computePlayerClusters(game, p.id);
    const income = clusters.reduce((s, c) => s + c.income, 0);
    p.cash += income;
    const ownedLotsCount = CT_LOTS.filter((l) => game.lotOwners[l.id] === p.id).length;
    const builtShopsCount = CT_LOTS.filter((l) => game.lotOwners[l.id] === p.id && Boolean(game.lotShops[l.id])).length;
    rows.push({
      id: p.id,
      name: p.name,
      color: p.color,
      income,
      cash: p.cash,
      ownedLotsCount,
      builtShopsCount,
      completedChains: clusters.filter((c) => c.complete).length,
      clustersCount: clusters.length,
    });
  }
  rows.sort((a, b) => b.cash - a.cash || b.builtShopsCount - a.builtShopsCount || b.ownedLotsCount - a.ownedLotsCount);

  addLog(
    game,
    `💰 สรุปรายได้ปีที่ ${game.year}: ${rows.map((r) => `${r.name} +$${r.income}k (รวม $${r.cash}k)`).join(' • ')}`,
    'victory'
  );

  if (game.year >= CT_TOTAL_YEARS) {
    const topCash = rows[0].cash;
    const topShops = Math.max(...rows.filter((r) => r.cash === topCash).map((r) => r.builtShopsCount));
    game.winnerIds = rows.filter((r) => r.cash === topCash && r.builtShopsCount === topShops).map((r) => r.id);
    game.finalStandings = rows;
    game.yearSummary = { year: game.year, rows, isFinal: true };
    game.phase = 'gameover';
    const winNames = rows.filter((r) => game.winnerIds.includes(r.id)).map((r) => r.name).join(', ');
    addLog(game, `🏆 จบเกม Chinatown! ${winNames} มั่งคั่งสูงสุด $${topCash}k คว้าเจ้าพ่อเยาวราช!`, 'victory');
  } else {
    game.yearSummary = { year: game.year, rows, isFinal: false };
    game.phase = 'year_summary';
  }
}

export function createChinatownGame(lobbyPlayers, options = {}) {
  if (lobbyPlayers.length < 3 || lobbyPlayers.length > 5) {
    throw new Error('Chinatown รองรับผู้เล่น 3–5 คน');
  }
  const botDifficulty = normalizeChinatownBotDifficulty(options.botDifficulty, 'hard');
  const players = lobbyPlayers.map((lp) => ({
    id: lp.id,
    name: lp.name,
    color: lp.color,
    isBot: Boolean(lp.isBot),
    cash: CT_STARTING_CASH,
    dealtLots: [],
    lotsChosen: false,
    unplacedShops: [],
    yearReady: false,
  }));

  const game = {
    gameType: 'chinatown',
    botDifficulty,
    year: 1,
    totalYears: CT_TOTAL_YEARS,
    phase: 'choose_lots',
    currentKeepCount: 4,
    lotDeck: shuffle(CT_LOTS.map((l) => l.id)),
    shopDeck: buildShopDeck(),
    lotOwners: {},
    lotShops: {},
    pendingTrades: [],
    tradeSeq: 0,
    botOffersSentThisYear: {},
    yearSummary: null,
    finalStandings: [],
    winnerIds: [],
    players,
    log: [],
    logSeq: 0,
  };

  addLog(game, `🏮 เปิดเมือง Chinatown (${players.length} คน, 6 ปี) — ทุกคนเริ่มที่เงินทุน $${CT_STARTING_CASH}k`, 'round');
  startYear(game, 1);
  return game;
}

export function getChinatownCurrentPlayer(game) {
  if (!game || game.phase === 'gameover' || game.phase === 'year_summary') return null;
  if (game.phase === 'choose_lots') {
    return game.players.find((p) => !p.lotsChosen) || null;
  }
  if (game.phase === 'trade_build') {
    // Prioritize someone with an incoming pending trade
    const pendingTo = game.pendingTrades.find((t) => t.status === 'pending')?.toId;
    if (pendingTo) return game.players.find((p) => p.id === pendingTo) || null;
    return game.players.find((p) => !p.yearReady) || null;
  }
  return null;
}

export function applyChinatownAction(game, playerId, action) {
  if (!game) throw new Error('ไม่พบเกม Chinatown');
  const player = game.players.find((p) => p.id === playerId);
  if (!player) throw new Error('ไม่พบผู้เล่นนี้ในห้อง');
  const t = action?.type;

  if (game.phase === 'year_summary') {
    if (t !== 'next_year') throw new Error('กรุณากดเริ่มปีถัดไป');
    startYear(game, game.year + 1);
    return game;
  }

  if (game.phase === 'gameover') {
    throw new Error('เกมจบแล้ว');
  }

  if (game.phase === 'choose_lots') {
    if (t !== 'choose_lots') throw new Error('อยู่ในช่วงเลือกเก็บโฉนดที่ดิน');
    if (player.lotsChosen) throw new Error('คุณเลือกที่ดินปีนี้แล้ว');
    const chosen = Array.isArray(action.lotIds) ? [...new Set(action.lotIds.map(Number))] : [];
    const expected = Math.min(game.currentKeepCount, player.dealtLots.length);
    if (chosen.length !== expected) {
      throw new Error(`กรุณาเลือกที่ดินให้ครบ ${expected} แปลง`);
    }
    for (const lid of chosen) {
      if (!player.dealtLots.includes(lid)) throw new Error(`แปลงที่ดิน #${lid} ไม่ได้อยู่ในมือของคุณ`);
    }
    for (const lid of player.dealtLots) {
      if (chosen.includes(lid)) {
        game.lotOwners[lid] = playerId;
      } else {
        game.lotDeck.push(lid);
      }
    }
    game.lotDeck = shuffle(game.lotDeck);
    player.dealtLots = [];
    player.lotsChosen = true;
    addLog(game, `📜 ${player.name} เลือกเก็บโฉนดแปลง #${chosen.sort((a, b) => a - b).join(', #')}`, 'info');

    if (game.players.every((p) => p.lotsChosen)) {
      startTradeBuildPhase(game);
    }
    return game;
  }

  if (game.phase === 'trade_build') {
    if (t === 'place_shop') {
      const lotId = Number(action.lotId);
      const shopIdx = player.unplacedShops.findIndex((s) => s.id === action.shopId);
      if (shopIdx < 0) throw new Error('ไม่พบร้านค้านี้ในมือของคุณ');
      const shop = player.unplacedShops[shopIdx];
      if (!CT_LOT_MAP[lotId]) throw new Error('หมายเลขแปลงไม่ถูกต้อง');
      if (game.lotOwners[lotId] !== playerId) throw new Error('คุณไม่ได้เป็นเจ้าของแปลงที่ดินนี้');
      if (game.lotShops[lotId]) throw new Error('แปลงนี้มีร้านค้าเปิดอยู่แล้ว');
      if (!canPlaceShopOnLot(game, playerId, lotId, shop.type)) {
        throw new Error('ไม่สามารถวางร้านค้าที่แปลงนี้ได้');
      }
      player.unplacedShops.splice(shopIdx, 1);
      game.lotShops[lotId] = shop;
      player.yearReady = false;
      const meta = CT_SHOPS[shop.type];
      addLog(game, `🏪 ${player.name} เปิด ${meta.icon}${meta.nameTh} ที่แปลง #${lotId}`, 'info');
      return game;
    }

    if (t === 'propose_trade') {
      const toId = action.toId;
      const partner = game.players.find((p) => p.id === toId);
      if (!partner || partner.id === playerId) throw new Error('คู่เจรจาไม่ถูกต้อง');
      if (game.pendingTrades.some((tr) => tr.status === 'pending' && tr.fromId === playerId)) {
        throw new Error('คุณมีข้อเสนอที่รอคำตอบอยู่แล้ว (ยกเลิกก่อนส่งใหม่)');
      }
      const giveCash = Math.max(0, Math.floor(Number(action.giveCash || 0)));
      const wantCash = Math.max(0, Math.floor(Number(action.wantCash || 0)));
      const giveLotIds = [...new Set((action.giveLotIds || []).map(Number))];
      const wantLotIds = [...new Set((action.wantLotIds || []).map(Number))];
      const giveShopIds = [...new Set((action.giveShopIds || []).map(String))];
      const wantShopIds = [...new Set((action.wantShopIds || []).map(String))];

      const totalItems = giveCash + wantCash + giveLotIds.length + wantLotIds.length + giveShopIds.length + wantShopIds.length;
      if (totalItems <= 0) throw new Error('กรุณาใส่อย่างน้อย 1 รายการในข้อเสนอ');
      if (giveCash > player.cash) throw new Error('เงินสดของคุณไม่พอสำหรับข้อเสนอนี้');
      if (wantCash > partner.cash) throw new Error('เงินสดของคู่เจรจาไม่พอ');
      for (const lid of giveLotIds) if (game.lotOwners[lid] !== playerId) throw new Error(`คุณไม่ได้ถือโฉนด #${lid}`);
      for (const lid of wantLotIds) if (game.lotOwners[lid] !== toId) throw new Error(`${partner.name} ไม่ได้ถือโฉนด #${lid}`);
      for (const sid of giveShopIds) if (!player.unplacedShops.some((s) => s.id === sid)) throw new Error('ไม่พบร้านค้าที่จะให้');
      for (const sid of wantShopIds) if (!partner.unplacedShops.some((s) => s.id === sid)) throw new Error('ไม่พบร้านค้าที่จะขอ');

      const trade = {
        id: `tr-${++game.tradeSeq}`,
        fromId: playerId,
        toId,
        giveCash,
        giveLotIds,
        giveShopIds,
        wantCash,
        wantLotIds,
        wantShopIds,
        status: 'pending',
      };
      game.pendingTrades.push(trade);
      player.yearReady = false;
      const giveText = describeTradeSide(game, giveCash, giveLotIds, giveShopIds, player);
      const wantText = describeTradeSide(game, wantCash, wantLotIds, wantShopIds, partner);
      addLog(game, `🤝 ${player.name} ส่งข้อเสนอให้ ${partner.name}: ให้ [${giveText}] ⇄ ขอ [${wantText}]`, 'warn');
      return game;
    }

    if (t === 'respond_trade') {
      const idx = game.pendingTrades.findIndex((tr) => tr.id === action.tradeId && tr.status === 'pending');
      if (idx < 0) throw new Error('ไม่พบข้อเสนอเจรจานี้');
      const tr = game.pendingTrades[idx];
      if (tr.toId !== playerId) throw new Error('ข้อเสนอนี้ไม่ได้ส่งถึงคุณ');
      const sender = game.players.find((p) => p.id === tr.fromId);
      game.pendingTrades.splice(idx, 1);

      if (!action.accept) {
        addLog(game, `✖️ ${player.name} ปฏิเสธข้อเสนอของ ${sender?.name || '?'}`, 'info');
        return game;
      }

      // Re-validate atomically
      if (
        !sender ||
        tr.giveCash > sender.cash ||
        tr.wantCash > player.cash ||
        tr.giveLotIds.some((lid) => game.lotOwners[lid] !== sender.id) ||
        tr.wantLotIds.some((lid) => game.lotOwners[lid] !== player.id) ||
        tr.giveShopIds.some((sid) => !sender.unplacedShops.some((s) => s.id === sid)) ||
        tr.wantShopIds.some((sid) => !player.unplacedShops.some((s) => s.id === sid))
      ) {
        throw new Error('เงื่อนไขข้อเสนอไม่เป็นจริงแล้ว (ทรัพย์สินเปลี่ยนไป)');
      }

      const giveText = describeTradeSide(game, tr.giveCash, tr.giveLotIds, tr.giveShopIds, sender);
      const wantText = describeTradeSide(game, tr.wantCash, tr.wantLotIds, tr.wantShopIds, player);

      sender.cash -= tr.giveCash;
      player.cash += tr.giveCash;
      player.cash -= tr.wantCash;
      sender.cash += tr.wantCash;

      for (const lid of tr.giveLotIds) game.lotOwners[lid] = player.id;
      for (const lid of tr.wantLotIds) game.lotOwners[lid] = sender.id;

      for (const sid of tr.giveShopIds) {
        const sIdx = sender.unplacedShops.findIndex((s) => s.id === sid);
        if (sIdx >= 0) player.unplacedShops.push(sender.unplacedShops.splice(sIdx, 1)[0]);
      }
      for (const sid of tr.wantShopIds) {
        const sIdx = player.unplacedShops.findIndex((s) => s.id === sid);
        if (sIdx >= 0) sender.unplacedShops.push(player.unplacedShops.splice(sIdx, 1)[0]);
      }

      sender.yearReady = false;
      player.yearReady = false;
      // Clear any other conflicting offers touching swapped items
      cancelTradesInvolving(game, sender.id);
      cancelTradesInvolving(game, player.id);

      addLog(
        game,
        `✅ ดีลสำเร็จ! ${sender.name} [${giveText}] ⇄ ${player.name} [${wantText}]`,
        'victory'
      );
      return game;
    }

    if (t === 'cancel_trade') {
      const idx = game.pendingTrades.findIndex((tr) => tr.id === action.tradeId && tr.status === 'pending');
      if (idx < 0) throw new Error('ไม่พบข้อเสนอที่จะยกเลิก');
      if (game.pendingTrades[idx].fromId !== playerId) throw new Error('ยกเลิกได้เฉพาะข้อเสนอของคุณเอง');
      game.pendingTrades.splice(idx, 1);
      addLog(game, `↩️ ${player.name} ยกเลิกข้อเสนอเจรจา`, 'info');
      return game;
    }

    if (t === 'end_year_ready') {
      player.yearReady = true;
      cancelTradesInvolving(game, playerId);
      addLog(game, `👌 ${player.name} พร้อมรับเงินปันผลสิ้นปีที่ ${game.year}`, 'info');
      if (game.players.every((p) => p.yearReady)) {
        resolveYearIncome(game);
      }
      return game;
    }
  }

  throw new Error(`ไม่รู้จักคำสั่ง ${t}`);
}

export function sanitizeChinatownStateForPlayer(game, viewerId) {
  const isOver = game.phase === 'gameover';
  const players = game.players.map((p) => {
    const isSelf = p.id === viewerId;
    const clusters = computePlayerClusters(game, p.id);
    const annualIncome = clusters.reduce((s, c) => s + c.income, 0);
    const ownedLots = CT_LOTS.filter((l) => game.lotOwners[l.id] === p.id).map((l) => l.id);
    const builtShopsCount = ownedLots.filter((lid) => Boolean(game.lotShops[lid])).length;
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      isBot: p.isBot,
      cash: p.cash,
      dealtLots: isSelf ? [...p.dealtLots] : [],
      dealtLotsCount: p.dealtLots.length,
      lotsChosen: p.lotsChosen,
      unplacedShops: p.unplacedShops.map((s) => ({ ...s })), // shops in hand are public/negotiable in Chinatown
      ownedLots,
      builtShopsCount,
      annualIncome,
      completedChains: clusters.filter((c) => c.complete).length,
      yearReady: p.yearReady,
    };
  });

  // Compute cluster sizes per lot for map badges
  const lotClusterInfo = {};
  for (const p of game.players) {
    for (const c of computePlayerClusters(game, p.id)) {
      for (const lid of c.lotIds) {
        lotClusterInfo[lid] = { size: c.size, maxSize: c.maxSize, complete: c.complete, income: c.income };
      }
    }
  }

  return {
    gameType: 'chinatown',
    botDifficulty: game.botDifficulty,
    year: game.year,
    totalYears: CT_TOTAL_YEARS,
    phase: game.phase,
    currentKeepCount: game.currentKeepCount,
    lotDeckCount: game.lotDeck.length,
    shopDeckCount: game.shopDeck.length,
    lotOwners: { ...game.lotOwners },
    lotShops: { ...game.lotShops },
    lotClusterInfo,
    pendingTrades: game.pendingTrades.map((tr) => ({ ...tr })),
    yearSummary: game.yearSummary,
    finalStandings: game.finalStandings,
    winnerIds: [...game.winnerIds],
    players,
    log: game.log.slice(0, 70),
  };
}

function evalTradeDelta(game, player, incomingTrade) {
  const remYears = Math.max(1, CT_TOTAL_YEARS + 1 - game.year);
  const partner = game.players.find((p) => p.id === incomingTrade.fromId);
  if (!partner) return -999;

  // Before income
  const incBefore = computePlayerAnnualIncome(game, player.id);
  const cashDelta = incomingTrade.giveCash - incomingTrade.wantCash;

  // Hypothetical owners after swap
  const hypOwners = { ...game.lotOwners };
  for (const lid of incomingTrade.giveLotIds) hypOwners[lid] = player.id;
  for (const lid of incomingTrade.wantLotIds) hypOwners[lid] = partner.id;

  const incAfter = computePlayerAnnualIncome(game, player.id, { owners: hypOwners });
  // Heuristic value for empty lots & unplaced shops
  const lotValue = (lid) => {
    const nbOwned = CT_LOT_MAP[lid].neighbors.filter((nb) => hypOwners[nb] === player.id).length;
    return (10 + nbOwned * 6) * (remYears / 3);
  };
  const gainedLotsVal = incomingTrade.giveLotIds.reduce((s, lid) => s + (game.lotShops[lid] ? 10 : lotValue(lid)), 0);
  const lostLotsVal = incomingTrade.wantLotIds.reduce((s, lid) => s + (game.lotShops[lid] ? 10 : lotValue(lid)), 0);
  const shopVal = (incomingTrade.giveShopIds.length - incomingTrade.wantShopIds.length) * 14 * (remYears / 4);

  return cashDelta + (incAfter - incBefore) * remYears + (gainedLotsVal - lostLotsVal) + shopVal;
}

export function computeChinatownBotAction(game, botId) {
  if (!game || game.phase === 'gameover') return null;
  if (game.phase === 'year_summary') {
    return game.players.every((p) => p.isBot) ? { type: 'next_year' } : null;
  }
  const bot = game.players.find((p) => p.id === botId);
  if (!bot) return null;
  const diff = game.botDifficulty || 'hard';

  if (game.phase === 'choose_lots') {
    if (bot.lotsChosen) return null;
    const keep = Math.min(game.currentKeepCount, bot.dealtLots.length);
    const scored = bot.dealtLots.map((lid) => {
      const lot = CT_LOT_MAP[lid];
      const adjOwned = lot.neighbors.filter((nb) => game.lotOwners[nb] === botId).length;
      const adjDealt = lot.neighbors.filter((nb) => bot.dealtLots.includes(nb)).length;
      return { lid, score: adjOwned * 10 + adjDealt * 5 + (diff === 'easy' ? randomInt(10) : randomInt(2)) };
    });
    scored.sort((a, b) => b.score - a.score);
    return { type: 'choose_lots', lotIds: scored.slice(0, keep).map((x) => x.lid) };
  }

  if (game.phase === 'trade_build') {
    // 1. Answer incoming pending trade immediately
    const incoming = game.pendingTrades.find((tr) => tr.status === 'pending' && tr.toId === botId);
    if (incoming) {
      const ev = evalTradeDelta(game, bot, incoming);
      const threshold = diff === 'easy' ? -15 : diff === 'normal' ? -2 : 5;
      return { type: 'respond_trade', tradeId: incoming.id, accept: ev >= threshold };
    }

    // Wait if bot has an outgoing pending offer waiting
    if (game.pendingTrades.some((tr) => tr.status === 'pending' && tr.fromId === botId)) {
      return null;
    }

    if (bot.yearReady) return null;

    // 2. Place unplaced shops onto optimal owned empty lots
    const emptyOwned = CT_LOTS.filter((l) => game.lotOwners[l.id] === botId && !game.lotShops[l.id]).map((l) => l.id);
    if (emptyOwned.length > 0 && bot.unplacedShops.length > 0) {
      let bestMove = null;
      let bestScore = -1;
      for (const shop of bot.unplacedShops) {
        const maxSize = CT_SHOPS[shop.type]?.maxSize || 3;
        for (const lid of emptyOwned) {
          if (!canPlaceShopOnLot(game, botId, lid, shop.type)) continue;
          const seen = new Set([lid]);
          const q = [lid];
          while (q.length > 0) {
            const cur = q.shift();
            for (const nb of CT_LOT_MAP[cur].neighbors) {
              if (!seen.has(nb) && game.lotOwners[nb] === botId && game.lotShops[nb]?.type === shop.type) {
                seen.add(nb);
                q.push(nb);
              }
            }
          }
          const resultSize = seen.size;
          const adjSame = CT_LOT_MAP[lid].neighbors.filter(
            (nb) => game.lotOwners[nb] === botId && game.lotShops[nb]?.type === shop.type
          ).length;
          const adjEmpty = CT_LOT_MAP[lid].neighbors.filter(
            (nb) => game.lotOwners[nb] === botId && !game.lotShops[nb]
          ).length;
          const sc =
            resultSize > maxSize
              ? -100 + resultSize
              : (resultSize === maxSize ? 55 : 0) + adjSame * 30 + adjEmpty * 6 + maxSize;
          if (sc > bestScore) {
            bestScore = sc;
            bestMove = { lotId: lid, shopId: shop.id };
          }
        }
      }
      if (bestMove) return { type: 'place_shop', ...bestMove };
    }

    // 3. Optionally send 1 smart trade proposal per year
    const alreadySent = game.botOffersSentThisYear[botId] || 0;
    if (alreadySent < 1 && bot.cash >= 20 && game.year <= 5 && diff !== 'easy') {
      const targetLots = CT_LOTS.filter((l) => game.lotOwners[l.id] && game.lotOwners[l.id] !== botId && !game.lotShops[l.id]);
      for (const tl of targetLots) {
        const adjMine = tl.neighbors.filter((nb) => game.lotOwners[nb] === botId);
        if (adjMine.length >= 2) {
          const ownerId = game.lotOwners[tl.id];
          const partner = game.players.find((p) => p.id === ownerId);
          if (!partner || partner.yearReady) continue;
          const busy = game.pendingTrades.some((tr) => tr.fromId === ownerId || tr.toId === ownerId);
          if (busy) continue;
          game.botOffersSentThisYear[botId] = alreadySent + 1;
          return {
            type: 'propose_trade',
            toId: ownerId,
            giveCash: Math.min(bot.cash, 20),
            giveLotIds: [],
            giveShopIds: [],
            wantCash: 0,
            wantLotIds: [tl.id],
            wantShopIds: [],
          };
        }
      }
    }

    // 4. Mark ready
    return { type: 'end_year_ready' };
  }

  return null;
}
