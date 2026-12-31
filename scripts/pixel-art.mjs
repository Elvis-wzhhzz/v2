// Original pixel art source. Rebuild with Node 22: node scripts/pixel-art.mjs
// Art is drawn in bind-pose coordinates, padded to a shared frame and registered to joints.
import {writeFileSync} from 'node:fs';
import {crc32,deflateSync} from 'node:zlib';
const root = new URL('../src/assets/pixel/',import.meta.url);
const W=112,H=160;
const palette = s=>s.split(' ').map(x=>parseInt(x,16));
const ink=0x211826, ivory=0xfff5cd;
const steel=palette('273048 374965 527099 799dc0 a8cbe0 e3f7fc'),
 brass=palette('522e25 89512a bc7934 e9ac49 ffdb79 fff0b6'),
 leather=palette('311c25 48272a 663830 945139 bf7852 e3a373'),
 shade=palette('1f1a29 2a2436 38344a 514558 69596a 9c7982'),
 jade=palette('10232a 174039 25604a 388358 68a954 a9d46f'),
 ruby=palette('481b2b 762535 b63838 e85b49 ff9570 ffdfb0'),
 blue=palette('142451 183d7a 176abb 279fe6 68dffd dbfbfa'),
 hair=palette('381822 602024 8a3228 b64c2a da733f f4af68'),
 skin=palette('75383a a55545 d17a58 e69e74 f8bf90 ffdeb0'),
 cloth=palette('202339 264059 355e7a 477ea0 6ea5bc a2d2de'),
 boot=palette('2e1e29 44282b 603532 844934 ad6a45 cf9364'),
 iris=palette('123048 205270 389bcc 77e8ed aaf8fe edffff');
