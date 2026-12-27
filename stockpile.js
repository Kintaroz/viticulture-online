import { randomInt } from 'node:crypto';
import {
  STANDARD_BOT_DIFFICULTIES,
  STANDARD_BOT_DIFFICULTY_ORDER,
  normalizeBotDifficulty,
  pushCappedLog,
  shuffle,
} from './engine-utils.js';

export const SP_BOT_DIFFICULTIES = STANDARD_BOT_DIFFICULTIES;
export const SP_BOT_DIFFICULTY_ORDER = STANDARD_BOT_DIFFICULTY_ORDER;
export const normalizeStockpileBotDifficulty = normalizeBotDifficulty;

export const SP_COMPANY_ORDER = ['amber', 'blue', 'crimson', 'emerald', 'purple', 'silver'];

export const SP_COMPANIES = {
  amber: { id: 'amber', name: 'A-Bank', nameTh: 'ธนาคารเอแบงก์', nameZh: 'A银行', color: '#d97706', icon: '🏦' },
  blue: { id: 'blue', name: 'BlueChip Tech', nameTh: 'บลูชิปเทค', nameZh: '蓝筹科技', color: '#2563eb', icon: '💻' },
  crimson: { id: 'crimson', name: 'Crimson Oil', nameTh: 'คริมสันออยล์', nameZh: '赤红石油', color: '#dc2626', icon: '🛢️' },
  emerald: { id: 'emerald', name: 'Emerald Rail', nameTh: 'เอเมอรัลด์เรล', nameZh: '翡翠铁路', color: '#16a34a', icon: '🚂' },
  purple: { id: 'purple', name: 'Royal Pharma', nameTh: 'รอยัลฟาร์มา', nameZh: '皇家医药', color: '#9333ea', icon: '💊' },
  silver: { id: 'silver', name: 'Silver Motors', nameTh: 'ซิลเวอร์มอเตอร์ส', nameZh: '银翼汽车', color: '#0891b2', icon: '🚗' },
};

export const SP_INVESTORS = {
  insider: {
    id: 'insider',
    name: 'The Insider',
    nameTh: 'เจ้าพ่อวงใน',
    nameZh: '内幕大亨',
    icon: '🕵️',
    powerTh: 'ต้นรอบแอบดูพยากรณ์ลับเพิ่มอีก 1 บริษัท (ถ้าเห็นครบแล้วรับ +$1k)',
    powerZh: '每轮开始额外偷看 1 家隐藏预测（若全公开则获 +$1k）',
  },
  baron: {
    id: 'baron',
    name: 'Dividend Baron',
    nameTh: 'เจ้าสัวปันผล',
    nameZh: '分红男爵',
    icon: '💰',
    powerTh: 'รับเงินปันผลเพิ่ม +$1k ต่อหุ้น ทุกครั้งที่บริษัทจ่าย DIV',
    powerZh: '每当公司派发 DIV 红利，每股额外获 +$1k',
  },
  bargain: {
    id: 'bargain',
    name: 'Bargain Hunter',
    nameTh: 'นักล่าของถูก',
    nameZh: '抄底猎手',
    icon: '🏷️',
    powerTh: 'ลดราคาประมูลลง -$1k ทันทีเมื่อชนะกองที่ประมูลตั้งแต่ $2k ขึ้นไป',
    powerZh: '竞拍中标价 ≥ $2k 时实付立减 $1k',
  },
  shark: {
    id: 'shark',
    name: 'Fast Trader',
    nameTh: 'พ่อค้าหุ้นไว',
    nameZh: '快手操盘',
    icon: '⚡',
    powerTh: 'รับโบนัส +$1k รอบละ 1 ครั้ง หากขายหุ้นอย่างน้อย 1 ใบในช่วงขายหุ้น',
    powerZh: '每轮出售阶段若卖出 ≥1 股，获 +$1k 奖励',
  },
  tycoon: {
    id: 'tycoon',
    name: 'Cash Tycoon',
    nameTh: 'มหาเศรษฐีเริ่มต้น',
    nameZh: '现金巨富',
    icon: '🎩',
    powerTh: 'เริ่มต้นเกมด้วยเงินสด $23k (แทน $20k)',
    powerZh: '开局拥有 $23k 现金（普通玩家为 $20k）',
  },
  split_king: {
    id: 'split_king',
    name: 'Split King',
    nameTh: 'ราชาแตกพาร์',
    nameZh: '拆股之王',
    icon: '👑',
    powerTh: 'รับโบนัส +$3k ทุกครั้งที่หุ้นที่คุณถืออยู่เกิดการแตกพาร์ (SPLIT!)',
    powerZh: '每当你持有的股票触发拆股 (SPLIT!)，额外获 +$3k',
  },
};

export const SP_INVESTOR_ORDER = Object.keys(SP_INVESTORS);

export const SP_FORECAST_POOL = [
  { id: 'p4', delta: 4, label: '+4' },
  { id: 'p3a', delta: 3, label: '+3' },
  { id: 'p3b', delta: 3, label: '+3' },
  { id: 'p2a', delta: 2, label: '+2' },
  { id: 'p2b', delta: 2, label: '+2' },
  { id: 'p1', delta: 1, label: '+1' },
  { id: 'm1', delta: -1, label: '-1' },
  { id: 'm2a', delta: -2, label: '-2' },
  { id: 'm2b', delta: -2, label: '-2' },
  { id: 'm3a', delta: -3, label: '-3' },
  { id: 'm3b', delta: -3, label: '-3' },
  { id: 'm4', delta: -4, label: '-4' },
  { id: 'div1', delta: 0, isDiv: true, label: 'DIV' },
  { id: 'div2', delta: 0, isDiv: true, label: 'DIV' },
];

export const SP_ROUNDS_BY_PLAYERS = {
  2: 6,
  3: 6,
  4: 5,
  5: 4,
};

