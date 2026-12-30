/**
 * 宝石工坊 (Gem Workshop) runtime bridge.
 * Syncs with `window.state.gemWorkshop`, aligns 8h refresh strictly to Singularity Shop (`singNextRefreshAt`),
 * deducts gems from `state.gem.gems`, grants invites/junk/singularity items/relics/dust, and hooks 「灵光乍现」 slot expansion.
 */

import {
  cloneWorkshopSave,
  computeCraftDurationMs,
  createDefaultWorkshopSave,
  matchRecipeToPlayerGems,
  normalizeWorkshopSave,
  resolveWorkshopCraftReward,
  rollWorkshopShelf,
  sumRecipeEquivalent,
  tryExpandWorkshopSlot,
  type GemWorkshopSave,
  type JunkRarityKey,
  type WorkshopCraftJob,
  type WorkshopJunkCandidate,
  type WorkshopOffer,
  type WorkshopSingCandidate
} from './gemWorkshopLogic';
import { formatRelicName, grantWorkshopDust, grantWorkshopRelic } from '../vein/veinMasterSystem';

let gwState: GemWorkshopSave = createDefaultWorkshopSave(0);
let hydratedUid: string | null = null;
const listeners = new Set<() => void>();

export function subscribeGemWorkshop(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* ignore */
    }
  });
}

function nowMs(): number {
  const w = window as any;
  return typeof w.gameNow === 'function' ? Number(w.gameNow()) : Date.now();
}

function nextRefreshAt(ts?: number): number {
  const w = window as any;
  const base = ts ?? nowMs();
  if (typeof w.singNextRefreshAt === 'function') {
    return Number(w.singNextRefreshAt(base));
  }
  // Fallback UTC+8 04:00 / 12:00 / 20:00
  const tz = 8 * 3600 * 1000;
  const local = base + tz;
  const dayStart = Math.floor(local / 86400000) * 86400000 - tz;
  for (const h of [4, 12, 20]) {
    const p = dayStart + h * 3600000;
    if (p > base) return p;
  }
  return dayStart + 86400000 + 4 * 3600000;
}

function getJunkCatalog(): WorkshopJunkCandidate[] {
  const w = window as any;
  const list: any[] = Array.isArray(w.WILD_JUNK_ITEMS) ? w.WILD_JUNK_ITEMS : [];
  const validR = new Set(['normal', 'rare', 'epic', 'legend', 'artifact']);
  return list
    .filter((x) => x && typeof x.id === 'string' && validR.has(x.rarity))
    .map((x) => ({
      id: x.id,
      name: x.name || x.shortName || x.id,
      shortName: x.shortName || x.name || x.id,
      icon: x.icon || '📦',
      rarity: x.rarity as JunkRarityKey
    }));
}

function getSingCatalog(): WorkshopSingCandidate[] {
  const w = window as any;
  const drops: any[] = Array.isArray(w.WILD_SINGULARITY_DROP) ? w.WILD_SINGULARITY_DROP : [];
  const singItems = w.SING_ITEMS || {};
  const wildCons = w.WILD_CONSUMABLES || {};
  const out: WorkshopSingCandidate[] = [];
  const seen = new Set<string>();
  for (const d of drops) {
    if (!d?.key || seen.has(d.key)) continue;
    seen.add(d.key);
    const meta = singItems[d.key] || wildCons[d.key] || {};
    const liveCost =
      typeof w.wildSingularityDropCost === 'function'
        ? Number(w.wildSingularityDropCost(d))
        : typeof w.singItemCost === 'function' && singItems[d.key]
          ? Number(w.singItemCost(d.key))
          : Number(d.cost);
    const k = Math.max(1, Math.round(Number.isFinite(liveCost) && liveCost > 0 ? liveCost : 1));
    out.push({
      key: d.key,
      name: meta.name || d.name || d.key,
      icon: meta.icon || '✦',
      cost: k
    });
  }
  return out;
}

