import { GAME_SVGS, inferEquipKeyFromName, type GameIconKey } from './gameIcons';

interface EquipLike {
  id: number | string;
  name: string;
  type: string;
  rarity: string;
  rank?: number;
  value?: number;
  statText?: string;
  score?: number;
  locked?: boolean;
  set?: string;
  group?: string;
  word?: string;
}

declare global {
  interface Window {
    selBagId?: number | string | null;
    selSlot?: string | null;
    equipBonus?: () => Record<string, number>;
    perfectSevenInfo?: () => { word: string; set: string; count: number; rankSum: number } | null;
    setGroupOf?: (a: any) => string;
    setLabelOf?: (a: any) => string;
    setEffectText?: (a: any) => string;
    uniqueEquippedCount?: () => number;
    equipFromBag?: (i: number, auto?: boolean) => void;
    unequipToBag?: (slot: string, auto?: boolean) => void;
    toggleBagLock?: (i: number) => void;
    toggleSlotLock?: (slot: string) => void;
    dissolveGold?: (it: any, silent?: boolean) => number;
    itemWord?: (it: any) => string;
    fmtPct?: (n: number) => string;
  }
}

type TipTarget =
  | { source: 'slot'; slotKey: string; wild: boolean }
  | { source: 'bag'; bagIndex: number; itemId: number | string; wild: boolean };

let floatTipEl: HTMLElement | null = null;
let floatTipActiveKey = '';
let floatTipBound = false;
let activeHoverCard: HTMLElement | null = null;

function escapeHtml(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getShortEquipName(name: string): string {
  const cleaned = String(name || '').replace(/^\[[^\]]+\]\s*/, '').trim();
  return cleaned || name || '装备';
}

function getPrefixTag(it: EquipLike): string {
  if (it.word) return String(it.word);
  const m = /^\[([^\]]+)\]/.exec(String(it.name || ''));
  if (m) return m[1];
  if (window.itemWord) {
    const w = window.itemWord(it);
    if (w) return String(w);
  }
  return '';
}

function getFullGearTitle(it: EquipLike): string {
  const prefix = getPrefixTag(it);
  const base = getShortEquipName(it.name);
  return prefix ? `[${prefix}] ${base}` : base;
}

function getActiveSetProgress(it: EquipLike, wild: boolean): { groupName: string; count: number; effectLabel: string } | null {
  const sets = window.PREFIX_SETS;
  const equipSource = wild ? window.wildGear?.() : window.state?.equip;
  if (!sets || !equipSource) return null;
  const groupKey = String(it.group || it.set || '');
  const def = sets[groupKey];
  if (!def) return null;
  let count = 0;
  for (const k of Object.keys(equipSource)) {
    const eq = equipSource[k];
    if (eq && (eq.group || eq.set) === groupKey) count++;
  }
  return {
    groupName: `${def.name}套`,
    count,
    effectLabel: def.label || ''
  };
}

