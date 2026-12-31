// Item art uses the same stepped ramps and one-pixel outlines as the surveyor.
import {readFileSync} from 'node:fs';
export function drawItems({dot,line,box,poly,oval,palette,ink,ivory,steel:S,brass:G,leather:L,jade:J,ruby:R,blue:B,shade:D,save}){
 const P=palette('331955 5b2683 8d39c1 b96deb e5a0ff ffdeff');
 const I=palette('304569 537ba7 78aaca a2dbea cef4f9 ffffff');
 const T=palette('123040 195060 1e8284 39bbb2 83ebd5 e4fff3');
 const A=palette('63322d 985136 d57c31 ffad31 ffdd6d fff5c1');
 const K=palette('161627 242438 3d4159 656985 9cabc7 e0faff');
 const pink=palette('662746 a84068 db6481 f58e99 fbbfaf fff3dd');
 const gemColors={r:R,b:B,g:J,y:A,p:P,k:K};
 function rect(c,x,y,w,h){
  box(ink,x,y,w,h);box(c[2],x+1,y+1,w-2,h-2);
  box(c[4],x+1,y+1,w-2,1);box(c[3],x+1,y+2,1,h-3);
  box(c[1],x+1,y+h-2,w-2,1);
 }
 function rod(c,x,y,u,v){
  for(let i=-2;i<=2;i++)line(i===-2||i===2?ink:c[2-i],x+i,y,u+i,v);
 }
 function star(x,y,c=ivory){line(c,x-1,y,x+1,y);line(c,x,y-1,x,y+1)}
 function gem(c,form){
  const cuts={r:[3,8,8,2,16,2,21,8,20,16,12,22,4,16],b:[1,9,6,3,18,3,23,9,12,22],
    g:[5,5,9,1,15,1,19,5,19,18,15,22,9,22,5,18],y:[12,1,22,11,12,22,2,11],
    p:[12,1,20,7,18,17,12,22,5,17,4,7],k:[8,2,16,2,22,8,22,16,16,22,8,22,2,16,2,8]};
  poly(c,...cuts[form]);
  const inset=form==='g'?3:form==='p'?2:0;
  const a=6+inset,b=18-inset;
  poly(c[2],a,9,12,5,b,9,b-2,15,12,18,a+2,15);
  poly(c[4],a,9,12,5,b,9,12,11);
  poly(c[1],12,11,b,9,b-2,15,12,18);
  line(c[5],a,10,a+2,15,12,18);line(c[3],12,18,b-2,15);
  star(a+1,8,0xffffff);dot(b-2,14,c[5]);
 }
 for(const [form,c] of Object.entries(gemColors)){
  save('gem_'+form,()=>gem(c,form));
  save('shard_'+form,()=>{
   poly(c,2,19,4,8,12,3,11,13,7,20);line(c[5],5,9,10,5);
   poly(c,10,20,14,13,21,11,18,19);line(c[4],12,19,16,15);star(17,6,c[4]);
  });
 }
 function dial(c,hand=true){
  oval(G,12,13,10,10);oval(c,12,13,8,8);
  for(const [x,y] of [[12,7],[12,19],[6,13],[18,13]])dot(x,y,ivory);
  if(hand){line(ink,12,8,12,13,16,15);dot(12,13,G[5])}
  else{poly(R[4],8,17,11,12,17,8,13,14);line(ivory,9,17,12,13)}
 }
 function wheel(c){
  oval(c,12,12,10,10);oval(D,12,12,7,7);
  for(let i=0;i<8;i++)line(c[3],12,12,12+Math.round(6*Math.cos(i*Math.PI/4)),12+Math.round(6*Math.sin(i*Math.PI/4)));
  oval(G,12,12,3,3);
 }
 function jar(c){
  rect(L,9,1,6,5);rect(I,7,5,10,3);poly(I,9,7,15,7,16,10,21,15,19,21,5,21,3,15,8,10);
  poly(c,5,14,19,14,18,20,6,20);line(I[5],7,13,6,16,7,18);dot(14,16,c[5]);
 }
 function can(c){rect(S,5,5,14,17);rect(c,6,9,12,9);rect(K,7,2,10,4);star(11,13);dot(15,15,c[4])}
 function crystal(c){poly(c,3,18,2,9,7,13,9,5,14,1,16,11,21,6,20,17,12,22);line(c[5],10,6,10,16,5,13);line(c[1],13,18,16,11);star(13,6)}
 function core(c){oval(S,12,12,10,10);oval(D,12,12,8,8);oval(c,12,12,6,6);star(10,10);for(const x of [4,19])box(G[4],x,11,2,3)}
 function twig(c){rod(L,5,21,16,4);line(L[4],9,15,5,11,4,6);line(L[2],10,14,18,13,21,8);if(c){oval(c,17,5,4,3);oval(c,5,8,3,4);oval(c,18,12,4,2)}}
 function feather(c){poly(c,5,18,4,12,9,5,21,2,18,10,13,12,16,13,9,18);line(G[3],2,22,18,5);line(c[5],7,11,10,7,15,5)}
 function bell(c){oval(G,12,5,3,4);oval(G,12,19,3,3);poly(c,2,19,5,14,6,8,10,5,14,5,18,8,19,15,22,19);line(ivory,8,9,7,14);line(G[4],5,17,18,17)}
 function hourglass(c){poly(I,5,4,19,4,17,9,13,12,18,17,19,21,5,21,6,17,11,12,7,9);poly(c[3],8,7,16,7,12,12);poly(c[3],7,19,12,15,17,19);rect(G,4,2,17,4);rect(G,4,19,17,4)}
 function plate(c){poly(c,2,8,14,2,22,11,22,15,9,21,2,12);line(c[5],3,9,10,17,21,12);line(ink,10,18,10,20);dot(13,6,ivory)}
 function seed(c){poly(c,5,10,12,2,19,10,20,16,16,21,9,21,4,16);line(c[5],10,7,7,12,7,15,9,18);star(14,13)}
 function heart(c){poly(c,2,7,6,3,10,3,12,6,15,3,19,3,22,7,21,13,12,22,3,13);line(G[4],3,13,12,21,20,13);star(7,7);poly(c[5],10,12,12,8,14,12,12,16)}
 function shell(c){poly(c,4,16,1,10,3,6,8,3,16,3,21,6,23,11,20,16,13,20,9,20);for(const x of [4,8,12,16,20])line(c[1],x,x===4||x===20?8:5,12,18);line(c[5],6,6,9,4,14,4)}
 function chest(c){rect(c,2,6,20,15);rect(G,2,10,20,4);box(c[1],5,7,2,13);box(c[1],17,7,2,13);rect(G,9,10,6,7);dot(12,13,ink)}
 function ticket(c){rect(c,2,6,20,13);box(c[5],5,9,7,2);line(c[0],5,14,11,14);for(let y=7;y<18;y+=3)dot(15,y,ink);box(0,1,11,3,3);box(0,20,11,3,3)}
 function spark(c){poly(c,12,1,15,9,22,12,15,15,12,22,9,15,1,12,9,9);star(12,12)}
 function crown(c){poly(c,2,5,8,11,12,2,16,11,22,5,19,20,5,20);line(c[5],5,17,18,17);oval(R,12,14,2,3)}
 function gram(c){rect(L,3,16,20,6);line(G[4],17,15,18,10,12,7);poly(c,2,3,10,3,16,9,14,12,5,14);oval(c,5,8,4,6);oval(D,5,8,2,4);dot(17,19,ivory)}
 function boxTech(c){rect(K,2,5,20,16);rect(c,4,7,11,9);box(c[5],5,9,6,1);oval(G,18,11,2,2);line(S[4],6,18,17,18)}
 function lens(c){oval(S,12,12,10,10);oval(c,12,12,8,8);line(c[5],6,11,9,7,13,6);star(15,15)}
 function gear(c){for(let j=0;j<8;j++){const t=j*Math.PI/4;rect(c,10+Math.round(9*Math.cos(t)),10+Math.round(9*Math.sin(t)),4,4)}oval(c,12,12,9,9);oval(0,12,12,4,4)}
 function cloud(c){for(const [x,y,r] of [[7,14,5],[14,11,7],[17,16,4],[10,17,4]])oval(c,x,y,r,r-1)}
 function heartPlant(c){rect(L,6,14,13,8);oval(L,12,14,8,3);line(J[4],12,15,12,7);oval(c,7,8,5,3);oval(c,16,5,5,3);line(c[5],4,7,10,9)}
 function hammer(c){rod(L,6,21,15,7);poly(c,3,3,10,2,18,6,22,14,14,10,8,6);line(c[5],6,3,11,4,17,7)}
 function fork(c){rod(c,6,20,13,10);for(let t=0;t<3;t++)line(c[4],10+t*3,8+t*2,15+t*3,1+t*2);line(c[2],10,8,16,12)}
 // Ordered by item names, not the shuffled discovery order in the encyclopedia.
 const art={
  轮胎(){oval(D,12,12,10,10);oval(S,12,12,6,6);oval(0,12,12,4,4);line(K[4],4,10,7,5,11,4)},
  钢板:()=>plate(S),
  真皮座椅(){rect(L,3,2,10,15);rect(L,4,12,17,8);rect(D,5,19,14,4);line(L[5],6,5,6,11)},
  V8发动机(){rect(S,4,7,16,12);for(let i=0;i<4;i++)rect(K,4+i*4,3,4,6);rect(R,1,11,6,5);wheelSmall(14,14)},
  红色喷漆:()=>can(R),温室种子:()=>heartPlant(J),
  弧形玻璃(){poly(I,2,16,5,7,11,3,17,4,22,12,18,20,12,16,6,20);line(I[5],6,12,10,7,16,6);star(15,11)},
  营养土(){poly(L,5,3,19,3,17,9,21,17,19,22,4,22,2,17,6,9);oval(D,12,6,7,3);box(G[3],6,10,12,2);oval(J,9,15,3,2);oval(J,15,14,3,2);line(J[5],12,16,12,19)},
  灌溉核心:()=>core(T),翡翠能源芯片(){for(const x of [3,17])for(let j=5;j<=18;j+=4)box(G[4],x-1,j,5,2);rect(J,5,3,14,18);rect(D,8,7,8,9);star(11,11,T[4])},
  潜航舱门(){lens(B);for(const x of [3,19])rect(G,x-1,9,4,7)},
  钛合金外壳:()=>plate(I),声呐阵列(){dial(J,false);line(J[5],12,13,8,7,5,10,12,13);star(15,14)},
  核动力泵(){boxTech(T);wheelSmall(9,12)},冰川蓝涂层:()=>can(B),
  沙漏齿轮:()=>gear(G),黄铜飞轮:()=>wheel(G),永动润滑油:()=>jar(A),光热核心:()=>core(A),太阳金漆:()=>can(G),
  旧电影票:()=>ticket(P),棱镜幕布(){rect(P,3,4,18,16);rect(G,1,2,22,4);line(P[4],5,7,18,17);star(14,10)},
  紫水晶音轨(){rect(P,2,6,20,13);for(const x of [7,16])oval(K,x,12,4,4);line(I[4],7,14,16,14)},
  全息主机:()=>boxTech(P),梦境核心:()=>core(P),
  月球螺丝(){rod(S,5,20,17,6);plateSmall(15,6);for(let x=6;x<14;x+=3)line(I[4],x-2,23-x,x+2,25-x)},
  隔热钢板:()=>plate(K),沉默黑匣子:()=>chest(K),引力透镜:()=>lens(P),时空核心:()=>core(K),
  纸杯(){poly(I,5,6,19,6,17,21,8,21);oval(I,12,6,8,3);line(R[4],7,13,17,13)},
  橡果(){oval(L,12,13,7,9);oval(G,12,7,9,4);line(L[4],12,5,15,1)},
  鱼骨(){rod(I,4,19,17,6);for(let x=8;x<15;x+=3)line(I[4],x-3,19-x,x+3,27-x);oval(I,17,6,5,4);dot(18,5,ink)},
  断钥匙(){oval(G,7,8,6,6);oval(0,7,8,3,3);poly(G,10,12,13,9,16,12,12,15);rect(G,16,16,5,5)},
  瓶盖:()=>gear(R),船票:()=>ticket(B),
  筷子(){rod(L,4,21,11,2);rod(G,9,21,19,4)},螺丝(){rod(S,5,20,17,6);plateSmall(16,6)},
  纽扣(){oval(pink,12,12,9,9);for(const x of [9,14])for(const y of [9,14])box(ink,x,y,2,2)},
  树枝:()=>twig(),海螺:()=>shell(pink),
  旧手套(){poly(L,4,9,8,11,8,4,18,4,20,14,17,20,9,21,2,12);for(let x=11;x<18;x+=3)line(ink,x,4,x,10);rect(S,8,17,11,5)},
  橡皮(){plate(pink);poly(B,2,8,8,5,15,14,9,18)},
  蜡烛(){rect(I,8,10,9,12);poly(A,8,7,13,1,16,7,12,11);dot(12,7,ivory)},
  茶包(){poly(G,3,9,7,5,12,5,16,9,16,21,3,21);line(ivory,10,6,11,2,20,2,20,10);rect(J,17,9,6,6)},
  弹珠:()=>lens(T),邮票(){rect(I,4,2,16,20);rect(B,6,5,12,14);star(12,12);line(I[4],7,17,15,15)},
  尺子(){poly(G,2,18,17,2,22,6,6,22);for(let i=0;i<5;i++)line(ink,4+i*3,17-i*3,6+i*3,19-i*3)},
  磁铁(){oval(R,12,12,10,10);oval(0,12,12,4,4);box(0,1,1,22,11);rect(S,2,6,6,7);rect(S,16,6,6,7)},
  羽毛:()=>feather(I),鞋带(){for(const x of [7,17]){oval(R,x,9,5,4);oval(0,x,9,3,2)}line(R[4],4,20,12,10,20,19);box(G[3],10,9,4,4)},
  粉笔:()=>rod(I,5,20,18,4),骰子(){rect(I,4,4,16,16);for(const x of [8,15])for(const y of [8,15])box(ink,x,y,2,2);box(R[3],11,11,2,2)},
  木勺(){rod(L,4,20,15,8);oval(L,16,7,5,6);oval(L[1],16,7,3,4)},
  烟花棒(){line(S[4],4,22,14,9);star(14,8,G[5]);star(8,5,R[4]);star(19,13,T[4]);line(G[3],17,5,20,2)},
  口香糖:()=>ticket(pink),塑料鸭(){oval(A,11,15,10,6);oval(A,15,8,6,6);dot(16,7,ink);box(R[4],18,10,5,2);oval(G,8,14,5,3)},
  发条:()=>wheel(S),碎镜片(){poly(I,3,8,17,2,21,12,11,20,13,13,7,14);star(10,8)},
  糖纸(){poly(pink,1,6,12,12,22,6,22,18,12,12,1,18);oval(R,12,12,6,5);star(11,10)},
  空电池(){rect(K,6,4,12,18);rect(S,9,1,6,4);box(R[4],8,17,8,3);line(ivory,10,8,14,8)},
  地图角(){poly(G,3,3,22,7,13,11,13,17,4,21);line(R[1],6,7,10,11);line(R[1],10,7,6,11)},
  泡泡糖:()=>lens(pink),旧铃铛:()=>bell(G),
  饼干屑(){for(const [x,y,r] of [[8,9,6],[16,16,5],[18,5,2],[4,19,2]]){oval(A,x,y,r,r);dot(x,y,L[1])}},
  标签(){poly(I,3,12,12,3,20,3,20,11,11,20);oval(ink,16,7,2,2);line(R[2],6,10,12,16)},
  别针(){line(S[5],4,18,15,4,20,5,21,9,8,21,4,18);rod(S,6,19,16,8);oval(G,17,5,3,3)},
  纸皇冠:()=>crown(G),断耳机(){oval(K,12,12,10,10);oval(0,12,12,7,7);box(0,0,14,24,9);rect(S,2,12,6,8);rect(R,16,14,6,8)},
  沙漏盖:()=>plate(G),迷你风扇(){for(const [x,y] of [[8,6],[17,9],[15,17],[6,15]])oval(T,x,y,5,4);oval(S,12,12,3,3)},
  不锈钢叉:()=>fork(S),过期徽章(){poly(R,5,20,9,9,15,9,20,20,12,17);oval(G,12,9,8,8);star(12,8)},
  空墨盒:()=>can(K),指南针:()=>dial(T,false),
  望远镜(){rod(G,5,18,17,5);rod(G,8,20,20,7);oval(B,17,6,5,5);oval(K,6,19,4,3)},
  潜水镜(){for(const x of [6,17]){oval(S,x,12,6,6);oval(B,x,12,4,4);dot(x,10,ivory)}},
  铜制怀表(){rect(G,9,0,6,5);dial(G)},古董留声机:()=>gram(G),海盗罗盘:()=>dial(L,false),
  树脂琥珀:()=>gem(A,'k'),银质餐叉:()=>fork(I),
  水晶烟灰缸(){rect(S,3,10,18,10);oval(I,12,10,10,5);oval(K,12,10,7,3);star(5,13)},
  旅行打字机(){rect(I,5,2,14,11);rect(D,2,10,20,11);for(let y=12;y<20;y+=3)for(let x=5;x<=18;x+=3)box(S[4],x,y,2,2)},
  老式照相机(){rect(S,4,4,8,5);rect(L,1,7,22,14);oval(S,13,14,6,6);oval(B,13,14,4,4);star(12,12)},
  黄铜门牌:()=>ticket(G),观星地图(){ticket(K);star(8,12);star(14,9,T[4])},
  潜艇茶壶(){oval(G,17,12,6,6);oval(0,17,12,4,4);poly(G,1,8,11,14,10,18);oval(G,11,14,8,7);rect(G,6,5,10,4)},
  鲸歌唱片(){oval(K,12,12,10,10);oval(B,12,12,4,4);dot(12,12,ink);line(S[3],5,12,8,6,12,5)},
  古树年轮片(){for(const r of [10,7,4,2])oval(L,12,12,r,r)},月光灯罩(){poly(I,3,18,8,5,16,5,21,18);oval(A,12,18,9,3)},
  失落奖杯(){oval(G,12,8,10,6);oval(0,12,8,8,4);poly(G,5,3,19,3,16,12,12,16,8,12);rect(G,10,13,5,7);rect(L,5,19,14,4)},
  海底邮筒(){oval(B,12,7,7,5);rect(B,5,7,15,15);box(D[0],7,9,10,3);box(G[4],9,15,6,3)},
  风暴玻璃球:()=>lens(B),雕花木盒:()=>chest(L),旧式打孔器(){rect(S,2,16,20,5);poly(K,3,7,21,3,20,9,5,14);rect(S,14,9,4,8)},
  珊瑚胸针:()=>twig(pink),云纹瓷盘:()=>lens(I),
  机械怀炉(){boxTech(L);oval(A,10,12,5,5)},深海留声机:()=>gram(B),星尘沙漏:()=>hourglass(P),
  会梦见火山的石像(){poly(S,6,3,19,2,18,20,5,22,8,15,3,15);line(ink,8,9,16,9);box(A[4],9,10,2,2);line(ink,8,17,14,17)},
  鲸骨提琴(){oval(I,8,16,6,6);oval(I,12,11,5,5);rod(L,8,17,18,3);line(G[5],8,17,18,3)},
  永不干涸墨水:()=>jar(K),古树心脏标本:()=>heart(J),雷暴收音机(){line(I[4],6,9,17,1);boxTech(B)},
  时间旅行雨伞(){rod(S,9,22,12,6);poly(P,1,10,5,5,12,2,19,6,23,13,15,10,11,12,7,9)},
  隐形船锚(){oval(S,12,5,4,4);oval(0,12,5,2,2);rod(S,12,8,12,21);poly(S,2,12,12,19,22,12,20,18,12,22,4,18)},
  梦境放映机(){boxTech(P);oval(S,7,5,4,4);oval(S,16,5,4,4);oval(B,17,13,5,4)},
  极光织布机:()=>loom(T),陨石咖啡磨(){chest(G);oval(L,12,6,7,4);line(S[5],12,5,12,2,20,2)},
  迷雾记忆瓶:()=>jar(P),会预言的怀表:()=>dial(P),龙息暖炉(){boxTech(R);oval(A,10,11,5,6);star(10,11)},
  第七码头船钟:()=>bell(L),彗星织机:()=>loom(P),雪球:()=>oval(I,12,12,9,9)
 };
 function loom(c){rect(L,2,3,20,18);box(c[1],5,6,14,12);for(let x=6;x<19;x+=3)line(c[4],x,6,x,17);line(G[5],4,14,19,10)}
 function wheelSmall(x,y){oval(S,x,y,4,4);oval(K,x,y,2,2)}
 function plateSmall(x,y){oval(S,x,y,6,4);line(ink,x-3,y+1,x+2,y-2)}
 const source=readFileSync(new URL('../public/js/game-core.js',import.meta.url),'utf8');
 const recipes=JSON.parse(source.match(/var WILD_JUNK_RECIPES=(.*);/)[1]);
 const fillers=JSON.parse(source.match(/var WILD_JUNK_FILLERS=(.*);/)[1]);
 function junk(id,name){
  if(!Object.hasOwn(art,name))throw Error('Missing junk sprite for '+name);
  save(id,art[name]);
 }
 for(const recipe of recipes)for(const p of recipe.parts)junk(p.id,p.shortName);
 for(const [tier,entries] of Object.entries(fillers))entries.forEach(([name],i)=>junk('junk_filler_'+tier+'_'+String(i+1).padStart(2,'0'),name));
 junk('snowball','雪球');
 const exhibits={
  shell:()=>shell(I),pink_sand(){cloud(pink);star(13,9)},
  jellyfish(){for(let x=5;x<20;x+=4)line(P[4],x,12,x-2,17,x,21);oval(pink,12,9,10,7);line(ivory,6,8,9,5,14,5)},
  pearl(){shell(B);oval(I,12,13,6,6);star(10,11)},
  wreck(){poly(L,2,12,21,14,17,20,8,21);rod(L,10,14,7,3);line(I[4],7,3,16,11)},
  sail(){poly(L,1,16,22,16,18,21,6,21);poly(I,11,1,11,15,2,15);poly(B,13,3,21,14,13,14)},
  water_seed:()=>seed(B),waterheart:()=>heart(B),moss(){cloud(J);twig(J)},
  glow_cap(){rect(I,9,11,6,11);poly(T,1,13,4,7,10,3,16,4,22,13);star(10,7);dot(15,9,ivory)},
  dew_bead(){oval(J,12,15,10,7);seed(T)},
  butterfly(){for(const x of [5,18]){oval(P,x,8,5,7);oval(B,x,16,4,5);star(x,8)}rect(G,10,6,4,13)},
  root_remnant(){twig(J);line(L[4],3,20,11,13,18,21);line(G[3],6,21,11,14,11,22)},
  treant_arm(){twig();oval(L,8,15,6,7);line(J[4],6,14,10,16);star(6,10)},
  wood_seed:()=>seed(J),woodheart(){heart(J);line(G[5],4,10,12,17,20,10)},
  storm_feather:()=>feather(P),storm_chime(){line(T[4],12,13,11,22);oval(B,12,9,9,7);rect(G,6,13,12,4);star(8,7)},
  storm_compass:()=>dial(P,false),storm_vane(){rod(G,12,7,12,21);poly(T,2,5,15,7,15,3,22,8,15,13,15,10,2,12,6,8)},
  storm_core(){core(B);star(16,15)},storm_needle(){rod(I,4,20,17,4);oval(P,16,6,4,4);star(15,5)},
  storm_seal(){poly(A,11,1,20,1,14,9,20,9,5,23,10,13,4,13)},
  stormheart:()=>heart(P),xmas_bell(){bell(A);box(R[3],7,6,10,3)},
  xmas_candy(){oval(R,12,8,7,7);oval(0,12,8,3,3);box(0,9,10,11,6);rect(R,5,8,5,15);for(let y=10;y<21;y+=4)line(ivory,6,y,8,y-2)},
  xmas_wreath(){oval(J,12,12,10,10);oval(0,12,12,5,5);for(const x of [5,17])for(const y of [6,17])oval(R,x,y,2,2);star(12,3)},
  xmas_globe(){oval(B,12,10,9,9);poly(J,12,4,17,16,7,16);star(8,8);rect(G,5,18,14,5)},
  xmas_saddle(){poly(L,3,3,7,10,16,10,20,3,22,7,18,19,6,19,1,7);rect(G,8,12,7,6)},
  xmas_sock(){poly(R,10,4,19,4,19,18,12,22,3,21,3,15,10,14);rect(I,8,2,13,6);star(13,13)},
  xmas_crown(){crown(A);star(12,3)},xmasheart:()=>heart(R),
  big_snowman(){oval(I,12,16,8,7);oval(I,12,7,6,6);rect(R,5,10,14,4);dot(10,6,ink);dot(14,6,ink);line(A[3],12,8,17,8)},
  sand_hourglass:()=>hourglass(A),sand_bell:()=>bell(A),sand_prism:()=>gem(G,'y'),sand_astrolabe:()=>dial(A,false),
  sand_scepter(){rod(G,6,21,16,6);oval(A,16,6,6,6);star(16,6)},sand_branch:()=>twig(G),
  sand_seed:()=>seed(A),sandheart:()=>heart(A),
  volcano_glass:()=>crystal(K),volcano_shard:()=>crystal(R),volcano_sulfur:()=>crystal(A),
  volcano_core:()=>core(R),volcano_gold(){plate(G);line(R[4],6,10,14,13,12,17)},
  volcano_shell(){cloud(K);line(R[4],4,15,12,9,15,15,19,13)},
  volcano_seed:()=>seed(R),volcanoheart(){heart(R);star(12,6,G[4])},
  ice_bell:()=>bell(I),ice_amulet(){line(G[4],2,2,12,13,21,2);oval(S,12,15,7,7);oval(I,12,15,5,5);star(10,13)},
  ice_watch:()=>dial(I),ice_prism:()=>gem(I,'p'),ice_cloak(){poly(T,7,3,16,3,22,20,12,17,2,20);rect(I,6,3,12,6);star(12,8)},
  ice_moss(){cloud(T);star(8,12);star(15,9)},
  ice_seed:()=>seed(I),iceheart:()=>heart(I),dragon_casket(){chest(P);oval(R,12,12,4,5);star(11,10)}
 };
 for(const [id,draw] of Object.entries(exhibits))save('exhibit_'+id,draw);
 const goods={
  clone(){jar(T);star(16,14);star(4,6)},
  double(){oval(G,8,9,7,7);oval(A,15,15,7,7);star(14,14)},
  gravity(){oval(B,12,12,9,9);poly(J,5,7,11,5,15,8,11,10,9,15);line(G[4],2,11,1,16,8,16,19,11,22,7,19,6)},
  inspire(){oval(G,12,10,8,8);line(ivory,9,9,12,15,15,9);rect(S,9,16,7,6);star(3,4)},
  judas(){oval(G,12,10,9,9);rect(L,3,9,19,14);rect(P,6,8,13,14);star(15,14)},
  mars(){poly(A,3,18,6,8,8,11,15,2,14,7,22,2,17,15,9,20);oval(R,9,15,7,7);star(7,13)},
  supreme(){crown(G);oval(R,12,14,3,4);star(11,13)},
  shield(){poly(B,3,4,12,2,21,4,19,16,12,22,5,16);line(G[4],6,8,12,6,18,8);line(G[4],12,6,12,17);star(12,7)},
  tomato(){oval(R,10,13,9,8);poly(J,5,6,12,2,10,6,16,5,12,9);oval(I,16,16,6,5);oval(A,16,16,3,3)},
  duo(){for(const [x,y,c] of [[8,14,P],[16,10,T]]){oval(c,x,y,7,7);oval(D,x,y,3,3);star(x-3,y-4)}},
  cdReset(){dial(T);rect(G,9,1,7,4);star(18,6)},
  satellite(){rod(S,11,14,11,21);rect(K,5,20,15,3);poly(I,3,6,17,17,10,18,4,15);line(G[3],9,13,16,6);star(16,5);line(B[4],16,1,21,3,22,7)},
  rename(){rect(I,2,5,20,15);oval(B,8,12,4,4);for(const y of [10,13,16])line(D[1],14,y,19,y)},
  craftsman(){hammer(G);star(18,15);star(21,10)},
  dye(){oval(L,12,12,10,9);for(const [x,y,c] of [[6,10,R],[11,6,G],[17,9,B],[8,16,J],[16,16,D]])oval(c,x,y,3,3)},
  thanos(){crystal(P);star(12,11);star(5,5)},
  endless(){for(const x of [7,17]){oval(J,x,12,6,7);oval(D,x,12,3,4)}line(G[4],6,8,9,9,15,15,18,16)},
  needle(){rect(R,4,6,11,14);for(const y of [4,18])rect(G,2,y,15,4);rod(I,10,20,20,3);star(19,5)},
  wisdomScroll(){rect(G,5,3,14,18);for(const y of [2,18])rect(L,3,y,18,4);for(const y of [8,11,14])line(L[2],8,y,14,y);oval(R,16,15,4,4)},
  slotMorph(){for(let i=0;i<6;i++)line(S[3],6,4+i*3,18,4+i*3);line(P[4],5,2,7,6,18,16,19,22);line(T[4],19,2,17,6,6,16,5,22);star(17,5)},
  originReforge(){rod(G,4,21,16,8);oval(P,16,8,6,6);star(15,7);star(6,5);star(20,16)},
  timeAmber(){hourglass(A);star(11,8)},
  threeCobblers(){poly(L,5,3,15,3,14,13,21,15,22,21,3,21);rect(G,4,6,12,4);line(G[4],5,19,20,19);star(12,7)},
  fortuneTeller(){oval(P,12,10,9,9);star(9,7);star(15,12);rect(G,5,18,15,4)}
 };
 for(const [id,draw] of Object.entries(goods))save('sing_'+id,draw);
}
