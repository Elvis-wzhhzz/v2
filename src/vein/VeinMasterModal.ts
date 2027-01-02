import { RANGER_LOOK, SCOUT_LOOK } from './veinMasterPersistence';
import { PAPERDOLL_SECTIONS, PAPERDOLL_SLOTS } from './PaperDoll';
const sections = PAPERDOLL_SECTIONS;
const palettes:Record<string,[string,string,string[]]>={
 gender:['肤色','skinTone',SKIN_SWATCHES],
 eyeShape:['瞳色','eyeColor',['#46333a',...EYE_SWATCHES]],
 beard:['瞳色','eyeColor',['#46333a',...EYE_SWATCHES]],
 hairStyle:['发色','hairColor',['#703825','#9f4830','#754b47','#b64c2a','#362922',...HAIR_SWATCHES]],
 outfitStyle:['衣料','outfitColor',['#424362','#f5efd8','#f8e0af','#494660',...OUTFIT_SWATCHES]],
 cape:['披风色','capeColor',['#792c40','#676650','#32795e','#465175','#388358','#86323c','#544085','#225580','#413b4c','#af782d']]
};
import { reforgePoints, type CharacterLook } from './veinMasterSystem';
import {
  RELIC_PREFIXES,
  RELIC_SETS,
  RELIC_SET_META,
  RELIC_SLOTS,
  RELIC_STAT_META,
  RELIC_UPGRADE_COST,
  RELIC_SALVAGE_YIELD,
  HAIR_SWATCHES,
  SKIN_SWATCHES,
  EYE_SWATCHES,
  OUTFIT_SWATCHES,
  getVeinMasterState,
  updateCharacterLook,
  setShowOnHome,
  setHomeScale,
  formatRelicName,
  formatAffixShort,
  getEquippedRelics,
  getRelicResonance,
  getRelicStatTotals,
  equipRelic,
  unequipRelicSlot,
  upgradeRelic,
  toggleRelicLock,
  salvageRelic,
  getInviteCount,
  pullGacha,
  subscribeVeinMaster,
  type RelicPrefix,
  type RelicSlot,
  type RelicSetName,
  type PullOutcome,
  type RelicStatKey
} from './veinMasterSystem';
import { VeinMaster2D } from './VeinMaster2D';

type VMTab = 'look' | 'gacha' | 'relics';