function formatSummaryPanel(equipPane: HTMLElement) {
  const summaryEl = equipPane.querySelector<HTMLElement>('#equipSummary');
  const st = window.state;
  const dr = window.derived;
  if (!summaryEl || !st || !dr || !window.equipBonus) return;

  const sig = `${dr.critAvg?.toFixed(2)}_${dr.critMult?.toFixed(1)}_${dr.luck}_${st.won ? 1 : 0}_${Object.values(
    st.equip || {}
  )
    .map((x: any) => (x ? `${x.id}:${x.rank || 1}` : 0))
    .join(',')}`;

  if (summaryEl.dataset.enhancedSig === sig && summaryEl.querySelector('.eq-stat-matrix')) {
    return;
  }

  const b = window.equipBonus();
  const sb = dr.setB || { yield: 1, speed: 1, value: 1, gold: 1, luck: 0, critMult: 1 };
  const spd = (1 + (b.speed || 0) / 100) * (sb.speed || 1);
  const yld = (1 + (b.yield || 0) / 100) * (sb.yield || 1);
  const val = (1 + (b.value || 0) / 100) * (sb.value || 1);
  const gld = (1 + (b.gold || 0) / 100) * (sb.gold || 1);
  const compMult = spd * yld * val * gld * (dr.critAvg || 1);
  const fmt = window.fmt || ((n: number) => String(Math.floor(n)));
  const fmtPct = window.fmtPct || ((n: number) => `${n.toFixed(1)}%`);

  const sets: any[] = dr.sets || [];
  const p7 = window.perfectSevenInfo?.() || null;
  const setsDef: Record<string, { name?: string; label?: string; words?: string[] }> = window.PREFIX_SETS || {};
  const rarities = window.RARITIES || {};

  let setBadgesHtml = '';
  if (sets.length) {
    setBadgesHtml = sets
      .map((s) => {
        const sg = window.setGroupOf ? window.setGroupOf(s) : s.group || s.set;
        const pDef = setsDef[sg];
        const isP7 = !!(p7 && s.count >= 7 && s.word === p7.word);
        const tierObj = rarities[s.tier] || { name: s.tier };
        const label = window.setLabelOf ? window.setLabelOf(s) : pDef?.name || sg;
        const eff = window.setEffectText ? window.setEffectText(s) : '';
        const title = pDef?.words ? `${pDef.words.join(' / ')} 均属于${pDef.name || ''}套装` : '';
        return `<span class="setbadge${s.count >= 6 ? ' six' : ''}${s.tier === 'unique' ? ' bd-unique' : ''}" data-hud-tip="${escapeHtml(title)}">${
          isP7 ? `完美7 · ${escapeHtml(p7!.word)}` : `${escapeHtml(label)} ${Math.min(6, s.count)}/6`
        } · ${escapeHtml(tierObj.name)} · ${escapeHtml(eff)}${isP7 ? ` · 全局+${p7!.rankSum}` : ''}</span>`;
      })
      .join('');
  } else {
    setBadgesHtml = '<span class="eq-set-empty" data-hud-tip="同前缀装备穿戴 2/4/6 件触发套装共振，数值由套装最低稀有度决定">套装未激活 (0/2)</span>';
  }

  const uq = window.uniqueEquippedCount ? window.uniqueEquippedCount() : 0;
  if (uq > 0) {
    setBadgesHtml += `<span class="setbadge bd-unique"><span class="uq-badge-text">无上装备 ${uq}/7${st.won ? ' · 已获胜' : ''}</span></span>`;
  }

  const rawCritPct = dr.rawCritChance !== undefined ? dr.rawCritChance : dr.critChance || 0;
  const overCrit = (dr.overCritMult || 1) > 1 ? ` · 超额暴击 ×${Number(dr.overCritMult).toFixed(2)}` : '';
  const formulaTip = `暴击均倍 ×${Number(dr.critMult || 1).toFixed(1)}${overCrit}｜装备与套装均在各维度上独立乘算；背包未穿戴装备不计入属性。`;

  summaryEl.innerHTML = `
    <div class="eq-hero-row">
      <div class="eq-hero-title">
        <span>综合产出</span>
        <strong class="g">×${compMult.toFixed(2)}</strong>
        <span class="hud-info-dot" data-hud-tip="${escapeHtml(formulaTip)}">?</span>
      </div>
      <button type="button" class="set-help-btn" onclick="showSetMechanics()" data-hud-tip="查看装备掉率与套装规则" aria-label="查看装备掉率与套装说明">规则</button>
    </div>
    <div class="eq-stat-matrix">
      <div class="eq-stat-cell"><span>速度</span><b class="g">×${spd.toFixed(2)}</b></div>
      <div class="eq-stat-cell"><span>产量</span><b class="g">×${yld.toFixed(2)}</b></div>
      <div class="eq-stat-cell"><span>价值</span><b class="g">×${val.toFixed(2)}</b></div>
      <div class="eq-stat-cell"><span>金币</span><b class="g">×${gld.toFixed(2)}</b></div>
      <div class="eq-stat-cell"><span>容量</span><b class="g">×${(1 + (b.cap || 0) / 100).toFixed(2)}</b></div>
      <div class="eq-stat-cell"><span>幸运</span><b class="g">+${fmt(b.luck || 0)}</b></div>
      <div class="eq-stat-cell"><span>暴击</span><b class="g">${fmtPct(rawCritPct * 100)}</b></div>
      <div class="eq-stat-cell"><span>暴均</span><b class="g">×${Number(dr.critAvg || 1).toFixed(2)}</b></div>
    </div>
    <div class="eq-set-strip">${setBadgesHtml}</div>
  `;

  summaryEl.dataset.enhancedSig = sig;
}

