// Ticket to Ride (USA Classic) — Official Map, 36 Cities, 100 Routes, 30 Tickets, 110 Train Cards

export const TTR_TRAIN_COLORS = {
  pink: { id: 'pink', name: 'ชมพู/ม่วง', nameZh: '紫红', hex: '#d946ef', fg: '#ffffff', border: '#86198f', symbol: '★' },
  white: { id: 'white', name: 'ขาว', nameZh: '白色', hex: '#f8fafc', fg: '#0f172a', border: '#64748b', symbol: '○' },
  blue: { id: 'blue', name: 'น้ำเงิน', nameZh: '蓝色', hex: '#2563eb', fg: '#ffffff', border: '#1e3a8a', symbol: '◆' },
  yellow: { id: 'yellow', name: 'เหลือง', nameZh: '黄色', hex: '#facc15', fg: '#422006', border: '#a16207', symbol: '☀' },
  orange: { id: 'orange', name: 'ส้ม', nameZh: '橙色', hex: '#f97316', fg: '#ffffff', border: '#9a3412', symbol: '▲' },
  black: { id: 'black', name: 'ดำ', nameZh: '黑色', hex: '#1e293b', fg: '#f8fafc', border: '#020617', symbol: '■' },
  red: { id: 'red', name: 'แดง', nameZh: '红色', hex: '#dc2626', fg: '#ffffff', border: '#7f1d1d', symbol: '♥' },
  green: { id: 'green', name: 'เขียว', nameZh: '绿色', hex: '#16a34a', fg: '#ffffff', border: '#14532d', symbol: '♣' },
  loco: { id: 'loco', name: 'หัวจักร (Wild)', nameZh: '彩色机车', hex: '#7c3aed', fg: '#fef08a', border: '#4c1d95', symbol: '🚂' },
};

export const TTR_TRACK_GRAY = {
  id: 'gray',
  name: 'สีเทา (เลือกสีใดก็ได้)',
  nameZh: '灰色（任意同色）',
  hex: '#94a3b8',
};

export const TTR_COLOR_ORDER = ['pink', 'white', 'blue', 'yellow', 'orange', 'black', 'red', 'green', 'loco'];

export const TTR_ROUTE_POINTS = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 10, 6: 15 };
export const TTR_STARTING_TRAINS = 45;

