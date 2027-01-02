import { getParlayPassStatus, useParlayPass } from '../vein/veinMasterSystem';
import { getCollectionSvgByName, getCollectionEmptySlotSvg } from './collectionIcons';
import { render3DTrophySvg } from './trophySvgs';

let tipEl: HTMLElement | null = null;
let tipInitialized = false;
let activeAnchor: HTMLElement | null = null;
let tipTickTimer: number | null = null;

function resolveDynamicTip(key: string, anchor: HTMLElement): string | null {
  const w = window as any;
  const now = typeof w.gameNow === 'function' ? Number(w.gameNow()) : Date.now();
  const fmtLiveDur = (rawSec: number) => {
    const s = Math.max(0, Math.floor(rawSec));
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    const parts: string[] = [];
    if (d > 0) parts.push(`${d} 天`);
    if (h > 0 || d > 0) parts.push(`${h} 小时`);
    if (m > 0 || h > 0 || d > 0) parts.push(`${String(m).padStart(h > 0 || d > 0 ? 2 : 1, '0')} 分`);
    parts.push(`${String(sec).padStart(m > 0 || h > 0 || d > 0 ? 2 : 1, '0')} 秒`);
    return parts.join(' ');
  };

  if (key === 'sing-restock') {
    const st = w.state;
    const perRoll = (st?.sing?.duo ? 2 : 1) + (st?.zenith ? 1 : 0);
    const nextAt = typeof w.singNextRefreshAt === 'function' ? w.singNextRefreshAt(now) : now;
    const nextClock = typeof w.singClock === 'function' ? w.singClock(nextAt) : '--:--';
    const leftMs = typeof w.singRestockLeft === 'function' ? Number(w.singRestockLeft()) : Math.max(0, nextAt - now);
    return `每日 4:00 / 12:00 / 20:00（北京时间）轮刷 ${perRoll} 件\n下次轮刷 ${nextClock} · 还有 ${fmtLiveDur(leftMs / 1000)}`;
  }
  if (key === 'sing-mars') {
    const until = Number(w.state?.sing?.marsUntil || 0);
    const mult = w.SING_MARS_MULT ?? 10;
    const left = Math.max(0, (until - now) / 1000);
    return left > 0
      ? `火星四溅生效中\n全局产出倍率 +${mult} · 剩余 ${fmtLiveDur(left)}`
      : '火星四溅已结束';
  }
  if (key === 'sing-tomato') {
    const until = Number(w.state?.sing?.tomatoUntil || 0);
    const left = Math.max(0, (until - now) / 1000);
    return left > 0
      ? `番茄炒蛋生效中\n掉落装备保底传说及以上 · 剩余 ${fmtLiveDur(left)}`
      : '番茄炒蛋已结束';
  }
  if (key === 'sing-nogold') {
    const until = Number(w.state?.sing?.noGoldUntil || 0);
    const left = Math.max(0, (until - now) / 1000);
    return left > 0
      ? `时痕凝珀生效中\n矿工暂不产出金币 · 剩余 ${fmtLiveDur(left)}`
      : '时痕凝珀已结束';
  }
  if (key === 'xmas-banner') {
    const endAt = Number(w.WILD_SERIES_META?.xmas?.endAt || 0);
    const left = Math.max(0, (endAt - now) / 1000);
    return left > 0
      ? `圣诞限时活动地图「凛冬礼境」开放中\n截止 2027-01-01 00:00（北京时间）\n还剩 ${fmtLiveDur(left)} · 禁止佩戴眠龙之钟 · 击败怪物概率掉落「雪球」`
      : '限时活动已结束（2027-01-01 00:00 截止）\n已收集陈列品与图鉴记录永久保留';
  }
  if (key === 'sing-points') {
    const s = w.state?.sing || {};
    const earn = typeof w.singEarn === 'function' ? w.singEarn() : 0;
    return `上一次转生 ${s.lastGain || 0} · 累计折算 ${earn}\n已消耗 ${s.spent || 0} · 市集托管 ${s.escrowed || 0} · 市集转入 ${s.marketCredit || 0}`;
  }
  return anchor.getAttribute('data-hud-tip');
}

