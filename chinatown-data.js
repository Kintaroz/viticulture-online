// Chinatown — Official Z-Man Games 6-District City Map (85 Lots), 12 Shop Types (90 Tiles) & Zodiac Years (1965-1970)

export const CT_YEARS = [
  { year: 1, label: '1965', zodiacTh: 'ปีมะเส็ง (งู)', zodiacZh: '1965 蛇年', icon: '🐍' },
  { year: 2, label: '1966', zodiacTh: 'ปีมะเมีย (ม้า)', zodiacZh: '1966 马年', icon: '🐴' },
  { year: 3, label: '1967', zodiacTh: 'ปีมะแม (แพะ)', zodiacZh: '1967 羊年', icon: '🐐' },
  { year: 4, label: '1968', zodiacTh: 'ปีวอก (ลิง)', zodiacZh: '1968 猴年', icon: '🐒' },
  { year: 5, label: '1969', zodiacTh: 'ปีระกา (ไก่)', zodiacZh: '1969 鸡年', icon: '🐓' },
  { year: 6, label: '1970', zodiacTh: 'ปีจอ (สุนัข)', zodiacZh: '1970 狗年', icon: '🐕' },
];

export const CT_BLOCKS = [
  {
    id: 'A',
    name: 'District 1',
    nameTh: 'เขต 1 (ตะวันตกเฉียงเหนือ)',
    startId: 1,
    endId: 15,
    matrix: [
      [null, 1, 2, null],
      [null, 3, 4, 5],
      [6, 7, 8, 9],
      [10, 11, 12, null],
      [13, 14, 15, null],
    ],
  },
  {
    id: 'B',
    name: 'District 2',
    nameTh: 'เขต 2 (กลางเหนือ)',
    startId: 16,
    endId: 27,
    matrix: [
      [16, 17, 18],
      [19, 20, 21],
      [22, 23, null],
      [24, 25, null],
      [26, 27, null],
    ],
  },
  {
    id: 'C',
    name: 'District 3',
    nameTh: 'เขต 3 (กลางบน)',
    startId: 28,
    endId: 42,
    matrix: [
      [28, 29, 30, null],
      [31, 32, 33, null],
      [34, 35, 36, null],
      [null, 37, 38, 39],
      [null, 40, 41, 42],
    ],
  },
  {
    id: 'D',
    name: 'District 4',
    nameTh: 'เขต 4 (ตะวันออกเฉียงเหนือ)',
    startId: 43,
    endId: 58,
    matrix: [
      [43, 44, 45, 46],
      [47, 48, 49, 50],
      [51, 52, 53, 54],
      [null, null, 55, 56],
      [null, null, 57, 58],
    ],
  },
  {
    id: 'E',
    name: 'District 5',
    nameTh: 'เขต 5 (สวนโคลัมบัส)',
    startId: 59,
    endId: 70,
    matrix: [
      [59, 60, null],
      [61, 62, null],
      [63, 64, 65],
      [66, 67, 68],
      [null, 69, 70],
    ],
  },
  {
    id: 'F',
    name: 'District 6',
    nameTh: 'เขต 6 (ตะวันออกเฉียงใต้)',
    startId: 71,
    endId: 85,
    matrix: [
      [71, 72, 73, 74],
      [75, 76, 77, 78],
      [79, 80, 81, 82],
      [83, 84, 85, null],
    ],
  },
];

function buildLots() {
  const lots = [];
  const byId = {};
  for (const blk of CT_BLOCKS) {
    const coordMap = new Map();
    const blkLots = [];
    for (let r = 0; r < blk.matrix.length; r += 1) {
      const row = blk.matrix[r];
      for (let c = 0; c < row.length; c += 1) {
        const lid = row[c];
        if (lid === null || lid === undefined) continue;
        const lot = {
          id: lid,
          block: blk.id,
          r,
          c,
          neighbors: [],
        };
        lots.push(lot);
        blkLots.push(lot);
        byId[lid] = lot;
        coordMap.set(`${r},${c}`, lid);
      }
    }
    // Orthogonal neighbors strictly within the same district!
    for (const lot of blkLots) {
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of dirs) {
        const nid = coordMap.get(`${lot.r + dr},${lot.c + dc}`);
        if (nid) lot.neighbors.push(nid);
      }
    }
  }
  lots.sort((a, b) => a.id - b.id);
  return { lots, byId };
}

const built = buildLots();
export const CT_LOTS = built.lots; // 85 lots (1..85)
export const CT_LOT_MAP = built.byId;

export const CT_SHOP_ORDER = [
  'photo',
  'tea',
  'seafood',
  'jewelry',
  'tropical_fish',
  'florist',
  'takeout',
  'laundry',
  'dimsum',
  'antique',
  'factory',
  'restaurant',
];

