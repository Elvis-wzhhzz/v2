// Bespoke dual-tone RPG vector SVG emblems replacing legacy OS emojis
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
  pickaxe: `<svg ${SVG_ATTR}>
    <path d="M5 19L15.5 8.5" stroke="#c99352" stroke-width="2.1"/>
    <path d="M12.2 4.3c3.5-.3 6.7 1.3 8.5 4.4l-2.4.9c-.7-1.6-2-2.6-3.7-2.9l-2.4-2.4Z" fill="#7fc8f8" fill-opacity=".28" stroke="#cbe6ff" stroke-width="1.6"/>
    <path d="M11.8 4.6L9.4 7l3.6 3.6 2.4-2.4" fill="#d9a45b" fill-opacity=".35" stroke="#e8c374" stroke-width="1.5"/>
  </svg>`,

  helmet: `<svg ${SVG_ATTR}>
    <path d="M5.5 14a6.5 6.5 0 0 1 13 0v1.5H5.5V14Z" fill="#d9a45b" fill-opacity=".24" stroke="#f0c874" stroke-width="1.7"/>
    <path d="M4 15.5h16v2H4z" fill="#8b6938" stroke="#f0c874" stroke-width="1.4"/>
    <rect x="9.8" y="6.2" width="4.4" height="3.2" rx="1" fill="#ffe17d" stroke="#fff3c2" stroke-width="1.2"/>
    <path d="M12 9.5v6" stroke="#f0c874" stroke-width="1.3"/>
  </svg>`,

  gloves: `<svg ${SVG_ATTR}>
    <path d="M7.5 12V6.8a1.2 1.2 0 0 1 2.4 0v4.4M9.9 10.6V5.3a1.2 1.2 0 0 1 2.4 0v5.3M12.3 10.6V6a1.2 1.2 0 0 1 2.4 0v5M14.7 11V8a1.1 1.1 0 0 1 2.2 0v5.2a4.8 4.8 0 0 1-4.8 4.8h-1.4a3.8 3.8 0 0 1-3.6-2.9l-.9-3.6a1.3 1.3 0 0 1 1.8-1.4l1.5.7" fill="#c78a52" fill-opacity=".22" stroke="#efb982" stroke-width="1.55"/>
    <path d="M7.8 18.8h6.4" stroke="#e2c272" stroke-width="1.7"/>
  </svg>`,

  boots: `<svg ${SVG_ATTR}>
    <path d="M6.5 4.5h6v7.4l4.2 1.7A2 2 0 0 1 18 15.5V19H5.5V4.5Z" fill="#a8764c" fill-opacity=".28" stroke="#e6b687" stroke-width="1.65"/>
    <path d="M5.5 16.3H18" stroke="#d9a45b" stroke-width="1.5"/>
    <path d="M9 8h2.5M9 10.8h2.5" stroke="#f2d699" stroke-width="1.3"/>
  </svg>`,

  ring: `<svg ${SVG_ATTR}>
    <circle cx="12" cy="13.5" r="5.6" stroke="#f3c76b" stroke-width="2" fill="#f3c76b" fill-opacity=".12"/>
    <polygon points="12 3.5 15.2 6.6 12 9.4 8.8 6.6" fill="#70d8ff" fill-opacity=".42" stroke="#b6ecff" stroke-width="1.4"/>
  </svg>`,

  amulet: `<svg ${SVG_ATTR}>
    <path d="M7.5 4.5C7.5 7.5 9.5 9.5 12 9.5s4.5-2 4.5-5" stroke="#e2c272" stroke-width="1.5"/>
    <polygon points="12 9.5 16.5 14.2 12 20 7.5 14.2" fill="#cf7bff" fill-opacity=".3" stroke="#eabaff" stroke-width="1.6"/>
    <circle cx="12" cy="14.4" r="1.4" fill="#fff0ff"/>
  </svg>`,

  belt: `<svg ${SVG_ATTR}>
    <path d="M3.5 9.2h17v5.6h-17z" fill="#8f5d38" fill-opacity=".34" stroke="#d9a45b" stroke-width="1.5"/>
    <rect x="8.8" y="8" width="6.4" height="8" rx="1.2" fill="#e2c272" fill-opacity=".28" stroke="#ffe18c" stroke-width="1.6"/>
    <path d="M12 12h2.8" stroke="#ffe18c" stroke-width="1.5"/>
  </svg>`,

  speed: `<svg ${SVG_ATTR}>
    <path d="M4 9h9.5a2.5 2.5 0 1 0-2.2-3.7M3 13h13.5a2.5 2.5 0 1 1-2.2 3.7M5.5 16.8h6.5" stroke="#7fd8ff" stroke-width="1.75"/>
  </svg>`,

  bag: `<svg ${SVG_ATTR}>
    <path d="M6.5 8.5h11l1.3 10.5a1.5 1.5 0 0 1-1.5 1.7H6.7a1.5 1.5 0 0 1-1.5-1.7L6.5 8.5Z" fill="#9c7246" fill-opacity=".3" stroke="#e2b97e" stroke-width="1.6"/>
    <path d="M9 8.5V6.6a3 3 0 0 1 6 0v1.9" stroke="#e2c272" stroke-width="1.6"/>
    <path d="M8.5 13h7" stroke="#f2cf7e" stroke-width="1.5"/>
  </svg>`,

  value: `<svg ${SVG_ATTR}>
    <polygon points="12 3.5 19.2 9.2 12 20.5 4.8 9.2" fill="#5ce1e6" fill-opacity=".24" stroke="#96f2ff" stroke-width="1.6"/>
    <path d="M4.8 9.2h14.4M9 3.5l3 5.7 3-5.7M12 9.2v11.3" stroke="#c7fbff" stroke-width="1.2"/>
  </svg>`,

  crit: `<svg ${SVG_ATTR}>
    <circle cx="12" cy="12" r="7.5" stroke="#ff8e72" stroke-width="1.6"/>
    <circle cx="12" cy="12" r="3.4" fill="#ff7352" fill-opacity=".3" stroke="#ffb39e" stroke-width="1.4"/>
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" stroke="#ff8e72" stroke-width="1.5"/>
  </svg>`,

  critdmg: `<svg ${SVG_ATTR}>
    <path d="M13 2.8 6.2 13h5.2l-1.2 8.2 7.6-10.4h-5.3L13 2.8Z" fill="#ffad5c" fill-opacity=".32" stroke="#ffd17a" stroke-width="1.6"/>
  </svg>`,

  luck: `<svg ${SVG_ATTR}>
    <path d="M12 12c-2.3-4.6-6-4.6-6-1.4S9.7 12 12 12Zm0 0c2.3-4.6 6-4.6 6-1.4S14.3 12 12 12Zm0 0c-4.6 2.3-4.6 6-1.4 6S12 14.3 12 12Zm0 0c4.6 2.3 4.6 6 1.4 6S12 14.3 12 12Z" fill="#7be07b" fill-opacity=".28" stroke="#9df29d" stroke-width="1.45"/>
    <path d="M12 14.2v6.3" stroke="#7be07b" stroke-width="1.6"/>
  </svg>`,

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

  medkit: `<svg ${SVG_ATTR}>
    <rect x="4" y="7" width="16" height="12.5" rx="2.2" fill="#ef6e6e" fill-opacity=".2" stroke="#f59595" stroke-width="1.6"/>
    <path d="M9 7V5.2A1.2 1.2 0 0 1 10.2 4h3.6A1.2 1.2 0 0 1 15 5.2V7" stroke="#f59595" stroke-width="1.5"/>
    <path d="M12 10.2v6M9 13.2h6" stroke="#ffd2d2" stroke-width="1.8"/>
  </svg>`,

  shield: `<svg ${SVG_ATTR}>
    <path d="M12 3.4 5 6.4v5.2c0 4.6 2.9 8.1 7 9.4 4.1-1.3 7-4.8 7-9.4V6.4l-7-3Z" fill="#70bfff" fill-opacity=".24" stroke="#9cd6ff" stroke-width="1.65"/>
    <path d="M12 7v9" stroke="#d9f0ff" stroke-width="1.4"/>
  </svg>`,

  potion: `<svg ${SVG_ATTR}>
    <path d="M9.5 4h5M10.5 4v4.2L6.2 15a3.2 3.2 0 0 0 2.7 4.8h6.2a3.2 3.2 0 0 0 2.7-4.8L13.5 8.2V4" fill="#85e085" fill-opacity=".24" stroke="#a6f2a6" stroke-width="1.6"/>
    <path d="M7.8 14.5h8.4" stroke="#d1ffd1" stroke-width="1.4"/>
  </svg>`,

  revival: `<svg ${SVG_ATTR}>
    <polygon points="12 3 19 12 12 21 5 12" fill="#8ee8ff" fill-opacity=".25" stroke="#b5f2ff" stroke-width="1.6"/>
    <path d="M12 8.5v7M8.5 12h7" stroke="#ffffff" stroke-width="1.6"/>
  </svg>`,

  towerStride: `<svg ${SVG_ATTR}>
    <path d="M12 12c2.2 0 3.6-1.6 3.6-3.4a4.2 4.2 0 0 0-4.2-4.2 5.4 5.4 0 0 0-5.4 5.4c0 4 3.1 7 7.1 7 3.8 0 6.9-2.8 6.9-6.6" stroke="#c39eff" stroke-width="1.75"/>
  </svg>`,

  towerClimb: `<svg ${SVG_ATTR}>
    <path d="M8 3.8v16.4M16 3.8v16.4M8 7.5h8M8 12h8M8 16.5h8" stroke="#f0c874" stroke-width="1.7"/>
  </svg>`,

  dragonBell: `<svg ${SVG_ATTR}>
    <path d="M7 15.5c0-4 2-6.8 5-6.8s5 2.8 5 6.8l1.6 2H5.4l1.6-2Z" fill="#ffd257" fill-opacity=".26" stroke="#ffe085" stroke-width="1.6"/>
    <path d="M12 5v3.5M10.2 19.5a2 2 0 0 0 3.6 0" stroke="#ffe085" stroke-width="1.6"/>
  </svg>`,

  dragonKey: `<svg ${SVG_ATTR}>
    <circle cx="8" cy="12" r="3.4" fill="#ffb85c" fill-opacity=".25" stroke="#ffd27d" stroke-width="1.6"/>
    <path d="M11.4 12H20M16.5 12v3.2M19.5 12v2.4" stroke="#ffd27d" stroke-width="1.7"/>
  </svg>`,

  spark: `<svg ${SVG_ATTR}>
    <path d="M12 3.2 14.3 9.7 20.8 12 14.3 14.3 12 20.8 9.7 14.3 3.2 12 9.7 9.7Z" fill="#e2c272" fill-opacity=".26" stroke="#f5d98a" stroke-width="1.5"/>
  </svg>`,

  map: `<svg ${SVG_ATTR}>
    <polygon points="3.5 6.2 9 4 15 6.2 20.5 4 20.5 17.8 15 20 9 17.8 3.5 20" fill="#82c8b0" fill-opacity=".18" stroke="#c8e2d2" stroke-width="1.55"/>
    <path d="M9 4v13.8M15 6.2V20" stroke="#c8e2d2" stroke-width="1.4"/>
  </svg>`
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

