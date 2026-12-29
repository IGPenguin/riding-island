"""Empty hands shake a palm, also with an axe in the bag; the axe in hand chops. Makes a strip of the shake."""
import cv2, numpy as np
from play import *
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.R=G.rider;S.save=()=>{};S.items.axe=1;S.tool='hands';window.go=n=>{for(let i=0;i<n;i++)G.step(1/60)};LU.pos.x+=200;go(5);const L=S.c.solids.filter(o=>o.tree&&!o.tree.cut&&!o.tree.rope&&!o.tree.kit&&G.land.offshore(o.x,o.z)<-12&&S.c.solids.every(q=>q===o||Math.hypot(q.x-o.x,q.z-o.z)>2.2));window.T=L.filter(o=>S.bunch(o))[5];window.LEAF=L.find(o=>!S.bunch(o));const q=S.trunkAt(T,G.land.height(T.x,T.z)+1.2);R.pos.set(q.x,G.land.height(q.x,q.z-1),q.z-1);R.yaw=0;go(6);S.busy=0}")
    ok('empty hands shake',ev("()=>S.action()?.label")=='Shake the palm',ev("()=>S.action()?.label")); I=[]
    ev("()=>{S.busy=0;S.action().run()}")
    for i in range(8):
        ev("()=>{go(8);const p=R.pos,y=R.yaw;const c=S.c.camera;c.position.set(p.x+Math.sin(y+1.9)*2.1,p.y+1.7,p.z+Math.cos(y+1.9)*2.1);c.lookAt(p.x+Math.sin(y)*.3,p.y+1.15,p.z+Math.cos(y)*.3);c.updateMatrixWorld();G.render()}"); I.append(cv2.imdecode(np.frombuffer(g.screenshot(),np.uint8),1)); BT=ev("()=>document.getElementById('bAct').textContent.trim()") if i==4 else BT if i>4 else ''
    ok('meanwhile the button does not say Punch',BT!='Punch',BT); cv2.imwrite(OUT+'/shake.jpg',np.vstack([np.hstack([cv2.resize(q,(480,300)) for q in I[k:k+4]]) for k in (0,4)]))
    n=0
    for k in range(14):
        ev("()=>{go(70);S.busy=0;S.tool='hands';const a=S.action();if(a?.label==='Shake the palm')a.run();go(70)}")
        n=ev("()=>T.byHand||0")
        if n: break
    ok('a coconut comes down',n>0,f'after {k+1} shakes'); ev("()=>{S.tool='axe';S.busy=0;go(4);S.busy=0}"); ok('the axe chops',ev("()=>S.action()?.label")=='Chop the palm',ev("()=>S.action()?.label")); done()
run(fn,640,400)