function buildTierPillsHtml(rarity: string, rarityName: string, rank: number): string {
  const safeRarity = escapeHtml(rarity);
  const safeName = escapeHtml(rarityName);
  return `<span class="gear-tier-pill tier-${safeRarity}">${safeName}</span>${
    rank > 1 ? `<span class="gear-rank-pill">${rank}阶</span>` : ''
  }`;
}

function enhanceEquippedSlots(equipPane: HTMLElement) {
  const st = window.state;
  const equipTypes = window.EQUIP_TYPES || {};
  const rarities = window.RARITIES || {};
  if (!st?.equip) return;

  for (const k of Object.keys(equipTypes)) {
    const slotEl = equipPane.querySelector<HTMLElement>(`#slot-${k}`);
    if (!slotEl) continue;
    const it: EquipLike | null = st.equip[k] || null;
    slotEl.setAttribute('data-slot', k);

    // Strip legacy native [title] & [data-hud-tip] so cursor equipment tooltip handles detailed inspection cleanly
    slotEl.removeAttribute('title');
    slotEl.removeAttribute('data-hud-tip');

    const slotLocked = !!st.slotLocks?.[k];
    slotEl.classList.toggle('is-locked', slotLocked);
    const slBtn = slotEl.querySelector<HTMLElement>(`#sl-${k}`);
    if (slBtn) {
      slBtn.classList.toggle('is-locked', slotLocked);
      slBtn.setAttribute('data-hud-tip', slotLocked ? '槽位已上锁：掉落新装备不会自动覆盖' : '槽位未锁定：掉落更强装备将自动替换');
      slBtn.removeAttribute('title');
    }

    const slotSig = it ? `${it.id}:${it.rarity}:${it.rank || 1}:${it.statText || ''}:${slotLocked ? 1 : 0}` : `empty:${slotLocked ? 1 : 0}`;
    if (slotEl.dataset.slotSig === slotSig && (it ? slotEl.querySelector('.gear-meta-inline') : !slotEl.querySelector('.gear-meta-inline'))) {
      continue;
    }
    slotEl.dataset.slotSig = slotSig;

    const slotInfo = slotEl.querySelector<HTMLElement>('.slot-info');
    const nameEl = slotEl.querySelector<HTMLElement>(`#sn-${k}`);
    const statEl = slotEl.querySelector<HTMLElement>(`#ss-${k}`);

    if (it) {
      const rarityName = rarities[it.rarity]?.name || '';
      const rank = Math.max(1, Math.floor(Number(it.rank) || 1));

      slotEl.querySelector('.slot-rank-chip')?.remove();

      if (nameEl) {
        nameEl.className = `slot-name r-${it.rarity}`;
        nameEl.style.removeProperty('color');
        nameEl.textContent = getFullGearTitle(it);
      }

      if (slotInfo) {
        let metaBar = slotInfo.querySelector<HTMLElement>('.gear-meta-inline');
        if (!metaBar) {
          metaBar = document.createElement('div');
          metaBar.className = 'gear-meta-inline';
          if (statEl) slotInfo.insertBefore(metaBar, statEl);
          else slotInfo.appendChild(metaBar);
        }
        metaBar.innerHTML = `${buildTierPillsHtml(it.rarity, rarityName, rank)}${slotLocked ? '<span class="gear-lock-pill">已锁</span>' : ''}`;
      }

      if (statEl) {
        statEl.textContent = it.statText || '';
      }
    } else {
      slotEl.querySelector('.slot-rank-chip')?.remove();
      slotEl.querySelector('.gear-meta-inline')?.remove();
      if (nameEl) {
        nameEl.className = 'slot-name is-empty';
        nameEl.style.removeProperty('color');
        nameEl.textContent = `${equipTypes[k]?.name || k} · 空`;
      }
      if (statEl) {
        statEl.textContent = equipTypes[k]?.stat || '';
      }
    }
  }
}

