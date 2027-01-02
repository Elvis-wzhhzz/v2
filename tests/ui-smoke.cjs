// Run against a locally served dist/ with Playwright and Chromium installed.
// No external requests, authenticated sessions or real market writes.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const origin = 'http://127.0.0.1:4188';

async function checkPageRestore(page) {
  // Track actual scene draws, not just the mode flag or a changed button label.
  await page.evaluate(() => {
    const ctx = document.querySelector('#worldCanvas').getContext('2d');
    const draw = ctx.drawImage;
    window.testScenes = [];
    ctx.drawImage = function(image, ...args) {
      const url = image.currentSrc;
      if (url && window.testScenes.at(-1) !== url) window.testScenes.push(url);
      return draw.call(this, image, ...args);
    };
    window.endSceneCheck = () => { ctx.drawImage = draw; };
  });
  await page.waitForFunction(() => window.testScenes.length && document.querySelector('#vmHomeActor canvas')?.width>300);
  const original = await page.evaluate(() => window.testScenes.at(-1));
  for (const cached of [false, true, true]) {
    await page.evaluate(cached => {
      // A canceled navigation ends at beforeunload. A cached page is later restored.
      window.dispatchEvent(new Event('beforeunload', {cancelable: true}));
      if (cached) {
        window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted:true}));
        window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true}));
      }
      window.testScenes.length = 0;
      document.getElementById('modeFlipBtn').click();
    }, cached);
    await page.waitForFunction(mine => wildState().mode==='wild' && window.testScenes.some(url=>url!==mine),
      original, {timeout:5000});
    await page.evaluate(() => {
      window.testScenes.length = 0;
      document.getElementById('modeFlipBtn').click();
    });
    await page.waitForFunction(mine => wildState().mode==='mine' && window.testScenes.includes(mine),
      original, {timeout:5000});
    assert.equal(await page.locator('#vmHomeActor canvas').count(),1);
    assert.ok(await page.isVisible('#vmHomeActor canvas'));
  }
  await page.evaluate(() => window.endSceneCheck());
  console.log('Canceled navigation and repeated cached-page restores passed');
}

