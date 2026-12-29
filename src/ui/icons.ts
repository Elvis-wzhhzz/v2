export const ICONS = {
  // Ornate Multi-Color Heraldry Shield Crest
  heraldCrest: `<svg viewBox="0 0 64 72" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="crestBrass" x1="0" y1="0" x2="64" y2="72" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f7dfa5"/>
        <stop offset="50%" stop-color="#d4ad63"/>
        <stop offset="100%" stop-color="#8b6935"/>
      </linearGradient>
      <linearGradient id="crestSlate" x1="10" y1="12" x2="54" y2="62" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#223e38"/>
        <stop offset="100%" stop-color="#0d1b1d"/>
      </linearGradient>
    </defs>
    <path d="M8 10L32 4L56 10V34C56 50 44 62 32 68C20 62 8 50 8 34V10Z" fill="url(#crestSlate)" stroke="url(#crestBrass)" stroke-width="2.4"/>
    <path d="M13 14L32 9L51 14V33C51 46 41 56 32 61C23 56 13 46 13 33V14Z" stroke="#e5c488" stroke-opacity="0.45" stroke-width="1"/>
    <path d="M16 20H48V34C48 44 40 52 32 56C24 52 16 44 16 34V20Z" fill="#162d28"/>
    <path d="M32 14V56M16 32H48" stroke="#e5c488" stroke-opacity="0.32" stroke-width="1.2"/>
    <path d="M23 41L39 25M25 23C30 22 36 25 40 29L36 33C34 29 30 27 25 27Z" stroke="#f5d996" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    <polygon points="32,12 37,18 32,24 27,18" fill="#6ae8cf" stroke="#fff2d5" stroke-width="1"/>
    <circle cx="22" cy="44" r="2.2" fill="#e5c488"/>
    <circle cx="42" cy="44" r="2.2" fill="#e5c488"/>
  </svg>`,

  // Circular Brass Medallion Hero Crests (Bottom-Left Dock)
  medallionMineCoin: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="20" cy="20" r="15.5" stroke-opacity="0.32" stroke-dasharray="3 3"/>
    <path d="M12.5 27.5 25 15"/>
    <path d="M17.5 9.5c4.8 0 9.5 2.5 13 6.5-2 1.8-4.2 2.4-6.4 2.1"/>
    <path d="M29.8 22.8c.3-2.2-.3-4.5-2.1-6.5"/>
    <circle cx="12.5" cy="27.5" r="2.1" fill="currentColor" fill-opacity="0.28"/>
  </svg>`,

  medallionWildCoin: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="20" cy="20" r="15.5" stroke-opacity="0.32" stroke-dasharray="3 3"/>
    <path d="M20 30V15"/>
    <path d="M20 21c-5.4 0-9.4-3.4-9.4-8.8 4.8 0 8.8 2.8 9.4 8.8Z" fill="currentColor" fill-opacity="0.2"/>
    <path d="M20 17.5c4.8 0 8.8-2.8 8.8-8.2-4.8 0-8.8 2.8-8.8 8.2Z" fill="currentColor" fill-opacity="0.16"/>
    <path d="M12 30h16"/>
  </svg>`,

  medallionTap: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="20" cy="20" r="15.5" stroke-opacity="0.28" stroke-dasharray="3 3"/>
    <path d="M13 28 24 17"/>
    <path d="M18 11c4.2 0 8 2.1 10.8 5.4-1.6 1.5-3.4 2-5.2 1.8"/>
    <polygon points="10.5,14 14.5,11 16,15.5" fill="currentColor" fill-opacity="0.25"/>
  </svg>`,

  medallionSell: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 7v26" stroke-opacity="0.45"/>
    <polygon points="20,6 30,15 26,31 14,31 10,15" fill="currentColor" fill-opacity="0.16"/>
    <path d="M10 15h20M14 15l6 16 6-16M15.5 9.5L20 15l4.5-5.5"/>
    <circle cx="20" cy="20" r="15.5" stroke-opacity="0.28" stroke-dasharray="3 3"/>
  </svg>`,

  medallionDescend: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="20" cy="20" r="15.5" stroke-opacity="0.28" stroke-dasharray="3 3"/>
    <path d="M20 9v18"/>
    <path d="m12.5 21.5 7.5 7.5 7.5-7.5"/>
    <path d="M14 11.5h12" stroke-opacity="0.65"/>
  </svg>`,

  medallionAutoSell: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="20" cy="20" r="15.5" stroke-opacity="0.28" stroke-dasharray="3 3"/>
    <path d="M11.5 18a9 9 0 0 1 15.2-4.8l2 2"/>
    <path d="M28.7 11.2v4h-4"/>
    <path d="M28.5 22a9 9 0 0 1-15.2 4.8l-2-2"/>
    <path d="M11.3 28.8v-4h4"/>
    <circle cx="20" cy="20" r="3.4" fill="currentColor" fill-opacity="0.22"/>
  </svg>`,

  medallionCrew: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="20" cy="20" r="15.5" stroke-opacity="0.28" stroke-dasharray="3 3"/>
    <circle cx="16.5" cy="15.5" r="3.6" fill="currentColor" fill-opacity="0.16"/>
    <path d="M9.8 27.2a6.7 6.7 0 0 1 13.4 0"/>
    <circle cx="25.8" cy="16.5" r="2.7"/>
    <path d="M24 27.2c.3-2.9 2.2-5 5.2-5.3"/>
  </svg>`,

  medallionExpedition: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="20" cy="20" r="15.5" stroke-opacity="0.28" stroke-dasharray="3 3"/>
    <circle cx="20" cy="20" r="10.5" fill="currentColor" fill-opacity="0.1"/>
    <polygon points="25.5,14.5 22,22 14.5,25.5 18,18" fill="currentColor" fill-opacity="0.32"/>
    <path d="M20 7.5v2.5M20 30v2.5M7.5 20H10M30 20h2.5"/>
  </svg>`,

  medallionTower: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="20" cy="20" r="15.5" stroke-opacity="0.28" stroke-dasharray="3 3"/>
    <path d="M14 31h12l-1.6-13h-8.8L14 31Z" fill="currentColor" fill-opacity="0.14"/>
    <path d="M13 18h14l-7-9-7 9Z" fill="currentColor" fill-opacity="0.24"/>
    <path d="M18 31v-5.5a2 2 0 0 1 4 0V31"/>
  </svg>`,

  medallionMap: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="20" cy="20" r="15.5" stroke-opacity="0.28" stroke-dasharray="3 3"/>
    <polygon points="10.5,13 16.8,10.5 23.2,13 29.5,10.5 29.5,27 23.2,29.5 16.8,27 10.5,29.5" fill="currentColor" fill-opacity="0.14"/>
    <path d="M16.8 10.5V27M23.2 13v16.5"/>
  </svg>`,

  medallionOffering: `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="20" cy="20" r="15.5" stroke-opacity="0.28" stroke-dasharray="3 3"/>
    <polygon points="20,9.5 27.5,17 20,30.5 12.5,17" fill="currentColor" fill-opacity="0.2"/>
    <path d="M12.5 17h15"/>
  </svg>`,

  pickaxe: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M12.2 4.8 15.2 7.8"/><path d="M4.2 15.8 12.2 7.8"/><path d="M9 3.2c2.9 0 5.8 1.6 8.2 4.1-1.2 1.2-2.6 1.6-3.9 1.4"/><path d="M16.8 11c.2-1.3-.2-2.7-1.4-3.9"/></svg>`,
  wild: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17.2V7.5"/><path d="M10 10.8c-3.2 0-5.6-2-5.6-5.2 2.8 0 5.2 1.6 5.6 5.2Z"/><path d="M10 8.5c2.8 0 5.2-1.6 5.2-4.8-2.8 0-5.2 1.6-5.2 4.8Z"/><path d="M4.5 17.2h11"/></svg>`,
  gold: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="6.8"/><circle cx="10" cy="10" r="3.4"/></svg>`,
  ore: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><polygon points="10 2.8 16.5 7.2 14.5 15.8 5.5 15.8 3.5 7.2"/><path d="M10 2.8v13M3.5 7.2l6.5 2.8 6.5-2.8"/></svg>`,
  income: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3.5 13.5 8 9 11.2 12.2 16.5 6.2"/><polyline points="12.5 6.2 16.5 6.2 16.5 10.2"/></svg>`,
  prestige: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M5.2 3.8h9.6v4a4.8 4.8 0 0 1-9.6 0v-4Z"/><path d="M5.2 5.4H3.2a1.6 1.6 0 0 0 0 3.2h2"/><path d="M14.8 5.4h2a1.6 1.6 0 0 1 0 3.2h-2"/><path d="M10 12.6v4M6.8 16.6h6.4"/></svg>`,
  amber: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><polygon points="10 2.4 15.6 8 10 17.6 4.4 8"/><path d="M4.4 8h11.2"/></svg>`,
  mult: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.8l1.9 4.1 4.5.7-3.2 3.2.8 4.5-4-2.1-4 2.1.8-4.5-3.2-3.2 4.5-.7Z"/></svg>`,
  luck: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 10c-2-4-5.2-4-5.2-1.2S8 10 10 10Z"/><path d="M10 10c2-4 5.2-4 5.2-1.2S12 10 10 10Z"/><path d="M10 10c-4 2-4 5.2-1.2 5.2S10 12 10 10Z"/><path d="M10 10c4 2 4 5.2 1.2 5.2S10 12 10 10Z"/><path d="M10 12.5v4.8"/></svg>`,
  market: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5v13M4.5 6.8h11M5.4 6.8l-1.6 4h3.2l-1.6-4Zm9.2 0-1.6 4h3.2l-1.6-4Z"/><path d="M6.8 16.5h6.4"/></svg>`,
  checkin: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.2" width="13" height="12.2" rx="2"/><path d="M6.8 2.6v3.2M13.2 2.6v3.2M3.5 8.2h13"/><path d="m7.8 12.2 1.6 1.6 3-3.2"/></svg>`,
  leaderboard: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><rect x="3" y="10" width="4" height="6.6" rx=".8"/><rect x="8" y="4.2" width="4" height="12.4" rx=".8"/><rect x="13" y="7.5" width="4" height="9.1" rx=".8"/></svg>`,
  cloud: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 15.6h7.8a3.2 3.2 0 0 0 .6-6.3A4.5 4.5 0 0 0 5.8 8a3.6 3.6 0 0 0 .4 7.6Z"/></svg>`,
  guide: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 4.8A2 2 0 0 1 5.5 2.8h11v12.8h-11a2 2 0 0 0-2 2Z"/><path d="M6.8 6.2h6.4M6.8 9.4h4.8"/></svg>`,
  crew: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.6" cy="7.2" r="2.4"/><path d="M3 15.8a4.6 4.6 0 0 1 9.2 0"/><circle cx="13.8" cy="8" r="1.9"/><path d="M12.5 15.8c.2-2.1 1.5-3.6 3.7-3.8"/></svg>`,
  shop: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5 4.8 3.5h10.4l1.3 4"/><path d="M3.5 7.5h13v8.8h-13Z"/><path d="M8 16.3v-4.4h4v4.4"/></svg>`,
  equip: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.6 4.2 5.4v4.2c0 3.8 2.4 6.8 5.8 8 3.4-1.2 5.8-4.2 5.8-8V5.4Z"/></svg>`,
  gem: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><polygon points="5.2 3.5 14.8 3.5 17.2 8 10 16.8 2.8 8"/><path d="M2.8 8h14.4M7.2 3.5 10 8l2.8-4.5"/></svg>`,
  bet: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><rect x="3.5" y="3.5" width="13" height="13" rx="2.4"/><circle cx="7.4" cy="7.4" r=".9" fill="currentColor"/><circle cx="12.6" cy="12.6" r=".9" fill="currentColor"/><circle cx="10" cy="10" r=".9" fill="currentColor"/></svg>`,
  ach: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="8" r="4.4"/><path d="M7.5 12 6.2 17.2l3.8-1.6 3.8 1.6L12.5 12"/></svg>`,
  stats: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"><path d="M3.5 16.5h13"/><path d="M6 13.5V9.2M10 13.5V5.8M14 13.5V7.2"/></svg>`,
  settings: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="2.4"/><path d="M16 12.4a1.3 1.3 0 0 0 .25 1.45l.06.06a1.6 1.6 0 1 1-2.26 2.26l-.06-.06a1.3 1.3 0 0 0-1.45-.25 1.3 1.3 0 0 0-.8 1.2v.14a1.6 1.6 0 1 1-3.2 0v-.14a1.3 1.3 0 0 0-.8-1.2 1.3 1.3 0 0 0-1.45.25l-.06.06a1.6 1.6 0 1 1-2.26-2.26l.06-.06a1.3 1.3 0 0 0 .25-1.45 1.3 1.3 0 0 0-1.2-.8h-.14a1.6 1.6 0 1 1 0-3.2h.14a1.3 1.3 0 0 0 1.2-.8 1.3 1.3 0 0 0-.25-1.45l-.06-.06a1.6 1.6 0 1 1 2.26-2.26l.06.06a1.3 1.3 0 0 0 1.45.25h.06a1.3 1.3 0 0 0 .8-1.2v-.14a1.6 1.6 0 1 1 3.2 0v.14a1.3 1.3 0 0 0 .8 1.2 1.3 1.3 0 0 0 1.45-.25l.06-.06a1.6 1.6 0 1 1 2.26 2.26l-.06.06a1.3 1.3 0 0 0-.25 1.45v.06a1.3 1.3 0 0 0 1.2.8h.14a1.6 1.6 0 1 1 0 3.2h-.14a1.3 1.3 0 0 0-1.14.8Z"/></svg>`,
  sell: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.8v14.4"/><path d="M13.6 6.2a3.3 3.3 0 0 0-3.6-2c-2 0-3.2 1-3.2 2.5 0 3.4 7.2 1.8 7.2 5.3 0 1.6-1.4 2.6-3.6 2.6a3.6 3.6 0 0 1-3.8-2"/></svg>`,
  descend: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5v11.2"/><path d="m5.4 11.2 4.6 4.6 4.6-4.6"/></svg>`,
  compass: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><circle cx="10" cy="10" r="7.2"/><polygon points="12.8 7.2 11 11 7.2 12.8 9 9"/></svg>`,
  map: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><polygon points="2.8 5 7.5 3 12.5 5 17.2 3 17.2 15 12.5 17 7.5 15 2.8 17"/><path d="M7.5 3v12M12.5 5v12"/></svg>`,
  book: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 16A2 2 0 0 1 5.5 14h11"/><path d="M5.5 2.4h11v15.2h-11A2 2 0 0 1 3.5 15.6V4.4a2 2 0 0 1 2-2Z"/></svg>`,
  chronicle: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5C5.2 4.5 8 5.2 10 6.8c2-1.6 4.8-2.3 7-2.3v11c-2.2 0-5 .7-7 2.2-2-1.5-4.8-2.2-7-2.2Z"/><path d="M10 6.8v10.9"/></svg>`,
  autoOrbit: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 10a5.8 5.8 0 0 1 9.9-4.1l1.7 1.7"/><path d="M15.8 4.2v3.4h-3.4"/><path d="M15.8 10a5.8 5.8 0 0 1-9.9 4.1L4.2 12.4"/><path d="M4.2 15.8v-3.4h3.4"/></svg>`,
  eyeClean: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 10s2.8-5 7.5-5 7.5 5 7.5 5-2.8 5-7.5 5-7.5-5-7.5-5Z"/><circle cx="10" cy="10" r="2.2"/></svg>`,
  spark: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.6l1.7 4.9 4.9 1.7-4.9 1.7L10 15.8l-1.7-4.9-4.9-1.7 4.9-1.7Z"/></svg>`,
  chevronUp: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="m5.2 12.4 4.8-4.8 4.8 4.8"/></svg>`,
  chevronDown: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="m5.2 7.6 4.8 4.8 4.8-4.8"/></svg>`,
  chevronRight: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="m7.6 5.2 4.8 4.8-4.8 4.8"/></svg>`,
  close: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M5.2 5.2l9.6 9.6M14.8 5.2l-9.6 9.6"/></svg>`,
  announce: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9v2a1.6 1.6 0 0 0 1.6 1.6h1.6l4.2 3.2V4.2L6.7 7.4H5.1A1.6 1.6 0 0 0 3.5 9Z"/><path d="M14.2 7.4a3.4 3.4 0 0 1 0 5.2"/></svg>`,
  sidebar: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3.5" width="14" height="13" rx="2"/><path d="M8 3.5v13"/></svg>`,
  archive: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="7.2" r="2.8"/><path d="M4.5 16.5a5.5 5.5 0 0 1 11 0"/></svg>`,
  relics: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4.2h6l-.9 2.6a3 3 0 0 1 1.7 2.8 3.8 3.8 0 0 1-7.6 0A3 3 0 0 1 7.9 6.8Z"/><path d="M6.5 16.4h7M10 13.4v3"/></svg>`,
  flask: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M7.8 3.4h4.4v2.2l-.9 1.6 3.3 5.2A2.2 2.2 0 0 1 12.7 16H7.3a2.2 2.2 0 0 1-1.9-3.6l3.3-5.2-.9-1.6Z"/><path d="M6.6 11.8h6.8"/></svg>`,
  chess: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="5.4" r="2"/><path d="M7.6 8.2h4.8l1.2 5.6H6.4l1.2-5.6Z"/><path d="M5.2 16.6h9.6M6.4 13.8h7.2v2.8H6.4Z"/></svg>`,
  ascend: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.6 12.2 7.4l5.2.8-3.7 3.6.9 5.2-4.6-2.4-4.6 2.4.9-5.2L2.6 8.2l5.2-.8Z"/></svg>`
};
