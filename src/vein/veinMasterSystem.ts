/**
 * 探脉长 (Vein Master) — Relic Gacha, Equipment, Set Resonance, Prefix Mastery & Character Customizer state.
 * Persists directly inside the main game save (`state.veinMaster`) with one-time UID-bound migration
 * from legacy browser storage key `miner_idle_vein_master_v1`.
 */

import {
  DEFAULT_LOOK,
  LEGACY_VEIN_MASTER_STORAGE_KEY,
  RELIC_PREFIXES,
  RELIC_SETS,
  RELIC_SLOTS,
  RELIC_STAT_ORDER,
  VEIN_MASTER_MIGRATED_UID_KEY,
  canPersistVeinMaster,
  cloneVeinMasterSave,
  computeResonanceFromSave,
  computeStatTotalsFromSave,
  createDefaultVeinMasterSave,
  getEquippedRelicsFromSave,
  resolveVeinMasterLoad,
  type BgAuraKey,
  type BlushStyleKey,
  type BrowStyleKey,
  type CharacterLook,
  type EyeShapeKey,
  type FaceAccessoryKey,
  type GenderKey,
  type HairStyleKey,
  type MouthStyleKey,
  type OutfitStyleKey,
  type RelicAffix,
  type RelicItem,
  type RelicPrefix,
  type RelicSetName,
  type RelicSlot,
  type RelicStatKey,
  type ResonanceInfo,
  type ShoeStyleKey,
  type ToolStyleKey,
  type VeinMasterSave
} from './veinMasterPersistence';

export {
  DEFAULT_LOOK,
  LEGACY_VEIN_MASTER_STORAGE_KEY,
  RELIC_PREFIXES,
  RELIC_SETS,
  RELIC_SLOTS,
  RELIC_STAT_ORDER,
  VEIN_MASTER_MIGRATED_UID_KEY,
  type BgAuraKey,
  type BlushStyleKey,
  type BrowStyleKey,
  type CharacterLook,
  type EyeShapeKey,
  type FaceAccessoryKey,
  type GenderKey,
  type HairStyleKey,
  type MouthStyleKey,
  type OutfitStyleKey,
  type RelicAffix,
  type RelicItem,
  type RelicPrefix,
  type RelicSetName,
  type RelicSlot,
  type RelicStatKey,
  type ResonanceInfo,
  type ShoeStyleKey,
  type ToolStyleKey,
  type VeinMasterSave
};

export interface PullOutcome {
  kind: 'relic' | 'equip' | 'dust';
  label: string;
  sub: string;
  rarity: string;
  color: string;
  relic?: RelicItem;
  dustAmount?: number;
}

/**
 * Affix roll ranges matching game-core.js RARITIES.unique (lo: 6.00, hi: 9.00) × EQUIP_TYPES[t].max:
 * - pickaxe (speed): 15 × [6,9] = [90, 135] %
 * - helmet  (yield): 15 × [6,9] = [90, 135] %
 * - gloves  (value): 18 × [6,9] = [108, 162] %
 * - boots   (cap):   20 × [6,9] = [120, 180] %
 * - ring    (luck):  18 × [6,9] = [108, 162] flat
 * - belt    (gold):  18 × [6,9] = [108, 162] %
 * - amulet  (crit):  2.5 × [6,9] = [15, 22.5] %
 * - critdmg (new):   base max 25 → [150, 225] %
 */
export const RELIC_STAT_META: Record<
  RelicStatKey,
  { label: string; short: string; min: number; max: number; unit: string; dec: number }
> = {
  speed: { label: '挖矿速度', short: '速度', min: 90, max: 135, unit: '%', dec: 1 },
  yield: { label: '矿石产量', short: '产量', min: 90, max: 135, unit: '%', dec: 1 },
  value: { label: '矿石价值', short: '价值', min: 108, max: 162, unit: '%', dec: 1 },
  cap: { label: '背包容量', short: '容量', min: 120, max: 180, unit: '%', dec: 1 },
  luck: { label: '幸运', short: '幸运', min: 108, max: 162, unit: '', dec: 0 },
  gold: { label: '金币收益', short: '金币', min: 108, max: 162, unit: '%', dec: 1 },
  critdmg: { label: '暴击伤害', short: '暴伤', min: 150, max: 225, unit: '%', dec: 1 },
  crit: { label: '暴击率', short: '暴击', min: 15, max: 22.5, unit: '%', dec: 2 }
};

export const RELIC_SET_META: Record<
  RelicSetName,
  { color: string; short: string; effect: (n: number) => string; desc: string }