export const TTR_CITIES = {
  vancouver: { id: 'vancouver', name: 'Vancouver', nameTh: 'แวนคูเวอร์', x: 108, y: 88 },
  seattle: { id: 'seattle', name: 'Seattle', nameTh: 'ซีแอตเทิล', x: 104, y: 158 },
  portland: { id: 'portland', name: 'Portland', nameTh: 'พอร์ตแลนด์', x: 82, y: 224 },
  san_francisco: { id: 'san_francisco', name: 'San Francisco', nameTh: 'ซานฟรานซิสโก', x: 74, y: 408 },
  los_angeles: { id: 'los_angeles', name: 'Los Angeles', nameTh: 'ลอสแอนเจลิส', x: 152, y: 526 },
  calgary: { id: 'calgary', name: 'Calgary', nameTh: 'แคลกะรี', x: 278, y: 74 },
  helena: { id: 'helena', name: 'Helena', nameTh: 'เฮเลนา', x: 372, y: 196 },
  salt_lake_city: { id: 'salt_lake_city', name: 'Salt Lake City', nameTh: 'ซอลต์เลกซิตี', x: 278, y: 344 },
  las_vegas: { id: 'las_vegas', name: 'Las Vegas', nameTh: 'ลาสเวกัส', x: 222, y: 462 },
  phoenix: { id: 'phoenix', name: 'Phoenix', nameTh: 'ฟีนิกซ์', x: 294, y: 540 },
  denver: { id: 'denver', name: 'Denver', nameTh: 'เดนเวอร์', x: 448, y: 376 },
  santa_fe: { id: 'santa_fe', name: 'Santa Fe', nameTh: 'ซานตาเฟ', x: 432, y: 472 },
  el_paso: { id: 'el_paso', name: 'El Paso', nameTh: 'เอลพาโซ', x: 424, y: 586 },
  winnipeg: { id: 'winnipeg', name: 'Winnipeg', nameTh: 'วินนิเพก', x: 515, y: 84 },
  duluth: { id: 'duluth', name: 'Duluth', nameTh: 'ดุลูท', x: 642, y: 184 },
  omaha: { id: 'omaha', name: 'Omaha', nameTh: 'โอมาฮา', x: 595, y: 314 },
  kansas_city: { id: 'kansas_city', name: 'Kansas City', nameTh: 'แคนซัสซิตี', x: 622, y: 392 },
  oklahoma_city: { id: 'oklahoma_city', name: 'Oklahoma City', nameTh: 'โอคลาโฮมาซิตี', x: 586, y: 482 },
  dallas: { id: 'dallas', name: 'Dallas', nameTh: 'ดัลลาส', x: 596, y: 566 },
  houston: { id: 'houston', name: 'Houston', nameTh: 'ฮูสตัน', x: 636, y: 630 },
  sault_st_marie: { id: 'sault_st_marie', name: 'Sault St. Marie', nameTh: 'ซูเซนต์มารี', x: 758, y: 148 },
  chicago: { id: 'chicago', name: 'Chicago', nameTh: 'ชิคาโก', x: 742, y: 294 },
  saint_louis: { id: 'saint_louis', name: 'Saint Louis', nameTh: 'เซนต์หลุยส์', x: 702, y: 396 },
  little_rock: { id: 'little_rock', name: 'Little Rock', nameTh: 'ลิตเติลร็อก', x: 678, y: 488 },
  new_orleans: { id: 'new_orleans', name: 'New Orleans', nameTh: 'นิวออร์ลีนส์', x: 736, y: 620 },
  toronto: { id: 'toronto', name: 'Toronto', nameTh: 'โตรอนโต', x: 874, y: 196 },
  pittsburgh: { id: 'pittsburgh', name: 'Pittsburgh', nameTh: 'พิตต์สเบิร์ก', x: 878, y: 310 },
  nashville: { id: 'nashville', name: 'Nashville', nameTh: 'แนชวิลล์', x: 792, y: 440 },
  atlanta: { id: 'atlanta', name: 'Atlanta', nameTh: 'แอตแลนตา', x: 850, y: 506 },
  montreal: { id: 'montreal', name: 'Montréal', nameTh: 'มอนทรีออล', x: 995, y: 114 },
  boston: { id: 'boston', name: 'Boston', nameTh: 'บอสตัน', x: 1094, y: 166 },
  new_york: { id: 'new_york', name: 'New York', nameTh: 'นิวยอร์ก', x: 1034, y: 254 },
  washington: { id: 'washington', name: 'Washington', nameTh: 'วอชิงตัน', x: 984, y: 344 },
  raleigh: { id: 'raleigh', name: 'Raleigh', nameTh: 'ราลี', x: 938, y: 428 },
  charleston: { id: 'charleston', name: 'Charleston', nameTh: 'ชาร์ลสตัน', x: 946, y: 516 },
  miami: { id: 'miami', name: 'Miami', nameTh: 'ไมอามี', x: 988, y: 660 },
};