export const SP_STARTING_CASH = 20;
export const SP_STARTING_PRICE = 5;
export const SP_MAJORITY_BONUS = 10;
export const SP_DIV_AMOUNT = 2;

function addLog(game, text, kind = 'info') {
  pushCappedLog(game.log, {
    id: `sp-log-${++game.logSeq}`,
    round: game.round,
    text,
    kind,
  }, 120);
}

function buildMarketDeck() {
  const cards = [];
  let seq = 1;
  for (const cid of SP_COMPANY_ORDER) {
    for (let i = 0; i < 10; i += 1) {
      cards.push({ id: `c${seq++}`, kind: 'stock', companyId: cid });
    }
  }
  for (let i = 0; i < 4; i += 1) {
    cards.push({ id: `c${seq++}`, kind: 'fee', amount: 1, label: 'ค่าธรรมเนียม -$1k' });
  }
  for (let i = 0; i < 4; i += 1) {
    cards.push({ id: `c${seq++}`, kind: 'fee', amount: 2, label: 'ค่าธรรมเนียม -$2k' });
  }
  for (let i = 0; i < 5; i += 1) {
    cards.push({ id: `c${seq++}`, kind: 'boom', delta: 2, label: 'ข่าวดี BOOM +2' });
  }
  for (let i = 0; i < 5; i += 1) {
    cards.push({ id: `c${seq++}`, kind: 'bust', delta: -2, label: 'ข่าวร้าย BUST -2' });
  }
  return shuffle(cards);
}

function drawMarketCard(game) {
  if (game.deck.length === 0) {
    if (game.discard.length === 0) {
      // Fallback safety: should not happen with 78-card deck and <=5 players
      return { id: `fx-${randomInt(1e9)}`, kind: 'fee', amount: 1, label: 'ค่าธรรมเนียม -$1k' };
    }
    game.deck = shuffle(game.discard);
    game.discard = [];
    addLog(game, '🔄 สับกองทิ้งกลับเข้าเป็นกองจั่วตลาดหุ้นใหม่', 'round');
  }
  return game.deck.pop();
}

function emptyHoldings() {
  const h = {};
  for (const cid of SP_COMPANY_ORDER) h[cid] = 0;
  return h;
}

export function computeNetWorth(game, player) {
  let stockValue = 0;
  let totalShares = 0;
  for (const cid of SP_COMPANY_ORDER) {
    const qty = player.holdings[cid] || 0;
    stockValue += qty * (game.prices[cid] || 0);
    totalShares += qty;
  }
  return { cash: player.cash, stockValue, totalShares, netWorth: player.cash + stockValue };
}

function applyPriceDelta(game, cid, delta, sourceLabel) {
  const comp = SP_COMPANIES[cid];
  const before = game.prices[cid];
  let after = before + delta;
  let event = null;
  if (after > 10) {
    // Stock Split!
    after = 6;
    game.prices[cid] = after;
    const splitWinners = [];
    for (const p of game.players) {
      if ((p.holdings[cid] || 0) > 0) {
        p.holdings[cid] *= 2;
        if (game.investorPowers && p.investorId === 'split_king') {
          p.cash += 3;
          splitWinners.push(`${p.name} (+$3k ราชาแตกพาร์)`);
        } else {
          splitWinners.push(p.name);
        }
      }
    }
    event = { kind: 'split', companyId: cid, before, after, holders: splitWinners };
    addLog(
      game,
      `📈 ${comp.icon} ${comp.name} ${sourceLabel} (${before}→>10) 💥 แตกพาร์ (SPLIT)! หุ้นทุกคนเพิ่ม 2 เท่า ราคาตั้งต้นใหม่ที่ $6k`,
      'victory'
    );
    if (splitWinners.length) {
      addLog(game, `✨ ผู้ถือหุ้นที่ได้รับโบนัสแตกพาร์ ${comp.name}: ${splitWinners.join(', ')}`, 'info');
    }
  } else if (after < 1) {
    // Bankruptcy!
    after = 5;
    game.prices[cid] = after;
    const wiped = [];
    for (const p of game.players) {
      if ((p.holdings[cid] || 0) > 0) {
        wiped.push(`${p.name} (-${p.holdings[cid]})`);
        p.holdings[cid] = 0;
      }
    }
    event = { kind: 'bankrupt', companyId: cid, before, after, wiped };
    addLog(
      game,
      `📉 ${comp.icon} ${comp.name} ${sourceLabel} (${before}→<1) 💀 ล้มละลาย! หุ้นทั้งหมดถูกล้างเป็น 0 ราคาตั้งต้นใหม่ที่ $5k`,
      'danger'
    );
    if (wiped.length) {
      addLog(game, `⚠️ ผู้ถือหุ้นที่ถูกล้างพอร์ต ${comp.name}: ${wiped.join(', ')}`, 'danger');
    }
  } else {
    game.prices[cid] = after;
    const arrow = delta > 0 ? '▲' : delta < 0 ? '▼' : '•';
    addLog(game, `${arrow} ${comp.icon} ${comp.name} ${sourceLabel}: $${before}k → $${after}k`, delta >= 0 ? 'info' : 'warn');
  }
  return event;
}

