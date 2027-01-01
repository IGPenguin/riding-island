"""A nudge moves whoever is in the way: horse, ox, goat, dog, cat. UP=1 upright. And the parrot sits on her, never on the horse."""
from play import *
UP=os.environ.get('UP')
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g)
    ev("()=>{window.G=__game;window.S=G.surv;window.R=G.rider;S.save=()=>{};S.items.axe=S.items.bow=S.items.lasso=1;S.tool='hands';S.cast.look();window.go=n=>{for(let i=0;i<n;i++)G.step(1/30)};go(20);LU.pos.x+=300;const base=()=>{R.pos.set(-150,0,215);R.yaw=0;R.speed=0;G.camSet(0)};window.base=base;base();go(10)}")
    MAKE=dict(horse="LU.act=null;LU.pos.set(R.pos.x,G.land.height(R.pos.x,R.pos.z+1.5),R.pos.z+1.5);LU.yaw=1.57;LU.speed=0;window.O=LU;window.P=LU.pos",
        ox="const o=S.plains.oxen.find(o=>!o.kid&&!o.dead);o.friend=1;o.name='Bella';o.pos.set(R.pos.x,0,R.pos.z+1.7);o.yaw=1.57;o.v=0;window.O=o;window.P=o.pos",
        goat="const o=G.animals?.goats?.[0]||S.c.animals().goats.find(q=>!q.dead);o.friend=1;o.follow=0;o.brushed=1;o.pos.set(R.pos.x,0,R.pos.z+1);o.v=0;window.O=o;window.P=o.pos",
        dog="const D=S.dogs.add({g:{},sex:'m',age:3,x:R.pos.x,z:R.pos.z+1.1});D.tame=1;D.name='Rex';S.dogs.mine.includes(D)||S.dogs.mine.push?.(D);window.O=D;window.P=D.pos",
        cat="const D=S.cats.L.find(q=>q.age>2)||S.cats.L[0];D.tame=1;D.name='Miu';D.fed=1;D.on=null;D.st='idle';D.pos.set(R.pos.x,G.land.height(R.pos.x,R.pos.z+.9),R.pos.z+.9);D.gy=D.pos.y;window.O=D;window.P=D.pos")
    for k,js in MAKE.items():
        try: ev("()=>{base();%s;go(2)}"%js)
        except Exception as e: ok(f'{k}: is there',False,str(e)[:160]); continue
        l=ev("()=>{S.busy=0;const a=S.action();window.A=a;return a?.label}"); a=ev("()=>[P.x,P.z,R.pos.x,R.pos.z]"); go=ok(f'{k}: the big button offers it',l=='Nudge',l)
        if l!='Nudge': continue
        ev("()=>{A.run();go(6)}"); 
        if k in ('horse','ox'): ev("()=>{const p=P;G.camera&&0}"); shot(g,'nudge_'+k)
        ev("()=>go(100)"); b=ev("()=>[P.x,P.z,Math.hypot(P.x-R.pos.x,P.z-R.pos.z)]"); d0=((a[0]-a[2])**2+(a[1]-a[3])**2)**.5
        ok(f'{k}: goes a few steps away',b[2]>d0+.7 and b[2]<9,[round(d0,1),round(b[2],1)]); ev("()=>{P.x+=60;S.smallgame.feathers.length=0;go(2)}")
    b=ev("()=>{LU.act=null;LU.speed=0;for(let k=0;k<300;k++){const a=k*2.4,r=440-k*.2,x=Math.cos(a)*r,z=Math.sin(a)*r;if(G.land.offshore(x,z)>-9||G.land.offshore(x,z)<-30)continue;R.pos.set(x,G.land.height(x,z),z);R.yaw=0;LU.pos.set(R.pos.x,R.pos.y-60,R.pos.z+300);G.step(1/30);S.busy=0;if(S.action())continue;LU.act=null;LU.pos.set(x,G.land.height(x,z+1.5),z+1.5);LU.yaw=1.57;G.step(1/30);G.step(1/30);S.busy=0;const l=S.action()?.label;for(let i=0;i<30;i++)G.step(1/60);return [l,document.getElementById('bAct').textContent.trim(),document.getElementById('bPet').textContent.trim(),!!S.call.stroke]}}"); ok('the big button nudges, the small one strokes',b==['Nudge','Nudge','Stroke',True],b); shot(g,'nudge_big')
    ev("()=>{base();LU.act=null;LU.pos.set(R.pos.x,G.land.height(R.pos.x,R.pos.z+1.5),R.pos.z+1.5);S.tool='lasso';go(2);S.busy=0;window.A=S.action()?.label}"); ok('with the rope in her hand she leads',(ev("()=>A") or '').startswith('Lead'),ev("()=>A"))
    ev("()=>{base();S.tool='axe';S.items.axe=1;LU.act=null;LU.pos.set(R.pos.x,0,R.pos.z+1.5);go(2);S.busy=0;window.A=S.action()?.label}"); ok('not with a tool in her hand',ev("()=>[A,S.lure?.label].includes('Nudge')")==False); ev("()=>{S.tool='hands'}")
    ev("()=>{const b=S.bird;window.B=b;b.load({f:4,n:'Rum'});base();LU.act=null;LU.pos.set(R.pos.x,0,R.pos.z+1.4);G.input.tap.mount=1;go(110)}"); ok('riding',ev("()=>G.mode")=='ride')
    far=ev("()=>{let m=0,n=0;for(let k=0;k<5;k++){B.lead.toHer();go(280);if(B.st==='hers'){n++;const q=R.chest.getWorldPosition(new G.V());m=Math.max(m,q.distanceTo(B.b.p))}B.lead.up();go(20)}return [n,m]}"); ok('the parrot sits on her shoulder, not on the horse',far[0]>2 and far[1]<.75,far); done()
run(fn,*((390,664) if UP else (725,331)))
