from play import *
def s(g):
    ev=g.evaluate; tour(g,.42); ev("()=>{const s=__game.surv;s.items.axe=1;s.tool='axe';s.dirty=true}")
    ev("()=>{const s=__game.surv,o=window.OO=s.c.solids.filter(o=>o.fell&&!o.fell.kit.whole&&!o.fell.lean)[3];__game.rider.pos.set(o.x+o.r+.8,0,o.z);__game.rider.yaw=-Math.PI/2;__game.camSet(-Math.PI/2)}"); sim(g,.5)
    g.keyboard.down('KeyE'); sim(g,9); print('felled by holding',ev("()=>[OO.fell.cut,OO.hits]")); g.keyboard.up('KeyE'); sim(g,.5)
    ev("()=>{const s=__game.surv;const t=s.forage.spots.find(q=>q.id==='grass')||0;}")
    print(ev("()=>JSON.stringify(__game.surv.items)"))
    ev("()=>{const s=__game.surv;s.items.axe=0;s.tool=null}"); g.keyboard.down('KeyE'); sim(g,5); g.keyboard.up('KeyE'); print(ev("()=>JSON.stringify(__game.surv.items)"))
run(s,600,400,False)
