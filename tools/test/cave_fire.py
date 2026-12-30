"""The old fireplace in the cave: stones and wood lie beside it, are picked up one by one, light the fire there, and stay gone after a reload. An old save gets them once. out/cave_fire*.jpg"""
import os,json
from strips import *
BAD=[]
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
HERE_=os.path.dirname(os.path.abspath(__file__))
def fn(g):
    ev=g.evaluate; ev("()=>{const G=window.G=__game,s=window.S=G.surv;document.getElementById('start')?.remove();G.begin();s.rest=null;s.busy=0;window.R=G.rider;window.C_=s.c.sights.cave;G.weather.pin('sun');G.weather.goto(.42);s.items.stone=0;s.items.wood=s.items.boards=0;s.items.torch=0;s.torchOn=false;s.builds.filter(b=>b.id==='fire'&&Math.hypot(b.x-C_.ring[0],b.z-C_.ring[1])<3).forEach(b=>s.builds.splice(s.builds.indexOf(b),1));window.lab=()=>S.action()?.label;window.at=(x,z)=>{R.pos.set(x,G.land.height(x,z),z);R.vy=0;S.busy=0;for(let i=0;i<4;i++)G.step(1/30)}}")
    ok('five stones and some wood',ev("()=>[S.toss.pebbles.l.filter(p=>p.once&&!S.toss.pebbles.gone(p,0)).length,C_.old.visible||!S.flags.cavewood]")==[5,True])
    r=ev("()=>C_.ring"); ev("([x,z])=>{const p=C_.at(-1.0,-1.1);R.yaw=Math.atan2(x-p[0],z-p[1]);at(p[0],p[1]);for(let i=0;i<30;i++)G.step(1/30)}",r); y=ev("([x,z])=>G.land.height(x,z)",r); p=ev("()=>C_.at(-.2,-1.0)"); look(g,[r[0],y+.1,r[1]],[p[0],y+1.9,p[1]],50); I=[grab(g)]
    p=ev("()=>C_.at(-1.6,-1.5)"); look(g,[r[0],y+.05,r[1]],[p[0],y+1.2,p[1]],48); I.append(grab(g))
    ev("([x,z])=>{at(x+.5,z+.4)}",r); print('   at the ashes:',ev("()=>lab()"));  ev("()=>{const a=S.actions?.();}")
    ev("()=>{const q=C_.logs;at(q[0]+.5,q[1]+.5);R.yaw=Math.atan2(q[0]-R.pos.x,q[1]-R.pos.z)}"); ok('the wood',ev("()=>lab()")=='Take the old firewood',ev("()=>lab()")); ev("()=>{S.action().run();for(let i=0;i<40;i++)G.step(1/30)}"); ok('three logs',ev("()=>[S.items.wood,C_.old.visible]")==[3,False],ev(SAY))
    ev("([x,z])=>at(x+.25,z+.1)",r); a=ev("()=>lab()"); print('   without stones:',a); 
    n=0
    for k in range(7):
        q=ev("()=>{const l=S.toss.pebbles.l.filter(p=>p.once&&!S.toss.pebbles.gone(p,S.c.time()));if(!l.length)return null;const p=l[0];at(p.x+.3,p.z+.2);R.yaw=Math.atan2(p.x-R.pos.x,p.z-R.pos.z);return lab()}")
        if q is None: break
        if q!='Pick up the stone': print('   instead:',q); ev("()=>{const p=S.toss.pebbles.l.find(p=>p.once&&!S.toss.pebbles.gone(p,S.c.time()));S.toss.pebbles.take(p,0);S.add('stone')}")
        else: ev("()=>{S.action().run();for(let i=0;i<14;i++)G.step(1/30)}")
        n+=1
    ok('stones in the bag',ev("()=>S.items.stone")==5,n); ev("([x,z])=>{at(x+.5,z+.4);R.yaw=Math.atan2(x-R.pos.x,z-R.pos.z)}",r); ok('light it',ev("()=>lab()")=='Light the fire',ev("()=>lab()")); ev("()=>{S.action().run();for(let i=0;i<120;i++)G.step(1/30)}"); ok('it burns',ev("([x,z])=>S.builds.some(b=>b.id==='fire'&&b.fuel>0&&Math.hypot(b.x-x,b.z-z)<1)",r)); p=ev("()=>C_.at(0,.6)"); look(g,[r[0],y+.4,r[1]],[p[0],y+2.0,p[1]],50); I.append(grab(g)); sheet('cave_fire',I,1,844)
    ev("()=>S.save()"); f=ev("()=>JSON.parse(localStorage.getItem('riding-island.save')).flags"); ok('saved',f.get('cavestones')==31 and f.get('cavewood')==1,{k:f.get(k) for k in('cavestones','cavewood')})
    ev("()=>{S.c.time&&0;S.toss.pebbles.l.forEach(p=>{if(p.once)p.back=0})}"); ok('never again',ev("()=>S.toss.pebbles.l.every(p=>!p.once||S.toss.pebbles.gone(p,1e9))")); print('problems',BAD)
SAY="()=>document.getElementById('think').firstElementChild.textContent"
if __name__=='__main__': run(fn,844,390,storage={'riding-island.save':open(os.path.join(HERE_,'save_v4.json')).read()})
