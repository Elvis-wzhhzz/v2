// Native 112 x 160 coordinates. Each socket is at the centre of the closed fist.
// gripX/Y locate that same point on the padded, 4x weapon texture.
export function gripFor(tool:string){
  switch(tool){
    case 'sword': return {x:86,y:85,gripX:312,gripY:351,angle:-.47,scale:.91,turn:.042};
    case 'staff': return {x:91,y:72,gripX:317,gripY:356,angle:-.061,scale:1,turn:.082};
    case 'pickaxe': return {x:87,y:75,gripX:312,gripY:356,angle:.43,scale:.89,turn:-.12};
    case 'dagger':case 'great':return {x:84,y:85,angle:-.55,scale:.92};
    case 'axe':case 'spear':case 'orb':case 'bow':return {x:88,y:72,angle:.11,scale:.94};
    default:return {x:85,y:78,angle:0,scale:1};
  }
}
type Grip=ReturnType<typeof gripFor>;
type Context=CanvasRenderingContext2D;

function surface(){
  const c=document.createElement('canvas');
  c.width=112;c.height=160;
  const g=c.getContext('2d')!;
  g.imageSmoothingEnabled=false;
  return g;
}

const ink='#211622',leather='#623326',rim='#ac6642',shade='#3c2022';
function dot(g:Context,x:number,y:number,color:string){
  g.fillStyle=color;
  g.fillRect(Math.round(x),Math.round(y),1,1);
}

// Taper the vambrace from elbow to wrist, leaving a dark edge on the far side.
export function drawArm(ctx:Context,grip:Grip,male:boolean,skin:string){
  const g=surface();
  const x0=male?78:77,y0=male?74:69;
  const dx=grip.x-x0,dy=grip.y-y0,len=Math.hypot(dx,dy);
  for(let y=y0-7;y<=grip.y+6;y++)for(let x=x0-6;x<=grip.x+6;x++){
    const along=((x-x0)*dx+(y-y0)*dy)/len;
    const cross=((y-y0)*dx-(x-x0)*dy)/len;
    const t=Math.max(0,Math.min(len-2,along));
    const dist=Math.hypot(cross,along-t);
    const width=4.5-1.3*t/len;
    if(dist>width)continue;
    const band=t<1.3||Math.abs(t-len+4)<1;
    let color=cross<-1?rim:cross>1?shade:leather;
    if(band)color=cross<0?'#c28354':'#824732';
    if(t<1.5)color=cross<-1?skin:'#c77957';
    if(t>=1.5&&t<2.5)color=shade;
    if(Math.abs(t-len+5)<.6)color=cross<0?'#e2ac60':'#9e6635';
    if(t>len-3)color=cross<0?skin:'#bb6750';
    if(dist>width-1)color=ink;
    dot(g,x,y,color);
  }
  for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){
    const d=Math.hypot(x,y);
    if(d<=4.5)dot(g,grip.x+x,grip.y+y,d>=3.6?ink:'#ae5741');
  }
  ctx.drawImage(g.canvas,0,0,448,640);
}

// Fingers curl across the shaft. The thumb crosses from the wrist side.
export function drawFingers(ctx:Context,grip:Grip,skin:string,ring:string){
  const g=surface();
  const colors:Record<string,string>={x:ink,d:'#a2523a',m:'#ed9c71',h:skin};
  const rows=[
    '   xxx   ',
    ' xxhhmxx ',
    ' xhmxmmmx',
    ' xmdhmhdx',
    '  xdddmx ',
    '  xhhmmx ',
    '  xdddmx ',
    '   xhmx  ',
    '    xx   '
  ];
  const c=Math.cos(grip.angle),s=Math.sin(grip.angle);
  for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){
    const u=Math.round(c*x+s*y)+4,v=Math.round(-s*x+c*y)+4;
    const k=rows[v]?.[u];
    if(colors[k])dot(g,grip.x+x,grip.y+y,colors[k]);
  }
  if(ring!=='none')dot(g,grip.x+1,grip.y+1,ring==='ruby'?'#b83431':'#ffcc60');
  ctx.drawImage(g.canvas,0,0,448,640);
}

export function drawWeapon(ctx:Context,src:CanvasImageSource,grip:Grip){
  const g=surface();
  g.canvas.width=224;g.canvas.height=320;
  g.imageSmoothingEnabled=false;
  g.scale(2,2);
  g.translate(grip.x,grip.y);
  g.rotate(grip.turn??0);
  if(grip.angle<-.4){
    // The pommel sits behind the cuff while the fingers cross the handle.
    g.beginPath();g.rect(-32,-4,70,85);g.clip();
  }
  g.scale(grip.scale,grip.scale);
  g.drawImage(src,-(grip.gripX??320)/4,-(grip.gripY??304)/4,112,160);
  ctx.drawImage(g.canvas,0,0,448,640);
}

export function drawBuckler(ctx:Context,src:CanvasImageSource){
  const g=surface();
  // Draw a curved steel return behind the foreshortened wooden face.
  for(let y=-19;y<=19;y++){
    const half=Math.round(12.8*Math.sqrt(1-(y/19)**2));
    const cx=27+Math.round(y*.09),cy=81+y;
    for(let x=-half-3;x<=half;x++){
      const metal=x===-half-3||Math.abs(y)===19?ink:x<-half?'#414354':'#1c1922';
      dot(g,cx+x,cy,metal);
    }
    if(half>4)dot(g,cx-half-2,cy,y<-5?'#96a1af':'#555665');
    if(half>6){
      dot(g,cx+half+1,cy,'#241822');
      dot(g,cx+half+2,cy,'rgba(24,14,24,.38)');
    }
  }
  // Map vertical boards onto a slightly convex face, with the raised boss
  // a pixel closer to the viewer. The shield is strapped to the forearm.
  for(let x=-13;x<=13;x++){
    const u=x/13;
    const source=119+75*(u*.91+u*u*u*.09);
    for(let y=-19;y<=19;y++){
      const offset=Math.round(.09*y)+(x*x+y*y<24?1:0);
      g.drawImage(src,Math.round(source),353+4*y,2,2,27+x+offset,81+y,1,1);
    }
  }
  ctx.drawImage(g.canvas,0,0,448,640);
}