function enhanceBagTiles(root: ParentNode, isWild = false) {
  const st = window.state;
  const bag: EquipLike[] = Array.isArray(st?.bag) ? st.bag : [];
  const rarities = window.RARITIES || {};

  const bagAutoHint = root.querySelector<HTMLElement>('#bagAutoHint');
  if (bagAutoHint && !bagAutoHint.dataset.cleaned) {
    bagAutoHint.dataset.cleaned = '1';
    const raw = bagAutoHint.textContent?.trim() || '满包自动替换最低分未上锁装备';
    bagAutoHint.innerHTML = `悬停看详情 · 单击选中再点装备 <span class="hud-info-dot" data-hud-tip="${escapeHtml(
      raw + '；点击锁图标可保护装备不被出售或替换。'
    )}">?</span>`;
  }

  root.querySelectorAll<HTMLElement>('.baggrid .bagitem').forEach((card) => {
    const biAttr = card.getAttribute('data-bi');
    const idAttr = card.getAttribute('data-id');
    let it: EquipLike | undefined;
    if (biAttr !== null) {
      it = bag[Number(biAttr)];
    } else if (idAttr !== null) {
      it = bag.find((x) => String(x.id) === idAttr);
    }

    // Keep host card locked class synchronized every pass so toggle lock updates border immediately
    const lockBtnCurr = card.querySelector<HTMLElement>('.lock');
    const isLockedCurr = !!(it ? it.locked : lockBtnCurr?.classList.contains('is-locked'));
    card.classList.toggle('is-locked', isLockedCurr);

    if (card.dataset.tileUpgraded === '1') {
      if (lockBtnCurr) {
        lockBtnCurr.classList.toggle('is-locked', isLockedCurr);
        const stateKey = isLockedCurr ? '1' : '0';
        if (lockBtnCurr.dataset.lockSvg !== stateKey || !lockBtnCurr.querySelector('svg')) {
          lockBtnCurr.dataset.lockSvg = stateKey;
          lockBtnCurr.innerHTML = isLockedCurr ? GAME_SVGS.lock : GAME_SVGS.unlock;
        }
      }
      const pills = card.querySelector<HTMLElement>('.gear-row-pills');
      if (pills && it) {
        const hasPill = !!pills.querySelector('.gear-lock-pill');
        if (isLockedCurr && !hasPill) {
          pills.insertAdjacentHTML('beforeend', '<span class="gear-lock-pill">已锁</span>');
        } else if (!isLockedCurr && hasPill) {
          pills.querySelector('.gear-lock-pill')?.remove();
        }
      }
      return;
    }
    card.dataset.tileUpgraded = '1';

    card.removeAttribute('title');
    card.removeAttribute('data-hud-tip');

    if (!it) {
      const nameEl = card.querySelector<HTMLElement>('.bi-name');
      const rawName = (nameEl?.textContent || '').trim();
      const typeKey: GameIconKey = inferEquipKeyFromName(rawName);
      if (!card.querySelector('.gear-row-icon')) {
        const iconBox = document.createElement('div');
        iconBox.className = 'gear-row-icon';
        iconBox.innerHTML = GAME_SVGS[typeKey];
        card.prepend(iconBox);
      }
      return;
    }

    const rarityName = rarities[it.rarity]?.name || '';
    const rank = Math.max(1, Math.floor(Number(it.rank) || 1));
    const fullTitle = getFullGearTitle(it);
    const typeKey: GameIconKey = inferEquipKeyFromName(it.name);

    const isWildLock = lockBtnCurr?.getAttribute('data-wcmd') === 'toggle-wild-lock';
    const lockIndex = lockBtnCurr?.getAttribute('data-lock') ?? biAttr ?? '';
    const lockAttrs = isWildLock
      ? `data-wcmd="toggle-wild-lock" data-id="${escapeHtml(String(it.id))}"`
      : `data-lock="${escapeHtml(String(lockIndex))}"`;
    const lockTip = isLockedCurr ? '已上锁保护（点击解锁）' : '未锁定（点击上锁保护）';

    const isNewCard = !!card.querySelector('.bi-new');
    const statClass = isWild ? 'bi-stat is-wild-inactive-stat' : 'bi-stat';
    card.innerHTML = `
      ${isNewCard ? '<span class="bi-new">NEW</span>' : ''}
      <div class="gear-row-icon">${GAME_SVGS[typeKey]}</div>
      <div class="gear-row-main">
        <div class="gear-row-top">
          <span class="bi-name r-${escapeHtml(it.rarity)}">${escapeHtml(fullTitle)}</span>
        </div>
        <div class="gear-row-pills">${buildTierPillsHtml(it.rarity, rarityName, rank)}${isLockedCurr ? '<span class="gear-lock-pill">已锁</span>' : ''}</div>
        <div class="gear-row-sub">
          <span class="${statClass}">${escapeHtml(it.statText || '')}</span>
        </div>
      </div>
      <button type="button" class="lock${isLockedCurr ? ' is-locked' : ''}" ${lockAttrs} data-hud-tip="${escapeHtml(
        lockTip
      )}">${isLockedCurr ? GAME_SVGS.lock : GAME_SVGS.unlock}</button>
    `;
  });

  const bagSlotCard = root.querySelector<HTMLElement>('#card-bagslot');
  if (bagSlotCard && !bagSlotCard.dataset.cleaned) {
    const desc = bagSlotCard.querySelector<HTMLElement>('#desc-bagslot');
    if (desc && desc.textContent && desc.textContent.length > 20) {
      bagSlotCard.setAttribute('data-hud-tip', desc.textContent.trim());
      desc.textContent = '每购 +1 格 · 普通转生保留';
    }
    bagSlotCard.dataset.cleaned = '1';
  }

  const dropFeed = root.querySelector<HTMLElement>('#dropFeed');
  if (dropFeed) {
    let feedHeader = root.querySelector<HTMLButtonElement>('#dropFeedToggle');
    if (!feedHeader) {
      feedHeader = document.createElement('button');
      feedHeader.id = 'dropFeedToggle';
      feedHeader.type = 'button';
      feedHeader.className = 'eq-feed-toggle';
      dropFeed.parentElement?.insertBefore(feedHeader, dropFeed);
      dropFeed.classList.add('is-collapsed');
      feedHeader.addEventListener('click', () => {
        const collapsed = dropFeed.classList.toggle('is-collapsed');
        feedHeader?.classList.toggle('open', !collapsed);
      });
    }
    const count = dropFeed.querySelectorAll('.feed-item').length;
    const isOpen = !dropFeed.classList.contains('is-collapsed');
    feedHeader.classList.toggle('open', isOpen);
    const feedSig = `${count}|${isOpen ? 1 : 0}`;
    if (feedHeader.dataset.feedSig !== feedSig) {
      feedHeader.dataset.feedSig = feedSig;
      feedHeader.innerHTML = `<span>最近掉落记录 (${count})</span><span class="eq-feed-chev">${isOpen ? '收起' : '展开'}</span>`;
    }
    feedHeader.style.display = count > 0 ? 'flex' : 'none';
    if (count === 0) dropFeed.style.display = 'none';
    else dropFeed.style.display = '';
  }
}

