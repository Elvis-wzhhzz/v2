import { loadPaperDollComposer } from './PaperDoll';
import { DEFAULT_LOOK, type CharacterLook } from './veinMasterPersistence';

type IdleFrame = 'rest' | 'inhale' | 'blink';
type SpriteEntry = {
  compose: (phase: IdleFrame) => HTMLCanvasElement;
  layerIds: string[];
};

const frames = new Map<string, SpriteEntry>();
const pending = new WeakMap<HTMLElement, object>();

export function renderPortrait(host: HTMLElement, look: CharacterLook, label: string) {
  const ticket = {};
  pending.set(host, ticket);
  const resolved: CharacterLook = { ...DEFAULT_LOOK, ...look };
  const key = JSON.stringify(resolved);

  const paint = (entry: SpriteEntry) => {
    if (pending.get(host) !== ticket) return;
    const frame = document.createElement('div');
    frame.className = 'vm-portrait';
    frame.style.setProperty('--sole-y', '91%');
    const canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', label);
    canvas.width = 448;
    canvas.height = 640;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    const cache = new Map<IdleFrame, HTMLCanvasElement>();
    const show = (phase: IdleFrame) => {
      let bmp = cache.get(phase);
      if (!bmp) {
        bmp = entry.compose(phase);
        cache.set(phase, bmp);
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      canvas.dataset.phase = phase;
    };

    show('rest');
    canvas.dataset.layers = entry.layerIds.join(' ');
    canvas.dataset.direction = 'front';
    canvas.addEventListener('contextrestored', () => paint(entry));
    frame.append(canvas);
    host.replaceChildren(frame);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;
    const cycle: [IdleFrame, number][] = [
      ['inhale', 1060],
      ['rest', 1210],
      ['blink', 117],
      ['rest', 1400]
    ];
    let index = 0;
    const tick = () => {
      if (!canvas.isConnected || pending.get(host) !== ticket) return;
      if (reduced.matches) {
        show('rest');
        return;
      }
      if (document.hidden || !canvas.getClientRects().length) {
        setTimeout(tick, 1250);
        return;
      }
      const [phase, ms] = cycle[index++ % cycle.length];
      show(phase);
      setTimeout(tick, ms);
    };
    setTimeout(tick, 1050);
  };

  const cached = frames.get(key);
  if (cached) {
    paint(cached);
    return;
  }

  void loadPaperDollComposer(resolved)
    .then((entry) => {
      if (pending.get(host) !== ticket) return;
      if (frames.size >= 16) frames.delete(frames.keys().next().value!);
      frames.set(key, entry);
      paint(entry);
    })
    .catch(() => {
      if (pending.get(host) !== ticket) return;
      const retry = document.createElement('button');
      retry.className = 'vm-chip';
      retry.textContent = '重新载入角色';
      retry.onclick = () => renderPortrait(host, look, label);
      host.replaceChildren(retry);
    });
}
