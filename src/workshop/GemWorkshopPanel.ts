import { itemPixel } from '../ui/pixelIcons';
/**
 * 宝石工坊 (Gem Workshop) UI Panel — replaces 宝石巧弈.
 * Displays concrete randomly generated gem combinations per shelf offer (without disclosing equivalent math),
 * letting the player decide whether to collect & craft or skip until the next 8h Singularity clock refresh.
 */

import {
  MAX_WORKSHOP_SLOTS,
  computeCraftDurationMs,
  getSlotExpandChance,
  matchRecipeToPlayerGems,
  sumRecipeEquivalent,
  type WorkshopCraftJob,
  type WorkshopOffer
} from './gemWorkshopLogic';
import {
  claimWorkshopJob,
  ensureWorkshopRefreshed,
  getGemWorkshopState,
  getWorkshopRefreshRemainingMs,
  instantFinishWorkshopJob,
  startWorkshopCraft,
  subscribeGemWorkshop
} from './gemWorkshopSystem';

const COLOR_META: Record<string, { name: string; hex: string }> = {
  r: { name: '红', hex: '#ff5c72' },
  b: { name: '蓝', hex: '#4aa3ff' },
  g: { name: '绿', hex: '#4ee08a' },
  y: { name: '黄', hex: '#ffd154' },
  p: { name: '紫', hex: '#c078ff' },
  k: { name: '黑', hex: '#94a0b2' }
};

const RARITY_BADGE: Record<string, { label: string; color: string }> = {
  normal: { label: '普通', color: '#cfd8dc' },
  rare: { label: '稀有', color: '#64b5f6' },
  epic: { label: '史诗', color: '#ce93d8' },
  legend: { label: '传说', color: '#ffb74d' },
  artifact: { label: '至宝', color: '#ff6b6b' },
  unique: { label: '圣物', color: '#ff85b3' }
};