// [from, to, length, color, doubleOffset (-1|0|1)]
const RAW_ROUTES = [
  ['vancouver', 'seattle', 1, 'gray', -1],
  ['vancouver', 'seattle', 1, 'gray', 1],
  ['vancouver', 'calgary', 3, 'gray', 0],
  ['seattle', 'portland', 1, 'gray', -1],
  ['seattle', 'portland', 1, 'gray', 1],
  ['seattle', 'calgary', 4, 'gray', 0],
  ['seattle', 'helena', 6, 'yellow', 0],
  ['portland', 'san_francisco', 5, 'green', -1],
  ['portland', 'san_francisco', 5, 'pink', 1],
  ['portland', 'salt_lake_city', 6, 'blue', 0],
  ['san_francisco', 'salt_lake_city', 5, 'orange', -1],
  ['san_francisco', 'salt_lake_city', 5, 'white', 1],
  ['san_francisco', 'los_angeles', 3, 'pink', -1],
  ['san_francisco', 'los_angeles', 3, 'yellow', 1],
  ['los_angeles', 'las_vegas', 2, 'gray', 0],
  ['los_angeles', 'phoenix', 3, 'gray', 0],
  ['los_angeles', 'el_paso', 6, 'black', 0],
  ['las_vegas', 'salt_lake_city', 3, 'orange', 0],
  ['calgary', 'helena', 4, 'gray', 0],
  ['calgary', 'winnipeg', 6, 'white', 0],
  ['helena', 'winnipeg', 4, 'blue', 0],
  ['helena', 'duluth', 6, 'orange', 0],
  ['helena', 'omaha', 5, 'red', 0],
  ['helena', 'denver', 4, 'green', 0],
  ['helena', 'salt_lake_city', 3, 'pink', 0],
  ['salt_lake_city', 'denver', 3, 'red', -1],
  ['salt_lake_city', 'denver', 3, 'yellow', 1],
  ['phoenix', 'santa_fe', 3, 'gray', 0],
  ['phoenix', 'el_paso', 3, 'gray', 0],
  ['phoenix', 'denver', 5, 'white', 0],
  ['denver', 'omaha', 4, 'pink', 0],
  ['denver', 'kansas_city', 4, 'black', -1],
  ['denver', 'kansas_city', 4, 'orange', 1],
  ['denver', 'oklahoma_city', 4, 'red', 0],
  ['denver', 'santa_fe', 2, 'gray', 0],
  ['santa_fe', 'oklahoma_city', 3, 'blue', 0],
  ['santa_fe', 'el_paso', 2, 'gray', 0],
  ['el_paso', 'oklahoma_city', 5, 'yellow', 0],
  ['el_paso', 'dallas', 4, 'red', 0],
  ['el_paso', 'houston', 6, 'green', 0],
  ['winnipeg', 'sault_st_marie', 6, 'gray', 0],
  ['winnipeg', 'duluth', 4, 'black', 0],
  ['duluth', 'sault_st_marie', 3, 'gray', 0],
  ['duluth', 'toronto', 6, 'pink', 0],
  ['duluth', 'chicago', 3, 'red', 0],
  ['duluth', 'omaha', 2, 'gray', -1],
  ['duluth', 'omaha', 2, 'gray', 1],
  ['omaha', 'chicago', 4, 'blue', 0],
  ['omaha', 'kansas_city', 1, 'gray', -1],
  ['omaha', 'kansas_city', 1, 'gray', 1],
  ['kansas_city', 'saint_louis', 2, 'blue', -1],
  ['kansas_city', 'saint_louis', 2, 'pink', 1],
  ['kansas_city', 'oklahoma_city', 2, 'gray', -1],
  ['kansas_city', 'oklahoma_city', 2, 'gray', 1],
  ['oklahoma_city', 'dallas', 2, 'gray', -1],
  ['oklahoma_city', 'dallas', 2, 'gray', 1],
  ['oklahoma_city', 'little_rock', 2, 'gray', 0],
  ['dallas', 'little_rock', 2, 'gray', 0],
  ['dallas', 'houston', 1, 'gray', -1],
  ['dallas', 'houston', 1, 'gray', 1],
  ['houston', 'new_orleans', 2, 'gray', 0],
  ['sault_st_marie', 'montreal', 5, 'black', 0],
  ['sault_st_marie', 'toronto', 2, 'gray', 0],
  ['toronto', 'montreal', 3, 'gray', 0],
  ['toronto', 'pittsburgh', 2, 'gray', 0],
  ['toronto', 'chicago', 4, 'white', 0],
  ['chicago', 'pittsburgh', 3, 'orange', -1],
  ['chicago', 'pittsburgh', 3, 'black', 1],
  ['chicago', 'saint_louis', 2, 'green', -1],
  ['chicago', 'saint_louis', 2, 'white', 1],
  ['saint_louis', 'pittsburgh', 5, 'green', 0],
  ['saint_louis', 'nashville', 2, 'gray', 0],
  ['saint_louis', 'little_rock', 2, 'gray', 0],
  ['little_rock', 'nashville', 3, 'white', 0],
  ['little_rock', 'new_orleans', 3, 'green', 0],
  ['montreal', 'boston', 2, 'gray', -1],
  ['montreal', 'boston', 2, 'gray', 1],
  ['montreal', 'new_york', 3, 'blue', 0],
  ['boston', 'new_york', 2, 'yellow', -1],
  ['boston', 'new_york', 2, 'red', 1],
  ['new_york', 'pittsburgh', 2, 'white', -1],
  ['new_york', 'pittsburgh', 2, 'green', 1],
  ['new_york', 'washington', 2, 'orange', -1],
  ['new_york', 'washington', 2, 'black', 1],
  ['pittsburgh', 'washington', 2, 'gray', 0],
  ['pittsburgh', 'raleigh', 2, 'gray', 0],
  ['pittsburgh', 'nashville', 4, 'yellow', 0],
  ['nashville', 'raleigh', 3, 'black', 0],
  ['nashville', 'atlanta', 1, 'gray', 0],
  ['washington', 'raleigh', 2, 'gray', -1],
  ['washington', 'raleigh', 2, 'gray', 1],
  ['raleigh', 'atlanta', 2, 'gray', -1],
  ['raleigh', 'atlanta', 2, 'gray', 1],
  ['raleigh', 'charleston', 2, 'gray', 0],
  ['charleston', 'atlanta', 2, 'gray', 0],
  ['charleston', 'miami', 4, 'pink', 0],
  ['atlanta', 'new_orleans', 4, 'yellow', -1],
  ['atlanta', 'new_orleans', 4, 'orange', 1],
  ['atlanta', 'miami', 5, 'blue', 0],
  ['new_orleans', 'miami', 6, 'red', 0],
];