function getTipTextForAnchor(anchor: HTMLElement): string {
  const dynKey = anchor.getAttribute('data-hud-tip-dyn');
  if (dynKey) {
    const resolved = resolveDynamicTip(dynKey, anchor);
    if (resolved && resolved.trim()) return resolved;
  }
  return (anchor.getAttribute('data-hud-tip') || anchor.getAttribute('data-tip') || '').replace(/&#10;/g, '\n');
}

function ensureTipEl(): HTMLElement {
  if (tipEl && document.body.contains(tipEl)) return tipEl;
  tipEl = document.createElement('div');
  tipEl.id = 'hudSmartTip';
  tipEl.className = 'hud-smart-tip';
  tipEl.setAttribute('role', 'tooltip');
  document.body.appendChild(tipEl);
  return tipEl;
}

function positionTip(el: HTMLElement, x: number, y: number) {
  const pad = 12;
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const rect = el.getBoundingClientRect();
  let left = x + 14;
  let top = y + 14;
  if (left + rect.width > vw - pad) {
    left = Math.max(pad, x - rect.width - 14);
  }
  if (top + rect.height > vh - pad) {
    top = Math.max(pad, y - rect.height - 12);
  }
  el.style.left = `${Math.round(left)}px`;
  el.style.top = `${Math.round(top)}px`;
}

function stopTipTicker() {
  if (tipTickTimer !== null) {
    window.clearInterval(tipTickTimer);
    tipTickTimer = null;
  }
}

function showSmartTip(anchor: HTMLElement, text: string, x: number, y: number) {
  const clean = text.trim();
  if (!clean) return;
  const box = ensureTipEl();
  activeAnchor = anchor;
  box.textContent = clean;
  box.classList.add('show');
  positionTip(box, x, y);

  stopTipTicker();
  if (anchor.hasAttribute('data-hud-tip-dyn')) {
    tipTickTimer = window.setInterval(() => {
      if (!activeAnchor || !tipEl || !tipEl.classList.contains('show') || !document.body.contains(activeAnchor)) {
        hideSmartTip();
        return;
      }
      const next = getTipTextForAnchor(activeAnchor).trim();
      if (next && tipEl.textContent !== next) {
        tipEl.textContent = next;
      }
    }, 1000);
  }
}

function hideSmartTip() {
  stopTipTicker();
  activeAnchor = null;
  if (tipEl) {
    tipEl.classList.remove('show');
  }
}

export function initSmartTooltip() {
  if (tipInitialized) return;
  tipInitialized = true;

  // Touch pointerout fires as soon as the finger lifts. Keep tapped rules
  // readable independently of hover and of re-renders of the source panel.
  document.addEventListener('click', (event) => {
    const dot = event.target instanceof Element && event.target.closest<HTMLElement>('.hud-info-dot');
    if (!dot) return;
    const text = getTipTextForAnchor(dot).trim();
    if (!text) return;
    event.preventDefault();
    event.stopPropagation();
    hideSmartTip();
    const dialog = document.createElement('dialog');
    dialog.className = 'hud-help-dialog';
    dialog.setAttribute('aria-label', dot.getAttribute('aria-label') || '玩法说明');
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'archive-close-btn';
    close.setAttribute('aria-label', '关闭说明');
    close.textContent = '×';
    const body = document.createElement('div');
    body.textContent = text;
    dialog.append(close, body);
    dialog.onclick = e => {
      if (e.target === close || e.target === dialog) dialog.close();
    };
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  }, true);

  document.addEventListener('pointerover', (e) => {
    const raw = e.target as HTMLElement | null;
    if (!raw || typeof raw.closest !== 'function') return;

    const target = raw.closest<HTMLElement>('[data-hud-tip], [data-hud-tip-dyn], #pane-stats .trophy[data-tip]');
    if (target) {
      const text = getTipTextForAnchor(target);
      if (text.trim()) {
        showSmartTip(target, text, e.clientX, e.clientY);
        return;
      }
    }

    // Upgrade plain [title] inside HUD drawers & modals into instant smart tooltips
    const titled = raw.closest<HTMLElement>(
      '.archive-body [title], .bottom-drawer-body [title], #modalBox [title]'
    );
    if (titled) {
      const text = titled.getAttribute('title') || '';
      if (text.trim()) {
        titled.setAttribute('data-hud-tip', text);
        titled.removeAttribute('title');
        showSmartTip(titled, text, e.clientX, e.clientY);
      }
    }
  });

  document.addEventListener('pointermove', (e) => {
    if (!activeAnchor || !tipEl || !tipEl.classList.contains('show')) return;
    if (!document.body.contains(activeAnchor)) {
      hideSmartTip();
      return;
    }
    positionTip(tipEl, e.clientX, e.clientY);
  });

  document.addEventListener('pointerout', (e) => {
    if (!activeAnchor) return;
    const rel = e.relatedTarget as HTMLElement | null;
    if (!rel || !activeAnchor.contains(rel)) {
      const next =
        rel && typeof rel.closest === 'function'
          ? rel.closest<HTMLElement>('[data-hud-tip], [data-hud-tip-dyn], #pane-stats .trophy[data-tip]')
          : null;
      if (!next) hideSmartTip();
    }
  });

  document.addEventListener('pointerdown', () => hideSmartTip());
  window.addEventListener('blur', () => hideSmartTip());
}

function attachInfoDot(host: HTMLElement | null, tipText: string, dynKey?: string) {
  if (!host || (!tipText.trim() && !dynKey)) return;
  let dot = host.querySelector<HTMLElement>('.hud-info-dot');
  if (!dot) {
    dot = document.createElement('span');
    dot.className = 'hud-info-dot';
    dot.textContent = '?';
    host.appendChild(dot);
  }
  if (tipText.trim()) dot.setAttribute('data-hud-tip', tipText.trim());
  if (dynKey) dot.setAttribute('data-hud-tip-dyn', dynKey);
}

function cleanNormalShop(root: ParentNode) {
  const ns = root instanceof HTMLElement && root.id === 'normalShop' ? root : root.querySelector<HTMLElement>('#normalShop');
  if (!ns) return;

  const gate = ns.querySelector<HTMLElement>('#gateLine');
  if (gate) {
    const raw = gate.textContent?.trim() || '';
    if (raw.includes('领先') && !gate.dataset.cleaned) {
      gate.dataset.cleaned = '1';
      const minM = /最低维度\s*Lv\.(\d+)/.exec(raw);
      const leadM = /当前最大领先\s*(\d+)\s*级/.exec(raw);
      const minLv = minM ? minM[1] : '?';
      const lead = leadM ? leadM[1] : '0';
      gate.innerHTML = `<span>⚖️ 均衡门控 · 最低 <b>Lv.${minLv}</b> · 最大领先 <b>${lead}/5</b></span>`;
      attachInfoDot(gate, raw);
    }
  }

  ns.querySelectorAll<HTMLElement>('#shopList .card').forEach((card) => {
    const descEl = card.querySelector<HTMLElement>('.card-desc');
    if (descEl) {
      const fullHtml = descEl.innerHTML;
      const fullText = descEl.textContent?.trim() || '';
      if (card.id === 'card-autosell') {
        if (!card.dataset.cleaned) {
          card.dataset.cleaned = '1';
          card.setAttribute('data-hud-tip', fullText);
          descEl.textContent = '每 3 秒自动出售全部矿石';
        }
        const autoBtn = card.querySelector<HTMLElement>('#buy-autosell');
        if (autoBtn) {
          const bsub = autoBtn.querySelector<HTMLElement>('.bsub');
          const bamt = autoBtn.querySelector<HTMLElement>('.bamt');
          const subTxt = bsub?.textContent?.trim() || '';
          const bought = !!(window.state?.autoSellBought || subTxt.includes('开启中') || subTxt.includes('已关闭'));
          if (bought) {
            const isOn = !!(window.state?.autoSell || subTxt.includes('开启中'));
            if (bsub) bsub.textContent = isOn ? '已开启 · 关闭' : '已关闭 · 开启';
            if (bamt && bamt.textContent) bamt.textContent = '';
            autoBtn.classList.toggle('is-autosell-on', isOn);
          } else {
            autoBtn.classList.remove('is-autosell-on');
          }
        }
      } else if (fullText.includes(' · 当前')) {
        const splitIdx = fullHtml.indexOf(' · 当前');
        if (splitIdx > 0) {
          if (card.getAttribute('data-hud-tip') !== fullText) {
            card.setAttribute('data-hud-tip', fullText);
          }
          const cleaned = fullHtml.slice(splitIdx + 3).trim();
          if (descEl.innerHTML !== cleaned) {
            descEl.innerHTML = cleaned;
          }
        }
      } else if (fullText.length > 26 && !card.dataset.cleaned) {
        card.dataset.cleaned = '1';
        card.setAttribute('data-hud-tip', fullText);
      }
    }
    const preEl = card.querySelector<HTMLElement>('.prereq');
    if (preEl && preEl.textContent && preEl.textContent.length > 26) {
      const fullPre = preEl.textContent.trim();
      card.setAttribute('data-hud-tip', fullPre);
      if (fullPre.includes('信吗锁定')) preEl.textContent = '🎲 信吗预言锁定中';
      else if (fullPre.includes('均衡锁定')) preEl.textContent = '⚖️ 均衡门控锁定 · 需补齐最低维度';
      else if (fullPre.includes('将触发均衡锁定')) preEl.textContent = '⚖️ 即将触发均衡锁定';
    }
  });
}

function cleanSingularityShop(root: ParentNode) {
  const pane = root instanceof HTMLElement && root.id === 'pane-sing' ? root : root.querySelector<HTMLElement>('#pane-sing');
  if (!pane) return;

  const singShop = pane.querySelector<HTMLElement>('#singShop');
  if (singShop) {
    const singHead = singShop.querySelector<HTMLElement>('.sing-head');
    const ptsEl = singShop.querySelector<HTMLElement>('.sing-pts');
    if (singHead && !singHead.dataset.cleaned) {
      singHead.dataset.cleaned = '1';
      // Replace duplicate "✨ 奇点商店" title with clean resource header inside the drawer
      Array.from(singHead.childNodes).forEach((node) => {
        if (node.nodeType === 3 || (node instanceof HTMLElement && node.tagName === 'B')) {
          node.remove();
        }
      });
      const badge = document.createElement('span');
      badge.className = 'sing-head-kicker';
      badge.textContent = '奇点储备';
      singHead.prepend(badge);
    }

    const subs = Array.from(singShop.querySelectorAll<HTMLElement>(':scope > .sing-sub'));
    let restockSub: HTMLElement | null = null;
    for (const sub of subs) {
      if (sub.dataset.cleaned === '1') {
        if (sub.classList.contains('sing-restock-sub')) restockSub = sub;
        continue;
      }
      const txt = sub.textContent?.trim() || '';
      if (txt.includes('原始商店维度已自动升至满级')) {
        sub.style.display = 'none';
        sub.dataset.cleaned = '1';
      } else if (txt.includes('上一次转生') && txt.includes('累计折算')) {
        sub.style.display = 'none';
        sub.dataset.cleaned = '1';
        if (ptsEl) {
          ptsEl.setAttribute('data-hud-tip', txt);
          ptsEl.setAttribute('data-hud-tip-dyn', 'sing-points');
          attachInfoDot(ptsEl, txt, 'sing-points');
        }
      } else if (txt.includes('轮刷') && txt.includes('下次')) {
        sub.dataset.cleaned = '1';
        sub.classList.add('sing-restock-sub');
        restockSub = sub;
        const cdEl = sub.querySelector<HTMLElement>('#singRestockCd');
        const nextMatch = /下次\s*([^\s·]+)/.exec(txt);
        const nextClock = nextMatch ? nextMatch[1] : '--:--';
        const cdHtml = cdEl ? cdEl.outerHTML : '<b id="singRestockCd">--</b>';
        sub.innerHTML = `<span class="sing-restock-copy">下次轮刷 <b class="g">${nextClock}</b><span class="sing-sep">·</span>${cdHtml}</span>`;
        attachInfoDot(sub, txt, 'sing-restock');
      }
    }

    const actions = singShop.querySelector<HTMLElement>(':scope > .sing-actions');
    const rfBtn = singShop.querySelector<HTMLElement>('.sing-refresh-btn');
    if (rfBtn && !rfBtn.dataset.cleaned) {
      rfBtn.dataset.cleaned = '1';
      const rawLabel = (rfBtn.textContent || '').replace(/^🔄\s*/, '').trim();
      rfBtn.textContent = rawLabel.replace('立即刷新货架', '刷新货架');
    }
    if (restockSub && actions && !singShop.querySelector('.sing-restock-bar')) {
      const bar = document.createElement('div');
      bar.className = 'sing-restock-bar';
      restockSub.parentElement?.insertBefore(bar, restockSub);
      bar.appendChild(restockSub);
      bar.appendChild(actions);
    }

    // Condense active singularity buffs into clean vector-dot chips + live tooltips
    const buffsWrap = singShop.querySelector<HTMLElement>('.sing-buffs');
    if (buffsWrap) {
      const hasBuff = buffsWrap.querySelectorAll('.sing-buff').length > 0;
      buffsWrap.style.display = hasBuff ? '' : 'none';
    }
    singShop.querySelectorAll<HTMLElement>('.sing-buff').forEach((buff) => {
      if (buff.dataset.cleaned === '1') return;
      buff.dataset.cleaned = '1';
      const txt = buff.textContent?.trim() || '';
      if (!txt) return;
      buff.setAttribute('data-hud-tip', txt);

      if (txt.includes('灭霸')) {
        const val = buff.querySelector('b')?.textContent || '0';
        buff.innerHTML = `<i class="sing-dot purple"></i>灭霸 · 全局 +<b>${val}</b>`;
      } else if (txt.includes('络绎不绝')) {
        const running = txt.includes('运行中');
        buff.innerHTML = `<i class="sing-dot gold"></i>络绎不绝${running ? ' · 运行中' : ''}`;
      } else if (txt.includes('大国工匠')) {
        buff.innerHTML = `<i class="sing-dot info"></i>大国工匠就位`;
      } else if (txt.includes('火星四溅')) {
        const cd = buff.querySelector('#singMarsCd');
        const mult = /全局\+([^\s·]+)/.exec(txt)?.[1] || '';
        const cdHtml = cd ? cd.outerHTML : '';
        buff.setAttribute('data-hud-tip-dyn', 'sing-mars');
        buff.innerHTML = `<i class="sing-dot red"></i>火星 +${mult} · ${cdHtml}`;
      } else if (txt.includes('番茄炒蛋')) {
        const cd = buff.querySelector('#singTomatoCd');
        const cdHtml = cd ? cd.outerHTML : '';
        buff.setAttribute('data-hud-tip-dyn', 'sing-tomato');
        buff.innerHTML = `<i class="sing-dot tomato"></i>番茄保底 · ${cdHtml}`;
      } else if (txt.includes('时痕凝珀')) {
        const cd = buff.querySelector('#singNoGoldCd');
        const cdHtml = cd ? cd.outerHTML : '';
        buff.setAttribute('data-hud-tip-dyn', 'sing-nogold');
        buff.innerHTML = `<i class="sing-dot amber"></i>时痕凝珀 · ${cdHtml}`;
      }
    });

    const invGrid = singShop.querySelector<HTMLElement>(':scope > .sing-inv');
    if (invGrid && !singShop.querySelector('.sing-sec-inv')) {
      const label = document.createElement('div');
      label.className = 'sing-sec-label sing-sec-inv';
      label.textContent = '持有奇点物品';
      singShop.insertBefore(label, invGrid);
    }

    const firstStock = singShop.querySelector<HTMLElement>(':scope > .sing-stock, :scope > .sing-restock');
    if (firstStock && !singShop.querySelector('.sing-sec-stock')) {
      const label = document.createElement('div');
      label.className = 'sing-sec-label sing-sec-stock';
      label.textContent = '本轮奇点货架';
      singShop.insertBefore(label, firstStock);
    }

    singShop.querySelectorAll<HTMLElement>('.sing-stock').forEach((card) => {
      if (card.dataset.cleaned === '1') return;
      card.dataset.cleaned = '1';
      const desc = card.querySelector<HTMLElement>('.card-desc');
      if (desc) {
        const full = desc.textContent?.trim() || '';
        if (full) card.setAttribute('data-hud-tip', full);
      }
      const buyBtn = card.querySelector<HTMLElement>('.buy');
      if (buyBtn) {
        const txt = buyBtn.textContent || '';
        if (txt.includes('购买')) buyBtn.textContent = '购买';
        else if (txt.includes('不足')) buyBtn.textContent = '不足';
      }
    });
  }

  const tavern = pane.querySelector<HTMLElement>('#tavernShelf');
  if (tavern) {
    const head = tavern.querySelector<HTMLElement>('.tavern-head');

    tavern.querySelectorAll<HTMLElement>('.wild-muted').forEach((m) => {
      const txt = m.textContent?.trim() || '';
      if (txt) attachInfoDot(head, txt);
      m.remove();
    });

    tavern.querySelectorAll<HTMLElement>(':scope > .tavern-offer-sub').forEach((sub) => {
      if (sub.dataset.cleaned === '1') return;
      const txt = sub.textContent?.trim() || '';
      if (txt.includes('持有星酌邀约')) {
        sub.dataset.cleaned = '1';
        const num = sub.querySelector('b')?.outerHTML || '<b>0</b>';
        sub.innerHTML = `邀约 ${num}`;
        sub.classList.add('tavern-invite-pill');
        if (head && !head.querySelector('.tavern-invite-pill')) {
          head.appendChild(sub);
        }
      }
    });

    tavern.querySelectorAll<HTMLElement>('.tavern-offer').forEach((offer) => {
      if (offer.dataset.cleaned === '1') return;
      offer.dataset.cleaned = '1';
      const sub = offer.querySelector<HTMLElement>('.tavern-offer-sub');
      if (sub) {
        const full = sub.textContent?.trim() || '';
        if (full) {
          offer.setAttribute('data-hud-tip', full);
          if (full.includes('整批购买') || full.includes('已售罄')) {
            sub.textContent = full.includes('已售罄') ? '已售罄' : '整批邀约';
          } else {
            sub.textContent = '特惠奇物 · 悬停查看';
          }
        }
      }
    });
  }
}

function cleanAscendBoard(root: ParentNode) {
  const pane = root instanceof HTMLElement && root.id === 'pane-ascend' ? root : root.querySelector<HTMLElement>('#pane-ascend');
  if (!pane) return;

  const board = pane.querySelector<HTMLElement>('#spiritBoard');
  if (!board) return;

  const title = board.querySelector<HTMLElement>('.spirit-title');
  if (title && !title.dataset.cleaned) {
    title.dataset.cleaned = '1';
    const full = title.textContent?.trim() || '';
    const shortTitle = full.split('·')[0]?.trim() || '内在精神';
    title.textContent = shortTitle;
    if (full.length > shortTitle.length) {
      attachInfoDot(title, full);
    }
  }

  board.querySelectorAll<HTMLElement>('.spirit').forEach((card) => {
    if (card.dataset.spiritClean === '1') return;
    card.dataset.spiritClean = '1';
    const ic = card.querySelector<HTMLElement>('.sp-ic');
    if (ic && ic.textContent?.includes('❔')) {
      ic.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3 19 12 12 21 5 12"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>`;
    }
  });
}

function cleanBetAndCrew(root: ParentNode) {
  const betPane = root instanceof HTMLElement && root.id === 'betPane' ? root : root.querySelector<HTMLElement>('#betPane');
  if (betPane) {
    betPane.querySelectorAll<HTMLElement>('.bet-mood').forEach((mood) => {
      if (mood.dataset.cleaned === '1' || mood.classList.contains('bet-hist')) return;
      mood.dataset.cleaned = '1';
      const txt = mood.textContent?.trim() || '';
      if (txt.includes('连胜盾')) {
        // Remove stray "连胜盾就位" block per user request
        mood.remove();
        return;
      } else if (txt.includes('信吗锁定')) {
        const b = mood.querySelector('b')?.outerHTML || '';
        mood.classList.add('bet-mood-compact');
        mood.setAttribute('data-hud-tip', txt);
        mood.innerHTML = `<div class="bet-chip-row"><span class="bet-stat-pill lock">预言维度锁定</span><span class="bet-stat-sub">${b}</span><span class="hud-info-dot" data-hud-tip="${escapeHtml(txt)}">?</span></div>`;
      } else if (txt.includes('矿工心情')) {
        const bs = mood.querySelectorAll('b');
        mood.classList.add('bet-mood-compact');
        mood.setAttribute('data-hud-tip', txt);
        if (txt.includes('心情愉悦')) {
          const pctM = /\+(\d+%)/.exec(txt);
          const cntM = /连对\s*(\d+)/.exec(txt);
          mood.innerHTML = `
            <div class="bet-chip-row">
              <span class="bet-stat-pill good">心情愉悦</span>
              <span class="bet-stat-pill">连对 <b>${cntM?.[1] || bs[0]?.textContent || '0'}</b></span>
              <span class="bet-stat-pill good">提纯 +<b>${pctM?.[1] || '0%'}</b></span>
              <span class="hud-info-dot" data-hud-tip="${escapeHtml(txt)}">?</span>
            </div>`;
        } else if (txt.includes('暴怒')) {
          const pctM = /\+(\d+%)/.exec(txt);
          const cntM = /连错\s*(\d+)/.exec(txt);
          mood.innerHTML = `
            <div class="bet-chip-row">
              <span class="bet-stat-pill bad">矿工暴怒</span>
              <span class="bet-stat-pill">连错 <b>${cntM?.[1] || bs[0]?.textContent || '0'}</b></span>
              <span class="bet-stat-pill bad">挥镐 +<b>${pctM?.[1] || '0%'}</b></span>
              <span class="hud-info-dot" data-hud-tip="${escapeHtml(txt)}">?</span>
            </div>`;
        } else {
          const w = bs[0]?.textContent || '0';
          const l = bs[1]?.textContent || '0';
          mood.innerHTML = `
            <div class="bet-chip-row">
              <span class="bet-stat-pill">连对 <b>${w}</b></span>
              <span class="bet-stat-pill">连错 <b>${l}</b></span>
              <span class="bet-stat-sub">连对/错达标触发心情</span>
              <span class="hud-info-dot" data-hud-tip="${escapeHtml(txt)}">?</span>
            </div>`;
        }
      }
    });

    betPane.querySelectorAll<HTMLElement>('.betcard').forEach((card) => {
      if (card.dataset.cleaned === '1') return;
      card.dataset.cleaned = '1';
      const titleEl = card.querySelector<HTMLElement>('.bet-title');
      if (titleEl) {
        titleEl.textContent = (titleEl.textContent || '').replace(/^[🔮🎲🔥]\s*/, '');
      }

      const prophEl = card.querySelector<HTMLElement>('.bet-proph');
      if (prophEl && card.classList.contains('parlaycard') && prophEl.textContent?.includes('已转入奖池')) {
        const full = prophEl.textContent.trim();
        const b = prophEl.querySelector('b')?.outerHTML || '<b>0</b>';
        prophEl.innerHTML = `当前奖池 ${b} 金币 · 是否继续翻倍？`;
        attachInfoDot(titleEl, full);
      }

      card.querySelectorAll<HTMLElement>('.bet-odds').forEach((odds) => {
        const txt = odds.textContent?.trim() || '';
        if (txt.includes('每次爆装后，矿工都会对下一件装备')) {
          attachInfoDot(titleEl, txt);
          odds.textContent = '下一件装备掉落时自动生成预言';
        } else if (txt.includes('选"否"立即落袋收手')) {
          attachInfoDot(titleEl, txt);
          odds.remove();
        } else if (txt.includes('仅在金币奖励最终落袋时加成') || txt.includes('只在奖池落袋时结算')) {
          attachInfoDot(titleEl, txt);
          odds.remove();
        }
      });
    });

    // Inject 孤光套 Pass button inside active parlay prophecy card when streak >= 3
    const passStatus = getParlayPassStatus();
    const parlayCard = betPane.querySelector<HTMLElement>('.betcard.parlaycard');
    const parlayActions = parlayCard?.querySelector<HTMLElement>('.bet-actions');
    const existingPass = betPane.querySelector<HTMLButtonElement>('#btnGuguangPass');
    if (passStatus.available && parlayActions) {
      if (!existingPass) {
        const passBtn = document.createElement('button');
        passBtn.type = 'button';
        passBtn.id = 'btnGuguangPass';
        passBtn.className = 'bet-pass-btn';
        passBtn.textContent = `孤光 Pass (${passStatus.left}/${passStatus.total})`;
        passBtn.setAttribute('data-hud-tip', '孤光5件套效果：跳过当前不喜欢的预言且不中断连胜');
        passBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          useParlayPass();
        });
        parlayCard!.appendChild(passBtn);
      } else {
        const lbl = `孤光 Pass (${passStatus.left}/${passStatus.total})`;
        if (existingPass.textContent !== lbl) existingPass.textContent = lbl;
      }
    } else if (existingPass) {
      existingPass.remove();
    }

    // Bottom "信吗说明 + circular ?" footer (replaces stray 连胜盾 block)
    let helpFooter = betPane.querySelector<HTMLElement>('#betHelpFooter');
    if (!helpFooter) {
      helpFooter = document.createElement('div');
      helpFooter.id = 'betHelpFooter';
      helpFooter.className = 'bet-help-footer';
      helpFooter.innerHTML = `<span>信吗说明</span><span class="hud-info-dot" data-hud-tip="每次爆装前可预测下一件装备的属性（是/否）。连对提升矿石提纯价值，连错提升挥镐速度；持有连胜盾时赌错会自动返还注金并保留连胜。">?</span>`;
      betPane.appendChild(helpFooter);
    } else if (helpFooter !== betPane.lastElementChild) {
      betPane.appendChild(helpFooter);
    }
  }

  const crewHost =
    root instanceof HTMLElement && root.id === 'crewModuleHost'
      ? root
      : root.querySelector<HTMLElement>('#crewModuleHost');
  if (crewHost) {
    const crewCard = crewHost.querySelector<HTMLElement>('.crew');
    const crewHead = crewHost.querySelector<HTMLElement>('.crew-head');
    const line1 = crewHost.querySelector<HTMLElement>('.crew-line1');
    const line2 = crewHost.querySelector<HTMLElement>('.crew-line2');
    const crewList = crewHost.querySelector<HTMLElement>('#crewList');
    const crewActions = crewHost.querySelector<HTMLElement>('.crew-actions');
    const btnMergeAll = crewHost.querySelector<HTMLElement>('#btnMergeAll');
    const btnAutoCrew = document.getElementById('btnAutoCrew');
    const btnRecruit = crewHost.querySelector<HTMLElement>('#btnRecruit');
    const btnFill = crewHost.querySelector<HTMLElement>('#btnFill');
    const btnDelSel = crewHost.querySelector<HTMLElement>('#btnDelSel');

    // Move 自动填充 standalone into bottom drawer header beside close button!
    const drawerTitleRow = document.querySelector<HTMLElement>('#bottomDrawer .archive-head-title-row');
    const drawerCloseBtn = document.getElementById('bottomCloseBtn');
    if (btnAutoCrew && drawerTitleRow && drawerCloseBtn && btnAutoCrew.parentElement !== drawerTitleRow) {
      btnAutoCrew.classList.add('crew-head-auto-btn');
      drawerTitleRow.insertBefore(btnAutoCrew, drawerCloseBtn);
    }

    // Move 一键合成 into the unified 4-column .crew-actions row directly below #crewList
    if (crewActions) {
      crewActions.classList.add('is-four-col');
      if (btnMergeAll && btnMergeAll.parentElement !== crewActions) {
        if (btnDelSel) crewActions.insertBefore(btnMergeAll, btnDelSel);
        else crewActions.appendChild(btnMergeAll);
      }
      if (btnRecruit && btnFill && btnMergeAll && btnDelSel) {
        const wanted = [btnRecruit, btnFill, btnMergeAll, btnDelSel];
        wanted.forEach((btn) => {
          if (btn.parentElement !== crewActions) crewActions.appendChild(btn);
        });
      }
    }
    if (line2 && !line2.querySelector('button')) {
      line2.style.display = 'none';
    }

    // Strip duplicate "矿工团队" title inside already-titled drawer
    if (line1) {
      line1.style.display = 'none';
    }
    const hint = crewHost.querySelector<HTMLElement>('.crew-hint');
    if (hint) {
      hint.style.display = 'none';
    }

    // Build ONE clean unified formatted stat matrix at the TOP of .crew (borrowing #pane-equip .eq-stat-matrix style)
    if (crewCard && crewList) {
      let matrix = crewCard.querySelector<HTMLElement>('#crewUnifiedMatrix');
      if (!matrix) {
        matrix = document.createElement('div');
        matrix.id = 'crewUnifiedMatrix';
        matrix.className = 'eq-stat-matrix crew-stat-matrix';
        crewCard.insertBefore(matrix, crewList);
      }
      const st = (window as any).state;
      const dr = (window as any).derived;
      const fmtText = (window as any).fmtText || ((n: number) => String(Math.floor(n)));
      const fmtFn = (window as any).fmt || fmtText;
      if (st && dr) {
        const w = window as any;
        const mCount = Array.isArray(st.miners) ? st.miners.length : 0;
        const maxLv = Number(dr.maxMinerLv) || 1;
        const capLv = typeof w.minerLevelCap === 'function' ? Number(w.minerLevelCap()) || 15 : 15 + (Number(st.runPrestigeCount) || 0);
        const rawPower = Number(dr.minerPower ?? (typeof w.minerData === 'function' ? w.minerData()?.power : 1)) || 1;
        const powerStr = rawPower >= 1e8 ? fmtText(rawPower) : rawPower.toFixed(rawPower < 10 ? 2 : 1);
        const perHit = Number(dr.orePerHit) || 1;
        const critPct = ((Number(dr.rawCritChance ?? dr.critChance ?? 0.05)) * 100).toFixed(1);
        const critMult = Number(dr.critMult || 2).toFixed(1);
        const overMult = Number(dr.overCritMult || 1).toFixed(2);
        const speed = Number(dr.swingSpeed || 1).toFixed(2);
        const upgFactor = Number(w.UPG_MAXLV_FACTOR) || 1.7;
        const upgCap = Number(w.UPG_MAXLV_CAP) || 8;
        const maintVal = maxLv > 4 ? Math.pow(upgFactor, Math.min(Math.max(0, maxLv - 4), upgCap)) : 1;
        const maintStr = maintVal >= 1e4 ? fmtText(maintVal) : maintVal.toFixed(1);
        const tipHelp = `同等级矿工可点击或拖动合成；当前编制 ${mCount}/16 格。\n训练维护成本：最高矿工等级每超过 Lv.4 一级，所有升级成本 ×${upgFactor}（Lv.12 起封顶 ×${Math.pow(upgFactor, upgCap).toFixed(1)}）。`;

        const sig = `${mCount}|${maxLv}|${capLv}|${powerStr}|${fmtText(perHit)}|${critPct}|${critMult}|${overMult}|${speed}|${maintStr}`;
        if (matrix.dataset.sig !== sig) {
          matrix.dataset.sig = sig;
          matrix.innerHTML = `
            <div class="eq-sm-cell" data-hud-tip="团队编制人数 / 总格数"><span>编制</span><b>${mCount}/16</b></div>
            <div class="eq-sm-cell" data-hud-tip="矿工团队综合基础产出效率倍率"><span>产出效率</span><b class="g">×${powerStr}</b></div>
            <div class="eq-sm-cell" data-hud-tip="当前最高矿工等级 / 本轮等级上限"><span>等级/上限</span><b>${maxLv}/${capLv}</b></div>
            <div class="eq-sm-cell" data-hud-tip="单次挥镐基础矿石产量"><span>单镐产量</span><b class="g">${fmtText(perHit)}</b></div>
            <div class="eq-sm-cell" data-hud-tip="暴击率（超出100%按超额倍率计算）"><span>暴击率</span><b>${critPct}%</b></div>
            <div class="eq-sm-cell" data-hud-tip="暴击伤害倍率"><span>暴伤</span><b>×${critMult}</b></div>
            <div class="eq-sm-cell" data-hud-tip="超过100%暴击率后额外乘算的超额暴击倍率"><span>超额倍率</span><b>×${overMult}</b></div>
            <div class="eq-sm-cell" data-hud-tip="挥镐攻击速度倍率"><span>挥镐</span><b class="g">×${speed}</b></div>
            <div class="eq-sm-cell" data-hud-tip="最高矿工超过 Lv.4 后每级训练成本 ×${upgFactor}，Lv.12 封顶"><span>维护成本</span><b${maintVal > 1 ? ' class="w"' : ''}>×${maintStr}</b></div>
            <div class="eq-sm-cell is-help-cell" data-hud-tip="${escapeHtml(tipHelp)}"><span>说明</span><span class="hud-info-dot" data-hud-tip="${escapeHtml(tipHelp)}">?</span></div>
          `;
        }

        // Concise 4-column button labels so ZERO ellipsis truncation ever occurs
        const slots = Number(w.MINER_SLOTS) || 16;
        const need = Math.max(0, slots - mCount);
        const rl = typeof w.recruitLevel === 'function' ? Number(w.recruitLevel()) || 1 : Math.max(1, maxLv - 3);
        const rc = typeof w.recruitCost === 'function' ? Number(w.recruitCost()) || 0 : 0;
        const fillCost = need * rc;
        const writeCrewBtn = (btn: HTMLElement | null, key: string, title: string, sub: string) => {
          if (!btn || btn.dataset.crewFmtKey === key) return;
          btn.dataset.crewFmtKey = key;
          btn.innerHTML = `<span class="cb-t">${title}</span><span class="cb-s">${sub}</span>`;
        };
        if (btnRecruit) {
          const rSub = mCount >= slots ? '格子已满' : `Lv.${rl} · ${fmtFn(rc)}`;
          writeCrewBtn(btnRecruit, `r|${mCount}|${rl}|${fmtFn(rc)}`, '招募', rSub);
        }
        if (btnFill) {
          const fSub = need <= 0 ? '16格已满' : `+${need}格 · ${fmtFn(fillCost)}`;
          writeCrewBtn(btnFill, `f|${need}|${fmtFn(fillCost)}`, '填满', fSub);
        }
        if (btnMergeAll) {
          const mergeDisabled = (btnMergeAll as HTMLButtonElement).disabled;
          const mSub = mergeDisabled ? (maxLv <= 1 ? '需同级矿工' : `最高Lv.${maxLv}`) : `合成至Lv.${maxLv}`;
          writeCrewBtn(btnMergeAll, `m|${mergeDisabled ? 0 : 1}|${maxLv}`, '一键合成', mSub);
        }
        if (btnDelSel) {
          const delDisabled = (btnDelSel as HTMLButtonElement).disabled;
          const origSub = btnDelSel.querySelector('.cb-s, .bsub, small')?.textContent?.trim() || '';
          const lvMatch = /Lv\.(\d+)/.exec(btnDelSel.textContent || '');
          const dSub = delDisabled ? (mCount <= 1 ? '至少留1名' : '未选矿工') : lvMatch ? `Lv.${lvMatch[1]} · 返20%` : origSub.includes('返') ? '返20%投入' : '点击解散';
          writeCrewBtn(btnDelSel, `d|${delDisabled ? 0 : 1}|${lvMatch?.[1] || ''}|${mCount}`, '删除所选', dSub);
        }
      }
      if (crewHead) crewHead.style.display = 'none';
      const oldStats = crewCard.querySelector<HTMLElement>('#crewStats');
      if (oldStats) oldStats.style.display = 'none';
    }
  }
}

