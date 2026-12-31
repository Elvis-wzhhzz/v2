import { pixelIcon, itemPixel } from './pixelIcons';
// Pixel art items and vector controls replacing legacy OS emojis
// across equipment slots, bag items, shop cards, drop feed, and wild kit.

export type GameIconKey =
  | 'pickaxe'
  | 'helmet'
  | 'gloves'
  | 'boots'
  | 'ring'
  | 'amulet'
  | 'belt'
  | 'speed'
  | 'bag'
  | 'value'
  | 'crit'
  | 'critdmg'
  | 'luck'
  | 'autosell'
  | 'lock'
  | 'unlock'
  | 'medkit'
  | 'shield'
  | 'potion'
  | 'revival'
  | 'towerStride'
  | 'towerClimb'
  | 'dragonBell'
  | 'dragonKey'
  | 'spark'
  | 'map';

const SVG_ATTR =
  'viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

export const GAME_SVGS: Record<GameIconKey, string> = {
  pickaxe: pixelIcon('pickaxe'),

  helmet: pixelIcon('helmet'),

  gloves: pixelIcon('gloves'),

  boots: pixelIcon('boots'),

  ring: pixelIcon('ring'),

  amulet: pixelIcon('amulet'),

  belt: pixelIcon('belt'),

  speed: `<svg ${SVG_ATTR}>
    <path d="M4 9h9.5a2.5 2.5 0 1 0-2.2-3.7M3 13h13.5a2.5 2.5 0 1 1-2.2 3.7M5.5 16.8h6.5" stroke="#7fd8ff" stroke-width="1.75"/>
  </svg>`,

  bag: pixelIcon('bag'),

  value: pixelIcon('gold'),

  crit: `<svg ${SVG_ATTR}>
    <circle cx="12" cy="12" r="7.5" stroke="#ff8e72" stroke-width="1.6"/>
    <circle cx="12" cy="12" r="3.4" fill="#ff7352" fill-opacity=".3" stroke="#ffb39e" stroke-width="1.4"/>
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" stroke="#ff8e72" stroke-width="1.5"/>
  </svg>`,

  critdmg: `<svg ${SVG_ATTR}>
    <path d="M13 2.8 6.2 13h5.2l-1.2 8.2 7.6-10.4h-5.3L13 2.8Z" fill="#ffad5c" fill-opacity=".32" stroke="#ffd17a" stroke-width="1.6"/>
  </svg>`,

  luck: pixelIcon('luck'),

  autosell: `<svg ${SVG_ATTR}>
    <path d="M7.5 6.8A6.5 6.5 0 0 1 18 9.2M16.5 17.2A6.5 6.5 0 0 1 6 14.8" stroke="#85d66b" stroke-width="1.7"/>
    <polyline points="15.5 6.5 18.3 9.4 14.8 10.4" stroke="#85d66b" stroke-width="1.6"/>
    <polyline points="8.5 17.5 5.7 14.6 9.2 13.6" stroke="#85d66b" stroke-width="1.6"/>
  </svg>`,

  lock: `<svg ${SVG_ATTR}>
    <rect x="5" y="10.2" width="14" height="10" rx="2.2" fill="#0d1311" stroke="#f0cf7b" stroke-width="1.8"/>
    <path d="M8.5 10.2V7.6a3.5 3.5 0 0 1 7 0v2.6" stroke="#f0cf7b" stroke-width="1.8"/>
    <circle cx="12" cy="14.6" r="1.4" fill="#f0cf7b"/>
    <path d="M12 16v1.6" stroke="#f0cf7b" stroke-width="1.4"/>
  </svg>`,

  unlock: `<svg ${SVG_ATTR}>
    <rect x="5" y="10.2" width="14" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/>
    <path d="M8.5 10.2V7.6a3.5 3.5 0 0 1 6.8-1.1" stroke="currentColor" stroke-width="1.6"/>
  </svg>`,

  medkit: pixelIcon('medkit'),

  shield: pixelIcon('shield'),

  potion: pixelIcon('potion'),

  revival: pixelIcon('revival'),

  towerStride: pixelIcon('stride'),

  towerClimb: pixelIcon('climb'),

  dragonBell: pixelIcon('bell'),

  dragonKey: pixelIcon('key'),

  spark: pixelIcon('spark'),

  map: pixelIcon('map')
};

export function inferEquipKeyFromName(name: string): GameIconKey {
  if (!name) return 'pickaxe';
  if (/镐|锤|凿/.test(name)) return 'pickaxe';
  if (/盔|帽|冠/.test(name)) return 'helmet';
  if (/手|腕|拳/.test(name)) return 'gloves';
  if (/靴|鞋|履/.test(name)) return 'boots';
  if (/戒|指环/.test(name)) return 'ring';
  if (/符|链|坠|佩/.test(name)) return 'amulet';
  if (/带|腰|束/.test(name)) return 'belt';
  return 'pickaxe';
}

