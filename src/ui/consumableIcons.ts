/**
 * Crisp bespoke vector icons for wild expedition consumables
 * matching game-core.js consumable types:
 * medkit, shield, potion, amulet, revival, towerStride, towerClimb,
 * dragon_bell, dragon_key, broken_dragon_key
 */

export function getConsumableSvg(type?: string | null): string {
  const t = String(type || '').trim();
  switch (t) {
    case 'medkit':
      return `<svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="cmMed" x1="4" y1="7" x2="24" y2="23" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fff4f4"/>
            <stop offset="100%" stop-color="#e8c8c8"/>
          </linearGradient>
        </defs>
        <path d="M10 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="#f0d49b" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="4" y="8" width="20" height="15" rx="3.5" fill="url(#cmMed)" stroke="#c75252" stroke-width="1.6"/>
        <rect x="12" y="11" width="4" height="9" rx="1" fill="#e04343"/>
        <rect x="9.5" y="13.5" width="9" height="4" rx="1" fill="#e04343"/>
      </svg>`;

    case 'shield':
      return `<svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="cmShd" x1="6" y1="3" x2="22" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#9ad8ff"/>
            <stop offset="55%" stop-color="#488fc9"/>
            <stop offset="100%" stop-color="#224c78"/>
          </linearGradient>
        </defs>
        <path d="M14 3L5 6.8v7.4c0 5.6 3.9 9.5 9 11.4 5.1-1.9 9-5.8 9-11.4V6.8L14 3z" fill="url(#cmShd)" stroke="#d9f0ff" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M14 6.5l-5.5 2.4v5c0 3.7 2.4 6.6 5.5 8 3.1-1.4 5.5-4.3 5.5-8v-5L14 6.5z" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
        <path d="M14 9v10M10.5 12.5h7" stroke="#f0f9ff" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;

    case 'potion':
      return `<svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="cmPot" x1="8" y1="12" x2="20" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#6ff7b6"/>
            <stop offset="60%" stop-color="#25b874"/>
            <stop offset="100%" stop-color="#126943"/>
          </linearGradient>
        </defs>
        <rect x="11" y="3.5" width="6" height="3" rx="1" fill="#d9b477" stroke="#8a6331" stroke-width="1"/>
        <path d="M11.5 6.5h5v4l5.2 8.2A4.5 4.5 0 0 1 17.9 25h-7.8a4.5 4.5 0 0 1-3.8-6.3l5.2-8.2v-4z" fill="rgba(215,255,235,0.18)" stroke="#bdf7db" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M8.8 15.5h10.4l2.1 3.3A3.8 3.8 0 0 1 18 24H10a3.8 3.8 0 0 1-3.3-5.2l2.1-3.3z" fill="url(#cmPot)"/>
        <circle cx="12" cy="19.5" r="1.2" fill="rgba(255,255,255,0.65)"/>
        <circle cx="16.2" cy="17.8" r="0.9" fill="rgba(255,255,255,0.55)"/>
      </svg>`;

    case 'amulet':
      return `<svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="cmAmu" cx="50%" cy="40%" r="55%">
            <stop offset="0%" stop-color="#fff0a6"/>
            <stop offset="55%" stop-color="#f2a93b"/>
            <stop offset="100%" stop-color="#8c4e0e"/>
          </radialGradient>
        </defs>
        <path d="M9 4c0 3.2 2.2 5.5 5 5.5S19 7.2 19 4" stroke="#f0d48f" stroke-width="1.5" stroke-linecap="round"/>
        <polygon points="14,7.5 22,15.5 14,24.5 6,15.5" fill="url(#cmAmu)" stroke="#ffe8a8" stroke-width="1.4" stroke-linejoin="round"/>
        <polygon points="14,10.5 18.5,15.5 14,20.5 9.5,15.5" fill="rgba(255,255,255,0.28)"/>
        <circle cx="14" cy="15.5" r="2.2" fill="#fff9db"/>
      </svg>`;

    case 'revival':
      return `<svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="cmRev" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stop-color="#fff6d6"/>
            <stop offset="48%" stop-color="#ff85c0"/>
            <stop offset="100%" stop-color="#9e2462"/>
          </radialGradient>
        </defs>
        <path d="M14 3.5l2.3 5.2 5.7.6-4.2 3.8 1.2 5.6L14 15.8 9 18.7l1.2-5.6-4.2-3.8 5.7-.6L14 3.5z" fill="url(#cmRev)" stroke="#ffe7f2" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M14 18v6.5M10.5 21.8h7" stroke="#ffd894" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;

    case 'towerStride':
      return `<svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="cmStr" x1="5" y1="6" x2="23" y2="23" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#a8e6ff"/>
            <stop offset="100%" stop-color="#3579d1"/>
          </linearGradient>
        </defs>
        <path d="M5 19l6-6 4 4 8-10" stroke="url(#cmStr)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M17.5 7H23v5.5" stroke="#dff6ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M5 23h18" stroke="#f0d188" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2 3"/>
      </svg>`;

    case 'towerClimb':
      return `<svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="cmClb" x1="14" y1="3" x2="14" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffe794"/>
            <stop offset="60%" stop-color="#d98c2b"/>
            <stop offset="100%" stop-color="#784210"/>
          </linearGradient>
        </defs>
        <path d="M14 3l5 6h-3v15h-4V9H9l5-6z" fill="url(#cmClb)" stroke="#fff0bf" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M6 21h4M18 21h4M7.5 16h2.5M18 16h2.5" stroke="#ffd885" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`;

    case 'dragon_bell':
      return `<svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="cmBell" x1="7" y1="5" x2="21" y2="23" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fff0a6"/>
            <stop offset="50%" stop-color="#d9a032"/>
            <stop offset="100%" stop-color="#6e440d"/>
          </linearGradient>
        </defs>
        <circle cx="14" cy="4.8" r="2" stroke="#ffe7a3" stroke-width="1.4"/>
        <path d="M14 7c-4.4 0-6.8 3.2-7.2 8.2L5 20.5h18l-1.8-5.3C20.8 10.2 18.4 7 14 7z" fill="url(#cmBell)" stroke="#fff2c4" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M11 21a3 3 0 0 0 6 0" stroke="#ffe599" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M9.5 12.5c1.5-1.2 3-1.8 4.5-1.8s3 .6 4.5 1.8" stroke="rgba(255,255,255,0.4)" stroke-width="1.1" stroke-linecap="round"/>
      </svg>`;

    case 'dragon_key':
      return `<svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="cmKey" x1="4" y1="5" x2="24" y2="23" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fff5ba"/>
            <stop offset="55%" stop-color="#f5b342"/>
            <stop offset="100%" stop-color="#9e5a10"/>
          </linearGradient>
        </defs>
        <circle cx="9.5" cy="14" r="5" fill="url(#cmKey)" stroke="#fff3c9" stroke-width="1.4"/>
        <circle cx="9.5" cy="14" r="2" fill="#2c1d0d"/>
        <path d="M14.5 14H24M20.5 14v4M23.2 14v2.8" stroke="url(#cmKey)" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="9.5" cy="14" r="0.9" fill="#ffe794"/>
      </svg>`;

    case 'broken_dragon_key':
      return `<svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <circle cx="9" cy="14" r="4.6" fill="#6d6456" stroke="#c8bfa9" stroke-width="1.3"/>
        <circle cx="9" cy="14" r="1.8" fill="#1e1b18"/>
        <path d="M13.6 14h4l1.4-2.2" stroke="#b9b09c" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M21 14h3.5M22.2 14v3.4" stroke="#8b8272" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M19 9l-1 3 1.8 1.5-1.2 4" stroke="#ff9f6e" stroke-width="1.1" stroke-linecap="round"/>
      </svg>`;

    default:
      return `<svg viewBox="0 0 28 28" width="23" height="23" fill="none" aria-hidden="true">
        <path d="M10.5 4.5h7M12 4.5v4.6L6.8 18.6a3 3 0 0 0 2.6 4.4h9.2a3 3 0 0 0 2.6-4.4L16 9.1V4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.88"/>
        <path d="M9.6 16.5h8.8" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2 2" opacity="0.55"/>
      </svg>`;
  }
}