function organizeEquipStageColumns(equipPane: HTMLElement) {
  // Ensure any stale inline #equipInspector from previous builds is removed cleanly
  equipPane.querySelector('#equipInspector')?.remove();

  let leftCol = equipPane.querySelector<HTMLElement>(':scope > .eq-stage-left');
  let rightCol = equipPane.querySelector<HTMLElement>(':scope > .eq-stage-right');
  if (!leftCol) {
    leftCol = document.createElement('div');
    leftCol.className = 'eq-stage-left';
    equipPane.prepend(leftCol);
  }
  if (!rightCol) {
    rightCol = document.createElement('div');
    rightCol.className = 'eq-stage-right';
    equipPane.appendChild(rightCol);
  }

  // Left = narrow worn equipment column; Right = wide backpack column
  ['equipSummary', 'equipSlots'].forEach((id) => {
    const child = equipPane.querySelector<HTMLElement>(`#${id}`);
    if (child && child.parentElement !== leftCol) leftCol!.appendChild(child);
  });

  const rightOrder = ['.bagmeta', '#bagSort', '#bagGrid', '#card-bagslot', '#bagAutoHint', '#dropFeedToggle', '#dropFeed'];
  let prevNode: HTMLElement | null = null;
  rightOrder.forEach((sel) => {
    equipPane.querySelectorAll<HTMLElement>(sel).forEach((child) => {
      if (sel === '#bagSort') child.classList.add('eq-sort-bar-prominent');
      if (child.parentElement !== rightCol) {
        rightCol!.appendChild(child);
      } else if (prevNode && prevNode.nextElementSibling !== child) {
        prevNode.insertAdjacentElement('afterend', child);
      }
      prevNode = child;
    });
  });
}