> = {
  辉耀: {
    color: '#ffcf5c',
    short: '每小时赐奇物',
    effect: (n) => `每在线 1 小时获 ${n} 件随机奇点物品`,
    desc: '5 件同套触发：每累计在线 1 小时获得 n 件随机奇点商店物品（权重与矿野掉落一致）。'
  },
  霜铎: {
    color: '#7cd1ff',
    short: '额外巅峰矿工',
    effect: (n) => `视作额外拥有 ${n} 名当前最高级矿工`,
    desc: '5 件同套触发：挖矿计算时视作额外拥有 n 名当前队伍最高等级的矿工。'
  },
  星垣: {
    color: '#c788ff',
    short: '转生奇点加成',
    effect: (n) => `每次产奇点转生额外 +${n} 奇点值`,
    desc: '5 件同套触发：每次能获得奇点值的转生结算时，额外获得 n 点奇点值。'
  },
  沉霄: {
    color: '#ff8a5c',
    short: '无上爆率提升',
    effect: (n) => `无上爆率 +${(0.1 * n).toFixed(1)}%（扣自普通）`,
    desc: '5 件同套触发：当前无上装备掉落概率提升 +0.1% × n，从普通概率中扣除。'
  },
  孤光: {
    color: '#82eb9c',
    short: '信吗串关重掷',
    effect: (n) => `串关连胜≥3 时可 Pass ${2 * n} 次`,
    desc: '5 件同套触发：单次信吗串关且连胜 ≥3 时，可跳过不喜欢的预言不断连胜，共 2×n 次。'
  },
  沧澜: {
    color: '#5ec9e8',
    short: '掉装兼得杂物',
    effect: (n) => `爆装 4% 概率获 ${n} 件随机杂物`,
    desc: '5 件同套触发：每次挖矿掉落装备时，4% 概率额外获得 n 件随机杂物。'
  }
};

export const RELIC_UPGRADE_COST: Record<number, number> = {
  1: 1,
  2: 2,
  3: 4,
  4: 8,
  5: 16
};

export const RELIC_SALVAGE_YIELD: Record<number, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 5,
  5: 8,
  6: 13
};

const GACHA_RELIC_RATE = 0.033;
const GACHA_HARD_PITY = 30;
const RADIANCE_INTERVAL_SEC = 3600;

export const SKIN_SWATCHES = ['#fde6d6', '#f8d9c4', '#ecc09f', '#d59d76', '#a9714f', '#7a4d35'];
export const HAIR_SWATCHES = ['#e8c47a', '#232834', '#d8614c', '#5ca9e6', '#b794f6', '#e8edf2', '#49a078', '#8a5841'];
export const EYE_SWATCHES = ['#58b4e8', '#e5a93c', '#d85c72', '#52b88a', '#9c78eb', '#3b3f4c', '#e67848', '#85e0ff'];
export const OUTFIT_SWATCHES = ['#2c5d78', '#7a2f3a', '#355c4a', '#59427a', '#b38332', '#2b2f3c', '#3c6e8c', '#8c563a'];
export const SHOE_SWATCHES = ['#3a2c24', '#1f232c', '#6e472b', '#523440', '#8d7a5b', '#2b444e'];

let vmState: VeinMasterSave = createDefaultVeinMasterSave();
let isHydrated = false;
let hydratedUid: string | null = null;
let pendingMainSave = false;
const listeners = new Set<() => void>();
let hooksInstalled = false;

export function subscribeVeinMaster(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emitListeners() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* ignore subscriber errors */
    }
  });
}

function notify() {
  saveVeinMasterState();
  emitListeners();
}

function readLocalKey(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocalKey(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore quota errors */
  }
}

function syncSnapshotToMainState(): boolean {
  const w = window as any;
  if (!w.state || typeof w.state !== 'object') return false;
  w.state.veinMaster = cloneVeinMasterSave(vmState);
  return true;
}

function triggerMainSaveGame(): void {
  const w = window as any;
  if (typeof w.saveGame === 'function') {
    try {
      w.saveGame(false);
    } catch {
      /* ignore */
    }
  }
}

export function flushPendingVeinMasterSave(): boolean {
  if (!pendingMainSave) return false;
  const w = window as any;
  const allowed = canPersistVeinMaster({
    isHydrated,
    hydratedUid,
    currentUid: w.cloudUser?.id || null,
    pulling: !!w._as?.pulling,
    saveBlocked: !!w.saveBlocked,
    hasState: !!w.state
  });
  if (!allowed) return false;
  pendingMainSave = false;
  syncSnapshotToMainState();
  triggerMainSaveGame();
  return true;
}

