/**
 * Pure game logic for 宝石工坊 (Gem Workshop).
 * Zero DOM/window dependencies so every mathematical rule can be verified via `node:test`.
 */

export type WorkshopOfferKind = 'invite' | 'junk' | 'relic' | 'sing';
export type JunkRarityKey = 'normal' | 'rare' | 'epic' | 'legend' | 'artifact';

export interface WorkshopJunkCandidate {
  id: string;
  name: string;
  shortName?: string;
  icon?: string;
  rarity: JunkRarityKey;
}

export interface WorkshopSingCandidate {
  key: string;
  name: string;
  icon?: string;
  cost: number; // live singularity cost k
}

export type WorkshopGemColor = 'r' | 'b' | 'g' | 'y' | 'p' | 'k';
export const WORKSHOP_GEM_COLORS: WorkshopGemColor[] = ['r', 'b', 'g', 'y', 'p', 'k'];

export interface WorkshopGemReqItem {
  color: WorkshopGemColor;
  lv: number;
  count: number;
}

export interface WorkshopOffer {
  slotIndex: number; // 0..3
  kind: WorkshopOfferKind;
  qty: number; // 1..3 for invite/junk, always 1 for relic/sing
  minEq: number;
  maxEq: number;
  recipe: WorkshopGemReqItem[]; // concrete random gem combination required (hidden eq math)
  label: string;
  icon: string;
  sub: string;
  rarity: string;
  junkId?: string;
  junkRarity?: JunkRarityKey;
  singKey?: string;
  singCost?: number;
  successRate: number; // 1.0 normally, 0.75 for relic
  purchased: boolean;
}

export interface WorkshopCraftJob {
  id: string;
  kind: WorkshopOfferKind;
  qty: number;
  label: string;
  icon: string;
  rarity: string;
  eqSpent: number;
  durationMs: number;
  startedAt: number;
  endsAt: number;
  junkId?: string;
  singKey?: string;
  successRate: number;
}

export interface WorkshopStats {
  totalCrafts: number;
  completedCrafts: number;
  relicSuccesses: number;
  relicFailures: number;
  invitesCrafted: number;
  totalEqSpent: number;
}

export interface GemWorkshopSave {
  version: 1;
  refreshAt: number; // aligned to Singularity Shop 8h Beijing clock
  maxSlots: number; // 2..6
  shelf: WorkshopOffer[];
  jobs: WorkshopCraftJob[];
  stats: WorkshopStats;
}

export const INITIAL_WORKSHOP_SLOTS = 2;
export const MAX_WORKSHOP_SLOTS = 6;
export const WORKSHOP_SHELF_SIZE = 4;
export const CRAFT_MS_PER_EQ = 2 * 60 * 1000; // 2 minutes per gem equivalent
export const RELIC_OFFER_MIN_EQ = 350;
export const RELIC_OFFER_MAX_EQ = 400;
export const RELIC_SUCCESS_RATE = 0.75;
export const RELIC_FAIL_DUST_MIN = 4;
export const RELIC_FAIL_DUST_MAX = 8;

export const INVITE_EQ_MIN = 12;
export const INVITE_EQ_MAX = 18;

export const JUNK_EQ_BY_RARITY: Record<JunkRarityKey, number> = {
  normal: 1,
  rare: 2,
  epic: 4,
  legend: 8,
  artifact: 16
};

export const JUNK_RARITY_LABELS: Record<JunkRarityKey, string> = {
  normal: '普通',
  rare: '稀有',
  epic: '史诗',
  legend: '传说',
  artifact: '至宝'
};

/**
 * Slot expansion probabilities when using Singularity item 「灵光乍现」:
 * 2 -> 3: 50%, 3 -> 4: 25%, 4 -> 5: 12.5%, 5 -> 6: 6.25%
 */
export const SLOT_EXPAND_CHANCES: Record<number, number> = {
  2: 0.5,
  3: 0.25,
  4: 0.125,
  5: 0.0625
};