async function exercise(page) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
  await page.goto(origin);
  await page.waitForSelector('#archiveDrawer', {state: 'attached'});
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    document.getElementById('overlay').classList.remove('show');
    window.saveGame = window.beep = () => {};
  });
  await checkPageRestore(page);
  await page.evaluate(()=>{
    const old=state.sing;
    const goods=Object.keys(SING_ITEMS);
    try {
      state.sing={...old,shop:goods,inv:Object.fromEntries(goods.map(k=>[k,1]))};
      renderedSingKey='';
      renderSingShop();
      for(const k of goods){
        const sprite='[data-pixel="sing_'+k+'"]';
        if(!document.querySelector('.sing-stock '+sprite))throw Error('stock '+k);
        if(SING_ITEMS[k].kind==='use'&&!document.querySelector('.sing-inv '+sprite))throw Error('bag '+k);
      }
      for(const [id] of MARKET_SING_ITEMS){
        if(!marketItemsSummary([{kind:'commodity',id,qty:1}]).includes('data-pixel="sing_'+id+'"'))throw Error('market '+id);
      }
      const trip={lootSing:WILD_SINGULARITY_DROP};
      const html=wildCarryMarkup(trip);
      for(const {key} of trip.lootSing)if(!html.includes('data-pixel="sing_'+key+'"'))throw Error('loot '+key);
    } finally {state.sing=old;renderedSingKey='';renderSingShop()}
  });
  console.log('Singularity stock, inventory, expeditions and trades passed');
  const open = async id => {
    await page.evaluate(id => document.querySelector('[data-archive-tab="' + id + '"]').click(), id);
    await page.waitForTimeout(350);
  };
  await page.setViewportSize({width:1920,height:900});
  await page.waitForTimeout(200);
  const offsets = await page.evaluate(() => {
    const keys = ['#crestCard','.tools-circles','#sceneRibbonLeft','#sceneRibbonRight','#bottomLeftDock','.log-corner-card'];
    return keys.map((key,i) => {
      const rect = document.querySelector(key).getBoundingClientRect();
      return i%2 ? innerWidth-rect.right : rect.left;
    });
  });
  assert.deepEqual(offsets,[14,14,14,14,14,14]);
  assert.ok(await page.evaluate(() => {
    document.querySelector('#dockTapBtn').click();
    const pop = document.querySelector('.dock-tap-pop');
    return pop && pop.textContent.startsWith('+') && !pop.closest('.dock-medallion-row');
  }));
  await page.setViewportSize({width:1280,height:850});
  await page.evaluate(() => showWildEncyclopedia());
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    for (const tab of ['collections','monsters']) {
      document.querySelector('[data-wdex-tab="'+tab+'"]').click();
      const buttons = [...document.querySelectorAll('[data-wdex-series]')];
      if (buttons.length<7) throw new Error('Missing map series');
      const start = buttons[0].getBoundingClientRect();
      for (const b of buttons) {
        b.click();
        const rect = buttons[0].getBoundingClientRect();
        if (!b.isConnected || !b.classList.contains('active') || rect.x!==start.x || rect.y!==start.y) {
          throw new Error('Unstable series switch '+b.dataset.wdexSeries);
        }
      }
    }
  });
  await page.evaluate(() => {
    state.bag = Array.from({length:6},()=>genEquipOfRarity('unique',6));
    state.bag[1] = {...state.bag[0],id:state.bag[1].id};
    renderEquip(true);
  });
  await open('equip');
  await page.evaluate(() => {
    const it=state.bag[0];
    for(const value of [it.type,bagExactPrefix(it)]) {
      document.querySelector('#bagSort input[value="'+value+'"]').click();
    }
  });
  await page.selectOption('#bagSort [data-bag-filter=sort]','value');
  const matches = await page.evaluate(() => [...document.querySelectorAll('#bagGrid [data-bi]')].map(card => {
    const it=state.bag[card.dataset.bi];
    return [it.value,it.type===state.bag[0].type && bagExactPrefix(it)===bagExactPrefix(state.bag[0])];
  }));
  assert.ok(matches.length>=2 && matches.every(([v,ok],i)=>ok && (!i || matches[i-1][0]>=v)));
  await page.click('#bagSort [data-bag-reset]');
  assert.equal(await page.locator('#bagGrid [data-bi]').count(),6);
  await open('equip');
  for (const mode of ['smelt','slotMorph','reroll','needle']) {
    await page.evaluate(mode => {
      if (mode==='smelt') {
        document.querySelector('#overlay').classList.add('show');
        renderSmeltModal();
      } else if (mode==='needle') {
        const original = window.singMode;
        try { window.singMode = () => true; needleShowFirst(); }
        finally { window.singMode = original; }
      } else showBagTransformModal(mode);
    },mode);
    const first = page.locator('#modalBox .bd-unique').first();
    const before = await first.evaluate(node=>getComputedStyle(node).backgroundImage);
    await first.click();
    const selected = page.locator('#modalBox .bd-unique.sel');
    assert.equal(await selected.count(),1);
    assert.notEqual(await selected.evaluate(node=>getComputedStyle(node).backgroundImage),before);
    await page.click('#mCancel');
  }
  console.log('HUD, encyclopedia, backpack and equipment pickers passed');

  const names = await page.evaluate(() => {
    const keys = ['str','agi','int','end','loy','per'];
    const read = values => fortuneReading(keys, values).name;
    const pairs = [];
    for (let i=0;i<6;i++) for (let j=i+1;j<6;j++) {
      const values = keys.map((_,k) => k===i || k===j ? 1.3 : 0.85);
      pairs.push(read(values));
    }
    return [read(keys.map(() => 1)), read([1.5,.9,.9,.9,.9,.9]), read([1.2,1.2,1.2,.8,.8,.8]), ...pairs];
  });
  assert.deepEqual(names.slice(0,3),['均衡全才','锋锐力士','三相行者']);
  assert.ok(names.every(Boolean));
  assert.equal(new Set(names).size,18);

  const colors = await page.evaluate(() => Object.keys(RARITIES).map(key => {
    const generate = genEquip;
    try {
      window.genEquip = () => genEquipOfRarity(key,6);
      lastDropToast = 0;
      tryDrop(false);
      const title = document.querySelector('#toasts .toast:last-child .drop-title');
      if (!title?.textContent.startsWith(RARITIES[key].name)) throw Error('Drop title: ' + key);
      return getComputedStyle(title).color;
    } finally { window.genEquip = generate; }
  }));
  assert.equal(new Set(colors).size,6);
  console.log('Fortune and drop banners passed');

  await open('gem');
  const seed = async (lv=2) => page.evaluate(lv => {
    gemSel = [];
    state.sing.craftNoDrop = true;
    state.gem.gems = [{c:'r',lv,lu:5},{c:'r',lv,lu:4},{c:'b',lv,lu:6},{c:'r',lv:1,lu:4}];
    renderGem();
  },lv);
  const cell = i => '[data-gem-idx="' + i + '"]';
  const craft = page.locator('#btnGemCraft');
  await seed();
  assert.ok(await craft.isVisible() && await craft.isDisabled());
  await page.click(cell(0));
  assert.ok(await craft.isDisabled());
  await page.click(cell(1));
  assert.ok(await craft.isEnabled());
  await page.evaluate(() => { state.gem.ore++; renderGem(); });
  await craft.click();
  const checkCraft = async () => assert.deepEqual(await page.evaluate(() =>
    [state.gem.gems.length,state.gem.gems.at(-1),gemSel.length,state.sing.craftNoDrop]), [3,{c:'r',lv:3,lu:4},0,false]);
  await checkCraft();
  await seed();
  await page.dragAndDrop(cell(0),cell(2));
  await page.dragAndDrop(cell(0),cell(3));
  await page.dragAndDrop(cell(0),cell(0));
  assert.deepEqual(await page.evaluate(() => [state.gem.gems.length,state.sing.craftNoDrop]),[4,true]);
  await page.dragAndDrop(cell(0),cell(1));
  await checkCraft();
  await seed(10);
  await page.dragAndDrop(cell(0),cell(1));
  assert.equal(await page.evaluate(() => state.gem.gems.length),4);
  await seed();
  await page.click('#btnGemCrush');
  await page.dragAndDrop(cell(0),cell(1));
  assert.equal(await page.evaluate(() => state.gem.gems.length),4);
  await page.click('[data-gem-view=wash]');
  assert.equal(await craft.isVisible(),false);
  await page.click('[data-gem-view=craft]');
  assert.ok(await craft.isVisible());
  const session = await page.context().newCDPSession(page);
  const touch = async (type,i) => {
    const box = await page.locator(cell(i)).boundingBox();
    await session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
  };
  await touch('touchStart',0);
  await touch('touchMove',1);
  await touch('touchEnd',1);
  await checkCraft();
  console.log('Gem click, drag, invalid pairs, cap, crush and touch passed');

  await open('market');
  await page.evaluate(() => {
    const listing = (id,qty) => ({id,seller_name:id,created_at:'2026-12-01',
      offer:[{kind:'currency',id:'ore',label:'矿渣原石',qty:20}],
      request:[{kind:'currency',id:'gold',label:'金币',qty}]});
    Object.assign(boneMarket,{open:true,tab:'market',offerSlots:Array(6).fill(null),requestSlots:Array(6).fill(null),
      cache:{listings:[listing('alpha',5),listing('beta',200)],myListings:[],bargains:[]}});
    state.gold=100; state.prestige=0;
    marketRender();
  });
  await page.click('[data-market-detail=alpha]');
  assert.ok(await page.isDisabled('[data-market-accept=alpha]'));
  await page.evaluate(() => {state.prestige=6000000;marketRender();});
  await page.click('[data-market-accept=alpha]');
  assert.ok(await page.isVisible('[data-market-fulfillment-confirm]'));
  await page.click('[data-market-fulfillment-close]');
  await page.fill('#boneMarketSearch','beta');
  await page.check('#boneMarketOnlyCan');
  assert.equal(await page.locator('.bone-market-card').count(),0);
  await page.click('[data-market-reset-filter]');
  assert.equal(await page.locator('.bone-market-card').count(),2);
  await page.click('[data-market-tab=prepare]');
  await page.click('[data-market-pick=offer]');
  assert.ok(await page.isVisible('#boneMarketCategory'));
  await page.click('[data-market-tab=mine]');
  await page.click('[data-market-tab=messages]');
  await page.fill('#boneMarketMessage','草稿');
  await page.evaluate(() => marketRender());
  assert.equal(await page.inputValue('#boneMarketMessage'),'草稿');
  console.log('Market controls and local trade review passed');

  await page.evaluate(() => {wildState().invites=11;document.getElementById('dockVeinBtn').click();});
  await page.waitForFunction(()=>document.querySelector('#vm2dStage canvas')?.width>300);
  const doll=page.locator('#vm2dStage canvas');
  // Capture the frame in the same task that checks the phase. A blink can
  // otherwise land between Playwright's selector and canvas reads.
  const snapshot=async phase=>(await page.waitForFunction(phase=>{
    const canvas=document.querySelector('#vm2dStage canvas');
    return canvas?.dataset.phase===phase && canvas.toDataURL();
  },phase)).jsonValue();
  const inhaling=await snapshot('inhale');
  const original=await snapshot('rest');
  assert.notEqual(original,inhaling);
  await page.emulateMedia({reducedMotion:'reduce'});
  const balance=await page.evaluate(()=>state.reforgePoints);
  await page.click('[data-random]');
  await page.click('[data-undo]');
  await page.click('[data-section=武器]');
  await page.click('[data-vm-val=staff]');
  await page.click('[data-vm-look=back][data-vm-val=none]');
  assert.equal(await page.locator('[data-view-doll],.doll-views').count(),0);
  await page.waitForSelector('#vm2dStage canvas[data-direction=front][data-layers~="acc-wpn-staff"]:not([data-layers~="acc-back-twin"])');
  await page.click('[data-undo]');
  assert.equal(await snapshot('rest'),original);
  assert.equal(await page.evaluate(()=>state.reforgePoints),balance);
  await page.click('[data-vm-look=gender][data-vm-val=female]');
  await page.click('[data-section=武器]');
  await page.click('[data-vm-look=toolStyle][data-vm-val=sword]');
  await page.waitForSelector('#vm2dStage canvas[data-layers~="ranger-scout-face"][data-layers~="ranger-scout-sword"]');
  await page.click('[data-vm-look=offhand][data-vm-val=buckler]');
  await page.waitForSelector('#vm2dStage canvas[data-layers~="ranger-scout-buckler"]:not([data-layers~="ranger-scout-fist"])');
  const armed=await snapshot('rest');
  await page.click('[data-vm-look=offhand][data-vm-val=none]');
  await page.click('[data-section=武器]');
  await page.click('[data-vm-look=toolStyle][data-vm-val=staff]');
  await page.waitForSelector('#vm2dStage canvas[data-layers~="ranger-scout-face"][data-layers~="ranger-scout-staff"]');
  const staff=await snapshot('rest');
  assert.notEqual(staff,armed);
  await page.click('[data-section=披风]');
  await page.click('[data-vm-look=capeColor][data-vm-val="#32795e"]');
  await page.waitForFunction(previous=>{
    const c=document.querySelector('#vm2dStage canvas[data-layers~="ranger-scout-staff"]');
    return c&&c.toDataURL()!==previous;
  },staff);
  assert.equal(await page.evaluate(()=>state.reforgePoints),balance);
  assert.ok(await page.isEnabled('[data-commit]'));
  await page.click('[data-undo]');
  assert.ok(await page.isDisabled('[data-commit]'));
  await page.click('[data-vm-tab=relics]');
  const stats = page.locator('.vm-relics-worn-col .vm-stat-cell');
  assert.equal(await stats.count(),8);
  assert.ok(await stats.evaluateAll(cells=>cells.every(c=>c.scrollWidth<=c.clientWidth)));
  await page.click('[data-vm-tab=gacha]');
  for(const n of [1,10]) {
    await page.evaluate(n => {
      const random = Math.random;
      let first = true;
      Math.random = () => { if(first){ first=false; return .001; } return random(); };
      try { document.querySelector('[data-vm-pull="'+n+'"]').click(); }
      finally { Math.random=random; }
    },n);
    if(n===10)await page.click('#vmGrSkipBtn');
    await page.waitForTimeout(900);
    const cards=page.locator('#vmGachaRevealOverlay .gr-card');
    assert.equal(await cards.count(),n);
    assert.ok(await cards.evaluateAll(nodes=>nodes.every(node=>getComputedStyle(node).opacity==='1')));
    assert.ok(await page.locator('.gr-card.is-relic-card .gr-card-name').first().innerText());
    await page.click('#vmGrDoneBtn');
  }
  assert.deepEqual(errors,[]);
  console.log('Single and ten-pull relic reveals passed');
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--disable-gpu']});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:850},hasTouch:true});
    await exercise(page);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
