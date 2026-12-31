const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {inflateSync}=require('node:zlib');
const folder=path.resolve(__dirname,'../src/assets/pixel');
const assets=require(path.join(folder,'catalog.json'));
const rig=require(path.join(folder,'rig.json'));

test('Every directional layer has a common transparent frame and fits its poses',()=>{
  const paths=rig.directions.flatMap(view=>fs.readdirSync(path.join(folder,'parts',view)).map(file=>view+'/'+file));
  assert.deepEqual(rig.parts.map(p=>p.path+'.png').sort(),paths.sort());
  let last=-1;
  for(const {path:id,z,anchor:[ax,ay],bone} of rig.parts){
    assert.ok(z>=last,id);
    last=z;
    const [x,y]=rig.joints[bone];
    assert.deepEqual([x+12,y+7],[ax,ay]);
    const png=fs.readFileSync(path.join(folder,'parts',id+'.png'));
    const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
    assert.deepEqual([width,height,png[25]],[rig.width,rig.height,6],id);
    const pixels=inflateSync(png.subarray(41,41+png.readUInt32BE(33)));
    let left=width,right=0,top=height,bottom=0;
    for(let j=0;j<height;j++)for(let i=0;i<width;i++){
      if(pixels[j*(4*width+1)+4*i+4]===255){
        left=Math.min(left,i);right=Math.max(right,i);top=Math.min(top,j);bottom=Math.max(bottom,j);
      }
    }
    assert.ok(left<=right && top<=bottom && left>0 && right<width-1,id);
    for(const [pose,offsets] of Object.entries(rig.poses)){
      const [dx,dy]=offsets[bone]||[0,0];
      const d=id.startsWith('back/')?-dx:dx;
      assert.ok(left+d>=0&&right+d<width&&top+dy>=4&&bottom+dy<height-4,id+' '+pose);
    }
  }
});

test('Each gender, viewing angle and carry position has matching equipment and hair',()=>{
  for(const view of rig.directions)for(const gender of ['female','male']){
    const parts=rig.parts.filter(p=>p.path.startsWith(view+'/')&&(!p.match.gender||p.match.gender===gender));
    for(const slot of rig.slots){
      for(const key of Object.keys(slot.options)){
        if(slot.key==='gender'&&key!==gender)continue;
        const asset=assets.find(a=>a.id===slot.key+':'+key);
        assert.ok(asset,slot.key+':'+key);
        if(['pose','height','build','forehead'].includes(slot.key)||key==='none')continue;
        const matches=parts.filter(p=>p.match[slot.key]===key);
        if(view==='back'&&['face','jaw','chin','cheek','eyeShape','pupil','nose','eyeSize','lip','mouthStyle','lash','browStyle','mark','beard','faceAccessory','necklace','chest','fringe'].includes(slot.key))continue;
        assert.ok(matches.length,view+' '+asset.id);
        if(slot.key==='toolStyle'){
          assert.equal(matches.find(p=>p.match.carry==='hand').bone,'handR');
          assert.equal(matches.find(p=>p.match.carry==='back').bone,'chest');
        }
      }
    }
  }
});

test('Both silhouettes use their own limb art and a single grip for each loadout',()=>{
  const read=part=>fs.readFileSync(path.join(folder,'parts',part.path+'.png'));
  for(const view of rig.directions){
    const parts=rig.parts.filter(p=>p.path.startsWith(view+'/'));
    for(const bone of ['armL','armR','legL','legR','footL','footR']){
      const base=gender=>parts.find(p=>p.bone===bone&&p.match.gender===gender&&
        (bone.startsWith('foot')?p.match.shoeStyle==='boots':p.slot==='gender'));
      assert.notDeepEqual(read(base('male')),read(base('female')),view+' '+bone);
    }
    for(const gender of ['male','female'])for(const gloves of ['plate','glove','bare']){
      for(const grip of ['open','closed']){
        const hands=parts.filter(p=>p.bone==='handR'&&p.match.gender===gender&&p.match.gloves===gloves&&p.match.grip===grip);
        assert.equal(hands.length,1);
      }
    }
  }
});

