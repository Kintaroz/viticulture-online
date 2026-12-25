// Bilingual (Thai / Simplified Chinese) Guide, Worked Gameplay Examples, Interactive Practice Drills & Live Coach
// Covers all 3 games: Viticulture EE, Azul: Summer Pavilion, and Love Letter (2019 21-card edition)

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
  return renderViticultureGuide();
}

function renderManilaGuide() {
  return `
    <div class="tut-section">
      <div class="tut-goal-card tone-azul">
        <div class="tut-goal-icon">⚓</div>
        <div>
          <h4>${L('เป้าหมายของเกม Manila (มะนิลา)', '马尼拉游戏目标')}</h4>
          <p>${L(
            'ทำกำไรให้ได้มากที่สุดจากการค้าขายสินค้าเถื่อน 4 ชนิด (<strong>โสม 18, จันทน์เทศ 24, ผ้าไหม 30, หยก 36</strong>) เมื่อมีสินค้าใดราคาตลาดมืดแตะ <strong>30 เปโซ</strong> เกมจบลงทันที — นับเงินสด + มูลค่าหุ้น − หนี้จำนอง (15/ใบ) ใครรวยที่สุดชนะ!',
            '通过投资 4 种黑市货物（<strong>人参 18、肉豆蔻 24、丝绸 30、玉石 36</strong>）与海运押注赚取暴利！一旦有任意货物黑市价格达到 <strong>30 比索</strong> 立即结束，现金 + 股票市值 − 抵押罚金 (15/张) 最高者获胜！'
          )}</p>
        </div>
      </div>
      <div class="tut-grid-2">
        <div class="tut-step-card">
          <div class="tut-step-badge spring">1. ${L('ประมูลเจ้าท่า & จัดเรือ', '竞拍港务长与布船')}</div>
          <p>${L('ผู้ชนะประมูลได้ซื้อหุ้น 1 ใบ (ขั้นต่ำ 5 เปโซ) เลือก 3 จาก 4 สินค้าขึ้นเรือ และกระจายจุดเริ่ม 0–5 ให้ผลรวมเท่ากับ <strong>9</strong>', '竞拍胜者可买 1 张股票（最低 5 比索），选 3 种货物装船并分配 0–5 的起始格（合计必须为 <strong>9</strong>）。')}</p>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge summer">2. ${L('วางลูกน้อง & ทอย 3 ครั้ง', '布人与 3 次掷骰')}</div>
          <p>${L('ส่งลูกน้องขึ้นเรือ, ท่าเรือ A/B/C, อู่ซ่อม A/B/C, โจรสลัด (ช่อง 13), ต้นหนเรือ (±1/±2 ก่อนทอย 3) หรือประกันภัย (รับทันที +10 เปโซ แต่ต้องจ่ายค่าอู่ซ่อม!)', '派遣船员登船、押注港口/修船厂 A/B/C、海盗（13格触发）、领航员（第3掷前±1/±2）或保险公司（立得+10但须赔付船厂！）。')}</p>
        </div>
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
          <h4>${L('เป้าหมายของเกม Shark (ชาร์ค)', '鲨鱼大亨游戏目标')}</h4>
          <p>${L(
            'บริหารพอร์ตหุ้น 4 บริษัทมหาชน (แดง / น้ำเงิน / เขียว / เหลือง) ทุกคนเริ่มด้วยเงินสด <strong>$0K</strong> + เลือกหุ้นฟรีคนละ 1 ใบ (สีซ้ำได้) ทอยลูกเต๋า 2 ลูกวางตึก 2.5D ลงตารางเมือง 10×10 เพื่อรับทุนก้อนแรก ดันราคาหุ้นรับเงินปันผล และกลืนกิจการคู่แข่ง — จบเกมเมื่อบริษัทใดวางครบ 15 ตึก, หุ้นแตะ <strong>$15K</strong>, หรือหุ้นหมดตลาด 88 ใบ ใครทรัพย์สินรวมสูงสุดชนะ!',
            '操盘四大上市公司（红/蓝/绿/黄），每人开局 <strong>$0K</strong> 现金并免费选 1 股（可选相同颜色），先掷双骰在 10×10 都市建造 2.5D 大楼赚取启动资金、推高股价领分红并吞并对手！当任一公司建满 15 栋、股价达 <strong>$15K</strong> 或 88 股全部售罄时清算，总资产最高者胜！'
          )}</p>
        </div>
      </div>
      <div class="tut-grid-2">
        <div class="tut-step-card">
          <div class="tut-step-badge spring">1. ${L('กลุ่มตึก & ราคาหุ้น', '楼群与股价计算')}</div>
          <p>${L('เฉพาะกลุ่มตึกสีเดียวกันที่ติดกัน <strong>≥2 หลัง</strong> จะนับเป็นราคาหุ้นหลังละ <strong>$1K</strong> (ตึกแรกสุดของบริษัทเปิดที่ $1K) ทุกครั้งที่ราคาขึ้น ผู้ถือหุ้นรับปันผลทันที!', '仅 <strong>≥2 栋</strong> 同色相连楼群计入股价（每栋 <strong>$1K</strong>；公司首栋孤楼开盘价 $1K）。股价每涨，股东立即按涨幅领现金分红！')}</p>
        </div>
        <div class="tut-step-card">
          <div class="tut-step-badge winter">2. ${L('ฉลามกลืนกิจการ (Takeover)', '鲨鱼吞并 (Takeover)')}</div>
          <p>${L('ห้ามวางชนกลุ่มต่างสีที่ใหญ่กว่าหรือเท่ากัน — แต่ถ้ากลุ่มเรา <strong>ใหญ่กว่า</strong> จะกลืนตึกคู่แข่งหายไปทันที และผู้ถือหุ้นนั้นต้องจ่ายคืนธนาคารตามราคาที่ร่วง!', '不能紧邻更大或相等的异色楼群；但只要己方规模<strong>严格更大</strong>，立即吞并移除对手楼群，对方股东必须按跌幅赔钱给银行！')}</p>
        </div>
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
  return renderViticultureExamples();
}

function renderManilaExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge spring">⛵ ${L('ตัวอย่าง Manila: จัดเรือ & แบ่งเงินรางวัล', '马尼拉示例：布船与奖金分配')}</span></div>
        <div class="tut-example-flow">
          <div class="tut-ex-node"><div class="tut-ex-title">👑 ${L('เจ้าท่าตั้งเรือรวม 9', '港务长分配起点=9')}</div><p>${L('ถือหุ้นหยก 2 ใบ → วางเรือหยกที่ <strong>ช่อง 5</strong>, ผ้าไหม ช่อง 3, โสม ช่อง 1 (5+3+1=9)', '手握 2 张玉石股 → 玉石放 <strong>5格</strong>、丝绸 3格、人参 1格 (5+3+1=9)')}</p></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">🎲 ${L('ทอย 3 รอบถึง 14+', '3次掷骰抵 14+')}</div><p>${L('เรือหยกถึงท่า! มีลูกน้องนั่งอยู่ 3 คน → หารรางวัล 36÷3 = <strong>คนละ 12 เปโซ</strong> + หุ้นหยกขึ้นราคา!', '玉石成功进港！船上 3 名船员平分 36÷3 = <strong>每人 12 比索</strong>，且玉石黑市涨价！')}</p></div>
        </div>
      </div>
    </div>
  `;
}

