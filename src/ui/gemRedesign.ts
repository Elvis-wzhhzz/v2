interface GemColorMeta {
  key: 'r' | 'b' | 'g' | 'y' | 'p' | 'k';
  short: string;
  name: string;
  hex: string;
  hi: string;
  lo: string;
}

const GEM_META: GemColorMeta[] = [
  { key: 'r', short: '红', name: '红宝石', hex: '#ff5a6a', hi: '#ffb0b8', lo: '#6d1320' },
  { key: 'b', short: '蓝', name: '蓝宝石', hex: '#4ea3ff', hi: '#a8d5ff', lo: '#12336e' },
  { key: 'g', short: '绿', name: '绿宝石', hex: '#62db5b', hi: '#b8f7b0', lo: '#114d20' },
  { key: 'y', short: '黄', name: '黄宝石', hex: '#ffd24c', hi: '#ffec9e', lo: '#6e450b' },
  { key: 'p', short: '紫', name: '紫水晶', hex: '#c87eff', hi: '#e7c6ff', lo: '#44166d' },
  { key: 'k', short: '黑', name: '黑曜石', hex: '#8c96a8', hi: '#cbd5e6', lo: '#1e2430' }
];

const GEM_RULE_EFFECTS: Record<string, string> = {
  r: '10级可强化永耀红宝石：矿工购买售价 90%→50%，转生/飞升赠送最高等级−14矿工',
  b: '10级可强化永耀蓝宝石：全局倍率 +1→+9，矿渣原石离线按在线 1/6 产出',
  g: '10级可强化永耀绿宝石：转生冷却缩减 50%→90%，声望满后转生奇点值 +1',
  y: '10级可强化永耀黄宝石：幸运 +500，且普通装备额外掉落 1 件',
  p: '10级可强化永耀紫水晶：信吗金币落袋 +20%，心情加成翻倍至每层 20%',
  k: '10级可强化永耀黑曜石：解锁黑曜石 Lv.13 等级上限并大幅提升无尽潜能'
};

type GemTabId = 'wash' | 'craft' | 'stones';
let activeGemTab: GemTabId = 'craft';

