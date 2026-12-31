import {drawArm,drawBuckler,drawFingers,drawWeapon,gripFor} from './SurveyorGrip';
import {RANGER_LOOK, SCOUT_LOOK, type CharacterLook} from './veinMasterPersistence';

const textures=import.meta.glob('../assets/pixel/ranger/*.png',{eager:true,query:'?url',import:'default'}) as Record<string,string>;
const loaded=new Map<string,Promise<HTMLImageElement>>();
function fetchLayer(name:string){
  let ready=loaded.get(name);
  if(!ready){
    const image=new Image();
    image.src=textures['../assets/pixel/ranger/'+name+'.png'];
    ready=image.decode().then(()=>image).catch(error=>{loaded.delete(name);throw error});
    loaded.set(name,ready);
  }
  return ready;
}

// Preserve the portrait when only the weapon or accessory changes.
export function rangerLayers(values:Record<string,string>){
  const female=values.gender==='female';
  const preset=female?SCOUT_LOOK:RANGER_LOOK;
  const matches=(keys:string,look:CharacterLook=preset)=>keys.split(' ').every(k=>values[k]===look[k as keyof CharacterLook]);
  if(!matches('build height pose'))return [];
  const layers:string[]=[];
  const armed=values.carry==='hand'&&values.toolStyle!=='none';
  function addWeapon(){
    if(armed&&['sword','staff','pickaxe'].includes(values.toolStyle))layers.push('scout-'+values.toolStyle);
  }
  const head='browStyle mouthStyle eyeColor hairColor skinTone hairStyle fringe face jaw chin cheek forehead ears nose eyeShape eyeSize pupil lip lash mark';
  if(female){
    const face=head.replace('eyeColor hairColor skinTone ','');
    if(values.beard==='none'&&(matches(face)||matches(face,RANGER_LOOK)))layers.push('scout-face');
    if(matches('cape outfitStyle chest waist belt shoulder lower bracer gloves')){
      layers.push('scout-tunic','scout-skirt','scout-cuff','scout-mantle');
      if(matches('knee'))layers.push('scout-knees');
      if(!armed)layers.push('scout-fist');
      addWeapon();
      if(values.offhand==='buckler')layers.push('scout-buckler');
      if(matches('shoeStyle'))layers.push('scout-boots');
    }
    return layers;
  }
  if(matches('cape capeColor outfitStyle outfitColor chest waist belt shoulder')){
    layers.push('cloak','coat');
    if(matches('back'))layers.push('blades');
    if(matches('offhand'))layers.push(armed?'scout-buckler':'shield');
    if(matches('gloves bracer')){
      layers.push('left');
      layers.push('right');
      addWeapon();
    }
    if(matches('lower knee'))layers.push('legs');
    if(matches('shoeStyle shoeColor shin'))layers.push('boots');
  }
  if(matches(head+' beard'))layers.push('head');
  return layers;
}

export function coveredByRanger(names:string[],part:{bone:string;slot:string;id:string}){
  if(part.bone==='head')return (names.includes('head')||names.includes('scout-face'))&&!['hat','earrings','pin','faceAccessory'].includes(part.slot);
  if(part.slot==='back')return names.includes('blades');
  if(part.slot==='offhand')return names.includes('shield')||names.includes('scout-buckler');
  if(part.slot==='toolStyle')return names.includes('scout-'+part.id);
  if(part.slot==='ring')return false;
  if(names.includes('scout-tunic')){
    if(part.slot==='knee')return names.includes('scout-knees');
    if(part.bone.startsWith('foot'))return names.includes('scout-boots')&&part.slot!=='shin';
    return !['necklace','familiar','toolStyle','ring','knee'].includes(part.slot);
  }
  if(part.bone==='chest')return names.includes('coat')&&!['necklace','familiar','toolStyle','lower'].includes(part.slot);
  if(part.bone.startsWith('foot'))return names.includes('boots');
  if(part.bone.startsWith('leg'))return names.includes('legs');
  return (part.bone.startsWith('arm')||part.bone.startsWith('hand'))&&names.includes(part.bone.endsWith('R')?'right':'left');
}

