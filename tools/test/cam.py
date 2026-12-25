from play import *
import sys
def cam(g,x,y,z,tx,ty,tz,fov=45):
    g.evaluate("""([x,y,z,tx,ty,tz,f])=>{const c=__game.camera;c.position.set(x,y,z);c.lookAt(tx,ty,tz);c.fov=f;c.updateProjectionMatrix();c.updateMatrixWorld()}""",[x,y,z,tx,ty,tz,f:=fov])
def s(g):
    tour(g); ride(g); put(g,376,57,0); sim(g,.4)
    p=g.evaluate("[LU.pos.x,LU.pos.y,LU.pos.z]")
    cam(g,p[0]+3,p[1]+1.6,p[2]+2.2,p[0],p[1]+1.2,p[2]); shot(g,'c0',False)
    cam(g,p[0]+1.6,p[1]+2.0,p[2]+3.0,p[0],p[1]+1.7,p[2]+1,35); shot(g,'c1',False)
    q=g.evaluate("(()=>{const G=__game,g=G.animals.goats[0];return [g.pos.x,g.pos.y,g.pos.z]})()"); put(g,q[0]+6,q[2]+3,0); sim(g,.2); q=g.evaluate("(()=>{const G=__game,g=G.animals.goats[0];return [g.pos.x,g.pos.y,g.pos.z]})()"); cam(g,q[0]+2.2,q[1]+1.1,q[2]+1.6,q[0],q[1]+.5,q[2],45); shot(g,'c2',False)
    put(g,376,57,0); sim(g,.2)
    o=g.evaluate("(()=>{const o=__game.surv.c.solids.filter(o=>o.tree&&Math.hypot(o.x-262,o.z-40)<30)[2];return [o.x,o.z]})()"); y=g.evaluate("([x,z])=>__game.surv.c.surface(x,z).h",o); cam(g,o[0]-6,y+1.7,o[1]+6,o[0],y+4.5,o[1],55); shot(g,'c3',False)
    cam(g,o[0]-1,y+1.2,o[1]+3,o[0]+6,y+.2,o[1]-3,50); shot(g,'c4',False)
    a=g.evaluate("(()=>{const x=296,z=30;return __game.surv.c.surface(x,z)})()"); cam(g,285,2.6,30,300,.2,40,50); shot(g,'c5',False)
run(s,1000,560,True)
