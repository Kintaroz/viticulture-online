// Architects of the West Kingdom — Complete Interactive Tabletop UI (Desktop, iPad, Mobile)

let archMobTab = 'board';
let archFeedTab = 'all';
let archHandCollapsed = false;
let archPeekPlayerId = null;
let archBoardZoom = 1;
let archBoardExpanded = false;
let archActiveZone = 'all';
let archDismissedGameOver = false;
let archLastRoomCode = null;
let archLastEventSeq = -1;
let archLastAutoModalKey = null;
let archGuildModalTab = 'build';
let archDismissedByAction = false;

export function resetArchitectsUiState() {
  archMobTab = 'board';
  archFeedTab = 'all';
  archHandCollapsed = false;
  archPeekPlayerId = null;
  archBoardZoom = 1;
  archBoardExpanded = false;
  archActiveZone = 'all';
  archDismissedGameOver = false;
  archLastRoomCode = null;
  archLastEventSeq = -1;
  archLastAutoModalKey = null;
  archGuildModalTab = 'build';
  archDismissedByAction = false;
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

function resMeta(id, ctx) {
  const m = ctx.CONFIG?.ARCHITECTS?.RESOURCE_META?.[id];
  if (!m) return { id, name: id, emoji: '📦' };
  return { ...m, label: ctx.isZh?.() ? m.nameZh : m.name };
}

function skillMeta(id, ctx) {
  const m = ctx.CONFIG?.ARCHITECTS?.SKILL_META?.[id];
  if (!m) return { id, name: id, emoji: '🔨' };
  return { ...m, label: ctx.isZh?.() ? m.nameZh : m.name };
}

function charMeta(charId, ctx) {
  const c = ctx.CONFIG?.ARCHITECTS?.CHARACTERS?.[charId];
  if (!c) return { id: charId, name: charId, art: '/assets/arch-player-mat.jpg', powerDesc: '' };
  return {
    ...c,
    label: ctx.isZh?.() ? c.nameZh : c.name,
    desc: ctx.isZh?.() ? c.powerDescZh : c.powerDesc,
  };
}

function locMeta(locId, ctx) {
  const l = ctx.CONFIG?.ARCHITECTS?.LOCATIONS?.[locId];
  if (!l) return { id: locId, name: locId, emoji: '📍', shortRule: '' };
  return {
    ...l,
    label: ctx.isZh?.() ? l.nameZh : l.name,
    rule: ctx.isZh?.() ? l.shortRuleZh : l.shortRule,
  };
}

function meepleSvg(hex, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="7.5" r="4.5" fill="${hex}" stroke="#1c1209" stroke-width="1.8"/>
    <path d="M8.5 14 C8.5 11.2 23.5 11.2 23.5 14 L26 27.5 C26 29 22 29.6 16 29.6 C10 29.6 6 29 6 27.5 Z" fill="${hex}" stroke="#1c1209" stroke-width="1.8"/>
  </svg>`;
}

function getSkillsForPlayer(player) {
  const out = { carpentry: 0, masonry: 0, tiling: 0 };
  for (const app of player?.apprentices || []) {
    out.carpentry += Number(app.skills?.carpentry || 0);
    out.masonry += Number(app.skills?.masonry || 0);
    out.tiling += Number(app.skills?.tiling || 0);
  }
  return out;
}

function getEffectiveCostClient(player, bld) {
  const out = { clay: 0, wood: 0, stone: 0, gold: 0, marble: 0 };
  for (const r of Object.keys(out)) out[r] = Number(bld?.cost?.[r] || 0);
  for (const app of player?.apprentices || []) {
    if (app.effect?.type === 'build_discount' && out[app.effect.resource] > 0) {
      out[app.effect.resource] = Math.max(0, out[app.effect.resource] - Number(app.effect.amount || 1));
    }
  }
  return out;
}

function getTaxDiscountClient(player, ctx) {
  const vt = ctx.CONFIG?.ARCHITECTS?.VIRTUE_TRACK || [];
  const vEntry = vt[player?.virtue ?? 7] || { taxDiscount: 0 };
  const cMeta = ctx.CONFIG?.ARCHITECTS?.CHARACTERS?.[player?.characterId];
  let appDisc = 0;
  for (const app of player?.apprentices || []) {
    if (app.effect?.type === 'tax_evasion') appDisc += Number(app.effect.amount || 1);
  }
  return (vEntry.taxDiscount || 0) + (cMeta?.taxDiscount || 0) + appDisc;
}

function canAffordBuildingClient(player, bld, ctx) {
  if (!player || !bld) return false;
  const pSkills = getSkillsForPlayer(player);
  for (const sk of ['carpentry', 'masonry', 'tiling']) {
    if (pSkills[sk] < (bld.skills?.[sk] || 0)) return false;
  }
  const cost = getEffectiveCostClient(player, bld);
  const res = player.resources || {};
  if ((res.clay || 0) < cost.clay || (res.wood || 0) < cost.wood || (res.stone || 0) < cost.stone) return false;
  const wild = Boolean(ctx.CONFIG?.ARCHITECTS?.CHARACTERS?.[player.characterId]?.goldMarbleWild);
  if (wild) {
    return (res.gold || 0) + (res.marble || 0) >= cost.gold + cost.marble;
  }
  return (res.gold || 0) >= cost.gold && (res.marble || 0) >= cost.marble;
}

function canCathedralClient(game, player, ctx) {
  const vt = ctx.CONFIG?.ARCHITECTS?.VIRTUE_TRACK || [];
  const vEntry = vt[player?.virtue ?? 7];
  if (vEntry && !vEntry.canCathedral) {
    return { ok: false, reason: L(ctx, 'คุณธรรม < 5', '美德 < 5') };
  }
  const nextLvl = (player?.cathedralLevel || 0) + 1;
  if (nextLvl > 5) return { ok: false, reason: L(ctx, 'ถึงยอดแล้ว', '已达顶层') };
  const tier = (ctx.CONFIG?.ARCHITECTS?.CATHEDRAL_TIERS || [])[nextLvl - 1];
  if (!tier) return { ok: false, reason: '-' };
  const occ = game.cathedralOccupants?.[tier.level] || [];
  if (occ.length >= tier.slots) return { ok: false, reason: L(ctx, 'ชั้นเต็มแล้ว', '名额已满') };
  const cMeta = ctx.CONFIG?.ARCHITECTS?.CHARACTERS?.[player.characterId];
  if (!cMeta?.freeCathedralDiscard && (player.hand?.length || 0) < 1) {
    return { ok: false, reason: L(ctx, 'ต้องมีการ์ดทิ้ง', '需手牌弃置') };
  }
  const wild = Boolean(cMeta?.goldMarbleWild);
  const res = player.resources || {};
  const c = tier.cost || {};
  const okBasic =
    (res.clay || 0) >= (c.clay || 0) && (res.wood || 0) >= (c.wood || 0) && (res.stone || 0) >= (c.stone || 0);
  const okRare = wild
    ? (res.gold || 0) + (res.marble || 0) >= (c.gold || 0) + (c.marble || 0)
    : (res.gold || 0) >= (c.gold || 0) && (res.marble || 0) >= (c.marble || 0);
  if (!okBasic || !okRare) return { ok: false, reason: L(ctx, 'ทรัพยากรไม่พอ', '资源不足') };
  return { ok: true, tier };
}

function getWorkshopPreviewClient(game, player, slotIndex, ctx) {
  const entry = game.workshopDisplay?.[slotIndex];
  if (!entry?.card) return { ok: false, totalSilverNeeded: 99, skipCost: 0 };
  const col = slotIndex % 4;
  const row = Math.floor(slotIndex / 4);
  const w = Math.max(1, game.boardWorkers?.workshop?.[player.id] || 1);
  const skipCost = Math.max(0, col - Math.min(3, w - 1));
  const cMeta = ctx.CONFIG?.ARCHITECTS?.CHARACTERS?.[player.characterId];
  let appDisc = cMeta?.apprenticeDiscount || 0;
  for (const app of player.apprentices || []) {
    if (app.effect?.type === 'hire_discount') appDisc += Number(app.effect.silver || 1);
  }
  const supplyCost = Math.max(0, 2 - appDisc);
  const taxCost = Math.max(0, 2 - getTaxDiscountClient(player, ctx));
  const totalSilverNeeded = supplyCost + taxCost + skipCost;
  return {
    ok: (player.silver || 0) >= totalSilverNeeded,
    supplyCost,
    taxCost,
    skipCost,
    totalSilverNeeded,
    coinsOnCard: entry.coins || 0,
  };
}

function formatCostIconsHtml(cost, ctx) {
  const parts = [];
  for (const r of ['clay', 'wood', 'stone', 'gold', 'marble']) {
    if (cost?.[r] > 0) {
      const rm = resMeta(r, ctx);
      parts.push(`${rm.emoji}${cost[r]}`);
    }
  }
  return parts.join(' ') || '—';
}

function getLocationPreview(game, player, locId, ctx) {
  if (!player) return { ok: true, label: '' };
  const wNext = (game.boardWorkers?.[locId]?.[player.id] || 0) + 1;
  const taxDisc = getTaxDiscountClient(player, ctx);
  const vEntry = (ctx.CONFIG?.ARCHITECTS?.VIRTUE_TRACK || [])[player.virtue] || { canBlackMarket: true };

  if (locId === 'forest') return { ok: true, label: `+${wNext} 🪵` };
  if (locId === 'quarry') return { ok: true, label: `+${wNext} 🪨` };
  if (locId === 'mines') return { ok: true, label: `+${wNext}🧱 / +${Math.floor(wNext / 2)}🥇` };
  if (locId === 'silversmith') return { ok: true, label: `+${1 + wNext} 🪙` };
  if (locId === 'storehouse') return { ok: true, label: `${wNext}× ${L(ctx, 'แลก', '兑换')}` };
  if (locId === 'workshop') {
    const hireTax = Math.max(0, 2 - taxDisc);
    return { ok: true, label: `4→${2 + hireTax}🪙 / +${1 + Math.floor(wNext / 2)}🃏` };
  }
  if (locId === 'town_centre') {
    const capTax = Math.max(0, 1 - taxDisc);
    return { ok: true, label: `${L(ctx, 'จับ', '抓')} ${wNext}× (${capTax}🪙)` };
  }
  if (locId === 'guardhouse') {
    return { ok: true, label: `${wNext}× ${L(ctx, 'จัดการคุก', '狱务')}` };
  }
  if (locId === 'tax_stand') {
    if (!vEntry.canBlackMarket) return { ok: false, label: L(ctx, '🔒 คุณธรรม≥10', '🔒 美德≥10') };
    if ((game.taxStand || 0) <= 0) return { ok: false, label: L(ctx, 'ไม่มีเงินภาษี', '无税银') };
    if (Object.values(game.boardWorkers?.tax_stand || {}).some((v) => v > 0)) {
      return { ok: false, label: L(ctx, '🔒 ช่องไม่ว่าง', '🔒 已占') };
    }
    return { ok: true, label: `+${game.taxStand}🪙 (-2⚖️)` };
  }
  if (locId === 'black_market') {
    if (!vEntry.canBlackMarket) return { ok: false, label: L(ctx, '🔒 คุณธรรม≥10', '🔒 美德≥10') };
    const freeSlots = game.blackMarket.slots.filter((s) => s === null).length;
    if (freeSlots === 0) return { ok: false, label: L(ctx, 'เต็ม 3 ช่อง', '已满') };
    return { ok: true, label: `1–3🪙 (-1⚖️)` };
  }
  if (locId === 'guildhall') {
    const canBuild = (player.hand || []).some((b) => canAffordBuildingClient(player, b, ctx));
    const canCath = canCathedralClient(game, player, ctx).ok;
    if (!canBuild && !canCath) return { ok: false, label: L(ctx, '🔒 ยังสร้างไม่ได้', '🔒 暂不可建') };
    return {
      ok: true,
      label: canCath && canBuild ? L(ctx, 'สร้าง / วิหาร', '建造/大教堂') : canCath ? L(ctx, '⛪ มหาวิหาร', '⛪ 大教堂') : L(ctx, '🏛️ ก่อสร้าง', '🏛️ 建造'),
    };
  }
  return { ok: true, label: '' };
}

function getPhaseLabel(game, ctx) {
  const map = {
    draft_buildings: L(ctx, '🃏 ดราฟต์การ์ดสิ่งก่อสร้าง', '🃏 轮抽初始建筑卡'),
    draft_apprentices: L(ctx, '🔨 ดราฟต์ลูกมือเริ่มต้น', '🔨 轮抽初始学徒'),
    playing: L(ctx, '⚒️ กำลังก่อสร้างนคร', '⚒️ 建设进行中'),
    final_round: L(ctx, `🔔 รอบสุดท้าย! (เหลือ ${game.finalRoundRemainingTurns} ตา)`, `🔔 最终轮！（剩 ${game.finalRoundRemainingTurns} 步）`),
    gameover: L(ctx, '🏆 จบเกม', '🏆 游戏结束'),
  };
  return map[game.phase] || game.phase;
}

function getPendingPromptText(game, ctx) {
  if (!game.pending) {
    return L(ctx, 'เลือกวางคนงาน 1 ตัวลงสถานที่บนกระดาน', '请选择 1 处地点放置工人');
  }
  const map = {
    mines: L(ctx, 'เลือกขุดดินเหนียว หรือ ทองคำ ที่เหมืองแร่', '在矿山选择采集黏土或黄金'),
    storehouse: L(ctx, `คลังหลวง: เลือกแลกทรัพยากร (เหลือ ${game.pending.remaining} ครั้ง)`, `国王仓库：兑换资源（剩 ${game.pending.remaining} 次）`),
    workshop: L(ctx, 'โรงช่าง: เลือกจ้างลูกมือ หรือ จั่วการ์ดสิ่งก่อสร้าง', '工坊：雇佣学徒或摸取建筑卡'),
    town_centre: L(ctx, `จัตุรัสกลางเมือง: เลือกจับกุมคนงาน (เหลือ ${game.pending.remaining})`, `市中心广场：选择抓捕工人（剩 ${game.pending.remaining}）`),
    guardhouse: L(ctx, `ป้อมยาม: จัดการคุกและหนี้ (เหลือ ${game.pending.remaining})`, `卫兵所：处理监狱与债务（剩 ${game.pending.remaining}）`),
    black_market_slot2: L(ctx, 'ตลาดมืดช่อง 2: จ้างลูกมือฟรี หรือ ดูสิ่งก่อสร้าง 5 ใบ', '黑市2格：免费雇学徒或看5选1建筑卡'),
    guildhall: L(ctx, 'หอสมาคมช่าง: สร้างสิ่งก่อสร้าง หรือ ร่วมสร้างมหาวิหาร', '行会大厅：建造建筑或捐建大教堂'),
    discard_hand: L(ctx, `ทิ้งการ์ดสิ่งก่อสร้างให้เหลือ ≤ 6 ใบ (ทิ้ง ${game.pending.excess})`, `需弃建筑卡至 ≤6 张（弃 ${game.pending.excess}）`),
    discard_apprentice: L(ctx, 'ปลดลูกมือส่วนเกินออก 1 คน', '请解雇 1 名超限学徒'),
  };
  return map[game.pending.type] || '';
}

function playEventSfx(game, ctx) {
  const seq = game.eventSeq || 0;
  if (seq <= archLastEventSeq) return;
  archLastEventSeq = seq;
  const ev = game.lastEvent;
  if (!ev) return;
  if (ev.kind === 'black_market_reset' || ev.kind === 'capture') ctx.SFX?.prisonClang?.();
  else if (ev.kind === 'build') ctx.SFX?.hammerBuild?.();
  else if (ev.kind === 'cathedral') ctx.SFX?.cathedralBell?.();
  else if (ev.kind === 'place_worker' && ev.locationId === 'tax_stand') ctx.SFX?.taxSteal?.();
  else if (ev.kind === 'place_worker') ctx.SFX?.meeplePlace?.();
  else if (ev.kind === 'gameover') ctx.SFX?.fanfare?.();
}

// ============================================================================
// INTERACTIVE MODALS
// ============================================================================

function openArchitectsModalIfNeeded(game, self, isMyTurn, snapshot, ctx) {
  if (!isMyTurn || !self || game.phase === 'gameover') return;
  let modalKey = null;

  if (game.phase === 'draft_buildings') {
    modalKey = `draft_b:${game.draftStep}:${game.draftSubTurn}`;
  } else if (game.phase === 'draft_apprentices') {
    modalKey = `draft_a:${game.draftSubTurn}`;
  } else if (game.pending && game.pending.playerId === self.id) {
    modalKey = `pnd:${game.pending.type}:${game.pending.remaining ?? ''}:${game.pending.excess ?? ''}:${game.pending.capturesDone ?? ''}:${game.turnNumber}`;
  }

  if (!modalKey || modalKey === archLastAutoModalKey) return;
  archLastAutoModalKey = modalKey;
  openCurrentActionModal(game, self, ctx);
}

function sendArchModalAction(ctx, action, opts = {}) {
  archDismissedByAction = true;
  return ctx.sendAction(action, opts).then((ok) => {
    if (!ok) archDismissedByAction = false;
    return ok;
  });
}

function appendCancelPlacementBtn(footer, pnd, ctx) {
  if (!pnd?.canCancel || !footer) return;
  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.id = 'arch-modal-cancel-placement';
  cancelBtn.className = 'btn btn-outline arch-btn-cancel-place';
  cancelBtn.textContent = L(ctx, '↩️ ยกเลิกวางคนงาน (เปลี่ยนช่อง)', '↩️ 取消放置工人（换地点）');
  cancelBtn.onclick = () => {
    ctx.SFX?.click();
    sendArchModalAction(ctx, { type: 'cancel_pending' }, { skipConfirm: true });
  };
  footer.appendChild(cancelBtn);
}

function pendingModalOnClose(pnd, ctx) {
  return () => {
    if (archDismissedByAction) return;
    const msg = pnd?.canCancel
      ? L(
          ctx,
          'ปิดหน้าต่างชั่วคราว — แตะแถบสีทองด้านบนหรือคลิกช่องเดิมเพื่อทำต่อ หรือกด "↩️ ยกเลิกวางคนงาน" เพื่อเปลี่ยนช่อง',
          '已暂时关闭窗口 — 点击顶部金色横幅或原地点即可继续，或点"取消放置工人"换地点'
        )
      : L(
          ctx,
          'ปิดหน้าต่างชั่วคราว — แตะแถบสีทองด้านบนหรือคลิกช่องเดิมเพื่อทำรายการต่อให้จบเทิร์น',
          '已暂时关闭窗口 — 请点击顶部金色横幅继续完成本回合操作'
        );
    ctx.showToast?.(msg);
  };
}

function openCurrentActionModal(game, self, ctx) {
  if (!self) return;
  archDismissedByAction = false;

  if (game.phase === 'draft_buildings') {
    ctx.openModal(
      L(ctx, `🃏 ดราฟต์สิ่งก่อสร้างเริ่มต้น (รอบ ${game.draftStep + 1}/3)`, `🃏 初始建筑卡轮抽（第 ${game.draftStep + 1}/3 轮）`),
      (body) => {
        body.innerHTML = `<p class="muted-label">${L(ctx, 'เลือกเก็บ 1 ใบไว้ในมือ ที่เหลือจะส่งต่อให้ผู้เล่นถัดไปตามเข็มนาฬิกา:', '选择保留 1 张手牌，其余顺时针传给下一位玩家：')}</p>`;
        const grid = document.createElement('div');
        grid.className = 'arch-modal-grid';
        for (const c of self.draftHand || []) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'arch-modal-card-btn';
          btn.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong>${ctx.escapeHtml(ctx.isZh?.() ? c.nameZh : c.name)}</strong>
              <span class="badge-passed">+${c.vp} VP</span>
            </div>
            <div style="font-size:0.78rem">${L(ctx, 'ทักษะ', '技能')}: ${Object.entries(c.skills || {}).filter(([, v]) => v > 0).map(([k, v]) => `${skillMeta(k, ctx).emoji}×${v}`).join(' ') || '—'}</div>
            <div style="font-size:0.78rem">${L(ctx, 'ราคา', '费用')}: ${formatCostIconsHtml(c.cost, ctx)}</div>
            <div class="muted-label">${ctx.escapeHtml(ctx.isZh?.() ? c.descZh : c.desc)}</div>
          `;
          btn.onclick = () => sendArchModalAction(ctx, { type: 'draft_pick', cardId: c.id });
          grid.appendChild(btn);
        }
        body.appendChild(grid);
      },
      true,
      pendingModalOnClose(null, ctx)
    );
    return;
  }

  if (game.phase === 'draft_apprentices') {
    ctx.openModal(
      L(ctx, '🔨 เลือกลูกมือเริ่มต้น 1 คน (BGA QOL)', '🔨 轮抽 1 名初始学徒（BGA 扩展）'),
      (body) => {
        body.innerHTML = `<p class="muted-label">${L(ctx, 'เลือกลูกมือเริ่มต้นฟรี 1 คนเข้าทีมของคุณ:', '免费挑选 1 名学徒加入你的团队：')}</p>`;
        const grid = document.createElement('div');
        grid.className = 'arch-modal-grid';
        for (const a of game.draftApprenticePool || []) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'arch-modal-card-btn';
          btn.innerHTML = `
            <div style="display:flex;gap:8px;align-items:center">
              <img src="${a.art}" alt="" style="width:42px;height:42px;border-radius:6px;object-fit:cover" />
              <div>
                <strong>${ctx.escapeHtml(ctx.isZh?.() ? a.nameZh : a.name)}</strong>
                <div>${Object.entries(a.skills || {}).map(([k, v]) => `${skillMeta(k, ctx).emoji}×${v}`).join(' ')}</div>
              </div>
            </div>
            <div class="muted-label">${ctx.escapeHtml(ctx.isZh?.() ? a.descZh : a.desc)}</div>
          `;
          btn.onclick = () => sendArchModalAction(ctx, { type: 'draft_apprentice_pick', cardId: a.id });
          grid.appendChild(btn);
        }
        body.appendChild(grid);
      },
      true,
      pendingModalOnClose(null, ctx)
    );
    return;
  }

  const pnd = game.pending;
  if (!pnd || pnd.playerId !== self.id) return;

  if (pnd.type === 'mines') {
    const w = pnd.workers;
    const goldGain = Math.floor(w / 2);
    ctx.openModal(
      L(ctx, `⛏️ เหมืองแร่ (${w} คนงาน)`, `⛏️ 矿山（${w} 名工人）`),
      (body, footer) => {
        body.innerHTML = `<div class="arch-modal-grid">
          <button type="button" class="arch-modal-card-btn" id="arch-mine-clay">
            <strong>🧱 ${L(ctx, `ขุดดินเหนียว: รับ ${w} ดินเหนียว`, `采集黏土：获得 ${w} 黏土`)}</strong>
            <span class="muted-label">${L(ctx, '1 ดินเหนียว ต่อคนงาน 1 ตัว', '每位工人产出 1 黏土')}</span>
          </button>
          <button type="button" class="arch-modal-card-btn" id="arch-mine-gold" ${goldGain < 1 ? 'disabled' : ''}>
            <strong>🥇 ${L(ctx, `ขุดทองคำ: รับ ${goldGain} ทองคำ`, `开采黄金：获得 ${goldGain} 黄金`)}</strong>
            <span class="muted-label">${L(ctx, '1 ทองคำ ต่อคนงานทุก 2 ตัว', '每 2 名工人产出 1 黄金')}</span>
          </button>
        </div>`;
        body.querySelector('#arch-mine-clay').onclick = () => sendArchModalAction(ctx, { type: 'resolve_mines', choice: 'clay' });
        body.querySelector('#arch-mine-gold').onclick = () => sendArchModalAction(ctx, { type: 'resolve_mines', choice: 'gold' });
        appendCancelPlacementBtn(footer, pnd, ctx);
      },
      true,
      pendingModalOnClose(pnd, ctx)
    );
    return;
  }

  if (pnd.type === 'storehouse') {
    ctx.openModal(
      L(ctx, `🏛️ คลังหลวง (เหลือ ${pnd.remaining} ครั้ง)`, `🏛️ 国王仓库（剩 ${pnd.remaining} 次）`),
      (body, footer) => {
        const res = self.resources || {};
        const sumBasic = (res.clay || 0) + (res.wood || 0) + (res.stone || 0);
        const sumWS = (res.wood || 0) + (res.stone || 0);
        body.innerHTML = `<p class="muted-label">${L(ctx, 'ทรัพยากรที่มี:', '当前资源：')} 🧱${res.clay} 🪵${res.wood} 🪨${res.stone} 🥇${res.gold} 🏛️${res.marble} • ⚖️ ${L(ctx, 'คุณธรรม', '美德')}: ${self.virtue}/14</p>`;

        // Option 1: 2 basic -> +1 Virtue
        const vBox = document.createElement('div');
        vBox.className = 'arch-modal-card-btn';
        vBox.innerHTML = `<strong>⚖️ ${L(ctx, 'ถวาย 2 วัตถุดิบ (ดิน/ไม้/หิน) → +1 คุณธรรม', '献上 2 份原料（土/木/石）→ +1 美德')}</strong>`;
        const vControls = document.createElement('div');
        vControls.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:4px';
        const vPay = { clay: 0, wood: 0, stone: 0 };
        let rem = 2;
        for (const r of ['clay', 'wood', 'stone']) {
          const take = Math.min(res[r] || 0, rem);
          vPay[r] = take;
          rem -= take;
        }
        const renderV = () => {
          const tot = vPay.clay + vPay.wood + vPay.stone;
          vControls.innerHTML = ['clay', 'wood', 'stone']
            .map((r) => `${resMeta(r, ctx).emoji} <button type="button" class="btn btn-sm btn-outline" data-vd="${r}:-1">−</button> <strong>${vPay[r]}</strong>/${res[r] || 0} <button type="button" class="btn btn-sm btn-outline" data-vd="${r}:1">+</button>`)
            .join(' · ') + ` <button type="button" class="btn btn-sm btn-primary" id="arch-st-virtue-go" ${tot !== 2 ? 'disabled' : ''}>${L(ctx, 'แลก +1 คุณธรรม', '兑换 +1 美德')}</button>`;
          vControls.querySelectorAll('[data-vd]').forEach((b) => {
            b.onclick = () => {
              const [r, dStr] = b.dataset.vd.split(':');
              const nxt = vPay[r] + Number(dStr);
              if (nxt >= 0 && nxt <= (res[r] || 0) && vPay.clay + vPay.wood + vPay.stone + Number(dStr) <= 2) {
                vPay[r] = nxt;
                renderV();
              }
            };
          });
          vControls.querySelector('#arch-st-virtue-go').onclick = () =>
            sendArchModalAction(ctx, { type: 'resolve_storehouse', mode: 'virtue', pay: vPay });
        };
        if (sumBasic >= 2) renderV();
        else vControls.innerHTML = `<span class="muted-label">${L(ctx, 'วัตถุดิบไม่ครบ 2 ชิ้น', '原料不足 2 份')}</span>`;
        vBox.appendChild(vControls);

        // Option 2: 3 Wood/Stone -> 1 Marble
        const mBox = document.createElement('div');
        mBox.className = 'arch-modal-card-btn';
        mBox.style.marginTop = '8px';
        mBox.innerHTML = `<strong>🏛️ ${L(ctx, 'แลก 3 (ไม้/หิน) → +1 หินอ่อน', '兑换 3 份（木/石）→ +1 大理石')}</strong>`;
        const mControls = document.createElement('div');
        mControls.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:4px';
        const mPay = { wood: Math.min(res.wood || 0, 3), stone: 0 };
        mPay.stone = Math.min(res.stone || 0, 3 - mPay.wood);
        const renderM = () => {
          const tot = mPay.wood + mPay.stone;
          mControls.innerHTML = ['wood', 'stone']
            .map((r) => `${resMeta(r, ctx).emoji} <button type="button" class="btn btn-sm btn-outline" data-md="${r}:-1">−</button> <strong>${mPay[r]}</strong>/${res[r] || 0} <button type="button" class="btn btn-sm btn-outline" data-md="${r}:1">+</button>`)
            .join(' · ') + ` <button type="button" class="btn btn-sm btn-primary" id="arch-st-marble-go" ${tot !== 3 ? 'disabled' : ''}>${L(ctx, 'แลก 1 หินอ่อน', '换 1 大理石')}</button>`;
          mControls.querySelectorAll('[data-md]').forEach((b) => {
            b.onclick = () => {
              const [r, dStr] = b.dataset.md.split(':');
              const nxt = mPay[r] + Number(dStr);
              if (nxt >= 0 && nxt <= (res[r] || 0) && mPay.wood + mPay.stone + Number(dStr) <= 3) {
                mPay[r] = nxt;
                renderM();
              }
            };
          });
          mControls.querySelector('#arch-st-marble-go').onclick = () =>
            sendArchModalAction(ctx, { type: 'resolve_storehouse', mode: 'marble_basic', pay: mPay });
        };
        if (sumWS >= 3) renderM();
        else mControls.innerHTML = `<span class="muted-label">${L(ctx, 'ไม้+หิน ไม่ครบ 3 ชิ้น', '木+石不足 3 份')}</span>`;
        mBox.appendChild(mControls);

        // Option 3: 1 Gold -> 1 Marble
        const gBtn = document.createElement('button');
        gBtn.type = 'button';
        gBtn.className = 'arch-modal-card-btn';
        gBtn.style.marginTop = '8px';
        gBtn.disabled = (res.gold || 0) < 1;
        gBtn.innerHTML = `<strong>🥇 ${L(ctx, 'แลก 1 ทองคำ → +1 หินอ่อน', '兑换 1 黄金 → +1 大理石')}</strong>`;
        gBtn.onclick = () => sendArchModalAction(ctx, { type: 'resolve_storehouse', mode: 'marble_gold' });

        body.append(vBox, mBox, gBtn);
        appendCancelPlacementBtn(footer, pnd, ctx);
        const doneBtn = document.createElement('button');
        doneBtn.type = 'button';
        doneBtn.className = 'btn btn-outline';
        doneBtn.textContent = L(ctx, '✓ เสร็จสิ้น / จบเทิร์น', '✓ 完成兑换');
        doneBtn.onclick = () => sendArchModalAction(ctx, { type: 'end_subaction' });
        footer.appendChild(doneBtn);
      },
      true,
      pendingModalOnClose(pnd, ctx)
    );
    return;
  }

  if (pnd.type === 'workshop') {
    const w = pnd.workers;
    let drawCount = 1 + Math.floor(w / 2);
    for (const app of self.apprentices || []) {
      if (app.effect?.type === 'draw_building_extra') drawCount += Number(app.effect.amount || 1);
    }
    ctx.openModal(
      L(ctx, `🛠️ โรงช่าง (${w} คนงาน • มี ${self.silver} 🪙)`, `🛠️ 工坊（${w} 工人 • 持有 ${self.silver} 银）`),
      (body, footer) => {
        const drawBtn = document.createElement('button');
        drawBtn.type = 'button';
        drawBtn.className = 'arch-modal-card-btn';
        drawBtn.style.width = '100%';
        drawBtn.style.marginBottom = '10px';
        drawBtn.innerHTML = `<strong>🃏 ${L(ctx, `จั่วการ์ดสิ่งก่อสร้าง +${drawCount} ใบ`, `摸取 +${drawCount} 张建筑卡`)}</strong>
          <span class="muted-label">${L(ctx, `สูตร: 1 + ⌊คนงาน/2⌋ (ถือในมือตอนนี้ ${self.hand?.length || 0}/6 ใบ)`, `公式：1 + ⌊工人数/2⌋（当前手牌 ${self.hand?.length || 0}/6）`)}</span>`;
        drawBtn.onclick = () => sendArchModalAction(ctx, { type: 'resolve_workshop', mode: 'draw_buildings' });
        body.appendChild(drawBtn);

        const hdr = document.createElement('div');
        hdr.style.cssText = 'font-weight:800;margin-bottom:6px';
        hdr.textContent = L(ctx, 'หรือเลือกจ้างลูกมือ (ปลดล็อกฟรีตามจำนวนคนงาน / วางเหรียญข้ามใบละ 1🪙):', '或雇佣学徒（超出免费列每跳过 1 张放 1 银）：');
        body.appendChild(hdr);

        const grid = document.createElement('div');
        grid.className = 'arch-modal-grid';
        for (let i = 0; i < 8; i++) {
          const entry = game.workshopDisplay?.[i];
          if (!entry?.card) continue;
          const prev = getWorkshopPreviewClient(game, self, i, ctx);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'arch-modal-card-btn';
          btn.disabled = !prev.ok;
          btn.innerHTML = `
            <div style="display:flex;gap:8px;align-items:center">
              <img src="${entry.card.art}" alt="" style="width:38px;height:38px;border-radius:6px;object-fit:cover" />
              <div style="flex:1">
                <strong>${ctx.escapeHtml(ctx.isZh?.() ? entry.card.nameZh : entry.card.name)}</strong>
                <div>${Object.entries(entry.card.skills || {}).map(([k, v]) => `${skillMeta(k, ctx).emoji}×${v}`).join(' ')}</div>
              </div>
              <span class="badge-passed">${prev.totalSilverNeeded}🪙</span>
            </div>
            <div class="muted-label">${ctx.escapeHtml(ctx.isZh?.() ? entry.card.descZh : entry.card.desc)}</div>
            <div style="font-size:0.72rem;color:#92400e">
              ${L(ctx, `จ่าย ${prev.totalSilverNeeded} เงิน (ภาษี ${prev.taxCost}${prev.skipCost ? `, ข้าม +${prev.skipCost}` : ''})`, `需 ${prev.totalSilverNeeded} 银（含税 ${prev.taxCost}${prev.skipCost ? `, 跳过 +${prev.skipCost}` : ''}）`)}
              ${prev.coinsOnCard ? ` • 🎁 +${prev.coinsOnCard}🪙` : ''}
            </div>
          `;
          btn.onclick = () => sendArchModalAction(ctx, { type: 'resolve_workshop', mode: 'hire_apprentice', slotIndex: i });
          grid.appendChild(btn);
        }
        body.appendChild(grid);
        appendCancelPlacementBtn(footer, pnd, ctx);
      },
      true,
      pendingModalOnClose(pnd, ctx)
    );
    return;
  }

  if (pnd.type === 'town_centre') {
    const taxDisc = getTaxDiscountClient(self, ctx);
    let capDisc = 0;
    for (const app of self.apprentices || []) {
      if (app.effect?.type === 'capture_discount') capDisc += Number(app.effect.silver || 1);
    }
    const nextCost =
      pnd.capturesDone === 0 ? Math.max(0, Math.max(0, 1 - taxDisc) - capDisc) : Math.max(0, 1 - capDisc);

    ctx.openModal(
      L(ctx, `🕸️ จัตุรัสกลางเมือง (จับได้อีก ${pnd.remaining} กลุ่ม • เงิน ${self.silver}🪙)`, `🕸️ 市中心广场（可抓 ${pnd.remaining} 组 • 银币 ${self.silver}🪙）`),
      (body, footer) => {
        body.innerHTML = `<p class="muted-label">${L(ctx, `ค่าจับกุมครั้งถัดไป: ${nextCost} เงิน • เลือกได้สูงสุด ${pnd.maxLocations} สถานที่ (ใช้แล้ว ${pnd.usedLocations.length}/${pnd.maxLocations})`, `下次抓捕费用：${nextCost} 银 • 本回合最多选 ${pnd.maxLocations} 处地点（已选 ${pnd.usedLocations.length}/${pnd.maxLocations}）`)}</p>`;
        const grid = document.createElement('div');
        grid.className = 'arch-modal-grid';
        let foundAny = false;
        const openLocs = ctx.CONFIG?.ARCHITECTS?.OPEN_CIRCLE_LOCATIONS || [];
        for (const locId of openLocs) {
          const canLoc = pnd.usedLocations.includes(locId) || pnd.usedLocations.length < pnd.maxLocations;
          if (!canLoc) continue;
          for (const pl of game.players) {
            if (locId === 'town_centre' && pl.id === self.id) continue;
            const cnt = game.boardWorkers?.[locId]?.[pl.id] || 0;
            if (cnt <= 0) continue;
            foundAny = true;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'arch-modal-card-btn';
            btn.disabled = self.silver < nextCost;
            const cHex = ctx.colorInfo(pl.color)?.hex || '#333';
            btn.innerHTML = `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                <span>${locMeta(locId, ctx).emoji} <strong>${ctx.escapeHtml(locMeta(locId, ctx).label)}</strong></span>
                <span class="badge-passed">${nextCost}🪙</span>
              </div>
              <div style="display:flex;align-items:center;gap:5px">
                ${meepleSvg(cHex, 16)} <strong>${ctx.escapeHtml(pl.name)}</strong> × ${cnt} ${pl.id === self.id ? L(ctx, '(ดึงกลับคลัง)', '(召回)') : L(ctx, '(จับเป็นเชลย)', '(俘虏)')}
              </div>
            `;
            btn.onclick = () =>
              sendArchModalAction(ctx, { type: 'resolve_town_centre', locationId: locId, targetPlayerId: pl.id });
            grid.appendChild(btn);
          }
        }
        if (!foundAny) {
          body.innerHTML += `<p>${L(ctx, 'ไม่มีกลุ่มคนงานที่จับกุมได้ในขณะนี้', '当前没有可抓捕的工人群组')}</p>`;
        } else {
          body.appendChild(grid);
        }
        appendCancelPlacementBtn(footer, pnd, ctx);
        const doneBtn = document.createElement('button');
        doneBtn.type = 'button';
        doneBtn.className = 'btn btn-outline';
        doneBtn.textContent = L(ctx, '✓ เสร็จสิ้นการจับกุม', '✓ 完成抓捕');
        doneBtn.onclick = () => sendArchModalAction(ctx, { type: 'end_subaction' });
        footer.appendChild(doneBtn);
      },
      true,
      pendingModalOnClose(pnd, ctx)
    );
    return;
  }

  if (pnd.type === 'guardhouse') {
    const totalCaptured = Object.values(self.captured || {}).reduce((s, v) => s + v, 0);
    const ownPrison = game.prison?.[self.id] || 0;
    const taxDisc = getTaxDiscountClient(self, ctx);
    const ransomSilver = 3 + Math.max(0, 2 - taxDisc);
    const debtSilver = 3 + Math.max(0, 3 - taxDisc);

    ctx.openModal(
      L(ctx, `⛓️ ป้อมยาม & คุก (เหลือ ${pnd.remaining} แอ็กชัน)`, `⛓️ 卫兵所与监狱（剩 ${pnd.remaining} 次行动）`),
      (body, footer) => {
        const list = document.createElement('div');
        list.style.cssText = 'display:flex;flex-direction:column;gap:8px';

        const b1 = document.createElement('button');
        b1.type = 'button';
        b1.className = 'arch-modal-card-btn';
        b1.disabled = totalCaptured === 0;
        b1.innerHTML = `<strong>⛓️ ${L(ctx, `ส่งเชลยทั้งหมด (${totalCaptured} ตัว) เข้าคุก → รับ +${totalCaptured}🪙+`, `将全部俘虏 (${totalCaptured}) 送入监狱 → 获得 +${totalCaptured} 银+`)}</strong>`;
        b1.onclick = () => sendArchModalAction(ctx, { type: 'resolve_guardhouse', mode: 'imprison_captured' });

        const b2 = document.createElement('button');
        b2.type = 'button';
        b2.className = 'arch-modal-card-btn';
        b2.disabled = ownPrison === 0;
        b2.innerHTML = `<strong>🕊️ ${L(ctx, `ปล่อยคนงานของเราทั้งหมดออกจากคุกฟรี (${ownPrison} ตัว)`, `免费释放狱中全部己方工人 (${ownPrison})`)}</strong>`;
        b2.onclick = () => sendArchModalAction(ctx, { type: 'resolve_guardhouse', mode: 'release_own_prison' });

        const b3 = document.createElement('button');
        b3.type = 'button';
        b3.className = 'arch-modal-card-btn';
        b3.disabled = (self.unpaidDebts || 0) === 0 || (self.silver || 0) < debtSilver;
        b3.innerHTML = `<strong>📜 ${L(ctx, `ชำระหนี้ 1 ใบ (จ่าย ${debtSilver} เงิน → +1 คุณธรรม, เหลือหนี้ ${self.unpaidDebts || 0})`, `偿还 1 张债务（付 ${debtSilver} 银 → +1 美德，欠债 ${self.unpaidDebts || 0}）`)}</strong>`;
        b3.onclick = () => sendArchModalAction(ctx, { type: 'resolve_guardhouse', mode: 'pay_debt' });

        list.append(b1, b2, b3);

        for (const opp of game.players) {
          if (opp.id === self.id) continue;
          const held = opp.captured?.[self.id] || 0;
          if (held <= 0) continue;
          const row = document.createElement('div');
          row.className = 'arch-modal-card-btn';
          row.innerHTML = `<strong>🤝 ${L(ctx, `ไถ่คนงาน ${held} ตัวคืนจาก ${opp.name}:`, `从 ${opp.name} 处赎回 ${held} 名工人：`)}</strong>`;
          const btns = document.createElement('div');
          btns.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:4px';
          const payS = document.createElement('button');
          payS.type = 'button';
          payS.className = 'btn btn-sm btn-primary';
          payS.disabled = (self.silver || 0) < ransomSilver;
          payS.textContent = L(ctx, `จ่าย ${ransomSilver} เงิน`, `付 ${ransomSilver} 银`);
          payS.onclick = () =>
            sendArchModalAction(ctx, { type: 'resolve_guardhouse', mode: 'ransom_from_opponent', opponentId: opp.id, payWithDebt: false });
          const payD = document.createElement('button');
          payD.type = 'button';
          payD.className = 'btn btn-sm btn-outline';
          payD.disabled = (game.debtSupply || 0) <= 0;
          payD.textContent = L(ctx, 'รับ 1 หนี้แทนเงิน', '以 1 债务赎回');
          payD.onclick = () =>
            sendArchModalAction(ctx, { type: 'resolve_guardhouse', mode: 'ransom_from_opponent', opponentId: opp.id, payWithDebt: true });
          btns.append(payS, payD);
          row.appendChild(btns);
          list.appendChild(row);
        }

        body.appendChild(list);
        appendCancelPlacementBtn(footer, pnd, ctx);
        const doneBtn = document.createElement('button');
        doneBtn.type = 'button';
        doneBtn.className = 'btn btn-outline';
        doneBtn.textContent = L(ctx, '✓ เสร็จสิ้น', '✓ 完成');
        doneBtn.onclick = () => sendArchModalAction(ctx, { type: 'end_subaction' });
        footer.appendChild(doneBtn);
      },
      true,
      pendingModalOnClose(pnd, ctx)
    );
    return;
  }

  if (pnd.type === 'black_market_slot2') {
    ctx.openModal(
      L(ctx, '🌑 ตลาดมืดช่อง 2: เลือกรางวัลลับ', '🌑 黑市 2 号格：选择地下奖励'),
      (body) => {
        if ((pnd.peekCards || []).length > 0) {
          const h1 = document.createElement('div');
          h1.style.cssText = 'font-weight:800;margin-bottom:6px';
          h1.textContent = L(ctx, '1) เลือกเก็บการ์ดสิ่งก่อสร้าง 1 ใบจาก 5 ใบที่เปิดดู:', '1) 从翻开的 5 张建筑卡中保留 1 张：');
          body.appendChild(h1);
          const g1 = document.createElement('div');
          g1.className = 'arch-modal-grid';
          for (const c of pnd.peekCards) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'arch-modal-card-btn';
            btn.innerHTML = `<strong>${ctx.escapeHtml(ctx.isZh?.() ? c.nameZh : c.name)} (+${c.vp} VP)</strong>
              <div>${formatCostIconsHtml(c.cost, ctx)}</div>
              <div class="muted-label">${ctx.escapeHtml(ctx.isZh?.() ? c.descZh : c.desc)}</div>`;
            btn.onclick = () =>
              sendArchModalAction(ctx, { type: 'resolve_black_market_slot2', mode: 'keep_building', cardId: c.id });
            g1.appendChild(btn);
          }
          body.appendChild(g1);
        }

        const h2 = document.createElement('div');
        h2.style.cssText = 'font-weight:800;margin:12px 0 6px';
        h2.textContent = L(ctx, '2) หรือจ้างลูกมือ 1 คนจากโรงช่างฟรี! (พร้อมเก็บเหรียญบนการ์ด):', '2) 或从工坊免费雇佣任意 1 名学徒（顺带拿走银币）：');
        body.appendChild(h2);
        const g2 = document.createElement('div');
        g2.className = 'arch-modal-grid';
        for (let i = 0; i < 8; i++) {
          const e = game.workshopDisplay?.[i];
          if (!e?.card) continue;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'arch-modal-card-btn';
          btn.innerHTML = `<strong>${ctx.escapeHtml(ctx.isZh?.() ? e.card.nameZh : e.card.name)} ${e.coins ? `(+${e.coins}🪙)` : ''}</strong>
            <div>${Object.entries(e.card.skills || {}).map(([k, v]) => `${skillMeta(k, ctx).emoji}×${v}`).join(' ')}</div>
            <div class="muted-label">${ctx.escapeHtml(ctx.isZh?.() ? e.card.descZh : e.card.desc)}</div>`;
          btn.onclick = () =>
            sendArchModalAction(ctx, { type: 'resolve_black_market_slot2', mode: 'hire_free', slotIndex: i });
          g2.appendChild(btn);
        }
        body.appendChild(g2);
      },
      true,
      pendingModalOnClose(pnd, ctx)
    );
    return;
  }

  if (pnd.type === 'guildhall') {
    const canCath = canCathedralClient(game, self, ctx);
    const affordable = (self.hand || []).filter((b) => canAffordBuildingClient(self, b, ctx));
    if (affordable.length === 0 && canCath.ok) archGuildModalTab = 'cathedral';
    else if (!canCath.ok && affordable.length > 0) archGuildModalTab = 'build';

    ctx.openModal(
      L(ctx, '🏰 หอสมาคมช่าง: ก่อสร้าง / มหาวิหาร', '🏰 行会大厅：建造建筑 / 捐建大教堂'),
      (body, footer) => {
        const tabs = document.createElement('div');
        tabs.style.cssText = 'display:flex;gap:8px;margin-bottom:10px';
        tabs.innerHTML = `
          <button type="button" class="btn btn-sm ${archGuildModalTab === 'build' ? 'btn-primary' : 'btn-outline'}" id="gh-tab-build">🏛️ ${L(ctx, `สร้างสิ่งก่อสร้าง (${affordable.length})`, `建造建筑 (${affordable.length})`)}</button>
          <button type="button" class="btn btn-sm ${archGuildModalTab === 'cathedral' ? 'btn-primary' : 'btn-outline'}" id="gh-tab-cath">⛪ ${L(ctx, 'ร่วมสร้างมหาวิหาร', '捐建大教堂')}</button>
        `;
        body.appendChild(tabs);

        const content = document.createElement('div');
        body.appendChild(content);

        const renderGhTab = () => {
          tabs.querySelector('#gh-tab-build').className = `btn btn-sm ${archGuildModalTab === 'build' ? 'btn-primary' : 'btn-outline'}`;
          tabs.querySelector('#gh-tab-cath').className = `btn btn-sm ${archGuildModalTab === 'cathedral' ? 'btn-primary' : 'btn-outline'}`;
          content.innerHTML = '';

          if (archGuildModalTab === 'build') {
            if (affordable.length === 0) {
              content.innerHTML = `<p class="muted-label">${L(ctx, 'ยังไม่มีการ์ดในมือที่ทักษะและทรัพยากรครบ', '手牌中暂无满足技能和资源的建筑')}</p>`;
              return;
            }
            const grid = document.createElement('div');
            grid.className = 'arch-modal-grid';
            for (const b of affordable) {
              const effCost = getEffectiveCostClient(self, b);
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'arch-modal-card-btn';
              btn.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <strong>${ctx.escapeHtml(ctx.isZh?.() ? b.nameZh : b.name)}</strong>
                  <span class="badge-passed">+${b.vp} VP</span>
                </div>
                <div>${L(ctx, 'จ่าย:', '费用:')} ${formatCostIconsHtml(effCost, ctx)}</div>
                <div class="muted-label">${ctx.escapeHtml(ctx.isZh?.() ? b.descZh : b.desc)}</div>
              `;
              btn.onclick = () => sendArchModalAction(ctx, { type: 'resolve_guildhall', mode: 'build', cardId: b.id });
              grid.appendChild(btn);
            }
            content.appendChild(grid);
          } else {
            if (!canCath.ok) {
              content.innerHTML = `<p class="muted-label">🔒 ${ctx.escapeHtml(canCath.reason)}</p>`;
              return;
            }
            const tier = canCath.tier;
            const cMeta = ctx.CONFIG?.ARCHITECTS?.CHARACTERS?.[self.characterId];
            const info = document.createElement('div');
            info.style.marginBottom = '8px';
            info.innerHTML = `<strong>⛪ ${L(ctx, `ขึ้นมหาวิหารชั้น ${tier.level}: ${tier.name} (${tier.vp} VP)`, `升至大教堂第 ${tier.level} 阶：${tier.nameZh} (${tier.vp} 分)`)}</strong>
              <div class="muted-label">${L(ctx, 'จ่าย:', '费用:')} ${formatCostIconsHtml(tier.cost, ctx)} • +1 ⚖️ • 🎁 ${L(ctx, 'การ์ดรางวัล 1 ใบ', '1 张奖励卡')}</div>`;
            content.appendChild(info);

            if (cMeta?.freeCathedralDiscard) {
              const go = document.createElement('button');
              go.type = 'button';
              go.className = 'btn btn-primary';
              go.textContent = L(ctx, '⛪ ยืนยันร่วมสร้างมหาวิหาร (Frederick ไม่ต้องทิ้งการ์ด!)', '⛪ 确认捐建大教堂（弗雷德里克免弃牌！）');
              go.onclick = () => sendArchModalAction(ctx, { type: 'resolve_guildhall', mode: 'cathedral', discardCardId: null });
              content.appendChild(go);
            } else {
              const sub = document.createElement('div');
              sub.style.marginBottom = '6px';
              sub.textContent = L(ctx, 'เลือกการ์ดสิ่งก่อสร้าง 1 ใบจากมือเพื่อทิ้ง:', '请选择弃置 1 张手牌建筑卡：');
              content.appendChild(sub);
              const grid = document.createElement('div');
              grid.className = 'arch-modal-grid';
              for (const b of self.hand || []) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'arch-modal-card-btn';
                btn.innerHTML = `<strong>${ctx.escapeHtml(ctx.isZh?.() ? b.nameZh : b.name)} (${b.vp} VP)</strong>
                  <div class="muted-label">${L(ctx, 'แตะเพื่อทิ้งใบนี้และขึ้นมหาวิหาร', '点击弃置此卡并升阶')}</div>`;
                btn.onclick = () =>
                  sendArchModalAction(ctx, { type: 'resolve_guildhall', mode: 'cathedral', discardCardId: b.id });
                grid.appendChild(btn);
              }
              content.appendChild(grid);
            }
          }
        };

        tabs.querySelector('#gh-tab-build').onclick = () => {
          archGuildModalTab = 'build';
          renderGhTab();
        };
        tabs.querySelector('#gh-tab-cath').onclick = () => {
          archGuildModalTab = 'cathedral';
          renderGhTab();
        };
        renderGhTab();
        appendCancelPlacementBtn(footer, pnd, ctx);
      },
      true,
      pendingModalOnClose(pnd, ctx)
    );
    return;
  }

  if (pnd.type === 'discard_hand') {
    const selected = new Set();
    ctx.openModal(
      L(ctx, `🃏 ทิ้งการ์ดสิ่งก่อสร้างส่วนเกิน (${pnd.excess} ใบ)`, `🃏 弃置超限建筑卡（需弃 ${pnd.excess} 张）`),
      (body, footer) => {
        const grid = document.createElement('div');
        grid.className = 'arch-modal-grid';
        const confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = 'btn btn-primary';
        const updateConfirm = () => {
          confirmBtn.disabled = selected.size !== pnd.excess;
          confirmBtn.textContent = L(ctx, `ยืนยันทิ้ง (${selected.size}/${pnd.excess})`, `确认弃牌 (${selected.size}/${pnd.excess})`);
        };
        for (const c of self.hand || []) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'arch-modal-card-btn';
          btn.innerHTML = `<strong>${ctx.escapeHtml(ctx.isZh?.() ? c.nameZh : c.name)} (${c.vp} VP)</strong>
            <div class="muted-label">${formatCostIconsHtml(c.cost, ctx)}</div>`;
          btn.onclick = () => {
            if (selected.has(c.id)) selected.delete(c.id);
            else if (selected.size < pnd.excess) selected.add(c.id);
            btn.style.borderColor = selected.has(c.id) ? '#dc2626' : '#b4833e';
            btn.style.background = selected.has(c.id) ? '#fee2e2' : '#fdf6e7';
            updateConfirm();
          };
          grid.appendChild(btn);
        }
        confirmBtn.onclick = () => sendArchModalAction(ctx, { type: 'discard_hand', cardIds: [...selected] });
        body.appendChild(grid);
        footer.appendChild(confirmBtn);
        updateConfirm();
      },
      true,
      pendingModalOnClose(pnd, ctx)
    );
    return;
  }

  if (pnd.type === 'discard_apprentice') {
    ctx.openModal(
      L(ctx, '🔨 ปลดลูกมือส่วนเกิน 1 คน', '🔨 解雇 1 名超限学徒'),
      (body) => {
        const grid = document.createElement('div');
        grid.className = 'arch-modal-grid';
        for (const a of self.apprentices || []) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'arch-modal-card-btn';
          btn.innerHTML = `<strong>${ctx.escapeHtml(ctx.isZh?.() ? a.nameZh : a.name)}</strong>
            <div>${Object.entries(a.skills || {}).map(([k, v]) => `${skillMeta(k, ctx).emoji}×${v}`).join(' ')}</div>
            <div class="muted-label">${ctx.escapeHtml(ctx.isZh?.() ? a.descZh : a.desc)}</div>`;
          btn.onclick = () => sendArchModalAction(ctx, { type: 'discard_apprentice', cardId: a.id });
          grid.appendChild(btn);
        }
        body.appendChild(grid);
      },
      true,
      pendingModalOnClose(pnd, ctx)
    );
  }
}

function openBlackMarketSlotModal(game, self, ctx) {
  let bmDisc = 0;
  for (const app of self.apprentices || []) {
    if (app.effect?.type === 'black_market_discount') bmDisc += Number(app.effect.silver || 1);
  }
  ctx.openModal(
    L(ctx, `🌑 เลือกช่องตลาดมืด (คุณธรรม ${self.virtue}, เงิน ${self.silver}🪙)`, `🌑 选择黑市行动格（美德 ${self.virtue}，银币 ${self.silver}🪙）`),
    (body) => {
      const grid = document.createElement('div');
      grid.className = 'arch-modal-grid';
      const slotsMeta = [
        {
          idx: 0,
          cost: Math.max(0, 1 - bmDisc),
          title: L(ctx, 'ช่อง 1: ตลาดเล็ก', '1 号格：小黑市'),
          desc: ctx.isZh?.() ? game.blackMarket.smallCard?.small?.descZh : game.blackMarket.smallCard?.small?.desc,
        },
        {
          idx: 1,
          cost: Math.max(0, 2 - bmDisc),
          title: L(ctx, 'ช่อง 2: จ้างฟรี / ดู 5 เลือก 1', '2 号格：免雇学徒 / 看5选1'),
          desc: L(ctx, 'จ้างลูกมือ 1 ใน 8 ใบฟรี หรือดูสิ่งก่อสร้าง 5 ใบเลือกเก็บ 1', '免费雇佣 1 名学徒，或翻看 5 张建筑卡选 1'),
        },
        {
          idx: 2,
          cost: Math.max(0, 3 - bmDisc),
          title: L(ctx, 'ช่อง 3: ตลาดใหญ่', '3 号格：大黑市'),
          desc: ctx.isZh?.() ? game.blackMarket.largeCard?.large?.descZh : game.blackMarket.largeCard?.large?.desc,
        },
      ];
      for (const sm of slotsMeta) {
        const occId = game.blackMarket.slots[sm.idx];
        const occPl = occId ? game.players.find((p) => p.id === occId) : null;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'arch-modal-card-btn';
        btn.disabled = Boolean(occId) || (self.silver || 0) < sm.cost;
        btn.innerHTML = `
          <div style="display:flex;justify-content:space-between">
            <strong>${sm.title}</strong>
            <span class="badge-passed">${sm.cost}🪙 · -1⚖️</span>
          </div>
          <div class="muted-label">${occPl ? `🔒 ${L(ctx, 'มีคนลงแล้ว:', '已占:')} ${ctx.escapeHtml(occPl.name)}` : ctx.escapeHtml(sm.desc || '')}</div>
        `;
        btn.onclick = () => ctx.sendAction({ type: 'place_worker', locationId: 'black_market', slotIndex: sm.idx });
        grid.appendChild(btn);
      }
      body.appendChild(grid);
    },
    true
  );
}

function openArchitectsGameOverModal(game, snapshot, isHost, isSpec, ctx) {
  const rows = game.finalScores || [];
  const winners = new Set(game.winnerIds || []);
  ctx.openModal(
    L(ctx, '🏆 สรุปผลคะแนน — Architects of the West Kingdom', '🏆 终局结算 — 西国建筑师'),
    (body, footer) => {
      const winnerNames = rows.filter((r) => winners.has(r.playerId)).map((r) => r.name).join(', ');
      body.innerHTML = `
        <p style="font-size:1.05rem;font-weight:800;margin-bottom:10px">👑 ${L(ctx, 'ผู้ชนะ:', '胜利者：')} ${ctx.escapeHtml(winnerNames)}</p>
        <div style="overflow-x:auto">
          <table class="arch-score-table">
            <thead>
              <tr>
                <th>${L(ctx, 'ผู้เล่น', '玩家')}</th>
                <th>🏛️ ${L(ctx, 'สิ่งก่อสร้าง', '建筑')}</th>
                <th>⛪ ${L(ctx, 'วิหาร', '教堂')}</th>
                <th>⚖️ ${L(ctx, 'คุณธรรม', '美德')}</th>
                <th>🥇🏛️</th>
                <th>🪙/10</th>
                <th>📜 ${L(ctx, 'หนี้', '债')}</th>
                <th>⛓️ ${L(ctx, 'คุก', '狱')}</th>
                <th>⭐ ${L(ctx, 'รวม', '总分')}</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (r) => `<tr class="${winners.has(r.playerId) ? 'is-winner' : ''}">
                    <td><span class="color-dot" style="background:${ctx.colorInfo(r.color)?.hex}"></span> ${winners.has(r.playerId) ? '👑 ' : ''}${ctx.escapeHtml(r.name)}</td>
                    <td>${r.buildingsVp}</td>
                    <td>${r.cathedralVp}</td>
                    <td>${r.virtueVp >= 0 ? `+${r.virtueVp}` : r.virtueVp}</td>
                    <td>+${r.goldMarbleVp}</td>
                    <td>+${r.silverVp}</td>
                    <td>${r.debtPenalty}</td>
                    <td>${r.prisonPenalty}</td>
                    <td><strong>${r.totalVp}</strong></td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;
      if (isHost && !isSpec) {
        const rematchBtn = document.createElement('button');
        rematchBtn.type = 'button';
        rematchBtn.className = 'btn btn-primary';
        rematchBtn.textContent = L(ctx, '🔄 เล่นใหม่อีกครั้ง', '🔄 再来一局');
        rematchBtn.onclick = async () => {
          const res = await ctx.api(`/api/rooms/${snapshot.code}/restart`, { mode: 'rematch' });
          ctx.closeModal();
          ctx.applyApiSnapshot(res);
        };
        footer.appendChild(rematchBtn);
      }
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn btn-outline';
      closeBtn.textContent = L(ctx, 'ดูผลบนกระดาน', '查看终盘');
      closeBtn.onclick = () => {
        archDismissedGameOver = true;
        ctx.closeModal();
      };
      footer.appendChild(closeBtn);
    },
    true,
    () => {
      archDismissedGameOver = true;
    }
  );
}

// ============================================================================
// MAIN RENDER ENTRYPOINT
// ============================================================================

export function renderArchitectsGame(root, snapshot, ctx) {
  const game = snapshot.game;
  if (!game) return;

  if (archLastRoomCode !== snapshot.code) {
    archLastRoomCode = snapshot.code;
    archLastEventSeq = game.eventSeq || 0;
    archLastAutoModalKey = null;
    archDismissedGameOver = false;
    archPeekPlayerId = null;
  }

  playEventSfx(game, ctx);

  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';
  const isHost = snapshot.hostId === snapshot.viewerId;
  const isMyTurn = Boolean(self && game.currentTurnPlayerId === self.id && game.phase !== 'gameover');
  const activePlayer = game.players.find((p) => p.id === game.currentTurnPlayerId);

  if (archPeekPlayerId && !game.players.some((p) => p.id === archPeekPlayerId)) {
    archPeekPlayerId = null;
  }
  const inspected =
    (archPeekPlayerId ? game.players.find((p) => p.id === archPeekPlayerId) : null) || self || game.players[0];

  const vTrack = ctx.CONFIG?.ARCHITECTS?.VIRTUE_TRACK || [];
  const cathTiers = ctx.CONFIG?.ARCHITECTS?.CATHEDRAL_TIERS || [];
  const locOrder = ctx.CONFIG?.ARCHITECTS?.LOCATION_ORDER || [];

  root.dataset.archMob = archMobTab;
  root.classList.toggle('arch-expanded-board', archBoardExpanded);

  const coachBarHtml = ctx.renderCoachBarHtml?.(snapshot) || '';
  const hasPendingAct = Boolean(
    isMyTurn && (game.pending?.playerId === self.id || game.phase === 'draft_buildings' || game.phase === 'draft_apprentices')
  );

  // Build spatial hotspots
  const hotspotsHtml = locOrder
    .map((locId) => {
      const lm = locMeta(locId, ctx);
      const isPendingLoc = Boolean(
        isMyTurn &&
          game.pending &&
          game.pending.playerId === self?.id &&
          (game.pending.type === locId || (game.pending.type === 'black_market_slot2' && locId === 'black_market'))
      );
      const preview = isPendingLoc
        ? { ok: true, label: L(ctx, '⚡ แตะเพื่อเลือกต่อ', '⚡ 点击继续') }
        : isMyTurn && !game.pending && game.phase !== 'draft_buildings' && game.phase !== 'draft_apprentices'
          ? getLocationPreview(game, self, locId, ctx)
          : { ok: true, label: '' };
      const canClick = Boolean(
        isPendingLoc ||
          (isMyTurn &&
            !game.pending &&
            (game.phase === 'playing' || game.phase === 'final_round') &&
            (self?.availableWorkers || 0) > 0 &&
            preview.ok)
      );

      let stacksHtml = '';
      if (locId === 'black_market') {
        stacksHtml = game.blackMarket.slots
          .map((ownerId, sIdx) => {
            if (!ownerId) return `<span class="arch-meeple-stack">${sIdx + 1}:○</span>`;
            const pl = game.players.find((p) => p.id === ownerId);
            return `<span class="arch-meeple-stack">${meepleSvg(ctx.colorInfo(pl?.color)?.hex || '#333', 13)}</span>`;
          })
          .join('');
      } else if (locId === 'guildhall') {
        const recent = (game.guildhall?.slots || []).slice(-5);
        stacksHtml = recent
          .map((s) => {
            const pl = game.players.find((p) => p.id === s.playerId);
            return `<span class="arch-meeple-stack">${meepleSvg(ctx.colorInfo(pl?.color)?.hex || '#333', 12)}</span>`;
          })
          .join('');
        if ((game.guildhall?.slots?.length || 0) > 5) {
          stacksHtml += `<span class="arch-meeple-stack">+${game.guildhall.slots.length - 5}</span>`;
        }
      } else {
        stacksHtml = game.players
          .map((pl) => {
            const cnt = game.boardWorkers?.[locId]?.[pl.id] || 0;
            if (cnt <= 0) return '';
            return `<span class="arch-meeple-stack">${meepleSvg(ctx.colorInfo(pl.color)?.hex || '#333', 14)}<span>${cnt}</span></span>`;
          })
          .join('');
      }

      const extraTaxBadge = locId === 'tax_stand' ? `<span class="arch-meeple-stack">🪙 ${game.taxStand || 0}</span>` : '';
      const extraPrisonBadge =
        locId === 'guardhouse'
          ? `<span class="arch-meeple-stack">⛓️ ${Object.values(game.prison || {}).reduce((a, b) => a + b, 0)}</span>`
          : '';

      return `<button type="button"
        class="arch-hotspot zone-${lm.zone} ${canClick ? 'can-place' : ''} ${isPendingLoc ? 'is-pending-loc' : ''} ${preview.ok ? '' : 'is-locked'} ${game.lastEvent?.kind !== 'cancel_placement' && game.lastEvent?.locationId === locId ? 'just-acted' : ''}"
        data-arch-loc="${locId}"
        style="left:${lm.x}%;top:${lm.y}%"
        title="${ctx.escapeHtml(lm.rule)}">
        <span class="arch-hotspot-title">${lm.emoji} ${ctx.escapeHtml(lm.label)}</span>
        ${preview.label ? `<span class="arch-hotspot-preview ${preview.ok ? '' : 'locked'}">${ctx.escapeHtml(preview.label)}</span>` : ''}
        <div class="arch-hotspot-meeples">${stacksHtml}${extraTaxBadge}${extraPrisonBadge}</div>
      </button>`;
    })
    .join('');

  // Scoreboard strip
  const scoreCardsHtml = game.players
    .map((p) => {
      const c = ctx.colorInfo(p.color);
      const cm = charMeta(p.characterId, ctx);
      const isTurn = p.id === game.currentTurnPlayerId && game.phase !== 'gameover';
      const isPeek = p.id === inspected.id;
      const inPrison = game.prison?.[p.id] || 0;
      const vClass = p.virtue >= 10 ? 'virtue-high' : p.virtue <= 4 ? 'virtue-low' : '';
      const timerHtml = ctx.thinkTimerChipHtml ? ctx.thinkTimerChipHtml(p.id, isTurn) : '';
      return `<div class="arch-score-card ${isTurn ? 'is-turn' : ''} ${isPeek ? 'is-peeked' : ''}" data-player-id="${p.id}" data-arch-peek="${p.id}">
        <div class="arch-score-top">
          <div class="arch-score-identity">
            <img class="arch-avatar-mini" src="${cm.art}" alt="" />
            <span class="color-dot" style="background:${c.hex}"></span>
            <span class="arch-score-name">${ctx.escapeHtml(p.name)}${p.isBot ? ' 🤖' : ''}</span>
          </div>
          <span class="arch-vp-pill">${p.vp} VP</span>
        </div>
        <div class="arch-score-meta">
          <span class="arch-mini-chip ${vClass}">⚖️ ${p.virtue}</span>
          <span class="arch-mini-chip">🪙 ${p.silver}</span>
          <span class="arch-mini-chip">👷 ${p.availableWorkers}</span>
          <span class="arch-mini-chip">⛓️ ${inPrison}</span>
          <span class="arch-mini-chip">⛪ ${p.cathedralLevel}</span>
          <span class="arch-mini-chip">🏛️ ${p.builtBuildings?.length || 0}</span>
          ${p.unpaidDebts > 0 ? `<span class="arch-mini-chip debt">📜 ${p.unpaidDebts}</span>` : ''}
          ${timerHtml}
        </div>
      </div>`;
    })
    .join('');

  // Guildhall cells
  const gRows = game.guildhall?.rows || 4;
  const gCols = game.guildhall?.cols || 3;
  const nextGuildIdx = game.guildhall?.slots?.length || 0;
  let guildCellsHtml = '';
  for (let r = 0; r < gRows; r++) {
    for (let c = 0; c < gCols; c++) {
      const idx = r * gCols + c;
      const occupant = game.guildhall?.slots?.[idx];
      const pl = occupant ? game.players.find((p) => p.id === occupant.playerId) : null;
      const isNext = idx === nextGuildIdx && !game.finalRoundTriggered;
      const isResetIcon = c === 0 && (r === 2 || r === 3);
      const isBgaRefresh = Boolean(game.bgaTweaks && c === 2 && r < 3);
      const badge = isResetIcon ? '🌑' : isBgaRefresh ? '✨' : '';
      guildCellsHtml += `<div class="arch-guild-cell ${pl ? 'filled' : ''} ${isNext ? 'is-next' : ''}" title="${isResetIcon ? L(ctx, 'ลงช่องนี้รีเซ็ตตลาดมืด!', '此格触发黑市重置！') : ''}">
        ${pl ? meepleSvg(ctx.colorInfo(pl.color)?.hex || '#333', 18) : `<span>${idx + 1}</span>`}
        ${badge ? `<span class="arch-guild-badge">${badge}</span>` : ''}
      </div>`;
    }
  }

  // Cathedral tiers (5 down to 1)
  const nextSelfTier = self ? (self.cathedralLevel || 0) + 1 : -1;
  const cathedralHtml = [...cathTiers]
    .reverse()
    .map((tier) => {
      const occ = game.cathedralOccupants?.[tier.level] || [];
      let dotsHtml = '';
      for (let i = 0; i < tier.slots; i++) {
        const pid = occ[i];
        const pl = pid ? game.players.find((p) => p.id === pid) : null;
        dotsHtml += `<span class="arch-cath-slot" style="${pl ? `background:${ctx.colorInfo(pl.color)?.hex}` : ''}" title="${pl ? ctx.escapeHtml(pl.name) : ''}"></span>`;
      }
      const isNextForMe = tier.level === nextSelfTier;
      return `<div class="arch-cath-tier ${isNextForMe ? 'next-for-me' : ''}">
        <div><strong>${tier.vp} VP</strong> · ${formatCostIconsHtml(tier.cost, ctx)}</div>
        <div class="arch-cath-dots">${dotsHtml}</div>
      </div>`;
    })
    .join('');

  // Virtue Track (14 down to 0)
  const virtueRowsHtml = [...vTrack]
    .reverse()
    .map((vt) => {
      const playersHere = game.players.filter((p) => p.virtue === vt.virtue);
      const cls = vt.virtue >= 10 ? 'tier-saint' : vt.virtue <= 4 ? 'tier-scoundrel' : vt.virtue === 7 ? 'tier-neutral' : '';
      const tag = vt.virtue === 10 ? '🚫🌑' : vt.virtue === 4 ? '🚫⛪' : vt.virtue === 3 || vt.virtue === 1 ? '💸' : '';
      return `<div class="arch-virtue-row ${cls}">
        <span><strong>${vt.virtue}</strong> (${vt.vp >= 0 ? `+${vt.vp}` : vt.vp}) ${tag}</span>
        <div class="arch-virtue-tokens">
          ${playersHere.map((p) => `<span class="arch-vdot" style="background:${ctx.colorInfo(p.color)?.hex}" title="${ctx.escapeHtml(p.name)}"></span>`).join('')}
        </div>
      </div>`;
    })
    .join('');

  // Workshop 2x4 Display
  const workshopHtml = (game.workshopDisplay || [])
    .map((entry, idx) => {
      if (!entry?.card) return `<div class="arch-app-card"><div class="arch-app-body">—</div></div>`;
      const app = entry.card;
      const skStr = Object.entries(app.skills || {})
        .filter(([, v]) => v > 0)
        .map(([k, v]) => `${skillMeta(k, ctx).emoji}×${v}`)
        .join(' ');
      return `<div class="arch-app-card" data-arch-inspect-app="${idx}">
        <img class="arch-app-art" src="${app.art}" alt="" />
        ${entry.coins > 0 ? `<span class="arch-coin-badge">+${entry.coins}🪙</span>` : ''}
        <div class="arch-app-body">
          <div class="arch-app-name">${ctx.escapeHtml(ctx.isZh?.() ? app.nameZh : app.name)}</div>
          <div class="arch-app-skills">${skStr}</div>
          <div class="arch-app-desc">${ctx.escapeHtml(ctx.isZh?.() ? app.descZh : app.desc)}</div>
        </div>
      </div>`;
    })
    .join('');

  // Black Market Slots + Cards
  const bmFilled = game.blackMarket.slots.filter((s) => s !== null).length;
  const bmSlotsHtml = game.blackMarket.slots
    .map((ownerId, sIdx) => {
      const pl = ownerId ? game.players.find((p) => p.id === ownerId) : null;
      const canClick =
        !ownerId &&
        isMyTurn &&
        !game.pending &&
        (game.phase === 'playing' || game.phase === 'final_round') &&
        (self?.virtue ?? 7) < 10 &&
        (self?.availableWorkers || 0) > 0;
      return `<button type="button" class="arch-bm-slot ${pl ? 'occupied' : ''} ${canClick ? 'can-place' : ''}" data-arch-bmslot="${sIdx}">
        <strong>${L(ctx, `ช่อง ${sIdx + 1}`, `${sIdx + 1} 格`)} (${sIdx + 1}🪙)</strong>
        ${pl ? `<span>${meepleSvg(ctx.colorInfo(pl.color)?.hex || '#333', 18)} ${ctx.escapeHtml(pl.name)}</span>` : `<span>${sIdx === 0 ? L(ctx, 'ตลาดเล็ก', '小黑市') : sIdx === 1 ? L(ctx, 'ลูกมือ/ดู5', '学徒/5选1') : L(ctx, 'ตลาดใหญ่', '大黑市')}</span>`}
      </button>`;
    })
    .join('');

  // Inspected Player Mat
  const inspChar = charMeta(inspected.characterId, ctx);
  const inspSkills = getSkillsForPlayer(inspected);
  const inspPrison = game.prison?.[inspected.id] || 0;
  const inspGuildCount = (game.guildhall?.slots || []).filter((s) => s.playerId === inspected.id).length;
  const inspCapturedList = Object.entries(inspected.captured || {})
    .filter(([, v]) => v > 0)
    .map(([oppId, cnt]) => {
      const opp = game.players.find((p) => p.id === oppId);
      return `${meepleSvg(ctx.colorInfo(opp?.color)?.hex || '#333', 13)}×${cnt}`;
    })
    .join(' ');

  const resGridHtml = ['clay', 'wood', 'stone', 'gold', 'marble', 'silver']
    .map((rk) => {
      const rm = resMeta(rk, ctx);
      const val = rk === 'silver' ? inspected.silver : inspected.resources?.[rk] || 0;
      return `<div class="arch-res-pill">
        <span style="font-size:1rem">${rm.emoji}</span>
        <span class="arch-res-val">${val}</span>
        <span class="arch-res-lbl">${ctx.escapeHtml(rm.label)}</span>
      </div>`;
    })
    .join('');

  const myAppsHtml =
    (inspected.apprentices || []).length > 0
      ? inspected.apprentices
          .map(
            (a, i) => `<div class="arch-my-app-chip" data-arch-peek-app="${i}">
              <img src="${a.art}" alt="" />
              <div>
                <div style="font-weight:800;line-height:1.1">${ctx.escapeHtml(ctx.isZh?.() ? a.nameZh : a.name)}</div>
                <div>${Object.entries(a.skills || {}).map(([k, v]) => `${skillMeta(k, ctx).emoji}×${v}`).join(' ')}</div>
              </div>
            </div>`
          )
          .join('')
      : `<span class="muted-label">${L(ctx, 'ยังไม่มีลูกมือ', '尚无学徒')}</span>`;

  const builtHtml =
    (inspected.builtBuildings || []).length > 0
      ? inspected.builtBuildings
          .map(
            (b, i) => `<button type="button" class="arch-built-pill" data-arch-peek-bld="${i}">
              🏛️ ${ctx.escapeHtml(ctx.isZh?.() ? b.nameZh : b.name)} (${b.vp} VP)
            </button>`
          )
          .join('')
      : `<span class="muted-label">${L(ctx, 'ยังไม่มีสิ่งก่อสร้างที่สร้างเสร็จ', '尚未建成建筑')}</span>`;

  // Building Hand Cards (Self only)
  const handCardsHtml = isSpec
    ? `<div class="muted-label" style="padding:6px">👁️ ${L(ctx, 'โหมดผู้เข้าชม: ซ่อนการ์ดในมือผู้เล่น', '观战模式：隐藏玩家手牌')}</div>`
    : (self?.hand || []).length === 0
      ? `<div class="muted-label" style="padding:6px">${L(ctx, 'ยังไม่มีการ์ดสิ่งก่อสร้างในมือ', '手牌中暂无建筑卡')}</div>`
      : self.hand
          .map((b, idx) => {
            const ready = canAffordBuildingClient(self, b, ctx);
            const effCost = getEffectiveCostClient(self, b);
            const pSkills = getSkillsForPlayer(self);
            const reqSkillsHtml = Object.entries(b.skills || {})
              .filter(([, v]) => v > 0)
              .map(([k, v]) => {
                const met = pSkills[k] >= v;
                return `<span class="arch-req-chip ${met ? 'met' : 'missing'}">${skillMeta(k, ctx).emoji} ${pSkills[k]}/${v}</span>`;
              })
              .join('');
            const wildRare = Boolean(ctx.CONFIG?.ARCHITECTS?.CHARACTERS?.[self.characterId]?.goldMarbleWild);
            const reqResHtml = ['clay', 'wood', 'stone', 'gold', 'marble']
              .filter((r) => effCost[r] > 0)
              .map((r) => {
                const have = self.resources?.[r] || 0;
                const met = wildRare && (r === 'gold' || r === 'marble')
                  ? (self.resources?.gold || 0) + (self.resources?.marble || 0) >= effCost.gold + effCost.marble
                  : have >= effCost[r];
                return `<span class="arch-req-chip ${met ? 'met' : 'missing'}">${resMeta(r, ctx).emoji}${effCost[r]}</span>`;
              })
              .join('');
            return `<div class="arch-bld-card ${ready ? 'can-build' : ''}" data-arch-hand-bld="${idx}">
              <div class="arch-bld-art-wrap">
                <img class="arch-bld-art" src="${b.art}" alt="" />
                <span class="arch-bld-vp">+${b.vp} VP</span>
                ${ready ? `<span class="arch-build-ready-tag">✓ ${L(ctx, 'สร้างได้แล้ว', '可建造')}</span>` : ''}
              </div>
              <div class="arch-bld-body">
                <div class="arch-bld-name">${ctx.escapeHtml(ctx.isZh?.() ? b.nameZh : b.name)}</div>
                <div class="arch-bld-reqs">${reqSkillsHtml}${reqResHtml}</div>
                <div class="arch-bld-desc">${ctx.escapeHtml(ctx.isZh?.() ? b.descZh : b.desc)}</div>
              </div>
            </div>`;
          })
          .join('');

  root.innerHTML = `
    <header class="arch-hud-bar">
      <div class="arch-hud-left">
        <span class="brand-mini">🏰 ${L(ctx, 'สถาปนิกแห่งนครตะวันตก', '西国建筑师')}</span>
        <span class="pill pill-year">${L(ctx, `ตาที่ ${game.turnNumber}`, `第 ${game.turnNumber} 步`)}</span>
        <span class="pill pill-phase">${getPhaseLabel(game, ctx)}</span>
        <span class="arch-pill-guild">🏰 ${game.guildhall?.slots?.length || 0}/${game.guildhall?.totalSlots || 12}</span>
        <span class="arch-pill-side">${game.boardSide === 'B' ? 'Side B' : 'Side A'}${game.bgaTweaks ? ' · BGA' : ''}</span>
        <div class="turn-pill-banner">
          <span class="turn-hero-title">${isMyTurn ? `🔔 ${L(ctx, 'ตาคุณแล้ว!', '轮到你了！')}` : `⏳ ${L(ctx, 'ตาของ', '当前回合')} ${ctx.escapeHtml(activePlayer?.name || '')}`}</span>
          <span class="turn-hero-objective">${ctx.escapeHtml(getPendingPromptText(game, ctx))}</span>
        </div>
        ${hasPendingAct ? `<button type="button" id="arch-reopen-action" class="btn btn-sm btn-primary">⚡ ${L(ctx, 'ดำเนินการต่อ', '继续行动')}</button>` : ''}
        ${hasPendingAct && game.pending?.canCancel ? `<button type="button" id="arch-hud-cancel" class="btn btn-sm btn-outline arch-btn-cancel-place">↩️ ${L(ctx, 'ยกเลิกวางคนงาน', '取消放置')}</button>` : ''}
        ${isMyTurn && !game.pending && (self?.availableWorkers || 0) < 1 && (game.phase === 'playing' || game.phase === 'final_round')
          ? `<button type="button" id="arch-emergency-recall" class="btn btn-sm btn-secondary">📣 ${L(ctx, 'เรียกคนงานฉุกเฉิน', '紧急召回工人')}</button>`
          : ''}
      </div>
      <div class="arch-hud-right">
        <button id="arch-btn-sound" class="btn btn-sm btn-outline" type="button">${ctx.soundEnabled ? ctx.t('soundOn') : ctx.t('soundOff')}</button>
        <button id="arch-btn-copy" class="btn btn-sm btn-outline" type="button">${L(ctx, 'ห้อง:', '房间:')} ${ctx.escapeHtml(snapshot.code)}</button>
        <button id="arch-btn-practice" class="btn btn-sm btn-practice-accent" type="button">🎓 ${L(ctx, 'ฝึกสอน', '教学')}</button>
        <button id="arch-btn-rules" class="btn btn-sm btn-outline" type="button">📖 ${L(ctx, 'กติกา', '规则')}</button>
        <button id="arch-btn-lang" class="btn btn-sm btn-outline" type="button" data-no-i18n="1">${ctx.isZh?.() ? '🌐 ภาษาไทย' : '🌐 中文'}</button>
        <button id="arch-btn-menu" class="btn btn-sm btn-outline" type="button">☰ ${L(ctx, 'เมนู', '菜单')}</button>
        ${game.phase === 'gameover' ? `<button id="arch-btn-summary" class="btn btn-sm btn-primary" type="button">🏆 ${L(ctx, 'สรุปผล', '结算')}</button>` : ''}
      </div>
    </header>

    ${coachBarHtml}

    <section class="arch-score-strip">${scoreCardsHtml}</section>

    <div class="arch-mobile-tabs">
      <button type="button" class="arch-mob-tab ${archMobTab === 'board' ? 'active' : ''}" data-arch-mobtab="board">🗺️ ${L(ctx, 'กระดานเมือง', '城镇地图')}</button>
      <button type="button" class="arch-mob-tab ${archMobTab === 'mat' ? 'active' : ''}" data-arch-mobtab="mat">📐 ${L(ctx, 'กระดานผู้เล่น', '个人图板')}</button>
      <button type="button" class="arch-mob-tab ${archMobTab === 'feed' ? 'active' : ''}" data-arch-mobtab="feed">💬 ${L(ctx, 'บันทึก & แชท', '日志与聊天')}</button>
    </div>

    <div class="arch-workspace">
      <section class="arch-board-stage">
        ${hasPendingAct ? `<div id="arch-pending-banner" class="arch-pending-banner">
          <div class="arch-pending-banner-text">
            <strong>⚡ ${ctx.escapeHtml(getPendingPromptText(game, ctx))}</strong>
          </div>
          <div class="arch-pending-banner-actions">
            <button type="button" id="arch-banner-reopen" class="btn btn-sm btn-primary">⚡ ${L(ctx, 'เปิดหน้าต่างเลือกต่อ', '继续操作')}</button>
            ${game.pending?.canCancel ? `<button type="button" id="arch-banner-cancel" class="btn btn-sm btn-outline arch-btn-cancel-place">↩️ ${L(ctx, 'ยกเลิกวางคนงาน (เปลี่ยนช่อง)', '取消放置（换地点）')}</button>` : ''}
          </div>
        </div>` : ''}
        <div class="arch-zoom-bar">
          <button type="button" id="arch-btn-expand" class="arch-zbtn arch-zbtn-primary">${archBoardExpanded ? L(ctx, '✕ ย่อกลับ', '✕ 还原') : L(ctx, '⤢ ขยายเต็มจอ', '⤢ 全屏地图')}</button>
          <button type="button" class="arch-zbtn ${archActiveZone === 'all' ? 'active' : ''}" data-arch-zone="all">${L(ctx, 'ทั้งหมด', '全图')}</button>
          <button type="button" class="arch-zbtn ${archActiveZone === 'gather' ? 'active' : ''}" data-arch-zone="gather">🌲 ${L(ctx, 'ทรัพยากร', '采集')}</button>
          <button type="button" class="arch-zbtn ${archActiveZone === 'town' ? 'active' : ''}" data-arch-zone="town">🏛️ ${L(ctx, 'ใจกลางเมือง', '市中心')}</button>
          <button type="button" class="arch-zbtn ${archActiveZone === 'shady' ? 'active' : ''}" data-arch-zone="shady">🌑 ${L(ctx, 'ตลาดมืด & คุก', '黑市与监狱')}</button>
          <button type="button" class="arch-zbtn ${archActiveZone === 'guild' ? 'active' : ''}" data-arch-zone="guild">⛪ ${L(ctx, 'หอสมาคม & วิหาร', '行会与大教堂')}</button>
          <span class="arch-zoom-stepper">
            <button type="button" id="arch-zoom-out" class="arch-zbtn">−</button>
            <span class="arch-zoom-pct">${Math.round(archBoardZoom * 100)}%</span>
            <button type="button" id="arch-zoom-in" class="arch-zbtn">+</button>
          </span>
        </div>

        <div class="arch-board-viewport" id="arch-board-viewport">
          <div class="arch-board-canvas" style="--arch-zoom:${archBoardZoom}">
            ${hotspotsHtml}
          </div>
        </div>

        ${game.log?.[0] ? `<div id="arch-live-callout" class="arch-live-callout">
          <span class="arch-live-callout-badge">⚡ T${game.log[0].turn || game.turnNumber}</span>
          <span>${ctx.escapeHtml(game.log[0].text)}</span>
        </div>` : ''}

        <div class="arch-board-trays">
          <div class="arch-tray-card">
            <div class="arch-tray-hdr">
              <span>⛪ ${L(ctx, 'มหาวิหาร (5 ชั้น)', '大教堂 (5 阶)')}</span>
              <span>🎁 ${game.rewardDeckCount} ${L(ctx, 'รางวัล', '奖励卡')}</span>
            </div>
            <div class="arch-cathedral-wrap">
              <img class="arch-cathedral-img" src="/assets/arch-cathedral.jpg" alt="" />
              <div class="arch-cathedral-tiers">${cathedralHtml}</div>
            </div>
          </div>

          <div class="arch-tray-card">
            <div class="arch-tray-hdr">
              <span>🏰 ${L(ctx, 'หอสมาคมช่าง', '行会大厅')}</span>
              <span>${game.guildhall?.slots?.length || 0}/${game.guildhall?.totalSlots || 12} ${L(ctx, 'ช่อง', '格')}</span>
            </div>
            <div class="arch-guild-grid" style="grid-template-columns:repeat(${gCols},minmax(0,1fr))">
              ${guildCellsHtml}
            </div>
            <div class="muted-label" style="font-size:0.68rem">🌑 = ${L(ctx, 'รีเซ็ตตลาดมืด', '触发黑市重置')}${game.bgaTweaks ? ` · ✨ = ${L(ctx, 'ล้างลูกมือซ้ายสุด', '刷新最左列学徒')}` : ''}</div>
          </div>

          <div class="arch-tray-card">
            <div class="arch-tray-hdr">
              <span>⚖️ ${L(ctx, 'คุณธรรม', '美德轨')}</span>
              <span>0–14</span>
            </div>
            <div class="arch-virtue-list">${virtueRowsHtml}</div>
          </div>
        </div>

        <div class="arch-lower-decks">
          <div class="arch-tray-card">
            <div class="arch-tray-hdr">
              <span>🛠️ ${L(ctx, 'กระดานลูกมือโรงช่าง (2×4)', '工坊学徒区 (2×4)')}</span>
              <span>📚 ${game.apprenticeDeckCount} ${L(ctx, 'ใบในกอง', '牌堆')}</span>
            </div>
            <div class="arch-apprentice-grid">${workshopHtml}</div>
          </div>

          <div class="arch-tray-card dark-tray">
            <div class="arch-tray-hdr">
              <span>🌑 ${L(ctx, 'ตลาดมืด', '黑市')} ${bmFilled >= 2 ? `<span style="color:#f87171">(${L(ctx, '⚠️ อีก 1 รีเซ็ต!', '⚠️ 差1格重置！')})</span>` : ''}</span>
              <span>🪙 ${L(ctx, 'ด่านภาษี:', '税银:')} ${game.taxStand || 0}</span>
            </div>
            <div class="arch-bm-slots">${bmSlotsHtml}</div>
            <div class="arch-bm-cards">
              <div class="arch-bm-card">
                <img src="/assets/arch-card-blackmarket.svg" alt="" />
                <div><strong>${L(ctx, 'ตลาดเล็ก (1🪙)', '小黑市 (1银)')}</strong><div>${ctx.escapeHtml(ctx.isZh?.() ? game.blackMarket.smallCard?.small?.descZh : game.blackMarket.smallCard?.small?.desc || '')}</div></div>
              </div>
              <div class="arch-bm-card">
                <img src="/assets/arch-card-blackmarket.svg" alt="" />
                <div><strong>${L(ctx, 'ตลาดใหญ่ (3🪙)', '大黑市 (3银)')}</strong><div>${ctx.escapeHtml(ctx.isZh?.() ? game.blackMarket.largeCard?.large?.descZh : game.blackMarket.largeCard?.large?.desc || '')}</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <aside class="arch-right-panel">
        <section class="arch-player-mat">
          <div class="arch-mat-hdr">
            <div class="arch-char-box">
              <img class="arch-char-portrait" src="${inspChar.art}" alt="" />
              <div>
                <div class="arch-char-name">
                  <span class="color-dot" style="background:${ctx.colorInfo(inspected.color)?.hex}"></span>
                  ${ctx.escapeHtml(inspected.name)} — ${ctx.escapeHtml(inspChar.label)}
                </div>
                <div class="arch-char-power">${ctx.escapeHtml(inspChar.desc)}</div>
              </div>
            </div>
            ${self && inspected.id !== self.id ? `<button type="button" id="arch-back-mymat" class="btn btn-sm btn-primary">${L(ctx, 'กลับกระดานฉัน', '返回自己')}</button>` : ''}
          </div>

          <div class="arch-res-grid">${resGridHtml}</div>

          <div class="arch-status-strip">
            <span class="arch-status-chip">👷 ${L(ctx, 'พร้อมใช้:', '可用:')} ${inspected.availableWorkers}/20</span>
            <span class="arch-status-chip">⛓️ ${L(ctx, 'ในคุก:', '在狱:')} ${inspPrison}</span>
            <span class="arch-status-chip">🏰 ${L(ctx, 'หอสมาคม:', '行会:')} ${inspGuildCount}</span>
            <span class="arch-status-chip">🔨 🪚${inspSkills.carpentry} ⛏️${inspSkills.masonry} 🧱${inspSkills.tiling}</span>
            <span class="arch-status-chip">📜 ${L(ctx, 'หนี้ค้าง/จ่าย:', '未还/已还:')} ${inspected.unpaidDebts}/${inspected.paidDebts}</span>
            ${inspCapturedList ? `<span class="arch-status-chip">🕸️ ${L(ctx, 'เชลย:', '俘虏:')} ${inspCapturedList}</span>` : ''}
          </div>

          <div class="arch-mini-section-title">
            <span>🔨 ${L(ctx, `ลูกมือ (${inspected.apprentices?.length || 0}/${inspChar.maxApprentices || 5})`, `已雇学徒 (${inspected.apprentices?.length || 0}/${inspChar.maxApprentices || 5})`)}</span>
          </div>
          <div class="arch-my-apprentices">${myAppsHtml}</div>

          <div class="arch-mini-section-title">
            <span>🏛️ ${L(ctx, `สิ่งก่อสร้างที่สร้างแล้ว (${inspected.builtBuildings?.length || 0})`, `已建建筑 (${inspected.builtBuildings?.length || 0})`)}</span>
          </div>
          <div class="arch-built-row">${builtHtml}</div>
        </section>

        <section class="arch-feed-panel">
          <div class="arch-feed-tabs">
            <button type="button" id="arch-tab-all" class="feed-tab ${archFeedTab === 'all' ? 'active' : ''}">📜 ${L(ctx, 'บันทึกเหตุการณ์', '事件日志')}</button>
            <button type="button" id="arch-tab-chat" class="feed-tab ${archFeedTab === 'chat' ? 'active' : ''}">💬 ${L(ctx, 'แชทในห้อง', '房间聊天')} (${snapshot.chat?.length || 0})</button>
          </div>
          <div id="arch-log-list" class="game-log ${archFeedTab === 'chat' ? 'hidden' : ''}">
            ${(game.log || [])
              .slice(0, 45)
              .map((e) => `<div class="log-entry log-${e.kind || 'info'}"><span class="log-yr">T${e.turn || 1}</span> ${ctx.escapeHtml(e.text)}</div>`)
              .join('')}
          </div>
          <div id="arch-chat-wrap" class="chat-box-wrap ${archFeedTab === 'all' ? 'hidden' : ''}">
            <div id="arch-chat-messages" class="chat-messages">${ctx.formatChatMessagesHtml?.(snapshot.chat || []) || ''}</div>
            <form id="arch-chat-form" class="chat-form">
              <input id="arch-chat-input" type="text" maxlength="200" placeholder="${L(ctx, 'พิมพ์ข้อความ...', '输入消息...')}" />
              <button type="submit" class="btn btn-sm btn-primary">${L(ctx, 'ส่ง', '发送')}</button>
            </form>
          </div>
        </section>
      </aside>
    </div>

    <section class="arch-hand-dock ${archHandCollapsed ? 'collapsed' : ''}">
      <div class="arch-hand-hdr">
        <strong>🃏 ${L(ctx, `การ์ดสิ่งก่อสร้างในมือ (${self?.hand?.length || 0}/6)`, `手牌建筑卡 (${self?.hand?.length || 0}/6)`)} · 📚 ${L(ctx, 'กองจั่ว:', '牌库:')} ${game.buildingDeckCount}</strong>
        <button type="button" id="arch-toggle-hand" class="btn btn-sm btn-outline">${archHandCollapsed ? L(ctx, 'กางออก ▴', '展开 ▴') : L(ctx, 'พับลง ▾', '收起 ▾')}</button>
      </div>
      <div class="arch-hand-fan">${handCardsHtml}</div>
    </section>
  `;

  // Wire HUD buttons
  root.querySelector('#arch-btn-sound').onclick = () => ctx.onToggleSound?.();
  root.querySelector('#arch-btn-copy').onclick = () => {
    ctx.SFX?.click();
    navigator.clipboard?.writeText(`${location.origin}/?room=${snapshot.code}`).catch(() => {});
    ctx.showToast?.(L(ctx, `คัดลอกลิงก์ห้อง ${snapshot.code} แล้ว!`, `已复制房间 ${snapshot.code} 链接！`));
  };
  root.querySelector('#arch-btn-practice').onclick = () => {
    ctx.SFX?.click();
    ctx.openGameGuideModal?.('architects', { initialTab: 'practice' });
  };
  root.querySelector('#arch-btn-rules').onclick = () => {
    ctx.SFX?.click();
    ctx.openGameGuideModal?.('architects', { initialTab: 'guide' });
  };
  root.querySelector('#arch-btn-lang').onclick = () => ctx.toggleLang?.();
  root.querySelector('#arch-btn-menu').onclick = () => {
    ctx.SFX?.click();
    ctx.openGameMenuModal?.();
  };
  const sumBtn = root.querySelector('#arch-btn-summary');
  if (sumBtn) {
    sumBtn.onclick = () => {
      archDismissedGameOver = false;
      ctx.onRefreshRender?.();
    };
  }
  const reopenBtn = root.querySelector('#arch-reopen-action');
  if (reopenBtn) {
    reopenBtn.onclick = () => {
      ctx.SFX?.click();
      openCurrentActionModal(game, self, ctx);
    };
  }
  const bannerReopenBtn = root.querySelector('#arch-banner-reopen');
  if (bannerReopenBtn) {
    bannerReopenBtn.onclick = () => {
      ctx.SFX?.click();
      openCurrentActionModal(game, self, ctx);
    };
  }
  for (const cancelId of ['#arch-banner-cancel', '#arch-hud-cancel']) {
    const cancelEl = root.querySelector(cancelId);
    if (cancelEl) {
      cancelEl.onclick = () => {
        ctx.SFX?.click();
        ctx.sendAction({ type: 'cancel_pending' }, { skipConfirm: true });
      };
    }
  }
  const recallBtn = root.querySelector('#arch-emergency-recall');
  if (recallBtn) {
    recallBtn.onclick = () => ctx.sendAction({ type: 'emergency_recall' });
  }

  // Mobile tabs & zoom controls
  root.querySelectorAll('[data-arch-mobtab]').forEach((btn) => {
    btn.onclick = () => {
      ctx.SFX?.click();
      archMobTab = btn.dataset.archMobtab;
      renderArchitectsGame(root, snapshot, ctx);
    };
  });

  root.querySelector('#arch-btn-expand').onclick = () => {
    ctx.SFX?.click();
    archBoardExpanded = !archBoardExpanded;
    renderArchitectsGame(root, snapshot, ctx);
  };
  root.querySelector('#arch-zoom-in').onclick = () => {
    ctx.SFX?.click();
    archBoardZoom = Math.min(2.1, Math.round((archBoardZoom + 0.3) * 100) / 100);
    renderArchitectsGame(root, snapshot, ctx);
  };
  root.querySelector('#arch-zoom-out').onclick = () => {
    ctx.SFX?.click();
    archBoardZoom = Math.max(1, Math.round((archBoardZoom - 0.3) * 100) / 100);
    if (archBoardZoom <= 1.02) archActiveZone = 'all';
    renderArchitectsGame(root, snapshot, ctx);
  };
  root.querySelectorAll('[data-arch-zone]').forEach((btn) => {
    btn.onclick = () => {
      ctx.SFX?.click();
      archActiveZone = btn.dataset.archZone;
      archBoardZoom = archActiveZone === 'all' ? 1 : 1.65;
      renderArchitectsGame(root, snapshot, ctx);
      requestAnimationFrame(() => {
        const vp = root.querySelector('#arch-board-viewport');
        if (!vp) return;
        const maxX = Math.max(0, vp.scrollWidth - vp.clientWidth);
        const maxY = Math.max(0, vp.scrollHeight - vp.clientHeight);
        if (archActiveZone === 'all') vp.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
        else if (archActiveZone === 'gather') vp.scrollTo({ left: 0, top: maxY * 0.4, behavior: 'smooth' });
        else if (archActiveZone === 'town') vp.scrollTo({ left: maxX * 0.45, top: maxY * 0.38, behavior: 'smooth' });
        else if (archActiveZone === 'shady') vp.scrollTo({ left: maxX * 0.45, top: maxY, behavior: 'smooth' });
        else if (archActiveZone === 'guild') vp.scrollTo({ left: maxX, top: maxY * 0.3, behavior: 'smooth' });
      });
    };
  });

  // Scoreboard peek
  root.querySelectorAll('[data-arch-peek]').forEach((card) => {
    card.onclick = () => {
      ctx.SFX?.click();
      archPeekPlayerId = card.dataset.archPeek;
      if (window.innerWidth <= 1120) archMobTab = 'mat';
      renderArchitectsGame(root, snapshot, ctx);
    };
  });
  const backMat = root.querySelector('#arch-back-mymat');
  if (backMat) {
    backMat.onclick = () => {
      ctx.SFX?.click();
      archPeekPlayerId = null;
      renderArchitectsGame(root, snapshot, ctx);
    };
  }

  // Hand collapse & inspect
  root.querySelector('#arch-toggle-hand').onclick = () => {
    ctx.SFX?.click();
    archHandCollapsed = !archHandCollapsed;
    renderArchitectsGame(root, snapshot, ctx);
  };

  // Board hotspot clicks
  root.querySelectorAll('[data-arch-loc]').forEach((btn) => {
    btn.onclick = () => {
      if (!isMyTurn) return;
      const locId = btn.dataset.archLoc;
      if (game.pending && game.pending.playerId === self?.id) {
        ctx.SFX?.click();
        if (
          locId === game.pending.type ||
          (game.pending.type === 'black_market_slot2' && locId === 'black_market') ||
          !game.pending.canCancel
        ) {
          openCurrentActionModal(game, self, ctx);
          return;
        }
        const banner = root.querySelector('#arch-pending-banner');
        if (banner) {
          banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          banner.classList.remove('pulse');
          void banner.offsetWidth;
          banner.classList.add('pulse');
        }
        ctx.showToast?.(
          L(
            ctx,
            `กำลังเลือกอยู่ที่ ${locMeta(game.pending.type, ctx).label} — กด "↩️ ยกเลิกวางคนงาน" บนแถบด้านบนก่อนเพื่อย้ายไปช่องอื่น`,
            `正在处理 ${locMeta(game.pending.type, ctx).label} — 请先点顶部"取消放置"后再换地点`
          )
        );
        return;
      }
      if (game.pending || (game.phase !== 'playing' && game.phase !== 'final_round')) return;
      const prev = getLocationPreview(game, self, locId, ctx);
      if (!prev.ok) {
        ctx.showToast?.(prev.label, true);
        return;
      }
      if (locId === 'black_market') {
        ctx.SFX?.click();
        openBlackMarketSlotModal(game, self, ctx);
        return;
      }
      ctx.sendAction({ type: 'place_worker', locationId: locId });
    };
  });

  // Direct Black Market slot clicks
  root.querySelectorAll('[data-arch-bmslot]').forEach((btn) => {
    btn.onclick = () => {
      if (!btn.classList.contains('can-place')) return;
      const slotIdx = Number(btn.dataset.archBmslot);
      ctx.sendAction({ type: 'place_worker', locationId: 'black_market', slotIndex: slotIdx });
    };
  });

  // Inspect Workshop Apprentice / Own Apprentice / Building cards
  const showAppDetail = (app, coins = 0) => {
    ctx.openModal(ctx.isZh?.() ? app.nameZh : app.name, (body) => {
      body.innerHTML = `
        <div style="display:flex;gap:12px;align-items:center">
          <img src="${app.art}" alt="" style="width:92px;height:70px;border-radius:8px;object-fit:cover;border:1.5px solid #854d0e" />
          <div>
            <div><strong>${L(ctx, 'ทักษะ:', '技能:')}</strong> ${Object.entries(app.skills || {}).map(([k, v]) => `${skillMeta(k, ctx).emoji} ${skillMeta(k, ctx).label} ×${v}`).join(', ')}</div>
            <p style="margin-top:6px">${ctx.escapeHtml(ctx.isZh?.() ? app.descZh : app.desc)}</p>
            ${coins > 0 ? `<div class="badge-passed">🪙 +${coins} ${L(ctx, 'เหรียญบนการ์ด', '卡上银币')}</div>` : ''}
          </div>
        </div>
      `;
    });
  };
  root.querySelectorAll('[data-arch-inspect-app]').forEach((el) => {
    el.onclick = () => {
      const e = game.workshopDisplay?.[Number(el.dataset.archInspectApp)];
      if (e?.card) showAppDetail(e.card, e.coins);
    };
  });
  root.querySelectorAll('[data-arch-peek-app]').forEach((el) => {
    el.onclick = () => {
      const a = inspected.apprentices?.[Number(el.dataset.archPeekApp)];
      if (a) showAppDetail(a, 0);
    };
  });

  const showBldDetail = (b, owner) => {
    ctx.openModal(ctx.isZh?.() ? b.nameZh : b.name, (body) => {
      const effCost = getEffectiveCostClient(owner || self, b);
      body.innerHTML = `
        <div style="display:flex;gap:12px;align-items:center">
          <img src="${b.art}" alt="" style="width:100px;height:75px;border-radius:8px;object-fit:cover;border:1.5px solid #854d0e" />
          <div>
            <span class="badge-passed">+${b.vp} VP</span>
            <div style="margin-top:4px"><strong>${L(ctx, 'ทักษะที่ต้องมี:', '需要技能:')}</strong> ${Object.entries(b.skills || {}).map(([k, v]) => `${skillMeta(k, ctx).emoji}×${v}`).join(' ') || '—'}</div>
            <div><strong>${L(ctx, 'ทรัพยากร:', '资源花费:')}</strong> ${formatCostIconsHtml(effCost, ctx)}</div>
            <p style="margin-top:6px">${ctx.escapeHtml(ctx.isZh?.() ? b.descZh : b.desc)}</p>
          </div>
        </div>
      `;
    });
  };
  root.querySelectorAll('[data-arch-peek-bld]').forEach((el) => {
    el.onclick = () => {
      const b = inspected.builtBuildings?.[Number(el.dataset.archPeekBld)];
      if (b) showBldDetail(b, inspected);
    };
  });
  root.querySelectorAll('[data-arch-hand-bld]').forEach((el) => {
    el.onclick = () => {
      const b = self?.hand?.[Number(el.dataset.archHandBld)];
      if (b) showBldDetail(b, self);
    };
  });

  // Feed tabs & chat
  root.querySelector('#arch-tab-all').onclick = () => {
    archFeedTab = 'all';
    renderArchitectsGame(root, snapshot, ctx);
  };
  root.querySelector('#arch-tab-chat').onclick = () => {
    archFeedTab = 'chat';
    renderArchitectsGame(root, snapshot, ctx);
  };
  const chatMsgs = root.querySelector('#arch-chat-messages');
  if (chatMsgs) chatMsgs.scrollTop = chatMsgs.scrollHeight;
  const chatForm = root.querySelector('#arch-chat-form');
  if (chatForm) {
    chatForm.onsubmit = async (ev) => {
      ev.preventDefault();
      const inp = root.querySelector('#arch-chat-input');
      const text = inp.value.trim();
      if (!text) return;
      inp.value = '';
      try {
        const res = await ctx.api(`/api/rooms/${snapshot.code}/chat`, { text });
        ctx.applyApiSnapshot(res);
      } catch (err) {
        ctx.showToast?.(err.message, true);
      }
    };
  }

  // Auto-open action modal or Game Over modal
  if (!hasPendingAct) archLastAutoModalKey = null;
  if (game.phase === 'gameover' && !archDismissedGameOver && !ctx.isModalOpen?.()) {
    openArchitectsGameOverModal(game, snapshot, isHost, isSpec, ctx);
  } else if (hasPendingAct) {
    openArchitectsModalIfNeeded(game, self, isMyTurn, snapshot, ctx);
  }
}
