// Sea Salt & Paper (+ Extra Salt Expansion) — Official Card & Color Definitions

export const SSP_COLORS = {
  dark_blue: {
    id: 'dark_blue',
    name: 'น้ำเงินเข้ม',
    nameZh: '深蓝',
    bg: '#1d4ed8',
    fg: '#eff6ff',
    border: '#1e3a8a',
    symbol: '◆',
  },
  light_blue: {
    id: 'light_blue',
    name: 'ฟ้าอ่อน',
    nameZh: '浅蓝',
    bg: '#38bdf8',
    fg: '#0c4a6e',
    border: '#0284c7',
    symbol: '▲',
  },
  black: {
    id: 'black',
    name: 'ดำ',
    nameZh: '黑色',
    bg: '#1e293b',
    fg: '#f8fafc',
    border: '#0f172a',
    symbol: '●',
  },
  yellow: {
    id: 'yellow',
    name: 'เหลือง',
    nameZh: '黄色',
    bg: '#facc15',
    fg: '#422006',
    border: '#ca8a04',
    symbol: '■',
  },
  light_green: {
    id: 'light_green',
    name: 'เขียวอ่อน',
    nameZh: '浅绿',
    bg: '#4ade80',
    fg: '#052e16',
    border: '#16a34a',
    symbol: '✦',
  },
  white: {
    id: 'white',
    name: 'ขาว',
    nameZh: '白色',
    bg: '#f8fafc',
    fg: '#0f172a',
    border: '#cbd5e1',
    symbol: '◈',
  },
  purple: {
    id: 'purple',
    name: 'ม่วง',
    nameZh: '紫色',
    bg: '#a855f7',
    fg: '#faf5ff',
    border: '#7e22ce',
    symbol: '▼',
  },
  light_grey: {
    id: 'light_grey',
    name: 'เทาอ่อน',
    nameZh: '浅灰',
    bg: '#94a3b8',
    fg: '#0f172a',
    border: '#64748b',
    symbol: '⬢',
  },
  light_orange: {
    id: 'light_orange',
    name: 'ส้มอ่อน',
    nameZh: '浅橙',
    bg: '#fdba74',
    fg: '#431407',
    border: '#ea580c',
    symbol: '⬟',
  },
  pink: {
    id: 'pink',
    name: 'ชมพู',
    nameZh: '粉色',
    bg: '#f472b6',
    fg: '#500724',
    border: '#db2777',
    symbol: '♥',
  },
  orange: {
    id: 'orange',
    name: 'ส้มเข้ม',
    nameZh: '深橙',
    bg: '#f97316',
    fg: '#fff7ed',
    border: '#c2410c',
    symbol: '★',
  },
};