function setupRound(game, roundNum) {
  game.round = roundNum;
  game.phase = 'supply';
  game.roundSummary = null;
  game.lastAuctionSummary = null;
  game.soldThisRound = {};
  game.supplySubmitted = {};
  game.demandQueue = [];
  game.actionQueue = [];
  game.sellingQueue = [];
  game.winningBids = [];

  // Rotate starting player each round
  game.startPlayerIndex = (roundNum - 1) % game.players.length;

  // Assign forecasts (1 per company)
  const pool = shuffle(SP_FORECAST_POOL);
  game.forecasts = {};
  const shuffledComps = shuffle(SP_COMPANY_ORDER);
  for (let i = 0; i < SP_COMPANY_ORDER.length; i += 1) {
    game.forecasts[SP_COMPANY_ORDER[i]] = { ...pool[i], revealed: false };
  }

  const publicCount = game.players.length >= 5 ? 1 : 2;
  game.publicForecastCompanies = shuffledComps.slice(0, publicCount);
  for (const cid of game.publicForecastCompanies) {
    game.forecasts[cid].revealed = true;
  }

  const nonPublic = shuffledComps.slice(publicCount);
  const assignedPrivate = new Set();
  for (let i = 0; i < game.players.length; i += 1) {
    const p = game.players[(game.startPlayerIndex + i) % game.players.length];
    p.privateForecasts = [];
    p.supplyHand = [drawMarketCard(game), drawMarketCard(game)];
    p.supplyDone = false;
    p.soldDone = false;
    p.actionDone = false;
    // Pick distinct non-public company if available
    const avail = nonPublic.filter((c) => !assignedPrivate.has(c));
    const pickList = avail.length > 0 ? avail : nonPublic;
    if (pickList.length > 0) {
      const cid = pickList[i % pickList.length];
      p.privateForecasts.push(cid);
      assignedPrivate.add(cid);
    }
  }

  // Investor power: The Insider peeks 1 extra hidden forecast (or +$1k cash)
  if (game.investorPowers) {
    for (const p of game.players) {
      if (p.investorId === 'insider') {
        const extraAvail = nonPublic.filter((c) => !p.privateForecasts.includes(c));
        if (extraAvail.length > 0) {
          const cid = extraAvail[randomInt(extraAvail.length)];
          p.privateForecasts.push(cid);
        } else {
          p.cash += 1;
          addLog(game, `🕵️ ${p.name} (เจ้าพ่อวงใน) เห็นข้อมูลครบแล้ว รับ +$1k`, 'info');
        }
      }
    }
  }

  // Build stockpiles (1 face-up market card each)
  const pileCount = Math.max(3, game.players.length);
  game.piles = [];
  for (let i = 0; i < pileCount; i += 1) {
    game.piles.push({
      idx: i,
      cards: [{ ...drawMarketCard(game), faceUp: true, placedBy: null }],
      bidderId: null,
      bidAmount: null,
    });
  }

  const pubText = game.publicForecastCompanies
    .map((cid) => `${SP_COMPANIES[cid].icon}${SP_COMPANIES[cid].name} ${game.forecasts[cid].label}`)
    .join(' • ');
  addLog(game, `🔔 เริ่มรอบที่ ${roundNum}/${game.totalRounds} — ข่าวสาธารณะ: ${pubText}`, 'round');
}

export function createStockpileGame(lobbyPlayers, options = {}) {
  if (lobbyPlayers.length < 2 || lobbyPlayers.length > 5) {
    throw new Error('Stockpile รองรับผู้เล่น 2–5 คน');
  }
  const botDifficulty = normalizeStockpileBotDifficulty(options.botDifficulty, 'hard');
  const investorPowers = options.investorPowers !== false;
  const investorPool = investorPowers ? shuffle(SP_INVESTOR_ORDER) : [];
  const starterComps = shuffle(SP_COMPANY_ORDER);

  const players = lobbyPlayers.map((lp, idx) => {
    const investorId = investorPowers ? investorPool[idx] : null;
    const holdings = emptyHoldings();
    const starterCid = starterComps[idx % starterComps.length];
    holdings[starterCid] = 1;
    return {
      id: lp.id,
      name: lp.name,
      color: lp.color,
      isBot: Boolean(lp.isBot),
      investorId,
      cash: investorId === 'tycoon' ? SP_STARTING_CASH + 3 : SP_STARTING_CASH,
      holdings,
      actionCards: [],
      supplyHand: [],
      supplyDone: false,
      privateForecasts: [],
      soldDone: false,
      actionDone: false,
    };
  });

  const prices = {};
  for (const cid of SP_COMPANY_ORDER) prices[cid] = SP_STARTING_PRICE;

  const game = {
    gameType: 'stockpile',
    botDifficulty,
    investorPowers,
    round: 1,
    totalRounds: SP_ROUNDS_BY_PLAYERS[players.length] || 5,
    phase: 'supply',
    startPlayerIndex: 0,
    prices,
    deck: buildMarketDeck(),
    discard: [],
    piles: [],
    forecasts: {},
    publicForecastCompanies: [],
    demandQueue: [],
    actionQueue: [],
    sellingQueue: [],
    soldThisRound: {},
    lastAuctionSummary: null,
    roundSummary: null,
    winnerIds: [],
    majorityAwards: [],
    finalStandings: [],
    players,
    log: [],
    logSeq: 0,
  };

  // Remove starter shares from deck so total supply stays authentic (10 per company)
  for (const p of players) {
    for (const cid of SP_COMPANY_ORDER) {
      if (p.holdings[cid] > 0) {
        const idx = game.deck.findIndex((c) => c.kind === 'stock' && c.companyId === cid);
        if (idx >= 0) game.deck.splice(idx, 1);
      }
    }
  }

  addLog(
    game,
    `📈 เปิดตลาด Stockpile (${players.length} คน, ${game.totalRounds} รอบ)${investorPowers ? ' • เปิดพลังนักลงทุน' : ''}`,
    'round'
  );
  setupRound(game, 1);
  return game;
}

export function getStockpileCurrentPlayer(game) {
  if (!game || game.phase === 'gameover' || game.phase === 'round_summary') return null;
  if (game.phase === 'supply') {
    return game.players.find((p) => !p.supplyDone) || null;
  }
  if (game.phase === 'demand') {
    const pid = game.demandQueue[0];
    return pid ? game.players.find((p) => p.id === pid) || null : null;
  }
  if (game.phase === 'action') {
    const pid = game.actionQueue[0];
    return pid ? game.players.find((p) => p.id === pid) || null : null;
  }
  if (game.phase === 'selling') {
    const pid = game.sellingQueue[0];
    return pid ? game.players.find((p) => p.id === pid) || null : null;
  }
  return null;
}