function renderSharkExamples() {
  return `
    <div class="tut-section">
      <div class="tut-example-card">
        <div class="tut-example-hdr"><span class="tut-step-badge winter">🦈 ${L('ตัวอย่าง Shark: ปันผล & กลืนกิจการ!', '鲨鱼示例：拉升分红与吞并！')}</span></div>
        <div class="tut-example-flow">
          <div class="tut-ex-node"><div class="tut-ex-title">💹 ${L('ซื้อหุ้นแดง 3 ใบก่อนทอย', '掷骰前先买 3 股红')}</div><p>${L('แดงราคา $2K (มีกลุ่ม 2 ตึก) ซื้อ 3 ใบจ่าย $6K', '红股价 $2K（2连楼），花 $6K 买入 3 股')}</p></div>
          <div class="tut-ex-arrow">➜</div>
          <div class="tut-ex-node"><div class="tut-ex-title">🏗️ ${L('วางแดงเชื่อมกลุ่ม = 3 ตึก ชนเขียว 2 ตึก!', '红扩至 3 连楼并撞击绿 2 连楼！')}</div><p>${L('แดงขึ้น $3K (+1K×3 = +$3K ปันผล + $3K โบนัส) • <strong>🦈 กลืนเขียว 2 ตึกหายวับ!</strong>', '红涨至 $3K（获 $3K 分红 + $3K 建楼奖）• <strong>🦈 吞并绿色 2 栋楼令绿股崩盘！</strong>')}</p></div>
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
  return getViticultureDrills();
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
  const safeGame = ['azul', 'loveletter', 'manila', 'shark'].includes(gameType) ? gameType : 'viticulture';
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
    games: ['viticulture', 'azul', 'loveletter', 'manila', 'shark'],
    drillCounts: {
      viticulture: getViticultureDrills().length,
      azul: getAzulDrills().length,
      loveletter: getLoveLetterDrills().length,
      manila: getManilaDrills().length,
      shark: getSharkDrills().length,
    },
    lang: getLang(),
  };
}
