// Transcode the large background textures only in the disposable build directory.
const sharp=require('sharp'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const dir='site/assets';
 const texts=[...fs.readdirSync(dir).filter(n=>/\.(css|js)$/.test(n)).map(n=>path.join(dir,n)),'site/js/game-core.js','site/index.html'];
 const map=new Map(texts.map(f=>[f,fs.readFileSync(f,'utf8')]));
 for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.jpg'))){
   const newName=name.replace(/\.jpg$/,'.webp'),src=path.join(dir,name);
   if(![...map.values()].some(s=>s.includes(name)))throw Error('Unreferenced '+name);
   await sharp(src).resize({width:1600,withoutEnlargement:true}).webp({quality:84}).toFile(path.join(dir,newName));
   for(const [k,s] of map)map.set(k,s.replaceAll(name,newName));
   fs.unlinkSync(src);
 }
 for(const [k,s] of map)fs.writeFileSync(k,s);
})().catch(e=>{console.error(e.message);process.exitCode=1});
