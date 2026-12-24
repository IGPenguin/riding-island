"""The whole horse on open sand: standing square in the standard views, and each gait from the side as a strip.   body.py [amber] [walk|trot|canter|gallop] """
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import horses; from play import *
WHO=1 if 'amber' in sys.argv else 0
def setup(g,speed=0):
    ev=g.evaluate; tour(g,.36); ride(g); ev(horses.SET); ev("""([who,v])=>{window.HH=who?A[1]:LU;A.forEach(h=>{if(h!==HH)h.pos.x+=600});let best=null;for(let i=0;i<360;i++){const a=i/57.3,r=G.land.shoreR(a)-13,x=Math.cos(a)*r,z=Math.sin(a)*r,h=G.land.height;let s=0;for(let k=-4;k<=4;k++){const X=x-Math.sin(a)*k*3,Z=z+Math.cos(a)*k*3;s=Math.max(s,Math.abs(h(X,Z)-h(x,z)))}if((!best||s<best[0])&&!G.surv.c.solids.some(o=>Math.hypot(o.x-x,o.z-z)<9))best=[s,x,z,a]}const [,x,z,a]=best;window.SP=[x,z,Math.atan2(-Math.sin(a),Math.cos(a))];HH.pos.set(x,G.land.height(x,z),z);HH.yaw=SP[2];HH.dirt=0;HH.motion.last=-1;G.rider.pos.set(x-Math.cos(a)*9,0,z-Math.sin(a)*9);S.save=()=>{};S.nature.end(HH);S.nature.give(HH,{k:'stay',T:99}).t=3.4;HH.graze=0;HH.motion.life.lieW=0;HH.motion.life.lie=0}""",[WHO,speed]); sim(g,1.1)
def look(g,n,x,y,z,tx,ty,tz,f=24):
    # x: to its left, z: ahead of it
    v=g.evaluate("([x,y,z,a,b,c])=>{const p=HH.pos,s=Math.sin(HH.yaw),k=Math.cos(HH.yaw),W=(l,u,f)=>[p.x+k*l+s*f,p.y+u,p.z-s*l+k*f];return [...W(x,y,z),...W(a,b,c)]}",[x,y,z,tx,ty,tz]); close(g,n,v[3:],v[:3],f)
def fn(g):
    setup(g)
    look(g,'v0',6.8,1.35,.15,0,1.08,.15,26); look(g,'v1',0,1.45,7.2,0,1.08,0,20); look(g,'v2',0,1.45,-7.2,0,1.08,0,20); look(g,'v3',4.6,1.7,5.2,0,1.08,.1); look(g,'v4',4.6,1.7,-5.2,0,1.08,0); look(g,'v5',.02,7.5,.2,0,1.1,.2)
    look(g,'v6',2.4,1.95,1.25,0,1.82,1.10,24); look(g,'v7',1.5,1.9,3.0,0,1.82,1.05,24); look(g,'v8',2.6,.45,.10,0,.42,-.05,34)
def gait(v,name,n=12):
    def f(g):
        setup(g); ev=g.evaluate; ev("v=>{S.nature.give(HH,{k:'demo',T:99});const d=S.nature.drive.bind(S.nature);S.nature.drive=(H,dt)=>{if(H!==HH)return d(H,dt);const c=Math.atan2(HH.pos.z,HH.pos.x);G.rider.pos.x=HH.pos.x-Math.cos(c)*9;G.rider.pos.z=HH.pos.z-Math.sin(c)*9;return [v,SP[2]]}}",v); sim(g,3.4,.0166); per=ev("()=>1")
        for i in range(n): sim(g,{'walk':.095,'trot':.062,'canter':.052,'gallop':.042}[name],.0104); look(g,f'g{i:02d}',6.2,1.15,.1,0,1.0,.1,27)
        print(name,'speed',ev("()=>HH.speed.toFixed(1)"))
    return f
GA=dict(walk=1.5,trot=3.6,canter=6.0,gallop=10.0)
if __name__=='__main__':
    k=[a for a in sys.argv if a in GA]; run(gait(GA[k[0]],k[0]) if k else fn,900,700,False,None,1)
