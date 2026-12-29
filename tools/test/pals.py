# The page about a dog, a cat, a goat and a hen, and the button with their faces: tools/test/out/pal_*.png
import os,json,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from play import launch,turn,indoors,ok,done
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__)); O=os.environ.get('OUT',H+'/out'); PORT=os.environ.get('PORT','8124'); os.makedirs(O,exist_ok=True); SV=json.dumps(open(H+'/save_v4.json').read())
SET="""async()=>{const G=__game,s=G.surv,R=G.rider;document.getElementById('start').remove();G.weather.pin('sun');G.weather.goto(.45);G.begin();const {litter}=await import('./src/dogbody.js').catch(()=>({}));
for(const h of G.herd){h.pos.x+=60}
Object.assign(s.items,{axe:1,lasso:1,meat:2,fish:1,grass:4,corn:3,flower:2});for(let i=0;i<30;i++)G.step(1/30);
window.at=(d,a)=>({x:R.pos.x+Math.sin(R.yaw+a)*d,z:R.pos.z+Math.cos(R.yaw+a)*d});return [s.dogs.L.length,s.cats.L.length,G.herd.length,s.c.animals().goats.length,s.hens.L.length]}"""
PUT={'dog':"()=>{const s=__game.surv,D=s.dogs.L.find(d=>d.age>=3);const p=at(1.6,.2);Object.assign(D,{tame:1,trust:3,name:'Rufus',fed:.2,mode:'follow',st:'idle'});if(D.g)D.g.f=[0,.5,.5,0,0,0];D.pos.set(p.x,0,p.z)}",
'cat':"()=>{const s=__game.surv,D=s.cats.L.find(d=>d.age>=3&&d.g.k===1)||s.cats.L[0];const p=at(1.4,.2);Object.assign(D,{tame:1,trust:3,name:'Olive',fed:.6,st:'idle',love:9});D.pos.set(p.x,0,p.z)}",
'goat':"()=>{const s=__game.surv,g=s.c.animals().goats.find(q=>!q.kid&&!q.dead);const p=at(1.7,.2);g.friend=true;g.follow=30;g.pos.set(p.x,0,p.z)}",
'hen':"()=>{const s=__game.surv,b=s.hens.L.find(q=>q.k<3);const p=at(1.1,.2);b.tame=1;b.name=b.name||'Greta';b.p.set(p.x,0,p.z);b.home={x:p.x,z:p.z}}"}
AWAY="()=>{const s=__game.surv,R=__game.rider;for(const D of [...s.dogs.mine,...s.cats.mine])D.tame=0,D.pos.x+=300;for(const g of s.c.animals().goats)if(g.friend){g.friend=false;g.pos.x+=200}for(const b of s.hens.L)if(b.tame){b.tame=0;b.p.x+=200}}"
with sync_playwright() as p:
    held=turn(); b=launch(p)
    for w,h in ((393,671),(725,331)):
        x=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=True); indoors(x); g=x.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:300])); g.on('console',lambda m:E.append(m.text[:300]) if m.type=='error' and '404' not in m.text else None); g.add_init_script('localStorage.setItem("riding-island.save",'+SV+')')
        g.goto(f'http://localhost:{PORT}/index.html?test'); g.wait_for_function("()=>window.__game&&__game.ready",timeout=45000); print('load ',w,g.evaluate(SET),flush=True)
        for k in PUT:
            g.evaluate(PUT[k]); r=g.evaluate("()=>{const G=__game;for(let i=0;i<14;i++)G.step(1/30);G.render();const B=document.getElementById('bCare');return [B.hidden,B.dataset.k,B.getAttribute('aria-label'),B.className]}")
            if w==393: g.wait_for_timeout(250); g.screenshot(path=f'{O}/pal_{k}_btn.png')
            g.evaluate("()=>{const G=__game;document.getElementById('bCare').click();for(let i=0;i<45;i++)G.step(1/30);G.render()}"); g.wait_for_timeout(300); g.evaluate("()=>{__game.step(1/30);__game.render()}"); g.screenshot(path=f'{O}/pal_{k}_{w}.png')
            q=g.evaluate("()=>{const e=document.getElementById('care'),c=e.querySelector('.scroll');return [e.hidden,e.querySelector('h2').textContent,c.innerText.replace(/\\n+/g,' | '),c.scrollHeight-c.clientHeight]}"); ok(f'{k} at {w}: a button with its face, a page that fits',not r[0] and r[1]==k and not q[0] and q[1],(r,q))
            if w==393:
                t=g.evaluate("()=>{const G=__game,e=document.getElementById('care'),B=[...e.querySelectorAll('.til button')],o=[];const b=B[0];b.click();for(let i=0;i<200;i++)G.step(1/30);G.render();return [b.textContent,'panel',G.surv.panel,G.surv.hens.held?'held':'',e.querySelector('.say')?.textContent]}"); print('     tap:',t)
                g.evaluate("()=>{const G=__game;if(G.surv.hens.held)G.surv.hens.free(G.rider.pos.x+.6,G.rider.pos.z)}")
            g.evaluate("()=>{const G=__game;G.surv.closePanel();}"); g.evaluate(AWAY); g.evaluate("()=>{const G=__game;for(let i=0;i<20;i++)G.step(1/30)}")
        ok('no button when nobody is near',g.evaluate("()=>document.getElementById('bCare').hidden")); ok('no errors',not E,E[:3]); x.close()
    b.close()
done()
