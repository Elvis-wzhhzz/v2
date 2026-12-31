import { itemPixel } from './pixelIcons';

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
  return itemPixel('exhibit_' + key) || itemPixel(rarity.startsWith('unique') ? 'exhibit_waterheart' : 'gem_y');
}

export function getCollectionEmptySlotSvg(): string {
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity="0.55" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 9v6M9 12h6" stroke-dasharray="none"/></svg>`;
}
