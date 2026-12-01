// Complete Viticulture Essential Edition (232 cards) database

export const PLAYER_COLORS = [
  { id: 'red', name: 'แดงเคียนติ (Chianti)', hex: '#9e2a2b', text: '#fff' },
  { id: 'gold', name: 'ทองทัสคานี (Gold)', hex: '#d4a017', text: '#1f140e' },
  { id: 'green', name: 'เขียวมะกอก (Olive)', hex: '#386641', text: '#fff' },
  { id: 'blue', name: 'น้ำเงินทัสคานี (Azure)', hex: '#2b59c3', text: '#fff' },
  { id: 'purple', name: 'ม่วงองุ่น (Grape)', hex: '#7b2cbf', text: '#fff' },
  { id: 'orange', name: 'ส้มดินเผา (Terracotta)', hex: '#c85a17', text: '#fff' },
];

export const WAKE_UP_CHART = [
  { row: 1, label: 'ลำดับ 1', bonusText: 'ไม่มีโบนัส (ได้เล่นก่อน)', bonus: { type: 'none' } },
  { row: 2, label: 'ลำดับ 2', bonusText: 'จั่วการ์ดต้นองุ่น 1 ใบ', bonus: { type: 'draw', deck: 'vine', count: 1 } },
  { row: 3, label: 'ลำดับ 3', bonusText: 'จั่วใบสั่งซื้อไวน์ 1 ใบ', bonus: { type: 'draw', deck: 'order', count: 1 } },
  { row: 4, label: 'ลำดับ 4', bonusText: 'รับ 1 ลีรา', bonus: { type: 'lira', amount: 1 } },
  { row: 5, label: 'ลำดับ 5', bonusText: 'จั่วการ์ดผู้มาเยือน 1 ใบ (เลือกฤดู)', bonus: { type: 'visitor_choice', count: 1 } },
  { row: 6, label: 'ลำดับ 6', bonusText: 'รับ 1 คะแนน (VP)', bonus: { type: 'vp', amount: 1 } },
  { row: 7, label: 'ลำดับ 7', bonusText: 'รับคนงานเทาชั่วคราว 1 ตัว (เฉพาะปีนี้)', bonus: { type: 'gray_worker', count: 1 } },
];

export const STRUCTURES = {
  trellis: {
    id: 'trellis',
    name: 'โครงค้างองุ่น',
    sub: 'Trellis',
    cost: 2,
    desc: 'ใช้สำหรับปลูกต้นองุ่นที่ต้องการโครงค้าง',
  },
  irrigation: {
    id: 'irrigation',
    name: 'ระบบน้ำ',
    sub: 'Irrigation',
    cost: 3,
    desc: 'ใช้สำหรับปลูกต้นองุ่นที่ต้องการระบบน้ำ',
  },
  yoke: {
    id: 'yoke',
    name: 'แอกไถ',
    sub: 'Yoke',
    cost: 2,
    desc: 'ปลดล็อกช่องส่วนตัว: เก็บเกี่ยว 1 แปลง หรือถอนต้นองุ่น 1 ใบคืนมือ (ปีละ 1 ครั้ง)',
  },
  medium_cellar: {
    id: 'medium_cellar',
    name: 'ห้องบ่มขนาดกลาง',
    sub: 'Medium Cellar',
    cost: 4,
    desc: 'เก็บ/บ่มไวน์ได้ถึงค่า 6 และทำไวน์โรเซ่ (ค่า 4–6) ได้',
  },
  large_cellar: {
    id: 'large_cellar',
    name: 'ห้องบ่มขนาดใหญ่',
    sub: 'Large Cellar',
    cost: 6,
    requires: 'medium_cellar',
    desc: 'ต้องมีห้องบ่มกลางก่อน — บ่มไวน์ได้ถึงค่า 9 และทำสปาร์กลิงไวน์ (ค่า 7–9) ได้',
  },
  cottage: {
    id: 'cottage',
    name: 'กระท่อมพักรับรอง',
    sub: 'Cottage',
    cost: 4,
    desc: 'ในฤดูใบไม้ร่วง จั่วการ์ดผู้มาเยือนเพิ่มอีก 1 ใบ (รวมเป็น 2 ใบ)',
  },
  windmill: {
    id: 'windmill',
    name: 'กังหันลม',
    sub: 'Windmill',
    cost: 5,
    desc: 'รับ +1 VP เมื่อปลูกต้นองุ่น (สูงสุดปีละ 1 ครั้ง)',
  },
  tasting_room: {
    id: 'tasting_room',
    name: 'ห้องชิมไวน์',
    sub: 'Tasting Room',
    cost: 6,
    desc: 'รับ +1 VP เมื่อทัวร์ไร่องุ่น หากมีไวน์ในห้องบ่มอย่างน้อย 1 ขวด (สูงสุดปีละ 1 ครั้ง)',
  },
};

export const STRUCTURE_ORDER = [
  'trellis',
  'irrigation',
  'yoke',
  'medium_cellar',
  'large_cellar',
  'cottage',
  'windmill',
  'tasting_room',
];

