// Bilingual (Thai / Simplified Chinese) Guide, Worked Gameplay Examples, Interactive Practice Drills & Live Coach
// Covers all 5 games: Viticulture EE, Azul: Summer Pavilion, Love Letter, Manila, and Shark

import { bindLangSwitchers, getLang, isZh, renderLangSwitcherHtml, t } from './i18n.js';

let activeGuideState = null; // { gameType, tab, drillIdx, drillStepState, ctx }
let practiceCoachEnabled = false;

export function isPracticeCoachEnabled() {
  return practiceCoachEnabled;
}

export function setPracticeCoachEnabled(val) {
  practiceCoachEnabled = Boolean(val);
}

const L = (th, zh) => (isZh() ? zh : th);

// Helper: small inline Azul diamond SVG for examples & interactive drills
function miniDiamond(color, { wild = false, size = 20 } = {}) {
  const palette = {
    purple: { mid: '#7b34c4', rim: '#2f0a5c' },
    green: { mid: '#159355', rim: '#06381e' },
    orange: { mid: '#e26116', rim: '#662002' },
    yellow: { mid: '#e4ad10', rim: '#6b4300' },
    blue: { mid: '#1c66d8', rim: '#072258' },
    red: { mid: '#cf2434', rim: '#54060f' },
  };
  const pal = palette[color] || palette.blue;
  const h = Math.round(size * 1.45);
  return `
    <svg viewBox="0 0 36 56" width="${size}" height="${h}" class="tut-diamond-svg" aria-hidden="true">
      <polygon points="18,2.5 33.5,28 18,53.5 2.5,28" fill="${pal.mid}" stroke="${wild ? '#fde047' : pal.rim}" stroke-width="${wild ? 2.6 : 1.8}" />
      <polygon points="18,2.5 2.5,28 9,28 18,12" fill="#fff" fill-opacity="0.38" />
      <polygon points="33.5,28 18,53.5 18,44 27,28" fill="#000" fill-opacity="0.28" />
      ${wild ? `<text x="18" y="30" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="900" fill="#fff7d6">✦</text>` : ''}
    </svg>
  `;
}

// ============================================================
// TAB 1: HOW-TO-PLAY GUIDES (TH & ZH FOR ALL 3 GAMES)
// ============================================================
function renderGuideTab(gameType, ctx) {
  if (gameType === 'azul') return renderAzulGuide(ctx);
  if (gameType === 'loveletter') return renderLoveLetterGuide(ctx);
  if (gameType === 'manila') return renderManilaGuide();
  if (gameType === 'shark') return renderSharkGuide();
  if (gameType === 'architects') return renderArchitectsGuide();
  if (gameType === 'seasalt') return renderSeaSaltGuide();
  if (gameType === 'ttr') return renderTtrGuide();
  if (gameType === 'splendor') return renderSplendorGuide();
  if (gameType === 'scout') return renderScoutGuide();
  if (gameType === 'sixnimmt') return renderSixNimmtGuide();
  if (gameType === 'stockpile') return renderStockpileGuide();
  if (gameType === 'acquire') return renderAcquireGuide();
  if (gameType === 'chinatown') return renderChinatownGuide();
  if (gameType === 'bohnanza') return renderBohnanzaGuide();
  return renderViticultureGuide();
}

function renderStockpileGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">📈</div>
        <div>
          <h4>${L('เป้าหมาย & การชนะเกม Stockpile (คู่มือฉบับสมบูรณ์)', '股票内幕 (Stockpile) 完整规则手册')}</h4>
          <p>${L(
            'รับบทนักลงทุนตลาดหุ้นที่ใช้ <strong>ข้อมูลวงใน (Insider Info)</strong> ปั่นราคา ประมูลกองหุ้น และชิงขายหนีหุ้นล้มละลาย เล่นจบตามจำนวนรอบที่กำหนด → ขายหุ้นทั้งหมด + แจก<strong>โบนัสผู้ถือหุ้นใหญ่ (+$10k/บริษัท)</strong> — <strong>ใครมีทรัพย์สินรวม (เงินสด + มูลค่าหุ้น + โบนัส) สูงที่สุดเป็นผู้ชนะ!</strong> หากเท่ากันตัดสินจาก: (1) เงินสดก่อนขายหุ้น → (2) จำนวนใบหุ้นที่ถือทั้งหมด',
            '化身华尔街内幕操盘手，利用<strong>秘密预测</strong>竞拍股堆、抢分红拆股、躲避破产！完成规定轮数后清算所有持股并颁发<strong>最大股东奖金（+$10k/家）</strong>——<strong>总资产最高者胜！</strong>平局依次比较：(1) 清算前现金 → (2) 总持股数。'
          )}</p>
        </div>
      </div>

      <h4 class="tut-heading">⚙️ ${L('1. การจัดโต๊ะเริ่มต้นตามจำนวนผู้เล่น', '1. 开局配置表')}</h4>
      <table style="width:100%;border-collapse:collapse;font-size:0.84rem;margin-bottom:10px">
        <thead><tr style="background:rgba(15,23,42,0.12);text-align:left">
          <th style="padding:6px">${L('จำนวนผู้เล่น', '玩家人数')}</th>
          <th style="padding:6px;text-align:center">${L('จำนวนรอบ', '总轮数')}</th>
          <th style="padding:6px;text-align:center">${L('จำนวนกองหุ้น/รอบ', '每轮股堆数')}</th>
          <th style="padding:6px;text-align:center">${L('ข่าวสาธารณะ/รอบ', '公开预测数')}</th>
          <th style="padding:6px;text-align:center">${L('เงินสดเริ่มต้น', '起始资金')}</th>
        </tr></thead>
        <tbody>
          <tr><td style="padding:5px">2 ${L('คน', '人')}</td><td style="text-align:center">6</td><td style="text-align:center">3</td><td style="text-align:center">2</td><td style="text-align:center">$20k + 1 ${L('หุ้น', '股')}</td></tr>
          <tr><td style="padding:5px">3 ${L('คน', '人')}</td><td style="text-align:center">6</td><td style="text-align:center">3</td><td style="text-align:center">2</td><td style="text-align:center">$20k + 1 ${L('หุ้น', '股')}</td></tr>
          <tr><td style="padding:5px">4 ${L('คน', '人')}</td><td style="text-align:center">5</td><td style="text-align:center">4</td><td style="text-align:center">2</td><td style="text-align:center">$20k + 1 ${L('หุ้น', '股')}</td></tr>
          <tr><td style="padding:5px">5 ${L('คน', '人')}</td><td style="text-align:center">4</td><td style="text-align:center">5</td><td style="text-align:center">1</td><td style="text-align:center">$20k + 1 ${L('หุ้น', '股')}</td></tr>
        </tbody>
      </table>

      <h4 class="tut-heading">🏢 ${L('2. หุ้น 6 บริษัท & กองการ์ดตลาด 78 ใบ', '2. 六大公司与 78 张市场牌库')}</h4>
      <ul class="tut-ul">
        <li>${L('<strong>6 บริษัท (ทุกตัวเริ่มราคา $5k):</strong> 🏦 A-Bank • 💻 BlueChip Tech • 🛢️ Crimson Oil • 🚂 Emerald Rail • 💊 Royal Pharma • 🚗 Silver Motors (บริษัทละ 10 หุ้น = 60 ใบ)', '<strong>6 家公司（起始价均为 $5k）：</strong>🏦 A-Bank • 💻 BlueChip • 🛢️ Crimson • 🚂 Emerald • 💊 Royal • 🚗 Silver（每家 10 股，共 60 张）')}</li>
        <li>${L('<strong>การ์ดพิเศษ 18 ใบ:</strong> ค่าธรรมเนียม <code>-$1k</code> (4 ใบ), ค่าธรรมเนียม <code>-$2k</code> (4 ใบ), ข่าวดี <code>BOOM +2</code> (5 ใบ), ข่าวร้าย <code>BUST -2</code> (5 ใบ)', '<strong>特殊事件牌 18 张：</strong>手续费 <code>-$1k</code>×4、<code>-$2k</code>×4、利好 <code>BOOM +2</code>×5、利空 <code>BUST -2</code>×5')}</li>
        <li>${L('<strong>การ์ดพยากรณ์ (Forecast 14 ใบ):</strong> <code>+4, +3, +3, +2, +2, +1, -1, -2, -2, -3, -3, -4, DIV, DIV</code> — สุ่มให้บริษัทละ 1 ใบทุกรอบ', '<strong>预测牌池（14 张）：</strong><code>+4, +3, +3, +2, +2, +1, -1, -2, -2, -3, -3, -4, DIV, DIV</code>')}</li>
      </ul>

      <h4 class="tut-heading">🔄 ${L('3. ลำดับการเล่น 5 ขั้นตอนในแต่ละรอบ', '3. 每轮 5 大阶段详解')}</h4>
      <ol class="tut-ul">
        <li><strong>${L('ขั้นที่ 1 — จัดกอง (Supply, พร้อมกันทุกคน):', '阶段 1 — 放置筹码 (Supply, 同步进行)：')}</strong> ${L('แต่ละกองเริ่มต้นมีการ์ดหงาย 1 ใบ ทุกคนจั่วการ์ดตลาดลับ 2 ใบ → เลือกวาง <strong>หงาย 1 ใบ</strong> (ทุกคนเห็น) + <strong>คว่ำ 1 ใบ</strong> (เฉพาะคุณที่จำได้) ลงกองใดก็ได้ (ลงกองเดียวกันก็ได้!)', '每堆初始明置 1 张；全员暗抽 2 张，选 1 张<strong>明置</strong> + 1 张<strong>暗置</strong>放入任意股堆（可放同一堆）！')}</li>
        <li><strong>${L('ขั้นที่ 2 — ประมูลกองหุ้น (Demand):', '阶段 2 — 竞拍股堆 (Demand)：')}</strong> ${L('ผลัดกันวางเดิมพันบนกองหุ้น • กองว่างวางเริ่ม <code>$0k</code> ได้ • กองที่มีคนจับจองอยู่ต้องเสนอ<strong>สูงกว่าเดิมอย่างน้อย $1k</strong> เพื่อแย่ง → เจ้าของเก่าที่โดนปาดหน้าจะถูกเด้งกลับเข้าคิวเพื่อไปประมูลกองอื่น! ห้ามวางเกินเงินสดในมือ เมื่อทุกคนมีกองครบ จ่ายเงินและเก็บการ์ดทั้งหมด (ค่าธรรมเนียมหักทันทีต่ำสุดเหลือ $0k)', '轮流竞拍：空堆可 <code>$0k</code> 起拍；抢夺他人占用的股堆须<strong>严格加价</strong>，被顶掉的玩家重新排队竞拍！全员定格后扣款领牌。')}</li>
        <li><strong>${L('ขั้นที่ 3 — ข่าวด่วน (Action):', '阶段 3 — 突发事件 (Action)：')}</strong> ${L('ใครได้การ์ด <code>BOOM (+2)</code> หรือ <code>BUST (-2)</code> ต้องใช้ทันทีกับบริษัทใดก็ได้ (สามารถทำให้หุ้นแตกพาร์หรือล้มละลายกลางรอบได้!)', '持有 <code>BOOM (+2)</code> / <code>BUST (-2)</code> 者须对任意公司立即打出，可当场触发拆股或破产！')}</li>
        <li><strong>${L('ขั้นที่ 4 — ขายหุ้น (Selling):', '阶段 4 — 出售股票 (Selling)：')}</strong> ${L('ผลัดกันเลือกขายหุ้นกี่ใบก็ได้ตามราคาปัจจุบันเพื่อรับเงินสดก่อนเปิดข่าว (หรือถือต่อเพื่อรอรับปันผล/แตกพาร์)', '按当前股价自由抛售任意数量股票换取现金，或继续持有博取利好/分红！')}</li>
        <li><strong>${L('ขั้นที่ 5 — เปิดข่าวพยากรณ์ทั้ง 6 บริษัท:', '阶段 5 — 揭晓全部 6 家预测：')}</strong>
          <br/>• <strong>DIV (ปันผล):</strong> ${L('รับ <strong>$2k ต่อหุ้น</strong> (เจ้าสัวปันผลได้ $3k/หุ้น!)', '每股派发 <strong>$2k</strong>（分红男爵每股 $3k）')}
          <br/>• <strong>💥 แตกพาร์ (SPLIT! ราคา > 10):</strong> ${L('หุ้นของทุกคนในบริษัทนั้น<strong>เพิ่มเป็น 2 เท่า!</strong> แล้วรีเซ็ตราคาลงมาที่ <strong>$6k</strong>', '所有持有该股的玩家<strong>股数翻倍 (×2)！</strong>股价重置回 <strong>$6k</strong>')}
          <br/>• <strong>💀 ล้มละลาย (BANKRUPT! ราคา < 1):</strong> ${L('หุ้นของทุกคนในบริษัทนั้น<strong>ถูกล้างเป็น 0 ทันที!</strong> แล้วรีเซ็ตราคาขึ้นมาที่ <strong>$5k</strong>', '所有持有该股的玩家<strong>股票全部清零！</strong>股价重置回 <strong>$5k</strong>')}
        </li>
      </ol>

      <h4 class="tut-heading">🎩 ${L('4. พลังการ์ดนักลงทุนทั้ง 6 คน (Investor Powers)', '4. 六位投资者专属技能')}</h4>
      <table style="width:100%;border-collapse:collapse;font-size:0.82rem;margin-bottom:8px">
        <tbody>
          <tr><td style="padding:4px"><strong>🕵️ ${L('เจ้าพ่อวงใน (Insider)', '内幕大亨')}</strong></td><td style="padding:4px">${L('ต้นรอบแอบดูข่าวลับเพิ่มอีก 1 บริษัท (ถ้าเห็นครบแล้วรับ +$1k)', '每轮多偷看 1 家隐藏预测（全公开则 +$1k）')}</td></tr>
          <tr><td style="padding:4px"><strong>💰 ${L('เจ้าสัวปันผล (Baron)', '分红男爵')}</strong></td><td style="padding:4px">${L('รับเงินปันผลเพิ่ม +$1k/หุ้น ทุกครั้งที่บริษัทจ่าย DIV', '每次公司派发 DIV，每股多得 +$1k')}</td></tr>
          <tr><td style="padding:4px"><strong>🏷️ ${L('นักล่าของถูก (Bargain)', '抄底猎手')}</strong></td><td style="padding:4px">${L('จ่ายค่าประมูลลดลง -$1k เมื่อชนะกองที่ประมูล ≥ $2k', '中标价 ≥ $2k 时实付立减 $1k')}</td></tr>
          <tr><td style="padding:4px"><strong>⚡ ${L('พ่อค้าหุ้นไว (Fast Trader)', '快手操盘')}</strong></td><td style="padding:4px">${L('รับโบนัส +$1k รอบละ 1 ครั้ง ถ้าขายหุ้น ≥1 ใบในช่วง Selling', '出售阶段卖股 ≥1 股，额外获 +$1k')}</td></tr>
          <tr><td style="padding:4px"><strong>🎩 ${L('มหาเศรษฐีเริ่มต้น (Tycoon)', '现金巨富')}</strong></td><td style="padding:4px">${L('เริ่มเกมด้วยเงินสด $23k (มากกว่าคนอื่น $3k)', '开局持有 $23k 现金（多 $3k）')}</td></tr>
          <tr><td style="padding:4px"><strong>👑 ${L('ราชาแตกพาร์ (Split King)', '拆股之王')}</strong></td><td style="padding:4px">${L('รับโบนัส +$3k ทุกครั้งที่หุ้นที่คุณถืออยู่เกิดการแตกพาร์', '持有的股票每次触发拆股额外 +$3k')}</td></tr>
        </tbody>
      </table>

      <div class="tut-diagram-card">
        <svg class="tut-diagram-svg" viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="160" rx="10" fill="#0b1f18"/>
          <text x="320" y="24" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="800">${L('ผังราคาหุ้น: แตกพาร์ (SPLIT ×2) vs ล้มละลาย (BANKRUPT)', '股价轨示意：拆股 (×2) 与破产清零')}</text>
          <rect x="18" y="46" width="52" height="44" rx="6" fill="#991b1b" stroke="#f87171" stroke-width="2"/>
          <text x="44" y="66" text-anchor="middle" fill="#fecaca" font-size="11" font-weight="800">💀0</text>
          <text x="44" y="81" text-anchor="middle" fill="#fee2e2" font-size="9">Reset→$5</text>
          ${Array.from({ length: 10 }, (_, i) => {
            const x = 76 + i * 48;
            const hi = i === 1 ? '#dc2626' : i === 8 ? '#16a34a' : i === 4 ? '#2563eb' : '#1e293b';
            return `<rect x="${x}" y="46" width="43" height="44" rx="6" fill="${hi}" stroke="#475569"/>
              <text x="${x + 21.5}" y="73" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="800">$${i + 1}</text>`;
          }).join('')}
          <rect x="560" y="46" width="62" height="44" rx="6" fill="#166534" stroke="#4ade80" stroke-width="2"/>
          <text x="591" y="66" text-anchor="middle" fill="#bbf7d0" font-size="11" font-weight="800">💥11+</text>
          <text x="591" y="81" text-anchor="middle" fill="#dcfce7" font-size="9">×2 → $6</text>
          <path d="M145 100 Q95 130 44 100" fill="none" stroke="#f87171" stroke-width="3" marker-end="url(#spArr)"/>
          <text x="95" y="138" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="700">$2 − 3 → ล้างพอร์ตเป็น 0!</text>
          <path d="M480 100 Q535 130 590 100" fill="none" stroke="#4ade80" stroke-width="3"/>
          <text x="535" y="138" text-anchor="middle" fill="#86efac" font-size="11" font-weight="700">$9 + 3 → หุ้น ×2 รีเซ็ต $6!</text>
        </svg>
        <div class="tut-diagram-cap">${L('ภาพที่ 1: กฎราคาทะลุ 10 (แตกพาร์ ×2) และต่ำกว่า 1 (ล้มละลายล้างหุ้น)', '图 1：超过 10 拆股翻倍与跌破 1 破产清零')}</div>
      </div>

      <div class="tut-diagram-card">
        <svg class="tut-diagram-svg" viewBox="0 0 640 135" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="135" rx="10" fill="#111827"/>
          <text x="320" y="24" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="800">${L('การจัดกอง (หงาย + คว่ำลับ) และคิวแย่งประมูล', '明暗放堆与竞拍顶出队列')}</text>
          <rect x="28" y="38" width="165" height="80" rx="8" fill="#064e3b" stroke="#4ade80" stroke-width="2"/>
          <text x="110" y="56" text-anchor="middle" fill="#bbf7d0" font-size="11" font-weight="800">${L('กอง 1: หุ้นดี + กับดัก', '第 1 堆：明好暗雷')}</text>
          <rect x="42" y="64" width="136" height="22" rx="4" fill="#f8fafc"/><text x="110" y="79" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">▲ 💻 BlueChip ($6k)</text>
          <rect x="42" y="90" width="136" height="22" rx="4" fill="#fef3c7" stroke="#ca8a04" stroke-dasharray="4 2"/><text x="110" y="105" text-anchor="middle" fill="#78350f" font-size="10" font-weight="800">🂠 💸 -$2k (คุณแอบวาง)</text>
          <rect x="235" y="38" width="165" height="80" rx="8" fill="#1e293b" stroke="#facc15" stroke-width="2"/>
          <text x="317" y="56" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="800">${L('กอง 2: เกทับแล้ว!', '第 2 堆：被加价抢走')}</text>
          <text x="317" y="80" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="800">A: $2k → B: $3k!</text>
          <text x="317" y="102" text-anchor="middle" fill="#fca5a5" font-size="10" font-weight="700">A กลับเข้าคิวไปเลือกกองอื่น</text>
          <rect x="442" y="38" width="170" height="80" rx="8" fill="#172554" stroke="#38bdf8" stroke-width="2"/>
          <text x="527" y="56" text-anchor="middle" fill="#bae6fd" font-size="11" font-weight="800">${L('กอง 3: กองว่าง ($0k)', '第 3 堆：空堆 ($0k)')}</text>
          <text x="527" y="84" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="700">จำนวนกอง ≥ ผู้เล่นเสมอ</text>
          <text x="527" y="104" text-anchor="middle" fill="#86efac" font-size="10" font-weight="700">✅ การันตีได้คนละ 1 กอง</text>
        </svg>
        <div class="tut-diagram-cap">${L('ภาพที่ 2: การซ่อนกับดักค่าธรรมเนียมและการเด้งกลับเข้าคิวเมื่อถูกเกทับ', '图 2：暗藏手续费与竞拍被顶出后的重排机制')}</div>
      </div>

      <div class="tut-diagram-card">
        <svg class="tut-diagram-svg" viewBox="0 0 640 84" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="84" rx="10" fill="#1c1917"/>
          ${[
            ['1. Supply', L('วางหงาย+คว่ำ', '明暗放牌'), '#059669'],
            ['2. Demand', L('ประมูลแย่งกอง', '竞拍股堆'), '#d97706'],
            ['3. Action', 'BOOM / BUST', '#dc2626'],
            ['4. Selling', L('ขายหุ้นรับเงิน', '抛售变现'), '#2563eb'],
            ['5. Forecast', L('เปิดข่าว/ปันผล', '揭晓结算'), '#9333ea'],
          ].map(([t1, t2, col], i) => {
            const x = 14 + i * 124;
            return `<rect x="${x}" y="16" width="112" height="52" rx="8" fill="${col}"/>
              <text x="${x + 56}" y="38" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">${t1}</text>
              <text x="${x + 56}" y="55" text-anchor="middle" fill="#fef9c3" font-size="9.5" font-weight="700">${t2}</text>
              ${i < 4 ? `<text x="${x + 118}" y="46" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="900">›</text>` : ''}`;
          }).join('')}
        </svg>
        <div class="tut-diagram-cap">${L('ภาพที่ 3: ลำดับ 5 ขั้นตอนใน 1 รอบของ Stockpile', '图 3：Stockpile 单轮 5 阶段流程图')}</div>
      </div>

      <h4 class="tut-heading">💡 ${L('5. เคล็ดลับเซียน Stockpile', '5. 华尔街高手策略')}</h4>
      <ul class="tut-ul">
        <li>${L('<strong>ซ่อนของดีในกองเน่า ซ่อนกับดักในกองสวย:</strong> หากได้ค่าธรรมเนียม -$2k ลองเอาไปวางคว่ำในกองที่มีหุ้นที่คู่แข่งอยากได้ ส่วนถ้าได้หุ้นดีที่รู้ว่ากำลัง +4 ลองซ่อนคว่ำในกองขยะแล้วช้อนซื้อที่ $0k!', '<strong>明修栈道暗渡陈仓：</strong>把手续费 -$2k 暗藏进热门股堆坑对手；把已知暴涨股暗放进冷门堆低价抄底！')}</li>
        <li>${L('<strong>จับตาโบนัสผู้ถือหุ้นใหญ่ +$10k:</strong> ตอนจบเกมถ้าถือหุ้นเสมอเป็นอันดับ 1 จะต้องหาร $10k (ปัดเศษลงเป็นหลักพัน เช่น 2 คนได้คนละ $5k, 3 คนได้คนละ $3k)', '<strong>盯紧 +$10k 最大股东奖：</strong>平分时向下取整至千位（2 人各 $5k，3 人各 $3k）！')}</li>
      </ul>
      <div class="tut-faq-box">
        <h5>❓ ${L('คำถามพบบ่อย (Edge-Case FAQ)', '常见边界问题解答')}</h5>
        <p><strong>Q1:</strong> ${L('ถ้าเงินสดเหลือ $0 แล้วเปิดกองเจอค่าธรรมเนียม -$2k จะติดลบไหม? — <strong>ไม่ติดลบ!</strong> หักต่ำสุดเหลือ $0k เท่านั้น', '现金为 $0 遇到 -$2k 手续费会变负数吗？—— <strong>不会！</strong>最低扣至 $0k。')}</p>
        <p><strong>Q2:</strong> ${L('ถ้าใช้ BOOM +2 จนแตกพาร์ช่วง Action แล้วข่าวพยากรณ์ยังบวกต่ออีกได้ไหม? — <strong>ได้!</strong> รีเซ็ตราคาที่ $6k ก่อน แล้วค่อยบวกข่าวพยากรณ์ท้ายรอบตามปกติ', '行动阶段用 BOOM 触发拆股后，预测牌还会结算吗？—— <strong>会！</strong>重置到 $6k 后正常叠加预测。')}</p>
      </div>
    </div>
  `;
}

function renderAcquireGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">🏨</div>
        <div>
          <h4>${L('เป้าหมาย & การชนะเกม Acquire (คู่มือฉบับสมบูรณ์)', '并购大亨 (Acquire) 完整规则手册')}</h4>
          <p>${L(
            'สร้างอาณาจักรโรงแรมบนผังเมือง <strong>9×12 (108 แผ่น: 1A–12I)</strong> ก่อตั้ง 7 เครือโรงแรม ซื้อหุ้นเก็งกำไร และจุดชนวน<strong>ควบรวมกิจการ (Merger)</strong> เพื่อกอบโกยโบนัสผู้ถือหุ้นใหญ่/รอง! เมื่อจบเกม ทุกคนได้รับโบนัสจากทุกเครือที่เปิดอยู่ + ขายหุ้นทั้งหมดตามราคาตลาด (หุ้นเครือที่ยังไม่เปิดมีค่า <strong>$0</strong>) — <strong>ใครมีเงินสดรวมมากที่สุดชนะ!</strong>',
            '在 <strong>9×12 城市棋盘（108 地块：1A–12I）</strong>创立并扩张 7 大酒店连锁，通过<strong>商业并购</strong>赚取大/二股东奖金并换股套利！终局时清算所有在场连锁（未开张股份价值 <strong>$0</strong>），<strong>现金最多者胜！</strong>'
          )}</p>
        </div>
      </div>

      <h4 class="tut-heading">💰 ${L('1. ตารางราคาหุ้น & โบนัสผู้ถือหุ้นใหญ่/รองครบทั้ง 3 ระดับ', '1. 完整股价与大/二股东奖金表（3 大等级 × 9 档规模）')}</h4>
      <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:0.78rem;margin-bottom:10px">
        <thead><tr style="background:rgba(15,23,42,0.14);text-align:center">
          <th style="padding:5px;text-align:left">${L('ระดับ / เครือ', '等级 / 连锁')}</th>
          <th style="padding:4px">2</th><th style="padding:4px">3</th><th style="padding:4px">4</th><th style="padding:4px">5</th><th style="padding:4px">6–10</th><th style="padding:4px">11–20 🛡️</th><th style="padding:4px">21–30</th><th style="padding:4px">31–40</th><th style="padding:4px">41+ 🏁</th>
        </tr></thead>
        <tbody>
          <tr><td style="padding:4px"><strong>Tier 1:</strong> Worldwide, Sackson</td><td>$200</td><td>$300</td><td>$400</td><td>$500</td><td>$600</td><td>$700</td><td>$800</td><td>$900</td><td>$1,000</td></tr>
          <tr><td style="padding:4px"><strong>Tier 2:</strong> Festival, Imperial, American</td><td>$300</td><td>$400</td><td>$500</td><td>$600</td><td>$700</td><td>$800</td><td>$900</td><td>$1,000</td><td>$1,100</td></tr>
          <tr><td style="padding:4px"><strong>Tier 3:</strong> Continental, Tower</td><td>$400</td><td>$500</td><td>$600</td><td>$700</td><td>$800</td><td>$900</td><td>$1,000</td><td>$1,100</td><td>$1,200</td></tr>
        </tbody>
      </table>
      </div>
      <p style="font-size:0.8rem;margin-bottom:8px">${L('<strong>สูตรโบนัส:</strong> ผู้ถือหุ้นใหญ่ (Majority) = <strong>10 × ราคาหุ้น</strong> • ผู้ถือหุ้นรอง (Minority) = <strong>5 × ราคาหุ้น</strong>', '<strong>奖金公式：</strong>大股东 = <strong>10×股价</strong> • 二股东 = <strong>5×股价</strong>')}</p>
      <ul class="tut-ul">
        <li>${L('<strong>ถือคนเดียว:</strong> รับเหมาทั้งใหญ่และรอง = <strong>15 × ราคาหุ้น</strong>', '<strong>独享股权：</strong>包揽全部 = <strong>15×股价</strong>')}</li>
        <li>${L('<strong>เสมอที่ 1 (k คน):</strong> นำ (15 × ราคา) หาร k แล้ว<strong>ปัดขึ้นเป็นหลัก $100</strong> — ไม่มีรางวัลที่ 2', '<strong>并列第一 (k 人)：</strong>(15×股价)/k <strong>向上取整至百元</strong>，无二股东奖')}</li>
        <li>${L('<strong>ที่ 1 เดี่ยว + เสมอที่ 2 (m คน):</strong> ที่ 1 รับ 10× • ที่ 2 นำ (5 × ราคา) หาร m <strong>ปัดขึ้นเป็นหลัก $100</strong>', '<strong>单第一 + 并列第二 (m 人)：</strong>第一得 10×；第二各得 (5×股价)/m 向上取整至百元')}</li>
      </ul>

      <h4 class="tut-heading">🔄 ${L('2. ลำดับการเล่นใน 1 ตา (เริ่ม $6,000 + แผ่นในมือ 6 แผ่น)', '2. 单回合流程（起始 $6,000 + 6 张手牌）')}</h4>
      <ol class="tut-ul">
        <li><strong>${L('วางแผ่นพื้นที่ 1 แผ่น:', '放置 1 个地块：')}</strong>
          <br/>• <strong>อิสระ (Independent):</strong> ไม่ติดแผ่นอื่น วางเป็นตึกเทาเฉยๆ
          <br/>• <strong>ก่อตั้งเครือ (Found):</strong> ติดตึกอิสระ ≥1 ช่อง (ต้องมีเครือว่าง) → เลือกชื่อเครือและรับ<strong>หุ้นผู้ก่อตั้งฟรี 1 หุ้น!</strong>
          <br/>• <strong>ขยายเครือ (Grow):</strong> ติดเครือเดียว → รวมทุกช่องเข้าเครือทันที
          <br/>• <strong>ควบรวม (Merge):</strong> ติด ≥2 เครือ (ห้ามติดเครือปลอดภัย ≥2 แห่ง!) → เกิดการกลืนกิจการ!
        </li>
        <li><strong>${L('ซื้อหุ้นได้สูงสุด 3 หุ้น/ตา:', '购买最多 3 股：')}</strong> ${L('ซื้อได้เฉพาะเครือที่เปิดอยู่ (ขนาด ≥2) คละเครือกันได้ และรวมเงินไม่เกินเงินสดในมือ (คลังมีเครือละ 25 หุ้น)', '可跨连锁混买已开张的股票（每家银行 25 股）')}</li>
        <li><strong>${L('จั่วคืนให้ครบ 6 แผ่น:', '补至 6 张手牌：')}</strong> ${L('แผ่นตาย (Dead Tile — เชื่อม 2 เครือที่ปลอดภัย ≥11 ช่อง) จะถูกทิ้งและจั่วใหม่อัตโนมัติ!', '死地（连接两家 ≥11 格安全连锁）将自动弃掉重抽！')}</li>
      </ol>

      <h4 class="tut-heading">⚔️ ${L('3. ขั้นตอนการควบรวมกิจการ (Merger Resolution)', '3. 商业并购 3 步结算')}</h4>
      <ol class="tut-ul">
        <li>${L('<strong>เครือที่ใหญ่กว่าอยู่รอด:</strong> หากขนาดเท่ากัน เจ้าของตาเลือกเองว่าใครรอด (และเลือกได้หากเครือรองขนาดเท่ากัน)', '<strong>大吞小：</strong>规模相同由当前玩家选择保留哪一家。')}</li>
        <li>${L('<strong>จ่ายโบนัสก่อนเปลี่ยนสี:</strong> คำนวณโบนัส Majority/Minority จาก<strong>ขนาดและราคาก่อนควบรวม</strong>', '<strong>按并购前价格发奖金：</strong>立即向被兼并公司股东发放 10×/5× 奖金。')}</li>
        <li>${L('<strong>จัดการหุ้นที่ถูกกลืน (ทีละคนตามเข็มนาฬิกา):</strong> เลือกผสมได้อิสระระหว่าง <strong>ขายรับเงินสด</strong> • <strong>แลก 2:1 เป็นหุ้นเครือที่รอด</strong> (ถ้าคลังพอ) • <strong>เก็บไว้</strong> (เผื่อเปิดเครือเดิมกลับมาใหม่ได้ในอนาคต!)', '<strong>处置被并股票：</strong>按顺时针自由组合 <strong>按现价卖出</strong> • <strong>2:1 换为保留公司股</strong> • <strong>继续保留</strong>（待重开）。')}</li>
      </ol>

      <div class="tut-diagram-card">
        <svg class="tut-diagram-svg" viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="150" rx="10" fill="#0f172a"/>
          <text x="320" y="23" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="800">${L('4 รูปแบบการวางแผ่นพื้นที่บนกระดาน Acquire', '4 种地块放置效果')}</text>
          <g transform="translate(18,36)">
            <rect width="142" height="100" rx="8" fill="#1e293b" stroke="#64748b"/>
            <text x="71" y="20" text-anchor="middle" fill="#e2e8f0" font-size="10.5" font-weight="800">1. ${L('อิสระ', '独立地块')}</text>
            <rect x="52" y="42" width="38" height="32" rx="5" fill="#475569" stroke="#cbd5e1"/><text x="71" y="62" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">5D</text>
            <text x="71" y="90" text-anchor="middle" fill="#94a3b8" font-size="9.5">${L('ไม่ติดใคร', '不相邻')}</text>
          </g>
          <g transform="translate(172,36)">
            <rect width="142" height="100" rx="8" fill="#14532d" stroke="#4ade80"/>
            <text x="71" y="20" text-anchor="middle" fill="#bbf7d0" font-size="10.5" font-weight="800">2. ${L('ก่อตั้งเครือใหม่', '创立连锁')}</text>
            <rect x="30" y="42" width="38" height="32" rx="5" fill="#475569"/><text x="49" y="62" text-anchor="middle" fill="#fff" font-size="10" font-weight="800">3B</text>
            <rect x="74" y="42" width="38" height="32" rx="5" fill="#facc15" stroke="#fff"/><text x="93" y="62" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="900">4B</text>
            <text x="71" y="90" text-anchor="middle" fill="#86efac" font-size="9.5" font-weight="800">🎁 ${L('ฟรีหุ้นผู้ก่อตั้ง 1 ใบ!', '赠 1 创始股!')}</text>
          </g>
          <g transform="translate(326,36)">
            <rect width="142" height="100" rx="8" fill="#1e3a8a" stroke="#60a5fa"/>
            <text x="71" y="20" text-anchor="middle" fill="#bfdbfe" font-size="10.5" font-weight="800">3. ${L('ขยายเครือ', '扩张连锁')}</text>
            <rect x="24" y="42" width="30" height="32" rx="5" fill="#2563eb"/><text x="39" y="62" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">A</text>
            <rect x="57" y="42" width="30" height="32" rx="5" fill="#2563eb"/><text x="72" y="62" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">A</text>
            <rect x="90" y="42" width="30" height="32" rx="5" fill="#facc15"/><text x="105" y="62" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="900">+1</text>
            <text x="71" y="90" text-anchor="middle" fill="#bae6fd" font-size="9.5">${L('ขนาด+ราคาหุ้นขึ้น!', '规模与股价上升')}</text>
          </g>
          <g transform="translate(480,36)">
            <rect width="142" height="100" rx="8" fill="#450a0a" stroke="#f87171"/>
            <text x="71" y="20" text-anchor="middle" fill="#fecaca" font-size="10.5" font-weight="800">4. ☠️ Dead Tile</text>
            <rect x="18" y="42" width="32" height="32" rx="5" fill="#9333ea" stroke="#fde047" stroke-width="2"/><text x="34" y="62" text-anchor="middle" fill="#fff" font-size="9" font-weight="800">🛡11</text>
            <rect x="55" y="42" width="32" height="32" rx="5" fill="#7f1d1d" stroke="#ef4444" stroke-dasharray="3 2"/><text x="71" y="62" text-anchor="middle" fill="#fecaca" font-size="11" font-weight="900">✕</text>
            <rect x="92" y="42" width="32" height="32" rx="5" fill="#0891b2" stroke="#fde047" stroke-width="2"/><text x="108" y="62" text-anchor="middle" fill="#fff" font-size="9" font-weight="800">🛡11</text>
            <text x="71" y="90" text-anchor="middle" fill="#fca5a5" font-size="9">${L('ทิ้งจั่วใหม่อัตโนมัติ', '自动弃牌重抽')}</text>
          </g>
        </svg>
        <div class="tut-diagram-cap">${L('ภาพที่ 1: แผนภาพประเภทการวางแผ่นพื้นที่และแผ่นตาย (Dead Tile)', '图 1：4 种放置结果与死地判定')}</div>
      </div>

      <div class="tut-diagram-card">
        <svg class="tut-diagram-svg" viewBox="0 0 640 120" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="120" rx="10" fill="#1e293b"/>
          <text x="320" y="22" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="800">${L('ลำดับการควบรวมกิจการ (Merger): เครือใหญ่กลืนเครือเล็ก', '并购 3 步流程：大连锁吞并小连锁')}</text>
          <rect x="18" y="36" width="175" height="68" rx="8" fill="#4c1d95" stroke="#c084fc"/>
          <text x="105" y="56" text-anchor="middle" fill="#f3e8ff" font-size="11" font-weight="900">1. Tower(6) ⚔️ Sackson(3)</text>
          <text x="105" y="75" text-anchor="middle" fill="#e9d5ff" font-size="10">${L('Tower ใหญ่กว่า → อยู่รอด!', 'Tower 更大 → 保留!')}</text>
          <text x="105" y="92" text-anchor="middle" fill="#fde68a" font-size="9.5">${L('เท่ากัน = เจ้าของตาเลือกเอง', '相等由当前玩家选')}</text>
          <text x="208" y="75" text-anchor="middle" fill="#fde68a" font-size="20" font-weight="900">›</text>
          <rect x="222" y="36" width="185" height="68" rx="8" fill="#78350f" stroke="#facc15"/>
          <text x="314" y="56" text-anchor="middle" fill="#fef3c7" font-size="11" font-weight="900">2. ${L('จ่ายโบนัส Sackson', '先发 Sackson 奖金')}</text>
          <text x="314" y="75" text-anchor="middle" fill="#fde68a" font-size="10">Maj 10×$300 = $3,000</text>
          <text x="314" y="92" text-anchor="middle" fill="#fde68a" font-size="10">Min 5×$300 = $1,500</text>
          <text x="422" y="75" text-anchor="middle" fill="#fde68a" font-size="20" font-weight="900">›</text>
          <rect x="436" y="36" width="186" height="68" rx="8" fill="#14532d" stroke="#4ade80"/>
          <text x="529" y="56" text-anchor="middle" fill="#bbf7d0" font-size="11" font-weight="900">3. ${L('จัดการหุ้นทีละคน', '顺时针处置股票')}</text>
          <text x="529" y="75" text-anchor="middle" fill="#dcfce7" font-size="10">${L('ขาย ($300) / แลก 2:1 / เก็บ', '卖出 / 2:1 换股 / 保留')}</text>
          <text x="529" y="92" text-anchor="middle" fill="#86efac" font-size="9.5">${L('แล้วแปลงสีทุกช่องเป็น Tower!', '随后全格转为 Tower!')}</text>
        </svg>
        <div class="tut-diagram-cap">${L('ภาพที่ 2: ขั้นตอนควบรวม — จ่ายโบนัสก่อนแล้วค่อยแปลงสีตึก', '图 2：先发奖金后处置股票并转色')}</div>
      </div>

      <div class="tut-diagram-card">
        <svg class="tut-diagram-svg" viewBox="0 0 640 120" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="120" rx="10" fill="#0f172a"/>
          <text x="320" y="22" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="800">${L('เปรียบเทียบราคาหุ้นทั้ง 3 ระดับ (ขนาด 2 ช่อง → 41+ ช่อง)', '三大等级股价对比（2 格 → 41+ 格）')}</text>
          <text x="24" y="50" fill="#fcd34d" font-size="11" font-weight="800">Tier 1 (W, S)</text>
          <rect x="135" y="38" width="90" height="16" rx="4" fill="#d97706"/><text x="232" y="50" fill="#fef3c7" font-size="10" font-weight="700">$200</text>
          <rect x="285" y="38" width="270" height="16" rx="4" fill="#f59e0b"/><text x="562" y="50" fill="#fde68a" font-size="10" font-weight="800">$1,000</text>
          <text x="24" y="76" fill="#93c5fd" font-size="11" font-weight="800">Tier 2 (F, I, A)</text>
          <rect x="135" y="64" width="110" height="16" rx="4" fill="#2563eb"/><text x="252" y="76" fill="#dbeafe" font-size="10" font-weight="700">$300</text>
          <rect x="285" y="64" width="295" height="16" rx="4" fill="#3b82f6"/><text x="586" y="76" fill="#bfdbfe" font-size="10" font-weight="800">$1,100</text>
          <text x="24" y="102" fill="#d8b4fe" font-size="11" font-weight="800">Tier 3 (C, T)</text>
          <rect x="135" y="90" width="130" height="16" rx="4" fill="#9333ea"/><text x="272" y="102" fill="#f3e8ff" font-size="10" font-weight="700">$400</text>
          <rect x="285" y="90" width="320" height="16" rx="4" fill="#a855f7"/><text x="610" y="102" fill="#e9d5ff" font-size="10" font-weight="800">$1.2k</text>
        </svg>
        <div class="tut-diagram-cap">${L('ภาพที่ 3: Continental & Tower แพงกว่า Tier 1 เสมอ +$200/หุ้น (โบนัสใหญ่ต่างกัน +$2,000!)', '图 3：Tier 3 每股贵 $200，大股东奖差 $2,000！')}</div>
      </div>

      <h4 class="tut-heading">🏁 ${L('4. เงื่อนไขประกาศจบเกม', '4. 终局触发条件')}</h4>
      <p style="font-size:0.84rem">${L('ผู้เล่นเจ้าของตาสามารถกด<strong>ประกาศจบเกม</strong>ได้ในช่วงซื้อหุ้น (หลังซื้อเสร็จ) เมื่อเกิดอย่างใดอย่างหนึ่ง: <strong>(1) มีเครือใดเครือหนึ่งใหญ่ถึง 41+ ช่อง</strong> หรือ <strong>(2) ทุกเครือที่เปิดอยู่บนกระดานมีขนาด ≥11 ช่อง (ปลอดภัยหมดแล้ว!)</strong>', '当满足任一条件时，当前玩家可在买股阶段结束时宣布终局：<strong>(1) 任意连锁达 41+ 格</strong> 或 <strong>(2) 所有已开张连锁均达 ≥11 格（全员安全）</strong>。')}</p>
      <div class="tut-faq-box">
        <h5>❓ ${L('คำถามพบบ่อย (Edge-Case FAQ)', '常见边界问题解答')}</h5>
        <p><strong>Q1:</strong> ${L('ถ้าเครือทั้ง 7 แห่งเปิดครบหมดแล้ว แต่ในมือมีแผ่นที่จะก่อตั้งเครือที่ 8? — วางไม่ได้ชั่วคราว (<code>temp_unplayable</code>) หากไม่มีแผ่นอื่นที่วางได้เลยให้กดข้ามไปซื้อหุ้นได้', '7 家连锁全开张，手牌会触发第 8 家怎么办？—— 暂不可放，若无其他合法牌可跳过至买股。')}</p>
        <p><strong>Q2:</strong> ${L('หุ้นของเครือที่ถูกควบรวมแต่เรา "เก็บไว้" มีค่าเท่าไหร่? — ถ้าเครือถูกเปิดใหม่จะกลับมามีค่าเต็ม! แต่ถ้าจบเกมแล้วยังปิดอยู่จะเหลือ <strong>$0</strong>', '兼并时保留的旧股票终局值钱吗？—— 若被重开则恢复价值，若终局仍未开张则为 <strong>$0</strong>。')}</p>
      </div>
    </div>
  `;
}

function renderChinatownGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">🏮</div>
        <div>
          <h4>${L('เป้าหมาย & การชนะเกม Chinatown (คู่มือฉบับสมบูรณ์)', '唐人街 (Chinatown) 完整规则手册')}</h4>
          <p>${L(
            'สร้างอาณาจักรการค้าในเยาวราชตลอด <strong>6 ปี (1965–1970)</strong> ด้วยการ<strong>เจรจาต่อรองอย่างเสรี</strong> — แลกเปลี่ยนโฉนดที่ดิน ไทล์ร้านค้า และเงินสดได้แทบทุกเงื่อนไข! จบปีที่ 6 รับรายได้รอบสุดท้าย <strong>ใครมีเงินสดมากที่สุดเป็นผู้ชนะ</strong> (เท่ากันตัดสินที่จำนวนไทล์ร้านค้าบนกระดานมากที่สุด)',
            '在 <strong>6 年 (1965–1970)</strong>内通过<strong>纯自由谈判</strong>交易地皮、店铺与现金！第 6 年结算后<strong>现金最多者胜</strong>（平局比场上已建店铺总数）。'
          )}</p>
        </div>
      </div>

      <h4 class="tut-heading">📅 ${L('1. ตารางแจกโฉนดที่ดิน & ร้านค้าแต่ละปี (3–5 คน)', '1. 六年发牌配置表（3–5 人）')}</h4>
      <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:0.8rem;margin-bottom:10px">
        <thead><tr style="background:rgba(15,23,42,0.14);text-align:center">
          <th style="padding:5px">${L('จำนวนคน', '人数')}</th>
          <th>${L('ปี 1', '第1年')}</th><th>${L('ปี 2', '第2年')}</th><th>${L('ปี 3', '第3年')}</th><th>${L('ปี 4', '第4年')}</th><th>${L('ปี 5', '第5年')}</th><th>${L('ปี 6', '第6年')}</th>
        </tr></thead>
        <tbody>
          <tr><td style="padding:5px"><strong>3 ${L('คน', '人')}</strong></td><td style="text-align:center">7→5 / 7🏪</td><td style="text-align:center">6→4 / 4🏪</td><td style="text-align:center">6→4 / 4🏪</td><td style="text-align:center">6→4 / 4🏪</td><td style="text-align:center">6→4 / 4🏪</td><td style="text-align:center">6→4 / 4🏪</td></tr>
          <tr><td style="padding:5px"><strong>4 ${L('คน', '人')}</strong></td><td style="text-align:center">6→4 / 6🏪</td><td style="text-align:center">5→3 / 3🏪</td><td style="text-align:center">5→3 / 3🏪</td><td style="text-align:center">5→3 / 3🏪</td><td style="text-align:center">5→3 / 3🏪</td><td style="text-align:center">5→3 / 3🏪</td></tr>
          <tr><td style="padding:5px"><strong>5 ${L('คน', '人')}</strong></td><td style="text-align:center">5→3 / 5🏪</td><td style="text-align:center">5→3 / 3🏪</td><td style="text-align:center">5→3 / 3🏪</td><td style="text-align:center">4→2 / 2🏪</td><td style="text-align:center">4→2 / 2🏪</td><td style="text-align:center">4→2 / 2🏪</td></tr>
        </tbody>
      </table>
      </div>
      <p style="font-size:0.78rem;margin-bottom:8px">${L('<em>หมายเหตุ:</em> "7→5 / 7🏪" หมายถึงแจกโฉนด 7 ใบ เลือกเก็บ 5 ใบ (คืนกอง 2 ใบ) และจั่วไทล์ร้านค้า 7 ร้าน • ทุกคนเริ่มทุน <strong>$50k</strong>', '<em>说明：</em>“7→5 / 7🏪”指发 7 块地皮选留 5 块（余 2 块洗回牌库），再抽 7 块店铺；开局资金 <strong>$50k</strong>。')}</p>

      <h4 class="tut-heading">💰 ${L('2. ตารางรายได้ประจำปี & 12 ชนิดร้านค้า (90 ไทล์)', '2. 年度收入与 12 种店铺表（共 90 块）')}</h4>
      <table style="width:100%;border-collapse:collapse;font-size:0.8rem;margin-bottom:10px">
        <thead><tr style="background:rgba(15,23,42,0.14);text-align:center">
          <th style="padding:5px">${L('ขนาดกลุ่มร้าน', '连片规模')}</th>
          <th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th>
        </tr></thead>
        <tbody>
          <tr><td style="padding:4px"><strong>${L('ยังไม่ครบชุด (Incomplete)', '未满组收入')}</strong></td><td style="text-align:center">$10k</td><td style="text-align:center">$20k</td><td style="text-align:center">$40k</td><td style="text-align:center">$60k</td><td style="text-align:center">$80k</td><td style="text-align:center">—</td></tr>
          <tr style="background:rgba(34,197,94,0.14);font-weight:800"><td style="padding:4px"><strong>★ ${L('ครบชุด (Complete!)', '满组奖励！')}</strong></td><td style="text-align:center">—</td><td style="text-align:center">—</td><td style="text-align:center">$50k</td><td style="text-align:center">$80k</td><td style="text-align:center">$110k</td><td style="text-align:center">$140k</td></tr>
        </tbody>
      </table>
      <ul class="tut-ul">
        <li><strong>${L('ครบชุด 3 ช่อง (ชนิดละ 6 ใบ):', '满组 3 格（各 6 块）：')}</strong> 📷 ${L('ร้านถ่ายรูป (Photo)', '照相馆')} • 🍵 ${L('โรงน้ำชา (Tea House)', '茶庄')} • 🦐 ${L('ซีฟู้ด (Sea Food)', '海鲜楼')}</li>
        <li><strong>${L('ครบชุด 4 ช่อง (ชนิดละ 7 ใบ):', '满组 4 格（各 7 块）：')}</strong> 💍 ${L('ร้านเพชร (Jewellery)', '珠宝行')} • 🐠 ${L('ปลาสวยงาม (Tropical Fish)', '热带鱼店')} • 🌺 ${L('ร้านดอกไม้ (Florist)', '花店')}</li>
        <li><strong>${L('ครบชุด 5 ช่อง (ชนิดละ 8 ใบ):', '满组 5 格（各 8 块）：')}</strong> 🥡 ${L('อาหารกล่อง (Take Out)', '外卖店')} • 🧺 ${L('ซักรีด (Laundry)', '洗衣店')} • 🥟 ${L('ติ่มซำ (Dim Sum)', '点心轩')}</li>
        <li><strong>${L('ครบชุด 6 ช่อง (ชนิดละ 9 ใบ):', '满组 6 格（各 9 块）：')}</strong> 🏺 ${L('ของเก่า (Antiques)', '古董店')} • 🧵 ${L('โรงงาน (Factory)', '制衣厂')} • 🍜 ${L('ภัตตาคาร (Restaurant)', '大酒楼')}</li>
      </ul>

      <div class="tut-diagram-card">
        <svg class="tut-diagram-svg" viewBox="0 0 640 155" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="155" rx="10" fill="#1c1917"/>
          <text x="320" y="22" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="800">${L('นับติดกันเฉพาะในบล็อกเดียวกัน — ข้ามถนนไม่นับ!', '仅同街区算相邻 — 隔街不算！')}</text>
          <rect x="28" y="34" width="240" height="106" rx="8" fill="#292524" stroke="#4ade80" stroke-width="2"/>
          <text x="148" y="52" text-anchor="middle" fill="#bbf7d0" font-size="11" font-weight="800">Block A — ✅ ${L('ติดกันครบ 4/4 ($80k!)', '同街区满组 4/4 ($80k!)')}</text>
          <rect x="44" y="62" width="48" height="44" rx="6" fill="#14532d" stroke="#fde047" stroke-width="2"/><text x="68" y="88" text-anchor="middle" font-size="18">🍵</text>
          <rect x="98" y="62" width="48" height="44" rx="6" fill="#14532d" stroke="#fde047" stroke-width="2"/><text x="122" y="88" text-anchor="middle" font-size="18">🍵</text>
          <rect x="152" y="62" width="48" height="44" rx="6" fill="#14532d" stroke="#fde047" stroke-width="2"/><text x="176" y="88" text-anchor="middle" font-size="18">🍵</text>
          <rect x="206" y="62" width="48" height="44" rx="6" fill="#14532d" stroke="#fde047" stroke-width="2"/><text x="230" y="88" text-anchor="middle" font-size="18">🍵</text>
          <text x="240" y="128" text-anchor="end" fill="#86efac" font-size="10" font-weight="800">#16 🥟 ($10k)</text>
          <rect x="284" y="34" width="60" height="106" fill="#44403c"/>
          <line x1="314" y1="38" x2="314" y2="136" stroke="#fde047" stroke-width="2" stroke-dasharray="6 6"/>
          <text x="314" y="90" text-anchor="middle" fill="#fef3c7" font-size="10" font-weight="800" transform="rotate(-90 314 90)">MOTT ST 🚫</text>
          <rect x="360" y="34" width="252" height="106" rx="8" fill="#292524" stroke="#f87171" stroke-width="2"/>
          <text x="486" y="52" text-anchor="middle" fill="#fecaca" font-size="11" font-weight="800">Block B — ❌ ${L('ข้ามถนน แยกคิด 1+1 = $20k!', '隔街分开算 1+1 = $20k!')}</text>
          <rect x="378" y="68" width="54" height="46" rx="6" fill="#7f1d1d" stroke="#f87171" stroke-width="2"/><text x="405" y="90" text-anchor="middle" font-size="17">🥟</text><text x="405" y="106" text-anchor="middle" fill="#fecaca" font-size="9">#17 $10k</text>
          <text x="515" y="92" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="700">${L('แนวทแยงก็ไม่นับเช่นกัน!', '斜角同样不算相邻！')}</text>
        </svg>
        <div class="tut-diagram-cap">${L('ภาพที่ 1: เปรียบเทียบกลุ่มร้านในบล็อกเดียวกัน vs ข้ามถนน', '图 1：同街区连片与隔街切断对比')}</div>
      </div>

      <div class="tut-diagram-card">
        <svg class="tut-diagram-svg" viewBox="0 0 640 135" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="135" rx="10" fill="#1f0a0a"/>
          <text x="320" y="22" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="800">${L('รายได้ต่อปี: ร้านไม่ครบชุด vs ร้านครบชุด (★ Bonus Jump!)', '年度收入对比：未满组 vs 满组大奖')}</text>
          ${[
            ['1', 10, '#64748b'],
            ['2', 20, '#64748b'],
            ['3', 40, '#94a3b8'],
            ['3★', 50, '#16a34a'],
            ['4', 60, '#94a3b8'],
            ['4★', 80, '#22c55e'],
            ['5★', 110, '#eab308'],
            ['6★', 140, '#ef4444'],
          ].map(([lbl, val, col], i) => {
            const x = 32 + i * 74;
            const h = Math.round((val / 140) * 70);
            return `<rect x="${x}" y="${106 - h}" width="48" height="${h}" rx="5" fill="${col}"/>
              <text x="${x + 24}" y="${101 - h}" text-anchor="middle" fill="#fef9c3" font-size="10" font-weight="800">$${val}k</text>
              <text x="${x + 24}" y="122" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="800">${lbl}</text>`;
          }).join('')}
        </svg>
        <div class="tut-diagram-cap">${L('ภาพที่ 2: กระโดดรายได้สูงมากเมื่อปิดเชนครบชุด (4★ = $80k/ปี, 6★ = $140k/ปี!)', '图 2：满组收入暴涨（4★=$80k，6★=$140k！）')}</div>
      </div>

      <div class="tut-diagram-card">
        <svg class="tut-diagram-svg" viewBox="0 0 640 94" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="94" rx="10" fill="#450a0a" stroke="#facc15"/>
          <text x="320" y="24" text-anchor="middle" fill="#fde047" font-size="13" font-weight="900">${L('สูตรทองเจรจา: มูลค่าดีล = รายได้เพิ่มต่อปี × จำนวนปีที่เหลือ', '谈判黄金公式：总价值 = 年增收益 × 剩余年数')}</text>
          <rect x="28" y="38" width="175" height="42" rx="8" fill="#7f1d1d"/><text x="115" y="64" text-anchor="middle" fill="#fef3c7" font-size="12" font-weight="800">3→4: +$40k / ${L('ปี', '年')}</text>
          <text x="220" y="64" text-anchor="middle" fill="#fde047" font-size="18" font-weight="900">×</text>
          <rect x="236" y="38" width="145" height="42" rx="8" fill="#78350f"/><text x="308" y="64" text-anchor="middle" fill="#fef3c7" font-size="12" font-weight="800">4 ${L('ปี (Y3–Y6)', '年 (Y3–Y6)')}</text>
          <text x="398" y="64" text-anchor="middle" fill="#fde047" font-size="18" font-weight="900">=</text>
          <rect x="415" y="38" width="198" height="42" rx="8" fill="#14532d" stroke="#4ade80"/><text x="514" y="64" text-anchor="middle" fill="#bbf7d0" font-size="12" font-weight="900">$160k (${L('เสนอ $60–80k!', '出价 $60–80k!')})</text>
        </svg>
        <div class="tut-diagram-cap">${L('ภาพที่ 3: ตัวอย่างคิดราคาวิน-วินในการขอซื้อที่ดินแปลงปิดเชน', '图 3：双赢报价计算示例')}</div>
      </div>

      <h4 class="tut-heading">🗺️ ${L('3. กฎสำคัญของแผนที่ 6 บล็อก (85 แปลง) & การเจรจา', '3. 6 街区地图 (85 地块) 与交易铁律')}</h4>
      <ul class="tut-ul">
        <li>${L('<strong>นับติดกันเฉพาะแนวตั้ง/นอนในบล็อกเดียวกันเท่านั้น!</strong> ถนนคั่นระหว่าง Block A–F ไม่นับว่าติดกัน (แนวทแยงก็ไม่นับ!)', '<strong>仅同街区上下左右相邻算连片！</strong>隔街或斜角均不算相邻。')}</li>
        <li>${L('<strong>ถ้าสร้างเกินขนาดครบชุดจะถูกแบ่งเป็น 2 กิจการอัตโนมัติ:</strong> เช่น ต่อร้านถ่ายรูป (เต็ม 3) ติดกัน 5 ร้าน จะนับเป็นร้านครบชุด 3 ร้าน ($50k) + ร้านขนาด 2 ที่ยังไม่ครบ ($20k) = $70k', '<strong>若拼接超出上限将自动拆成 2 家生意：</strong>如 5 格连片照相馆（满组 3）会拆为 1 家满组 3（$50k）+ 1 家 2 格未满（$20k）= $70k。')}</li>
        <li>${L('<strong>ร้านที่วางไปแล้วห้ามย้ายเอง:</strong> แต่สามารถโอนขายพร้อมที่ดินได้ในการเจรจา! • ร้านค้าที่ยังไม่ได้วางเก็บไว้ถือต่อปีหน้าได้', '<strong>已开业的店铺不可拆迁</strong>，但可随地皮整体转让给他人！未建店铺可留至下一年。')}</li>
        <li>${L('<strong>เคล็ดลับคิดราคาดีล:</strong> นับ <em>รายได้เพิ่มต่อปี × จำนวนปีที่เหลือ</em>! เช่น ที่ดินแปลงเดียวที่ช่วยปิดร้าน 4 ช่องจาก 3→4 (+$40k/ปี) ถ้าเหลืออีก 4 ปี มูลค่าสูงสุดอยู่ที่ <strong>$160k</strong> — แบ่งครึ่งซื้อขายที่ $60k–$80k วิน-วินทั้งคู่!', '<strong>经典估值公式：</strong><code>年增收益 × 剩余年数</code>！例如助你从 3 变 4（+$40k/年），剩余 4 年总价值 $160k，出价 $60k–$80k 即为双赢！')}</li>
      </ul>
      <div class="tut-faq-box">
        <h5>❓ ${L('คำถามพบบ่อย (Edge-Case FAQ)', '常见边界问题解答')}</h5>
        <p><strong>Q1:</strong> ${L('ถ้ากด "พร้อมรับรายได้สิ้นปี" แล้วมีเพื่อนส่งข้อเสนอมา? — ข้อเสนอเก่าจะถูกยกเลิกอัตโนมัติเมื่อกดพร้อม และหากยอมรับดีลใหม่ระบบจะปลดล็อกสถานะพร้อมให้วางร้านต่อได้ทันที', '点就绪后还能交易吗？—— 新成交会自动解除双方就绪，方便立刻开店！')}</p>
        <p><strong>Q2:</strong> ${L('ร้านที่ยังไม่ได้วางจะหายเมื่อจบปีไหม? — <strong>ไม่หาย!</strong> เก็บถือข้ามปีและใช้เป็นของแลกเปลี่ยนในปีถัดไปได้', '未建店铺年末会作废吗？—— <strong>不会！</strong>保留到下一年继续使用或交易。')}</p>
      </div>
    </div>
  `;
}

function renderBohnanzaGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">🫘</div>
        <div>
          <h4>${L('เป้าหมาย & กฎเหล็ก Bohnanza (คู่มือฉบับสมบูรณ์)', '种豆得豆 (Bohnanza) 完整规则手册')}</h4>
          <p>${L(
            'ปลูกถั่วสายพันธุ์เดียวกันในแปลงให้ครบตาม <strong>Beanometer</strong> เพื่อเก็บเกี่ยวเป็น<strong>เหรียญทอง (🪙)</strong> — กฎเหล็กที่ทำให้เกมนี้สนุกสุดๆ คือ <strong>🔒 ห้ามสลับลำดับไพ่ในมือเด็ดขาด!</strong> เกมจบเมื่อกองจั่วหมดครบ <strong>3 รอบ</strong> (2 คน = 2 รอบ) แล้วเก็บเกี่ยวทุกแปลง <strong>ใครมีเหรียญทองมากที่สุดชนะ!</strong> (เท่ากันตัดสินจากจำนวนไพ่ในมือ)',
            '在每块豆田集中种植同种豆子，对照<strong>豆表 (Beanometer)</strong> 收割换取金币！核心铁律是<strong>🔒 严禁重排手牌顺序！</strong>牌库抽完 <strong>3 轮</strong>（2 人局 2 轮）后全部收割，<strong>金币最多者胜！</strong>'
          )}</p>
        </div>
      </div>

      <h4 class="tut-heading">📊 ${L('1. ตาราง Beanometer ครบทั้ง 8 สายพันธุ์ (104 ใบ)', '1. 全部 8 种豆子与 Beanometer 收益表（104 张）')}</h4>
      <table style="width:100%;border-collapse:collapse;font-size:0.8rem;margin-bottom:10px">
        <thead><tr style="background:rgba(15,23,42,0.14);text-align:center">
          <th style="padding:5px;text-align:left">${L('ชนิดถั่ว', '豆类')}</th>
          <th>${L('จำนวนในกอง', '牌库总数')}</th>
          <th>1 🪙</th><th>2 🪙</th><th>3 🪙</th><th>4 🪙</th>
        </tr></thead>
        <tbody>
          <tr><td style="padding:4px">🫐 ${L('ถั่วฟ้า (Blue)', '蓝豆')}</td><td style="text-align:center">20</td><td style="text-align:center">4</td><td style="text-align:center">6</td><td style="text-align:center">8</td><td style="text-align:center">10</td></tr>
          <tr><td style="padding:4px">🌶️ ${L('ถั่วพริก (Chili)', '红椒豆')}</td><td style="text-align:center">18</td><td style="text-align:center">3</td><td style="text-align:center">6</td><td style="text-align:center">8</td><td style="text-align:center">9</td></tr>
          <tr><td style="padding:4px">🤢 ${L('ถั่วเหม็น (Stink)', '臭豆')}</td><td style="text-align:center">16</td><td style="text-align:center">3</td><td style="text-align:center">5</td><td style="text-align:center">7</td><td style="text-align:center">8</td></tr>
          <tr><td style="padding:4px">🫛 ${L('ถั่วเขียว (Green)', '绿豆')}</td><td style="text-align:center">14</td><td style="text-align:center">3</td><td style="text-align:center">5</td><td style="text-align:center">6</td><td style="text-align:center">7</td></tr>
          <tr><td style="padding:4px">🫘 ${L('ถั่วเหลือง (Soy)', '大豆')}</td><td style="text-align:center">12</td><td style="text-align:center">2</td><td style="text-align:center">4</td><td style="text-align:center">6</td><td style="text-align:center">7</td></tr>
          <tr><td style="padding:4px">👁️ ${L('ถั่วตาดำ (Black-Eyed)', '黑眼豆')}</td><td style="text-align:center">10</td><td style="text-align:center">2</td><td style="text-align:center">4</td><td style="text-align:center">5</td><td style="text-align:center">6</td></tr>
          <tr><td style="padding:4px">🍒 ${L('ถั่วแดง (Red)', '红豆')}</td><td style="text-align:center">8</td><td style="text-align:center">2</td><td style="text-align:center">3</td><td style="text-align:center">4</td><td style="text-align:center">5</td></tr>
          <tr><td style="padding:4px">🌻 ${L('ถั่วสวน (Garden)', '花园豆')}</td><td style="text-align:center">6</td><td style="text-align:center">—</td><td style="text-align:center">2</td><td style="text-align:center">3</td><td style="text-align:center">—</td></tr>
        </tbody>
      </table>

      <h4 class="tut-heading">⚙️ ${L('2. การตั้งต้น & 4 ขั้นตอนในตาของคุณ', '2. 开局配置与 4 阶段回合流程')}</h4>
      <ul class="tut-ul">
        <li>${L('<strong>แปลงปลูกเริ่มต้น:</strong> ห้อง <strong>3 คนได้ 3 แปลงเลย!</strong> • ห้อง 2/4/5 คนได้ 2 แปลง (ซื้อแปลงที่ 3 เพิ่มได้ครั้งเดียวในราคา <strong>3 เหรียญทอง</strong>)', '<strong>初始豆田：</strong>3 人局自带 3 块田；2/4/5 人局 2 块田（可随时花 <strong>3 金币</strong>永久解锁第 3 块）')}</li>
        <li><strong>${L('Phase 1 — ปลูกไพ่หน้าสุด (ซ้ายสุด):', '阶段 1 — 种植最左端手牌：')}</strong> ${L('<strong>บังคับ</strong>ปลูกไพ่ใบที่ 1 (ซ้ายสุด) ลงแปลง → จากนั้น<em>เลือกได้</em>ว่าจะปลูกใบถัดไปอีก 1 ใบ หรือกดเปิดตลาดเลย!', '<strong>必须</strong>先种下第 1 张牌，之后可选再种第 2 张或直接翻开集市。')}</li>
        <li><strong>${L('Phase 2 — เปิดตลาด 2 ใบ & เจรจา/แจกฟรี:', '阶段 2 — 翻开 2 张集市牌并交易/赠送：')}</strong> ${L('เปิดไพ่ 2 ใบลงตลาดกลาง • ทุกคนเสนอแลกเปลี่ยนหรือ<strong>ให้ฟรี (Donation)</strong> กับ<strong>เจ้าของตาเท่านั้น</strong> (ให้จากมือใบไหนก็ได้เพื่อล้างไพ่ขวางลำดับในมือ!)', '只允许与当前回合玩家交易或免费赠送！你可以借机甩掉卡在手牌中间不想要的废豆！')}</li>
        <li><strong>${L('Phase 3 — ปลูกถั่วที่ได้รับทั้งหมด:', '阶段 3 — 种植所有交易/获赠豆：')}</strong> ${L('การ์ดที่แลกมาหรือเหลือในตลาดกลางจะ<strong>เข้าคิวปลูกทันที (ห้ามเก็บเข้ามือ!)</strong> ทุกคนต้องปลูกให้ครบ (หากจำเป็นต้องเก็บเกี่ยวแปลงเก่าเพื่อเคลียร์พื้นที่ได้)', '所有交易/获赠/剩在集市的豆子必须<strong>立刻种入田地（不得放回手牌！）</strong>')}</li>
        <li><strong>${L('Phase 4 — จั่ว 3 ใบเข้าท้ายมือ:', '阶段 4 — 摸 3 张置于手牌最右端：')}</strong> ${L('ระบบจั่วต่อท้ายมือให้ตามลำดับอัตโนมัติ (ตรวจสอบการหมดกองทุกใบ!)', '系统自动把 3 张新牌插到最右端，每摸 1 张均判定是否耗尽牌库！')}</li>
      </ul>

      <h4 class="tut-heading">🛡️ ${L('3. กฎคุ้มครองต้นถั่ว (Bean Protection Rule)', '3. 豆田保护规则（最易出错！）')}</h4>
      <p style="font-size:0.84rem">${L('<strong>ห้ามเก็บเกี่ยวแปลงที่มีเพียง 1 ต้น หากคุณมีแปลงอื่นที่มีตั้งแต่ 2 ต้นขึ้นไป!</strong> (ต้องเลือกเก็บเกี่ยวแปลงที่มี ≥2 ต้นก่อนเท่านั้น — แต่ถ้าทุกแปลงมีแค่ 1 ต้นเท่ากันหมด จะเก็บเกี่ยวแปลงไหนก็ได้!)', '<strong>只要你还有 ≥2 株的豆田，就绝对禁止收割只有 1 株的豆田！</strong>（若所有豆田均只有 1 株，则可任选收割。）')}</p>

      <div class="tut-diagram-card">
        <svg class="tut-diagram-svg" viewBox="0 0 640 132" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="132" rx="10" fill="#1a2e05"/>
          <text x="320" y="22" text-anchor="middle" fill="#fde047" font-size="13" font-weight="900">${L('กฎเหล็กลำดับไพ่ในมือ: 🔒 ห้ามสลับที่เด็ดขาด!', '手牌顺序铁律：🔒 严禁重排！')}</text>
          ${[
            ['1st บังคับ!', '🫐', '#dbeafe', '#facc15', '1e3a8a'],
            ['2nd (เลือก)', '🌶️', '#fee2e2', '#dc2626', '991b1b'],
            ['3rd', '🫛', '#dcfce7', '#16a34a', '14532d'],
            ['4th', '🌻', '#cffafe', '#0891b2', '164e63'],
          ].map(([lbl, ico, bg, bd, fg], i) => {
            const x = 32 + i * 110;
            return `<rect x="${x}" y="38" width="90" height="72" rx="9" fill="${bg}" stroke="${bd}" stroke-width="${i === 0 ? 4 : 2}"/>
              <text x="${x + 45}" y="54" text-anchor="middle" fill="#${fg}" font-size="9.5" font-weight="900">${lbl}</text>
              <text x="${x + 45}" y="86" text-anchor="middle" font-size="28">${ico}</text>
              ${i < 3 ? `<text x="${x + 100}" y="78" text-anchor="middle" fill="#fef08a" font-size="16" font-weight="900">›</text>` : ''}`;
          }).join('')}
          <rect x="478" y="42" width="136" height="64" rx="8" fill="#365314" stroke="#a3e635" stroke-dasharray="5 3"/>
          <text x="546" y="69" text-anchor="middle" fill="#ecfccb" font-size="11" font-weight="800">← ${L('จั่ว 3 ใบต่อท้าย!', '摸3张插最右!')}</text>
          <text x="546" y="90" text-anchor="middle" fill="#fde047" font-size="10" font-weight="700">Phase 4</text>
        </svg>
        <div class="tut-diagram-cap">${L('ภาพที่ 1: ปลูกจากซ้ายสุดเสมอ และไพ่จั่วใหม่จะต่อท้ายด้านขวาเท่านั้น', '图 1：永远从最左侧种起，新摸牌加到最右端')}</div>
      </div>

      <div class="tut-diagram-card">
        <svg class="tut-diagram-svg" viewBox="0 0 640 120" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="120" rx="10" fill="#291202"/>
          <text x="320" y="22" text-anchor="middle" fill="#fde047" font-size="13" font-weight="800">${L('กฎคุ้มครองต้นถั่ว (Bean Protection Rule)', '豆田保护规则直观图解')}</text>
          <rect x="28" y="34" width="180" height="72" rx="9" fill="#14532d" stroke="#4ade80" stroke-width="2"/>
          <text x="118" y="56" text-anchor="middle" fill="#bbf7d0" font-size="11" font-weight="800">Field 1: 🫐 × 3 ต้น</text>
          <text x="118" y="84" text-anchor="middle" fill="#4ade80" font-size="12" font-weight="900">✅ ${L('เก็บเกี่ยวได้!', '可收割!')}</text>
          <rect x="228" y="34" width="180" height="72" rx="9" fill="#7f1d1d" stroke="#f87171" stroke-width="2"/>
          <text x="318" y="56" text-anchor="middle" fill="#fecaca" font-size="11" font-weight="800">Field 2: 🌻 × 1 ต้น</text>
          <text x="318" y="84" text-anchor="middle" fill="#fca5a5" font-size="12" font-weight="900">🔒 ${L('ห้ามเก็บ! (มีแปลง ≥2)', '禁止! (另田≥2)')}</text>
          <rect x="428" y="34" width="184" height="72" rx="9" fill="#1e3a8a" stroke="#60a5fa" stroke-width="2"/>
          <text x="520" y="54" text-anchor="middle" fill="#dbeafe" font-size="10.5" font-weight="800">${L('กรณีพิเศษ: ทุกแปลงมี 1 ต้น', '特例：全田均为 1 株')}</text>
          <text x="520" y="72" text-anchor="middle" fill="#93c5fd" font-size="10">[1 ต้น] + [1 ต้น]</text>
          <text x="520" y="92" text-anchor="middle" fill="#4ade80" font-size="11" font-weight="900">✅ ${L('เลือกเก็บแปลงไหนก็ได้!', '可任选收割!')}</text>
        </svg>
        <div class="tut-diagram-cap">${L('ภาพที่ 2: ห้ามขุดแปลงที่มีแค่ 1 ต้นตราบใดที่มีแปลงอื่น ≥2 ต้นอยู่', '图 2：存在 ≥2 株田时不得铲除单株田')}</div>
      </div>

      <div class="tut-diagram-card">
        <svg class="tut-diagram-svg" viewBox="0 0 640 94" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="94" rx="10" fill="#1c1917"/>
          <rect x="20" y="20" width="175" height="54" rx="8" fill="#ca8a04"/><text x="107" y="44" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">🛒 ${L('ตลาด 2 ใบ + มือ', '集市 2 张 + 手牌')}</text><text x="107" y="61" text-anchor="middle" fill="#fef9c3" font-size="9.5">${L('แลกหรือแจกฟรี', '交换或赠送')}</text>
          <text x="215" y="53" text-anchor="middle" fill="#fde047" font-size="18" font-weight="900">›</text>
          <rect x="234" y="20" width="175" height="54" rx="8" fill="#15803d"/><text x="321" y="44" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">🌿 Planting Queue</text><text x="321" y="61" text-anchor="middle" fill="#dcfce7" font-size="9.5">${L('บังคับปลูกทันที!', '立刻种入豆田!')}</text>
          <text x="428" y="53" text-anchor="middle" fill="#f87171" font-size="18" font-weight="900">✕</text>
          <rect x="446" y="20" width="174" height="54" rx="8" fill="#7f1d1d" stroke="#f87171"/><text x="533" y="44" text-anchor="middle" fill="#fecaca" font-size="11" font-weight="900">🚫 ${L('ห้ามกลับเข้ามือ!', '绝不放回手牌!')}</text><text x="533" y="61" text-anchor="middle" fill="#fee2e2" font-size="9.5">${L('รักษาลำดับมือเดิม', '维持手牌顺序')}</text>
        </svg>
        <div class="tut-diagram-cap">${L('ภาพที่ 3: ถั่วที่ได้รับจากการแลกเปลี่ยน/แจกฟรีจะเข้าคิวปลูกเสมอ', '图 3：交易与获赠豆全部进入种植队列')}</div>
      </div>

      <h4 class="tut-heading">💡 ${L('4. กลยุทธ์เด็ดฉบับพ่อค้าถั่ว', '4. 种豆高手秘籍')}</h4>
      <ul class="tut-ul">
        <li>${L('<strong>การให้ฟรี (Donate) คืออาวุธลับ:</strong> อย่ารอแต่จะแลกคุ้ม! หากมีถั่วฟ้า/พริกขวางอยู่หน้าไพ่ถั่วสวนในมือ แจกฟรีให้คู่แข่งตอนตาเขาแล้วล้างมือให้ไพ่ดีเลื่อนขึ้นมาปลูกได้เลย!', '<strong>学会慷慨赠送：</strong>趁对手回合把卡在手牌里妨碍连击的杂豆白送出去，相当于免费帮自己“理牌”！')}</li>
        <li>${L('<strong>ควรซื้อแปลงที่ 3 หรือไม่?</strong> ห้อง 4–5 คนซื้อตั้งแต่ต้นเกมคุ้มมาก (3 เหรียญคืนทุนไว) แต่ถ้ารอบกองเข้าสู่รอบที่ 3 แล้ว อย่าซื้อเด็ดขาดเพราะเกมใกล้จบ!', '<strong>何时买第 3 块田？</strong>开局早买极划算；但到了第 3 轮牌库末尾千万别再花 3 金币买田！')}</li>
      </ul>
      <div class="tut-faq-box">
        <h5>❓ ${L('คำถามพบบ่อย (Edge-Case FAQ)', '常见边界问题解答')}</h5>
        <p><strong>Q1:</strong> ${L('ถ้าจบเกมแล้วเหรียญทองเท่ากัน? — ตัดสินจาก <strong>จำนวนไพ่ที่เหลือในมือมากที่สุด</strong>', '金币平分怎么办？—— 比较<strong>剩余手牌数最多者胜</strong>！')}</p>
        <p><strong>Q2:</strong> ${L('2 คนจบเมื่อกองหมดกี่รอบ? — <strong>2 รอบ</strong> (ส่วน 3–5 คนจบเมื่อกองหมด <strong>3 รอบ</strong>) โดยตรวจสอบทุกครั้งที่จั่วทีละใบ!', '2 人局牌库抽完几轮结束？—— <strong>2 轮</strong>（3–5 人局 <strong>3 轮</strong>）。')}</p>
      </div>
    </div>
  `;
}

function renderSixNimmtGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">🐂</div>
        <div>
          <h4>${L('เป้าหมาย & วิธีจบเกม 6 Nimmt! (วัว 6 หัว)', '谁是牛头王 (6 Nimmt!) 目标与规则')}</h4>
          <p>${L(
            'หลีกเลี่ยงการกินหัววัว! จบเกมเมื่อมีคนสะสมครบ <strong>66 หัววัว</strong> ขึ้นไป — <strong>คนที่มีหัววัวรวมน้อยที่สุดเป็นผู้ชนะ!</strong>',
            '尽量少吃牛头！任一玩家累计满 <strong>66 头牛</strong> 时终局 —— <strong>牛头最少者获胜！</strong>'
          )}</p>
        </div>
      </div>
      <div class="tut-cards-grid">
        <div class="tut-mini-card"><h5>🤫 ${L('1. ลงไพ่ลับพร้อมกัน', '1. 同步暗选出牌')}</h5><p>${L('ทุกคนเลือก 1 ใบพร้อมกัน แล้วเปิดเรียงจากเลขน้อยที่สุดไปหามากที่สุด', '全员同步选 1 张，亮牌后按数字从小到大结算。')}</p></div>
        <div class="tut-mini-card"><h5>📐 ${L('2. ต่อแถวใกล้ที่สุด', '2. 接在最接近行尾')}</h5><p>${L('ไพ่จะไปต่อแถวที่เลขท้ายน้อยกว่าและใกล้กับเลขของไพ่มากที่สุด', '只能放在末尾小于自身且差距最小的一行。')}</p></div>
        <div class="tut-mini-card"><h5>💥 ${L('3. ใบที่ 6 กินยกแถว!', '3. 第 6 张吃整行！')}</h5><p>${L('แถวมีได้แค่ 5 ใบ ใครลงใบที่ 6 กินหัววัวทั้ง 5 ใบก่อนหน้านั้นทันที!', '每行最多 5 张，放成第 6 张须收走前 5 张！')}</p></div>
      </div>
    </div>
  `;
}

function renderScoutGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">🎪</div>
        <div>
          <h4>${L('เป้าหมาย & วิธีเล่น SCOUT', 'SCOUT 杂技团巡演规则')}</h4>
          <p>${L(
            'แข่งทั้งหมดเท่าจำนวนผู้เล่น (<strong>2–5 รอบ</strong>) กฎเหล็กคือ <strong>ห้ามจัดเรียงลำดับไพ่ในมือเอง!</strong> ปล่อยคอมโบ Show ที่ใหญ่กว่าโต๊ะเพื่อกินไพ่บนโต๊ะ (+1 แต้ม/ใบ) หรือ Scout ไพ่ริมโต๊ะมาเสียบปั้นตอง/เรียงยาว',
            '总共进行等于玩家人数（<strong>2–5 轮</strong>）。铁律是<strong>禁止手动重排手牌！</strong>通过更强的 Show 吃掉台面得分，或 Scout 对手的边牌插入手牌造长连击！'
          )}</p>
        </div>
      </div>
      <div class="tut-cards-grid">
        <div class="tut-mini-card"><h5>🔄 ${L('1. Flip กลับด้านตอนต้นรอบ', '1. 开局翻转决定')}</h5><p>${L('เลือกได้ 1 ครั้งตอนเริ่มรอบว่าใช้ด้านเดิม หรือกลับหัวทั้งมือพร้อมกัน', '开局可二选一：保持原朝向，或将整副手牌上下颠倒。')}</p></div>
        <div class="tut-mini-card"><h5>📊 ${L('2. อันดับความใหญ่ Show', '2. Show 大小比较')}</h5><p>${L('จำนวนใบมากชนะ > เท่ากัน เลขซ้ำ (Set) ชนะเลขเรียง (Run) > เลขมากชนะ', '张数多 > 豹子压顺子 > 点数高！')}</p></div>
        <div class="tut-mini-card"><h5>🔭 ${L('3. Scout & Show', '3. Scout & Show')}</h5><p>${L('ดูดขอบซ้าย/ขวาเสียบตรงไหนก็ได้! 3–5 คนมีโทเคน Scout แล้ว Show ต่อรอบละ 1 ครั้ง', '从边缘抽牌插任意位置！3–5 人局每轮可用一次连招！')}</p></div>
      </div>
    </div>
  `;
}

function renderSplendorGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">💎</div>
        <div>
          <h4>${L('เป้าหมาย & วิธีจบเกม Splendor', '璀璨宝石 (Splendor) 目标与规则')}</h4>
          <p>${L(
            'สร้างเครือข่ายเหมืองและร้านค้าอัญมณีให้ถึง <strong>15 คะแนน (VP)</strong> แล้วเล่นให้จบครบทุกคนในรอบนั้น (จำนวนตาเท่ากันทุกคน) ผู้มีแต้มสูงสุดเป็นผู้ชนะ (หากเท่ากัน ใครซื้อการ์ดน้อยใบกว่าชนะ!)',
            '打造宝石供应链并率先到达 <strong>15 分</strong>！触发后完成本轮（保证全员行动次数一致），总分最高者胜（平分时购买发展卡少者胜）！'
          )}</p>
        </div>
      </div>
      <div class="tut-cards-grid">
        <div class="tut-mini-card"><h5>🪙 ${L('1. หยิบอัญมณี (≤10 เม็ด)', '1. 拿取宝石（上限 10 颗）')}</h5><p>${L('แตะอัญมณี 3 สีต่างกัน หรือแตะสีเดิมซ้ำ 2 ครั้งเมื่อกองนั้นมี ≥ 4 เม็ด', '点选 3 种异色宝石，或连点两次同色拿 2 颗（银行需 ≥4）。')}</p></div>
        <div class="tut-mini-card"><h5>🛍️ ${L('2. ซื้อการ์ด & ส่วนลดถาวร', '2. 买卡与永久折扣')}</h5><p>${L('การ์ดที่ซื้อแล้วลดค่าสีเดิมให้ฟรีทุกตาถัดไป ส่วนทอง ⭐ ใช้แทนสีใดก็ได้', '已购卡牌提供永久折扣，⭐ 黄金可替代任意颜色。')}</p></div>
        <div class="tut-mini-card"><h5>🔒 ${L('3. จอง & 👑 ขุนนาง', '3. 预留与贵族')}</h5><p>${L('จองการ์ดรับทอง 1 เม็ด (ถือจองได้ 3 ใบ) • สะสมสีครบขุนนางมาหา +3 VP ทันที', '预留可领 1 黄金（最多留 3 张）；满足条件立刻吸引贵族 +3 分！')}</p></div>
      </div>
    </div>
  `;
}

function renderTtrGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">🚂</div>
        <div>
          <h4>${L('เป้าหมาย & วิธีจบเกม Ticket to Ride (USA)', '车票之旅 (Ticket to Ride) 目标与规则')}</h4>
          <p>${L(
            'สร้างทางรถไฟเชื่อมเมืองตาม <strong>ตั๋วภารกิจลับ</strong> ด้วยขบวนรถ <strong>45 คัน</strong> เมื่อมีคนเหลือรถไฟ <strong>≤ 2 คัน</strong> จะเล่นต่ออีก 1 รอบสุดท้าย แล้วบวกแต้มตั๋วสำเร็จ หักตั๋วขาด และมอบ <strong>+10 VP เส้นทางต่อเนื่องยาวสุด!</strong>',
            '使用 <strong>45 节车厢</strong>修路完成<strong>秘密车票</strong>！当有人剩余车厢 <strong>≤ 2 节</strong>时触发最终轮，结算车票奖惩并授予<strong>最长连续铁路 +10 分！</strong>'
          )}</p>
        </div>
      </div>
      <div class="tut-cards-grid">
        <div class="tut-mini-card"><h5>🎴 ${L('1. จั่วการ์ดรถไฟ', '1. 摸车厢牌')}</h5><p>${L('หยิบ 2 ใบ (กองคว่ำหรือตลาด 5 ใบ) — หยิบหัวจักร 🚂 ที่หงายอยู่ใช้ครบ 2 สิทธิ์ทันที', '摸 2 张（暗库或明牌 5 张）；拿明牌彩色机车 🚂 消耗全部 2 次机会。')}</p></div>
        <div class="tut-mini-card"><h5>🛤️ ${L('2. วางราง 1–6 คัน', '2. 修建 1–6 节铁路')}</h5><p>${L('ความยาว 1–6 ได้ 1 / 2 / 4 / 7 / 10 / 15 แต้ม! รางคู่ในห้อง 2–3 คนยึดได้เส้นเดียว', '1–6 节得 1/2/4/7/10/15 分！2–3 人局双轨仅开放其中一条。')}</p></div>
        <div class="tut-mini-card"><h5>🎫 ${L('3. ตั๋ว & ทางยาวสุด', '3. 车票与最长路径')}</h5><p>${L('แตะตั๋วทางขวาเพื่อไฮไลต์เมืองต้นทาง-ปลายทางบนแผนที่ได้ตลอดเวลา!', '随时点击右侧车票，即可在地图上高亮起终点城市！')}</p></div>
      </div>
    </div>
  `;
}

function renderSeaSaltGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">🦀</div>
        <div>
          <h4>${L('เป้าหมาย & วิธีจบเกม Sea Salt & Paper (+ Extra Salt)', '海盐与纸牌 (+ Extra Salt) 目标与胜负规则')}</h4>
          <p>${L(
            'ผลัดกันจั่วไพ่และลงคู่โอริกามิเพื่อสะสมแต้มให้ถึงเป้าหมาย (<strong>2 คน = 40 แต้ม • 3 คน = 35 แต้ม • 4 คน = 30 แต้ม</strong>) หรือสะสมการ์ด <strong>นางเงือกครบ 4 ใบเพื่อชนะเกมทันที!</strong>',
            '轮流摸牌并打出折纸对子累积分数（<strong>2人 40 分 / 3人 35 分 / 4人 30 分</strong>），或者集齐 <strong>4 张美人鱼直接获胜！</strong>'
          )}</p>
        </div>
      </div>
      <div class="tut-cards-grid">
        <div class="tut-mini-card"><h5>📥 ${L('1. เลือกวิธีจั่ว 1 แบบ', '1. 抽牌二选一')}</h5><p>${L('จั่วบนกอง 2 ใบแล้วเลือกเก็บ 1 ทิ้งลงกองหงาย 1 (ต้องทิ้งกองที่ว่างถ้ามี) หรือหยิบใบบนสุดของกองทิ้งซ้าย/ขวา', '从牌库摸 2 张留 1 弃 1（若有空弃牌堆须放入空堆），或拿取左/右弃牌堆顶 1 张。')}</p></div>
        <div class="tut-mini-card"><h5>✨ ${L('2. คู่ Duo & ภาคเสริม ★', '2. 打出对子与扩展牌 ★')}</h5><p>${L('ลงคู่ปู/เรือ/ปลา/ฉลาม+นักว่ายน้ำ (1 แต้ม + ความสามารถ) หรือแนบ <strong>ปลาดาว (★)</strong> เป็น Trio 3 แต้ม (ยกเลิกความสามารถ)', '打出蟹/船/鱼/鲨鱼+泳者对子（1 分+效果），或搭<strong>海星 (★)</strong>打成 3 分三星组合。')}</p></div>
        <div class="tut-mini-card"><h5>✋ ${L('3. STOP vs ⚡ LAST CHANCE', '3. STOP 与 LAST CHANCE')}</h5><p>${L('เมื่อมี ≥ 7 แต้ม ประกาศ <strong>STOP</strong> เพื่อรับแต้มทันที หรือท้า <strong>LAST CHANCE</strong> เพื่อคว้าโบนัสสีเพิ่มถ้าคะแนนไม่แพ้ใคร!', '满 7 分可叫 <strong>STOP</strong> 直接计分，或叫 <strong>LAST CHANCE</strong> 押注全桌最高来赢取颜色奖励分！')}</p></div>
      </div>
    </div>
  `;
}

function renderArchitectsGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">🏰</div>
        <div>
          <h4>${L('เป้าหมาย & วิธีจบเกม Architects of the West Kingdom', '西国建筑师 (Architects) 游戏目标与结束条件')}</h4>
          <p>${L(
            'สร้างชื่อเสียงในจักรวรรดิการอแล็งเฌียง! วางคนงานซ้อนทับเพื่อเร่งทรัพยากร จ้างลูกมือ 3 สายอาชีพ (<strong>ช่างไม้ 🪚 / ช่างหิน ⛏️ / ช่างปูกระเบื้อง 🧱</strong>) ก่อสร้างสิ่งก่อสร้าง และร่วมสร้าง <strong>มหาวิหาร (2–20 VP)</strong> ทันทีที่ช่องใน <em>หอสมาคมช่าง</em> เต็ม (12/16/20/24 ช่อง) ผู้เล่นอื่นจะได้เล่นอีกคนละ 1 ตา แล้วนับคะแนนรวม 7 หมวด!',
            '在卡洛林帝国建立声望！通过工人堆叠获取资源、雇佣三大工种学徒（<strong>木工 🪚 / 石匠 ⛏️ / 瓦匠 🧱</strong>）、建造建筑与捐建 <strong>大教堂 (2–20 分)</strong>。当<em>行会大厅</em>格位填满（12/16/20/24 格）后，其余玩家各进行最终 1 回合，随后 7 项计分决出胜者！'
          )}</p>
        </div>
      </div>
      <div class="tut-cards-grid">
        <div class="tut-info-card">
          <h5>👷 ${L('กลไกวางคนงานซ้อนทับ (Stacking)', '工人堆叠机制')}</h5>
          <ul>
            <li>${L('วางได้ทุกช่องโดยไม่บล็อกกัน ยิ่งมีคนงานของเรามากยิ่งแรง (เช่น ป่าไม้ 3 ตัว = 3 ไม้)', '互不阻挡！己方工人越多收益越高（例如森林有 3 名己方工人则一次拿 3 木）')}</li>
            <li>${L('<strong>เหมืองแร่:</strong> เลือก 1 ดิน/ตัว หรือ 1 ทอง/2 ตัว', '<strong>矿山：</strong>每工人 1 黏土，或每 2 工人 1 黄金')}</li>
            <li>${L('<strong>โรงกษาปณ์:</strong> ได้ 1 + จำนวนคนงาน เหรียญเงิน', '<strong>银匠铺：</strong>获得 1 + 己方工人数 枚银币')}</li>
          </ul>
        </div>
        <div class="tut-info-card">
          <h5>⛓️ ${L('การจับกุม คุก & ตลาดมืดรีเซ็ต', '抓捕、监狱与黑市重置')}</h5>
          <ul>
            <li>${L('<strong>จัตุรัสกลางเมือง:</strong> จ่าย 1 เงินจับกลุ่มคนงานมาไว้เป็นเชลย แล้วนำไปขังที่ป้อมยาม (+1 เงิน/ตัว)', '<strong>市中心广场：</strong>付 1 银抓捕一组工人为俘虏，再押至卫兵所入狱 (+1 银/人)')}</li>
            <li>${L('<strong>Black Market Reset:</strong> เมื่อตลาดมืดเต็ม 3 ช่อง (หรือลงช่องแถว 3–4 ในหอสมาคม) คนในคุก ≥3 ตัวเสียคุณธรรม และคนติดคุกมากสุดรับ <strong>การ์ดหนี้ (-2 VP)</strong>!', '<strong>黑市重置：</strong>黑市满 3 格或行会特定格触发，狱中 ≥3 人扣美德，最多人入狱者拿 <strong>债务卡 (-2 分)</strong>！')}</li>
          </ul>
        </div>
        <div class="tut-info-card">
          <h5>⚖️ ${L('แทร็กคุณธรรม (0–14)', '美德轨 (0–14)')}</h5>
          <ul>
            <li>${L('<strong>คุณธรรม ≥ 10:</strong> ห้ามเข้าตลาดมืดและด่านภาษี (+3 ถึง +7 VP ตอนจบ)', '<strong>美德 ≥ 10：</strong>禁入黑市与征税亭（终局 +3 至 +7 分）')}</li>
            <li>${L('<strong>คุณธรรม ≤ 4:</strong> ห้ามร่วมสร้างมหาวิหาร (≤3 ลดภาษีอัตโนมัติ)', '<strong>美德 ≤ 4：</strong>禁建大教堂（≤3 自动减免税款）')}</li>
          </ul>
        </div>
      </div>
    </div>
  `;
}

function renderManilaGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">⚓</div>
        <div>
          <h4>${L('เป้าหมาย & วิธีชนะใน Manila (มะนิลา)', '马尼拉 (Manila) 游戏目标与胜利条件')}</h4>
          <p>${L(
            'รับบทพ่อค้าตลาดมืดแห่งมะนิลา ลุ้นส่งเรือ 3 ลำเข้าท่าช่อง <strong>14+</strong> เพื่อกินเงินรางวัลและปั่นราคาสินค้า 4 ชนิด (<strong>โสม / จันทน์เทศ / ผ้าไหม / หยก</strong>) ทันทีที่จบเที่ยวเรือแล้วมีสินค้าใดราคาตลาดมืดแตะ <strong>30 เปโซ</strong> เกมจะจบลงทันที — นับรวม <strong>เงินสด + มูลค่าหุ้นในมือ − หนี้จำนอง (15 เปโซ/ใบ)</strong> ใครรวยที่สุดเป็นผู้ชนะ!',
            '化身马尼拉黑市商人，押注 3 艘走私船冲向 <strong>14+ 格</strong> 进港分红并推高 4 种货物（<strong>人参 / 肉豆蔻 / 丝绸 / 玉石</strong>）黑市价格。一旦某航次结束时有任意货物价格达到 <strong>30 比索</strong>，游戏立即结束——计算 <strong>现金 + 股票现值 − 未赎抵押罚金 (15 比索/张)</strong>，总资产最高者获胜！'
          )}</p>
        </div>
      </div>

      <h4 class="tut-heading">⚙️ ${L('ตั้งต้นเกม & ลำดับการเล่นในแต่ละเที่ยวเรือ', '开局配置与单航次流程')}</h4>
      <div class="tut-grid-2">
        <div class="tut-step-card">
          <div class="tut-step-badge spring">0. ${L('ทรัพย์สินตั้งต้น (3–5 คน)', '开局配置（3–5 人）')}</div>
          <ul class="tut-ul">
            <li>${L('ทุกคนเริ่มต้นด้วย <strong>เงินสด 30 เปโซ</strong> และ <strong>หุ้นลับสุ่ม 2 ใบ</strong>', '每位玩家开局获得 <strong>30 比索现金</strong> 与 <strong>2 张暗置股票</strong>')}</li>
            <li>${L('ลูกน้องคนงาน: ห้อง <strong>4–5 คนได้คนละ 3 ตัว</strong> / ห้อง <strong>3 คนได้คนละ 4 ตัว</strong>', '船员人数：<strong>4–5 人局每人 3 名</strong> / <strong>3 人局每人 4 名</strong>')}</li>
            <li>${L('ขาดเงินเมื่อไหร่สามารถ <strong>จำนองหุ้น</strong> ได้ใบละ <strong>+12 เปโซ</strong> (ไถ่ถอนคืน -15)', '缺钱时可随时 <strong>抵押股票</strong> 立即换取 <strong>+12 比索</strong>（赎回 -15）')}</li>
          </ul>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge summer">1. ${L('ประมูลเจ้าท่า & จัดขบวนเรือ', '竞拍港务长与布置航线')}</div>
          <ul class="tut-ul">
            <li>${L('ประมูลแข่งได้ไม่เกิน <strong>เงินสดที่มีในมือ</strong> เท่านั้น (อยากสู้สูงต้องจำนองหุ้นก่อน!)', '竞拍出价不得超过 <strong>手中现有现金</strong>（想加价需先抵押股票凑现！）')}</li>
            <li>${L('เจ้าท่าได้สิทธิ์ซื้อหุ้น 1 ใบ ในราคา <strong>สูงสุดระหว่าง 5 หรือราคาตลาดปัจจุบัน</strong>', '港务长获权购买 1 张股票，价格为 <strong>5 比索与当前黑市价的较高者</strong>')}</li>
            <li>${L('เลือก <strong>3 จาก 4 สินค้า</strong> ลงเรือ และตั้งตำแหน่งเริ่มต้น <code>0–5</code> ให้ผลรวมเท่ากับ <strong>9</strong>', '从 4 种货物中选 <strong>3 种</strong> 装船，并分配 <code>0–5</code> 的起点格（三船之和须为 <strong>9</strong>）')}</li>
          </ul>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge autumn">2. ${L('วางลูกน้อง 3 รอบ & ทอย 3 ครั้ง', '3 轮布人与 3 次掷骰推进')}</div>
          <ul class="tut-ul">
            <li>${L('วนรอบ <strong>วางลูกน้อง → ทอยเต๋า 3 สี</strong> ทั้งหมด 3 ครั้ง (ห้อง 3 คน รอบแรกวางคนละ 2 ตัวสลับกันทีละตัว)', '循环 <strong>派遣 1 名船员 → 齐掷三色骰</strong> 共 3 次（3 人局首轮每人轮流各放 2 名）')}</li>
            <li>${L('เลือกวางได้ทั้ง <strong>บนเรือ</strong>, <strong>ท่าเรือ / อู่ซ่อม A–C</strong>, <strong>โจรสลัด</strong>, <strong>ต้นหน</strong> หรือ <strong>ประกันภัย</strong>', '可选择 <strong>登船</strong>、<strong>港口/修船厂 A–C</strong>、<strong>海盗</strong>、<strong>领航员</strong> 或 <strong>保险公司</strong>')}</li>
            <li>${L('ต้นหนเรือ (±1 หรือ ±2) ใช้สิทธิ์ขยับเรือ 1 ลำได้เฉพาะ <strong>ก่อนทอยครั้งที่ 3</strong>', '领航员（±1 或 ±2）仅可在 <strong>第 3 次掷骰前</strong> 调整任意 1 艘船位置')}</li>
          </ul>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge winter">3. ${L('เทียบท่า / อู่ซ่อม & ปรับตลาดมืด', '进港 / 修船与黑市结算')}</div>
          <ul class="tut-ul">
            <li>${L('เรือถึงช่อง <strong>14+</strong> เข้าท่าสำเร็จ: เงินรางวัลเรือหารเท่ากันตามจำนวนลูกน้องบนลำนั้น', '抵达 <strong>14+ 格</strong> 进港：该船奖金由船上所有船员平分')}</li>
            <li>${L('สินค้าที่เข้าท่า <strong>ราคาตลาดมืดพุ่งขึ้น 1 ขั้น</strong> (<code>0 → 5 → 10 → 20 → 30</code>)', '进港货物 <strong>黑市股价上涨 1 档</strong>（<code>0 → 5 → 10 → 20 → 30</code>）')}</li>
            <li>${L('เรือที่ค้างต่ำกว่า 14 ส่งเข้า <strong>อู่ซ่อม</strong> จ่ายคนวางอู่ซ่อม (ผู้ถือประกันภัยเป็นคนจ่าย!)', '未达 14 格的船只送入 <strong>修船厂</strong>（由保险公司代为赔付奖金！）')}</li>
          </ul>
        </div>
      </div>

      <h4 class="tut-heading">📦 ${L('สินค้าตลาดมืด 4 ชนิด & ช่องบนเรือ', '4 种黑市货物与船位费用')}</h4>
      <div class="tut-ll-card-grid">
        <div class="tut-ll-card-item">
          <div class="tut-ll-card-head"><img src="/assets/manila-share-ginseng.svg" alt="${L('โสม', '人参')}" style="width:28px;height:38px;border-radius:4px;object-fit:cover;flex-shrink:0"><strong>${L('โสม (Ginseng)', '人参 (Ginseng)')}</strong><span class="tut-count-tag">${L('รางวัล 18', '奖金 18')}</span></div>
          <div class="tut-ll-card-desc">${L('ที่นั่ง 3 ช่อง (ค่าขึ้น <strong>1 / 2 / 3</strong> เปโซ) ค่าแรงถูก ขึ้นง่าย เหมาะเก็บกำไรชัวร์', '3 个船位（登船费 <strong>1 / 2 / 3</strong>）成本最低，适合稳健分红')}</div>
        </div>
        <div class="tut-ll-card-item">
          <div class="tut-ll-card-head"><img src="/assets/manila-share-nutmeg.svg" alt="${L('จันทน์เทศ', '肉豆蔻')}" style="width:28px;height:38px;border-radius:4px;object-fit:cover;flex-shrink:0"><strong>${L('จันทน์เทศ (Nutmeg)', '肉豆蔻 (Nutmeg)')}</strong><span class="tut-count-tag">${L('รางวัล 24', '奖金 24')}</span></div>
          <div class="tut-ll-card-desc">${L('ที่นั่ง 3 ช่อง (ค่าขึ้น <strong>2 / 3 / 4</strong> เปโซ) สมดุลระหว่างต้นทุนกับรางวัล', '3 个船位（登船费 <strong>2 / 3 / 4</strong>）性价比与收益均衡')}</div>
        </div>
        <div class="tut-ll-card-item">
          <div class="tut-ll-card-head"><img src="/assets/manila-share-silk.svg" alt="${L('ผ้าไหม', '丝绸')}" style="width:28px;height:38px;border-radius:4px;object-fit:cover;flex-shrink:0"><strong>${L('ผ้าไหม (Silk)', '丝绸 (Silk)')}</strong><span class="tut-count-tag">${L('รางวัล 30', '奖金 30')}</span></div>
          <div class="tut-ll-card-desc">${L('ที่นั่ง 3 ช่อง (ค่าขึ้น <strong>3 / 4 / 5</strong> เปโซ) ถ้าเหลือคนเดียวบนเรือรับเต็ม 30!', '3 个船位（登船费 <strong>3 / 4 / 5</strong>）独坐整船可独吞 30！')}</div>
        </div>
        <div class="tut-ll-card-item">
          <div class="tut-ll-card-head"><img src="/assets/manila-share-jade.svg" alt="${L('หยก', '玉石')}" style="width:28px;height:38px;border-radius:4px;object-fit:cover;flex-shrink:0"><strong>${L('หยก (Jade)', '玉石 (Jade)')}</strong><span class="tut-count-tag">${L('รางวัล 36', '奖金 36')}</span></div>
          <div class="tut-ll-card-desc">${L('ที่นั่ง 4 ช่อง (ค่าขึ้น <strong>3 / 4 / 5 / 5</strong> เปโซ) รางวัลสูงสุด แย่งกันดุเดือด!', '4 个船位（登船费 <strong>3 / 4 / 5 / 5</strong>）最高奖金但竞争最激烈！')}</div>
        </div>
      </div>

      <h4 class="tut-heading">🗺️ ${L('ช่องพิเศษบนกระดาน & การจำนอง', '版图特殊格与股票抵押')}</h4>
      <div class="tut-pills-row">
        <div class="tut-mini-box"><strong>⚓ ${L('ท่าเรือ A / B / C', '港口 A / B / C')}</strong><br>${L('ค่าลง 4→+6 / 3→+8 / 2→+15 (ได้เงินตามจำนวนเรือเข้าท่าอย่างน้อย 1 / 2 / 3 ลำ)', '费用 4→+6 / 3→+8 / 2→+15（需至少 1 / 2 / 3 艘船进港才派彩）')}</div>
        <div class="tut-mini-box"><strong>🔧 ${L('อู่ซ่อม A / B / C', '修船厂 A / B / C')}</strong><br>${L('ค่าลง 4→+6 / 3→+8 / 2→+15 (ได้เงินเมื่อมีเรือพังถึงอู่ซ่อมอย่างน้อย 1 / 2 / 3 ลำ)', '费用 4→+6 / 3→+8 / 2→+15（需至少 1 / 2 / 3 艘船滞留才派彩）')}</div>
        <div class="tut-mini-box"><strong>🏴‍☠️ ${L('โจรสลัด (ค่าลง 5 / 5)', '海盗（费用 5 / 5）')}</strong><br>${L('ทอย 2 ถึง <strong>ช่อง 13</strong> → ขึ้นเรือฟรี! ทอย 3 ถึง <strong>ช่อง 13</strong> → ปล้นเงินรางวัลเต็มลำ & ส่งเรือไปท่าเรือหรืออู่ซ่อม!', '第 2 掷停 <strong>13 格</strong>免费登船；第 3 掷停 <strong>13 格</strong>独吞全船奖金并决定进港或进厂！')}</div>
        <div class="tut-mini-box"><strong>🧭 ${L('ต้นหน (2→±1, 5→±2)', '领航员 (2→±1, 5→±2)')}</strong><br>${L('ขยับเรือ 1 ลำ (±1 หรือ ±2 ช่อง) ก่อนทอย 3 — <strong>🛡️ ประกันภัย:</strong> ลงฟรีรับทันที <strong>+10</strong> แต่ต้องจ่ายค่าอู่ซ่อม!', '第 3 掷前改移 1 船（±1 或 ±2 格）— <strong>🛡️ 保险：</strong>免费立得 <strong>+10</strong> 但须赔付修船厂！')}</div>
      </div>

      <div class="tut-tip-banner">
        💡 <strong>${L('เคล็ดลับมือโปร:', '进阶技巧：')}</strong>
        ${L('ราคาประมูลเจ้าท่ามักคุ้มที่ ~5–12 เปโซถ้ามีหุ้นในมือ 2+ ใบเดียวกัน แต่ระวังอย่าเทเงินสดจนหมดตัวจนวางลูกน้องไม่ได้ หรือต้องยอมจำนองหุ้นเสียดอกเบี้ย 3 เปโซ/ใบ (กู้ 12 จ่ายคืน 15)!', '手中持有 2 张以上同种股票时，用 5–12 比索抢港务长非常划算！但切记留足现金布人，尽量避免被迫抵押股票（借 12 赎 15 净亏 3 比索）。')}
      </div>
    </div>
  `;
}

function renderSharkGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-ll">
        <div class="tut-goal-icon">🦈</div>
        <div>
          <h4>${L('เป้าหมาย & วิธีจบเกม Shark (ชาร์ค)', '鲨鱼大亨 (Shark) 目标与结束条件')}</h4>
          <p>${L(
            'บริหารพอร์ตหุ้น 4 บริษัทมหาชน (<strong>แดง / น้ำเงิน / เขียว / เหลือง</strong>) ทุกคนเริ่มด้วยเงินสด <strong>$0K</strong> + เลือกหุ้นฟรี 1 ใบ วางตึก 2.5D เพื่อสร้างทุนตั้งต้น ปั่นราคาหุ้นรับเงินปันผล และกลืนกิจการคู่แข่ง! เกมจบลงทันทีเมื่อเกิดเงื่อนไขใดเงื่อนไขหนึ่งใน 3 ข้อนี้: <strong>(1) หุ้นบริษัทใดแตะ $15K</strong>, <strong>(2) บริษัทใดวางครบ 15 ตึก</strong>, หรือ <strong>(3) หุ้นทั้ง 88 ใบถูกซื้อหมดตลาด</strong> — นับ <strong>เงินสด + (จำนวนหุ้น × ราคาปิดตลาด)</strong> ใครทรัพย์สินรวมสูงสุดชนะ!',
            '操盘四大上市公司（<strong>红 / 蓝 / 绿 / 黄</strong>）股票！每人开局 <strong>$0K</strong> 现金并免费选 1 股，通过建造 2.5D 大楼获取启动资金、推高股价领分红并吞并对手！满足以下 <strong>任意 1 条</strong> 立即终局结算：<strong>(1) 任一公司股价达 $15K</strong>、<strong>(2) 任一公司建满 15 栋楼</strong>、或 <strong>(3) 市场全部 88 股售罄</strong>——计算 <strong>现金 + ∑(持股 × 收盘价)</strong>，总资产最高者获胜！'
          )}</p>
        </div>
      </div>

      <h4 class="tut-heading">⚙️ ${L('เริ่มต้น & ลำดับการเล่นในแต่ละเทิร์น', '开局配置与单回合流程')}</h4>
      <div class="tut-grid-2">
        <div class="tut-step-card">
          <div class="tut-step-badge spring">0. ${L('เงินเริ่ม $0K & เลือกหุ้นฟรี', '开局 $0K 与免费挑股')}</div>
          <ul class="tut-ul">
            <li>${L('ทุกคนเริ่มต้นด้วย <strong>เงินสด $0K</strong> (ต้องวางตึกเพื่อหาเงินก้อนแรก!)', '全员开局 <strong>$0K 现金</strong>（首桶金必须靠建楼获得！）')}</li>
            <li>${L('เริ่มจากผู้เล่นคนแรกวนตามเข็มนาฬิกา เลือกหยิบ <strong>หุ้นฟรีคนละ 1 ใบ</strong> (สีซ้ำกันได้!)', '从首位玩家起顺时针各免费挑 <strong>1 张起始股票</strong>（允许选同色！）')}</li>
            <li>${L('หุ้นมีทั้งหมด <strong>88 ใบ (สีละ 22 ใบ)</strong> กระดานเริ่มว่าง <strong>0 ตึก ($0K)</strong> — <strong>ซื้อ/ขายหุ้นสีนั้นไม่ได้จนกว่าจะวางตึกแรกเปิดตลาด ($1K)</strong>', '全市场共 <strong>88 股（4 色各 22 股）</strong>，棋盘初始为空 <strong>0 栋楼（$0K）</strong>——<strong>尚未建楼开盘的公司不可买卖，需先建首栋楼开启 ($1K) 股价！</strong>')}</li>
          </ul>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge summer">1. ${L('ซื้อ/ขายหุ้นก่อนทอยเต๋า', '掷骰前自由买卖股票')}</div>
          <ul class="tut-ul">
            <li>${L('กด <strong>+ / −</strong> ในตะกร้าซื้อขาย: ซื้อรวมทั้งเทิร์นสูงสุด <strong>5 ใบ</strong>, ขายคืนได้ <strong>ไม่จำกัด</strong>', '点击交易栏 <strong>+ / −</strong> 买卖：整回合最多 <strong>买 5 股</strong>，卖出 <strong>不限数量</strong>')}</li>
            <li>${L('กด <strong>−</strong> ลบรายการที่เลือกไว้คืนโควตาได้ตลอดเวลา ไม่เสียสิทธิ์ 5/5', '随时点击 <strong>−</strong> 可撤回选股并立即恢复 5 股额度')}</li>
            <li>${L('<strong>สูตรลับ:</strong> ถ้ามีเงินแล้ว ควรซื้อหุ้นบริษัทที่คิดว่าจะปั่นราคา <em>ก่อนทอย</em> เพื่อรับปันผลตอนวางตึก!', '<strong>技巧：</strong>手上有钱后，宜在 <em>掷骰前</em> 先买入目标股，建楼涨价当场领分红！')}</li>
          </ul>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge autumn">2. ${L('ทอยเต๋า 2 ลูก & วางตึก 2.5D', '掷双骰与建造 2.5D 大楼')}</div>
          <ul class="tut-ul">
            <li>${L('<strong>เต๋าบริษัท</strong> (4 สี หรือ ⬛/⬜ ในรุ่น 2022 — ทอยได้ ⬛/⬜ เลือกวางตึกพิเศษ<em>หรือ</em> 4 สีบริษัทได้!) + <strong>เต๋าเขต</strong> (เขต 1–4 และ 🦈 Shark Plaza 2 หน้า)', '<strong>公司骰</strong>（4 色或 2022 版 ⬛/⬜——掷出 ⬛/⬜ 可自由选放特殊塔<em>或</em> 4 色公司！）+ <strong>区域骰</strong>（1–4 区与 🦈 鲨鱼广场 2 面）')}</li>
            <li>${L('วางตึกในเขตที่ทอยได้ → รับ <strong>โบนัสเงินสด = ราคาหุ้นใหม่</strong> ของบริษัทนั้นทันที!', '在对应区域放楼 → 立即获得等于该公司 <strong>最新股价的现金奖励</strong>！')}</li>
            <li>${L('ชี้เมาส์บนช่องว่างจะแสดง <strong>เงาตึก + พรีวิวโบนัส & ปันผล</strong> ก่อนกดวางจริง', '鼠标悬停空格会提前预览 <strong>虚影大楼 + 现金奖励与分红明细</strong>')}</li>
          </ul>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge winter">3. ${L('ปันผล / กลืนกิจการ & ซื้อ/ขายหลังวาง', '分红 / 吞并与建后交易')}</div>
          <ul class="tut-ul">
            <li>${L('ถ้าราคาหุ้นขึ้น → ผู้ถือหุ้นทุกคนรับปันผล <strong>+$1K × หุ้นที่ถือ × ขั้นที่ขึ้น</strong> ทันที!', '股价每上涨 → 所有股东立即获派 <strong>+$1K × 持股数 × 涨幅档数</strong> 分红！')}</li>
            <li>${L('หลังวางตึก สามารถซื้อ/ขายหุ้นเพิ่มด้วยเงินที่เพิ่งได้มา (ในโควตาที่เหลือจาก 5 ใบ) แล้วกดจบรอบ', '建楼领钱后，可用剩余购股额度（合计限 5 股）继续买卖，再点击结束回合')}</li>
          </ul>
        </div>
      </div>

      <h4 class="tut-heading">🏙️ ${L('4 บริษัทมหาชน & ตึกพิเศษรุ่น 2022', '四大上市公司与 2022 特殊建筑')}</h4>
      <div class="tut-ll-card-grid">
        <div class="tut-ll-card-item">
          <div class="tut-ll-card-head"><img src="/assets/shark-stock-red.svg" alt="${L('หุ้นแดง', '红股')}" style="width:28px;height:38px;border-radius:4px;object-fit:cover;flex-shrink:0"><strong>${L('แดง (Crimson Corp)', '红股 (Crimson)')}</strong><span class="tut-count-tag">${L('22 ใบ · 15 ตึก', '22 股 · 15 栋')}</span></div>
          <div class="tut-ll-card-desc">${L('1 ใน 4 บริษัทหลัก ราคาหุ้นขยับตามตาราง <strong>$1K → $15K</strong> ด้านข้างกระดาน', '四大上市股之一，股价随侧边股价阶梯 <strong>$1K → $15K</strong> 实时变动')}</div>
        </div>
        <div class="tut-ll-card-item">
          <div class="tut-ll-card-head"><img src="/assets/shark-stock-blue.svg" alt="${L('หุ้นน้ำเงิน', '蓝股')}" style="width:28px;height:38px;border-radius:4px;object-fit:cover;flex-shrink:0"><strong>${L('น้ำเงิน (Azure Global)', '蓝股 (Azure)')}</strong><span class="tut-count-tag">${L('22 ใบ · 15 ตึก', '22 股 · 15 栋')}</span></div>
          <div class="tut-ll-card-desc">${L('วางต่อกลุ่ม <strong>≥2 หลัง</strong> เพื่อดันราคา และใช้เชื่อมกลุ่มใหญ่รอจังหวะกลืนสีข้างๆ', '凑成 <strong>≥2 栋</strong> 连片即可涨价，做大规模还可伺机吞并邻近异色楼群')}</div>
        </div>
        <div class="tut-ll-card-item">
          <div class="tut-ll-card-head"><img src="/assets/shark-stock-green.svg" alt="${L('หุ้นเขียว', '绿股')}" style="width:28px;height:38px;border-radius:4px;object-fit:cover;flex-shrink:0"><strong>${L('เขียว (Emerald Tech)', '绿股 (Emerald)')}</strong><span class="tut-count-tag">${L('22 ใบ · 15 ตึก', '22 股 · 15 栋')}</span></div>
          <div class="tut-ll-card-desc">${L('ต่อให้ตึกจะโดนกลืนจนร่วง ราคาหุ้นต่ำก็เป็นโอกาสช้อนซื้อราคาถูก!', '即便遭吞并暴跌，低谷股价也是抄底反攻的好机会！')}</div>
        </div>
        <div class="tut-ll-card-item">
          <div class="tut-ll-card-head"><img src="/assets/shark-stock-yellow.svg" alt="${L('หุ้นเหลือง', '黄股')}" style="width:28px;height:38px;border-radius:4px;object-fit:cover;flex-shrink:0"><strong>${L('เหลือง (Solar Holdings)', '黄股 (Solar)')}</strong><span class="tut-count-tag">${L('22 ใบ · 15 ตึก', '22 股 · 15 栋')}</span></div>
          <div class="tut-ll-card-desc">${L('หากหุ้นสีใดถูกซื้อครบ 22 ใบ จะซื้อเพิ่มไม่ได้จนกว่าจะมีผู้เล่นขายคืนธนาคาร', '若某色 22 股被抢空，需待其他玩家卖出后才可继续买入')}</div>
        </div>
      </div>

      <h4 class="tut-heading">📊 ${L('กฎราคาหุ้น, ฉลามกลืนกิจการ & ตึกดำ/เทา (2022)', '股价计算、鲨鱼吞并与黑/灰楼 (2022)')}</h4>
      <div class="tut-pills-row">
        <div class="tut-mini-box"><strong>📈 ${L('คิดราคาหุ้นยังไง?', '股价怎么算？')}</strong><br>${L('นับเฉพาะ <strong>กลุ่มตึกสีเดียวกันที่ติดกัน ≥ 2 หลัง</strong> (นับติดแนวตั้ง/แนวนอน ไม่นับทแยง) = ตึกละ <strong>$1K</strong>! ตึกเดี่ยวที่วางแยกเดี่ยวจะยังไม่บวกราคาจนกว่าจะเชื่อมติดกัน', '仅计入 <strong>≥2 栋同色正交相连</strong> 的楼群，每栋值 <strong>$1K</strong>！孤立单栋楼不计涨幅，需连片才推高股价')}</div>
        <div class="tut-mini-box"><strong>🦈 ${L('กฎกลืนกิจการ (Takeover)', '鲨鱼吞并规则 (Takeover)')}</strong><br>${L('ห้ามวางชนกลุ่มต่างสีที่ใหญ่กว่าหรือเท่ากัน — แต่ถ้ากลุ่มเรา <strong>ใหญ่กว่าอย่างเด็ดขาด</strong> (เช่น 3 ชน 2) จะ <strong>กลืนตึกคู่แข่งหายยกกลุ่ม!</strong> ผู้ถือหุ้นฝ่ายถูกกลืนต้องจ่ายคืนธนาคารตามราคาหุ้นที่ตกลง!', '禁碰大于或等于自己的异色楼群；若己方 <strong>严格更大</strong>（如 3 吞 2），立即 <strong>移除对手整片楼群</strong>，对手股东须按股价跌幅赔款给银行！')}</div>
        <div class="tut-mini-box"><strong>⬛ ${L('ตึกดำ (6 หลัง · รุ่น 2022)', '黑楼（6 栋 · 2022 版）')}</strong><br>${L('วางเดี่ยว: ได้โบนัสเท่า <strong>ราคาหุ้นสูงสุดในตลาด</strong> และพร้อมแปลงร่างเป็นสีแรกที่มาติด! หรือวางติดสีที่มีอยู่เพื่อเปลี่ยนเป็นสีนั้นทันที (+$1K)', '孤放：按 <strong>全场最高股价</strong> 领奖金并待命变色；贴近已有颜色或后续连片则立即转为该色大楼！')}</div>
        <div class="tut-mini-box"><strong>⬜ ${L('ตึกเทา (6 หลัง · รุ่น 2022)', '灰楼（6 栋 · 2022 版）')}</strong><br>${L('วางปิดกั้นช่องบนแผนที่ถาวร (ได้ $0K) ใช้ตัดเส้นทางไม่ให้คู่แข่งต่อกลุ่มใหญ่หรือมากลืนตึกเรา!', '永久封锁格位（奖励 $0K），用来阻断对手连片扩容或防范关键地段被吞并！')}</div>
      </div>

      <div class="tut-tip-banner">
        💡 <strong>${L('เคล็ดลับมือโปร:', '进阶技巧：')}</strong>
        ${L('อย่าถือหุ้นสีที่ไม่มีตึกป้องกันจนเปราะบาง! การวาง <strong>ตึกเดี่ยวติดกลุ่มคู่แข่ง (ขนาด ≥2)</strong> ทำไม่ได้ — ต้องสร้างกลุ่มข้างๆ ให้ใหญ่พอ แล้วค่อยวาง <strong>จุดเชื่อมสะพาน</strong> ให้กลุ่มรวมใหญ่กว่าแล้วกลืนทีเดียว ทั้งได้เงินโบนัส ปันผล และตัดคู่แข่ง!', '注意别重仓孤立脆弱的股票！想发动吞并需先在旁边蓄力连片，再用关键“桥梁格”一步合体反超吞掉对手，一次性收割建楼奖、分红与重创对手！')}
      </div>
    </div>
  `;
}

function renderViticultureGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-viti">
        <div class="tut-goal-icon">🍷</div>
        <div>
          <h4>${L('เป้าหมายของเกม (Win Condition)', '游戏目标（获胜条件）')}</h4>
          <p>${L(
            'บริหารไร่องุ่นในแคว้นทัสคานี สะสมคะแนนเกียรติยศ (VP) ให้ถึง <strong>20 คะแนน</strong> เมื่อมีคนถึง 20 คะแนน ให้เล่นจนจบปีนั้น ผู้ที่มีคะแนนสูงสุดชนะ! (ถ้าเสมอตัดสินจาก เงินลีรา → ค่าไวน์รวม → ค่างุ่นรวม)',
            '经营托斯卡纳葡萄庄园，率先累积达到 <strong>20 胜利分 (VP)</strong> 时触发终局——完成当年的所有季节后，得分最高者获胜！（平分依次比较：里拉现金 → 酒窖总酒值 → 压榨盘总葡萄值）'
          )}</p>
        </div>
      </div>

      <h4 class="tut-heading">${L('🔄 วงจร 4 ฤดูใน 1 ปี', '🔄 一年四季流程')}</h4>
      <div class="tut-grid-2">
        <div class="tut-step-card">
          <div class="tut-step-badge spring">1. ${L('ฤดูใบไม้ผลิ (Spring)', '春季 (Spring)')}</div>
          <p>${L(
            'เลือกแถวตื่นนอน <strong>1–7</strong>: เลขน้อยได้เล่นก่อน • เลขมากได้โบนัสดี (เช่น แถว 2 จั่วองุ่น, แถว 4 รับเงิน, แถว 6 รับ +1 VP, <strong>แถว 7 ได้คนงานเทาชั่วคราว 1 ตัว</strong>)',
            '选择起床顺位 <strong>1–7</strong>：数字越小行动越早；数字越大奖励越丰厚（2号抽葡萄藤、4号得1里拉、6号得+1 VP、<strong>7号获临时灰工人1名</strong>）。'
          )}</p>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge summer">2. ${L('ฤดูร้อน (Summer)', '夏季 (Summer)')}</div>
          <p>${L(
            'วางคนงานลงช่อง<strong>วงรีเหลือง</strong>เพื่อ จั่วต้นองุ่น, ทัวร์รับเงิน, สร้างสิ่งก่อสร้าง, เล่นผู้มาเยือนร้อน, ปลูกองุ่น — อย่าลืมกด <strong>ผ่านฤดูนี้</strong> เพื่อเก็บคนงานบางส่วนไว้ใช้หน้าหนาว!',
            '将工人放至<strong>黄色行动格</strong>执行：抽藤、导览赚里拉、建造建筑、打夏季访客、种植葡萄藤——记得适时点击<strong>跳过本季</strong>，留工人给冬季！'
          )}</p>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge autumn">3. ${L('ฤดูใบไม้ร่วง (Autumn)', '秋季 (Autumn)')}</div>
          <p>${L(
            'ทุกคนเลือกจั่วการ์ดผู้มาเยือน <strong>1 ใบ</strong> (ฤดูร้อนหรือหนาวก็ได้) หากสร้าง<strong>กระท่อมพักรับรอง (Cottage)</strong> จะได้จั่วเพิ่มเป็น <strong>2 ใบ</strong>!',
            '每位玩家免费选择抽取 <strong>1 张访客卡</strong>（夏季或冬季任选）。若已建造<strong>农舍 (Cottage)</strong>，可共抽 <strong>2 张</strong>！'
          )}</p>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge winter">4. ${L('ฤดูหนาว (Winter) & สิ้นปี', '冬季 (Winter) 与年末')}</div>
          <p>${L(
            'ใช้คนงานที่เหลือลงช่อง<strong>วงรีน้ำเงิน</strong>เพื่อ จั่วออเดอร์, เก็บเกี่ยวองุ่น, ทำไวน์, ฝึกคนงานเพิ่ม และส่งออเดอร์รับ VP! สิ้นปีองุ่น/ไวน์ทุกชิ้นจะ<strong>บ่มอายุ +1</strong> และรับรายได้ประจำปี',
            '用剩余工人放至<strong>蓝色行动格</strong>执行：抽订单、收获葡萄、酿酒、培训工人、交付订单赢分！年末所有葡萄和酒自动<strong>陈酿 +1 级</strong>，并领取年收入。'
          )}</p>
        </div>
      </div>

      <h4 class="tut-heading">${L('🍾 สูตรทำไวน์ & ความจุห้องบ่ม', '🍾 酿酒配方与酒窖上限')}</h4>
      <div class="tut-pills-row">
        <div class="tut-mini-box">
          <strong>${L('ห้องบ่มเริ่มต้น (ฟรี)', '初始酒窖（免费）')}</strong>
          <div>${L('เก็บไวน์แดง/ขาว ได้สูงสุดค่า <strong>3</strong>', '可储藏红/白葡萄酒最高 <strong>3 级</strong>')}</div>
        </div>
        <div class="tut-mini-box">
          <strong>${L('ห้องบ่มกลาง (4 ลีรา)', '中型酒窖（4 里拉）')}</strong>
          <div>${L('เก็บได้ถึงค่า <strong>6</strong> + ผสม <strong>โรเซ่</strong> (แดง 1 + ขาว 1, รวม ≥4)', '上限 <strong>6 级</strong> + 可调配<strong>桃红酒</strong>（1红+1白，合计≥4）')}</div>
        </div>
        <div class="tut-mini-box">
          <strong>${L('ห้องบ่มใหญ่ (6 ลีรา)', '大型酒窖（6 里拉）')}</strong>
          <div>${L('เก็บได้ถึงค่า <strong>9</strong> + ผสม <strong>สปาร์กลิง</strong> (แดง 2 + ขาว 1, รวม ≥7)', '上限 <strong>9 级</strong> + 可调配<strong>起泡酒</strong>（2红+1白，合计≥7）')}</div>
        </div>
      </div>

      <div class="tut-tip-banner">
        <strong>💡 ${L('เคล็ดลับสำคัญ:', '新手核心技巧：')}</strong>
        ${L(
          '<strong>Grande Worker (คนงานตัวใหญ่)</strong> ลงทับช่องที่เต็มแล้วได้เสมอ • <strong>ช่องซ้ายสุดที่มีดาว/สัญลักษณ์</strong> จะได้รับโบนัสพิเศษฟรี (เช่น จั่วเพิ่ม, ส่วนลด, +1 VP)!',
          '<strong>大工人 (Grande)</strong> 可以无视满员叠加到任何行动格！• <strong>带星标/图标的奖励格</strong>会免费附赠额外奖励（如多抽卡、减费用、+1 VP）！'
        )}
      </div>
    </div>
  `;
}

function renderAzulGuide(ctx) {
  const AZ = ctx.CONFIG.AZUL;
  const wildChips = AZ.WILD_ORDER.map(
    (c, i) => `
      <span class="tut-wild-chip">
        <span>${L(`รอบ ${i + 1}`, `第${i + 1}轮`)}</span>
        ${miniDiamond(c, { wild: true, size: 13 })}
        <strong>${ctx.escapeHtml(AZ.COLOR_META[c]?.short || c)}</strong>
      </span>
    `
  ).join('');

  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">💠</div>
        <div>
          <h4>${L('เป้าหมายของเกม (6 รอบ)', '游戏目标（共 6 轮）')}</h4>
          <p>${L(
            'สร้างพื้นกระเบื้องรูปดาว 7 ดวงในศาลาฤดูร้อนตลอด <strong>6 รอบ</strong> ทุกคนเริ่มที่ <strong>5 คะแนน</strong> (ต่ำสุด 1) สะสมแต้มจากการวางกระเบื้องติดกันและโบนัสจบเกม!',
            '在 <strong>6 轮</strong>内拼砌夏日亭的 7 颗六芒星。所有玩家起始 <strong>5 分</strong>（最低不低于 1 分），通过连片铺设与终局巨额奖励夺冠！'
          )}</p>
        </div>
      </div>

      <h4 class="tut-heading">${L('✨ สีตัวแทน (Wild Color) ประจำ 6 รอบ', '✨ 每轮指定百搭色 (Wild Color)')}</h4>
      <div class="tut-wild-row">${wildChips}</div>

      <h4 class="tut-heading">${L('🔄 2 ช่วงหลักในทุกรอบ', '🔄 每轮两大核心阶段')}</h4>
      <div class="tut-grid-2">
        <div class="tut-step-card">
          <div class="tut-step-badge azul-draft">1. ${L('ช่วงหยิบกระเบื้อง (Draft)', '阶段 1：拿取花砖 (Draft)')}</div>
          <ul class="tut-ul">
            <li>${L('เลือก<strong>สีปกติ 1 สี</strong>จากจานหยิบหรือลานกลาง → หยิบสีนั้น<strong>ทั้งหมด</strong> + <strong>ต้องหยิบสี Wild พ่วงอีก 1 ชิ้น</strong> (ถ้ามีอยู่ในจาน/กองนั้น)', '从工厂圆盘或中央选<strong>1 种非百搭色全部拿走</strong>；若该处有本轮百搭色，<strong>必须附带拿 1 枚百搭砖</strong>。')}</li>
            <li>${L('หยิบ <strong>Wild เดี่ยว</strong>ได้เฉพาะเมื่อกองนั้นเหลือแต่สี Wild เท่านั้น (ได้แค่ 1 ชิ้น)', '仅当该盘/中央<strong>只剩百搭色</strong>时，才能单独拿 1 枚百搭砖。')}</li>
            <li>${L('คนแรกที่หยิบจากลานกลางจะได้ <strong>โทเคนผู้เล่นคนแรก (1)</strong> แต่เสียคะแนนเท่าจำนวนชิ้นที่หยิบ', '每轮首位从桌面中央拿砖者获得<strong>起始玩家标记(1)</strong>，但扣掉等同于所拿砖数的分数。')}</li>
          </ul>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge azul-place">2. ${L('ช่วงวางลงดาว (Place)', '阶段 2：铺设星星 (Place)')}</div>
          <ul class="tut-ul">
            <li>${L('ช่องเลข <strong>1–6</strong> ต้องจ่ายกระเบื้องครบตามเลขนั้น (ผสมสี Wild ได้ แต่<strong>ต้องมีสีจริงอย่างน้อย 1 ชิ้น</strong> ห้ามใช้ Wild ล้วน!)', '数字 <strong>1–6</strong> 格需支付对应数量的花砖（可混用百搭色，但<strong>至少包含 1 枚本色砖</strong>，禁止纯百搭！）。')}</li>
            <li>${L('<strong>คะแนนทันที:</strong> รับ 1 แต้ม + 1 แต้มต่อกระเบื้องที่เชื่อมติดกันต่อเนื่องในดาวดวงเดียวกัน', '<strong>即时得分：</strong>放置得 1 分 + 同颗星内与该格相连的连续花砖各 +1 分！')}</li>
            <li>${L('<strong>ผ่านรอบ:</strong> เก็บกระเบื้องไว้ที่ 4 มุมกระดานได้สูงสุด <strong>4 ชิ้น</strong> (ส่วนเกิน -1 ต่อชิ้น • รอบ 6 ทิ้งหมด -1 ต่อชิ้น)', '<strong>结束本轮：</strong>第 1–5 轮可在四角保留最多 <strong>4 枚</strong>（超出每枚 -1 分；第 6 轮剩余全弃每枚 -1 分）。')}</li>
          </ul>
        </div>
      </div>

      <h4 class="tut-heading">${L('🏛️ โบนัสระหว่างเกม & โบนัสจบเกม', '🏛️ 局中奖励与终局高分奖励')}</h4>
      <div class="tut-pills-row">
        <div class="tut-mini-box">
          <strong>${L('ล้อมจุดพิเศษ (หยิบฟรีทันที)', '包围建筑（立即免费选砖）')}</strong>
          <div>${L('เสา (4 ช่อง) = <strong>+1 ชิ้น</strong> • รูปปั้น (4 ช่อง) = <strong>+2 ชิ้น</strong> • หน้าต่าง (2 ช่อง) = <strong>+3 ชิ้น</strong>', '立柱(4格)=<strong>+1 枚</strong> • 雕像(4格)=<strong>+2 枚</strong> • 窗户(2格)=<strong>+3 枚</strong>')}</div>
        </div>
        <div class="tut-mini-box">
          <strong>${L('ดาวครบ 6 ช่อง (จบเกม)', '拼满整颗星（终局加分）')}</strong>
          <div>${L('กลาง +12 • แดง +14 • น้ำเงิน +15 • เหลือง +16 • ส้ม +17 • เขียว +18 • ม่วง +20', '中央+12 • 红+14 • 蓝+15 • 黄+16 • 橙+17 • 绿+18 • 紫+20')}</div>
        </div>
        <div class="tut-mini-box">
          <strong>${L('ครบทุกเลขทั้ง 7 ดาว (จบเกม)', '七星同数字全满（终局加分）')}</strong>
          <div>${L('เลข 1 ครบ <strong>+4</strong> • เลข 2 ครบ <strong>+8</strong> • เลข 3 ครบ <strong>+12</strong> • เลข 4 ครบ <strong>+16</strong>', '全1格 <strong>+4</strong> • 全2格 <strong>+8</strong> • 全3格 <strong>+12</strong> • 全4格 <strong>+16</strong>')}</div>
        </div>
      </div>
    </div>
  `;
}

function renderLoveLetterGuide(ctx) {
  const cards = ctx.CONFIG.LOVELETTER?.CARDS || [];
  const targets = ctx.CONFIG.LOVELETTER?.TARGET_TOKENS || { 2: 6, 3: 5, 4: 4, 5: 3, 6: 3 };

  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-ll">
        <div class="tut-goal-icon">💌</div>
        <div>
          <h4>${L('เป้าหมายของเกม (เลือกสั้น/ยาว/คลาสสิกได้!)', '游戏目标（可选短局 / 长局 / 经典规则！）')}</h4>
          <p>${L(
            `<strong>⚡ เกมสั้น = 5 แต้มชนะ</strong> • <strong>👑 เกมยาว = 8 แต้มชนะ</strong> (ทายทหารยามถูกได้ทันที <strong>+1 แต้ม</strong>, เล่นจน<strong>ปล่อยหมดกอง</strong>แล้วชนะเทียบแต้มรับ <strong>+2 แต้ม</strong>, สายลับ 0 รอดคนเดียว <strong>+1 แต้ม</strong>) หรือเลือก <strong>📜 คลาสสิก</strong> (2 คน=${targets[2]} • 3 คน=${targets[3]} • 4 คน=${targets[4]} • 5–6 คน=${targets[5]} ตรา)`,
            `<strong>⚡ 快速局 = 5 分获胜</strong> • <strong>👑 长局 = 8 分获胜</strong>（侍卫猜中立得 <strong>+1 分</strong>，打到<strong>牌库抽空比点获胜 +2 分</strong>，唯一存活且打出间谍 <strong>+1 分</strong>）；或选择 <strong>📜 经典规则</strong>（2人=${targets[2]} / 3人=${targets[3]} / 4人=${targets[4]} / 5–6人=${targets[5]} 印章）`
          )}</p>
        </div>
      </div>

      <div class="tut-grid-2">
        <div class="tut-step-card">
          <div class="tut-step-badge ll-turn">1. ${L('จั่ว 1 — ลง 1 — ใช้เอฟเฟกต์', '抽 1 张 — 打 1 张 — 结算效果')}</div>
          <p>${L(
            'เริ่มรอบทุกคนมีไพ่ลับ 1 ใบ (สุ่มคว่ำทิ้ง 1 ใบ; เล่น 2 คนหงายทิ้งเพิ่มอีก 3 ใบ) ถึงตาคุณจั่วเพิ่มเป็น 2 ใบ แล้วแตะเลือก 1 ใบลงพร้อมเลือกเป้าหมายบนโต๊ะ',
            '每轮每人发 1 张暗牌（另暗扣 1 张移除；2 人局再明置移除 3 张）。轮到你时摸 1 张变成 2 张，打出 1 张并选择桌面目标结算效果。'
          )}</p>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge ll-win">2. ${L('ชนะรอบ & โบนัสสายลับ (0)', '赢得本轮与间谍(0)奖励')}</div>
          <p>${L(
            'เหลือรอดเป็นคนสุดท้าย <em>หรือ</em> แต้มสูงสุดเมื่อกองจั่วหมด รับ <strong>+1 ตราประทับ</strong> (เสมอเทียบผลรวมไพ่ทิ้ง) • หากคุณเป็น<strong>ผู้รอดเพียงคนเดียว</strong>ที่เคยลงสายลับ (0) รับเพิ่ม <strong>+1 ตรา</strong>!',
            '成为最后存活者<em>或</em>牌库抽空时手牌点数最高，得 <strong>+1 印章</strong>（平点比弃牌点数总和）。若本轮结束你是<strong>唯一打出过间谍(0)的存活者</strong>，额外 <strong>+1 印章</strong>！'
          )}</p>
        </div>
      </div>

      <h4 class="tut-heading">${L('🃏 ตารางความสามารถการ์ดทั้ง 10 แบบ (รวม 21 ใบ)', '🃏 全 10 种角色卡牌图鉴（共 21 张）')}</h4>
      <div class="tut-ll-card-grid">
        ${cards
          .map(
            (c) => `
          <div class="tut-ll-card-item">
            <img src="${c.art}" alt="${ctx.escapeHtml(c.name)}" />
            <div>
              <div class="tut-ll-card-head">
                <strong>${c.value}. ${ctx.escapeHtml(c.name)}</strong>
                <span class="tut-count-tag">×${c.count}</span>
              </div>
              <div class="tut-ll-card-desc">${ctx.escapeHtml(c.desc)}</div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

// ============================================================
// TAB 2: WORKED GAMEPLAY EXAMPLES (TH & ZH FOR ALL 3 GAMES)
// ============================================================
function renderExamplesTab(gameType, ctx) {
  if (gameType === 'azul') return renderAzulExamples(ctx);
  if (gameType === 'loveletter') return renderLoveLetterExamples(ctx);
  if (gameType === 'manila') return renderManilaExamples();
  if (gameType === 'shark') return renderSharkExamples();
  if (gameType === 'architects') return renderArchitectsExamples();
  if (gameType === 'seasalt') return renderSeaSaltExamples();
  if (gameType === 'ttr') return renderTtrExamples();
  if (gameType === 'splendor') return renderSplendorExamples();
  if (gameType === 'scout') return renderScoutExamples();
  if (gameType === 'sixnimmt') return renderSixNimmtExamples();
  if (gameType === 'stockpile') return renderStockpileExamples();
  if (gameType === 'acquire') return renderAcquireExamples();
  if (gameType === 'chinatown') return renderChinatownExamples();
  if (gameType === 'bohnanza') return renderBohnanzaExamples();
  return renderViticultureExamples();
}

function renderStockpileExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">${L('3 สถานการณ์คำนวณจริงใน Stockpile:', '《股票内幕》3 个实战计算示例：')}</div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">💥 ${L('ตัวอย่าง 1: หุ้นแตกพาร์ (SPLIT!) ทำกำไรทะลุฟ้า', '示例 1：拆股 (SPLIT!) 翻倍暴利')}</span></div>
        <p>${L('คุณถือ BlueChip <strong>3 หุ้น</strong> ราคาอยู่ที่ <strong>$8k</strong> (มูลค่า $24k) ข่าวลับบอกว่า BlueChip <strong>+3</strong> → ตอนเปิดข่าว 8+3 = 11 (>10)! หุ้นของคุณเบิ้ลเป็น <strong>6 หุ้น</strong> และราคาตั้งต้นที่ <strong>$6k</strong> → มูลค่ากลายเป็น <strong>$36k (+$12k ทันที!)</strong> แถมได้ลุ้นโบนัสผู้ถือหุ้นใหญ่ +$10k อีกด้วย', '持有 3 股 BlueChip（现价 $8k = $24k），内幕得知 <strong>+3</strong>！结算 8+3=11(>10) 触发拆股：变成 <strong>6 股 × $6k = $36k</strong>，净赚 $12k！')} </p>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">💀 ${L('ตัวอย่าง 2: หนีหุ้นล้มละลายก่อนเปิดข่าว', '示例 2：破产前果断清仓止损')}</span></div>
        <p>${L('Crimson Oil ราคา <strong>$3k</strong> คุณถือ 4 หุ้น (มูลค่า $12k) ข่าวลับของคุณคือ <strong>-3</strong> → ถ้ารอเปิดข่าว 3-3 = 0 (&lt;1) หุ้นทั้ง 4 ใบจะหายวับเหลือ <strong>$0!</strong> ดังนั้นช่วง Selling ต้อง<strong>ขายทิ้งทั้ง 4 ใบรับ $12k</strong> ทันที!', 'Crimson Oil 现价 $3k（持有 4 股 = $12k），秘密得知 <strong>-3</strong>！若不卖将跌破 1 清零！果断在出售阶段全卖保住 $12k。')} </p>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge summer">🔨 ${L('ตัวอย่าง 3: ประมูลกอง + กับดักค่าธรรมเนียม', '示例 3：竞拍陷阱与估值')}</span></div>
        <p>${L('กอง 1 มีหุ้น Royal ($6k, ข่าว +2 = $8k) + การ์ดคว่ำที่คุณวางไว้เองเป็นค่าธรรมเนียม -$2k → มูลค่าจริงสำหรับคุณคือ $8k - $2k = <strong>$6k</strong> หากคู่แข่งไล่ราคาไปถึง $7k ให้ปล่อยไปเลยแล้วไปช้อนกองอื่นราคาถูก!', '股堆 1 明置 Royal（预期 $8k），暗置是你自己放的手续费 -$2k，真实价值仅 $6k。对手出到 $7k 就果断放手坑他！')} </p>
      </div>
    </div>
  `;
}

function renderAcquireExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">${L('3 สถานการณ์คำนวณจริงใน Acquire:', '《并购大亨》3 个经典并购计算：')}</div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">⚔️ ${L('ตัวอย่าง 1: โบนัสเสมออันดับ 1 (ปัดขึ้นหลัก $100)', '示例 1：并列大股东奖金（向上取整）')}</span></div>
        <p>${L('Sackson (Tier 1) มี 4 ช่อง ราคา <strong>$400</strong> → ใหญ่ $4,000 + รอง $2,000 = <strong>$6,000</strong> หากมี 3 คนถือเท่ากันเป็นอันดับ 1 → 6,000 ÷ 3 = คนละ <strong>$2,000</strong> • แต่ถ้าสมมุติราคา $500 ($7,500) หาร 2 = $3,750 จะปัดขึ้นเป็นคนละ <strong>$3,800!</strong>', 'Sackson 4 格 ($400)，总奖金 $6,000，3 人并列第一各得 $2,000；若 $500（总 $7,500）2 人平分 $3,750，向上取整各得 <strong>$3,800</strong>！')} </p>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge summer">🔄 ${L('ตัวอย่าง 2: เลือกระหว่างขาย vs แลก 2:1', '示例 2：卖出 vs 2:1 换股决策')}</span></div>
        <p>${L('Worldwide ราคาถูกกลืน <strong>$300</strong> (ขาย 2 หุ้นได้ $600) แต่เครือใหญ่ที่รอดคือ Tower (Tier 3) ที่จะโตเป็นราคา <strong>$800</strong> → การ<strong>แลก 2:1</strong> เสีย 2 หุ้น Worldwide ($600) ได้ 1 หุ้น Tower ($800) <strong>กำไรทันที +$200 ต่อคู่!</strong>', '被并的 Worldwide 值 $300（2 股=$600），而存活的 Tower 值 $800，此时 <strong>2:1 换股</strong>净赚 +$200/对！')} </p>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">🛡️ ${L('ตัวอย่าง 3: เครือปลอดภัย 11 ช่อง & Dead Tile', '示例 3：安全连锁与死地判定')}</span></div>
        <p>${L('เมื่อ Tower และ American ต่างใหญ่ถึง <strong>11 ช่อง</strong> แผ่นที่เชื่อมระหว่าง 2 เครือนี้จะกลายเป็น <strong>Dead Tile</strong> ทันที — ห้ามวางเด็ดขาด และระบบจะทิ้งจั่วใหม่ให้อัตโนมัติ!', '一旦两家连锁均达到 ≥11 格，任何同时相邻它们的地块立即沦为死地，系统会自动替换重抽！')} </p>
      </div>
    </div>
  `;
}

function renderChinatownExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">${L('2 การคำนวณมูลค่าดีลใน Chinatown:', '《唐人街》2 个谈判估值实战示例：')}</div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">🤝 ${L('ตัวอย่าง 1: ซื้อที่ดินแปลงเดียวปิดเชนรับเพิ่ม +$40k/ปี', '示例 1：买下关键格凑满 4 连店铺')}</span></div>
        <p>${L('คุณมีร้านดอกไม้ (เต็ม 4) ติดกัน 3 แปลง (รายได้ <strong>$40k/ปี</strong>) เพื่อนถือแปลงว่างติดกันอยู่ ถ้าได้แปลงนั้นมาเปิดร้านที่ 4 จะได้ <strong>$80k/ปี</strong> (+$40k/ปี) • ถ้าตอนนี้อยู่<strong>ปีที่ 3</strong> (เหลือ 4 ปี: ปี 3, 4, 5, 6) รายได้ส่วนเพิ่มรวมคือ <strong>$160k!</strong> เสนอซื้อที่ดินด้วยเงิน <strong>$60k–$80k</strong> คุ้มสุดๆ ทั้งสองฝ่าย!', '已有 3 格花店（$40k/年），再凑 1 格即满 4 格（$80k/年，年增 $40k）。第 3 年还剩 4 年收租 = <strong>总增值 $160k</strong>！花 $60k–$80k 买下绝对血赚！')} </p>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">🚫 ${L('ตัวอย่าง 2: ข้ามถนนไม่นับติดกัน!', '示例 2：隔街不算相邻！')}</span></div>
        <p>${L('ติ่มซำแปลง #15 (อยู่เขต 1) กับติ่มซำแปลง #16 (อยู่เขต 2) แม้จะอยู่ใกล้กันบนจอ แต่มีถนนคั่น → ระบบแยกคิดเป็น 1+1 = <strong>$10k + $10k = $20k</strong> (ไม่ใช่ $40k!) เช็กหมายเลขเขตให้ดีก่อนตกลงดีล!', '1 区的 #15 与 2 区的 #16 被街道隔开，只能算各自 1 格（共 $20k），谈判前务必确认属同一街区！')} </p>
      </div>
    </div>
  `;
}

function renderBohnanzaExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">${L('3 จังหวะสำคัญใน Bohnanza:', '《种豆得豆》3 个核心策略示例：')}</div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">🛡️ ${L('ตัวอย่าง 1: กฎคุ้มครองต้นถั่ว (Bean Protection)', '示例 1：豆田保护规则实战')}</span></div>
        <p>${L('แปลง 1 มีถั่วฟ้า <strong>4 ต้น</strong> (กำลังได้ 1🪙) • แปลง 2 มีถั่วสวน <strong>1 ต้น</strong> — คุณ<strong>ไม่สามารถ</strong>เก็บเกี่ยวแปลง 2 ทิ้งเพื่อเอาพื้นที่ได้ เพราะยังมีแปลง 1 ที่มี ≥2 ต้น! ต้องเก็บเกี่ยวแปลง 1 (+1🪙) ก่อนครับ!', '田 1 有 4 株蓝豆（≥2），田 2 有 1 株花园豆。此时<strong>禁止</strong>铲掉田 2，只能先收割田 1 领 1 金币！')} </p>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge summer">🎁 ${L('ตัวอย่าง 2: ให้ฟรีเพื่อเคลียร์ไพ่ขวางมือ', '示例 2：白送杂豆变相“理牌”')}</span></div>
        <p>${L('ในมือเรียง <code>[ถั่วเขียว, ถั่วฟ้า, ถั่วสวน, ถั่วสวน]</code> แต่แปลงคุณปลูกแดงกับเหลืองอยู่ — ตอนตาเพื่อนเปิดตลาด ลอง<strong>เสนอแจกถั่วเขียว+ถั่วฟ้าให้เพื่อนฟรีๆ</strong> เพื่อดึงถั่วสวน 2 ใบมาอยู่หน้าสุดตาหน้า!', '手牌顺序为 [绿, 蓝, 花园, 花园]，趁对手回合把前两张杂豆白送掉，下回合立刻连种两张高价花园豆！')} </p>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">🌻 ${L('ตัวอย่าง 3: ถั่วสวน (Garden Bean) มีแค่ 6 ใบแต่แรงมาก!', '示例 3：稀有花园豆高回报')}</span></div>
        <p>${L('ถั่วสวนเก็บแค่ <strong>2 ต้น ได้ถึง 2🪙</strong> และ <strong>3 ต้น ได้ถึง 3🪙</strong> (คุ้มที่สุดในเกมเมื่อเทียบต่อใบ!) อย่าเผลอเก็บตอนมีต้นเดียวเด็ดขาด', '花园豆仅 6 张，2 株=2 金币、3 株=3 金币，单位收益全游戏最高！')} </p>
      </div>
    </div>
  `;
}

function renderSixNimmtExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">${L('2 จังหวะหักเหลี่ยมใน 6 Nimmt!:', '《谁是牛头王》2 个关键博弈情景：')}</div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">⚡ ${L('ตัวอย่าง 1: เล่นเลขต่ำกว่าทุกแถวเพื่อชิงกินแถว 1 หัววัว!', '示例 1：主动小牌收走仅 1 牛头的安全行！')}</span></div>
        <p>${L('แถว 1–4 ใกล้เต็มหมดแล้วมีแถวหนึ่งมีแค่ 1 หัววัว เล่นเลข 2 เพื่อบังคับตัวเองกินแถวเล็กแค่ 1 หัว แทนที่จะโดนยัดใบที่ 6 เสีย 12 หัว!', '见桌面将满行，故意出最小牌主动吃 1 个牛头并洗掉危险长行，躲过吃 12 头牛惨剧！')}</p>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">🐂 ${L('ตัวอย่าง 2: ระวังไพ่เลข 55 (7 หัววัว!)', '示例 2：警惕王牌 55（7 个牛头！）')}</span></div>
        <p>${L('เลข 55 มีถึง 7 หัววัว และเลขเบิ้ล 11, 22, 33... มี 5 หัววัว อย่าให้ใบใหญ่พวกนี้ตกค้างอยู่ในแถวยาวเด็ดขาด!', '数字 55 独占 7 头牛，双数 11/22/33... 有 5 头牛，千万避开含有它们的 5 张满行！')}</p>
      </div>
    </div>
  `;
}

function renderScoutExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">${L('2 เทคนิคเด่นใน SCOUT:', '《SCOUT》2 个核心技巧：')}</div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">💥 ${L('ตัวอย่าง 1: เลขซ้ำ (Set) ชนะเลขเรียง (Run) ที่จำนวนเท่ากัน', '示例 1：同张数下豹子压过顺子')}</span></div>
        <p>${L('บนโต๊ะมีเรียง 3 ใบ (7-8-9) คุณสามารถลงตองเล็กอย่าง 2-2-2 ทับชนะได้เลยเพราะ <strong>เลขซ้ำชนะเลขเรียงเสมอ!</strong>', '桌面为顺子 7-8-9 时，直接打出 2-2-2 豹子即可压过！')}</p>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">⚡ ${L('ตัวอย่าง 2: Scout เชื่อมกลางมือแล้ว Show!', '示例 2：Scout 衔接两段并反手 Show！')}</span></div>
        <p>${L('ในมือมี 5 และ 7 ห่างกันอยู่ ดูดเลข 6 จากโต๊ะมาเสียบคั่นกลางกลายเป็น 5-6-7 แล้วเปิด Scout & Show กินโต๊ะกลับทันที!', '手里 5 与 7 中间隔开时，Scout 台面边缘的 6 插在中间凑成 5-6-7 立刻反打！')}</p>
      </div>
    </div>
  `;
}

function renderSplendorExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">${L('2 เทคนิคเด่นใน Splendor:', '《璀璨宝石》2 大核心进阶技巧：')}</div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">📉 ${L('ตัวอย่าง 1: ส่วนลดถาวรซ้อนกันซื้อระดับ 3 ฟรี!', '示例 1：永久折扣滚雪球白嫖 3 级卡')}</span></div>
        <p>${L('มีโบนัสสีฟ้า 4 + เขียว 3 ทำให้การ์ดระดับ 2/3 ราคาถูกลงมหาศาล จ่ายจริงเพียงไม่กี่เม็ดก็คว้า +4 หรือ +5 VP ได้!', '积累永久颜色减免后，后期高分大卡只需寥寥数颗宝石即可拿下！')}</p>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">🔒 ${L('ตัวอย่าง 2: จองตัดหน้า + คว้าทอง Wild', '示例 2：关键预留防截胡+拿黄金')}</span></div>
        <p>${L('เห็นคู่แข่งเก็บสีตรงการ์ด 4–5 VP ที่โต๊ะ รีบกด 🔒 จองไว้เองพร้อมรับ ⭐ ทอง 1 เม็ด!', '发现对手即将买下桌面高分卡，立刻点 🔒 预留卡位顺带拿 ⭐ 黄金！')}</p>
      </div>
    </div>
  `;
}

function renderTtrExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">${L('2 เทคนิคสำคัญใน Ticket to Ride:', '《车票之旅》2 个核心技巧：')}</div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">🔥 ${L('ตัวอย่าง 1: รีบสร้างเส้นทางยาว 5–6 คัน (10 / 15 แต้ม)', '示例 1：抢建 5–6 节长线（10 / 15 分）')}</span></div>
        <p>${L('เส้นทางยาว 6 คันได้ถึง 15 VP (เฉลี่ย 2.5 แต้ม/คัน) แถมช่วยดึงความยาว Longest Path ขึ้นนำด้วย!', '6 节线路值 15 分（每节 2.5 分！），且能大幅拉开最长连续铁路优势。')}</p>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">🚂 ${L('ตัวอย่าง 2: กฎล้างตลาดหัวจักร 3 ใบ', '示例 2：3 张明牌机车洗牌规则')}</span></div>
        <p>${L('เมื่อบนตลาดมีหัวจักร 🚂 หงายครบ 3 ใบ ระบบจะล้างทั้ง 5 ใบแล้วเปิดใหม่ให้อัตโนมัติ!', '每当桌面同时出现 3 张明牌机车 🚂，系统自动弃掉全部 5 张重发！')}</p>
      </div>
    </div>
  `;
}

function renderSeaSaltExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">${L('3 จังหวะสำคัญใน Sea Salt & Paper (+ Extra Salt):', '掌握《海盐与纸牌》的 3 个关键实战时机：')}</div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">⛵ ${L('ตัวอย่าง 1: คอมโบเรือ + เรือ เล่นต่อเนื่อง', '示例 1：双船连动爆发')}</span></div>
        <p>${L('ลงคู่เรือใบ (Boat + Boat) เพื่อจอง 1 แต้ม + ได้สิทธิ์เล่นเพิ่มอีก 1 เทิร์นทันที ทำให้เร่งถึง 7 แต้มไวกว่าคู่แข่ง!', '打出帆船对子锁定 1 分并立刻多行动一回合，加速冲到 7 分叫停！')}</p>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">🌟 ${L('ตัวอย่าง 2: ปลาดาว (★) เปลี่ยนคู่เป็น 3 แต้ม', '示例 2：海星 (★) 升级 3 分 Trio')}</span></div>
        <p>${L('หากคู่ปูไม่มีไพ่ดีในกองทิ้ง หรือกลัวจั่วไม่คุ้ม แนบ <strong>ปลาดาว</strong> ลงพร้อมคู่ใดก็ได้เพื่อรับ <strong>3 แต้ม</strong> ทันที (แต่เอฟเฟกต์คู่จะไม่ทำงาน)', '若弃牌堆没有好牌可翻找，直接用<strong>海星</strong>配任意对子变成 <strong>3 分 Trio</strong>（取消原对子效果）。')}</p>
      </div>
    </div>
  `;
}

function renderArchitectsExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">${L(
        '3 ตัวอย่างจังหวะสำคัญที่จะช่วยให้เล่น Architects of the West Kingdom ได้อย่างเฉียบคมตั้งแต่ตาแรก:',
        '通过 3 个实战情景，迅速掌握西国建筑师从堆叠爆发、黑市重置陷阱到造大教堂的核心技巧：'
      )}</div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">🪵 ${L('ตัวอย่าง 1: สะสมคนงานซ้อนทับ แล้วเรียกกลับคืนคลัง', '示例 1：堆叠爆发后适时召回')}</span></div>
        <div class="tut-example-flow">
          <div class="tut-ex-node"><div class="tut-ex-title">1️⃣ ${L('วางต่อเนื่อง 3 ตา', '连续 3 次入驻')}</div><p>${L('ลงป่าไม้ครั้งที่ 1 ได้ 1 ไม้ → ครั้งที่ 2 ได้ 2 ไม้ → ครั้งที่ 3 ได้ <strong>3 ไม้</strong> (รวม 6 ไม้ใน 3 ตา!)', '第 1 次森林拿 1 木 → 第 2 次拿 2 木 → 第 3 次拿 <strong>3 木</strong>（3 回合共收 6 木！）')}</p></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">2️⃣ ${L('ก่อนโดนคู่แข่งจับ', '防被对手抓捕')}</div><p>${L('เมื่อมีคนงานกองใหญ่ 3–4 ตัว ล่อตาล่อใจคู่แข่ง ให้ชิงดึงกลับเองหรือใช้จนคุ้มก่อน', '场上聚拢 3–4 名工人时极易被对手盯上抓走赚银币，记得主动召回或转线！')}</p></div>
        </div>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">🌑 ${L('ตัวอย่าง 2: ระวัง Black Market Reset ยัดหนี้!', '示例 2：小心黑市重置吃债务！')}</span></div>
        <div class="tut-example-flow">
          <div class="tut-ex-node"><div class="tut-ex-title">1️⃣ ${L('เช็กคุกและตลาดมืด', '关注监狱与黑市')}</div><p>${L('ถ้าตลาดมืดมีคนลงแล้ว 2 ช่อง (2/3) และคุณมีคนงานอยู่ในคุก 3 ตัว — <strong>ระวัง!</strong>', '当黑市已占 2 格 (2/3) 且你狱中有 3 名工人时——<strong>危险！</strong>')}</p></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">2️⃣ ${L('ลงป้อมยามปล่อยตัวฟรี', '卫兵所免费自救')}</div><p>${L('รีบลง <em>ป้อมยาม</em> เพื่อปล่อยคนงานทั้งหมดออกจากคุกฟรี ก่อนคนอื่นจะรีเซ็ตตลาดมืด!', '抢先去<em>卫兵所</em>免费放回全部己方工人，避免被扣美德和塞债务 (-2 分)！')}</p></div>
        </div>
      </div>
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge autumn">⛪ ${L('ตัวอย่าง 3: เตรียมทักษะลูกมือก่อนเข้าหอสมาคม', '示例 3：先配技能学徒再进大厅')}</span></div>
        <div class="tut-example-flow">
          <div class="tut-ex-node"><div class="tut-ex-title">1️⃣ ${L('เช็กไอคอนบนการ์ด', '核对建筑技能需求')}</div><p>${L('การ์ดในมือขึ้นป้าย <span class="tut-pill-green">✓ สร้างได้แล้ว</span> เมื่อทักษะลูกมือ (🪚/⛏️/🧱) และทรัพยากรครบ', '当学徒技能与资源齐备时，手牌会自动亮起绿色「可建造 ✓」标记！')}</p></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">2️⃣ ${L('เลือกสร้าง หรือ มหาวิหาร', '建造或捐建大教堂')}</div><p>${L('คนงานที่หอสมาคมอยู่ถาวรจนจบเกม จึงควรเก็บให้ได้แต้มคุ้มทุกตัว (7–20 VP)!', '派驻大厅的工人永久不回，务必确保每次建造或冲刺大教堂都收获满满！')}</p></div>
        </div>
      </div>
    </div>
  `;
}

function renderManilaExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">${L(
        '3 ตัวอย่างสถานการณ์จริงที่จะช่วยให้เข้าใจทั้งการประมูล-จำนอง การคำนวณเข้าท่า และการใช้ช่องพิเศษใน Manila:',
        '通过 3 个实战情景，快速掌握马尼拉的竞拍抵押、进港分红与特殊版图配合：'
      )}</div>

      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">👑 ${L('ตัวอย่าง 1: เจ้าท่าจัดเรือ & แบ่งเงินรางวัลบนเรือ', '示例 1：港务长布船与船员分红')}</span></div>
        <div class="tut-example-flow">
          <div class="tut-ex-node"><div class="tut-ex-title">1️⃣ ${L('ตั้งจุดเริ่มรวม 9', '分配起点合计为 9')}</div><p>${L('คุณถือหุ้น <strong>หยก 2 ใบ</strong> → ประมูลชนะเลือก หยก, ผ้าไหม, โสม วางที่ <strong>5 / 3 / 1</strong> (5+3+1=9)', '你手握 <strong>2 张玉石股</strong> → 胜拍后选玉石、丝绸、人参并设起点 <strong>5 / 3 / 1</strong>')}</p><div class="tut-ex-visual"><span class="tut-pill-gold">${L('หยก ช่อง 5', '玉石 5 格')}</span></div></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">2️⃣ ${L('ทอย 3 รอบถึง 14+', '3 次掷骰抵 14+')}</div><p>${L('หยกเดินถึงช่อง 15 เข้าท่าสำเร็จ! บนเรือมีลูกน้อง 3 ตัว (ของคุณ 2 + คู่แข่ง 1)', '玉石走至 15 格进港！船上有 3 名船员（你 2 名 + 对手 1 名）')}</p><div class="tut-ex-visual"><span class="tut-pill-green">${L('รางวัล 36 ÷ 3', '奖金 36 ÷ 3')}</span></div></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">3️⃣ ${L('รับทรัพย์ + หุ้นพุ่ง', '领钱 + 股票涨价')}</div><p>${L('ได้คนละ 12 → คุณได้ <strong>+24 เปโซ</strong> และตลาดมืดหยกขยับ <code>0 → 5</code> (หุ้นคุณขึ้นราคาทั้ง 2 ใบ!)', '每人分 12 → 你得 <strong>+24 比索</strong>，且玉石黑市升至 <code>5</code>（手中 2 股同涨！）')}</p><div class="tut-ex-visual"><span class="tut-pill-vp">${L('+24 เปโซ & หุ้นขึ้น', '+24 比索且涨股')}</span></div></div>
        </div>
      </div>

      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge summer">💳 ${L('ตัวอย่าง 2: จำนองหุ้นหมุนเงิน & ระวังเงินสดประมูล', '示例 2：股票抵押周转与竞拍现金上限')}</span></div>
        <div class="tut-example-flow">
          <div class="tut-ex-node"><div class="tut-ex-title">1️⃣ ${L('เหลือ 5 เปโซ สู้ต่อไม่ได้', '仅剩 5 比索无法加价')}</div><p>${L('การประมูลเจ้าท่าจำกัดไม่เกิน <strong>เงินสดในมือ</strong> คุณมี 5 เปโซ จึงใส่ราคาได้สูงสุด 5', '竞拍港务长上限为 <strong>现有现金</strong>，手上只有 5 比索时最多出价 5')}</p><div class="tut-ex-visual"><span class="tut-pill-gold">${L('เงินสด 5', '现金 5')}</span></div></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">2️⃣ ${L('จำนองหุ้น +12/ใบ', '抵押 1 张股票 +12')}</div><p>${L('กดจำนองหุ้นโสม 1 ใบ → ได้เงินสดเพิ่ม <strong>+12 เปโซ</strong> รวมเป็น <strong>17 เปโซ</strong> ทันที!', '点击抵押 1 张人参股 → 立即套现 <strong>+12 比索</strong>，总现金变为 <strong>17 比索</strong>！')}</p><div class="tut-ex-visual"><span class="tut-pill-green">${L('มีทุน 17 เปโซ', '现金 17 比索')}</span></div></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">3️⃣ ${L('อย่าลืมไถ่ถอนก่อนจบ', '记得赎回避免罚金')}</div><p>${L('ถ้าไถ่ถอนจ่าย -15 จบเรื่อง, แต่ถ้าปล่อยค้างจนจบเกมจะโดนหัก <strong>−15 เปโซ</strong> ทันที!', '花 15 赎回可免罚金；若未赎回至终局将直接扣除 <strong>−15 比索</strong>！')}</p><div class="tut-ex-visual"><span class="tut-pill-vp">${L('ไถ่ -15 / ค้าง -15', '赎回 -15 / 罚金 -15')}</span></div></div>
        </div>
      </div>

      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">🏴‍☠️ ${L('ตัวอย่าง 3: ประกันภัยปะทะโจรสลัด & อู่ซ่อม', '示例 3：保险公司、海盗与修船厂博弈')}</span></div>
        <div class="tut-example-flow">
          <div class="tut-ex-node"><div class="tut-ex-title">1️⃣ ${L('ประกันภัยรับ +10 ฟรี', '保险立领 +10 比索')}</div><p>${L('A ลง <strong>ประกันภัย</strong> ได้ +10 ทันที (หวังให้เรือเข้าท่าหมด 3 ลำเพื่อไม่ต้องจ่ายอู่ซ่อม)', 'A 占领 <strong>保险公司</strong> 立得 +10（赌 3 艘船全进港，免赔修船厂）')}</p><div class="tut-ex-visual"><span class="tut-pill-gold">${L('A รับ +10', 'A 立得 +10')}</span></div></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">2️⃣ ${L('โจรสลัดดักช่อง 13!', '海盗 13 格截船！')}</div><p>${L('ทอย 3 เรือผ้าไหมหยุด <strong>ช่อง 13</strong> → โจรสลัด B ปล้นรับ 30 เต็มลำ แล้วจับส่งเข้า <strong>อู่ซ่อม</strong>!', '第 3 掷丝绸停在 <strong>13 格</strong> → 海盗 B 独吞 30 并把船打入 <strong>修船厂</strong>！')}</p><div class="tut-ex-visual"><span class="tut-pill-green">${L('B ปล้น +30', 'B 掠夺 +30')}</span></div></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">3️⃣ ${L('ประกันจ่ายอู่ซ่อม A เสียเงิน!', '保险赔付修船厂！')}</div><p>${L('เรือเข้าอู่ซ่อม 1 ลำ → คนวางอู่ซ่อม A ได้ <strong>+6</strong> แต่ <strong>A เจ้าของประกันต้องจ่ายเอง!</strong>', '1 艘船进厂 → 修船厂占格者领 <strong>+6</strong>，且由 <strong>保险玩家 A 自掏腰包赔付！</strong>')}</p><div class="tut-ex-visual"><span class="tut-pill-vp">${L('หักจากประกัน -6', '保险赔付 -6')}</span></div></div>
        </div>
      </div>
    </div>
  `;
}

function renderSharkExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">${L(
        '3 ตัวอย่างสถานการณ์จริงที่จะช่วยให้เห็นภาพตั้งแต่ทุน $0K เทิร์นแรก การรับปันผล และจังหวะฉลามกลืนกิจการ:',
        '通过 3 个实战情景，清晰了解从 $0K 起步、连片分红到鲨鱼吞并的关键节奏：'
      )}</div>

      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">💵 ${L('ตัวอย่าง 1: จากเงิน $0K กระดานว่าง สู่เปิดตลาดตึกแรก & ช้อนหุ้น!', '示例 1：从 $0K 空盘开局到建首楼开盘并买入！')}</span></div>
        <div class="tut-example-flow">
          <div class="tut-ex-node"><div class="tut-ex-title">1️⃣ ${L('เปิดเกม $0K + กระดานว่าง 0 ตึก', '开局 $0K + 棋盘 0 栋')}</div><p>${L('คุณเลือกหุ้นฟรี <strong>น้ำเงิน 1 ใบ</strong> ตอนนี้ยังไม่มีตึกเปิด (ราคา <strong>$0K</strong>) จึงยังซื้อขายไม่ได้ ต้องกดทอยเต๋า!', '你挑选了 <strong>1 股蓝色免费股</strong>；此时尚无大楼开盘（<strong>$0K</strong> 暂不可买股），直接掷骰建楼！')}</p><div class="tut-ex-visual"><span class="tut-pill-gold">${L('ทุน $0K · น้ำเงิน×1', '现金 $0K · 蓝×1')}</span></div></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">2️⃣ ${L('ทอยน้ำเงินวางตึกแรกของบริษัท', '掷出蓝色建出首栋大楼')}</div><p>${L('วางน้ำเงินตึกแรกบนช่องว่าง → บริษัทน้ำเงิน <strong>เปิดตลาดที่ $1K</strong> ทันที (<code>$0K → $1K</code>)!', '将首栋蓝楼放在空格 → 蔚蓝公司立即以 <strong>$1K 正式开盘</strong>（<code>$0K → $1K</code>）！')}</p><div class="tut-ex-visual"><span class="tut-pill-green">${L('เปิดตลาด $1K', '开盘价 $1K')}</span></div></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">3️⃣ ${L('รับโบนัส + ปันผล แล้วช้อป!', '领建楼奖+分红并买股！')}</div><p>${L('ได้โบนัสตึก <strong>+$1K</strong> + ปันผลหุ้นฟรี <strong>+$1K</strong> = มีเงินสด <strong>$2K</strong> และหุ้นน้ำเงินเปิดขายให้ซื้อเพิ่มได้อีก 2 ใบทันที!', '获建楼奖 <strong>+$1K</strong> + 免费股分红 <strong>+$1K</strong> = 立拥 <strong>$2K</strong> 且蓝股立即解禁，可直接买入 2 股！')}</p><div class="tut-ex-visual"><span class="tut-pill-vp">${L('+$2K & ซื้อน้ำเงินได้!', '+$2K 并开放购股！')}</span></div></div>
        </div>
      </div>

      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">🦈 ${L('ตัวอย่าง 2: จังหวะฉลามกลืนกิจการ (Takeover)', '示例 2：鲨鱼吞并 (Takeover) 反超绝杀')}</span></div>
        <div class="tut-example-flow">
          <div class="tut-ex-node"><div class="tut-ex-title">1️⃣ ${L('ซื้อหุ้นก่อนทอยเต๋า', '掷骰前先囤目标股')}</div><p>${L('แดงมีกลุ่ม 2 ตึก ($2K) อยู่ติดกลุ่มเขียว 2 ตึก ($2K) — คุณซื้อหุ้นแดง <strong>3 ใบ</strong> (จ่าย $6K)', '红方已有 2 连楼（$2K）紧邻绿方 2 连楼，你在掷骰前花 $6K 买入 <strong>3 股红股</strong>')}</p><div class="tut-ex-visual"><span class="tut-pill-gold">${L('ถือแดง 3 ใบ', '持红 3 股')}</span></div></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">2️⃣ ${L('วางแดงเป็น 3 ชนเขียว 2!', '红变 3 连楼吃掉绿 2！')}</div><p>${L('วางแดงขยายเป็น <strong>3 ตึก</strong> ซึ่ง <code>3 > 2</code>! กฎ Takeover ทำงาน: <strong>ตึกเขียว 2 หลังหายวับ!</strong>', '放楼使红楼群扩为 <strong>3 栋</strong>（<code>3 > 2</code>）！触发吞并：<strong>绿方 2 栋楼直接清零！</strong>')}</p><div class="tut-ex-visual"><span class="tut-pill-green">${L('แดง 3 > เขียว 2', '红 3 > 绿 2')}</span></div></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">3️⃣ ${L('ได้สองเด้ง คู่แข่งจ่ายยับ!', '自己狂赚、对手赔钱！')}</div><p>${L('คุณรับโบนัส +$3K และปันผล +$3K (รวม <strong>+$6K</strong>) ส่วนคนถือหุ้นเขียวต้อง <strong>จ่ายคืนธนาคาร $1K/ใบ!</strong>', '你领建楼奖 $3K + 分红 $3K（共 <strong>+$6K</strong>）；绿股持有者每张股票须 <strong>赔付银行 $1K！</strong>')}</p><div class="tut-ex-visual"><span class="tut-pill-vp">${L('+$6K & ทุบคู่แข่ง', '+$6K 并重创绿股')}</span></div></div>
        </div>
      </div>

      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge autumn">⬛ ${L('ตัวอย่าง 3: ตึกดำแปลงร่าง & ตึกเทาปิดเกม (รุ่น 2022)', '示例 3：黑楼变身与灰楼卡位 (2022 版)')}</span></div>
        <div class="tut-example-flow">
          <div class="tut-ex-node"><div class="tut-ex-title">1️⃣ ${L('วางตึกดำเดี่ยวรับเรตสูงสุด', '孤放黑楼领最高价')}</div><p>${L('ทอยได้ ⬛ ในเขต 2 วางกลางที่โล่ง → ได้เงินโบนัสเท่า <strong>ราคาหุ้นแพงที่สุดในกระดาน</strong>!', '掷出 ⬛ 与 2 区并在空地孤放 → 立即按 <strong>当前全场最高股价</strong> 领取现金奖励！')}</p><div class="tut-ex-visual"><span class="tut-pill-gold">${L('รับเรตสูงสุด', '领最高价奖')}</span></div></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">2️⃣ ${L('เชื่อมสีข้างๆ กลายร่าง!', '贴近颜色立即同化！')}</div><p>${L('ตาถัดมาวางเหลืองติดตึกดำนั้น → ตึกดำ <strong>แปลงเป็นสีเหลือง</strong> ช่วยดันกลุ่มโตไวขึ้นทันที!', '下回合将黄楼贴靠该黑楼 → 黑楼 <strong>瞬间变成黄楼</strong>，让黄楼群加速暴涨！')}</p><div class="tut-ex-visual"><span class="tut-pill-green">${L('⬛ ➜ 🟨 เหลือง', '⬛ ➜ 🟨 变黄')}</span></div></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">3️⃣ ${L('ตึกเทาสกัดจุดอันตราย', '灰楼封锁关键格')}</div><p>${L('วาง ⬜ ตึกเทาคั่นตรงกลางระหว่างกลุ่มใหญ่ของคู่แข่งกับตึกเรา ป้องกันไม่ให้โดนกลืนจนจบเกม!', '把 ⬜ 灰楼堵在对手大群与己方之间，永久阻断对手贴脸吞并我方股价！')}</p><div class="tut-ex-visual"><span class="tut-pill-vp">${L('🛡️ กันกลืนถาวร', '🛡️ 永久防吞')}</span></div></div>
        </div>
      </div>
    </div>
  `;
}

function renderViticultureExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">
        ${L(
          'มาดูตัวอย่างการเล่นจริงครบ <strong>1 ปีเต็ม</strong> ตั้งแต่วางแผนตื่นนอน ปลูกองุ่น บ่มไวน์ จนส่งออเดอร์รับแต้ม!',
          '通过下面这套<strong>完整的一年实战案例</strong>，一步步看懂如何从起床规划、种植酿酒到最终交付订单得分！'
        )}
      </div>

      <div class="tut-example-card">
        <div class="tut-example-hdr">
          <span class="tut-step-badge spring">☀️ ${L('ตัวอย่างที่ 1: ฤดูใบไม้ผลิ & ฤดูร้อน — เตรียมแปลงและปลูกองุ่น', '示例 1：春季与夏季 — 选顺位、建设施与种植')}</span>
        </div>
        <div class="tut-example-flow">
          <div class="tut-ex-node">
            <div class="tut-ex-title">🌅 ${L('เลือกตื่นนอนแถว 4', '选起床顺位 4')}</div>
            <div class="tut-ex-visual"><span class="tut-pill-gold">+1 ${L('ลีรา', '里拉')}</span></div>
            <p>${L('ได้เงินเพิ่ม 1 ลีรา และได้คิววางคนงานค่อนข้างเร็ว', '多拿 1 里拉启动资金，同时顺位靠前。')}</p>
          </div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node">
            <div class="tut-ex-title">🏛️ ${L('สร้างโครงค้าง (2 ลีรา)', '建造葡萄架 (2 里拉)')}</div>
            <div class="tut-ex-visual"><span class="tut-pill-green">Trellis ✓</span></div>
            <p>${L('ลงช่องโบนัสส่วนลด 1 ลีรา → จ่ายจริงแค่ <strong>1 ลีรา</strong>!', '占奖励格减免 1 里拉 → 实际只花 <strong>1 里拉</strong>！')}</p>
          </div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node">
            <div class="tut-ex-title">🌿 ${L('ปลูก Pinot (แดง1/ขาว1)', '种植 Pinot (红1/白1)')}</div>
            <div class="tut-ex-visual"><span class="tut-grape-r">🔴1</span> + <span class="tut-grape-w">⚪1</span></div>
            <p>${L('ลงแปลงขนาด 5 (ใช้พื้นที่ 2/5) เหลือคนงาน 2 ตัว กด <strong>ผ่านฤดูร้อน</strong>!', '种进容量 5 的农田（占 2/5），保留 2 名工人并点<strong>跳过夏季</strong>！')}</p>
          </div>
        </div>
      </div>

      <div class="tut-example-card">
        <div class="tut-example-hdr">
          <span class="tut-step-badge winter">❄️ ${L('ตัวอย่างที่ 2: ฤดูหนาว & สิ้นปี — เก็บเกี่ยว บ่มไวน์ และส่งออเดอร์!', '示例 2：冬季与年末 — 收获、陈酿并交付订单得分！')}</span>
        </div>
        <div class="tut-example-flow">
          <div class="tut-ex-node">
            <div class="tut-ex-title">🍇 ${L('เก็บเกี่ยวแปลง 5', '收获 5 号农田')}</div>
            <div class="tut-ex-visual"><span class="tut-grape-r">🔴1</span> <span class="tut-grape-w">⚪1</span></div>
            <p>${L('ได้องุ่นแดงค่า 1 และขาวค่า 1 วางลงบนแท่นบีบองุ่น', '获得红葡萄 1 级 + 白葡萄 1 级放入压榨盘。')}</p>
          </div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node">
            <div class="tut-ex-title">🍾 ${L('ทำไวน์ + บ่มสิ้นปี', '酿酒 + 年末陈酿')}</div>
            <div class="tut-ex-visual"><span class="tut-wine-r">🍷1→2</span> <span class="tut-wine-w">🥂1→2</span></div>
            <p>${L('ทำไวน์แดง 1 + ขาว 1 พอสิ้นปีทุกขวด<strong>อายุ +1</strong> กลายเป็นแดง 2 และขาว 2!', '酿出红 1 与白 1，年末自动<strong>陈酿 +1</strong>，升级为红 2 与白 2！')}</p>
          </div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node">
            <div class="tut-ex-title">📜 ${L('ส่งออเดอร์คู่แดง-ขาว', '交付红白双璧订单')}</div>
            <div class="tut-ex-visual"><span class="tut-pill-vp">⭐ +3 VP</span> <span class="tut-pill-gold">+1/${L('ปี', '年')}</span></div>
            <p>${L('ส่งไวน์แดง ≥2 และขาว ≥2 รับทันที <strong>+3 VP</strong> และรายได้ต่อเนื่อง +1 ลีราทุกสิ้นปี!', '交付红≥2 与白≥2，立得 <strong>+3 VP</strong> 且每年末收入 +1 里拉！')}</p>
          </div>
        </div>
      </div>

      <div class="tut-tip-banner">
        <strong>✨ ${L('ตัวอย่างสูตรผสมไวน์พิเศษ:', '特调酒示例：')}</strong>
        ${L(
          'หากมี<strong>ห้องบ่มกลาง</strong>: ใช้องุ่นแดงค่า 3 + ขาวค่า 2 = <strong>ไวน์โรเซ่ค่า 5</strong>! หากมี<strong>ห้องบ่มใหญ่</strong>: แดง 3 + แดง 2 + ขาว 2 = <strong>สปาร์กลิงไวน์ค่า 7</strong>!',
          '拥有<strong>中型酒窖</strong>时：红葡萄 3 + 白葡萄 2 = <strong>桃红酒 5 级</strong>！拥有<strong>大型酒窖</strong>时：红 3 + 红 2 + 白 2 = <strong>起泡酒 7 级</strong>！'
        )}
      </div>
    </div>
  `;
}

function renderAzulExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-intro">
        ${L(
          'ดูตัวอย่างจริงใน <strong>รอบที่ 1 (สี Wild คือ ม่วง)</strong> ตั้งแต่หยิบกระเบื้อง วางลงดาว นับแต้มเชื่อมติดกัน ไปจนถึงโบนัสเสา!',
          '通过 <strong>第 1 轮（本轮百搭色 = 紫色）</strong> 的真实回合，秒懂拿砖、混用百搭、连片计分与包围立柱奖励！'
        )}
      </div>

      <div class="tut-example-card">
        <div class="tut-example-hdr">
          <span class="tut-step-badge azul-draft">1. ${L('ตัวอย่างการหยิบกระเบื้อง (รวมสี Wild พ่วง)', '示例 1：拿取花砖（含强制附带百搭砖）')}</span>
        </div>
        <div class="tut-example-flow">
          <div class="tut-ex-node">
            <div class="tut-ex-title">${L('จานหยิบมี 4 ชิ้น', '工厂圆盘有 4 枚')}</div>
            <div class="tut-ex-visual tut-tiles-row">
              ${miniDiamond('blue')} ${miniDiamond('blue')} ${miniDiamond('purple', { wild: true })} ${miniDiamond('red')}
            </div>
            <p>${L('ฟ้า 2, ม่วง (Wild) 1, แดง 1', '蓝 2、紫(百搭) 1、红 1')}</p>
          </div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node">
            <div class="tut-ex-title">${L('คุณคลิกเลือก "สีน้ำเงิน"', '你点击选择「蓝色」')}</div>
            <div class="tut-ex-visual tut-tiles-row">
              ${miniDiamond('blue')} ${miniDiamond('blue')} + ${miniDiamond('purple', { wild: true })}
            </div>
            <p>${L('ได้ <strong>น้ำเงิน 2 + ม่วง Wild พ่วง 1</strong> รวม 3 ชิ้น! ส่วนแดง 1 ย้ายลงลานกลาง', '拿走 <strong>蓝 2 + 附带紫百搭 1</strong> 共 3 枚！剩余红 1 移至桌面中央。')}</p>
          </div>
        </div>
      </div>

      <div class="tut-example-card">
        <div class="tut-example-hdr">
          <span class="tut-step-badge azul-place">2. ${L('ตัวอย่างการวางลงดาว + นับคะแนนเชื่อมติดกัน + โบนัสเสา', '示例 2：铺设星星 + 连片得分 + 包围立柱奖励')}</span>
        </div>
        <div class="tut-example-flow">
          <div class="tut-ex-node">
            <div class="tut-ex-title">${L('จ่าย 3 ชิ้นลงช่อง #3 ดาวน้ำเงิน', '支付 3 枚铺入蓝色星 #3 格')}</div>
            <div class="tut-ex-visual tut-tiles-row">
              ${miniDiamond('blue')} ${miniDiamond('blue')} ${miniDiamond('purple', { wild: true })} ➜ <strong>#3</strong>
            </div>
            <p>${L('วางกระเบื้องจริงลงช่อง 1 ชิ้น (ทิ้งอีก 2 ชิ้นลงหอคอย) ถูกกติกาเพราะมีสีน้ำเงินจริง ≥1 ชิ้น!', '1 枚铺上板图，另 2 枚弃入砖塔。合法！因为至少包含 1 枚本色蓝砖。')}</p>
          </div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node">
            <div class="tut-ex-title">${L('นับแต้มเชื่อมติดกัน', '计算连片即时得分')}</div>
            <div class="tut-ex-visual"><span class="tut-pill-vp">+3 ${L('คะแนน!', '分！')}</span></div>
            <p>${L('ช่อง #3 ติดกับช่อง #2 และ #4 ที่เคยวางไว้แล้ว → ได้ <strong>1 + 2 = 3 คะแนน</strong>ทันที!', '#3 格与已铺好的 #2、#4 格相邻连成 3 枚一体 → 立即获得 <strong>3 分</strong>！')}</p>
          </div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node">
            <div class="tut-ex-title">${L('ล้อมเสาครบ 4 ช่อง!', '4 格完全包围立柱！')}</div>
            <div class="tut-ex-visual"><span class="tut-pill-gold">🎁 +1 ${L('กระเบื้องฟรี', '免费任选花砖')}</span></div>
            <p>${L('หยิบกระเบื้องสีไหนก็ได้ 1 ชิ้นจากแผ่นอุปทานกลางฟรีทันที เพื่อต่อคอมโบในรอบเดียวกัน!', '立即从中央补给盘任选 1 枚花砖加入手头，继续当轮铺设连招！')}</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderLoveLetterExamples(ctx) {
  const c = (val) => (ctx.CONFIG.LOVELETTER?.CARDS || []).find((x) => x.value === val) || { value: val, name: `#${val}`, art: '/assets/ll-card-back.jpg' };
  const thumb = (val) => {
    const m = c(val);
    return `<span class="tut-ll-mini"><img src="${m.art}" alt="${ctx.escapeHtml(m.name)}" /><span>${m.value}. ${ctx.escapeHtml(m.name)}</span></span>`;
  };

  return `
    <div class="tut-section">
      <div class="tut-example-intro">
        ${L(
          'เรียนรู้ 3 คอมโบและกฎเหล็กที่พบบ่อยที่สุดใน Love Letter ผ่านสถานการณ์จำลองจริง!',
          '通过 3 个最经典的宫廷实战场景，快速掌握《情书》的核心连招与关键规则！'
        )}
      </div>

      <div class="tut-example-card">
        <div class="tut-example-hdr">
          <span class="tut-step-badge ll-turn">🎯 ${L('ตัวอย่างที่ 1: คอมโบ นักบวช (2) ➜ ทหารยาม (1) ตัดคู่แข่ง!', '示例 1：牧师(2) 侦查 ➜ 侍卫(1) 精准狙击！')}</span>
        </div>
        <div class="tut-example-flow">
          <div class="tut-ex-node">
            <div class="tut-ex-title">${L('ตาที่ 1: ลงนักบวช (2)', '第 1 回合：打出牧师 (2)')}</div>
            <div class="tut-ex-visual">${thumb(2)}</div>
            <p>${L('แอบดูมือผู้เล่น A พบว่าเขาถือ <strong>เจ้าหญิง (9)</strong> อยู่!', '偷看玩家 A 的手牌，发现他拿着 <strong>公主 (9)</strong>！')}</p>
          </div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node">
            <div class="tut-ex-title">${L('ตาที่ 2: จั่วได้ทหารยาม (1)', '第 2 回合：摸到侍卫 (1)')}</div>
            <div class="tut-ex-visual">${thumb(1)} ➜ ${thumb(9)}</div>
            <p>${L('เลือกผู้เล่น A แล้วทาย <strong>"เจ้าหญิง (9)"</strong> → ทายถูก! ผู้เล่น A <strong>ตกรอบทันที!</strong>', '指定玩家 A 猜测<strong>「公主 (9)」</strong> → 猜中！玩家 A <strong>立即出局！</strong>')}</p>
          </div>
        </div>
      </div>

      <div class="tut-example-card">
        <div class="tut-example-hdr">
          <span class="tut-step-badge ll-win">👑 ${L('ตัวอย่างที่ 2: กฎเหล็ก เคาน์เตส (8) & เจ้าชาย (5) สังหารเจ้าหญิง!', '示例 2：女伯爵(8) 强制规则 & 王子(5) 迫弃公主！')}</span>
        </div>
        <div class="tut-example-flow">
          <div class="tut-ex-node">
            <div class="tut-ex-title">${L('ถือคู่เคาน์เตส (8) + พระราชา (7)', '同握女伯爵 (8) + 国王 (7)')}</div>
            <div class="tut-ex-visual">${thumb(8)} + ${thumb(7)}</div>
            <p>${L('<strong>บังคับลงเคาน์เตส (8) ทันที!</strong> (คู่เจ้าชาย 5 ก็บังคับเหมือนกัน) แต่คุณแกล้งลงเคาน์เตสเพื่อหลอกคู่แข่งได้ด้วย!', '<strong>必须打出女伯爵 (8)！</strong>（配王子 5 也同理）。反过来你也可以故意单打女伯爵虚张声势！')}</p>
          </div>
          <div class="tut-ex-arrow">•</div>
          <div class="tut-ex-node">
            <div class="tut-ex-title">${L('ใช้เจ้าชาย (5) ใส่คนถือเจ้าหญิง', '对持公主者打王子 (5)')}</div>
            <div class="tut-ex-visual">${thumb(5)} ➜ ${thumb(9)}</div>
            <p>${L('บังคับเป้าหมายทิ้งไพ่ในมือ → พอเจ้าหญิง (9) ถูกทิ้ง เป้าหมาย<strong>ตกรอบทันทีโดยไม่ต้องทาย!</strong>', '强迫目标弃手牌 → 公主 (9) 一旦被弃置，目标<strong>无需猜测直接出局！</strong>')}</p>
          </div>
        </div>
      </div>

      <div class="tut-example-card">
        <div class="tut-example-hdr">
          <span class="tut-step-badge spring">🕵️ ${L('ตัวอย่างที่ 3: โบนัสสายลับ (0) + ดวลแต้มจบรอบ', '示例 3：间谍 (0) 额外印章 + 终局比点')}</span>
        </div>
        <div class="tut-example-flow">
          <div class="tut-ex-node">
            <div class="tut-ex-title">${L('ลงสายลับ (0) ไว้กลางรอบ', '局中打出间谍 (0)')}</div>
            <div class="tut-ex-visual">${thumb(0)} ➜ <span class="tut-pill-vp">+1 💌</span></div>
            <p>${L('จบเกมเหลือรอด 2 คน แม้คู่แข่งแต้มสูงกว่าชนะรอบ (+1 ตรา) แต่ถ้าคุณเป็นคนเดียวที่รอดและเคยลงสายลับ คุณก็ได้ <strong>+1 ตราโบนัสฟรี!</strong>', '牌库抽空后剩 2 人存活，即使对手点数更大赢下本轮(+1 印章)，只要你是唯一打过间谍的存活者，你也照样拿 <strong>+1 奖励印章！</strong>')}</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============================================================
// TAB 3: INTERACTIVE HANDS-ON PRACTICE DRILLS (4 PER GAME = 12)
// ============================================================
function getDrills(gameType) {
  if (gameType === 'azul') return getAzulDrills();
  if (gameType === 'loveletter') return getLoveLetterDrills();
  if (gameType === 'manila') return getManilaDrills();
  if (gameType === 'shark') return getSharkDrills();
  if (gameType === 'architects') return getArchitectsDrills();
  if (gameType === 'seasalt') return getSeaSaltDrills();
  if (gameType === 'ttr') return getTtrDrills();
  if (gameType === 'splendor') return getSplendorDrills();
  if (gameType === 'scout') return getScoutDrills();
  if (gameType === 'sixnimmt') return getSixNimmtDrills();
  if (gameType === 'stockpile') return getStockpileDrills();
  if (gameType === 'acquire') return getAcquireDrills();
  if (gameType === 'chinatown') return getChinatownDrills();
  if (gameType === 'bohnanza') return getBohnanzaDrills();
  return getViticultureDrills();
}

function makeMcDrill(id, title, prompt, options, correctKey, okMsg, badMsg) {
  return {
    id,
    title,
    prompt,
    renderWidget(st) {
      return `<div class="tut-choice-stack">${options
        .map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === correctKey ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`)
        .join('')}</div>`;
    },
    evaluate(ch) {
      return ch === correctKey ? { ok: true, msg: okMsg } : { ok: false, msg: badMsg };
    },
  };
}

function getStockpileDrills() {
  return [
    makeMcDrill('sp1', L('ภารกิจ 1/5: หุ้นแตกพาร์ (SPLIT!)', '练习 1/5：拆股计算'),
      L('คุณถือ A-Bank <strong>3 หุ้น</strong> ราคา <strong>$9k</strong> และพยากรณ์ออก <strong>+3</strong> ตอนเปิดข่าวจะเกิดอะไรขึ้น?', '持有 3 股 A-Bank（现价 $9k），预测为 <strong>+3</strong>，结算后结果是？'),
      [{ k: 'a', label: L('ได้ 6 หุ้น ราคาใหม่ $6k (รวม $36k)', '变为 6 股，新价 $6k（总值 $36k）') }, { k: 'b', label: L('ได้ 3 หุ้น ราคา $10k ตัน (รวม $30k)', '保持 3 股，封顶 $10k（总值 $30k）') }],
      'a', L('✅ ถูกต้อง! 9+3=12 (>10) แตกพาร์หุ้น ×2 และรีเซ็ตราคาที่ $6k!', '✅ 正确！超过 10 触发拆股翻倍并重置回 $6k！'), L('❌ เมื่อราคาเกิน 10 จะเกิด Split หุ้น ×2 แล้วรีเซ็ตที่ $6k ครับ', '❌ 超过 10 会拆股翻倍并重置回 $6k！')),
    makeMcDrill('sp2', L('ภารกิจ 2/5: หุ้นล้มละลาย (BANKRUPT)', '练习 2/5：破产机制'),
      L('หุ้นราคา <strong>$2k</strong> คุณถืออยู่ 5 ใบ รู้ข่าวลับว่าออก <strong>-3</strong> — ควรทำอย่างไรในช่วงขายหุ้น?', '股价 $2k 持有 5 股，秘密得知 <strong>-3</strong>，出售阶段应？'),
      [{ k: 'sell', label: L('ขายหมดทั้ง 5 ใบรับ $10k ก่อนถูกล้างพอร์ต!', '全卖换回 $10k，躲避破产清零！') }, { k: 'hold', label: L('ถือไว้ รอราคาลงแค่ $1k', '继续持有，最多跌到 $1k') }],
      'sell', L('✅ ฉลาดมาก! 2-3=-1 (<1) ล้มละลายล้างหุ้นทิ้งทั้งหมดเหลือ 0!', '✅ 正确！跌破 1 将清零所有持股！'), L('❌ หากถือต่อ 2-3 < 1 หุ้นทั้ง 5 ใบจะกลายเป็น 0 ทันที!', '❌ 跌破 1 会破产清零！')),
    makeMcDrill('sp3', L('ภารกิจ 3/5: การประมูลแย่งกอง', '练习 3/5：竞拍被顶出'),
      L('คุณเสนอ $2k บนกอง 1 แล้วเพื่อนมาเสนอ $3k แย่งกอง 1 ไป — คุณจะเป็นอย่างไร?', '你在第 1 堆出价 $2k 后被对手 $3k 顶掉，你会？'),
      [{ k: 'requeue', label: L('ถูกเด้งกลับเข้าคิวเพื่อไปประมูลกองอื่นหรือเกทับคืน', '重新回到竞拍队列，可选其他堆或继续加价') }, { k: 'out', label: L('อดได้การ์ดรอบนี้เลย', '本轮直接空手而归') }],
      'requeue', L('✅ ถูกต้อง! กองหุ้นมี ≥ จำนวนผู้เล่นเสมอ ทุกคนการันตีได้อย่างน้อย 1 กอง!', '✅ 正确！股堆数 ≥ 玩家数，人人必得一堆！'), L('❌ ไม่หลุดครับ! จะถูกดันกลับเข้าคิวประมูลต่อทันที', '❌ 会重新进入队列继续竞拍！')),
    makeMcDrill('sp4', L('ภารกิจ 4/5: ปันผล DIV + เจ้าสัวปันผล', '练习 4/5：分红与男爵技能'),
      L('หากคุณมีพลัง <strong>เจ้าสัวปันผล (Baron)</strong> และถือ 4 หุ้นตอนบริษัทจ่าย <strong>DIV</strong> จะได้เงินเท่าไหร่?', '拥有<strong>分红男爵</strong>技能且持有 4 股，公司派发 DIV 得多少钱？'),
      [{ k: '8', label: '$8k ($2k/หุ้น)' }, { k: '12', label: '$12k ($3k/หุ้น)' }],
      '12', L('✅ แม่นเป๊ะ! ปกติ $2k + พลัง Baron $1k = $3k × 4 = $12k!', '✅ 正确！基础 $2k + 技能 $1k = $3k/股，共 $12k！'), L('❌ Baron ได้เพิ่มอีก +$1k ต่อหุ้นครับ (รวม $12k)', '❌ 男爵每股多得 +$1k，共 $12k！')),
    makeMcDrill('sp5', L('ภารกิจ 5/5: โบนัสผู้ถือหุ้นใหญ่', '练习 5/5：最大股东奖金'),
      L('ตอนจบเกมมี 2 คนถือหุ้นเท่ากันสูงสุดใน A-Bank จะแบ่งโบนัส <strong>+$10k</strong> อย่างไร?', '终局 2 人并列 A-Bank 最大股东，+$10k 如何分配？'),
      [{ k: '5', label: L('แบ่งคนละ $5k', '每人平分 $5k') }, { k: '10', label: L('ได้คนละ $10k เต็ม', '每人各得 $10k') }],
      '5', L('✅ ถูกต้อง! หารเท่ากันปัดเศษลงเป็นหลักพัน ($10k ÷ 2 = $5k)', '✅ 正确！平分并向下取整至千位！'), L('❌ ต้องนำ $10k มาหารจำนวนคนที่เสมอกันครับ (คนละ $5k)', '❌ 需要平分 $10k（各 $5k）！')),
  ];
}

function getAcquireDrills() {
  return [
    makeMcDrill('aq1', L('ภารกิจ 1/5: ก่อตั้งเครือโรงแรม', '练习 1/5：创立新连锁'),
      L('เมื่อคุณวางแผ่นติดกับตึกอิสระเพื่อ<strong>ก่อตั้งเครือโรงแรมใหม่</strong> จะได้สิทธิ์พิเศษอะไรทันที?', '创立一家新连锁酒店时，创立者立刻获得什么？'),
      [{ k: 'free', label: L('รับหุ้นผู้ก่อตั้งฟรี 1 หุ้น (ถ้าคลังยังไม่หมด)', '免费获赠 1 股创始股（若银行有余股）') }, { k: 'cash', label: L('รับเงินสดฟรี $1,000', '免费得 $1,000 现金') }],
      'free', L('✅ ถูกต้อง! 1 หุ้นฟรีสำคัญมากเพราะอาจทำให้เป็น Majority ตอนถูกควบรวม!', '✅ 正确！这 1 张免费创始股极其关键！'), L('❌ รับเป็นหุ้นของเครือที่ก่อตั้งฟรี 1 หุ้นครับ', '❌ 获得的是 1 股免费创始股！')),
    makeMcDrill('aq2', L('ภารกิจ 2/5: ขนาดปลอดภัย (Safe Chain)', '练习 2/5：安全连锁规模'),
      L('เครือโรงแรมต้องมีอย่างน้อยกี่ช่องจึงจะ<strong>ปลอดภัย (ห้ามถูกควบรวม)</strong>?', '连锁酒店至少达到多少格才成为安全连锁？'),
      [{ k: '9', label: '9' }, { k: '11', label: '11' }, { k: '15', label: '15' }],
      '11', L('✅ ถูกต้อง! ≥11 ช่องมีโล่ 🛡️ ปลอดภัยถาวรจนจบเกม!', '✅ 正确！≥11 格永远安全！'), L('❌ คำตอบที่ถูกคือ 11 ช่องครับ', '❌ 正确答案是 11 格！')),
    makeMcDrill('aq3', L('ภารกิจ 3/5: ซื้อหุ้นต่อตา', '练习 3/5：单回合限购'),
      L('ในช่วง Buy Stocks ของ 1 ตา คุณซื้อหุ้นรวมได้สูงสุดกี่หุ้น?', '每回合买股阶段最多可买几股？'),
      [{ k: '3', label: L('3 หุ้น (คละเครือได้)', '3 股（可跨连锁混买）') }, { k: '5', label: L('5 หุ้น', '5 股') }],
      '3', L('✅ ถูกต้อง! ซื้อได้สูงสุด 3 หุ้นต่อตาเท่านั้น', '✅ 正确！每回合最多 3 股！'), L('❌ กติกา Acquire จำกัดแค่ 3 หุ้นต่อตาครับ', '❌ 每回合上限为 3 股！')),
    makeMcDrill('aq4', L('ภารกิจ 4/5: แลกหุ้นควบรวม', '练习 4/5：并购换股比例'),
      L('เมื่อเครือที่คุณถือหุ้นถูกควบรวม อัตราแลกเป็นหุ้นเครือที่อยู่รอดคือเท่าไหร่?', '被兼并公司的股票按什么比例换为保留公司股？'),
      [{ k: '2to1', label: L('2 หุ้นเก่า → 1 หุ้นใหม่', '2 旧股换 1 新股') }, { k: '1to1', label: L('1 หุ้นเก่า → 1 หุ้นใหม่', '1 旧股换 1 新股') }],
      '2to1', L('✅ แม่นยำ! แลก 2:1 (ต้องมีหุ้นในธนาคารพอด้วย)', '✅ 正确！2:1 换股！'), L('❌ อัตราแลกคือ 2:1 ครับ', '❌ 比例为 2:1！')),
    makeMcDrill('aq5', L('ภารกิจ 5/5: ประกาศจบเกม', '练习 5/5：宣布终局'),
      L('เงื่อนไขใดที่ทำให้คุณกดประกาศจบเกม Acquire ได้ทันที?', '满足哪项条件可以宣布结束 Acquire？'),
      [{ k: 'end', label: L('มีเครือถึง 41 ช่อง หรือทุกเครือที่เปิดอยู่ ≥11 ช่อง', '任意连锁达 41 格，或所有在场连锁均 ≥11 格') }, { k: 'half', label: L('แผ่นในถุงเหลือครึ่งเดียว', '牌袋剩一半') }],
      'end', L('✅ ถูกต้องครบถ้วน!', '✅ 完全正确！'), L('❌ ต้องมีเครือ ≥41 ช่อง หรือทุกเครือที่เปิดอยู่ปลอดภัย ≥11 ช่องหมดแล้วครับ', '❌ 需达 41 格或所有在场连锁全部安全！')),
  ];
}

function getChinatownDrills() {
  return [
    makeMcDrill('ct1', L('ภารกิจ 1/5: ถนนคั่นนับติดกันไหม?', '练习 1/5：隔街相邻判定'),
      L('แปลง #15 (เขต 1) กับแปลง #16 (เขต 2) มีถนนคั่นกลาง หากเปิดร้านติ่มซำทั้ง 2 แปลงจะได้รายได้เท่าไหร่?', '隔着街道的两块点心轩，年收入是多少？'),
      [{ k: '20', label: '$20k ($10k + $10k)' }, { k: '40', label: '$40k' }],
      '20', L('✅ แม่นเป๊ะ! ข้ามถนนไม่นับติดกัน ต้องอยู่เขตเดียวกันเท่านั้น!', '✅ 正确！隔街不算连片，分开各算 $10k！'), L('❌ ถนนคั่นเขตไม่นับติดกันครับ ได้ $10k + $10k = $20k', '❌ 隔街不算相邻，仅 $20k！')),
    makeMcDrill('ct2', L('ภารกิจ 2/5: รายได้เชนครบ 4 ช่อง', '练习 2/5：满组 4 格收入'),
      L('ร้านดอกไม้ (เต็ม 4 ช่อง) ถ้าต่อครบ 4 ช่องติดกันในเขตเดียวจะทำเงินปีละเท่าไหร่?', '花店（满组 4 格）凑齐 4 格连片，年收入多少？'),
      [{ k: '60', label: '$60k' }, { k: '80', label: '$80k' }],
      '80', L('✅ ถูกต้อง! เชนครบ 4 ช่องจ่าย $80k/ปี (ถ้าไม่ครบ 3 ช่องได้ $40k/ปี)!', '✅ 正确！满组 4 格每年 $80k（未满 3 格为 $40k）！'), L('❌ เชนครบ 4 ช่องได้ $80k/ปี ครับ', '❌ 满组 4 格是 $80k！')),
    makeMcDrill('ct3', L('ภารกิจ 3/5: รายได้เชนครบ 6 ช่อง', '练习 3/5：满组 6 格收入'),
      L('ภัตตาคาร (เต็ม 6 ช่อง) ต่อครบ 6 ช่องทำรายได้เท่าไหร่ต่อปี?', '大酒楼（满组 6 格）满组年收入是多少？'),
      [{ k: '110', label: '$110k' }, { k: '140', label: '$140k' }],
      '140', L('✅ ถูกต้อง! 3→$50k, 4→$80k, 5→$110k, 6→$140k!', '✅ 正确！6 格满组高达 $140k/年！'), L('❌ ครบ 5 ช่องได้ $110k แต่ครบ 6 ช่องได้ $140k ครับ', '❌ 6 格满组是 $140k！')),
    makeMcDrill('ct4', L('ภารกิจ 4/5: มูลค่าของดีล', '练习 4/5：交易估值'),
      L('ถ้าที่ดินแปลงหนึ่งช่วยให้คุณได้รายได้เพิ่ม +$20k/ปี และยังเหลืออีก 3 ปี มูลค่ารวมของมันต่อคุณคือ?', '某地块让你每年多赚 $20k，且还剩 3 年收租，总增值多少？'),
      [{ k: '20', label: '$20k' }, { k: '60', label: '$60k' }],
      '60', L('✅ เยี่ยม! $20k × 3 ปี = $60k — ซื้อที่ $25k–$35k กำไรเน้นๆ!', '✅ 正确！$20k × 3 = $60k！'), L('❌ ต้องคูณจำนวนปีที่เหลือด้วยครับ ($20k × 3 = $60k)', '❌ 须乘以剩余年数：$60k！')),
    makeMcDrill('ct5', L('ภารกิจ 5/5: วางติดกันเกินขนาดครบชุด', '练习 5/5：超额连片拆分'),
      L('ถ้าคุณวางร้านถ่ายรูป (เต็ม 3 ช่อง) ติดกัน 5 แปลงในเขตเดียวกัน ระบบจะคิดรายได้เป็นกี่บาท?', '如果在同一街区连放 5 格照相馆（满组 3），系统将如何计费？'),
      [{ k: '70', label: L('$70k (แยกเป็น 3★=$50k + 2=$20k)', '$70k（拆为 3★=$50k + 2=$20k）') }, { k: '80', label: L('$80k (นับรวมเป็นกลุ่ม 5)', '$80k（合并成 5 格）') }],
      '70', L('✅ ถูกต้อง! กฎจริงจะแยกเป็น 1 กิจการครบชุด ($50k) + อีก 1 กิจการขนาด 2 ($20k) = $70k!', '✅ 正确！拆成 1 家满组 3 ($50k) + 1 家 2 格 ($20k) = $70k！'), L('❌ กฎเกมจะแยกส่วนเกินเป็นอีกกิจการหนึ่ง ได้ $50k + $20k = $70k ครับ', '❌ 超出部分单独计为另一家，合计 $70k！')),
  ];
}

function getBohnanzaDrills() {
  return [
    makeMcDrill('bh1', L('ภารกิจ 1/5: กฎลำดับไพ่ในมือ', '练习 1/5：手牌顺序铁律'),
      L('ตอนเริ่มตา Phase 1 คุณต้องปลูกไพ่ใบไหนก่อน?', '回合开始 Phase 1 必须先种哪一张手牌？'),
      [{ k: 'first', label: L('ไพ่ซ้ายสุด (1st — ใบที่อยู่นานที่สุด)', '最左端第 1 张（最早拿到的那张）') }, { k: 'any', label: L('เลือกใบไหนก็ได้ในมือ', '手牌中任选一张') }],
      'first', L('✅ ถูกต้อง! ห้ามสลับลำดับไพ่ในมือและต้องปลูกซ้ายสุดเสมอ!', '✅ 正确！必须种最左侧第一张！'), L('❌ Bohnanza ห้ามสลับมือและบังคับปลูกซ้ายสุดก่อนครับ', '❌ 只能先种最左端第 1 张！')),
    makeMcDrill('bh2', L('ภารกิจ 2/5: กฎคุ้มครองต้นถั่ว', '练习 2/5：豆田保护规则'),
      L('แปลง 1 มีถั่วเขียว 3 ต้น • แปลง 2 มีถั่วพริก 1 ต้น — คุณจะเก็บเกี่ยวแปลงไหนได้?', '田 1 有 3 株绿豆，田 2 有 1 株红椒豆，能收割哪块？'),
      [{ k: 'f1', label: L('เก็บได้เฉพาะแปลง 1 เท่านั้น', '只能收割田 1') }, { k: 'f2', label: L('เก็บแปลง 2 ทิ้งได้เลย', '可以直接铲掉田 2') }],
      'f1', L('✅ แม่นเป๊ะ! ตราบใดที่มีแปลง ≥2 ต้น ห้ามแตะแปลง 1 ต้น!', '✅ 正确！存在 ≥2 株田时禁止收割单株田！'), L('❌ ผิดกฎ Bean Protection! ห้ามเก็บแปลง 1 ต้นเมื่อมีแปลง ≥2 ต้นอยู่ครับ', '❌ 违反豆田保护规则！')),
    makeMcDrill('bh3', L('ภารกิจ 3/5: ถั่วที่แลกมาไปอยู่ที่ไหน?', '练习 3/5：交易豆去向'),
      L('เมื่อคุณแลกเปลี่ยนหรือรับถั่วแจกฟรีในช่วงตลาดกลาง ถั่วนั้นจะถูกส่งไปที่ไหน?', '交易或获赠得到的豆子应该放在哪里？'),
      [{ k: 'queue', label: L('เข้าคิวปลูกทันที (ห้ามเก็บเข้ามือ!)', '直接进入种植队列（绝不进手牌！）') }, { k: 'hand', label: L('เก็บไว้ท้ายมือเหมือนไพ่จั่ว', '插到手牌最右端') }],
      'queue', L('✅ ถูกต้อง! เฉพาะไพ่จั่ว Phase 4 เท่านั้นที่เข้าท้ายมือ!', '✅ 正确！只有摸牌才进手牌！'), L('❌ ไพ่ที่ได้จากการแลก/ให้ฟรีต้องปลูกใน Phase 3 ห้ามเก็บเข้ามือครับ', '❌ 交易豆必须直接种植，不可入手！')),
    makeMcDrill('bh4', L('ภารกิจ 4/5: ถั่วสวน (Garden Bean)', '练习 4/5：花园豆收益'),
      L('ถั่วสวนเพียง 2 ต้น เก็บเกี่ยวแล้วได้กี่เหรียญทอง?', '2 株花园豆可收割多少金币？'),
      [{ k: '1', label: '1 🪙' }, { k: '2', label: '2 🪙' }],
      '2', L('✅ ถูกต้อง! 2 ต้น = 2🪙, 3 ต้น = 3🪙 (คุ้มที่สุดในเกม!)', '✅ 正确！2 株直接换 2 金币！'), L('❌ ถั่วสวน 2 ต้นได้ถึง 2 เหรียญทองครับ!', '❌ 花园豆 2 株就是 2 金币！')),
    makeMcDrill('bh5', L('ภารกิจ 5/5: กฎการให้ฟรี (Donate)', '练习 5/5：免费赠送策略'),
      L('ทำไมผู้เล่นเก่งๆ ถึงชอบแจกถั่วให้เจ้าของตาฟรีๆ ใน Bohnanza?', '为什么高手经常在别人回合免费送豆子？'),
      [{ k: 'clear', label: L('เพื่อล้างไพ่ขยะที่ขวางอยู่หน้ามือให้ไพ่ชุดดีเลื่อนขึ้นมา!', '清掉卡在手牌前排的杂豆，变相“理牌”！') }, { k: 'rule', label: L('เพราะกติกาบังคับต้องแจกฟรีทุกรอบ', '因为规则强制每轮必送') }],
      'clear', L('✅ เซียนมาก! การแจกฟรีคือวิธีจัดเรียงมือแบบถูกกติกาในเกมนี้!', '✅ 完全掌握精髓！免费赠送就是合法理牌！'), L('❌ ไม่ได้บังคับ แต่เป็นการล้างไพ่ขวางมือที่ทรงพลังมากครับ', '❌ 是为了清除挡路杂豆！')),
  ];
}

function getSixNimmtDrills() {
  return [
    {
      id: 'sn1',
      title: L('ภารกิจ 1/4: กฎต่อท้ายแถว', '练习 1/4：接行判断'),
      prompt: L('4 แถวมีเลขท้ายเป็น <strong>12, 24, 38, 60</strong> — ถ้าคุณเปิดเลข <strong>41</strong> จะลงต่อแถวไหน?', '四行末尾分别为 <strong>12、24、38、60</strong> —— 亮出 <strong>41</strong> 会放在哪一行？'),
      renderWidget(st) {
        return `<div class="tut-choice-stack">${['24', '38', '60'].map((n) => `<button type="button" class="tut-sim-btn ${String(st.picked) === n ? (n === '38' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${n}">${L('แถวที่ลงท้าย', '末尾')} ${n}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '38'
          ? { ok: true, msg: L('✅ ถูกต้อง! 38 น้อยกว่า 41 และใกล้ 41 มากที่สุด!', '✅ 正确！38 小于 41 且最接近！') }
          : { ok: false, msg: L('❌ ต้องเลือกแถวที่น้อยกว่า 41 แต่ใกล้ที่สุด ซึ่งคือ 38 ครับ', '❌ 必须接在小于且最接近 41 的 38 后面！') };
      },
    },
    {
      id: 'sn2',
      title: L('ภารกิจ 2/4: กฎเลขต่ำกว่าทุกแถว', '练习 2/4：小于所有行规则'),
      prompt: L('4 แถวลงท้ายด้วย <strong>20, 35, 50, 72</strong> และคุณเปิดเลข <strong>9</strong> — จะเกิดอะไรขึ้น?', '四行末尾为 <strong>20、35、50、72</strong>，你亮出了 <strong>9</strong> —— 会发生什么？'),
      renderWidget(st) {
        const opts = [
          { k: 'choose', label: L('ต้องเลือกกินเอง 1 แถวใดก็ได้ แล้ววางเลข 9 เป็นหัวแถวใหม่', '任选一行收走全部牛头，并用 9 作为该行新起点') },
          { k: 'top', label: L('วางต่อท้ายแถว 20 โดยไม่กินใคร', '直接放到 20 后面不扣分') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === 'choose' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'choose'
          ? { ok: true, msg: L('✅ ถูกต้อง! เมื่อต่ำกว่าทุกแถว ต้องเลือกกินเอง 1 แถว (มักเลือกแถวที่หัววัวน้อยที่สุด!)', '✅ 正确！低于所有行尾时必须自选吃掉一行（选牛头最少的！）。') }
          : { ok: false, msg: L('❌ วางต่อท้ายเลขที่ใหญ่กว่าไม่ได้ครับ ต้องเลือกกิน 1 แถวแทน!', '❌ 不能接在比自己大的牌后面，须自选吃掉一行！') };
      },
    },
    {
      id: 'sn3',
      title: L('ภารกิจ 3/4: มูลค่าหัววัวของเลข 55', '练习 3/4：55 号牌牛头数'),
      prompt: L('ไพ่เลข <strong>55</strong> (ที่เป็นทั้งเลขเบิ้ล 11 และลงท้าย 5) มีกี่หัววัว?', '<strong>55 号牌</strong>（既是 11 倍数又是 5 倍数）上面有几个牛头？'),
      renderWidget(st) {
        return `<div class="tut-choice-stack">${['5', '7', '10'].map((n) => `<button type="button" class="tut-sim-btn ${String(st.picked) === n ? (n === '7' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${n}">${n} 🐂</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '7'
          ? { ok: true, msg: L('✅ ถูกต้อง! 55 เป็นไพ่ใบเดียวที่มีถึง 7 หัววัว!', '✅ 正确！55 号牌整张共有 7 个牛头！') }
          : { ok: false, msg: L('❌ เลข 55 มีถึง 7 หัววัวครับ!', '❌ 55 号牌有 7 个牛头！') };
      },
    },
    {
      id: 'sn4',
      title: L('ภารกิจ 4/4: เกณฑ์ตัดสินผู้ชนะ', '练习 4/4：终局胜负条件'),
      prompt: L('เมื่อมีคนกินสะสมครบ <strong>66 หัววัว</strong> จบเกม — ใครจะเป็นผู้ชนะ?', '有人累计达到 <strong>66 头牛</strong>结束游戏时 —— 谁获胜？'),
      renderWidget(st) {
        const opts = [
          { k: 'lowest', label: L('ผู้เล่นที่กินหัววัวรวม น้อยที่สุด!', '累计牛头总数 最少的玩家！') },
          { k: 'highest', label: L('ผู้เล่นที่กินหัววัวรวม มากที่สุด', '累计牛头总数 最多的玩家') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === 'lowest' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'lowest'
          ? { ok: true, msg: L('✅ ถูกต้อง! เกมนี้หัววัวคือคะแนนลบ — น้อยสุดชนะ!', '✅ 正确！牛头最少者笑到最后！') }
          : { ok: false, msg: L('❌ หัววัวยิ่งน้อยยิ่งดีครับ ใครน้อยที่สุดชนะ!', '❌ 牛头越多越亏，最少者获胜！') };
      },
    },
  ];
}

function getScoutDrills() {
  return [
    {
      id: 'sc1',
      title: L('ภารกิจ 1/4: เปรียบเทียบชุด Show (3 ใบ)', '练习 1/4：3 张组合大小比较'),
      prompt: L('บนโต๊ะมีเลขเรียง <strong>7-8-9</strong> (3 ใบ) ชุดใดต่อไปนี้สามารถลงทับชนะได้?', '当前桌面为顺子 <strong>7-8-9</strong>，以下哪组能压过它？'),
      renderWidget(st) {
        const opts = [
          { k: '222', label: '2 - 2 - 2 (Set 3 ใบ)' },
          { k: '567', label: '5 - 6 - 7 (Run 3 ใบ)' },
          { k: '89', label: '8 - 9 (Run 2 ใบ)' },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === '222' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '222'
          ? { ok: true, msg: L('✅ ถูกต้อง! จำนวน 3 ใบเท่ากัน เลขซ้ำ (2-2-2) ชนะเลขเรียง (7-8-9) เสมอ!', '✅ 正确！同张数下豹子 2-2-2 压过顺子 7-8-9！') }
          : { ok: false, msg: L('❌ จำนวนเท่ากัน Set (2-2-2) ชนะ Run (7-8-9) ครับ!', '❌ 同为 3 张时豹子 (2-2-2) 大于顺子 (7-8-9)！') };
      },
    },
    {
      id: 'sc2',
      title: L('ภารกิจ 2/4: จำนวนใบต่างกัน', '练习 2/4：不同张数大小'),
      prompt: L('บนโต๊ะมีคู่สูงสุด <strong>10-10</strong> (2 ใบ) จะลง <strong>1-2-3</strong> (3 ใบ) ทับได้หรือไม่?', '桌面为双 <strong>10-10</strong>，能否打出 <strong>1-2-3</strong>？'),
      renderWidget(st) {
        const opts = [
          { k: 'yes', label: L('ได้! เพราะ 3 ใบมากกว่า 2 ใบเสมอ', '可以！因为 3 张永远压过 2 张') },
          { k: 'no', label: L('ไม่ได้ เพราะ 10 ใหญ่กว่า', '不行，10 点更大') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === 'yes' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'yes'
          ? { ok: true, msg: L('✅ ถูกต้อง! ความยาวของชุดสำคัญที่สุด — ชุด 3 ใบชนะ 2 ใบทุกกรณี', '✅ 正确！张数多永远大于张数少！') }
          : { ok: false, msg: L('❌ ชุดที่มีจำนวนใบมากกว่าชนะเสมอครับ (1-2-3 ชนะ 10-10)!', '❌ 只要张数更多就直接获胜！') };
      },
    },
    {
      id: 'sc3',
      title: L('ภารกิจ 3/4: กฎเหล็กของไพ่ในมือ', '练习 3/4：手牌排列规定'),
      prompt: L('หลังจากเริ่มเล่นในรอบนั้นแล้ว ผู้เล่นสามารถสลับลำดับไพ่ที่ถืออยู่ในมือได้ไหม?', '开始打牌后是否能手动重新调整手牌位置？'),
      renderWidget(st) {
        const opts = [
          { k: 'no', label: L('ห้ามสลับโดยเด็ดขาด! (เปลี่ยนได้แค่เลือกตำแหน่งเสียบตอน Scout)', '绝对禁止！仅可通过 Scout 把新牌插入任意位置') },
          { k: 'yes', label: L('เรียงใหม่ได้ทุกตา', '每回合随时重排') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === 'no' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'no'
          ? { ok: true, msg: L('✅ ถูกต้อง! นี่คือหัวใจของ SCOUT — ห้ามสลับมือเอง', '✅ 正确！这正是 SCOUT 的灵魂规则！') }
          : { ok: false, msg: L('❌ ห้ามจัดมือเองครับ ต้องใช้การ Flip ต้นรอบหรือ Scout เสียบแทน!', '❌ 绝对不能重排手牌！') };
      },
    },
    {
      id: 'sc4',
      title: L('ภารกิจ 4/4: การหักแต้มไพ่เหลือเมื่อจบรอบ', '练习 4/4：回合结束余牌扣分'),
      prompt: L('เมื่อจบรอบ ใครที่ <strong>ไม่โดนหัก -1 แต้มต่อไพ่ที่เหลือในมือ</strong>?', '一轮结束时，谁<strong>不受剩余手牌每张 -1 分</strong>的惩罚？'),
      renderWidget(st) {
        const opts = [
          { k: 'winner', label: L('คนที่ชนะรอบนั้น (ลงหมดมือ หรือเป็นเจ้าของโต๊ะที่ไม่มีใครล้มได้)', '本轮胜出者（清空手牌或无人压过的台主）') },
          { k: 'all', label: L('ไม่หักใครเลยทุกคนได้แค่บวก', '全员都不扣分') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === 'winner' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'winner'
          ? { ok: true, msg: L('✅ ถูกต้อง! คนที่ชนะรอบไม่เสียแต้มไพ่ในมือ ส่วนคนอื่นโดนใบละ -1', '✅ 正确！轮末胜者免扣余牌分！') }
          : { ok: false, msg: L('❌ คนที่เหลือไพ่ในมือที่ไม่ใช่ผู้ชนะรอบจะโดนลบใบละ -1 แต้มครับ!', '❌ 除本轮胜者外，手牌每张都要 -1 分！') };
      },
    },
  ];
}

function getSplendorDrills() {
  return [
    {
      id: 'spl1',
      title: L('ภารกิจ 1/4: เงื่อนไขหยิบสีซ้ำ 2 เม็ด', '练习 1/4：拿取 2 颗同色条件'),
      prompt: L('ในกองกลางต้องมีอัญมณีสีนั้นอย่างน้อยกี่เม็ดจึงจะหยิบ <strong>2 เม็ดสีเดียวกัน</strong> ได้?', '银行某种宝石至少剩几颗时才能拿取 <strong>2 颗同色</strong>？'),
      renderWidget(st) {
        return `<div class="tut-choice-stack">${['3', '4', '5'].map((n) => `<button type="button" class="tut-sim-btn ${String(st.picked) === n ? (n === '4' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${n}">≥ ${n} ${L('เม็ด', '颗')}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '4'
          ? { ok: true, msg: L('✅ ถูกต้อง! ต้องเหลือในคลังอย่างน้อย 4 เม็ดครับ', '✅ 正确！银行至少需剩 4 颗才可双拿！') }
          : { ok: false, msg: L('❌ ต้องเหลืออย่างน้อย 4 เม็ดจึงหยิบ 2 เม็ดซ้ำได้ครับ', '❌ 必须 ≥ 4 颗才能同色拿 2 颗！') };
      },
    },
    {
      id: 'spl2',
      title: L('ภารกิจ 2/4: กฎจำกัดอัญมณีในมือ', '练习 2/4：手牌宝石上限'),
      prompt: L('เมื่อจบตา คุณถือชิปอัญมณีรวม (รวมทอง ⭐) ได้สูงสุดกี่เม็ด?', '回合结束时手中最多可持有几颗宝石（含黄金）？'),
      renderWidget(st) {
        return `<div class="tut-choice-stack">${['8', '10', '12'].map((n) => `<button type="button" class="tut-sim-btn ${String(st.picked) === n ? (n === '10' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${n}">${n} ${L('เม็ด', '颗')}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '10'
          ? { ok: true, msg: L('✅ ถูกต้อง! ห้ามเกิน 10 เม็ด ถ้าเกินต้องคืนส่วนเกินกลับคลัง', '✅ 正确！上限 10 颗，超出须退还银行。') }
          : { ok: false, msg: L('❌ ขีดจำกัดคือ 10 เม็ดครับ', '❌ 上限是 10 颗宝石！') };
      },
    },
    {
      id: 'spl3',
      title: L('ภารกิจ 3/4: เงื่อนไขขุนนาง (+3 VP)', '练习 3/4：贵族造访条件'),
      prompt: L('ป้าย <strong>ขุนนาง (Noble)</strong> นับจากอะไรในการเชิญมาหา?', '满足 <strong>贵族</strong> 条件时是计算哪种数量？'),
      renderWidget(st) {
        const opts = [
          { k: 'cards', label: L('นับเฉพาะโบนัสสีจากการ์ดพัฒนาที่ซื้อไว้ (ไม่ใช้ชิปจ่าย)', '只看已购发展卡上的永久宝石颜色标志（不消耗筹码）') },
          { k: 'tokens', label: L('ต้องจ่ายชิปอัญมณีซื้อขุนนางเหมือนการ์ดปกติ', '像买卡一样消耗手里宝石筹码') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === 'cards' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'cards'
          ? { ok: true, msg: L('✅ ถูกต้อง! ขุนนางดูจากโบนัสการ์ดที่ซื้อไว้ และมาหาฟรี +3 VP!', '✅ 正确！贵族仅看发展卡永久颜色，达标免费来访！') }
          : { ok: false, msg: L('❌ ไม่ต้องจ่ายชิปครับ! นับจากสีบนการ์ดพัฒนาที่คุณซื้อไว้เท่านั้น', '❌ 无需消费宝石！仅看发展卡永久标志数！') };
      },
    },
    {
      id: 'spl4',
      title: L('ภารกิจ 4/4: การตัดสินเมื่อคะแนนเท่ากัน', '练习 4/4：平分决胜条件'),
      prompt: L('ถ้าจบเกมมีสองคนได้ <strong>16 VP เท่ากัน</strong> ใครจะเป็นฝ่ายชนะ?', '终局若两人同为 <strong>16 分</strong>，谁获胜？'),
      renderWidget(st) {
        const opts = [
          { k: 'fewer', label: L('คนที่ซื้อการ์ดพัฒนาน้อยใบกว่า (ใช้ประสิทธิภาพสูงกว่า)', '购买发展卡张数较少者') },
          { k: 'more', label: L('คนที่ถือชิปทองเยอะกว่า', '剩余黄金筹码更多者') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === 'fewer' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'fewer'
          ? { ok: true, msg: L('✅ ถูกต้อง! Tiebreaker ของ Splendor คือจำนวนการ์ดที่ซื้อน้อยใบกว่าชนะ!', '✅ 正确！平局看谁购买的发展卡更少！') }
          : { ok: false, msg: L('❌ ตัดสินจากผู้ที่ซื้อการ์ดพัฒนาน้อยใบกว่าครับ', '❌ 按购买发展卡更少者胜出！') };
      },
    },
  ];
}

function getTtrDrills() {
  return [
    {
      id: 'ttr1',
      title: L('ภารกิจ 1/4: แต้มของรางยาว 6 คัน', '练习 1/4：6 节铁路得分'),
      prompt: L('ถ้าคุณสร้างรางยาว <strong>6 คัน</strong> สำเร็จ จะได้กี่คะแนนทันที?', '成功修建一条 <strong>6 节</strong>长的铁路立即得多少分？'),
      renderWidget(st) {
        return `<div class="tut-choice-stack">${['10', '12', '15'].map((n) => `<button type="button" class="tut-sim-btn ${String(st.picked) === n ? (n === '15' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${n}">${n} VP</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '15'
          ? { ok: true, msg: L('✅ ถูกต้อง! ตารางคะแนนราง 1/2/3/4/5/6 = 1/2/4/7/10/15 VP', '✅ 正确！1–6 节铁路对应 1/2/4/7/10/15 分！') }
          : { ok: false, msg: L('❌ ราง 6 คันได้ถึง 15 VP เลยครับ!', '❌ 6 节铁路值 15 分！') };
      },
    },
    {
      id: 'ttr2',
      title: L('ภารกิจ 2/4: กฎหยิบหัวจักร (Locomotive)', '练习 2/4：拿取明牌彩色机车'),
      prompt: L('เมื่อคุณหยิบ <strong>หัวจักร 🚂 ที่หงายอยู่</strong> บนตลาดเป็นใบแรก เทิร์นนี้ทำอะไรต่อได้?', '第一摸拿了<strong>明牌彩色机车 🚂</strong> 后还能干什么？'),
      renderWidget(st) {
        const opts = [
          { k: 'end', label: L('จบเทิร์นทันที (ใช้ครบ 2 สิทธิ์แล้ว)', '立即结束回合（耗尽全部 2 次摸牌机会）') },
          { k: 'one', label: L('จั่วจากกองคว่ำเพิ่มได้อีก 1 ใบ', '还能从暗库再摸 1 张') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === 'end' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'end'
          ? { ok: true, msg: L('✅ ถูกต้อง! หัวจักรหงายหน้านับเป็น 2 สิทธิ์ (แต่ถ้าจั่วได้จากกองคว่ำนับ 1 สิทธิ์)', '✅ 正确！拿明牌机车算作 2 张（暗抽摸到只算 1 张）。') }
          : { ok: false, msg: L('❌ หยิบหัวจักรหงายหน้าจะจบสิทธิ์จั่วทันทีครับ', '❌ 拿取明牌机车会立即结束本次摸牌阶段。') };
      },
    },
    {
      id: 'ttr3',
      title: L('ภารกิจ 3/4: กฎรางคู่ในห้อง 2–3 คน', '练习 3/4：2–3 人局双轨规则'),
      prompt: L('ในห้องเล่น 3 คน เมื่อคู่แข่งวางรางเส้นที่ 1 ของ <strong>Boston ↔ New York</strong> ไปแล้ว คุณสร้างเส้นที่ 2 ได้ไหม?', '在 3 人局中，对手已修了 <strong>Boston ↔ New York</strong> 的其中一条，你还能修另一条吗？'),
      renderWidget(st) {
        const opts = [
          { k: 'no', label: L('ไม่ได้ (เกม 2–3 คนยึดรางคู่ได้แค่เส้นเดียว)', '不能（2–3 人局每组双轨只开放 1 条）') },
          { k: 'yes', label: L('ได้เสมอ', '可以随时修建') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === 'no' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'no'
          ? { ok: true, msg: L('✅ ถูกต้อง! รางคู่เปิดทั้ง 2 เส้นเฉพาะห้อง 4–5 คนเท่านั้น', '✅ 正确！仅 4–5 人局双轨才同时开放。') }
          : { ok: false, msg: L('❌ ห้อง 2–3 คนล็อกรางเส้นที่ 2 ทันทีเพื่อความเข้มข้นครับ', '❌ 2–3 人局会自动封闭另一条双轨！') };
      },
    },
    {
      id: 'ttr4',
      title: L('ภารกิจ 4/4: ทริกเกอร์รอบสุดท้าย', '练习 4/4：触发最终轮条件'),
      prompt: L('เกมจะเข้าสู่ <strong>รอบสุดท้าย</strong> เมื่อผู้เล่นคนหนึ่งเหลือขบวนรถไฟกี่คัน?', '当一名玩家剩余车厢多少节时会触发<strong>最终轮</strong>？'),
      renderWidget(st) {
        return `<div class="tut-choice-stack">${['0', '<=2', '5'].map((n) => `<button type="button" class="tut-sim-btn ${String(st.picked) === n ? (n === '<=2' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${n}">${n === '<=2' ? L('2 คันหรือน้อยกว่า (0, 1, 2)', '2 节或更少 (0/1/2)') : `${n} ${L('คัน', '节')}`}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '<=2'
          ? { ok: true, msg: L('✅ ถูกต้อง! เหลือ 0–2 คันเมื่อไหร่ ทุกคน (รวมเจ้าตัว) จะได้เล่นเพิ่มอีก 1 ตาแล้วนับคะแนน', '✅ 正确！剩余 0–2 节时所有玩家（包括触发者）再走 1 回合后结束！') }
          : { ok: false, msg: L('❌ เกมเข้าสู่รอบสุดท้ายตั้งแต่เหลือ ≤ 2 คัน (0, 1 หรือ 2) ครับ', '❌ 剩余 2 节或更少即触发最终轮！') };
      },
    },
  ];
}

function getSeaSaltDrills() {
  return [
    {
      id: 'ssp1',
      title: L('ภารกิจ 1/4: เงื่อนไขประกาศจบรอบ', '练习 1/4：宣告结束本轮条件'),
      prompt: L('ต้องมีแต้มจากไพ่รวมอย่างน้อยกี่คะแนนจึงจะประกาศ <strong>STOP</strong> หรือ <strong>LAST CHANCE</strong> ได้?', '手中与桌面的牌面分至少达到多少分才能宣告 <strong>STOP</strong> 或 <strong>LAST CHANCE</strong>？'),
      renderWidget(st) {
        return `<div class="tut-choice-stack">${['5', '7', '10'].map((n) => `<button type="button" class="tut-sim-btn ${String(st.picked) === n ? (n === '7' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${n}">${n} ${L('คะแนน', '分')}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '7'
          ? { ok: true, msg: L('✅ ถูกต้อง! ต้องมีอย่างน้อย 7 คะแนนครับ', '✅ 正确！至少需要 7 分才能叫停。') }
          : { ok: false, msg: L('❌ คำตอบที่ถูกคือ 7 คะแนนครับ!', '❌ 正确答案是 7 分！') };
      },
    },
    {
      id: 'ssp2',
      title: L('ภารกิจ 2/4: ความสามารถคู่ปู (Crab + Crab)', '练习 2/4：双蟹对子效果'),
      prompt: L('เมื่อวางคู่ <strong>ปู + ปู</strong> หน้าโต๊ะ คุณจะได้รับสิทธิ์อะไร?', '打出 <strong>螃蟹 + 螃蟹</strong> 后会触发什么效果？'),
      renderWidget(st) {
        const opts = [
          { k: 'discard', label: L('เปิดดูกองทิ้ง 1 กอง แล้วเลือกหยิบไพ่ใบใดก็ได้ 1 ใบ', '翻找一个弃牌堆并任选 1 张收入手牌') },
          { k: 'turn', label: L('ได้เล่นเพิ่มอีก 1 เทิร์นทันที', '立即再进行一个回合') },
          { k: 'steal', label: L('ขโมยไพ่สุ่มจากมือคู่แข่ง', '随机偷取对手 1 张手牌') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === 'discard' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'discard'
          ? { ok: true, msg: L('✅ ถูกต้อง! คู่ปูให้เลือกหยิบการ์ดจากกองทิ้ง 1 ใบ', '✅ 正确！双蟹可从任一弃牌堆挑一张想要的牌！') }
          : { ok: false, msg: L('❌ คู่ปูคือเปิดดูกองทิ้งแล้วหยิบ 1 ใบ (เล่นเพิ่มเป็นของคู่เรือ / ขโมยเป็นฉลาม+นักว่ายน้ำ)', '❌ 双蟹的效果是从弃牌堆任选 1 张（加回合是双船，偷牌是鲨鱼+泳者）。') };
      },
    },
    {
      id: 'ssp3',
      title: L('ภารกิจ 3/4: ปลาดาว (★ Extra Salt)', '练习 3/4：海星 (★ Extra Salt)'),
      prompt: L('ถ้าแนบการ์ด <strong>ปลาดาว</strong> ลงพร้อมคู่เรือใบ จะเกิดอะไรขึ้น?', '将<strong>海星</strong>搭配帆船对子一起打出时会发生什么？'),
      renderWidget(st) {
        const opts = [
          { k: 'trio3', label: L('กลายเป็น Trio ได้ 3 แต้มทันที แต่ไม่ได้เล่นเพิ่มอีก 1 เทิร์น', '变成 3 分三星组合，但取消原本额外的 1 回合效果') },
          { k: 'both', label: L('ได้ทั้ง 3 แต้ม และได้เล่นเพิ่มอีก 1 เทิร์นด้วย', '既拿 3 分又额外多行动 1 回合') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === 'trio3' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'trio3'
          ? { ok: true, msg: L('✅ ถูกต้อง! ปลาดาวเพิ่มคะแนนเป็น 3 แต้ม แต่จะยกเลิกเอฟเฟกต์ของคู่ที่แนบด้วย', '✅ 正确！海星使总分变为 3 分，但会取消原对子的行动效果！') }
          : { ok: false, msg: L('❌ ไม่ได้เอฟเฟกต์คู่ครับ — ปลาดาวจะยกเลิกความสามารถของคู่ที่จับด้วยเพื่อแลกเป็น +2 แต้ม (รวม 3)', '❌ 不会触发原对子效果！海星会取消对子效果以换取 3 分。') };
      },
    },
    {
      id: 'ssp4',
      title: L('ภารกิจ 4/4: การ์ดนางเงือก (Mermaid)', '练习 4/4：美人鱼特殊规则'),
      prompt: L('จะเกิดอะไรขึ้นหากคุณสะสมการ์ด <strong>นางเงือกครบ 4 ใบ</strong>?', '当你集齐 <strong>4 张美人鱼</strong> 时会发生什么？'),
      renderWidget(st) {
        const opts = [
          { k: 'win', label: L('ชนะเกมทั้งหมดทันที ไม่ว่าคะแนนรวมจะเท่าไหร่!', '无视当前分数，直接赢得整局比赛！') },
          { k: 'ten', label: L('ได้โบนัสรอบละ 10 แต้มแล้วเล่นรอบต่อไป', '本轮仅额外加 10 分并继续下一轮') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.k ? (o.k === 'win' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">${o.label}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'win'
          ? { ok: true, msg: L('✅ ถูกต้อง! 4 นางเงือกคือปาฏิหาริย์ที่ชนะเกมทันที!', '✅ 正确！4 张美人鱼直接获得整局胜利！') }
          : { ok: false, msg: L('❌ นางเงือก 4 ใบชนะเกมทั้งหมดทันทีโดยไม่ต้องนับแต้มเป้าหมายครับ!', '❌ 集齐 4 张美人鱼直接赢得整场胜利！') };
      },
    },
  ];
}

function getArchitectsDrills() {
  return [
    {
      id: 'a1',
      title: L('ภารกิจ 1/4: คำนวณพลังการวางคนงานซ้อนทับ', '练习 1/4：工人堆叠收益计算'),
      prompt: L('คุณมีคนงานวางอยู่ที่ <strong>โรงกษาปณ์ (Silversmith)</strong> อยู่แล้ว 2 ตัว และวางเพิ่มอีก 1 ตัวเป็นตัวที่ 3 — รอบนี้คุณจะได้รับกี่เหรียญเงิน?', '你在<strong>银匠铺</strong>已有 2 名工人，本回合再派第 3 名工人前往 —— 这回合总共拿几银？'),
      renderWidget(st) {
        return `<div class="tut-choice-stack">${['3', '4', '5'].map((n) => `<button type="button" class="tut-sim-btn ${String(st.picked) === n ? (n === '4' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${n}">${n} ${L('เหรียญเงิน', '银币')}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '4'
          ? { ok: true, msg: L('✅ ถูกต้อง! โรงกษาปณ์ให้ 1 + จำนวนคนงานทั้งหมด (1 + 3 = 4 เงิน)!', '✅ 正确！银匠铺固定产出 1 + 己方总工人数（1 + 3 = 4 银）！') }
          : { ok: false, msg: L('❌ สูตรโรงกษาปณ์คือ 1 + จำนวนคนงานของคุณ (1 + 3 = 4 เงิน) ครับ!', '❌ 银匠铺规则是 1 + 己方总工人数（1 + 3 = 4 银）！') };
      },
    },
    {
      id: 'a2',
      title: L('ภารกิจ 2/4: กฎเกณฑ์คุณธรรม', '练习 2/4：美德轨行动限制'),
      prompt: L('หากคุณธรรมของคุณลดลงไปอยู่ที่ <strong>ระดับ 4</strong> ข้อจำกัดใดจะเริ่มทำงานทันที?', '当你的美德值跌至 <strong>4</strong> 时，会立刻触发什么限制？'),
      renderWidget(st) {
        const opts = [
          { id: 'cath', txt: L('🚫 ห้ามร่วมสร้างมหาวิหาร (ต้องคุณธรรม ≥ 5)', '🚫 禁止捐建大教堂（需美德 ≥ 5）') },
          { id: 'bm', txt: L('🚫 ห้ามเข้าตลาดมืดและด่านภาษี', '🚫 禁止进入黑市和征税亭') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.id ? (o.id === 'cath' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.id}">${o.txt}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'cath'
          ? { ok: true, msg: L('✅ ถูกต้อง! คุณธรรม ≤4 เข้ามหาวิหารไม่ได้ ส่วน ≥10 จะเข้าตลาดมืด/ด่านภาษีไม่ได้!', '✅ 正确！美德 ≤4 禁建大教堂，而 ≥10 才禁入黑市和征税亭！') }
          : { ok: false, msg: L('❌ ที่ระดับ ≤4 คุณยังเข้าตลาดมืดได้ปกติ แต่จะสร้างมหาวิหารไม่ได้ครับ!', '❌ 美德 ≤4 仍可去黑市，只是不能再捐建大教堂！') };
      },
    },
    {
      id: 'a3',
      title: L('ภารกิจ 3/4: Black Market Reset & คุก', '练习 3/4：黑市重置与监狱惩罚'),
      prompt: L('เมื่อเกิด <strong>Black Market Reset</strong> ผู้เล่นที่มีคนงานอยู่ในคุก <strong>มากที่สุด</strong> จะโดนบทลงโทษใด?', '触发<strong>黑市重置</strong>时，监狱中己方工人<strong>最多</strong>的玩家会受到什么惩罚？'),
      renderWidget(st) {
        const opts = [
          { id: 'debt', txt: L('📜 รับการ์ดหนี้ 1 ใบ (หากไม่จ่ายคืน โดน -2 VP ตอนจบเกม)', '📜 拿 1 张债务卡（未还则终局 -2 分）') },
          { id: 'skip', txt: L('⏭️ ข้ามตาเล่น 1 รอบ', '⏭️ 跳过 1 回合行动') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.id ? (o.id === 'debt' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.id}">${o.txt}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'debt'
          ? { ok: true, msg: L('✅ แม่นมาก! และคนที่มีในคุก ≥3 ตัวจะเสีย -1 คุณธรรมด้วย (รีบไปป้อมยามปล่อยตัวฟรีซะ!)', '✅ 精准！此外狱中 ≥3 人的玩家还会 -1 美德（记得及时去卫兵所免费放人）！') }
          : { ok: false, msg: L('❌ เกมนี้ไม่เสียเทิร์น แต่คนติดคุกมากสุดจะได้รับ การ์ดหนี้ (-2 VP) ครับ!', '❌ 不会跳过回合，但狱中人数最多者会得到 1 张债务卡（-2 分）！') };
      },
    },
    {
      id: 'a4',
      title: L('ภารกิจ 4/4: เกมจบเมื่อไหร่?', '练习 4/4：如何触发终局？'),
      prompt: L('เงื่อนไขใดที่ทำให้เข้าสู่รอบสุดท้ายของเกม Architects of the West Kingdom?', '以下哪项条件会触发《西国建筑师》的最终轮？'),
      renderWidget(st) {
        const opts = [
          { id: 'guild', txt: L('🏰 ช่องในหอสมาคมช่าง (Guildhall) เต็มครบตามจำนวนผู้เล่น', '🏰 行会大厅（Guildhall）格位按人数全部填满') },
          { id: 'vp20', txt: L('⭐ มีคนทำคะแนนถึง 20 VP', '⭐ 有人率先达到 20 分') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.id ? (o.id === 'guild' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.id}">${o.txt}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'guild'
          ? { ok: true, msg: L('🎉 ครบทั้ง 4 ด่านแล้ว! เมื่อหอสมาคมเต็มทุกคนที่เหลือจะได้เล่นอีกคนละ 1 ตา แล้วนับคะแนน 7 หมวด!', '🎉 通关全部 4 关！行会填满后其余玩家各享最终 1 回合，随后进入 7 项终局计分！') }
          : { ok: false, msg: L('❌ เกมนี้ไม่ได้จบที่ 20 แต้ม แต่จบเมื่อช่องใน หอสมาคมช่าง (Guildhall) เต็มครับ!', '❌ 本作不按分数线结束，而是行会大厅填满时触发终局！') };
      },
    },
  ];
}

function getManilaDrills() {
  return [
    {
      id: 'm1',
      title: L('ภารกิจ 1/4: กฎจัดตำแหน่งเริ่มต้นของเรือ 3 ลำ', '练习 1/4：港务长布船起点规则'),
      prompt: L('คุณชนะประมูลเจ้าท่า! ชุดตำแหน่งเรือทั้ง 3 ลำใดที่ <strong>ถูกต้องตามกติกา</strong> (แต่ละลำ 0–5, ผลรวม = 9)?', '你竞拍成为港务长！以下哪组 3 艘船起始格数<strong>符合规则</strong>（每艘 0–5，合计 = 9）？'),
      renderWidget(st) {
        const opts = [
          { id: 'a', txt: '5, 3, 1 (= 9)' },
          { id: 'b', txt: '6, 2, 1 (= 9)' },
          { id: 'c', txt: '4, 4, 3 (= 11)' },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.id ? (o.id === 'a' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.id}">${o.txt}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'a'
          ? { ok: true, msg: L('✅ ถูกต้อง! ทุกเรืออยู่ระหว่าง 0–5 และรวมกันได้ 9 พอดี', '✅ 正确！每艘都在 0–5 之间且总和恰好为 9。') }
          : { ok: false, msg: L('❌ แต่ละลำวางได้สูงสุดแค่ช่อง 5 และผลรวมต้องเท่ากับ 9 พอดี!', '❌ 每艘船最多放 5 格，且 3 艘合计必须等于 9！') };
      },
    },
    {
      id: 'm2',
      title: L('ภารกิจ 2/4: ช่องอันตรายของโจรสลัด!', '练习 2/4：海盗触发格是哪一格？'),
      prompt: L('เรือสินค้าต้องจอดตรงช่องหมายเลขใด โจรสลัดจึงจะบุกขึ้นเรือหรือปล้นสินค้าได้?', '货船停在哪一格时，海盗可以登船或洗劫货物？'),
      renderWidget(st) {
        return `<div class="tut-choice-stack">${['12', '13', '14'].map((n) => `<button type="button" class="tut-sim-btn ${String(st.picked) === n ? (n === '13' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${n}">${L(`ช่อง ${n}`, `第 ${n} 格`)}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '13'
          ? { ok: true, msg: L('✅ แม่นมาก! ช่อง 13 คือแนวหินโจรสลัด ส่วนช่อง 14 คือเข้าท่าเรือมะนิลาปลอดภัย!', '✅ 精准！第 13 格是海盗埋伏区，到达 14 格才安全进港！') }
          : { ok: false, msg: L('❌ คำตอบคือ ช่อง 13 พอดี! (14 คือถึงท่าเรือแล้ว, ≤12 คือจมลงอู่)', '❌ 正确格是第 13 格！（14 格已安全进港，≤12 格进修船厂）') };
      },
    },
    {
      id: 'm3',
      title: L('ภารกิจ 3/4: กฎบริษัทประกันภัย (+10 เปโซ)', '练习 3/4：保险公司的收益与风险'),
      prompt: L('เมื่อวางลูกน้องที่บริษัทประกันภัย คุณได้เงินฟรีทันที +10 เปโซ แต่ต้องรับผิดชอบอะไรตอนจบรอบ?', '派人进保险公司立得 +10 比索，但本航次结束时必须承担什么支出？'),
      renderWidget(st) {
        const opts = [
          { id: 'shipyard', txt: L('จ่ายรางวัลให้ช่องอู่ซ่อมเรือ (Shipyard) ที่เรือล่ม', '赔付所有修船厂 (Shipyard) 失事格奖金') },
          { id: 'harbor', txt: L('จ่ายรางวัลให้ช่องท่าเรือ (Harbor) ที่เรือเข้าท่า', '支付所有港口 (Harbor) 进港奖金') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.id ? (o.id === 'shipyard' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.id}">${o.txt}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'shipyard'
          ? { ok: true, msg: L('✅ ถูกต้อง! ถ้าเรือเข้าท่าหมด 3 ลำ คุณเก็บ 10 เปโซเข้ากระเป๋าฟรีๆ เลย!', '✅ 正确！如果 3 艘船全部安全进港，10 比索全额净赚！') }
          : { ok: false, msg: L('❌ บริษัทประกันภัยจ่ายค่าซ่อมเรือให้ช่องอู่ซ่อมเรือ (Shipyard) เท่านั้นครับ!', '❌ 保险公司只赔付进修船厂 (Shipyard) 的失事船只！') };
      },
    },
    {
      id: 'm4',
      title: L('ภารกิจ 4/4: เงื่อนไขจบเกม Manila', '练习 4/4：马尼拉终局触发条件'),
      prompt: L('เกม Manila จะจบลงทันทีเมื่อมีสินค้าใดบนกระดานตลาดมืดราคาขึ้นไปแตะกี่เปโซ?', '黑市行情表中任意一种货物达到多少比索时，游戏立刻结束？'),
      renderWidget(st) {
        return `<div class="tut-choice-stack">${['20', '30', '50'].map((n) => `<button type="button" class="tut-sim-btn ${String(st.picked) === n ? (n === '30' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${n}">${n} ${L('เปโซ', '比索')}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '30'
          ? { ok: true, msg: L('🎉 ครบทั้ง 4 ข้อแล้ว! 0 → 5 → 10 → 20 → 30 เปโซ พร้อมลุยอ่าวมะนิลาได้เลย!', '🎉 全部通关！黑市阶梯 0 → 5 → 10 → 20 → 30 比索，准备起航吧！') }
          : { ok: false, msg: L('❌ ราคาสูงสุดบนกระดานตลาดมืดคือ 30 เปโซครับ!', '❌ 黑市最高价是 30 比索！') };
      },
    },
  ];
}

function getSharkDrills() {
  return [
    {
      id: 's1',
      title: L('ภารกิจ 1/4: คำนวณราคาหุ้นจากกลุ่มตึก', '练习 1/4：根据楼群计算股价'),
      prompt: L('บริษัทสีแดงมีกลุ่มตึกติดกัน <strong>4 หลัง</strong> หนึ่งกลุ่ม และอีกกลุ่มติดกัน <strong>3 หลัง</strong> (รวมมีตึกเดี่ยวอีก 1 หลัง) — ราคาหุ้นแดงคือกี่พันดอลลาร์?', '绯红公司有 1 处 <strong>4连楼</strong>、1 处 <strong>3连楼</strong>，以及 1 栋孤立独楼 —— 当前红股价是多少？'),
      renderWidget(st) {
        return `<div class="tut-choice-stack">${['$4K', '$7K', '$8K'].map((v) => `<button type="button" class="tut-sim-btn ${st.picked === v ? (v === '$7K' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${v}">${v}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '$7K'
          ? { ok: true, msg: L('✅ ถูกต้อง! นับเฉพาะกลุ่ม ≥2 หลัง (4 + 3 = $7K) ตึกเดี่ยวไม่นับเพิ่มราคา!', '✅ 正确！仅计算 ≥2 栋的连片楼群 (4 + 3 = $7K)，孤楼不计价！') }
          : { ok: false, msg: L('❌ ตึกเดี่ยวขนาด 1 ไม่นับรวมในราคาหุ้น — ต้องเป็น 4 + 3 = $7K ครับ!', '❌ 孤立单楼不计入股价，应为 4 + 3 = $7K！') };
      },
    },
    {
      id: 's2',
      title: L('ภารกิจ 2/4: กฎฉลามกลืนกิจการ (Takeover)', '练习 2/4：鲨鱼吞并判定'),
      prompt: L('กลุ่มสีน้ำเงินขนาด <strong>3 หลัง</strong> ขยายเพิ่ม 1 หลังเป็น <strong>4 หลัง</strong> ไปติดกับกลุ่มสีเขียวขนาด <strong>3 หลัง</strong> — จะเกิดอะไรขึ้น?', '蔚蓝 <strong>3连楼</strong> 扩建到 <strong>4连楼</strong> 并紧邻翡翠 <strong>3连楼</strong> —— 会发生什么？'),
      renderWidget(st) {
        const opts = [
          { id: 'swallow', txt: L('🦈 น้ำเงินกลืนเขียว! ตึกเขียว 3 หลังหายไปและผู้ถือหุ้นเขียวต้องจ่ายคืนธนาคาร', '🦈 蓝吞并绿！绿 3 栋楼被移除且绿股股东按跌幅赔钱') },
          { id: 'illegal', txt: L('🚫 วางไม่ได้ ผิดกติกา', '🚫 违反规则，禁止放置') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.id ? (o.id === 'swallow' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.id}">${o.txt}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'swallow'
          ? { ok: true, msg: L('✅ เยี่ยมมาก! เพราะ 4 > 3 กลุ่มที่ใหญ่กว่ากลืนกลุ่มต่างสีที่เล็กกว่าทันที!', '✅ 完美！因为 4 > 3，严格更大的楼群会吞并移除相邻的较小异色楼群！') }
          : { ok: false, msg: L('❌ วางได้ครับ! ห้ามชนเฉพาะกลุ่มที่ "เท่ากันหรือใหญ่กว่า" แต่ 4 ใหญ่กว่า 3 จึงกลืนได้เลย!', '❌ 可以放！只有等于或更大时才禁止，4 > 3 会直接吞并！') };
      },
    },
    {
      id: 's3',
      title: L('ภารกิจ 3/4: โควตาซื้อหุ้นต่อตา', '练习 3/4：每回合购股上限'),
      prompt: L('ใน 1 ตาของคุณ (รวมก่อนและหลังทอยลูกเต๋า) สามารถซื้อหุ้นได้สูงสุดกี่ใบ?', '在你自己的 1 个回合内（含掷骰前后），最多可买几股？'),
      renderWidget(st) {
        return `<div class="tut-choice-stack">${['3', '5', '10'].map((n) => `<button type="button" class="tut-sim-btn ${String(st.picked) === n ? (n === '5' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${n}">${n} ${L('ใบ (ขายได้ไม่จำกัด)', '股（卖出不限）')}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === '5'
          ? { ok: true, msg: L('✅ ถูกต้อง! ซื้อได้สูงสุด 5 ใบ/ตา แต่ขายหุ้นทำกำไรได้ไม่จำกัดจำนวน!', '✅ 正确！每回合最多买 5 股，卖出则不限数量！') }
          : { ok: false, msg: L('❌ โควตาซื้อหุ้นสูงสุดคือ 5 ใบต่อตาครับ!', '❌ 每回合最多购买 5 股！') };
      },
    },
    {
      id: 's4',
      title: L('ภารกิจ 4/4: ตึกดำพิเศษ (รุ่นใหม่ 2022)', '练习 4/4：2022 新版黑塔效果'),
      prompt: L('เมื่อทอยได้ ⬛ ตึกดำพิเศษและวางลงช่องเดี่ยวๆ คุณจะได้โบนัสทันทีอย่างไร?', '掷出 ⬛ 黑塔并孤立放置时，你会立刻获得什么奖励？'),
      renderWidget(st) {
        const opts = [
          { id: 'maxcash', txt: L('รับเงินสดเท่าราคาหุ้นบริษัทที่แพงที่สุด + ตึกดำจะแปลงสีเมื่อมีบริษัทมาเชื่อม!', '获得等同当前最高股价的现金 + 日后被相连公司吸收变色！') },
          { id: 'block', txt: L('ไม่ได้เงิน เป็นเพียงตึกบล็อกถาวร', '无现金奖励，仅作永久路障') },
        ];
        return `<div class="tut-choice-stack">${opts.map((o) => `<button type="button" class="tut-sim-btn ${st.picked === o.id ? (o.id === 'maxcash' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.id}">${o.txt}</button>`).join('')}</div>`;
      },
      evaluate(ch) {
        return ch === 'maxcash'
          ? { ok: true, msg: L('🎉 ผ่านครบ 4 ด่าน Shark แล้ว! (ส่วนตึกเทา ⬜ คือตึกบล็อกถาวร) พร้อมลุยตลาดหุ้นได้เลย!', '🎉 通关全部 4 关！（灰塔 ⬜ 才是永久路障）现在去纵横股市吧！') }
          : { ok: false, msg: L('❌ อันนั้นคือตึกเทา (⬜) ครับ — ตึกดำ (⬛) ให้เงินสดเท่าราคาหุ้นแพงสุดและดูดเชื่อมสีได้!', '❌ 那是灰塔 (⬜) 的效果；黑塔 (⬛) 会奖最高股价现金且可被公司吸收！') };
      },
    },
  ];
}

function getViticultureDrills() {
  return [
    {
      id: 'v1',
      title: L('ภารกิจ 1/4: เลือกแถวตื่นนอนรับคนงานฟรี!', '练习 1/4：选择起床顺位，白嫖额外工人！'),
      prompt: L(
        'ฤดูใบไม้ผลิมาถึงแล้ว! ปีนี้คุณอยากได้ <strong>คนงานเทาชั่วคราวเพิ่ม 1 ตัว</strong> เพื่อทำงานได้เยอะขึ้น — คลิกเลือกแถวตื่นนอนที่ถูกต้องด้านล่าง:',
        '春季到了！今年你非常想要 <strong>1 名临时灰工人</strong> 来多执行一个行动 —— 请点击下方正确的起床顺位：'
      ),
      renderWidget(state) {
        const rows = [
          { r: 1, txt: L('แถว 1: เล่นก่อน (ไม่มีโบนัส)', '1号：最先行动（无奖励）') },
          { r: 2, txt: L('แถว 2: จั่วการ์ดต้นองุ่น 1 ใบ', '2号：抽 1 张葡萄藤卡') },
          { r: 4, txt: L('แถว 4: รับ +1 ลีรา', '4号：获得 +1 里拉') },
          { r: 6, txt: L('แถว 6: รับ +1 คะแนน (VP)', '6号：获得 +1 胜利分') },
          { r: 7, txt: L('แถว 7: รับคนงานเทาชั่วคราว 1 ตัว (เฉพาะปีนี้)', '7号：获得 1 名临时灰工人（仅今年）') },
        ];
        return `
          <div class="tut-drill-board">
            <div class="tut-drill-subhdr">🌅 ${L('ตารางตื่นนอน (คลิกเลือก 1 แถว)', '起床顺位表（点击选择 1 行）')}</div>
            <div class="tut-choice-stack">
              ${rows
                .map(
                  (x) => `
                <button type="button" class="tut-sim-btn ${state.picked === x.r ? (x.r === 7 ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${x.r}">
                  <span class="tut-sim-num">${x.r}</span>
                  <span>${x.txt}</span>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `;
      },
      evaluate(choice) {
        if (Number(choice) === 7) {
          return {
            ok: true,
            msg: L(
              '✅ ถูกต้อง! แถว 7 แม้จะได้เล่นทีหลังสุด แต่ได้คนงานเทาเพิ่ม 1 ตัวฟรีทันทีตลอดปีนี้ คุ้มมากเวลาต้องทั้งปลูกและทำไวน์!',
              '✅ 正确！7 号顺位虽然最后行动，但立即白得 1 名临时灰工人，在需要同时种植和酿酒的年份超值！'
            ),
          };
        }
        return {
          ok: false,
          msg: L(
            '💡 ยังไม่ใช่แถวนี้! ลองดูแถวล่างสุดที่มีรูปคนงานสีเทา (แถว 7) นะ',
            '💡 还不对哦！请找最下方写着「临时灰工人」的那一行（7 号）。'
          ),
        };
      },
    },
    {
      id: 'v2',
      title: L('ภารกิจ 2/4: ช่องแอ็กชันเต็มหมดแล้ว ทำยังไงดี?', '练习 2/4：行动格全被占满了怎么办？'),
      prompt: L(
        'คู่แข่งวางคนงานปิดช่อง <strong>"ปลูกต้นองุ่น (Plant Vine)"</strong> เต็มทุกช่องแล้ว! แต่คุณยังมีคนงานปกติและ <strong>Grande Worker</strong> เหลืออยู่ — เลือกคนงานที่ลงทับได้แล้วคลิกช่องปลูกองุ่น!',
        '对手已经把<strong>「种植葡萄藤 (Plant Vine)」</strong>的格子全部占满了！你手头还有普通工人和 <strong>大工人 (Grande)</strong> —— 请先选对工人，再点击种植格！'
      ),
      renderWidget(state) {
        const pickedWorker = state.worker || null;
        return `
          <div class="tut-drill-board">
            <div class="tut-drill-subhdr">1️⃣ ${L('เลือกคนงานของคุณ:', '第 1 步：选择你的工人')}</div>
            <div class="tut-drill-row">
              <button type="button" class="tut-sim-pill ${pickedWorker === 'regular' ? 'is-selected' : ''}" data-drill-worker="regular">
                👤 ${L('คนงานปกติ (Regular)', '普通工人 (Regular)')}
              </button>
              <button type="button" class="tut-sim-pill ${pickedWorker === 'grande' ? 'is-selected is-gold' : ''}" data-drill-worker="grande">
                👑 ${L('คนงานตัวใหญ่ (Grande)', '大工人 (Grande)')}
              </button>
            </div>
            <div class="tut-drill-subhdr" style="margin-top:10px">2️⃣ ${L('คลิกวางบนช่องแอ็กชัน:', '第 2 步：点击放置到行动格')}</div>
            <div class="tut-viti-slot-sim">
              <div class="tut-viti-slot-title">☀️ ${L('ปลูกต้นองุ่น (Plant Vine)', '种植葡萄藤 (Plant Vine)')}</div>
              <div class="tut-viti-ovals">
                <span class="tut-oval-taken">🔴 ${L('เต็มแล้ว', '已占')}</span>
                <span class="tut-oval-taken">🔵 ${L('เต็มแล้ว', '已占')}</span>
                <button type="button" class="tut-sim-btn ${state.solved ? 'is-correct' : ''}" data-drill-choice="place_plant">
                  ${state.solved ? '👑 ' + L('วาง Grande Worker สำเร็จ!', '成功叠放大工人！') : '📍 ' + L('คลิกวางคนงานที่ช่องนี้', '点击放工人到此行动')}
                </button>
              </div>
            </div>
          </div>
        `;
      },
      evaluate(choice, state) {
        if (!state.worker) {
          return {
            ok: false,
            msg: L('👆 กรุณาคลิกเลือกคนงานด้านบนก่อน (ข้อ 1) แล้วค่อยคลิกวางที่ช่องนะ!', '👆 请先点击上方第 1 步选择一个工人，再点击放置！'),
          };
        }
        if (state.worker === 'regular') {
          return {
            ok: false,
            msg: L(
              '❌ คนงานปกติไม่สามารถลงช่องที่เต็มแล้วได้! ลองเปลี่ยนไปเลือก 👑 Grande Worker ดูสิ',
              '❌ 普通工人不能放在已满的行动格！请改选 👑 大工人 (Grande) 再放。'
            ),
          };
        }
        return {
          ok: true,
          msg: L(
            '✅ เยี่ยมมาก! Grande Worker สามารถวางทับช่องแอ็กชันที่เต็มแล้วได้เสมอ (แต่จะไม่ได้โบนัสของช่องพิเศษ)',
            '✅ 太棒了！大工人 (Grande) 永远可以无视满员叠放到任意行动格（但不触发奖励格加成）。'
          ),
        };
      },
    },
    {
      id: 'v3',
      title: L('ภารกิจ 3/4: ผสมไวน์โรเซ่ให้ตรงใบสั่งซื้อ!', '练习 3/4：调配桃红酒满足订单要求！'),
      prompt: L(
        'คุณมี<strong>ห้องบ่มกลาง (จุสูงสุด 6)</strong> และองุ่นบนแท่นบีบ: <strong>🔴 แดงค่า 3</strong> กับ <strong>⚪ ขาวค่า 2</strong> — ใบสั่งซื้อต้องการ <strong>ไวน์โรเซ่ค่า ≥4</strong> ต้องเลือกวิธีทำไวน์แบบไหน?',
        '你已建<strong>中型酒窖（上限 6）</strong>，压榨盘上有 <strong>🔴 红葡萄 3 级</strong> 与 <strong>⚪ 白葡萄 2 级</strong>。订单要求 <strong>桃红酒 ≥4 级</strong>，应该选哪种酿法？'
      ),
      renderWidget(state) {
        const opts = [
          { k: 'red', txt: L('🍷 ทำไวน์แดงค่า 3 (ใช้แดง 3 อย่างเดียว)', '🍷 只用红葡萄 3 酿成 3 级红葡萄酒') },
          { k: 'blush', txt: L('🌸 ผสมไวน์โรเซ่ค่า 5 (ใช้แดง 3 + ขาว 2)', '🌸 混合红 3 + 白 2 酿成 5 级桃红酒 (Blush)') },
          { k: 'sparkling', txt: L('🥂 ทำสปาร์กลิงไวน์ (ต้องแดง 2 ลูก + ขาว 1 ลูก & ห้องบ่มใหญ่)', '🥂 酿起泡酒（需 2 红 + 1 白且有大型酒窖）') },
        ];
        return `
          <div class="tut-drill-board">
            <div class="tut-choice-stack">
              ${opts
                .map(
                  (o) => `
                <button type="button" class="tut-sim-btn ${state.picked === o.k ? (o.k === 'blush' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">
                  ${o.txt}
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `;
      },
      evaluate(choice) {
        if (choice === 'blush') {
          return {
            ok: true,
            msg: L(
              '✅ ถูกต้องเป๊ะ! แดง 3 + ขาว 2 = ไวน์โรเซ่ค่า 5 เก็บในห้องบ่มกลางได้พอดี (ไม่เกิน 6) และส่งออเดอร์โรเซ่ ≥4 ได้เลย!',
              '✅ 完全正确！红 3 + 白 2 = 5 级桃红酒，正好放进中型酒窖（上限 6），可直接交付桃红 ≥4 订单！'
            ),
          };
        }
        return {
          ok: false,
          msg: L(
            '💡 จำง่ายๆ: ไวน์โรเซ่ (Blush) = องุ่นแดง 1 + องุ่นขาว 1 (บวกค่ารวมกัน, ต้อง ≥4 และมีห้องบ่มกลาง)!',
            '💡 记住配方：桃红酒 (Blush) = 1 颗红葡萄 + 1 颗白葡萄（点数相加，需 ≥4 且有中型酒窖）！'
          ),
        };
      },
    },
    {
      id: 'v4',
      title: L('ภารกิจ 4/4: ปิดเกมทะลุ 20 คะแนน!', '练习 4/4：精准冲刺 20 分锁定胜局！'),
      prompt: L(
        'ฤดูหนาวปีที่ 6 ตอนนี้คุณมี <strong>16 VP</strong> และมีไวน์พร้อมส่งออเดอร์มูลค่า <strong>+3 VP</strong> — ช่องส่งออเดอร์เหลือ 2 วงรีว่าง คลิกเลือกวงรีที่จะทำให้คุณแตะ <strong>20 VP</strong> ทันที!',
        '第 6 年冬季！你目前 <strong>16 VP</strong>，手头有一张 <strong>+3 VP</strong> 订单且酒已齐备 —— 交付订单有 2 个空位，点击哪个格子能让你立刻冲上 <strong>20 VP</strong>？'
      ),
      renderWidget(state) {
        return `
          <div class="tut-drill-board">
            <div class="tut-drill-row">
              <button type="button" class="tut-sim-btn ${state.picked === 'bonus' ? 'is-correct' : ''}" data-drill-choice="bonus">
                ⭐ ${L('วงรีโบนัส: ส่งออเดอร์ + รับเพิ่ม +1 VP', '奖励格：交付订单 + 额外 +1 VP')}
              </button>
              <button type="button" class="tut-sim-btn ${state.picked === 'normal' ? 'is-wrong' : ''}" data-drill-choice="normal">
                ⚪ ${L('วงรีปกติ: ส่งออเดอร์ 1 ใบ', '普通格：交付 1 张订单')}
              </button>
            </div>
          </div>
        `;
      },
      evaluate(choice) {
        if (choice === 'bonus') {
          return {
            ok: true,
            msg: L(
              '🎉 16 + 3 + 1 = 20 VP! ช่องโบนัส (วงรีที่มีไอคอนพิเศษ) มักเป็นตัวตัดสินแพ้ชนะในเกมวิถีแห่งไวน์เสมอ!',
              '🎉 16 + 3 + 1 = 20 VP！抢占带额外图标的奖励格，往往是《葡萄园》致胜的关键！'
            ),
          };
        }
        return {
          ok: false,
          msg: L(
            '💡 วงรีปกติจะได้แค่ 16 + 3 = 19 VP! ลองคลิกวงรีโบนัสที่แจก +1 VP เพิ่มสิ!',
            '💡 普通格只能拿到 16 + 3 = 19 VP！请点击附带 +1 VP 的奖励格！'
          ),
        };
      },
    },
  ];
}

function getAzulDrills() {
  return [
    {
      id: 'a1',
      title: L('ภารกิจ 1/4: กฎหยิบกระเบื้อง + สีตัวแทน (Wild)', '练习 1/4：拿砖规则与强制附带百搭砖'),
      prompt: L(
        'รอบที่ 1 สี Wild คือ <strong>สีม่วง ✦</strong> บนจานหยิบมี <strong>น้ำเงิน 2, ม่วง(Wild) 1, แดง 1</strong> — คุณอยากได้กระเบื้องมากที่สุด (3 ชิ้นในตาเดียว!) คลิกเลือกสีที่จะหยิบ:',
        '第 1 轮百搭色是<strong>紫色 ✦</strong>。工厂圆盘上有<strong>蓝 2、紫(百搭) 1、红 1</strong> —— 想一回合拿走最多花砖（共 3 枚！），请点击要拿的颜色：'
      ),
      renderWidget(state) {
        const tiles = [
          { k: 'blue', label: L('เลือกสีน้ำเงิน (2 ชิ้น)', '选蓝色 (2枚)'), html: miniDiamond('blue') + miniDiamond('blue') },
          { k: 'purple', label: L('เลือกสีม่วง Wild (1 ชิ้น)', '单选紫色百搭 (1枚)'), html: miniDiamond('purple', { wild: true }) },
          { k: 'red', label: L('เลือกสีแดง (1 ชิ้น)', '选红色 (1枚)'), html: miniDiamond('red') },
        ];
        return `
          <div class="tut-drill-board">
            <div class="tut-drill-subhdr">🍽️ ${L('จานหยิบกระเบื้อง (Wild รอบนี้: ม่วง ✦)', '工厂圆盘（本轮百搭：紫 ✦）')}</div>
            <div class="tut-drill-row">
              ${tiles
                .map(
                  (tItem) => `
                <button type="button" class="tut-sim-tile-btn ${state.picked === tItem.k ? (tItem.k === 'blue' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${tItem.k}">
                  <div class="tut-tiles-row">${tItem.html}</div>
                  <span>${tItem.label}</span>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `;
      },
      evaluate(choice) {
        if (choice === 'blue') {
          return {
            ok: true,
            msg: L(
              '✅ ถูกต้อง! เลือกสีน้ำเงินได้ น้ำเงิน 2 + สีม่วง Wild พ่วงอัตโนมัติอีก 1 = 3 ชิ้นเต็มๆ! (ส่วนแดง 1 จะตกไปลานกลาง)',
              '✅ 正确！选蓝色可拿走 2 枚蓝砖 + 自动附带 1 枚紫色百搭砖 = 共 3 枚！（红 1 移到桌面中央）'
            ),
          };
        }
        if (choice === 'purple') {
          return {
            ok: false,
            msg: L(
              '❌ ผิดกติกา! ห้ามหยิบสี Wild เดี่ยวตราบใดที่ยังมีสีอื่นอยู่ในจานนั้น ต้องเลือกสีปกติก่อนแล้วจะได้ Wild พ่วงฟรี 1 ชิ้น!',
              '❌ 违规！只要盘里还有其他颜色，就不能单独拿百搭色！选普通色才能免费附带 1 枚百搭砖！'
            ),
          };
        }
        return {
          ok: false,
          msg: L('💡 เลือกสีแดงได้แค่ แดง 1 + ม่วง Wild 1 = 2 ชิ้น ลองเลือกสีน้ำเงินจะได้ถึง 3 ชิ้นเลย!', '💡 选红色只能拿 红 1 + 紫百搭 1 = 2 枚；选蓝色能拿 3 枚哦！'),
        };
      },
    },
    {
      id: 'a2',
      title: L('ภารกิจ 2/4: วางให้ติดกันเพื่อรับแต้มคูณ!', '练习 2/4：连片铺设赚取最高即时分！'),
      prompt: L(
        'บน<strong>ดาวสีน้ำเงิน</strong> คุณวางช่อง <strong>#2</strong> และ <strong>#4</strong> ไว้แล้ว! ตอนนี้คุณถือ น้ำเงิน 2 + ม่วง Wild 1 (= รวม 3 ชิ้น) — คลิกช่องที่จะได้ <strong>+3 คะแนนทันที</strong>!',
        '在<strong>蓝色星</strong>上，你已经铺好了 <strong>#2</strong> 和 <strong>#4</strong> 格！手头有 蓝 2 + 紫百搭 1（合计 3 枚）—— 点击哪一格能立即拿 <strong>+3 分</strong>？'
      ),
      renderWidget(state) {
        const slots = [
          { k: '1', txt: '#1', sub: L('ช่องว่าง (ไม่ติดใคร)', '空位（孤立）'), placed: false },
          { k: '2', txt: '#2 ✓', sub: L('วางแล้ว', '已铺'), placed: true },
          { k: '3', txt: '#3', sub: L('เชื่อม #2 กับ #4!', '连接 #2 与 #4！'), placed: false },
          { k: '4', txt: '#4 ✓', sub: L('วางแล้ว', '已铺'), placed: true },
          { k: '6', txt: '#6', sub: L('แพงเกิน (ต้อง 6 ชิ้น)', '需 6 枚（不够）'), placed: false },
        ];
        return `
          <div class="tut-drill-board">
            <div class="tut-drill-row">
              ${slots
                .map(
                  (s) => `
                <button type="button" class="tut-sim-tile-btn ${s.placed ? 'is-placed' : ''} ${state.picked === s.k ? (s.k === '3' ? 'is-correct' : 'is-wrong') : ''}" ${s.placed ? 'disabled' : ''} data-drill-choice="${s.k}">
                  <strong>${s.txt}</strong>
                  <small>${s.sub}</small>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `;
      },
      evaluate(choice) {
        if (choice === '3') {
          return {
            ok: true,
            msg: L(
              '✅ สุดยอด! วางช่อง #3 เชื่อม #2—#3—#4 ต่อเนื่องเป็นสายยาว 3 ชิ้น รับทันที +3 คะแนน (แถมใช้ Wild ช่วยจ่ายครบ 3 ชิ้นพอดี!)',
              '✅ 太棒了！铺在 #3 格将 #2—#3—#4 连成 3 枚长链，立即获得 +3 分（同时刚好用完 2 蓝 + 1 百搭！）'
            ),
          };
        }
        if (choice === '6') {
          return { ok: false, msg: L('❌ ช่อง #6 ต้องใช้ 6 ชิ้น แต่คุณมีแค่ 3 ชิ้น!', '❌ #6 格需要 6 枚花砖，你目前只有 3 枚！') };
        }
        return {
          ok: false,
          msg: L('💡 ช่อง #1 จะได้แค่ 2 แต้ม (ติดแค่ #2) แต่ช่อง #3 เชื่อมทั้ง #2 และ #4 ได้ถึง 3 แต้ม!', '💡 铺 #1 格只连 #2 得 2 分；铺 #3 格同时连 #2 和 #4 可得 3 分！'),
        };
      },
    },
    {
      id: 'a3',
      title: L('ภารกิจ 3/4: กฎห้ามใช้สี Wild ล้วน!', '练习 3/4：禁止纯百搭色铺入其他颜色星！'),
      prompt: L(
        'คุณถือ <strong>สีม่วง (Wild) ล้วนๆ 3 ชิ้น</strong> ไม่มีสีอื่นเลย! ช่องเลข #3 ของดาวดวงไหนบ้างที่<strong>วางได้ถูกกติกา</strong>?',
        '你手头只剩下 <strong>3 枚纯紫色（本轮百搭）</strong>，没有其他颜色！哪颗星的 #3 格可以<strong>合法铺设</strong>？'
      ),
      renderWidget(state) {
        const opts = [
          { k: 'red', txt: L('ดาวสีแดง #3', '红色星 #3'), tile: miniDiamond('red') },
          { k: 'purple', txt: L('ดาวสีม่วง #3', '紫色星 #3'), tile: miniDiamond('purple', { wild: true }) },
          { k: 'blue', txt: L('ดาวสีน้ำเงิน #3', '蓝色星 #3'), tile: miniDiamond('blue') },
        ];
        return `
          <div class="tut-drill-board">
            <div class="tut-drill-row">
              ${opts
                .map(
                  (o) => `
                <button type="button" class="tut-sim-tile-btn ${state.picked === o.k ? (o.k === 'purple' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">
                  ${o.tile}
                  <span>${o.txt}</span>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `;
      },
      evaluate(choice) {
        if (choice === 'purple') {
          return {
            ok: true,
            msg: L(
              '✅ ถูกต้อง! สีม่วงคือสีจริงของดาวสีม่วงเอง จึงใช้ม่วง 3 ชิ้นวางได้ทันที (หรือจะวางบนดาวกลางในฐานะสีม่วงก็ได้) แต่ห้ามใช้ม่วงล้วนวางบนดาวสีแดงหรือน้ำเงิน!',
              '✅ 正确！紫色本身就是紫色星的本色，可直接铺入（也可作为紫色铺入中央星），但绝不能用纯百搭铺入红星或蓝星！'
            ),
          };
        }
        return {
          ok: false,
          msg: L(
            '❌ ผิดกติกา! การวางบนดาวสีอื่นต้องมี "สีจริงของดาวนั้นอย่างน้อย 1 ชิ้น" ห้ามใช้ Wild ล้วน — ลองเลือกดาวสีม่วงดูสิ!',
            '❌ 违规！铺入其他颜色的星至少需要「1 枚该星本色花砖」，禁止纯百搭 —— 请选紫色星！'
          ),
        };
      },
    },
    {
      id: 'a4',
      title: L('ภารกิจ 4/4: ล้อมรอบจุดพิเศษรับกระเบื้องฟรี!', '练习 4/4：包围建筑触发免费补给花砖！'),
      prompt: L(
        'คุณกำลังจะวางกระเบื้องรอบๆ <strong>รูปปั้น (Statue)</strong> หรือ <strong>หน้าต่าง (Window)</strong> — ตัวไหนล้อมง่ายที่สุด (ใช้แค่ <strong>2 ช่อง</strong>) และให้กระเบื้องโบนัสฟรีมากที่สุดถึง <strong>+3 ชิ้น</strong>?',
        '板图上有立柱、雕像和窗户三种奖励建筑 —— 哪一种只需要包围 <strong>2 格</strong> 就能立即领取最多的 <strong>+3 枚免费花砖</strong>？'
      ),
      renderWidget(state) {
        const opts = [
          { k: 'pillar', txt: L('🏛️ เสา (Pillar): ล้อม 4 ช่อง → +1 ชิ้น', '🏛️ 立柱 (Pillar)：包围 4 格 → +1 枚') },
          { k: 'statue', txt: L('🗿 รูปปั้น (Statue): ล้อม 4 ช่อง → +2 ชิ้น', '🗿 雕像 (Statue)：包围 4 格 → +2 枚') },
          { k: 'window', txt: L('🪟 หน้าต่าง (Window): ล้อมช่อง 5 & 6 (แค่ 2 ช่อง!) → +3 ชิ้น', '🪟 窗户 (Window)：包围 5、6 格（仅 2 格！）→ +3 枚') },
        ];
        return `
          <div class="tut-drill-board">
            <div class="tut-choice-stack">
              ${opts
                .map(
                  (o) => `
                <button type="button" class="tut-sim-btn ${state.picked === o.k ? (o.k === 'window' ? 'is-correct' : 'is-wrong') : ''}" data-drill-choice="${o.k}">
                  ${o.txt}
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `;
      },
      evaluate(choice) {
        if (choice === 'window') {
          return {
            ok: true,
            msg: L(
              '🎉 ถูกต้อง! หน้าต่างอยู่ระหว่างช่อง #5 และ #6 (แค่ 2 ช่อง) ถึงจะจ่ายแพงหน่อยแต่พอปิดครบปุ๊บได้หยิบฟรีทันทีถึง +3 ชิ้น!',
              '🎉 正确！窗户位于每颗外星的 #5 和 #6 格之间，只需 2 格即可立刻白拿 +3 枚花砖，爆发力超强！'
            ),
          };
        }
        return {
          ok: false,
          msg: L('💡 ดูดีๆ! หน้าต่าง (Window) ล้อมแค่ 2 ช่อง (#5 และ #6) และแจกสูงสุดถึง +3 ชิ้นเลย!', '💡 再看看！窗户 (Window) 只需包围 2 格（#5 和 #6），还能拿最多的 +3 枚！'),
        };
      },
    },
  ];
}

function getLoveLetterDrills() {
  return [
    {
      id: 'l1',
      title: L('ภารกิจ 1/4: กฎบังคับเคาน์เตส (Countess Lock)!', '练习 1/4：女伯爵 (8) 强制出牌规则！'),
      prompt: L(
        'ถึงตาคุณแล้ว! ในมือคุณถือ <strong>เคาน์เตส (8)</strong> คู่กับ <strong>เจ้าชาย (5)</strong> — แตะเลือกการ์ดใบเดียวที่ถูกกติกาในตานี้:',
        '轮到你了！你手握 <strong>女伯爵 (8)</strong> 和 <strong>王子 (5)</strong> —— 请点击本回合唯一合法可以打出的卡牌：'
      ),
      renderWidget(state) {
        return `
          <div class="tut-drill-board">
            <div class="tut-drill-row">
              <button type="button" class="tut-sim-card-btn ${state.picked === '8' ? 'is-correct' : ''}" data-drill-choice="8">
                <img src="/assets/ll-card-8.jpg" alt="Countess" />
                <strong>8. ${L('เคาน์เตส', '女伯爵')}</strong>
              </button>
              <button type="button" class="tut-sim-card-btn ${state.picked === '5' ? 'is-wrong' : ''}" data-drill-choice="5">
                <img src="/assets/ll-card-5.jpg" alt="Prince" />
                <strong>5. ${L('เจ้าชาย', '王子')}</strong>
              </button>
            </div>
          </div>
        `;
      },
      evaluate(choice) {
        if (choice === '8') {
          return {
            ok: true,
            msg: L(
              '✅ ถูกต้อง! เมื่อถือเคาน์เตส (8) คู่กับเจ้าชาย (5) หรือพระราชา (7) คุณต้องบังคับลงเคาน์เตสทันที!',
              '✅ 正确！只要女伯爵 (8) 与王子 (5) 或国王 (7) 同在手中，就必须强制打出女伯爵！'
            ),
          };
        }
        return {
          ok: false,
          msg: L(
            '❌ ลงเจ้าชายไม่ได้! กฎของเคาน์เตส (8) บังคับว่าถ้าถือคู่เจ้าชาย (5) หรือพระราชา (7) ต้องลงเคาน์เตสเท่านั้น!',
            '❌ 不能打王子！女伯爵 (8) 规则规定：与王子 (5) 或国王 (7) 同时持有时，必须打出女伯爵！'
          ),
        };
      },
    },
    {
      id: 'l2',
      title: L('ภารกิจ 2/4: ทหารยาม (1) เล็งเป้าหมาย & หลบสาวรับใช้!', '练习 2/4：侍卫 (1) 锁定目标，避开侍女保护！'),
      prompt: L(
        'คุณกำลังจะลง <strong>ทหารยาม (1)</strong>: ผู้เล่น A กำลังถูก <strong>🛡️ สาวรับใช้ (4) คุ้มครอง</strong>, ส่วนผู้เล่น B คุณเคยแอบดูด้วยนักบวชแล้วว่าถือ <strong>พระราชา (7)</strong> — คลิกเลือกเป้าหมายที่ถูกต้อง!',
        '你准备打出 <strong>侍卫 (1)</strong>：玩家 A 正处于 <strong>🛡️ 侍女 (4) 保护中</strong>，而玩家 B 之前被你用牧师偷看到拿着 <strong>国王 (7)</strong> —— 点击正确目标！'
      ),
      renderWidget(state) {
        return `
          <div class="tut-drill-board">
            <div class="tut-drill-row">
              <button type="button" class="tut-sim-btn ${state.picked === 'A' ? 'is-wrong' : ''}" data-drill-choice="A">
                🛡️ ${L('ผู้เล่น A (มีสาวรับใช้คุ้มครอง)', '玩家 A（侍女保护中）')}
              </button>
              <button type="button" class="tut-sim-btn ${state.picked === 'B_guard' ? 'is-wrong' : ''}" data-drill-choice="B_guard">
                ⚔️ ${L('ผู้เล่น B → ทาย "ทหารยาม (1)"', '玩家 B → 猜「侍卫 (1)」')}
              </button>
              <button type="button" class="tut-sim-btn ${state.picked === 'B_king' ? 'is-correct' : ''}" data-drill-choice="B_king">
                👑 ${L('ผู้เล่น B → ทาย "พระราชา (7)"', '玩家 B → 猜「国王 (7)」')}
              </button>
            </div>
          </div>
        `;
      },
      evaluate(choice) {
        if (choice === 'B_king') {
          return {
            ok: true,
            msg: L(
              '✅ เผด็จศึก! ผู้เล่น B ตกรอบทันที! (จำไว้ว่าห้ามเลือกคนที่มีสาวรับใช้ และทหารยามห้ามทายทหารยามด้วยกัน)',
              '✅ 一击淘汰！玩家 B 立即出局！（记住：无法指定侍女保护的目标，且侍卫不能猜侍卫）'
            ),
          };
        }
        if (choice === 'A') {
          return {
            ok: false,
            msg: L('❌ ผู้เล่น A มีสาวรับใช้ (4) คุ้มครองอยู่! เลือกเขาไม่ได้จนกว่าจะวนถึงตาหน้าของเขา', '❌ 玩家 A 正受侍女 (4) 保护，无法成为目标！'),
          };
        }
        return {
          ok: false,
          msg: L('❌ กฎเหล็ก: ทหารยาม (1) ห้ามทาย "ทหารยาม (1)"! และเรารู้อยู่แล้วว่า B ถือพระราชา (7)', '❌ 规则禁止：侍卫 (1) 不能猜「侍卫 (1)」！而且你已知 B 拿的是国王 (7)！'),
        };
      },
    },
    {
      id: 'l3',
      title: L('ภารกิจ 3/4: ปิดเกมเจ้าหญิงด้วยเจ้าชาย (5)!', '练习 3/4：用王子 (5) 必杀对手手中的公主！'),
      prompt: L(
        'คุณรู้แน่ชัดว่าคู่แข่งถือ <strong>เจ้าหญิง (9)</strong> อยู่! ในมือคุณมี <strong>เจ้าชาย (5)</strong> กับ <strong>บารอน (3)</strong> — ควรลงใบไหนใส่คู่แข่งเพื่อชนะชัวร์ 100%?',
        '你已经确定对手拿着 <strong>公主 (9)</strong>！你手牌是 <strong>王子 (5)</strong> 与 <strong>男爵 (3)</strong> —— 应该打哪张才能 100% 必杀对手？'
      ),
      renderWidget(state) {
        return `
          <div class="tut-drill-board">
            <div class="tut-drill-row">
              <button type="button" class="tut-sim-card-btn ${state.picked === '3' ? 'is-wrong' : ''}" data-drill-choice="3">
                <img src="/assets/ll-card-3.jpg" alt="Baron" />
                <strong>3. ${L('บารอน (เทียบแต้ม)', '男爵（比点数）')}</strong>
              </button>
              <button type="button" class="tut-sim-card-btn ${state.picked === '5' ? 'is-correct' : ''}" data-drill-choice="5">
                <img src="/assets/ll-card-5.jpg" alt="Prince" />
                <strong>5. ${L('เจ้าชาย (สั่งทิ้งมือ)', '王子（强制弃牌）')}</strong>
              </button>
            </div>
          </div>
        `;
      },
      evaluate(choice) {
        if (choice === '5') {
          return {
            ok: true,
            msg: L(
              '✅ ฉลาดมาก! เจ้าชายบังคับให้เขาทิ้งเจ้าหญิง (9) → กฎเจ้าหญิงคือทิ้งเมื่อไรตกรอบทันที!',
              '✅ 绝妙操作！王子迫使对手弃掉公主 (9) → 公主离手立刻出局，100% 必胜！'
            ),
          };
        }
        return {
          ok: false,
          msg: L(
            '❌ ระวัง! ถ้าลงบารอน (3) เทียบแต้ม เหลือในมือคุณแค่ 5 ไปสู้กับเจ้าหญิง 9 คุณจะแพ้ตกรอบเองทันที! ต้องใช้เจ้าชาย (5) สั่งเขาทิ้งเจ้าหญิง!',
            '❌ 危险！如果打男爵 (3) 比点，你剩 5 点去撞 9 点公主，反而是你自己出局！应该用王子 (5) 迫使他弃掉公主！'
          ),
        };
      },
    },
    {
      id: 'l4',
      title: L('ภารกิจ 4/4: ระวัง! อย่าเผลอลงเจ้าหญิง (9)!', '练习 4/4：守住公主 (9)，切勿误打！'),
      prompt: L(
        'กองจั่วเหลือ 0 ใบ (ตาสุดท้ายของรอบ!) ในมือคุณมี <strong>เจ้าหญิง (9)</strong> กับ <strong>สาวรับใช้ (4)</strong> — ลงใบไหนเพื่อถือ 9 แต้มสูงสุดคว้าชัยชนะ?',
        '牌库即将耗尽（最后一回合）！你手牌是 <strong>公主 (9)</strong> 与 <strong>侍女 (4)</strong> —— 打哪张能保住全场最高 9 点赢下本轮？'
      ),
      renderWidget(state) {
        return `
          <div class="tut-drill-board">
            <div class="tut-drill-row">
              <button type="button" class="tut-sim-card-btn ${state.picked === '4' ? 'is-correct' : ''}" data-drill-choice="4">
                <img src="/assets/ll-card-4.jpg" alt="Handmaid" />
                <strong>4. ${L('สาวรับใช้ (คุ้มครอง)', '侍女（保护自己）')}</strong>
              </button>
              <button type="button" class="tut-sim-card-btn ${state.picked === '9' ? 'is-wrong' : ''}" data-drill-choice="9">
                <img src="/assets/ll-card-9.jpg" alt="Princess" />
                <strong>9. ${L('เจ้าหญิง (แต้มสูงสุด)', '公主（最高点）')}</strong>
              </button>
            </div>
          </div>
        `;
      },
      evaluate(choice) {
        if (choice === '4') {
          return {
            ok: true,
            msg: L(
              '🎉 ชนะเลิศ! ลงสาวรับใช้ (4) คุ้มครองตัวเองจากทหารยาม/เจ้าชาย แล้วกอดเจ้าหญิง (9) ไว้ในมือจนจบรอบ รับ +1 ตราประทับ!',
              '🎉 完美获胜！打出侍女 (4) 免疫所有攻击，稳稳把公主 (9) 留在手里到终局，拿下 +1 倾慕印章！'
            ),
          };
        }
        return {
          ok: false,
          msg: L(
            '❌ ห้ามลงเจ้าหญิง (9) เด็ดขาด! ถ้าเล่นหรือทิ้งเจ้าหญิงเมื่อไร คุณจะตกรอบทันที — ต้องเก็บเจ้าหญิงไว้ในมือแล้วลงสาวรับใช้ (4)!',
            '❌ 千万别打公主 (9)！打出或弃置公主会立即出局 —— 必须留住公主，打出侍女 (4)！'
          ),
        };
      },
    },
  ];
}

function renderPracticeTab(gameType, state) {
  const drills = getDrills(gameType);
  const idx = Math.max(0, Math.min(drills.length - 1, state.drillIdx || 0));
  const drill = drills[idx];
  const dState = state.drillStates[drill.id] || {};
  const solvedCount = drills.filter((d) => state.drillStates[d.id]?.solved).length;
  const allSolved = solvedCount === drills.length;

  return `
    <div class="tut-section">
      <div class="tut-practice-progress">
        <div class="tut-prog-dots">
          ${drills
            .map((d, i) => {
              const done = Boolean(state.drillStates[d.id]?.solved);
              return `<button type="button" class="tut-prog-dot ${i === idx ? 'current' : ''} ${done ? 'done' : ''}" data-drill-jump="${i}">${done ? '✓' : i + 1}</button>`;
            })
            .join('')}
        </div>
        <span class="tut-prog-text">${L(`ผ่านแล้ว ${solvedCount}/${drills.length} ด่าน`, `已完成 ${solvedCount}/${drills.length} 关`)}</span>
      </div>

      <div class="tut-drill-card">
        <h4 class="tut-drill-title">${drill.title}</h4>
        <p class="tut-drill-prompt">${drill.prompt}</p>
        ${drill.renderWidget(dState)}
        ${
          dState.feedback
            ? `<div class="tut-drill-feedback ${dState.solved ? 'is-ok' : 'is-warn'}">${dState.feedback}</div>`
            : ''
        }
        <div class="tut-drill-nav">
          <button type="button" class="btn btn-sm btn-outline" data-drill-prev ${idx === 0 ? 'disabled' : ''}>← ${L('ข้อก่อนหน้า', '上一题')}</button>
          ${
            idx < drills.length - 1
              ? `<button type="button" class="btn btn-sm ${dState.solved ? 'btn-primary' : 'btn-outline'}" data-drill-next>${L('ข้อถัดไป', '下一题')} →</button>`
              : `<button type="button" class="btn btn-sm btn-outline" data-drill-reset>🔄 ${L('ฝึกใหม่อีกครั้ง', '重新练习')}</button>`
          }
        </div>
      </div>

      ${
        allSolved
          ? `
        <div class="tut-complete-banner">
          <div>
            <strong>🏆 ${L('ยินดีด้วย! คุณผ่านการฝึกพื้นฐานครบทุกข้อแล้ว!', '恭喜通关！你已掌握本游戏的全部核心玩法！')}</strong>
            <div class="muted-label">${L('พร้อมลองสนามจริงกับบอทพร้อมแถบโค้ชแนะนำทีละตาหรือยัง?', '准备好开启人机实战教学局（附实时回合教练提示）了吗？')}</div>
          </div>
          <button type="button" class="btn btn-primary" data-launch-bot-practice="${gameType}">
            ${t('btnPlayBotPractice')}
          </button>
        </div>
      `
          : ''
      }
    </div>
  `;
}

// ============================================================
// MAIN UNIFIED MODAL CONTROLLER
// ============================================================
export function openGameGuideModal(gameType, ctx, { initialTab = 'guide' } = {}) {
  const safeGame = ['azul', 'loveletter', 'manila', 'shark', 'architects', 'seasalt', 'ttr', 'splendor', 'scout', 'sixnimmt', 'stockpile', 'acquire', 'chinatown', 'bohnanza'].includes(gameType) ? gameType : 'viticulture';
  activeGuideState = {
    gameType: safeGame,
    tab: initialTab === 'examples' || initialTab === 'practice' ? initialTab : 'guide',
    drillIdx: 0,
    drillStates: {},
    ctx,
  };

  renderActiveGuideModal();
}

export function refreshOpenGuideModal(ctx = null) {
  if (!activeGuideState) return;
  if (ctx) activeGuideState.ctx = ctx;
  renderActiveGuideModal();
}

function renderActiveGuideModal() {
  const st = activeGuideState;
  if (!st || !st.ctx) return;
  const ctx = st.ctx;
  const gameName = t(`gameName_${st.gameType}`);
  const title = L(`📖 คู่มือ & ฝึกสอน — ${gameName}`, `📖 玩法手册与互动教学 — ${gameName}`);

  ctx.openModal(
    title,
    (body, footer) => {
      body.classList.add('tut-modal-body');

      const tabContent =
        st.tab === 'examples'
          ? renderExamplesTab(st.gameType, ctx)
          : st.tab === 'practice'
            ? renderPracticeTab(st.gameType, st)
            : renderGuideTab(st.gameType, ctx);

      body.innerHTML = `
        <div class="tut-toolbar">
          <div class="tut-game-pills" role="tablist">
            <button type="button" class="tut-game-pill ${st.gameType === 'viticulture' ? 'active' : ''}" data-tut-game="viticulture">${t('gameBadge_viticulture')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'azul' ? 'active' : ''}" data-tut-game="azul">${t('gameBadge_azul')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'loveletter' ? 'active' : ''}" data-tut-game="loveletter">${t('gameBadge_loveletter')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'manila' ? 'active' : ''}" data-tut-game="manila">${t('gameBadge_manila')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'shark' ? 'active' : ''}" data-tut-game="shark">${t('gameBadge_shark')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'architects' ? 'active' : ''}" data-tut-game="architects">${t('gameBadge_architects')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'seasalt' ? 'active' : ''}" data-tut-game="seasalt">${t('gameBadge_seasalt')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'ttr' ? 'active' : ''}" data-tut-game="ttr">${t('gameBadge_ttr')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'splendor' ? 'active' : ''}" data-tut-game="splendor">${t('gameBadge_splendor')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'scout' ? 'active' : ''}" data-tut-game="scout">${t('gameBadge_scout')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'sixnimmt' ? 'active' : ''}" data-tut-game="sixnimmt">${t('gameBadge_sixnimmt')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'stockpile' ? 'active' : ''}" data-tut-game="stockpile">${t('gameBadge_stockpile')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'acquire' ? 'active' : ''}" data-tut-game="acquire">${t('gameBadge_acquire')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'chinatown' ? 'active' : ''}" data-tut-game="chinatown">${t('gameBadge_chinatown')}</button>
            <button type="button" class="tut-game-pill ${st.gameType === 'bohnanza' ? 'active' : ''}" data-tut-game="bohnanza">${t('gameBadge_bohnanza')}</button>
          </div>
          ${renderLangSwitcherHtml('tut-lang', true)}
        </div>

        <div class="tut-tabs" role="tablist">
          <button type="button" class="tut-tab-btn ${st.tab === 'guide' ? 'active' : ''}" data-tut-tab="guide">📖 ${L('คู่มือการสอน', '玩法教学')}</button>
          <button type="button" class="tut-tab-btn ${st.tab === 'examples' ? 'active' : ''}" data-tut-tab="examples">🎯 ${L('ตัวอย่างการเล่น', '实战示例')}</button>
          <button type="button" class="tut-tab-btn ${st.tab === 'practice' ? 'active' : ''}" data-tut-tab="practice">🎓 ${L('ฝึกเล่นโต้ตอบ', '互动实操训练')}</button>
        </div>

        <div class="tut-content-wrap">
          ${tabContent}
        </div>
      `;

      bindLangSwitchers(body);

      body.querySelectorAll('[data-tut-game]').forEach((btn) => {
        btn.onclick = () => {
          ctx.SFX?.click?.();
          st.gameType = btn.getAttribute('data-tut-game');
          st.drillIdx = 0;
          renderActiveGuideModal();
        };
      });

      body.querySelectorAll('[data-tut-tab]').forEach((btn) => {
        btn.onclick = () => {
          ctx.SFX?.click?.();
          st.tab = btn.getAttribute('data-tut-tab');
          renderActiveGuideModal();
        };
      });

      // Interactive drill handlers
      const drills = getDrills(st.gameType);
      const curDrill = drills[st.drillIdx || 0];

      body.querySelectorAll('[data-drill-worker]').forEach((btn) => {
        btn.onclick = () => {
          ctx.SFX?.click?.();
          const cur = (st.drillStates[curDrill.id] = st.drillStates[curDrill.id] || {});
          cur.worker = btn.getAttribute('data-drill-worker');
          renderActiveGuideModal();
        };
      });

      body.querySelectorAll('[data-drill-choice]').forEach((btn) => {
        btn.onclick = () => {
          const choice = btn.getAttribute('data-drill-choice');
          const cur = (st.drillStates[curDrill.id] = st.drillStates[curDrill.id] || {});
          cur.picked = isNaN(Number(choice)) ? choice : Number(choice);
          const res = curDrill.evaluate(choice, cur);
          cur.solved = Boolean(res.ok);
          cur.feedback = res.msg;
          if (res.ok) ctx.SFX?.coin?.();
          else ctx.SFX?.missDeflect?.();
          renderActiveGuideModal();
        };
      });

      body.querySelectorAll('[data-drill-jump]').forEach((btn) => {
        btn.onclick = () => {
          ctx.SFX?.click?.();
          st.drillIdx = Number(btn.getAttribute('data-drill-jump')) || 0;
          renderActiveGuideModal();
        };
      });

      const prevBtn = body.querySelector('[data-drill-prev]');
      if (prevBtn) {
        prevBtn.onclick = () => {
          ctx.SFX?.click?.();
          st.drillIdx = Math.max(0, (st.drillIdx || 0) - 1);
          renderActiveGuideModal();
        };
      }

      const nextBtn = body.querySelector('[data-drill-next]');
      if (nextBtn) {
        nextBtn.onclick = () => {
          ctx.SFX?.click?.();
          st.drillIdx = Math.min(drills.length - 1, (st.drillIdx || 0) + 1);
          renderActiveGuideModal();
        };
      }

      const resetBtn = body.querySelector('[data-drill-reset]');
      if (resetBtn) {
        resetBtn.onclick = () => {
          ctx.SFX?.click?.();
          for (const d of drills) delete st.drillStates[d.id];
          st.drillIdx = 0;
          renderActiveGuideModal();
        };
      }

      body.querySelectorAll('[data-launch-bot-practice]').forEach((btn) => {
        btn.onclick = () => {
          const gt = btn.getAttribute('data-launch-bot-practice');
          activeGuideState = null;
          ctx.closeModal();
          ctx.startPracticeVsBot?.(gt);
        };
      });

      // Footer: Quick launch practice vs bot (when in lobby) + Close button
      if (ctx.canStartPracticeVsBot?.()) {
        const botBtn = document.createElement('button');
        botBtn.type = 'button';
        botBtn.className = 'btn btn-secondary';
        botBtn.textContent = t('btnPlayBotPractice');
        botBtn.title = t('btnPlayBotPracticeSub');
        botBtn.onclick = () => {
          const gt = st.gameType;
          activeGuideState = null;
          ctx.closeModal();
          ctx.startPracticeVsBot?.(gt);
        };
        footer.appendChild(botBtn);
      }

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn btn-primary';
      closeBtn.textContent = L('เข้าใจแล้ว', '明白了');
      closeBtn.onclick = () => {
        activeGuideState = null;
        ctx.closeModal();
      };
      footer.appendChild(closeBtn);
    },
    true,
    () => {
      activeGuideState = null;
    }
  );
}

// ============================================================
// LIVE TURN-BY-TURN COACH HINT GENERATOR (ALL 3 GAMES, TH & ZH)
// ============================================================
export function getLiveCoachTip(snapshot) {
  if (!snapshot?.started || !snapshot.game) return null;
  const game = snapshot.game;
  const gt = snapshot.gameType || game.gameType || 'viticulture';
  const self = (game.players || []).find((p) => p.id === snapshot.viewerId);
  if (!self) return null;

  if (gt === 'azul') {
    if (game.phase === 'gameover') {
      return L('🏆 จบเกมแล้ว! ลองดูโบนัสดาวครบ 6 ช่องและชุดตัวเลขในตารางสรุปเพื่อวางแผนรอบหน้าให้ดียิ่งขึ้น', '🏆 对局结束！查看满星与数字套装奖励明细，下局更容易拿高分！');
    }
    if (game.pendingBonusPick?.playerId === self.id) {
      return L('🎁 โบนัสทำงาน! คลิกเลือกกระเบื้องสีที่ต้องการฟรีจาก "แผ่นอุปทานกลาง" ด้านบนซ้าย', '🎁 建筑奖励触发！立即从左上方「中央补给盘」免费点击挑选所需颜色花砖！');
    }
    if (game.pendingKeepTiles?.playerId === self.id) {
      return L('💎 เลือกเก็บกระเบื้องสูงสุด 4 ชิ้นไว้ใช้รอบหน้า (เน้นเก็บสีที่ใกล้จะต่อดาวหรือสีแพงอย่างช่อง 5–6)', '💎 选择最多 4 枚花砖保留到下一轮（优先留给快拼满的星或高费格）。');
    }
    if (game.phase === 'draft') {
      const wildColorNames = {
        purple: L('สีม่วง', '紫色'),
        green: L('สีเขียว', '绿色'),
        orange: L('สีส้ม', '橙色'),
        yellow: L('สีเหลือง', '黄色'),
        blue: L('สีน้ำเงิน', '蓝色'),
        red: L('สีแดง', '红色'),
      };
      const wildLabel = wildColorNames[game.wildColor] || game.wildColor;
      return game.currentTurnPlayerId === self.id
        ? L(`✨ ช่วงหยิบกระเบื้อง: คลิกสีบนจานหยิบหรือลานกลาง (รอบนี้สี Wild คือ ${wildLabel} — ถ้ามีในจานจะติดมาฟรี 1 ชิ้น!)`, `✨ 拿砖阶段：点击工厂圆盘或中央的普通色花砖（本轮百搭色为${wildLabel}，同处有的话会自动附带 1 枚！）`)
        : L('⏳ รอคู่แข่งหยิบกระเบื้อง... ระหว่างนี้เล็งดูว่าอยากสะสมสีไหนเพื่อลงช่องเลข 1–6 บนดาวของคุณ', '⏳ 等待对手拿砖……趁现在观察自己星星上的空位，规划下一手要凑哪种颜色！');
    }
    if (game.phase === 'place') {
      return game.currentTurnPlayerId === self.id
        ? L('✨ ช่วงวางกระเบื้อง: คลิกช่องที่เรืองแสงทองบนดาวเพื่อวาง (วางติดกันได้แต้มเพิ่ม!) หรือกด "ผ่านรอบนี้" เพื่อเก็บได้สูงสุด 4 ชิ้น', '✨ 铺砖阶段：点击星星上发金光的合法格子铺设（连片得分更高！），或点「结束本轮」保留最多 4 枚砖。')
        : L('⏳ รอคู่แข่งวางกระเบื้องลงดาว...', '⏳ 等待对手铺设花砖...');
    }
  }

  if (gt === 'loveletter') {
    if (game.phase === 'gameover') {
      return L('🏆 จบเกมแล้ว! กดเริ่มใหม่หรือกลับหน้าแรกเพื่อท้าประลองอีกครั้ง', '🏆 游戏结束！可重新开局或返回大厅再战一局。');
    }
    if (game.phase === 'round_end') {
      return L('💌 จบรอบแล้ว! ดูว่าใครถือไพ่อะไรและใครได้โบนัสสายลับ (0) แล้วกด "เริ่มรอบถัดไป"', '💌 本轮结束！查看大家底牌与间谍(0)奖励，然后点击「开始下一轮」。');
    }
    if (game.pendingChancellor?.playerId === self.id) {
      return L('📜 เอฟเฟกต์เสนาบดี (6): เลือกเก็บไพ่ที่ดีที่สุดไว้ในมือ 1 ใบ แล้วจัดลำดับอีก 2 ใบคืนใต้กอง', '📜 宰相 (6) 效果：选择最有利的 1 张留在手中，其余 2 张放回牌库底。');
    }
    if (game.currentTurnPlayerId === self.id) {
      const vals = (self.hand || []).map((c) => c.value);
      if (vals.includes(8) && (vals.includes(5) || vals.includes(7))) {
        return L('⚠️ กฎเคาน์เตสทำงาน! คุณถือเคาน์เตส (8) คู่กับเจ้าชาย/พระราชา ต้องแตะลงเคาน์เตส (8) เท่านั้น', '⚠️ 触发女伯爵规则！你同时持有女伯爵(8)与王子/国王，本回合必须打出女伯爵(8)。');
      }
      if (vals.includes(9)) {
        return L('👑 คุณถือเจ้าหญิง (9) แต้มสูงสุด! อย่าเผลอกดลงเจ้าหญิงเด็ดขาด — เลือกลงอีกใบเพื่อรักษาเจ้าหญิงไว้ในมือ', '👑 你手握最高点公主(9)！千万别打出公主，请打出另一张牌保护好她！');
      }
      return L('✨ ตาคุณแล้ว: แตะเลือกการ์ด 1 ใบในมือด้านล่าง แล้วกดเลือกผู้เล่นที่นั่งรอบโต๊ะด้านบน (ดูไพ่ที่ออกไปแล้วในแถบด้านล่างเพื่อช่วยทาย!)', '✨ 轮到你了：点击下方 1 张手牌，再点击圆桌上的对手作为目标（参考下方记牌条更容易猜中！）。');
    }
    return L('⏳ รอคู่แข่งลงการ์ด... สังเกตไพ่ที่คู่แข่งทิ้งเพื่อเดาว่าเขาน่าจะถืออะไรในมือ', '⏳ 等待对手出牌……留意对手弃掉的卡牌，推理他们手里的秘密底牌！');
  }

  if (gt === 'manila') {
    if (game.phase === 'auction') {
      return L('🔨 ประมูลเจ้าท่า: ชนะแล้วได้ซื้อหุ้น 1 ใบ (ขั้นต่ำ 5 เปโซ) และตั้งตำแหน่งเรือ 3 ลำ — อย่าประมูลสูงเกิน ~12–15 เปโซถ้าไม่มีหุ้นเยอะ!', '🔨 竞拍港务长：赢家可买 1 张股票并安排 3 艘船起点——手头股票不多时别溢价超过 12–15 比索！');
    }
    if (game.phase === 'harbor_setup') {
      return L('⛵ เจ้าท่าจัดเรือ: ซื้อหุ้นที่ราคาถูก (5–10 เปโซ) แล้ววางเรือที่คุณถือหุ้นไว้ช่อง 4–5 เพื่อเพิ่มโอกาสเข้าท่าสูงถึง 80%+!', '⛵ 港务长布船：优先买低价股 (5–10)，并把你持股最多的货船放在 4–5 格，进港概率超 80%！');
    }
    if (game.phase === 'place') {
      return L('👥 ช่วงวางลูกน้อง: ดูค่า % โอกาสเข้าท่าบนเรือแต่ละลำ หรือลงช่องประกันภัย (+10 ฟรี) หากเรือทุกำอยู่ใกล้ท่า!', '👥 派遣船员：参考各船的进港概率 % 登船，若三艘船都靠前可抢保险公司立拿 +10！');
    }
    return L('🎲 ลุ้นลูกเต๋าเดินเรือ! ช่อง 14+ เข้าท่าเรือสำเร็จ • ช่อง 13 โจรสลัดทำงาน • ≤12 ล่มเข้าอู่ซ่อม', '🎲 掷骰航行！14+ 进港分红 • 13 格触发海盗 • ≤12 进修船厂！');
  }

  if (gt === 'shark') {
    if (game.phase === 'initial_pick') {
      return L('🎁 เปิดเกม: ผู้เล่นแต่ละคนเลือกหุ้นฟรีบริษัทไหนก็ได้ 1 ใบ เริ่มจากคนแรกวนตามเข็มนาฬิกา (เลือกสีซ้ำกันได้) แล้วค่อยเริ่มทอยเต๋าวางตึก!', '🎁 开局：每位玩家免费选 1 股任意公司股票，自首位玩家顺时针依次选择（可重复同色），之后才开始掷骰建楼！');
    }
    if (game.phase === 'trade_before') {
      return L('💹 ก่อนทอยเต๋า: ซื้อหุ้นบริษัทราคาถูก ($1K–$3K) ที่มีตึกใกล้เชื่อมกันไว้ล่วงหน้า ถ้าทอยได้สีนั้นจะรับเงินปันผลทันที!', '💹 掷骰前：可提前买入便宜 ($1K–$3K) 且有连片潜力的股票，掷中该色立刻吃分红！');
    }
    if (game.phase === 'place_building') {
      return L('🏗️ ช่วงวางตึก: เอาเมาส์ชี้ช่องสีทองเพื่อดูพรีวิวโบนัสและจังหวะ 🦈 กลืนกิจการคู่แข่งก่อนคลิกวาง!', '🏗️ 建楼阶段：鼠标悬停金色格可实时预览奖金与 🦈 吞并对手的效果，再点击落子！');
    }
    if (game.phase === 'trade_after') {
      return L('💹 หลังวางตึก: นำเงินสดไปลงทุนซื้อหุ้นบริษัทที่เป็นกลุ่มใหญ่ปลอดภัย (เหลือสิทธิ์ซื้อรวม 5 ใบ/ตา) แล้วกดจบตา!', '💹 建楼后：把现金投入安全强势的龙头股（每回合最多买 5 股），然后点击结束回合！');
    }
  }

  if (gt === 'architects') {
    if (game.phase === 'gameover') {
      return L('🏆 จบเกมแล้ว! ตรวจสอบคะแนนทั้ง 7 หมวดในตารางสรุปเพื่อดูจุดแข็งของแต่ละกลยุทธ์', '🏆 对局结束！可在终局表查看 7 大计分项明细！');
    }
    if (game.phase === 'draft_buildings') {
      return L('🃏 ช่วงดราฟต์เริ่มต้น: เลือกเก็บการ์ดสิ่งก่อสร้าง 1 ใบ (พยายามเลือกการ์ดที่ใช้ทักษะซ้ำสายกันจะได้จ้างลูกมือง่าย!)', '🃏 开局轮抽：挑 1 张建筑卡（优先选同工种需求，更容易凑齐学徒！）');
    }
    if (game.phase === 'draft_apprentices') {
      return L('🔨 เลือกลูกมือเริ่มต้น 1 คนให้ตรงกับทักษะ (🪚/⛏️/🧱) ของสิ่งก่อสร้างในมือคุณ!', '🔨 选择 1 名初始学徒，尽量匹配手牌建筑的技能需求 (🪚/⛏️/🧱)！');
    }
    if (game.currentTurnPlayerId === self.id) {
      if ((self.availableWorkers || 0) < 1) {
        return L('⚠️ คนงานบนกระดานหมดแล้ว! กด "เรียกคนงานฉุกเฉิน" เพื่อดึงกลับคลัง', '⚠️ 可用工人已耗尽，请点击「紧急召回工人」！');
      }
      if (!game.pending) {
        return L('✨ ตาคุณแล้ว: วางคนงานซ้อนทับในแหล่งทรัพยากรเดิมเพื่อให้ได้ผลผลิตมากขึ้น หรือเข้าจัตุรัสกลางเมืองจับกุมคนงานคู่แข่ง!', '✨ 轮到你了：叠放工人提高资源产量，或去市中心广场抓捕对手赚银币！');
      }
      return L('⚡ ทำรายการในหน้าต่างที่เปิดอยู่ให้เสร็จเพื่อจบเทิร์นของคุณ', '⚡ 完成当前弹出窗口中的行动即可结束本回合。');
    }
    return L('⏳ รอคู่แข่งเดินเกม... ระหว่างนี้กดชื่อคู่แข่งเพื่อดูกระดาน ทักษะ และเชลยที่เขามีได้!', '⏳ 等待对手行动……可点击顶部玩家卡随时查看对手的学徒、建筑与俘虏！');
  }

  if (gt === 'seasalt') {
    if (game.phase === 'gameover') {
      return L('🏆 จบเกมแล้ว! ดูสรุปแต้มทั้งหมดในรอบสุดท้ายได้ที่หน้าต่างคะแนน', '🏆 对局结束！可在总结弹窗查看最终得分明细！');
    }
    if (game.currentTurnPlayerId === self.id) {
      if (game.phase === 'draw') {
        return self.jellyfishLocked
          ? L('🪼 คุณติดพิษแมงกะพรุน: แตะกองจั่วเพื่อหยิบ 1 ใบ (ไม่สามารถลงคู่หรือจั่วเพิ่มได้ในตานี้)', '🪼 你处于水母锁定：本回合只能点击牌库抽 1 张牌！')
          : L('🌊 ตาคุณจั่ว: เลือกว่าจะ <strong>จั่วกอง 2 เก็บ 1</strong> เพื่อลุ้นไพ่ หรือ <strong>หยิบบนสุดกองทิ้ง</strong> ที่ช่วยเข้าคู่/เก็บสี!', '🌊 抽牌阶段：选择<strong>从牌库摸 2 留 1</strong>，或直接<strong>拿取弃牌堆顶</strong>凑对/攒色！');
      }
      if (game.phase === 'draw_keep' || game.phase === 'subaction') {
        return L('⚡ เลือกการ์ดหรือเป้าหมายในหน้าต่างที่เปิดอยู่เพื่อทำรายการให้เสร็จ', '⚡ 请在当前弹窗中选择目标卡牌或对手完成结算！');
      }
      if ((self.liveScore?.cardPoints || 0) >= 7 && !game.lastChanceCallerId) {
        return L('🎯 แต้มการ์ดถึง 7+ แล้ว! คุณสามารถประกาศ <strong>✋ STOP</strong> เพื่อรับแต้มทันที หรือ <strong>⚡ LAST CHANCE</strong> ลุ้นโบนัสสีเพิ่ม (หรือลงคู่ Duo ต่อ)!', '🎯 牌分已满 7 分！你可以叫 <strong>✋ STOP</strong> 稳拿分数，或叫 <strong>⚡ LAST CHANCE</strong> 冲击颜色奖励！');
      }
      return L('✨ ช่วงลงไพ่: แตะเลือกคู่ Duo (หรือ +ปลาดาว เป็น Trio) เพื่อลงหน้าโต๊ะ หรือกด "จบเทิร์น"', '✨ 出牌阶段：点击选定对子（或加海星组 3 张）打出，或点击「结束回合」！');
    }
    return L('⏳ รอคู่แข่งเล่น... สังเกตสีและเซ็ตที่คู่แข่งวางบนโต๊ะเพื่อดูว่าเขาใกล้ 7 แต้มหรือยัง', '⏳ 等待对手操作……可观察桌面公开的组合猜测对手分数！');
  }

  if (gt === 'ttr') {
    if (game.phase === 'gameover') {
      return L('🏆 จบเกมแล้ว! เช็กคะแนนตั๋วภารกิจกับโบนัสเส้นทางยาวสุด (+10 VP) ในตารางสรุป', '🏆 对局结束！查看车票分与最长路径 (+10 分) 明细！');
    }
    if (game.phase === 'initial_tickets') {
      return L('🎫 เลือกเก็บตั๋วภารกิจเริ่มต้นอย่างน้อย 2 ใบ (ตั๋วที่เชื่อมทางร่วมกันได้จะทำเงินสองต่อ!)', '🎫 选择保留至少 2 张初始车票（选沿同一走廊顺路的车票最赚！）');
    }
    if (game.currentTurnPlayerId === self.id) {
      if (game.drawsLeft === 1) {
        return L('🎴 จั่วต่อใบที่ 2 (เลือกการ์ดสีบนตลาด หรือจั่วจากกองคว่ำ — ห้ามหยิบหัวจักรหงายหน้า)', '🎴 抽取第 2 张车厢牌（可拿明牌纯色或暗抽，不可拿明牌机车）');
      }
      return L('🚂 ตาคุณ: แตะรางเรืองแสงเพื่อสร้างทาง, แตะการ์ดรถไฟเพื่อสะสมสี, หรือจั่วตั๋วเพิ่ม — แตะตั๋วทางขวาเพื่อไฮไลต์เมืองบนแผนที่ได้!', '🚂 你的回合：点击高亮铁路修建、摸车厢牌或抽新车票（点右侧车票可高亮对应城市）！');
    }
    return L('⏳ รอคู่แข่งวางรางหรือจั่วการ์ด... วางแผนเส้นทางสีที่ต้องการล่วงหน้าได้เลย', '⏳ 等待对手修路或摸牌……可以提前点击右侧车票规划路线！');
  }

  if (gt === 'splendor') {
    if (game.phase === 'gameover') {
      return L('🏆 จบเกมแล้ว! เช็กคะแนนการ์ดและขุนนางในตารางสรุป', '🏆 对局结束！请在计分板查看总分与购买卡数！');
    }
    if (game.currentTurnPlayerId === self.id) {
      if (game.phase === 'discard_gems') return L('💎 ถืออัญมณีเกิน 10 เม็ด! เลือกคืนส่วนเกินกลับคลังกลาง', '💎 手牌超 10 颗宝石！请退还多余部分至银行。');
      if (game.phase === 'choose_noble') return L('👑 คุณผ่านเงื่อนไขขุนนางหลายใบ เลือกรับขุนนางที่ต้องการ (+3 VP)', '👑 满足多位贵族条件，请选择 1 位领走 +3 分！');
      return L('💎 ตาคุณ: แตะหยิบอัญมณี 3 สี (หรือแตะซ้ำสีเดียวเพื่อหยิบ 2 เม็ด) หรือซื้อ/จองการ์ดเรืองแสงสีเขียว!', '💎 你的回合：拿取 3 色宝石（或连点同色拿 2 颗），或购买/预留绿框高亮卡牌！');
    }
    return L('⏳ รอคู่แข่งเลือกอัญมณีหรือซื้อการ์ด... เล็งการ์ดระดับ 2–3 ที่อยากจองไว้ล่วงหน้าได้เลย', '⏳ 等待对手操作……可先观察桌面贵族需求与高分卡规划下一步！');
  }

  if (gt === 'scout') {
    if (game.phase === 'gameover') return L('🏆 จบครบทุกรอบแล้ว! ดูคะแนนสุทธิในตารางสรุป', '🏆 全轮次已结束！请在总结中查看总积分！');
    if (game.phase === 'flip_choice') {
      return !self.flippedChosen
        ? L('🔄 เลือกเลย: ใช้เลขด้านบนตอนนี้ หรือกด "กลับด้านทั้งมือ (Flip)" เพื่อดูว่ามีคู่/เรียงเยอะกว่าไหม!', '🔄 请决定：保持当前方向，或点击「整手翻转」看看另一面是否更容易凑牌！')
        : L('⏳ รอผู้เล่นอื่นเลือก Flip ให้ครบ...', '⏳ 等待其他玩家完成开局翻转...');
    }
    if (game.currentTurnPlayerId === self.id) {
      return L('🎪 ตาคุณ: แตะไพ่ช่วงที่ติดกันในมือ (Set/Run) เพื่อ Show กินโต๊ะ หรือกดหยิบขอบซ้าย/ขวา (Scout) ไปเสียบระหว่างไพ่ในมือ!', '🎪 你的回合：点选相邻手牌 Show 压过台面，或点击台面左右边缘 Scout 并插回手中！');
    }
    return L('⏳ รอคู่แข่งแสดงโชว์... มองช่องในมือไว้ล่วงหน้าว่าถ้าหยิบใบริมโต๊ะมาเสียบจะได้ตองหรือเรียงยาวตรงไหน', '⏳ 等待对手行动……可先盘算拿哪张边牌插入手中哪里最划算！');
  }

  if (gt === 'sixnimmt') {
    if (game.phase === 'gameover') return L('🏆 จบเกมแล้ว! คนที่กินหัววัวน้อยที่สุดคือผู้ชนะ', '🏆 对局结束！累计牛头最少者获胜！');
    if (game.phase === 'choose_row') {
      return game.pendingRowChooserId === self.id
        ? L('⚠️ เลขของคุณต่ำกว่าทุกแถว! กดแถวที่มีหัววัวน้อยที่สุด (มักเป็นแถวสีเหลือง) เพื่อกินแทน!', '⚠️ 你的数字低于所有行！请点击选择牛头最少的一行收走！')
        : L('⏳ รอเพื่อนเลือกกิน 1 แถว...', '⏳ 等待该玩家选择收走一行...');
    }
    return L('🐂 เลือกไพ่ 1 ใบพร้อมกัน — ระวังแถวที่มี 4–5 ใบ (ช่องที่ 6 กินยกแถว!) หรือลงเลขใกล้อีก 1–2 แต้มหลังหางแถวจะปลอดภัย!', '🐂 全员暗选 1 张牌——小心已叠 4–5 张的高牛头长行，尽量贴近安全行尾出牌！');
  }

  if (gt === 'stockpile') {
    if (game.phase === 'supply') return L('📥 ขั้นที่ 1 จัดกอง: ลากการ์ดทั้ง 2 ใบลงกองหุ้นที่ต้องการ (หรือกดเลือกแล้วกดกอง) โดยตั้งให้ 1 ใบหงาย และ 1 ใบคว่ำ', '📥 第 1 阶段放置筹码：将两张牌拖入或点选放入心仪股堆，设置 1 张明置与 1 张暗置。');
    if (game.phase === 'demand') return L('🔨 ขั้นที่ 2 ประมูล: กดปุ่มราคาบนเครื่องคิดเลขของกองหุ้นที่ต้องการ 1 กอง (กองว่างเริ่ม $0k กองที่มีคนนำต้องใส่ราคามากกว่า)', '🔨 第 2 阶段竞拍：点击目标股堆计算器上的价格按钮出价（空堆可 $0k 起拍，已有出价需加价）。');
    if (game.phase === 'action') return L('⚡ ขั้นที่ 3 ข่าวด่วน: คุณมีการ์ด BOOM/BUST ให้กดเลือกแถวบริษัทที่ต้องการบนกระดานราคาหุ้นเพื่อปรับราคา ±2 ช่อง', '⚡ 第 3 阶段事件卡：在股价表点击任意公司行使用你手中的 BOOM/BUST 卡（±2 格）。');
    if (game.phase === 'selling') return L('💵 ขั้นที่ 4 ขายหุ้น: เลือกจำนวนหุ้นที่ต้องการขายตามราคาปัจจุบัน (หรือกดยืนยันถือต่อทั้งหมด) ก่อนเปิดข่าวพยากรณ์', '💵 第 4 阶段出售：选择按当前股价卖出的股票数量（也可全部保留），确认后进入预测结算。');
    return L('📊 ขั้นที่ 5 สรุปรอบ: ข่าวพยากรณ์เปิดครบแล้ว ตรวจราคาหุ้นใหม่แล้วกดปุ่มเริ่มรอบถัดไปได้เลยครับ', '📊 第 5 阶段结算：查看本轮预测结果与最新股价后，点击进入下一轮。');
  }

  if (gt === 'acquire') {
    if (game.phase === 'place_tile') return L('🧱 วางแผ่น: หาช่องก่อตั้งเครือใหม่ (ได้หุ้นฟรี 1!) หรือขยายเครือที่คุณถือหุ้นใหญ่ไว้', '🧱 放地块：优先创立新连锁拿免费创始股，或扩张重仓连锁！');
    if (game.phase === 'found_chain') return L('✨ ก่อตั้งเครือ: เลือก Tier 1 เมื่อเงินน้อย หรือ Tier 3 (Continental/Tower) เมื่ออยากได้หุ้นแพงและโบนัสสูง!', '✨ 创立连锁：现金少选 Tier 1，充裕选 Tier 3 拿高额奖金！');
    if (game.phase === 'merger_decision') return L('⚔️ ควบรวม: ถ้าหุ้นเครือที่รอดราคาเกิน 2 เท่าของเครือเก่า แลก 2:1 คุ้มกว่าขาย!', '⚔️ 兼并处置：若保留公司股价超被并公司 2 倍，优先 2:1 换股！');
    if (game.phase === 'buy_stocks') return L('📈 ซื้อหุ้นได้ 3 หุ้น: เช็กป้ายโบนัส 1/2 เพื่อคุมอันดับ 1 หรือ 2 ก่อนถูกกลืน!', '📈 限买 3 股：紧盯大/二股东排名抢并购分红！');
    return L('🏨 กำลังรอตาถัดไป...', '🏨 等待下一行动...');
  }

  if (gt === 'chinatown') {
    if (game.phase === 'choose_lots') return L('📜 ขั้นที่ 1 เลือกโฉนด: แตะเลือกใบโฉนดที่ต้องการเก็บให้ครบตามจำนวนรอบนี้ แล้วกดยืนยันครับ', '📜 第 1 步选地皮：点选地图高亮地块或下方地契卡选满数量后确认。');
    if (game.phase === 'trade_build') return L('🤝 ขั้นที่ 2 เจรจา & สร้างร้าน: ลากไทล์ร้านค้าลงบนแปลงที่ดินสีของคุณ (หรือเปิดโต๊ะเจรจาแลกกับเพื่อน) เสร็จแล้วกดพร้อมรับรายได้ครับ', '🤝 第 2 步交易与开店：将店铺拖到你的空地上，或发起交易，完成后点击准备结算。');
    return L('🏮 ขั้นที่ 3 สรุปรอบ: ตรวจรายได้ปีนี้แล้วกดปุ่มเพื่อเดินปฏิทินสู่ปีถัดไปครับ', '🏮 第 3 步结算：查看本年收入后点击推进到下一年。');
  }

  if (gt === 'bohnanza') {
    if (game.phase === 'plant_hand') return L('🌱 ปลูกไพ่ซ้ายสุดก่อน! จากนั้นเลือกปลูกใบที่ 2 เพิ่มได้ถ้าเข้าแปลงเดิม', '🌱 必须先种最左侧第 1 张！若第 2 张也吻合可顺手再种！');
    if (game.phase === 'trade_donate') return L('🛒 เปิดตลาด: แจกถั่วที่ขวางลำดับมือให้ฟรีก็ได้เพื่อเร่งไพ่ดีด้านหลังขึ้นมาปลูก!', '🛒 集市交易：把挡路杂豆免费送出即可变相“理牌”！');
    if (game.phase === 'plant_traded') return L('🌿 ปลูกถั่วในคิวให้ครบ (ระวังกฎคุ้มครองต้นถั่ว ห้ามเก็บแปลง 1 ต้นเมื่อมีแปลง ≥2 ต้น!)', '🌿 种完队列全部豆子（注意豆田保护规则！）');
    return L('🫘 ไร่ถั่ว Bohnanza กำลังเดินเกม...', '🫘 种豆得豆进行中...');
  }

  // Viticulture
  if (game.phase === 'setup') {
    return L('🏡 เตรียมตัวเริ่มเกม: เลือกมรดกจากการ์ด Papa (รับเงินเพิ่ม หรือรับสิ่งก่อสร้างฟรีเพื่อเริ่มสร้างไร่องุ่น!)', '🏡 开局准备：选择父亲卡遗产（拿额外里拉，或直接免费获得起始建筑！）。');
  }
  if (game.phase === 'spring') {
    return game.currentTurnPlayerId === self.id
      ? L('🌅 ฤดูใบไม้ผลิ: คลิกเลือกแถวตื่นนอน 1–7 (เลขน้อยเล่นก่อน / แถวล่างได้โบนัสเช่น องุ่น เงิน VP หรือคนงานเทาที่แถว 7!)', '🌅 春季：点击选择 1–7 号起床顺位（靠前先手 / 靠后拿葡萄藤、里拉、VP 或 7 号临时灰工人！）。')
      : L('⏳ รอคู่แข่งเลือกแถวตื่นนอน...', '⏳ 等待对手选择起床顺位...');
  }
  if (game.phase === 'summer') {
    return game.currentTurnPlayerId === self.id
      ? L('☀️ ฤดูร้อน: คลิก/ลากคนงานไปวางช่องวงรีสีเหลือง (เช่น จั่วต้นองุ่น, สร้างโครงค้าง, ปลูกองุ่น) — แนะนำเหลือคนงานอย่างน้อย 1–2 ตัวแล้วกด "ผ่านฤดูนี้" เพื่อใช้หน้าหนาว!', '☀️ 夏季：点击或拖动工人放到黄色行动格（抽藤、造建筑、种植）——建议留 1–2 名工人点「跳过本季」供冬季收获酿酒！')
      : L('⏳ รอคู่แข่งวางคนงานฤดูร้อน...', '⏳ 等待对手执行夏季行动...');
  }
  if (game.phase === 'autumn') {
    return L('🍂 ฤดูใบไม้ร่วง: เลือกจั่วการ์ดผู้มาเยือนฤดูร้อนหรือฤดูหนาว (ช่วยเร่งแต้มและทรัพยากรได้เยอะมาก!)', '🍂 秋季：免费选择抽取夏季或冬季访客卡（访客卡能极大加速发育与得分！）。');
  }
  if (game.phase === 'winter') {
    return game.currentTurnPlayerId === self.id
      ? L('❄️ ฤดูหนาว: วางคนงานที่เหลือลงช่องสีน้ำเงินเพื่อ เก็บเกี่ยว → ทำไวน์ → ส่งออเดอร์รับ VP หรือฝึกคนงานเพิ่ม!', '❄️ 冬季：用剩余工人放蓝色行动格：收获葡萄 → 酿酒 → 交付订单拿 VP，或培训新工人！')
      : L('⏳ รอคู่แข่งวางคนงานฤดูหนาว...', '⏳ 等待对手执行冬季行动...');
  }
  if (game.phase === 'year_end_discard') {
    return L('🃏 สิ้นปี: มือคุณมีไพ่เกิน 7 ใบ เลือกทิ้งไพ่ที่ไม่จำเป็นให้เหลือไม่เกิน 7 ใบ', '🃏 年末弃牌：你的手牌超过 7 张，请选择弃置多余卡牌至不超过 7 张。');
  }
  return null;
}

export function renderCoachBarHtml(snapshot) {
  if (!practiceCoachEnabled) return '';
  const tip = getLiveCoachTip(snapshot);
  if (!tip) return '';
  return `
    <div id="practice-coach-bar" class="practice-coach-bar" data-no-i18n="1">
      <span class="practice-coach-badge">🎓 ${L('โค้ชสอนเล่น', '实时教练')}</span>
      <span class="practice-coach-text">${tip}</span>
      <div class="practice-coach-actions">
        <button type="button" class="btn btn-sm btn-outline" data-coach-open-guide>${t('coachOpenTutorial')}</button>
        <button type="button" class="btn btn-sm btn-ghost" data-coach-dismiss title="${t('coachDismiss')}">✕</button>
      </div>
    </div>
  `;
}

export function getTutorialSelfCheck() {
  return {
    games: ['viticulture', 'azul', 'loveletter', 'manila', 'shark', 'architects', 'seasalt', 'ttr', 'splendor', 'scout', 'sixnimmt', 'stockpile', 'acquire', 'chinatown', 'bohnanza'],
    drillCounts: {
      viticulture: getViticultureDrills().length,
      azul: getAzulDrills().length,
      loveletter: getLoveLetterDrills().length,
      manila: getManilaDrills().length,
      shark: getSharkDrills().length,
      architects: getArchitectsDrills().length,
      seasalt: getSeaSaltDrills().length,
      ttr: getTtrDrills().length,
      splendor: getSplendorDrills().length,
      scout: getScoutDrills().length,
      sixnimmt: getSixNimmtDrills().length,
      stockpile: getStockpileDrills().length,
      acquire: getAcquireDrills().length,
      chinatown: getChinatownDrills().length,
      bohnanza: getBohnanzaDrills().length,
    },
    lang: getLang(),
  };
}
