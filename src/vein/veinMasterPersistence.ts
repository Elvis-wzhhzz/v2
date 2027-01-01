/**
 * Pure persistence, normalization, UID-bound legacy migration, and stat/resonance
 * helpers for 探脉长 (Vein Master). Decoupled from browser globals so unit tests
 * can run directly with `node:test`.
 */

export type RelicPrefix =
  | '神圣的'
  | '无暇的'
  | '永恒的'
  | '美好的'
  | '崇高的'
  | '荣耀的'
  | '珍贵的'
  | '旷世的'
  | '卓越的'
  | '睿智的'
  | '坚韧的'
  | '吉祥的';

export type RelicSetName = '辉耀' | '霜铎' | '星垣' | '沉霄' | '孤光' | '沧澜';

export type RelicSlot = '之冠' | '之衣' | '之裤' | '之鞋' | '之带';

export type RelicStatKey =
  | 'speed'
  | 'yield'
  | 'value'
  | 'cap'
  | 'luck'
  | 'gold'
  | 'critdmg'
  | 'crit';

export interface RelicAffix {
  stat: RelicStatKey;
  value: number;
}

export interface RelicItem {
  id: string;
  prefix: RelicPrefix;
  setName: RelicSetName;
  slot: RelicSlot;
  level: number; // 1..6
  affixes: RelicAffix[]; // length 4, unique stat keys
  createdAt: number;
  locked?: boolean;
}

export type GenderKey = 'female' | 'male';
export type HairStyleKey = 'swept' | 'spiky' | 'bob' | 'longbraid' | 'ponytail' | 'twintail' | 'curls' | 'wild' | 'cascade' | 'twist' | 'moon';
export type OutfitStyleKey = 'adventurer' | 'warden' | 'scholar' | 'leather' | 'mail' | 'azure' | 'shirt';
export type ShoeStyleKey = 'boots' | 'greaves' | 'loafer' | 'sandal';
export type ToolStyleKey = 'pickaxe' | 'sword' | 'great' | 'dagger' | 'spear' | 'axe' | 'bow' | 'staff' | 'orb' | 'lantern' | 'compass' | 'none';
export type EyeShapeKey = 'round' | 'gentle' | 'sharp' | 'starry' | 'wink';
export type BrowStyleKey = 'soft' | 'straight' | 'arch' | 'determined';
export type MouthStyleKey = 'smile' | 'grin' | 'cat' | 'calm' | 'surprised';
export type BlushStyleKey = 'soft' | 'heart' | 'freckle' | 'none';
export type FaceAccessoryKey = 'none' | 'glasses' | 'monocle' | 'bandaid' | 'goggles' | 'earring';
export type BgAuraKey = 'gold' | 'aqua' | 'sakura' | 'violet' | 'none';

export interface CharacterLook {
  carry?: 'hand' | 'back';
  offhand?: 'none' | 'shield' | 'buckler';
  back?: 'none' | 'pack' | 'quiver' | 'wings' | 'banner' | 'twin';
  familiar?: 'none' | 'wisp' | 'star';
  necklace?: 'none' | 'pearl' | 'jade';
  earrings?: 'none' | 'hoop' | 'drop';
  shin?: 'none' | 'steel' | 'gild';
  ring?: 'none' | 'gold' | 'ruby';
  bracer?: 'leather' | 'steel' | 'silk' | 'none';
  gloves?: 'glove' | 'plate' | 'bare';
  waist?: 'flask' | 'pouch' | 'key' | 'none';
  belt?: 'buckle' | 'sash' | 'none';
  knee?: 'steel' | 'leather' | 'none';
  lower?: 'trousers' | 'skirt' | 'shorts' | 'armor';
  chest?: 'strap' | 'crest' | 'none';
  shoulder?: 'steel' | 'fur' | 'gilt' | 'none';
  pin?: 'none' | 'leaf' | 'flower' | 'crystal';
  fringe?: 'swept' | 'blunt' | 'part' | 'wisps';
  mark?: 'none' | 'freckles' | 'mole' | 'scar' | 'tattoo' | 'rune';
  lash?: 'fine' | 'wing' | 'none';
  pupil?: 'round' | 'slit' | 'star';
  eyeSize?: 'normal' | 'small' | 'large';
  lip?: 'natural' | 'rose' | 'plum';
  forehead?: 'normal' | 'high' | 'low';
  cheek?: 'natural' | 'sculpt' | 'blush';
  chin?: 'soft' | 'point' | 'square';
  face?: 'classic' | 'heart' | 'angular';
  ears?: 'human' | 'elf' | 'fin';
  height?: 'medium' | 'tall' | 'petite';
  build?: 'regular' | 'slim' | 'strong';
  cape?: 'long' | 'short' | 'none';
  capeColor?: string;
  beard?: 'none' | 'trim' | 'mustache' | 'goatee';
  jaw?: 'oval' | 'narrow' | 'wide';
  nose?: 'natural' | 'slim' | 'broad';
  hat?: 'none' | 'helmet' | 'band' | 'hood' | 'crown' | 'hat';
  pose?: 'stand' | 'stride' | 'guard';
  portrait?: 'illustrated' | 'classic';
  framing?: 'full' | 'bust';
  halo?: 'star' | 'orbit';
  mantle?: string;
  jewel?: string;
  gender: GenderKey;
  skinTone: string;
  hairStyle: HairStyleKey;
  hairColor: string;
  outfitStyle: OutfitStyleKey;
  outfitColor: string;
  shoeStyle: ShoeStyleKey;
  shoeColor: string;
  toolStyle: ToolStyleKey;
  eyeShape: EyeShapeKey;
  eyeColor: string;
  browStyle: BrowStyleKey;
  mouthStyle: MouthStyleKey;
  blushStyle: BlushStyleKey;
  faceAccessory: FaceAccessoryKey;
  bgAura: BgAuraKey;
}