export function saveVeinMasterState() {
  const w = window as any;
  const currentUid: string | null = w.cloudUser?.id || null;
  const allowed = canPersistVeinMaster({
    isHydrated,
    hydratedUid,
    currentUid,
    pulling: !!w._as?.pulling,
    saveBlocked: !!w.saveBlocked,
    hasState: !!w.state
  });
  if (!allowed) {
    // Preserve pending write if the same hydrated account is temporarily blocked by _as.pulling.
    if (isHydrated && currentUid && hydratedUid === currentUid && w._as?.pulling && !w.saveBlocked) {
      syncSnapshotToMainState();
      pendingMainSave = true;
    }
    return;
  }
  pendingMainSave = false;
  syncSnapshotToMainState();
  triggerMainSaveGame();
}

export interface SyncFromStateOptions {
  fromEngine?: boolean;
  skipRecalc?: boolean;
  skipLegacyMigration?: boolean;
  force?: boolean;
}

/**
 * Restores Vein Master state from `window.state.veinMaster`, or runs a one-time
 * UID-bound migration from legacy `miner_idle_vein_master_v1` when main save is empty.
 * Also isolates accounts cleanly whenever `cloudUser.id` changes.
 */
export function syncVeinMasterFromState(opts: SyncFromStateOptions = {}): void {
  const w = window as any;
  if (w.saveBlocked) return;
  if (!opts.fromEngine && w._as?.pulling) return;
  if (!w.state || typeof w.state !== 'object') return;

  const uid: string | null = w.cloudUser?.id || null;

  if (!uid) {
    if (hydratedUid !== null || isHydrated) {
      resetVeinMasterForLogout({ skipRecalc: opts.skipRecalc });
    }
    return;
  }

  // If polled from IndieApp timer (not an engine load event) and already hydrated for this exact UID, just flush any deferred save.
  if (!opts.fromEngine && !opts.force && isHydrated && hydratedUid === uid) {
    flushPendingVeinMasterSave();
    return;
  }

  // Account switch: clear prior account's in-memory state before loading the new UID.
  if (hydratedUid !== null && hydratedUid !== uid) {
    vmState = createDefaultVeinMasterSave();
    pendingMainSave = false;
    isHydrated = false;
    hydratedUid = null;
  }

  const res = resolveVeinMasterLoad({
    uid,
    mainSaveVeinMaster: w.state.veinMaster,
    legacyRaw: readLocalKey(LEGACY_VEIN_MASTER_STORAGE_KEY),
    migratedUid: readLocalKey(VEIN_MASTER_MIGRATED_UID_KEY),
    skipLegacyMigration: !!opts.skipLegacyMigration
  });

  vmState = res.data;
  isHydrated = true;
  hydratedUid = uid;

  if (res.source === 'legacy_migrated' && res.claimMigratedUid) {
    writeLocalKey(VEIN_MASTER_MIGRATED_UID_KEY, res.claimMigratedUid);
    syncSnapshotToMainState();
    pendingMainSave = true;
    if (!w._as?.pulling) {
      flushPendingVeinMasterSave();
    }
  } else if (res.source === 'main') {
    // Keep main save normalized cleanly without triggering a redundant write loop.
    syncSnapshotToMainState();
  } else {
    // Keep fresh default state in memory and in state.veinMaster as null until first mutation
    // (or normalized default if explicitly saved later) so untouched accounts stay lightweight.
    pendingMainSave = false;
    if (w.state.veinMaster !== null) {
      w.state.veinMaster = null;
    }
  }

  if (!opts.skipRecalc) {
    recalcGameDerived();
  }
  emitListeners();
}

export function resetVeinMasterForLogout(opts: { skipRecalc?: boolean } = {}): void {
  vmState = createDefaultVeinMasterSave();
  isHydrated = false;
  hydratedUid = null;
  pendingMainSave = false;
  if (!opts.skipRecalc) {
    recalcGameDerived();
  }
  emitListeners();
}

export function getVeinMasterHydrationInfo(): { isHydrated: boolean; hydratedUid: string | null } {
  return { isHydrated, hydratedUid };
}

export function getVeinMasterState(): VeinMasterSave {
  return vmState;
}

export function reforgePoints(): number {
  const w = window as any;
  return w.state ? w.reforgeBalance(w.state) : 0;
}