function organizeWildKitColumns(wildKit: HTMLElement) {
  const body = wildKit.querySelector<HTMLElement>('.wild-kit-body');
  if (!body) return;
  const slots = body.querySelector<HTMLElement>('.wild-equip-slots');
  const backpack = body.querySelector<HTMLElement>('.wild-kit-backpack');
  if (!slots || !backpack) return;

  let leftCol = body.querySelector<HTMLElement>(':scope > .wk-stage-left');
  let rightCol = body.querySelector<HTMLElement>(':scope > .wk-stage-right');
  if (!leftCol) {
    leftCol = document.createElement('div');
    leftCol.className = 'wk-stage-left';
    body.prepend(leftCol);
  }
  if (!rightCol) {
    rightCol = document.createElement('div');
    rightCol.className = 'wk-stage-right';
    body.appendChild(rightCol);
  }

  Array.from(body.children).forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    if (node === leftCol || node === rightCol) return;
    if (node === backpack) {
      rightCol!.appendChild(node);
    } else {
      leftCol!.appendChild(node);
    }
  });

  // Ensure 探险套装效果 (.wild-set-summary) sits cleanly at the TOP of .wk-stage-left above worn slots
  const setSummary = leftCol.querySelector<HTMLElement>('.wild-set-summary');
  if (setSummary && leftCol.firstElementChild !== setSummary) {
    leftCol.prepend(setSummary);
  }
}

// ==================== FLOATING CURSOR-FOLLOWING EQUIPMENT TOOLTIP ====================
function ensureFloatTipEl(): HTMLElement {
  if (floatTipEl && document.body.contains(floatTipEl)) return floatTipEl;
  floatTipEl = document.createElement('div');
  floatTipEl.id = 'equipCursorTip';
  floatTipEl.className = 'equip-cursor-tip';
  floatTipEl.setAttribute('role', 'tooltip');
  document.body.appendChild(floatTipEl);
  return floatTipEl;
}

function positionFloatTip(el: HTMLElement, x: number, y: number) {
  const pad = 12;
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const rect = el.getBoundingClientRect();
  let left = x + 16;
  let top = y + 14;
  if (left + rect.width > vw - pad) {
    left = Math.max(pad, x - rect.width - 14);
  }
  if (top + rect.height > vh - pad) {
    top = Math.max(pad, vh - rect.height - pad);
  }
  el.style.left = `${Math.round(left)}px`;
  el.style.top = `${Math.round(top)}px`;
}

function hideFloatTip() {
  activeHoverCard = null;
  floatTipActiveKey = '';
  if (floatTipEl) {
    floatTipEl.classList.remove('show');
  }
}

function resolveFloatTargetData(target: TipTarget): {
  item: EquipLike;
  slotKey: string;
  isEquipped: boolean;
  locked: boolean;
  wild: boolean;
} | null {
  const st = window.state;
  if (!st) return null;
  const equipSource = target.wild ? window.wildGear?.() || {} : st.equip || {};
  const bag: EquipLike[] = Array.isArray(st.bag) ? st.bag : [];

  if (target.source === 'slot') {
    const item = equipSource[target.slotKey];
    if (!item) return null;
    const locked = target.wild ? !!item.locked : !!st.slotLocks?.[target.slotKey];
    return { item, slotKey: target.slotKey, isEquipped: true, locked, wild: target.wild };
  }

  let item: EquipLike | undefined = bag[target.bagIndex];
  if (!item || String(item.id) !== String(target.itemId)) {
    item = bag.find((x) => String(x.id) === String(target.itemId));
  }
  if (!item) return null;
  return { item, slotKey: item.type, isEquipped: false, locked: !!item.locked, wild: target.wild };
}