export const BOARD_ACTIONS = {
  summer: [
    {
      id: 'draw_vine',
      season: 'summer',
      title: 'จั่วการ์ดต้นองุ่น',
      sub: 'Draw Vine',
      baseDesc: 'จั่วการ์ดต้นองุ่น 1 ใบ',
      bonusDesc: 'จั่วเพิ่มอีก 1 ใบ (รวม 2 ใบ)',
    },
    {
      id: 'tour',
      season: 'summer',
      title: 'ทัวร์ไร่องุ่น',
      sub: 'Give Tour',
      baseDesc: 'รับ 2 ลีรา (มีห้องชิมไวน์ +1 VP)',
      bonusDesc: 'รับเพิ่ม +1 ลีรา',
    },
    {
      id: 'build',
      season: 'summer',
      title: 'สร้างสิ่งก่อสร้าง',
      sub: 'Build Structure',
      baseDesc: 'สร้างสิ่งก่อสร้าง 1 ชิ้น',
      bonusDesc: 'ส่วนลด 1 ลีรา',
    },
    {
      id: 'play_summer_visitor',
      season: 'summer',
      title: 'เล่นผู้มาเยือนฤดูร้อน',
      sub: 'Summer Visitor',
      baseDesc: 'เล่นการ์ดผู้มาเยือนฤดูร้อน 1 ใบ',
      bonusDesc: 'เล่นการ์ดผู้มาเยือนฤดูร้อนเพิ่มได้อีก 1 ใบ',
    },
    {
      id: 'sell_buy',
      season: 'summer',
      title: 'ขายองุ่น / ซื้อ-ขายที่ดิน',
      sub: 'Sell Grapes / Buy-Sell Field',
      baseDesc: 'ขายองุ่นอย่างน้อย 1 ลูก หรือ ซื้อ/ขายที่ดิน 1 แปลง',
      bonusDesc: 'รับ +1 VP',
    },
    {
      id: 'plant',
      season: 'summer',
      title: 'ปลูกต้นองุ่น',
      sub: 'Plant Vine',
      baseDesc: 'ปลูกต้นองุ่น 1 ใบลงแปลง',
      bonusDesc: 'ปลูกได้สูงสุด 2 ใบ',
    },
  ],
  winter: [
    {
      id: 'draw_order',
      season: 'winter',
      title: 'จั่วใบสั่งซื้อไวน์',
      sub: 'Draw Wine Order',
      baseDesc: 'จั่วใบสั่งซื้อไวน์ 1 ใบ',
      bonusDesc: 'จั่วเพิ่มอีก 1 ใบ (รวม 2 ใบ)',
    },
    {
      id: 'harvest',
      season: 'winter',
      title: 'เก็บเกี่ยวองุ่น',
      sub: 'Harvest Field',
      baseDesc: 'เก็บเกี่ยวองุ่น 1 แปลง',
      bonusDesc: 'เก็บเกี่ยวได้สูงสุด 2 แปลง',
    },
    {
      id: 'play_winter_visitor',
      season: 'winter',
      title: 'เล่นผู้มาเยือนฤดูหนาว',
      sub: 'Winter Visitor',
      baseDesc: 'เล่นการ์ดผู้มาเยือนฤดูหนาว 1 ใบ',
      bonusDesc: 'เล่นการ์ดผู้มาเยือนฤดูหนาวเพิ่มได้อีก 1 ใบ',
    },
    {
      id: 'make_wine',
      season: 'winter',
      title: 'ทำไวน์',
      sub: 'Make Wine',
      baseDesc: 'แปรรูปองุ่นเป็นไวน์สูงสุด 2 ขวด',
      bonusDesc: 'ทำไวน์ได้สูงสุด 3 ขวด',
    },
    {
      id: 'train_worker',
      season: 'winter',
      title: 'ฝึกคนงานเพิ่ม',
      sub: 'Train Worker',
      baseDesc: 'จ่าย 4 ลีรา รับคนงานถาวร 1 ตัว (ใช้ปีหน้า)',
      bonusDesc: 'จ่ายเพียง 3 ลีรา (รับส่วนลด +1 ลีรา)',
    },
    {
      id: 'fill_order',
      season: 'winter',
      title: 'ส่งออเดอร์ไวน์',
      sub: 'Fill Wine Order',
      baseDesc: 'ส่งไวน์ตามใบสั่งซื้อ 1 ใบ (รับ VP + รายได้)',
      bonusDesc: 'รับเพิ่ม +1 VP',
    },
  ],
  gain_lira: {
    id: 'gain_lira',
    season: 'both',
    title: 'รับจ้างทั่วไป (+1 ลีรา)',
    sub: 'Gain 1 Lira',
    baseDesc: 'รับ 1 ลีรา (วางคนงานได้ไม่จำกัดจำนวน)',
  },
};

// 18 Official Red Mama Cards
export const MAMAS = [
  { id: 'm1', name: 'Alaena (อาลีนา)', desc: 'คนงานปกติ 2 • ต้นองุ่น 1 • ผู้มาเยือนร้อน 1 • ออเดอร์ 1', workers: 2, cards: { vine: 1, summerVisitor: 1, order: 1 } },
  { id: 'm2', name: 'Alyssa (อลิสซา)', desc: 'คนงานปกติ 2 • ต้นองุ่น 1 • ผู้มาเยือนร้อน 1 • ผู้มาเยือนหนาว 1', workers: 2, cards: { vine: 1, summerVisitor: 1, winterVisitor: 1 } },
  { id: 'm3', name: 'Ariel (เอเรียล)', desc: 'คนงานปกติ 2 • ผู้มาเยือนร้อน 1 • ออเดอร์ 1 • +2 ลีรา', workers: 2, lira: 2, cards: { summerVisitor: 1, order: 1 } },
  { id: 'm4', name: 'Casey (เคซีย์)', desc: 'คนงานปกติ 2 • ออเดอร์ 2 • ผู้มาเยือนหนาว 1', workers: 2, cards: { order: 2, winterVisitor: 1 } },
  { id: 'm5', name: 'Christine (คริสตีน)', desc: 'คนงานปกติ 2 • ต้นองุ่น 1 • ผู้มาเยือนหนาว 2', workers: 2, cards: { vine: 1, winterVisitor: 2 } },
  { id: 'm6', name: 'Danyel (ดาเนียล)', desc: 'คนงานปกติ 2 • ผู้มาเยือนร้อน 2 • ผู้มาเยือนหนาว 1', workers: 2, cards: { summerVisitor: 2, winterVisitor: 1 } },
  { id: 'm7', name: 'Deann (ดีแอน)', desc: 'คนงานปกติ 2 • ต้นองุ่น 1 • ออเดอร์ 1 • ผู้มาเยือนหนาว 1', workers: 2, cards: { vine: 1, order: 1, winterVisitor: 1 } },
  { id: 'm8', name: 'Emily (เอมิลี)', desc: 'คนงานปกติ 2 • ต้นองุ่น 1 • ผู้มาเยือนร้อน 2', workers: 2, cards: { vine: 1, summerVisitor: 2 } },
  { id: 'm9', name: 'Falon (ฟาลอน)', desc: 'คนงานปกติ 2 • ออเดอร์ 1 • ผู้มาเยือนหนาว 2', workers: 2, cards: { order: 1, winterVisitor: 2 } },
  { id: 'm10', name: 'Jess (เจสส์)', desc: 'คนงานปกติ 2 • ผู้มาเยือนร้อน 1 • ออเดอร์ 2', workers: 2, cards: { summerVisitor: 1, order: 2 } },
  { id: 'm11', name: 'Laura (ลอรา)', desc: 'คนงานปกติ 2 • ต้นองุ่น 1 • ออเดอร์ 2', workers: 2, cards: { vine: 1, order: 2 } },
  { id: 'm12', name: 'Margaret (มาร์กาเร็ต)', desc: 'คนงานปกติ 2 • ต้นองุ่น 2 • ผู้มาเยือนร้อน 1', workers: 2, cards: { vine: 2, summerVisitor: 1 } },
  { id: 'm13', name: 'Margot (มาร์โกต์)', desc: 'คนงานปกติ 2 • ผู้มาเยือนร้อน 1 • ออเดอร์ 1 • ผู้มาเยือนหนาว 1', workers: 2, cards: { summerVisitor: 1, order: 1, winterVisitor: 1 } },
  { id: 'm14', name: 'Naja (นาจา)', desc: 'คนงานปกติ 2 • ผู้มาเยือนร้อน 1 • ผู้มาเยือนหนาว 2', workers: 2, cards: { summerVisitor: 1, winterVisitor: 2 } },
  { id: 'm15', name: 'Nici (นิซี)', desc: 'คนงานปกติ 2 • ต้นองุ่น 2 • ออเดอร์ 1', workers: 2, cards: { vine: 2, order: 1 } },
  { id: 'm16', name: 'Nicole (นิโคล)', desc: 'คนงานปกติ 2 • ต้นองุ่น 1 • ผู้มาเยือนหนาว 1 • +2 ลีรา', workers: 2, lira: 2, cards: { vine: 1, winterVisitor: 1 } },
  { id: 'm17', name: 'Rebecca (รีเบคกา)', desc: 'คนงานปกติ 2 • ผู้มาเยือนร้อน 2 • ออเดอร์ 1', workers: 2, cards: { summerVisitor: 2, order: 1 } },
  { id: 'm18', name: 'Teruyo (เทรูโยะ)', desc: 'คนงานปกติ 2 • ต้นองุ่น 2 • ผู้มาเยือนหนาว 1', workers: 2, cards: { vine: 2, winterVisitor: 1 } },
];