const EMOJI_TO_KEY: Array<[string, GameIconKey]> = [
  ['⛏', 'pickaxe'],
  ['⚒', 'pickaxe'],
  ['⛑', 'helmet'],
  ['🧤', 'gloves'],
  ['🥾', 'boots'],
  ['💍', 'ring'],
  ['📿', 'amulet'],
  ['🎗', 'belt'],
  ['💨', 'speed'],
  ['🎒', 'bag'],
  ['💎', 'value'],
  ['🎯', 'crit'],
  ['💥', 'critdmg'],
  ['🍀', 'luck'],
  ['♻', 'autosell'],
  ['🩹', 'medkit'],
  ['🛡', 'shield'],
  ['🧪', 'potion'],
  ['🧿', 'amulet'],
  ['💠', 'revival'],
  ['🌀', 'towerStride'],
  ['🪜', 'towerClimb'],
  ['🔔', 'dragonBell'],
  ['🗝', 'dragonKey'],
  ['✌', 'spark'],
  ['🌍', 'map'],
  ['💡', 'spark'],
  ['🚪', 'towerClimb'],
  ['☄', 'critdmg'],
  ['👑', 'spark'],
  ['🍅', 'potion'],
  ['⏱', 'speed'],
  ['📡', 'towerStride'],
  ['🪪', 'bag'],
  ['🔧', 'pickaxe'],
  ['🎨', 'value'],
  ['🟣', 'amulet'],
  ['🔁', 'autosell'],
  ['🧵', 'belt'],
  ['📜', 'map'],
  ['🧬', 'revival'],
  ['🪄', 'spark'],
  ['⏳', 'speed'],
  ['👞', 'boots'],
  ['🔮', 'amulet']
];

function emojiToGameKey(raw: string): GameIconKey | null {
  const s = (raw || '').trim();
  for (let i = 0; i < EMOJI_TO_KEY.length; i++) {
    if (s.includes(EMOJI_TO_KEY[i][0])) return EMOJI_TO_KEY[i][1];
  }
  return null;
}

const SHOP_CARD_ICON: Record<string, GameIconKey> = {
  'card-pick': 'pickaxe',
  'card-speed': 'speed',
  'card-bag': 'bag',
  'card-value': 'value',
  'card-crit': 'crit',
  'card-critdmg': 'critdmg',
  'card-luck': 'luck',
  'card-autosell': 'autosell'
};

const SLOT_ID_ICON: Record<string, GameIconKey> = {
  'slot-pickaxe': 'pickaxe',
  'slot-helmet': 'helmet',
  'slot-gloves': 'gloves',
  'slot-boots': 'boots',
  'slot-ring': 'ring',
  'slot-amulet': 'amulet',
  'slot-belt': 'belt'
};

/**
 * Replaces raw OS emoji characters inside engine-rendered slots, bag cards,
 * shop items, drop feed, and wild kit with cohesive custom vector RPG SVGs
 * without altering any underlying onclick listeners or formulas.
 */
