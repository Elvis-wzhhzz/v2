// Included exclusively by the two local playtest pages.
(function(){
  'use strict';
  const mode=location.pathname==='/lab.html'?'lab':'normal';
  const key='preview22.'+mode, label=mode==='lab'?'物资体验':'本机试玩';
  let live=false,pending,warning=false;
  function write(){
    if(!live||saveBlocked)return false;
    try{
      state.lastSeen=gameNow();
      const raw=saveEncode(state);
      if(!raw.startsWith('V22.'))throw Error();
      localStorage.setItem(key,raw);
      lastSaveTime=Date.now();saveOK=true;warning=false;updateSaveLabel();return true;
    }catch{
      if(!warning)toast('无法保存，请检查本机存储空间','#ff7979');
      warning=true;saveOK=false;return false;
    }
  }
  function queue(){if(live&&!pending)pending=setTimeout(()=>{pending=null;write()},500)}
  function menu(){
    const ok=write();
    showModal({title:label,body:ok?'已保存到本机。两份试玩进度彼此独立，均不会上传云端。':'未能保存，暂时无法切换。',
      confirmText:ok?'返回选档':'知道了',cancelText:ok?'继续游戏':'',
      onConfirm:()=>{if(ok&&write())location.replace('/')}});
  }
  saveGame=manual=>manual?write():queue();
  localSave=write;milestoneSave=queue;scheduleCloudPush=queue;scheduleLocalSave=queue;
  bindAutoSaveEvents=()=>{};
  _svcSettleFlush=()=>{};
  showCloudPanel=menu;
  updateSaveLabel=()=>{if($('saveState'))$('saveState').textContent=label+' · '+(warning?'保存失败':'自动保存')};
  renderCloudBanner=()=>{if($('btnCloudTop')){$('btnCloudTop').title='保存并切换进度';$('btnCloudTop').onclick=menu}};
  doKiReset=doKiResetCore;
  window.addEventListener('load',()=>{
    const btn=$('btnSettingsCloud');if(btn)btn.textContent='保存 / 选档';
    document.title='矿工传说 · '+label;
    try{
      const raw=localStorage.getItem(key);
      if(raw){
        const st=saveDecode(raw);
        if(!st||st.previewSlot!==mode)throw Error();
        cloudApplySave(st,null,null,null);
      }else{
        state.previewSlot=mode;
        if(mode==='lab'){
          state.gold=state.totalGold=state.runGold=100000000;
          state.wild.invites=120;
          state.gem.ore=50000;state.gem.oreTotal=50000;
          for(const c of ['r','g','b','y','p','k']){
            state.gem.shards[c]=500;
            for(let lv=1;lv<=10;lv++)state.gem.gems.push({c,lv,lu:9});
            state.gem.hist[c]=10;
          }
          state.gem.craftedMax=10;
          state.gemObtained=60;
          derived=calcDerived();rebuildAll();render();
        }
      }
      live=true;write();setInterval(write,5000);
      addEventListener('pagehide',write);
      document.addEventListener('visibilitychange',()=>{if(document.hidden)write()});
      if(!state.user)askUserName();
    }catch(e){
      live=false;freezeGame();
      showModal({title:'此档暂时无法载入',body:'自动保存已暂停，原档不会被覆盖。',locked:true,confirmText:'返回选档',onConfirm:()=>location.replace('/')});
    }
  });
})();
