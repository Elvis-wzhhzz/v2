const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']});
 const origin=process.env.ORIGIN||'http://127.0.0.1:4282';
 try{
 for(const mode of ['closed','empty','old','current','failed']){
  const p=await b.newPage();p.setDefaultTimeout(6500);
  const errors=[],calls=[];
  let dataRow;
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
    const req=r.request(),url=new URL(req.url());
    if(url.origin===origin)return r.continue();
    if(!url.pathname.includes('/rpc/'))return r.abort();
    const name=url.pathname.split('/').pop();
    calls.push(name);
    if(name!=='server_now'&&name!=='get_announcements'&&!name.startsWith('v22_'))errors.push(name);
    if(mode==='closed'&&name==='v22_session_claim')return r.fulfill({status:403,json:{code:'42501',message:'V22_CLOSED'}});
    let data={};
    if(name==='v22_market_action'){
      const {op,a}=req.postDataJSON();
      if(op!=='ki_cancel_all'||!a.p_device)errors.push('market reset payload');
      data={market_seq:0,revision:0,deliveries:[],pending_events:[]};
    }
    if(name==='v22_pull_backup_saves')data=[];
    if(name==='v22_pull_save'){
      if(mode==='failed')return r.fulfill({status:500,json:{message:'failed'}});
      data=mode==='empty'?{}:dataRow;
    }
    if(name==='server_now')data=Date.now();
    if(name==='v22_push_save'){
      const body=req.postDataJSON();
      if(body.p_version!==22||!body.p_data.startsWith('V22.'))errors.push('wrong save version');
      if(process.env.SAVE_FIXTURE)require('node:fs').writeFileSync(process.env.SAVE_FIXTURE,body.p_data);
    }
    return r.fulfill({json:data});
  });
  await p.goto(origin);await p.waitForSelector('#archiveDrawer',{state:'attached'});
  await p.waitForTimeout(500);
  dataRow=await p.evaluate(mode=>{
    const key='minerRememberLogin_v22';
    localStorage.setItem(key,JSON.stringify({e:'fixture',p:'remove-me'}));
    if(_rememberLoad().e!=='fixture'||'p' in JSON.parse(localStorage.getItem(key)))throw Error('old password retained');
    _rememberSave('fixture','ignored');
    if('p' in JSON.parse(localStorage.getItem(key)))throw Error('password retained');
    _rememberClear();
    const old=saveEncode({...defaultState(),ver:'17.3',v:21,momentAmber:777});
    const current=saveEncode({...defaultState(),momentAmber:333});
    if(saveDecode(old)||saveDecode(old.replace('V22.','S3.'))||saveDecode(current).v!==22)throw Error('save boundary');
    localStorage.setItem('minerLocalBuf_v1_fixture',JSON.stringify({uid:'fixture',v:21,data:old}));
    return {save_data:mode==='old'?old:current,save_version:22};
  },mode);
  await p.evaluate(async()=>{
    document.querySelector('#overlay').classList.remove('show');_loginModalUp=false;
    cloudUser={id:'fixture',email:'user@example.invalid'};if(localLoad())throw Error('legacy buffer');
    await afterLogin();
  });
  await p.waitForTimeout(2700);
  if(mode==='closed'){
    assert.equal(calls.filter(c=>c==='v22_session_claim').length,1);
    assert.ok(!calls.includes('v22_pull_save')&&!calls.includes('v22_push_save'));
    assert.equal(await p.locator('#legacyHome').getAttribute('href'),'https://kgcs.top/');
    assert.match(await p.locator('#floginMsg').innerText(),/暂未向此账号开放/);
  }else if(mode==='empty'){
    assert.ok(await p.evaluate(()=>!_as.pulling&&state.v===22&&state.momentAmber!==777));
    await p.evaluate(()=>marketRpc('market_ki_cancel_all',{p_device:DEVICE_ID}));
    assert.ok(calls.includes('v22_market_action'));
    await p.evaluate(()=>cloudPush());
    assert.ok(calls.includes('v22_push_save'));
  }else if(mode==='current'){
    assert.ok(await p.evaluate(()=>_svc.cands.auto.st.momentAmber===333));
  }else{
    assert.ok(await p.evaluate(()=>_gameFrozen&&!cloudUser));
    assert.ok(!calls.includes('v22_push_save'));
  }
  assert.ok(await p.evaluate(()=>!!localStorage.getItem('minerLocalBuf_v1_fixture')));
  assert.deepEqual(errors,[]);console.log(mode,'passed');await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,220));process.exitCode=1});
