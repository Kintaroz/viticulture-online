// Ticket to Ride (USA Classic) — Interactive Parchment Map & Railway Tabletop UI

let ttrZone = 'all';
let ttrMobTab = 'map';
let ttrFeedTab = 'log';
let ttrHighlightTicketId = null;
let ttrLastModalKey = null;

export function resetTtrUiState() {
  ttrZone = 'all';
  ttrMobTab = 'map';
  ttrFeedTab = 'log';
  ttrHighlightTicketId = null;
  ttrLastModalKey = null;
}

const L = (ctx, th, zh) => (ctx.isZh?.() ? zh : th);

const ZONE_VIEWBOX = {
  all: '0 0 1200 720',
  west: '0 30 560 660',
  central: '320 40 540 650',
  east: '620 40 580 670',
};

function colorMeta(colorId, ctx) {
  const m = ctx.CONFIG?.TTR?.TRAIN_COLORS?.[colorId];
  if (m) return { ...m, label: ctx.isZh?.() ? m.nameZh : m.name };
  const g = ctx.CONFIG?.TTR?.TRACK_GRAY;
  return { id: 'gray', name: g?.name || 'สีเทา', nameZh: g?.nameZh || '灰色', hex: '#94a3b8', fg: '#0f172a', border: '#475569', symbol: '▫', label: ctx.isZh?.() ? '灰色' : 'สีเทา' };
}

function cityName(cityId, ctx) {
  const c = ctx.CONFIG?.TTR?.CITIES?.[cityId];
  return c ? c.name : cityId;
}

function checkCanClaimClient(game, self, route) {
  if (!game || !self || !route || game.claimed?.[route.id]) return { ok: false };
  if (game.drawsLeft < 2) return { ok: false };
  if ((self.trainsLeft || 0) < route.length) return { ok: false };
  const allRoutes = ctxRoutesCache || [];
  if (route.isDouble) {
    const twin = allRoutes.find((r) => r.pairId === route.pairId && r.id !== route.id);
    const owner = twin ? game.claimed?.[twin.id] : null;
    if (owner && (game.players.length <= 3 || owner === self.id)) return { ok: false };
  }
  const counts = self.handCounts || {};
  const locos = counts.loco || 0;
  if (route.color !== 'gray') {
    if ((counts[route.color] || 0) + locos >= route.length) return { ok: true, validColors: [route.color] };
    return { ok: false };
  }
  const validColors = [];
  for (const c of ['pink', 'white', 'blue', 'yellow', 'orange', 'black', 'red', 'green']) {
    if ((counts[c] || 0) + locos >= route.length) validColors.push(c);
  }
  if (locos >= route.length) validColors.push('loco');
  return validColors.length > 0 ? { ok: true, validColors } : { ok: false };
}

let ctxRoutesCache = [];

