const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']});
 try{
 const host='http://127.0.0.1:47822/',p=await b.newPage({viewport:{width:1360,height:830}});
 p.setDefaultTimeout(5000);
 const errors=[];let network=0;
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,280))});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,100))});
 await p.route('**/*',route=>{
 const url=route.request().url();if(url.startsWith(host))return route.continue();
 network++;return route.abort()});
 const shot=name=>process.env.CAPTURE&&p.screenshot({path:process.env.CAPTURE+name+'.png'});
 await p.goto(host);await shot('start');
 await p.click('a[href="/lab.html"]');
 await p.waitForTimeout(900);await shot('lab');
 await p.fill('#userNameInput','物资号');await p.click('#mOk');await p.waitForTimeout(900);await shot('hud');
 assert.ok(await p.evaluate(()=>!cloudEnabled()&&state.gold>=1e8&&state.wild.invites===120&&state.gem.gems.length===60));
 await p.click('#dockVeinBtn');await p.click('[data-vm-tab="gacha"]');await shot('draw');
 await p.click('[data-vm-pull="10"]');await p.waitForTimeout(1400);await shot('result');
 assert.equal(await p.evaluate(()=>state.wild.invites),110);
 await p.reload();await p.waitForTimeout(800);
 assert.ok(await p.evaluate(()=>state.user==='物资号'&&state.wild.invites===110&&state.gold>=1e8));
 await p.click('[data-archive-tab="workshop"]');await p.waitForTimeout(500);await shot('workshop');
 await p.goto(host+'normal.html');await p.fill('#userNameInput','新号');await p.click('#mOk');
 assert.ok(await p.evaluate(()=>state.user==='新号'&&state.wild.invites<110&&state.gold<1e8&&state.gem.gems.length===0));
 await p.evaluate(()=>showCloudPanel());await p.click('#mOk');await p.waitForURL(host);
 assert.equal(network,0);
 await p.click('a[href="/online.html"]');await p.waitForSelector('#floginEmail');
 assert.ok(await p.evaluate(()=>cloudEnabled()&&!cloudUser&&state.wild.invites<110));
 await p.click('#goHome');await p.waitForURL(host);
 assert.deepEqual(errors,[]);
 console.log('Playtest slots, ten pulls, reload, workshop, login screen OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,350));process.exitCode=1});
