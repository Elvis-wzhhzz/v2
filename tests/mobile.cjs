// Serve dist on 4188. All sessions, items and saves stay in this browser.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const origin='http://127.0.0.1:4188';
async function check(p) {
  p.setDefaultTimeout(4500);
  const errors=[];
  p.on('pageerror', e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  await p.goto(origin);
  await p.waitForSelector('#archiveDrawer',{state:'attached'});
  await p.waitForTimeout(500);
  const devtools=await p.context().newCDPSession(p);
  await devtools.send('Emulation.setPageScaleFactor',{pageScaleFactor:1.75});
  assert.ok(await p.evaluate(()=>visualViewport.scale>1.6));
  await devtools.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
  await p.evaluate(()=>{
    forceLoginModal('',true);
    document.querySelector('#overlay').classList.remove('show');
    window.saveGame=window.beep=()=>{};
    svcShowLoading();
    svcShowChoices({ok:true,decoded:state,marketSeq:0},null,()=>{});
  });
  await p.waitForSelector('.health-notice');
  await p.waitForSelector('#svcLoadBtn');
  await p.evaluate(()=>{
    _svcClose();
    cloudUser={id:'test'};
    _as.pulling=false;saveBlocked=false;
    window.__veinMasterSyncFromState({fromEngine:true});
    if(reforgeBalance({})!==1||reforgeBalance({reforgePoints:0})!==0)throw Error('migration');
    const old={};
    for(let i=0;i<9;i++)grantReforge(old);
    if(old.reforgePoints!==5)throw Error('cap');
    const w=wildState();
    const original=w.junkInventory;
    for(const part of WILD_JUNK_ITEMS){
      w.junkInventory={[part.id]:1};
      const slot=marketGetCatalog(true).find(x=>x.kind==='junk');
      if(!marketItemsSummary([slot]).includes('data-pixel="'+part.id+'"'))throw Error('missing '+part.id);
      if(slot.rarity!==part.rarity||!marketItemsSummary([{...slot,rarity:'normal'}]).includes('rarity-'+part.rarity))throw Error(part.name);
    }
    w.junkInventory=original;
    const index=document.createElement('div');
    index.innerHTML=wildRenderJunkIndex({...w,junkFound:{[WILD_JUNK_ITEMS[0].id]:1}});
    if(index.querySelector('.unknown .item-pixel')||!index.querySelector('.wild-junk-icon .item-pixel'))throw Error('junk visibility');
    for(const c of [...WILD_COLLECTIONS,...Object.values(WILD_HEARTS),...Object.values(WILD_EXTRA_COLLECTIONS)]){
      if(!wildCollectionIcon(c).includes('data-pixel="exhibit_'+c.id+'"'))throw Error(c.id);
    }
    for(const c of GEM_COLOR_KEYS){
      const summary=marketItemsSummary([{kind:'gem',id:'gem:'+c+':2:6',qty:1},{kind:'gem_shard',id:'shard:'+c,qty:1}]);
      if(!summary.includes('data-pixel="gem_'+c+'"')||!summary.includes('data-pixel="shard_'+c+'"'))throw Error(c);
    }
    const soil=WILD_JUNK_ITEMS.find(x=>x.shortName==='营养土');
    if(soil.rarity!=='epic')throw Error('soil');
    const random=Math.random;
    try {
      const types=Object.keys(EQUIP_TYPES);
      for(const [rarity,r] of Object.entries(RARITIES))for(const [i,type] of types.entries()){
        Math.random=()=> (i+.5)/types.length;
        const gear=genEquipOfRarity(rarity,6);
        const base=EQUIP_TYPES[type].max;
        if(gear.type!==type||gear.rarity!==rarity||!Number.isFinite(gear.value)||
           gear.value<base*r.lo-.05||gear.value>base*r.hi+.05||gear.statText!==needleStatText(gear,gear.value))throw Error(type+rarity);
      }
    } finally {Math.random=random;}
    const catalog=marketGetCatalog(false);
    for(const item of catalog){
      if(item.rarity && !WILD_RNAME[item.rarity])throw Error(item.id);
      if(item.kind==='consumable'){
        const d=item.data;
        if(marketConsumableIdOf(d)!==item.id||d.rarity!==item.rarity||
          (d.type==='shield'&&!(d.shieldHits>0&&d.shieldReduce>0&&d.shieldReduce<=1))||
          (d.type==='potion'&&!(d.amount>0&&WILD_LABEL[d.stat]))||
          (d.type==='medkit'&&!(d.healPct>0)))throw Error(item.id);
      }
    }
    window.counts=[WILD_JUNK_ITEMS.length,catalog.length,Object.keys(EQUIP_TYPES).length*Object.keys(RARITIES).length];
  });
  console.log('Junk, catalog and equipment cases',await p.evaluate(()=>window.counts));
  const tap=async selector=>{await p.tap(selector);await p.waitForTimeout(240)};
  await tap('#dockVeinBtn');
  assert.equal(await p.locator('.vm-orbit, [data-vm-look=bgAura]').count(),0);
  const portrait = '#vm2dStage canvas';
  await p.waitForSelector(portrait+'[data-layers~="m-hair-swept"][data-layers~="m-outfit-adventurer"]');
  const before=await p.locator('#vmHomeActor canvas').evaluate(c=>c.toDataURL());
  await tap('[data-vm-val=pickaxe]');
  await p.waitForSelector(portrait+'[data-layers~="ranger-scout-pickaxe"][data-layers~="m-hair-swept"]');
  await tap('[data-undo]');
  await p.waitForSelector(portrait+'[data-layers~="acc-offhand-buckler"]:not([data-layers~="acc-wpn-pickaxe"])');
  assert.equal(await p.locator(portrait).evaluate(c=>c.toDataURL()),before);
  await tap('[data-vm-val=female]');
  await tap('[data-vm-val=male]');
  await tap('[data-vm-val=sword]');
  await tap('[data-vm-val=warden]');
  await tap('[data-vm-look=cape][data-vm-val=none]');
  await tap('[data-vm-look=beard][data-vm-val=none]');
  await tap('[data-zoom]');
  assert.equal(await p.evaluate(()=>state.reforgePoints),1);
  await p.waitForSelector(portrait+'[data-layers~="m-face-clean"]');
  const preview=await p.locator(portrait).evaluate(c=>c.toDataURL());
  assert.notEqual(preview,before);
  assert.ok(await p.locator('#vmHomeActor canvas').evaluate((c,expected)=>c.toDataURL()===expected,before));
  p.once('dialog',d=>d.accept());
  await tap('[data-commit]');
  assert.deepEqual(await p.evaluate(()=>[state.reforgePoints,state.veinMaster.look.beard]),[0,'none']);
  await p.evaluate(()=>{
    state.veinMaster=JSON.parse(JSON.stringify(state.veinMaster));
    window.__veinMasterSyncFromState({fromEngine:true});
  });
  await p.waitForSelector('#vmHomeActor canvas[data-layers~="acc-wpn-sword"][data-layers~="m-outfit-warden"]:not([data-layers~="m-cape-long-front"])',{state:"attached"});
  assert.ok(await p.locator('#vmHomeActor canvas').evaluate((c,expected)=>c.toDataURL()===expected,preview));
  await tap('[data-vm-val=female]');
  assert.ok(await p.isDisabled('[data-commit]'));
  await tap('#archiveCloseBtn');
  for(const [width,height] of [[320,568],[390,844],[568,320],[844,390]]){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(400);
    await tap('#dockTapBtn');
    await tap('#dockVeinBtn');
    await tap('[data-vm-tab=look]');
    await tap('[data-vm-val=staff]');
    await tap('[data-vm-tab=gacha]');
    for(const n of [1,10]){
      assert.ok(await p.locator('[data-vm-pull="'+n+'"]').evaluate(el=>{
        const r=el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      }), 'Pull button clipped at '+width);
    }
    await tap('.vm-gacha-title .hud-info-dot');
    await tap('.hud-help-dialog button');
    await tap('[data-vm-tab=relics]');
    await tap('.vm-guide summary');
    assert.ok(await p.isVisible('.vm-guide p'));
    await tap('#archiveCloseBtn');
    for(const id of ['shop','equip','gem','workshop']){
      await tap('[data-archive-tab='+id+']');
      await p.waitForSelector('#archiveDrawer[aria-hidden=false]');
      if(id==='workshop' && width===390){
        const scroll=p.locator('#archiveBody .gw-scroll');
        await scroll.evaluate(e=>e.scrollTop=330);
        await p.evaluate(()=>window.__gemWorkshopSyncFromState({fromEngine:true}));
        await p.waitForTimeout(2100);
        assert.equal(await scroll.evaluate(e=>e.scrollTop),330);
      }
      await tap('#archiveCloseBtn');
    }
    await tap('#modeFlipBtn');
    await tap('[data-archive-tab=wildProfile]');
    await tap('#archiveCloseBtn');
    await tap('#modeFlipBtn');
    console.log('Touch passed',width,height);
  }
  const balances=await p.evaluate(async()=>{
    window.lbPush=window.milestoneSave=window.localSave=window.showModal=()=>{};
    const result=[];
    state.runGold=80000;
    window.marketPrepareProgressReset=async()=>false;
    await doPrestige();result.push(state.reforgePoints);
    window.marketPrepareProgressReset=async()=>true;
    await doPrestige();result.push(state.reforgePoints);
    const victory=window.victoryInfo;
    window.victoryInfo=()=>({...victory(),grand:{set:Object.keys(SPIRIT_DEFS)[0]}});
    await doAscend();result.push(state.reforgePoints);
    window.victoryInfo=victory;
    window.marketRpc=async()=>({data:{deliveries:[],pending_events:[]}});
    window.marketClaimDeliveries=async()=>true;
    if(!await doKiReset(-1))throw Error('ki reset');
    result.push(state.reforgePoints,state.veinMaster.look.beard);
    return result;
  });
  assert.deepEqual(balances,[0,1,2,3,'none']);
  const rewards=await p.evaluate(()=>{
    state.zenith=true;
    const gs=gemState();
    gs.gems=GEM_COLOR_KEYS.map(c=>({c,lv:10,lu:1}));
    const counts=()=>[state.momentAmber||0,wildState().invites||0,state.sing?.inv?.supreme||0,...['junkInventory','junkFound','junkReturned'].map(k=>Object.values(wildState()[k]).reduce((a,b)=>a+b,0))];
    const before=counts();
    if(!gemConvergeDo()||gemConvergeDo())throw Error('redemption');
    if(!WILD_JUNK_ITEMS.filter(x=>x.rarity==='artifact').every(x=>wildState().junkInventory[x.id]))throw Error('artifact');
    return counts().map((x,i)=>x-before[i]);
  });
  assert.deepEqual(rewards,[10,36,36,42,42,42]);
  assert.deepEqual(errors,[]);
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']});
  try {await check(await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}));}
  finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
