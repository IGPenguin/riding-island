"""Bare hooves: side, front, behind and from below, a horse, the zebra and a foal, and the prints they leave. out/hoof_*.jpg"""
import math
from strips import *
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.R=G.rider;window.Z=S.c.herd().find(h=>h.g.Z==='ZZ')}")
    P=ev("()=>{const {height,offshore}=G.land;for(let i=0;i<4000;i++){const a=i*2.4,r=300+i*.05,x=Math.cos(a)*r,z=Math.sin(a)*r;if(offshore(x,z)<-2||offshore(x,z)>-7)continue;return [x,z]}return [R.pos.x,R.pos.z]}")
    ev("([x,z])=>{G.herd.forEach(h=>h.pos.set(-600,0,600));R.pos.set(x+5,0,z+3);LU.act=null;LU.pos.set(x,0,z);LU.yaw=0;LU.speed=0;window.H=LU}",P); print('meshes',ev("()=>{const l=[];LU.model.traverse(m=>m.isMesh&&l.push(m.material.name));return l}"))
    def shots(tag):
        go(g,2.0); I=[]
        for a,r,u in ((1.57,.62,.10),(.5,.62,.16),(2.9,.62,.12)):
            for i in (0,3): p=ev("i=>{const p=H.hoof[i].getWorldPosition(new G.V());return [p.x,H.pos.y+.05*H.size,p.z,H.yaw,H.size]}",i); s=1 if i%2==0 else -1; look(g,p[:3],[p[0]+math.sin(p[3]+s*a)*r*p[4],p[1]+u,p[2]+math.cos(p[3]+s*a)*r*p[4]],30); I.append(grab(g))
        sheet('hoof_'+tag,I,2,620); I=[]
        for i in (0,2):
            ev("i=>{H.hup={leg:i,k:1}}",i); go(g,1.4); p=ev("i=>{H.root.updateMatrixWorld(true);const F=H.hoof[i],p=F.localToWorld(new G.V(0,-.09,.04)),n=F.localToWorld(new G.V(0,-1.09,.04));return [p.x,p.y,p.z,n.x-p.x,n.y-p.y,n.z-p.z]}",i); l=math.hypot(*p[3:]); look(g,p[:3],[p[k]+p[k+3]/l*.42 for k in range(3)],34); I.append(grab(g))
        ev("()=>{H.hup=null}"); sheet('hoof_below_'+tag,I,2,760); go(g,1)
    shots('horse'); ev("()=>{H.pos.set(-600,0,600);Z.wild=false;Z.tame=true;Z.act=null;window.H=Z}"); ev("([x,z])=>{Z.pos.set(x,0,z);Z.yaw=0;Z.speed=0}",P); shots('zebra')
    ev("([x,z])=>{Z.pos.set(-600,0,600);window.H=LU;LU.grow(0);LU.pos.set(x,0,z)}",P); shots('foal'); ev("()=>LU.grow(3)")
    q=ev("([x,z])=>{const y=(a,b)=>G.land.height(a,b);LU.yaw=0;LU.pos.set(-600,0,600);for(let i=0;i<8;i++){const X=x+(i%2?-.12:.12)+3,Z=z+i*.34;G.camera.position.set(X,y(X,Z)+2,Z);LU.onHoof(new G.V(X,y(X,Z),Z),i%4,1.2)}return [y(x+3,z+1.2),y(x+3,z-.5)]}",P); look(g,[P[0]+3,q[0],P[1]+1.2],[P[0]+3.2,q[1]+1.4,P[1]-.4],40); sheet('hoof_prints',[grab(g)],1,900)
if __name__=='__main__': run(fn,760,560)