export interface VeinMasterSave {
  version: 1;
  look: CharacterLook;
  showOnHome: boolean;
  pity: number; // consecutive non-relic pulls (0..29)
  totalPulls: number;
  relicDust: number; // 覆土圣骸
  relicDustEarned?: number; // 累计获得覆土圣骸
  relicDustSpent?: number; // 累计消耗覆土圣骸
  bag: RelicItem[];
  equipped: Partial<Record<RelicSlot, string>>; // slot -> relic.id
  radianceSec: number; // online seconds accumulated for 辉耀套
  parlayPassKey: string; // identifies current parlay session
  parlayPassesUsed: number;
  lookCustomized?: boolean; // whether player customized Vein Master look
  homeScale?: number; // 0.3..3.0 home avatar display scale
}

export interface ResonanceInfo {
  setName: RelicSetName | null;
  minLevel: number; // n (0 if inactive, 1..6 if active)
  allMaxLevel: boolean; // all 5 worn relics Lv.6
  prefixMaxCount: number; // m (1..5)
  topPrefix: RelicPrefix | null;
  incomeFactorialMult: number; // 1, 2, 6, 24, 120
}

export const LEGACY_VEIN_MASTER_STORAGE_KEY = 'miner_idle_vein_master_v1';
export const VEIN_MASTER_MIGRATED_UID_KEY = 'miner_idle_vein_master_migrated_uid_v1';

export const RELIC_PREFIXES: RelicPrefix[] = [
  '神圣的',
  '无暇的',
  '永恒的',
  '美好的',
  '崇高的',
  '荣耀的',
  '珍贵的',
  '旷世的',
  '卓越的',
  '睿智的',
  '坚韧的',
  '吉祥的'
];

export const RELIC_SETS: RelicSetName[] = ['辉耀', '霜铎', '星垣', '沉霄', '孤光', '沧澜'];

export const RELIC_SLOTS: RelicSlot[] = ['之冠', '之衣', '之裤', '之鞋', '之带'];

export const RELIC_STAT_ORDER: RelicStatKey[] = [
  'speed',
  'yield',
  'value',
  'cap',
  'luck',
  'gold',
  'critdmg',
  'crit'
];

export const DEFAULT_LOOK: CharacterLook = {
  carry: 'hand',
  offhand: 'none',
  back: 'none',
  familiar: 'none',
  necklace: 'none',
  earrings: 'none',
  shin: 'none',
  ring: 'none',
  bracer: 'leather',
  gloves: 'glove',
  waist: 'flask',
  belt: 'buckle',
  knee: 'steel',
  lower: 'trousers',
  chest: 'strap',
  shoulder: 'steel',
  pin: 'none',
  fringe: 'swept',
  mark: 'none',
  lash: 'fine',
  pupil: 'round',
  eyeSize: 'normal',
  lip: 'natural',
  forehead: 'normal',
  cheek: 'natural',
  chin: 'soft',
  face: 'classic',
  ears: 'human',
  height: 'medium',
  build: 'regular',
  cape:'long', capeColor:'#32795e', beard:'none',
  jaw:'oval', nose:'natural', hat:'none', pose:'stand',
  portrait: 'illustrated',
  gender: 'female',
  skinTone: '#f8d9c4',
  hairStyle: 'swept',
  hairColor: '#9f4830',
  outfitStyle: 'adventurer',
  outfitColor: '#f8e0af',
  shoeStyle: 'boots',
  shoeColor: '#3a2c24',
  toolStyle: 'pickaxe',
  eyeShape: 'round',
  eyeColor: '#58b4e8',
  browStyle: 'soft',
  mouthStyle: 'smile',
  blushStyle: 'soft',
  faceAccessory: 'none',
  bgAura: 'gold'
};

