from play import *
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("""()=>{document.body.classList.add('photo');window.LK=(p,dx,dy,dz,ty=.1)=>{const c=__game.camera;c.position.set(p.x+dx,p.y+dy,p.z+dz);c.lookAt(p.x,p.y+ty,p.z);c.updateMatrixWorld()}}""")
    put(g,390,85,-.2,True); ev("()=>__game.camSet(-.2)"); sim(g,.5); g.keyboard.press('KeyG'); sim(g,3.4); g.keyboard.down('KeyW'); g.keyboard.down('ShiftLeft')
    ev("()=>{const a=.62;let r=300;for(let q=290;q<340;q+=.5){const w=__game.surv.c.surface(Math.cos(a)*q,Math.sin(a)*q);if(w.water-w.h>.22){r=q;break}}LU.pos.set(Math.cos(a)*r,0,Math.sin(a)*r);LU.yaw=-a+.0;__game.camSet(-a)}"); sim(g,2.0,1/60)
    for i in range(3): sim(g,.12,1/60); ev("()=>LK(LU.pos,2.6,1.1,2.9,.6)"); shot(g,f'sp{i}',False)
    print(ev("()=>{const w=__game.surv.c.surface(LU.pos.x,LU.pos.z);return [LU.speed,w.water-w.h]}"))
    ev("()=>{LU.pos.set(-280,0,142);LU.yaw=.3;__game.camSet(.3)}"); sim(g,2.4,1/60)
    for i in range(3): sim(g,.12,1/60); ev("()=>{const a=LU.yaw;LK(LU.pos,Math.sin(a+2.2)*6,1.7,Math.cos(a+2.2)*6,.8)}"); shot(g,f'sp{i+3}',False)
    ev("()=>{LU.pos.set(108,0,269);LU.yaw=2.4;__game.camSet(2.4)}"); sim(g,2.4,1/60)
    for i in range(3): sim(g,.12,1/60); ev("()=>{const a=LU.yaw;LK(LU.pos,Math.sin(a+2.2)*4.4,1.2,Math.cos(a+2.2)*4.4,.6)}"); shot(g,f'sp{i+6}',False)
run(s,760,430,False,scale=1)