function cleanWildPanels(root: ParentNode) {
  const scopes = [
    '#wildProfile',
    '#wildCollectionsPane',
    '#wildConsumablesPane',
    '#wildBookPane',
    '#wildKit',
    '#wildControl',
    '#pane-wild-dex'
  ];
  scopes.forEach((sel) => {
    const panel =
      root instanceof HTMLElement && `#${root.id}` === sel
        ? root
        : root.querySelector<HTMLElement>(sel);
    if (!panel) return;

    // Strip redundant section title & emojis inside already-titled Archive/Bottom drawers
    const wildTitle = panel.querySelector<HTMLElement>(':scope > .wild-title');
    if (wildTitle && !wildTitle.dataset.cleaned) {
      wildTitle.dataset.cleaned = '1';
      if (panel.id === 'wildProfile') {
        const sub = wildTitle.querySelector<HTMLElement>('.wild-muted');
        if (sub) {
          Array.from(wildTitle.childNodes).forEach((node) => {
            if (node.nodeType === 3) node.remove();
          });
          const lvNote = sub.querySelector<HTMLElement>('.wild-level-note');
          const lvTip = lvNote?.textContent?.trim() || '等级=矿工团队最高等级';
          if (lvNote) lvNote.remove();
          attachInfoDot(sub, lvTip);
          wildTitle.classList.add('wild-profile-badge-line');
        } else {
          wildTitle.style.display = 'none';
        }
      }
    }

    if (panel.id === 'wildControl') {
      // Remove duplicate 探险日志 from bottom-left 整备 drawer (lives in bottom-right 矿野日志)
      const logCount = panel.querySelector<HTMLElement>('#wildLogCount');
      const logLabel = logCount?.closest<HTMLElement>('.wild-section-label');
      if (logLabel) logLabel.style.display = 'none';
      const logWrap = panel.querySelector<HTMLElement>('.wild-log-wrap');
      if (logWrap) logWrap.style.display = 'none';
      const logJump = panel.querySelector<HTMLElement>('#wildLogJump');
      if (logJump) logJump.style.display = 'none';
      const ctrlTitle = panel.querySelector<HTMLElement>(':scope > .wild-title');
      if (ctrlTitle) ctrlTitle.style.display = 'none';

      // Hide legacy popup trigger & replace with sleek inline route switcher directly in first-level drawer
      const setupRow = panel.querySelector<HTMLElement>('.wild-map-setup-row');
      if (setupRow) setupRow.style.display = 'none';
      const mapBtn = panel.querySelector<HTMLElement>('button[data-wcmd="map-settings"]');
      if (mapBtn) mapBtn.style.display = 'none';

      renderInlineWildRouteSwitcher(panel);
    }

    if (panel.id === 'pane-wild-dex') {
      formatJunkIndex(panel);
    }

    if (panel.id === 'wildCollectionsPane') {
      formatCollectionsPane(panel);
    }

    const bookHeading = panel.querySelector<HTMLElement>('.wild-book-heading');
    if (bookHeading) bookHeading.style.display = 'none';

    const kitBar = panel.querySelector<HTMLElement>('.wild-kit-bar');
    if (kitBar) {
      // Remove duplicate "矿野之笈" heading & legacy top-right collapse button
      kitBar.style.display = 'none';
    }
    const kitToggle = panel.querySelector<HTMLElement>('.wild-kit-toggle');
    if (kitToggle) kitToggle.style.display = 'none';
    const kitHeading = panel.querySelector<HTMLElement>('.wild-kit-heading');
    if (kitHeading) kitHeading.style.display = 'none';

    const crystalCount = panel.querySelector<HTMLElement>('.wild-crystal-count');
    if (crystalCount && !crystalCount.dataset.cleaned) {
      crystalCount.dataset.cleaned = '1';
      const ico = crystalCount.querySelector<HTMLElement>('.wild-crystal-icon');
      if (ico) {
        ico.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><polygon points="12 2 19 9 12 22 5 9"/></svg>`;
      }
    }

    const prayerBtn = panel.querySelector<HTMLElement>('button[data-wcmd="prayer"]');
    if (prayerBtn && !prayerBtn.dataset.cleaned) {
      prayerBtn.dataset.cleaned = '1';
      prayerBtn.textContent = (prayerBtn.textContent || '').replace(/^🙏\s*/, '');
    }

    // Upgrade delete button on consumables from plain "×" to crisp close SVG
    panel.querySelectorAll<HTMLElement>('.wild-item-delete').forEach((delBtn) => {
      if (delBtn.dataset.cleaned === '1') return;
      delBtn.dataset.cleaned = '1';
      delBtn.innerHTML = `<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>`;
    });

    // Strip redundant leading emojis from wild section labels inside dedicated tabs
    panel.querySelectorAll<HTMLElement>('.wild-section-label > span:first-child').forEach((lbl) => {
      if (lbl.dataset.cleaned === '1') return;
      lbl.dataset.cleaned = '1';
      lbl.textContent = (lbl.textContent || '').replace(/^[🧪🏠]\s*/, '');
    });

    const lvNote = panel.querySelector<HTMLElement>('.wild-level-note');
    if (lvNote && !lvNote.dataset.cleaned) {
      lvNote.dataset.cleaned = '1';
      const txt = lvNote.textContent?.trim() || '';
      lvNote.replaceWith(
        Object.assign(document.createElement('span'), {
          className: 'hud-info-dot',
          textContent: '?'
        })
      );
      const dot = panel.querySelector<HTMLElement>('.wild-title .hud-info-dot');
      if (dot && txt) dot.setAttribute('data-hud-tip', txt);
    }

    // Upgrade 山海杂记 dimension upgrade buttons into explicit rows with clear 晶粒 cost pill
    if (panel.id === 'wildBookPane') {
      panel.querySelectorAll<HTMLButtonElement>('.wild-book button[data-wcmd="book"]').forEach((btn) => {
        if (btn.dataset.bookFormatted === '1') return;
        const raw = (btn.textContent || '').replace(/\s+/g, ' ').trim();
        const m = /^(.+?)\s*Lv\.(\d+)\s*升至\s*\d+\s*级\s*·\s*(\d+)\s*晶粒/.exec(raw);
        if (!m) return;
        btn.dataset.bookFormatted = '1';
        btn.classList.add('wb-row-btn');
        btn.innerHTML = `
          <span class="wb-dim-info">
            <b class="wb-dim-name">${escapeHtml(m[1])}</b>
            <span class="wb-dim-lv">Lv.${m[2]}</span>
          </span>
          <span class="wb-up-pill">升级 · ${m[3]} 晶粒</span>
        `;
      });
    }

    // Condense wild encyclopedia prose headers — keep 杂物 info dot INSIDE its own pane (never beside the tab!)
    panel.querySelectorAll<HTMLElement>('.wild-ency-intro, .wild-dex-group-note').forEach((note) => {
      if (note.dataset.cleaned === '1') return;
      note.dataset.cleaned = '1';
      const txt = note.textContent?.trim() || '';
      if (txt) {
        const insideJunk = note.closest('.wild-junk-relics');
        const heading = insideJunk
          ? insideJunk.querySelector<HTMLElement>('.wild-ency-title')
          : panel.querySelector<HTMLElement>('.wild-ency-title');
        if (heading) {
          attachInfoDot(heading, txt);
        } else if (insideJunk) {
          const bar = document.createElement('div');
          bar.className = 'wild-junk-info-bar';
          bar.innerHTML = `<span>说明</span><span class="hud-info-dot" data-hud-tip="${escapeHtml(txt)}">?</span>`;
          insideJunk.prepend(bar);
        }
      }
      note.style.display = 'none';
    });

    panel.querySelectorAll<HTMLElement>('.wild-muted').forEach((m) => {
      if (m.dataset.cleaned === '1') return;
      const txt = m.textContent?.trim() || '';
      if (!txt) return;

      const shouldCollapse =
        txt.includes('六维研习是独立的永久成长记录') ||
        txt.includes('点击装备以选中') ||
        txt.includes('点击藏品选中') ||
        txt.includes('点击消耗品选中') ||
        txt.includes('先保留稀有度更高的物品') ||
        txt.includes('先按上方类别顺序保留') ||
        txt.includes('战斗后医疗包若将生命恢复') ||
        txt.includes('新常驻系列开放倒计时') ||
        txt.includes('使用星酌邀约招募当前矿工团队最高等级');

      if (shouldCollapse) {
        m.dataset.cleaned = '1';
        m.style.display = 'none';
        const anchor =
          (m.closest('.wild-return-setting')?.querySelector('.wild-section-label') as HTMLElement | null) ||
          (m.closest('.wild-priority')?.querySelector('.wild-priority-head') as HTMLElement | null) ||
          (m.closest('#wildCollectionsPane, #wildConsumablesPane')?.querySelector('.wild-section-label') as HTMLElement | null) ||
          (m.closest('.wild-book-card')?.querySelector('.wild-crystal-count') as HTMLElement | null) ||
          (m.previousElementSibling as HTMLElement | null) ||
          (panel.querySelector('.wild-section-label, .wild-title') as HTMLElement | null);
        attachInfoDot(anchor, txt);
      }
    });
  });
}

function escapeHtml(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatJunkIndex(dexPane: HTMLElement) {
  const relicsRoot = dexPane.querySelector<HTMLElement>('.wild-junk-relics');
  if (!relicsRoot) return;

  relicsRoot.querySelectorAll<HTMLElement>('.wild-ency-title').forEach((titleEl) => {
    if (titleEl.dataset.junkFormatted === '1') return;
    titleEl.dataset.junkFormatted = '1';

    const rawHtml = titleEl.innerHTML;
    const smalls = Array.from(titleEl.querySelectorAll<HTMLElement>('small'));
    const badge = titleEl.querySelector<HTMLElement>('.wild-map-badge');
    const leadNode = titleEl.childNodes[0];
    const leadText = leadNode?.textContent?.trim() || '';
    if (!leadText) return;

    const knownText = smalls[0]?.textContent?.trim() || '';
    const totalsText = smalls[1]?.textContent?.trim() || '';
    const mFound = /掉落\s*×(\d+)/.exec(totalsText);
    const mInv = /库存\s*(\d+)/.exec(totalsText);
    const mCons = /消耗\s*(\d+)/.exec(totalsText);

    if (mFound || mInv || mCons || knownText) {
      titleEl.innerHTML = `
        <span class="wj-sec-left">
          <b>${escapeHtml(leadText)}</b>
          ${badge ? badge.outerHTML : ''}
          ${knownText ? `<span class="wj-sec-prog">${escapeHtml(knownText)}</span>` : ''}
        </span>
        <span class="wj-sec-metrics">
          ${mFound ? `<span>掉 <b>${mFound[1]}</b></span>` : ''}
          ${mInv ? `<span>存 <b>${mInv[1]}</b></span>` : ''}
          ${mCons ? `<span>耗 <b>${mCons[1]}</b></span>` : ''}
        </span>
      `;
    } else {
      titleEl.innerHTML = rawHtml;
    }
  });

  relicsRoot.querySelectorAll<HTMLElement>('.wild-junk-tile:not(.unknown)').forEach((tile) => {
    if (tile.dataset.junkFormatted === '1') return;
    tile.dataset.junkFormatted = '1';
    const small = tile.querySelector<HTMLElement>('small');
    if (!small) return;
    const txt = small.textContent?.trim() || '';
    const m = /掉落\s*×(\d+)\s*·\s*库存\s*(\d+)\s*·\s*消耗\s*(\d+)/.exec(txt);
    if (m) {
      small.className = 'wj-tile-stats';
      small.innerHTML = `<span>掉 <b>${m[1]}</b></span><span>存 <b>${m[2]}</b></span><span>耗 <b>${m[3]}</b></span>`;
    }
  });

  // Ensure locked unknown junk tiles show a clean centered minimal '?'
  relicsRoot.querySelectorAll<HTMLElement>('.wild-junk-tile.unknown').forEach((tile) => {
    if (tile.dataset.junkUnknownClean === '1') return;
    tile.dataset.junkUnknownClean = '1';
    const rawIcon = tile.querySelector<HTMLElement>('.wild-item-icon, .wj-q, b, span');
    tile.innerHTML = `<span class="wj-unknown-q" aria-label="未解锁">?</span>`;
    if (rawIcon && rawIcon.textContent?.includes('未知')) {
      tile.setAttribute('data-hud-tip', '尚未发现的杂物');
    }
  });
}

function formatCollectionsPane(pane: HTMLElement) {
  // Fix heading hierarchy: "陈列品" bigger than "总共x件藏品，上架陈列x件"
  const secLabel = pane.querySelector<HTMLElement>(':scope > .wild-section-label');
  if (secLabel && !secLabel.dataset.colHeadingFixed) {
    secLabel.dataset.colHeadingFixed = '1';
    secLabel.classList.add('wc-heading-row');
    const spans = secLabel.querySelectorAll<HTMLElement>(':scope > span');
    if (spans[0]) {
      spans[0].classList.add('wc-heading-title');
      spans[0].textContent = (spans[0].textContent || '').replace(/^🏠\s*/, '').trim();
    }
    if (spans[1]) {
      spans[1].classList.add('wc-heading-sub');
    }
  }

  // Upgrade display slots into single-column vertical list (icon left, name + effect/desc right, empty dashed)
  pane.querySelectorAll<HTMLElement>('.wild-display .wild-display-slot').forEach((slot) => {
    if (slot.dataset.colSlotUpgraded === '1') return;
    slot.dataset.colSlotUpgraded = '1';

    const rawTip = (slot.getAttribute('data-wild-tip') || '').replace(/&#10;/g, '\n');
    const nameEl = slot.querySelector<HTMLElement>('b');
    const rarityEl = slot.querySelector<HTMLElement>('small');
    const iconEl = slot.querySelector<HTMLElement>('.wild-item-icon');
    const itemName = (nameEl?.textContent || '').trim();
    const rarityTxt = (rarityEl?.textContent || '').trim();
    const isEmpty = rarityTxt === '空' || /^陈列位\s*\d+$/.test(itemName);

    slot.classList.add('wc-slot-row');
    slot.classList.toggle('is-empty', isEmpty);

    if (isEmpty) {
      slot.innerHTML = `
        <span class="wc-slot-ico is-empty">${getCollectionEmptySlotSvg()}</span>
        <span class="wc-slot-body">
          <b class="wc-slot-name is-empty">${escapeHtml(itemName || '空陈列位')}</b>
          <span class="wc-slot-desc is-empty">点击下方藏品装入此陈列位</span>
        </span>
        <span class="wc-slot-badge is-empty">空</span>
      `;
    } else {
      const rarityClass = rarityEl?.className || '';
      const rawRarityKey = rarityClass.replace(/^r-/, '').trim();
      const svg = iconEl?.querySelector('.item-pixel')?.outerHTML || getCollectionSvgByName(itemName, rawRarityKey);
      // Extract meaningful effect line(s) from tip
      const lines = rawTip
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .filter((l) => !l.includes(itemName) && !l.startsWith('稀有度') && !l.startsWith('来自'));
      const descText = lines.slice(0, 2).join(' · ') || '已上架陈列，正在生效';
      slot.innerHTML = `
        <span class="wc-slot-ico ${escapeHtml(rarityClass)}">${svg}</span>
        <span class="wc-slot-body">
          <b class="wc-slot-name ${escapeHtml(rarityClass)}">${escapeHtml(itemName)}</b>
          <span class="wc-slot-desc">${escapeHtml(descText)}</span>
        </span>
        <span class="wc-slot-badge ${escapeHtml(rarityClass)}">${escapeHtml(rarityTxt)}</span>
      `;
    }
    // Preserve iconEl reference fallback safety (unused after rewrite)
    void iconEl;
  });

  // Upgrade inventory collection cards with bespoke crisp SVG icons
  pane.querySelectorAll<HTMLElement>('.wild-grid .wild-item').forEach((card) => {
    if (card.dataset.colCardUpgraded === '1') return;
    card.dataset.colCardUpgraded = '1';
    const nameEl = card.querySelector<HTMLElement>('b');
    const iconEl = card.querySelector<HTMLElement>('.wild-item-icon');
    const rarityEl = card.querySelector<HTMLElement>('small');
    const itemName = (nameEl?.textContent || '').trim();
    const rarityClass = rarityEl?.className || '';
    const rarityKey = rarityClass.replace(/^r-/, '').trim();
    if (iconEl && itemName) {
      iconEl.classList.add('wc-card-svg');
      if (!iconEl.querySelector('.item-pixel')) iconEl.innerHTML = getCollectionSvgByName(itemName, rarityKey);
    }
  });
}

function renderInlineWildRouteSwitcher(panel: HTMLElement) {
  const wGlobal = window as any;
  const w = wGlobal.wildState?.();
  if (!w) return;
  const existing = panel.querySelector<HTMLElement>('#inlineWildRouteBox');
  if (w.trip) {
    if (existing) existing.remove();
    return;
  }

  const maps: Record<string, any> = wGlobal.WILD_MAPS || {};
  const seriesMeta: Record<string, any> = wGlobal.WILD_SERIES_META || {};
  const diffs: Record<string, any> = wGlobal.WILD_DIFF || {};
  const rNames: Record<string, string> = wGlobal.WILD_RNAME || {};
  const labels: Record<string, string> = wGlobal.WILD_LABEL || {};
  const allIds = Object.keys(maps);
  if (!allIds.length) return;

  const isActive = (s: string) => (typeof wGlobal.wildSeriesActive === 'function' ? !!wGlobal.wildSeriesActive(s) : true);
  const isUpcoming = (s: string) => (typeof wGlobal.wildSeriesUpcoming === 'function' ? !!wGlobal.wildSeriesUpcoming(s) : false);
  const isLimited = (s: string) => (typeof wGlobal.wildSeriesIsLimited === 'function' ? !!wGlobal.wildSeriesIsLimited(s) : false);
  const openLeft = (s: string) => (typeof wGlobal.wildSeriesOpenLeft === 'function' ? Number(wGlobal.wildSeriesOpenLeft(s)) || 0 : 0);
  const fmtDur = (sec: number) => (typeof wGlobal.fmtDur === 'function' ? String(wGlobal.fmtDur(sec)) : `${Math.ceil(sec)}秒`);

  const seriesKeys: string[] = [];
  allIds.forEach((id) => {
    const s = maps[id]?.series;
    if (!s || s === 'tower') return;
    if ((isActive(s) || isUpcoming(s)) && !seriesKeys.includes(s)) seriesKeys.push(s);
  });

  let curMap = maps[w.selectedMap] || maps.sunny || maps[allIds[0]];
  if (!curMap || !isActive(curMap.series)) {
    curMap = maps.sunny || maps[allIds.find((id) => maps[id]?.series !== 'tower' && isActive(maps[id]?.series)) || allIds[0]];
  }
  const curSeries = curMap.series || 'sea';
  const curDiff = w.selectedDiff || curMap.diff || 'hike';
  const cfg = diffs[curDiff] || { name: curDiff, level: 1, cap: 'normal' };

  const sig = `${curMap.id || w.selectedMap}|${curSeries}|${curDiff}|${seriesKeys.join(',')}|${w.explorer?.level || 0}`;
  let box = existing;
  if (!box) {
    box = document.createElement('div');
    box.id = 'inlineWildRouteBox';
    box.className = 'inline-route-box';
    panel.prepend(box);
  }
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;

  const effEntries = Object.keys(curMap.effects || {}).map((k) => {
    const v = Number(curMap.effects[k] || 0);
    const tone = v > 0 ? 'pos' : v < 0 ? 'neg' : '';
    return `<span class="ir-chip ${tone}">${escapeHtml(labels[k] || k)} ${v > 0 ? '+' : ''}${v}</span>`;
  });
  if (curMap.step && curMap.step !== 1) effEntries.push(`<span class="ir-chip">步长 ×${curMap.step}</span>`);
  if (curMap.bad && curMap.bad !== 1) effEntries.push(`<span class="ir-chip neg">负面 ×${curMap.bad}</span>`);
  if (curMap.bothAtk && curMap.bothAtk !== 1) effEntries.push(`<span class="ir-chip">双攻 ×${curMap.bothAtk}</span>`);
  if (curMap.healWeight && curMap.healWeight !== 1) effEntries.push(`<span class="ir-chip">回复 ×${curMap.healWeight}</span>`);

  const permKeys = seriesKeys.filter((k) => !isLimited(k));
  const limKeys = seriesKeys.filter((k) => isLimited(k));

  const renderSeriesBtn = (k: string) => {
    const meta = seriesMeta[k] || {};
    const firstId = allIds.find((id) => maps[id]?.series === k);
    const name = meta.shortName || meta.name || maps[firstId || '']?.seriesName || k;
    const icon = meta.icon || maps[firstId || '']?.icon || '🧭';
    const up = isUpcoming(k);
    const lim = isLimited(k);
    const active = k === curSeries;
    const sub = up ? `未开 · ${fmtDur(openLeft(k) / 1000)}` : lim ? '限时' : '常驻';
    return `<button type="button" class="ir-series-btn${active ? ' active' : ''}${lim ? ' is-limited' : ''}" data-ir-series="${escapeHtml(k)}"${up ? ' disabled' : ''} data-hud-tip="${escapeHtml(up ? `${meta.name || name}将于 ${meta.openLabel || ''} 开放` : meta.name || name)}">
      <span class="ir-s-name">${icon} ${escapeHtml(name)}</span>
      <span class="ir-s-tag">${escapeHtml(sub)}</span>
    </button>`;
  };

  const diffBtns = Object.keys(diffs)
    .map((d) => {
      const valid = allIds.some((id) => maps[id]?.series === curSeries && maps[id]?.diff === d);
      const sel = d === curDiff;
      const meta = diffs[d];
      return `<button type="button" class="ir-diff-btn${sel ? ' active' : ''}" data-ir-diff="${escapeHtml(d)}"${valid ? '' : ' disabled'}>
        <b>${escapeHtml(meta.name)}</b>
        <small>Lv.${meta.level}+ · ${escapeHtml(rNames[meta.cap] || meta.cap)}</small>
      </button>`;
    })
    .join('');

  box.innerHTML = `
    <div class="ir-section">
      <div class="ir-sec-label">选择路线系列</div>
      <div class="ir-series-grid">${[...permKeys, ...limKeys].map(renderSeriesBtn).join('')}</div>
    </div>
    <div class="ir-section">
      <div class="ir-sec-label">选择探险难度</div>
      <div class="ir-diff-grid">${diffBtns}</div>
    </div>
    <div class="ir-preview-card">
      <div class="ir-prev-head">
        <span class="ir-prev-icon">${curMap.icon || '🗺️'}</span>
        <div class="ir-prev-copy">
          <b>${escapeHtml(curMap.name || '')} · ${escapeHtml(cfg.name || '')}</b>
          <small>建议 Lv.${cfg.level}+ · 最高掉落 ${escapeHtml(rNames[cfg.cap] || cfg.cap)}${isLimited(curSeries) ? ' · 限时活动' : ''}</small>
        </div>
        ${curMap.terrain ? `<span class="hud-info-dot" data-hud-tip="场地效果：${escapeHtml(curMap.terrain)}">?</span>` : ''}
      </div>
      ${curMap.terrain ? `<div class="ir-prev-terrain">${escapeHtml(curMap.terrain)}</div>` : ''}
      ${effEntries.length ? `<div class="ir-eff-row">${effEntries.join('')}</div>` : ''}
    </div>
  `;

  if (!box.dataset.bound) {
    box.dataset.bound = '1';
    box.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      const sBtn = t.closest<HTMLElement>('[data-ir-series]');
      if (sBtn && !sBtn.hasAttribute('disabled') && sBtn.dataset.irSeries) {
        wGlobal.wildSelectSeries?.(sBtn.dataset.irSeries);
        box!.dataset.sig = '';
        renderInlineWildRouteSwitcher(panel);
        return;
      }
      const dBtn = t.closest<HTMLElement>('[data-ir-diff]');
      if (dBtn && !dBtn.hasAttribute('disabled') && dBtn.dataset.irDiff) {
        wGlobal.wildSelectDifficulty?.(dBtn.dataset.irDiff);
        box!.dataset.sig = '';
        renderInlineWildRouteSwitcher(panel);
      }
    });
  }
}

function convertStatsTrophyTips(root: ParentNode) {
  root.querySelectorAll<HTMLElement>('#pane-stats .trophy').forEach((el) => {
    const tip = el.getAttribute('data-tip') || el.getAttribute('data-hud-tip');
    if (tip) {
      el.setAttribute('data-hud-tip', tip.replace(/&#10;/g, '\n'));
    }
    const tierMatch = /\bt([1-4])\b/.exec(el.className);
    const tier = (tierMatch ? Number(tierMatch[1]) : 1) as 1 | 2 | 3 | 4;
    const got = el.classList.contains('got');
    const wantKey = `${tier}|${got ? 1 : 0}`;
    if (el.dataset.trophy3d !== wantKey) {
      el.dataset.trophy3d = wantKey;
      const oldSvg = el.querySelector('svg');
      if (oldSvg) {
        const tmp = document.createElement('div');
        tmp.innerHTML = render3DTrophySvg(tier, got);
        const nextSvg = tmp.firstElementChild;
        if (nextSvg) oldSvg.replaceWith(nextSvg);
      }
    }
  });
}

function formatMapSettingsModal(modalBox: HTMLElement) {
  const root = modalBox.querySelector<HTMLElement>('.wild-map-settings');
  if (!root) return;

  // Keep Route Selector as a tidy non-fullscreen dialog instead of full-width .wide modal
  modalBox.classList.remove('wide');
  modalBox.classList.add('is-compact-route');

  root.querySelectorAll<HTMLElement>('.wild-xmas-banner').forEach((banner) => {
    if (banner.dataset.formatted === '1') return;
    banner.dataset.formatted = '1';
    const full = banner.textContent?.trim() || '';
    banner.setAttribute('data-hud-tip', full);
    if (full.includes('凛冬礼境')) {
      const rem = /还剩\s*([^）)]+)/.exec(full)?.[1] || '';
      banner.setAttribute('data-hud-tip-dyn', 'xmas-banner');
      banner.innerHTML = `<span class="wms-banner-short">🎄 凛冬礼境限时开放中 · 剩 <b>${escapeHtml(rem)}</b></span>`;
      attachInfoDot(banner, full, 'xmas-banner');
    } else if (full.includes('定时开放预告')) {
      banner.innerHTML = `<span class="wms-banner-short">⏳ 新常驻系列定时开放预告</span>`;
      attachInfoDot(banner, full);
    }
  });

  const preview = root.querySelector<HTMLElement>('.wild-setting-map-preview');
  if (preview && !preview.dataset.formatted) {
    preview.dataset.formatted = '1';
    const lines = (preview.textContent || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (lines.length) {
      const tagLine = lines[0]?.startsWith('[') ? lines.shift()! : '';
      const mapTitle = lines.shift() || '';
      const isLim = tagLine.includes('限时');

      const kvRows: Array<{ label: string; value: string; chips?: string[] }> = [];
      for (const ln of lines) {
        const idx = ln.indexOf('：');
        if (idx > 0) {
          const k = ln.slice(0, idx).trim();
          const v = ln.slice(idx + 1).trim();
          if (k === '属性影响') {
            kvRows.push({ label: k, value: v, chips: v.split(' · ').filter(Boolean) });
          } else {
            kvRows.push({ label: k, value: v });
          }
        } else {
          kvRows.push({ label: '说明', value: ln });
        }
      }

      preview.innerHTML = `
        <div class="wms-preview-head">
          <b class="wms-preview-name">${escapeHtml(mapTitle)}</b>
          ${tagLine ? `<span class="wms-preview-tag${isLim ? ' lim' : ''}">${escapeHtml(tagLine.replace(/^\[|\]$/g, ''))}</span>` : ''}
        </div>
        <div class="wms-preview-grid">
          ${kvRows
            .map((row) => {
              if (row.chips?.length) {
                const chipHtml = row.chips
                  .map((c) => {
                    const tone = /\s-\d/.test(c) ? 'neg' : /\s\+\d/.test(c) ? 'pos' : '';
                    return `<span class="wms-eff-chip ${tone}">${escapeHtml(c)}</span>`;
                  })
                  .join('');
                return `<div class="wms-preview-row full"><span>${escapeHtml(row.label)}</span><div class="wms-eff-list">${chipHtml}</div></div>`;
              }
              return `<div class="wms-preview-row"><span>${escapeHtml(row.label)}</span><b>${escapeHtml(row.value)}</b></div>`;
            })
            .join('')}
        </div>
      `;
    }
  }

  const towerMeta = root.querySelector<HTMLElement>('.wild-setting-tower-meta');
  if (towerMeta && !towerMeta.dataset.formatted) {
    towerMeta.dataset.formatted = '1';
    const rawHtml = towerMeta.innerHTML;
    const parts = rawHtml
      .split(/<br\s*\/?>/i)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length) {
      const recordLine = parts.shift() || '';
      const statusIdx = parts.findIndex((p) => p.startsWith('状态：'));
      const statusLine = statusIdx >= 0 ? parts.splice(statusIdx, 1)[0] : '';

      const recItems = recordLine
        .split(/\s*·\s*/)
        .map((chunk) => chunk.replace(/<[^>]+>/g, '').trim())
        .filter(Boolean);

      towerMeta.innerHTML = `
        <div class="wms-tower-records">
          ${recItems
            .map((item) => {
              const seg = item.split('：');
              return `<div class="wms-tower-rec"><span>${escapeHtml(seg[0] || '')}</span><b>${escapeHtml(seg[1] || '')}</b></div>`;
            })
            .join('')}
        </div>
        <ul class="wms-tower-rules">
          ${parts.map((p) => `<li>${p}</li>`).join('')}
        </ul>
        ${statusLine ? `<div class="wms-tower-status">${statusLine}</div>` : ''}
      `;
    }
  }
}

function formatAmberAndTowerModals(modalBox: HTMLElement) {
  const body = modalBox.querySelector<HTMLElement>('#modalBody, .m-body');
  if (!body) return;

  // Format momentAmberOpenEarn two-paragraph preview
  const earnPreview = body.querySelector<HTMLElement>('.amber-preview:not(#amberUsePreview)');
  if (earnPreview && !earnPreview.dataset.formatted && earnPreview.innerHTML.includes('野径重塔') && earnPreview.innerHTML.includes('灵光乍现')) {
    earnPreview.dataset.formatted = '1';
    const sections = earnPreview.innerHTML
      .split(/<br\s*\/?>\s*<br\s*\/?>/i)
      .map((s) => s.trim())
      .filter(Boolean);
    earnPreview.classList.add('amber-earn-list');
    earnPreview.innerHTML = sections
      .map((sec) => {
        const clean = sec.replace(/^[🗼💡]\s*/, '');
        const lines = clean.split(/<br\s*\/?>/i);
        const head = lines.shift() || '';
        return `<div class="amber-earn-item"><div class="amber-earn-head">${head}</div><div class="amber-earn-desc">${lines.join('<br>')}</div></div>`;
      })
      .join('');
  }

  // Format wildTowerConfirmStart wall of text into structured paragraphs
  const towerSub = body.querySelector<HTMLElement>('.wild-tower-sub');
  if (towerSub && !towerSub.dataset.formatted) {
    towerSub.dataset.formatted = '1';
    const paras = towerSub.innerHTML
      .split(/<br\s*\/?>\s*<br\s*\/?>/i)
      .map((s) => s.trim())
      .filter(Boolean);
    towerSub.innerHTML = paras.map((p) => `<p class="wms-tower-para">${p}</p>`).join('');
  }
}

function cleanLeaderboardModal(modalBox: HTMLElement) {
  const lbList = modalBox.querySelector<HTMLElement>('#lbList');
  if (!lbList) return;

  const meta = modalBox.querySelector<HTMLElement>('.lb-meta');
  modalBox.querySelectorAll<HTMLElement>('.m-body > div, #modalBody > div').forEach((div) => {
    if (div.id === 'lbTabs' || div.id === 'lbList' || div.classList.contains('lb-meta')) return;
    const txt = div.textContent?.trim() || '';
    if (txt.includes('生涯累计金币') && txt.includes('野径重塔')) {
      div.style.display = 'none';
      attachInfoDot(meta, txt.replace(/\s+/g, ' '));
    }
  });

  const fmt = (window as any).fmt as ((n: number) => string) | undefined;
  lbList.querySelectorAll<HTMLElement>('.lb-row .lb-val').forEach((valEl) => {
    if (valEl.dataset.lbFormatted === '1') return;
    valEl.dataset.lbFormatted = '1';
    const raw = (valEl.textContent || '').trim();
    if (/^\d{5,}$/.test(raw) && fmt) {
      valEl.innerHTML = fmt(Number(raw));
    }
  });
}

export function enhanceSingPickerModal(modalBox: HTMLElement) {
  const smeltGrid = modalBox.querySelector<HTMLElement>('.smelt-grid');
  if (!smeltGrid) {
    modalBox.classList.remove('has-sing-picker');
    return;
  }
  modalBox.classList.add('has-sing-picker');
  smeltGrid.classList.add('sing-picker-grid');
  smeltGrid.querySelectorAll('.sp-ico').forEach((ico) => ico.remove());
}

function enhanceSavePickerModal() {
  const svcBox = document.querySelector<HTMLElement>('.svc-box');
  if (!svcBox) return;
  const opts = Array.from(svcBox.querySelectorAll<HTMLElement>('.svc-opt'));
  if (!opts.length) return;

  let blockedReasons: string[] = [];
  let hasUsable = false;
  opts.forEach((opt) => {
    const isOff = opt.classList.contains('off');
    const nameRow = opt.querySelector<HTMLElement>('.svc-name');
    if (isOff) {
      if (nameRow && !nameRow.querySelector('.svc-off-badge')) {
        const b = document.createElement('span');
        b.className = 'svc-off-badge';
        b.textContent = '不可载入';
        nameRow.appendChild(b);
      }
      const why = opt.querySelector('.svc-why')?.textContent?.trim() || opt.querySelector('.svc-meta')?.textContent?.trim() || '';
      if (why) blockedReasons.push(why);
    } else {
      hasUsable = true;
    }
  });

  const actions = svcBox.querySelector<HTMLElement>('.svc-actions');
  const existingNote = svcBox.querySelector<HTMLElement>('.svc-block-summary');
  if (!hasUsable && blockedReasons.length && actions) {
    if (!existingNote) {
      const note = document.createElement('div');
      note.className = 'svc-block-summary';
      note.textContent = `当前暂无可直接载入的存档：${blockedReasons[0].replace(/^⚠️\s*/, '')}`;
      actions.before(note);
    }
    const loadBtn = svcBox.querySelector<HTMLButtonElement>('#svcLoadBtn');
    if (loadBtn && loadBtn.disabled) {
      loadBtn.textContent = '无法载入 · 请查看上方原因';
    }
  } else if (existingNote) {
    existingNote.remove();
  }
}

export function enhancePanelCopy(root: ParentNode | null) {
  if (!root || !('querySelector' in root)) return;
  cleanNormalShop(root);
  cleanSingularityShop(root);
  cleanAscendBoard(root);
  cleanBetAndCrew(root);
  cleanWildPanels(root);
  convertStatsTrophyTips(root);
  enhanceSavePickerModal();

  const modalBox = document.getElementById('modalBox');
  if (modalBox && (root === document || root === modalBox || (root as HTMLElement).id === 'overlay')) {
    cleanLeaderboardModal(modalBox);
    formatMapSettingsModal(modalBox);
    formatAmberAndTowerModals(modalBox);
    enhanceSingPickerModal(modalBox);
  }
}
