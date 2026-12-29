export type CrystalStyle =
  | 'earth'
  | 'copper'
  | 'iron'
  | 'silver'
  | 'gold'
  | 'mithril'
  | 'gem'
  | 'lava'
  | 'prism'
  | 'void'
  | 'astral'
  | 'chaos'
  | 'singularity';

export interface DepthTheme {
  depth: number;
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  fogDensity: number;
  groundColor: string;
  rockBase: string;
  rockHighlight: string;
  crystalColor: string;
  crystalEmissive: string;
  accentColor: string;
  keyLightColor: string;
  keyIntensity: number;
  rimLightColor: string;
  ambientColor: string;
  ambientIntensity: number;
  particleColor: string;
  crystalStyle: CrystalStyle;
  hasLava?: boolean;
  hasMonoliths?: boolean;
  hasOrbitRings?: boolean;
}

export const DEPTH_THEMES: DepthTheme[] = [
  {
    depth: 1,
    skyTop: '#1c2621',
    skyHorizon: '#484032',
    fogColor: '#363026',
    fogDensity: 0.015,
    groundColor: '#6f5846',
    rockBase: '#5b4738',
    rockHighlight: '#8d6e63',
    crystalColor: '#9e7d67',
    crystalEmissive: '#3d2a1d',
    accentColor: '#d9a45b',
    keyLightColor: '#ffe4b8',
    keyIntensity: 2.1,
    rimLightColor: '#88a89a',
    ambientColor: '#485249',
    ambientIntensity: 0.75,
    particleColor: '#e7c68e',
    crystalStyle: 'earth'
  },
  {
    depth: 2,
    skyTop: '#1c2224',
    skyHorizon: '#563c2b',
    fogColor: '#3c2d23',
    fogDensity: 0.016,
    groundColor: '#5c4333',
    rockBase: '#4b372c',
    rockHighlight: '#8d5d40',
    crystalColor: '#cd7f32',
    crystalEmissive: '#59290c',
    accentColor: '#52b89a',
    keyLightColor: '#ffd4a3',
    keyIntensity: 2.1,
    rimLightColor: '#58b39a',
    ambientColor: '#453e38',
    ambientIntensity: 0.72,
    particleColor: '#e59a54',
    crystalStyle: 'copper'
  },
  {
    depth: 3,
    skyTop: '#161d24',
    skyHorizon: '#313d48',
    fogColor: '#263038',
    fogDensity: 0.017,
    groundColor: '#3d454d',
    rockBase: '#313840',
    rockHighlight: '#616d78',
    crystalColor: '#9aa5b1',
    crystalEmissive: '#2e3c4a',
    accentColor: '#7eb2d6',
    keyLightColor: '#e5eef8',
    keyIntensity: 2.0,
    rimLightColor: '#6999c4',
    ambientColor: '#3c4956',
    ambientIntensity: 0.72,
    particleColor: '#b9cadb',
    crystalStyle: 'iron'
  },
  {
    depth: 4,
    skyTop: '#141c29',
    skyHorizon: '#314257',
    fogColor: '#223040',
    fogDensity: 0.017,
    groundColor: '#3a4654',
    rockBase: '#2c3745',
    rockHighlight: '#6f8094',
    crystalColor: '#d9e3ec',
    crystalEmissive: '#4d6580',
    accentColor: '#a6d2f5',
    keyLightColor: '#eef6ff',
    keyIntensity: 2.15,
    rimLightColor: '#9bc9f2',
    ambientColor: '#45566b',
    ambientIntensity: 0.78,
    particleColor: '#e2effa',
    crystalStyle: 'silver'
  },
  {
    depth: 5,
    skyTop: '#1e1912',
    skyHorizon: '#584422',
    fogColor: '#3a2d19',
    fogDensity: 0.016,
    groundColor: '#5c4a2b',
    rockBase: '#453620',
    rockHighlight: '#8b6d3c',
    crystalColor: '#ffd54f',
    crystalEmissive: '#8c5a00',
    accentColor: '#ffda73',
    keyLightColor: '#ffe7a0',
    keyIntensity: 2.25,
    rimLightColor: '#f5b042',
    ambientColor: '#57482d',
    ambientIntensity: 0.76,
    particleColor: '#ffe07d',
    crystalStyle: 'gold'
  },
  {
    depth: 6,
    skyTop: '#0f1a28',
    skyHorizon: '#233c52',
    fogColor: '#192d3f',
    fogDensity: 0.018,
    groundColor: '#293b4d',
    rockBase: '#212f3d',
    rockHighlight: '#4f6d88',
    crystalColor: '#7c9cb8',
    crystalEmissive: '#27658a',
    accentColor: '#73d3f7',
    keyLightColor: '#cceaff',
    keyIntensity: 1.95,
    rimLightColor: '#4bc6e8',
    ambientColor: '#2d4559',
    ambientIntensity: 0.75,
    particleColor: '#8cdaf8',
    crystalStyle: 'mithril',
    hasMonoliths: true
  },
  {
    depth: 7,
    skyTop: '#1e1123',
    skyHorizon: '#4b2347',
    fogColor: '#321932',
    fogDensity: 0.018,
    groundColor: '#3c253b',
    rockBase: '#2b1b2d',
    rockHighlight: '#693c66',
    crystalColor: '#f06292',
    crystalEmissive: '#941e4d',
    accentColor: '#ff87b2',
    keyLightColor: '#ffd9e8',
    keyIntensity: 2.0,
    rimLightColor: '#c965f2',
    ambientColor: '#462647',
    ambientIntensity: 0.75,
    particleColor: '#ff96bd',
    crystalStyle: 'gem',
    hasMonoliths: true
  },
  {
    depth: 8,
    skyTop: '#1c0d09',
    skyHorizon: '#592012',
    fogColor: '#36140c',
    fogDensity: 0.019,
    groundColor: '#2f1c18',
    rockBase: '#221411',
    rockHighlight: '#592c21',
    crystalColor: '#ff7043',
    crystalEmissive: '#b82908',
    accentColor: '#ff9d42',
    keyLightColor: '#ffba82',
    keyIntensity: 1.9,
    rimLightColor: '#ff511c',
    ambientColor: '#421d14',
    ambientIntensity: 0.72,
    particleColor: '#ff873b',
    crystalStyle: 'lava',
    hasLava: true
  },
  {
    depth: 9,
    skyTop: '#0d1e26',
    skyHorizon: '#1c4d5b',
    fogColor: '#133742',
    fogDensity: 0.017,
    groundColor: '#214552',
    rockBase: '#18343e',
    rockHighlight: '#3d798c',
    crystalColor: '#4dd0e1',
    crystalEmissive: '#10899c',
    accentColor: '#8ef2ff',
    keyLightColor: '#d9fbff',
    keyIntensity: 2.1,
    rimLightColor: '#49e2f2',
    ambientColor: '#245261',
    ambientIntensity: 0.8,
    particleColor: '#8ef2ff',
    crystalStyle: 'prism',
    hasMonoliths: true
  },
  {
    depth: 10,
    skyTop: '#0b0819',
    skyHorizon: '#231747',
    fogColor: '#160f2e',
    fogDensity: 0.02,
    groundColor: '#1d1633',
    rockBase: '#140f24',
    rockHighlight: '#3d2c6b',
    crystalColor: '#b388ff',
    crystalEmissive: '#5930b8',
    accentColor: '#caa8ff',
    keyLightColor: '#dcd0ff',
    keyIntensity: 1.85,
    rimLightColor: '#8854ff',
    ambientColor: '#281d4a',
    ambientIntensity: 0.74,
    particleColor: '#c39eff',
    crystalStyle: 'void',
    hasMonoliths: true,
    hasOrbitRings: true
  },
  {
    depth: 11,
    skyTop: '#160d1f',
    skyHorizon: '#48224a',
    fogColor: '#2c1530',
    fogDensity: 0.018,
    groundColor: '#2c1b33',
    rockBase: '#201326',
    rockHighlight: '#5c3363',
    crystalColor: '#f8bbd0',
    crystalEmissive: '#b5457c',
    accentColor: '#ffd4e6',
    keyLightColor: '#ffe8f3',
    keyIntensity: 2.05,
    rimLightColor: '#e675b8',
    ambientColor: '#402247',
    ambientIntensity: 0.8,
    particleColor: '#ffc7de',
    crystalStyle: 'astral',
    hasMonoliths: true,
    hasOrbitRings: true
  },
  {
    depth: 12,
    skyTop: '#190b0f',
    skyHorizon: '#4f1b16',
    fogColor: '#301110',
    fogDensity: 0.019,
    groundColor: '#261414',
    rockBase: '#1a0d0e',
    rockHighlight: '#662820',
    crystalColor: '#ff8a65',
    crystalEmissive: '#c43214',
    accentColor: '#ffab66',
    keyLightColor: '#ffc19e',
    keyIntensity: 2.0,
    rimLightColor: '#ff4f38',
    ambientColor: '#421a16',
    ambientIntensity: 0.75,
    particleColor: '#ff905c',
    crystalStyle: 'chaos',
    hasLava: true,
    hasMonoliths: true,
    hasOrbitRings: true
  },
  {
    depth: 13,
    skyTop: '#080512',
    skyHorizon: '#35104a',
    fogColor: '#1f092c',
    fogDensity: 0.017,
    groundColor: '#1b1126',
    rockBase: '#120a1a',
    rockHighlight: '#532570',
    crystalColor: '#e040fb',
    crystalEmissive: '#9b0eb8',
    accentColor: '#ffd770',
    keyLightColor: '#f5dcff',
    keyIntensity: 2.2,
    rimLightColor: '#e040fb',
    ambientColor: '#36144d',
    ambientIntensity: 0.82,
    particleColor: '#f59cff',
    crystalStyle: 'singularity',
    hasMonoliths: true,
    hasOrbitRings: true
  }
];

