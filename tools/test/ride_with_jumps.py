from play import *
# The Flower Round, ridden the way a person does: looks at the next gate, asks for the jump somewhere between far too early and nearly too late. Prints every fence and the time.
import random; random.seed(5)
def fn(g):
    ev=g.evaluate; tour(g,.36); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.R=S.rides.R.find(r=>r.id==='round');const q=R.g[0];LU.bond=20;LU.pos.set(q.x-Math.sin(q.yaw)*12,0,q.z-Math.cos(q.yaw)*12);LU.yaw=q.yaw;G.rider.pos.copy(LU.pos);G.rider.pos.x+=1}"); print(ev("()=>JSON.stringify(R.g.map((q,i)=>[Math.round(q.x),Math.round(q.z),+q.y.toFixed(1),R.jumps.includes(i)?1:0]))+' len '+R.len+' par '+R.par")); sim(g,.5); ev("()=>{G.input.tap.mount=1}"); sim(g,2.8); ev("()=>{G.input.keys.add('KeyW');G.input.keys.add('ShiftLeft')}")
    for lap in range(2):
        want=[random.uniform(2.2,8.2) for i in range(20)]; done=set(); slow=0
        for i in range(700):
            r=ev("""want=>{const q=S.rides.run,i=q?q.i:0,L=R.g[i];G.camSet(Math.atan2(L.x-LU.pos.x,L.z-LU.pos.z));const s=Math.sin(L.yaw),c=Math.cos(L.yaw),d=Math.abs((L.x-LU.pos.x)*s+(L.z-LU.pos.z)*c);let j=0;if(R.jumps.includes(i)&&d<want[i]&&!LU.air&&d>.5){G.input.tap.jump=1;j=1}return [q?q.i:-1,q?+q.t.toFixed(1):0,Math.round(LU.pos.x),Math.round(LU.pos.z),+LU.speed.toFixed(1),j,+d.toFixed(1),q?q.miss:0,S.rides.best.round?.n||0]}""",want); sim(g,.07,.035)
            if r[5] and r[0] not in done: done.add(r[0]); print('jump at gate',r[0],'from',r[6],'m, speed',r[4])
            if r[4]<2 and r[1]>1: slow+=1; print('STOPPED',r) if slow%10==1 else None
            if i%80==0: print(r)
            if lap==0 and i in(60,170,300): shot(g,f'rk{i}')
            if r[8]>lap: break
        print('lap',lap,ev('()=>JSON.stringify(S.rides.best)'),'steps standing',slow,'missed',r[7]); sim(g,2)
run(fn)