function buildRouteSegmentsSvg(route, cities, game, self, canClaimResult, ownerPlayer, ctx) {
  const c1 = cities[route.from];
  const c2 = cities[route.to];
  if (!c1 || !c2) return '';

  const dx = c2.x - c1.x;
  const dy = c2.y - c1.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;

  // Curve offset separates double routes cleanly
  const curveOffset = (route.lane || 0) * 11;
  const mx = (c1.x + c2.x) / 2 + nx * curveOffset;
  const my = (c1.y + c2.y) / 2 + ny * curveOffset;

  const trackMeta = colorMeta(route.color, ctx);
  const ownerHex = ownerPlayer ? ctx.colorInfo?.(ownerPlayer.color)?.hex || '#ef4444' : null;
  const isMine = ownerPlayer && self && ownerPlayer.id === self.id;
  const pts = ctx.CONFIG?.TTR?.ROUTE_POINTS?.[route.length] || route.length;

  // Trim start/end slightly away from city circles
  const padStart = 12 / dist;
  const n = route.length;
  const segs = [];

  for (let i = 0; i < n; i += 1) {
    const t0 = padStart + ((1 - 2 * padStart) * i) / n + 0.012;
    const t1 = padStart + ((1 - 2 * padStart) * (i + 1)) / n - 0.012;
    const pt = (t) => ({
      x: (1 - t) * (1 - t) * c1.x + 2 * (1 - t) * t * mx + t * t * c2.x,
      y: (1 - t) * (1 - t) * c1.y + 2 * (1 - t) * t * my + t * t * c2.y,
    });
    const p0 = pt(t0);
    const p1 = pt(t1);
    const cx = (p0.x + p1.x) / 2;
    const cy = (p0.y + p1.y) / 2;
    const angle = (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI;
    const segLen = Math.max(9, Math.hypot(p1.x - p0.x, p1.y - p0.y));
    const w = segLen;
    const h = ownerHex ? 11 : 9;
    const fill = ownerHex || trackMeta.hex;
    const stroke = ownerHex ? (isMine ? '#fef08a' : '#0f172a') : '#1e293b';
    segs.push(
      `<rect x="${(cx - w / 2).toFixed(1)}" y="${(cy - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="${ownerHex ? 2 : 1.4}" transform="rotate(${angle.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`
    );
  }

  const canClaim = Boolean(canClaimResult?.ok);
  const pathD = `M ${c1.x} ${c1.y} Q ${mx} ${my} ${c2.x} ${c2.y}`;
  const midPt = {
    x: 0.25 * c1.x + 0.5 * mx + 0.25 * c2.x,
    y: 0.25 * c1.y + 0.5 * my + 0.25 * c2.y,
  };

  const titleTxt = `${c1.name} ↔ ${c2.name} (${route.length} = +${pts} VP • ${trackMeta.label})${ownerPlayer ? ` — ${ownerPlayer.name}` : ''}`;

  return `
    <g class="${canClaim ? 'ttr-route-hit' : ''}" ${canClaim ? `data-ttr-route="${route.id}"` : ''}>
      <title>${ctx.escapeHtml(titleTxt)}</title>
      <path d="${pathD}" fill="none" stroke="#facc15" stroke-width="14" stroke-linecap="round" class="ttr-route-glow" opacity="${canClaim ? '0.32' : '0'}"/>
      ${segs.join('')}
      <path d="${pathD}" fill="none" stroke="transparent" stroke-width="18"/>
      ${
        !ownerHex && route.length >= 4
          ? `<circle cx="${midPt.x.toFixed(1)}" cy="${midPt.y.toFixed(1)}" r="7.5" fill="#fffbeb" stroke="#78350f" stroke-width="1.2" opacity="0.9"/><text x="${midPt.x.toFixed(1)}" y="${(midPt.y + 3).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="800" fill="#78350f">${route.length}</text>`
          : ''
      }
    </g>
  `;
}

function openTicketPickerModalIfNeeded(game, snapshot, ctx) {
  const self = game.players.find((p) => p.id === snapshot.viewerId);
  if (!self) return;
  const isInitial = game.phase === 'initial_tickets' && !self.initialDone && self.offeredTickets?.length > 0;
  const isDrawMore = game.phase === 'playing' && game.pendingTicketPlayerId === self.id && self.offeredTickets?.length > 0;
  if (!isInitial && !isDrawMore) return;

  const minKeep = isInitial ? 2 : 1;
  const key = `tk:${game.phase}:${game.turnNumber}:${self.id}:${self.offeredTickets.map((t) => t.id).join(',')}`;
  if (ttrLastModalKey === key && ctx.isModalOpen?.()) return;
  ttrLastModalKey = key;

  const picked = new Set(self.offeredTickets.map((t) => t.id));
  const title = isInitial
    ? L(ctx, '🎫 เลือกตั๋วภารกิจเริ่มต้น (อย่างน้อย 2 ใบ)', '🎫 选择初始车票任务（至少保留 2 张）')
    : L(ctx, '🎫 เลือกเก็บตั๋วภารกิจเพิ่มเติม (อย่างน้อย 1 ใบ)', '🎫 选择保留新抽车票（至少 1 张）');

  ctx.openModal(title, (body, footer) => {
    const paint = () => {
      body.innerHTML = `
        <div class="muted-label" style="margin-bottom:8px">${L(ctx, `ต้องเลือกเก็บอย่างน้อย ${minKeep} ใบ (ตั๋วที่เชื่อมสำเร็จได้โบนัส / ไม่สำเร็จโดนหักแต้มตามหน้าตั๋ว)`, `须至少保留 ${minKeep} 张（完成加对应分，未完成扣对应分）`)}</div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${self.offeredTickets
            .map((tk) => {
              const on = picked.has(tk.id);
              return `<button type="button" class="choice-card ${on ? 'selected' : ''}" data-tk-pick="${tk.id}" style="${on ? 'border-color:#d97706;background:#fef3c7' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <strong>${on ? '✅ ' : '⬜ '}${ctx.escapeHtml(cityName(tk.from, ctx))} ⇄ ${ctx.escapeHtml(cityName(tk.to, ctx))}</strong>
                  <span style="font-weight:900;color:#b45309">+${tk.points} VP</span>
                </div>
              </button>`;
            })
            .join('')}
        </div>
      `;
      body.querySelectorAll('[data-tk-pick]').forEach((btn) => {
        btn.onclick = () => {
          ctx.SFX?.click?.();
          const id = btn.getAttribute('data-tk-pick');
          if (picked.has(id)) {
            if (picked.size <= minKeep) return;
            picked.delete(id);
          } else {
            picked.add(id);
          }
          paint();
        };
      });
    };
    paint();

    const okBtn = document.createElement('button');
    okBtn.className = 'btn btn-primary';
    okBtn.textContent = L(ctx, 'ยืนยันเก็บตั๋วที่เลือก', '确认保留车票');
    okBtn.onclick = async () => {
      okBtn.disabled = true;
      await ctx.sendAction({ type: 'keep_tickets', ticketIds: [...picked] });
      ctx.closeModal();
    };
    footer.appendChild(okBtn);
  });
}

function openClaimRouteModal(route, validColors, self, ctx) {
  const cities = ctx.CONFIG?.TTR?.CITIES || {};
  const counts = self.handCounts || {};
  const locos = counts.loco || 0;
  let payColor = validColors[0];
  let locoCount = Math.max(0, route.length - (payColor === 'loco' ? 0 : counts[payColor] || 0));
  const pts = ctx.CONFIG?.TTR?.ROUTE_POINTS?.[route.length] || route.length;

  ctx.openModal(
    `🛤️ ${cityName(route.from, ctx)} ↔ ${cityName(route.to, ctx)} (${route.length} = +${pts} VP)`,
    (body, footer) => {
      const renderPay = () => {
        const avail = payColor === 'loco' ? 0 : counts[payColor] || 0;
        const minLoco = Math.max(0, route.length - avail);
        const maxLoco = Math.min(route.length, locos);
        if (locoCount < minLoco) locoCount = minLoco;
        if (locoCount > maxLoco) locoCount = maxLoco;

        body.innerHTML = `
          <div style="margin-bottom:10px">
            <strong>${L(ctx, 'เลือกสีการ์ดรถไฟที่ใช้จ่าย:', '选择用于支付的车厢颜色：')}</strong>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
              ${validColors
                .map((c) => {
                  const cm = colorMeta(c, ctx);
                  return `<button type="button" class="ttr-hand-pill" data-pay-color="${c}" style="--ttr-bg:${cm.hex};--ttr-fg:${cm.fg};--ttr-bd:${cm.border};${c === payColor ? 'outline:3px solid #f59e0b' : 'opacity:0.75'};cursor:pointer">
                    ${cm.symbol} ${cm.label} (×${counts[c] || 0})
                  </button>`;
                })
                .join('')}
            </div>
          </div>
          <div>
            <strong>${L(ctx, `จำนวนหัวจักร (Wild) ที่ผสมจ่าย: ${locoCount} / ${maxLoco}`, `混用机车 (Wild) 数量：${locoCount} / ${maxLoco}`)}</strong>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
              ${Array.from({ length: maxLoco - minLoco + 1 }, (_, k) => minLoco + k)
                .map(
                  (lv) => `<button type="button" class="btn btn-sm ${lv === locoCount ? 'btn-primary' : 'btn-outline'}" data-loco-cnt="${lv}">
                    🚂 ${lv} + ${colorMeta(payColor, ctx).label} ${route.length - lv}
                  </button>`
                )
                .join('')}
            </div>
          </div>
        `;
        body.querySelectorAll('[data-pay-color]').forEach((b) => {
          b.onclick = () => {
            payColor = b.getAttribute('data-pay-color');
            const av = payColor === 'loco' ? 0 : counts[payColor] || 0;
            locoCount = Math.max(0, route.length - av);
            renderPay();
          };
        });
        body.querySelectorAll('[data-loco-cnt]').forEach((b) => {
          b.onclick = () => {
            locoCount = Number(b.getAttribute('data-loco-cnt'));
            renderPay();
          };
        });
      };
      renderPay();

      const okBtn = document.createElement('button');
      okBtn.className = 'btn btn-primary';
      okBtn.textContent = L(ctx, `สร้างรางนี้ (+${pts} VP)`, `确认修建路线 (+${pts} 分)`);
      okBtn.onclick = async () => {
        okBtn.disabled = true;
        await ctx.sendAction({ type: 'claim_route', routeId: route.id, payColor, locoCount });
        ctx.closeModal();
      };
      footer.appendChild(okBtn);
    }
  );
}

function openGameOverModalIfNeeded(game, snapshot, ctx) {
  if (game.phase !== 'gameover') return;
  const key = `over:${game.turnNumber}:${game.winnerIds?.join(',') || ''}`;
  if (ttrLastModalKey === key) return;
  ttrLastModalKey = key;

  ctx.openModal(L(ctx, '🏆 จบเกม Ticket to Ride (USA)!', '🏆 车票之旅 (USA) 对局结束！'), (body, footer) => {
    const winNames = game.players.filter((p) => game.winnerIds?.includes(p.id)).map((p) => p.name).join(', ');
    const rows = (game.finalScores || [])
      .map((s) => {
        const isW = game.winnerIds?.includes(s.id);
        return `<tr style="${isW ? 'background:rgba(250,204,21,0.2);font-weight:800' : ''}">
          <td>${isW ? '👑 ' : ''}${ctx.escapeHtml(s.name)}</td>
          <td style="text-align:center">${s.routeScore}</td>
          <td style="text-align:center;color:#15803d">+${s.ticketBonus} (${s.completedCount})</td>
          <td style="text-align:center;color:#b91c1c">-${s.ticketPenalty} (${s.failedCount})</td>
          <td style="text-align:center">${s.longestBonus > 0 ? `+10 (${s.longestPath})` : `${s.longestPath}`}</td>
          <td style="text-align:center;font-weight:900">${s.total}</td>
        </tr>`;
      })
      .join('');

    body.innerHTML = `
      <p style="margin-bottom:10px">🎉 ${L(ctx, 'ผู้ชนะ:', '获胜者：')} <strong>${ctx.escapeHtml(winNames)}</strong></p>
      <table style="width:100%;border-collapse:collapse;font-size:0.84rem">
        <thead>
          <tr style="border-bottom:2px solid #cbd5e1;text-align:left">
            <th style="padding:5px 4px">${L(ctx, 'ผู้เล่น', '玩家')}</th>
            <th style="padding:5px 4px;text-align:center">${L(ctx, 'ราง', '路线')}</th>
            <th style="padding:5px 4px;text-align:center">${L(ctx, 'ตั๋ว+', '达标')}</th>
            <th style="padding:5px 4px;text-align:center">${L(ctx, 'ตั๋ว-', '扣分')}</th>
            <th style="padding:5px 4px;text-align:center">${L(ctx, 'ทางยาวสุด', '最长路')}</th>
            <th style="padding:5px 4px;text-align:center">${L(ctx, 'รวม', '总分')}</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
    const isHost = snapshot.hostId === snapshot.viewerId;
    if (isHost && snapshot.viewerRole !== 'spectator') {
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      btn.textContent = L(ctx, '🔄 เล่นใหม่อีกครั้ง', '🔄 再来一局');
      btn.onclick = async () => {
        btn.disabled = true;
        const res = await ctx.api(`/api/rooms/${snapshot.code}/restart`, { mode: 'rematch' });
        ctx.applyApiSnapshot(res);
        ctx.closeModal();
      };
      footer.appendChild(btn);
    } else {
      const ok = document.createElement('button');
      ok.className = 'btn btn-outline';
      ok.textContent = L(ctx, 'ดูแผนที่', '查看地图');
      ok.onclick = () => ctx.closeModal();
      footer.appendChild(ok);
    }
  });
}