export interface WildBiomeTheme {
  series: string;
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  fogDensity: number;
  terrainColor: string;
  rockColor: string;
  accentColor: string;
  liquidColor: string;
  liquidEmissive: string;
  foliageColor: string;
  keyLightColor: string;
  rimLightColor: string;
  ambientColor: string;
  particleColor: string;
}

export const WILD_BIOME_THEMES: Record<string, WildBiomeTheme> = {
  sea: {
    series: 'sea',
    skyTop: '#163847',
    skyHorizon: '#599499',
    fogColor: '#386c75',
    fogDensity: 0.013,
    terrainColor: '#c2ab7e',
    rockColor: '#6f6b63',
    accentColor: '#64d2d9',
    liquidColor: '#1d7588',
    liquidEmissive: '#093440',
    foliageColor: '#3a7d52',
    keyLightColor: '#fff1cf',
    rimLightColor: '#6de0e6',
    ambientColor: '#4c757d',
    particleColor: '#b8f5fa'
  },
  forest: {
    series: 'forest',
    skyTop: '#13261d',
    skyHorizon: '#3c5e46',
    fogColor: '#284231',
    fogDensity: 0.015,
    terrainColor: '#3e5938',
    rockColor: '#4f574b',
    accentColor: '#98db6e',
    liquidColor: '#275952',
    liquidEmissive: '#0c2623',
    foliageColor: '#2d6336',
    keyLightColor: '#f5ecc4',
    rimLightColor: '#8ad47f',
    ambientColor: '#3b5741',
    particleColor: '#d9ff8f'
  },
  storm: {
    series: 'storm',
    skyTop: '#0e1726',
    skyHorizon: '#2a4161',
    fogColor: '#1c2d45',
    fogDensity: 0.017,
    terrainColor: '#2f3a4a',
    rockColor: '#232b38',
    accentColor: '#78d2ff',
    liquidColor: '#162840',
    liquidEmissive: '#103559',
    foliageColor: '#3b546b',
    keyLightColor: '#cde5ff',
    rimLightColor: '#5cbfff',
    ambientColor: '#2d415c',
    particleColor: '#8ce0ff'
  },
  desert: {
    series: 'desert',
    skyTop: '#332418',
    skyHorizon: '#946c3e',
    fogColor: '#664a2b',
    fogDensity: 0.014,
    terrainColor: '#b88f54',
    rockColor: '#7a5937',
    accentColor: '#ffcb6b',
    liquidColor: '#2c7478',
    liquidEmissive: '#0f3638',
    foliageColor: '#5c733d',
    keyLightColor: '#ffe3a8',
    rimLightColor: '#f5a952',
    ambientColor: '#6b5336',
    particleColor: '#ffe29c'
  },
  volcano: {
    series: 'volcano',
    skyTop: '#1a0c0a',
    skyHorizon: '#5c2214',
    fogColor: '#38150d',
    fogDensity: 0.018,
    terrainColor: '#2e1d1b',
    rockColor: '#1f1312',
    accentColor: '#ff7b3b',
    liquidColor: '#e64215',
    liquidEmissive: '#b82504',
    foliageColor: '#4a261f',
    keyLightColor: '#ffb78c',
    rimLightColor: '#ff4f1f',
    ambientColor: '#471e16',
    particleColor: '#ff964f'
  },
  ice: {
    series: 'ice',
    skyTop: '#152536',
    skyHorizon: '#4f7a9c',
    fogColor: '#32516b',
    fogDensity: 0.014,
    terrainColor: '#b9d4e6',
    rockColor: '#5f788c',
    accentColor: '#91ecff',
    liquidColor: '#357494',
    liquidEmissive: '#14445c',
    foliageColor: '#4b737d',
    keyLightColor: '#edf8ff',
    rimLightColor: '#70dbff',
    ambientColor: '#4c6d85',
    particleColor: '#eefaff'
  },
  xmas: {
    series: 'xmas',
    skyTop: '#111e2e',
    skyHorizon: '#355269',
    fogColor: '#22384a',
    fogDensity: 0.014,
    terrainColor: '#c9dce6',
    rockColor: '#596b78',
    accentColor: '#ffcf66',
    liquidColor: '#2b5f75',
    liquidEmissive: '#123342',
    foliageColor: '#23593a',
    keyLightColor: '#fff0d4',
    rimLightColor: '#ff9970',
    ambientColor: '#3d5669',
    particleColor: '#ffffff'
  },
  tower: {
    series: 'tower',
    skyTop: '#12101f',
    skyHorizon: '#3c2e54',
    fogColor: '#261d38',
    fogDensity: 0.016,
    terrainColor: '#332b42',
    rockColor: '#241e30',
    accentColor: '#f5c469',
    liquidColor: '#281d42',
    liquidEmissive: '#3d2266',
    foliageColor: '#43355c',
    keyLightColor: '#ffebc2',
    rimLightColor: '#a67dff',
    ambientColor: '#3b2e52',
    particleColor: '#ffd985'
  }
};