// Explicit preset, separate from migration defaults for existing saved looks.
export const RANGER_LOOK: CharacterLook = {
  ...DEFAULT_LOOK, gender:'male', beard:'trim', browStyle:'straight', mouthStyle:'calm',
  eyeColor:'#46333a', hairColor:'#703825', capeColor:'#676650', outfitColor:'#f5efd8',
  shoulder:'none', waist:'pouch', back:'twin', offhand:'buckler', toolStyle:'none'
};

export const SCOUT_LOOK: CharacterLook = {
  ...RANGER_LOOK, gender:'female', beard:'none', hairStyle:'ponytail', browStyle:'soft',
  mouthStyle:'smile', cape:'long', capeColor:'#792c40', outfitStyle:'leather',
  outfitColor:'#424362', lower:'skirt', waist:'pouch', chest:'none', knee:'steel',
  bracer:'leather', back:'none', offhand:'none', toolStyle:'none'
};

const VALID_PREFIX_SET = new Set<string>(RELIC_PREFIXES);
const VALID_SET_SET = new Set<string>(RELIC_SETS);
const VALID_SLOT_SET = new Set<string>(RELIC_SLOTS);
const VALID_STAT_SET = new Set<string>(RELIC_STAT_ORDER);

export function createDefaultVeinMasterSave(): VeinMasterSave {
  return {
    version: 1,
    look: { ...RANGER_LOOK },
    showOnHome: true,
    pity: 0,
    totalPulls: 0,
    relicDust: 0,
    relicDustEarned: 0,
    relicDustSpent: 0,
    bag: [],
    equipped: {},
    radianceSec: 0,
    parlayPassKey: '',
    parlayPassesUsed: 0,
    homeScale: 1
  };
}

export function cloneVeinMasterSave(src: VeinMasterSave): VeinMasterSave {
  return {
    version: 1,
    look: { ...src.look },
    showOnHome: !!src.showOnHome,
    pity: src.pity,
    totalPulls: src.totalPulls,
    relicDust: src.relicDust,
    ...(typeof src.relicDustEarned === 'number' ? { relicDustEarned: src.relicDustEarned } : {}),
    ...(typeof src.relicDustSpent === 'number' ? { relicDustSpent: src.relicDustSpent } : {}),
    bag: src.bag.map((r) => ({
      ...r,
      affixes: r.affixes.map((a) => ({ stat: a.stat, value: a.value }))
    })),
    equipped: { ...src.equipped },
    radianceSec: src.radianceSec,
    parlayPassKey: src.parlayPassKey,
    parlayPassesUsed: src.parlayPassesUsed,
    ...(src.lookCustomized ? { lookCustomized: true } : {}),
    ...(typeof src.homeScale === 'number' ? { homeScale: src.homeScale } : {})
  };
}

function normalizeRelicItem(raw: unknown): RelicItem | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === 'string' && r.id.trim() ? r.id : '';
  if (!id) return null;
  if (typeof r.prefix !== 'string' || !VALID_PREFIX_SET.has(r.prefix)) return null;
  if (typeof r.setName !== 'string' || !VALID_SET_SET.has(r.setName)) return null;
  if (typeof r.slot !== 'string' || !VALID_SLOT_SET.has(r.slot)) return null;
  const rawLevel = Math.floor(Number(r.level) || 1);
  const level = Math.max(1, Math.min(6, rawLevel));

  const affixes: RelicAffix[] = [];
  if (Array.isArray(r.affixes)) {
    const seen = new Set<string>();
    for (const a of r.affixes) {
      if (!a || typeof a !== 'object') continue;
      const ar = a as Record<string, unknown>;
      if (typeof ar.stat !== 'string' || !VALID_STAT_SET.has(ar.stat)) continue;
      if (seen.has(ar.stat)) continue;
      const val = Number(ar.value);
      if (!Number.isFinite(val) || val < 0) continue;
      seen.add(ar.stat);
      affixes.push({ stat: ar.stat as RelicStatKey, value: val });
    }
  }
  const createdAt = Number.isFinite(Number(r.createdAt)) && Number(r.createdAt) >= 0
    ? Number(r.createdAt)
    : 0;

  const item: RelicItem = {
    id,
    prefix: r.prefix as RelicPrefix,
    setName: r.setName as RelicSetName,
    slot: r.slot as RelicSlot,
    level,
    affixes,
    createdAt
  };
  if (r.locked === true) item.locked = true;
  return item;
}