function showFloatTipForTarget(card: HTMLElement, target: TipTarget, x: number, y: number) {
  const resolved = resolveFloatTargetData(target);
  if (!resolved) {
    hideFloatTip();
    return;
  }

  const { item, slotKey, isEquipped, locked, wild } = resolved;
  const tip = ensureFloatTipEl();
  const rarities = window.RARITIES || {};
  const equipTypes = window.EQUIP_TYPES || {};
  const equipSource = wild ? window.wildGear?.() || {} : window.state?.equip || {};
  const curEquipped: EquipLike | null = equipSource[slotKey] || null;
  const sig = `${wild ? 'W' : 'M'}:${isEquipped ? 'S' : 'B'}:${item.id}:${locked ? 1 : 0}:${curEquipped?.id ?? ''}`;

  activeHoverCard = card;
  if (floatTipActiveKey !== sig) {
    floatTipActiveKey = sig;
    const rarityObj = rarities[item.rarity] || { name: item.rarity };
    const slotObj = equipTypes[slotKey] || { name: slotKey, stat: '' };
    const rank = Math.max(1, Math.floor(Number(item.rank) || 1));
    const prefix = getPrefixTag(item);
    const setProg = getActiveSetProgress(item, wild);
    const typeIcon = GAME_SVGS[inferEquipKeyFromName(item.name)];

    let compareHtml = '';
    if (!isEquipped) {
      if (!curEquipped) {
        compareHtml = `<div class="ect-diff up"><span>当前部位空缺</span><b>可直接穿戴</b></div>`;
      } else {
        const diff = (Number(item.value) || 0) - (Number(curEquipped.value) || 0);
        const isLuck = slotKey === 'ring';
        const diffStr = isLuck
          ? `${diff >= 0 ? '+' : ''}${Math.round(diff)}`
          : `${diff >= 0 ? '+' : ''}${diff.toFixed(1)}%`;
        const cls = diff > 0.05 ? 'up' : diff < -0.05 ? 'down' : 'even';
        const label = diff > 0.05 ? '提升' : diff < -0.05 ? '降低' : '持平';
        compareHtml = `<div class="ect-diff ${cls}"><span>对比已穿 [${escapeHtml(getShortEquipName(curEquipped.name))}]</span><b>${label} ${diffStr}</b></div>`;
      }
    } else {
      compareHtml = `<div class="ect-diff equipped"><span>已装配于「${escapeHtml(slotObj.name)}」</span><b>${
        locked ? '已开启防替换锁' : '允许新装备替换'
      }</b></div>`;
    }

    const sellVal = !wild && !isEquipped && window.dissolveGold ? Math.round(window.dissolveGold(item, true) || 0) : 0;
    const fmt = window.fmt || ((n: number) => String(Math.floor(n)));

    tip.className = `equip-cursor-tip show bd-${escapeHtml(item.rarity)}`;
    tip.innerHTML = `
      <div class="ect-head">
        <div class="ect-ico">${typeIcon}</div>
        <div class="ect-title-col">
          <div class="ect-name r-${escapeHtml(item.rarity)}">${escapeHtml(item.name)}</div>
          <div class="ect-pills">
            ${buildTierPillsHtml(item.rarity, rarityObj.name, rank)}
            <span class="ect-slot-pill">${escapeHtml(slotObj.name)}</span>
            <span class="ect-lock-pill ${locked ? 'on' : 'off'}">${locked ? '已锁定' : '未锁定'}</span>
          </div>
        </div>
      </div>
      <div class="ect-body">
        <div class="ect-statline">${escapeHtml(item.statText || '')}</div>
        ${
          setProg
            ? `<div class="ect-set">${escapeHtml(setProg.groupName)} · 已穿 <b>${setProg.count}/6</b> · ${escapeHtml(setProg.effectLabel)}</div>`
            : prefix
            ? `<div class="ect-set">词缀 [${escapeHtml(prefix)}]</div>`
            : ''
        }
        ${sellVal > 0 ? `<div class="ect-sell">分解回收 <b>+${fmt(sellVal)} 金币</b></div>` : ''}
      </div>
      ${compareHtml}
      <div class="ect-foot">${
        isEquipped ? '点击卸下回包 · 点击右侧锁图标切换保护' : '单击选中 · 再点立即穿戴 · 点击锁图标切换保护'
      }</div>
    `;
  } else {
    tip.classList.add('show');
  }

  positionFloatTip(tip, x, y);
}

