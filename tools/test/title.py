# title and settings with real touches: continue, new game (the old island is kept), load it again, every page upright and sideways
# title.py 0 = upright, 1 = sideways, flow = new game and back
import os,json,sys,time
from playwright.sync_api import sync_playwright
from play import launch as browser,turn,indoors,ok,done
OUT=os.environ.get('OUT','.'); PORT=os.environ.get('PORT','8124'); SAVE=open(os.path.join(os.path.dirname(__file__),'save_v4.json')).read()
def ready(g): g.wait_for_function("()=>window.__game&&__game.ready&&!document.getElementById('go').disabled",timeout=45000)
def go(p,w,h,flow):
    held=turn(); b=browser(p); x=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=True); indoors(x); g=x.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:300])); n=f'title_{w}_'
    shot=lambda k:(g.wait_for_timeout(350),g.screenshot(path=os.path.join(OUT,n+k+'.png')))
    fits=lambda q:g.evaluate("q=>{const e=document.querySelector(q),r=e.getBoundingClientRect();return [Math.round(r.top)>=0&&Math.round(r.bottom)<=innerHeight&&r.right<=innerWidth,e.scrollHeight-e.clientHeight]}",q)
    url=f'http://localhost:{PORT}/index.html'; g.goto(url); ready(g); print('load ',flush=True); shot('fresh'); ok('a new player gets New game only',g.inner_text('#go')=='New game' and not g.is_visible('#bNew')); print(w,'fresh:',g.inner_text('#go'),'| new game shown',g.is_visible('#bNew'))
    g.evaluate("s=>localStorage.setItem('riding-island.save',s)",SAVE); g.goto(url); ready(g); shot('saved'); print(w,'saved:',g.inner_text('#go'),'|',g.inner_text('#tag'),'| new game shown',g.is_visible('#bNew'))
    if not flow:
        g.tap('#bNew'); shot('sure'); print(w,'asks:',g.inner_text('#goSure').replace('\n',' / ')); g.tap('#bBack'); g.tap('#bSet'); shot('set0'); print(w,'settings on the title fit:',fits('#menu .sheet')); g.tap('#menuX'); g.tap('#bLoad'); shot('load'); print(w,'load fits:',fits('#menu .sheet')); g.tap('#menuX')
        g.tap('#go'); g.wait_for_timeout(1500); g.tap('#bMenu'); shot('set'); ok('the settings fit',fits('#menu .sheet')[0],fits('#menu .sheet'))
        for k in ('gHow','gSky','gCode'): g.tap('#'+k); shot(k); print(w,k,'fits:',fits('#menu .sheet'),'|',g.inner_text('#menuH')); g.tap('#menuX')
        print(w,'back on settings:',g.inner_text('#menuH'),g.is_visible('#menu')); g.tap('#menuX'); g.wait_for_timeout(400); ok('and close',not g.is_visible('#menu'))
    else:
        g.tap('#go'); g.wait_for_timeout(1500)
        D="()=>{const q=k=>{try{return JSON.parse(localStorage.getItem('riding-island.'+k)||'null')}catch{return 0}},a=q('save'),c=q('save.before');return [a?.items?.shovel??null,c?.items?.shovel??null,__game.surv.fresh,document.body.classList.contains('play')]}"
        print('before',g.evaluate(D)); g.tap('#bMenu'); g.wait_for_timeout(300); g.tap('#gHome'); g.wait_for_timeout(1200); ready(g); print('title again:',g.inner_text('#go')); g.tap('#bNew'); g.tap('#bSure'); g.wait_for_timeout(1500); ready(g); g.wait_for_timeout(800); print('new game',g.evaluate(D)); shot('new')
        g.goto(url); ready(g); g.wait_for_timeout(300); g.tap('#bLoad'); shot('old'); print('kept:',[e.inner_text() for e in g.query_selector_all('.old')]); g.tap('.old'); g.wait_for_timeout(1500); ready(g); print('loaded again',g.evaluate(D),g.inner_text('#tag'))
    ok('no errors',not E,E); b.close()
with sync_playwright() as p:
    go(p,*[(393,671,False),(725,331,False)][int(sys.argv[1])] if len(sys.argv)>1 and sys.argv[1]!='flow' else (393,671,True))
done()