export const SSP_CARD_TYPES = {
  crab: {
    id: 'crab',
    category: 'duo',
    name: 'ปู',
    nameZh: '螃蟹',
    shortDesc: 'คู่ปู: คุ้ยกองทิ้งหยิบ 1 ใบ (1 แต้ม/คู่)',
    shortDescZh: '双蟹：翻找任一弃牌堆拿 1 张（1 分/对）',
  },
  boat: {
    id: 'boat',
    category: 'duo',
    name: 'เรือใบ',
    nameZh: '帆船',
    shortDesc: 'คู่เรือ: เล่นเพิ่มอีก 1 เทิร์นทันที (1 แต้ม/คู่)',
    shortDescZh: '双船：立即再进行 1 回合（1 分/对）',
  },
  fish: {
    id: 'fish',
    category: 'duo',
    name: 'ปลา',
    nameZh: '鱼',
    shortDesc: 'คู่ปลา: จั่วใบบนสุดจากกองจั่ว 1 ใบ (1 แต้ม/คู่)',
    shortDescZh: '双鱼：从牌库顶摸 1 张牌（1 分/对）',
  },
  shark: {
    id: 'shark',
    category: 'duo',
    name: 'ฉลาม',
    nameZh: '鲨鱼',
    shortDesc: 'ฉลาม + นักว่ายน้ำ: ขโมยไพ่มือคู่แข่ง 1 ใบ (1 แต้ม/คู่)',
    shortDescZh: '鲨鱼 + 泳者：从对手手牌偷 1 张（1 分/对）',
  },
  swimmer: {
    id: 'swimmer',
    category: 'duo',
    name: 'นักว่ายน้ำ',
    nameZh: '泳者',
    shortDesc: 'คู่ฉลามขโมยไพ่ หรือคู่แมงกะพรุนล็อกคู่แข่ง (1 แต้ม/คู่)',
    shortDescZh: '搭鲨鱼偷牌，或搭水母锁定对手下回合（1 分/对）',
  },
  shell: {
    id: 'shell',
    category: 'collector',
    tiers: [0, 2, 4, 6, 8, 10],
    name: 'เปลือกหอย',
    nameZh: '贝壳',
    shortDesc: 'สะสม 1–6 ใบ = 0 / 2 / 4 / 6 / 8 / 10 แต้ม',
    shortDescZh: '收集 1–6 张 = 0 / 2 / 4 / 6 / 8 / 10 分',
  },
  octopus: {
    id: 'octopus',
    category: 'collector',
    tiers: [0, 3, 6, 9, 12],
    name: 'หมึกยักษ์',
    nameZh: '章鱼',
    shortDesc: 'สะสม 1–5 ใบ = 0 / 3 / 6 / 9 / 12 แต้ม',
    shortDescZh: '收集 1–5 张 = 0 / 3 / 6 / 9 / 12 分',
  },
  penguin: {
    id: 'penguin',
    category: 'collector',
    tiers: [1, 3, 5],
    name: 'เพนกวิน',
    nameZh: '企鹅',
    shortDesc: 'สะสม 1–3 ใบ = 1 / 3 / 5 แต้ม',
    shortDescZh: '收集 1–3 张 = 1 / 3 / 5 分',
  },
  sailor: {
    id: 'sailor',
    category: 'collector',
    tiers: [0, 5],
    name: 'กะลาสี',
    nameZh: '水手',
    shortDesc: 'สะสม 1–2 ใบ = 0 / 5 แต้ม',
    shortDescZh: '收集 1–2 张 = 0 / 5 分',
  },
  lighthouse: {
    id: 'lighthouse',
    category: 'multiplier',
    targetType: 'boat',
    perCard: 1,
    name: 'ประภาคาร',
    nameZh: '灯塔',
    shortDesc: '+1 แต้มต่อการ์ดเรือใบทุกใบที่ถือ/ลงโต๊ะ',
    shortDescZh: '每张帆船 +1 分',
  },
  shoal_of_fish: {
    id: 'shoal_of_fish',
    category: 'multiplier',
    targetType: 'fish',
    perCard: 1,
    name: 'ฝูงปลา',
    nameZh: '鱼群',
    shortDesc: '+1 แต้มต่อการ์ดปลาทุกใบที่ถือ/ลงโต๊ะ',
    shortDescZh: '每张鱼 +1 分',
  },
  penguin_colony: {
    id: 'penguin_colony',
    category: 'multiplier',
    targetType: 'penguin',
    perCard: 2,
    name: 'ฝูงเพนกวิน',
    nameZh: '企鹅群',
    shortDesc: '+2 แต้มต่อการ์ดเพนกวินทุกใบ',
    shortDescZh: '每张企鹅 +2 分',
  },
  captain: {
    id: 'captain',
    category: 'multiplier',
    targetType: 'sailor',
    perCard: 3,
    name: 'กัปตันเรือ',
    nameZh: '船长',
    shortDesc: '+3 แต้มต่อการ์ดกะลาสีทุกใบ',
    shortDescZh: '每张水手 +3 分',
  },
  mermaid: {
    id: 'mermaid',
    category: 'mermaid',
    name: 'นางเงือก',
    nameZh: '美人鱼',
    shortDesc: '+1 แต้มต่อสีที่มากที่สุด (ครบ 4 ใบชนะเกมทันที!)',
    shortDescZh: '计最多颜色张数（集齐 4 张直接胜利！）',
  },
  // Extra Salt expansion types
  cast_of_crabs: {
    id: 'cast_of_crabs',
    category: 'multiplier',
    targetType: 'crab',
    perCard: 1,
    expansion: 'extra_salt',
    name: 'ฝูงปู (★)',
    nameZh: '蟹群 (★)',
    shortDesc: '+1 แต้มต่อการ์ดปูทุกใบ (ไม่นับตัวเองเป็นปู)',
    shortDescZh: '每张螃蟹 +1 分（自身不计作螃蟹）',
  },
  lobster: {
    id: 'lobster',
    category: 'duo',
    expansion: 'extra_salt',
    name: 'ล็อบสเตอร์ (★)',
    nameZh: '龙虾 (★)',
    shortDesc: 'คู่กับปู: ดูบนกอง 5 ใบ เก็บ 1 สับคืน 4 (1 แต้ม/คู่)',
    shortDescZh: '搭螃蟹：看牌库顶 5 张留 1 洗回 4（1 分/对）',
  },
  jellyfish: {
    id: 'jellyfish',
    category: 'duo',
    expansion: 'extra_salt',
    name: 'แมงกะพรุน (★)',
    nameZh: '水母 (★)',
    shortDesc: 'คู่กับนักว่ายน้ำ: เทิร์นหน้าคู่แข่งจั่วกองได้อย่างเดียว ห้ามลง/จบตา',
    shortDescZh: '搭泳者：对手下回合只能抽 1 张牌库牌，不能出牌或结束轮',
  },
  starfish: {
    id: 'starfish',
    category: 'special',
    expansion: 'extra_salt',
    name: 'ปลาดาว (★)',
    nameZh: '海星 (★)',
    shortDesc: 'แนบคู่ Duo เป็น Trio 3 แต้ม (แต่ยกเลิกเอฟเฟกต์คู่)',
    shortDescZh: '搭配任意对子打成 3 分 Trio（取消对子效果）',
  },
  seahorse: {
    id: 'seahorse',
    category: 'special',
    expansion: 'extra_salt',
    name: 'ม้าน้ำ (★)',
    nameZh: '海马 (★)',
    shortDesc: 'แทนใบสะสมที่ขาดได้ 1 ใบ (ต้องมีกลุ่มนั้นอย่างน้อย 1 ใบและไม่เกินเพดาน)',
    shortDescZh: '百搭替代 1 张缺失收集卡（须至少已持 1 张且不超上限）',
  },
};

