from play import *
CAM="""([x,y,z,tx,ty,tz,f])=>{const C=G.camera;C.position.set(x,y,z);C.fov=f||40;C.updateProjectionMatrix();C.lookAt(tx,ty,tz);C.updateMatrixWorld(true)}"""
def close(g,n,at,frm,f=38): g.evaluate(CAM,[*frm,*at,f]); shot(g,n,False)
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); sim(g,1); ev("()=>{window.G=__game;window.S=G.surv;window.H=S.hunt;S.items.shovel=1;S.diary.page.n=3;H.next=99}")
    ev("()=>{H.wash();H.b.o=-1;S.intro=()=>{}}"); b=ev("()=>{const b=H.b;const r=1;G.rider.pos.set(G.rider.pos.x,0,G.rider.pos.z);return b.a}"); sim(g,.1); p=ev("()=>{G.rider.pos.set(H.b.x-3,0,H.b.z);return 0}"); sim(g,.5); p=ev("()=>[H.b.x,H.b.y,H.b.z]"); close(g,'q1',p,[p[0]-.7,p[1]+.45,p[2]+.6])
    for i,k in enumerate(['oasis','bones']):
        ev("k=>{H.clear();H.b=null;H.cur=k;H.hits=0;const h=H.H;G.rider.pos.set(h.x+.9,0,h.z+.3)}",k); sim(g,.5)
        for j in range(3): ev("()=>H.stroke()"); sim(g,1.6)
        q=ev("()=>[H.H.x,H.box.position.y+.2,H.H.z]"); close(g,f'q{2+i*2}',q,[q[0]-1.6,q[1]+1.3,q[2]+1.6]); ev("()=>H.take()"); sim(g,1.4); close(g,f'q{3+i*2}',q,[q[0]-1.1,q[1]+1.1,q[2]+1.2])
    ev("()=>{S.tool='organ';G.rider.pos.set(127+6,0,30);H.play()}"); sim(g,1.6); r=ev("()=>[G.rider.pos.x,G.rider.pos.y+1.62,G.rider.pos.z,G.rider.yaw]"); a=r[3]+.5; close(g,'q6',r[:3],[r[0]+math.sin(a)*1.1,r[1]+.05,r[2]+math.cos(a)*1.1]); a=r[3]-1.1; close(g,'q7',r[:3],[r[0]+math.sin(a)*1.0,r[1]+.05,r[2]+math.cos(a)*1.0]); sim(g,7); shot(g,'q8')
import math
if __name__=='__main__': run(fn)