test('Every junk item, exhibit, gem and shard has its own 24px PNG',()=>{
  const source=fs.readFileSync(path.resolve(__dirname,'../public/js/game-core.js'),'utf8');
  const recipes=JSON.parse(source.match(/var WILD_JUNK_RECIPES=(.*);/)[1]);
  const fillers=JSON.parse(source.match(/var WILD_JUNK_FILLERS=(.*);/)[1]);
  const ids=recipes.flatMap(r=>r.parts.map(p=>p.id));
  for(const [rarity,items] of Object.entries(fillers)){
    items.forEach((_,i)=>ids.push('junk_filler_'+rarity+'_'+String(i+1).padStart(2,'0')));
  }
  ids.push('snowball');
  const shop=source.split('var SING_ITEMS={')[1].split('};')[0];
  for(const [,id] of shop.matchAll(/^\s*(\w+)\s*:\{name:/gm))ids.push('sing_'+id);
  const exhibits=source.split('var WILD_COLLECTIONS=[')[1].split('function wildCollectionMeta')[0];
  for(const [,id] of exhibits.matchAll(/\bid:'([^']+)'/g))ids.push('exhibit_'+id);
  for(const c of 'rbgypk')ids.push('gem_'+c,'shard_'+c);
  const dir=path.join(folder,'items');
  assert.deepEqual(ids.map(id=>id+'.png').sort(),fs.readdirSync(dir).sort());
  const art=new Set();
  for(const id of ids){
    const png=fs.readFileSync(path.join(dir,id+'.png'));
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[24,24,6],id);
    art.add(png.toString('base64'));
  }
  assert.equal(art.size,ids.length);
});

test('Hair covers the crown and both boots touch the ground in each view',()=>{
  function alpha(part){
    const png=fs.readFileSync(path.join(folder,'parts',part.path+'.png'));
    const pixels=inflateSync(png.subarray(41,41+png.readUInt32BE(33)));
    return (x,y)=>pixels[y*(4*rig.width+1)+4*x+4];
  }
  for(const view of rig.directions){
    const parts=rig.parts.filter(p=>p.path.startsWith(view+'/'));
    const crown=alpha(parts.find(p=>p.path===view+'/hair-underlay'));
    for(let y=15;y<=24;y++)for(let x=48;x<=64;x++)assert.ok(crown(x,y),view+' crown');
    for(const gender of ['female','male']){
      const body=parts.filter(p=>p.match.gender===gender);
      for(const grip of ['open','closed']){
        const sleeve=body.filter(p=>p.bone==='armR'&&p.slot==='gender'&&p.match.grip===grip);
        assert.equal(sleeve.length,1);
      }
      const soles=['footL','footR'].map(bone=>{
        const visible=alpha(body.find(p=>p.bone===bone&&p.match.shoeStyle==='boots'));
        for(let y=rig.height-1;y>=0;y--)for(let x=0;x<rig.width;x++)if(visible(x,y))return y;
        assert.fail('empty boot');
      });
      for(const pose of Object.values(rig.poses)){
        assert.equal(soles[0]+(pose.footL?.[1]??0),soles[1]+(pose.footR?.[1]??0),view+' '+gender);
      }
    }
  }
});

test('Ranger textures share the full resolution portrait frame',()=>{
  for(const region of ['cloak','blades','shield','boots','legs','coat','left','right','head','scout-face','scout-tunic','scout-fist','scout-cuff','scout-boots','scout-skirt','scout-mantle','scout-knees','scout-buckler','scout-sword','scout-staff','scout-pickaxe']){
    const png=fs.readFileSync(path.join(folder,'ranger',region+'.png'));
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[rig.width*4,rig.height*4,6],region);
  }
});