export function normalizeVeinMasterSave(raw: unknown): VeinMasterSave {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createDefaultVeinMasterSave();
  }
  const p = raw as Record<string, unknown>;
  const lookSrc = p.look && typeof p.look === 'object' && !Array.isArray(p.look)
    ? (p.look as Partial<CharacterLook>)
    : {};

  const bag: RelicItem[] = [];
  const bagById = new Map<string, RelicItem>();
  if (Array.isArray(p.bag)) {
    for (const entry of p.bag) {
      const item = normalizeRelicItem(entry);
      if (!item || bagById.has(item.id)) continue;
      bag.push(item);
      bagById.set(item.id, item);
    }
  }

  const equipped: Partial<Record<RelicSlot, string>> = {};
  if (p.equipped && typeof p.equipped === 'object' && !Array.isArray(p.equipped)) {
    const eqRaw = p.equipped as Record<string, unknown>;
    for (const slot of RELIC_SLOTS) {
      const id = eqRaw[slot];
      if (typeof id !== 'string' || !id) continue;
      const found = bagById.get(id);
      if (found && found.slot === slot) {
        equipped[slot] = id;
      }
    }
  }

  const relicDust = Math.max(0, Math.floor(Number(p.relicDust) || 0));
  const rawEarned = Math.max(0, Math.floor(Number(p.relicDustEarned) || 0));
  const relicDustSpent = Math.max(0, Math.floor(Number(p.relicDustSpent) || 0));
  const relicDustEarned = Math.max(rawEarned, relicDust + relicDustSpent);
  const rawScale = Number(p.homeScale);
  const homeScale = Number.isFinite(rawScale)
    ? Math.max(0.3, Math.min(3, Math.round(rawScale * 100) / 100))
    : 1;

  return {
    version: 1,
    look: {
      ...DEFAULT_LOOK, ...lookSrc,
      portrait: lookSrc.portrait ?? (p.lookCustomized ? 'classic' : 'illustrated')
    },
    showOnHome: typeof p.showOnHome === 'boolean' ? p.showOnHome : true,
    pity: Math.max(0, Math.min(29, Math.floor(Number(p.pity) || 0))),
    totalPulls: Math.max(0, Math.floor(Number(p.totalPulls) || 0)),
    relicDust,
    relicDustEarned,
    relicDustSpent,
    bag,
    equipped,
    radianceSec: Math.max(0, Number.isFinite(Number(p.radianceSec)) ? Number(p.radianceSec) : 0),
    parlayPassKey: typeof p.parlayPassKey === 'string' ? p.parlayPassKey : '',
    parlayPassesUsed: Math.max(0, Math.floor(Number(p.parlayPassesUsed) || 0)),
    ...(p.lookCustomized === true ? { lookCustomized: true } : {}),
    homeScale
  };
}

export type VeinMasterLoadSource = 'main' | 'legacy_migrated' | 'default';

export interface ResolveVeinMasterLoadParams {
  uid: string | null;
  mainSaveVeinMaster: unknown;
  legacyRaw: string | null;
  migratedUid: string | null;
  skipLegacyMigration?: boolean;
}

export interface ResolveVeinMasterLoadResult {
  source: VeinMasterLoadSource;
  data: VeinMasterSave;
  claimMigratedUid: string | null;
}

/**
 * Decides the authoritative Vein Master save on load:
 * 1. If the main save already contains a non-null veinMaster object, main save ALWAYS wins.
 * 2. Else if a logged-in UID exists, legacy migration is not skipped, legacyRaw is valid JSON,
 *    and legacy data has NOT already been claimed by another UID, migrate once and bind to this UID.
 * 3. Else return clean default state without leaking another account's browser data.
 */
