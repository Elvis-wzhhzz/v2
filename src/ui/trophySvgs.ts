/**
 * Rich 3D metallic SVG trophies for Statistics panel (#pane-stats .trophy)
 * Tiers 1–4: 胜利, 大获全胜, 極, 極中極
 */

export function render3DTrophySvg(tier: 1 | 2 | 3 | 4, got: boolean): string {
  const uid = `tr${tier}_${got ? 'g' : 'l'}`;
  const metalA = got
    ? tier === 4
      ? '#fff6cc'
      : tier === 3
      ? '#ffefc2'
      : tier === 2
      ? '#ffebb0'
      : '#ffe299'
    : '#7b7468';
  const metalB = got
    ? tier === 4
      ? '#f5aa33'
      : tier === 3
      ? '#e69f2e'
      : tier === 2
      ? '#d4942a'
      : '#bd852d'
    : '#534d44';
  const metalC = got
    ? tier === 4
      ? '#7d3a08'
      : tier === 3
      ? '#78440e'
      : tier === 2
      ? '#6e4312'
      : '#5e3c14'
    : '#2b2722';
  const rim = got ? '#fff8da' : '#968d7f';
  const baseA = got ? '#3d3326' : '#2a2621';
  const baseB = got ? '#181410' : '#171512';
  const auraColor = tier === 4 ? '#ff7ad9' : tier === 3 ? '#7cd4ff' : tier === 2 ? '#ffd154' : '#e6b85c';

  return `<svg viewBox="0 0 80 86" class="trophy-3d-svg" role="img" aria-hidden="true">
    <defs>
      <linearGradient id="${uid}_cup" x1="18" y1="14" x2="62" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${metalA}"/>
        <stop offset="28%" stop-color="${metalB}"/>
        <stop offset="56%" stop-color="${metalA}"/>
        <stop offset="82%" stop-color="${metalB}"/>
        <stop offset="100%" stop-color="${metalC}"/>
      </linearGradient>
      <linearGradient id="${uid}_cupShade" x1="40" y1="14" x2="40" y2="49" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="rgba(255,255,255,0.45)"/>
        <stop offset="45%" stop-color="rgba(255,255,255,0.0)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0.45)"/>
      </linearGradient>
      <linearGradient id="${uid}_stem" x1="33" y1="44" x2="47" y2="62" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${metalC}"/>
        <stop offset="35%" stop-color="${metalA}"/>
        <stop offset="68%" stop-color="${metalB}"/>
        <stop offset="100%" stop-color="${metalC}"/>
      </linearGradient>
      <linearGradient id="${uid}_base" x1="18" y1="62" x2="62" y2="79" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${baseA}"/>
        <stop offset="50%" stop-color="#221c15"/>
        <stop offset="100%" stop-color="${baseB}"/>
      </linearGradient>
      <linearGradient id="${uid}_plaque" x1="25" y1="68" x2="55" y2="76" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${metalB}"/>
        <stop offset="50%" stop-color="${metalA}"/>
        <stop offset="100%" stop-color="${metalC}"/>
      </linearGradient>
      <radialGradient id="${uid}_aura" cx="50%" cy="42%" r="48%">
        <stop offset="0%" stop-color="${auraColor}" stop-opacity="${got ? '0.42' : '0.06'}"/>
        <stop offset="65%" stop-color="${auraColor}" stop-opacity="${got ? '0.12' : '0.01'}"/>
        <stop offset="100%" stop-color="${auraColor}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${uid}_gem" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="45%" stop-color="${tier === 4 ? '#ff69c6' : tier === 3 ? '#5ad1ff' : '#ffe173'}"/>
        <stop offset="100%" stop-color="${tier === 4 ? '#80155b' : tier === 3 ? '#14588a' : '#8c5407'}"/>
      </radialGradient>
      <filter id="${uid}_shadow" x="-25%" y="-20%" width="150%" height="150%">
        <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000000" flood-opacity="${got ? '0.58' : '0.42'}"/>
      </filter>
    </defs>

    <!-- Soft Ambient Halo -->
    <circle cx="40" cy="36" r="34" fill="url(#${uid}_aura)"/>

    <!-- Tier 4 Outer Rune Ring & Constellation -->
    ${tier >= 4 ? `
      <circle cx="40" cy="37" r="33" fill="none" stroke="${got ? '#ffe49e' : '#5e564a'}" stroke-width="0.9" stroke-dasharray="3 4" opacity="${got ? '0.78' : '0.4'}"/>
      <circle cx="40" cy="37" r="29" fill="none" stroke="${got ? '#ff91db' : '#4f483e'}" stroke-width="0.7" opacity="${got ? '0.62' : '0.28'}"/>
    ` : ''}

    <!-- Tier 3 Star Ring -->
    ${tier >= 3 ? `
      <ellipse cx="40" cy="34" rx="28" ry="12" transform="rotate(-14 40 34)" fill="none" stroke="${got ? rim : '#6a6255'}" stroke-width="1.2" opacity="${got ? '0.65' : '0.28'}"/>
    ` : ''}

    <!-- Contact Floor Shadow -->
    <ellipse cx="40" cy="79" rx="23" ry="4" fill="rgba(0,0,0,0.52)"/>

    <g filter="url(#${uid}_shadow)">
      <!-- Tier 2+ Sculpted 3D Handles -->
      ${tier >= 2 ? `
        <path d="M22 22 C8 20 8 39 24 41" fill="none" stroke="${metalC}" stroke-width="5.2" stroke-linecap="round"/>
        <path d="M22 22 C8 20 8 39 24 41" fill="none" stroke="url(#${uid}_cup)" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M58 22 C72 20 72 39 56 41" fill="none" stroke="${metalC}" stroke-width="5.2" stroke-linecap="round"/>
        <path d="M58 22 C72 20 72 39 56 41" fill="none" stroke="url(#${uid}_cup)" stroke-width="3.2" stroke-linecap="round"/>
      ` : ''}

      <!-- Tier 3+ Floating Crown Star -->
      ${tier >= 3 ? `
        <path d="M40 4 l2.4 5.2 5.6.6 -4.2 3.7 1.2 5.5 -5-2.9 -5 2.9 1.2-5.5 -4.2-3.7 5.6-.6 Z"
          fill="${got ? (tier === 4 ? '#fff3b8' : '#d6f4ff') : '#6d6558'}"
          stroke="${got ? metalB : '#433d35'}" stroke-width="0.9"/>
      ` : ''}

      <!-- Beveled Pedestal Base -->
      <path d="M22 65 h36 l4 9 H18 Z" fill="url(#${uid}_base)" stroke="${got ? metalB : '#4b453c'}" stroke-width="1.2" stroke-linejoin="round"/>
      <rect x="16" y="74" width="48" height="4.5" rx="2" fill="${got ? metalC : '#312c26'}" stroke="${got ? metalB : '#524b42'}" stroke-width="0.9"/>
      <rect x="27" y="67.5" width="26" height="4.8" rx="1.2" fill="url(#${uid}_plaque)"/>

      <!-- Sculpted Collar & Stem -->
      <path d="M35 48 h10 l2.5 14 h-15 Z" fill="url(#${uid}_stem)" stroke="${metalC}" stroke-width="0.8"/>
      <ellipse cx="40" cy="49" rx="7.5" ry="2.6" fill="${got ? metalA : '#6c6458'}" stroke="${metalC}" stroke-width="0.8"/>
      <ellipse cx="40" cy="63.5" rx="12" ry="3.2" fill="url(#${uid}_cup)" stroke="${metalC}" stroke-width="0.9"/>

      <!-- Main Chalice Cup -->
      <path d="M21 18 h38 v11 c0 12.5-8.5 21-19 21s-19-8.5-19-21 Z"
        fill="url(#${uid}_cup)" stroke="${metalC}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M21 18 h38 v11 c0 12.5-8.5 21-19 21s-19-8.5-19-21 Z"
        fill="url(#${uid}_cupShade)"/>

      <!-- Specular Left Reflection & Right Rim -->
      <path d="M25.5 21 h5.5 v9 c0 7.2 2.4 13.5 6 16.5 -7-2.2-11.5-8.8-11.5-16.5 Z"
        fill="rgba(255,255,255,${got ? '0.42' : '0.16'})"/>
      <path d="M51 21 h3.5 v8.5 c0 6.8-2.8 12.2-7.5 15.5 2.5-3.8 4-9.5 4-15.5 Z"
        fill="rgba(0,0,0,${got ? '0.22' : '0.32'})"/>

      <!-- Cup Opening Rim Ellipse -->
      <ellipse cx="40" cy="18" rx="19" ry="4.4" fill="${got ? metalC : '#39342d'}" stroke="${rim}" stroke-width="1.4"/>
      <ellipse cx="40" cy="18.2" rx="15" ry="2.7" fill="${got ? '#663c0c' : '#26221d'}" opacity="0.88"/>

      <!-- Front Emblem / Gem by Tier -->
      ${tier >= 2 ? `
        <polygon points="40,26 45.5,33.5 40,41 34.5,33.5"
          fill="${got ? `url(#${uid}_gem)` : '#4d473e'}"
          stroke="${got ? rim : '#6e6559'}" stroke-width="1.1"/>
        <polygon points="40,28.5 43,33.5 40,35.5 37,33.5" fill="rgba(255,255,255,0.45)"/>
      ` : `
        <path d="M40 27 l2 4.2 4.6.5 -3.4 3 .9 4.5 -4.1-2.3 -4.1 2.3 .9-4.5 -3.4-3 4.6-.5 Z"
          fill="${got ? '#fff5c8' : '#6c6458'}" opacity="0.9"/>
      `}

      <!-- Tier 4 Orbiting Faceted Gems -->
      ${tier >= 4 ? `
        <polygon points="11,48 14.5,52 11,56 7.5,52" fill="${got ? '#ff914d' : '#575046'}" stroke="${got ? '#ffe4bd' : '#6e665a'}" stroke-width="0.9"/>
        <polygon points="69,48 72.5,52 69,56 65.5,52" fill="${got ? '#d27bff' : '#575046'}" stroke="${got ? '#f3d9ff' : '#6e665a'}" stroke-width="0.9"/>
        <polygon points="40,6 42.5,9.5 40,13 37.5,9.5" fill="${got ? '#7df06b' : '#575046'}" stroke="${got ? '#e0ffda' : '#6e665a'}" stroke-width="0.8"/>
      ` : ''}
    </g>
  </svg>`;
}