function cardLabel(card) {
  if (!card) return '?';
  if (card.kind === 'stock') return `${SP_COMPANIES[card.companyId].icon}${SP_COMPANIES[card.companyId].name}`;
  if (card.kind === 'fee') return `💸 -$${card.amount}k`;
  if (card.kind === 'boom') return '🚀 BOOM +2';
  if (card.kind === 'bust') return '💣 BUST -2';
  return '?';
}

function startDemandPhase(game) {
  game.phase = 'demand';
  game.demandQueue = [];
  for (let i = 0; i < game.players.length; i += 1) {
    game.demandQueue.push(game.players[(game.startPlayerIndex + i) % game.players.length].id);
  }
  addLog(game, '🔨 เข้าสู่ช่วงประมูลกองหุ้น (Demand Phase)', 'round');
}

function resolveDemandAndAdvance(game) {
  const claimedLogs = [];
  const auctionResults = [];
  for (const pile of game.piles) {
    const revealedCards = pile.cards.map((rawCard) => ({
      kind: rawCard.kind,
      companyId: rawCard.companyId || null,
      amount: rawCard.amount || null,
      delta: rawCard.delta || null,
      label: rawCard.label || null,
      wasFaceDown: !rawCard.faceUp,
    }));

    if (!pile.bidderId) {
      // Unclaimed extra pile goes to discard
      for (const c of pile.cards) game.discard.push({ ...c, faceUp: undefined, placedBy: undefined });
      auctionResults.push({
        pileIdx: pile.idx,
        winnerId: null,
        winnerName: null,
        winnerColor: null,
        winnerInvestorId: null,
        bidAmount: null,
        paidAmount: 0,
        discounted: false,
        totalFeePaid: 0,
        cards: revealedCards,
      });
      pile.cards = [];
      continue;
    }
    const winner = game.players.find((p) => p.id === pile.bidderId);
    let cost = pile.bidAmount || 0;
    let discounted = false;
    if (game.investorPowers && winner.investorId === 'bargain' && cost >= 2) {
      cost = Math.max(0, cost - 1);
      discounted = true;
    }
    winner.cash = Math.max(0, winner.cash - cost);

    const gained = [];
    let totalFeePaid = 0;
    for (const rawCard of pile.cards) {
      const c = { ...rawCard };
      delete c.faceUp;
      delete c.placedBy;
      if (c.kind === 'stock') {
        winner.holdings[c.companyId] = (winner.holdings[c.companyId] || 0) + 1;
        gained.push(cardLabel(c));
      } else if (c.kind === 'fee') {
        const fee = c.amount || 1;
        winner.cash = Math.max(0, winner.cash - fee);
        totalFeePaid += fee;
        gained.push(`-$${fee}k`);
        game.discard.push(c);
      } else if (c.kind === 'boom' || c.kind === 'bust') {
        winner.actionCards.push(c);
        gained.push(cardLabel(c));
      }
    }
    auctionResults.push({
      pileIdx: pile.idx,
      winnerId: winner.id,
      winnerName: winner.name,
      winnerColor: winner.color,
      winnerInvestorId: winner.investorId || null,
      bidAmount: pile.bidAmount,
      paidAmount: cost,
      discounted,
      totalFeePaid,
      cards: revealedCards,
    });
    claimedLogs.push(
      `${winner.name} คว้ากอง ${pile.idx + 1} จ่าย $${cost}k${discounted ? ' (ลด -$1k)' : ''} ได้ [${gained.join(', ')}]`
    );
    pile.cards = [];
  }
  game.lastAuctionSummary = { round: game.round, results: auctionResults };
  for (const line of claimedLogs) addLog(game, `📦 ${line}`, 'info');

  // Build action phase queue (players with boom/bust cards)
  const actQ = [];
  for (let i = 0; i < game.players.length; i += 1) {
    const p = game.players[(game.startPlayerIndex + i) % game.players.length];
    if (p.actionCards.length > 0) actQ.push(p.id);
  }
  if (actQ.length > 0) {
    game.actionQueue = actQ;
    game.phase = 'action';
    addLog(game, '⚡ ช่วงใช้การ์ดข่าวด่วน BOOM / BUST', 'round');
  } else {
    startSellingPhase(game);
  }
}

function startSellingPhase(game) {
  game.phase = 'selling';
  game.sellingQueue = [];
  for (let i = 0; i < game.players.length; i += 1) {
    const p = game.players[(game.startPlayerIndex + i) % game.players.length];
    p.soldDone = false;
    game.sellingQueue.push(p.id);
  }
  addLog(game, '💵 ช่วงขายหุ้น (Selling Phase) — ขายตามราคาปัจจุบันหรือถือต่อรอข่าว', 'round');
}

