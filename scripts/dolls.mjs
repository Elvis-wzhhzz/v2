import {writeFileSync,mkdirSync} from 'node:fs';
import {slots} from './wardrobe.mjs';
export function drawDolls({root,W,H,ink,ivory,steel:S,brass:G,leather:L,shade:D,jade:J,ruby:R,blue:B,hair:A,skin:F,cloth:C,boot:K,iris:I,dyes,pixels,dot,line,box,poly,oval,png}){
 const parts=[],directions=['front','side','back'];
 const options=key=>Object.keys(slots.find(s=>s.key===key).options);
 const joints={root:[44,72],head:[44,21],chest:[44,48],armL:[27,44],armR:[61,44],handL:[22,72],handR:[66,72],legL:[36,85],legR:[52,85],footL:[33,117],footR:[55,117]};
 const poses={
  stand:{head:[1,0],armL:[0,1],handL:[0,1]},
  stride:{head:[1,0],armL:[1,0],handL:[2,-2],armR:[-1,0],handR:[-2,1],legL:[1,-1],footL:[2,-3],legR:[2,0],footR:[3,0]},
  guard:{head:[-1,1],chest:[0,1],armL:[-1,0],handL:[-1,-4],armR:[1,0],handR:[1,-4],legL:[-1,0],footL:[-3,0],legR:[1,0],footR:[2,0]}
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
   parts.push({id,path,view,bone,z,match,slot:slot?.key||'body',...extra});
  }
  function each(key,bone,z,draw,extra={}){
   for(const value of options(key))if(value!=='none')
    part(key+'-'+value,bone,z,{[key]:value},()=>draw(value),extra);
  }
  const gem=(x,y,c=B,r=3)=>{oval(G,x,y,r+1,r+1);oval(c,x,y,r,r);dot(x-1,y-1,ivory)};
  const star=(x,y,c)=>{line(c,x-2,y,x+2,y);line(c,x,y-3,x,y+3);dot(x,y,ivory)};
  const fold=(c,x,y,u,v)=>{line(c[1],x,y,u,v);line(c[4],x+1,y,u+1,v)};
  const fx=side?48:44;
  for(const cape of ['long','short'])part(cape==='long'?'mantle':'capelet','chest',rear?39:1,{cape},()=>{
   const h=cape==='long'?119:76;
   if(side){
    poly(J,35,35,46,39,38,70,31,h-3,10,h,24,76);
    for(const x of [13,19,27])fold(J,34,44,x,h-4);
    line(G[4],12,h-3,29,h-6);return;
   }
   poly(J,30,38,44,34,58,38,64,64,73,h-4,66,h,51,h-3,38,h,23,h-2,14,h,24,64);
   for(const [x,u] of [[30,18],[34,26],[40,35],[48,54],[53,63],[57,70]]){
    poly(J[1],x,43,u,h-5,u+2,h-6);line(J[3],x+1,51,u+3,h-9);
   }
   for(const d of [3,6])line(G[d===3?3:1],16,h-d,23,h-d-2,39,h-d,51,h-d-3,66,h-d,71,h-d-3);
   if(rear){line(G[4],29,48,44,63,59,48);gem(44,59);star(44,72,G[4])}
  });
  each('back','chest',rear?43:2,k=>{
   const x=side?26:44;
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
   const m=gender==='male',w=side?11:m?17:14,l=44-w,r=44+w;
   part(gender,'chest',10,{gender},()=>{
    poly(F,40,23,48,23,49,34,r,41,r-3,65,56,78,32,78,l+3,65,l,40,39,34);
    poly(F[1],40,29,48,29,48,34,43,37,40,36);line(F[4],41,34,41,37,44,39);
   });
   for(const outfitStyle of options('outfitStyle'))part(gender+'-'+outfitStyle,'chest',14,{outfitStyle,gender},()=>{
    const plate=outfitStyle==='warden'||outfitStyle==='azure',robe=outfitStyle==='scholar';
    const c=plate?outfitStyle==='azure'?B:S:outfitStyle==='leather'?L:outfitStyle==='mail'?D:outfitStyle==='shirt'?J:C;
    const hem=robe?98:outfitStyle==='shirt'?72:79,h=side?10:13;
    poly(c,l,41,37,36,44,41,51,36,r,41,r-1,52,44+h-2,65,44+h+3,hem-3,44,hem,41-h,hem-3,46-h,65,l+1,53);
    if(outfitStyle==='adventurer'){
     poly(C[1],l+3,54,44,59,r-3,53,54,61,44,64,34,61);
     line(C[4],l+4,54,44,57,r-4,52);
     for(let i=0;i<4;i++){line(L[1],42,45+i*3,46,47+i*3);line(G[4],46,45+i*3,42,47+i*3)}
    }
    if(plate){
     for(const y of [56,61,66]){poly(c,44-h,y-3,44,y,44+h,y-3,43+h,y+2,44,y+5,45-h,y+2);line(c[5],46-h,y+1,44,y+4)}
     line(S[5],l+3,44,l+5,52,44,56,r-4,52);line(G[3],l+4,43,44,48,r-4,43);
     if(outfitStyle==='azure')gem(44,49,R);
    }else{
     for(let j=0;j<4;j++)fold(c,l+4+j*6,47,36+j*5,64);
     if(outfitStyle==='mail')for(let y=42;y<66;y+=3)for(let x=l+5+(y%2)*2;x<r-3;x+=4)line(S[3],x,y,x+1,y+1,x+2,y);
     if(robe){for(const x of [32,37,50,54])fold(C,x,71,x+(x<44?-1:1)*3,93);line(G[3],30,93,44,96,58,93)}
    }
    line(G[3],42-h,hem-5,44,hem-2,46+h,hem-5);
    if(rear)line(c[1],44,41,44,66);
   });
  }
  part('collar','chest',18,{},()=>{
   poly(J,30,39,36,34,44,38,52,34,58,39,49,44,43,45,35,43);
   line(J[4],33,38,43,42,54,38);line(G[3],33,41,43,44,55,41);gem(side?54:53,40,B,2);
  });
  if(!rear){
   each('chest','chest',16,k=>{
    if(k==='crest'){gem(fx,50,R,4);line(G[4],fx-8,44,fx,54,fx+8,44);return}
    poly(L,54,39,58,42,36,69,31,66);line(L[5],54,41,33,66);line(G[4],45,51,49,54,46,58,42,55,45,51);
   });
   each('necklace','chest',21,k=>{line(G[4],35,41,fx,51,54,42);gem(fx,51,k==='jade'?J:S,2)});
  }
  each('belt','chest',22,k=>{
   const c=k==='sash'?R:L,w=side?11:14;
   poly(c,44-w,65,44+w,64,45+w,70,44,73,43-w,71);line(c[4],45-w,67,43+w,66);
   if(!rear){box(ink,fx-4,65,9,7);box(G[4],fx-3,66,7,5);box(c[1],fx-2,67,5,3);dot(fx+2,68,ivory)}
   for(const d of [-1,1])box(G[2],44+d*(w-2),66,2,5);
  });
  each('waist','chest',24,k=>{
   const x=side?39:rear?33:54;
   if(k==='flask'){oval(B,x,77,5,6);box(G[2],x-2,70,5,3);star(x-1,76,ivory)}
   if(k==='pouch'){poly(K,x-7,69,x+6,68,x+8,81,x-6,83);line(ink,x-6,73,x,76,x+6,72);gem(x,76,G,1)}
   if(k==='key'){oval(G,x,72,3,4);line(G[4],x,75,x,83,x+3,83);dot(x,72,ink)}
  });
  for(const d of [-1,1]){
   const right=d===1,b=right?'R':'L',sign=rear?-d:d;
   const hip=44+sign*(side?4:8),x=44+sign*(side?7:11),foot='foot'+b,leg='leg'+b;
   const hem=side?1:sign;
   const piece=(key,bone,z,draw)=>{
    for(const k of options(key))if(k!=='none')part(key+b+'-'+k,bone,z,{[key]:k},()=>draw(k));
   };
   part(leg,leg,4,{},()=>poly(F,hip-6,72,hip+6,72,x+5,99,x+4,130,x-4,130,x-5,98));
   piece('lower',leg,5,k=>{
    const c=k==='armor'?S:D,y=k==='shorts'?87:k==='skirt'?91:111;
    poly(c,hip-8,70,hip+8,70,x+6,y-1,x-6,y);
    line(c[4],hip-5,78,x-4,y-3);line(c[1],hip+3,77,x+5,y-1);
    if(k==='armor')for(const a of [84,90,96])line(G[3],x-5,a,x,a+2,x+5,a);
   });
   piece('knee',leg,9,k=>{
    const c=k==='steel'?S:L;
    poly(c,x-6,94,x,91,x+6,94,x+6,101,x,105,x-6,101);
    line(rear?L[1]:c[5],x-4,96,x,93,x+4,96);line(G[3],x-5,100,x,103,x+5,100);
   });
   piece('shoeStyle',foot,7,k=>{
    const c=k==='greaves'?S:k==='sandal'?F:K,y=['sandal','loafer'].includes(k)?123:104;
    const toe=x+hem*(rear?7:side?17:13);
    if(hem>0)poly(c,x-5,y,x+5,y,x+5,125,toe,130,toe,135,x-hem*6,135,x-hem*5,125);
    if(hem<0)poly(c,x+5,y,x-5,y,x-5,125,toe,130,toe,135,x+6,135,x+5,125);
    line(ink,x-hem*6,134,toe,134);line(L[2],x-hem*5,133,toe-hem,133);
    line(c[5],x-hem*2,125,x+hem*4,129,toe-hem*2,130);
    for(const a of [y+1,y+4])line(k==='sandal'?K[1]:G[2],x-5,a,x+5,a+1);
    if(k==='sandal')line(K[2],x+hem*4,127,x+hem*7,132);
    if(y<120){fold(c,x-3,111,x-3,122);line(c[1],x-4,121,x+4,119)}
   });
   piece('shin',foot,8,k=>{poly(k==='steel'?S:G,x-5,106,x+5,106,x+4,118,x,123,x-4,118);line(ivory,x-2,108,x-1,118)});
   const hand='hand'+b,arm='arm'+b,hx=side?right?56:60:44+22*sign,ax=side?right?42:51:44+17*sign;
   const near=!side||right,az=near?25:3,hz=near?55:8;
   const elbow=side?ax+1:ax+sign*4;
   part(arm,arm,az,{},()=>{
    poly(C,ax-5,41,ax+5,41,elbow+5,57,hx+4,70,hx-4,71,elbow-5,58);
    line(C[4],ax-3,45,elbow-3,55);line(C[0],elbow-4,56,elbow+3,54);
   });
   piece('shoulder',arm,az+1,k=>{
    const c=k==='fur'?K:k==='gilt'?G:S;
    poly(c,ax-7,45,ax-5,40,ax,37,ax+6,40,ax+8,47,ax+2,51,ax-7,48);
    line(c[5],ax-5,43,ax,39,ax+4,41);line(G[3],ax-6,46,ax+2,49,ax+6,46);
    if(k==='fur')for(let n=-5;n<7;n+=3)poly(K,ax+n-2,43,ax+n+2,42,ax+n,51+n%2);
    else{
     line(c[1],ax+3,40,ax+3,46,ax+1,48);
     line(c[4],ax-3,42,ax-3,46,ax+1,48);
     dot(ax,46,ivory);line(S[1],ax-5,48,ax,51,ax+6,49)}
   });
   piece('bracer',arm,az+2,k=>{
    const c=k==='steel'?S:k==='silk'?J:L;
    if(side)poly(c,elbow-4,60,elbow+3,54,hx+5,67,hx-3,73);
    else poly(c,elbow-5,56,elbow+5,54,hx+5,68,hx-4,69);
    for(const y of [0,4,8]){const a=Math.round(elbow+(hx-elbow)*y/12);line(y?c[4]:G[4],a-3,side?61+y:58+y,a+4,56+y)}
   });
   piece('gloves',hand,hz,k=>{
    const c=k==='plate'?S:k==='bare'?F:K;
    poly(c,hx-4,68,hx+4,67,hx+5,73,hx+3,78,hx-3,78,hx-5,75);
    for(let i=0;i<3;i++)line(c[1],hx-3,71+2*i,hx+2,72+2*i);
    line(c[4],hx-4,71,hx-2,69,hx+1,69);dot(hx-3,73,c[5]);
   });
   piece('ring',hand,hz+1,k=>{line(G[4],hx,72,hx,75);dot(hx,73,k==='ruby'?R[3]:ivory)});
  }
  part('skirt','chest',15,{lower:'skirt'},()=>{
   poly(C,31,69,57,69,65,89,44,92,23,89);
   for(let x=26;x<64;x+=6)fold(C,44+Math.round((x-44)*.65),72,x,88);
   line(G[4],25,87,44,90,63,87);
  });
  // Heads share eye, ear and temple landmarks. The profile has a projecting nose and a recessed jaw.
  if(!rear){
   for(const gender of options('gender'))for(const jaw of options('jaw'))part(gender+'-face-'+jaw,'head',30,{jaw,gender},()=>{
    const m=gender==='male',j=(jaw==='wide'?2:jaw==='narrow'?-1:0)+(m?1:0);
    if(side){
     poly(F,34,12,50,8,55,14,55,22,57,25,55,27,54,32,49-j,33,39,28,34,22);
     poly(F[4],40,16,53,13,54,21,52,25,54,29,51,31,43,27);
     line(F[2],41,26,48,31,53,31);return;
    }
    poly(F,34,14,41,9,50,10,55,15,53,24,50+j,28,46+(m?2:0),32,42-(m?2:0),32,38-j,28,35,23);
    poly(F[4],36,16,44,13,52,16,51,24,48,28,46,30,42,30,37,25);
    poly(F[3],49,16,52,18,51,25,48,28,46,30,49,25);
    line(F[5],38,18,41,16,46,16);line(F[5],38,25,41,25);
    if(m)line(F[2],36,24,38-j,27,41,31,47,31,50+j,27,52,24);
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
   const eyes=side?[51]:[39,49];
   each('cheek','head',32,k=>{for(const x of eyes){
    const u=side?47:x;line(k==='blush'?R[4]:k==='sculpt'?F[2]:F[3],u-1,25,u+1,25);if(k==='blush')dot(u,26,R[4])
   }});
   for(const eyeShape of options('eyeShape'))for(const eyeSize of options('eyeSize'))for(const pupil of options('pupil')){
    part('eye-'+[eyeShape,eyeSize,pupil].join('-'),'head',33,{eyeShape,eyeSize,pupil},()=>{
     for(const x of eyes){
      const d=x===39||side?-1:1,y=eyeSize==='large'?20:21,h=eyeSize==='small'?2:eyeSize==='large'?4:3;
      if(eyeShape==='wink'&&d===-1){line(ink,x-2,22,x,21,x+2,22);continue}
      box(0xfff2da,x-2,y,5,h);box(I[1],x-1,y,3,h);line(I[3],x-1,y+h-1,x+1,y+h-1);
      line(ink,x,y,x,y+(pupil==='slit'?h-1:h-2));if(pupil==='round')dot(x+1,y,ink);
      if(pupil==='star')line(ivory,x-1,y+1,x+1,y+1);
      const tip=eyeShape==='sharp'?-1:eyeShape==='gentle'?1:0;
      line(ink,x-2*d,y,x-d,y-1,x+d,y-1,x+3*d,y-1+tip);
      dot(x-1,y,0xffffff);dot(x+2*d,y+h-1,F[3]);dot(x+1,y+1,I[0]);
     }
    });
   }
   each('lash','head',34,k=>{for(const x of eyes){const d=x===39||side?-1:1;line(ink,x+d,20,x+3*d,k==='wing'?19:20);if(k==='wing')dot(x+3*d,21,ink)}});
   each('browStyle','head',35,k=>{for(const x of eyes){
    const d=x===39||side?-1:1;line(A[0],x-3*d,k==='determined'?19:18,x+d,k==='arch'?16:k==='straight'?18:17,x+3*d,18);
   }});
   each('nose','head',34,k=>{
    if(side){line(F[2],54,22,k==='broad'?58:56,25,54,26);dot(54,24,k==='slim'?F[4]:F[5]);return}
    line(F[2],45,23,45,25,44,26);dot(44,24,F[5]);if(k==='broad')line(F[1],43,25,46,25);if(k==='slim')line(F[4],45,23,45,24);
   });
   const lipX=side?53:44;
   each('lip','head',34,k=>line(k==='rose'?R[3]:k==='plum'?R[1]:F[3],lipX-1,29,lipX+1,29));
   each('mouthStyle','head',35,k=>{
    const x=lipX;
    line(F[0],x-2,28,x+2,28);
    if(k==='smile')dot(x+(side?-2:3),27,F[0]);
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
  const earXs=side?[41]:[34,54];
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
  for(const hairStyle of options('hairStyle')){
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
    if(k==='swept'&&!rear){
     poly(A,30,17,30,12,36,6,44,4,48,7,41,11,36,17,32,22);
     line(A[4],31,14,35,9,42,6,46,6);line(A[5],33,12,36,10,38,10);
     line(A[1],32,18,38,13,41,9);line(A[3],34,16,36,14,40,12);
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
    if(k==='swept'&&!rear){
     poly(A,30,17,30,12,36,6,44,4,48,7,41,11,36,17,32,22);
     line(A[4],31,14,35,9,42,6,46,6);line(A[5],33,12,36,10,38,10);
     line(A[1],32,18,38,13,41,9);line(A[3],34,16,36,14,40,12);
    }
   });
  }
  if(!rear)each('fringe','head',41,k=>{
   const x=side?51:44;
   if(k==='swept'||k==='part'){
    lock(x,8,x-9,18,4);lock(x+2,8,x+(k==='part'?8:-5),17,3);
    if(!side)lock(49,9,54,18,3);
   }else for(let i=0;i<(side?3:5);i++)lock(x+(side?-5:-8)+4*i,10,x+(side?-6:-9)+4*i,k==='blunt'?17:15+i%3*2,2);
  });
  each('hat','head',52,k=>{
   if(k==='helmet'){
    poly(S,28,18,31,9,37,4,48,3,55,6,60,15,59,18,44,15);
    line(S[5],31,13,35,7,41,5);line(G[3],29,16,44,13,59,16);
    if(!rear)gem(side?56:44,12,B,4);else box(K[1],38,13,13,4);
   }
   if(k==='band'){poly(R,30,12,44,10,58,12,58,15,44,14,30,16);line(R[4],31,13,46,11)}
   if(k==='crown'){poly(G,30,7,37,12,44,2,51,12,58,7,56,16,32,16);gem(fx,13,R,2)}
   if(k==='hat'){poly(K,29,14,36,3,52,4,58,14);poly(L,22,16,43,11,66,15,59,18,43,15,26,19);line(G[4],31,12,44,10,56,12)}
   if(k==='hood'){
    poly(J,26,37,28,15,34,5,45,1,57,8,61,23,62,38,...(rear?[46,44]:[55,33,55,16,45,10,34,17,34,32]));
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
   const x=side?68:rear?69:19;
   if(k==='shield')poly(S,x-13,60,x,56,x+13,60,x+10,82,x,94,x-10,82);
   else oval(S,x,73,14,15);
   oval(J,x,72,10,11);gem(x,72,G,5);line(G[5],x-8,67,x,63,x+8,67);
  });
  for(const toolStyle of options('toolStyle'))if(toolStyle!=='none'){
   for(const carry of ['hand','back']){
    const stowed=carry==='back';
    const x=stowed?side?19:44:side?56:rear?22:66;
    const y=stowed?53:72;
    const sign=rear?-1:1;
    // Draw the working edge in profile and incline stowed weapons across the back.
    function path(fn,c,...p){
     const pts=[];
     for(let i=0;i<p.length;i+=2){
      const v=p[i+1];
      pts.push(x+sign*Math.round(p[i]*(side?.8:1)-(stowed&&!side?v*.48:side&&!stowed&&v<0?v*.26:0)),y+v);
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
       P(S,-12,-23,-7,-29,0,-33,7,-33,15,-29,19,-23,10,-27,3,-28,-5,-27);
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
  const slot=slots.find(s=>s.key===p.slot);
  p.anchor=joints[p.bone].map((n,i)=>n+(i?7:12));
  p.name=slot?.options[p.match[p.slot]]||p.id;
 }
 const assets=slots.flatMap(s=>Object.entries(s.options).map(([value,name])=>{
  const layers=parts.filter(p=>p.match[s.key]===value);
  const colorKeys={hairStyle:['hairColor'],fringe:['hairColor'],gender:['skinTone'],eyeShape:['eyeColor'],cape:['capeColor'],outfitStyle:['outfitColor'],shoeStyle:['shoeColor']};
  return {colors:colorKeys[s.key]||[],id:s.key+':'+value,name,category:s.group,slot:s.key,directions:layers.length?[...new Set(layers.map(p=>p.view))]:directions,layers:layers.map(p=>p.path),bodies:options('gender'),rarity:'common',unlock:null};
 }));
 writeFileSync(new URL('catalog.json',root),JSON.stringify(assets,null,1)+'\n');
 const rig={width:W,height:H,directions,joints,poses,dyes,slots,parts:parts.sort((a,b)=>a.z-b.z)};
 writeFileSync(new URL('rig.json',root),JSON.stringify(rig,null,1)+'\n');
}
