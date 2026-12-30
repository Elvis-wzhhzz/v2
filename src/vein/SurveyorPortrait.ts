import woman from '../assets/images/warden_f.webp';
import man from '../assets/images/warden_m.webp';
import type { CharacterLook } from './veinMasterPersistence';

export const dyes = {
  mantle: ['#2648bc', '#008f84', '#883ecd', '#c72b51', '#e49738', '#929ca9'],
  jewel: ['#36dcff', '#4effa6', '#e391ff', '#ff6987', '#ffcd61', '#f1f5ff']
};

function pigment(hex: string) {
  const color = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const peak = Math.max(...color);
  return color.map(v => (peak - v) / peak);
}

// The two materials occupy distinct blue and cyan ranges. Keep painted light,
// shadows, skin and brass intact, with a soft threshold on the edges.
function dye(canvas: HTMLCanvasElement, look: CharacterLook) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tint = (key: keyof typeof dyes) => {
    const hex = look[key];
    return hex && hex !== dyes[key][0] && dyes[key].includes(hex) ? pigment(hex) : null;
  };
  const mantle = tint('mantle'), jewel = tint('jewel');
  if (!mantle && !jewel) return;
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = frame.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i+1], b = d[i+2];
    const spread = b - r;
    if (!d[i+3] || spread <= 8 || g > b + 10 || g < r - 15) continue;
    const color = (g - r) / spread > 0.58 ? jewel : mantle;
    if (!color) continue;
    const weight = Math.min(1, (spread - 8) / 24);
    for (let c = 0; c < 3; c++) {
      d[i+c] += (b - spread * color[c] - d[i+c]) * weight;
    }
  }
  ctx.putImageData(frame, 0, 0);
}

export function renderPortrait(host: HTMLElement, look: CharacterLook, preview: boolean,
                               facingRight: boolean, aura: string, label: string) {
  const frame = document.createElement('div');
  frame.className = 'vm-portrait' + (preview && look.framing === 'bust' ? ' is-bust' : '');
  frame.style.setProperty('--aura', aura);
  if (preview && look.bgAura !== 'none') {
    const star = look.halo === 'star';
    frame.innerHTML = `<svg class="vm-orbit" viewBox="-100 -100 200 200" fill="none" stroke="currentColor" stroke-width=".45" aria-hidden="true">
      <circle r="86"/><circle r="91" stroke-dasharray=".6 2.26" stroke-width="5"/>
      <circle r="97" opacity=".55"/>
      ${star ? '<path d="M0 -96 68 68 -96 0 68 -68 0 96 -68 -68 96 0 -68 68Z"/>' :
        '<circle r="70" stroke-dasharray="53 2"/><circle r="62" stroke-dasharray="1 3"/>'}
      ${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30})" fill="currentColor" d="M0 -99 2 -86 0 -76 -2 -86Z"/>`).join('')}
    </svg>`;
  }
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  if (!facingRight) canvas.style.transform = 'scaleX(-1)';
  frame.append(canvas);
  host.replaceChildren(frame);
  const img = new Image();
  const paint = () => {
    if (frame.parentNode !== host || !img.naturalWidth) return;
    canvas.width = preview ? img.naturalWidth : 400;
    canvas.height = canvas.width * img.naturalHeight / img.naturalWidth;
    canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
    dye(canvas, look);
  };
  img.onload = paint;
  canvas.addEventListener('contextrestored', paint);
  img.src = look.gender === 'male' ? man : woman;
}