function resolveForecastsAndEndRound(game) {
  const forecastResults = [];
  for (const cid of SP_COMPANY_ORDER) {
    const f = game.forecasts[cid];
    f.revealed = true;
    const comp = SP_COMPANIES[cid];
    const beforePrice = game.prices[cid];
    const isPublic = game.publicForecastCompanies.includes(cid);
    const insiderHolders = game.players
      .filter((p) => p.privateForecasts.includes(cid))
      .map((p) => ({ id: p.id, name: p.name, color: p.color }));

    if (f.isDiv) {
      const payouts = [];
      for (const p of game.players) {
        const qty = p.holdings[cid] || 0;
        if (qty > 0) {
          const perShare = SP_DIV_AMOUNT + (game.investorPowers && p.investorId === 'baron' ? 1 : 0);
          const amt = qty * perShare;
          p.cash += amt;
          payouts.push(`${p.name} +$${amt}k`);
        }
      }
      addLog(
        game,
        `💰 ${comp.icon} ${comp.name} จ่ายปันผล (DIV): ${payouts.length ? payouts.join(', ') : 'ไม่มีผู้ถือหุ้น'}`,
        'victory'
      );
      forecastResults.push({
        companyId: cid,
        label: 'DIV',
        delta: 0,
        isDiv: true,
        beforePrice,
        afterPrice: game.prices[cid],
        rawAfter: beforePrice,
        event: null,
        payouts,
        isPublic,
        insiderHolders,
      });
    } else {
      const ev = applyPriceDelta(game, cid, f.delta, `พยากรณ์ (${f.label})`);
      forecastResults.push({
        companyId: cid,
        label: f.label,
        delta: f.delta,
        isDiv: false,
        beforePrice,
        afterPrice: game.prices[cid],
        rawAfter: beforePrice + f.delta,
        event: ev,
        payouts: [],
        isPublic,
        insiderHolders,
      });
    }
  }

  const insiderReveals = game.players.map((p) => ({
    playerId: p.id,
    playerName: p.name,
    color: p.color,
    investorId: p.investorId || null,
    companies: p.privateForecasts.map((cid) => ({
      companyId: cid,
      label: game.forecasts[cid]?.label || '?',
      delta: game.forecasts[cid]?.delta || 0,
      isDiv: Boolean(game.forecasts[cid]?.isDiv),
    })),
  }));

  if (game.round >= game.totalRounds) {
    finalizeGame(game, forecastResults, insiderReveals);
    return;
  }

  const standings = game.players
    .map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      ...computeNetWorth(game, p),
    }))
    .sort((a, b) => b.netWorth - a.netWorth || b.cash - a.cash);

  game.roundSummary = {
    round: game.round,
    forecastResults,
    insiderReveals,
    publicForecastCompanies: [...game.publicForecastCompanies],
    standings,
  };
  game.phase = 'round_summary';
  addLog(game, `🔔 จบรอบที่ ${game.round}/${game.totalRounds} — เปิดผลพยากรณ์ครบทั้ง 6 บริษัทแล้ว!`, 'round');
}

function finalizeGame(game, lastForecastResults = [], insiderReveals = []) {
  // Majority Shareholder Bonus (+$10k per company, ties split rounded down to $1k)
  const majorityAwards = [];
  for (const cid of SP_COMPANY_ORDER) {
    const comp = SP_COMPANIES[cid];
    let maxQty = 0;
    for (const p of game.players) {
      if ((p.holdings[cid] || 0) > maxQty) maxQty = p.holdings[cid];
    }
    if (maxQty <= 0) continue;
    const leaders = game.players.filter((p) => p.holdings[cid] === maxQty);
    const awardEach = Math.floor(SP_MAJORITY_BONUS / leaders.length);
    for (const l of leaders) l.cash += awardEach;
    majorityAwards.push({
      companyId: cid,
      shares: maxQty,
      winners: leaders.map((l) => l.name),
      winnerIds: leaders.map((l) => l.id),
      bonusEach: awardEach,
    });
    addLog(
      game,
      `🏅 โบนัสผู้ถือหุ้นใหญ่ ${comp.icon} ${comp.name} (${maxQty} หุ้น): ${leaders.map((l) => l.name).join(', ')} คนละ +$${awardEach}k`,
      'victory'
    );
  }

  // Liquidate all remaining shares at final prices
  const finalStandings = game.players.map((p) => {
    const nw = computeNetWorth(game, p);
    const finalCash = nw.cash + nw.stockValue;
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      investorId: p.investorId,
      cashBeforeLiquidate: nw.cash,
      stockValue: nw.stockValue,
      totalShares: nw.totalShares,
      majorityBonus: majorityAwards
        .filter((m) => m.winnerIds.includes(p.id))
        .reduce((s, m) => s + m.bonusEach, 0),
      netWorth: finalCash,
    };
  });
  finalStandings.sort(
    (a, b) => b.netWorth - a.netWorth || b.cashBeforeLiquidate - a.cashBeforeLiquidate || b.totalShares - a.totalShares
  );

  // Zero out holdings after liquidation
  for (const p of game.players) {
    const nw = computeNetWorth(game, p);
    p.cash = nw.netWorth;
    p.holdings = emptyHoldings();
  }

  const topScore = finalStandings[0].netWorth;
  game.winnerIds = finalStandings.filter((s) => s.netWorth === topScore).map((s) => s.id);
  game.majorityAwards = majorityAwards;
  game.finalStandings = finalStandings;
  game.roundSummary = {
    round: game.round,
    forecastResults: lastForecastResults,
    insiderReveals,
    publicForecastCompanies: [...game.publicForecastCompanies],
    standings: finalStandings,
    majorityAwards,
    isFinal: true,
  };
  game.phase = 'gameover';
  const winNames = finalStandings
    .filter((s) => game.winnerIds.includes(s.id))
    .map((s) => s.name)
    .join(', ');
  addLog(game, `🏆 จบเกม Stockpile! ${winNames} มั่งคั่งสูงสุด $${topScore}k คว้าแชมป์ตลาดหุ้น!`, 'victory');
}

