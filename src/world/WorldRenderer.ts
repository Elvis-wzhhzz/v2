import { getDepthTheme, getWildMapTheme } from './themes';

import mineSoilUrl from '../assets/images/diorama_mine_soil_1798104937532.jpg';
import mineOutpostUrl from '../assets/images/wasteland_mining_outpost_1798007357837.jpg';
import mineCavernUrl from '../assets/images/diorama_mine_cavern_1798086382544.jpg';
import mineSilverUrl from '../assets/images/diorama_mine_silver_1798104942783.jpg';
import mineGoldUrl from '../assets/images/diorama_mine_gold_1798104938923.jpg';
import mineMithrilUrl from '../assets/images/mine_mithril_abyss_1798512955893.jpg';
import mineArcaneUrl from '../assets/images/diorama_mine_arcane_1798086382907.jpg';
import mineMagmaUrl from '../assets/images/diorama_mine_magma_1798098837783.jpg';
import mineCrystalUrl from '../assets/images/mine_crystal_realm_1798512976106.jpg';
import mineCosmosUrl from '../assets/images/diorama_mine_cosmos_1798098838760.jpg';
import mineAstralUrl from '../assets/images/mine_astral_marrow_1798512978541.jpg';
import mineChaosUrl from '../assets/images/mine_chaos_core_1798512978500.jpg';
import mineSingularityUrl from '../assets/images/mine_singularity_vault_1798512978340.jpg';

import wildMeadowCoastUrl from '../assets/images/diorama_wild_meadow_coast_1798086383181.jpg';
import wildCoralLagoonUrl from '../assets/images/wild_coral_lagoon_1798428616660.jpg';
import wildSeaDeepUrl from '../assets/images/diorama_wild_sea_deep_1798104943373.jpg';
import wildForestUrl from '../assets/images/diorama_wild_forest_1798098837542.jpg';
import wildMistForestUrl from '../assets/images/wild_mist_forest_1798428616805.jpg';
import wildForestDarkUrl from '../assets/images/diorama_wild_forest_dark_1798104941485.jpg';
import wildStormUrl from '../assets/images/diorama_wild_storm_1798104939263.jpg';
import wildThunderPrisonUrl from '../assets/images/wild_thunder_prison_1798512997936.jpg';
import wildDesertUrl from '../assets/images/diorama_wild_desert_1798098839724.jpg';
import wildMirageGobiUrl from '../assets/images/wild_mirage_gobi_1798428615694.jpg';
import wildVolcanoUrl from '../assets/images/diorama_wild_storm_volcano_1798086382862.jpg';
import wildCalderaMagmaUrl from '../assets/images/wild_caldera_magma_1798428615733.jpg';
import wildFrostWinterUrl from '../assets/images/diorama_wild_frost_winter_1798086384768.jpg';
import wildGlacierChasmUrl from '../assets/images/wild_glacier_chasm_1798428617920.jpg';
import wildAuroraLakeUrl from '../assets/images/wild_aurora_lake_1798512998865.jpg';
import wildXmasVillageUrl from '../assets/images/wild_xmas_village_1798428619320.jpg';
import wildGiftWorkshopUrl from '../assets/images/wild_gift_workshop_1798512997939.jpg';
import wildTowerUrl from '../assets/images/diorama_wild_tower_1798086384197.jpg';
import wildDragonVaultUrl from '../assets/images/wild_dragon_vault_1798512996873.jpg';
import wildSkyBridgeUrl from '../assets/images/wild_sky_bridge_1798604514769.jpg';
import wildNemoMaelstromUrl from '../assets/images/wild_nemo_maelstrom_1798604514905.jpg';
import wildAncientRuinsUrl from '../assets/images/wild_ancient_ruins_1798604514763.jpg';
import wildWindSlopeUrl from '../assets/images/wild_wind_slope_1798604516143.jpg';
import wildQuicksandGorgeUrl from '../assets/images/wild_quicksand_gorge_1798604515312.jpg';
import wildSulfurRiftUrl from '../assets/images/wild_sulfur_rift_1798604516391.jpg';

export type WorldLandmarkId =
  | 'tap'
  | 'crew'
  | 'gem'
  | 'shop'
  | 'equip'
  | 'bet'
  | 'ascend'
  | 'wildMode'
  | 'wildProfile'
  | 'wildKit'
  | 'wildControl'
  | 'wildMap'
  | 'wildTower';

export interface WildVisCue {
  kind: 'battle' | 'loot' | 'heal' | 'boss' | 'dragon';
  monsterName?: string;
  rarity?: string;
  color?: string;
  until: number;
}

export interface WorldSnapshot {
  mode: 'mine' | 'wild';
  depth: number;
  oreRatio: number;
  minerCount: number;
  maxMinerLv: number;
  swingSpeed: number;
  xmasActive: boolean;
  singMode: boolean;
  wildMapId?: string;
  wildSeries: string;
  wildMapName: string;
  wildDiff: string;
  hasExplorer: boolean;
  wildAway: boolean;
  wildPhase: 'home' | 'forward' | 'return' | 'tower';
  wildInBattle: boolean;
  wildComa: boolean;
  wildHpRatio: number;
  wildStepProgress: number;
  wildTowerUnlocked?: boolean;
  wildDragonVault?: boolean;
  wildTowerFloor?: number;
  wildTowerStep?: number;
  wildCue?: WildVisCue | null;
}

export interface LandmarkHoverInfo {
  id: WorldLandmarkId;
  title: string;
  subtitle: string;
  screenX: number;
  screenY: number;
}

