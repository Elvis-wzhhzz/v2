// Keep the existing SVG sizing and icon-hydration contract for all panels.
const images = import.meta.glob<string>('../assets/pixel/icons/*.png', {
  eager:true, query:'?url', import:'default'
});
export function pixelIcon(name: string) {
  const src=images[`../assets/pixel/icons/${name}.png`];
  if (!src) throw new Error(`Missing pixel icon: ${name}`);
  return `<svg viewBox="0 0 24 24" class="pixel-icon" data-pixel="${name}" aria-hidden="true"><image width="24" height="24" href="${src}" style="image-rendering:pixelated"/></svg>`;
}
