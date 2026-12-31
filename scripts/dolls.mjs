import {hairBase,drawFringe} from './surveyor-hair.mjs';
import {drawBody} from './surveyor-body.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import {slots} from './wardrobe.mjs';
export function drawDolls({root,W,H,ink,ivory,steel:S,brass:G,leather:L,shade:D,jade:J,ruby:R,blue:B,hair:A,skin:F,cloth:C,boot:K,iris:I,dyes,pixels,dot,line,box,poly,oval,png}){
 // Cooler steel, muted indigo and warm leather are local to the paper doll.
 const ramp=s=>s.split(' ').map(x=>parseInt(x,16));
 S=ramp('212337 33405a 526481 809bb0 b2cdd6 f6f9ed');
 G=ramp('362536 644437 976344 c08e58 e9bf87 ffeac0');
 L=ramp('241926 392636 52363a 774e43 a77558 d9a57a');
 K=ramp('231523 44202b 67302a 974531 bb6a3f f5aa67');
 D=ramp('181829 242539 303550 414964 627393 90a0b6');
 C=ramp('33232e 635056 9b8174 d1b094 f8e0af fff7da');
 J=ramp('14202a 183036 215146 32795e 68a66e b1ce80');
 A=ramp('261522 462331 743531 9f4830 c96b3b f19c59');
 F=ramp('6f373d a2574c c87c60 eca47b f7c7a3 ffe0bc');
 dyes={...dyes,hairColor:A,skinTone:F,outfitColor:C,shoeColor:K,capeColor:J};
 const parts=[],directions=['front','side','back'];
 const options=key=>Object.keys(slots.find(s=>s.key===key).options);
 const joints={root:[44,72],head:[44,21],chest:[44,48],armL:[27,44],armR:[61,44],handL:[22,72],handR:[66,72],legL:[36,85],legR:[52,85],footL:[33,117],footR:[55,117]};
 const poses={
  stand:{head:[0,0]},
  stride:{head:[1,0],armL:[1,0],handL:[3,-3],armR:[-1,0],handR:[2,1],legL:[-3,0],footL:[-3,0],legR:[3,0],footR:[3,0]},
  guard:{head:[-1,1],chest:[0,1],armL:[-1,0],handL:[-3,-3],armR:[1,0],handR:[2,-2],legL:[-2,0],footL:[-2,0],legR:[2,0],footR:[2,0]}
 };
 for(const view of directions){
  const side=view==='side',rear=view==='back',front=view==='front';
  mkdirSync(new URL('parts/'+view+'/',root),{recursive:true});
  function part(id,bone,z,match,paint,extra={}){
   pixels.fill(0);paint();
   if(!pixels.some(Boolean))throw Error(id);
   const path=view+'/'+id;
   png('parts/'+path,0,0,W,H);
   const slot=slots.find(s=>s.key===Object.keys(match)[0]);
   parts.push({path,bone,z,match,slot:slot?.key||'body',...extra});
  }
  function each(key,bone,z,draw,extra={}){
   for(const value of options(key))if(value!=='none')
    part(key+'-'+value,bone,z,{[key]:value},()=>draw(value),extra);
  }
  const gem=(x,y,c=B,r=3)=>{oval(G,x,y,r+1,r+1);oval(c,x,y,r,r);dot(x-1,y-1,ivory)};
  const star=(x,y,c)=>{line(c,x-2,y,x+2,y);line(c,x,y-3,x,y+3);dot(x,y,ivory)};
  const fold=(c,x,y,u,v)=>{line(c[1],x,y,u,v);line(c[4],x+1,y,u+1,v)};
  const fx=side?48:44;
  each('back','chest',rear?43:2,k=>{
   const x=side?26:44;
   if(k==='twin'){
    const dir=front?1:-1;
    for(let i=0;i<2;i++){
     const u=side?26-i*10:44+dir*(22+i*13),v=12+i*10;
     const draw=(c,...pts)=>poly(c,...pts.map((a,j)=>j%2?v+a:u+dir*a));
     if(side){
      draw(K,-11,16,-7,19,-19,44,-23,43);
      draw(S,-21,39,-18,41,-20,46,-24,44);
     }
     if(rear){
      draw(K,-9,18,-4,22,-38,78,-43,78,-43,73);
      draw(S,-39,72,-37,74,-39,79,-44,78,-44,75);
     }
     draw(L,-2,0,2,2,-7,20,-11,18);
     for(let j=4;j<18;j+=3)line(K[4],u-dir*Math.floor(j/2),v+j,u+dir*(2-Math.floor(j/2)),v+j+1);
     draw(S,-15,13,0,21,-1,24,-16,16);
     draw(S,-3,-3,2,-3,4,-1,3,3,-2,4,-4,1);
     line(S[4],u-2,v-2,u+1,v-2,u+2,v);dot(u-1,v-2,ivory);
    }
    return;
   }
   if(k==='pack'){
    const w=side?9:21;
    poly(L,x-w,38,x+w,38,x+w+1,70,x+w-4,75,x-w,72);
    poly(K,x-w,39,x+w,39,x+w,49,x,55,x-w,50);gem(x,52,G,2);
    for(const t of [-1,1]){box(L[0],x+t*(w-3)-1,40,4,31);line(G[3],x+t*(w-3),42,x+t*(w-3),68)}
    poly(J,x-w-3,34,x+w+3,34,x+w+3,42,x-w-3,42);return;
   }
   if(k==='wings'){
    for(const d of side?[-1]:[-1,1])for(let j=0;j<8;j++){
     const u=x+d*(side?8:14),v=44+d*(46-j*2);
     poly(S,u,42+j*2,v+d*2,19+j*8,v-d*4,36+j*7,u,62+j);
     line(S[5],u,45+j*2,v,25+j*8);
    }return;
   }
   const u=side?22:18;
   if(k==='banner'){line(G[1],u,69,u,2);poly(R,u,4,u-15,7,u-12,22,u,19);star(u-7,12,G[4]);return}
   for(let i=0;i<3;i++){const t=u+i*4;line(G[4],t,19,t+15,56);poly(R,t-3,17,t+1,19,t+4,28,t,26)}
   poly(L,u+1,34,u+17,30,x+10,72,x,75);line(G[4],u+2,37,u+17,33);
  });
  for(const gender of options('gender')){
   drawBody({part,options,side,rear,gender,ink,ivory,S,G,L,D,J,R,B,A,F,C,K,dot,line,box,poly,oval});
  }
  if(!rear)each('necklace','chest',21,k=>{line(G[4],35,41,fx,51,54,42);gem(fx,51,k==='jade'?J:S,2)});
  // Heads share eye, ear and temple landmarks. The profile has a projecting nose and a recessed jaw.
  if(!rear){
   for(const gender of options('gender'))for(const jaw of options('jaw'))part(gender+'-face-'+jaw,'head',30,{jaw,gender},()=>{
    const m=gender==='male',j=(jaw==='wide'?2:jaw==='narrow'?-1:0)+(m?1:0);
    if(side){
     poly(F,34,12,50,8,55,14,55,22,57,25,55,27,54,32,49-j,33,39,28,34,22);
     poly(F[4],40,16,53,13,54,21,52,25,54,29,51,31,43,27);
     line(F[2],41,26,48,31,53,31);
     if(m)line(F[1],41,26,45,30,50,32,54,32);
     else line(F[3],46,27,50,30,53,30);
     return;
    }
    poly(F,32,14,41,9,50,10,56,14,56,24,51+j,29,46+(m?2:0),33,42-(m?2:0),33,37-j,29,32,24);
    poly(F[3],33,15,54,14,55,24,51,29,47,31,41,31,34,26);
    poly(F[4],34,16,44,13,53,16,53,25,49,29,46,31,42,31,35,26);
    poly(F[3],49,16,52,18,51,25,48,28,46,30,49,25);
    line(F[5],38,18,41,16,46,16);line(F[5],38,25,41,25);
    if(m){
     poly(F[3],35,23,39,26,43,30,47,30,53,23,51,28,47,32,41,32,37,28);
     line(F[2],34,24,37-j,27,41,32,47,32,51+j,27,54,24);
     line(F[3],40,28,43,30,47,30);
    }else{line(F[3],36,24,39,25);line(F[3],49,25,51,24)}
   });
   each('face','head',31,k=>{
    for(const d of side?[-1]:[-1,1]){
     const x=44+9*d;
     if(k==='heart')line(F[3],x,18,x+d,23,x,25);
     if(k==='angular')line(F[1],x,21,x-d,25,x-3*d,27);
     if(k==='classic')line(F[3],x,17,x-d,19);
    }
   });
   each('chin','head',32,k=>{
    const x=side?51:44;
    if(k==='point')poly(F[2],x-3,31,x+3,31,x,33);
    if(k==='square')line(F[1],x-3,32,x+3,32);
    if(k==='soft')line(F[3],x-1,31,x+1,31);
   });
   const eyes=side?[51]:[38,50];
   each('cheek','head',32,k=>{for(const x of eyes){
    const u=side?47:x;line(k==='blush'?R[4]:k==='sculpt'?F[2]:F[3],u-1,25,u+1,25);if(k==='blush')dot(u,26,R[4])
   }});
   for(const eyeShape of options('eyeShape'))for(const eyeSize of options('eyeSize'))for(const pupil of options('pupil')){
    part('eye-'+[eyeShape,eyeSize,pupil].join('-'),'head',33,{eyeShape,eyeSize,pupil},()=>{
     for(const x of eyes){
      const d=x===38||side?-1:1,y=eyeSize==='large'?19:20,h=eyeSize==='small'?3:eyeSize==='large'?5:4;
      if(eyeShape==='wink'&&d===-1){line(ink,x-2,22,x,21,x+2,22);continue}
      box(0xfff5e7,x-3,y,7,h);
      box(I[0],x-2,y,5,h);box(I[2],x-1,y+1,3,h-1);
      box(ink,x-1,y,2,h-1);line(I[3],x-1,y+h-1,x+1,y+h-1);
      if(pupil==='slit')line(ink,x,y,x,y+h-1);
      if(pupil==='star')line(ivory,x-1,y+1,x+1,y+1);
      const tip=eyeShape==='sharp'?-1:eyeShape==='gentle'?1:0;
      line(ink,x-3*d,y,x-d,y-1,x+d,y-1,x+3*d,y-1+tip);
      dot(x+2*d,y,ink);dot(x-1,y,0xffffff);dot(x-2,y+1,0xffffff);
     }
    });
   }
   each('lash','head',34,k=>{for(const x of eyes){const d=x===38||side?-1:1;line(ink,x+d,19,x+3*d,k==='wing'?18:19);if(k==='wing')dot(x+3*d,20,ink)}});
   each('browStyle','head',35,k=>{for(const x of eyes){
    const d=x===38||side?-1:1;line(A[0],x-3*d,k==='determined'?18:17,x+d,k==='arch'?15:k==='straight'?17:16,x+3*d,17);
   }});
   for(const gender of options('gender'))part('expression-'+gender,'head',35,{gender},()=>{
    for(const x of eyes){
     const d=x===38||side?-1:1;
     if(gender==='male'){
      line(A[0],x-2*d,18,x+d,17,x+3*d,17);
      line(ink,x-3*d,20,x-d,20,x+d,19,x+2*d,19);
      line(F[3],x-2,23,x+2,23);dot(x,23,I[2]);
     }else{
      line(ink,x+d,19,x+3*d,18);dot(x+2*d,20,ink);
      line(F[3],x-1,25,x+2,25);
     }
    }
   });
   part('blink','head',36,{},()=>{
    for(const x of eyes){
     const d=x===38||side?-1:1;
     box(F[4],x-3,19,7,6);
     line(F[3],x-2,21,x+2,21);
     line(ink,x-2*d,22,x,23,x+2*d,22,x+3*d,21);
    }
   });
   each('nose','head',34,k=>{
    if(side){line(F[2],54,22,k==='broad'?58:56,25,54,26);dot(54,24,k==='slim'?F[4]:F[5]);return}
    line(F[2],44,25,45,25);dot(44,24,F[5]);if(k==='broad')line(F[1],43,25,46,25);if(k==='slim')line(F[4],45,23,45,24);
   });
   const lipX=side?53:44;
   each('lip','head',34,k=>line(k==='rose'?R[3]:k==='plum'?R[1]:F[3],lipX-1,29,lipX+1,29));
   each('mouthStyle','head',35,k=>{
    const x=lipX;
    line(F[0],x-1,28,x+1,28);
    if(k==='smile')dot(x+(side?-2:2),27,F[1]);
    if(k==='grin'){line(ivory,x-1,28,x+2,28);line(F[0],x-1,29,x+2,29)}
    if(k==='surprised')oval(F[0],x,28,1,2);
   });
   each('beard','head',36,k=>{
    const x=lipX;
    if(k==='trim'){
     poly(A,side?41:35,23,side?47:39,27,x-2,30,x+2,30,54,side?28:23,53,30,x+1,35,x-4,34,side?43:36,30);
     line(A[4],x-4,30,x-2,33,x+1,33);
    }
    if(k==='goatee')poly(A,x-3,30,x+2,30,x,36);
    line(A[1],x-4,29,x-2,27,x+1,27,x+2,28);
   });
   each('mark','head',37,k=>{
    const x=side?47:38;
    if(k==='freckles')for(const u of eyes)for(const [i,j] of [[-2,25],[0,26],[1,24]])dot(u+i,j,F[1]);
    if(k==='scar'){line(F[1],x+2,18,x-1,25,x-1,27);dot(x,24,F[5])}
    if(k==='mole')dot(x,25,ink);
    if(k==='tattoo')line(B[1],x-1,24,x+2,26,x,27,x+3,28);
    if(k==='rune')star(x,25,G[5]);
   });
  }
  const earXs=side?[40]:[32,56];
  each('ears','head',rear?45:38,k=>{
   for(const x of earXs){
    const d=x>44?1:-1;
    if(k==='human')oval(F,x,23,2,3);
    else{poly(F,x-d,21,x+9*d,17,x+5*d,24,x,26);line(F[1],x,23,x+6*d,20);if(k==='fin')line(J[4],x,24,x+7*d,23,x+4*d,21)}
    dot(x,22,F[1]);
   }
  });
  // Strand clusters with stepped highlight bands.
  function lock(x,y,u,v,w){
   const m=Math.round((x+u)/2),n=Math.round((y+v)/2);
   poly(A,x-w,y,x+w,y+1,m+w,n,u,v,m-w,n+2);
   line(A[4],x-1,y+1,m-1,n,u,v-2);line(A[1],x+w-1,y+2,m+w-1,n);
   line(A[5],m-2,n,m,n-1);
  }
  hairBase({part,side,rear,A,F,ink,poly,line,dot,box});
  for(const hairStyle of options('hairStyle')){
   if(hairStyle==='swept')continue;
   const k=hairStyle,long=['moon','cascade','curls'].includes(k),cropped=['spiky','wild'].includes(k);
   part('hair-'+k,'head',rear?46:3,{hairStyle},()=>{
    const h=long?62:k==='bob'?40:cropped?31:34;
    poly(A,31,16,35,9,44,5,53,8,57,16,55,h-4,47,h,38,h-3,30,h);
    for(let i=0;i<5;i++)lock(34+i*5,13,32+i*6,h-(i%3)*2,3);
    if(rear){
     poly(A,31,18,32,12,38,6,45,4,53,8,57,15,54,23,47,21,39,24);
     for(let i=0;i<5;i++){
      const x=33+i*5;
      lock(39+i*3,7+Math.abs(i-2),x,19+i%2*4,3);
      line(A[3],x,17,x+1,22,x-1,26);
     }
     if(cropped)for(let i=0;i<5;i++)poly(A,32+i*5,12,31+i*5,3+i%3*2,39+i*5,10);
    if(k==='wild'){
     lock(40,8,29,12,4);lock(48,7,56,14,4);lock(38,11,33,23,3);
    }

    }
    if(side){
     poly(A,31,14,40,10,41,22,38,30,32,32,28,29);
     lock(34,13,30,33,4);lock(38,11,36,28,3);
    }
    if(k==='curls')for(const x of [30,56])for(let j=0;j<5;j++)oval(A,x-j%2*2,23+j*7,5,6);
    if(k==='twist'){oval(A,side?33:44,8,9,7);line(G[4],side?25:36,8,side?40:52,10)}
   });
   if(['ponytail','twintail','longbraid','moon'].includes(k))part('tails-'+k,'head',rear?50:side?21:22,{hairStyle},()=>{
    for(const d of k==='twintail'||k==='moon'?[-1,1]:[-1]){
     if(side&&d===1)continue;
     const x=rear&&k!=='twintail'&&k!=='moon'?44:44+d*14;
     const u=x+(x===44?0:7*d);
     if(k==='longbraid'){
      for(let i=0;i<12;i++){const t=x+Math.round((u-x)*Math.min(1,i/4));oval(A,t+i%2*2,14+i*4,5-(i>>2),5);line(A[4],t-2,12+i*4,t+1,15+i*4)}
      box(G[4],u-2,59,7,3);lock(u,62,u+3,70,3);
     }else{
      lock(x,10,u,50,6);lock(x+d*4,13,u+d*4,46,4);lock(u,31,u-2*d,55,4);
      gem(x,12,k==='moon'?B:R,2);
     }
   }});
   part('temple-'+k,'head',40,{hairStyle},()=>{
    for(const d of side?[-1]:[-1,1]){
     if(side){
      poly(A[1],32,12,47,12,44,18,43,23,41,21,38,20,35,23,32,19);
      line(A[2],34,16,42,13,44,14,42,17);
     }
     const x=side?44:44+d*10;
     lock(x,12,x+d*(cropped?1:0),cropped?21:k==='bob'?34:26,2);
     if(k==='wild'||k==='spiky')lock(x,10,x+6*d,18,3);
     if(k==='curls')oval(A,x,27,3,4);
    }
   });
   if(k==='cascade'||k==='moon'||k==='curls'){
    part('locks-'+k,'head',rear?48:42,{hairStyle},()=>{
     for(const d of side?[-1]:[-1,1]){
      const x=44+11*d;
      lock(x,18,x+3*d,37,3);
      lock(x+3*d,30,x+d,48,3);
      if(k==='moon')gem(x+2*d,34,B,1);
     }
    });
   }
   if(!rear)part('crown-'+k,'head',39,{hairStyle},()=>{
    poly(A,30,18,31,12,37,6,45,4,53,7,58,14,56,19,51,16,44,13,36,18);
    for(let i=0;i<4;i++){
     const x=34+i*6;
     lock(x,7+Math.abs(2-i),x+(cropped?i-2:-4),14+i%2,3);
    }
    if(cropped)for(let i=0;i<5;i++)poly(A,32+i*5,12,31+i*5,3+i%3*2,39+i*5,10);
    if(k==='wild'){
     lock(40,8,29,12,4);lock(48,7,56,14,4);lock(38,11,33,23,3);
    }

   });
  }
  if(!rear)each('fringe','head',41,k=>{
   const x=side?51:44;
   if(k==='swept'||k==='part'){
    if(k==='swept')drawFringe({side,A,poly,line,dot});
    else {lock(x,8,x-9,18,4);lock(x+2,8,x+8,17,3)}
    if(!side&&k==='part')lock(49,9,54,18,3);
   }else for(let i=0;i<(side?3:5);i++)lock(x+(side?-5:-8)+4*i,10,x+(side?-6:-9)+4*i,k==='blunt'?17:15+i%3*2,2);
  });
  each('hat','head',52,k=>{
   if(k==='helmet'){
    poly(S,26,18,27,10,31,4,38,1,51,1,58,5,61,12,61,18,44,15);
    line(S[5],30,12,34,6,41,3);line(G[3],29,16,44,13,59,16);
    if(!rear)gem(side?56:44,12,B,4);else box(K[1],38,13,13,4);
   }
   if(k==='band'){poly(R,30,12,44,10,58,12,58,15,44,14,30,16);line(R[4],31,13,46,11)}
   if(k==='crown'){poly(G,30,7,37,12,44,2,51,12,58,7,56,16,32,16);gem(fx,13,R,2)}
   if(k==='hat'){poly(K,26,16,30,3,38,1,54,1,61,15);poly(L,22,16,43,11,66,15,59,18,43,15,26,19);line(G[4],31,12,44,10,56,12)}
   if(k==='hood'){
    poly(J,25,37,25,15,30,5,42,0,53,1,61,8,63,23,63,38,...(rear?[46,44]:[55,33,55,16,45,10,34,17,34,32]));
    line(J[4],30,26,32,14,44,5,53,9);
   }
  });
  each('pin','head',53,k=>{const x=side?39:33;if(k==='leaf')poly(G,x-4,8,x+3,11,x,16);else gem(x,14,k==='flower'?R:B,2)});
  each('earrings','head',54,k=>{for(const x of earXs){oval(G,x,26,2,2);dot(x,26,ink);if(k==='drop')gem(x,30,B,1)}});
  if(!rear)each('faceAccessory','head',54,k=>{
   if(k==='earring'){gem(earXs[0],27,B,2);return}
   for(const x of side?[51]:k==='monocle'?[49]:[39,49]){
    const c=k==='monocle'?G[4]:ink;
    if(k==='goggles')oval(B,x,22,5,4);
    line(c,x-4,20,x-2,18,x+2,18,x+4,20,x+4,24,x+2,26,x-2,26,x-4,24,x-4,20);
    line(ivory,x-3,21,x-1,19);
   }
   if(!side&&k!=='monocle')line(ink,43,21,45,21);
  });
  each('familiar','chest',60,k=>{const x=rear?80:9;gem(x,43,k==='star'?G:B,4);star(x,42,ivory);star(x+3,35,G[4])});
  each('offhand','handL',side?9:58,k=>{
   const x=side?63:rear?69:19;
   if(k==='buckler'){
    const r=side?5:19;
    oval(S,x,79,r+2,22);oval(K,x,79,r,20);
    for(let j=-r+4;j<r;j+=6){
     const dy=Math.floor(18*Math.sqrt(1-j*j/(r*r)));
     line(K[1],x+j,79-dy,x+j,79+dy);
    }
    for(let j=-r+2;j<r;j+=6){
     const dy=Math.floor(16*Math.sqrt(1-j*j/(r*r)));
     line(K[2],x+j,77-dy,x+j,79+dy);
    }
    line(K[1],x-r,79,x+r,79);line(K[4],x-r,80,x+r,80);
    gem(x,79,S,4);return;
   }
   if(k==='shield')poly(S,x-13,60,x,56,x+13,60,x+10,82,x,94,x-10,82);
   else oval(S,x,73,14,15);
   oval(J,x,72,10,11);gem(x,72,G,5);line(G[5],x-8,67,x,63,x+8,67);
  });
  for(const toolStyle of options('toolStyle'))if(toolStyle!=='none'){
   for(const carry of ['hand','back']){
    const stowed=carry==='back';
    const x=stowed?side?19:44:side?51:rear?20:68;
    const y=stowed?53:69;
    const sign=rear?-1:1;
    // Draw the working edge in profile and incline stowed weapons across the back.
    function path(fn,c,...p){
     const pts=[];
     for(let i=0;i<p.length;i+=2){
      const v=p[i+1];
      const sword=['sword','great','dagger'].includes(toolStyle);
      const u=p[i]*(side?.8:toolStyle==='pickaxe'&&!stowed?.83:1);
      if(!stowed&&(sword||toolStyle==='pickaxe')){
       // Rotate about the grip, keeping the crossguard perpendicular to the blade.
       const angle=sword?(side?-.81:-.55):.38;
       const scale=sword?(toolStyle==='great'?.76:.91):1.03;
       const cos=Math.cos(angle)*scale,sin=Math.sin(angle)*scale;
       pts.push(x+sign*Math.round(u*cos-v*sin),y+Math.round(u*sin+v*cos));
      }else{
       const slope=stowed?(side?0:.48):(side?.50:.11);
       pts.push(x+sign*Math.round(u-v*slope),y+v);
      }
     }
     fn(c,...pts);
    }
    const P=(c,...p)=>path(poly,c,...p),T=(c,...p)=>path(line,c,...p);
    const k=toolStyle,z=stowed?rear?49:side?4:0:side?49:50;
    const bone=stowed?'chest':'handR';
    part(stowed?'stowed-'+k:k,bone,z,{toolStyle,carry},()=>{
     if(['pickaxe','spear','staff','axe','orb'].includes(k)){
      const end=k==='pickaxe'?20:k==='axe'?25:56,t=k==='pickaxe'?5:0;
      P(L,-2+t,-34,2+t,-34,2,0,0,end,-3,end,-2,0);
      T(G[4],-1,0,t-1,-32);T(G[3],-3,end-3,0,end-3);
      if(k==='pickaxe'){
       P(S,-12,-23,-8,-29,0,-33,7,-33,15,-29,19,-23,11,-27,3,-28,-5,-27);
       T(S[2],-7,-28,2,-31,9,-30,15,-27);T(L[4],1,-5,4,-26);
       T(S[5],-8,-28,0,-32,7,-32,13,-29);P(G,2,-34,8,-34,8,-26,2,-26);
      }
      if(k==='spear'){P(S,0,-49,5,-34,0,-26,-5,-34);T(ivory,0,-47,0,-29);P(R,-2,-26,10,-25,16,-18,0,-21)}
      if(k==='axe'){P(S,-6,-39,10,-35,17,-39,16,-25,10,-18,8,-27,-6,-30);T(ivory,15,-34,14,-26,11,-21)}
      if(k==='orb'||k==='staff'){P(k==='orb'?R:B,0,-47,7,-36,0,-28,-7,-36);T(ivory,0,-44,-4,-36,-2,-33);T(G[4],-8,-34,0,-27,8,-34)}
     }
     if(['sword','great','dagger'].includes(k)){
      const a=k==='great'?6:k==='sword'?3:2,h=k==='great'?60:k==='sword'?49:24;
      P(S,-a,8,a,8,a,h-8,0,h,-a,h-8);T(ivory,1,10,1,h-5);T(S[1],a-1,10,a-1,h-10);
      P(L,-2,-13,2,-13,2,9,-2,9);P(G,-10,4,-4,7,5,7,10,4,9,9,0,11,-9,9);P(B,0,5,3,8,0,11,-3,8);
     }
     if(k==='bow'){
      P(K,2,-43,12,-26,4,0,12,26,2,43,8,25,0,0,8,-25);T(ivory,2,-43,2,43);T(G[3],6,-9,3,0,6,9);
     }
     if(k==='lantern'){T(ink,-6,12,-3,1,3,1,6,12);P(G,-7,10,7,10,6,24,-6,24);P(ivory,-4,13,4,13,4,21,-4,21);T(L[1],0,12,0,23)}
     if(k==='compass'){gem(x,y+9,S,7);line(R[3],x-3,y+13,x+3,y+5)}
    });
   }
  }
 }
 for(const p of parts){
  p.anchor=joints[p.bone].map((n,i)=>n+(i?7:12));
 }
 const assets=slots.flatMap(s=>Object.entries(s.options).map(([value,name])=>{
  const layers=parts.filter(p=>p.match[s.key]===value);
  const colorKeys={hairStyle:['hairColor'],fringe:['hairColor'],gender:['skinTone'],eyeShape:['eyeColor'],cape:['capeColor'],outfitStyle:['outfitColor'],shoeStyle:['shoeColor']};
  return {colors:colorKeys[s.key]||[],id:s.key+':'+value,name,category:s.group,slot:s.key,directions:layers.length?[...new Set(layers.map(p=>p.path.split('/')[0]))]:directions,layers:layers.map(p=>p.path),bodies:s.key==='gender'?[value]:options('gender'),rarity:'common',unlock:null};
 }));
 writeFileSync(new URL('catalog.json',root),JSON.stringify(assets,null,1)+'\n');
 const rig={width:W,height:H,directions,joints,poses,dyes,slots,parts:parts.sort((a,b)=>a.z-b.z)};
 writeFileSync(new URL('rig.json',root),JSON.stringify(rig,null,1)+'\n');
}
