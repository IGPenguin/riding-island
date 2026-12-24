"""The hens: their bodies up close (body), or the real flock at Ida's garden, scattering corn, carrying one home, eggs"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import horses, body; from play import *
from body import look
def bodies(g):
    body.setup(g); ev=g.evaluate
    ev("""async()=>{const q=(document.querySelector('script[type=module]').src.split('v=')[1]||''),v=q?'?v='+q:'';const B=await import('/src/henbody.js'+v),{Flock}=await import('/src/birds.js'+v);const p=HH.pos;HH.pos.x+=60;const h=G.land.height,V=p.constructor;window.OO=p.clone();OO.x-=60;const s=Math.sin(HH.yaw),k=Math.cos(HH.yaw),W=(l,f)=>{const x=OO.x+k*l+s*f,z=OO.z-s*l+k*f;return new V(x,h(x,z),z)};
      window.FL=[...B.BREEDS.map(b=>new Flock(B.hen(b[1]),4)),new Flock(B.hen(B.ROOSTER,1),2),new Flock(B.chick(),6)];const T=[];FL.forEach(f=>{HH.root.parent.add(f.mesh);f.begin()});
      const P=(i,l,f,yaw,o={})=>{const q=W(l,f),F=FL[i],z=o.s||1;q.y+=F.stand*z-(o.low||0);F.put(q,HH.yaw+yaw,o.p||0,0,o.ph||0,o.amp||0,o.fold??1,o.legs??1,o.nod||0,o.turn||0,o.walk||0,o.stride||0,z)};
      P(0,0,.0,0);P(1,.1,.55,0,{p:.42,nod:1.55});P(2,-.05,1.15,0,{walk:.8,stride:1,nod:-.1});P(3,-.15,-.75,0,{s:1.2});P(0,.7,.3,1.2,{fold:0,amp:.9,ph:1,p:.1});P(1,.75,-.45,.3,{low:.09,legs:.1,nod:.25});for(let i=0;i<5;i++)P(4,.45+.13*Math.sin(i*2),.75+.16*i,i*1.3,{nod:i%2?1.3:0});FL.forEach(f=>f.done());HH.pos.copy(OO);HH.root.visible=false;HH.detail=()=>{};HH.root.traverse(o=>o.visible=false);if(HH.reins)HH.reins.visible=false;
      return FL.map(f=>f.mesh.geometry.attributes.position.count)}"""); ev("()=>{const a=HH.animate.bind(HH);G.herd.splice(G.herd.indexOf(HH),1);if(HH.reins)HH.reins.material={visible:false}}")
    look(g,'e0',2.3,.55,.2,0,.16,.2,38); look(g,'e1',1.1,.40,-.70,-.1,.20,-.75,34); look(g,'e2',.95,.42,.35,0,.20,.0,34); look(g,'e3',1.35,.50,1.3,.3,.12,.75,34); look(g,'e4',-1.0,.45,-1.6,-.1,.20,-.70,34); look(g,'e5',.60,.18,1.15,.45,.05,1.0,30)
if __name__=='__main__': run(bodies,1000,720,False,None,1.4)