function persistToMainState(saveToDisk = true) {
  const w = window as any;
  if (!w.state || typeof w.state !== 'object') return;
  w.state.gemWorkshop = cloneWorkshopSave(gwState);
  if (saveToDisk && !w.saveBlocked && !w._as?.pulling && typeof w.saveGame === 'function') {
    try {
      w.saveGame(false);
    } catch {
      /* ignore */
    }
  }
}

export function ensureWorkshopRefreshed(force = false): boolean {
  const w = window as any;
  if (!w.state) return false;
  const now = nowMs();
  const targetNext = nextRefreshAt(now);
  const need = force || gwState.shelf.length === 0 || gwState.refreshAt <= 0 || now >= gwState.refreshAt;
  if (!need) return false;

  gwState.shelf = rollWorkshopShelf({
    junkPool: getJunkCatalog(),
    singPool: getSingCatalog()
  });
  gwState.refreshAt = targetNext;
  persistToMainState(!w._as?.pulling);
  emit();
  return true;
}

export function syncGemWorkshopFromState(opts: { fromEngine?: boolean } = {}): void {
  const w = window as any;
  if (w.saveBlocked) return;
  if (!opts.fromEngine && w._as?.pulling) return;
  if (!w.state || typeof w.state !== 'object') return;

  const uid: string | null = w.cloudUser?.id || null;
  if (!opts.fromEngine && uid && hydratedUid === uid && gwState.shelf.length > 0) {
    ensureWorkshopRefreshed(false);
    return;
  }

  gwState = normalizeWorkshopSave(w.state.gemWorkshop);
  hydratedUid = uid;
  ensureWorkshopRefreshed(false);
  w.state.gemWorkshop = cloneWorkshopSave(gwState);
  emit();
}

export function resetGemWorkshopForLogout(): void {
  gwState = createDefaultWorkshopSave(0);
  hydratedUid = null;
  emit();
}

export function getGemWorkshopState(): GemWorkshopSave {
  return gwState;
}

export function getWorkshopRefreshRemainingMs(): number {
  return Math.max(0, (gwState.refreshAt || nextRefreshAt()) - nowMs());
}

export function getWorkshopOffer(slotIndex: number): WorkshopOffer | null {
  return gwState.shelf.find((o) => o.slotIndex === slotIndex) || null;
}

