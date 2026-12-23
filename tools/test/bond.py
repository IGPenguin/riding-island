from play import *
def s(g):
    ev=g.evaluate; tour(g,.40); ride(g)
    print(ev("()=>{const S=__game.sights;return JSON.stringify({spots:Object.keys(S.spots),trough:S.trough,wall:S.cave.wallSpot&&S.cave.wallSpot.slice(0,2),n:S.cave.wallSpot&&S.cave.wallSpot[2].n,gift:[S.spots.cave.gift.x,S.spots.cave.gift.z],cave:S.cave.group.position})}"))
    ev("""()=>{const G=__game,c=G.camera;window.CAM=(x,y,z,tx,ty,tz)=>{c.position.set(x,y,z);c.lookAt(tx,ty,tz);c.updateMatrixWorld()};window.go=(x,z,yaw=0)=>{G.rider.pos.set(x,0,z);G.rider.yaw=yaw};
      window.H=(x,z)=>G.rider.constructor?G.rider.pos.y:0}""")
    # the pump, before and after
    ev("()=>{const G=__game,q=G.sights.trough;go(q[0]+3,q[1]+3)}"); sim(g,1)
    cam="()=>{const G=__game,q=G.sights.trough,p=G.sights.head.parent.position,y=p.y,dx=q[0]-p.x,dz=q[1]-p.z,l=Math.hypot(dx,dz);CAM(q[0]+dx/l*4.2+dz/l*3,y+2.6,q[1]+dz/l*4.2-dx/l*3,p.x*.4+q[0]*.6,y+1.2,p.z*.4+q[1]*.6)}"
    ev("()=>document.body.classList.add('photo')"); ev(cam); shot(g,'b1',False)
    ev("()=>{const s=__game.surv;s.items.boards=4;s.items.wood=1;s.boons.mend()}"); sim(g,2); ev(cam); shot(g,'b2',False)
    ev("()=>{const G=__game,q=G.sights.trough,p=G.sights.head.parent.position;CAM(q[0]+9,p.y+5,q[1]+9,p.x,p.y+5,p.z)}"); shot(g,'b3',False)
    # the cave
    ev("()=>{const w=__game.sights.cave.wallSpot;go(w[0]+w[2].n.x*.6,w[1]+w[2].n.z*.6,Math.atan2(-w[2].n.x,-w[2].n.z))}"); sim(g,1.2)
    cv="(d)=>{const w=__game.sights.cave.wallSpot,h=w[2];CAM(h.p.x+h.n.x*d+h.n.z*.6,h.p.y+.35,h.p.z+h.n.z*d-h.n.x*.6,h.p.x,h.p.y,h.p.z)}"
    ev("()=>__game.surv.boons.touch()"); sim(g,.25); ev(cv,2.6); shot(g,'b4',False); sim(g,1.5); ev("()=>{const w=__game.sights.cave.wallSpot;go(w[0]+w[2].n.x*3,w[1]+w[2].n.z*3)}"); sim(g,.3); ev(cv,1.5); shot(g,'b5',False); ev(cv,4.2); shot(g,'b6',False)
    ev("()=>{const q=__game.sights.spots.cave.gift,y=__game.sights.cave.group.position.y;CAM(q.x*.4+__game.sights.cave.wallSpot[0]*.6,y+1.9,q.z*.4+__game.sights.cave.wallSpot[1]*.6,q.x,y,q.z)}"); shot(g,'b7',False)
    # where the waterfall stood
    ev("()=>go(-108,-30)"); sim(g,1); ev("()=>{const y=__game.rider.pos.y;CAM(-90,y+4,-18,-108,y+1,-30)}"); shot(g,'b8',False)
    # driftwood
    ev("()=>{const q=__game.surv.boons.pile.position;go(q.x+2.5,q.z+1)}"); sim(g,2.5); ev("()=>{const q=__game.surv.boons.pile.position;CAM(q.x+3.2,q.y+1.9,q.z+3.4,q.x,q.y+.2,q.z)}"); shot(g,'b9',False)
    # lying on the stone
    ev("()=>{const s=__game.surv,S=__game.sights;S.spots.stones.gift.G.visible=false;go(S.slab.x+1.8,S.slab.z);}"); sim(g,.6); ev("()=>__game.surv.sleep({...__game.sights.slab})"); sim(g,1.1); ev("()=>{const S=__game.sights.slab;CAM(S.x+2.6,S.floor+1.7,S.z+2.4,S.x,S.floor,S.z)}"); shot(g,'ba',False)
run(s,960,540,False,scale=1)
