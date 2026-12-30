/**
 * Rich 3D metallic showcase SVG trophies for Statistics panel (#pane-stats .trophy)
 * Tiers 1–4: 胜利, 大获全胜, 極, 極中極
 */

export function render3DTrophySvg(tier: 1 | 2 | 3 | 4, got: boolean): string {
  const uid = `tr${tier}_${got ? 'g' : 'l'}`;

  const metalPalette = got
    ? tier === 4
      ? { hi: '#fff9dc', mid: '#f8b93a', deep: '#8b3e06', edge: '#ffe8a3', aura: '#ff6ad5', gem: '#ff5cc8', gemDeep: '#6c114e' }
      : tier === 3
        ? { hi: '#f4fbff', mid: '#e8a434', deep: '#7a440d', edge: '#d9f4ff', aura: '#58d1ff', gem: '#4fd0ff', gemDeep: '#104f7e' }
        : tier === 2
          ? { hi: '#fff3c4', mid: '#da982a', deep: '#6a3f0e', edge: '#ffeaa8', aura: '#ffd257', gem: '#ffca3a', gemDeep: '#7c4704' }
          : { hi: '#ffebb0', mid: '#c6892e', deep: '#5c3912', edge: '#f9e0a0', aura: '#e7b654', gem: '#ffdf7d', gemDeep: '#6d4410' }
    : { hi: '#827b70', mid: '#565047', deep: '#2b2722', edge: '#968e82', aura: '#64706c', gem: '#58524a', gemDeep: '#2e2a25' };

  const plinthTop = got ? '#4b4032' : '#312e29';
  const plinthMid = got ? '#261f18' : '#1f1d1a';
  const plinthBot = got ? '#14110e' : '#131210';

  return `<svg viewBox="0 0 88 94" class="trophy-3d-svg" role="img" aria-hidden="true">
    <defs>
      <linearGradient id="${uid}_cup" x1="20" y1="12" x2="68" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${metalPalette.hi}"/>
        <stop offset="22%" stop-color="${metalPalette.mid}"/>
        <stop offset="48%" stop-color="${metalPalette.hi}"/>
        <stop offset="76%" stop-color="${metalPalette.mid}"/>
        <stop offset="100%" stop-color="${metalPalette.deep}"/>
      </linearGradient>
      <linearGradient id="${uid}_cupInner" x1="44" y1="14" x2="44" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="rgba(255,255,255,${got ? '0.52' : '0.2'})"/>
        <stop offset="42%" stop-color="rgba(255,255,255,0)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0.52)"/>
      </linearGradient>
      <linearGradient id="${uid}_stem" x1="36" y1="48" x2="52" y2="68" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${metalPalette.deep}"/>
        <stop offset="32%" stop-color="${metalPalette.hi}"/>
        <stop offset="68%" stop-color="${metalPalette.mid}"/>
        <stop offset="100%" stop-color="${metalPalette.deep}"/>
      </linearGradient>
      <linearGradient id="${uid}_plinth" x1="18" y1="68" x2="70" y2="87" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${plinthTop}"/>
        <stop offset="46%" stop-color="${plinthMid}"/>
        <stop offset="100%" stop-color="${plinthBot}"/>
      </linearGradient>
      <linearGradient id="${uid}_plaque" x1="29" y1="74" x2="59" y2="82" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${metalPalette.mid}"/>
        <stop offset="48%" stop-color="${metalPalette.hi}"/>
        <stop offset="100%" stop-color="${metalPalette.deep}"/>
      </linearGradient>
      <linearGradient id="${uid}_beam" x1="44" y1="0" x2="44" y2="84" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${metalPalette.aura}" stop-opacity="${got ? '0.26' : '0.03'}"/>
        <stop offset="55%" stop-color="${metalPalette.aura}" stop-opacity="${got ? '0.09' : '0.01'}"/>
        <stop offset="100%" stop-color="${metalPalette.aura}" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="${uid}_aura" cx="50%" cy="40%" r="48%">
        <stop offset="0%" stop-color="${metalPalette.aura}" stop-opacity="${got ? '0.46' : '0.06'}"/>
        <stop offset="55%" stop-color="${metalPalette.aura}" stop-opacity="${got ? '0.16' : '0.01'}"/>
        <stop offset="100%" stop-color="${metalPalette.aura}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${uid}_gem" cx="35%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="42%" stop-color="${metalPalette.gem}"/>
        <stop offset="100%" stop-color="${metalPalette.gemDeep}"/>
      </radialGradient>
      <filter id="${uid}_shadow" x="-30%" y="-20%" width="160%" height="150%">
        <feDropShadow dx="0" dy="6" stdDeviation="4.5" flood-color="#000000" flood-opacity="${got ? '0.62' : '0.44'}"/>
      </filter>
    </defs>

    <!-- Overhead Spotlight Cone & Ambient Halo -->
    <polygon points="24,0 64,0 82,84 6,84" fill="url(#${uid}_beam)"/>
    <circle cx="44" cy="39" r="36" fill="url(#${uid}_aura)"/>

    <!-- Tier 3/4 Celestial Rings -->
    ${tier >= 4 ? `
      <circle cx="44" cy="39" r="35" fill="none" stroke="${got ? '#ffe6a3' : '#635c50'}" stroke-width="1" stroke-dasharray="3.5 4" opacity="${got ? '0.82' : '0.35'}"/>
      <circle cx="44" cy="39" r="30.5" fill="none" stroke="${got ? '#ff8ee0' : '#524b41'}" stroke-width="0.8" opacity="${got ? '0.64' : '0.26'}"/>
    ` : ''}
    ${tier >= 3 ? `
      <ellipse cx="44" cy="36" rx="30" ry="12.5" transform="rotate(-15 44 36)" fill="none" stroke="${got ? metalPalette.edge : '#6f675b'}" stroke-width="1.25" opacity="${got ? '0.68' : '0.28'}"/>
    ` : ''}

    <!-- Floor Contact Shadow & Brass Base Ring -->
    <ellipse cx="44" cy="87" rx="28" ry="4.6" fill="rgba(0,0,0,0.58)"/>
    <ellipse cx="44" cy="85.5" rx="24.5" ry="3.4" fill="none" stroke="${got ? metalPalette.mid : '#484239'}" stroke-width="0.9" opacity="0.65"/>

    <g filter="url(#${uid}_shadow)">
      <!-- Tier 2+ Twin Cast Handles -->
      ${tier >= 2 ? `
        <path d="M24 22 C8 19 8 42 26 44" fill="none" stroke="${metalPalette.deep}" stroke-width="5.8" stroke-linecap="round"/>
        <path d="M24 22 C8 19 8 42 26 44" fill="none" stroke="url(#${uid}_cup)" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M22 23 C12 21 12 39 25 42" fill="none" stroke="rgba(255,255,255,${got ? '0.45' : '0.12'})" stroke-width="0.9" stroke-linecap="round"/>
        <path d="M64 22 C80 19 80 42 62 44" fill="none" stroke="${metalPalette.deep}" stroke-width="5.8" stroke-linecap="round"/>
        <path d="M64 22 C80 19 80 42 62 44" fill="none" stroke="url(#${uid}_cup)" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M66 23 C76 21 76 39 63 42" fill="none" stroke="rgba(255,255,255,${got ? '0.32' : '0.08'})" stroke-width="0.9" stroke-linecap="round"/>
      ` : ''}

      <!-- Tier 3+ Floating Crown Emblem -->
      ${tier >= 3 ? `
        <path d="M44 4 l2.7 5.6 6.2.7 -4.6 4 1.3 6 -5.6-3.2 -5.6 3.2 1.3-6 -4.6-4 6.2-.7 Z"
          fill="${got ? (tier === 4 ? '#fff3b8' : '#d8f6ff') : '#6e675a'}"
          stroke="${got ? metalPalette.mid : '#443e36'}" stroke-width="0.9"/>
      ` : ''}

      <!-- Stepped Museum Pedestal Plinth -->
      <path d="M24 70 h40 l5 10 H19 Z" fill="url(#${uid}_plinth)" stroke="${got ? metalPalette.mid : '#4e483f'}" stroke-width="1.2" stroke-linejoin="round"/>
      <rect x="16" y="80" width="56" height="5.2" rx="2.2" fill="${got ? metalPalette.deep : '#2f2b25'}" stroke="${got ? metalPalette.mid : '#554e44'}" stroke-width="0.95"/>
      <rect x="29" y="72.6" width="30" height="5.2" rx="1.4" fill="url(#${uid}_plaque)" stroke="${got ? metalPalette.deep : '#403a32'}" stroke-width="0.6"/>
      <line x1="33" y1="75.2" x2="55" y2="75.2" stroke="${got ? 'rgba(65,36,5,0.55)' : 'rgba(20,18,16,0.55)'}" stroke-width="0.9" stroke-linecap="round"/>

      <!-- Lathe-Turned Collar & Stem -->
      <path d="M38.5 51 h11 l3 16 h-17 Z" fill="url(#${uid}_stem)" stroke="${metalPalette.deep}" stroke-width="0.9"/>
      <ellipse cx="44" cy="52" rx="8.6" ry="2.9" fill="${got ? metalPalette.hi : '#726a5e'}" stroke="${metalPalette.deep}" stroke-width="0.9"/>
      <ellipse cx="44" cy="60.5" rx="6.6" ry="2.2" fill="${got ? metalPalette.mid : '#5f584d'}" stroke="${metalPalette.deep}" stroke-width="0.8"/>
      <ellipse cx="44" cy="68.5" rx="13.5" ry="3.5" fill="url(#${uid}_cup)" stroke="${metalPalette.deep}" stroke-width="0.95"/>

      <!-- Main 3D Chalice Bowl -->
      <path d="M23 19 h42 v12 c0 13.5-9.2 22.5-21 22.5S23 44.5 23 31 Z"
        fill="url(#${uid}_cup)" stroke="${metalPalette.deep}" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="M23 19 h42 v12 c0 13.5-9.2 22.5-21 22.5S23 44.5 23 31 Z"
        fill="url(#${uid}_cupInner)"/>

      <!-- Specular Curved Highlight & Shadow Band -->
      <path d="M27.5 22.2 h6.2 v9.5 c0 7.6 2.6 14.3 6.8 17.6 -7.8-2.3-13-9.5-13-17.6 Z"
        fill="rgba(255,255,255,${got ? '0.46' : '0.16'})"/>
      <path d="M36 22.2 h2.4 v10 c0 6.8 1.5 11.4 3.4 15.2 -3.3-2.7-5.8-8.1-5.8-15.2 Z"
        fill="rgba(255,255,255,${got ? '0.26' : '0.07'})"/>
      <path d="M56 22.2 h3.8 v9.2 c0 7.2-3 13-8.2 16.4 2.7-4 4.4-10.1 4.4-16.4 Z"
        fill="rgba(0,0,0,${got ? '0.26' : '0.36'})"/>

      <!-- Flared Cup Rim & Recessed Interior -->
      <ellipse cx="44" cy="19" rx="21" ry="4.9" fill="${got ? metalPalette.deep : '#3a352e'}" stroke="${metalPalette.edge}" stroke-width="1.5"/>
      <ellipse cx="44" cy="19.2" rx="16.5" ry="3.1" fill="${got ? '#59330a' : '#26221e'}" opacity="0.92"/>
      <path d="M25.5 18.8 q18.5-4.4 37 0" fill="none" stroke="rgba(255,255,255,${got ? '0.68' : '0.2'})" stroke-width="1.1"/>

      <!-- Faceted Front Crest / Gem -->
      ${tier >= 2 ? `
        <polygon points="44,27 50.2,35.5 44,44 37.8,35.5"
          fill="${got ? `url(#${uid}_gem)` : '#4d473f'}"
          stroke="${got ? metalPalette.edge : '#70685b'}" stroke-width="1.2"/>
        <polygon points="44,29.5 47.4,35.2 44,37.6 40.6,35.2" fill="rgba(255,255,255,0.52)"/>
      ` : `
        <path d="M44 28.5 l2.2 4.6 5 .5 -3.7 3.3 1 5 -4.5-2.5 -4.5 2.5 1-5 -3.7-3.3 5-.5 Z"
          fill="${got ? '#fff5c8' : '#736b5e'}" stroke="${got ? metalPalette.deep : '#453f37'}" stroke-width="0.6"/>
      `}

      <!-- Tier 4 Orbiting Faceted Relics -->
      ${tier >= 4 ? `
        <polygon points="11,50 15,54.5 11,59 7,54.5" fill="${got ? '#ff914d' : '#575046'}" stroke="${got ? '#ffe4bd' : '#6e665a'}" stroke-width="1"/>
        <polygon points="77,50 81,54.5 77,59 73,54.5" fill="${got ? '#d27bff' : '#575046'}" stroke="${got ? '#f3d9ff' : '#6e665a'}" stroke-width="1"/>
        <polygon points="44,6.5 46.8,10.2 44,14 41.2,10.2" fill="${got ? '#7df06b' : '#575046'}" stroke="${got ? '#e0ffda' : '#6e665a'}" stroke-width="0.9"/>
      ` : ''}
    </g>
  </svg>`;
}