// 18 Official Blue Papa Cards
export const PAPAS = [
  { id: 'p1', name: 'Andrew (แอนดรูว์)', baseLira: 1, choiceLira: 3, choiceStructure: 'trellis', cards: { vine: 1, summerVisitor: 2 }, desc: 'Grande 1 + 1 ลีรา • ต้นองุ่น 1, ร้อน 2 • เลือก (+3 ลีรา หรือ โครงค้าง)' },
  { id: 'p2', name: 'Jay (เจย์)', baseLira: 1, choiceLira: 3, choiceStructure: 'irrigation', cards: { summerVisitor: 1, order: 1, winterVisitor: 1 }, desc: 'Grande 1 + 1 ลีรา • ร้อน 1, ออเดอร์ 1, หนาว 1 • เลือก (+3 ลีรา หรือ ระบบน้ำ)' },
  { id: 'p3', name: 'Joel (โจเอล)', baseLira: 1, choiceLira: 2, choiceStructure: 'yoke', cards: { vine: 2, summerVisitor: 1 }, desc: 'Grande 1 + 1 ลีรา • ต้นองุ่น 2, ร้อน 1 • เลือก (+2 ลีรา หรือ แอกไถ)' },
  { id: 'p4', name: 'Trevor (เทรเวอร์)', baseLira: 1, choiceLira: 5, choiceStructure: 'tasting_room', cards: { vine: 1, order: 2 }, desc: 'Grande 1 + 1 ลีรา • ต้นองุ่น 1, ออเดอร์ 2 • เลือก (+5 ลีรา หรือ ห้องชิมไวน์)' },
  { id: 'p5', name: 'Antonio (อันโตนิโอ)', baseLira: 3, choiceLira: 2, choiceStructure: 'trellis', desc: 'Grande 1 + 3 ลีรา • เลือก (+2 ลีรา หรือ โครงค้างองุ่น)' },
  { id: 'p6', name: 'Bernardo (เบอร์นาร์โด)', baseLira: 2, choiceLira: 3, choiceStructure: 'irrigation', desc: 'Grande 1 + 2 ลีรา • เลือก (+3 ลีรา หรือ ระบบน้ำ)' },
  { id: 'p7', name: 'Carlo (คาโล)', baseLira: 4, choiceLira: 2, choiceStructure: 'yoke', desc: 'Grande 1 + 4 ลีรา • เลือก (+2 ลีรา หรือ แอกไถ)' },
  { id: 'p8', name: 'Domenico (โดเมนิโก)', baseLira: 1, choiceLira: 4, choiceStructure: 'medium_cellar', desc: 'Grande 1 + 1 ลีรา • เลือก (+4 ลีรา หรือ ห้องบ่มขนาดกลาง)' },
  { id: 'p9', name: 'Enrico (เอ็นริโก)', baseLira: 2, choiceLira: 4, choiceStructure: 'cottage', desc: 'Grande 1 + 2 ลีรา • เลือก (+4 ลีรา หรือ กระท่อมพักรับรอง)' },
  { id: 'p10', name: 'Federico (เฟเดริโก)', baseLira: 1, choiceLira: 5, choiceStructure: 'windmill', desc: 'Grande 1 + 1 ลีรา • เลือก (+5 ลีรา หรือ กังหันลม)' },
  { id: 'p11', name: 'Gaspare (กัสปาเร)', baseLira: 0, choiceLira: 6, choiceStructure: 'tasting_room', desc: 'Grande 1 + 0 ลีรา • เลือก (+6 ลีรา หรือ ห้องชิมไวน์)' },
  { id: 'p12', name: 'Lorenzo (ลอเรนโซ)', baseLira: 5, choiceLira: 2, choiceStructure: 'trellis', desc: 'Grande 1 + 5 ลีรา • เลือก (+2 ลีรา หรือ โครงค้างองุ่น)' },
  { id: 'p13', name: 'Marco (มาร์โก)', baseLira: 3, choiceLira: 3, choiceStructure: 'irrigation', desc: 'Grande 1 + 3 ลีรา • เลือก (+3 ลีรา หรือ ระบบน้ำ)' },
  { id: 'p14', name: 'Matteo (มัตเตโอ)', baseLira: 2, choiceLira: 4, choiceStructure: 'medium_cellar', desc: 'Grande 1 + 2 ลีรา • เลือก (+4 ลีรา หรือ ห้องบ่มขนาดกลาง)' },
  { id: 'p15', name: 'Paolo (เปาโล)', baseLira: 1, choiceLira: 4, choiceStructure: 'cottage', desc: 'Grande 1 + 1 ลีรา • เลือก (+4 ลีรา หรือ กระท่อมพักรับรอง)' },
  { id: 'p16', name: 'Rafael (ราฟาเอล)', baseLira: 2, choiceLira: 5, choiceStructure: 'windmill', desc: 'Grande 1 + 2 ลีรา • เลือก (+5 ลีรา หรือ กังหันลม)' },
  { id: 'p17', name: 'Stephan (สเตฟาน)', baseLira: 4, choiceLira: 3, choiceStructure: 'yoke', desc: 'Grande 1 + 4 ลีรา • เลือก (+3 ลีรา หรือ แอกไถ)' },
  { id: 'p18', name: 'Vincenzo (วินเชนโซ)', baseLira: 0, choiceLira: 6, choiceStructure: 'tasting_room', desc: 'Grande 1 + 0 ลีรา • เลือก (+6 ลีรา หรือ ห้องชิมไวน์)' },
];

// 42 Official Vine Cards (exact rulebook table)
function createVineCards() {
  const templates = [
    { name: 'Sangiovese (ซานโจเวเซ)', red: 1, white: 0, requires: [], copies: 4 },
    { name: 'Malvasia (มัลวาเซีย)', red: 0, white: 1, requires: [], copies: 4 },
    { name: 'Pinot (ปิโนต์)', red: 1, white: 1, requires: ['trellis'], copies: 6 },
    { name: 'Syrah (ซีราห์)', red: 2, white: 0, requires: ['trellis'], copies: 5 },
    { name: 'Trebbiano (เทรบเบียโน)', red: 0, white: 2, requires: ['trellis'], copies: 5 },
    { name: 'Merlot (แมร์โลต์)', red: 3, white: 0, requires: ['irrigation'], copies: 5 },
    { name: 'Sauvignon Blanc (โซวิญง บลอง)', red: 0, white: 3, requires: ['irrigation'], copies: 5 },
    { name: 'Cabernet Sauvignon (กาแบร์เน)', red: 4, white: 0, requires: ['trellis', 'irrigation'], copies: 4 },
    { name: 'Chardonnay (ชาร์ดอนเนย์)', red: 0, white: 4, requires: ['trellis', 'irrigation'], copies: 4 },
  ];
  const deck = [];
  let seq = 1;
  for (const t of templates) {
    for (let i = 0; i < t.copies; i++) {
      deck.push({
        id: `vine_${seq++}`,
        type: 'vine',
        name: t.name,
        red: t.red,
        white: t.white,
        requires: [...t.requires],
      });
    }
  }
  return deck;
}

