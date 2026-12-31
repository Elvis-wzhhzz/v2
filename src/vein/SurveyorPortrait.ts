import rig from '../assets/pixel/rig.json';
import { DEFAULT_LOOK, type CharacterLook } from './veinMasterPersistence';

// Vite inlines the small transparent sprites. Decode each just once.
const urls = import.meta.glob<string>('../assets/pixel/parts/*.png', {
  eager: true, query: '?url', import: 'default'
});
const layers = rig.parts.map(part => {
  const image = new Image();
  image.src = urls[`../assets/pixel/parts/${part.id}.png`];
  return { ...part, image };
});
const ready = Promise.all(layers.map(({image}) => image.decode()));
const choices = new Map<string, Set<string>>();
for (const part of layers) for (const [key,value] of Object.entries(part.match)) {
  if (!choices.has(key)) choices.set(key,new Set());
  choices.get(key)!.add(value);
}

function dyePixels(ctx: CanvasRenderingContext2D, look: CharacterLook) {
  const colors = new Map<number, number[]>();
  for (const [key,ramp] of Object.entries(rig.dyes)) {
    const hex = look[key as keyof CharacterLook];
    if (!hex || !/^#[a-f0-9]{6}$/i.test(hex) || hex === DEFAULT_LOOK[key as keyof CharacterLook]) continue;
    const target = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
    const base = Math.max(...target,1);
    ramp.forEach((rgb,i) => {
      const light = [0.27,0.48,0.74,1,1.17,1.32][i];
      colors.set(rgb,target.map((c,k) => c*light + (k===2 ? 12 : 4) + Math.max(0,i-3)*(32-base/18)));
    });
  }
  if (!colors.size) return;
  const frame = ctx.getImageData(0,0,rig.width,rig.height);
  const p = frame.data;
  for (let i=0;i<p.length;i+=4) {
    const rgb = colors.get((p[i]<<16)|(p[i+1]<<8)|p[i+2]);
    if (rgb) p.set(rgb,i);
  }
  ctx.putImageData(frame,0,0);
}

function compose(look: CharacterLook) {
  const sprite = document.createElement('canvas');
  sprite.width=rig.width;
  sprite.height=rig.height;
  const ctx=sprite.getContext('2d',{willReadFrequently:true})!;
  const selection: Record<string,string> = {...DEFAULT_LOOK,...look};
  // Legacy hair and accessory names without sprites fall back per slot.
  for (const [key,values] of choices) {
    const empty = ['faceAccessory','hat','beard','cape'].includes(key) && selection[key] === 'none';
    if (!empty && !values.has(selection[key])) {
      selection[key] = DEFAULT_LOOK[key as keyof CharacterLook] || 'none';
    }
  }
  const pose: Record<string,number[]> = rig.poses[look.pose ?? 'stand'] || {};
  const used:string[]=[];
  for (const part of layers) {
    if (!Object.entries(part.match).every(([key,value]) => selection[key]===value)) continue;
    const [x,y] = rig.joints[part.bone as keyof typeof rig.joints];
    const [dx,dy] = pose[part.bone] || [0,0];
    ctx.drawImage(part.image,x+dx-part.anchor[0],y+dy-part.anchor[1]);
    used.push(part.id);
  }
  dyePixels(ctx,look);
  return {sprite,used};
}

export function renderPortrait(host: HTMLElement, look: CharacterLook, facingRight: boolean, label: string) {
  const frame = document.createElement('div');
  frame.className = 'vm-portrait';
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',label);
  if (!facingRight) canvas.style.transform='scaleX(-1)';
  frame.append(canvas);
  host.replaceChildren(frame);
  const paint = () => {
    if (frame.parentNode !== host) return;
    const {sprite,used}=compose(look);
    canvas.width=rig.width*6;
    canvas.height=rig.height*6;
    const ctx=canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sprite,0,0,canvas.width,canvas.height);
    canvas.dataset.layers=used.join(' ');
  };
  canvas.addEventListener('contextrestored',paint);
  void ready.then(paint);
}
