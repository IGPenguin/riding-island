# A closed fence holds a running dog even at 30 pictures a second, and her own dog finds a way under it: out/duck.jpg
import os
from play import *
import cv2,numpy as np,base64
def fn(g):
    ev=g.evaluate; out=[]
    ev("()=>{const G=__game,s=G.surv;window.S=s;window.R=G.rider;window.Z=s.dogs;G.weather.pin('sun');G.weather.goto(.45);s.diary.page.n=4;const w=G.wide(200,86);window.W=w;Z.wild.forEach(D=>Z.drop(D));Z.joined=1e9;for(const h of G.herd){h.tame=false;h.act=null;h.pos.x+=300}S.rest=null;R.crouch?.(0,0,0);for(let i=0;i<30;i++)G.step(1/30)}")
    for run_ in range(int(os.environ.get('RUNS','4'))):
        ev("""i=>{const G=__game;for(const q of [...S.ranch.segs])S.ranch.drop(q);Z.mine.forEach(D=>Z.drop(D));const x=W[0],z=W[1]+12,P=(a,b,g)=>S.ranch.add({x:x+a[0],z:z+a[1]},{x:x+b[0],z:z+b[1]},g);const L=[-6,-2,2,6];for(let k=0;k<3;k++){P([L[k],6],[L[k+1],6]);P([-6,L[k]],[-6,L[k+1]]);P([6,L[k]],[6,L[k+1]]);P([L[k],-6],[L[k+1],-6],k===1)}S.ranch.dirty=true;S.ranch.update(.6);S.ranch.survey();
        const a=i*1.7;R.pos.set(x+Math.sin(a)*28,0,z+Math.cos(a)*28);R.yaw=a+3.14;window.D=Z.add({sex:'m',g:{c:'sand',w:.4,s:0,b:0,m:.5,p:0,e:1},x,z:z+(i%2?2:-2),name:'Rufus',tame:1,trust:3,fed:1})}""",run_)
        F=[]; t=0
        while t<40:
            ev("()=>{const G=__game;G.camSet(Math.atan2(D.pos.x-R.pos.x,D.pos.z-R.pos.z));for(let i=0;i<6;i++)G.step(1/30)}"); t+=.2
            q=ev("()=>[Math.abs(D.pos.x-W[0])<6.25&&Math.abs(D.pos.z-W[1]-12)<6.25,!!D.duck,D.pos.x,D.pos.z,D.pos.y]")
            if run_==0 and q[1] and len(F)<16: d=ev("([x,y,z])=>{const G=__game,c=G.camera,u=D.duck;{const h=c.position.clone();c.position.set(x,y+1,z-2);const w=D.want,k=D.dir;D.update(1e-4,null,true);D.root.visible=true;D.root.updateMatrixWorld(true);c.position.copy(h)}c.clearViewOffset?.();c.position.set(u.x-u.nz*.5+u.nx*3.6,y+1.0,u.z+u.nx*.5+u.nz*3.6);c.fov=42;c.updateProjectionMatrix();c.lookAt(u.x-u.nx*.4,y+.35,u.z-u.nz*.4);c.updateMatrixWorld();G.render();window.INFO=[D.root.visible,D.root.position.toArray().map(v=>+v.toFixed(1)),[x,y,z].map(v=>+v.toFixed(1)),G.land.height(x,z).toFixed(1)];return document.getElementById('view').toDataURL('image/jpeg',.9)}",[q[2],q[4],q[3]]); F.append(cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),1))
            if not q[0] and not q[1]: break
        ok('her own dog finds a way under it',t<39); print('run',run_,'out after',round(t,1),'s',ev('()=>window.INFO'))
        if F: cv2.imwrite(OUT+'/duck.jpg',np.vstack([np.hstack([cv2.resize(f,(400,250)) for f in (F+[F[-1]]*16)[k:k+4]]) for k in (0,4,8,12)]))
def hold(g):
    """without the trick of crawling: forty runs at full speed against the rails, nobody may get through"""
    r=g.evaluate('''()=>{let n=0,m=0;const x=W[0],z=W[1]+12;Z.mine.forEach(D=>Z.drop(D));for(let i=0;i<40;i++){const a=i*.157,D=window.D=Z.add({sex:'m',g:{c:'sand',w:.4,s:0,b:0,m:.5,p:0,e:1},x,z,name:'Rufus',tame:1,trust:3,fed:1});R.pos.set(x+Math.sin(a)*15,0,z+Math.cos(a)*15);D.v=8.3;D.yaw=a;for(let k=0;k<40;k++){D.shut=0;__game.step(1/30)}if(Math.hypot(R.pos.x-x,R.pos.z-z)<17){m++;if(Math.abs(D.pos.x-x)>6.2||Math.abs(D.pos.z-z)>6.2)n++}Z.drop(D)}return [n,'of',m]}'''); ok('nobody runs through a closed fence',r[0]==0 and r[2]>20,r); done()
run(lambda g:(fn(g),hold(g)),640,400,False)