// 36 Official Wine Order Cards
function createOrderCards() {
  const templates = [
    { name: 'เคียนติกลาสสิโก', wines: [{ color: 'red', minVal: 2 }], vp: 2, residual: 1, copies: 2 },
    { name: 'ไวน์ขาวทัสคานี', wines: [{ color: 'white', minVal: 2 }], vp: 2, residual: 1, copies: 2 },
    { name: 'บรูเนลโล บ่มดี', wines: [{ color: 'red', minVal: 4 }], vp: 3, residual: 1, copies: 2 },
    { name: 'แวร์นัชชา รสเลิศ', wines: [{ color: 'white', minVal: 4 }], vp: 3, residual: 1, copies: 2 },
    { name: 'คู่หูแดง-ขาว', wines: [{ color: 'red', minVal: 2 }, { color: 'white', minVal: 2 }], vp: 3, residual: 1, copies: 3 },
    { name: 'แดงคู่คลาสสิก', wines: [{ color: 'red', minVal: 3 }, { color: 'red', minVal: 3 }], vp: 4, residual: 1, copies: 2 },
    { name: 'ขาวคู่สดชื่น', wines: [{ color: 'white', minVal: 3 }, { color: 'white', minVal: 3 }], vp: 4, residual: 1, copies: 2 },
    { name: 'ดินเนอร์แดง-ขาว', wines: [{ color: 'red', minVal: 4 }, { color: 'white', minVal: 3 }], vp: 4, residual: 1, copies: 2 },
    { name: 'ซุปเปอร์ทัสคันคู่', wines: [{ color: 'red', minVal: 3 }, { color: 'white', minVal: 4 }], vp: 4, residual: 1, copies: 2 },
    { name: 'โรเซ่ฤดูร้อน', wines: [{ color: 'blush', minVal: 4 }], vp: 3, residual: 1, copies: 2 },
    { name: 'โรเซ่คู่อร่อย', wines: [{ color: 'blush', minVal: 5 }, { color: 'white', minVal: 3 }], vp: 5, residual: 2, copies: 2 },
    { name: 'โรเซ่ซานโจเวเซ', wines: [{ color: 'blush', minVal: 4 }, { color: 'red', minVal: 3 }], vp: 5, residual: 2, copies: 2 },
    { name: 'รีเซอร์วา แดงเข้ม', wines: [{ color: 'red', minVal: 6 }], vp: 4, residual: 2, copies: 2 },
    { name: 'รีเซอร์วา ขาวทอง', wines: [{ color: 'white', minVal: 6 }], vp: 4, residual: 2, copies: 2 },
    { name: 'ทริโอแห่งทัสคานี', wines: [{ color: 'red', minVal: 2 }, { color: 'white', minVal: 2 }, { color: 'red', minVal: 4 }], vp: 5, residual: 2, copies: 2 },
    { name: 'สปาร์กลิง ฉลองใหญ่', wines: [{ color: 'sparkling', minVal: 7 }], vp: 5, residual: 2, copies: 2 },
    { name: 'แชมเปญคู่ขวัญ', wines: [{ color: 'sparkling', minVal: 7 }, { color: 'white', minVal: 3 }], vp: 6, residual: 2, copies: 1 },
    { name: 'เกียรติยศแดง-โรเซ่', wines: [{ color: 'red', minVal: 5 }, { color: 'blush', minVal: 5 }], vp: 6, residual: 2, copies: 1 },
    { name: 'คอลเลกชันหลวง', wines: [{ color: 'red', minVal: 5 }, { color: 'white', minVal: 4 }, { color: 'blush', minVal: 4 }], vp: 6, residual: 2, copies: 1 },
  ];
  const deck = [];
  let seq = 1;
  for (const t of templates) {
    for (let i = 0; i < t.copies; i++) {
      deck.push({
        id: `order_${seq++}`,
        type: 'order',
        name: t.name,
        wines: t.wines.map((w) => ({ ...w })),
        vp: t.vp,
        residual: t.residual,
      });
    }
  }
  return deck;
}

