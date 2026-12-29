"""From a rope halter to a dressed horse: brush, horsehair, Eva's saddle, mending, putting on and taking off; and it is all still there after a reload."""
import sys,os,math; sys.path.insert(0,os.path.dirname(__file__))
from play import *
def fn(g):
    ev=g.evaluate; tour(g,.40); ev("()=>{window.G=__game;window.S=G.surv;for(const h of G.pool.splice(0)){G.herd.push(h);G.scene.add(h.root)}window.H=G.herd.find(x=>x.id===1);H.wild=false;H.first=0;H.name='Luna';H.tack({});G.scene.add(H.reins);H.bond=20;S.items={coconut:1,wood:1,fur:1};S.cloths={};window.mk=id=>{S.toggle(true);S.page('Make',id);const r=[...document.querySelectorAll('#recipes .want')].map(e=>e.textContent.slice(0,40));const b=document.querySelector('#recipes .want button');b&&b.click();S.toggle(false);return r}}")
    print('after taming',ev("()=>[H.tk,!!H.saddle]")); print('make brush',ev("()=>mk('brush')"),ev("()=>S.items"))
    F=ev("()=>{const a=S.care.at;G.rider.pos.set(a[0],S.care.stand.position.y,a[1]);G.rider.pos.x+=1.0;G.rider.pos.z+=.3;return [a[0],S.care.stand.position.y,a[1]]}"); sim(g,1); close(g,'s0',[F[0],F[1]+.95,F[2]],[F[0]+1.5,F[1]+1.65,F[2]+1.6],58); shot(g,'s1'); print('at the stand',ev("()=>S.action()?.label")); ev("()=>S.action().run()"); sim(g,1); shot(g,'s2'); print(ev("()=>[S.items,S.flags.oldsaddle]"))
    ev("()=>{document.getElementById('card').hidden=true;const w=G.wide(200,86);H.pos.set(w[0],0,w[1]);H.speed=0;H.act=null;H.dirt=.9;G.rider.pos.set(w[0]+1.2,0,w[1]);S.busy=0}"); sim(g,.6)
    for day in (1,2):
        ev("()=>{S.care.start(H)}"); sim(g,.6)
        for i in range(260):
            ev("i=>{const g=S.care.g;if(!g)return;const r=Math.floor(i/26);g.u=-.75+1.65*((r%2?25-i%26:i%26)/25);g.v=1.02+r*.085;G.input.lx=.03}",i); sim(g,1/30)
            if not ev("()=>!!S.care.g"): break
        ev("()=>S.care.stop()"); sim(g,.5); print('brushed',ev("()=>[S.items.hair,+H.dirt.toFixed(2),+H.shine.toFixed(2),H.kn]")); ev("()=>{H.hairD=-1}")
    print('mend',ev("()=>mk('mend')"),ev("()=>S.items")); ev("()=>{S.items.hair=4;S.items.fur=4}"); print('bridle, rug',ev("()=>[mk('bridle'),mk('rug')]"),ev("()=>[S.items,S.cloths]"))
    ev("()=>{H.arrived=3;S.busy=0;S.care.tab_='Wear';S.care.open(H)}"); sim(g,.2); print(ev("()=>[...document.querySelectorAll('#care .wr')].map(e=>e.textContent)"))
    for n in range(4):
        r=ev("()=>{const b=[...document.querySelectorAll('#care .wr button')].find(b=>b.textContent==='Put on');b?.click();return !!b}"); sim(g,.2)
        if not r: break
    ev("()=>{[...document.querySelectorAll('#care .cl button')].at(-1).click()}"); sim(g,.4); shot(g,'s3'); print('wears',ev("()=>[H.tk,S.items]")); ev("()=>S.closePanel()"); ev("()=>{S.save()}")
    sv=ev("()=>{const s=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/save$/.test(k)&&localStorage.getItem(k).includes('horses'))));const h=s.horses.find(h=>h.id===1);return {tk:h.tk,kn:h.kn,sh:h.sh,items:s.items}}"); print('saved',sv)
    ev("()=>{H.act=null;S.care.wear(H,'s','saddle')}"); sim(g,9); print('saddle off',ev("()=>[H.act?.k,H.tk.s,S.items.saddle]"))
    g.reload(); g.wait_for_function("()=>window.__game&&window.__game.surv&&window.__game.pool?.length!==undefined",timeout=90000); g.wait_for_timeout(1500); ok('bridle and rug are still there',ev("()=>{const G=__game,h=[...G.herd,...G.pool].find(h=>h.id===1);return h.name==='Luna'&&h.tk.b===1&&'0' in G.surv.cloths}")); print('after reload',ev("()=>{const G=__game,h=[...G.herd,...G.pool].find(h=>h.id===1);return [h.name,h.tk,h.kn,!!h.saddle,Object.keys(G.surv.cloths),G.surv.items.brush,G.surv.done.oldsaddle]}"))
if __name__=='__main__': run(fn,844,390,True,None,1.4); done()
