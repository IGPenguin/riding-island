from play import *
import math
# the macaw's whole story: four visits, its name, its seat in every gait, scouting, and leaving before a swim
def part(f):
    try: f()
    except Exception as e: print('FAILED',f.__name__,str(e)[:300])
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.B=S.bird;S.diary.page.n=2;S.items.banana=9;S.items.lasso=1;S.tool=null;S.lore.read.top=1;let q=null;for(let a=.55;a<1.2&&!q;a+=.02){const r=G.land.shoreR(a)-16,x=Math.cos(a)*r,z=Math.sin(a)*r;if(!S.c.solids.some(o=>Math.hypot(o.x-x,o.z-z)<9))q=[x,z,a]}window.Q=q;G.rider.pos.set(q[0],0,q[1]);G.rider.yaw=-q[2];G.camSet(-q[2]);LU.pos.set(q[0]-8,0,q[1]-3);B.wait=0;S.done.got_glass=true;S.items.glass=1}"); sim(g,.3)
    st=lambda: ev("()=>[B.st,B.f,B.b.p.toArray().map(v=>+v.toFixed(1)),+B.b.p.distanceTo(G.rider.pos).toFixed(1),G.camera.position.distanceTo(B.b.p).toFixed(1),document.querySelector('#think span').textContent,document.querySelector('#bAct').textContent.trim()]")
    def cam(n,da,d=1.5,h=1.75,f=36,at=1.5):
        r=ev("()=>[...G.rider.root.position.toArray(),G.rider.root.rotation.y]"); y=r[1]; close(g,n,(r[0],y+at,r[2]),(r[0]+math.sin(r[3]+da)*d,y+h,r[2]+math.cos(r[3]+da)*d),f)
    def visit():
        for i in range(8):
            sim(g,1); 
            if ev("()=>B.st")=='sit': break
        print('visit',st()); shot(g,'b1'); r=ev("()=>B.b.p.toArray()"); close(g,'b2',(r[0],r[1]+.15,r[2]),(r[0]+1.1,r[1]+.5,r[2]+.9),36)
    part(visit)
    print('nothing in the way:',ev("()=>{const y=Math.atan2(B.b.p.x-G.rider.pos.x,B.b.p.z-G.rider.pos.z);G.rider.yaw=y;return S.action()?.label}"),'| log at her feet:',ev("()=>{const y=G.rider.yaw,L={parts:[{G:{position:{x:G.rider.pos.x+Math.sin(y)*.8,z:G.rider.pos.z+Math.cos(y)*.8}},kind:'log',free:1,t:1}],joints:[]};const was=S.down;S.down=[L];const r=S.action()?.label;S.down=was;return r}"),'| bird behind her:',ev("()=>{const y=G.rider.yaw;G.rider.yaw=y+3.1;const r=S.action()?.label;G.rider.yaw=y;return r||'nothing'}"))
    for k in range(4):
        def feed():
            for i in range(14):
                if ev("()=>B.st")=='sit': break
                ev("()=>{if(B.st==='none'||B.st==='gone')B.wait=0}"); sim(g,1)
            ev("()=>{const y=Math.atan2(B.b.p.x-G.rider.pos.x,B.b.p.z-G.rider.pos.z);G.rider.yaw=y;G.camSet(y-.35)}"); sim(g,.3); print(k,'ready',st()); ev("()=>{G.input.tap.act=1}"); 
            for i in range(16):
                sim(g,.5)
                if k==0 and i in(1,7,9) or k==2 and i in(4,8,11) or k==3 and i in(5,7): cam(f'f{k}_{i}',.55,2.6,1.7,40,1.1)
            print(k,'after',st())
        part(feed)
    for i in range(6): sim(g,.5)
    ok('four visits, and it is hers',ev("()=>B.f")==4); print('naming',ev("()=>[S.panel,document.getElementById('nmTitle').textContent,document.getElementById('nmCoat').textContent,document.getElementById('nmName').value]")); shot(g,'naming'); ev("()=>S.nameOk?.()"); g.wait_for_timeout(100); sim(g,1); print(st())
    def foot():
        cam('s1',.5); cam('s2',-2.6,1.6,1.8); cam('s3',1.6)
        ev("()=>{G.input.keys.add('KeyW')}"); sim(g,1.2); cam('s4',.6); sim(g,.13); cam('s5',2.6); ev("()=>{G.input.keys.delete('KeyW')}"); sim(g,.5); shot(g,'s6'); ev("()=>B.squawk('Shiny!')"); sim(g,.3); shot(g,'s7')
    part(foot)
    def horse():
        ev("()=>{LU.pos.copy(G.rider.pos);LU.pos.x+=1.3;LU.yaw=G.rider.yaw}"); ev("()=>{G.input.tap.mount=1}"); sim(g,3); print('up',st())
        for i in range(12):
            if ev("()=>B.st")=='hers': break
            sim(g,.5)
        ev("()=>{B.rear=false}"); cam('r1',.7,2.0,1.3,40,.75); ev("()=>{B.rear=true}"); sim(g,.05); cam('r2',2.4,2.6,1.2,40,.3); cam('r3',1.57,2.4,1.0,40,.2)
        ev("()=>{G.input.keys.add('KeyW');B.next=999;B.wing=999}"); sim(g,2.5)
        for i in range(4): cam(f'c{i}',2.3,2.8,1.1,38,.3); sim(g,.12)
        ev("()=>{B.rear=false;G.input.keys.add('ShiftLeft')}"); sim(g,2.5)
        for i in range(4): cam(f'g{i}',1.2,2.4,1.0,38,.7); sim(g,.10)
        shot(g,'r5'); print('gallop',st())
    part(horse)
    def scout():
        ev("()=>{G.input.keys.clear()}"); sim(g,2.5); ev("()=>{const a=Math.atan2(G.rider.pos.z,G.rider.pos.x);S.tide.add(a+.16,-3,0)}"); sim(g,.2); ev("()=>{B.next=0;B.told={}}"); sim(g,1.2); print('scout',st(),ev("()=>B.goal&&B.goal.k")); shot(g,'q1'); ev("()=>{const q=B.goal;if(q)G.camSet(Math.atan2(q.x-G.rider.pos.x,q.z-G.rider.pos.z))}"); sim(g,5); shot(g,'q2'); print(st()); ev("()=>{const q=B.goal;if(q){LU.pos.set(q.x-5,0,q.z-3);G.rider.pos.copy(LU.pos)}}"); sim(g,.5); shot(g,'q3'); sim(g,4); print(st())
        ev("()=>{const a=Math.atan2(LU.pos.z,LU.pos.x),r=Math.hypot(LU.pos.x,LU.pos.z);LU.pos.x+=Math.cos(a)*45;LU.pos.z+=Math.sin(a)*45}"); sim(g,2.5); print('sea',st(),ev("()=>LU.depth")); shot(g,'q4')
    part(scout); done()
run(fn,844,390,True,None,1.5)