export function updateCharacterLook(patch: Partial<CharacterLook>): boolean {
  const w = window as any;
  const points = reforgePoints();
  if (!points || !canPersistVeinMaster({
    isHydrated, hydratedUid, currentUid: w.cloudUser?.id || null,
    pulling: !!w._as?.pulling, saveBlocked: !!w.saveBlocked, hasState: !!w.state
  })) return false;
  if (!Object.entries(patch).some(([key,value]) => vmState.look[key as keyof CharacterLook] !== value)) return false;
  w.state.reforgePoints = points - 1;
  vmState.look = { ...vmState.look, ...patch };
  vmState.lookCustomized = true;
  notify();
  return true;
}

export function grantWorkshopRelic(): RelicItem {
  const rel = generateRelic();
  vmState.bag.unshift(rel);
  notify();
  return rel;
}

export function grantWorkshopDust(amount: number): number {
  const n = Math.max(0, Math.floor(Number(amount) || 0));
  vmState.relicDust += n;
  vmState.relicDustEarned = Math.max(vmState.relicDust, (vmState.relicDustEarned || 0) + n);
  notify();
  return n;
}

export function setShowOnHome(show: boolean) {
  vmState.showOnHome = !!show;
  notify();
}

export function setHomeScale(scale: number) {
  const clamped = Math.max(0.3, Math.min(3, Math.round((Number(scale) || 1) * 100) / 100));
  vmState.homeScale = clamped;
  notify();
}

export function formatRelicName(r: RelicItem): string {
  return `${r.prefix}${r.setName}${r.slot}${r.level}级`;
}

export function formatAffixValue(a: RelicAffix): string {
  const m = RELIC_STAT_META[a.stat];
  if (!m) return `+${a.value}`;
  const formatted = m.dec > 0 ? a.value.toFixed(m.dec) : String(Math.round(a.value));
  return `${m.label} +${formatted}${m.unit}`;
}

export function formatAffixShort(a: RelicAffix): string {
  const m = RELIC_STAT_META[a.stat];
  if (!m) return `+${a.value}`;
  const formatted = m.dec > 0 ? a.value.toFixed(m.dec) : String(Math.round(a.value));
  return `${m.short} +${formatted}${m.unit}`;
}

function randRange(min: number, max: number, dec: number): number {
  const val = min + Math.random() * (max - min);
  const f = Math.pow(10, dec);
  return Math.round(val * f) / f;
}