// Work on a private copy once per loadout. Never tint the cached PNG or
// equipment that overlaps the costume. Use the artwork's original luminance.
function scoutDye(name:string,image:HTMLImageElement,values:Record<string,string>){
  if(!['scout-face','scout-tunic','scout-skirt','scout-boots','scout-fist','scout-cuff','scout-mantle'].includes(name))return image;
  const colors=new Map<string,number[]>();
  for(const key of ['hairColor','capeColor','outfitColor','shoeColor','eyeColor','skinTone'] as const){
    const hex=values[key];
    if(hex!==SCOUT_LOOK[key]&&/^#[0-9a-f]{6}$/i.test(hex)){
      colors.set(key,[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
    }
  }
  if(!colors.size)return image;
  const sprite=document.createElement('canvas');
  sprite.width=image.width;sprite.height=image.height;
  const ctx=sprite.getContext('2d')!;
  ctx.drawImage(image,0,0);
  const frame=ctx.getImageData(0,0,sprite.width,sprite.height),d=frame.data;
  for(let i=0;i<d.length;i+=4){
    if(!d[i+3])continue;
    const x=i/4%sprite.width,y=Math.floor(i/4/sprite.width);
    const r=d[i],g=d[i+1],b=d[i+2],light=(r*3+g*6+b)/10;
    if(light<16||light>235)continue;
    let key='',mid=72;
    if(name==='scout-mantle'||(name==='scout-tunic'&&r>g*1.35&&b>g&&y<300)){
      key='capeColor';mid=66;
    }else if(name==='scout-face'&&y>=84&&y<=99&&(Math.abs(x-208)<8||Math.abs(x-245)<8)){
      key='eyeColor';mid=68;
    }else if(r>172&&g>86&&r-b>36&&(
      (name==='scout-face'&&x>=195&&x<279&&y>57)||
      (name==='scout-tunic'&&(y<158||y>255))||name==='scout-fist'||name==='scout-cuff')){
      key='skinTone';mid=209;
    }else if(name==='scout-face'&&r>b&&r<202&&g>=b){
      key='hairColor';mid=82;
    }else if((name==='scout-tunic'||name==='scout-skirt')&&y<325&&b>r&&b>g){
      key='outfitColor';mid=65;
    }else if(name==='scout-boots'&&r>b){
      key='shoeColor';mid=75;
    }
    const target=colors.get(key);
    if(!target)continue;
    for(let j=0;j<3;j++)d[i+j]=target[j]*Math.min(1,light/mid)+Math.max(0,light-mid)*.94;
  }
  ctx.putImageData(frame,0,0);
  return sprite;
}

export async function loadRanger(names:string[],values:Record<string,string>){
  const images=await Promise.all(names.map(async name=>scoutDye(name,await fetchLayer(name),values)));
  const male=names.includes('right');
  const held=values.toolStyle!=='none'&&values.carry==='hand'&&(male||names.includes('scout-tunic'));
  const grip=gripFor(values.toolStyle);
  const weapon=images[names.indexOf('scout-'+values.toolStyle)];
  const shield=images[names.indexOf('scout-buckler')];
  return (base:HTMLCanvasElement,behind:HTMLCanvasElement,inhale:boolean)=>{

    const frame=document.createElement('canvas');
    frame.width=448;frame.height=640;
    const ctx=frame.getContext('2d')!;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(behind,0,0,448,640);
    const draw=(name:string)=>{
      const i=names.indexOf(name);
      if(i<0)return;
      if(held&&name==='right'){
        ctx.drawImage(images[i],0,0,448,294,0,0,448,294);
        return;
      }
      if(held&&name==='scout-tunic'){
        ctx.drawImage(images[i],0,0,448,276,0,0,448,276);
        ctx.drawImage(images[i],0,276,299,364,0,276,299,364);
        ctx.drawImage(images[i],329,276,119,364,329,276,119,364);
        return;
      }
      ctx.drawImage(images[i],0,inhale&&(name==='head'||name==='scout-face')?-1:0);
    };
    // Reconstruct fabric hidden by the folded arm or by the shield in the
    // supplied pose before compositing an alternate sleeve or weapon.
    if(names.includes('coat')){
      ctx.fillStyle='#282832';
      if(!names.includes('right')){
        ctx.beginPath();ctx.moveTo(273,238);ctx.lineTo(323,246);ctx.lineTo(335,401);
        ctx.lineTo(279,375);ctx.closePath();ctx.fill();
      }
      if(!names.includes('left'))ctx.fillRect(150,245,38,100);
      if(!names.includes('legs'))ctx.fillRect(173,346,110,88);
    }
    for(const name of ['cloak','blades','shield','boots','legs','coat','left','right'])draw(name);

    if(held){
      // Continue the shaded vertical folds under the lifted elbow.
      for(let y=male?294:276;y<=(male?387:379);y+=4){
        const t=Math.floor((y-276)/24);
        const start=male?278:299;
        ctx.fillStyle=male?'#26262b':'#371825';
        ctx.fillRect(start,y,333-start,4);
        ctx.fillStyle=male?'#303036':'#471d2b';
        ctx.fillRect(start+4+t,y,male?32:17,4);
        ctx.fillStyle=male?'#353638':'#582030';
        ctx.fillRect(315+2*t,y,11,4);
        ctx.fillStyle=male?'#1e2029':'#2d1423';
        ctx.fillRect(start+1,y,4+t,4);
      }
    }
    draw('head');
    for(const name of ['scout-mantle','scout-boots','scout-skirt','scout-knees','scout-tunic','scout-cuff','scout-face'])draw(name);
    if(held)drawArm(ctx,grip,male,values.skinTone);
    ctx.drawImage(base,0,0,448,640);
    if(held){
      if(weapon)drawWeapon(ctx,weapon,grip);
      drawFingers(ctx,grip,values.skinTone,values.ring);
    }else draw('scout-fist');
    if(shield)drawBuckler(ctx,shield);
    return frame;
  };
}
