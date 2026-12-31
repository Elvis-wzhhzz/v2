// Original pixel art source. Rebuild with Node 22: node scripts/pixel-art.mjs
// Art is drawn in bind-pose coordinates, cropped to alpha and registered to joints.
import {writeFileSync} from 'node:fs';
import {crc32,deflateSync} from 'node:zlib';
const root = new URL('../src/assets/pixel/',import.meta.url);
const W=88,H=124;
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
const dot=(x,y,c)=>{pixels[Math.round(y)*W+Math.round(x)]=c};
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
const joints={root:[44,65],chest:[44,39],head:[44,21],armL:[31,39],armR:[57,39],handL:[23,63],handR:[65,61],legL:[36,69],legR:[52,69],footL:[34,94],footR:[55,94]};
const poses={
 stand:{head:[1,0],armL:[-1,1],handL:[-1,1],legR:[1,0],footR:[2,0]},
 stride:{head:[2,0],chest:[1,0],armL:[2,0],handL:[4,-2],armR:[-1,0],handR:[-2,3],legL:[2,-1],footL:[4,-3],legR:[3,0],footR:[6,0]},
 guard:{head:[-2,2],chest:[-1,2],armL:[-2,1],armR:[1,1],handL:[-2,-4],handR:[2,-5],legL:[-2,0],footL:[-4,0],legR:[2,0],footR:[4,0]}
};
const parts=[];
function part(id,bone,z,match,paint){
 pixels.fill(0);paint();
 let x=W,y=H,u=0,v=0;
 pixels.forEach((c,i)=>{if(c){const a=i%W,b=Math.floor(i/W);x=Math.min(a,x);y=Math.min(b,y);u=Math.max(a,u);v=Math.max(b,v)}});
 if(x>u||y>v)throw Error(id);
 png('parts/'+id,x,y,u-x+1,v-y+1);
 parts.push({id,bone,z,anchor:[joints[bone][0]-x,joints[bone][1]-y],match});
}
part('mantle','chest',0,{cape:'long'},()=>{
 poly(jade,31,34,56,33,63,51,65,73,71,99,64,102,54,101,43,99,34,102,18,100,22,86,24,58);
 poly(jade[0],34,43,53,43,61,99,41,97,30,100);
 poly(jade[1],32,36,37,53,28,98,21,98);
 line(jade[4],29,50,25,78,21,96);line(jade[3],58,43,63,77,68,97);
 line(brass[3],19,98,33,100,43,97,64,100,70,97);
 line(brass[2],19,99,34,101,44,98,64,101,69,99);
});
for(const side of ['L','R']){
 const left=side==='L',d=left?-1:1;
 const body=(fn)=> (...pts)=>fn(...pts.map((n,i)=>i%2?n:44+d*(n-44)));
 const P=(c,...p)=>body(poly.bind(null,c))(...p),L=(c,...p)=>body(line.bind(null,c))(...p);
 part('leg'+side,'leg'+side,5,{},()=>{
  P(shade,45,62,57,63,59,77,58,92,57,103,49,103,50,91,47,81);
  L(shade[4],49,75,55,78,51,78,56,81);
  P(leather,48,77,58,74,59,78,49,81);L(brass[3],55,77,57,76);
  oval(steel,44+d*10,85,5,6);L(steel[5],51,84,53,81,55,81);
 });
 for(const kind of ['boots','loafer','greaves'])part(kind+side,'foot'+side,7,{shoeStyle:kind},()=>{
  const mat=kind==='greaves'?steel:boot, top=kind==='loafer'?99:90;
  P(mat,49,top,59,top-1,58,104,61,108,65,109,66,113,64,114,50,114,49,110,50,103);
  P(kind==='greaves'?brass:leather,48,top,59,top-2,60,top+2,49,top+4);
  L(brass[4],55,top,57,top,57,top+2,55,top+2,55,top);
  L(ink,50,112,56,112,60,113,65,112);
  L(mat[5],56,108,60,109,62,109);L(mat[1],51,105,58,103);
  L(leather[4],52,104,57,102);
 });
 part('arm'+side,'arm'+side,13,{},()=>{
  P(cloth,53,37,61,36,63,44,64,50,68,60,61,64,57,54,54,48);
  P(steel,52,36,56,34,61,36,65,42,63,45,54,43);
  L(steel[5],54,37,56,35,60,37);L(brass[4],54,41,62,42);
  P(steel,55,43,63,44,64,47,56,46);
  P(leather,57,51,64,48,68,58,61,62);
  L(brass[3],59,52,64,50);L(leather[4],60,54,62,59);
  P(steel,60,58,67,55,69,61,61,64);
 });
 part('glove'+side,'hand'+side,36,{},()=>{
  P(leather,61,58,68,56,70,61,69,65,64,67,61,65);
  L(leather[5],63,60,67,59);L(leather[0],64,62,69,61);L(leather[0],64,64,68,63);
  L(leather[4],62,61,62,64,64,65);
 });
}
for(const gender of ['male','female']){
 const m=gender==='male',s=m?2:0;
 part(gender,'chest',10,{gender},()=>{
  poly(cloth,31-s,35,40,30,48,30,57+s,35,54+s,57,57,71,32,71,35-s,55);
  });
 part(gender+'-neck','chest',12,{gender},()=>{
  const edge=m?1:0;
  poly(skin,40-edge,23,48+edge,23,48+edge,31,52,34,45,38,36,34,40-edge,31);
  poly(skin[1],41-edge,25,48+edge,24,47+edge,29,42,32);
  line(skin[4],41-edge,30,40-edge,33,43,35);
  line(skin[2],47+edge,31,46,34);
 });
 for(const outfitStyle of ['adventurer','warden','scholar'])part(gender+'-'+outfitStyle,'chest',15,{gender,outfitStyle},()=>{
  const heavy=outfitStyle==='warden', scholar=outfitStyle==='scholar';
  poly(leather,34-s,55,54+s,55,60,75,47,77,44,70,41,77,28,74);
  line(leather[5],31,72,40,74,44,65,48,74,57,73);
  poly(heavy?steel:cloth,32-s,36,44,38,56+s,35,57+s,44,54+s,53,50,57,38,57,33-s,49,31-s,44);
  line(heavy?steel[5]:cloth[5],34-s,40,33-s,44,36,47,41,48);
  line(ink,33-s,47,38,50,44,51,51,50,55+s,47);
  line(brass[3],34-s,49,40,52,49,52,54+s,49);
  if(heavy)for(const y of [51,55])poly(steel,34-s,y,44,y+2,54+s,y,54+s,y+3,44,y+6,34-s,y+3);
  poly(leather,52,34,56,36,51,44,34-s,58,32-s,54,46,42);
  line(leather[5],52,36,47,43,34,54);
  line(brass[4],46,43,49,46,46,49,43,46,46,43);
  poly(leather,32-s,57,55+s,56,56+s,61,34-s,63,31-s,61);
  line(leather[4],33-s,58,54+s,57);box(ink,40,56,8,7);box(brass[4],41,57,6,5);box(leather[1],42,58,4,3);dot(45,59,ivory);
  poly(leather,30-s,59,38,60,37,68,29-s,67);line(ink,30,62,34,64,37,63);dot(34,64,brass[4]);
  if(scholar){poly(leather,46,57,58,55,61,69,48,71);line(ink,47,61,54,64,59,60);box(brass[4],53,63,2,2)}
  else {box(ink,50,59,4,6);oval(blue,52,66,4,4);box(brass[3],50,61,4,2);dot(51,65,ivory)}
  poly(jade,34,30,40,33,45,35,50,33,53,30,59,36,51,39,44,41,36,38,29,36);
  line(jade[4],33,33,41,35,45,37,53,33);line(brass[4],31,35,39,38,44,40,52,37);
  oval(brass,53,36,2,2);dot(53,36,blue[4]);
 });
}
for(const gender of ['male','female'])for(const jaw of ['oval','wide','narrow'])part(gender+'-face-'+jaw,'head',17,{jaw,gender},()=>{
 const j=jaw==='wide'?2:jaw==='narrow'?-1:0;
 oval(skin,34,23,2,3);oval(skin,54,23,2,3);
 poly(skin,34,13,43,9,54,14,53,23,51+j,28,46+j,32,42-j,32,37-j,28,35,23);
 poly(skin[4],36,17,44,13,51,17,51,24,48,28,45,30,42,30,37,25);
 line(skin[5],40,18,43,16,47,16);if(gender==='male'){
  poly(skin[2],36,24,39,26,42,30,47,30,51,26,52,24,51+j,29,48,32,40,32,37-j,29);
  line(skin[0],36,24,37-j,29,40,32,48,32,51+j,29,52,24);
  for(const [x,y] of [[38,27],[40,29],[42,31],[45,31],[48,30],[50,28]])dot(x,y,skin[1]);
 }else{
  line(skin[2],37,25,39,25);line(skin[2],49,25,51,25);
 }
});
for(const eyeShape of ['round','gentle','sharp'])part('eyes-'+eyeShape,'head',19,{eyeShape},()=>{
 for(const d of [-1,1]){
  const x=44+d*5;
  box(ivory,x-2,21,5,3);box(ink,x-1,21,3,3);box(iris[2],x-1,22,2,2);
  dot(x,22,iris[0]);dot(x-1,21,0xffffff);
  line(ink,x-2*d,20,x+2*d,20,x+3*d,eyeShape==='sharp'?19:21);
  dot(x-1,21,0xffffff);
  dot(x+2*d,23,skin[3]);
  if(eyeShape==='gentle')line(skin[3],x-2,23,x+2,23);
  if(eyeShape==='sharp')line(ink,x-2*d,21,x,20,x+3*d,19);
 }
});
part('beard','head',21,{beard:'trim'},()=>{
 poly(hair,35,23,39,26,41,29,47,29,51,26,53,23,52,29,48,34,41,34,36,29);
 line(hair[1],40,28,43,27,46,27,49,28);line(hair[4],40,30,42,32);
});
for(const browStyle of ['soft','arch','determined'])part('brow-'+browStyle,'head',20,{browStyle},()=>{
 for(const d of [-1,1])line(hair[0],44+d*2,browStyle==='determined'?19:18,44+d*6,browStyle==='arch'?16:17,44+d*8,18);
});
for(const nose of ['natural','slim','broad'])part('nose-'+nose,'head',20,{nose},()=>{
 line(skin[2],45,23,45,25,44,26);dot(44,24,skin[5]);
 if(nose==='broad')line(skin[1],43,25,46,25);
 if(nose==='slim')line(skin[4],45,23,45,24);
});
for(const mouthStyle of ['smile','calm','grin'])part('lips-'+mouthStyle,'head',20,{mouthStyle},()=>{
 line(skin[0],42,28,46,28);dot(44,29,skin[5]);
 if(mouthStyle!=='calm')dot(47,27,skin[0]);
 if(mouthStyle==='grin'){line(ivory,43,28,46,28);line(skin[0],43,29,46,29)}
});
for(const hairStyle of ['spiky','swept','bob','longbraid']){
 part('back-'+hairStyle,'head',2,{hairStyle},()=>{
  poly(hair,31,18,36,8,49,6,56,15,57,27,53,32,50,29,39,33,34,28,30,30);
  if(hairStyle==='bob')poly(hair,32,17,55,15,59,33,54,37,49,33,34,36,28,34,30,29);
  if(hairStyle==='longbraid'){
   poly(hair,38,10,34,5,29,6,25,11,25,19,21,25,27,24,31,20,34,14);
   for(let i=0;i<9;i++)oval(hair,27-i%2*2,21+i*3,4-i/5|0,4);
   box(brass[3],25,46,5,2);poly(hair,26,48,29,48,31,54,24,55);
  }
 });
 part('fringe-'+hairStyle,'head',23,{hairStyle},()=>{
  const short=hairStyle==='spiky';
  poly(hair,31,21,32,15,29,16,33,11,36,9,35,6,41,7,45,4,48,7,53,8,57,14,56,18,58,22,54,21,53,27,51,20,50,16,45,13,39,17,36,18,35,26);
  poly(hair[2],32,16,34,11,39,8,48,8,44,12,36,16);
  line(hair[4],33,13,38,9,44,8,40,10,37,13);
  line(hair[5],36,11,38,10);line(hair[1],34,16,41,12,44,9);
  line(hair[4],48,8,52,10,55,15);line(hair[0],46,11,50,15,54,17);
  line(hair[3],48,11,52,14,54,19);line(hair[5],50,12,52,13);
  if(hairStyle==='longbraid'){
   line(hair[4],34,9,37,6,40,6);line(hair[0],40,14,44,10,48,9);
  }
  if(short){poly(hair,33,13,34,7,38,10,43,6,42,13,39,16,40,12,36,15);line(hair[4],36,12,39,10)}
  else {poly(hair,46,8,46,12,42,16,38,19,39,15);line(hair[4],44,11,41,15)}
  if(hairStyle==='swept'){poly(hair,39,10,47,9,51,13,54,22,48,17,44,14);line(hair[4],43,11,49,14,51,17)}
 });
}
part('helmet','head',25,{hat:'helmet'},()=>{
 poly(steel,30,16,32,9,37,5,47,4,54,7,58,15,57,17,46,14,35,16);
 line(brass[3],31,14,44,12,57,15);oval(brass,44,11,4,4);oval(blue,44,11,3,3);box(ivory,43,9,2,2);
});
part('band','head',25,{hat:'band'},()=>{poly(ruby,32,12,44,10,56,12,56,15,44,14,32,16);line(ruby[4],34,13,45,11);dot(52,13,ivory)});
for(const faceAccessory of ['earring','glasses','monocle'])part(faceAccessory,'head',26,{faceAccessory},()=>{
 if(faceAccessory==='earring'){oval(brass,34,26,2,2);box(blue[4],34,27,1,3);return}
 for(const x of faceAccessory==='glasses'?[39,49]:[49]){
  line(brass[2],x-4,20,x-2,18,x+2,18,x+4,20,x+4,23,x+2,25,x-2,25,x-4,23,x-4,20);dot(x-3,20,ivory);
 }
 if(faceAccessory==='glasses')line(ink,43,21,45,21);
 else line(brass[3],53,22,54,30,56,33);
});
part('pickaxe','handR',30,{toolStyle:'pickaxe'},()=>{
 poly(leather,59,78,63,58,68,36,71,36,66,61,62,79);
 line(brass[3],62,62,68,40);
 poly(steel,52,44,57,38,64,35,71,35,79,39,83,45,74,41,67,40,59,41);
 line(steel[5],56,40,64,36,71,36,77,39);box(ink,66,34,6,8);box(brass[2],67,35,4,6);box(brass[4],67,35,2,4);
 line(brass[4],60,76,62,77);
});
part('sword','handR',30,{toolStyle:'sword'},()=>{
 poly(steel,63,68,69,68,70,102,67,111,64,102);
 line(steel[5],65,70,66,102,67,107);line(steel[1],68,70,68,100);
 box(ink,63,52,5,17);box(leather[3],64,53,3,14);oval(brass,65,52,3,3);
 poly(brass,55,66,62,67,72,67,77,65,76,69,66,71,56,69);oval(blue,66,68,3,3);
});
part('lantern','handR',30,{toolStyle:'lantern'},()=>{
 line(ink,60,73,62,64,68,64,71,73);
 poly(brass,59,71,72,71,71,84,60,84);box(brass[4],61,74,9,8);box(ivory,64,75,3,7);
 line(leather[1],59,73,72,73);line(leather[1],60,82,71,82);
});
part('staff','handR',30,{toolStyle:'staff'},()=>{
 poly(leather,63,36,67,36,67,110,64,110);poly(blue,65,21,71,32,65,40,59,32);
 line(ivory,65,24,62,32,65,35);line(brass[3],59,32,65,39,71,32);box(brass[4],64,40,3,2);
});
part('compass','handR',30,{toolStyle:'compass'},()=>{
 oval(brass,65,71,8,8);oval(steel,65,71,6,6);line(ivory,63,75,68,67);line(ruby[4],65,71,68,67);dot(65,71,ink);
});
// Leave room for a visible neck between the chin and the lowered collar.
for (const [bone,position] of Object.entries(joints)) if (bone!=='head') position[1]+=3;
writeFileSync(new URL('rig.json',root),JSON.stringify({width:W,height:H,joints,poses,dyes,parts:parts.sort((a,b)=>a.z-b.z)},null,2)+'\n');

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