export function getDepthTheme(depth: number): DepthTheme {
  const idx = Math.max(0, Math.min(DEPTH_THEMES.length - 1, Math.floor(depth || 1) - 1));
  return DEPTH_THEMES[idx];
}

export function getWildBiomeTheme(series: string): WildBiomeTheme {
  return WILD_BIOME_THEMES[series] || WILD_BIOME_THEMES.forest;
}

export interface WildMapThemeResolved extends WildBiomeTheme {
  diff: string;
  keyIntensity: number;
  ambientIntensity: number;
  accentEmissiveIntensity: number;
  hazardTint: string;
}

const DIFF_MULTIPLIERS: Record<string, { skyDarken: number; fogScale: number; keyInt: number; glowInt: number; hazardTint: string }> = {
  hike: { skyDarken: 0.0, fogScale: 0.72, keyInt: 2.35, glowInt: 0.45, hazardTint: '#ffe8b8' },
  explore: { skyDarken: 0.14, fogScale: 0.94, keyInt: 2.05, glowInt: 0.72, hazardTint: '#9be0ff' },
  thrilling: { skyDarken: 0.30, fogScale: 1.18, keyInt: 1.8, glowInt: 1.05, hazardTint: '#ff9c47' },
  despair: { skyDarken: 0.46, fogScale: 1.42, keyInt: 1.55, glowInt: 1.45, hazardTint: '#ff3b5c' }
};

