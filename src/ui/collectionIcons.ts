/**
 * Bespoke themed SVG icon library for every wild collection, heart, and special exhibit item.
 * Keeps every 陈列位 slot and inventory card crisp, unique, and free of uneven OS emojis.
 */

const BASE = (body: string, viewBox = '0 0 24 24') =>
  `<svg viewBox="${viewBox}" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const COLLECTION_SVGS: Record<string, string> = {
  /* ===== SEA (海洋) ===== */
  shell: BASE(`<path d="M4 17c0-6 3.5-11 8-11s8 5 8 11c-2.5 2-5.5 2.5-8 2.5S6.5 19 4 17z" fill="#63d2ff" fill-opacity="0.22" stroke="#7bdcff"/><path d="M12 6v13M8 8.5l2 10.5M16 8.5l-2 10.5M5.5 12.5l4.2 6.5M18.5 12.5l-4.2 6.5" stroke="#a6ebff"/>`),
  pink_sand: BASE(`<path d="M3 18h18l-2-5c-3-2-6-1-7-4-2 2-4 3-7 3z" fill="#ff9cc2" fill-opacity="0.32" stroke="#ffb3d1"/><circle cx="9" cy="15" r="0.8" fill="#ffe1ee" stroke="none"/><circle cx="14" cy="16" r="0.9" fill="#ffe1ee" stroke="none"/><circle cx="12" cy="13" r="0.7" fill="#fff0f6" stroke="none"/>`),
  jellyfish: BASE(`<path d="M6 12a6 6 0 0 1 12 0c0 1.4-12 1.4-12 0z" fill="#70d6ff" fill-opacity="0.28" stroke="#85e0ff"/><path d="M8 13.5c-.5 2.5 1 4 0 6M12 13.5c0 2.5-.8 4.2 0 6.5M16 13.5c.5 2.5-1 4 0 6" stroke="#b5f0ff"/>`),
  pearl: BASE(`<circle cx="12" cy="12" r="7" fill="#e8f6ff" fill-opacity="0.3" stroke="#d8f2ff"/><circle cx="9.8" cy="9.6" r="1.8" fill="#ffffff" stroke="none" opacity="0.85"/><path d="M7.5 15.5a6 6 0 0 0 8.5 1" stroke="#9be2ff" opacity="0.75"/>`),
  wreck: BASE(`<path d="M3 14h18l-2.5 5H5.5z" fill="#8d6242" fill-opacity="0.38" stroke="#cfa174"/><path d="M12 14V5l5 4-5 1.5M7 14l2-4 3 1" stroke="#e8c89e"/><path d="M4 21c2-.8 4-.8 6 0s4 .8 6 0 3-.8 4 0" stroke="#6ecbff"/>`),
  sail: BASE(`<path d="M8 4v16" stroke="#e2be78"/><path d="M8 5c7 1 10 5 10 10H8z" fill="#b4ecff" fill-opacity="0.28" stroke="#88dcff"/><path d="M5 20h14" stroke="#6bc4eb"/>`),
  water_seed: BASE(`<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10 12 3 12 3z" fill="#46baff" fill-opacity="0.34" stroke="#7dd8ff"/><path d="M9.5 15a2.8 2.8 0 0 0 3 2.5" stroke="#dff6ff"/>`),
  waterheart: BASE(`<path d="M12 20s-7-4.5-7-9.5a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10.5C19 15.5 12 20 12 20z" fill="#3fc7ff" fill-opacity="0.38" stroke="#9ce8ff"/><circle cx="12" cy="11.8" r="2.1" fill="#e6faff" stroke="none"/>`),

  /* ===== FOREST (森林) ===== */
  moss: BASE(`<path d="M4 17c1-4 4-6 6-4 1-3 5-5 7-2 2 1 3 3 3 6z" fill="#67c76e" fill-opacity="0.32" stroke="#8ae68f"/><circle cx="9" cy="13" r="1" fill="#c7ffcb" stroke="none"/><circle cx="15" cy="14" r="1.1" fill="#c7ffcb" stroke="none"/>`),
  glow_cap: BASE(`<path d="M5 12a7 7 0 0 1 14 0z" fill="#7bf2c3" fill-opacity="0.32" stroke="#88ffcf"/><path d="M10 12v7h4v-7" fill="#d9fff0" fill-opacity="0.2" stroke="#b3ffe0"/><circle cx="9.5" cy="9" r="1" fill="#ffffff" stroke="none"/><circle cx="14.5" cy="9.5" r="0.9" fill="#ffffff" stroke="none"/>`),
  dew_bead: BASE(`<circle cx="12" cy="12" r="6.5" fill="#70b564" fill-opacity="0.34" stroke="#9be082"/><path d="M12 5.5v13M6.2 10c2.2 1 9.4 1 11.6 0M6.2 14.2c2.2-.8 9.4-.8 11.6 0" stroke="#c8ffae" opacity="0.6"/><circle cx="9.5" cy="9" r="1.3" fill="#e6ffd8" stroke="none"/>`),
  butterfly: BASE(`<path d="M12 7v10" stroke="#d9f0a3"/><path d="M12 10C9 5 4 6 4.5 10.5S9 14 12 12M12 10c3-5 8-4 7.5.5S15 14 12 12" fill="#82edaa" fill-opacity="0.32" stroke="#9cffc2"/><path d="M12 12.5c-2.5 1-5 3.5-3.5 5.5S11.5 17 12 14M12 12.5c2.5 1 5 3.5 3.5 5.5S12.5 17 12 14" fill="#ffe085" fill-opacity="0.28" stroke="#ffe599"/>`),
  root_remnant: BASE(`<path d="M12 4v10M12 14c-3 0-5 2-7 6M12 14c3 0 5 2 7 6M12 14l-1 6M12 14l2.5 5" stroke="#c49464"/><path d="M8 7c2 1 6 1 8 0" stroke="#7bd67c"/>`),
  treant_arm: BASE(`<path d="M5 17l5-6 3 2 5-6 1 2-5 7-3-1-4 4z" fill="#8f633e" fill-opacity="0.36" stroke="#c99b70"/><path d="M16 7l3-2M17 9l3 0" stroke="#85e07d"/>`),
  wood_seed: BASE(`<path d="M12 20c5-2.5 7-7 6-13-6-1-10.5 1-13 6 0 4 3 6.5 7 7z" fill="#63d17c" fill-opacity="0.32" stroke="#8ef2a3"/><path d="M6.5 18L15 9.5" stroke="#caffd4"/>`),
  woodheart: BASE(`<path d="M12 20s-7-4.5-7-9.5a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10.5C19 15.5 12 20 12 20z" fill="#5fe08d" fill-opacity="0.38" stroke="#a6ffbe"/><path d="M12 8.5v7M9.5 11.5L12 14l2.5-2.5" stroke="#e9fff0"/>`),

  /* ===== STORM (风暴) ===== */
  storm_feather: BASE(`<path d="M18 5c-7 0-11 4.5-12 13 6.5-.8 12-5 12-13z" fill="#7ec9ff" fill-opacity="0.28" stroke="#a3ddff"/><path d="M6 18l8-8" stroke="#fff3a8"/>`),
  storm_chime: BASE(`<path d="M12 4v3M7 7h10" stroke="#d9c68a"/><rect x="8" y="7" width="8" height="7" rx="3" fill="#8dd0ff" fill-opacity="0.28" stroke="#a8e0ff"/><path d="M12 14v5l-2 1.5" stroke="#ffe599"/>`),
  storm_compass: BASE(`<circle cx="12" cy="12" r="8" fill="#5ca8e8" fill-opacity="0.2" stroke="#9cd6ff"/><polygon points="12 6 14.2 12 12 18 9.8 12" fill="#ffe066" fill-opacity="0.45" stroke="#ffea85"/><circle cx="12" cy="12" r="1.2" fill="#ffffff" stroke="none"/>`),
  storm_vane: BASE(`<path d="M12 4v16M8 20h8" stroke="#99d2ff"/><path d="M5 9h14l-3-2.5M19 9l-3 2.5" stroke="#ffe173"/>`),
  storm_core: BASE(`<circle cx="12" cy="12" r="6" fill="#639bff" fill-opacity="0.32" stroke="#9cc4ff"/><path d="M13 6l-4 6h3.5l-1.5 6 4.5-6.5H12z" fill="#fff099" stroke="#ffe066" stroke-width="1"/>`),
  storm_needle: BASE(`<path d="M12 3l1 9-1.8 1.5 1.3 7.5M12 3v3" stroke="#99e2ff"/><path d="M7 11l3 1M17 10l-3 1.5" stroke="#ffe680"/>`),
  storm_seal: BASE(`<polygon points="13 2 5 13 11 13 10 22 19 10 13 10" fill="#ffe169" fill-opacity="0.35" stroke="#fff099"/>`),
  stormheart: BASE(`<path d="M12 20s-7-4.5-7-9.5a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10.5C19 15.5 12 20 12 20z" fill="#81b4ff" fill-opacity="0.38" stroke="#b8d6ff"/><path d="M12.5 8l-2.5 4h2.5l-1 4 3-4.5h-2.5z" fill="#fff29e" stroke="none"/>`),

  /* ===== XMAS (凛冬礼境) ===== */
  xmas_bell: BASE(`<path d="M6 16h12l-1.5-5a4.5 4.5 0 0 0-9 0z" fill="#f5c65b" fill-opacity="0.36" stroke="#ffd97d"/><path d="M10 16a2 2 0 0 0 4 0M12 4v2" stroke="#ffe89e"/>`),
  xmas_candy: BASE(`<path d="M9 20V8a3.5 3.5 0 0 1 7 0v1.5" stroke="#ff7a8a" stroke-width="3"/><path d="M9 12l2-1.5M9 16l2-1.5M12 5.2l1.5 1.5" stroke="#fff5f7" stroke-width="1.3"/>`),
  xmas_wreath: BASE(`<circle cx="12" cy="12" r="7" stroke="#62c478" stroke-width="3"/><circle cx="12" cy="5.5" r="1.4" fill="#ff6670" stroke="none"/><circle cx="7" cy="15" r="1.2" fill="#ffd966" stroke="none"/><circle cx="17" cy="14" r="1.2" fill="#ff6670" stroke="none"/>`),
  xmas_globe: BASE(`<circle cx="12" cy="11" r="6.5" fill="#9de2ff" fill-opacity="0.22" stroke="#b8ebff"/><path d="M8 18h8l1 2.5H7z" fill="#8a6242" stroke="#d4a87a"/><circle cx="10" cy="9.5" r="0.8" fill="#ffffff" stroke="none"/><circle cx="14" cy="10.5" r="0.9" fill="#ffffff" stroke="none"/><path d="M10 14l2-3 2 3z" fill="#70d188" stroke="none"/>`),
  xmas_saddle: BASE(`<path d="M4 13c3-4 6-4 8-1s5 3 8-1v5c-3 3-6 2-8 0s-5 3-8 0z" fill="#e6b04d" fill-opacity="0.34" stroke="#ffd878"/>`),
  xmas_sock: BASE(`<path d="M9 4h7v9l2.5 2.5a3.2 3.2 0 1 1-4.5 4.5L9 15z" fill="#e05862" fill-opacity="0.36" stroke="#ff8a92"/><path d="M8 4h9v3H8z" fill="#fff2f2" fill-opacity="0.6" stroke="#ffd9dc"/>`),
  xmas_crown: BASE(`<path d="M4 17l2-9 6 4 6-4 2 9z" fill="#ffd25e" fill-opacity="0.34" stroke="#ffe599"/><circle cx="12" cy="5.5" r="1.5" fill="#fff6cc" stroke="none"/>`),
  xmasheart: BASE(`<path d="M12 20s-7-4.5-7-9.5a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10.5C19 15.5 12 20 12 20z" fill="#ff7380" fill-opacity="0.38" stroke="#ffb3ba"/><path d="M12 8.5l.8 2 2.2.2-1.7 1.3.6 2.1-1.9-1.2-1.9 1.2.6-2.1L9 10.7l2.2-.2z" fill="#fff4bd" stroke="none"/>`),
  big_snowman: BASE(`<circle cx="12" cy="16" r="4.5" fill="#e8f7ff" fill-opacity="0.38" stroke="#dff4ff"/><circle cx="12" cy="9" r="3.2" fill="#e8f7ff" fill-opacity="0.45" stroke="#ffffff"/><path d="M9.5 6h5M12 9.2l2.4.6" stroke="#ff9457"/><circle cx="11" cy="8.2" r="0.6" fill="#2b3a4a" stroke="none"/><circle cx="13" cy="8.2" r="0.6" fill="#2b3a4a" stroke="none"/>`),

  /* ===== DESERT (沙海) ===== */
  sand_hourglass: BASE(`<path d="M7 4h10M7 20h10M8 4c0 5 8 5 8 8s-8 3-8 8M16 4c0 5-8 5-8 8s8 3 8 8" stroke="#f0c869"/><path d="M9.5 18h5l-2.5-3.2z" fill="#ffd970" stroke="none"/>`),
  sand_bell: BASE(`<path d="M7 15h10l-1-6a4 4 0 0 0-8 0z" fill="#d99f4c" fill-opacity="0.35" stroke="#f2c478"/><circle cx="12" cy="17.5" r="1.5" fill="#ffe19c" stroke="none"/><path d="M10 5h4" stroke="#f2c478"/>`),
  sand_prism: BASE(`<polygon points="12 4 20 18 4 18" fill="#ffd16b" fill-opacity="0.28" stroke="#ffe59e"/><path d="M12 4l2.5 14M6.5 13.5l11 0" stroke="#fff3c4" opacity="0.65"/>`),
  sand_astrolabe: BASE(`<circle cx="12" cy="12" r="7.5" stroke="#f2c866"/><ellipse cx="12" cy="12" rx="7.5" ry="3.2" stroke="#ffd885"/><circle cx="12" cy="12" r="1.8" fill="#ffe899" stroke="none"/>`),
  sand_scepter: BASE(`<path d="M7 19L15 9" stroke="#e6ba5c" stroke-width="2"/><circle cx="16.5" cy="7.5" r="3.5" fill="#ffdf78" fill-opacity="0.35" stroke="#fff0a6"/><path d="M16.5 2.5v1.5M21.5 7.5H20" stroke="#fff0a6"/>`),
  sand_branch: BASE(`<path d="M6 19l6-7 2-7M12 12l6-3M10 14l-3-2" stroke="#cfa168"/><circle cx="18" cy="9" r="1.3" fill="#6fd6ff" stroke="none"/>`),
  sand_seed: BASE(`<path d="M12 4l7 8-7 8-7-8z" fill="#f7c152" fill-opacity="0.36" stroke="#ffe085"/><circle cx="12" cy="12" r="2.2" fill="#fff3c4" stroke="none"/>`),
  sandheart: BASE(`<path d="M12 20s-7-4.5-7-9.5a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10.5C19 15.5 12 20 12 20z" fill="#f7b945" fill-opacity="0.4" stroke="#ffe28c"/><polygon points="12 8.5 14.5 11.8 12 15 9.5 11.8" fill="#fff5cc" stroke="none"/>`),

  /* ===== VOLCANO (熔岩火山) ===== */
  volcano_glass: BASE(`<polygon points="12 3 18 9 15 20 7 18 5 10" fill="#4f4854" fill-opacity="0.5" stroke="#ff9666"/><path d="M10 7l2 6-3 3" stroke="#ffbe8a"/>`),
  volcano_shard: BASE(`<polygon points="12 3 19 11 13 21 6 13" fill="#ff6640" fill-opacity="0.36" stroke="#ff9b70"/><path d="M12 3v18" stroke="#ffd299" opacity="0.6"/>`),
  volcano_sulfur: BASE(`<polygon points="8 6 14 4 19 10 16 19 7 18 5 11" fill="#e6db45" fill-opacity="0.34" stroke="#fff27d"/><path d="M10 9l4 1-1 5" stroke="#fff7b3"/>`),
  volcano_core: BASE(`<circle cx="12" cy="12" r="6.8" fill="#d94a38" fill-opacity="0.38" stroke="#ff8266"/><path d="M9 12a3 3 0 0 1 6 0" stroke="#ffd899"/>`),
  volcano_gold: BASE(`<path d="M5 17c1-5 4-9 7-11 3 2 6 6 7 11-4 2-10 2-14 0z" fill="#ff9e36" fill-opacity="0.36" stroke="#ffd973"/><path d="M12 9c1.5 2 2 4 0 6-2-2-1.5-4 0-6z" fill="#fff3b0" stroke="none"/>`),
  volcano_shell: BASE(`<path d="M5 15a7 7 0 0 1 14 0c0 2-3 4-7 4s-7-2-7-4z" fill="#6e4b45" fill-opacity="0.45" stroke="#d98766"/><path d="M9 10l3 4 3-4" stroke="#ffaa7a"/>`),
  volcano_seed: BASE(`<path d="M12 3c4 4 6 7.5 6 11a6 6 0 1 1-12 0c0-3 2-5.5 3-7 0 2 1.2 3 2 3 1-2.5 1-5 1-7z" fill="#ff6238" fill-opacity="0.38" stroke="#ff9f66"/>`),
  volcanoheart: BASE(`<path d="M12 20s-7-4.5-7-9.5a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10.5C19 15.5 12 20 12 20z" fill="#ff5d38" fill-opacity="0.42" stroke="#ffab7a"/><circle cx="12" cy="11.5" r="2.1" fill="#ffe69e" stroke="none"/>`),

  /* ===== ICE (永霜冰原) ===== */
  ice_bell: BASE(`<path d="M6 16h12l-1.5-5a4.5 4.5 0 0 0-9 0z" fill="#8ce0ff" fill-opacity="0.3" stroke="#baf0ff"/><path d="M12 4v2M10 16a2 2 0 0 0 4 0" stroke="#e6faff"/>`),
  ice_amulet: BASE(`<path d="M12 4l6 6-6 10-6-10z" fill="#6cc8ff" fill-opacity="0.3" stroke="#a6e6ff"/><path d="M12 8v8M9 11h6" stroke="#f0fbff"/>`),
  ice_watch: BASE(`<circle cx="12" cy="13" r="6.8" fill="#82d4ff" fill-opacity="0.22" stroke="#b5e8ff"/><path d="M10 4h4M12 4v2M12 13V9.5M12 13l2.5 1.8" stroke="#e8f9ff"/>`),
  ice_prism: BASE(`<polygon points="12 3 19 9 16 20 8 20 5 9" fill="#99e4ff" fill-opacity="0.28" stroke="#d4f4ff"/><path d="M12 3v17M5 9h14" stroke="#ffffff" opacity="0.5"/>`),
  ice_cloak: BASE(`<path d="M8 5h8l4 14c-5 2-11 2-16 0z" fill="#7ec9ff" fill-opacity="0.28" stroke="#c7f0ff"/><path d="M12 5v15" stroke="#e8f9ff" opacity="0.65"/>`),
  ice_moss: BASE(`<path d="M4 17c1-4 4-6 6-4 1-3 5-5 7-2 2 1 3 3 3 6z" fill="#5e9ea3" fill-opacity="0.36" stroke="#a1e3e8"/><path d="M8 15l1-1.5M14 14l1.2-1" stroke="#e6fcff"/>`),
  ice_seed: BASE(`<path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9" stroke="#a8ebff"/><circle cx="12" cy="12" r="2.2" fill="#e8fbff" stroke="none"/>`),
  iceheart: BASE(`<path d="M12 20s-7-4.5-7-9.5a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10.5C19 15.5 12 20 12 20z" fill="#7ad9ff" fill-opacity="0.4" stroke="#cef3ff"/><path d="M12 8.5v7M9 12h6" stroke="#ffffff"/>`),

  /* ===== TOWER (野径重塔) ===== */
  dragon_casket: BASE(`<rect x="4" y="8" width="16" height="11" rx="2" fill="#b866ff" fill-opacity="0.32" stroke="#ffd873"/><path d="M4 11h16M9 8V5h6v3" stroke="#ffcf5c"/><circle cx="12" cy="14.5" r="2" fill="#ffe699" stroke="none"/>`)
};