export function resolveVeinMasterLoad(
  params: ResolveVeinMasterLoadParams
): ResolveVeinMasterLoadResult {
  const { uid, mainSaveVeinMaster, legacyRaw, migratedUid, skipLegacyMigration } = params;

  if (
    mainSaveVeinMaster &&
    typeof mainSaveVeinMaster === 'object' &&
    !Array.isArray(mainSaveVeinMaster)
  ) {
    return {
      source: 'main',
      data: normalizeVeinMasterSave(mainSaveVeinMaster),
      claimMigratedUid: null
    };
  }

  const canClaimLegacy =
    !skipLegacyMigration &&
    !!uid &&
    typeof legacyRaw === 'string' &&
    legacyRaw.trim().length > 0 &&
    (!migratedUid || migratedUid === uid);

  if (canClaimLegacy) {
    try {
      const parsed = JSON.parse(legacyRaw!);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return {
          source: 'legacy_migrated',
          data: normalizeVeinMasterSave(parsed),
          claimMigratedUid: uid
        };
      }
    } catch {
      /* corrupt legacy JSON safely falls through to default */
    }
  }

  return {
    source: 'default',
    data: createDefaultVeinMasterSave(),
    claimMigratedUid: null
  };
}

export interface CanPersistParams {
  isHydrated: boolean;
  hydratedUid: string | null;
  currentUid: string | null;
  pulling: boolean;
  saveBlocked: boolean;
  hasState: boolean;
}

export function canPersistVeinMaster(params: CanPersistParams): boolean {
  if (!params.hasState) return false;
  if (params.saveBlocked || params.pulling) return false;
  if (!params.isHydrated) return false;
  if (!params.currentUid || !params.hydratedUid) return false;
  return params.currentUid === params.hydratedUid;
}

export function getEquippedRelicsFromSave(
  save: VeinMasterSave
): Partial<Record<RelicSlot, RelicItem>> {
  const out: Partial<Record<RelicSlot, RelicItem>> = {};
  for (const slot of RELIC_SLOTS) {
    const id = save.equipped[slot];
    if (!id) continue;
    const found = save.bag.find((r) => r.id === id);
    if (found) out[slot] = found;
  }
  return out;
}

export const PREFIX_MASTERY_MULT: Record<number, number> = {
  1: 1,
  2: 10,
  3: 1000,
  4: 1_000_000,
  5: 1_000_000_000_000
};

export function computeResonanceFromSave(save: VeinMasterSave): ResonanceInfo {
  const eq = getEquippedRelicsFromSave(save);
  const list: RelicItem[] = [];
  for (const slot of RELIC_SLOTS) {
    if (eq[slot]) list.push(eq[slot]!);
  }
  if (list.length < 5) {
    return {
      setName: null,
      minLevel: 0,
      allMaxLevel: false,
      prefixMaxCount: 0,
      topPrefix: null,
      incomeFactorialMult: 1
    };
  }
  const set0 = list[0].setName;
  if (!list.every((r) => r.setName === set0)) {
    return {
      setName: null,
      minLevel: 0,
      allMaxLevel: false,
      prefixMaxCount: 0,
      topPrefix: null,
      incomeFactorialMult: 1
    };
  }
  const minLevel = Math.min(...list.map((r) => r.level));
  const allMaxLevel = list.every((r) => r.level >= 6);
  let prefixMaxCount = 0;
  let topPrefix: RelicPrefix | null = null;
  let incomeFactorialMult = 1;
  if (allMaxLevel) {
    const counts = new Map<RelicPrefix, number>();
    for (const r of list) {
      counts.set(r.prefix, (counts.get(r.prefix) || 0) + 1);
    }
    counts.forEach((c, p) => {
      if (c > prefixMaxCount) {
        prefixMaxCount = c;
        topPrefix = p;
      }
    });
    if (prefixMaxCount >= 2) {
      incomeFactorialMult = PREFIX_MASTERY_MULT[prefixMaxCount] ?? 1;
    }
  }
  return {
    setName: set0,
    minLevel,
    allMaxLevel,
    prefixMaxCount,
    topPrefix,
    incomeFactorialMult
  };
}

export function computeStatTotalsFromSave(save: VeinMasterSave): Record<RelicStatKey, number> {
  const totals: Record<RelicStatKey, number> = {
    speed: 0,
    yield: 0,
    value: 0,
    cap: 0,
    luck: 0,
    gold: 0,
    critdmg: 0,
    crit: 0
  };
  const eq = getEquippedRelicsFromSave(save);
  for (const slot of RELIC_SLOTS) {
    const r = eq[slot];
    if (!r) continue;
    for (const a of r.affixes) {
      totals[a.stat] += Number(a.value) || 0;
    }
  }
  return totals;
}