function facetedGemSvg(meta: GemColorMeta, size = 20, active = true): string {
  const op = active ? '1' : '0.42';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="opacity:${op}" aria-hidden="true">
    <polygon points="12,2 20,8 17,21 7,21 4,8" fill="${meta.lo}" stroke="${meta.hex}" stroke-width="1.4" stroke-linejoin="round"/>
    <polygon points="12,2 20,8 12,11 4,8" fill="${meta.hi}" fill-opacity="0.55"/>
    <polygon points="4,8 12,11 7,21" fill="${meta.hex}" fill-opacity="0.72"/>
    <polygon points="20,8 12,11 17,21" fill="${meta.lo}" fill-opacity="0.65"/>
    <polygon points="7,21 12,11 17,21" fill="${meta.hex}" fill-opacity="0.45"/>
    <polygon points="12,5 15.5,8.5 12,11 8.5,8.5" fill="#ffffff" fill-opacity="0.35"/>
  </svg>`;
}

function getGemMaxByColor(key: string): number {
  const gs = window.state?.gem;
  if (!gs || !Array.isArray(gs.gems)) return 0;
  let maxLv = 0;
  for (const g of gs.gems) {
    if (g && g.c === key && (Number(g.lv) || 0) > maxLv) {
      maxLv = Number(g.lv) || 0;
    }
  }
  return maxLv;
}

function ensureGemShell(pane: HTMLElement) {
  if (pane.dataset.gemShellReady === '1') {
    syncGemTabVisibility(pane);
    return;
  }
  pane.dataset.gemShellReady = '1';

  const gemHead = pane.querySelector<HTMLElement>('#gemHead');
  const gemBag = pane.querySelector<HTMLElement>('#gemBag');
  const stoneBoard = pane.querySelector<HTMLElement>('#stoneBoard');
  const convergeEntry = pane.querySelector<HTMLElement>('#gemConvergeEntry');
  const autoRow = pane.querySelector<HTMLElement>('#gemAutoRow');
  const gemFeed = pane.querySelector<HTMLElement>('#gemFeed');

  const nav = document.createElement('div');
  nav.className = 'gem-tabs-bar';
  nav.innerHTML = `
    <button type="button" class="gem-tab-btn" data-gem-view="wash">原石洗练</button>
    <button type="button" class="gem-tab-btn" data-gem-view="craft">宝石合成</button>
    <button type="button" class="gem-tab-btn" data-gem-view="stones">永耀之石</button>
  `;

  const secWash = document.createElement('div');
  secWash.className = 'gem-tab-sec';
  secWash.dataset.gemSec = 'wash';

  const secCraft = document.createElement('div');
  secCraft.className = 'gem-tab-sec';
  secCraft.dataset.gemSec = 'craft';

  const secStones = document.createElement('div');
  secStones.className = 'gem-tab-sec';
  secStones.dataset.gemSec = 'stones';

  pane.prepend(secStones);
  pane.prepend(secCraft);
  pane.prepend(secWash);
  pane.prepend(nav);

  if (gemHead) secWash.appendChild(gemHead);
  const bench = pane.querySelector<HTMLElement>('#gemSelInfo');
  if (bench) secCraft.appendChild(bench);
  if (gemBag) secCraft.appendChild(gemBag);
  if (autoRow) secCraft.appendChild(autoRow);
  if (gemFeed) pane.appendChild(gemFeed);

  if (stoneBoard) secStones.appendChild(stoneBoard);
  if (convergeEntry) secStones.appendChild(convergeEntry);

  nav.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-gem-view]');
    const next = btn?.dataset.gemView as GemTabId | undefined;
    if (!next) return;
    if (next !== 'craft' && pane.querySelector('.gem-crush-btn.on')) {
      (window as any).gemCrushExit?.();
      window.renderGem?.();
    }
    activeGemTab = next;
    syncGemTabVisibility(pane);
  });

  syncGemTabVisibility(pane);
}

function syncGemTabVisibility(pane: HTMLElement) {
  pane.querySelectorAll<HTMLElement>('[data-gem-view]').forEach((b) => {
    b.classList.toggle('active', b.dataset.gemView === activeGemTab);
    b.setAttribute('aria-pressed', String(b.dataset.gemView === activeGemTab));
  });
  pane.querySelectorAll<HTMLElement>('[data-gem-sec]').forEach((sec) => {
    sec.style.display = sec.dataset.gemSec === activeGemTab ? '' : 'none';
  });
}

function enhanceGemHead(pane: HTMLElement) {
  const head = pane.querySelector<HTMLElement>('#gemHead');
  if (!head) return;

  const oreRow = head.querySelector<HTMLElement>('.gem-ore-row');
  if (oreRow && !oreRow.dataset.cleaned) {
    oreRow.dataset.cleaned = '1';
    oreRow.classList.add('gem-bench-hero');
  }

  // Replace brown pentagram SVG with sleek 6-Gem Harmonic Prism Bar
  const starWrap = head.querySelector<HTMLElement>('.gem-star-wrap');
  const caption = head.querySelector<HTMLElement>('.gs-caption');
  if (starWrap) {
    const allTen = GEM_META.every((m) => getGemMaxByColor(m.key) >= 10);
    const prism = document.createElement('div');
    prism.className = `gem-prism-bar${allTen ? ' is-resonant' : ''}`;
    prism.innerHTML = GEM_META.map((m) => {
      const lv = getGemMaxByColor(m.key);
      const tip = `${m.name} · 当前最高 Lv.${lv}\n${GEM_RULE_EFFECTS[m.key]}`;
      return `<div class="gem-prism-node${lv >= 10 ? ' is-ten' : ''}" style="--gc:${m.hex}" data-hud-tip="${tip.replace(/"/g, '&quot;')}">
        <div class="gem-prism-gem">${facetedGemSvg(m, 22, lv > 0)}</div>
        <span class="gem-prism-lv">${lv > 0 ? `Lv.${lv}` : '—'}</span>
      </div>`;
    }).join('');
    starWrap.replaceWith(prism);
  }
  if (caption) {
    const isResonant = caption.classList.contains('on');
    caption.textContent = isResonant ? '✦ 六色十级共鸣激活 ✦' : '六色最高阶位共鸣冠';
    caption.setAttribute('data-hud-tip', '显示当前持有宝石中各颜色最高等级；六色均达 Lv.10 触发共鸣辉光（悬停各宝石查看 10 级效果）');
  }

  // Merge ore-row & meta-row cleanly and condense wash button labels (guarded to prevent hover flicker)
  const wash1 = head.querySelector<HTMLElement>('#btnGemWash1');
  if (wash1 && wash1.dataset.cleaned !== '1') {
    wash1.dataset.cleaned = '1';
    wash1.setAttribute('data-hud-tip', '消耗 1,000 矿渣原石：20% 出 1 级宝石 · 80% 出随机碎片');
    wash1.innerHTML = `<span>洗练 ×1</span><small>1,000 原石</small>`;
  }
  const wash10 = head.querySelector<HTMLElement>('#btnGemWash10');
  if (wash10 && wash10.dataset.cleaned !== '1') {
    wash10.dataset.cleaned = '1';
    wash10.setAttribute('data-hud-tip', '消耗 10,000 矿渣原石：十连洗练，保底至少获得 1 颗 Lv.1+ 宝石');
    wash10.innerHTML = `<span>洗练 ×10</span><small>1万 原石 · 保底</small>`;
  }

  const craftTitle = head.querySelector<HTMLElement>('.gem-craft-title');
  if (craftTitle && craftTitle.dataset.cleaned !== '1') {
    craftTitle.dataset.cleaned = '1';
    craftTitle.innerHTML = `<span>碎片凝练</span><span class="hud-info-dot" data-hud-tip="消耗 10 块同色碎片，直接凝练为 1 颗对应颜色的 Lv.1 宝石">?</span>`;
  }

}

function enhanceGemBag(pane: HTMLElement) {
  const bag = pane.querySelector<HTMLElement>('#gemBag');
  if (!bag) return;

  const hint = bag.querySelector<HTMLElement>('#gemBagHint');
  if (hint && !hint.dataset.cleaned) {
    hint.dataset.cleaned = '1';
    const isCrush = hint.textContent?.includes('敲碎模式');
    hint.innerHTML = isCrush
      ? `敲碎模式 · 双击宝石回收碎片`
      : `宝石晶匣 <span class="hud-info-dot" data-hud-tip="同色同级两颗合为一颗，等级 +1。光泽取较低值，归零会碎裂。拖放松手即合成。">?</span>`;
  }

  bag.querySelectorAll<HTMLElement>('.gem-cell').forEach((cell) => {
    if (cell.dataset.gemRedone === '1') return;
    cell.dataset.gemRedone = '1';
    const title = cell.getAttribute('title');
    cell.tabIndex = 0;
    cell.setAttribute('role', 'button');
    cell.setAttribute('aria-pressed', String(cell.matches('.sel, .crush-armed')));
    if (title) cell.setAttribute('aria-label', title);
    if (title) {
      cell.setAttribute('data-hud-tip', title);
      cell.removeAttribute('title');
    }
    const idxAttr = cell.getAttribute('data-gem-idx');
    const g = idxAttr !== null ? window.state?.gem?.gems?.[Number(idxAttr)] : null;
    if (!g) return;
    const meta = GEM_META.find((m) => m.key === g.c) || GEM_META[0];
    const lu = Math.max(0, Math.min(9, Number(g.lu) || 0));
    const luPct = Math.round((lu / 9) * 100);
    cell.innerHTML = `
      <span class="gc-jewel">${facetedGemSvg(meta, 16, true)}</span>
      <b class="gc-lv">${g.lv}</b>
      <span class="gc-lu-track"><i style="width:${luPct}%"></i></span>
    `;
  });
}

function enhanceStoneAndExtras(pane: HTMLElement) {
  const stones = pane.querySelector<HTMLElement>('#stoneBoard');
  if (stones) {
    const title = stones.querySelector<HTMLElement>('.spirit-title');
    const hint = stones.querySelector<HTMLElement>('.gem-stone-hint');
    if (hint) {
      const hintTxt = hint.textContent?.replace(/^💡\s*/, '').trim() || '';
      hint.remove();
      if (title && !title.querySelector('.hud-info-dot') && hintTxt) {
        const dot = document.createElement('span');
        dot.className = 'hud-info-dot';
        dot.textContent = '?';
        dot.setAttribute('data-hud-tip', hintTxt);
        title.appendChild(dot);
      }
    }
    if (title && !title.dataset.cleaned) {
      title.dataset.cleaned = '1';
      title.innerHTML = title.innerHTML.replace(/抵極抽奖\s*·\s*永久生效\s*·\s*返璞归真亦不失去/, '');
    }

    const stoneColorMap: Record<string, GemColorMeta> = {
      ruby: GEM_META[0],
      sapphire: GEM_META[1],
      emerald: GEM_META[2],
      topaz: GEM_META[3],
      amethyst: GEM_META[4],
      obsidian: GEM_META[5]
    };

    stones.querySelectorAll<HTMLElement>('.spirit').forEach((card) => {
      if (card.dataset.cleaned === '1') return;
      card.dataset.cleaned = '1';
      const oldTip = card.getAttribute('title');
      if (oldTip) {
        card.setAttribute('data-hud-tip', oldTip);
        card.removeAttribute('title');
      }
      const enhBtn = card.querySelector<HTMLElement>('[data-stone-enh]');
      const nmText = card.querySelector('.sp-nm')?.textContent || '';
      const keyGuess =
        enhBtn?.dataset.stoneEnh ||
        (nmText.includes('红')
          ? 'ruby'
          : nmText.includes('蓝')
          ? 'sapphire'
          : nmText.includes('绿')
          ? 'emerald'
          : nmText.includes('黄')
          ? 'topaz'
          : nmText.includes('紫')
          ? 'amethyst'
          : nmText.includes('黑')
          ? 'obsidian'
          : '');
      const meta = keyGuess ? stoneColorMap[keyGuess] : null;
      const icEl = card.querySelector<HTMLElement>('.sp-ic');
      if (icEl && meta) {
        const isGot = card.classList.contains('got');
        icEl.innerHTML = facetedGemSvg(meta, 18, isGot);
        card.style.setProperty('--sc', meta.hex);
      }
    });
  }

  const chessEntry = pane.querySelector<HTMLElement>('#gemChessEntry');
  if (chessEntry) {
    chessEntry.style.display = 'none';
  }

  const converge = pane.querySelector<HTMLElement>('#gemConvergeEntry');
  if (converge && !converge.dataset.cleaned) {
    const tip = converge.querySelector<HTMLElement>('.gem-auto-tip');
    if (tip) {
      const txt = tip.textContent?.trim() || '';
      tip.textContent = txt.replace(/→.*/, '').trim();
      converge.setAttribute('data-hud-tip', txt);
    }
    converge.dataset.cleaned = '1';
  }

  const autoRow = pane.querySelector<HTMLElement>('#gemAutoRow');
  if (autoRow && !autoRow.dataset.cleaned) {
    autoRow.dataset.cleaned = '1';
    const tipEl = autoRow.querySelector<HTMLElement>('#gemAutoTip');
    if (tipEl) {
      tipEl.classList.add('is-compact-status');
    }
  }
}

let gemWashHooked = false;

function showGemWashReveal(res: any[], gemNews: any[], shardNews: Record<string, number>) {
  const existing = document.getElementById('gemWashRevealOverlay');
  if (existing) existing.remove();

  const items = Array.isArray(res) ? res : [];
  const overlay = document.createElement('div');
  overlay.id = 'gemWashRevealOverlay';
  overlay.className = 'gacha-reveal-overlay';

  const summaryParts: string[] = [];
  if (Array.isArray(gemNews) && gemNews.length) {
    summaryParts.push(
      `获得宝石 <b>${gemNews.length}</b> 颗：` +
        gemNews
          .map((g) => {
            const m = GEM_META.find((x) => x.key === g.c) || GEM_META[0];
            return `<b style="color:${m.hex}">${m.name} Lv.${g.lv}</b>`;
          })
          .join('、')
    );
  }
  const shardList = Object.entries(shardNews || {});
  if (shardList.length) {
    summaryParts.push(
      `碎片：` +
        shardList
          .map(([k, n]) => {
            const m = GEM_META.find((x) => x.key === k) || GEM_META[0];
            return `<b style="color:${m.hex}">${m.name}</b>×${n}`;
          })
          .join('、')
    );
  }
  const gs = window.state?.gem;
  const pityTxt = gs ? `3级保底 ${gs.lv3Miss || 0} / 100 · 剩余原石 ${window.fmtText ? window.fmtText(Math.floor(gs.ore || 0)) : Math.floor(gs.ore || 0)}` : '';

  overlay.innerHTML = `
    <div class="gr-dialog plate">
      <div class="gr-head">
        <div>
          <div class="archive-kicker">GEMSTONE REVEAL</div>
          <h3 class="gr-title">宝石洗练 · ${items.length === 10 ? '十连揭晓' : '单次揭晓'}</h3>
        </div>
        <button type="button" class="gr-skip-btn" id="grSkipBtn">跳过动画</button>
      </div>
      <div class="gr-cards${items.length === 1 ? ' is-single' : ''}" id="grCards">
        ${items
          .map((r, i) => {
            const meta = GEM_META.find((x) => x.key === r.c) || GEM_META[0];
            const isGem = r.kind === 'gem';
            const isRare = isGem && (Number(r.lv) || 0) >= 3;
            return `<div class="gr-card${isGem ? ' is-gem' : ' is-shard'}${isRare ? ' is-supreme' : ''}" data-idx="${i}" style="--gc:${meta.hex}">
              <div class="gr-card-glow"></div>
              <div class="gr-card-icon">${facetedGemSvg(meta, isGem ? 38 : 28, true)}</div>
              <div class="gr-card-name">${isGem ? `${meta.name} Lv.${r.lv}` : `${meta.short}碎片 ×${r.n}`}</div>
              <div class="gr-card-sub">${isGem ? `光泽度 ${r.lu}${r.pity ? ' · 保底' : ''}` : '凝练原料'}</div>
            </div>`;
          })
          .join('')}
      </div>
      <div class="gr-foot" id="grFoot" style="opacity:0">
        <div class="gr-summary">${summaryParts.join(' · ') || '洗练完成'}</div>
        ${pityTxt ? `<div class="gr-pity">${pityTxt}</div>` : ''}
        <button type="button" class="gr-done-btn" id="grDoneBtn">收下</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const cards = Array.from(overlay.querySelectorAll<HTMLElement>('.gr-card'));
  const foot = overlay.querySelector<HTMLElement>('#grFoot');
  const skipBtn = overlay.querySelector<HTMLButtonElement>('#grSkipBtn');
  const doneBtn = overlay.querySelector<HTMLButtonElement>('#grDoneBtn');

  let timers: number[] = [];
  let finished = false;
  const finishAll = () => {
    if (finished) return;
    finished = true;
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    cards.forEach((c) => c.classList.add('revealed'));
    if (foot) foot.style.opacity = '1';
    if (skipBtn) skipBtn.style.display = 'none';
  };

  const stepDelay = items.length === 1 ? 120 : 185;
  cards.forEach((card, idx) => {
    const tid = window.setTimeout(() => {
      card.classList.add('revealed');
      if (idx === cards.length - 1) {
        const ft = window.setTimeout(finishAll, 180);
        timers.push(ft);
      }
    }, 90 + idx * stepDelay);
    timers.push(tid);
  });

  skipBtn?.addEventListener('click', finishAll);
  doneBtn?.addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay && finished) overlay.remove();
  });
}

function installGemWashRevealHook() {
  if (gemWashHooked) return;
  const w = window as any;
  if (typeof w.gemWashShow !== 'function') return;
  gemWashHooked = true;
  w.gemWashShow = function wrappedGemWashShow(res: any[], gemNews: any[], shardNews: Record<string, number>) {
    showGemWashReveal(res, gemNews, shardNews);
    if (typeof w.beep === 'function') {
      try {
        w.beep(660, 0.08, 'triangle', 0.05);
        if (gemNews && gemNews.length) {
          setTimeout(() => w.beep(880, 0.12, 'triangle', 0.05), 140);
        }
      } catch {
        /* ignore audio error */
      }
    }
  };
}

export function enhanceGemUI(root: ParentNode | null) {
  installGemWashRevealHook();
  if (!root || !('querySelector' in root)) return;
  const pane =
    root instanceof HTMLElement && root.id === 'pane-gem'
      ? root
      : root.querySelector<HTMLElement>('#pane-gem');
  if (!pane) return;

  ensureGemShell(pane);
  enhanceGemHead(pane);
  enhanceGemBag(pane);
  enhanceStoneAndExtras(pane);
}
