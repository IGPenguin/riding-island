"""On foot: sneaking, crawling, the slide, the leap onto her belly, vaulting a rail, climbing a rock and walking a trunk, as films from the side.
WHAT="sneak prone slide dive vault rock trunk" picks some."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from strips import *
WHAT=os.environ.get('WHAT','sneak prone slide dive vault rock trunk').split()
def fn(g):
    setup(g); ev=g.evaluate; J=lambda js: T(g,js)
    J("const w=G.wide(200,86);window.P0=[w[0],w[1]];LU.pos.set(w[0]+40,0,w[1]+40)")
    def start(yaw=0):
        J(f"S.agility.clear();G.input.stick=null;G.input.crouchB=false;G.input.toggleGallop=false;R.pos.set(P0[0],G.land.height(...P0),P0[1]);R.yaw={yaw};R.speed=0;R.vy=0;G.camSet({yaw})"); go(g,.6,yaw)
    def film(name,n,dt,side=math.pi/2,r=3.4,y=.75,cols=6,w=300,cy=0,f=38):
        ims=[]
        for _ in range(n): go(g,dt,cy); cam(g,False,side,r,y,.25,f); ims.append(grab(g))
        sheet(name,ims,cols,w)
    say=lambda n,js: print(n,ev("()=>"+js))
    press=lambda on: J(f"G.input.crouchB={'true' if on else 'false'}")
    def tap(): press(1); go(g,.1,0); press(0); go(g,.1,0)
    if 'sneak' in WHAT:
        start(); tap(); go(g,.5,0); say('stance',"[S.agility.stance,+S.agility.stealth().toFixed(2)]"); film('sneak_still',2,.2,cols=2,w=500); stick(g,1,False,0); go(g,.8,0); film('sneak',6,.11); film('sneak_front',3,.15,side=.5,cols=3,w=420); say('speed',"+R.speed.toFixed(2)")
    if 'prone' in WHAT:
        start(); press(1); go(g,.5,0); press(0); go(g,.8,0); say('stance',"S.agility.stance"); film('prone_still',2,.2,cols=2,w=500,y=.2); stick(g,1,False,0); go(g,.8,0); film('prone',6,.2,y=.2,r=2.8); film('prone_front',3,.2,side=.5,cols=3,w=420,y=.2); say('speed',"+R.speed.toFixed(2)")
    if 'slide' in WHAT:
        start(); stick(g,1,True,0); go(g,1.4,0); say('run',"+R.speed.toFixed(2)"); press(1); go(g,.07,0); press(0); film('slide',12,.08,y=.6); say('after',"[S.agility.stance,G.input.toggleGallop]")
    if 'dive' in WHAT:
        start(); stick(g,1,True,0); go(g,1.4,0); press(1); film('dive',12,.09,y=.6); press(0); say('after',"S.agility.stance")
    if 'vault' in WHAT:
        start(); J("S.ranch.add({x:P0[0]-1.9,z:P0[1]+3},{x:P0[0]+1.9,z:P0[1]+3},false,false)")
        for sp,nm in ((False,'walk'),(True,'run')):
            start(); stick(g,1,sp,0); 
            for _ in range(90):
                go(g,1/30,0)
                if ev("()=>P0[1]+3-R.pos.z<1.1"): break
            J("G.input.tap.jump=1"); film('vault_'+nm,16,.06,side=(.55 if nm=='run' else 1.2),y=.8,cols=8,w=260); say(nm,"[S.agility.move?.k||'done',+(R.pos.z-P0[1]).toFixed(2),+(R.pos.y-G.land.height(R.pos.x,R.pos.z)).toFixed(2)]")
    if 'rock' in WHAT:
        k=ev("()=>{const c=G.surv.c.solids.filter(o=>o.rock&&o.climb&&o.hTop>.45&&G.land.offshore(o.x,o.z)<-8);c.sort((a,b)=>b.hTop-a.hTop);const o=c[0];return o?[o.x,o.z,o.hTop,o.r,c.length]:null}"); print('rock',k)
        if k:
            J(f"R.pos.set({k[0]},0,{k[1]-k[3]-2.2});R.yaw=0;R.speed=0"); go(g,.5,0); stick(g,.7,False,0); film('rock',12,.24,r=5,y=.9); J("G.input.stick=null"); 
    if 'trunk' in WHAT:
        k=ev("()=>{const c=G.surv.c.logs().filter(L=>(L.userData.top||0)>.3&&!L.userData.fence);const L=c[0];return L?[L.position.x,L.position.y,L.position.z,L.userData.top,L.userData.half,L.rotation.y,c.length]:null}"); print('trunk',k)
        if k:
            a=k[5]+math.pi/2; h=k[4]-.4; x,z=k[0]-math.sin(a)*h,k[2]-math.cos(a)*h
            J(f"R.pos.set({x},{k[1]+k[3]+.4},{z});R.yaw={a};R.speed=0;R.vy=0"); go(g,.4,a); stick(g,.5,False,a); film('trunk',8,.25,r=4.4,y=.9,cols=4,w=420,cy=a); say('height',"+(R.pos.y-G.land.height(R.pos.x,R.pos.z)).toFixed(2)")
if __name__=='__main__': run(fn,700,520,False,None,1)
