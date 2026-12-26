// Splendor — Official 90 Development Cards (40 T1, 30 T2, 20 T3) & 10 Noble Tiles

export const SPL_GEMS = {
  white: { id: 'white', name: 'เพชร (ขาว)', nameZh: '白钻石', hex: '#f8fafc', fg: '#0f172a', border: '#94a3b8', icon: '💎' },
  blue: { id: 'blue', name: 'ไพลิน (น้ำเงิน)', nameZh: '蓝宝石', hex: '#2563eb', fg: '#ffffff', border: '#1e3a8a', icon: '🔷' },
  green: { id: 'green', name: 'มรกต (เขียว)', nameZh: '绿宝石', hex: '#16a34a', fg: '#ffffff', border: '#14532d', icon: '💚' },
  red: { id: 'red', name: 'ทับทิม (แดง)', nameZh: '红宝石', hex: '#dc2626', fg: '#ffffff', border: '#7f1d1d', icon: '❤️' },
  black: { id: 'black', name: 'นิล (ดำ)', nameZh: '黑玛瑙', hex: '#1e293b', fg: '#f8fafc', border: '#020617', icon: '⚫' },
  gold: { id: 'gold', name: 'ทอง (Wild)', nameZh: '黄金（百搭）', hex: '#facc15', fg: '#422006', border: '#a16207', icon: '⭐' },
};

export const SPL_BASIC_COLORS = ['white', 'blue', 'green', 'red', 'black'];
export const SPL_ALL_TOKENS = ['white', 'blue', 'green', 'red', 'black', 'gold'];

export const SPL_GEM_SUPPLY_BY_PLAYERS = {
  2: 4,
  3: 5,
  4: 7,
};

function buildCards() {
  const cards = [];
  const C = SPL_BASIC_COLORS;
  const shift = (base, offset) => C[(base + offset) % 5];

  let idx = 1;
  // Tier 1: 8 per bonus color = 40 cards
  const t1Templates = [
    { vp: 1, pats: [[2, 4]] },
    { vp: 0, pats: [[1, 3]] },
    { vp: 0, pats: [[1, 2], [4, 1]] },
    { vp: 0, pats: [[2, 2], [4, 2]] },
    { vp: 0, pats: [[1, 1], [2, 1], [3, 1], [4, 1]] },
    { vp: 0, pats: [[1, 1], [2, 2], [3, 1], [4, 1]] },
    { vp: 0, pats: [[1, 2], [2, 2], [3, 1]] },
    { vp: 0, pats: [[0, 1], [1, 3], [4, 1]] },
  ];
  for (let b = 0; b < 5; b += 1) {
    for (const tpl of t1Templates) {
      const cost = {};
      for (const [off, amt] of tpl.pats) cost[shift(b, off)] = amt;
      cards.push({ id: `sp1_${String(idx++).padStart(2, '0')}`, tier: 1, bonus: C[b], vp: tpl.vp, cost });
    }
  }

  // Tier 2: 6 per bonus color = 30 cards
  idx = 1;
  const t2Templates = [
    { vp: 1, pats: [[1, 3], [2, 2], [4, 2]] },
    { vp: 1, pats: [[0, 2], [1, 3], [3, 3]] },
    { vp: 2, pats: [[2, 5]] },
    { vp: 2, pats: [[1, 4], [2, 2], [3, 1]] },
    { vp: 2, pats: [[1, 5], [2, 3]] },
    { vp: 3, pats: [[0, 6]] },
  ];
  for (let b = 0; b < 5; b += 1) {
    for (const tpl of t2Templates) {
      const cost = {};
      for (const [off, amt] of tpl.pats) cost[shift(b, off)] = amt;
      cards.push({ id: `sp2_${String(idx++).padStart(2, '0')}`, tier: 2, bonus: C[b], vp: tpl.vp, cost });
    }
  }

  // Tier 3: 4 per bonus color = 20 cards
  idx = 1;
  const t3Templates = [
    { vp: 3, pats: [[1, 3], [2, 3], [3, 5], [4, 3]] },
    { vp: 4, pats: [[4, 7]] },
    { vp: 4, pats: [[0, 3], [3, 3], [4, 6]] },
    { vp: 5, pats: [[0, 3], [4, 7]] },
  ];
  for (let b = 0; b < 5; b += 1) {
    for (const tpl of t3Templates) {
      const cost = {};
      for (const [off, amt] of tpl.pats) cost[shift(b, off)] = amt;
      cards.push({ id: `sp3_${String(idx++).padStart(2, '0')}`, tier: 3, bonus: C[b], vp: tpl.vp, cost });
    }
  }

  return cards;
}

export const SPL_CARDS = buildCards();

export const SPL_NOBLES = [
  { id: 'nb_01', name: 'ฟร็องซัวส์ที่ 1', nameZh: '弗朗索瓦一世', vp: 3, cost: { white: 4, blue: 4 } },
  { id: 'nb_02', name: 'เคาน์เตสแห่งบรูจ', nameZh: '布鲁日女伯爵', vp: 3, cost: { blue: 4, green: 4 } },
  { id: 'nb_03', name: 'ดยุกแห่งเวนิส', nameZh: '威尼斯公爵', vp: 3, cost: { green: 4, red: 4 } },
  { id: 'nb_04', name: 'มาร์เกซาแห่งตูริน', nameZh: '都灵女侯爵', vp: 3, cost: { red: 4, black: 4 } },
  { id: 'nb_05', name: 'พ่อค้าใหญ่แอนต์เวิร์ป', nameZh: '安特卫普大商', vp: 3, cost: { black: 4, white: 4 } },
  { id: 'nb_06', name: 'อิซาเบลลาแห่งคาสตีล', nameZh: '伊莎贝拉女王', vp: 3, cost: { white: 3, blue: 3, green: 3 } },
  { id: 'nb_07', name: 'ชาร์ลส์ที่ 5', nameZh: '查理五世', vp: 3, cost: { blue: 3, green: 3, red: 3 } },
  { id: 'nb_08', name: 'นิโคโล มาเคียเวลลี', nameZh: '马基雅维利', vp: 3, cost: { green: 3, red: 3, black: 3 } },
  { id: 'nb_09', name: 'สุลต่านสุไลมาน', nameZh: '苏莱曼大帝', vp: 3, cost: { red: 3, black: 3, white: 3 } },
  { id: 'nb_10', name: 'แคเธอรีน เดอ เมดีซี', nameZh: '凯瑟琳·美第奇', vp: 3, cost: { black: 3, white: 3, blue: 3 } },
];

export const SPL_BOT_DIFFICULTIES = {
  easy: { id: 'easy', name: '🌱 ง่าย', nameZh: '🌱 简单' },
  normal: { id: 'normal', name: '⚖️ ปกติ', nameZh: '⚖️ 普通' },
  hard: { id: 'hard', name: '🔥 ยาก', nameZh: '🔥 困难' },
  master: { id: 'master', name: '👑 เซียน', nameZh: '👑 大师' },
};
export const SPL_BOT_DIFFICULTY_ORDER = ['easy', 'normal', 'hard', 'master'];
