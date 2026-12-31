const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {inflateSync}=require('node:zlib');
const folder=path.resolve(__dirname,'../src/assets/pixel');
const rig=require(path.join(folder,'rig.json'));

test('All transparent layers are registered, in depth order and within the canvas in every pose',()=>{
  const ids=rig.parts.map(p=>p.id);
  assert.deepEqual(ids.map(id=>id+'.png').sort(),fs.readdirSync(path.join(folder,'parts')).sort());
  let last=-1;
  for(const {id,z,anchor:[ax,ay],bone} of rig.parts){
    assert.ok(z>=last,id);
    last=z;
    const [x,y]=rig.joints[bone];
    const png=fs.readFileSync(path.join(folder,'parts',id+'.png'));
    const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
    assert.equal(png[25],6,id+' must use RGBA');
    // The art exporter uses a single IDAT and PNG filter 0.
    const pixels=inflateSync(png.subarray(41,41+png.readUInt32BE(33)));
    const alpha=new Set();
    for(let j=0;j<height;j++)for(let i=0;i<width;i++)alpha.add(pixels[j*(4*width+1)+4*i+4]);
    assert.ok(alpha.has(255),id+' is empty');
    for(const [pose,offsets] of Object.entries(rig.poses)){
      const [dx,dy]=offsets[bone]||[0,0];
      const left=x+dx-ax,top=y+dy-ay;
      assert.ok(left>=0&&top>=0&&left+width<=rig.width&&top+height<=rig.height,id+' '+pose);
    }
  }
});

test('Each body fits all faces, hair, outfits, boots and tools',()=>{
  const options=key=>[...new Set(rig.parts.map(p=>p.match[key]).filter(Boolean))];
  for(const gender of options('gender')){
    for(const key of ['jaw','hairStyle','outfitStyle','shoeStyle','toolStyle']){
      for(const option of options(key)){
        const parts=rig.parts.filter(p=>p.match[key]===option&&(!p.match.gender||p.match.gender===gender));
        assert.equal(parts.length,['hairStyle','shoeStyle'].includes(key)?2:1,gender+' '+option);
        if(key==='toolStyle')assert.equal(parts[0].bone,'handR');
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
