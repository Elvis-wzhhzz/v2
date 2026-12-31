import rig from '../assets/pixel/rig.json';
import { DEFAULT_LOOK, type CharacterLook } from './veinMasterPersistence';

export type Direction = 'front' | 'side' | 'back';
const sheets = {
  front: () => import('./sprites/front'),
  side: () => import('./sprites/side'),
  back: () => import('./sprites/back')
};
const images = new Map<string, Promise<HTMLImageElement>>();
function load(path:string) {
  let ready=images.get(path);
  if (!ready) {
    const view=path.split('/')[0] as Direction;
    ready=sheets[view]().then(async ({default:urls})=>{
      const img=new Image();
      img.src=urls[`../../assets/pixel/parts/${path}.png`];
      await img.decode();
      return img;
    }).catch(error=>{images.delete(path);throw error});
    images.set(path,ready);
  }
  return ready;
}
function resolve(look: CharacterLook, view:Direction) {
  const values:Record<string,string>={...DEFAULT_LOOK,...look};
  for(const slot of rig.slots){
    if(!Object.hasOwn(slot.options,values[slot.key])) values[slot.key]=slot.initial;
  }
  const layers=rig.parts.filter(p=>p.view===view && Object.entries(p.match).every(([k,v])=>values[k]===v));
  return {values,layers};
}
for(const part of resolve(DEFAULT_LOOK,'front').layers)void load(part.path).catch(()=>{});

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


const frames=new Map<string,HTMLCanvasElement>();
const pending=new WeakMap<HTMLElement,object>();
export function renderPortrait(host:HTMLElement,look:CharacterLook,facingRight:boolean,label:string,view:Direction='front'){
  const ticket={};
  pending.set(host,ticket);
  const {values,layers}=resolve(look,view);
  const key=JSON.stringify([view,values]);
  const paint=(sprite:HTMLCanvasElement)=>{
    if(pending.get(host)!==ticket)return;
    const frame=document.createElement('div');
    frame.className='vm-portrait';
    const canvas=document.createElement('canvas');
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',label);
    if(!facingRight)canvas.style.transform='scaleX(-1)';
    canvas.width=rig.width*4;
    canvas.height=rig.height*4;
    const ctx=canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sprite,0,0,canvas.width,canvas.height);
    canvas.dataset.layers=layers.map(p=>p.id).join(' ');
    canvas.dataset.direction=view;
    canvas.addEventListener('contextrestored',()=>paint(sprite));
    frame.append(canvas);
    host.replaceChildren(frame);
  };
  const cached=frames.get(key);
  if(cached){paint(cached);return}
  void Promise.all(layers.map(p=>load(p.path))).then(bitmaps=>{
    if(pending.get(host)!==ticket)return;
    const {width:w,height:h}=rig;
    const sprite=document.createElement('canvas');
    sprite.width=w;sprite.height=h;
    const ctx=sprite.getContext('2d',{willReadFrequently:true})!;
    ctx.imageSmoothingEnabled=false;
    const pose:Record<string,number[]>=rig.poses[values.pose as keyof typeof rig.poses];
    const extra=values.height==='tall'?8:values.height==='petite'?-8:0;
    const width=values.build==='strong'?6:values.build==='slim'?-4:0;
    layers.forEach((part,i)=>{
      const [px,py]=pose[part.bone]||[0,0];
      const [jx,jy]=rig.joints[part.bone as keyof typeof rig.joints];
      const head=part.bone==='head';
      const forehead=part.slot==='fringe'?(values.forehead==='high'?-2:values.forehead==='low'?2:0):0;
      const dx=jx+12-part.anchor[0]+(view==='back'?-px:px);
      const dy=jy+7-part.anchor[1]+py+forehead;
      const wide=head?0:width;
      const bitmap=bitmaps[i];
      // Extend the thigh and shin areas only, keeping facial features and foot anchors intact.
      const start=92,end=132;
      ctx.drawImage(bitmap,0,0,w,start,dx-wide,dy-extra/2,w+wide*2,start);
      ctx.drawImage(bitmap,0,start,w,end-start,dx-wide,dy+start-extra/2,w+wide*2,end-start+extra);
      ctx.drawImage(bitmap,0,end,w,h-end,dx-wide,dy+end+extra/2,w+wide*2,h-end);
    });
    dyePixels(ctx,look);
    if(frames.size>=16)frames.delete(frames.keys().next().value!);
    frames.set(key,sprite);
    paint(sprite);
  }).catch(()=>{
    if(pending.get(host)!==ticket)return;
    const retry=document.createElement('button');
    retry.className='vm-chip';
    retry.textContent='重新载入角色';
    retry.onclick=()=>renderPortrait(host,look,facingRight,label,view);
    host.replaceChildren(retry);
  });
}
