"""The bow and the palms: aims at a bunch of coconuts with the thumb, shoots it down, then puts arrows into a leaning trunk at three heights."""
from play import *
import math
def fn(g):
    ev=g.evaluate; tour(g,.42); ev("()=>{window.G=__game;window.S=G.surv;Object.assign(S.items,{bow:1,arrows:12});S.tool='bow';const w=G.wide(212,86);window.P=S.c.solids.filter(o=>o.tree&&S.bunch(o)&&G.land.offshore(o.x,o.z)<-14).sort((a,b)=>Math.hypot(a.x-w[0],a.z-w[1])-Math.hypot(b.x-w[0],b.z-w[1]));window.T0=P[0]}")
    print('palms with nuts',ev("()=>P.length"),'line',ev("()=>S.stem(T0).filter((_,i)=>i%3==0).map(p=>[+(p.x-T0.x).toFixed(2),+(p.y-G.land.height(T0.x,T0.z)).toFixed(2),+(p.z-T0.z).toFixed(2),+p.r.toFixed(3)])"))
    # stand 6 m away on the inland side and look up with the thumb
    ev("()=>{const l=Math.hypot(T0.x,T0.z);G.rider.pos.set(T0.x-T0.x/l*6.5,0,T0.z-T0.z/l*6.5);G.rider.yaw=Math.atan2(T0.x,T0.z);G.camSet(G.rider.yaw);G.input.mode='touch';G.input.lasso=true}"); sim(g,1.2); shot(g,'k0')
    ev("""()=>{window.steer=()=>{const B=S.bunch(T0),c=G.camera,d=B.clone().sub(c.position).normalize(),f=c.getWorldDirection(new c.position.constructor());const ay=Math.atan2(d.x,d.z)-Math.atan2(f.x,f.z),ap=Math.asin(d.y)-Math.asin(f.y);G.input.lx-=ay*.25;G.input.ly-=ap*.25;return [ay,ap,Math.asin(f.y)]}}""")
    for i in range(60): e=ev("()=>steer()"); sim(g,1/30)
    print('off by',e, 'ring gold',ev("()=>document.getElementById('aim').classList.contains('hot')")); shot(g,'k1')
    ev("()=>{G.input.lasso=false}"); sim(g,.15); shot(g,'k3'); sim(g,.25); shot(g,'k4'); sim(g,.3); shot(g,'k5'); sim(g,2); shot(g,'k6'); print('nuts on the ground',ev("()=>(S.nuts||[]).length"),'hits',ev("()=>6-(T0.left??6)"),'arrows',ev("()=>S.arrows.map(a=>[a.stuck|0,+(a.m.position.y-G.land.height(a.m.position.x,a.m.position.z)).toFixed(2)])"))
    p=ev("()=>[G.rider.pos.x,G.rider.pos.y,G.rider.pos.z,G.rider.yaw]")
    ev("()=>{const n=S.nuts[0];if(n)G.rider.pos.set(n.x+.6,0,n.z)}"); sim(g,.4); print('button',ev("()=>S.action()?.label")); ev("p=>G.rider.pos.set(p[0],p[1],p[2])",p)
    # into the leaning trunk, at three heights
    for h in (1.2,2.6,4.2):
        r=ev("""h=>{const q=S.stemAt(T0,G.land.height(T0.x,T0.z)+h),R=G.rider.pos,V=R.constructor;const f=new V(R.x,R.y+1.4,R.z),n=S.arrows.length;S.bow.position.copy(f);S.items.arrows=5;S.draw=1;S.shoot();const a=S.arrows.at(-1);a.v.copy(new V(q.x,G.land.height(T0.x,T0.z)+h,q.z).sub(f).normalize().multiplyScalar(40));window.AR=a;return [+(q.x-T0.x).toFixed(2),+(q.z-T0.z).toFixed(2)]}""",h); sim(g,.7); print('trunk at',h,'leans',r,'stuck',ev("()=>[AR.stuck|0,+(AR.m.position.y-G.land.height(T0.x,T0.z)).toFixed(2)]"))
    q=ev("()=>{const c=S.stemAt(T0,G.land.height(T0.x,T0.z)+2.6);return [c.x,G.land.height(T0.x,T0.z)+2.6,c.z]}"); close(g,'k7',q,[q[0]+(p[0]-q[0])*.6+1.6,q[1]+.3,q[2]+(p[2]-q[2])*.6],50)
    ev("()=>{G.input.stick={id:1,x:0,y:0,dx:0,dy:-.6}}"); sim(g,1.5); shot(g,'k8')
run(fn,844,390,True,None,1.3)