export function applyStockpileAction(game, playerId, action) {
  if (!game) throw new Error('ไม่พบเกม Stockpile');
  const player = game.players.find((p) => p.id === playerId);
  if (!player) throw new Error('ไม่พบผู้เล่นนี้ในห้อง');
  const t = action?.type;

  if (game.phase === 'round_summary') {
    if (t !== 'next_round') throw new Error('กรุณากดเริ่มรอบถัดไป');
    setupRound(game, game.round + 1);
    return game;
  }

  if (game.phase === 'gameover') {
    throw new Error('เกมจบแล้ว');
  }

  if (game.phase === 'supply') {
    if (t !== 'place_supply') throw new Error('อยู่ในช่วงวางการ์ดจัดกอง (Supply)');
    if (player.supplyDone) throw new Error('คุณวางการ์ดรอบนี้เสร็จแล้ว');
    const { faceUpCardId, faceUpPileIdx, faceDownCardId, faceDownPileIdx } = action;
    const cUp = player.supplyHand.find((c) => c.id === faceUpCardId);
    const cDown = player.supplyHand.find((c) => c.id === faceDownCardId);
    if (!cUp || !cDown || cUp.id === cDown.id) {
      throw new Error('กรุณาเลือกการ์ดหงาย 1 ใบ และการ์ดคว่ำ 1 ใบให้ครบและไม่ซ้ำกัน');
    }
    const pUp = game.piles[faceUpPileIdx];
    const pDown = game.piles[faceDownPileIdx];
    if (!pUp || !pDown) throw new Error('หมายเลขกองหุ้นไม่ถูกต้อง');

    pUp.cards.push({ ...cUp, faceUp: true, placedBy: player.id });
    pDown.cards.push({ ...cDown, faceUp: false, placedBy: player.id });
    player.supplyHand = [];
    player.supplyDone = true;
    addLog(
      game,
      `📥 ${player.name} วางการ์ดหงาย [${cardLabel(cUp)}] ลงกอง ${faceUpPileIdx + 1} และวางการ์ดลับ 1 ใบลงกอง ${faceDownPileIdx + 1}`,
      'info'
    );

    if (game.players.every((p) => p.supplyDone)) {
      startDemandPhase(game);
    }
    return game;
  }

  if (game.phase === 'demand') {
    if (t !== 'place_bid') throw new Error('อยู่ในช่วงประมูลกองหุ้น (Demand)');
    if (game.demandQueue[0] !== playerId) throw new Error('ยังไม่ถึงตาประมูลของคุณ');
    const pileIdx = Number(action.pileIdx);
    const amount = Math.floor(Number(action.amount));
    const pile = game.piles[pileIdx];
    if (!pile) throw new Error('หมายเลขกองหุ้นไม่ถูกต้อง');
    if (pile.bidderId === playerId) throw new Error('คุณกำลังนำประมูลกองนี้อยู่แล้ว');
    if (!Number.isFinite(amount) || amount < 0) throw new Error('ราคาประมูลต้องไม่ติดลบ');
    if (amount > player.cash) throw new Error(`เงินสดไม่พอ (คุณมี $${player.cash}k)`);

    const prevBidderId = pile.bidderId;
    const prevAmount = pile.bidAmount;
    if (prevBidderId !== null && amount <= prevAmount) {
      throw new Error(`ต้องเสนอราคาสูงกว่า $${prevAmount}k เพื่อแย่งกองนี้`);
    }

    game.demandQueue.shift();
    pile.bidderId = playerId;
    pile.bidAmount = amount;
    if (prevBidderId) {
      const displaced = game.players.find((p) => p.id === prevBidderId);
      game.demandQueue.push(prevBidderId);
      addLog(
        game,
        `🔨 ${player.name} แย่งกอง ${pileIdx + 1} ด้วยราคา $${amount}k (แซง ${displaced?.name || '?'} ที่ $${prevAmount}k)`,
        'warn'
      );
    } else {
      addLog(game, `🔨 ${player.name} เสนอ $${amount}k บนกอง ${pileIdx + 1}`, 'info');
    }

    if (game.demandQueue.length === 0) {
      resolveDemandAndAdvance(game);
    }
    return game;
  }

  if (game.phase === 'action') {
    if (t !== 'play_action_card') throw new Error('อยู่ในช่วงใช้การ์ด BOOM / BUST');
    if (game.actionQueue[0] !== playerId) throw new Error('ยังไม่ถึงตาใช้การ์ดของคุณ');
    const cardIdx = player.actionCards.findIndex((c) => c.id === action.cardId);
    if (cardIdx < 0) throw new Error('ไม่พบการ์ดข่าวด่วนใบนี้');
    const cid = action.companyId;
    if (!SP_COMPANIES[cid]) throw new Error('กรุณาเลือกบริษัทที่ถูกต้อง');

    const [card] = player.actionCards.splice(cardIdx, 1);
    game.discard.push(card);
    applyPriceDelta(game, cid, card.delta, `จาก ${card.kind === 'boom' ? 'BOOM +2' : 'BUST -2'} โดย ${player.name}`);

    if (player.actionCards.length === 0) {
      game.actionQueue.shift();
    }
    if (game.actionQueue.length === 0) {
      startSellingPhase(game);
    }
    return game;
  }

  if (game.phase === 'selling') {
    if (t !== 'sell_stocks') throw new Error('อยู่ในช่วงขายหุ้น (Selling)');
    if (game.sellingQueue[0] !== playerId) throw new Error('ยังไม่ถึงตาขายหุ้นของคุณ');
    const sells = action.sells && typeof action.sells === 'object' ? action.sells : {};
    let totalSold = 0;
    let earned = 0;
    const soldParts = [];

    // Validate first before mutating
    for (const [cid, rawQty] of Object.entries(sells)) {
      const qty = Math.floor(Number(rawQty || 0));
      if (qty <= 0) continue;
      if (!SP_COMPANIES[cid]) throw new Error('รหัสบริษัทไม่ถูกต้อง');
      if ((player.holdings[cid] || 0) < qty) {
        throw new Error(`หุ้น ${SP_COMPANIES[cid].name} ไม่พอสำหรับขาย ${qty} ใบ`);
      }
    }

    for (const [cid, rawQty] of Object.entries(sells)) {
      const qty = Math.floor(Number(rawQty || 0));
      if (qty <= 0) continue;
      player.holdings[cid] -= qty;
      const gain = qty * game.prices[cid];
      earned += gain;
      totalSold += qty;
      soldParts.push(`${SP_COMPANIES[cid].icon}${qty}×$${game.prices[cid]}k`);
      for (let i = 0; i < qty; i += 1) {
        game.discard.push({ id: `sold-${game.round}-${randomInt(1e9)}`, kind: 'stock', companyId: cid });
      }
    }

    let traderBonus = 0;
    if (totalSold > 0 && game.investorPowers && player.investorId === 'shark' && !game.soldThisRound[playerId]) {
      traderBonus = 1;
      game.soldThisRound[playerId] = true;
    }

    player.cash += earned + traderBonus;
    player.soldDone = true;
    game.sellingQueue.shift();

    if (totalSold > 0) {
      addLog(
        game,
        `💵 ${player.name} ขาย [${soldParts.join(', ')}] รับเงิน +$${earned}k${traderBonus ? ' (+โบนัสพ่อค้าไว $1k)' : ''}`,
        'info'
      );
    } else {
      addLog(game, `✊ ${player.name} เลือกถือหุ้นทั้งหมดไว้ต่อ`, 'info');
    }

    if (game.sellingQueue.length === 0) {
      resolveForecastsAndEndRound(game);
    }
    return game;
  }

  throw new Error(`ไม่รู้จักคำสั่ง ${t}`);
}

