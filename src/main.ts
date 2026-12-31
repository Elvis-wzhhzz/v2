import { itemPixel } from './ui/pixelIcons';
import './styles/indie-hud.css';
import './styles/drawers.css';
import './styles/expedition.css';
import { WorldRenderer } from './world/WorldRenderer';
import { IndieApp } from './ui/IndieApp';

Object.assign(window, { __itemPixel: itemPixel });

function bootstrap() {
  const canvas = document.getElementById('worldCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;

  let app: IndieApp | null = null;

  const world = new WorldRenderer(canvas, {
    onLandmarkClick: (id) => app?.handleLandmarkClick(id),
    onHoverChange: (info) => app?.handleHoverChange(info)
  });

  app = new IndieApp(world);

  // A navigation can be canceled, or the browser can freeze this document
  // for history traversal. Keep the original HUD and animation loop in both cases.
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    app?.dispose();
    world.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
