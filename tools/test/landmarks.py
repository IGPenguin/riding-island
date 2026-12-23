from play import *
OLD=[]
def act(g): return g.evaluate("()=>{const a=__game.surv.action();return a&&a.label}")
def doit(g,want):
    a=act(g); ok=a==want; print(('ok ' if ok else '!! ')+f'{want!r} -> {a!r}')
    g.evaluate("()=>__game.surv.action()?.run()")
def s(g):
    ev=g.evaluate; tour(g,.40); ride(g)
    ev("()=>{window.S=__game.surv;window.P=__game.sights.spots;window.go=(x,z,y=0)=>{__game.rider.pos.set(x,0,z);__game.rider.yaw=y};S.c.setFriend(LU);Object.assign(S.items,{axe:1,wood:0,boards:0});S.tool='axe';for(const p of S.lore.spots)S.lore.read[p.id]=1;S.lore.hide()}")
    B=lambda: ev("()=>Object.keys(S.done).filter(k=>k.startsWith('boon_'))")
    # homestead
    ev("()=>{const p=__game.sights.head.parent.position;go(p.x+1.6,p.z+1.6,Math.PI*1.25)}"); sim(g,.4); print('hint toast in 6.5 s; seen',ev("()=>S.seen.s_home"))
    doit(g,'Mend the wind pump'); print(' ',ev("()=>document.getElementById('toast').textContent"),B()); ev("()=>{S.items.boards=4;S.items.wood=2}"); doit(g,'Mend the wind pump'); print(B(),ev("()=>[S.items.boards,S.items.wood,__game.sights.water.map(m=>m.visible)]")); sim(g,1.6)
    g.wait_for_timeout(1500); print('card',ev("()=>document.querySelector('#card b').textContent+' | '+document.querySelector('#card p').textContent"))
    ev("()=>{const q=__game.sights.trough;LU.pos.set(q[0]+4,0,q[1]+1);go(q[0]+1.3,q[1]+.9,-2)}"); sim(g,.4); print('at trough',ev("()=>S.action()?.label")); ev("()=>{S.sting=20}"); sim(g,.1); doit(g,'Wash the snake bite'); sim(g,.9); print('sting',ev("()=>S.sting")); doit(g,'Water Luna'); sim(g,1); print('happy',ev("()=>LU.happy"),act(g))
    # stones
    ev("()=>{S.gift('stones');go(__game.sights.slab.x+1.5,__game.sights.slab.z+.6,-1.9)}"); sim(g,.5); doit(g,'Lie down until evening'); sim(g,2); g.wait_for_timeout(4200); sim(g,4); print('tod',ev("()=>__game.weather.tod.toFixed(3)"),'rest',ev("()=>!!S.rest"),'busy',ev("()=>S.busy")); g.wait_for_timeout(2000); print(B()); print('evening:',act(g))
    # bones
    ev("()=>{__game.weather.tod=.4;S.gift('bones');const q=P.bones.gift;go(q.x+1,q.z+.6,-2.1)}"); sim(g,.5); doit(g,'Carve a hook'); sim(g,1.5); ev("()=>{const q=S.boons.pile.position;go(q.x+1,q.z+.6,-2.1)}"); sim(g,.4); doit(g,'Gather the driftwood'); sim(g,2.6); print('wood',ev("()=>S.items.wood"),'pile',ev("()=>S.boons.pile.visible"),act(g))
    # cave
    ev("()=>{const w=__game.sights.cave.wallSpot;go(w[0],w[1],Math.atan2(-w[2].n.x,-w[2].n.z))}"); sim(g,.6); print('stands',ev("()=>{const w=__game.sights.cave.wallSpot;return Math.hypot(S.c.me().x-w[0],S.c.me().z-w[1]).toFixed(2)}")); doit(g,'Put your hand on the wall'); sim(g,1.5); print(B())
    ev("()=>{const q=P.cave.gift;go(q.x-1,q.z+.5,1.6)}"); sim(g,.4); doit(g,'Take the blanket'); print(ev("()=>[S.done.gift_cave,S.cloths[3]]"))
    # the arch, at a gallop
    ev("""()=>{const q=P.arch,l=Math.hypot(q.x,q.z),ox=q.x/l,oz=q.z/l,tx=-oz,tz=ox;LU.pos.set(q.x-tx*20,0,q.z-tz*20);LU.yaw=Math.atan2(tx,tz);go(LU.pos.x+.8,LU.pos.z)}"""); sim(g,.3); ev("()=>{__game.input.tap.mount=1}"); sim(g,2.6); print('mode',ev("()=>__game.mode")); ev("()=>{__game.camSet(LU.yaw);__game.input.keys.add('KeyW');__game.input.keys.add('ShiftLeft')}")
    for i in range(8):
        sim(g,.6); 
        if ev("()=>!!S.done.boon_arch"): break
    print('arch after',i,B(),ev("()=>[S.buff,LU.speed.toFixed(1)]")); sim(g,1.5); print('speed',ev("()=>LU.speed.toFixed(2)")); ev("()=>__game.input.keys.clear()")
    ev("()=>{S.flags.favour=1}"); sim(g,2.5); g.wait_for_timeout(200); print('deed use',ev("()=>[S.boons.count,S.deeds.got.use]"))
    ev("()=>S.save()"); sv=ev("()=>Object.fromEntries(Object.entries(localStorage))"); OLD.append(sv); print('diary',ev("()=>JSON.stringify(S.diary.page.log)"))
run(s,844,390,True)
# the same save made to look like one from before today
sv=OLD[0]; k=next(k for k in sv if 'gift_cave' in sv[k]); d=json.loads(sv[k]); D=d['done']
for q in list(D):
    if q.startswith('boon_') or q in('drift','drank'): del D[q]
del D['gift_cave']; D['gift_falls']=1; d['seen']['s_falls']=1; d['sk']=list(set(d.get('sk',[])+['s_falls'])); d.pop('packed',None); d['diary']['pages'][-1]['log'].setdefault('place',[]).append('The Veil')
def old(g):
    ev=g.evaluate; ev("()=>{window.S=__game.surv}"); print('old save',ev("()=>JSON.stringify([S.fresh,S.done,S.seen,S.camp.packed,S.cloths,S.diary.page.log.place,__game.sights.spots.cave.gift.G.visible])")); tour(g,.4); sim(g,2); ev("()=>{S.map&&S.toggleDiary()}"); ev("()=>{const b=[...document.querySelectorAll('#diary .tabbar button')];for(const q of b)q.click()}"); g.wait_for_timeout(900); print('ok')
run(old,844,390,True,storage={**sv,k:json.dumps(d)})