export function renderTtrGame(root, snapshot, ctx) {
  const game = snapshot?.game;
  if (!root || !game) return;
  const TTR = ctx.CONFIG?.TTR || {};
  const cities = TTR.CITIES || {};
  const routes = TTR.ROUTES || [];
  ctxRoutesCache = routes;

  const self = game.players.find((p) => p.id === snapshot.viewerId) || null;
  const isSpec = !self || snapshot.viewerRole === 'spectator';
  const curId = game.currentTurnPlayerId;
  const isMyTurn = !isSpec && game.phase === 'playing' && curId === self?.id;

  let turnStatus = L(ctx, 'เลือกตั๋วภารกิจเริ่มต้น', '请选择初始车票');
  const curP = game.players.find((p) => p.id === curId);
  if (game.phase === 'gameover') {
    const winners = game.players.filter((p) => game.winnerIds?.includes(p.id)).map((p) => p.name).join(', ');
    turnStatus = `🏆 ${L(ctx, 'จบเกม — ผู้ชนะ:', '终局胜者：')} ${winners}`;
  } else if (game.phase === 'initial_tickets') {
    const pendingCnt = game.players.filter((p) => !p.initialDone).length;
    turnStatus = `🎫 ${L(ctx, `กำลังเลือกตั๋วเริ่มต้น (รอ ${pendingCnt} คน)`, `初始选票中（待选 ${pendingCnt} 人）`)}`;
  } else if (curP) {
    const actVerb = game.pendingTicketPlayerId
      ? L(ctx, 'กำลังเลือกเก็บตั๋วภารกิจ', '正在挑选新抽车票')
      : game.drawsLeft === 1
        ? L(ctx, 'จั่วการ์ดรถไฟใบที่ 2', '抽取第 2 张车厢牌')
        : L(ctx, 'จั่วรถไฟ / สร้างรางบนแผนที่ / จั่วตั๋ว', '摸车厢牌 / 修建路线 / 抽车票');
    turnStatus = `${curP.id === self?.id ? L(ctx, '🔔 ตาคุณ:', '🔔 你的回合：') : `${curP.name}:`} ${actVerb}`;
  }

  const playersHtml = game.players
    .map((p) => {
      const hex = ctx.colorInfo?.(p.color)?.hex || '#f59e0b';
      const thinkHtml = ctx.thinkTimerChipHtml ? ctx.thinkTimerChipHtml(p.id) : '';
      return `
        <div class="ttr-player-card ${p.id === curId ? 'is-turn' : ''} ${p.id === self?.id ? 'is-me' : ''}" data-player-id="${ctx.escapeHtml(p.id)}">
          <div class="ttr-player-top">
            <span class="ttr-player-name"><span class="color-dot" style="background:${hex}"></span>${ctx.escapeHtml(p.name)} ${thinkHtml}</span>
            <span class="ttr-score-pill">${p.score} VP</span>
          </div>
          <div class="ttr-player-meta">
            <span class="${p.trainsLeft <= 5 ? 'ttr-warn-low' : ''}">🚃 ${p.trainsLeft}/45</span>
            <span>🎴 ${p.handCount}</span>
            <span>🎫 ${p.ticketCount}</span>
          </div>
        </div>
      `;
    })
    .join('');

  const playerById = Object.fromEntries(game.players.map((p) => [p.id, p]));
  const activeTicket = (self?.tickets || []).find((t) => t.id === ttrHighlightTicketId) || null;
  const hiCities = new Set(activeTicket ? [activeTicket.from, activeTicket.to] : []);

  const routesSvg = routes
    .map((r) => {
      const owner = game.claimed?.[r.id] ? playerById[game.claimed[r.id]] : null;
      const chk = isMyTurn && !game.pendingTicketPlayerId ? checkCanClaimClient(game, self, r) : { ok: false };
      return buildRouteSegmentsSvg(r, cities, game, self, chk, owner, ctx);
    })
    .join('');

  const citiesSvg = Object.values(cities)
    .map((c) => {
      const hi = hiCities.has(c.id);
      return `
        <g>
          <circle cx="${c.x}" cy="${c.y}" r="${hi ? 9.5 : 6.2}" fill="${hi ? '#fef08a' : '#fffbeb'}" stroke="${hi ? '#b91c1c' : '#78350f'}" stroke-width="${hi ? 3 : 2}"/>
          <text x="${c.x}" y="${c.y - 11}" text-anchor="middle" class="ttr-city-label ${hi ? 'is-hi' : ''}">${ctx.escapeHtml(c.name)}</text>
        </g>
      `;
    })
    .join('');

  const canActMain = isMyTurn && !game.pendingTicketPlayerId;
  const canDrawDeck = canActMain && (game.trainDeckCount + game.trainDiscardCount > 0 || game.drawsLeft === 1);
  const canDrawTickets = canActMain && game.drawsLeft === 2 && game.ticketDeckCount > 0;

  const faceUpHtml = (game.faceUpTrains || [])
    .map((c, idx) => {
      if (!c) {
        return `<button type="button" class="ttr-card-btn" disabled><span>—</span></button>`;
      }
      const cm = colorMeta(c, ctx);
      const disabled = !canActMain || (c === 'loco' && game.drawsLeft < 2);
      return `
        <button type="button" class="ttr-card-btn" data-ttr-faceup="${idx}" ${disabled ? 'disabled' : ''}
          style="--ttr-bg:${cm.hex};--ttr-fg:${cm.fg};--ttr-bd:${cm.border}">
          <span style="font-size:1.15rem">${cm.symbol}</span>
          <span>${ctx.escapeHtml(cm.label)}</span>
        </button>
      `;
    })
    .join('');

  const handPillsHtml = isSpec
    ? `<span class="muted-label" style="color:#d6c2a8">👁️ ${L(ctx, 'โหมดผู้เข้าชม (ซ่อนการ์ดรถไฟและตั๋วลับ)', '观战模式（隐藏手牌与秘密车票）')}</span>`
    : (TTR.COLOR_ORDER || ['pink', 'white', 'blue', 'yellow', 'orange', 'black', 'red', 'green', 'loco'])
        .map((c) => {
          const cnt = self?.handCounts?.[c] || 0;
          if (cnt <= 0) return '';
          const cm = colorMeta(c, ctx);
          return `<span class="ttr-hand-pill" style="--ttr-bg:${cm.hex};--ttr-fg:${cm.fg};--ttr-bd:${cm.border}">${cm.symbol} ${ctx.escapeHtml(cm.label)} ×<strong>${cnt}</strong></span>`;
        })
        .join('') || `<span class="muted-label" style="color:#d6c2a8">${L(ctx, 'ยังไม่มีการ์ดรถไฟในมือ', '手牌暂无车厢牌')}</span>`;

  const myTicketsHtml = isSpec
    ? `<div class="muted-label" style="color:#d6c2a8">${L(ctx, 'ซ่อนตั๋วภารกิจลับระหว่างเกม', '对局期间隐藏私密车票')}</div>`
    : (self?.tickets || [])
        .map((tk) => {
          const isAct = tk.id === ttrHighlightTicketId;
          return `
            <div class="ttr-ticket-card ${tk.completed ? 'is-done' : ''} ${isAct ? 'is-active' : ''}" data-ttr-ticket="${tk.id}">
              <span>${tk.completed ? '✅' : '⏳'} ${ctx.escapeHtml(cityName(tk.from, ctx))} ⇄ ${ctx.escapeHtml(cityName(tk.to, ctx))}</span>
              <strong style="color:${tk.completed ? '#86efac' : '#fde047'}">${tk.points}</strong>
            </div>
          `;
        })
        .join('') || `<div class="muted-label" style="color:#d6c2a8">${L(ctx, 'ยังไม่มีตั๋วภารกิจ', '暂无车票')}</div>`;

  const logsHtml = (game.logs || [])
    .slice()
    .reverse()
    .map(
      (entry) =>
        `<div class="log-entry"><span class="log-yr">T${entry.turn || 1}</span><span>${ctx.escapeHtml(ctx.localizeText?.(entry.msg) || entry.msg)}</span></div>`
    )
    .join('');

  root.dataset.ttrMob = ttrMobTab;
  root.innerHTML = `
    <header class="ttr-topbar">
      <div class="ttr-topbar-left">
        <span class="ttr-brand">🚂 Ticket to Ride (USA)</span>
        <span class="ttr-pill">${L(ctx, 'ตา', '回合')} ${game.turnNumber}${game.finalRoundTriggerId ? ` • 🚨 ${L(ctx, 'รอบสุดท้าย!', '最终轮！')}` : ''}</span>
        <div class="ttr-turn-banner ${isMyTurn ? 'is-mine' : ''}">${turnStatus}</div>
      </div>
      <div class="ttr-topbar-right">
        <button id="btn-ttr-sound" class="btn btn-sm btn-outline" type="button">${ctx.soundEnabled ? ctx.t('soundOn') : ctx.t('soundOff')}</button>
        <button id="btn-ttr-practice" class="btn btn-sm btn-practice-accent" type="button">🎓 ${L(ctx, 'ฝึกสอน', '教学')}</button>
        <button id="btn-ttr-rules" class="btn btn-sm btn-outline" type="button">📖 ${L(ctx, 'กติกา', '规则')}</button>
        <button id="btn-ttr-lang" class="btn btn-sm btn-outline" type="button">${ctx.isZh?.() ? '🌐 ไทย' : '🌐 中文'}</button>
        <button id="btn-ttr-menu" class="btn btn-sm btn-outline" type="button">☰ ${L(ctx, 'เมนู', '菜单')}</button>
      </div>
    </header>

    ${ctx.renderCoachBarHtml ? ctx.renderCoachBarHtml(snapshot) : ''}

    <section class="ttr-players-strip">${playersHtml}</section>

    <div class="ttr-mob-tabs">
      <button type="button" class="ttr-mob-btn ${ttrMobTab === 'map' ? 'active' : ''}" data-ttr-mob="map">🗺️ ${L(ctx, 'แผนที่ & ตลาด', '地图与摸牌')}</button>
      <button type="button" class="ttr-mob-btn ${ttrMobTab === 'tickets' ? 'active' : ''}" data-ttr-mob="tickets">🎫 ${L(ctx, 'ตั๋ว & บันทึก', '车票与记录')}</button>
    </div>

    <div class="ttr-main-grid">
      <div class="ttr-left-col">
        <section class="ttr-map-wrap">
          <div class="ttr-map-toolbar">
            <div class="ttr-zone-pills">
              ${[
                ['all', L(ctx, '🇺🇸 ทั้งแผนที่', '🇺🇸 全图')],
                ['west', L(ctx, '🏔️ ตะวันตก', '🏔️ 西部')],
                ['central', L(ctx, '🌾 ตอนกลาง', '🌾 中部')],
                ['east', L(ctx, '🗽 ตะวันออก', '🗽 东部')],
              ]
                .map(([z, lbl]) => `<button type="button" class="ttr-zbtn ${ttrZone === z ? 'active' : ''}" data-ttr-zone="${z}">${lbl}</button>`)
                .join('')}
            </div>
            <span style="font-size:0.75rem;color:#fde68a">${L(ctx, '💡 แตะรางเรืองแสงเพื่อสร้าง • แตะตั๋วทางขวาเพื่อไฮไลต์เมือง', '💡 点击高亮轨道修建 • 点击右侧车票高亮城市')}</span>
          </div>
          <svg class="ttr-map-svg" viewBox="${ZONE_VIEWBOX[ttrZone] || ZONE_VIEWBOX.all}" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="ttrOcean" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#b9d6dc"/>
                <stop offset="100%" stop-color="#96bac4"/>
              </linearGradient>
              <linearGradient id="ttrLand" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#f5e6c8"/>
                <stop offset="55%" stop-color="#edd6ae"/>
                <stop offset="100%" stop-color="#e3c596"/>
              </linearGradient>
            </defs>
            <rect width="1200" height="720" fill="url(#ttrOcean)"/>
            <!-- Continental North America parchment silhouette -->
            <path d="M40,40 L1155,40 L1160,185 L1080,220 L1035,310 L985,390 L965,500 L1015,675 L965,675 L930,570 L835,595 L735,638 L645,650 L565,680 L415,620 L270,585 L135,555 L60,425 L55,215 L65,70 Z" fill="url(#ttrLand)" stroke="#b48a5a" stroke-width="4"/>
            <!-- Great Lakes subtle water wash -->
            <ellipse cx="785" cy="185" rx="45" ry="22" fill="#a8ccd6" opacity="0.7"/>
            <ellipse cx="835" cy="212" rx="34" ry="18" fill="#a8ccd6" opacity="0.7"/>
            <!-- Compass Rose Watermark -->
            <g transform="translate(1095,620)" opacity="0.35">
              <circle cx="0" cy="0" r="36" fill="none" stroke="#78350f" stroke-width="2"/>
              <polygon points="0,-34 7,-7 34,0 7,7 0,34 -7,7 -34,0 -7,-7" fill="#92400e"/>
              <text x="0" y="-40" text-anchor="middle" font-size="11" font-weight="800" fill="#78350f">N</text>
            </g>
            ${routesSvg}
            ${citiesSvg}
          </svg>
        </section>

        <section class="ttr-market-row">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.8rem">
            <strong>🚆 ${L(ctx, 'ตลาดการ์ดรถไฟ', '车厢牌市场')} (${L(ctx, 'สิทธิ์จั่วเหลือ', '剩余摸牌')} ${game.drawsLeft}/2)</strong>
            <span style="color:#fde68a">${L(ctx, 'กองทิ้ง:', '弃牌堆:')} ${game.trainDiscardCount}</span>
          </div>
          <div class="ttr-market-cards">
            ${faceUpHtml}
            <button type="button" id="btn-ttr-draw-deck" class="ttr-card-btn ttr-deck-btn" ${canDrawDeck ? '' : 'disabled'}>
              <span style="font-size:1.15rem">🃏</span>
              <span>${game.drawsLeft === 1 && game.trainDeckCount + game.trainDiscardCount === 0 ? L(ctx, 'ข้ามสิทธิ์ 2', '跳过第2摸') : `${L(ctx, 'จั่วกอง', '摸牌堆')} (${game.trainDeckCount})`}</span>
            </button>
            <button type="button" id="btn-ttr-draw-tickets" class="ttr-card-btn ttr-tickets-deck-btn" ${canDrawTickets ? '' : 'disabled'}>
              <span style="font-size:1.15rem">🎫</span>
              <span>${L(ctx, 'จั่วตั๋ว', '抽车票')} (${game.ticketDeckCount})</span>
            </button>
          </div>
        </section>

        <section class="ttr-hand-strip">
          <strong>🖐️ ${L(ctx, `การ์ดรถไฟในมือคุณ (${self?.handCount || 0} ใบ)`, `你的车厢手牌 (${self?.handCount || 0} 张)`)}</strong>
          <div class="ttr-hand-pills">${handPillsHtml}</div>
        </section>
      </div>

      <aside class="ttr-right-col">
        <section class="ttr-tickets-panel">
          <strong>🎫 ${L(ctx, `ตั๋วภารกิจของคุณ (${(self?.tickets || []).length})`, `你的目的地车票 (${(self?.tickets || []).length})`)}</strong>
          ${myTicketsHtml}
        </section>

        <section class="ttr-feed-panel">
          <div class="feed-tabs">
            <button type="button" class="feed-tab ${ttrFeedTab === 'log' ? 'active' : ''}" data-ttr-feed="log">📜 ${L(ctx, 'บันทึกเหตุการณ์', '对局记录')}</button>
            <button type="button" class="feed-tab ${ttrFeedTab === 'chat' ? 'active' : ''}" data-ttr-feed="chat">💬 ${L(ctx, 'แชทในห้อง', '聊天')} (${(snapshot.chat || []).length})</button>
          </div>
          ${
            ttrFeedTab === 'log'
              ? `<div class="game-log">${logsHtml}</div>`
              : `<div class="chat-box-wrap" style="display:flex;flex-direction:column;gap:8px">
                   <div class="chat-messages">${ctx.formatChatMessagesHtml ? ctx.formatChatMessagesHtml(snapshot.chat || []) : ''}</div>
                   <form id="ttr-chat-form" class="chat-form">
                     <input id="ttr-chat-input" type="text" maxlength="200" placeholder="${L(ctx, 'พิมพ์ข้อความ...', '输入消息...')}" />
                     <button type="submit" class="btn btn-sm btn-primary">${L(ctx, 'ส่ง', '发送')}</button>
                   </form>
                 </div>`
          }
        </section>
      </aside>
    </div>
  `;

  root.querySelector('#btn-ttr-sound').onclick = () => ctx.onToggleSound?.();
  root.querySelector('#btn-ttr-practice').onclick = () => ctx.openGameGuideModal?.('ttr', { initialTab: 'practice' });
  root.querySelector('#btn-ttr-rules').onclick = () => ctx.openGameGuideModal?.('ttr', { initialTab: 'guide' });
  root.querySelector('#btn-ttr-lang').onclick = () => ctx.toggleLang?.();
  root.querySelector('#btn-ttr-menu').onclick = () => ctx.openGameMenuModal?.();

  root.querySelectorAll('[data-ttr-zone]').forEach((b) => {
    b.onclick = () => {
      ttrZone = b.getAttribute('data-ttr-zone');
      renderTtrGame(root, snapshot, ctx);
    };
  });
  root.querySelectorAll('[data-ttr-mob]').forEach((b) => {
    b.onclick = () => {
      ttrMobTab = b.getAttribute('data-ttr-mob');
      renderTtrGame(root, snapshot, ctx);
    };
  });
  root.querySelectorAll('[data-ttr-feed]').forEach((b) => {
    b.onclick = () => {
      ttrFeedTab = b.getAttribute('data-ttr-feed');
      renderTtrGame(root, snapshot, ctx);
    };
  });
  root.querySelectorAll('[data-ttr-ticket]').forEach((el) => {
    el.onclick = () => {
      const id = el.getAttribute('data-ttr-ticket');
      ttrHighlightTicketId = ttrHighlightTicketId === id ? null : id;
      renderTtrGame(root, snapshot, ctx);
    };
  });

  if (canActMain) {
    root.querySelectorAll('[data-ttr-faceup]').forEach((b) => {
      b.onclick = () => {
        ctx.SFX?.click?.();
        ctx.sendAction({ type: 'draw_train_faceup', slotIndex: Number(b.getAttribute('data-ttr-faceup')) });
      };
    });
    const deckBtn = root.querySelector('#btn-ttr-draw-deck');
    if (deckBtn) {
      deckBtn.onclick = () => {
        ctx.SFX?.click?.();
        const isSkip = game.drawsLeft === 1 && game.trainDeckCount + game.trainDiscardCount === 0;
        ctx.sendAction({ type: isSkip ? 'skip_second_draw' : 'draw_train_deck' });
      };
    }
    const tkBtn = root.querySelector('#btn-ttr-draw-tickets');
    if (tkBtn) {
      tkBtn.onclick = () => {
        ctx.SFX?.click?.();
        ctx.sendAction({ type: 'draw_tickets' });
      };
    }
    root.querySelectorAll('[data-ttr-route]').forEach((gEl) => {
      gEl.onclick = () => {
        const rid = gEl.getAttribute('data-ttr-route');
        const route = routes.find((r) => r.id === rid);
        if (!route) return;
        const chk = checkCanClaimClient(game, self, route);
        if (!chk.ok) return;
        ctx.SFX?.click?.();
        openClaimRouteModal(route, chk.validColors, self, ctx);
      };
    });
  }

  const chatForm = root.querySelector('#ttr-chat-form');
  if (chatForm) {
    chatForm.onsubmit = async (e) => {
      e.preventDefault();
      const inp = root.querySelector('#ttr-chat-input');
      const text = inp?.value?.trim();
      if (!text) return;
      inp.value = '';
      try {
        const res = await ctx.api(`/api/rooms/${snapshot.code}/chat`, { text });
        ctx.applyApiSnapshot(res);
      } catch (err) {
        ctx.showToast(err.message, true);
      }
    };
  }

  openTicketPickerModalIfNeeded(game, snapshot, ctx);
  openGameOverModalIfNeeded(game, snapshot, ctx);
}
