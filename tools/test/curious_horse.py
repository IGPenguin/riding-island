from play import *
def fn(g):
    ev=g.evaluate; ev("()=>{window.G=__game;window.S=G.surv;G.begin()}"); g.wait_for_timeout(5000); sim(g,9); g.wait_for_timeout(3500); sim(g,9)
    P="()=>{const H=G.herd.find(h=>h.first);const p=G.rider.pos;return [Math.hypot(H.pos.x-p.x,H.pos.z-p.z),H.speed,H.nerve||0,H.bolt||0,H.nosy||0,G.rider.speed,G.mode].map(v=>typeof v==='number'?+v.toFixed(2):v)}"
    print('start',ev(P))
    # run at it with the stick at the edge
    aim="m=>{const H=G.herd.find(h=>h.first),p=G.rider.pos;G.camSet(Math.atan2(H.pos.x-p.x,H.pos.z-p.z));G.input.stick={id:1,x:0,y:0,dx:0,dy:-m}}"
    for i in range(14): ev(aim,1); sim(g,1); r=ev(P); print('run',i,r); 
    ok('it does not wait for a runner',r[0]>14 or r[3]>0,r); ev("()=>{G.input.stick=null}")
    for i in range(12): sim(g,3); print('still',ev(P))
    for i in range(16):
        ev(aim,.62); sim(g,1.5); r=ev(P); print('walk',i,r)
        if r[0]<2.6: break
    ev("()=>{G.input.stick=null}"); sim(g,.3); print(ev("()=>document.getElementById('bAct').textContent")); shot(g,'bo1')
    ev("()=>{G.input.tap.act=1}"); sim(g,2.5); ev("()=>{G.input.tap.mount=1}"); sim(g,4); ok('slowly: beside it, and on its back',ev("()=>G.mode")=='ride',r); done()
if __name__=='__main__': run(fn,w=725,h=331)
