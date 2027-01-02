"""One big button and one ring round it: whatever is offered, no button stands outside, none on top of another; and what goes on the big one when there are two things to do: out/slots_*.png (SIDE=1 sideways)"""
import os
from play import *
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("""()=>{window.G=__game;window.S=G.surv;window.R=G.rider;S.save=()=>{};S.think&&(S.think.say=()=>{});G.input.set('touch');window.N=n=>{for(let i=0;i<n;i++)G.step(1/30);G.render()};
      const H=G.land.height;window.st=(x,z)=>{R.pos.set(x,H(x,z),z)};S.leads.freeAll?.();for(const h of G.herd)if(h!==LU)h.pos.x+=400;for(const D of S.dogs.L.concat(S.cats.L))D.pos.x+=300;for(const k in S.items)S.items[k]=0;S.tool=null;st(-300,-160);LU.pos.set(-250,0,-160);N(20);
      window.RING=()=>{const P=document.querySelector('.pad'),A=document.getElementById('bAct').getBoundingClientRect(),ax=A.x+A.width/2,ay=A.y+A.height/2,L=[...P.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect(),c=getComputedStyle(b);return !b.hidden&&r.width&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.3}).map(b=>{const r=b.getBoundingClientRect();return {id:b.id,t:b.textContent.trim(),x:r.x+r.width/2,y:r.y+r.height/2,w:r.width/2}});
        const far=L.filter(q=>Math.hypot(q.x-ax,q.y-ay)>A.width*1.15).map(q=>q.id),on=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(Math.hypot(L[i].x-L[j].x,L[i].y-L[j].y)<L[i].w+L[j].w-3)on.push(L[i].id+'+'+L[j].id);return {far,on,all:L.map(q=>q.id+':'+q.t)}}}""")
    SIDE=os.environ.get('SIDE'); O=os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'out')
    def ring(n):
        g.wait_for_timeout(330); q=ev("()=>RING()"); g.screenshot(path=f"{O}/slots_{n}{'_s' if SIDE else ''}.png"); ok(f'{n}: one ring, nothing on top of anything',not q['far'] and not q['on'],q); return q['all']
    big="()=>{S.busy=0;const A=S.action();return [A?.label||null,A?.feed||null,S.lure?.label||null]}"
    ring('empty hands')
    # the spade in hand, a bed dug: planting is on the big button, held it is still the spade
    r=ev("()=>{Object.assign(S.items,{shovel:1,carrot:5});S.tool='shovel';const x=R.pos.x+Math.sin(R.yaw),z=R.pos.z+Math.cos(R.yaw);for(const l of [S.forage.spots,...S.forage.cells.values(),S.toss.pebbles.l])for(const q of l)if(Math.hypot(q.x-x,q.z-z)<4)q.back=1e9;S.farm.P.push(window.BED={x,y:G.land.height(x,z),z,h:2,g:0,k:null,s:0,m:0,w:1,yaw:0});for(let i=0;i<12;i++)N(1);return ("+big+")()}"); ok('a dug bed: planting, on the big button',r[0]=='Plant carrots' and r[1]=='carrot' and not r[2],r); ring('bed')
    r=ev("()=>{S.busy=0;const n=S.items.carrot;G.input.tap.act=1;G.input.lasso=true;N(2);G.input.lasso=false;N(40);return [n,S.items.carrot,BED.k]}"); ok('a tap plants',r[1]<r[0] and r[2]=='carrot',r)
    ev("()=>{S.farm.P.splice(S.farm.P.indexOf(BED),1);S.items.shovel=S.items.carrot=0;S.tool=null;N(5)}")
    # by the fire with a blade: cooking, packing up or the blade
    ev("()=>{const x=R.pos.x+Math.sin(R.yaw)*1.5,z=R.pos.z+Math.cos(R.yaw)*1.5;S.place('fire',x,z,0,100);Object.assign(S.items,{cutlass:1,axe:1,fish:1,wood:0});N(12)}"); q=ring('fire'); ok('packing up is there',any(b.startswith('bPack') for b in q),q)
    ev("()=>{S.tool='cutlass';S.pirates.raid||S.pirates.spawnNow();N(12)}"); q=ring('fire blade'); ok('pirates about and a blade by the fire: that slot is for the blade',any(b.startswith('bLure:Coat') for b in q) and not any(b.startswith('bPack') for b in q),q)
    ev("()=>{S.pirates.despawnRaid(false);N(5)}")
    ev("()=>{const b=S.builds.find(b=>b.id==='fire');S.builds.splice(S.builds.indexOf(b),1);S.group.remove(b.G);S.tool=null;S.items.cutlass=S.items.fish=0;N(5)}")
    # a body on a horse, a body on her shoulder
    r=ev("()=>{const P=S.pirates,X=window.X=G.combat?.foe||null;return !!S.combat}")
    ev("()=>{LU.pos.set(R.pos.x+Math.sin(R.yaw)*1.6,0,R.pos.z+Math.cos(R.yaw)*1.6);LU.fed=1;S.items.lasso=1;N(12)}"); q=ring('horse')
    ev("()=>{LU.stowed={root:null};S.combat.updateStowed=()=>{};S.busy=0}"); r=ev(big); ok('somebody lies on the horse: off with him, on the big button',r[0]=='Take off horse' and not r[2],r); ev("()=>{LU.stowed=null;N(3)}")
    for n,t in (('ride',"G.input.tap.mount=1;N(150)"),('night',"S.items.torch=1;G.weather.goto(.95);N(40)")):
        ev("()=>{"+t+"}"); ring(n)
    ev("()=>{G.input.tap.mount=1;N(120);document.body.classList.add('fight');for(const i of ['bBlock','bLure','bHeal','bMount'])document.getElementById(i).hidden=false;for(const i of ['bPack','bLight'])document.getElementById(i).hidden=true}"); ring('fight'); ev("()=>document.body.classList.remove('fight')"); q=ring('locked on'); ok('the shield has the slot to itself',not any(b.startswith('bLure') for b in q),q)
    done()
run(fn,*((725,331) if os.environ.get('SIDE') else (390,664)))