export function hydrateGameIcons(root: ParentNode | null) {
  if (!root || !('querySelectorAll' in root)) return;

  // 1. Equipped 7-slot glyphs (#equipSlots & #wildKit)
  root.querySelectorAll<HTMLElement>('.slot').forEach((slotEl) => {
    const iconBox = slotEl.querySelector<HTMLElement>('.slot-icon');
    if (iconBox && !iconBox.querySelector('svg')) {
      const slotAttr = slotEl.getAttribute('data-slot');
      const fromId = SLOT_ID_ICON[slotEl.id] || (slotAttr ? (`${slotAttr}` as GameIconKey) : null);
      const key =
        (fromId && GAME_SVGS[fromId] ? fromId : null) ||
        emojiToGameKey(iconBox.textContent || '') ||
        'pickaxe';
      iconBox.innerHTML = GAME_SVGS[key];
      iconBox.setAttribute('data-svg-hydrated', key);
    }

    const lockBtn = slotEl.querySelector<HTMLElement>('.slotlock');
    if (lockBtn) {
      const txt = (lockBtn.textContent || '').trim();
      const locked = lockBtn.classList.contains('is-locked') || txt.includes('🔒');
      const stateKey = locked ? '1' : '0';
      if (lockBtn.dataset.lockSvg !== stateKey || !lockBtn.querySelector('svg')) {
        lockBtn.dataset.lockSvg = stateKey;
        lockBtn.innerHTML = locked ? GAME_SVGS.lock : GAME_SVGS.unlock;
        lockBtn.classList.toggle('is-locked', locked);
      }
    }
  });

  // 2. Bag item cards (#bagGrid & #wildKit baggrid)
  root.querySelectorAll<HTMLElement>('.bagitem').forEach((card) => {
    const lockBtn = card.querySelector<HTMLElement>('.lock');
    if (lockBtn) {
      const txt = (lockBtn.textContent || '').trim();
      const locked = lockBtn.classList.contains('is-locked') || txt.includes('🔒');
      const stateKey = locked ? '1' : '0';
      if (lockBtn.dataset.lockSvg !== stateKey || !lockBtn.querySelector('svg')) {
        lockBtn.dataset.lockSvg = stateKey;
        lockBtn.innerHTML = locked ? GAME_SVGS.lock : GAME_SVGS.unlock;
        lockBtn.classList.toggle('is-locked', locked);
      }
    }

    const nameEl = card.querySelector<HTMLElement>('.bi-name');
    if (nameEl && !card.querySelector('.gear-row-icon') && !card.querySelector('.bi-emblem')) {
      const typeKey = inferEquipKeyFromName(nameEl.textContent || '');
      const emblem = document.createElement('span');
      emblem.className = 'bi-emblem';
      emblem.innerHTML = GAME_SVGS[typeKey];
      nameEl.prepend(emblem);
    }
  });

  // 3. Shop cards (#shopList & #singShop) + Singularity Inventory chips
  root.querySelectorAll<HTMLElement>('.card').forEach((card) => {
    const iconBox = card.querySelector<HTMLElement>('.card-icon');
    if (!iconBox || iconBox.dataset.svgHydrated === '1') return;

    const singKey = card.querySelector<HTMLElement>('[data-sing-buy]')?.dataset.singBuy || '';
    if (singKey) {
      iconBox.innerHTML = itemPixel('sing_'+singKey,32) || GAME_SVGS.spark;
      iconBox.dataset.svgHydrated = '1';
      return;
    }

    if (iconBox.querySelector('svg')) return;
    const mapped =
      SHOP_CARD_ICON[card.id] || emojiToGameKey(iconBox.textContent || '') || 'spark';
    iconBox.innerHTML = GAME_SVGS[mapped];
    iconBox.dataset.svgHydrated = '1';
  });

  root.querySelectorAll<HTMLElement>('.sing-item[data-sing-use]').forEach((btn) => {
    const sk = btn.dataset.singUse || '';
    const ic = btn.querySelector<HTMLElement>('.si-ic');
    if (!ic || ic.dataset.svgHydrated === '1') return;
    ic.innerHTML = itemPixel('sing_'+sk,24) || GAME_SVGS.spark;
    ic.dataset.svgHydrated = '1';
  });

  // 4. Recent drops feed (#dropFeed)
  root.querySelectorAll<HTMLElement>('#dropFeed .feed-item').forEach((row) => {
    const iconBox = row.querySelector<HTMLElement>('.fi-icon');
    if (!iconBox || iconBox.querySelector('svg')) return;
    const nameTxt = row.querySelector('.fi-name')?.textContent || '';
    const key = emojiToGameKey(iconBox.textContent || '') || inferEquipKeyFromName(nameTxt);
    iconBox.innerHTML = GAME_SVGS[key];
  });

  // 5. Wild Kit heading, gear transfer rows, and consumables
  root.querySelectorAll<HTMLElement>('.wild-kit-heading').forEach((el) => {
    if (el.querySelector('svg')) return;
    el.innerHTML = `<span class="inline-svg">${GAME_SVGS.bag}</span><span>矿野之笈</span>`;
  });

  root.querySelectorAll<HTMLElement>('.wild-gear-row .slot').forEach((el) => {
    if (el.querySelector('svg')) return;
    const txt = el.textContent || '';
    const key = emojiToGameKey(txt) || inferEquipKeyFromName(txt);
    const label = txt.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '').trim();
    el.innerHTML = `<span class="inline-svg">${GAME_SVGS[key]}</span><span>${label}</span>`;
  });

  root.querySelectorAll<HTMLElement>('.wild-item-icon, .wild-equipped-consumable-icon').forEach((el) => {
    if (el.querySelector('svg')) return;
    const key = emojiToGameKey(el.textContent || '') || 'potion';
    el.innerHTML = GAME_SVGS[key];
  });

  root.querySelectorAll<HTMLElement>('.wild-map-setup-icon').forEach((el) => {
    if (el.querySelector('svg')) return;
    el.innerHTML = GAME_SVGS.map;
  });
}
