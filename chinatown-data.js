// Chinatown — 85 Lots across 6 City Blocks (Strict Non-Cross-Street Adjacency) & 12 Shop Types (90 Tiles)

export const CT_BLOCKS = [
  { id: 'A', name: 'Block A', nameTh: 'บล็อก A (ตะวันตกเฉียงเหนือ)', rows: [4, 4, 4, 4], startId: 1 },
  { id: 'B', name: 'Block B', nameTh: 'บล็อก B (เหนือกลาง)', rows: [4, 4, 3, 3], startId: 17 },
  { id: 'C', name: 'Block C', nameTh: 'บล็อก C (ตะวันออกเฉียงเหนือ)', rows: [4, 4, 3, 3], startId: 31 },
  { id: 'D', name: 'Block D', nameTh: 'บล็อก D (ตะวันตกเฉียงใต้)', rows: [4, 4, 3, 3], startId: 45 },
  { id: 'E', name: 'Block E', nameTh: 'บล็อก E (ใต้กลาง)', rows: [4, 4, 3, 3], startId: 59 },
  { id: 'F', name: 'Block F', nameTh: 'บล็อก F (ตะวันออกเฉียงใต้)', rows: [4, 3, 3, 3], startId: 73 },
];

function buildLots() {
  const lots = [];
  const byId = {};
  for (const blk of CT_BLOCKS) {
    let nextId = blk.startId;
    const coordMap = new Map();
    const blkLots = [];
    for (let r = 0; r < blk.rows.length; r += 1) {
      const cols = blk.rows[r];
      for (let c = 0; c < cols; c += 1) {
        const lot = {
          id: nextId++,
          block: blk.id,
          r,
          c,
          neighbors: [],
        };
        lots.push(lot);
        blkLots.push(lot);
        byId[lot.id] = lot;
        coordMap.set(`${r},${c}`, lot.id);
      }
    }
    // Orthogonal neighbors strictly within the same block!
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
  return { lots, byId };
}

const built = buildLots();
export const CT_LOTS = built.lots; // 85 lots (1..85)
export const CT_LOT_MAP = built.byId;

export const CT_SHOP_ORDER = [
  'photo',
  'jewelry',
  'tropical_fish',
  'florist',
  'tea',
  'takeout',
  'factory',
  'laundry',
  'antique',
  'seafood',
  'dimsum',
  'restaurant',
];

export const CT_SHOPS = {
  photo: { id: 'photo', name: 'Photo', nameTh: 'ร้านถ่ายรูป', nameZh: '照相馆', icon: '📷', maxSize: 3, copies: 6, color: '#0284c7' },
  jewelry: { id: 'jewelry', name: 'Jewelry', nameTh: 'ร้านเพชร', nameZh: '珠宝行', icon: '💍', maxSize: 3, copies: 6, color: '#9333ea' },
  tropical_fish: { id: 'tropical_fish', name: 'Fish', nameTh: 'ปลาสวยงาม', nameZh: '热带鱼店', icon: '🐠', maxSize: 3, copies: 6, color: '#0891b2' },
  florist: { id: 'florist', name: 'Florist', nameTh: 'ร้านดอกไม้', nameZh: '花店', icon: '💐', maxSize: 4, copies: 7, color: '#db2777' },
  tea: { id: 'tea', name: 'Tea', nameTh: 'โรงน้ำชา', nameZh: '茶庄', icon: '🍵', maxSize: 4, copies: 7, color: '#16a34a' },
  takeout: { id: 'takeout', name: 'Takeout', nameTh: 'อาหารกล่อง', nameZh: '外卖店', icon: '🥡', maxSize: 4, copies: 7, color: '#ea580c' },
  factory: { id: 'factory', name: 'Factory', nameTh: 'โรงงาน', nameZh: '制衣厂', icon: '🧵', maxSize: 5, copies: 8, color: '#475569' },
  laundry: { id: 'laundry', name: 'Laundry', nameTh: 'ซักรีด', nameZh: '洗衣店', icon: '🧺', maxSize: 5, copies: 8, color: '#2563eb' },
  antique: { id: 'antique', name: 'Antique', nameTh: 'ของเก่า', nameZh: '古董店', icon: '🏺', maxSize: 5, copies: 8, color: '#b45309' },
  seafood: { id: 'seafood', name: 'Seafood', nameTh: 'ซีฟู้ด', nameZh: '海鲜楼', icon: '🦞', maxSize: 6, copies: 9, color: '#dc2626' },
  dimsum: { id: 'dimsum', name: 'Dim Sum', nameTh: 'ติ่มซำ', nameZh: '点心轩', icon: '🥟', maxSize: 6, copies: 9, color: '#ca8a04' },
  restaurant: { id: 'restaurant', name: 'Restaurant', nameTh: 'ภัตตาคาร', nameZh: '大酒楼', icon: '🏮', maxSize: 6, copies: 9, color: '#991b1b' },
};

// Annual income in $k
export const CT_INCOMPLETE_PAYOUT = { 1: 10, 2: 20, 3: 40, 4: 60, 5: 80 };
export const CT_COMPLETE_PAYOUT = { 3: 50, 4: 80, 5: 110, 6: 140 };

export function getShopClusterIncome(shopType, size) {
  const meta = CT_SHOPS[shopType];
  if (!meta || size <= 0) return 0;
  if (size >= meta.maxSize) {
    return CT_COMPLETE_PAYOUT[meta.maxSize] || 0;
  }
  return CT_INCOMPLETE_PAYOUT[size] || 0;
}

// Yearly deal table by player count: [ [lotsDeal, lotsKeep], ... ] & shopsDrawn per year (1..6)
export const CT_YEAR_DEALS = {
  3: {
    lots: [[6, 4], [5, 3], [5, 3], [5, 3], [5, 3], [5, 3]],
    shops: [4, 4, 5, 5, 6, 6],
  },
  4: {
    lots: [[6, 4], [5, 3], [5, 3], [4, 2], [4, 2], [4, 2]],
    shops: [4, 3, 4, 4, 4, 3],
  },
  5: {
    lots: [[5, 3], [4, 2], [4, 2], [4, 2], [3, 1], [3, 1]],
    shops: [3, 3, 3, 3, 3, 3],
  },
};

export const CT_STARTING_CASH = 50; // $50k
export const CT_TOTAL_YEARS = 6;
