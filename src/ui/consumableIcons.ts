import { pixelIcon } from './pixelIcons';
/**
 * Pixel icons for wild expedition consumables
 * matching game-core.js consumable types:
 * medkit, shield, potion, amulet, revival, towerStride, towerClimb,
 * dragon_bell, dragon_key, broken_dragon_key
 */

export function getConsumableSvg(type?: string | null): string {
  const t = String(type || '').trim();
  switch (t) {
    case 'medkit': return pixelIcon('medkit');
    case 'shield': return pixelIcon('shield');
    case 'potion': return pixelIcon('potion');
    case 'amulet': return pixelIcon('amulet');
    case 'revival': return pixelIcon('revival');
    case 'towerStride': return pixelIcon('stride');
    case 'towerClimb': return pixelIcon('climb');
    case 'dragon_bell': return pixelIcon('bell');
    case 'dragon_key': return pixelIcon('key');
    case 'broken_dragon_key': return pixelIcon('brokenKey');

    default:
      return `<svg viewBox="0 0 28 28" width="23" height="23" fill="none" aria-hidden="true">
        <path d="M10.5 4.5h7M12 4.5v4.6L6.8 18.6a3 3 0 0 0 2.6 4.4h9.2a3 3 0 0 0 2.6-4.4L16 9.1V4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.88"/>
        <path d="M9.6 16.5h8.8" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2 2" opacity="0.55"/>
      </svg>`;
  }
}