// Official Z-Man Games PDF Page 3 Shop Tiles (maxSize + 3 copies = 90 total)
export const CT_SHOPS = {
  photo: { id: 'photo', name: 'Photo', nameTh: 'ร้านถ่ายรูป', nameZh: '照相馆', icon: '📷', maxSize: 3, copies: 6, color: '#65a30d', img: '/assets/ct-shop-photo.svg' },
  tea: { id: 'tea', name: 'Tea House', nameTh: 'โรงน้ำชา', nameZh: '茶庄', icon: '🍵', maxSize: 3, copies: 6, color: '#0f766e', img: '/assets/ct-shop-tea.svg' },
  seafood: { id: 'seafood', name: 'Sea Food', nameTh: 'ซีฟู้ด', nameZh: '海鲜楼', icon: '🦐', maxSize: 3, copies: 6, color: '#4d7c0f', img: '/assets/ct-shop-seafood.svg' },
  jewelry: { id: 'jewelry', name: 'Jewellery', nameTh: 'ร้านเพชร', nameZh: '珠宝行', icon: '💍', maxSize: 4, copies: 7, color: '#0284c7', img: '/assets/ct-shop-jewelry.svg' },
  tropical_fish: { id: 'tropical_fish', name: 'Tropical Fish', nameTh: 'ปลาสวยงาม', nameZh: '热带鱼店', icon: '🐠', maxSize: 4, copies: 7, color: '#1d4ed8', img: '/assets/ct-shop-tropical_fish.svg' },
  florist: { id: 'florist', name: 'Florist', nameTh: 'ร้านดอกไม้', nameZh: '花店', icon: '🌺', maxSize: 4, copies: 7, color: '#0369a1', img: '/assets/ct-shop-florist.svg' },
  takeout: { id: 'takeout', name: 'Take Out', nameTh: 'อาหารกล่อง', nameZh: '外卖店', icon: '🥡', maxSize: 5, copies: 8, color: '#ea580c', img: '/assets/ct-shop-takeout.svg' },
  laundry: { id: 'laundry', name: 'Laundry', nameTh: 'ซักรีด', nameZh: '洗衣店', icon: '🧺', maxSize: 5, copies: 8, color: '#7c2d12', img: '/assets/ct-shop-laundry.svg' },
  dimsum: { id: 'dimsum', name: 'Dim Sum', nameTh: 'ติ่มซำ', nameZh: '点心轩', icon: '🥟', maxSize: 5, copies: 8, color: '#b91c1c', img: '/assets/ct-shop-dimsum.svg' },
  antique: { id: 'antique', name: 'Antiques', nameTh: 'ของเก่า', nameZh: '古董店', icon: '🏺', maxSize: 6, copies: 9, color: '#a16207', img: '/assets/ct-shop-antique.svg' },
  factory: { id: 'factory', name: 'Factory', nameTh: 'โรงงาน', nameZh: '制衣厂', icon: '🧵', maxSize: 6, copies: 9, color: '#92400e', img: '/assets/ct-shop-factory.svg' },
  restaurant: { id: 'restaurant', name: 'Restaurant', nameTh: 'ภัตตาคาร', nameZh: '大酒楼', icon: '🍜', maxSize: 6, copies: 9, color: '#ca8a04', img: '/assets/ct-shop-restaurant.svg' },
};

// Annual income in $k (PDF Page 7 Table 2)
export const CT_INCOMPLETE_PAYOUT = { 1: 10, 2: 20, 3: 40, 4: 60, 5: 80 };
export const CT_COMPLETE_PAYOUT = { 3: 50, 4: 80, 5: 110, 6: 140 };

export function getShopClusterIncome(shopType, size) {
  const meta = CT_SHOPS[shopType];
  if (!meta || size <= 0) return 0;
  // Official Page 6 rule: clusters larger than maxSize split into complete business(es) + remainder
  if (size >= meta.maxSize) {
    const completeCount = Math.floor(size / meta.maxSize);
    const rem = size % meta.maxSize;
    return completeCount * (CT_COMPLETE_PAYOUT[meta.maxSize] || 0) + (CT_INCOMPLETE_PAYOUT[rem] || 0);
  }
  return CT_INCOMPLETE_PAYOUT[size] || 0;
}

// Official Table 1 (PDF Page 4): [lotsReceived, lotsKept] and shop tiles drawn per round (1965-1970)
export const CT_YEAR_DEALS = {
  3: {
    lots: [[7, 5], [6, 4], [6, 4], [6, 4], [6, 4], [6, 4]],
    shops: [7, 4, 4, 4, 4, 4],
  },
  4: {
    lots: [[6, 4], [5, 3], [5, 3], [5, 3], [5, 3], [5, 3]],
    shops: [6, 3, 3, 3, 3, 3],
  },
  5: {
    lots: [[5, 3], [5, 3], [5, 3], [4, 2], [4, 2], [4, 2]],
    shops: [5, 3, 3, 2, 2, 2],
  },
};

export const CT_STARTING_CASH = 50; // $50k
export const CT_TOTAL_YEARS = 6;
