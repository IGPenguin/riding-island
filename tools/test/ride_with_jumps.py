from play import *
def fn(g):
    ev=g.evaluate; tour(g,.36); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.R=S.rides.R[1];const q=R.g[0];LU.bond=60;LU.pos.set(q.x-Math.sin(q.yaw)*12,0,q.z-Math.cos(q.yaw)*12);LU.yaw=q.yaw;G.rider.pos.copy(LU.pos);G.rider.pos.x+=1}"); print(ev("()=>JSON.stringify(R.g.map(q=>[Math.round(q.x),Math.round(q.z),+q.y.toFixed(1),q.jump?1:0]))+' len '+R.len+' par '+R.par")); sim(g,.5); ev("()=>{G.input.tap.mount=1}"); sim(g,2.8); ev("()=>{G.input.keys.add('KeyW');G.input.keys.add('ShiftLeft')}")
    for i in range(620):
        r=ev("()=>{const q=S.rides.run,L=R.g[q?q.i:1]||R.g[0];if(L){G.camSet(Math.atan2(L.x-LU.pos.x,L.z-LU.pos.z));const d=Math.hypot(L.x-LU.pos.x,L.z-LU.pos.z);if([2,3,5,6,8].includes(q?q.i:0)&&d<7&&d>4)G.input.tap.jump=1}return [q?q.i:-1,q?+q.t.toFixed(1):0,Math.round(LU.pos.x),Math.round(LU.pos.z),+LU.speed.toFixed(1)]}"); sim(g,.1)
        if i%40==0: print(r)
        if i in(60,300): shot(g,f'rk{i}')

    print(ev('()=>JSON.stringify(S.rides.best)'))
run(fn)