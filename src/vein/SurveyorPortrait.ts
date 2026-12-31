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
  values.grip=values.toolStyle==='none'||values.carry==='back'?'open':'closed';
  const layers=rig.parts
    .filter(p=>p.path.startsWith(view+'/') && Object.entries(p.match).every(([k,v])=>values[k]===v))
    .map(p=>({...p,id:p.path.slice(view.length+1)}));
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
      if(key==='hairColor'&&hex.toLowerCase()==='#e8c47a'){
        colors.set(rgb,[[91,48,34],[143,78,38],[183,114,49],[220,155,70],[247,199,106],[255,232,164]][i]);
        return;
      }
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


type IdleFrame='rest'|'inhale'|'blink';
type Sprite=(phase:IdleFrame)=>HTMLCanvasElement;
const frames=new Map<string,Sprite>();
const pending=new WeakMap<HTMLElement,object>();
export function renderPortrait(host:HTMLElement,look:CharacterLook,facingRight:boolean,label:string,view:Direction='front'){
  const ticket={};
  pending.set(host,ticket);
  const {values,layers}=resolve(look,view);
  const key=JSON.stringify([view,values]);
  const paint=(sprite:Sprite)=>{
    if(pending.get(host)!==ticket)return;
    const frame=document.createElement('div');
    frame.className='vm-portrait';
    frame.style.setProperty('--sole-y',values.height==='tall'?'92.5%':values.height==='petite'?'87.5%':'90%');
    const canvas=document.createElement('canvas');
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',label);
    if(!facingRight)canvas.style.transform='scaleX(-1)';
    canvas.width=rig.width*4;
    canvas.height=rig.height*4;
    const ctx=canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled=false;
    const show=(phase:IdleFrame)=>{
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(sprite(phase),0,0,canvas.width,canvas.height);
      canvas.dataset.phase=phase;
    };
    show('rest');
    canvas.dataset.layers=layers.filter(p=>p.id!=='blink').map(p=>p.id).join(' ');
    canvas.dataset.direction=view;
    canvas.addEventListener('contextrestored',()=>paint(sprite));
    frame.append(canvas);
    host.replaceChildren(frame);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    if(reduced.matches)return;
    const cycle:[IdleFrame,number][]=[
      ['inhale',1060],['rest',1210],['blink',117],['rest',1400]
    ];
    let index=0;
    const tick=()=>{
      if(!canvas.isConnected||pending.get(host)!==ticket)return;
      if(reduced.matches){show('rest');return}
      if(document.hidden||!canvas.getClientRects().length){setTimeout(tick,1250);return}
      const [phase,ms]=cycle[index++%cycle.length];
      show(phase);
      setTimeout(tick,ms);
    };
    setTimeout(tick,1050);
  };
  const cached=frames.get(key);
  if(cached){paint(cached);return}
  void Promise.all(layers.map(p=>load(p.path))).then(bitmaps=>{
    if(pending.get(host)!==ticket)return;
    const {width:w,height:h}=rig;
    const poses=new Map<IdleFrame,HTMLCanvasElement>();
    const compose:Sprite=(phase)=>{
      const existing=poses.get(phase);
      if(existing)return existing;
      const sprite=document.createElement('canvas');
      sprite.width=w;sprite.height=h;
      const ctx=sprite.getContext('2d',{willReadFrequently:true})!;
      ctx.imageSmoothingEnabled=false;
      const pose:Record<string,number[]>=rig.poses[values.pose as keyof typeof rig.poses];
      const extra=values.height==='tall'?8:values.height==='petite'?-8:0;
      const width=values.build==='strong'?6:values.build==='slim'?-4:0;
      const empty=values.toolStyle==='none'||values.carry==='back';
      const profile=view==='side';
      const female=values.gender==='female';
      const stride=values.pose==='stride',guard=values.pose==='guard';
      const handShift=empty ? (guard ? 2 : 8) : 0;
      const angled=!empty&&['pickaxe','sword','dagger','great'].includes(values.toolStyle);
      const armSweep=empty?(profile?-7:1):profile?6:angled?(width>0?1:5):2;
      const breath=phase==='inhale'?1:0;
      layers.forEach((part,i)=>{
        if(part.id==='blink'&&phase!=='blink')return;
        const [px,py]=pose[part.bone]||[0,0];
        const [jx,jy]=rig.joints[part.bone as keyof typeof rig.joints];
        const head=part.bone==='head';
        const forehead=part.slot==='fringe'?(values.forehead==='high'?-2:values.forehead==='low'?2:0):0;
        const held=part.bone==='handR';
        const mirrored=view==='back'?-1:1;
        // The two bodies have different grip spans. Tool sprites share a bind
        // point with the broader hand, so only the tool needs the socket delta.
        const toolOffset=part.slot==='toolStyle'&&held&&female&&!profile?-4:0;
        const shieldOffset=part.slot==='offhand'&&female&&!profile?4:0;
        const step=profile&&stride&&/^(foot|leg)/.test(part.bone)?(part.bone.endsWith('R')?5:-5):0;
        const shift=profile&&stride?(part.bone==='handR'?6:part.bone==='handL'?-6:0):0;
        const wrist=profile?armSweep:mirrored*armSweep;
        const lift=head||part.bone.startsWith('arm')||part.bone.startsWith('hand')||
          part.id.endsWith('cowl')||part.slot==='necklace'||part.slot==='chest';
        const dx=jx+12-part.anchor[0]+mirrored*(px+toolOffset+shieldOffset)+step+shift+(held?wrist:0);
        const dy=jy+7-part.anchor[1]+py+forehead+(held?handShift:0)-(lift?breath:0);
        const wide=head?0:width;
        const bitmap=bitmaps[i];
        // Interpolate between cuff and elbow instead of translating the entire
        // arm. The shoulder stays seated while the hand takes the weight.
        if(part.bone==='armR'||part.bone==='armL'){
          const right=part.bone==='armR';
          const [wx,wy]=pose[right?'handR':'handL']||[0,0];
          const reach=profile&&stride?(right?6:-6):0;
          const endX=mirrored*(wx-px)+reach+(right&&!empty?wrist:0);
          const endY=wy-py+(right&&empty?handShift-8:0);
          if(endX||endY){
            const top=right&&!empty?63:54,end=right&&!empty?74:81;
            ctx.drawImage(bitmap,0,0,w,top,dx-wide,dy-extra/2,w+wide*2,top);
            for(let y=top;y<end;y++){
              const a=(y-top)/(end-top),b=(y+1-top)/(end-top);
              // Keep a soft bend at the elbow even when the wrist is at rest.
              const bend=profile?(right&&angled?-2:0):right&&angled?0:mirrored*(right?1:-1);
              const arc=Math.round(Math.sin(a*Math.PI)*bend);
              const from=Math.round(endY*a),to=Math.round(endY*b);
              if(to-from+1>0)ctx.drawImage(bitmap,0,y,w,1,dx-wide+Math.round(a*endX)+arc,dy-extra/2+y+from,w+wide*2,1+to-from);
            }
            ctx.drawImage(bitmap,0,end,w,h-end,dx-wide+endX,dy-extra/2+end+endY,w+wide*2,h-end);
            return;
          }
        }
        if(step){
          // Pivot the stepping leg at the hip, with full stride below the knee.
          for(let y=76;y<110;y++){
            const offset=Math.round((step+px)*(110-y)/34);
            ctx.drawImage(bitmap,0,y,w,1,dx-wide-offset,dy-extra/2+y,w+wide*2,1);
          }
          ctx.drawImage(bitmap,0,110,w,22,dx-wide,dy+110-extra/2,w+wide*2,22+extra);
          ctx.drawImage(bitmap,0,132,w,h-132,dx-wide,dy+132+extra/2,w+wide*2,h-132);
          return;
        }
        // Extend the thigh and shin areas only, keeping facial features and foot anchors intact.
        const start=92,end=132;
        ctx.drawImage(bitmap,0,0,w,start,dx-wide,dy-extra/2,w+wide*2,start);
        ctx.drawImage(bitmap,0,start,w,end-start,dx-wide,dy+start-extra/2,w+wide*2,end-start+extra);
        ctx.drawImage(bitmap,0,end,w,h-end,dx-wide,dy+end+extra/2,w+wide*2,h-end);
      });
      dyePixels(ctx,look);
      poses.set(phase,sprite);
      return sprite;
    };
    if(frames.size>=12)frames.delete(frames.keys().next().value!);
    frames.set(key,compose);
    paint(compose);
  }).catch(()=>{
    if(pending.get(host)!==ticket)return;
    const retry=document.createElement('button');
    retry.className='vm-chip';
    retry.textContent='重新载入角色';
    retry.onclick=()=>renderPortrait(host,look,facingRight,label,view);
    host.replaceChildren(retry);
  });
}