export function sanitizeStockpileStateForPlayer(game, viewerId) {
  const isPlayer = game.players.some((p) => p.id === viewerId);
  const isOver = game.phase === 'gameover';

  const forecasts = {};
  const viewer = isPlayer ? game.players.find((p) => p.id === viewerId) : null;
  const viewerKnown = new Set(viewer?.privateForecasts || []);
  for (const cid of SP_COMPANY_ORDER) {
    const f = game.forecasts[cid];
    if (!f) continue;
    const canSee = isOver || game.phase === 'round_summary' || f.revealed || viewerKnown.has(cid);
    forecasts[cid] = canSee
      ? { label: f.label, delta: f.delta, isDiv: Boolean(f.isDiv), revealed: Boolean(f.revealed), isPrivate: !f.revealed }
      : { hidden: true, revealed: false };
  }

  const piles = game.piles.map((pile) => ({
    idx: pile.idx,
    bidderId: pile.bidderId,
    bidAmount: pile.bidAmount,
    cards: pile.cards.map((c) => {
      if (c.faceUp || isOver || c.placedBy === viewerId) {
        return {
          id: c.id,
          kind: c.kind,
          companyId: c.companyId,
          amount: c.amount,
          delta: c.delta,
          label: c.label,
          faceUp: Boolean(c.faceUp),
          placedByMe: Boolean(viewerId && c.placedBy === viewerId && !c.faceUp),
        };
      }
      return { id: 'hidden', kind: 'hidden', faceUp: false };
    }),
  }));

  const players = game.players.map((p) => {
    const isSelf = p.id === viewerId;
    const nw = computeNetWorth(game, p);
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      isBot: p.isBot,
      investorId: p.investorId,
      cash: p.cash,
      holdings: { ...p.holdings },
      netWorth: nw.netWorth,
      stockValue: nw.stockValue,
      totalShares: nw.totalShares,
      actionCards: isSelf || isOver ? p.actionCards.map((c) => ({ ...c })) : [],
      actionCardCount: p.actionCards.length,
      supplyHand: isSelf ? p.supplyHand.map((c) => ({ ...c })) : [],
      supplyDone: p.supplyDone,
      privateForecasts: isSelf || isOver || game.phase === 'round_summary' ? [...p.privateForecasts] : [],
      soldDone: p.soldDone,
    };
  });

  return {
    gameType: 'stockpile',
    botDifficulty: game.botDifficulty,
    investorPowers: game.investorPowers,
    round: game.round,
    totalRounds: game.totalRounds,
    phase: game.phase,
    prices: { ...game.prices },
    deckCount: game.deck.length,
    discardCount: game.discard.length,
    publicForecastCompanies: [...game.publicForecastCompanies],
    forecasts,
    piles,
    demandQueue: [...game.demandQueue],
    actionQueue: [...game.actionQueue],
    sellingQueue: [...game.sellingQueue],
    lastAuctionSummary: game.lastAuctionSummary,
    roundSummary: game.roundSummary,
    winnerIds: [...game.winnerIds],
    majorityAwards: game.majorityAwards,
    finalStandings: game.finalStandings,
    players,
    log: game.log.slice(0, 60),
  };
}

function estimateCompanyFuturePrice(game, bot, cid) {
  const cur = game.prices[cid];
  const f = game.forecasts[cid];
  const known = f && (f.revealed || bot.privateForecasts.includes(cid));
  if (!known) return cur;
  if (f.isDiv) return cur + SP_DIV_AMOUNT + (game.investorPowers && bot.investorId === 'baron' ? 1 : 0);
  const next = cur + f.delta;
  if (next > 10) return 12; // Split value ~2x$6
  if (next < 1) return 0; // Bankrupt!
  return next;
}

function evaluatePileForBot(game, bot, pile) {
  let val = 0;
  for (const c of pile.cards) {
    const visible = c.faceUp || c.placedBy === bot.id;
    if (!visible) {
      val += 2.6; // average hidden card heuristic
      continue;
    }
    if (c.kind === 'stock') {
      val += estimateCompanyFuturePrice(game, bot, c.companyId);
      // Slight majority bonus lure
      const myQty = bot.holdings[c.companyId] || 0;
      const maxOther = Math.max(0, ...game.players.filter((p) => p.id !== bot.id).map((p) => p.holdings[c.companyId] || 0));
      if (myQty >= maxOther && myQty >= 1) val += 1.2;
    } else if (c.kind === 'fee') {
      val -= c.amount || 1;
    } else if (c.kind === 'boom') {
      val += 3.5;
    } else if (c.kind === 'bust') {
      val += 2.0;
    }
  }
  return val;
}