// Exact 58 Base Game cards:
// Types: 9 Crab, 8 Boat, 7 Fish, 5 Shark, 5 Swimmer, 6 Shell, 5 Octopus, 3 Penguin, 2 Sailor, 4 Mermaid, 4 Multipliers
// Colors: 9 Dark Blue, 9 Light Blue, 8 Black, 8 Yellow, 5 Light Green, 4 White, 4 Purple, 4 Light Grey, 3 Light Orange, 3 Pink, 1 Orange
const BASE_DECK_SPEC = [
  ['crab', 'dark_blue', 2],
  ['crab', 'light_blue', 2],
  ['crab', 'black', 1],
  ['crab', 'yellow', 2],
  ['crab', 'light_green', 1],
  ['crab', 'light_grey', 1],

  ['boat', 'dark_blue', 2],
  ['boat', 'light_blue', 2],
  ['boat', 'black', 2],
  ['boat', 'yellow', 2],

  ['fish', 'dark_blue', 2],
  ['fish', 'light_blue', 1],
  ['fish', 'black', 2],
  ['fish', 'yellow', 1],
  ['fish', 'light_green', 1],

  ['shark', 'dark_blue', 1],
  ['shark', 'light_blue', 1],
  ['shark', 'black', 1],
  ['shark', 'light_green', 1],
  ['shark', 'purple', 1],

  ['swimmer', 'dark_blue', 1],
  ['swimmer', 'light_blue', 1],
  ['swimmer', 'black', 1],
  ['swimmer', 'yellow', 1],
  ['swimmer', 'light_orange', 1],

  ['shell', 'light_blue', 1],
  ['shell', 'black', 1],
  ['shell', 'yellow', 1],
  ['shell', 'light_green', 1],
  ['shell', 'light_grey', 1],
  ['shell', 'pink', 1],

  ['octopus', 'light_blue', 1],
  ['octopus', 'yellow', 1],
  ['octopus', 'light_green', 1],
  ['octopus', 'purple', 1],
  ['octopus', 'light_grey', 1],

  ['penguin', 'purple', 1],
  ['penguin', 'light_orange', 1],
  ['penguin', 'pink', 1],

  ['sailor', 'pink', 1],
  ['sailor', 'orange', 1],

  ['mermaid', 'white', 4],

  ['shoal_of_fish', 'dark_blue', 1],
  ['lighthouse', 'purple', 1],
  ['penguin_colony', 'light_grey', 1],
  ['captain', 'light_orange', 1],
];

// Exact 8 Extra Salt expansion cards:
// 1 Cast of Crabs, 1 Lobster, 2 Jellyfish, 3 Starfish, 1 Seahorse
const EXTRA_SALT_SPEC = [
  ['cast_of_crabs', 'light_green', 1],
  ['lobster', 'orange', 1],
  ['jellyfish', 'pink', 1],
  ['jellyfish', 'purple', 1],
  ['starfish', 'yellow', 1],
  ['starfish', 'light_blue', 1],
  ['starfish', 'dark_blue', 1],
  ['seahorse', 'white', 1],
];

function expandDeck(spec, prefix, expansionTag = null) {
  const cards = [];
  let idx = 1;
  for (const [type, color, count] of spec) {
    for (let i = 0; i < count; i += 1) {
      cards.push({
        uid: `${prefix}_${String(idx).padStart(2, '0')}`,
        type,
        color,
        expansion: expansionTag,
      });
      idx += 1;
    }
  }
  return cards;
}

export const SSP_BASE_CARDS = expandDeck(BASE_DECK_SPEC, 'ssp', null);
export const SSP_EXTRA_SALT_CARDS = expandDeck(EXTRA_SALT_SPEC, 'sspx', 'extra_salt');

export const SSP_TARGET_SCORES = {
  2: 40,
  3: 35,
  4: 30,
};

export const SSP_BOT_DIFFICULTIES = {
  easy: { id: 'easy', name: '🌱 ง่าย', nameZh: '🌱 简单' },
  normal: { id: 'normal', name: '⚖️ ปกติ', nameZh: '⚖️ 普通' },
  hard: { id: 'hard', name: '🔥 ยาก', nameZh: '🔥 困难' },
  master: { id: 'master', name: '👑 เซียน', nameZh: '👑 大师' },
};
export const SSP_BOT_DIFFICULTY_ORDER = ['easy', 'normal', 'hard', 'master'];

export function buildSeaSaltDeck(includeExtraSalt = true) {
  const base = SSP_BASE_CARDS.map((c) => ({ ...c }));
  if (!includeExtraSalt) return base;
  return [...base, ...SSP_EXTRA_SALT_CARDS.map((c) => ({ ...c }))];
}
