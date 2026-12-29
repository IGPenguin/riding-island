from play import *
def fn(g):
    ev=g.evaluate; tour(g,.45); ev("()=>{window.G=__game;window.S=G.surv;window.Z=S.boons.puz;window.K=S.c.sights.cave;const p=K.at(-.6,1.6);G.rider.pos.set(p[0],0,p[1]);}"); sim(g,1)
    th=lambda: ev("()=>document.getElementById('think').textContent")
    wide="()=>{const c=S.c.camera,h=K.wallHit(0,1.9);c.fov=66;c.updateProjectionMatrix();c.position.set(h.p.x+h.n.x*3.7,h.p.y+.2,h.p.z+h.n.z*3.7);c.lookAt(h.p.x,h.p.y,h.p.z);c.updateMatrixWorld();G.render()}"
    print('think',th()); ev("()=>{G.rider.pos.set(Z.stand[0],0,Z.stand[1])}"); sim(g,.3); print(ev("()=>S.action()?.label")); ev("()=>{G.input.tap.act=1}"); sim(g,.4); print(th())
    ev("()=>{const [a,b]=K.at(1.6,1.2);S.place('fire',a,b,0,240)}"); sim(g,1); ev(wide); g.screenshot(path='out/hw0.jpg',type='jpeg',quality=90)
    ev("()=>{const h=Z.gapAt;G.camSet(Math.atan2(-h.n.x,-h.n.z)+.5)}"); sim(g,.3); print(ev("()=>S.action()?.label")); ev("()=>{G.input.tap.act=1}")
    for i in range(16): sim(g,.12); time.sleep(.13)
    shot(g,'hw1'); 
    for i in range(16): sim(g,.12); time.sleep(.13)
    sim(g,1.4); ev(wide); g.screenshot(path='out/hw2.jpg',type='jpeg',quality=90); sim(g,3.2); time.sleep(.3); sim(g,.2); shot(g,'hw3'); print(th(),ev("()=>S.done.pz_wall"))
    print('stones',ev("()=>[Z.digAt,!!Z.hs,S.boons.has('cave')]")); ev("()=>{const [x,z]=Z.digAt,l=Math.hypot(x,z);G.rider.pos.set(x-x/l*5-z/l*2,0,z-z/l*5+x/l*2);G.camSet(Math.atan2(x-G.rider.pos.x,z-G.rider.pos.z)+.2)}"); sim(g,1); time.sleep(6); sim(g,.2); shot(g,'hw4')
    ev("()=>{const [x,z]=Z.digAt,l=Math.hypot(x,z);G.rider.pos.set(x-x/l*1.2,0,z-z/l*1.2);G.rider.yaw=Math.atan2(x,z);G.camSet(G.rider.yaw+.7)}"); sim(g,.4); print(ev("()=>S.action()?.label")); ev("()=>{G.input.tap.act=1}")
    for i in range(12): sim(g,.15); time.sleep(.16)
    shot(g,'hw5'); 
    for i in range(10): sim(g,.2); time.sleep(.2)
    time.sleep(.7); sim(g,.2); shot(g,'hw6'); ok('the drawing, the stones, the treasure under the hand',ev("()=>!!S.done.pz_wall&&S.boons.has('cave')"))
    time.sleep(1); ev("()=>{S.done.got_journal=true;S.toggleDiary();document.getElementById('dtMap')?.click()}"); time.sleep(1.6); shot(g,'hw7')
    done()
run(fn)
