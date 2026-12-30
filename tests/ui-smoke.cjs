// Run against a locally served dist/ with Playwright and Chromium installed.
// No external requests, authenticated sessions or real market writes.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const origin = 'http://127.0.0.1:4188';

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
  const open = async id => {
    await page.evaluate(id => document.querySelector('[data-archive-tab="' + id + '"]').click(), id);
    await page.waitForTimeout(350);
  };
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
