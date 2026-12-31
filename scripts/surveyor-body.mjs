// Coordinates are in the unpadded 112 x 160 rig. Leg depth is independent
// of screen left/right: the planted boot stays underneath the supporting hip.
export function drawBody({part,options,side,rear,gender,ink,ivory,S,G,L,D,J,R,B,A,F,C,K,dot,line,box,poly,oval}){
 const m=gender==='male',mirror=rear?-1:1;
 const layer=(id,bone,z,match,paint)=>part(gender+'-'+id,bone,z,{...match,gender},paint);
 function choice(slot,bone,z,draw){
  for(const key of options(slot))if(key!=='none')
   layer(slot+'-'+bone+'-'+key,bone,z,{[slot]:key},()=>draw(key));
 }
 const P=poly,T=line;
 // A local coordinate system for tapered sleeves, vambraces and boot shafts.
 function at(x,y,d=1){
  const move=p=>p.map((n,i)=>i%2?y+n:x+d*n);
  return [(c,...p)=>P(c,...move(p)),(c,...p)=>T(c,...move(p)),(a,b,c)=>dot(x+d*a,y+b,c)];
 }
 function stud(x,y,c=G){
  oval(c,x,y,2,2);dot(x-1,y,c[4]);dot(x,y-1,ivory);dot(x,y,c[2]);
 }
 function filigree(x,y,d){
  const [,t,q]=at(x,y,d);
  t(G[3],0,0,0,-6,2,-8,4,-8,5,-6,3,-5);
  t(G[4],0,-2,2,-4,5,-4,7,-6);q(1,-9,G[5]);q(5,-2,G[3]);
 }
 const hip=44,waist=44;
 const w=side?m?12:10:m?15:10;
 const shoulder=side?m?12:10:m?19:14;
 const atBelt=side?54:waist;
 const backHem=m?119:114;
 for(const cape of ['long','short']){
  const h=cape==='long'?backHem:80;
  layer(cape,'chest',rear?38:0,{cape},()=>{
   if(side){
    P(J,30,38,46,35,42,66,37,h-6,25,h-8,13,h-5,5,h+1,9,h-14,19,74,26,48);
    P(J[1],34,49,37,h-8,19,h-6,27,h-16);
    P(J[3],29,48,20,h-18,9,h-5,19,74);
    T(J[4],26,52,21,78,13,h-11);T(J[2],32,47,28,h-15,24,h-10);
    T(G[3],7,h-4,15,h-9,26,h-11,36,h-10);
    T(G[2],8,h-6,15,h-11,26,h-13);filigree(12,h-9,1);
    return;
   }
   const a=m?0:3;
   if(!rear){
    P(ink,28+a,39,60-a,39,74,74,86,h-12,83,h-4,75,h,58,h-3,42,h-5,25,h-3,10,h-6,16,h-32,24,65);
    P(J[1],29+a,40,59-a,40,73,74,84,h-12,81,h-5,74,h-2,45,h-7,25,h-5,12,h-7,20,72);
    P(J[0],29,56,54,53,69,h-5,45,h-7,19,h-8);
    P(J[2],59,50,70,74,82,h-12,79,h-6,71,h-5,70,92);
    P(J[3],67,73,79,h-13,78,h-9,74,h-9);
    T(J[3],24,62,15,h-10);T(J[1],66,75,73,h-10);return;
   }
   P(J,26+a,39,43,34,61-a,39,65,76,74,h-19,78,h,68,h-5,54,h-8,32,h-7,18,h-4,9,h+2,11,h-11,22,71);
   P(J[2],33,47,38,65,30,h-10,18,h-6,25,h-21);
   P(J[1],31,54,23,h-21,15,h-8,20,h-24);
   P(J[3],38,44,53,48,59,h-12,48,h-10,36,h-11,41,69);
   P(J[2],43,79,36,h-10,39,h-10,45,85);
   P(J[2],48,72,52,h-10,57,h-10,51,83);
   T(J[4],31,64,31,h-21,27,h-12);
   P(J[1],55,50,61,h-20,71,h-8,64,h-25);
   T(J[4],27,49,25,73,17,h-15);T(J[4],45,47,43,71,41,h-17);
   T(J[2],53,61,56,79,63,h-16);
   for(const b of [2,4])T(G[b===2?3:2],11,h-b-1,21,h-b-7,40,h-b-9,56,h-b-9,70,h-b-6,76,h-b-2);
   if(h>90){
    T(J[4],25,90,22,101,19,104);T(J[4],60,84,64,98,69,104);
    for(let j=0;j<6;j++)T(G[3],19+j*10,h-10,20+j*10,h-12);

    filigree(17,h-10,1);filigree(71,h-9,-1);
    for(const d of [-1,1]){
     const [p,t,q]=at(44,53,d);
     t(G[2],0,-8,5,-2,9,-4,13,-10);
     t(G[4],0,-7,5,-1,10,-3,13,-7);
     p(G,0,-4,5,2,0,9);t(G[4],2,6,10,3,9,8,6,9,7,12,12,10);
     t(G[3],0,9,3,14,6,15,7,12);t(G[3],0,20,3,17,2,22,0,26);
     q(12,6,G[4]);q(10,14,G[3]);
    }
    T(G[4],44,53,44,79);T(G[2],45,62,45,76);stud(44,54,B);
   }
  });
 }
 layer('base','chest',10,{},()=>{
  const n=m?5:4;
  P(F,44-n,26,44+n,26,45+n,35,54,42,52,67,34,68,34,42,43-n,35);
  P(F[1],44-n,29,49,30,47,36,41,38);
  T(F[4],41,32,41,36,43,37);
 });
 for(const outfitStyle of options('outfitStyle')){
  part(gender+'-'+outfitStyle,'chest',14,{outfitStyle,gender},()=>{
   const plate=['warden','azure'].includes(outfitStyle),robe=outfitStyle==='scholar';
   const c=({warden:S,azure:B,scholar:C,leather:L,shirt:J,mail:D})[outfitStyle]||C;
   const a=44-shoulder,b=44+shoulder,l=waist-w,r=waist+w;
   const hem=robe?102:outfitStyle==='shirt'?75:m?83:86;
   const u=side?53:44+mirror;
   if(outfitStyle==='adventurer'){
    const h=m?79:82;
    P(ink,a,42,40,37,51,37,b,43,b+1,51,r,62,r+4,h-2,44,h,l-5,h-2,l,62,a,51);
    P(C[2],a+1,43,40,38,51,38,b-1,44,b-1,51,r-2,62,r+2,h-3,44,h-2,l-3,h-3,l+2,62,a+1,51);
    P(C[4],a+4,44,44,39,b-3,43,b-4,50,r-4,56,r-2,62,l+2,64,l+4,57,a+4,53);
    P(C[3],a+4,44,b-3,43,b-4,51,44,47,36,49);
    P(C[5],l+4,51,44,48,41,58,37,59);
    P(C[3],l+1,59,41,62,l+2,62);P(C[3],r-1,56,r-2,62,46,61);
    P(C[4],l+3,69,r-3,69,r+1,h-4,45,h-3,44,h-6,42,h-3,l-2,h-4);
    T(C[2],44,71,44,h-4);T(C[5],l+3,72,l+2,h-6);
    if(rear)T(C[3],44,43,44,62);
    return;
   }
   P(c,a,40,37,35,50,35,b,40,b+(side?2:0),48,b-2,53,r,60,r+1,67,r+4,75,hip,78,l-4,75,l,65,l,60,a+1,51);
   P(c[1],a+2,46,l+1,56,l+5,62,l+3,68,l,64);
   T(c[4],a+3,46,l+1,54,l+2,61);T(c[0],r,53,r-3,59,r-2,64);
   if(!rear&&outfitStyle!=='shirt'){
    const [p,t,q]=at(u,0);
    const s=side?4:m?10:8;
    p(plate?c:S,-s,40,0,42,s,40,s-2,51,0,57,2-s,52);
    for(let j=0;j<3;j++){
     const y=47+j*5;
     p(plate?c:S,1-s,y,0,y+5,s-1,y, s-2,y+5,0,y+10,2-s,y+5);
     t(S[4],2-s,y+2,0,y+6,s-3,y+3);t(S[1],0,y+7,s-2,y+3);
     q(-2,y+6,S[5]);
    }
    t(G[3],-s,43,2-s,62);t(G[2],s,43,s-2,61);
    if(outfitStyle==='azure')stud(u,53,B);
    if(outfitStyle==='mail')for(let y=45;y<64;y+=3)for(let x=l+2+y%2;x<r-1;x+=3)T(S[3],x,y,x+1,y+1,x+2,y);
   }
   if(robe){P(c,l,67,r,66,r+7,hem-2,hip,hem,l-7,hem-4);T(G[3],l-6,hem-6,hip,hem-2,r+6,hem-4)}
   if(outfitStyle==='shirt')return;
   for(const d of [-1,1]){
    const [p,t,q]=at(hip,0,d);
    const f=w+6,g=side?3:4;
    p(plate?c:C,g,67,w,63,f,hem-4,f-2,hem,g+3,hem-2);
    p(C[1],w-1,68,f-2,hem-4,f-4,hem-5,w-3,73);
    t(G[3],g+1,69,g+4,hem-4,f-3,hem-2);q(g+5,hem-6,G[4]);q(g+6,hem-5,G[4]);
    t(C[4],g+3,71,g+6,hem-8);
   }
  });
 }
 layer('cowl','chest',rear?44:29,{},()=>{
  const [p,t]=at(44,m?3:4,side?-1:1);
  const r=side?16:m?22:19;
  p(ink,-r,47,-r+4,38,-11,33,-6,31,0,34,10,32,r-3,39,r,51,r-10,48,0,43,-9,44);
  p(J[2],1-r,46,5-r,39,-10,34,-6,33,0,35,10,34,r-4,39,r-2,49,8,45,0,42,-9,42);
  p(J[3],2-r,43,6-r,38,-10,36,-4,39,5,36,10,35,r-3,42,r-2,46,5,42,-5,41);
  p(J[1],-12,34,-3,37,6,35,12,35,2,40,-6,41);
  t(J[4],-r+4,41,-11,37,-8,37);t(J[4],-6,41,6,38,10,37);
  t(J[1],-3,42,9,43,r-3,45);t(J[3],-7,38,-2,39,5,37);
  if(!rear){oval(S,-8+44+(side?16:0),45,4,4);dot(side?51:35,43,ivory)}
 });
 if(!rear)choice('chest','chest',16,k=>{
  if(k==='crest'){stud(atBelt,49,R);return}
  if(side){
   P(ink,54,43,57,46,56,51,36,64,33,58);
   P(K[2],54,45,56,47,55,50,36,62,35,59);
   T(K[4],36,59,54,46);
   return;
  }
  const [p,t]=at(44,0);
  p(ink,-13,42,-7,39,4,49,15,56,13,62,1,55);
  p(K[2],-11,42,-7,41,3,50,13,56,12,60,1,54);
  t(K[4],-7,42,3,51,13,57);t(L[3],1,53,10,58);
  if(!side){oval(S,43,50,4,4);oval(K,43,50,2,2)}
 });
 choice('belt','chest',20,k=>{
  const [p,t,q]=at(waist,0);
  const c=k==='sash'?R:L;
  p(c,-w-2,64,-2,63,w+1,62,w+2,68,1,69,-w-2,71);
  t(c[4],-w,65,w,63);t(c[0],-w,69,w,67);
  for(let i=-w+2;i<w;i+=4)q(i,66,G[3]);
  if(!rear){
   const u=atBelt-waist;
   p(G,u-4,62,u+4,62,u+4,69,u-4,69);
   box(c[0],atBelt-2,64,5,4);t(G[4],u+1,65,u+3,65);q(u-3,63,ivory);
   t(L[4],-w-3,75,u,68,w+3,75);
  }
 });
 choice('waist','chest',23,k=>{
  const x=side?34:hip-mirror*(w+1);
  const [p,t,q]=at(x,0);
  if(k==='key'){stud(x,72);t(G[4],0,74,0,80,3,80);return}
  p(L,-5,69,5,68,5,76,-5,78);p(K,-5,69,4,68,4,72,-2,74,-5,73);
  t(L[4],-4,70,3,69);q(0,73,G[4]);t(L[1],-5,76,3,75);
  if(k==='flask'){
   const u=side?x+9:hip+mirror*w;
   oval(K,u,73,4,5);oval(B,u,73,2,3);T(G[2],u-2,69,u+2,69);dot(u-1,72,ivory);
  }
 });
 for(const d of [-1,1]){
  const b=d<0?'L':'R',sign=mirror*d,near=d<0;
  const leg='leg'+b,foot='foot'+b;
  const x=hip+(side?near?-1:2:sign*(m?8:6));
  const knee=side?near?43:46:44+sign*(m?11:9);
  const ankle=side?near?(m?42:43):(m?45:46):44+sign*(m?13:10);
  const h=139,ky=h-39;
  const a=m?8:7,c=m?6:5,z=near?6:2;
  layer(leg,leg,z,{},()=>{
   P(F,x-a,71,x+a,72,knee+c,ky,ankle+3,h-8,ankle-3,h-8,knee-c,ky);
   T(F[2],x+1,78,knee+2,ky-4,ankle+2,h-12);
  });
  choice('lower',leg,z+1,k=>{
   const mat=k==='armor'?S:D,end=k==='shorts'?87:ky;
   P(mat,x-a-1,72,x+a+1,72,x+a+2,79,knee+c,end-3,knee+c+1,end+1,knee-c,end+2,knee-c-1,end-4,x-a-1,84);
   P(mat[1],x-a,76,x+1,79,knee-2,end-3,knee-c,end-6);
   T(mat[3],x-a+1,80,knee-c+2,end-5);T(mat[0],knee-3,end-6,knee+2,end-3,knee+c,end-5);
   T(mat[2],knee-3,end-4,knee+1,end-2);T(mat[4],x+1,81,x,84);
   if(k!=='shorts'){
    P(D,knee-c,ky-4,knee+c,ky-4,knee+c+1,ky+10,ankle+3,h-7,ankle-3,h-7,knee-c,ky+12);
    T(D[3],knee-3,ky+7,ankle-2,h-11);
    if(near){
     P(K,x-a-1,83,x+a,85,x+a,88,x-a-1,86);T(L[4],x-a,84,x+a-1,86);
     box(G[3],x-4,84,4,3);box(K[0],x-3,85,2,1);
    }
   }
  });
  choice('knee',leg,z+4,k=>{
   const mat=k==='steel'?S:K;
   const [p,t,q]=at(knee,ky,side?1:sign);
   for(const y of [-5,1]){p(L,-6,y,6,y-1,6,y+2,-6,y+3);t(L[4],-5,y+1,5,y)}
   if(rear){t(D[3],-4,-2,3,-1);return}
   if(side){
    p(ink,1,-6,6,-6,9,-3,9,2,5,6,0,5,-1,1);
    p(mat[near?3:1],2,-5,6,-5,8,-3,8,1,5,5,1,4);
    if(!near){
     p(mat[2],3,-4,6,-4,7,-1,4,2,2,1);
     t(mat[3],3,-4,5,-4,6,-3);
    }
    if(near){
     p(mat[4],3,-4,6,-4,7,-2,4,1,2,1);
     t(mat[5],3,-4,5,-4,6,-3);t(mat[2],2,3,5,3,7,1);
    }
    return;
   }
   const o=0;
   if(k==='steel'){
    oval(S,knee+o,ky,m?7:6,m?7:6);
    p(S[4],o-5,-2,o-2,-5,o+3,-5,o+5,-2,o+2,-3,o-2,-3);
    t(S[5],o-4,-3,o-2,-4,o+1,-4);t(S[2],o-4,2,o,5,o+4,2);
    return;
   }
   p(mat,o-5,-3,o-2,-7,o+2,-7,o+5,-3,o+4,2,o,7,o-4,3);
   p(mat[2],o,-5,o+4,-3,o+3,2,o,5);
   t(mat[4],o-4,-2,o-1,-5,o,-5,o,3);t(mat[5],o-2,-4,o,-5,o+1,-3);
   t(mat[3],o-3,2,o,5,o+3,2);q(o-3,-2,ivory);q(o+3,0,mat[4]);
  });
  choice('shoeStyle',foot,z+2,k=>{
   const mat=k==='greaves'?S:k==='sandal'?F:K;
   const toSide=side||(!near&&!rear);
   const [p,t,q]=at(ankle,h,side?1:sign);
   const j=(knee-ankle)*(side?1:sign);
   if(k==='boots'){
    const toe=m?13:11;
    if(side&&!near){
     p(ink,j-6,-35,j+6,-35,5,-10,toe-1,-5,toe,-2,toe-1,0,-5,0,-6,-5,-4,-11);
     p(K[1],j-5,-34,j+5,-34,4,-10,toe-2,-5,toe-2,-2,-4,-2,-3,-10);
     p(K[2],j-3,-32,j+3,-32,1,-11,7,-5,-2,-5);
     t(K[3],j-2,-30,-1,-13);t(K[3],3,-9,toe-3,-5);
     p(K[2],j-6,-34,j+6,-34,j+5,-27,j-5,-27);
     t(K[3],j-5,-33,j+4,-33);
     return;
    }
    p(ink,j-6,-35,j+6,-35,5,-10,toe-3,-6,toe-1,-5,toe,-2,toe-1,0,-5,0,-6,-5,-4,-11);
    p(K[2],j-5,-34,j+5,-34,3,-10,toe-4,-5,toe-2,-4,toe-2,-2,-4,-2,-3,-10);
    p(K[3],j-3,-32,j+3,-32,1,-10,7,-6,9,-4,-1,-4,-2,-8);
    p(K[4],j-3,-31,j,-29,-1,-13,-2,-13);
    t(K[4],0,-7,6,-5,8,-5);t(K[1],-4,-3,2,-3);
    p(L,j-7,-34,j+7,-34,j+6,-27,j-6,-27);
    t(K[4],j-5,-33,j+4,-33);t(K[0],j-5,-28,j+5,-28);
    p(S,j-4,-33,j,-33,j,-28,j-4,-28);q(j-3,-32,ivory);
    return;
   }
   if(k==='greaves'){
    p(mat,j-5,-35,j+5,-35,j+5,-28,4,-11,5,-7,-4,-6,-4,-14,j-5,-25);
    t(mat[4],j-3,-30,-2,-15,-2,-10);t(mat[0],j+3,-30,2,-14);
    p(S,j-6,-33,j,-30,j+5,-34,j+5,-29,j,-24,j-5,-28);
    t(S[4],j-4,-31,j,-28,j+3,-30);t(S[5],j,-29,j,-26);
    t(mat[3],j+1,-23,0,-15);t(mat[5],j-2,-22,-1,-17);
    p(S,j-4,-27,j,-23,j+4,-27,3,-14,0,-11,-3,-15);
    t(S[4],j-2,-24,-1,-15);t(S[1],j+2,-23,1,-14);q(-1,-19,S[5]);
   }
   const u=toSide?12:rear?5:6;
   p(mat,-4,-12,3,-12,5,-7,u,-5,u+1,-2,u,0,-4,0,-5,-3);
   p(L,-5,-12,-1,-14,4,-12,5,-9,0,-10,-5,-8);
   t(G[3],-4,-11,0,-13,3,-11);q(0,-12,ivory);
   t(ink,-4,-2,u,-2);t(L[3],-3,-1,1,-1);t(mat[1],-3,-7,2,-8,5,-6);
   if(rear){
    t(K[4],-4,-4,-3,-6,2,-6,4,-4);t(D[0],-4,-3,4,-3);
    q(-3,-5,S[4]);
   }else{
    const v=toSide?7:1;
    p(k==='sandal'?K:S,v-5,-3,v-3,-6,v+2,-6,v+5,-4,v+5,-2,v-5,-2);
    t(S[4],v-3,-4,v-1,-5,v+2,-5);q(v,-5,ivory);t(D[0],v-3,-3,v+3,-3);
   }
  });
  choice('shin',foot,z+3,k=>{
   P(k==='steel'?S:G,knee-4,ky+7,knee+4,ky+6,ankle+3,h-15,ankle,h-12,ankle-4,h-16);
   T(ivory,knee-1,ky+10,ankle-1,h-16);
  });
  // The free hand hangs lower; the tool arm bends forward from the elbow.
  const right=d>0,arm='arm'+b,hand='hand'+b;
  const ax=side?right?40:50:44+sign*(m?17:13);
  const ay=m?43:44;
  const ex=side?right?39:52:44+sign*(m?24:20);
  const ey=56;
  const hx=side?right?51:54:44+sign*((m?24:20)+(right?0:1));
  const hy=right?69:77;
  const az=side&&!right?2:24,hz=side&&!right?7:56;
  const r=m?6:5;
  // Bind relaxed sleeves to the lowered wrist. The bent sleeve has its own
  // elbow and cuff, so carrying a tool never stretches the relaxed artwork.
  for(const grip of right?['closed','open']:['open']){
   const open=right&&grip==='open';
   const x=open?(side?44:hx+sign):hx,y=open?77:hy;
   const variant=right?{gender,grip}:{gender};
   const suffix=right?'-'+grip:'';
   part(gender+'-'+arm+suffix,arm,az,variant,()=>{
    const hx=x,hy=y;
   P(D,ax-r-1,ay,ax+r+1,ay,ex+r,ey,ex+r-2,ey+4,hx+3,hy,hx-3,hy,ex-r,ey+3);
   T(D[4],ax-3,ay+5,ex-3,ey-2);T(D[1],ex-4,ey,ex+3,ey-2);
   P(ink,ax-r,ay,ax+r,ay,ex+r+1,ey+1,ex-r-1,ey+1);
   P(C[3],ax-r+1,ay,ax+r-1,ay,ex+r,ey,ex-r,ey);
   P(C[4],ax-r+2,ay+1,ax+1,ay,ex+2,ey-1,ex-r+2,ey-1);T(C[5],ax-2,ay+4,ex-3,ey-2);
  });
   for(const k of options('bracer'))if(k!=='none')
    part(gender+'-bracer-'+arm+'-'+k+suffix,arm,az+3,{bracer:k,...variant},()=>{
   const hx=x,hy=y;
   if(side&&right&&!open){
    const c=k==='steel'?S:k==='silk'?J:K;
    P(ink,33,55,44,55,54,66,49,72,34,64);
    P(c[2],34,56,43,56,52,66,48,70,35,63);
    P(c[3],36,57,42,57,49,65,46,66,36,61);
    T(c[4],36,58,42,58,47,63);T(c[1],35,62,41,65,46,68);
    T(c[0],42,56,35,62);T(c[4],43,57,36,63);
    return;
   }
   const mat=k==='steel'?S:k==='silk'?J:K;
   if(k==='leather'){
    P(ink,ex-6,ey,ex+6,ey,hx+4,hy-2,hx-4,hy-2);
    P(K[2],ex-5,ey+1,ex+5,ey+1,hx+3,hy-3,hx-3,hy-3);
    P(K[3],ex-3,ey+2,ex+2,ey+2,hx,hy-3,hx-2,hy-4);
    T(K[4],ex-4,ey+2,ex+3,ey+2);T(K[1],ex-5,ey+4,ex+5,ey+4);
    return;
   }
   const dx=hx-ex,len=hy-ey;
   const half=right?3:5;
   P(mat,ex-r,ey+2,ex+half,ey,hx+4,hy-6,hx+3,hy-1,hx-4,hy-2,ex-r,ey+7);
   P(S,ex-r,ey+4,ex+1,ey+4,hx+1,hy-5,hx-3,hy-3);
   T(S[4],ex-2,ey+5,hx-2,hy-5);T(S[1],ex,ey+6,hx,hy-4);
   const X=f=>Math.round(ex+dx*f),Y=f=>Math.round(ey+len*f);
   for(const f of [0.1,.76]){
    const u=X(f),v=Y(f),rise=side&&right?3:1;
    T(ink,u-4,v+rise,u+4,v-rise);T(G[3],u-4,v+rise+1,u+3,v-rise+1);
    dot(u-2,v+rise+1,S[5]);
   }
   const u=ex+sign*3;
   P(S,u,ey-3,u+3,ey+2,u,ey+6,u-3,ey+2);T(S[5],u-1,ey+1,u,ey-1,u,ey+3);
  });
  }
  choice('shoulder',arm,az+1,k=>{
   const [p,t,q]=at(ax,ay,side?-1:sign),mat=k==='gilt'?G:k==='fur'?K:S;
   const v=m?8:6;
   for(const j of [1]){
    const u=j?Math.round(j/2):0;
    p(mat,u-v,j+1,u-4,j-4,u+1,j-6,u+5,j-4,u+v,j+2,u+1,j+1,u-4,j+3);
    t(mat[4],u-v+1,j+1,u-3,j-3,u+1,j-4,u+4,j-2);
    t(G[3],u-v+2,j+1,u-4,j+2,u,j,u+v-1,j+1);
    q(u-4,j+1,G[5]);q(u+2,j-3,mat[5]);
    if(j===0){t(mat[5],-2,-3,0,-4,2,-3);t(mat[1],3,-3,5,0)}
   }
   if(k==='fur')for(let u=-5;u<=5;u+=2)p(L,u-2,1,u,0,u+2,4,u,9+u%3);
  });
  // A relaxed right hand uses extended fingers, including when stowed.
  for(const k of options('gloves'))for(const grip of right?['closed','open']:['open']){
   layer('gloves-'+hand+'-'+k+(right?'-'+grip:''),hand,hz,{gloves:k,...(right?{grip}:{})},()=>{
   const mat=k==='plate'?S:k==='bare'?F:K;
   const [p,t,q]=at(hx,hy,side?-1:sign);
   if(k==='glove'){
    p(ink,-5,-5,4,-5,5,2,2,5,-3,5,-5,3);
    p(K[2],-4,-4,3,-4,4,2,2,4,-3,4,-4,2);
    p(F[3],-4,-1,1,-1,2,2,1,3,-3,3,-4,1);
    t(F[4],-3,0,0,0);t(K[4],-4,-4,3,-4);
    if(grip==='closed')t(K[1],-3,1,2,1);
    else t(F[2],-4,1,-2,3,0,3);
    return;
   }
   p(mat,-4,-4,-3,-7,3,-7,4,-3,3,3,1,5,-3,4,-4,1);
   t(mat[4],-3,-4,-1,-5,2,-5);q(-2,-5,ivory);
   if(grip==='closed'){
    for(let y=-1;y<=3;y+=2){t(mat[0],-3,y,2,y-1);t(mat[3],-2,y+1,1,y)}
    t(mat[4],-3,-2,-2,0,0,0);
   }else{
    p(mat,-3,-2,-6,1,-5,3,-3,1,-2,5,1,6,3,5);
    t(mat[0],1,1,0,4,2,5);t(mat[3],-2,1,-1,4,0,5);q(2,0,mat[4]);
   }
   });
  }
  choice('ring',hand,hz+1,k=>{T(G[4],hx,hy,hx,hy+2);dot(hx,hy+1,k==='ruby'?R[3]:ivory)});
 }
 layer('skirt','chest',15,{lower:'skirt'},()=>{
  const a=side?13:19;
  P(C,waist-w,68,waist+w,68,hip+a,87,hip,93,hip-a,89);
  for(let x=-a+3;x<a;x+=5)T(C[4],hip+Math.round(x/2),72,hip+x,88);
  T(G[4],hip-a+2,87,hip,91,hip+a-1,86);
 });
}
