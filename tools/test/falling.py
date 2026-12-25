# what falling trees do: crates, a fence, a row of palms, horses and goats under them, a camp they should miss, water
import sys; sys.argv=['x']
from strips import *
import horses
def fn(g):
    ev=g.evaluate; setup(g,.42); ev(horses.SET); T(g,"S.save=()=>{};document.body.classList.add('photo');A.forEach(h=>h.pos.x+=900);Object.assign(S.items,{axe:1});S.tool='axe';G.weather.auto=false;S.done.parted=true;S.hands.geT=99;G.animals.goats.forEach(q=>q.pos.x+=900)")
    # a palm that stands free, on flat ground
    ev("""()=>{window.PALMS=S.c.solids.filter(o=>o.tree&&!o.tree.rope&&!o.tree.kit&&Math.abs(G.land.height(o.x+4,o.z)-G.land.height(o.x-4,o.z))<.8&&G.land.offshore(o.x,o.z)<-12);
     const near=(o,r)=>S.c.solids.filter(q=>q!==o&&Math.hypot(q.x-o.x,q.z-o.z)<r).length;PALMS.sort((a,b)=>near(a,9)-near(b,9)||a.x-b.x);window.NEXT=0;
     window.PUT=(a)=>{const o=window.O=PALMS[NEXT++];G.rider.pos.set(o.x-Math.sin(a)*1.1,0,o.z-Math.cos(a)*1.1);R.yaw=a;window.HH=o.tree.H*o.tree.s;window.AT=(h,l=0)=>[o.x+Math.sin(a)*h+Math.cos(a)*l,o.z+Math.cos(a)*h-Math.sin(a)*l];return [o.x,o.z,HH]}}""")
    def view(n,side=9,h=2.6,q=.45,fov=52):
        x,z=ev(f"()=>AT(HH*{q},{side})"); a,b=ev(f"()=>AT(HH*{q},0)"); y=ev("p=>G.land.height(p[0],p[1])",[a,b]); look(g,[a,y+1.2,b],[x,y+h,z],fov); shot(g,n)
    def fall(n,each=(.9,1.5,1.9,2.6),**k):
        t=0; ev("()=>{S.fell(O)}")
        for i,x in enumerate(each): go(g,x-t); t=x; view(f'{n}{i}',**k)
        go(g,2.6)
    print('palm',ev("()=>PUT(.7)"),'of',ev("()=>PALMS.length"))
    ev("()=>{const [x,z]=AT(3.2),G_=new THREE_.Group()}") if False else None
    # crate
    ev("()=>{const [x,z]=AT(3.6),C=S.cast.boxes[0];C.x=x;C.z=z;C.y=G.land.height(x,z);C.G.position.set(x,C.y,z);if(C.solid){C.solid.x=x;C.solid.z=z}window.CR=C}"); n0=ev("()=>S.cast.boxes.length"); go(g,.3); fall('a'); print('crates before/after',n0,ev("()=>[S.cast.boxes.length,S.crack.loot.length]"))
    # fence across, with a horse and a goat behind it
    print(ev("()=>PUT(2.0)")); ev("()=>{const s=(a,b)=>S.ranch.seg?S.ranch.seg:0;const p=(h,l)=>{const [x,z]=AT(h,l);return {x,z}};const K=Object.getOwnPropertyNames(Object.getPrototypeOf(S.ranch));window.KK=K.join(' ');LU.pos.set(...(([x,z])=>[x,0,z])(AT(5.5,.4)));LU.yaw=1;const q=G.animals.goats[0];q.pos.set(...(([x,z])=>[x,0,z])(AT(4.2,-.4)))}"); print(ev("()=>KK"))
    ev("()=>{for(const [l0,l1] of [[-5,-1.7],[-1.7,1.7],[1.7,5]]){const [ax,az]=AT(3.4,l0),[bx,bz]=AT(3.4,l1);S.ranch.add?.({x:ax,z:az},{x:bx,z:bz})}}"); go(g,.3); n0=ev("()=>S.ranch.segs.length"); fall('b'); print('fence',n0,ev("()=>[S.ranch.segs.length,S.crack.loot.at(-1)?.label]"),'horse beside the trunk by',ev("()=>[LU,G.animals.goats[0]].map(q=>+Math.abs(S.timber.at(O,new G.V(Math.sin(2),0,Math.cos(2)),q.pos)[1]).toFixed(1))"))
    # three in a row
    ev("()=>{const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);let best=null;for(const o of PALMS)if(!o.tree.cut)for(const p of PALMS)if(p!==o&&!p.tree.cut){const H=o.tree.H*o.tree.s,d=D(o,p);if(d<2||d>H*.8)continue;const a=Math.atan2(p.x-o.x,p.z-o.z),u=new G.V(Math.sin(a),0,Math.cos(a));let n=0;for(const q of PALMS)if(q!==p&&q!==o&&!q.tree.cut){const e=D(p,q);const [h,l]=S.timber.at(p,u,q);if(h>1.5&&h<H*.75&&Math.abs(l)<.6)n++}if(!best||n>best.n)best={o,p,a,n}}window.BB=best;PALMS.splice(NEXT,0,best.o)}"); print('row',ev("()=>[BB.n,...PUT(BB.a)]"))
    n0=ev("()=>PALMS.filter(o=>o.tree.cut).length"); go(g,.2); fall('c',(1.0,1.6,2.2,3.2),side=13,h=4,q=.9,fov=60); go(g,3); print('palms down',ev("()=>PALMS.filter(o=>o.tree.cut).length")-n0)
    # a camp in the way
    ev("()=>PUT(.2)"); ev("()=>{const [x,z]=AT(4,0);S.place('tent',x,z,0);window.TN=[x,z,S.builds.length]}"); print('camp',ev("()=>TN")); go(g,.2); ev("()=>{window.AA=S.timber.aim(O,new G.V(Math.sin(.2),0,Math.cos(.2)),HH)}"); print(' turned by',ev("()=>+(Math.atan2(AA.x,AA.z)-.2).toFixed(2)"))
run(fn,560,400,False,None,1)
