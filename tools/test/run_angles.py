# the angles of her legs and arms through one stride, to compare with measured runners. args: speeds (m/s)
import sys; A=[float(x) for x in sys.argv[1:]] or [2.6,3.4,4.4,5.9]; sys.argv=['x']
from strips import *
JS="""v=>{const R=G.rider,V=G.V,d=57.2958,N=k=>R.J[k],out=[];R.ground=null;
 const o=new R.root.constructor();R.dir=0;R.load=[0,0];R.shape=R.shape;R.pos.set(538,0,131);
 const ang=(a,b)=>Math.atan2(b.z-a.z,-(b.y-a.y))*d; const go=dt=>{R.speed=v;R.walk(dt,v,0);R.follow(dt)};
 for(let i=0;i<400;i++)go(1/120); let n=0; while(n++<400){const p=R.phase;go(1/240);if(R.phase<p)break}
 let c=0;{const q=R.phase;let s=0;do{const p=R.phase;go(1/960);c+=1/960;if(R.phase<p)s=1}while(!(s&&R.phase>=q)&&c<4)}while(n++<9000){const p=R.phase;go(1/480);if(R.phase<p)break} const L=c*v; n=0;
 for(let k=0;k<20;k++){while(R.phase<k/20&&n++<2000){const p=R.phase;go(1/480);if(R.phase<p)break} const u=N('RightUpLeg').p,b=N('RightLeg').p,c=N('RightFoot').p,t=N('RightToeBase').p,s=N('RightArm').p,e=N('RightForeArm').p,h=N('RightHand').p,H=R.hips.position;
  const th=ang(u,b),sh=ang(b,c),ft=Math.atan2(t.y-c.y,t.z-c.z)*d,ua=ang(s,e),fa=ang(e,h); out.push([k*5,th,th-sh,ft,c.z-u.z,c.y,u.y,ua,fa-ua,R.torso.rotation.x*d+R.hips.rotation.x*d,h.x,h.y-H.y,h.z-H.z].map(x=>+x.toFixed(x>2||x<-2?0:3)))} return [L,L/v,out]}"""
def fn(g):
    setup(g)
    for v in A:
        L,T_,o=g.evaluate(JS,v); print(f'\nv {v}: stride {L:.2f} m, {120/T_:.0f} steps/min\n  %  thigh knee foot  ankleZ ankleY hipY | upperarm elbow trunk handX handY handZ')
        for r in o: print('%3d %5.0f %4.0f %4.0f  %6.2f %6.2f %5.3f | %5.0f %5.0f %5.0f %6.2f %6.2f %6.2f'%tuple(r))
run(fn,300,300,False,None,1)
