from play import *
import sys
N=sys.argv[1] if len(sys.argv)>1 else 'ax'
def s(g):
    ev=g.evaluate; tour(g,.42)
    ev("""()=>{const G=__game,s=G.surv;s.items.axe=1;s.tool='axe';s.dirty=true;const R=G.rider.pos;let b=null,d=1e9;for(const o of G.solids||s.c.solids){if(!o.tree)continue;const e=Math.hypot(o.x-120,o.z-90);if(e<d&&Math.hypot(o.x,o.z)<240){d=e;b=o}}window.PT=b;R.set(b.x+1.15,0,b.z+.2);G.rider.yaw=Math.atan2(-1.15,-.2);G.camSet(G.rider.yaw)}""")
    sim(g,.8); ev("()=>{document.body.classList.add('photo')}")
    ev("""()=>{const G=__game,c=G.camera;window.VIEW=(a,h,d,y)=>{const R=G.rider.pos,k=G.rider.yaw+a;c.position.set(R.x+Math.sin(k)*d,R.y+h,R.z+Math.cos(k)*d);c.lookAt(R.x+Math.sin(G.rider.yaw)*.35,R.y+y,R.z+Math.cos(G.rider.yaw)*.35);c.updateMatrixWorld()}}""")
    for hit in range(2):
        g.keyboard.press('KeyE'); 
        for k in range(12):
            sim(g,.0667,1/45)
            if hit==1:
                for nm,a in (('s',-1.75),('b',2.75)): ev(f"()=>VIEW({a},1.35,2.5,.95)"); shot(g,f'{N}{nm}{k}',False)
        print('busy',ev("()=>[__game.surv.busy,PT.hits]")); sim(g,.3)
run(s,360,400,False,scale=1)