const dyes={hairColor:hair,skinTone:skin,outfitColor:cloth,shoeColor:boot,eyeColor:iris,capeColor:jade};
const pixels=new Int32Array(W*H);
const dot=(x,y,c)=>{pixels[(Math.round(y)+oy)*W+Math.round(x)+ox]=c};
function line(c,...pts){
 for(let i=2;i<pts.length;i+=2){
  const [x,y,u,v]=pts.slice(i-2,i+2),n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
  for(let t=0;t<=n;t++)dot(x+(u-x)*t/n,y+(v-y)*t/n,c);
 }
}
function box(c,x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)dot(i,j,c)}
// Scanline fill with stepped directional highlights and a one-pixel contour.
function poly(c,...p){
 const ys=p.filter((_,i)=>i%2),lo=Math.min(...ys),hi=Math.max(...ys);
 for(let y=lo;y<=hi;y++){
  const xs=[];
  for(let i=0;i<p.length;i+=2){
   const j=(i+2)%p.length,a=p[i+1],b=p[j+1];
   if((a>y)!==(b>y))xs.push(Math.round(p[i]+(y-a)*(p[j]-p[i])/(b-a)));
  }
  xs.sort((a,b)=>a-b);
  for(let i=0;i<xs.length;i+=2)for(let x=xs[i];x<=xs[i+1];x++){
   const f=(x-xs[i])/Math.max(1,xs[i+1]-xs[i]);
   const s=(f<.13?2:f<.33?4:f<.58?3:f<.78?2:1)+(y===lo+1?1:y>=hi-2?-1:0);
   dot(x,y,Array.isArray(c)?c[s]:c);
  }
 }
 line(Array.isArray(c)?ink:c,...p,p[0],p[1]);
}
function oval(c,x,y,a,b){
 for(let j=-b;j<=b;j++){
  const r=Math.round(a*Math.sqrt(1-j*j/(b*b)));
  for(let i=-r;i<=r;i++){
   const d=Math.hypot(i/a,j/b);
   const k= Math.max(0,Math.min(5,Math.round(3.6-1.4*i/a-1.5*j/b-1.6*d*d)));
   dot(x+i,y+j,Array.isArray(c)?(Math.abs(i)===r||Math.abs(j)===b?ink:c[k]):c);
  }
 }
}
function png(path,x,y,w,h){
 const uint=v=>{const b=Buffer.alloc(4);b.writeUInt32BE(v);return b};
 const chunk=(key,b)=>{const data=Buffer.concat([Buffer.from(key),b]);return Buffer.concat([uint(b.length),data,uint(crc32(data))])};
 const raw=Buffer.alloc((w*4+1)*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const c=pixels[(y+j)*W+x+i];
  if(c)raw.writeUInt32BE(c*256+255,j*(4*w+1)+1+4*i);
 }
 writeFileSync(new URL(path+'.png',root),Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',Buffer.concat([uint(w),uint(h),Buffer.from([8,6,0,0,0])])),
  chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}

import {drawDolls} from './dolls.mjs';
let ox=12,oy=7;
drawDolls({root,W,H,ink,ivory,steel,brass,leather,shade,jade,ruby,blue,hair,skin,cloth,boot,iris,dyes,pixels,dot,line,box,poly,oval,png});
ox=oy=0;
// Inventory and HUD share the character's metal, enamel and leather ramps.
function icon(id,draw){
 pixels.fill(0);draw();png('icons/'+id,0,0,24,24);
}
function jewel(c){
 poly(c,1,9,6,3,17,3,22,9,12,21);
 poly(c[4],2,9,7,4,10,4,7,9);
 poly(c[1],15,10,21,10,12,20);
 line(c[5],3,9,20,9);line(c[5],7,10,11,18);line(c[3],13,4,16,8);
 dot(7,6,ivory);
}
function coin(){
 oval(brass,12,12,10,10);oval(brass[1],12,12,7,7);oval(brass[3],12,11,6,6);
 line(brass[5],5,8,8,5,13,4);poly(brass[1],12,6,15,11,12,16,9,11);line(ivory,11,9,10,11,12,14);
}
function pick(){
 poly(leather,1,19,14,6,17,9,4,22);
 line(brass[3],3,19,14,8);
 poly(steel,3,4,9,2,15,4,20,9,22,15,21,20,17,13,10,7);
 line(steel[5],6,4,10,3,15,5,19,9);poly(brass,11,8,15,4,19,8,15,12);dot(15,7,ivory);
}
function shield(){
 poly(steel,2,5,12,1,21,5,20,14,17,18,12,22,6,18,3,14);
 poly(blue,5,7,12,4,18,7,17,14,12,19,6,14);
 line(steel[5],4,5,11,2);line(brass[4],12,5,12,17);line(brass[4],7,9,16,9);
}
function helmet(){
 poly(steel,2,14,3,9,7,4,12,2,18,4,21,10,22,16,19,21,15,18,16,14,8,14,9,18,5,21);
 line(steel[5],5,9,7,6,11,4);line(ink,3,13,20,13);line(brass[4],3,12,20,12);
 oval(brass,12,10,4,4);oval(blue,12,10,3,3);box(ivory,11,8,2,2);
}
function flask(){
 poly(steel,8,3,15,3,15,9,20,14,20,19,16,22,7,22,3,19,3,14,8,9);
 poly(jade,5,14,18,14,18,18,15,20,8,20,5,18);line(ivory,6,14,9,11);
 box(ink,7,2,10,5);box(brass[3],8,3,8,3);box(white,7,15,2,3);
}
const white=0xffffff;
icon('pickaxe',pick);icon('gold',coin);icon('helmet',helmet);icon('shield',shield);icon('potion',flask);
icon('gem',()=>jewel(blue));icon('amber',()=>jewel(brass));icon('ore',()=>jewel(steel));
icon('revival',()=>{jewel(ruby);box(white,11,6,2,9);box(white,8,9,8,2)});
icon('belt',()=>{
 poly(leather,1,6,8,9,16,9,22,6,22,15,15,18,7,18,1,15);
 line(leather[5],2,8,7,10);box(ink,7,7,11,12);box(brass[4],8,8,9,10);box(leather[1],10,10,5,6);box(brass[3],13,12,4,2);
});
icon('boots',()=>{
 for(const x of [0,7]){
  const y=x?3:0;
  poly(leather,3+x,2+y,12+x,2+y,11+x,12+y,16+x,15+y,16+x,19+y,2+x,19+y);
  line(brass[4],4+x,5+y,11+x,5+y);line(brass[3],5+x,9+y,9+x,9+y);
  line(steel[4],10+x,15+y,14+x,16+y);line(ink,3+x,18+y,15+x,18+y);
 }
});
icon('gloves',()=>{
 poly(leather,6,12,6,4,9,4,10,2,13,2,14,4,17,4,18,6,21,6,20,15,16,20,8,20,2,12,3,9);
 for(let x=9;x<20;x+=4)line(ink,x,4,x,10);
 poly(steel,6,15,19,15,18,21,7,21);line(brass[4],8,17,17,17);
});
icon('ring',()=>{
 oval(brass,12,14,9,8);oval(0,12,14,5,5);oval(brass,12,6,6,5);oval(ruby,12,6,4,4);dot(11,4,white);
});
icon('amulet',()=>{
 line(brass[3],2,2,12,14,21,2);line(brass[5],3,2,12,13,20,2);
 poly(brass,5,14,12,7,19,14,12,22);oval(jade,12,14,4,5);dot(11,12,white);
});
icon('bag',()=>{
 oval(leather,12,7,6,5);poly(leather,3,8,6,5,18,5,21,8,21,20,17,22,6,22,3,20);
 poly(leather,3,10,20,10,13,15,10,15);box(brass[4],10,12,4,4);line(leather[5],6,7,17,7);
});
icon('medkit',()=>{
 box(ink,7,3,10,9);box(steel[4],8,4,8,6);box(ink,10,5,4,3);poly(ruby,2,8,21,8,21,20,2,20);
 box(white,10,10,4,9);box(white,7,13,10,3);
});
icon('map',()=>{
 poly(brass,2,5,8,2,15,5,21,2,21,18,15,21,8,18,2,21);
 line(brass[1],8,3,8,17);line(brass[1],15,6,15,20);
 line(ruby[1],5,16,9,11,13,13,17,8);line(ruby[3],15,6,19,10);line(ruby[3],19,6,15,10);
});
icon('book',()=>{
 poly(leather,3,5,16,1,20,4,20,19,6,22,3,19);line(brass[4],6,6,18,3);line(ivory,5,19,17,16,18,17,6,20);
 line(brass[3],7,7,7,17);oval(brass,13,11,3,3);dot(13,11,blue[4]);
});
icon('shop',()=>{
 poly(leather,4,8,20,8,20,21,4,21);box(ink,7,11,9,9);box(brass[3],6,17,12,3);
 poly(ruby,1,10,5,3,19,3,22,10);
 for(let i=0;i<5;i++){const x=4+i*4;oval(i%2?brass:ruby,x,10,2,2);if(i%2)box(ivory,x-1,4,3,6)}
});
icon('market',()=>{
 poly(brass,1,8,5,3,19,3,22,8,22,19,2,19);box(leather[2],4,11,16,7);line(ink,2,10,21,10);box(brass[4],10,9,4,5);
 line(brass[5],5,5,18,5);line(brass[3],6,10,6,18);line(brass[3],18,10,18,18);
});
icon('crew',()=>{
 for(const [x,y,c] of [[6,8,steel],[18,8,jade],[12,10,brass]]){
  oval(c,x,y+7,5,4);oval(skin,x,y,4,5);oval(c,x,y-2,5,3);dot(x,y-2,white);dot(x+1,y+1,ink);
 }
});
icon('down',()=>{
 poly(steel,8,2,16,2,16,11,22,11,12,22,2,11,8,11);
 line(steel[5],9,4,9,12,5,12,12,19);box(brass[4],10,5,4,9);
});
icon('wild',()=>{
 poly(jade,1,19,8,6,13,12,17,3,23,19);
 line(ivory,5,12,8,7,11,11);line(ivory,14,10,17,5,19,10);
});
icon('tower',()=>{
 poly(steel,4,2,8,2,8,5,10,5,10,2,14,2,14,5,16,5,16,2,20,2,20,8,18,10,20,21,4,21,6,10,4,8);
 box(ink,10,14,4,7);box(brass[4],11,9,2,3);line(steel[5],6,7,18,7);
});
icon('spark',()=>{
 poly(brass,12,1,15,9,22,12,15,15,12,22,9,15,1,12,9,9);box(ivory,10,10,4,4);
});
icon('luck',()=>{
 line(jade[4],11,12,18,21);
 for(const [x,y] of [[7,7],[15,7],[7,15],[15,15]])oval(jade,x,y,5,5);
 box(brass[4],10,10,3,3);
});
icon('prestige',()=>{
 poly(brass,3,3,21,3,19,10,13,15,14,18,19,19,19,21,5,21,5,19,10,18,11,15,5,10);
 line(ivory,5,5,19,5);oval(ruby,12,9,2,3);
});
icon('bet',()=>{
 poly(steel,2,6,14,2,21,6,21,17,10,22,2,17);line(ink,2,6,10,10,21,6);line(ink,10,10,10,21);
 for(const [x,y] of [[5,9],[7,14],[12,12],[17,14],[10,5]])box(ivory,x,y,2,2);
});
icon('income',()=>{
 for(let i=0;i<3;i++){box(brass[2],2+i*7,16-i*4,5,6+i*4);box(brass[4],2+i*7,16-i*4,2,5+i*4)}
 line(jade[5],2,11,9,6,12,8,19,1,15,1);line(jade[4],19,1,19,5);
});
icon('sword',()=>{
 poly(steel,6,14,17,3,22,1,20,7,10,18);
 line(ivory,8,14,20,3);poly(leather,2,19,8,13,11,16,5,22);
 line(brass[4],3,10,13,20);line(brass[3],4,10,14,20);box(brass[4],2,19,3,3);
});
icon('crest',()=>{
 poly(brass,2,4,12,1,21,4,21,14,12,22,2,14);
 poly(jade,4,6,12,3,19,6,19,13,12,19,4,13);
 line(brass[3],7,15,15,7);line(ivory,8,15,16,7);line(steel[5],8,6,14,7,17,11,17,14);
});
icon('hero',()=>{
 poly(jade,1,21,3,15,11,12,20,15,23,21);
 oval(skin,12,10,7,8);poly(hair,3,11,4,5,8,2,14,1,20,5,21,13,17,10,14,6,9,9,6,9,5,14);
 box(ink,8,10,2,3);box(ink,14,10,2,3);line(leather[0],11,15,13,15);line(jade[5],5,17,11,20,17,17);
});
icon('bell',()=>{
 oval(brass,12,5,3,4);oval(brass,12,19,3,3);
 poly(brass,2,19,5,14,6,8,10,5,14,5,18,8,19,15,22,19);
 line(ivory,8,9,7,14);line(brass[4],5,17,18,17);
});
icon('key',()=>{
 oval(brass,7,9,6,6);oval(0,7,9,3,3);
 poly(brass,10,12,12,9,22,17,19,21,17,20,17,17,14,18,14,15);
});
icon('climb',()=>{
 for(const x of [5,16]){box(leather[1],x,2,4,20);box(brass[3],x+1,2,2,19)}
 for(let y=4;y<=19;y+=5){box(brass[2],7,y,11,3);box(brass[4],7,y,11,1)}
});
icon('brokenKey',()=>{
 oval(steel,6,9,5,5);oval(0,6,9,2,2);
 poly(steel,9,12,11,9,14,12,12,15);poly(steel,15,17,17,14,22,18,19,22);
});
icon('stride',()=>{
 poly(blue,1,16,9,8,12,11,16,7,13,4,22,3,21,12,19,10,12,17,9,14,3,20);
 line(steel[5],3,16,9,10,12,13,18,7);
});
icon('forge',()=>{
 poly(steel,1,6,22,6,22,11,16,12,14,16,18,20,6,20,9,16,8,13,4,11);
 line(steel[5],3,7,20,7);line(brass[3],10,12,14,12);
 line(brass[4],8,3,12,5);line(brass[4],14,4,16,1);
});

import {drawItems} from './item-art.mjs';
drawItems({dot,line,box,poly,oval,palette,ink,ivory,steel,brass,leather,jade,ruby,blue,shade,
  save(id,draw){pixels.fill(0);draw();png('items/'+id,0,0,24,24);}
});
