from play import *
def s(g):
    ev=g.evaluate; tour(g,.735); ride(g)
    ev("()=>{const G=__game;window.S=G.surv;S.c.setFriend(LU);LU.fed=1;LU.bond=33.2;for(const h of G.herd)h.age=5;document.body.classList.remove('photo')}")
    print('wild',ev("()=>__game.herd.filter(h=>h.wild).length"))
    ev("()=>{const G=__game;LU.pos.set(-15,0,319);LU.yaw=-1.35;G.rider.pos.set(-14,0,319);G.camSet(-1.35)}"); sim(g,.4); ev("()=>{__game.input.tap.mount=1}"); sim(g,3.2)
    ev("()=>{S.moments.rest=0;S.moments.g=5;__game.input.keys.add('KeyW');__game.input.keys.add('ShiftLeft')}")
    for i in range(15):
        ev("()=>{const p=LU.pos,a=Math.atan2(p.z,p.x);__game.camSet(Math.atan2(-Math.sin(a),Math.cos(a))+ (Math.hypot(p.x,p.z)>205?-.3:.12))}"); sim(g,1.2)
        print(i,ev("()=>JSON.stringify([S.moments.on,LU.speed.toFixed(1),Math.round(LU.pos.x),Math.round(LU.pos.z),__game.herd.filter(h=>h.with).map(h=>[Math.hypot(h.pos.x-LU.pos.x,h.pos.z-LU.pos.z).toFixed(1),h.speed.toFixed(1)].join('@'))])"))
        if i in (9,11,13): ev("()=>document.getElementById('card').hidden=true"); shot(g,f'mo{i}',True)
    ev("()=>document.body.classList.add('photo')"); ev("()=>{const c=__game.camera,p=LU.pos,y=LU.yaw;c.position.set(p.x+Math.sin(y)*13+Math.cos(y)*7,p.y+2.4,p.z+Math.cos(y)*13-Math.sin(y)*7);c.lookAt(p.x,p.y+1.3,p.z);c.updateMatrixWorld()}"); shot(g,'mo9',False); ev("()=>document.body.classList.remove('photo')")
    ev("()=>__game.input.keys.clear()"); sim(g,4); print('stopped',ev("()=>JSON.stringify([S.moments.on,__game.herd.filter(h=>h.away>0).length,S.deeds.got.herd])")); g.wait_for_timeout(300); print('bond',ev("()=>[LU.bond.toFixed(1),document.querySelector('#card b').textContent,document.querySelector('#card p').textContent]")); 
    # dolphins: along the beach
    ev("()=>{const a=.9,I=__game;S.moments.rest2=0;S.moments.shore=4;S.moments.rest=99;const r=300;LU.pos.set(Math.cos(a)*r,0,Math.sin(a)*r)}"); 
    ev("async()=>{const I=await import('./src/island.js');window.SH=I.shoreR;const a=.7,r=I.shoreR(a)-7;LU.pos.set(Math.cos(a)*r,0,Math.sin(a)*r);LU.yaw=Math.atan2(-Math.sin(a),Math.cos(a));__game.camSet(LU.yaw)}"); ev("()=>{__game.input.keys.add('KeyW');__game.input.keys.add('ShiftLeft')}")
    for i in range(8):
        ev("()=>{const p=LU.pos,a=Math.atan2(p.z,p.x),r=Math.hypot(p.x,p.z);__game.camSet(Math.atan2(-Math.sin(a),Math.cos(a))+Math.max(-.9,Math.min(.9,-(r-(SH(a)-7))*.09)))}"); sim(g,1.0)
        if i in (4,5,6): ev("()=>document.getElementById('card').hidden=true"); ev("()=>__game.camSet(LU.yaw+.75)"); sim(g,.12); shot(g,f'do{i}',True)
    print('dolphins',ev("()=>[__game.wild.pod.k.toFixed(1),__game.wild.pod.v]"))
    # a horse of one mind follows on foot
    ev("()=>{__game.input.keys.clear();LU.bond=160}"); sim(g,2.5); ev("()=>{__game.input.tap.mount=1}"); sim(g,2.5); ev("()=>{const R=__game.rider;R.pos.x-=14;R.pos.z-=6}"); sim(g,.5); print('mode',ev("()=>__game.mode"),ev("()=>Math.hypot(LU.pos.x-__game.rider.pos.x,LU.pos.z-__game.rider.pos.z).toFixed(1)")); sim(g,6); print('after 6 s',ev("()=>Math.hypot(LU.pos.x-__game.rider.pos.x,LU.pos.z-__game.rider.pos.z).toFixed(1)"))
    ev("()=>{S.toggleDiary();S.diary.tab('Herd')}"); g.wait_for_timeout(300); ev("()=>document.querySelector('#dBook button')?.click()"); g.wait_for_timeout(300); shot(g,'mod',True)
run(s,844,390,True,scale=1.5)
