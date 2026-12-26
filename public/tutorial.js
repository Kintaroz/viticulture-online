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
  return renderViticultureGuide();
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
  return renderViticultureExamples();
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
  return getViticultureDrills();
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
  const safeGame = ['azul', 'loveletter', 'manila', 'shark', 'architects'].includes(gameType) ? gameType : 'viticulture';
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
    games: ['viticulture', 'azul', 'loveletter', 'manila', 'shark', 'architects'],
    drillCounts: {
      viticulture: getViticultureDrills().length,
      azul: getAzulDrills().length,
      loveletter: getLoveLetterDrills().length,
      manila: getManilaDrills().length,
      shark: getSharkDrills().length,
      architects: getArchitectsDrills().length,
    },
    lang: getLang(),
  };
}
