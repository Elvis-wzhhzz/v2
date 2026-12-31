// Keep the existing SVG sizing and icon-hydration contract for all panels.
const images = import.meta.glob<string>('../assets/pixel/icons/*.png', {
  eager:true, query:'?url', import:'default'
});
export function pixelIcon(name: string) {
  const src=images[`../assets/pixel/icons/${name}.png`];
  if (!src) throw new Error(`Missing pixel icon: ${name}`);
  return `<svg viewBox="0 0 24 24" class="pixel-icon" data-pixel="${name}" aria-hidden="true"><image width="24" height="24" href="${src}" style="image-rendering:pixelated"/></svg>`;
}

const items = import.meta.glob<string>('../assets/pixel/items/*.png', {
  eager:true, query:'?url', import:'default'
});

const extraDrops: Record<string,string> = {
  sing_amulet:'amulet', sing_revival:'revival', sing_towerStride:'stride', sing_towerClimb:'climb'
};
export function itemPixel(name: string, size = 22, active = true) {
  const src = items[`../assets/pixel/items/${name}.png`] ||
    (Object.hasOwn(extraDrops,name) ? images[`../assets/pixel/icons/${extraDrops[name]}.png`] : '');
  if (!src) return '';
  return `<svg viewBox="0 0 24 24" width="${Number(size)}" height="${Number(size)}" class="pixel-icon item-pixel" data-pixel="${name}" opacity="${active ? 1 : 0.42}" aria-hidden="true"><image width="24" height="24" href="${src}" style="image-rendering:pixelated"/></svg>`;
}