export function startWorkshopCraft(
  slotIndex: number
): { ok: boolean; msg: string; job?: WorkshopCraftJob } {
  const w = window as any;
  if (!w.state) return { ok: false, msg: '游戏尚未加载完成' };
  ensureWorkshopRefreshed(false);

  const offer = getWorkshopOffer(slotIndex);
  if (!offer) return { ok: false, msg: '未找到该工坊槽位' };
  if (offer.purchased) return { ok: false, msg: '该槽位本轮已兑换，等待下次刷新' };
  if (gwState.jobs.length >= gwState.maxSlots) {
    return { ok: false, msg: `制作槽已满（${gwState.jobs.length}/${gwState.maxSlots}）` };
  }

  const gs = w.gemState?.() || w.state.gem;
  const bag: Array<{ c: string; lv: number; lu: number }> = Array.isArray(gs?.gems) ? gs.gems : [];
  const indexed = bag.map((g, idx) => ({
    idx,
    c: String(g?.c || 'r'),
    lv: Math.max(1, Math.floor(Number(g?.lv) || 1)),
    lu: Math.max(0, Math.floor(Number(g?.lu) || 0))
  }));

  const match = matchRecipeToPlayerGems(offer.recipe || [], indexed);
  if (!match.satisfied) {
    return { ok: false, msg: '宝石库存不足，未能凑齐该配方组合' };
  }

  const uniq = match.matchedIndices.slice().sort((a, b) => b - a);
  const eqTotal = Math.max(1, sumRecipeEquivalent(offer.recipe || []));

  // Deduct matched gems safely in descending index order (preferring lowest luster)
  for (const idx of uniq) {
    bag.splice(idx, 1);
  }
  if (Array.isArray(w.gemSel)) w.gemSel.length = 0;

  const startedAt = nowMs();
  const durationMs = computeCraftDurationMs(eqTotal);
  const job: WorkshopCraftJob = {
    id: `gw_${startedAt.toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    kind: offer.kind,
    qty: offer.qty,
    label: offer.label,
    icon: offer.icon,
    rarity: offer.rarity,
    eqSpent: eqTotal,
    durationMs,
    startedAt,
    endsAt: startedAt + durationMs,
    ...(offer.junkId ? { junkId: offer.junkId } : {}),
    ...(offer.singKey ? { singKey: offer.singKey } : {}),
    successRate: offer.successRate
  };

  offer.purchased = true;
  gwState.jobs.push(job);
  gwState.stats.totalCrafts += 1;
  gwState.stats.totalEqSpent += eqTotal;
  persistToMainState(true);

  if (typeof w.gemBagKey !== 'undefined') w.gemBagKey = '';
  if (typeof w.gemHeadKey !== 'undefined') w.gemHeadKey = '';
  if (typeof w.renderGem === 'function') {
    try {
      w.renderGem();
    } catch {
      /* ignore */
    }
  }
  if (typeof w.toast === 'function') {
    const mins = Math.round(durationMs / 60000);
    const hrs = mins >= 60 ? `${Math.floor(mins / 60)}小时${mins % 60 ? `${mins % 60}分` : ''}` : `${mins}分钟`;
    w.toast(`🔨 已投料制作：${offer.label}`, '#ffcf5c', `预计 ${hrs}`);
  }
  emit();
  return { ok: true, msg: '已开始制作', job };
}

export function instantFinishWorkshopJob(jobId: string): { ok: boolean; msg: string } {
  const w = window as any;
  if (!w.state) return { ok: false, msg: '游戏尚未加载完成' };
  const job = gwState.jobs.find((j) => j.id === jobId);
  if (!job) return { ok: false, msg: '未找到制作任务' };
  const now = nowMs();
  if (now >= job.endsAt) return { ok: false, msg: '该任务已完成，可直接领取' };

  const amber = Math.max(0, Math.floor(Number(w.state.momentAmber) || 0));
  if (amber < 1) {
    return { ok: false, msg: '瞬光珀不足（需要 1 枚瞬光珀）' };
  }

  w.state.momentAmber = amber - 1;
  job.endsAt = now;
  persistToMainState(true);
  if (typeof w.render === 'function') {
    try { w.render(); } catch { /* ignore */ }
  }
  if (typeof w.toast === 'function') {
    w.toast(`⚡ 消耗 1 瞬光珀 · 「${job.label}」已立即完成`, '#ffd15c');
  }
  emit();
  return { ok: true, msg: '已立即完成，请领取成果' };
}

export function claimWorkshopJob(jobId: string): { ok: boolean; msg: string } {
  const w = window as any;
  const idx = gwState.jobs.findIndex((j) => j.id === jobId);
  if (idx < 0) return { ok: false, msg: '未找到制作任务' };
  const job = gwState.jobs[idx];
  const now = nowMs();
  if (now < job.endsAt) {
    return { ok: false, msg: '尚未制作完成' };
  }

  gwState.jobs.splice(idx, 1);
  gwState.stats.completedCrafts += 1;

  const res = resolveWorkshopCraftReward(job);
  let msg = '';

  if (res.kind === 'invite') {
    const ws = w.wildState?.() || w.state?.wild;
    if (ws) ws.invites = Math.max(0, Math.floor(Number(ws.invites) || 0)) + res.qty;
    gwState.stats.invitesCrafted += res.qty;
    msg = `获得星酌邀约 ×${res.qty}`;
    if (typeof w.toast === 'function') w.toast(`✉️ 工坊完成：${msg}`, '#ffcf5c');
    if (typeof w.renderWild === 'function') {
      try { w.renderWild(); } catch { /* ignore */ }
    }
  } else if (res.kind === 'junk' && res.junkId) {
    const ws = w.wildState?.() || w.state?.wild;
    if (ws) {
      ws.junkInventory = ws.junkInventory || {};
      ws.junkFound = ws.junkFound || {};
      ws.junkReturned = ws.junkReturned || {};
      ws.junkInventory[res.junkId] = (Number(ws.junkInventory[res.junkId]) || 0) + res.qty;
      ws.junkFound[res.junkId] = (Number(ws.junkFound[res.junkId]) || 0) + res.qty;
      ws.junkReturned[res.junkId] = (Number(ws.junkReturned[res.junkId]) || 0) + res.qty;
    }
    msg = `获得 ${job.label}`;
    if (typeof w.toast === 'function') w.toast(`📦 工坊完成：${msg}`, '#7cd1ff');
  } else if (res.kind === 'sing' && res.singKey) {
    const wildCons = w.WILD_CONSUMABLES || {};
    if (wildCons[res.singKey]) {
      const ws = w.wildState?.() || w.state?.wild;
      if (ws && typeof w.wildAddConsumable === 'function') {
        try {
          w.wildAddConsumable(wildCons[res.singKey]);
        } catch {
          ws.consumables = Array.isArray(ws.consumables) ? ws.consumables : [];
          ws.consumables.push({ type: res.singKey, ...wildCons[res.singKey], qty: 1 });
        }
      }
    } else if (w.state) {
      w.state.sing = w.state.sing || {};
      w.state.sing.inv = w.state.sing.inv || {};
      w.state.sing.inv[res.singKey] = (Number(w.state.sing.inv[res.singKey]) || 0) + 1;
      if (typeof w.renderSingShop === 'function') {
        try { w.renderSingShop(); } catch { /* ignore */ }
      }
    }
    msg = `获得奇点商品：${job.label}`;
    if (typeof w.toast === 'function') w.toast(`✦ 工坊完成：${msg}`, '#c788ff');
  } else if (res.kind === 'relic') {
    if (res.success) {
      gwState.stats.relicSuccesses += 1;
      const rel = grantWorkshopRelic();
      msg = `成功锻造圣物：${formatRelicName(rel)}`;
      if (typeof w.toast === 'function') w.toast(`🏺 工坊大成功！`, '#ffcf5c', formatRelicName(rel));
    } else {
      gwState.stats.relicFailures += 1;
      const dust = grantWorkshopDust(res.dustGain || 4);
      msg = `制作失败，回收覆土圣骸 ×${dust}`;
      if (typeof w.toast === 'function') w.toast(`💨 圣物锻造未成`, '#d9b88c', `获得覆土圣骸 ×${dust}`);
    }
  }

  persistToMainState(true);
  if (typeof w.checkAchievements === 'function') {
    try { w.checkAchievements(); } catch { /* ignore */ }
  }
  emit();
  return { ok: true, msg };
}

export function tryExpandSlotFromInspire(): { expanded: boolean; newMaxSlots: number } {
  const w = window as any;
  const res = tryExpandWorkshopSlot(gwState.maxSlots);
  if (res.expanded) {
    gwState.maxSlots = res.newMaxSlots;
    persistToMainState(true);
    if (typeof w.toast === 'function') {
      w.toast(
        `💡✨ 灵光乍现 · 工坊扩容！`,
        '#82eb9c',
        `宝石工坊制作槽永久扩充至 ${res.newMaxSlots} / 6 格`
      );
    }
    if (typeof w.checkAchievements === 'function') {
      try { w.checkAchievements(); } catch { /* ignore */ }
    }
    emit();
  }
  return { expanded: res.expanded, newMaxSlots: res.newMaxSlots };
}

export function installGemWorkshopHooks(): void {
  const w = window as any;
  w.__gemWorkshopSyncFromState = (opts?: { fromEngine?: boolean }) => syncGemWorkshopFromState(opts);
  w.__gemWorkshopResetForLogout = () => resetGemWorkshopForLogout();
  w.__gemWorkshopTryExpandSlot = () => tryExpandSlotFromInspire();
  syncGemWorkshopFromState();
}