export function getCollectionSvgByName(name: string, rarity = ''): string {
  const clean = name.replace(/\s+/g, '');
  const map: Record<string, string> = {
    '闪光贝壳': 'shell',
    '粉色细沙': 'pink_sand',
    '灯塔水母': 'jellyfish',
    '流光珍珠': 'pearl',
    '古船遗骸': 'wreck',
    '精神之帆': 'sail',
    '水之心': 'water_seed',
    '水之仁心': 'waterheart',
    '疯长苔藓': 'moss',
    '萤光菌盖': 'glow_cap',
    '凝露木珠': 'dew_bead',
    '灵羽彩蝶': 'butterfly',
    '巨树残根': 'root_remnant',
    '树人断臂': 'treant_arm',
    '木之心': 'wood_seed',
    '木之灵心': 'woodheart',
    '静电力羽': 'storm_feather',
    '云海风铃': 'storm_chime',
    '雷纹罗盘': 'storm_compass',
    '流光风标': 'storm_vane',
    '天穹核心': 'storm_core',
    '避雷断针': 'storm_needle',
    '雷之心': 'storm_seal',
    '雷之疾心': 'stormheart',
    '姜饼铃铛': 'xmas_bell',
    '拐杖糖果': 'xmas_candy',
    '松枝花环': 'xmas_wreath',
    '雪花水晶球': 'xmas_globe',
    '驯鹿金鞍': 'xmas_saddle',
    '暖炉长袜': 'xmas_sock',
    '冬夜星冠': 'xmas_crown',
    '圣夜暖心': 'xmasheart',
    '大雪人': 'big_snowman',
    '沙漏晶瓶': 'sand_hourglass',
    '驼铃铜符': 'sand_bell',
    '蜃楼棱镜': 'sand_prism',
    '金沙星盘': 'sand_astrolabe',
    '日冕权杖': 'sand_scepter',
    '干涸绿洲枝': 'sand_branch',
    '沙之心': 'sand_seed',
    '沙之流心': 'sandheart',
    '火山灰玻': 'volcano_glass',
    '熔岩碎晶': 'volcano_shard',
    '硫磺结晶': 'volcano_sulfur',
    '赤铁矿核': 'volcano_core',
    '地脉熔金': 'volcano_gold',
    '凝固岩壳': 'volcano_shell',
    '火之心': 'volcano_seed',
    '火之诚心': 'volcanoheart',
    '冻露冰铃': 'ice_bell',
    '寒晶护符': 'ice_amulet',
    '永霜怀表': 'ice_watch',
    '冰川棱镜': 'ice_prism',
    '极光羽衣': 'ice_cloak',
    '冻凝苔石': 'ice_moss',
    '冰之心': 'ice_seed',
    '冰之坚心': 'iceheart',
    '荒龙孤匦': 'dragon_casket'
  };
  const key = map[clean];
  if (key && COLLECTION_SVGS[key]) return COLLECTION_SVGS[key];
  if (rarity === 'unique' || rarity === 'unique+') return COLLECTION_SVGS.waterheart;
  return BASE(`<polygon points="12 3 18 12 12 21 6 12" fill="#e8c88a" fill-opacity="0.22" stroke="#f0d394"/><circle cx="12" cy="12" r="2" fill="#fff2cc" stroke="none"/>`);
}

export function getCollectionEmptySlotSvg(): string {
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity="0.55" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 9v6M9 12h6" stroke-dasharray="none"/></svg>`;
}