const pairCounter = new Map();
export const TTR_ROUTES = RAW_ROUTES.map(([from, to, length, color, lane], idx) => {
  const pairId = [from, to].sort().join('--');
  pairCounter.set(pairId, (pairCounter.get(pairId) || 0) + 1);
  return {
    id: `r_${String(idx + 1).padStart(3, '0')}`,
    pairId,
    from,
    to,
    length,
    color,
    lane,
  };
});

// Mark which pairIds are double routes
const pairCounts = new Map();
for (const r of TTR_ROUTES) pairCounts.set(r.pairId, (pairCounts.get(r.pairId) || 0) + 1);
for (const r of TTR_ROUTES) r.isDouble = (pairCounts.get(r.pairId) || 1) > 1;

// Complete 30 official USA Destination Tickets
export const TTR_TICKETS = [
  { id: 'tk_01', from: 'los_angeles', to: 'new_york', points: 21 },
  { id: 'tk_02', from: 'duluth', to: 'houston', points: 8 },
  { id: 'tk_03', from: 'sault_st_marie', to: 'nashville', points: 8 },
  { id: 'tk_04', from: 'new_york', to: 'atlanta', points: 6 },
  { id: 'tk_05', from: 'portland', to: 'nashville', points: 17 },
  { id: 'tk_06', from: 'vancouver', to: 'montreal', points: 20 },
  { id: 'tk_07', from: 'duluth', to: 'el_paso', points: 10 },
  { id: 'tk_08', from: 'toronto', to: 'miami', points: 10 },
  { id: 'tk_09', from: 'portland', to: 'phoenix', points: 11 },
  { id: 'tk_10', from: 'dallas', to: 'new_york', points: 11 },
  { id: 'tk_11', from: 'calgary', to: 'salt_lake_city', points: 7 },
  { id: 'tk_12', from: 'calgary', to: 'phoenix', points: 13 },
  { id: 'tk_13', from: 'los_angeles', to: 'miami', points: 20 },
  { id: 'tk_14', from: 'winnipeg', to: 'little_rock', points: 11 },
  { id: 'tk_15', from: 'san_francisco', to: 'atlanta', points: 17 },
  { id: 'tk_16', from: 'kansas_city', to: 'houston', points: 5 },
  { id: 'tk_17', from: 'los_angeles', to: 'chicago', points: 16 },
  { id: 'tk_18', from: 'denver', to: 'pittsburgh', points: 11 },
  { id: 'tk_19', from: 'chicago', to: 'santa_fe', points: 9 },
  { id: 'tk_20', from: 'vancouver', to: 'santa_fe', points: 13 },
  { id: 'tk_21', from: 'boston', to: 'miami', points: 12 },
  { id: 'tk_22', from: 'chicago', to: 'new_orleans', points: 7 },
  { id: 'tk_23', from: 'montreal', to: 'atlanta', points: 9 },
  { id: 'tk_24', from: 'seattle', to: 'new_york', points: 22 },
  { id: 'tk_25', from: 'denver', to: 'el_paso', points: 4 },
  { id: 'tk_26', from: 'helena', to: 'los_angeles', points: 8 },
  { id: 'tk_27', from: 'winnipeg', to: 'houston', points: 12 },
  { id: 'tk_28', from: 'montreal', to: 'new_orleans', points: 13 },
  { id: 'tk_29', from: 'sault_st_marie', to: 'oklahoma_city', points: 9 },
  { id: 'tk_30', from: 'seattle', to: 'los_angeles', points: 9 },
];

export const TTR_BOT_DIFFICULTIES = {
  easy: { id: 'easy', name: '🌱 ง่าย', nameZh: '🌱 简单' },
  normal: { id: 'normal', name: '⚖️ ปกติ', nameZh: '⚖️ 普通' },
  hard: { id: 'hard', name: '🔥 ยาก', nameZh: '🔥 困难' },
  master: { id: 'master', name: '👑 เซียน', nameZh: '👑 大师' },
};
export const TTR_BOT_DIFFICULTY_ORDER = ['easy', 'normal', 'hard', 'master'];

export function buildTtrTrainDeck() {
  const deck = [];
  for (const c of ['pink', 'white', 'blue', 'yellow', 'orange', 'black', 'red', 'green']) {
    for (let i = 0; i < 12; i += 1) deck.push(c);
  }
  for (let i = 0; i < 14; i += 1) deck.push('loco');
  return deck; // 110 exact cards
}