function pickOne<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateRelic(): RelicItem {
  const pool = RELIC_STAT_ORDER.slice();
  const chosen: RelicAffix[] = [];
  for (let i = 0; i < 4; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    const stat = pool.splice(idx, 1)[0];
    const m = RELIC_STAT_META[stat];
    chosen.push({ stat, value: randRange(m.min, m.max, m.dec) });
  }
  return {
    id: `rel_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    prefix: pickOne(RELIC_PREFIXES),
    setName: pickOne(RELIC_SETS),
    slot: pickOne(RELIC_SLOTS),
    level: 1,
    affixes: chosen,
    createdAt: Date.now()
  };
}

export function getEquippedRelics(): Partial<Record<RelicSlot, RelicItem>> {
  return getEquippedRelicsFromSave(vmState);
}

export function getRelicResonance(): ResonanceInfo {
  return computeResonanceFromSave(vmState);
}

export function getRelicStatTotals(): Record<RelicStatKey, number> {
  return computeStatTotalsFromSave(vmState);
}

export function equipRelic(relicId: string): boolean {
  const r = vmState.bag.find((x) => x.id === relicId);
  if (!r) return false;
  vmState.equipped[r.slot] = r.id;
  recalcGameDerived();
  notify();
  return true;
}

export function unequipRelicSlot(slot: RelicSlot): boolean {
  if (!vmState.equipped[slot]) return false;
  delete vmState.equipped[slot];
  recalcGameDerived();
  notify();
  return true;
}

export function upgradeRelic(relicId: string): { ok: boolean; boosted?: RelicAffix[]; msg: string } {
  const r = vmState.bag.find((x) => x.id === relicId);
  if (!r) return { ok: false, msg: '未找到该圣物' };
  if (r.level >= 6) return { ok: false, msg: '已达最高等级 6 级' };
  const cost = RELIC_UPGRADE_COST[r.level] || 99;
  if (vmState.relicDust < cost) return { ok: false, msg: `需要 ${cost} 个覆土圣骸` };

  vmState.relicDust -= cost;
  vmState.relicDustSpent = (vmState.relicDustSpent || 0) + cost;
  r.level += 1;

  // Randomly choose 2 distinct affixes out of 4 to boost by an artifact-tier roll
  const idxs = [0, 1, 2, 3];
  const boosted: RelicAffix[] = [];
  for (let i = 0; i < 2; i++) {
    const pickIdx = idxs.splice(Math.floor(Math.random() * idxs.length), 1)[0];
    const af = r.affixes[pickIdx];
    const m = RELIC_STAT_META[af.stat];
    const inc = randRange(m.min, m.max, m.dec);
    const f = Math.pow(10, m.dec);
    af.value = Math.round((af.value + inc) * f) / f;
    boosted.push({ stat: af.stat, value: inc });
  }

  recalcGameDerived();
  notify();
  return { ok: true, boosted, msg: `已升至 ${r.level} 级` };
}

export function toggleRelicLock(relicId: string): boolean {
  const r = vmState.bag.find((x) => x.id === relicId);
  if (!r) return false;
  r.locked = !r.locked;
  notify();
  return !!r.locked;
}

export function salvageRelic(relicId: string): { ok: boolean; gain: number; msg: string } {
  const idx = vmState.bag.findIndex((x) => x.id === relicId);
  if (idx < 0) return { ok: false, gain: 0, msg: '未找到该圣物' };
  const r = vmState.bag[idx];
  if (r.locked) {
    return { ok: false, gain: 0, msg: '该圣物已锁定，请先解锁再分解' };
  }
  if (vmState.equipped[r.slot] === r.id) {
    return { ok: false, gain: 0, msg: '请先卸下正在穿戴的圣物' };
  }
  const gain = RELIC_SALVAGE_YIELD[r.level] || 1;
  vmState.bag.splice(idx, 1);
  vmState.relicDust += gain;
  vmState.relicDustEarned = Math.max(vmState.relicDust, (vmState.relicDustEarned || 0) + gain);
  notify();
  return { ok: true, gain, msg: `分解获得 ${gain} 覆土圣骸` };
}

export function getInviteCount(): number {
  const w = (window as any).wildState?.() || (window as any).state?.wild;
  return Math.max(0, Math.floor(Number(w?.invites) || 0));
}

function consumeInvites(count: number): boolean {
  const w = (window as any).wildState?.() || (window as any).state?.wild;
  if (!w) return false;
  const cur = Math.max(0, Math.floor(Number(w.invites) || 0));
  if (cur < count) return false;
  w.invites = cur - count;
  return true;
}

function rollPlayerEquipForGacha(): PullOutcome {
  const w = window as any;
  let item: any = null;
  if (typeof w.genEquip === 'function') {
    item = w.genEquip(false, false);
  }
  const rarities = w.RARITIES || {};
  if (item && w.state) {
    w.state.bag = w.state.bag || [];
    const cap = typeof w.equipBagSize === 'function' ? w.equipBagSize() : 999;
    if (w.state.bag.length < cap) {
      w.state.bag.push(item);
      if (typeof w.markNew === 'function') w.markNew(item);
      const rInfo = rarities[item.rarity] || { name: item.rarity, color: '#d8dce3' };
      return {
        kind: 'equip',
        label: item.name || '装备',
        sub: `${rInfo.name} · ${item.statText || ''}（已入背包）`,
        rarity: item.rarity || 'normal',
        color: rInfo.color || '#d8dce3'
      };
    } else if (typeof w.dissolveGold === 'function') {
      const gold = w.dissolveGold(item, true) || 0;
      const rInfo = rarities[item.rarity] || { name: item.rarity, color: '#d8dce3' };
      return {
        kind: 'equip',
        label: `${item.name || '装备'}（折现）`,
        sub: `${rInfo.name} · 背包已满自动出售`,
        rarity: item.rarity || 'normal',
        color: rInfo.color || '#d8dce3'
      };
    }
  }
  return {
    kind: 'dust',
    label: '覆土圣骸 ×1',
    sub: '圣物升阶核心材料',
    rarity: 'dust',
    color: '#d9b88c',
    dustAmount: 1
  };
}

export function pullGacha(times: 1 | 10): { ok: boolean; results: PullOutcome[]; msg?: string } {
  const have = getInviteCount();
  if (have < times) {
    return { ok: false, results: [], msg: `星酌邀约不足（需 ${times}，当前 ${have}）` };
  }
  if (!consumeInvites(times)) {
    return { ok: false, results: [], msg: '扣除星酌邀约失败' };
  }

  const results: PullOutcome[] = [];
  for (let i = 0; i < times; i++) {
    vmState.totalPulls += 1;
    const forceRelic = vmState.pity >= GACHA_HARD_PITY - 1;
    const isRelic = forceRelic || Math.random() < GACHA_RELIC_RATE;
    if (isRelic) {
      vmState.pity = 0;
      const rel = generateRelic();
      vmState.bag.unshift(rel);
      results.push({
        kind: 'relic',
        label: formatRelicName(rel),
        sub: `无上圣物 · ${rel.setName}套 · ${rel.affixes.map(formatAffixShort).join(' · ')}`,
        rarity: 'unique',
        color: '#ffcf5c',
        relic: rel
      });
    } else {
      vmState.pity += 1;
      if (Math.random() < 0.8) {
        results.push(rollPlayerEquipForGacha());
      } else {
        vmState.relicDust += 1;
        vmState.relicDustEarned = Math.max(vmState.relicDust, (vmState.relicDustEarned || 0) + 1);
        results.push({
          kind: 'dust',
          label: '覆土圣骸 ×1',
          sub: '用于圣物升级强化',
          rarity: 'dust',
          color: '#d9b88c',
          dustAmount: 1
        });
      }
    }
  }

  const w = window as any;
  // Sync state.veinMaster BEFORE saving so local buffer & cloud snapshot always include new pulls/pity/dust.
  saveVeinMasterState();
  if (typeof w.renderEquip === 'function') {
    try {
      w.renderEquip(true);
    } catch {
      /* ignore */
    }
  }
  emitListeners();
  return { ok: true, results };
}

function recalcGameDerived() {
  const w = window as any;
  if (typeof w.calcDerived === 'function') {
    try {
      w.derived = w.calcDerived();
    } catch {
      /* ignore */
    }
  }
  if (typeof w.render === 'function') {
    try {
      w.render();
    } catch {
      /* ignore */
    }
  }
}

function pickRandomSingItemKey(): string {
  const w = window as any;
  const pool: Array<{ key: string; name: string; cost: number }> = Array.isArray(w.WILD_SINGULARITY_DROP)
    ? w.WILD_SINGULARITY_DROP
    : [{ key: 'double', name: '倍倍加', cost: 1 }];
  const weights = pool.map((it) => {
    const cost =
      typeof w.wildSingularityDropCost === 'function'
        ? Math.max(1, Number(w.wildSingularityDropCost(it)) || 1)
        : Math.max(1, Number(it.cost) || 1);
    let weight = 1 / cost;
    if (it.key === 'clone' || it.key === 'double' || it.key === 'cdReset') weight /= 3;
    return weight;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i].key;
  }
  return pool[0].key;
}

function grantRadianceRewards(n: number) {
  const w = window as any;
  if (!w.state) return;
  w.state.sing = w.state.sing || {};
  w.state.sing.inv = w.state.sing.inv || {};
  const names: string[] = [];
  for (let i = 0; i < n; i++) {
    const key = pickRandomSingItemKey();
    w.state.sing.inv[key] = (Number(w.state.sing.inv[key]) || 0) + 1;
    const itemMeta = w.SING_ITEMS?.[key];
    names.push(itemMeta?.name || key);
  }
  if (typeof w.renderSingShop === 'function') {
    try {
      w.renderSingShop();
    } catch {
      /* ignore */
    }
  }
  if (typeof w.toast === 'function') {
    w.toast(`辉耀套赐礼 · 奇点物品 ×${n}`, '#ffcf5c', names.join('、'));
  }
}

function grantCanglanJunk(n: number) {
  const w = window as any;
  const pool: any[] = Array.isArray(w.WILD_JUNK_ITEMS) ? w.WILD_JUNK_ITEMS : [];
  if (!pool.length) return;
  const ws = typeof w.wildState === 'function' ? w.wildState() : w.state?.wild;
  if (!ws) return;
  ws.junkInventory = ws.junkInventory || {};
  ws.junkFound = ws.junkFound || {};
  ws.junkReturned = ws.junkReturned || {};
  const names: string[] = [];
  for (let i = 0; i < n; i++) {
    const j = pool[Math.floor(Math.random() * pool.length)];
    if (!j?.id) continue;
    ws.junkInventory[j.id] = (Number(ws.junkInventory[j.id]) || 0) + 1;
    ws.junkFound[j.id] = (Number(ws.junkFound[j.id]) || 0) + 1;
    ws.junkReturned[j.id] = (Number(ws.junkReturned[j.id]) || 0) + 1;
    names.push(j.shortName || j.name || j.id);
  }
  if (names.length && typeof w.toast === 'function') {
    w.toast(`沧澜套 · 额外杂物 ×${names.length}`, '#5ec9e8', names.join('、'));
  }
}

let lastTickAt = Date.now();
export function tickVeinMasterOnline() {
  const now = Date.now();
  const dt = Math.max(0, Math.min(5, (now - lastTickAt) / 1000));
  lastTickAt = now;

  const res = getRelicResonance();
  if (res.setName === '辉耀' && res.minLevel > 0) {
    vmState.radianceSec += dt;
    if (vmState.radianceSec >= RADIANCE_INTERVAL_SEC) {
      const cycles = Math.floor(vmState.radianceSec / RADIANCE_INTERVAL_SEC);
      vmState.radianceSec -= cycles * RADIANCE_INTERVAL_SEC;
      grantRadianceRewards(res.minLevel * cycles);
      saveVeinMasterState();
    }
  }
}

/* ---------- 孤光套 Parlay Pass Helpers ---------- */
export function getParlayPassStatus(): { available: boolean; left: number; total: number } {
  const w = window as any;
  const st = w.state;
  const res = getRelicResonance();
  if (res.setName !== '孤光' || res.minLevel <= 0) {
    return { available: false, left: 0, total: 0 };
  }
  const total = 2 * res.minLevel;
  if (!st?.parlay || !st.parlay.proph || st.parlay.wager) {
    return { available: false, left: 0, total };
  }
  const streak = Math.max(0, Number(st.betWin) || 0);
  if (streak < 3) {
    return { available: false, left: 0, total };
  }
  const sessionKey = `${st.parlayCount || 0}_${st.parlay.initialStake || 0}`;
  if (vmState.parlayPassKey !== sessionKey) {
    vmState.parlayPassKey = sessionKey;
    vmState.parlayPassesUsed = 0;
    saveVeinMasterState();
  }
  const left = Math.max(0, total - vmState.parlayPassesUsed);
  return { available: left > 0, left, total };
}

export function useParlayPass(): boolean {
  const status = getParlayPassStatus();
  if (!status.available) return false;
  const w = window as any;
  const st = w.state;
  if (!st?.parlay || typeof w.makeProphecyCore !== 'function') return false;
  const nextProph = w.makeProphecyCore();
  if (!nextProph) return false;
  st.parlay.proph = nextProph;
  vmState.parlayPassesUsed += 1;
  saveVeinMasterState();
  if (typeof w.renderBet === 'function') w.renderBet(true);
  if (typeof w.toast === 'function') {
    w.toast('孤光套 · 已跳过预言', '#82eb9c', `连胜保留 · 剩余可 Pass ${Math.max(0, status.left - 1)}/${status.total} 次`);
  }
  return true;
}

/* ---------- Safe Engine Wrapper Hooks ---------- */
export function installVeinMasterHooks() {
  const w = window as any;
  // Always expose sync/reset bridges immediately so game-core.js can invoke them on load/logout.
  w.__veinMasterSyncFromState = (opts?: SyncFromStateOptions) => syncVeinMasterFromState(opts);
  w.__veinMasterResetForLogout = (opts?: { skipRecalc?: boolean }) => resetVeinMasterForLogout(opts);

  if (hooksInstalled) {
    syncVeinMasterFromState();
    return;
  }
  if (typeof w.calcDerived !== 'function' || typeof w.rarityWeights !== 'function') return;
  hooksInstalled = true;

  // 1. Wrap calcDerived to apply Relic Affixes + 霜铎套 (extra miners) + 5-set All-Lv6 Prefix Factorial Income!
  const origCalcDerived = w.calcDerived;
  w.calcDerived = function wrappedCalcDerived(...args: any[]) {
    const dr = origCalcDerived.apply(this, args);
    if (!dr) return dr;

    const totals = getRelicStatTotals();
    const res = getRelicResonance();

    const speedMult = 1 + totals.speed / 100;
    const yieldMult = 1 + totals.yield / 100;
    const valMult = 1 + totals.value / 100;
    const goldMult = 1 + totals.gold / 100;
    const capMult = 1 + totals.cap / 100;
    const luckAdd = totals.luck;
    const critAdd = totals.crit / 100;
    const critDmgAdd = totals.critdmg / 100;

    // 霜铎套: +n miners of player's highest level (power = 2^(maxLv-1))
    const frostExtra = res.setName === '霜铎' && res.minLevel > 0 ? res.minLevel : 0;
    const maxLv = Math.max(1, Number(dr.maxMinerLv) || 1);
    const extraPower = frostExtra * Math.pow(2.0, Math.max(0, maxLv - 1));
    const powerRatio = frostExtra > 0 ? (dr.minerPower + extraPower) / Math.max(dr.minerPower || 1, 1e-9) : 1;

    // Recompute derived stats proportionally & accurately
    if (frostExtra > 0) {
      dr.totalMiners = (dr.totalMiners || 0) + frostExtra;
      dr.minerPower = (dr.minerPower || 0) + extraPower;
      dr.hits = (dr.hits || 0) + frostExtra * (dr.swingSpeed || 1);
    }

    dr.swingSpeed = (dr.swingSpeed || 1) * speedMult;
    dr.hitsPerSec = (dr.hitsPerSec || 1) * speedMult * (frostExtra > 0 ? (dr.totalMiners / Math.max(1, dr.totalMiners - frostExtra)) : 1);
    dr.yieldMult = (dr.yieldMult || 1) * yieldMult;
    dr.orePerHit = (dr.orePerHit || 1) * yieldMult;

    const oldRawCrit = dr.rawCritChance ?? dr.critChance ?? 0.05;
    const newRawCrit = Math.max(0, oldRawCrit + critAdd);
    const newCritChance = Math.min(1, newRawCrit);
    const newOverCrit = newRawCrit > 1 ? newRawCrit : 1;
    const newCritMult = (dr.critMult || 2) * (1 + critDmgAdd);
    const oldCritAvg = Math.max(dr.critAvg || 1, 1e-9);
    const newCritAvg = (1 + newCritChance * (newCritMult - 1)) * newOverCrit;

    dr.rawCritChance = newRawCrit;
    dr.critChance = newCritChance;
    dr.overCritMult = newOverCrit;
    dr.critMult = newCritMult;
    dr.critAvg = newCritAvg;

    dr.orePerSec = (dr.orePerSec || 0) * powerRatio * speedMult * yieldMult * (newCritAvg / oldCritAvg);
    dr.capacity = Math.floor((dr.capacity || 4) * capMult);
    dr.fillSec = dr.capacity / Math.max(dr.orePerSec || 1e-9, 1e-9);

    const incFactorial = res.incomeFactorialMult || 1;
    dr.oreValueMult = (dr.oreValueMult || 1) * valMult * goldMult * incFactorial;
    dr.goldPerOre = (dr.goldPerOre || 0.25) * valMult * goldMult * incFactorial;
    dr.goldPerSec = dr.orePerSec * dr.goldPerOre * (dr.sellMult || 1);
    dr.luck = (dr.luck || 0) + luckAdd;
    if (dr.incomeParts) {
      dr.incomeParts.total = dr.goldPerSec;
    }
    return dr;
  };

  // 2. Wrap rarityWeights for 沉霄套 (+0.1%*n unique deducted from normal)
  const origRarityWeights = w.rarityWeights;
  w.rarityWeights = function wrappedRarityWeights(...args: any[]) {
    const p = origRarityWeights.apply(this, args);
    const res = getRelicResonance();
    if (p && res.setName === '沉霄' && res.minLevel > 0) {
      const bonus = 0.001 * res.minLevel;
      const take = Math.min(bonus, Math.max(0, Number(p.normal) || 0));
      p.unique = (Number(p.unique) || 0) + bonus;
      p.normal = Math.max(0, (Number(p.normal) || 0) - take);
    }
    return p;
  };

  // 3. Wrap doPrestige for 星垣套 (+n extra singularity points when prestige yields singularity points)
  if (typeof w.doPrestige === 'function') {
    const origDoPrestige = w.doPrestige;
    w.doPrestige = function wrappedDoPrestige(...args: any[]) {
      const beforeEarned = Number(w.state?.sing?.earned) || 0;
      const out = origDoPrestige.apply(this, args);
      const afterEarned = Number(w.state?.sing?.earned) || 0;
      if (afterEarned > beforeEarned) {
        const res = getRelicResonance();
        if (res.setName === '星垣' && res.minLevel > 0 && w.state?.sing) {
          w.state.sing.earned = afterEarned + res.minLevel;
          w.state.sing.lastGain = (Number(w.state.sing.lastGain) || 0) + res.minLevel;
          if (typeof w.toast === 'function') {
            w.toast(`星垣套 · 额外奇点值 +${res.minLevel}`, '#c788ff');
          }
        }
      }
      return out;
    };
  }

  // 4. Wrap tryDrop for 沧澜套 (4% chance on mining equip drop -> n random junk items)
  if (typeof w.tryDrop === 'function') {
    const origTryDrop = w.tryDrop;
    w.tryDrop = function wrappedTryDrop(...args: any[]) {
      const out = origTryDrop.apply(this, args);
      const res = getRelicResonance();
      if (res.setName === '沧澜' && res.minLevel > 0 && Math.random() < 0.04) {
        grantCanglanJunk(res.minLevel);
      }
      return out;
    };
  }

  syncVeinMasterFromState({ skipRecalc: true });
  recalcGameDerived();
}