function esc(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const LOCK_ICON_SVG = `<svg viewBox="0 0 18 18" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <rect x="3.5" y="8" width="11" height="7.5" rx="2"/>
  <path d="M6 8V5.5a3 3 0 0 1 6 0V8"/>
</svg>`;

const UNLOCK_ICON_SVG = `<svg viewBox="0 0 18 18" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <rect x="3.5" y="8" width="11" height="7.5" rx="2"/>
  <path d="M6 8V5.5a3 3 0 0 1 5.6-1.4"/>
</svg>`;

export class VeinMasterModal {
  private draft?: CharacterLook;
  private original?: CharacterLook;

  private get preview() {
    const saved = getVeinMasterState().look;
    return this.original === saved && this.draft ? this.draft : saved;
  }

  private host: HTMLElement;
  private tab: VMTab = 'look';
  private filterSlots = new Set<RelicSlot>();
  private filterSets = new Set<RelicSetName>();
  private filterPrefixes = new Set<RelicPrefix>();
  private sortBy: 'default' | 'level_desc' | 'level_asc' | RelicStatKey = 'default';
  private lastPulls: PullOutcome[] = [];
  private view2d: VeinMaster2D | null = null;
  private unsub: (() => void) | null = null;
  private selectedRelicId: string | null = null;

  constructor(host: HTMLElement) {
    this.host = host;
    this.unsub = subscribeVeinMaster(() => {
      if (this.tab === 'look' && this.view2d) {
        this.view2d.updateLook(this.preview);
      }
      this.renderBodyPreserveScroll();
    });
    this.bindEvents();
    this.render();
  }

  private renderBodyPreserveScroll() {
    const scrolls = new Map<string, number>();
    this.host.querySelectorAll<HTMLElement>('[data-vm-scroll]').forEach((el) => {
      scrolls.set(el.dataset.vmScroll || '', el.scrollTop);
    });
    const prevStage = this.host.querySelector<HTMLElement>('#vm2dStage');
    const keep2d = this.tab === 'look' && prevStage && this.view2d;
    if (keep2d) {
      this.updateLookSummaryOnly();
      return;
    }
    this.render();
    this.host.querySelectorAll<HTMLElement>('[data-vm-scroll]').forEach((el) => {
      const k = el.dataset.vmScroll || '';
      if (scrolls.has(k)) el.scrollTop = scrolls.get(k)!;
    });
  }

  private updateLookSummaryOnly() {
    const slotRack = this.host.querySelector<HTMLElement>('#vmSlotRack');
    if (slotRack) slotRack.innerHTML = this.renderSlotRackHtml();
    const resBox = this.host.querySelector<HTMLElement>('#vmResonanceBox');
    if (resBox) resBox.innerHTML = this.renderResonanceHtml();
    const statBox = this.host.querySelector<HTMLElement>('#vmStatTotals');
    if (statBox) statBox.innerHTML = this.renderStatTotalsHtml();
    const customBox = this.host.querySelector<HTMLElement>('#vmCustomPanel');
    if (customBox) {
      const look=this.preview;
      const dirty=JSON.stringify(look)!==JSON.stringify(getVeinMasterState().look);
      const points=reforgePoints();
      customBox.querySelector('.reforge-actions b')!.textContent='岁痕重铸 · '+points+'/5';
      customBox.querySelector<HTMLButtonElement>('[data-undo]')!.disabled=!dirty;
      customBox.querySelector<HTMLButtonElement>('[data-commit]')!.disabled=!dirty||!points;
      customBox.querySelectorAll<HTMLElement>('[data-vm-look]').forEach(btn=>{
        btn.classList.toggle('active',look[btn.dataset.vmLook as keyof CharacterLook]===btn.dataset.vmVal);
      });
    }
  }

  public onShow() {
    this.draft = undefined;
    this.view2d?.updateLook(this.preview);
    if (this.tab === 'look') {
      const stage = this.host.querySelector<HTMLElement>('#vm2dStage');
      if (stage && !this.view2d) {
        this.view2d = new VeinMaster2D(stage, getVeinMasterState().look);
      }
    }
    this.renderBodyPreserveScroll();
  }

  public render() {
    const st = getVeinMasterState();
    const invites = getInviteCount();

    if (this.tab !== 'look' && this.view2d) {
      this.view2d.dispose();
      this.view2d = null;
    }

    this.host.innerHTML = `
      <div class="vm-shell">
        <div class="vm-topbar">
          <div class="vm-tabs">
            <button type="button" class="vm-tab${this.tab === 'look' ? ' active' : ''}" data-vm-tab="look">角色装扮</button>
            <button type="button" class="vm-tab${this.tab === 'gacha' ? ' active' : ''}" data-vm-tab="gacha">封壤破启</button>
            <button type="button" class="vm-tab${this.tab === 'relics' ? ' active' : ''}" data-vm-tab="relics">圣物匣 (${st.bag.length})</button>
          </div>
          <div class="vm-currencies">
            <button type="button" class="vm-home-toggle${st.showOnHome ? ' is-on' : ''}" data-vm-toggle-home="1" data-hud-tip="开启后探脉长将立于矿洞首页右侧前景，点击可随机互动对话">
              <span class="vm-ht-dot"></span>在首页显示：<b>${st.showOnHome ? '开' : '关'}</b>
            </button>
            <label class="vm-scale-ctl" data-hud-tip="调节主界面探脉长人物的显示比例（30%–300%）">
              <span>比例</span>
              <input type="range" min="30" max="300" step="5" value="${Math.round((st.homeScale ?? 1) * 100)}" data-vm-scale="1" aria-label="探脉长显示大小比例"/>
              <b id="vmScaleReadout">${Math.round((st.homeScale ?? 1) * 100)}%</b>
            </label>
            <span class="vm-curr" data-hud-tip="用于封壤破启抽取无上圣物（3.3% 概率，30 破硬保底）">邀约 <b>${invites}</b></span>
            <span class="vm-curr" data-hud-tip="圣物升级与分解获得的专用材料">覆土圣骸 <b>${st.relicDust}</b></span>
          </div>
        </div>
        <div class="vm-content">
          ${this.tab === 'look' ? this.renderLookTab() : this.tab === 'gacha' ? this.renderGachaTab() : this.renderRelicsTab()}
        </div>
      </div>
    `;

    if (this.tab === 'look') {
      const stage = this.host.querySelector<HTMLElement>('#vm2dStage');
      if (stage) {
        if (this.view2d) {
          this.view2d.dispose();
          this.view2d = null;
        }
        this.view2d = new VeinMaster2D(stage, this.preview);
      }
    }
  }

  private renderSlotRackHtml(): string {
    const eq = getEquippedRelics();
    return RELIC_SLOTS.map((slot) => {
      const rel = eq[slot];
      if (!rel) {
        return `<button type="button" class="vm-eq-slot is-empty" data-vm-goto-slot="${slot}">
          <span class="vm-eq-slot-lbl">${slot}</span>
          <small>未穿戴</small>
        </button>`;
      }
      const tip = `${formatRelicName(rel)}（无上）\n${rel.affixes.map(formatAffixShort).join(' / ')}\n点击卸下`;
      return `<button type="button" class="vm-eq-slot is-worn is-supreme-relic" data-vm-unequip="${slot}" data-hud-tip="${esc(tip)}">
        <span class="vm-eq-lv">Lv.${rel.level}</span>
        <span class="vm-eq-slot-lbl">${esc(rel.prefix)}${esc(rel.setName)}${slot}</span>
        <small>无上 · ${esc(rel.setName)}套</small>
      </button>`;
    }).join('');
  }

  private formatMasteryMult(mult: number): string {
    if (mult >= 1e12) return `${(mult / 1e12).toFixed(0)}万亿`;
    if (mult >= 1e8) return `${(mult / 1e8).toFixed(0)}亿`;
    if (mult >= 1e4) return `${(mult / 1e4).toFixed(0)}万`;
    return mult.toLocaleString('en-US');
  }

  private renderResonanceHtml(): string {
    const res = getRelicResonance();
    if (!res.setName) {
      return `<div class="vm-res-card is-idle">
        <span>五件套共鸣未激活</span>
        <span class="hud-info-dot" data-hud-tip="穿戴 5 个部位同套装圣物触发套效果，数值按 5 件中最低等级 n 计算；全部 6 级时按相同前缀数 m 叠加总收益倍率：2/3/4/5 同前缀分别 ×10 / ×1,000 / ×100万 / ×1万亿。">?</span>
      </div>`;
    }
    const sm = RELIC_SET_META[res.setName];
    const masteryHtml = res.allMaxLevel
      ? res.incomeFactorialMult > 1
        ? `<div class="vm-mastery">满级前缀大师 · ${esc(res.topPrefix || '')} ×${res.prefixMaxCount} → 总收益 <b>×${this.formatMasteryMult(res.incomeFactorialMult)}</b></div>`
        : `<div class="vm-mastery is-dim">全 6 级已达成 · 2/3/4/5 同前缀分别 ×10 / ×1,000 / ×100万 / ×1万亿</div>`
      : '';
    return `<div class="vm-res-card is-active">
      <div class="vm-res-head">
        <b>${esc(res.setName)} 5件共鸣 (Lv.${res.minLevel})</b>
        <span class="hud-info-dot" data-hud-tip="${esc(sm.desc)}">?</span>
      </div>
      <div class="vm-res-eff">${esc(sm.effect(res.minLevel))}</div>
      ${masteryHtml}
    </div>`;
  }

  private renderStatTotalsHtml(): string {
    const totals = getRelicStatTotals();
    return Object.keys(RELIC_STAT_META)
      .map((k) => {
        const key = k as keyof typeof totals;
        const m = RELIC_STAT_META[key];
        const v = totals[key];
        const txt = v > 0 ? `+${m.dec > 0 ? v.toFixed(m.dec) : Math.round(v)}${m.unit}` : '—';
        return `<div class="vm-stat-cell"><span>${m.short}</span><b class="${v > 0 ? 'g' : ''}">${txt}</b></div>`;
      })
      .join('');
  }

  private renderCustomizerHtml(): string {
    const look = this.preview;
    const points = reforgePoints();
    const dirty = JSON.stringify(look) !== JSON.stringify(getVeinMasterState().look);
    const group = (title: string, key: keyof CharacterLook, options: Record<string,string|undefined>) =>
      `<div class="vm-cust-group"><div class="vm-cust-label">${title}</div><div class="vm-chip-row">${Object.entries(options).map(([value,label]) =>
        `<button type="button" class="vm-chip${look[key]===value?' active':''}" data-vm-look="${key}" data-vm-val="${value}">${label}</button>`).join('')}</div></div>`;
    const colors = (title:string,key:keyof CharacterLook,palette:string[]) =>
      `<div class="vm-cust-group"><div class="vm-cust-label">${title}</div><div class="vm-swatch-row">${palette.map(c =>
        `<button type="button" class="vm-swatch${look[key]===c?' active':''}" style="--sw:${c}" data-vm-look="${key}" data-vm-val="${c}" aria-label="${title} ${c}"></button>`).join('')}</div></div>`;
    return `<div class="reforge-actions">
      <b>岁痕重铸 · ${points}/5</b>
      <button class="vm-chip" data-random>随机</button>
      <button class="vm-chip" data-undo ${dirty?'':'disabled'}>还原</button>
      <button class="vm-chip active" data-commit ${dirty&&points?'':'disabled'}>确认重铸 −1</button>
      </div><div class="doll-options" data-vm-scroll="custom"><p>预览免费。确认后保存，转生、飞升、返璞归真各增加 1 点。</p>
      ${sections.map(title=>`<section data-part-section="${title}"><h4>${title}</h4>
        ${PAPERDOLL_SLOTS.filter(s=>s.group===title&&(!s.genderOnly||s.genderOnly===look.gender)).map(s=>{
          const palette=palettes[s.key];
          return group(s.name,s.key,s.options)+
            (palette?colors(palette[0],palette[1] as keyof CharacterLook,palette[2]):'');
        }).join('')}
      </section>`).join('')}</div>`;

  }

  private renderLookTab(): string {
    return `
      <div class="vm-look-grid" data-vm-scroll="appearance">
        <nav class="doll-nav" aria-label="装扮分类">${sections.map((name,i)=>`<button data-section="${name}" class="vm-chip${i?'':' active'}">${name}</button>`).join('')}</nav>
        <div class="vm-stage-col" data-vm-scroll="stage">
          <div class="vm-2d-frame">
            <div id="vm2dStage" class="vm-2d-stage"></div>
            <button type="button" class="vm-chip vm-zoom" data-zoom>脸部特写</button>
          </div>
          <div id="vmResonanceBox">${this.renderResonanceHtml()}</div>
          <div id="vmStatTotals" class="vm-stat-totals">${this.renderStatTotalsHtml()}</div>
          <div id="vmSlotRack" class="vm-slot-rack">${this.renderSlotRackHtml()}</div>
        </div>
        <div id="vmCustomPanel" class="vm-custom-col">
          ${this.renderCustomizerHtml()}
        </div>
      </div>
    `;
  }

  private renderGachaTab(): string {
    const st = getVeinMasterState();
    const invites = getInviteCount();
    const pityPct = Math.round((st.pity / 30) * 100);
    const rulesTip =
      '单次破启消耗 1 张星酌邀约：无上圣物概率 3.3%，硬保底 30 次破启必出圣物（抽出后重置保底）。非圣物中 80% 为当前爆率分布的装备，20% 为覆土圣骸 ×1。';

    const resultsHtml = this.lastPulls.length
      ? `<div class="vm-pull-results">
          ${this.lastPulls
            .map((r) => {
              const isRelic = r.kind === 'relic';
              const isDust = r.kind === 'dust';
              return `<div class="vm-pull-card kind-${r.kind}${isRelic ? ' is-supreme-relic' : isDust ? ' is-dust-card' : ''}" style="--rc:${isRelic ? '#ff85b3' : isDust ? '#d9b88c' : r.color}">
                <div class="vm-pull-tag">${isRelic ? '无上圣物' : isDust ? '圣骸材料' : '装备'}</div>
                <div class="vm-pull-name">${esc(r.label)}</div>
                <div class="vm-pull-sub">${esc(r.sub)}</div>
              </div>`;
            })
            .join('')}
        </div>`
      : `<div class="vm-pull-empty">暂无破启结果 · 点击上方按钮开启封壤破启</div>`;

    return `
      <div class="vm-gacha-wrap" data-vm-scroll="gacha">
        <div class="vm-gacha-hero">
          <div class="vm-gacha-title">
            <span>封壤破启</span>
            <span class="hud-info-dot" data-hud-tip="${esc(rulesTip)}">?</span>
          </div>
          <div class="vm-pity-row">
            <span>硬保底进度 <b>${st.pity} / 30</b></span>
            <span>累计破启 <b>${st.totalPulls}</b></span>
          </div>
          <div class="vm-pity-track"><i style="width:${pityPct}%"></i></div>
          <div class="vm-gacha-actions">
            <button type="button" class="vm-pull-btn" data-vm-pull="1"${invites < 1 ? ' disabled' : ''}>
              <span>破启 ×1</span><small>消耗 1 星酌邀约</small>
            </button>
            <button type="button" class="vm-pull-btn is-gold" data-vm-pull="10"${invites < 10 ? ' disabled' : ''}>
              <span>破启 ×10</span><small>消耗 10 星酌邀约</small>
            </button>
          </div>
        </div>
        ${resultsHtml}
      </div>
    `;
  }

  private showGachaRevealOverlay(results: PullOutcome[]) {
    const existing = document.getElementById('vmGachaRevealOverlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'vmGachaRevealOverlay';
    overlay.className = 'gacha-reveal-overlay';
    const hasRelic = results.some((r) => r.kind === 'relic');

    overlay.innerHTML = `
      <div class="gr-dialog plate${hasRelic ? ' has-supreme' : ''}">
        <div class="gr-head">
          <div>
            <div class="archive-kicker">SEALED EARTH REVEAL</div>
            <h3 class="gr-title">封壤破启 · ${results.length === 10 ? '十连揭晓' : '单次揭晓'}</h3>
          </div>
          <button type="button" class="gr-skip-btn" id="vmGrSkipBtn">跳过动画</button>
        </div>
        <div class="gr-cards${results.length === 1 ? ' is-single' : ''}">
          ${results
            .map((r, i) => {
              const isRelic = r.kind === 'relic';
              const isDust = r.kind === 'dust';
              const tag = isRelic ? '无上圣物' : isDust ? '圣骸材料' : '装备';
              return `<div class="gr-card${isRelic ? ' is-supreme is-relic-card' : isDust ? ' is-dust-card' : ''}" data-idx="${i}" style="--gc:${isRelic ? '#ff85b3' : isDust ? '#d9b88c' : r.color}">
                <div class="gr-card-glow"></div>
                <div class="gr-card-tag">${tag}</div>
                <div class="gr-card-name">${esc(r.label)}</div>
                <div class="gr-card-sub">${esc(r.sub)}</div>
              </div>`;
            })
            .join('')}
        </div>
        <div class="gr-foot" id="vmGrFoot" style="opacity:0">
          <div class="gr-summary">${hasRelic ? '✦ 封壤破开 · 现世无上圣物！' : '破启结算完毕，战利品已归入圣物匣 / 背包'}</div>
          <button type="button" class="gr-done-btn" id="vmGrDoneBtn">收下</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const cards = Array.from(overlay.querySelectorAll<HTMLElement>('.gr-card'));
    const foot = overlay.querySelector<HTMLElement>('#vmGrFoot');
    const skipBtn = overlay.querySelector<HTMLButtonElement>('#vmGrSkipBtn');
    const doneBtn = overlay.querySelector<HTMLButtonElement>('#vmGrDoneBtn');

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

    const delay = results.length === 1 ? 140 : 210;
    cards.forEach((card, idx) => {
      const tid = window.setTimeout(() => {
        card.classList.add('revealed');
        if (idx === cards.length - 1) {
          timers.push(window.setTimeout(finishAll, 200));
        }
      }, 100 + idx * delay);
      timers.push(tid);
    });

    skipBtn?.addEventListener('click', finishAll);
    doneBtn?.addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay && finished) overlay.remove();
    });
  }

  private renderRelicsTab(): string {
    const st = getVeinMasterState();
    const eq = getEquippedRelics();
    const eqIds = new Set(Object.values(eq).map((x) => x?.id));

    const wornColumnHtml = RELIC_SLOTS.map((slot) => {
      const rel = eq[slot];
      if (!rel) {
        return `<div class="vm-worn-row is-empty">
          <div class="vm-wr-slot">${slot}</div>
          <div class="vm-wr-body"><small>未穿戴圣物</small></div>
        </div>`;
      }
      return `<div class="vm-worn-row is-supreme-relic">
        <div class="vm-wr-top">
          <span class="vm-wr-slot">${slot} · Lv.${rel.level}</span>
          <span class="vm-supreme-badge">无上</span>
        </div>
        <div class="vm-wr-name">${esc(formatRelicName(rel))}</div>
        <div class="vm-wr-affixes">${rel.affixes.map((a) => `<span>${esc(formatAffixShort(a))}</span>`).join('')}</div>
        <div class="vm-wr-actions">
          <button type="button" class="vm-mini-btn" data-vm-unequip="${slot}">卸下</button>
          <button type="button" class="vm-mini-btn vm-lock-btn${rel.locked ? ' is-locked' : ''}" data-vm-lock="${rel.id}" title="${rel.locked ? '已锁定' : '点击锁定'}">${rel.locked ? LOCK_ICON_SVG : UNLOCK_ICON_SVG}</button>
        </div>
      </div>`;
    }).join('');

    const filtered = st.bag.filter((r) => {
      if (this.filterSlots.size > 0 && !this.filterSlots.has(r.slot)) return false;
      if (this.filterSets.size > 0 && !this.filterSets.has(r.setName)) return false;
      if (this.filterPrefixes.size > 0 && !this.filterPrefixes.has(r.prefix)) return false;
      return true;
    });

    const getAffixSum = (affixes: Array<{ stat: RelicStatKey; value: number }>, stat: RelicStatKey) =>
      affixes.reduce((sum, a) => sum + (a.stat === stat ? Number(a.value) || 0 : 0), 0);

    const sorted = filtered.slice();
    if (this.sortBy === 'level_desc') {
      sorted.sort((a, b) => b.level - a.level);
    } else if (this.sortBy === 'level_asc') {
      sorted.sort((a, b) => a.level - b.level);
    } else if (this.sortBy !== 'default') {
      const statKey = this.sortBy;
      sorted.sort((a, b) => {
        const diff = getAffixSum(b.affixes, statKey) - getAffixSum(a.affixes, statKey);
        return diff !== 0 ? diff : b.level - a.level;
      });
    }

    const cardsHtml = sorted.length
      ? sorted
          .map((r) => {
            const worn = eqIds.has(r.id);
            const upCost = r.level < 6 ? RELIC_UPGRADE_COST[r.level] : 0;
            const salvageGain = RELIC_SALVAGE_YIELD[r.level] || 1;
            const selected = this.selectedRelicId === r.id;
            const isLocked = !!r.locked;
            return `<div class="vm-relic-card is-supreme-relic${worn ? ' is-worn' : ''}${selected ? ' is-sel' : ''}${isLocked ? ' is-locked' : ''}" data-vm-select="${r.id}">
              <div class="vm-rc-top">
                <b class="vm-rc-name">${esc(formatRelicName(r))}</b>
                <span class="vm-rc-badges">
                  ${worn ? '<span class="vm-worn-tag">已穿戴</span>' : ''}
                  <span class="vm-supreme-badge">无上</span>
                </span>
              </div>
              <div class="vm-rc-affixes">
                ${r.affixes.map((a) => `<span>${esc(formatAffixShort(a))}</span>`).join('')}
              </div>
              <div class="vm-rc-actions">
                ${
                  worn
                    ? `<button type="button" class="vm-mini-btn" data-vm-unequip="${r.slot}">卸下</button>`
                    : `<button type="button" class="vm-mini-btn is-primary" data-vm-equip="${r.id}">穿戴</button>`
                }
                ${
                  r.level < 6
                    ? `<button type="button" class="vm-mini-btn is-gold" data-vm-upgrade="${r.id}"${st.relicDust < upCost ? ' disabled' : ''}>升级(${upCost})</button>`
                    : `<span class="vm-max-tag">满级</span>`
                }
                <button type="button" class="vm-mini-btn is-danger" data-vm-salvage="${r.id}"${worn || isLocked ? ' disabled' : ''}>分解(+${salvageGain})</button>
                <button type="button" class="vm-mini-btn vm-lock-btn${isLocked ? ' is-locked' : ''}" data-vm-lock="${r.id}" title="${isLocked ? '点击解锁' : '点击锁定防误分解'}">${isLocked ? LOCK_ICON_SVG : UNLOCK_ICON_SVG}</button>
              </div>
            </div>`;
          })
          .join('')
      : `<div class="vm-pull-empty">暂无符合条件的圣物 · 前往「封壤破启」获取</div>`;

    return `
      <div class="vm-relics-stage" data-vm-scroll="inventory">
        <aside class="vm-relics-worn-col" data-vm-scroll="worn">
          <details class="vm-guide">
            <summary>圣物指南 · 名称、套装与强化</summary>
            <p><b>怎么看名称？</b> 以「${RELIC_PREFIXES[0]}辉耀之冠1级」为例，${RELIC_PREFIXES[0]}是前缀，辉耀是套装，之冠是部位，1 级是强化等级。可在封壤破启中抽取圣物，每件有 4 条属性，穿戴后生效。</p>
            <p><b>怎么配套？</b> 冠、衣、裤、鞋、带各穿一件同套圣物即可共鸣，前缀可以不同。效果按五件中最低等级计算，优先升级等级最低的那件。例如辉耀套最低 2 级，每累计在线 1 小时可获 2 件随机奇点物品。</p>
            <p><b>怎么强化？</b> 分解闲置圣物获得覆土圣骸，想保留的先锁定。点击卡片上的「升级」，从 1 级升到 6 级依次消耗 ${Object.values(RELIC_UPGRADE_COST).join('、')} 个圣骸，每次随机提升两条不同属性。分解无法全额返还材料。</p>
            <p><b>满级后怎么选？</b> 同套五件全部 6 级后，看重复最多的前缀。相同前缀有 2、3、4、5 件时，总收益分别乘以 10、1,000、100 万、1 万亿。</p>
          </details>
          <div class="vm-col-title">共鸣与加成</div>
          <div class="vm-worn-res">${this.renderResonanceHtml()}</div>
          <div class="vm-stat-totals">${this.renderStatTotalsHtml()}</div>
          <div class="vm-col-title is-sub">已穿戴圣物</div>
          <div class="vm-worn-stack">${wornColumnHtml}</div>
        </aside>
        <section class="vm-relics-bag-col">
          <div class="vm-relics-toolbar">
            <div class="vm-filter-row">
              <span class="vm-filter-lbl">部位</span>
              ${RELIC_SLOTS.map((s) => {
                const on = this.filterSlots.has(s);
                return `<button type="button" class="vm-check-btn${on ? ' active' : ''}" data-vm-fslot="${s}" role="checkbox" aria-checked="${on}"><span class="vm-chk-box">${on ? '✓' : ''}</span><span>${s}</span></button>`;
              }).join('')}
              ${this.filterSlots.size > 0 ? `<button type="button" class="vm-clear-filter-btn" data-vm-clear="slot">清空</button>` : ''}
            </div>
            <div class="vm-filter-row">
              <span class="vm-filter-lbl">套装</span>
              ${RELIC_SETS.map((s) => {
                const on = this.filterSets.has(s);
                return `<button type="button" class="vm-check-btn${on ? ' active' : ''}" data-vm-fset="${s}" role="checkbox" aria-checked="${on}"><span class="vm-chk-box">${on ? '✓' : ''}</span><span>${s}</span></button>`;
              }).join('')}
              ${this.filterSets.size > 0 ? `<button type="button" class="vm-clear-filter-btn" data-vm-clear="set">清空</button>` : ''}
            </div>
            <div class="vm-filter-row">
              <span class="vm-filter-lbl">前缀</span>
              ${RELIC_PREFIXES.map((p) => {
                const on = this.filterPrefixes.has(p);
                return `<button type="button" class="vm-check-btn${on ? ' active' : ''}" data-vm-fprefix="${p}" role="checkbox" aria-checked="${on}"><span class="vm-chk-box">${on ? '✓' : ''}</span><span>${p}</span></button>`;
              }).join('')}
              ${this.filterPrefixes.size > 0 ? `<button type="button" class="vm-clear-filter-btn" data-vm-clear="prefix">清空</button>` : ''}
            </div>
            <div class="vm-sort-bar">
              <span class="vm-filter-lbl">排序</span>
              <select class="vm-sort-select" data-vm-sort="1" aria-label="圣物排序方式">
                <option value="default"${this.sortBy === 'default' ? ' selected' : ''}>默认排序（获取顺序）</option>
                <option value="level_desc"${this.sortBy === 'level_desc' ? ' selected' : ''}>圣物等级 · 高 → 低</option>
                <option value="level_asc"${this.sortBy === 'level_asc' ? ' selected' : ''}>圣物等级 · 低 → 高</option>
                ${(Object.keys(RELIC_STAT_META) as RelicStatKey[])
                  .map((k) => `<option value="${k}"${this.sortBy === k ? ' selected' : ''}>词条：${RELIC_STAT_META[k].label} · 高 → 低</option>`)
                  .join('')}
              </select>
              <span class="vm-sort-count">匹配 <b>${sorted.length}</b> / ${st.bag.length}</span>
            </div>
          </div>
          <div class="vm-relics-grid" data-vm-scroll="relics">${cardsHtml}</div>
        </section>
      </div>
    `;
  }

  private bindEvents() {
    this.host.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;

      const tabBtn = t.closest<HTMLElement>('[data-vm-tab]');
      if (tabBtn?.dataset.vmTab) {
        this.tab = tabBtn.dataset.vmTab as VMTab;
        this.render();
        return;
      }

      const toggleHomeBtn = t.closest<HTMLElement>('[data-vm-toggle-home]');
      if (toggleHomeBtn) {
        const next = !getVeinMasterState().showOnHome;
        setShowOnHome(next);
        this.host.querySelectorAll<HTMLElement>('[data-vm-toggle-home]').forEach((btn) => {
          btn.classList.toggle('is-on', next);
          const b = btn.querySelector('b');
          if (b) b.textContent = next ? '开' : '关';
        });
        return;
      }

      const zoom = t.closest<HTMLElement>('[data-zoom]');
      if (zoom) {
        zoom.textContent = zoom.parentElement?.classList.toggle('zoom-face') ? '全身' : '脸部特写';
        return;
      }
      const section=t.closest<HTMLElement>('[data-section]');
      if(section){
        const panel=this.host.querySelector<HTMLElement>('.doll-options')!;
        const target=panel.querySelector<HTMLElement>(`[data-part-section="${section.dataset.section}"]`)!;
        panel.scrollTop+=target.getBoundingClientRect().top-panel.getBoundingClientRect().top-4;
        this.host.querySelectorAll('[data-section]').forEach(el=>el.classList.toggle('active',el===section));
        return;
      }
      if(t.closest('[data-random]')){
        const pick=<T>(values:T[])=>values[Math.floor(Math.random()*values.length)];
        const gender=Math.random()<0.5?'female':'male';
        const base=gender==='female'?SCOUT_LOOK:RANGER_LOOK;
        const patch:Record<string,string>={...base,gender};
        for(const s of PAPERDOLL_SLOTS){
          if(s.key==='gender'||(s.genderOnly&&s.genderOnly!==gender))continue;
          const keys=Object.keys(s.options);
          const noneRate=s.key==='hat'||s.key==='faceAccessory'||s.key==='back'?0.65:s.key==='offhand'?0.5:0.25;
          if(keys.includes('none')&&Math.random()<noneRate)patch[s.key]='none';
          else patch[s.key]=pick(keys.filter(k=>k!=='none'));
        }
        patch.hairColor=pick(palettes.hairStyle[2]);
        patch.capeColor=pick(palettes.cape[2]);
        patch.outfitColor=pick(palettes.outfitStyle[2]);
        patch.skinTone=pick(palettes.gender[2]);
        patch.eyeColor=pick(palettes.eyeShape[2]);
        patch.carry='hand';
        this.original=getVeinMasterState().look;
        this.draft={...this.original,...patch};
        this.view2d?.updateLook(this.draft);
        const customBox=this.host.querySelector<HTMLElement>('#vmCustomPanel');
        if(customBox)customBox.innerHTML=this.renderCustomizerHtml();
        this.updateLookSummaryOnly();
        return;
      }
      const lookBtn = t.closest<HTMLElement>('[data-vm-look]');
      if (lookBtn?.dataset.vmLook && lookBtn.dataset.vmVal) {
        const genderChanged = lookBtn.dataset.vmLook === 'gender' && this.preview.gender !== lookBtn.dataset.vmVal;
        const next = { ...this.preview, [lookBtn.dataset.vmLook]: lookBtn.dataset.vmVal };
        if(genderChanged){
          const targetBase = next.gender === 'female' ? SCOUT_LOOK : RANGER_LOOK;
          next.hairStyle = targetBase.hairStyle;
          next.outfitStyle = targetBase.outfitStyle;
          next.beard = targetBase.beard;
          next.eyeShape = targetBase.eyeShape;
        }
        this.original = getVeinMasterState().look;
        this.draft = next;
        this.view2d?.updateLook(next);
        if (genderChanged) {
          const customBox = this.host.querySelector<HTMLElement>('#vmCustomPanel');
          if (customBox) customBox.innerHTML = this.renderCustomizerHtml();
        }
        this.updateLookSummaryOnly();
        return;
      }
      if (t.closest('[data-undo], [data-commit]')) {
        if (t.closest('[data-commit]')) {
          if (!this.draft || this.original !== getVeinMasterState().look ||
              !window.confirm('消耗 1 点岁痕重铸，保存当前形象？')) return;
          if (!updateCharacterLook(this.draft)) {
            window.alert('暂时无法保存。请检查存档状态和重铸点数。');
            return;
          }
        }
        this.draft = undefined;
        this.view2d?.updateLook(this.preview);
        const customBox = this.host.querySelector<HTMLElement>('#vmCustomPanel');
        if (customBox) customBox.innerHTML = this.renderCustomizerHtml();
        this.updateLookSummaryOnly();
        return;
      }

      const gotoSlot = t.closest<HTMLElement>('[data-vm-goto-slot]');
      if (gotoSlot?.dataset.vmGotoSlot) {
        this.filterSlots.clear();
        this.filterSlots.add(gotoSlot.dataset.vmGotoSlot as RelicSlot);
        this.tab = 'relics';
        this.render();
        return;
      }

      const pullBtn = t.closest<HTMLElement>('[data-vm-pull]');
      if (pullBtn?.dataset.vmPull) {
        const times = Number(pullBtn.dataset.vmPull) === 10 ? 10 : 1;
        const res = pullGacha(times);
        if (!res.ok) {
          window.toast?.('破启失败', '#ff6e6e', res.msg);
          return;
        }
        this.lastPulls = res.results;
        const relicHits = res.results.filter((x) => x.kind === 'relic').length;
        if (relicHits > 0) {
          window.toast?.(`封壤破启 · 获得 ${relicHits} 件无上圣物`, '#ffcf5c', '可在「圣物匣」中穿戴、锁定与强化');
        }
        this.render();
        this.showGachaRevealOverlay(res.results);
        return;
      }

      const eqBtn = t.closest<HTMLElement>('[data-vm-equip]');
      if (eqBtn?.dataset.vmEquip) {
        equipRelic(eqBtn.dataset.vmEquip);
        this.renderBodyPreserveScroll();
        return;
      }

      const uneqBtn = t.closest<HTMLElement>('[data-vm-unequip]');
      if (uneqBtn?.dataset.vmUnequip) {
        unequipRelicSlot(uneqBtn.dataset.vmUnequip as RelicSlot);
        this.renderBodyPreserveScroll();
        return;
      }

      const lockBtn = t.closest<HTMLElement>('[data-vm-lock]');
      if (lockBtn?.dataset.vmLock) {
        toggleRelicLock(lockBtn.dataset.vmLock);
        this.renderBodyPreserveScroll();
        return;
      }

      const upBtn = t.closest<HTMLElement>('[data-vm-upgrade]');
      if (upBtn?.dataset.vmUpgrade) {
        const out = upgradeRelic(upBtn.dataset.vmUpgrade);
        if (out.ok && out.boosted) {
          const detail = out.boosted.map((b) => formatAffixShort(b)).join(' · ');
          window.toast?.(`圣物升级成功 · ${out.msg}`, '#ffcf5c', `随机强化：${detail}`);
        } else if (!out.ok) {
          window.toast?.('无法升级', '#ff6e6e', out.msg);
        }
        this.renderBodyPreserveScroll();
        return;
      }

      const salBtn = t.closest<HTMLElement>('[data-vm-salvage]');
      if (salBtn?.dataset.vmSalvage) {
        const out = salvageRelic(salBtn.dataset.vmSalvage);
        if (out.ok) {
          window.toast?.('已分解圣物', '#7cd1ff', out.msg);
        } else {
          window.toast?.('无法分解', '#ff6e6e', out.msg);
        }
        this.renderBodyPreserveScroll();
        return;
      }

      const clearBtn = t.closest<HTMLElement>('[data-vm-clear]');
      if (clearBtn?.dataset.vmClear) {
        if (clearBtn.dataset.vmClear === 'slot') this.filterSlots.clear();
        else if (clearBtn.dataset.vmClear === 'set') this.filterSets.clear();
        else if (clearBtn.dataset.vmClear === 'prefix') this.filterPrefixes.clear();
        this.renderBodyPreserveScroll();
        return;
      }

      const fSlot = t.closest<HTMLElement>('[data-vm-fslot]');
      if (fSlot?.dataset.vmFslot) {
        const val = fSlot.dataset.vmFslot as RelicSlot;
        if (this.filterSlots.has(val)) this.filterSlots.delete(val);
        else this.filterSlots.add(val);
        this.renderBodyPreserveScroll();
        return;
      }

      const fSet = t.closest<HTMLElement>('[data-vm-fset]');
      if (fSet?.dataset.vmFset) {
        const val = fSet.dataset.vmFset as RelicSetName;
        if (this.filterSets.has(val)) this.filterSets.delete(val);
        else this.filterSets.add(val);
        this.renderBodyPreserveScroll();
        return;
      }

      const fPrefix = t.closest<HTMLElement>('[data-vm-fprefix]');
      if (fPrefix?.dataset.vmFprefix) {
        const val = fPrefix.dataset.vmFprefix as RelicPrefix;
        if (this.filterPrefixes.has(val)) this.filterPrefixes.delete(val);
        else this.filterPrefixes.add(val);
        this.renderBodyPreserveScroll();
        return;
      }

      const selCard = t.closest<HTMLElement>('[data-vm-select]');
      if (selCard?.dataset.vmSelect) {
        this.selectedRelicId = selCard.dataset.vmSelect;
        this.host.querySelectorAll('.vm-relic-card').forEach((c) => {
          c.classList.toggle('is-sel', (c as HTMLElement).dataset.vmSelect === this.selectedRelicId);
        });
      }
    });

    this.host.addEventListener('change', (e) => {
      const target = e.target as HTMLSelectElement | HTMLInputElement | null;
      if (target && target.matches('select[data-vm-sort]')) {
        this.sortBy = target.value as typeof this.sortBy;
        this.renderBodyPreserveScroll();
        return;
      }
      if (target && target.matches('input[data-vm-scale]')) {
        const pct = Math.max(30, Math.min(300, Math.round(Number(target.value) || 100)));
        const readout = this.host.querySelector<HTMLElement>('#vmScaleReadout');
        if (readout) readout.textContent = `${pct}%`;
        setHomeScale(pct / 100);
      }
    });

    this.host.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement | null;
      if (target && target.matches('input[data-vm-scale]')) {
        const pct = Math.max(30, Math.min(300, Math.round(Number(target.value) || 100)));
        const readout = this.host.querySelector<HTMLElement>('#vmScaleReadout');
        if (readout) readout.textContent = `${pct}%`;
        // Live visual preview without triggering full re-render on every drag tick
        const wrap = document.getElementById('vmHomeWrap');
        if (wrap) {
          wrap.style.setProperty('--vm-home-scale', String(pct / 100));
        }
      }
    });
  }

  public dispose() {
    this.unsub?.();
    this.view2d?.dispose();
    this.view2d = null;
  }
}
