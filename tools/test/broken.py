from play import *
import json
# breaks things on purpose and looks whether the game carries on
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); sim(g,1); ev("()=>{window.G=__game;window.S=G.surv}")
    ev("()=>{S.farm.update=()=>{throw new Error('farm broke')};G.wild.update=()=>{throw new Error('wild broke')};S.farm.data=()=>{throw new Error('no data')}}"); sim(g,3); p=ev("()=>[G.rider.pos.x,G.rider.pos.z]"); ev("()=>{G.input.keys.add('KeyW')}"); sim(g,1); print('still walking',p,ev("()=>[G.rider.pos.x,G.rider.pos.z]")); ev("()=>G.input.keys.clear()")
    ev("()=>{S.items.wood=7;S.save()}"); d=json.loads(ev("()=>localStorage.getItem('riding-island.save')")); print('saved',d['items'],d.get('farm') and len(d['farm']['p'])); print(ev("()=>document.getElementById('hiccup').textContent.slice(-120)"))
    ev("()=>{G.rider.pos.x=NaN}"); sim(g,.3); print('after NaN',ev("()=>[G.rider.pos.x,G.rider.pos.z]"))
    # walled in by stones
    ev("()=>{const p=G.rider.pos;window.O=[];for(let i=0;i<10;i++){const a=i*.628,o={x:p.x+Math.cos(a)*1.05,z:p.z+Math.sin(a)*1.05,r:.42};S.c.solids.push(o)}window.p0=[p.x,p.z]}")
    for k in ['KeyW','KeyD','KeyS','KeyA','KeyW','KeyD','KeyS']: ev("k=>{G.input.keys.clear();G.input.keys.add(k)}",k); sim(g,.9)
    ev("()=>G.input.keys.clear()"); print('freed by',ev("()=>Math.hypot(G.rider.pos.x-p0[0],G.rider.pos.z-p0[1])"))
def bad(raw,prev=None):
    def f(g):
        ev=g.evaluate; print(g.inner_text('#go')); ev("()=>{__game.begin()}"); sim(g,1); print(ev("()=>[__game.surv.diary.page.n,JSON.stringify(__game.surv.items),localStorage.getItem('riding-island.save.broken')?.length,__game.surv.builds.length]"))
    run(f,storage={'riding-island.save':raw,**({'riding-island.save.prev':prev} if prev else {})})
good=open(HERE+'/old_save.json').read(); print('--- cut off'); bad(good[:900],good); d=json.loads(good); d['ranch']={'seg':[[1],None]}; d['diary']['pages'][0]=None; d['horses'][0]['g']=None; print('--- parts broken'); bad(json.dumps(d))
