from pathlib import Path
from subprocess import run
import os,hashlib,shutil,sys
os.chdir(Path(__file__).parent)
site=Path('site')
if site.exists():shutil.rmtree(site)
shutil.copytree('../dist',site,ignore=shutil.ignore_patterns('aistudio'))
assert not any('aistudio' in f.read_text() for f in site.rglob('*') if f.suffix in ['.css','.js','.html'])
run(['node','pack-art.cjs'],check=True)
idx=site/'index.html'
s=idx.read_text()
cb='<button type="button" style="position:fixed;z-index:2147483646;bottom:9px;left:10px;font:13px system-ui;color:#ffe4ac;background:#101b28ee;border:1px solid #bd9a5b;border-radius:7px;padding:6px 12px" onclick="if(!window.cloudUser)location.replace(\'/\')">‹ 选档</button><script>setInterval(()=>{document.getElementById("goHome").hidden=!!window.cloudUser},300)</script>'
(site/'online.html').write_text(s.replace('</body>',cb.replace('<button ','<button id="goHome" ')+'</body>'))
idx.write_text(Path('start.html').read_text().replace('/cover.jpg','/'+str(next((site/'assets').glob('diorama_mine_gold*')).relative_to(site))))
core=(site/'js/game-core.js').read_text()
assert core.count('if(!cloudEnabled()&&!state.user)setTimeout(askUserName,500);')==1
core=core.replace('if(!cloudEnabled()&&!state.user)setTimeout(askUserName,500);','').replace('云端存档','本机试玩档').replace('用户名已保存在云端','用户名已保存在本机')
(site/'js/local-core.js').write_text(core+'\n'+Path('local.js').read_text())
s=s.replace('<script src="/js/supabase-bundle.js"></script>','').replace('/js/game-core.js','/js/local-core.js')
s=s.replace('</head>','''<style>#btnAnnounce,#btnLeaderboard,#hudAnnounceBtn,#btnResetGame,#btnRedeem,#redeemBox,#redeemMsg,[data-archive-tab="market"],#btnSettingsPip{display:none!important}</style></head>''')
for name in ['normal','lab']:(site/(name+'.html')).write_text(s)
if '--site' in sys.argv:sys.exit()
target=Path('MinerV2.exe')
run(['go','build','-trimpath','-ldflags=-s -w -H=windowsgui','-o',str(target),'.'],env={**os.environ,'GOOS':'windows','GOARCH':'amd64','CGO_ENABLED':'0'},check=True)
print(hashlib.sha256(target.read_bytes()).hexdigest())
# Bundle license notices and private test instructions.
import zipfile,json
mods=run(['go','list','-m','-json','all'],stdout=-1,check=True,text=True).stdout.strip()
licenses={'Go.txt':Path(run(['go','env','GOROOT'],stdout=-1,text=True,check=True).stdout.strip())/'LICENSE'}
while mods:
    m,i=json.JSONDecoder().raw_decode(mods)
    mods=mods[i:].strip()
    if m.get('Main'):continue
    base=Path(m['Dir'])
    if 'go-webview2' in m['Path']:
        licenses['WebView2Loader.txt']=base/'webviewloader/sdk/LICENSE.txt'
    licenses[base.name.split('@')[0]+'.txt']=next(base.glob('LICENSE*'))
with zipfile.ZipFile('MinerV2-Playtest-win64.zip','w',zipfile.ZIP_DEFLATED) as z:
    z.write(target,target.name)
    z.write('使用说明.txt')
    z.write('仅云端内测需要.txt')
    z.writestr('SHA256.txt',hashlib.sha256(target.read_bytes()).hexdigest()+'  '+target.name+'\n')
    for n,p in licenses.items():z.write(p,'licenses/'+n)