type ParticleKind = 'embers' | 'dust' | 'crystal' | 'stars' | 'snow' | 'rain';
type FxStyle =
  | 'none'
  | 'sunbeams'
  | 'caustics'
  | 'vortex'
  | 'biolum'
  | 'fog'
  | 'ruinMotes'
  | 'lightning'
  | 'heatwave'
  | 'sandstorm'
  | 'ash'
  | 'blizzard'
  | 'aurora'
  | 'arcaneStars';

interface SceneRecipe {
  url: string;
  skyTop: string;
  skyBottom: string;
  tint: string;
  tintAlpha: number;
  kind: ParticleKind;
  fx: FxStyle;
  cropX?: number;
  cropY?: number;
  cropScale?: number;
  flipX?: boolean;
}

interface SceneParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  hue: string;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

function getMineSceneRecipe(depth: number): SceneRecipe {
  const d = Math.max(1, Math.min(13, Math.floor(depth || 1)));
  switch (d) {
    case 1:
      return {
        url: mineSoilUrl,
        skyTop: 'rgba(26, 20, 14, 0.28)',
        skyBottom: 'rgba(42, 28, 18, 0.16)',
        tint: '#3b2414',
        tintAlpha: 0.05,
        kind: 'dust',
        fx: 'sunbeams',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
    case 2:
      return {
        url: mineOutpostUrl,
        skyTop: 'rgba(42, 22, 12, 0.24)',
        skyBottom: 'rgba(78, 36, 16, 0.18)',
        tint: '#6e3214',
        tintAlpha: 0.12,
        kind: 'embers',
        fx: 'ruinMotes',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
    case 3:
      return {
        url: mineCavernUrl,
        skyTop: 'rgba(14, 22, 32, 0.34)',
        skyBottom: 'rgba(24, 38, 52, 0.2)',
        tint: '#1c2b3a',
        tintAlpha: 0.16,
        kind: 'dust',
        fx: 'fog',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
    case 4:
      return {
        url: mineSilverUrl,
        skyTop: 'rgba(18, 32, 48, 0.28)',
        skyBottom: 'rgba(42, 68, 92, 0.16)',
        tint: '#3e5d7a',
        tintAlpha: 0.1,
        kind: 'crystal',
        fx: 'caustics',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
    case 5:
      return {
        url: mineGoldUrl,
        skyTop: 'rgba(34, 24, 8, 0.26)',
        skyBottom: 'rgba(82, 58, 16, 0.18)',
        tint: '#5a4110',
        tintAlpha: 0.1,
        kind: 'embers',
        fx: 'sunbeams',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
    case 6:
      return {
        url: mineMithrilUrl,
        skyTop: 'rgba(10, 28, 42, 0.24)',
        skyBottom: 'rgba(20, 56, 78, 0.16)',
        tint: '#1c4059',
        tintAlpha: 0.08,
        kind: 'crystal',
        fx: 'biolum',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
    case 7:
      return {
        url: mineArcaneUrl,
        skyTop: 'rgba(42, 12, 36, 0.32)',
        skyBottom: 'rgba(84, 22, 66, 0.2)',
        tint: '#5a194a',
        tintAlpha: 0.18,
        kind: 'crystal',
        fx: 'arcaneStars',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
    case 8:
      return {
        url: mineMagmaUrl,
        skyTop: 'rgba(48, 10, 6, 0.28)',
        skyBottom: 'rgba(92, 24, 10, 0.24)',
        tint: '#521107',
        tintAlpha: 0.12,
        kind: 'embers',
        fx: 'heatwave',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
    case 9:
      return {
        url: mineCrystalUrl,
        skyTop: 'rgba(8, 32, 42, 0.22)',
        skyBottom: 'rgba(16, 76, 92, 0.16)',
        tint: '#0e4959',
        tintAlpha: 0.08,
        kind: 'crystal',
        fx: 'aurora',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
    case 10:
      return {
        url: mineCosmosUrl,
        skyTop: 'rgba(14, 8, 34, 0.32)',
        skyBottom: 'rgba(32, 18, 72, 0.24)',
        tint: '#180c36',
        tintAlpha: 0.18,
        kind: 'stars',
        fx: 'arcaneStars',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
    case 11:
      return {
        url: mineAstralUrl,
        skyTop: 'rgba(32, 12, 30, 0.2)',
        skyBottom: 'rgba(72, 24, 56, 0.14)',
        tint: '#3f163b',
        tintAlpha: 0.08,
        kind: 'stars',
        fx: 'aurora',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
    case 12:
      return {
        url: mineChaosUrl,
        skyTop: 'rgba(28, 8, 12, 0.22)',
        skyBottom: 'rgba(76, 18, 14, 0.16)',
        tint: '#2a050c',
        tintAlpha: 0.08,
        kind: 'embers',
        fx: 'ash',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
    case 13:
    default:
      return {
        url: mineSingularityUrl,
        skyTop: 'rgba(16, 6, 36, 0.22)',
        skyBottom: 'rgba(54, 14, 84, 0.16)',
        tint: '#260842',
        tintAlpha: 0.08,
        kind: 'stars',
        fx: 'vortex',
        cropX: 0,
        cropY: 0,
        cropScale: 1
      };
  }
}

const WILD_MAP_SCENES: Record<string, SceneRecipe> = {
  // === Sea Series ===
  sunny: {
    url: wildMeadowCoastUrl,
    skyTop: 'rgba(18, 68, 92, 0.12)',
    skyBottom: 'rgba(255, 214, 138, 0.14)',
    tint: '#0d3b4d',
    tintAlpha: 0.04,
    kind: 'dust',
    fx: 'sunbeams',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  coral: {
    url: wildCoralLagoonUrl,
    skyTop: 'rgba(12, 74, 86, 0.18)',
    skyBottom: 'rgba(32, 142, 152, 0.16)',
    tint: '#0f4c5c',
    tintAlpha: 0.08,
    kind: 'crystal',
    fx: 'caustics',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  nemo: {
    url: wildNemoMaelstromUrl,
    skyTop: 'rgba(8, 22, 42, 0.24)',
    skyBottom: 'rgba(18, 56, 82, 0.16)',
    tint: '#0d2e47',
    tintAlpha: 0.08,
    kind: 'rain',
    fx: 'vortex',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  deep: {
    url: wildSeaDeepUrl,
    skyTop: 'rgba(4, 12, 28, 0.42)',
    skyBottom: 'rgba(10, 42, 66, 0.28)',
    tint: '#071b2e',
    tintAlpha: 0.2,
    kind: 'crystal',
    fx: 'biolum',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },

  // === Forest Series ===
  oak: {
    url: wildForestUrl,
    skyTop: 'rgba(18, 44, 24, 0.14)',
    skyBottom: 'rgba(146, 186, 86, 0.12)',
    tint: '#1c3b1e',
    tintAlpha: 0.05,
    kind: 'dust',
    fx: 'sunbeams',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  mist: {
    url: wildMistForestUrl,
    skyTop: 'rgba(22, 36, 38, 0.26)',
    skyBottom: 'rgba(124, 152, 146, 0.2)',
    tint: '#1e3330',
    tintAlpha: 0.12,
    kind: 'dust',
    fx: 'fog',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  ruins: {
    url: wildAncientRuinsUrl,
    skyTop: 'rgba(16, 28, 18, 0.18)',
    skyBottom: 'rgba(42, 54, 32, 0.12)',
    tint: '#1f2e1c',
    tintAlpha: 0.06,
    kind: 'dust',
    fx: 'ruinMotes',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  root: {
    url: wildForestDarkUrl,
    skyTop: 'rgba(12, 8, 22, 0.44)',
    skyBottom: 'rgba(34, 18, 46, 0.28)',
    tint: '#190f26',
    tintAlpha: 0.22,
    kind: 'crystal',
    fx: 'biolum',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },

  // === Storm Series ===
  wind_slope: {
    url: wildWindSlopeUrl,
    skyTop: 'rgba(22, 54, 82, 0.12)',
    skyBottom: 'rgba(148, 198, 222, 0.10)',
    tint: '#244b66',
    tintAlpha: 0.04,
    kind: 'dust',
    fx: 'sunbeams',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  thunder_walk: {
    url: wildStormUrl,
    skyTop: 'rgba(14, 22, 42, 0.34)',
    skyBottom: 'rgba(42, 68, 108, 0.24)',
    tint: '#11223b',
    tintAlpha: 0.16,
    kind: 'rain',
    fx: 'lightning',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  sky_bridge: {
    url: wildSkyBridgeUrl,
    skyTop: 'rgba(10, 20, 38, 0.2)',
    skyBottom: 'rgba(42, 74, 110, 0.14)',
    tint: '#13243b',
    tintAlpha: 0.06,
    kind: 'rain',
    fx: 'lightning',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  thunder_prison: {
    url: wildThunderPrisonUrl,
    skyTop: 'rgba(14, 10, 34, 0.24)',
    skyBottom: 'rgba(54, 34, 96, 0.16)',
    tint: '#1a0f33',
    tintAlpha: 0.08,
    kind: 'rain',
    fx: 'lightning',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },

  // === Desert Series ===
  sand_dune: {
    url: wildDesertUrl,
    skyTop: 'rgba(54, 36, 18, 0.14)',
    skyBottom: 'rgba(218, 168, 92, 0.14)',
    tint: '#4a3114',
    tintAlpha: 0.06,
    kind: 'dust',
    fx: 'sunbeams',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  mirage_gobi: {
    url: wildMirageGobiUrl,
    skyTop: 'rgba(46, 30, 52, 0.22)',
    skyBottom: 'rgba(206, 138, 84, 0.18)',
    tint: '#3b242c',
    tintAlpha: 0.12,
    kind: 'crystal',
    fx: 'heatwave',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  quicksand_gorge: {
    url: wildQuicksandGorgeUrl,
    skyTop: 'rgba(54, 28, 10, 0.16)',
    skyBottom: 'rgba(164, 92, 34, 0.12)',
    tint: '#4d260b',
    tintAlpha: 0.06,
    kind: 'embers',
    fx: 'sandstorm',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  scorching_wastes: {
    url: wildMirageGobiUrl,
    skyTop: 'rgba(78, 22, 10, 0.42)',
    skyBottom: 'rgba(214, 78, 24, 0.28)',
    tint: '#4f1708',
    tintAlpha: 0.26,
    kind: 'embers',
    fx: 'heatwave',
    cropX: -0.07,
    cropY: -0.04,
    cropScale: 1.16,
    flipX: true
  },

  // === Volcano Series ===
  ash_slope: {
    url: wildVolcanoUrl,
    skyTop: 'rgba(34, 24, 22, 0.28)',
    skyBottom: 'rgba(112, 62, 42, 0.2)',
    tint: '#2e1d1a',
    tintAlpha: 0.14,
    kind: 'dust',
    fx: 'ash',
    cropX: -0.05,
    cropY: 0,
    cropScale: 1.08,
    flipX: true
  },
  sulfur_rift: {
    url: wildSulfurRiftUrl,
    skyTop: 'rgba(42, 38, 12, 0.16)',
    skyBottom: 'rgba(148, 124, 26, 0.12)',
    tint: '#3d330e',
    tintAlpha: 0.06,
    kind: 'embers',
    fx: 'fog',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  magma_bridge: {
    url: wildCalderaMagmaUrl,
    skyTop: 'rgba(54, 14, 8, 0.28)',
    skyBottom: 'rgba(176, 48, 16, 0.24)',
    tint: '#3d0f08',
    tintAlpha: 0.14,
    kind: 'embers',
    fx: 'heatwave',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  caldera_core: {
    url: wildVolcanoUrl,
    skyTop: 'rgba(42, 6, 8, 0.44)',
    skyBottom: 'rgba(196, 36, 14, 0.3)',
    tint: '#330808',
    tintAlpha: 0.24,
    kind: 'embers',
    fx: 'vortex',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },

  // === Ice Series ===
  frost_plain: {
    url: wildFrostWinterUrl,
    skyTop: 'rgba(24, 52, 78, 0.22)',
    skyBottom: 'rgba(148, 206, 236, 0.14)',
    tint: '#16354d',
    tintAlpha: 0.12,
    kind: 'snow',
    fx: 'sunbeams',
    cropX: -0.04,
    cropY: 0,
    cropScale: 1.06
  },
  glacier_rift: {
    url: wildGlacierChasmUrl,
    skyTop: 'rgba(14, 38, 66, 0.26)',
    skyBottom: 'rgba(72, 166, 214, 0.18)',
    tint: '#102b47',
    tintAlpha: 0.14,
    kind: 'crystal',
    fx: 'caustics',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  blizzard_ridge: {
    url: wildFrostWinterUrl,
    skyTop: 'rgba(16, 30, 48, 0.4)',
    skyBottom: 'rgba(162, 194, 218, 0.26)',
    tint: '#16293d',
    tintAlpha: 0.24,
    kind: 'snow',
    fx: 'blizzard',
    cropX: 0.06,
    cropY: -0.04,
    cropScale: 1.15,
    flipX: true
  },
  permafrost_core: {
    url: wildGlacierChasmUrl,
    skyTop: 'rgba(8, 16, 42, 0.46)',
    skyBottom: 'rgba(54, 108, 178, 0.26)',
    tint: '#0c1a38',
    tintAlpha: 0.28,
    kind: 'snow',
    fx: 'aurora',
    cropX: 0.07,
    cropY: 0.05,
    cropScale: 1.16,
    flipX: true
  },

  // === Xmas Limited Series ===
  ginger_town: {
    url: wildXmasVillageUrl,
    skyTop: 'rgba(24, 18, 36, 0.2)',
    skyBottom: 'rgba(184, 104, 42, 0.14)',
    tint: '#2b1910',
    tintAlpha: 0.06,
    kind: 'snow',
    fx: 'aurora',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  bell_woods: {
    url: wildMistForestUrl,
    skyTop: 'rgba(14, 34, 44, 0.3)',
    skyBottom: 'rgba(168, 216, 232, 0.18)',
    tint: '#122e3d',
    tintAlpha: 0.18,
    kind: 'snow',
    fx: 'blizzard',
    cropX: 0.06,
    cropY: -0.04,
    cropScale: 1.12,
    flipX: true
  },
  aurora_lake: {
    url: wildAuroraLakeUrl,
    skyTop: 'rgba(8, 24, 38, 0.18)',
    skyBottom: 'rgba(34, 148, 128, 0.12)',
    tint: '#0e2d3b',
    tintAlpha: 0.06,
    kind: 'snow',
    fx: 'aurora',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  gift_workshop: {
    url: wildGiftWorkshopUrl,
    skyTop: 'rgba(28, 12, 16, 0.18)',
    skyBottom: 'rgba(112, 46, 36, 0.12)',
    tint: '#26111c',
    tintAlpha: 0.06,
    kind: 'snow',
    fx: 'arcaneStars',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },

  // === Tower & Dragon Vault ===
  tower: {
    url: wildTowerUrl,
    skyTop: 'rgba(18, 12, 34, 0.32)',
    skyBottom: 'rgba(84, 52, 134, 0.2)',
    tint: '#18102b',
    tintAlpha: 0.12,
    kind: 'stars',
    fx: 'arcaneStars',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  },
  dragonVault: {
    url: wildDragonVaultUrl,
    skyTop: 'rgba(28, 14, 8, 0.18)',
    skyBottom: 'rgba(148, 92, 24, 0.14)',
    tint: '#3d1f0d',
    tintAlpha: 0.06,
    kind: 'embers',
    fx: 'vortex',
    cropX: 0,
    cropY: 0,
    cropScale: 1
  }
};

function getWildSceneRecipe(mapId: string | undefined, series: string, diff: string, dragonVault: boolean): SceneRecipe {
  if (dragonVault) return WILD_MAP_SCENES.dragonVault;
  if (series === 'tower') return WILD_MAP_SCENES.tower;
  if (mapId && WILD_MAP_SCENES[mapId]) return WILD_MAP_SCENES[mapId];

  const bySeriesDiff: Record<string, Record<string, string>> = {
    sea: { hike: 'sunny', explore: 'coral', thrilling: 'nemo', despair: 'deep' },
    forest: { hike: 'oak', explore: 'mist', thrilling: 'ruins', despair: 'root' },
    storm: { hike: 'wind_slope', explore: 'thunder_walk', thrilling: 'sky_bridge', despair: 'thunder_prison' },
    desert: { hike: 'sand_dune', explore: 'mirage_gobi', thrilling: 'quicksand_gorge', despair: 'scorching_wastes' },
    volcano: { hike: 'ash_slope', explore: 'sulfur_rift', thrilling: 'magma_bridge', despair: 'caldera_core' },
    ice: { hike: 'frost_plain', explore: 'glacier_rift', thrilling: 'blizzard_ridge', despair: 'permafrost_core' },
    xmas: { hike: 'ginger_town', explore: 'bell_woods', thrilling: 'aurora_lake', despair: 'gift_workshop' }
  };
  const fallbackId = bySeriesDiff[series]?.[diff] || bySeriesDiff[series]?.hike || 'oak';
  return WILD_MAP_SCENES[fallbackId] || WILD_MAP_SCENES.oak;
}

export class WorldRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHoverChange: (info: LandmarkHoverInfo | null) => void;

  private imageCache = new Map<string, HTMLImageElement>();
  private currentImg: HTMLImageElement | null = null;
  private prevImg: HTMLImageElement | null = null;
  private fadeAlpha = 1;
  private activeUrl = '';
  private activeRecipe: SceneRecipe = getMineSceneRecipe(1);
  private prevRecipe: SceneRecipe | null = null;
  private particleKind: ParticleKind = 'dust';

  private particles: SceneParticle[] = [];
  private bursts: BurstParticle[] = [];

  // Steady fixed camera framing (no zoom, pan, orbit, or mouse parallax)
  private targetCam = { zoom: 1.0, panX: 0, panY: 0 };
  private curCam = { zoom: 1.0, panX: 0, panY: 0 };

  private currentSnap: WorldSnapshot | null = null;
  private sceneSignature = '';
  private disposed = false;
  private rafId = 0;
  private lastTime = performance.now();
  private elapsed = 0;
  private viewW = 1280;
  private viewH = 720;
  private resizeObs: ResizeObserver | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: {
      onLandmarkClick: (id: WorldLandmarkId) => void;
      onHoverChange: (info: LandmarkHoverInfo | null) => void;
    }
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.onHoverChange = callbacks.onHoverChange;

    this.preloadAllImages();
    this.initAmbientParticles();
    this.bindInputEvents();
    this.resize();

    this.updateSnapshot({
      mode: 'mine',
      depth: 1,
      oreRatio: 0,
      minerCount: 1,
      maxMinerLv: 1,
      swingSpeed: 1,
      xmasActive: false,
      singMode: false,
      wildMapId: 'sunny',
      wildSeries: 'sea',
      wildMapName: '阳光沙滩',
      wildDiff: 'hike',
      hasExplorer: false,
      wildAway: false,
      wildPhase: 'home',
      wildInBattle: false,
      wildComa: false,
      wildHpRatio: 1,
      wildStepProgress: 0,
      wildTowerUnlocked: false
    });

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(document.body);
    this.scheduleLoop();
  }

  private loadImage(url: string): HTMLImageElement {
    const existing = this.imageCache.get(url);
    if (existing) return existing;
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    this.imageCache.set(url, img);
    return img;
  }

  private preloadAllImages() {
    [
      mineSoilUrl,
      mineOutpostUrl,
      mineCavernUrl,
      mineSilverUrl,
      mineGoldUrl,
      mineArcaneUrl,
      mineMithrilUrl,
      mineMagmaUrl,
      mineCrystalUrl,
      mineCosmosUrl,
      mineAstralUrl,
      mineChaosUrl,
      mineSingularityUrl,
      wildMeadowCoastUrl,
      wildCoralLagoonUrl,
      wildSeaDeepUrl,
      wildForestUrl,
      wildMistForestUrl,
      wildForestDarkUrl,
      wildStormUrl,
      wildThunderPrisonUrl,
      wildDesertUrl,
      wildMirageGobiUrl,
      wildVolcanoUrl,
      wildCalderaMagmaUrl,
      wildFrostWinterUrl,
      wildGlacierChasmUrl,
      wildAuroraLakeUrl,
      wildXmasVillageUrl,
      wildGiftWorkshopUrl,
      wildTowerUrl,
      wildDragonVaultUrl,
      wildSkyBridgeUrl,
      wildNemoMaelstromUrl,
      wildAncientRuinsUrl,
      wildWindSlopeUrl,
      wildQuicksandGorgeUrl,
      wildSulfurRiftUrl
    ].forEach((u) => this.loadImage(u));
  }

  private initAmbientParticles() {
    this.particles = [];
    for (let i = 0; i < 68; i++) {
      this.particles.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.015,
        vy: -0.012 - Math.random() * 0.025,
        size: 1.4 + Math.random() * 2.8,
        alpha: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        hue: '#ffe1a1'
      });
    }
  }

  private skyGradCache: CanvasGradient | null = null;
  private vigGradCache: CanvasGradient | null = null;
  private gradCacheKey = '';
  private lastDrawMs = 0;

  private resize() {
    const isCoarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isCoarse ? 1 : 1.25);
    this.viewW = Math.max(320, window.innerWidth);
    this.viewH = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.viewW * dpr);
    this.canvas.height = Math.round(this.viewH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.gradCacheKey = '';
  }

  public zoomIn() {}
  public zoomOut() {}
  public resetCamera() {
    this.targetCam = { zoom: 1.0, panX: 0, panY: 0 };
    this.curCam = { zoom: 1.0, panX: 0, panY: 0 };
  }
  public toggleAutoOrbit(): boolean {
    return false;
  }
  public isAutoOrbiting(): boolean {
    return false;
  }

  public focusLandmark(_id: WorldLandmarkId) {
    // Hotspots intentionally removed per user direction; keep framing steady.
  }

  public spawnBurst(kind: 'gold' | 'ore' | 'wild', _atLandmark?: WorldLandmarkId) {
    const bx = this.viewW * 0.5;
    const by = this.viewH * 0.48;
    const color =
      kind === 'gold'
        ? '#ffd970'
        : kind === 'wild'
        ? '#8ef2b8'
        : this.currentSnap?.mode === 'mine'
        ? getDepthTheme(this.currentSnap.depth).crystalColor
        : '#9ee8ff';

    for (let i = 0; i < 22; i++) {
      if (this.bursts.length >= 120) this.bursts.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 145;
      this.bursts.push({
        x: bx + (Math.random() - 0.5) * 14,
        y: by + (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.35,
        size: 2.2 + Math.random() * 3.0,
        color
      });
    }
  }

  public updateSnapshot(snap: WorldSnapshot) {
    const prev = this.currentSnap;
    this.currentSnap = snap;
    const sig = `${snap.mode}|${snap.depth}|${snap.wildMapId || ''}|${snap.wildSeries}|${snap.wildDiff}|${snap.wildDragonVault ? 1 : 0}`;
    if (sig !== this.sceneSignature) {
      this.sceneSignature = sig;
      const recipe =
        snap.mode === 'mine'
          ? getMineSceneRecipe(snap.depth)
          : getWildSceneRecipe(snap.wildMapId, snap.wildSeries, snap.wildDiff, !!snap.wildDragonVault);

      if (recipe.url !== this.activeUrl) {
        this.prevImg = this.currentImg;
        this.prevRecipe = this.activeRecipe;
        this.currentImg = this.loadImage(recipe.url);
        this.activeUrl = recipe.url;
        this.fadeAlpha = this.prevImg ? 0 : 1;
      }
      this.activeRecipe = recipe;
      this.particleKind = recipe.kind;
      this.onHoverChange(null);

      const accent =
        snap.mode === 'mine'
          ? getDepthTheme(snap.depth).particleColor
          : getWildMapTheme(snap.wildSeries, snap.wildDiff, !!snap.wildDragonVault).particleColor;
      this.particles.forEach((p, idx) => {
        p.hue = idx % 3 === 0 ? '#fff2cf' : accent;
      });

      if (prev && prev.mode !== snap.mode) {
        this.resetCamera();
      }
    }
  }

  private getImageRect(img: HTMLImageElement | null, recipe: SceneRecipe): { x: number; y: number; w: number; h: number } {
    const natW = img?.naturalWidth || 1600;
    const natH = img?.naturalHeight || 900;
    // Always bleed >= 1.08x past viewport edges to trim any baked-in letterbox/frame borders on map paintings
    const cropScale = Math.max(1.08, recipe.cropScale || 1);
    const baseScale = Math.max(this.viewW / natW, this.viewH / natH) * cropScale;
    const drawW = natW * baseScale;
    const drawH = natH * baseScale;
    const maxShiftX = Math.max(0, (drawW - this.viewW) * 0.5);
    const maxShiftY = Math.max(0, (drawH - this.viewH) * 0.5);
    const offsetX = (recipe.cropX || 0) * drawW;
    const offsetY = (recipe.cropY || 0) * drawH;
    const panClampedX = Math.max(-maxShiftX, Math.min(maxShiftX, offsetX));
    const panClampedY = Math.max(-maxShiftY, Math.min(maxShiftY, offsetY));
    return {
      x: (this.viewW - drawW) * 0.5 + panClampedX,
      y: (this.viewH - drawH) * 0.5 + panClampedY,
      w: drawW,
      h: drawH
    };
  }

  private drawImageFramed(img: HTMLImageElement, recipe: SceneRecipe, alpha: number) {
    const rect = this.getImageRect(img, recipe);
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (recipe.flipX) {
      ctx.translate(this.viewW, 0);
      ctx.scale(-1, 1);
      const mirroredX = this.viewW - (rect.x + rect.w);
      ctx.drawImage(img, mirroredX, rect.y, rect.w, rect.h);
    } else {
      ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h);
    }
    ctx.restore();
  }

  private renderProceduralAtmosphere(fx: FxStyle) {
    if (fx === 'none') return;
    const ctx = this.ctx;
    const w = this.viewW;
    const h = this.viewH;
    const t = this.elapsed;

    ctx.save();
    if (fx === 'sunbeams') {
      const grad = ctx.createLinearGradient(w * 0.15, 0, w * 0.65, h * 0.8);
      grad.addColorStop(0, 'rgba(255, 232, 168, 0.16)');
      grad.addColorStop(0.6, 'rgba(255, 218, 128, 0.05)');
      grad.addColorStop(1, 'rgba(255, 218, 128, 0)');
      ctx.fillStyle = grad;
      for (let i = 0; i < 3; i++) {
        const sway = Math.sin(t * 0.4 + i) * 32;
        ctx.beginPath();
        ctx.moveTo(w * (0.14 + i * 0.22) + sway, 0);
        ctx.lineTo(w * (0.28 + i * 0.22) + sway, 0);
        ctx.lineTo(w * (0.56 + i * 0.22) + sway, h);
        ctx.lineTo(w * (0.34 + i * 0.22) + sway, h);
        ctx.closePath();
        ctx.fill();
      }
    } else if (fx === 'aurora') {
      for (let i = 0; i < 3; i++) {
        const yBase = h * (0.14 + i * 0.06);
        const grad = ctx.createLinearGradient(0, yBase - 40, w, yBase + 60);
        grad.addColorStop(0, 'rgba(72, 240, 198, 0.02)');
        grad.addColorStop(0.5, i % 2 === 0 ? 'rgba(92, 255, 196, 0.14)' : 'rgba(130, 168, 255, 0.12)');
        grad.addColorStop(1, 'rgba(72, 240, 198, 0.02)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, yBase);
        for (let sx = 0; sx <= w; sx += 80) {
          const sy = yBase + Math.sin(sx * 0.005 + t * 0.65 + i * 1.4) * 26;
          ctx.lineTo(sx, sy);
        }
        ctx.lineTo(w, yBase + 90);
        ctx.lineTo(0, yBase + 90);
        ctx.closePath();
        ctx.fill();
      }
    } else if (fx === 'caustics') {
      ctx.strokeStyle = 'rgba(134, 242, 255, 0.1)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const y = h * (0.18 + i * 0.12);
        ctx.beginPath();
        for (let sx = 0; sx <= w; sx += 48) {
          const dy = Math.sin(sx * 0.015 + t * 1.1 + i) * 14;
          if (sx === 0) ctx.moveTo(sx, y + dy);
          else ctx.lineTo(sx, y + dy);
        }
        ctx.stroke();
      }
    } else if (fx === 'fog') {
      for (let i = 0; i < 4; i++) {
        const drift = ((t * (14 + i * 4)) % (w * 0.6)) - w * 0.3;
        const y = h * (0.48 + i * 0.11);
        const fogGrad = ctx.createRadialGradient(w * 0.5 + drift, y, 20, w * 0.5 + drift, y, w * 0.55);
        fogGrad.addColorStop(0, 'rgba(198, 224, 218, 0.12)');
        fogGrad.addColorStop(1, 'rgba(198, 224, 218, 0)');
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, y - 140, w, 280);
      }
    } else if (fx === 'lightning') {
      const cycle = t % 4.6;
      if (cycle < 0.16 || (cycle > 0.24 && cycle < 0.32)) {
        ctx.fillStyle = 'rgba(196, 228, 255, 0.16)';
        ctx.fillRect(0, 0, w, h);
      }
    } else if (fx === 'heatwave' || fx === 'sandstorm') {
      const warmGrad = ctx.createLinearGradient(0, h * 0.55, 0, h);
      warmGrad.addColorStop(0, 'rgba(255, 136, 56, 0)');
      warmGrad.addColorStop(1, fx === 'sandstorm' ? 'rgba(226, 152, 74, 0.22)' : 'rgba(255, 92, 34, 0.2)');
      ctx.fillStyle = warmGrad;
      ctx.fillRect(0, h * 0.55, w, h * 0.45);
    } else if (fx === 'blizzard') {
      ctx.strokeStyle = 'rgba(224, 245, 255, 0.14)';
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 18; i++) {
        const px = ((i * 137 + t * 240) % (w + 160)) - 80;
        const py = ((i * 89 + t * 90) % h);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + 28, py + 11);
        ctx.stroke();
      }
    } else if (fx === 'biolum') {
      for (let i = 0; i < 8; i++) {
        const bx = w * (0.1 + ((i * 0.13) % 0.82)) + Math.sin(t * 0.5 + i) * 20;
        const by = h * (0.28 + ((i * 0.19) % 0.52)) + Math.cos(t * 0.6 + i) * 16;
        const pulse = 0.45 + 0.55 * Math.sin(t * 1.9 + i * 1.3);
        const rad = 42 + pulse * 36;
        const g = ctx.createRadialGradient(bx, by, 2, bx, by, rad);
        g.addColorStop(0, `rgba(116, 246, 255, ${(0.16 * pulse).toFixed(3)})`);
        g.addColorStop(1, 'rgba(116, 246, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx === 'vortex' || fx === 'arcaneStars') {
      const cx = w * 0.5;
      const cy = h * 0.38;
      ctx.strokeStyle = fx === 'vortex' ? 'rgba(255, 198, 128, 0.14)' : 'rgba(198, 148, 255, 0.15)';
      ctx.lineWidth = 1.4;
      for (let r = 1; r <= 3; r++) {
        ctx.beginPath();
        ctx.arc(cx, cy, r * 95 + Math.sin(t * 0.7 + r) * 10, t * (0.18 * r), t * (0.18 * r) + Math.PI * 1.35);
        ctx.stroke();
      }
    }

    // Universal living volumetric light blooms & slow swaying shafts across every scene
    const accent =
      this.currentSnap?.mode === 'mine'
        ? getDepthTheme(this.currentSnap.depth).particleColor
        : getWildMapTheme(
            this.currentSnap?.wildSeries || 'sea',
            this.currentSnap?.wildDiff || 'hike',
            !!this.currentSnap?.wildDragonVault
          ).particleColor;

    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 3; i++) {
      const gx = w * (0.2 + i * 0.3) + Math.sin(t * (0.22 + i * 0.08) + i * 2.1) * 48;
      const gy = h * (0.26 + (i % 2) * 0.24) + Math.cos(t * (0.19 + i * 0.06) + i) * 28;
      const rad = Math.min(w, h) * (0.28 + 0.05 * Math.sin(t * 0.65 + i * 1.7));
      const glow = ctx.createRadialGradient(gx, gy, 8, gx, gy, rad);
      glow.addColorStop(0, accent);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.08 + 0.035 * Math.sin(t * 0.9 + i * 1.4);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gx, gy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle diagonal volumetric shafts drifting gently across viewport
    const shaftGrad = ctx.createLinearGradient(w * 0.2, 0, w * 0.6, h * 0.85);
    shaftGrad.addColorStop(0, 'rgba(255, 240, 198, 0.09)');
    shaftGrad.addColorStop(0.55, 'rgba(255, 224, 152, 0.03)');
    shaftGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = 0.72 + 0.25 * Math.sin(t * 0.55);
    ctx.fillStyle = shaftGrad;
    for (let i = 0; i < 2; i++) {
      const sway = Math.sin(t * 0.28 + i * 2.2) * 38;
      const bx = w * (0.16 + i * 0.42) + sway;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + w * 0.09, 0);
      ctx.lineTo(bx + w * 0.26, h);
      ctx.lineTo(bx + w * 0.08, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private bindInputEvents() {
    // Camera zoom, pan, rotate, and mouse-parallax interactions intentionally disabled.
  }

  private scheduleLoop() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame((now) => {
      this.tick(now);
      this.scheduleLoop();
    });
  }

  private tick(now: number) {
    if (document.hidden) {
      this.lastTime = now;
      return;
    }
    const isAnimating = this.fadeAlpha < 1 || this.bursts.length > 0;
    const minFrameMs = isAnimating ? 15 : 31; // 60fps during burst/fade, smooth 32fps ambient idle
    if (this.lastDrawMs > 0 && now - this.lastDrawMs < minFrameMs) {
      return;
    }
    this.lastDrawMs = now;

    const dt = Math.min(0.06, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    const damp = 1 - Math.exp(-8 * dt);
    this.curCam.zoom += (this.targetCam.zoom - this.curCam.zoom) * damp;
    this.curCam.panX += (this.targetCam.panX - this.curCam.panX) * damp;
    this.curCam.panY += (this.targetCam.panY - this.curCam.panY) * damp;

    if (this.fadeAlpha < 1) {
      this.fadeAlpha = Math.min(1, this.fadeAlpha + dt * 2.4);
    }

    const ctx = this.ctx;
    ctx.fillStyle = '#0a1210';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // 1. Illustrated Scene Artwork Layer (crossfade with bespoke crop & framing)
    if (this.prevImg && this.prevImg.complete && this.prevImg.naturalWidth > 0 && this.fadeAlpha < 1) {
      this.drawImageFramed(this.prevImg, this.prevRecipe || this.activeRecipe, 1);
    }
    if (this.currentImg && this.currentImg.complete && this.currentImg.naturalWidth > 0) {
      this.drawImageFramed(this.currentImg, this.activeRecipe, this.fadeAlpha);
    }

    const cacheKey = `${this.viewW}x${this.viewH}|${this.activeRecipe.skyTop}|${this.activeRecipe.skyBottom}`;
    if (this.gradCacheKey !== cacheKey || !this.skyGradCache || !this.vigGradCache) {
      this.gradCacheKey = cacheKey;
      const sg = ctx.createLinearGradient(0, 0, 0, this.viewH);
      sg.addColorStop(0, this.activeRecipe.skyTop);
      sg.addColorStop(0.55, 'rgba(0,0,0,0)');
      sg.addColorStop(1, this.activeRecipe.skyBottom);
      this.skyGradCache = sg;

      const vg = ctx.createRadialGradient(
        this.viewW * 0.5,
        this.viewH * 0.48,
        Math.min(this.viewW, this.viewH) * 0.28,
        this.viewW * 0.5,
        this.viewH * 0.5,
        Math.max(this.viewW, this.viewH) * 0.72
      );
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(0.7, 'rgba(4,9,8,0.16)');
      vg.addColorStop(1, 'rgba(3,7,6,0.48)');
      this.vigGradCache = vg;
    }

    // 2. Vertical Sky / Horizon Gradient + Color Grading
    ctx.fillStyle = this.skyGradCache;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    if (this.activeRecipe.tintAlpha > 0) {
      ctx.fillStyle = this.activeRecipe.tint;
      ctx.globalAlpha = this.activeRecipe.tintAlpha;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
      ctx.globalAlpha = 1;
    }

    // 3. Per-Map Procedural Environmental Effects
    this.renderProceduralAtmosphere(this.activeRecipe.fx);

    // Subtle cinematic edge vignette so HUD remains crisp against busy scenery
    ctx.fillStyle = this.vigGradCache;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // 4. Living Atmospheric Particles (embers / snow / spores / stars)
    ctx.save();
    for (const pt of this.particles) {
      if (this.particleKind === 'snow') {
        pt.y += 0.048 * dt;
        pt.x += Math.sin(this.elapsed * 1.4 + pt.phase) * 0.018 * dt;
      } else if (this.particleKind === 'rain') {
        pt.y += 0.34 * dt;
        pt.x -= 0.095 * dt;
      } else if (this.particleKind === 'stars') {
        pt.y += Math.sin(this.elapsed * 0.7 + pt.phase) * 0.005 * dt;
      } else {
        pt.y += pt.vy * dt * (this.particleKind === 'embers' ? 1.5 : 0.9);
        pt.x += (pt.vx + Math.sin(this.elapsed * 1.1 + pt.phase) * 0.008) * dt;
      }
      if (pt.y < -0.02) pt.y = 1.02;
      if (pt.y > 1.02) pt.y = -0.02;
      if (pt.x < -0.02) pt.x = 1.02;
      if (pt.x > 1.02) pt.x = -0.02;

      const sx = pt.x * this.viewW;
      const sy = pt.y * this.viewH;
      const twinkle = 0.55 + 0.45 * Math.sin(this.elapsed * 2.6 + pt.phase);

      ctx.globalAlpha = pt.alpha * twinkle;
      ctx.fillStyle = pt.hue;
      if (this.particleKind === 'rain') {
        ctx.strokeStyle = pt.hue;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 4, sy + 14);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, pt.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 5. Interactive Burst Sparks (triggered by dock actions like 敲击/出售/出征)
    if (this.bursts.length) {
      ctx.save();
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          this.bursts.splice(i, 1);
          continue;
        }
        b.vy += 260 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const t = 1 - b.life / b.maxLife;
        ctx.globalAlpha = t;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size * (0.6 + 0.6 * t), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObs?.disconnect();
  }
}
