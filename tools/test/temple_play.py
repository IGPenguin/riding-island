from play import *
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g)
    put(g,-414,74,-1.65,True); ev("()=>__game.camSet(-1.65)"); sim(g,.4); g.keyboard.press('KeyG'); sim(g,3)
    g.keyboard.down('KeyW'); g.keyboard.down('ShiftLeft'); tr=[]
    for i in range(9): sim(g,1.5); tr.append(ev("()=>{const p=LU.pos;return [Math.round(p.x),+p.y.toFixed(1),Math.round(p.z),+LU.speed.toFixed(1)]}"))
    g.keyboard.up('KeyW'); g.keyboard.up('ShiftLeft'); print('ride along the cape',tr); print('discovered',ev("()=>[__game.surv.seen.s_temple,document.getElementById('card')?.innerText?.slice(0,60)]")); shot(g,'tq0')
    sim(g,3); g.keyboard.press('KeyG'); sim(g,3.2); print('mode',ev("()=>__game.mode"));print('goal',ev("()=>document.getElementById('goal')?.innerText"))
    for i in range(5):
        r=ev("i=>{const q=__game.sights.temple.rel[i],R=__game.rider;R.pos.set(q.x+.9,0,q.z+.3);R.yaw=Math.atan2(-.9,-.3);__game.camSet(R.yaw);return [q.id,+height_(q.x,q.z).toFixed(2),+(q.o.getWorldPosition(new R.pos.constructor()).y).toFixed(2)]}" .replace('height_','__game.surv.c.surface').replace(".toFixed(2)]","&&0,0]") if False else "i=>{const q=__game.sights.temple.rel[i],R=__game.rider;R.pos.set(q.x+.9,0,q.z+.3);R.yaw=Math.atan2(-.9,-.3);__game.camSet(R.yaw);return [q.id,+q.o.getWorldPosition(new R.pos.constructor()).y.toFixed(2)]}",i); sim(g,.4)
        if i in (0,2,4): ev("i=>{const q=__game.sights.temple.rel[i],c=__game.camera,p=q.o.getWorldPosition(new c.position.constructor());c.position.set(p.x+.7,p.y+.6,p.z+.5);c.lookAt(p);c.updateMatrixWorld()}",i); shot(g,f'tqr{i}',False)
        lab=ev("()=>__game.surv.action()?.label"); g.keyboard.press('KeyE'); sim(g,.7); print(r,lab,ev("()=>document.getElementById('card')?.innerText?.replace(/\\n/g,' / ').slice(0,90)"))
    sim(g,7); ev("()=>{const T=__game.sights.temple,p=T.G.localToWorld(new __game.rider.pos.constructor(18,0,.3)),R=__game.rider;R.pos.set(p.x,0,p.z);const a=T.G.localToWorld(new R.pos.constructor(16.2,0,0));R.yaw=Math.atan2(a.x-p.x,a.z-p.z);__game.camSet(R.yaw)}"); sim(g,.4); print('altar',ev("()=>[__game.surv.action()?.label,__game.rider.yaw,__game.rider.pos.x,__game.rider.pos.z,document.getElementById('card').className]")); g.wait_for_timeout(6500); g.keyboard.press('KeyE'); sim(g,1.2); print('after',ev("()=>[__game.rider.yaw,__game.surv.flags.favour,__game.surv.busy]")); shot(g,'tq1'); ev("()=>{const T=__game.sights.temple,c=__game.camera,p=T.G.localToWorld(new c.position.constructor(18.2,1.9,1.4)),q=T.G.localToWorld(new c.position.constructor(16.2,.9,0));c.position.copy(p);c.lookAt(q);c.updateMatrixWorld()}"); shot(g,'tqa',False); g.wait_for_timeout(4600); sim(g,1); shot(g,'tq2'); print('favour',ev("()=>[__game.surv.flags.favour,__game.surv.deeds.data?.()]"))
    ev("()=>{const s=__game.surv;s.toggleDiary();s.diary.tab('Finds');document.getElementById('dgFinds').scrollTop=700}"); g.wait_for_timeout(300); g.screenshot(path=OUT+'/tq3.jpg',type='jpeg'); ev("()=>{const s=__game.surv;s.diary.tab('Map')}"); g.wait_for_timeout(4200); g.screenshot(path='out/tq4.jpg',type='jpeg')
    ok('five relics found',ev("()=>__game.sights.temple.rel.every(q=>__game.surv.done['rel_'+q.id])")); print(ev("()=>{const r=__game.renderer||0;__game.render();return r?.info?[r.info.render.calls,r.info.render.triangles]:0}"))
    done()
run(s,844,390,True,scale=1.5)
