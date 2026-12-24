from play import *
from hu2 import close
def fn(g):
    ev=g.evaluate; tour(g,.42); ev("()=>{window.G=__game;window.S=G.surv;S.items.axe=1;S.tool='axe';for(const h of G.herd)h.pos.set(-600,0,600)}")
    for i,q in enumerate(["S.c.solids.filter(o=>o.tree&&!o.tree.cut).sort((a,b)=>Math.hypot(a.x-330,a.z-110)-Math.hypot(b.x-330,b.z-110))[0]","S.c.solids.filter(o=>o.fell&&!o.fell.cut&&o.fell.name==='tree'&&!o.fell.lean).sort((a,b)=>Math.hypot(a.x-330,a.z-110)-Math.hypot(b.x-330,b.z-110))[0]"]):
        ok=ev(f"()=>{{const o=window.OO={q};const r=o.r+.85;G.rider.pos.set(o.x+r*.8,0,o.z+r*.6);G.rider.yaw=Math.atan2(-.8,-.6);G.camSet(G.rider.yaw);return [o.x,o.z]}}"); sim(g,.6)
        for h in range(8):
            g.keyboard.press('KeyE'); sim(g,1.1)
            if ev("()=>!!(OO.tree?.cut||OO.fell?.cut)"): print('cut after',h+1); break
        sim(g,5); ev("()=>{G.rider.pos.x+=12}"); sim(g,.3); p=ev("()=>[OO.x,G.land.height(OO.x,OO.z),OO.z]")
        for k,(dx,dy,dz) in enumerate([(.9,1.1,.7),(-1.1,.8,.8)]): close(g,f'sp{i}{k}',[p[0],p[1]+.35,p[2]],[p[0]+dx,p[1]+dy,p[2]+dz],45)
run(fn,w=600,h=420,touch=False)