function fmtCountdown(ms: number): string {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function fmtCraftTime(ms: number): string {
  const totalMin = Math.round(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0 && m > 0) return `${h}小时${m}分`;
  if (h > 0) return `${h}小时`;
  return `${m}分钟`;
}

function escapeHtml(s: string): string {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export class GemWorkshopPanel {
  private container: HTMLElement;
  private unsub: (() => void) | null = null;
  private tickTimer: number | null = null;
  private readonly scroll = document.createElement('div');
  private lastBagSig = '';
  private hadAmber = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.scroll.className = 'gw-root gw-scroll';
    this.container.replaceChildren(this.scroll);
    this.bindEvents();
    this.unsub = subscribeGemWorkshop(() => this.render());
    this.tickTimer = window.setInterval(() => this.onTick(), 1000);
    this.render();
  }

  private getPlayerGems(): Array<{ idx: number; c: string; lv: number; lu: number }> {
    const w = window as any;
    const gs = w.gemState?.() || w.state?.gem;
    const arr: any[] = Array.isArray(gs?.gems) ? gs.gems : [];
    return arr.map((g, idx) => ({
      idx,
      c: String(g?.c || 'r'),
      lv: Math.max(1, Math.floor(Number(g?.lv) || 1)),
      lu: Math.max(0, Math.floor(Number(g?.lu) || 0))
    }));
  }

  private getRefreshClockText(): string {
    const w = window as any;
    const st = getGemWorkshopState();
    if (typeof w.singClock === 'function' && st.refreshAt > 0) {
      return w.singClock(st.refreshAt);
    }
    return '04:00/12:00/20:00';
  }

  private onTick() {
    if (!this.container.isConnected || this.container.offsetParent === null) return;
    if (ensureWorkshopRefreshed(false)) {
      this.render();
      return;
    }

    const remEl = this.container.querySelector('#gwRefreshCd');
    if (remEl) remEl.textContent = fmtCountdown(getWorkshopRefreshRemainingMs());

    const now = typeof (window as any).gameNow === 'function' ? (window as any).gameNow() : Date.now();
    const st = getGemWorkshopState();
    let flippedReady = false;
    for (const job of st.jobs) {
      const card = this.container.querySelector<HTMLElement>(`[data-gw-job="${job.id}"]`);
      if (!card) continue;
      const cd = card.querySelector('.gw-job-cd');
      const bar = card.querySelector<HTMLElement>('.gw-job-bar-fill');
      const left = Math.max(0, job.endsAt - now);
      const pct = Math.min(100, Math.max(0, ((job.durationMs - left) / Math.max(1, job.durationMs)) * 100));
      if (cd) cd.textContent = left <= 0 ? '制作完成！' : fmtCountdown(left);
      if (bar) bar.style.width = `${pct.toFixed(1)}%`;
      if (left <= 0 && !card.classList.contains('is-ready')) {
        flippedReady = true;
      }
    }
    if (flippedReady) {
      this.render();
      return;
    }

    const curBagSig = this.getPlayerGems()
      .map((g) => `${g.c}${g.lv}:${g.lu}`)
      .join(',');
    if (curBagSig !== this.lastBagSig || this.hadAmber !== (Number((window as any).state?.momentAmber) > 0)) {
      this.render();
    }
  }

  private bindEvents() {
    this.container.addEventListener('click', (ev) => {
      const target = ev.target as HTMLElement | null;
      if (!target) return;

      const craftBtn = target.closest<HTMLElement>('[data-gw-craft-slot]');
      if (craftBtn) {
        const slotIndex = Number(craftBtn.dataset.gwCraftSlot);
        const res = startWorkshopCraft(slotIndex);
        if (!res.ok) {
          (window as any).toast?.(res.msg, '#ff6b6b');
          return;
        }
        this.render();
        return;
      }

      const instantBtn = target.closest<HTMLElement>('[data-gw-act="instant"]');
      if (instantBtn) {
        const jobId = instantBtn.dataset.gwJobId;
        if (!jobId) return;
        const res = instantFinishWorkshopJob(jobId);
        if (!res.ok) (window as any).toast?.(res.msg, '#ff6b6b');
        this.render();
        return;
      }

      const claimBtn = target.closest<HTMLElement>('[data-gw-act="claim"]');
      if (claimBtn) {
        const jobId = claimBtn.dataset.gwJobId;
        if (!jobId) return;
        const res = claimWorkshopJob(jobId);
        if (!res.ok) (window as any).toast?.(res.msg, '#ff6b6b');
        this.render();
      }
    });
  }

  private renderOfferCard(
    o: WorkshopOffer,
    playerGems: Array<{ idx: number; c: string; lv: number; lu: number }>,
    slotsFull: boolean
  ): string {
    const badge = RARITY_BADGE[o.rarity] || RARITY_BADGE.normal;
    const guaranteeTag = o.slotIndex === 0 || o.slotIndex === 1 ? `<span class="gw-fixed-tag">必刷</span>` : `<span class="gw-rand-tag">随机</span>`;
    // Always derive clean subtitle without disclosing legacy internal 当量 math
    const cleanSub =
      o.kind === 'invite'
        ? '探脉长祈愿券'
        : o.kind === 'junk'
          ? `${(RARITY_BADGE[o.junkRarity || o.rarity] || RARITY_BADGE.normal).label}杂物`
          : o.kind === 'relic'
            ? '75% 得圣物 · 25% 得覆土圣骸'
            : `奇点商品${o.singCost ? `（价值 ${o.singCost} 点）` : ''}`;

    const recipe = Array.isArray(o.recipe) ? o.recipe : [];
    const match = matchRecipeToPlayerGems(recipe, playerGems);
    const estMs = computeCraftDurationMs(Math.max(1, sumRecipeEquivalent(recipe) || o.minEq));

    const recipeChips = match.rows
      .map((row) => {
        const cm = COLOR_META[row.color] || COLOR_META.r;
        return `<div class="gw-req-chip ${row.ok ? 'is-ok' : 'is-miss'}" style="--gc:${cm.hex}">
          ${itemPixel('gem_' + row.color, 16)}
          <b>${cm.name} Lv.${row.lv}</b>
          <span class="gw-req-cnt">${row.have}/${row.need}</span>
        </div>`;
      })
      .join('');

    const btnDisabled = o.purchased || slotsFull || !match.satisfied;
    const btnText = o.purchased
      ? '本轮已兑换'
      : slotsFull
        ? '制作槽已满'
        : match.satisfied
          ? `提交配方制作（${fmtCraftTime(estMs)}）`
          : '宝石未凑齐';

    return `
      <div class="gw-slot-card ${o.purchased ? 'is-done' : ''} ${match.satisfied && !o.purchased ? 'is-ready' : ''}" style="--gw-accent:${badge.color}">
        <div class="gw-slot-top">
          <span class="gw-slot-badge" style="color:${badge.color};border-color:${badge.color}66">${badge.label}</span>
          ${guaranteeTag}
        </div>
        <div class="gw-slot-hero">
          <span class="gw-slot-ico">${escapeHtml(o.icon)}</span>
          <div class="gw-slot-copy">
            <div class="gw-slot-name">${escapeHtml(o.label)}</div>
            <div class="gw-slot-sub">${escapeHtml(cleanSub)}</div>
          </div>
        </div>
        <div class="gw-req-block">
          <div class="gw-req-head">
            <span>所需宝石组合</span>
            <small>耗时 ${fmtCraftTime(estMs)}</small>
          </div>
          <div class="gw-req-list">${recipeChips || '<span class="gw-gem-empty">无需求</span>'}</div>
        </div>
        <div class="gw-slot-foot-action">
          <button type="button" class="gw-slot-btn ${match.satisfied && !o.purchased && !slotsFull ? 'is-can-craft' : ''}" data-gw-craft-slot="${o.slotIndex}" ${btnDisabled ? 'disabled' : ''}>
            ${btnText}
          </button>
        </div>
      </div>
    `;
  }

  private renderJobCard(job: WorkshopCraftJob, now: number, amberCount: number): string {
    const left = Math.max(0, job.endsAt - now);
    const ready = left <= 0;
    const pct = Math.min(100, Math.max(0, ((job.durationMs - left) / Math.max(1, job.durationMs)) * 100));
    const badge = RARITY_BADGE[job.rarity] || RARITY_BADGE.normal;
    const canInstant = !ready && amberCount >= 1;
    return `
      <div class="gw-job-card ${ready ? 'is-ready' : ''}" data-gw-job="${escapeHtml(job.id)}" style="--gw-accent:${badge.color}">
        <div class="gw-job-head">
          <span class="gw-job-ico">${escapeHtml(job.icon)}</span>
          <div class="gw-job-info">
            <div class="gw-job-name">${escapeHtml(job.label)}</div>
            <div class="gw-job-meta">总耗时 ${fmtCraftTime(job.durationMs)}${job.kind === 'relic' ? ' · 75% 成' : ''}</div>
          </div>
          <span class="gw-job-cd">${ready ? '制作完成！' : fmtCountdown(left)}</span>
        </div>
        <div class="gw-job-bar"><div class="gw-job-bar-fill" style="width:${pct.toFixed(1)}%"></div></div>
        <div class="gw-job-actions">
          ${
            ready
              ? `<button type="button" class="gw-claim-btn" data-gw-act="claim" data-gw-job-id="${escapeHtml(job.id)}">领取成果</button>`
              : `<button type="button" class="gw-instant-btn${canInstant ? ' is-ready' : ''}" data-gw-act="instant" data-gw-job-id="${escapeHtml(job.id)}" ${canInstant ? '' : 'disabled'} data-hud-tip="消耗 1 枚瞬光珀立即完成当前制作">立即完成 · 1 瞬光珀</button>`
          }
        </div>
      </div>
    `;
  }

  public render() {
    ensureWorkshopRefreshed(false);
    const st = getGemWorkshopState();
    const gems = this.getPlayerGems();
    this.lastBagSig = gems.map((g) => `${g.c}${g.lv}:${g.lu}`).join(',');
    const now = typeof (window as any).gameNow === 'function' ? (window as any).gameNow() : Date.now();
    const slotsFull = st.jobs.length >= st.maxSlots;
    const nextChance = getSlotExpandChance(st.maxSlots);
    const ruleTip =
      '• 刷新规则：每 8 小时与奇点商店同步自然刷新（北京时间 04:00 / 12:00 / 20:00）。\n' +
      '• 槽位概率：前 2 格必刷星酌邀约与杂物（各 1–3 个）；后 2 格独立随机（10% 邀约 / 20% 杂物 / 30% 1级随机圣物 / 40% 奇点商品）。\n' +
      '• 配方机制：每次刷新随机生成固定宝石组合（不检测背包库存），玩家可自行决定凑齐兑换或等待下次刷新。\n' +
      '• 消耗优先：同色同级有多颗宝石时，自动优先消耗光泽度较低的宝石。\n' +
      '• 圣物风险：兑换 1 级随机圣物 75% 成功，25% 失败返还 4–8 个覆土圣骸。\n' +
      '• 槽位扩充：初始 2 格，最多 6 格；使用「灵光乍现」概率扩充（2→3: 50%，3→4: 25%，4→5: 12.5%，5→6: 6.25%）。';

    const amberCount = Math.max(0, Math.floor(Number((window as any).state?.momentAmber) || 0));
    this.hadAmber = amberCount > 0;
    const lockedSlots = Math.max(0, MAX_WORKSHOP_SLOTS - st.maxSlots);
    const emptyActive = Math.max(0, st.maxSlots - st.jobs.length);
    const jobsHtml = [
      ...st.jobs.map((j) => this.renderJobCard(j, now, amberCount)),
      ...Array.from({ length: emptyActive }).map(
        () => `<div class="gw-job-empty"><span>空闲制作槽</span><small>凑齐上方配方后点击制作</small></div>`
      ),
      ...Array.from({ length: lockedSlots }).map(
        (_, i) => `<div class="gw-job-locked"><span>未解锁槽位 #${st.maxSlots + i + 1}</span><small>使用「灵光乍现」概率开启${i === 0 && nextChance > 0 ? `（${(nextChance * 100).toFixed(nextChance * 100 % 1 === 0 ? 0 : 2)}%）` : ''}</small></div>`
      )
    ].join('');

    // Keep the scrolling element alive across inventory changes and job completion.
    this.scroll.innerHTML = `
          <div class="gw-banner">
            <div class="gw-banner-left">
              <div class="gw-title">宝石工坊 <span class="hud-info-dot" data-hud-tip="${escapeHtml(ruleTip)}" aria-label="规则说明">?</span></div>
              <div class="gw-sub">按随机配方凑齐宝石，换取星酌邀约、杂物、1级圣物与奇点商品</div>
            </div>
            <div class="gw-banner-stats">
              <div class="gw-stat-chip">
                <span>下次刷新（${escapeHtml(this.getRefreshClockText())}）</span>
                <b id="gwRefreshCd">${fmtCountdown(getWorkshopRefreshRemainingMs())}</b>
              </div>
              <div class="gw-stat-chip">
                <span>制作槽</span>
                <b>${st.jobs.length} / ${st.maxSlots} <small>(上限 ${MAX_WORKSHOP_SLOTS})</small></b>
              </div>
              <div class="gw-stat-chip">
                <span>已完成制作</span>
                <b>${st.stats.completedCrafts} 次</b>
              </div>
            </div>
          </div>

          <div class="gw-section-head"><span>本轮委托 · 4 槽位</span><small>优先消耗低光泽宝石 · 错过等待下次刷新</small></div>
          <div class="gw-shelf-grid">
            ${st.shelf.map((o) => this.renderOfferCard(o, gems, slotsFull)).join('')}
          </div>

          <div class="gw-section-head"><span>制作队列 · ${st.maxSlots} / ${MAX_WORKSHOP_SLOTS} 槽已解锁</span><small>离线期间照常倒计时</small></div>
          <div class="gw-jobs-grid">
            ${jobsHtml}
          </div>
    `;
  }

  public dispose() {
    this.unsub?.();
    if (this.tickTimer) clearInterval(this.tickTimer);
  }
}
