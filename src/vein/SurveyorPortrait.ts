import atlas from '../assets/images/surveyors.png';
import type { CharacterLook } from './veinMasterPersistence';

// Anchors are in the 1254px atlas, relative to the centre line of each figure.
function draw(ctx: CanvasRenderingContext2D, img: HTMLImageElement, look: CharacterLook) {
  const male = look.gender === 'male';
  const center = male ? 365 : 895, eye = male ? 88 : 120;
  const hand = male ? 180 : 162, grip = male ? 657 : 674;
  const hair = /^#[\da-f]{6}$/i.test(look.hairColor) ? look.hairColor : '#362922';
  const metal = ctx.createLinearGradient(-65,0,65,0);
  ['#322e2b','#958577','#dbc5a1','#5f5145','#29282a'].forEach((c,i)=>metal.addColorStop(i/4,c));
  function shape(path:string, color:string|CanvasGradient, edge='#211b1a', width=3) {
    const p=new Path2D(path);
    ctx.fillStyle=color; ctx.fill(p);
    ctx.strokeStyle=edge; ctx.lineWidth=width; ctx.stroke(p);
  }
  function disc(x:number,y:number,r:number,color:string,edge='#b59c71') {
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=edge;ctx.stroke();
  }
  ctx.translate(360,40);

  // Pose offsets taper at the belt and knees so the hands retain their grip.
  function shift(y:number){
    return look.pose==='guard' ? -48*Math.max(0,1-y/650) : 0;
  }
  if (look.hairStyle==='bob') {
    ctx.save();
    ctx.translate(shift(eye),eye);
    shape('M-62 -30 Q0 -135 62 -30 L93 112 Q0 55 -93 112Z',hair);
    ctx.restore();
  }
  for(let y=0;y<img.height;y++){
    const dy=y-eye;
    const jaw=look.jaw==='wide'?0.18:look.jaw==='narrow'?-0.16:0;
    const scale=1+jaw*Math.max(0,1-Math.abs(dy-54)/55);
    const step=look.pose==='stride'?Math.max(0,(y-690)/550):0;
    for(const side of [-1,1]){
      const start=side<0?-252:0;
      ctx.drawImage(img,center+start,y,252,1,shift(y)+start*scale+side*step*39,y,252*scale,1);
    }
  }
  // Blend local feature adjustments into the surrounding skin.
  const face=ctx.getImageData(220,40,280,230);
  const source=face.data.slice();
  function reshape(cx:number,cy:number,rx:number,ry:number,sx:number,sy:number,tilt=0){
    for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){
      const w=1-(x/rx)**2-(y/ry)**2;
      if(w<=0)continue;
      const i=4*((cy+y)*280+cx+x);
      const j=i+4*(Math.round(x*sx*w)+280*Math.round((y*sy+x*tilt)*w));
      for(let c=0;c<4;c++)face.data[i+c]=source[j+c];
    }
  }
  const fx=140+Math.round(shift(eye));
  for(const side of [-1,1])reshape(fx+side*22,eye,21,14,0,look.eyeShape==='gentle' ? 0.42 :0,look.eyeShape==='sharp' ? 0.36 *side:0);
  for(const side of [-1,1]){
    const tilt = look.browStyle==='determined' ? .42 : look.browStyle==='arch' ? -.35 : 0;
    if(tilt)reshape(fx+side*25,eye-12,24,10,0,0,tilt*side);
  }
  reshape(fx,eye+26,24,18,look.nose==='slim' ? 0.42 :look.nose==='broad'?-.42:0,0);
  reshape(fx,eye+47,33,17,look.mouthStyle==='grin'?-.42:0,look.mouthStyle==='calm' ? 0.5 :0);
  ctx.putImageData(face,220,40);
  ctx.save();
  ctx.globalCompositeOperation='source-atop';
  function tint(y:number,h:number,color:string){
    if(!/^#[\da-f]{6}$/i.test(color))return;
    ctx.fillStyle=color;ctx.globalAlpha=.36;ctx.fillRect(-310,y,620,h);
  }
  if(look.skinTone!=='#f8d9c4' && /^#[\da-f]{6}$/i.test(look.skinTone)){
    ctx.save();
    ctx.translate(shift(eye),eye);
    ctx.beginPath();
    ctx.ellipse(0,18,49,60,0,0,Math.PI*2);
    ctx.clip();
    tint(-45,135,look.skinTone);
    ctx.restore();
  }
  if(/^#[\da-f]{6}$/i.test(look.eyeColor)){
    ctx.globalAlpha=.28;
    ctx.fillStyle=look.eyeColor;
    for(const side of [-1,1]){
      ctx.beginPath();
      const x=shift(eye)+side*22;
      ctx.ellipse(x,eye,3.6,2.6,0,0,Math.PI*2);
      ctx.moveTo(x+1.8,eye);
      ctx.arc(x,eye,1.8,0,Math.PI*2);
      ctx.fill('evenodd');
    }
  }
  tint(eye-126,85,hair);
  if (/^#[\da-f]{6}$/i.test(look.outfitColor)) {
    const dye = ctx.createLinearGradient(0,175,0,520);
    dye.addColorStop(0,look.outfitColor+'00');
    dye.addColorStop(.3,look.outfitColor);
    dye.addColorStop(.8,look.outfitColor);
    dye.addColorStop(1,look.outfitColor+'00');
    ctx.globalAlpha=.36;
    ctx.fillStyle=dye;
    ctx.fillRect(-310,175,620,345);
  }
  tint(look.shoeStyle==='loafer'?1140:1028,220,look.shoeColor);
  if(look.shoeStyle==='loafer')tint(1027,112,'#141822');
  ctx.restore();
  ctx.save();
  ctx.translate(shift(eye),eye);
  if(look.hairStyle==='swept')shape('M-54 -39 Q-20 -111 46 -54 Q20 -27 -51 -9 L-22 -35Z',hair);
  if(look.hairStyle==='longbraid'){
    for(let i=0;i<22;i++)disc(62+i*1.5+4*(i%2),23+i*10,14-i*.32,hair,'#211917');
    disc(96,243,7,'#966537');
  }
  if(look.hat==='band')shape('M-61 -58 Q0 -44 61 -58 L64 -31 Q0 -20 -64 -31Z','#713d32');
  if(look.hat==='helmet'){
    shape('M-71 -31 C-72 -131 72 -131 71 -31 L83 -21 H-83Z',metal);
    shape('M-70 -37 H70 V-27 H-70Z','#332c26');
    disc(0,-50,22,'#34363b');disc(0,-50,14,'#ffe5ab');
  }
  if(look.faceAccessory==='glasses'){
    disc(-23,1,19,'#54798155');disc(23,1,19,'#54798155');
    shape('M-5 0H5','transparent');
  }
  if(look.faceAccessory==='monocle')disc(22,0,20,'#498da999');
  if(look.faceAccessory==='earring')disc(-57,36,9,'#71ccd5');
  ctx.restore();
  if(look.outfitStyle==='warden'){
    for(let i=0;i<3;i++){
      ctx.save();ctx.translate(shift(310)+5,310+i*48);
      shape('M-93 -32 L0 -16 93 -32 83 14 0 34 -83 14Z',metal);ctx.restore();
    }
  }
  if(look.outfitStyle==='scholar'){
    shape('M-98 220 L111 506 88 522 -120 233Z','#594133');
    shape('M35 466 H159 V586 H35Z M35 466 L95 529 159 466','#694b33');
    disc(95,525,9,'#c79251');
  }
  if(look.shoeStyle==='greaves') for(const side of [-1,1]){
    ctx.save();ctx.translate(side*((male?113:91)+(look.pose==='stride'?27:0)),1050);
    shape('M-40 -65 L0 -85 40 -65 30 78 0 92 -30 78Z',metal);ctx.restore();
  }
  if (look.toolStyle === 'pickaxe') {
    // Isolate the gloved forearm at the sleeve fold. Keep the cuff and fist
    // together, rotating them about the elbow before positioning the shaft.
    const elbowX = (male ? 172 : 139) + shift(450);
    const elbowY = 450;
    const sleeve = new Path2D(male
      ? 'M128 464 Q169 388 229 442 L248 730 H148 L143 625 L138 557Z'
      : 'M100 463 Q139 391 196 438 L222 723 H135 L131 625 L119 553Z');
    const arm = document.createElement('canvas');
    arm.width = 270;
    arm.height = 340;
    const layer = arm.getContext('2d')!;
    layer.translate(0,-390);
    layer.clip(sleeve);
    layer.drawImage(ctx.canvas,-360,-40);
    ctx.save();
    ctx.clip(sleeve);
    ctx.beginPath();
    ctx.moveTo(0,elbowY-4);
    ctx.lineTo(elbowX+20,elbowY+14);
    ctx.lineTo(elbowX+41,elbowY-14);
    ctx.lineTo(270,elbowY-14);
    ctx.lineTo(270,730);
    ctx.lineTo(0,730);
    ctx.clip();
    ctx.clearRect(0,390,270,340);
    ctx.restore();

    const guard = look.pose === 'guard';
    const walking = look.pose === 'stride';
    const bend = guard ? 1.78 : walking ? 1.06 : 1.38;
    const reach = walking ? .83 : .9;
    const dx = hand - elbowX, dy = (grip - elbowY)*reach;
    const x = elbowX + dx*Math.cos(bend) - dy*Math.sin(bend);
    const y = elbowY + dx*Math.sin(bend) + dy*Math.cos(bend);
    ctx.save();
    ctx.translate(elbowX,elbowY);
    ctx.rotate(bend);
    ctx.scale(1,reach);
    ctx.shadowColor='#09080699';
    ctx.shadowBlur=8;
    ctx.shadowOffsetY=6;
    ctx.drawImage(arm,-elbowX,390-elbowY);
    ctx.restore();

    // Align the axe with the knuckles. The gap in the shaft exposes the grip.
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(guard ? .74 : walking ? .55 : male ? .61 : .66);
    const top = guard ? -330 : walking ? -465 : -422;
    const wood = ctx.createLinearGradient(-12,0,12,0);
    ['#483226','#b78854','#805030','#38251d'].forEach((c,i)=>wood.addColorStop(i/3,c));
    shape(`M-12 ${top} H12 L10 -23 H-10Z M-10 23 H10 L13 220 H-13Z`,wood);
    for(let i=0;i<7;i++) {
      const band=129+i*12;
      shape(`M-12 ${band} l24 -5 v11 l-24 5Z`,'#573c2d','#2f201b',1);
    }
    shape('M-14 213 H14 V226 H-14Z',metal);
    ctx.translate(0,top);
    const steel = ctx.createLinearGradient(0,-22,0,48);
    ['#534c44','#c6c0ad','#686b6b','#33393e','#94938b'].forEach((c,i)=>steel.addColorStop(i/4,c));
    shape('M-106 46 Q-66 -27 0 -21 Q74 -20 136 43 Q65 9 16 17 H-16 Q-64 13 -106 46Z',steel);
    shape('M-18 -24 H18 L15 28 H-15Z',metal);
    shape('M-15 28 H15 V39 H-15Z','#967449');
    disc(0,0,5,'#332e29');
    ctx.restore();
    return;
  }
  ctx.save();ctx.translate(hand,grip);
  ctx.rotate(look.pose==='guard' ? 0.43 :look.pose==='stride' ? 0.24 :.08);
  if(look.toolStyle==='lantern'){
    shape('M-41 103 Q0 -40 41 103Z','transparent','#b78c52',7);
    ctx.shadowBlur=34;ctx.shadowColor='#ffb040';
    shape('M-42 102 H42 L35 205 H-35Z','#ffdc88','#62432a',7);
    shape('M-50 105 L-20 80 H20 L50 105Z M-44 205 H44 V220 H-44Z',metal);
  }else if(look.toolStyle==='compass'){
    disc(0,65,52,'#352d25');disc(0,65,44,'#173539');
    shape('M0 22 L12 65 0 108 -12 65Z','#d5984a','#f4d596');
  }else{
    shape('M-9 -292 H9 V-26 H-9Z M-9 27 H9 V543 H-9Z','#765039');
    ctx.translate(0,-292);
    shape('M0 -83 L31 -28 0 27 -31 -28Z','#63c7da','#aa885a',8);
  }
  ctx.restore();
}

export function renderPortrait(host: HTMLElement, look: CharacterLook, facingRight: boolean, label: string) {
  const frame = document.createElement('div');
  frame.className = 'vm-portrait';
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  if (!facingRight) canvas.style.transform = 'scaleX(-1)';
  frame.append(canvas);
  host.replaceChildren(frame);
  const img = new Image();
  const paint = () => {
    if (frame.parentNode !== host || !img.naturalWidth) return;
    canvas.width = 720;
    canvas.height = 1320;
    const ctx = canvas.getContext('2d');
    if(ctx) draw(ctx,img,look);
  };
  img.onload = paint;
  canvas.addEventListener('contextrestored', paint);
  img.src = atlas;
}
