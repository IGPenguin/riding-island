import sys,time,json,os,re,fcntl,base64,tempfile
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.environ.get('OUT',HERE+'/out'); os.makedirs(OUT,exist_ok=True)
URL=f"http://localhost:{os.environ.get('PORT','8124')}/index.html?test"
def turn():
    """one of two places in front of the machine: more than two browsers without a graphics card only slow each other down"""
    t=time.time()
    while True:
        for i in range(1,1+int(os.environ.get('BROWSERS',2))):
            f=open(os.path.join(tempfile.gettempdir(),f'island-browser-{i}.lock'),'w')
            try: fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB); w=time.time()-t; w>3 and print('waited',round(w),'s for a free browser'); os.environ.get('RUNNER') and print('slot',flush=True); return f
            except OSError: f.close()
        time.sleep(.5)
BAD=[]
def ok(what,yes,more=''): print('ok  ' if yes else 'BAD ',what,more); yes or BAD.append(what)
def done(): print('problems',BAD); sys.exit(len(BAD)>0)
def sim(g,s,dt=1/30):
    g.evaluate("([n,dt])=>{for(let i=0;i<n;i++)__game.step(dt)}",[max(1,int(s/dt)),dt])
def shot(g,name,ui=True):
    g.evaluate("()=>{__game.render()}")
    if ui: g.screenshot(path=f'{OUT}/{name}.jpg',type='jpeg',quality=88)
    else:
        d=g.evaluate("()=>{__game.render();return document.getElementById('view').toDataURL('image/jpeg',.9)}"); open(f'{OUT}/{name}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
CHROMES=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',os.path.expanduser('~/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'),'/usr/bin/google-chrome','/usr/bin/chromium']
# on Linux the picture is computed without a graphics card (slow, but the same everywhere); on a Mac the real one is used. SOFT=1 or SOFT=0 decides otherwise
SOFT=os.environ.get('SOFT','1' if sys.platform.startswith('linux') else '0')=='1'
def launch(p):
    """the Chrome of this machine (CHROME=/path/to/it picks another), or else the one that came with Playwright"""
    exe=os.environ.get('CHROME') or next((c for c in CHROMES if os.path.exists(c)),None)
    return p.chromium.launch(executable_path=exe,args=['--ignore-gpu-blocklist']+(['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] if SOFT else ['--use-angle=metal'] if sys.platform=='darwin' else []))
def indoors(c):
    """a test never reaches anybody outside: no report may land among the real ones"""
    c.route(re.compile(r'https?://(?!localhost|127\.0\.0\.1)'),lambda r: r.abort()); c.add_init_script('performance.setResourceTimingBufferSize(2000)') # a browser remembers 250 files, the game has more
def run(fn,w=844,h=390,touch=True,url=None,scale=1,storage=None,expect=None):
    """expect: errors that belong to the test"""
    url=url or URL; held=turn()
    with sync_playwright() as p:
        b=launch(p)
        c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=scale)
        indoors(c); g=c.new_page(); errs=[]
        g.on('console',lambda m: errs.append(m.text[:600]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'swiftshader' not in m.text.lower() else None); g.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)[:900]))
        t=time.time(); g.goto(url)
        if storage: g.evaluate("s=>{for(const k in s)localStorage.setItem(k,s[k])}",storage); g.reload()
        try:
            for _ in range(150):
                if any('PAGEERR' in e or 'does not provide' in e or 'is not defined' in e or 'TypeError' in e for e in errs): raise Exception('page error')
                try: g.wait_for_function('window.__game&&__game.ready',timeout=1000); break
                except Exception as x:
                    if 'Timeout' not in str(x): raise
            else: raise Exception('timeout')
        except Exception as e: print('NOT READY',errs[:6]); raise
        print('load',round(time.time()-t,1),flush=True)
        try: fn(g)
        finally:
            for e in dict.fromkeys(errs): expect and re.search(expect,e) or print('ERR',e)
        b.close()
def tour(g,tod=.42,kind='sun',old=True):
    g.evaluate("([tod,kind,old])=>{const G=__game;if(old)G.surv.cast.old();G.surv.cast.begin=()=>{};for(const h of G.herd)h.greet=0;G.surv.cast.look();G.surv.intro=()=>{};G.surv.rest=null;G.surv.busy=0;G.rider.hat.visible=true;G.weather.auto=false;G.weather.set(kind);{const W=G.weather;W.base=W.cloud=kind==='rain'?1:kind==='fog'?.35:kind==='grey'?.62:.09;W.fall=kind==='rain'?1:0;W.rain=W.fall*.9;W.fog=kind==='fog'?1:0;W.wet=W.fall}G.weather.tod=tod;G.weather.bake();G.begin()}",[tod,kind,old]); g.wait_for_timeout(150)
def ride(g):
    g.evaluate("""()=>{const G=__game;for(const h of G.pool.splice(0)){G.herd.push(h);G.scene.add(h.root)}
    const h=G.herd.find(x=>x.id===1);if(h.wild!==false){h.wild=false;h.tame=true;h.name='Luna';h.fed=.9;h.tack();G.scene.add(h.reins);h.wild=false}window.LU=h}""")
def put(g,x,z,yaw,onhorse=True):
    g.evaluate("""([x,z,yaw,on])=>{const G=__game;G.rider.pos.set(x,0,z);G.rider.yaw=yaw;if(on){LU.pos.set(x+.9,0,z);LU.yaw=yaw;LU.graze=0}}""",[x,z,yaw,onhorse])

CAM="""([x,y,z,tx,ty,tz,f])=>{const C=__game.camera;C.position.set(x,y,z);C.fov=f||40;C.updateProjectionMatrix();C.lookAt(tx,ty,tz);C.updateMatrixWorld(true)}"""
def close(g,n,at,frm,f=38):
    """one picture with a free camera: looks from frm at at"""
    g.evaluate(CAM,[*frm,*at,f]); shot(g,n,False)