const SING_ITEM_SVGS: Record<string, string> = {
  clone: `<svg ${SVG_ATTR}><path d="M9.5 4h5M10.5 4v4.5L6.3 15.2A3 3 0 0 0 8.9 19.6h6.2a3 3 0 0 0 2.6-4.4L13.5 8.5V4" fill="#63e6a2" fill-opacity=".26" stroke="#96f7c4" stroke-width="1.6"/><circle cx="10.5" cy="14.5" r="1.2" fill="#d8ffea"/><circle cx="14" cy="16" r="1" fill="#d8ffea"/></svg>`,
  double: `<svg ${SVG_ATTR}><circle cx="9.2" cy="12" r="5" fill="#ffd666" fill-opacity=".24" stroke="#ffe599" stroke-width="1.6"/><circle cx="15" cy="12" r="5" fill="#ffd666" fill-opacity=".24" stroke="#ffe599" stroke-width="1.6"/><path d="M12 9.5v5" stroke="#fff4cc" stroke-width="1.4"/></svg>`,
  gravity: `<svg ${SVG_ATTR}><circle cx="12" cy="12" r="8" fill="#5da9ff" fill-opacity=".24" stroke="#9ad0ff" stroke-width="1.6"/><path d="M12 7v8M8.5 11.8 12 15.4l3.5-3.6" stroke="#e6f4ff" stroke-width="1.7"/></svg>`,
  inspire: `<svg ${SVG_ATTR}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.1 1.4 1.2 2.4h5.2c.1-1 .5-1.8 1.2-2.4A6 6 0 0 0 12 3Z" fill="#ffe175" fill-opacity=".28" stroke="#fff0b0" stroke-width="1.6"/></svg>`,
  judas: `<svg ${SVG_ATTR}><path d="M6 20V5.5A1.5 1.5 0 0 1 7.5 4h9A1.5 1.5 0 0 1 18 5.5V20M4 20h16" fill="#ff7366" fill-opacity=".22" stroke="#ffa59e" stroke-width="1.6"/><circle cx="14.6" cy="12.5" r="1.2" fill="#ffe5b5"/></svg>`,
  mars: `<svg ${SVG_ATTR}><path d="M4 20c3-1 6-3 8.5-5.5M14.5 4.5l5 5-5 7-7-7 7-5Z" fill="#ff844f" fill-opacity=".3" stroke="#ffc19e" stroke-width="1.6"/><path d="M6 12l-2 2M12 18l-2 2" stroke="#ffb085" stroke-width="1.5"/></svg>`,
  supreme: `<svg ${SVG_ATTR}><path d="M3.5 18 5.5 7l4.5 4.5L12 5l2 6.5L18.5 7l2 11H3.5Z" fill="#ffcf5c" fill-opacity=".34" stroke="#ffe7a3" stroke-width="1.6"/><circle cx="12" cy="14" r="1.4" fill="#fff5d1"/></svg>`,
  shield: GAME_SVGS.shield,
  tomato: `<svg ${SVG_ATTR}><circle cx="12" cy="13.5" r="6.8" fill="#ff6652" fill-opacity=".34" stroke="#ffa094" stroke-width="1.6"/><path d="M9.5 6.8 12 9l2.5-2.2M12 4.5v4" stroke="#85e085" stroke-width="1.7"/></svg>`,
  duo: `<svg ${SVG_ATTR}><path d="M12 12a3.5 3.5 0 1 1 3.5 3.5A7 7 0 0 1 5 12a9 9 0 0 1 14.5-7" stroke="#c88aff" stroke-width="1.8"/><circle cx="12" cy="12" r="1.6" fill="#eed6ff"/></svg>`,
  cdReset: `<svg ${SVG_ATTR}><circle cx="12" cy="13" r="7" fill="#70d8ff" fill-opacity=".22" stroke="#a6e8ff" stroke-width="1.6"/><path d="M12 9.2v4l2.6 1.8M9.5 3.5h5" stroke="#e0f8ff" stroke-width="1.6"/></svg>`,
  satellite: `<svg ${SVG_ATTR}><path d="M6 18 18 6M5 11l4 4M13 3l4 4M9 19a6 6 0 0 1-4-4" stroke="#82dbff" stroke-width="1.6"/><circle cx="12" cy="12" r="2.2" fill="#d9f6ff"/></svg>`,
  rename: `<svg ${SVG_ATTR}><rect x="3.5" y="6" width="17" height="12" rx="2" fill="#9bc2ff" fill-opacity=".2" stroke="#c4dcff" stroke-width="1.6"/><path d="M7.5 11h5M7.5 14.2h9" stroke="#e6f0ff" stroke-width="1.5"/></svg>`,
  craftsman: `<svg ${SVG_ATTR}><path d="M14.5 6.5a4 4 0 0 0 4.6 4.6L11 19.2a2 2 0 0 1-2.8-2.8L14.5 6.5Z" fill="#ffd17a" fill-opacity=".26" stroke="#ffe5ad" stroke-width="1.6"/><circle cx="9.8" cy="17.8" r="1" fill="#fff"/></svg>`,
  dye: `<svg ${SVG_ATTR}><path d="M12 3.5c-4.7 0-8.5 3.5-8.5 7.8 0 3.2 2.3 5.2 4.8 5.2h1.2a1.6 1.6 0 0 1 1.6 1.6c0 1.4 1.1 2.4 2.5 2.4 4.2 0 6.9-3.6 6.9-8.2 0-4.9-3.8-8.8-8.5-8.8Z" fill="#f080ff" fill-opacity=".24" stroke="#f7bfff" stroke-width="1.5"/><circle cx="8.5" cy="10.5" r="1.2" fill="#ff7373"/><circle cx="12" cy="8" r="1.2" fill="#ffd24c"/><circle cx="15.5" cy="10.5" r="1.2" fill="#63e6ff"/></svg>`,
  thanos: `<svg ${SVG_ATTR}><polygon points="12 2.8 20 7.4 20 16.6 12 21.2 4 16.6 4 7.4" fill="#a855f7" fill-opacity=".35" stroke="#dfb3ff" stroke-width="1.7"/><circle cx="12" cy="12" r="3" fill="#f2d6ff"/></svg>`,
  endless: `<svg ${SVG_ATTR}><path d="M17.5 8A6 6 0 0 0 7 6.5L4.5 9M6.5 16A6 6 0 0 0 17 17.5l2.5-2.5" stroke="#85e8a0" stroke-width="1.7"/><polyline points="4.5 5 4.5 9 8.5 9" stroke="#85e8a0" stroke-width="1.6"/><polyline points="19.5 19 19.5 15 15.5 15" stroke="#85e8a0" stroke-width="1.6"/></svg>`,
  needle: `<svg ${SVG_ATTR}><path d="M19 5 5 19" stroke="#e6eef8" stroke-width="1.8"/><ellipse cx="17.5" cy="6.5" rx="1.4" ry="2.2" transform="rotate(45 17.5 6.5)" stroke="#9bd3ff" stroke-width="1.4"/><path d="M6 12c2-2 6 0 6 3s3 4 5 2" stroke="#ff9f66" stroke-width="1.4"/></svg>`,
  wisdomScroll: `<svg ${SVG_ATTR}><rect x="5" y="4" width="14" height="16" rx="2" fill="#f2cf7e" fill-opacity=".22" stroke="#ffe19e" stroke-width="1.6"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4.5" stroke="#fff0c4" stroke-width="1.5"/></svg>`,
  slotMorph: `<svg ${SVG_ATTR}><path d="M7 4c0 6 10 6 10 12M17 4c0 6-10 6-10 12M8 8h8M8 16h8" stroke="#75f0d8" stroke-width="1.65"/></svg>`,
  originReforge: `<svg ${SVG_ATTR}><path d="M4.5 19.5 14 10M15 4l1.2 2.8L19 8l-2.8 1.2L15 12l-1.2-2.8L11 8l2.8-1.2L15 4Z" fill="#e2b3ff" fill-opacity=".34" stroke="#f0d4ff" stroke-width="1.6"/></svg>`,
  timeAmber: `<svg ${SVG_ATTR}><path d="M7 3.5h10M7 20.5h10M8 3.5c0 4 4 5.5 4 8.5s-4 4.5-4 8.5M16 3.5c0 4-4 5.5-4 8.5s4 4.5 4 8.5" fill="#ffb84d" fill-opacity=".26" stroke="#ffd98a" stroke-width="1.6"/></svg>`,
  threeCobblers: `<svg ${SVG_ATTR}><path d="M4 17.5h16v-2.8l-5.2-1.8-2.2-5.4H6.8v4.8L4 14.5v3Z" fill="#d99f62" fill-opacity=".28" stroke="#f2ca94" stroke-width="1.6"/></svg>`,
  fortuneTeller: `<svg ${SVG_ATTR}><circle cx="12" cy="11" r="6.8" fill="#a275ff" fill-opacity=".3" stroke="#d5b8ff" stroke-width="1.6"/><path d="M7 19.5h10M9 17.5l1.2-1.8M15 17.5l-1.2-1.8" stroke="#e2d1ff" stroke-width="1.5"/><circle cx="10.2" cy="9.2" r="1.2" fill="#fff"/></svg>`,
  amulet: GAME_SVGS.amulet,
  revival: GAME_SVGS.revival,
  towerStride: GAME_SVGS.towerStride,
  towerClimb: GAME_SVGS.towerClimb
};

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
    if (singKey && SING_ITEM_SVGS[singKey]) {
      iconBox.innerHTML = SING_ITEM_SVGS[singKey];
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
    ic.innerHTML = SING_ITEM_SVGS[sk] || GAME_SVGS.spark;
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