/**
 * Gem equivalent: Lv.1 = 1, Lv.2 = 2, Lv.3 = 4, ..., Lv.10 = 512
 */
export function gemEquivalent(level: number): number {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  return Math.pow(2, lv - 1);
}

export function sumGemEquivalent(gems: Array<{ lv: number }>): number {
  let total = 0;
  for (const g of gems) {
    total += gemEquivalent(g.lv);
  }
  return total;
}

export function computeCraftDurationMs(eqSpent: number): number {
  const eq = Math.max(1, Math.floor(Number(eqSpent) || 0));
  return eq * CRAFT_MS_PER_EQ;
}

export function formatEqRange(offer: Pick<WorkshopOffer, 'minEq' | 'maxEq'>): string {
  return offer.minEq === offer.maxEq ? `${offer.minEq} 当量` : `${offer.minEq}–${offer.maxEq} 当量`;
}

export function canFulfillOffer(
  offer: Pick<WorkshopOffer, 'minEq' | 'maxEq' | 'purchased'>,
  selectedEq: number
): boolean {
  if (offer.purchased) return false;
  return selectedEq >= offer.minEq && selectedEq <= offer.maxEq;
}

export function getSlotExpandChance(currentMaxSlots: number): number {
  const n = Math.max(INITIAL_WORKSHOP_SLOTS, Math.min(MAX_WORKSHOP_SLOTS, Math.floor(currentMaxSlots)));
  if (n >= MAX_WORKSHOP_SLOTS) return 0;
  return SLOT_EXPAND_CHANCES[n] ?? 0;
}

export function tryExpandWorkshopSlot(
  currentMaxSlots: number,
  rng: () => number = Math.random
): { expanded: boolean; newMaxSlots: number; chance: number } {
  const cur = Math.max(INITIAL_WORKSHOP_SLOTS, Math.min(MAX_WORKSHOP_SLOTS, Math.floor(currentMaxSlots)));
  if (cur >= MAX_WORKSHOP_SLOTS) {
    return { expanded: false, newMaxSlots: MAX_WORKSHOP_SLOTS, chance: 0 };
  }
  const chance = getSlotExpandChance(cur);
  if (rng() < chance) {
    return { expanded: true, newMaxSlots: cur + 1, chance };
  }
  return { expanded: false, newMaxSlots: cur, chance };
}

