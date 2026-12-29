"""Heavy rain, and she stands under every kind of roof: stable, old house, tent, palm shelter. Dry inside, wet outside, and pictures of both."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from strips import *
def fn(g):
    setup(g); J=lambda js: T(g,js); ev=g.evaluate; BAD=[]
    J("document.body.classList.remove('photo');const w=G.wide(200,86);window.P0=[w[0],w[1]];LU.wait=999;S.place('tent',P0[0],P0[1],.4,0);S.place('shelter',P0[0]+9,P0[1]+2,.4,0);S.opts.eyes=0;const W=G.weather;W.auto=false;W.set('rain');W.base=W.cloud=1;W.fall=1;W.rain=.9;W.wet=1;W.tod=.45;W.bake();const H=G.sights.homeG;window.SPOTS={};for(const b of S.builds)SPOTS[b.id]=[b.x,b.z,b.yaw];SPOTS.house=[H.position.x,H.position.z,H.rotation.y]")
    from stable_views import FLAT
    J("S.save=()=>{};Object.assign(S.items,{axe:1,wood:40,fronds:20,boards:30})"); ev(FLAT); J("const {b}=S.stable.plan();const B=S.stable.add(b);for(let n=0;n<4;n++)S.stable.raise(B,n,true);SPOTS.stable=[B.x,B.z,B.yaw]"); print(ev("()=>SPOTS"))
    ims=[]
    for k in ev("()=>Object.keys(SPOTS)"):
        J(f"const q=SPOTS['{k}'];R.pos.set(q[0],G.land.height(q[0],q[1]),q[1]);R.yaw=q[2];G.camSet(q[2])"); J("window.LANDS=0;const P=G.weather.pour;window.LD??=P.land.bind(P);P.land=(x,y,z)=>{if(Math.hypot(x-R.pos.x,z-R.pos.z)<1)LANDS++;LD(x,y,z)}")
        ev("()=>{for(let i=0;i<120;i++){G.weather.tod=.45;G.camSet(R.yaw);G.step(1/30)}}"); dry=ev("()=>[+(S.dry||0).toFixed(2),LANDS,+(R.rain||0).toFixed(2)]"); print(k,'dry, drops that land within a metre, wetness of her clothes',dry)
        if not dry[0]>0 or dry[1]>0: BAD.append(k)
        im=grab(g); cv2.putText(im,k+' game',(10,26),0,.8,(255,255,255),2); ims.append(im); rcam(g,[0,1.3,0],.5,3.0,.5,50); ims.append(grab(g)); rcam(g,[0,1.3,0],2.9,7,2.5,50); ims.append(grab(g))
    sheet('roofs',ims,3,600); print('problems',BAD)
if __name__=='__main__': run(fn,844,390,True)
