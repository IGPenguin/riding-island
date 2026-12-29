from play import *
import math
# riding: a wild log, the surf, a sliding stop frame by frame, the macaw behind the saddle, scouting
def part(f):
    try: f()
    except Exception as e: print('FAILED',f.__name__,str(e)[:400])
def fn(g):
    ev=g.evaluate; tour(g,.36); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.B=S.bird;window.F=S.flow;LU.bond=120;S.diary.page.n=2;S.done.got_glass=true;S.items.glass=1;B.f=4;B.name='Pepper';B.sex='f';B.st='none';B.wait=1;B.next=999;B.wing=999;S.lore.read.top=1;LU.bond=20;S.items.lasso=1;S.tool='lasso'}")
    def mount(x,z,yaw): ev("([x,z,y])=>{LU.pos.set(x,G.land.height(x,z),z);LU.yaw=y;LU.speed=0;G.camSet(y);if(G.mode!=='ride'){G.rider.pos.copy(LU.pos);G.rider.pos.x+=1;G.input.tap.mount=1}}",[x,z,yaw]); sim(g,2.8)
    def side(n,da=1.57,d=5.5,h=1.5,f=40,ah=0,at=1.1):
        r=ev("()=>[...LU.pos.toArray(),LU.yaw]"); X=r[0]+math.sin(r[3])*ah; Z=r[2]+math.cos(r[3])*ah; close(g,n,(X,r[1]+at,Z),(X+math.sin(r[3]+da)*d,r[1]+h,Z+math.cos(r[3]+da)*d),f)
    def log():
        q=ev("""()=>{const l=G.logs.filter(L=>!L.userData.ride&&!L.userData.fence&&L.userData.half>1.2);let b=null,m=1e9;for(const L of l)for(const s of [1,-1]){const n=new G.V(0,0,s).transformDirection(L.matrixWorld);n.y=0;n.normalize();let bad=0;for(let k=-14;k<30;k+=2){const x=L.position.x-n.x*k,z=L.position.z-n.z*k;if(G.land.offshore(x,z)>-4)bad+=3;for(const o of S.c.solids)if(Math.hypot(o.x-x,o.z-z)<o.r+1.6)bad++;bad+=Math.abs(G.land.height(x,z)-L.position.y)*.1}if(bad<m){m=bad;b=[L.position.x-n.x*28,L.position.z-n.z*28,Math.atan2(n.x,n.z),L.position.x,L.position.z,bad]}}return b}""")
        mount(q[0],q[1],q[2]); ev("()=>{G.input.keys.add('KeyW');G.input.keys.add('ShiftLeft');window.K0=0}"); n=0
        for i in range(70):
            r=ev("q=>{const d=Math.hypot(q[3]-LU.pos.x,q[4]-LU.pos.z);if(d<6&&!window.K0){K0=1;G.input.tap.jump=1}return [+d.toFixed(1),+LU.speed.toFixed(1),+F.k.toFixed(2),LU.air?1:0,+LU.vy.toFixed(1),K0]}",q); sim(g,.1,.034)
            if r[3] and n<6: side(f'j{n}',1.3,6,1.6); n+=1
            if r[5] and not r[3] and r[0]>9: break
        print('after log',r,ev("()=>[+F.k.toFixed(2),document.querySelector('#think span').textContent]"))
        for i in range(26): ev("i=>{G.camSet(LU.yaw+(Math.floor(i/8)%2?1.0:-1.0))}",i); sim(g,.12,.03); i%4==0 and print('turn',ev("()=>[+F.k.toFixed(2),+LU.turn.toFixed(2),LU.motion.leadW,+F.held.toFixed(2),+LU.speed.toFixed(1)]"))
        shot(g,'t1')
    part(log)
    def surf():
        a=1.35; r=ev("a=>{const R=G.land.shoreR(a)-1;return [Math.cos(a)*R,Math.sin(a)*R]}",a); mount(r[0],r[1],math.atan2(math.sin(a),-math.cos(a))); ev("()=>{G.input.keys.add('KeyW');G.input.keys.add('ShiftLeft')}")
        for i in range(150):
            q=ev("()=>{const a=Math.atan2(LU.pos.z,LU.pos.x),o=G.land.offshore(LU.pos.x,LU.pos.z);G.camSet(Math.atan2(Math.sin(a),-Math.cos(a))+(o-1.2)*.10);return [+F.k.toFixed(2),+F.see.toFixed(2),+LU.speed.toFixed(1),+o.toFixed(1),+LU.depth.toFixed(2),B.st]}"); sim(g,.1,.034)
            if i%15==0: print(i,q)
            if i in(60,149): shot(g,f'w{i}')
        ok('the longer the gallop, the better it flows',q[0]>.9,q); side('w2',2.4,6,1.6,44); print(ev("()=>[document.querySelector('#think span').textContent,S.flags.flowed]"))
    part(surf)
    def slide():
        ev("()=>{B.rear=true;B.st='hers'}"); ev("()=>{const a=Math.atan2(LU.pos.z,LU.pos.x),R=G.land.shoreR(a)-9;LU.pos.x=Math.cos(a)*R;LU.pos.z=Math.sin(a)*R;LU.yaw=Math.atan2(Math.sin(a),-Math.cos(a));G.camSet(LU.yaw)}"); sim(g,1.2); shot(g,'z_'); ev("()=>{G.input.keys.delete('KeyW');G.input.keys.add('KeyS')}")
        for i in range(9): sim(g,.13,.0325); side(f'z{i}',1.45,5.2,1.3,42); print(ev("()=>[+LU.speed.toFixed(1),+F.sit.toFixed(2),!!F.slide,+F.pivot.toFixed(2),+LU.yaw.toFixed(2),+F.k.toFixed(2)]"))
        sim(g,1); print(ev("()=>[+LU.speed.toFixed(1),+LU.yaw.toFixed(2),B.st]")); shot(g,'z9'); ev("()=>{G.input.keys.clear()}"); sim(g,2)
    part(slide)
    def rear():
        ev("()=>{B.st='home';B.rear=true}"); sim(g,3); ev("()=>{B.rear=true}"); sim(g,.4); side('y1',2.3,2.6,2.3,38,-.4,1.65); side('y2',1.57,2.4,1.9,38,-.4,1.65); ev("()=>{B.rear=false}"); sim(g,.4); side('y3',.6,2.4,2.6,34,0,2.4); side('y4',2.7,2.6,2.7,34,0,2.4)
        ev("()=>{const a=Math.atan2(LU.pos.z,LU.pos.x);S.tide.add(a+.2,-3,0)}"); sim(g,.2); ev("()=>{B.next=0;B.told={};F.k=0}"); sim(g,.7); q=ev("()=>B.goal&&[B.goal.k,B.goal.x,B.goal.z]"); print('goal',q); ev("()=>{const q=B.goal;if(q)G.camSet(Math.atan2(q.x-LU.pos.x,q.z-LU.pos.z));G.input.keys.add('KeyW')}"); sim(g,3); shot(g,'x1'); sim(g,3); shot(g,'x2'); print(ev("()=>[B.st,B.b.p.distanceTo(LU.pos).toFixed(1)]"))
    part(rear)
    done()
run(fn,844,390,True,None,1.5)