function randInt(min: number, max: number, rng: () => number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pickOne<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function sumRecipeEquivalent(recipe: WorkshopGemReqItem[]): number {
  let total = 0;
  for (const r of recipe) {
    total += gemEquivalent(r.lv) * Math.max(0, Math.floor(r.count || 0));
  }
  return total;
}

/**
 * Generates a concrete random gem combination whose total equivalent lies inside [minEq, maxEq],
 * without inspecting the player's inventory. Groups duplicates so the recipe stays concise and readable.
 */
export function generateGemRecipeForRange(
  minEq: number,
  maxEq: number,
  rng: () => number = Math.random
): WorkshopGemReqItem[] {
  const lo = Math.max(1, Math.floor(minEq));
  const hi = Math.max(lo, Math.floor(maxEq));
  let rem = randInt(lo, hi, rng);

  const buckets = new Map<string, WorkshopGemReqItem>();
  const colorOrderIdx = (c: WorkshopGemColor) => WORKSHOP_GEM_COLORS.indexOf(c);
  const pickedColors: WorkshopGemColor[] = [];
  let safety = 0;

  while (rem > 0 && safety < 64) {
    safety++;
    // Compute max affordable level capped at 8 so single items stay realistic
    let maxLv = 1;
    while (maxLv < 8 && gemEquivalent(maxLv + 1) <= rem) {
      maxLv++;
    }
    let minLv = 1;
    if (rem >= 128) minLv = Math.min(maxLv, 5);
    else if (rem >= 32) minLv = Math.min(maxLv, 3);
    else if (rem >= 8) minLv = Math.min(maxLv, 2);

    const lv = buckets.size >= 5 ? maxLv : randInt(minLv, maxLv, rng);
    const weight = gemEquivalent(lv);

    // Keep recipes visually compact (prefer up to 4 distinct colors, reuse colors smoothly)
    let color: WorkshopGemColor;
    if (pickedColors.length > 0 && (buckets.size >= 4 || rng() < 0.35)) {
      color = pickOne(pickedColors, rng);
    } else {
      color = pickOne(WORKSHOP_GEM_COLORS, rng);
      if (!pickedColors.includes(color)) pickedColors.push(color);
    }

    const key = `${color}:${lv}`;
    const existing = buckets.get(key);
    if (existing) existing.count += 1;
    else buckets.set(key, { color, lv, count: 1 });
    rem -= weight;
  }

  return Array.from(buckets.values()).sort(
    (a, b) => b.lv - a.lv || colorOrderIdx(a.color) - colorOrderIdx(b.color)
  );
}

export interface RecipeMatchRow {
  color: WorkshopGemColor;
  lv: number;
  need: number;
  have: number;
  ok: boolean;
}

export function matchRecipeToPlayerGems(
  recipe: WorkshopGemReqItem[],
  playerGems: Array<{ idx: number; c: string; lv: number; lu?: number }>
): { satisfied: boolean; matchedIndices: number[]; rows: RecipeMatchRow[] } {
  const used = new Set<number>();
  const matchedIndices: number[] = [];
  const rows: RecipeMatchRow[] = [];
  let satisfied = true;

  for (const req of recipe) {
    const candidates = playerGems
      .filter((g) => g.c === req.color && Math.floor(Number(g.lv) || 1) === req.lv && !used.has(g.idx))
      .sort((a, b) => (a.lu ?? 0) - (b.lu ?? 0) || a.idx - b.idx);
    const have = candidates.length;
    const ok = have >= req.count;
    if (!ok) satisfied = false;
    rows.push({
      color: req.color,
      lv: req.lv,
      need: req.count,
      have,
      ok
    });
    const take = Math.min(have, req.count);
    for (let i = 0; i < take; i++) {
      used.add(candidates[i].idx);
      matchedIndices.push(candidates[i].idx);
    }
  }

  return { satisfied, matchedIndices, rows };
}

export function buildInviteOffer(slotIndex: number, rng: () => number = Math.random): WorkshopOffer {
  const qty = randInt(1, 3, rng);
  const minEq = INVITE_EQ_MIN * qty;
  const maxEq = INVITE_EQ_MAX * qty;
  const recipe = generateGemRecipeForRange(minEq, maxEq, rng);
  return {
    slotIndex,
    kind: 'invite',
    qty,
    minEq,
    maxEq,
    recipe,
    label: `星酌邀约 ×${qty}`,
    icon: '✉️',
    sub: '探脉长祈愿券',
    rarity: 'legend',
    successRate: 1,
    purchased: false
  };
}

export function buildJunkOffer(
  slotIndex: number,
  junkPool: WorkshopJunkCandidate[],
  rng: () => number = Math.random
): WorkshopOffer {
  const fallback: WorkshopJunkCandidate = {
    id: 'junk_filler_normal_01',
    name: '纸杯',
    shortName: '纸杯',
    icon: '🥤',
    rarity: 'normal'
  };
  const picked = junkPool.length ? pickOne(junkPool, rng) : fallback;
  const qty = randInt(1, 3, rng);
  const baseEq = JUNK_EQ_BY_RARITY[picked.rarity] || 1;
  const totalEq = baseEq * qty;
  const rLabel = JUNK_RARITY_LABELS[picked.rarity] || '普通';
  const recipe = generateGemRecipeForRange(totalEq, totalEq, rng);
  return {
    slotIndex,
    kind: 'junk',
    qty,
    minEq: totalEq,
    maxEq: totalEq,
    recipe,
    label: `${picked.shortName || picked.name} ×${qty}`,
    icon: picked.icon || '📦',
    sub: `${rLabel}杂物`,
    rarity: picked.rarity,
    junkId: picked.id,
    junkRarity: picked.rarity,
    successRate: 1,
    purchased: false
  };
}

export function buildRelicOffer(slotIndex: number, rng: () => number = Math.random): WorkshopOffer {
  const recipe = generateGemRecipeForRange(RELIC_OFFER_MIN_EQ, RELIC_OFFER_MAX_EQ, rng);
  return {
    slotIndex,
    kind: 'relic',
    qty: 1,
    minEq: RELIC_OFFER_MIN_EQ,
    maxEq: RELIC_OFFER_MAX_EQ,
    recipe,
    label: '1级随机圣物 ×1',
    icon: '🏺',
    sub: '75% 成功得圣物 · 25% 得 4–8 覆土圣骸',
    rarity: 'unique',
    successRate: RELIC_SUCCESS_RATE,
    purchased: false
  };
}

export function buildSingOffer(
  slotIndex: number,
  singPool: WorkshopSingCandidate[],
  rng: () => number = Math.random
): WorkshopOffer {
  const fallback: WorkshopSingCandidate = {
    key: 'double',
    name: '倍倍加',
    icon: '✌️',
    cost: 1
  };
  const picked = singPool.length ? pickOne(singPool, rng) : fallback;
  const k = Math.max(1, Math.round(Number(picked.cost) || 1));
  const minEq = Math.max(1, 7 * k - 2);
  const maxEq = 7 * k + 2;
  const recipe = generateGemRecipeForRange(minEq, maxEq, rng);
  return {
    slotIndex,
    kind: 'sing',
    qty: 1,
    minEq,
    maxEq,
    recipe,
    label: `${picked.name} ×1`,
    icon: picked.icon || '✦',
    sub: `奇点商品（实时价 ${k} 点）`,
    rarity: 'epic',
    singKey: picked.key,
    singCost: k,
    successRate: 1,
    purchased: false
  };
}

/**
 * Generates the 4 Gem Workshop shelf offers:
 * - Slot 0: 100% 星酌邀约 (qty 1-3)
 * - Slot 1: 100% 杂物 (qty 1-3)
 * - Slot 2 & 3: independent roll -> 10% invite (1-3), 20% junk (1-3), 30% relic (1), 40% sing item (1)
 */
export function rollWorkshopShelf(params: {
  junkPool: WorkshopJunkCandidate[];
  singPool: WorkshopSingCandidate[];
  rng?: () => number;
}): WorkshopOffer[] {
  const rng = params.rng || Math.random;
  const offers: WorkshopOffer[] = [
    buildInviteOffer(0, rng),
    buildJunkOffer(1, params.junkPool, rng)
  ];

  for (let slotIndex = 2; slotIndex < WORKSHOP_SHELF_SIZE; slotIndex++) {
    const r = rng();
    if (r < 0.1) {
      offers.push(buildInviteOffer(slotIndex, rng));
    } else if (r < 0.3) {
      offers.push(buildJunkOffer(slotIndex, params.junkPool, rng));
    } else if (r < 0.6) {
      offers.push(buildRelicOffer(slotIndex, rng));
    } else {
      offers.push(buildSingOffer(slotIndex, params.singPool, rng));
    }
  }
  return offers;
}

export interface CraftResolution {
  kind: WorkshopOfferKind;
  success: boolean;
  dustGain?: number;
  qty: number;
  junkId?: string;
  singKey?: string;
}

export function resolveWorkshopCraftReward(
  job: Pick<WorkshopCraftJob, 'kind' | 'qty' | 'junkId' | 'singKey'>,
  rng: () => number = Math.random
): CraftResolution {
  if (job.kind === 'relic') {
    if (rng() < RELIC_SUCCESS_RATE) {
      return { kind: 'relic', success: true, qty: 1 };
    }
    const dustGain = randInt(RELIC_FAIL_DUST_MIN, RELIC_FAIL_DUST_MAX, rng);
    return { kind: 'relic', success: false, dustGain, qty: dustGain };
  }
  return {
    kind: job.kind,
    success: true,
    qty: job.qty,
    junkId: job.junkId,
    singKey: job.singKey
  };
}

/**
 * Greedy helper for the UI "一键凑当量" button: finds a gem index subset whose
 * total equivalent lands inside [minEq, maxEq], preferring lowest-level gems first.
 */
export function autoPickGemIndices(
  gems: Array<{ idx: number; lv: number; lu?: number }>,
  minEq: number,
  maxEq: number
): number[] | null {
  const sorted = gems
    .slice()
    .sort((a, b) => a.lv - b.lv || (a.lu ?? 9) - (b.lu ?? 9) || a.idx - b.idx);

  // Fast check: total available equivalent
  const totalAvail = sorted.reduce((acc, g) => acc + gemEquivalent(g.lv), 0);
  if (totalAvail < minEq) return null;

  // Try exact DP subset-sum for small ranges (<= 600), fast greedy fallback otherwise
  const cap = Math.min(maxEq, 600);
  if (maxEq <= 600) {
    // dp[sum] = indices array (keep minimal count / lowest levels)
    const dp = new Array<number[] | null>(cap + 1).fill(null);
    dp[0] = [];
    for (const g of sorted) {
      const w = gemEquivalent(g.lv);
      if (w > maxEq) continue;
      for (let s = cap - w; s >= 0; s--) {
        if (dp[s] !== null && dp[s + w] === null) {
          dp[s + w] = [...dp[s]!, g.idx];
        }
      }
      for (let s = minEq; s <= cap; s++) {
        if (dp[s] !== null) return dp[s];
      }
    }
    for (let s = minEq; s <= cap; s++) {
      if (dp[s] !== null) return dp[s];
    }
    return null;
  }

  // Large range greedy (descending then trim)
  const desc = sorted.slice().reverse();
  const picked: number[] = [];
  let sum = 0;
  for (const g of desc) {
    const w = gemEquivalent(g.lv);
    if (sum + w <= maxEq) {
      picked.push(g.idx);
      sum += w;
      if (sum >= minEq) return picked;
    }
  }
  return sum >= minEq && sum <= maxEq ? picked : null;
}

export function createDefaultWorkshopSave(refreshAt = 0): GemWorkshopSave {
  return {
    version: 1,
    refreshAt,
    maxSlots: INITIAL_WORKSHOP_SLOTS,
    shelf: [],
    jobs: [],
    stats: {
      totalCrafts: 0,
      completedCrafts: 0,
      relicSuccesses: 0,
      relicFailures: 0,
      invitesCrafted: 0,
      totalEqSpent: 0
    }
  };
}

export function cloneWorkshopSave(src: GemWorkshopSave): GemWorkshopSave {
  return {
    version: 1,
    refreshAt: src.refreshAt,
    maxSlots: src.maxSlots,
    shelf: src.shelf.map((o) => ({ ...o, recipe: (o.recipe || []).map((r) => ({ ...r })) })),
    jobs: src.jobs.map((j) => ({ ...j })),
    stats: { ...src.stats }
  };
}

export function normalizeWorkshopSave(raw: unknown): GemWorkshopSave {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createDefaultWorkshopSave(0);
  }
  const p = raw as Record<string, unknown>;
  const st = (p.stats && typeof p.stats === 'object' ? p.stats : {}) as Record<string, unknown>;
  const maxSlots = Math.max(
    INITIAL_WORKSHOP_SLOTS,
    Math.min(MAX_WORKSHOP_SLOTS, Math.floor(Number(p.maxSlots) || INITIAL_WORKSHOP_SLOTS))
  );
  const validColors = new Set<string>(WORKSHOP_GEM_COLORS);
  const shelf: WorkshopOffer[] = Array.isArray(p.shelf)
    ? p.shelf
        .filter((o): o is WorkshopOffer => !!o && typeof o === 'object' && typeof (o as any).kind === 'string')
        .slice(0, WORKSHOP_SHELF_SIZE)
        .map((o, idx) => {
          const minEq = Math.max(1, Math.floor(Number(o.minEq) || 1));
          const maxEq = Math.max(minEq, Math.floor(Number(o.maxEq) || minEq));
          const rawRecipe = Array.isArray((o as any).recipe)
            ? (o as any).recipe
                .filter(
                  (r: any) =>
                    r &&
                    typeof r === 'object' &&
                    validColors.has(String(r.color)) &&
                    Number(r.lv) >= 1 &&
                    Number(r.count) >= 1
                )
                .map((r: any) => ({
                  color: String(r.color) as WorkshopGemColor,
                  lv: Math.max(1, Math.min(14, Math.floor(Number(r.lv)))),
                  count: Math.max(1, Math.floor(Number(r.count)))
                }))
            : [];
          const recipe = rawRecipe.length > 0 ? rawRecipe : generateGemRecipeForRange(minEq, maxEq);
          return {
            slotIndex: idx,
            kind: o.kind,
            qty: Math.max(1, Math.min(3, Math.floor(Number(o.qty) || 1))),
            minEq,
            maxEq,
            recipe,
            label: String(o.label || ''),
            icon: String(o.icon || '📦'),
            sub: String(o.sub || ''),
            rarity: String(o.rarity || 'normal'),
            ...(o.junkId ? { junkId: String(o.junkId) } : {}),
            ...(o.junkRarity ? { junkRarity: o.junkRarity } : {}),
            ...(o.singKey ? { singKey: String(o.singKey) } : {}),
            ...(typeof o.singCost === 'number' ? { singCost: Math.max(1, Math.round(o.singCost)) } : {}),
            successRate: typeof o.successRate === 'number' ? Math.max(0, Math.min(1, o.successRate)) : 1,
            purchased: !!o.purchased
          };
        })
    : [];

  const jobs: WorkshopCraftJob[] = Array.isArray(p.jobs)
    ? p.jobs
        .filter((j): j is WorkshopCraftJob => !!j && typeof j === 'object' && typeof (j as any).id === 'string')
        .slice(0, MAX_WORKSHOP_SLOTS)
        .map((j) => ({
          id: String(j.id),
          kind: j.kind,
          qty: Math.max(1, Math.floor(Number(j.qty) || 1)),
          label: String(j.label || ''),
          icon: String(j.icon || '📦'),
          rarity: String(j.rarity || 'normal'),
          eqSpent: Math.max(1, Math.floor(Number(j.eqSpent) || 1)),
          durationMs: Math.max(1000, Math.floor(Number(j.durationMs) || CRAFT_MS_PER_EQ)),
          startedAt: Math.max(0, Math.floor(Number(j.startedAt) || 0)),
          endsAt: Math.max(0, Math.floor(Number(j.endsAt) || 0)),
          ...(j.junkId ? { junkId: String(j.junkId) } : {}),
          ...(j.singKey ? { singKey: String(j.singKey) } : {}),
          successRate: typeof j.successRate === 'number' ? Math.max(0, Math.min(1, j.successRate)) : 1
        }))
    : [];

  return {
    version: 1,
    refreshAt: Math.max(0, Math.floor(Number(p.refreshAt) || 0)),
    maxSlots,
    shelf,
    jobs,
    stats: {
      totalCrafts: Math.max(0, Math.floor(Number(st.totalCrafts) || 0)),
      completedCrafts: Math.max(0, Math.floor(Number(st.completedCrafts) || 0)),
      relicSuccesses: Math.max(0, Math.floor(Number(st.relicSuccesses) || 0)),
      relicFailures: Math.max(0, Math.floor(Number(st.relicFailures) || 0)),
      invitesCrafted: Math.max(0, Math.floor(Number(st.invitesCrafted) || 0)),
      totalEqSpent: Math.max(0, Math.floor(Number(st.totalEqSpent) || 0))
    }
  };
}