function initFloatingEquipInspector() {
  if (floatTipBound) return;
  floatTipBound = true;

  document.addEventListener('pointerover', (ev) => {
    const raw = ev.target as HTMLElement | null;
    if (!raw || typeof raw.closest !== 'function') return;

    // If hovering directly over the lock button itself, let hudSmartTip show the concise lock hint
    if (raw.closest('.lock, .slotlock')) {
      hideFloatTip();
      return;
    }

    const card = raw.closest<HTMLElement>(
      '#pane-equip #bagGrid .bagitem, #pane-equip #equipSlots .slot.filled'
    );
    if (!card) return;

    if (card.classList.contains('bagitem')) {
      const idx = Number(card.getAttribute('data-bi') ?? -1);
      const id = card.getAttribute('data-id') || idx;
      showFloatTipForTarget(card, { source: 'bag', bagIndex: idx, itemId: id, wild: false }, ev.clientX, ev.clientY);
    } else {
      const slotKey = card.getAttribute('data-slot') || card.id.replace('slot-', '');
      if (slotKey) {
        showFloatTipForTarget(card, { source: 'slot', slotKey, wild: false }, ev.clientX, ev.clientY);
      }
    }
  });

  document.addEventListener('pointermove', (ev) => {
    if (!activeHoverCard || !floatTipEl || !floatTipEl.classList.contains('show')) return;
    if (!document.body.contains(activeHoverCard)) {
      hideFloatTip();
      return;
    }
    positionFloatTip(floatTipEl, ev.clientX, ev.clientY);
  });

  document.addEventListener('pointerout', (ev) => {
    if (!activeHoverCard) return;
    const rel = ev.relatedTarget as HTMLElement | null;
    if (!rel || !activeHoverCard.contains(rel)) {
      const next =
        rel && typeof rel.closest === 'function'
          ? rel.closest<HTMLElement>(
              '#pane-equip #bagGrid .bagitem, #pane-equip #equipSlots .slot.filled'
            )
          : null;
      if (!next) hideFloatTip();
    }
  });

  document.addEventListener('pointerdown', () => hideFloatTip());
  window.addEventListener('blur', () => hideFloatTip());
}

export function enhanceEquipmentUI(root: ParentNode | null) {
  if (!root || !('querySelector' in root)) return;
  initFloatingEquipInspector();

  const equipPane =
    root instanceof HTMLElement && root.id === 'pane-equip'
      ? root
      : root.querySelector<HTMLElement>('#pane-equip');

  if (equipPane) {
    formatSummaryPanel(equipPane);
    enhanceEquippedSlots(equipPane);
    enhanceBagTiles(equipPane);
    organizeEquipStageColumns(equipPane);
  }

  const wildKit =
    root instanceof HTMLElement && root.id === 'wildKit'
      ? root
      : root.querySelector<HTMLElement>('#wildKit');
  if (wildKit) {
    const gear = window.wildGear?.() || {};
    const rarities = window.RARITIES || {};
    wildKit.querySelectorAll<HTMLElement>('.wild-equip-slots .slot').forEach((slotEl) => {
      const slotKey = slotEl.getAttribute('data-slot') || '';
      const it: EquipLike | null = slotKey ? gear[slotKey] || null : null;
      slotEl.removeAttribute('title');
      slotEl.removeAttribute('data-hud-tip');

      const slotLocked = !!it?.locked;
      slotEl.classList.toggle('is-locked', slotLocked);

      const sig = it ? `${it.id}:${it.rarity}:${it.rank || 1}:${it.statText || ''}:${slotLocked ? 1 : 0}` : 'empty';
      if (slotEl.dataset.slotSig === sig) return;
      slotEl.dataset.slotSig = sig;
      const slotInfo = slotEl.querySelector<HTMLElement>('.slot-info');
      const nameEl = slotEl.querySelector<HTMLElement>('.slot-name');
      if (it && slotInfo && nameEl) {
        const rarityName = rarities[it.rarity]?.name || '';
        const rank = Math.max(1, Math.floor(Number(it.rank) || 1));
        nameEl.className = `slot-name r-${it.rarity}`;
        nameEl.textContent = getFullGearTitle(it);
        let metaBar = slotInfo.querySelector<HTMLElement>('.gear-meta-inline');
        if (!metaBar) {
          metaBar = document.createElement('div');
          metaBar.className = 'gear-meta-inline';
          nameEl.insertAdjacentElement('afterend', metaBar);
        }
        metaBar.innerHTML = `${buildTierPillsHtml(it.rarity, rarityName, rank)}${slotLocked ? '<span class="gear-lock-pill">已锁</span>' : ''}`;
        if (it.statText && !slotInfo.querySelector('.slot-stat')) {
          const statDiv = document.createElement('div');
          statDiv.className = 'slot-stat is-wild-inactive-stat';
          statDiv.textContent = it.statText;
          slotInfo.appendChild(statDiv);
        }
      } else if (!it && nameEl) {
        nameEl.classList.add('is-empty');
      }
    });
    wildKit.querySelectorAll<HTMLElement>('.gear-stat').forEach((el) => {
      el.classList.add('is-wild-inactive-stat');
    });
    enhanceBagTiles(wildKit, true);
    organizeWildKitColumns(wildKit);
  }
}