function mixHex(hexA: string, hexB: string, t: number): string {
  const parse = (h: string) => {
    const clean = h.replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16) || 0,
      parseInt(clean.slice(2, 4), 16) || 0,
      parseInt(clean.slice(4, 6), 16) || 0
    ];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const mix = (a: number, b: number) => Math.max(0, Math.min(255, Math.round(a + (b - a) * t))).toString(16).padStart(2, '0');
  return `#${mix(r1, r2)}${mix(g1, g2)}${mix(b1, b2)}`;
}

export function getWildMapTheme(series: string, diff = 'hike', dragonVault = false): WildMapThemeResolved {
  const base = getWildBiomeTheme(series);
  const mod = DIFF_MULTIPLIERS[diff] || DIFF_MULTIPLIERS.hike;
  const darkTarget = dragonVault ? '#1c0c14' : diff === 'despair' ? '#160912' : '#0b1018';
  const accentMix = dragonVault ? '#ffd26b' : mod.hazardTint;

  return {
    ...base,
    diff,
    skyTop: mixHex(base.skyTop, darkTarget, mod.skyDarken + (dragonVault ? 0.25 : 0)),
    skyHorizon: mixHex(base.skyHorizon, dragonVault ? '#4a2326' : darkTarget, mod.skyDarken * 0.88),
    fogColor: mixHex(base.fogColor, dragonVault ? '#32161e' : darkTarget, mod.skyDarken * 0.72),
    fogDensity: Math.min(0.028, base.fogDensity * mod.fogScale),
    terrainColor: mixHex(base.terrainColor, darkTarget, mod.skyDarken * 0.42),
    rockColor: mixHex(base.rockColor, darkTarget, mod.skyDarken * 0.35),
    accentColor: mixHex(base.accentColor, accentMix, diff === 'hike' ? 0.0 : mod.skyDarken * 0.45),
    rimLightColor: mixHex(base.rimLightColor, accentMix, diff === 'hike' ? 0.0 : mod.skyDarken * 0.5),
    keyIntensity: mod.keyInt,
    ambientIntensity: diff === 'despair' ? 0.62 : diff === 'thrilling' ? 0.7 : 0.84,
    accentEmissiveIntensity: mod.glowInt + (dragonVault ? 0.4 : 0),
    hazardTint: accentMix
  };
}