// 38 Official Summer Visitor Cards
export const SUMMER_VISITORS = [
  { id: 'sv_01', type: 'summerVisitor', nameEn: 'Agriculturist', name: 'นักเกษตร (Agriculturist)', desc: 'ปลูกองุ่น 1 ใบ จากนั้นหากในแปลงนั้นมีองุ่นอย่างน้อย 3 สายพันธุ์ต่างกัน รับ 2 VP', inputType: 'plant', maxPlant: 1 },
  { id: 'sv_02', type: 'summerVisitor', nameEn: 'Architect', name: 'สถาปนิก (Architect)', desc: 'สร้างสิ่งปลูกสร้าง 1 อย่างโดยลดราคา 3 Lira หรือรับ 1 VP ต่อสิ่งปลูกสร้างราคา 4 Lira ที่คุณสร้างไว้แล้ว', inputType: 'build_or_vp', discount: 3 },
  { id: 'sv_03', type: 'summerVisitor', nameEn: 'Artisan', name: 'ช่างฝีมือ (Artisan)', desc: 'เลือก 1 อย่าง: รับ 3 Lira, สร้างสิ่งปลูกสร้างลดราคา 1 Lira หรือปลูกองุ่นได้สูงสุด 2 ใบ', inputType: 'artisan' },
  { id: 'sv_04', type: 'summerVisitor', nameEn: 'Auctioneer', name: 'ผู้ประมูล (Auctioneer)', desc: 'ทิ้งการ์ดบนมือ 2 ใบเพื่อรับ 4 Lira หรือทิ้งการ์ด 4 ใบเพื่อรับ 3 VP', inputType: 'auctioneer' },
  { id: 'sv_05', type: 'summerVisitor', nameEn: 'Banker', name: 'นายธนาคาร (Banker)', desc: 'รับ 5 Lira ผู้เล่นอื่นแต่ละคนอาจเสีย 1 VP เพื่อรับ 3 Lira', inputType: 'none' },
  { id: 'sv_06', type: 'summerVisitor', nameEn: 'Blacksmith', name: 'ช่างตีเหล็ก (Blacksmith)', desc: 'สร้างสิ่งปลูกสร้าง 1 อย่างโดยลดราคา 2 Lira หากเป็นสิ่งปลูกสร้างราคา 5 หรือ 6 Lira รับเพิ่ม 1 VP', inputType: 'build', discount: 2 },
  { id: 'sv_07', type: 'summerVisitor', nameEn: 'Broker', name: 'นายหน้า (Broker)', desc: 'จ่าย 9 Lira เพื่อรับ 3 VP หรือเสีย 2 VP เพื่อรับ 6 Lira', inputType: 'choice', choices: [{ key: 'a', label: 'จ่าย 9 Lira รับ +3 VP' }, { key: 'b', label: 'เสีย 2 VP รับ +6 Lira' }] },
  { id: 'sv_08', type: 'summerVisitor', nameEn: 'Buyer', name: 'ผู้ซื้อองุ่น (Buyer)', desc: 'จ่าย 2 Lira วางโทเคนองุ่นค่า 1 ลงบนลานคั้น หรือทิ้งโทเคนองุ่น 1 ชิ้นรับ 2 Lira และ 1 VP', inputType: 'buyer' },
  { id: 'sv_09', type: 'summerVisitor', nameEn: 'Contractor', name: 'ผู้รับเหมา (Contractor)', desc: 'เลือกทำ 2 อย่าง: รับ 1 VP, สร้างสิ่งปลูกสร้าง 1 อย่าง หรือปลูกองุ่น 1 ใบ', inputType: 'contractor' },
  { id: 'sv_10', type: 'summerVisitor', nameEn: 'Cultivator', name: 'ผู้เพาะปลูก (Cultivator)', desc: 'ปลูกองุ่น 1 ใบ โดยสามารถปลูกลงแปลงแม้ค่ารวมเกินความจุสูงสุดของแปลงได้', inputType: 'plant', maxPlant: 1, ignoreCapacity: true },
  { id: 'sv_11', type: 'summerVisitor', nameEn: 'Entertainer', name: 'นักแสดง (Entertainer)', desc: 'จ่าย 4 Lira จั่วผู้มาเยือนฤดูหนาว 3 ใบ หรือทิ้งไวน์ 1 ชิ้นและผู้มาเยือน 3 ใบรับ 3 VP', inputType: 'entertainer' },
  { id: 'sv_12', type: 'summerVisitor', nameEn: 'Grower', name: 'ชาวไร่องุ่น (Grower)', desc: 'ปลูกองุ่น 1 ใบ จากนั้นหากคุณปลูกองุ่นรวมทุกแปลงอย่างน้อย 6 ใบ รับ 2 VP', inputType: 'plant', maxPlant: 1 },
  { id: 'sv_13', type: 'summerVisitor', nameEn: 'Handyman', name: 'ช่างซ่อมบำรุง (Handyman)', desc: 'ผู้เล่นทุกคนสามารถสร้างสิ่งปลูกสร้างลด 2 Lira คุณรับ +1 VP ต่อผู้เล่นอื่นที่สร้าง', inputType: 'build_or_skip', discount: 2 },
  { id: 'sv_14', type: 'summerVisitor', nameEn: 'Homesteader', name: 'ผู้บุกเบิก (Homesteader)', desc: 'สร้างสิ่งปลูกสร้างลด 3 Lira หรือปลูกองุ่นได้สูงสุด 2 ใบ (เสีย 1 VP เพื่อทำทั้งสองอย่าง)', inputType: 'homesteader' },
  { id: 'sv_15', type: 'summerVisitor', nameEn: 'Horticulturist', name: 'นักพืชสวน (Horticulturist)', desc: 'ปลูกองุ่น 1 ใบโดยไม่ต้องมีสิ่งปลูกสร้าง หรือถอนและทิ้งการ์ดองุ่น 2 ใบรับ 3 VP', inputType: 'horticulturist' },
  { id: 'sv_16', type: 'summerVisitor', nameEn: 'Importer', name: 'ผู้นำเข้า (Importer)', desc: 'จั่วการ์ดผู้มาเยือนฤดูหนาว 3 ใบ (เว้นแต่ผู้เล่นอื่นรวมกันมอบผู้มาเยือนให้คุณ 3 ใบ)', inputType: 'none' },
  { id: 'sv_17', type: 'summerVisitor', nameEn: 'Landscaper', name: 'นักจัดภูมิทัศน์ (Landscaper)', desc: 'จั่วการ์ดองุ่น 1 ใบและปลูกได้สูงสุด 1 ใบ หรือสลับการ์ดองุ่น 2 ใบในแปลงของคุณ', inputType: 'landscaper' },
  { id: 'sv_18', type: 'summerVisitor', nameEn: 'Negotiator', name: 'นักเจรจา (Negotiator)', desc: 'ทิ้งโทเคนองุ่น 1 ชิ้นเพิ่มรายได้ประจำปี +1 Lira หรือทิ้งไวน์ 1 ชิ้นเพิ่มรายได้ +2 Lira', inputType: 'negotiator' },
  { id: 'sv_19', type: 'summerVisitor', nameEn: 'Novice Guide', name: 'มัคคุเทศก์ฝึกหัด (Novice Guide)', desc: 'รับ 3 Lira หรือผลิตโทเคนไวน์ได้สูงสุด 2 ชิ้น', inputType: 'novice_guide' },
  { id: 'sv_20', type: 'summerVisitor', nameEn: 'Organizer', name: 'ผู้จัดระเบียบ (Organizer)', desc: 'ย้ายไก่ไปช่องว่างบนตารางตื่นนอน รับโบนัสช่องนั้น แล้วผ่านเทิร์นถึงฤดูถัดไป', inputType: 'organizer' },
  { id: 'sv_21', type: 'summerVisitor', nameEn: 'Overseer', name: 'ผู้ตรวจงาน (Overseer)', desc: 'สร้างสิ่งปลูกสร้าง 1 อย่างราคาปกติและปลูกองุ่น 1 ใบ หากเป็นองุ่นค่า 4 รับเพิ่ม 1 VP', inputType: 'overseer' },
  { id: 'sv_22', type: 'summerVisitor', nameEn: 'Patron', name: 'ผู้อุปถัมภ์ (Patron)', desc: 'รับ 4 Lira หรือจั่วการ์ดออเดอร์ไวน์ 1 ใบและผู้มาเยือนฤดูหนาว 1 ใบ', inputType: 'choice', choices: [{ key: 'a', label: 'รับ 4 Lira' }, { key: 'b', label: 'จั่วออเดอร์ 1 + ผู้มาเยือนหนาว 1' }] },
  { id: 'sv_23', type: 'summerVisitor', nameEn: 'Peddler', name: 'พ่อค้าเร่ (Peddler)', desc: 'ทิ้งการ์ดบนมือ 2 ใบ เพื่อจั่วการ์ดอย่างละ 1 ใบจากทุกกอง', inputType: 'discard_for', count: 2 },
  { id: 'sv_24', type: 'summerVisitor', nameEn: 'Planner', name: 'นักวางแผน (Planner)', desc: 'วางคนงาน 1 ตัวบนช่องแอ็กชันฤดูหนาวและทำแอ็กชันนั้นทันที (ไม่รับโบนัส)', inputType: 'planner' },
  { id: 'sv_25', type: 'summerVisitor', nameEn: 'Planter', name: 'นักปลูก (Planter)', desc: 'ปลูกองุ่นได้สูงสุด 2 ใบและรับ 1 Lira หรือถอนและทิ้งการ์ดองุ่น 1 ใบรับ 2 VP', inputType: 'planter' },
  { id: 'sv_26', type: 'summerVisitor', nameEn: 'Producer', name: 'ผู้ผลิต (Producer)', desc: 'จ่าย 2 Lira เพื่อดึงคนงานสูงสุด 2 ตัวจากช่องแอ็กชันอื่นกลับมาใช้ใหม่ได้อีกในปีนี้', inputType: 'producer' },
  { id: 'sv_27', type: 'summerVisitor', nameEn: 'Sharecropper', name: 'ผู้เช่าทำไร่ (Sharecropper)', desc: 'ปลูกองุ่น 1 ใบโดยไม่ต้องมีสิ่งปลูกสร้าง หรือถอนและทิ้งการ์ดองุ่น 1 ใบรับ 2 VP', inputType: 'sharecropper' },
  { id: 'sv_28', type: 'summerVisitor', nameEn: 'Sponsor', name: 'ผู้สนับสนุน (Sponsor)', desc: 'จั่วการ์ดองุ่น 2 ใบ หรือรับ 3 Lira คุณอาจยอมเสีย 1 VP เพื่อทำทั้งสองอย่าง', inputType: 'choice', choices: [{ key: 'a', label: 'จั่วการ์ดองุ่น 2 ใบ' }, { key: 'b', label: 'รับ 3 Lira' }, { key: 'ab', label: 'เสีย 1 VP ทำทั้งสองอย่าง' }] },
  { id: 'sv_29', type: 'summerVisitor', nameEn: 'Stonemason', name: 'ช่างก่อหิน (Stonemason)', desc: 'จ่าย 8 Lira เพื่อสร้างสิ่งปลูกสร้างใดก็ได้ 2 อย่าง (ไม่ต้องจ่ายราคาปกติ)', inputType: 'stonemason' },
  { id: 'sv_30', type: 'summerVisitor', nameEn: 'Surveyor', name: 'นักสำรวจที่ดิน (Surveyor)', desc: 'รับ 2 Lira ต่อแปลงว่างที่คุณมี หรือรับ 1 VP ต่อแปลงที่มีองุ่นปลูกอยู่', inputType: 'choice', choices: [{ key: 'a', label: 'รับ 2 Lira ต่อแปลงว่าง' }, { key: 'b', label: 'รับ 1 VP ต่อแปลงที่มีต้นองุ่น' }] },
  { id: 'sv_31', type: 'summerVisitor', nameEn: 'Swindler', name: 'นักต้มตุ๋น (Swindler)', desc: 'ผู้เล่นอื่นแต่ละคนจ่ายให้คุณ 2 Lira หรือคุณรับ +1 VP ต่อผู้เล่นที่ไม่ได้จ่าย', inputType: 'none' },
  { id: 'sv_32', type: 'summerVisitor', nameEn: 'Tour Guide', name: 'มัคคุเทศก์ (Tour Guide)', desc: 'รับ 4 Lira หรือเก็บเกี่ยวองุ่น 1 แปลง', inputType: 'tour_guide' },
  { id: 'sv_33', type: 'summerVisitor', nameEn: 'Uncertified Architect', name: 'สถาปนิกเถื่อน (Uncertified Architect)', desc: 'เสีย 1 VP สร้างสิ่งปลูกสร้างราคา 2–3 Lira หรือเสีย 2 VP สร้างสิ่งปลูกสร้างใดก็ได้', inputType: 'uncertified_architect' },
  { id: 'sv_34', type: 'summerVisitor', nameEn: 'Uncertified Broker', name: 'นายหน้าเถื่อน (Uncertified Broker)', desc: 'เสีย 3 VP เพื่อรับ 9 Lira หรือจ่าย 6 Lira เพื่อรับ 2 VP', inputType: 'choice', choices: [{ key: 'a', label: 'เสีย 3 VP รับ +9 Lira' }, { key: 'b', label: 'จ่าย 6 Lira รับ +2 VP' }] },
  { id: 'sv_35', type: 'summerVisitor', nameEn: 'Vendor', name: 'ผู้ค้าส่ง (Vendor)', desc: 'จั่วการ์ดองุ่น 1, ออเดอร์ 1 และผู้มาเยือนหนาว 1 ใบ (คู่แข่งจั่วผู้มาเยือนร้อน 1 ใบ)', inputType: 'none' },
  { id: 'sv_36', type: 'summerVisitor', nameEn: 'Volunteer Crew', name: 'อาสาสมัคร (Volunteer Crew)', desc: 'คุณและผู้เล่นอื่นปลูกองุ่น 1 ใบ รับ +2 Lira ต่อผู้เล่นอื่นที่ปลูก', inputType: 'volunteer_crew' },
  { id: 'sv_37', type: 'summerVisitor', nameEn: 'Wedding Party', name: 'งานแต่งงาน (Wedding Party)', desc: 'จ่ายผู้เล่นอื่นได้สูงสุด 3 คน คนละ 2 Lira และรับ 1 VP ต่อคน', inputType: 'wedding_party' },
  { id: 'sv_38', type: 'summerVisitor', nameEn: 'Wine Critic', name: 'นักวิจารณ์ไวน์ (Wine Critic)', desc: 'จั่วผู้มาเยือนฤดูหนาว 2 ใบ หรือทิ้งโทเคนไวน์ค่า 7 ขึ้นไป 1 ชิ้นเพื่อรับ 4 VP', inputType: 'wine_critic' },
];

