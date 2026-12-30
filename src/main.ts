import './styles/indie-hud.css';
import './styles/drawers.css';
import { WorldRenderer } from './world/WorldRenderer';
import { IndieApp } from './ui/IndieApp';

function bootstrap() {
  const canvas = document.getElementById('worldCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;

  let app: IndieApp | null = null;

  const world = new WorldRenderer(canvas, {
    onLandmarkClick: (id) => app?.handleLandmarkClick(id),
    onHoverChange: (info) => app?.handleHoverChange(info)
  });

  app = new IndieApp(world);

  window.addEventListener('beforeunload', () => {
    app?.dispose();
    world.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