export function computeStockpileBotAction(game, botId) {
  if (!game || game.phase === 'gameover') return null;
  if (game.phase === 'round_summary') {
    return game.players.every((p) => p.isBot) ? { type: 'next_round' } : null;
  }
  const bot = game.players.find((p) => p.id === botId);
  if (!bot) return null;
  const diff = game.botDifficulty || 'hard';

  if (game.phase === 'supply') {
    if (bot.supplyDone || bot.supplyHand.length < 2) return null;
    const [c0, c1] = bot.supplyHand;
    // Choose which card to place face-up vs face-down
    const score = (c) => {
      if (c.kind === 'fee') return -5;
      if (c.kind === 'bust') return -2;
      if (c.kind === 'boom') return 3;
      return estimateCompanyFuturePrice(game, bot, c.companyId);
    };
    const [up, down] = score(c0) >= score(c1) ? [c0, c1] : [c1, c0];
    const pUp = randomInt(game.piles.length);
    let pDown = pUp;
    if (down.kind === 'fee' || down.kind === 'bust') {
      // Try hiding trap on a pile that already looks tempting
      const best = game.piles.slice().sort((a, b) => evaluatePileForBot(game, bot, b) - evaluatePileForBot(game, bot, a))[0];
      pDown = best ? best.idx : pUp;
    } else if (diff === 'hard' || diff === 'master') {
      // Hide strong card on a weak-looking pile so bot can grab it cheap
      const worst = game.piles.slice().sort((a, b) => evaluatePileForBot(game, bot, a) - evaluatePileForBot(game, bot, b))[0];
      pDown = worst ? worst.idx : pUp;
    } else {
      pDown = randomInt(game.piles.length);
    }
    return {
      type: 'place_supply',
      faceUpCardId: up.id,
      faceUpPileIdx: pUp,
      faceDownCardId: down.id,
      faceDownPileIdx: pDown,
    };
  }

  if (game.phase === 'demand') {
    if (game.demandQueue[0] !== botId) return null;
    const candidates = [];
    for (const pile of game.piles) {
      if (pile.bidderId === botId) continue;
      const minBid = pile.bidderId === null ? 0 : pile.bidAmount + 1;
      if (minBid > bot.cash) continue;
      const est = evaluatePileForBot(game, bot, pile);
      const surplus = est - minBid;
      candidates.push({ pileIdx: pile.idx, minBid, est, surplus, occupied: pile.bidderId !== null });
    }
    if (candidates.length === 0) return null;

    if (diff === 'easy') {
      const pick = candidates[randomInt(candidates.length)];
      return { type: 'place_bid', pileIdx: pick.pileIdx, amount: pick.minBid };
    }

    candidates.sort((a, b) => b.surplus - a.surplus);
    const best = candidates[0];
    // Prefer unoccupied cheap pile if close, avoid endless bidding wars
    const discountBonus = game.investorPowers && bot.investorId === 'bargain' && best.minBid >= 2 ? 1 : 0;
    const maxWilling = Math.min(bot.cash, Math.max(0, Math.floor(best.est + discountBonus - (diff === 'master' ? 1 : 2))));
    let bidAmt = best.minBid;
    if (!best.occupied && best.minBid === 0 && diff === 'master' && best.est >= 7) {
      bidAmt = Math.min(bot.cash, Math.min(3, maxWilling));
    }
    if (best.occupied && best.minBid > maxWilling) {
      const freePile = candidates.find((c) => !c.occupied);
      if (freePile) return { type: 'place_bid', pileIdx: freePile.pileIdx, amount: freePile.minBid };
    }
    return { type: 'place_bid', pileIdx: best.pileIdx, amount: Math.max(best.minBid, Math.min(bot.cash, bidAmt)) };
  }

  if (game.phase === 'action') {
    if (game.actionQueue[0] !== botId || bot.actionCards.length === 0) return null;
    const card = bot.actionCards[0];
    let targetCid = SP_COMPANY_ORDER[0];
    let bestScore = -Infinity;
    for (const cid of SP_COMPANY_ORDER) {
      const myQty = bot.holdings[cid] || 0;
      const otherQty = game.players.filter((p) => p.id !== botId).reduce((s, p) => s + (p.holdings[cid] || 0), 0);
      const nextP = game.prices[cid] + card.delta;
      let sc = 0;
      if (card.kind === 'boom') {
        sc = myQty * 3 - otherQty * 0.6;
        if (nextP > 10 && myQty > 0) sc += 15; // Force split!
      } else {
        sc = otherQty * 2 - myQty * 4;
        if (nextP < 1 && otherQty > 0 && myQty === 0) sc += 15; // Force bankrupt on rivals!
      }
      if (sc > bestScore) {
        bestScore = sc;
        targetCid = cid;
      }
    }
    return { type: 'play_action_card', cardId: card.id, companyId: targetCid };
  }

  if (game.phase === 'selling') {
    if (game.sellingQueue[0] !== botId) return null;
    const sells = {};
    for (const cid of SP_COMPANY_ORDER) {
      const qty = bot.holdings[cid] || 0;
      if (qty <= 0) continue;
      const f = game.forecasts[cid];
      const known = f && (f.revealed || bot.privateForecasts.includes(cid));
      const curP = game.prices[cid];
      if (known && !f.isDiv && f.delta < 0) {
        // Sell all if crashing or going bankrupt!
        if (diff !== 'easy' || f.delta <= -3) {
          sells[cid] = qty;
        }
      } else if (game.investorPowers && bot.investorId === 'shark' && Object.keys(sells).length === 0 && curP >= 6 && !known) {
        sells[cid] = 1;
      } else if (diff === 'easy' && curP >= 8 && randomInt(3) === 0) {
        sells[cid] = 1;
      }
    }
    return { type: 'sell_stocks', sells };
  }

  return null;
}