// 38 Official Winter Visitor Cards
export const WINTER_VISITORS = [
  { id: 'wv_01', type: 'winterVisitor', nameEn: 'Assessor', name: 'ผู้ประเมิน (Assessor)', desc: 'รับ 1 Lira ต่อการ์ดบนมือแต่ละใบ (ไม่นับใบนี้) หรือทิ้งการ์ดบนมือทั้งหมด (≥1 ใบ) รับ 2 VP', inputType: 'choice', choices: [{ key: 'a', label: 'รับ 1 Lira ต่อการ์ดบนมือแต่ละใบ' }, { key: 'b', label: 'ทิ้งการ์ดบนมือทั้งหมด รับ +2 VP' }] },
  { id: 'wv_02', type: 'winterVisitor', nameEn: 'Benefactor', name: 'ผู้ใจบุญ (Benefactor)', desc: 'จั่วการ์ดองุ่น 1 และผู้มาเยือนร้อน 1 ใบ หรือทิ้งการ์ดผู้มาเยือน 2 ใบเพื่อรับ 2 VP', inputType: 'benefactor' },
  { id: 'wv_03', type: 'winterVisitor', nameEn: 'Bottler', name: 'ผู้บรรจุขวด (Bottler)', desc: 'ผลิตโทเคนไวน์ได้สูงสุด 3 ชิ้น และรับ 1 VP ต่อประเภทไวน์ที่ผลิต', inputType: 'make_wine', maxWines: 3 },
  { id: 'wv_04', type: 'winterVisitor', nameEn: 'Caravan', name: 'กองคาราวาน (Caravan)', desc: 'เปิดการ์ดใบบนสุดทั้ง 4 กอง เลือกจั่ว 2 ใบ และทิ้งใบที่เหลือ', inputType: 'none' },
  { id: 'wv_05', type: 'winterVisitor', nameEn: 'Craftsman', name: 'ช่างฝีมือ (Craftsman)', desc: 'เลือกทำ 2 อย่าง: จั่วออเดอร์ 1 ใบ, อัปเกรดห้องบ่มราคาปกติ หรือรับ 1 VP', inputType: 'craftsman' },
  { id: 'wv_06', type: 'winterVisitor', nameEn: 'Crush Expert', name: 'ผู้เชี่ยวชาญการคั้น (Crush Expert)', desc: 'รับ 3 Lira และจั่วออเดอร์ 1 ใบ หรือผลิตโทเคนไวน์ได้สูงสุด 3 ชิ้น', inputType: 'crush_expert' },
  { id: 'wv_07', type: 'winterVisitor', nameEn: 'Crusher', name: 'ผู้ช่วยบดองุ่น (Crusher)', desc: 'รับ 3 Lira และจั่วผู้มาเยือนร้อน 1 ใบ หรือจั่วออเดอร์ 1 ใบและผลิตไวน์ได้สูงสุด 2 ชิ้น', inputType: 'crusher' },
  { id: 'wv_08', type: 'winterVisitor', nameEn: 'Designer', name: 'นักออกแบบ (Designer)', desc: 'สร้างสิ่งปลูกสร้าง 1 อย่างราคาปกติ จากนั้นหากมีอย่างน้อย 6 อย่าง รับ 2 VP', inputType: 'build', discount: 0 },
  { id: 'wv_09', type: 'winterVisitor', nameEn: 'Exporter', name: 'ผู้ส่งออก (Exporter)', desc: 'เลือก 1 อย่าง: ผลิตไวน์สูงสุด 2 ชิ้น, ส่งออเดอร์ไวน์ 1 ใบ หรือทิ้งโทเคนองุ่น 1 ชิ้นรับ 2 VP', inputType: 'exporter' },
  { id: 'wv_10', type: 'winterVisitor', nameEn: 'Governess', name: 'พี่เลี้ยง (Governess)', desc: 'จ่าย 3 Lira ฝึกคนงาน 1 ตัวใช้ได้ทันทีในปีนี้ หรือทิ้งโทเคนไวน์ 1 ชิ้นรับ 2 VP', inputType: 'governess' },
  { id: 'wv_11', type: 'winterVisitor', nameEn: 'Governor', name: 'ผู้ว่าการ (Governor)', desc: 'ผู้เล่นอื่นสูงสุด 3 คนมอบผู้มาเยือนร้อนให้คุณคนละ 1 ใบ หากไม่มีให้รับคนละ 1 VP', inputType: 'none' },
  { id: 'wv_12', type: 'winterVisitor', nameEn: 'Guest Speaker', name: 'วิทยากร (Guest Speaker)', desc: 'ผู้เล่นทุกคนจ่าย 1 Lira ฝึกคนงาน 1 ตัวได้ คุณรับ +1 VP ต่อผู้เล่นอื่นที่ฝึก', inputType: 'choice', choices: [{ key: 'a', label: 'จ่าย 1 Lira ฝึกคนงาน 1 ตัว' }, { key: 'b', label: 'ไม่ฝึกคนงาน (รับเฉพาะ VP จากคู่แข่ง)' }] },
  { id: 'wv_13', type: 'winterVisitor', nameEn: 'Harvest Expert', name: 'ผู้เชี่ยวชาญเก็บเกี่ยว (Harvest Expert)', desc: 'เก็บเกี่ยว 1 แปลง และเลือกจั่วการ์ดองุ่น 1 ใบ หรือจ่าย 1 Lira สร้างแอกไถ (Yoke)', inputType: 'harvest_choice', maxHarvest: 1, choices: [{ key: 'a', label: 'จั่วการ์ดองุ่น 1 ใบ' }, { key: 'b', label: 'จ่าย 1 Lira สร้างแอกไถ (Yoke)' }] },
  { id: 'wv_14', type: 'winterVisitor', nameEn: 'Harvester', name: 'ผู้เก็บเกี่ยว (Harvester)', desc: 'เก็บเกี่ยวองุ่นได้สูงสุด 2 แปลง และเลือก: รับ 2 Lira หรือรับ 1 VP', inputType: 'harvest_choice', maxHarvest: 2, choices: [{ key: 'a', label: 'รับ 2 Lira' }, { key: 'b', label: 'รับ 1 VP' }] },
  { id: 'wv_15', type: 'winterVisitor', nameEn: 'Innkeeper', name: 'เจ้าของโรงแรม (Innkeeper)', desc: 'หยิบการ์ดใบบนสุดจากกองทิ้งที่ต่างกัน 2 กองขึ้นมือ', inputType: 'innkeeper' },
  { id: 'wv_16', type: 'winterVisitor', nameEn: 'Jack-of-All-Trades', name: 'สารพัดช่าง (Jack-of-All-Trades)', desc: 'เลือกทำ 2 อย่าง: เก็บเกี่ยว 1 แปลง, ผลิตไวน์สูงสุด 2 ชิ้น หรือส่งออเดอร์ไวน์ 1 ใบ', inputType: 'jack' },
  { id: 'wv_17', type: 'winterVisitor', nameEn: 'Judge', name: 'ผู้พิพากษา (Judge)', desc: 'จั่วผู้มาเยือนฤดูร้อน 2 ใบ หรือทิ้งโทเคนไวน์ค่า 4 ขึ้นไป 1 ชิ้นเพื่อรับ 3 VP', inputType: 'judge' },
  { id: 'wv_18', type: 'winterVisitor', nameEn: 'Laborer', name: 'แรงงาน (Laborer)', desc: 'เก็บเกี่ยวสูงสุด 2 แปลง หรือผลิตไวน์สูงสุด 3 ชิ้น (เสีย 1 VP เพื่อทำทั้งสองอย่าง)', inputType: 'laborer' },
  { id: 'wv_19', type: 'winterVisitor', nameEn: 'Manager', name: 'ผู้จัดการ (Manager)', desc: 'ทำแอ็กชันใดก็ได้จากฤดูร้อน (ไม่รวมโบนัส) โดยไม่ต้องวางคนงาน', inputType: 'manager' },
  { id: 'wv_20', type: 'winterVisitor', nameEn: 'Marketer', name: 'นักการตลาด (Marketer)', desc: 'จั่วผู้มาเยือนร้อน 2 ใบและรับ 1 Lira หรือส่งออเดอร์ไวน์ 1 ใบและรับเพิ่มอีก 1 VP', inputType: 'marketer' },
  { id: 'wv_21', type: 'winterVisitor', nameEn: 'Master Vintner', name: 'ปรมาจารย์ไวน์ (Master Vintner)', desc: 'อัปเกรดห้องบ่มขั้นถัดไปลด 2 Lira หรือบ่มไวน์ 1 ชิ้น (+1 ค่า) แล้วส่งออเดอร์ไวน์ 1 ใบ', inputType: 'master_vintner' },
  { id: 'wv_22', type: 'winterVisitor', nameEn: 'Mentor', name: 'ที่ปรึกษา (Mentor)', desc: 'ผู้เล่นทุกคนผลิตไวน์สูงสุด 2 ชิ้น คุณจั่วการ์ดองุ่นหรือผู้มาเยือนร้อนต่อคู่แข่งที่ทำ', inputType: 'mentor' },
  { id: 'wv_23', type: 'winterVisitor', nameEn: 'Merchant', name: 'พ่อค้าไวน์ (Merchant)', desc: 'จ่าย 3 Lira วางองุ่นแดง 1 และขาว 1 ลงลานคั้น หรือส่งออเดอร์ 1 ใบและรับเพิ่ม +1 VP', inputType: 'merchant' },
  { id: 'wv_24', type: 'winterVisitor', nameEn: 'Motivator', name: 'ผู้ปลุกใจ (Motivator)', desc: 'ผู้เล่นแต่ละคนดึง Grande Worker กลับมาใช้ใหม่ได้ คุณรับ +1 VP ต่อผู้เล่นอื่นที่ดึงกลับ', inputType: 'none' },
  { id: 'wv_25', type: 'winterVisitor', nameEn: 'Noble', name: 'ขุนนาง (Noble)', desc: 'จ่าย 1 Lira เพิ่มรายได้ประจำปี +1 Lira หรือลดรายได้ประจำปี 2 Lira รับ 2 VP', inputType: 'choice', choices: [{ key: 'a', label: 'จ่าย 1 Lira เพิ่มรายได้ +1/ปี' }, { key: 'b', label: 'ลดรายได้ 2/ปี รับ +2 VP' }] },
  { id: 'wv_26', type: 'winterVisitor', nameEn: 'Oenologist', name: 'นักปรุงไวน์ (Oenologist)', desc: 'บ่มไวน์ทั้งหมดในห้องบ่ม 2 ครั้ง (+2 ค่า) หรือจ่าย 3 Lira อัปเกรดห้องบ่มขั้นถัดไป', inputType: 'choice', choices: [{ key: 'a', label: 'บ่มไวน์ทั้งหมด +2 ระดับ' }, { key: 'b', label: 'จ่าย 3 Lira อัปเกรดห้องบ่ม' }] },
  { id: 'wv_27', type: 'winterVisitor', nameEn: 'Politician', name: 'นักการเมือง (Politician)', desc: 'หากมี VP ต่ำกว่า 0 รับ 6 Lira มิฉะนั้นจั่วการ์ดองุ่น 1, ผู้มาเยือนร้อน 1 และออเดอร์ 1 ใบ', inputType: 'none' },
  { id: 'wv_28', type: 'winterVisitor', nameEn: 'Professor', name: 'ศาสตราจารย์ (Professor)', desc: 'จ่าย 2 Lira ฝึกคนงาน 1 ตัว หรือรับ 2 VP หากมีคนงานครบ 6 ตัวแล้ว', inputType: 'choice', choices: [{ key: 'a', label: 'จ่าย 2 Lira ฝึกคนงาน 1 ตัว' }, { key: 'b', label: 'รับ +2 VP (เมื่อมีคนงาน 6 ตัว)' }] },
  { id: 'wv_29', type: 'winterVisitor', nameEn: 'Promoter', name: 'ผู้โปรโมต (Promoter)', desc: 'ทิ้งโทเคนองุ่นหรือไวน์ 1 ชิ้นเพื่อรับ 1 VP และเพิ่มรายได้ประจำปี +1 Lira', inputType: 'promoter' },
  { id: 'wv_30', type: 'winterVisitor', nameEn: 'Queen', name: 'ราชินี (Queen)', desc: 'ผู้เล่นทางขวาเลือก: เสีย 1 VP, มอบผู้มาเยือน 2 ใบ หรือจ่ายคุณ 3 Lira', inputType: 'none' },
  { id: 'wv_31', type: 'winterVisitor', nameEn: 'Reaper', name: 'นักเก็บเกี่ยวใหญ่ (Reaper)', desc: 'เก็บเกี่ยวองุ่นได้สูงสุด 3 แปลง หากเก็บเกี่ยวครบ 3 แปลง รับ 2 VP', inputType: 'harvest', maxHarvest: 3 },
  { id: 'wv_32', type: 'winterVisitor', nameEn: 'Scholar', name: 'นักวิชาการ (Scholar)', desc: 'จั่วออเดอร์ไวน์ 2 ใบ หรือจ่าย 3 Lira ฝึกคนงาน 1 ตัว (เสีย 1 VP ทำทั้งสองอย่าง)', inputType: 'choice', choices: [{ key: 'a', label: 'จั่วออเดอร์ไวน์ 2 ใบ' }, { key: 'b', label: 'จ่าย 3 Lira ฝึกคนงาน 1 ตัว' }, { key: 'ab', label: 'เสีย 1 VP ทำทั้งสองอย่าง' }] },
  { id: 'wv_33', type: 'winterVisitor', nameEn: 'Supervisor', name: 'ผู้ควบคุม (Supervisor)', desc: 'ผลิตโทเคนไวน์ได้สูงสุด 2 ชิ้น และรับ +1 VP ต่อ Sparkling Wine แต่ละชิ้นที่ผลิต', inputType: 'make_wine', maxWines: 2 },
  { id: 'wv_34', type: 'winterVisitor', nameEn: 'Taster', name: 'นักชิม (Taster)', desc: 'ทิ้งไวน์ 1 ชิ้นรับ 4 Lira หากเป็นไวน์ค่าสูงสุดในห้องบ่มทุกคน (ไม่เสมอ) รับ +2 VP', inputType: 'taster' },
  { id: 'wv_35', type: 'winterVisitor', nameEn: 'Teacher', name: 'คุณครู (Teacher)', desc: 'ผลิตโทเคนไวน์ได้สูงสุด 2 ชิ้น หรือจ่าย 2 Lira เพื่อฝึกคนงาน 1 ตัว', inputType: 'teacher' },
  { id: 'wv_36', type: 'winterVisitor', nameEn: 'Uncertified Oenologist', name: 'นักปรุงไวน์เถื่อน (Uncertified Oenologist)', desc: 'บ่มไวน์ทั้งหมด 2 ครั้ง หรือเสีย 1 VP เพื่ออัปเกรดห้องบ่มขั้นถัดไป', inputType: 'choice', choices: [{ key: 'a', label: 'บ่มไวน์ทั้งหมด +2 ระดับ' }, { key: 'b', label: 'เสีย 1 VP อัปเกรดห้องบ่ม' }] },
  { id: 'wv_37', type: 'winterVisitor', nameEn: 'Uncertified Teacher', name: 'ครูเถื่อน (Uncertified Teacher)', desc: 'เสีย 1 VP ฝึกคนงาน 1 ตัว หรือรับ 1 VP ต่อผู้เล่นอื่นที่มีคนงานครบ 6 ตัว', inputType: 'choice', choices: [{ key: 'a', label: 'เสีย 1 VP ฝึกคนงาน 1 ตัว' }, { key: 'b', label: 'รับ +1 VP ต่อคู่แข่งที่มีคนงาน 6 ตัว' }] },
  { id: 'wv_38', type: 'winterVisitor', nameEn: 'Zymologist', name: 'ผู้เชี่ยวชาญการหมัก (Zymologist)', desc: 'ผลิตโทเคนไวน์ค่า 4 ขึ้นไปได้สูงสุด 2 ชิ้น แม้ยังไม่ได้อัปเกรดห้องบ่มก็ตาม', inputType: 'make_wine', maxWines: 2, minVal: 4, ignoreCellarCap: true },
];

export function getAllDecks() {
  return {
    vine: createVineCards(),
    order: createOrderCards(),
    summerVisitor: SUMMER_VISITORS.map((c) => ({ ...c })),
    winterVisitor: WINTER_VISITORS.map((c) => ({ ...c })),
  };
}
