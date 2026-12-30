"""Rare goods of the pirates that open something new: chillies to grow. WHAT="chilli trade save" """
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from play import *
from pirates import start,until
import parley,livestock
WHAT=os.environ.get('WHAT','chilli trade').split()
KIT="""()=>{window.F_=S.farm;window.E??=[1,0];S.flags.yard_=1;window.flat=()=>{for(let i=0;i<400;i++){const a=i*2.4,r=60+i*.5,x=Math.cos(a)*r+R.pos.x*0,z=Math.sin(a)*r;const h=G.land.height(x,z);let ok=!S.noRoom(x,z,2.5)&&G.land.offshore(x,z)<-20;for(let k=0;k<8&&ok;k++){const X=x+Math.cos(k*.785)*7,Z=z+Math.sin(k*.785)*7;ok=Math.abs(G.land.height(X,Z)-h)<.7&&!G.surv.c.solids.some(o=>Math.hypot(o.x-X,o.z-Z)<2)}if(ok){R.pos.set(x,h,z);return [x,z]}}};
 window.bed=(k,dx,dz,g=1)=>{const x=R.pos.x+dx,z=R.pos.z+dz,p={x,z,y:G.land.height(x,z),k,g,m:0,h:2,s:0};F_.P.push(p);F_.clear(p);F_.draw();return p}}"""
def boot(g): livestock.boot(g); g.evaluate(KIT)
def chilli(g):
    ev=g.evaluate; print('-- chilli')
    q=ev("()=>{P.raid=null;flat();S.items={chilli:2,shovel:1};const p=bed(null,1.2,0,0);F_.actions(()=>{},R.pos);const s=F_.seeds();F_.sow(p,'chilli');go(1);const planted=[p.k,S.items.chilli];p.g=.9999;let n=0;while(p.g<1&&n++<900)G.step(1/30);F_.harvest(p);go(1);return [s,planted,p.k,S.items.chilli,+p.g.toFixed(2),F_.chF.count]}"); print('  ',q); ok('it grows from a pod, gives four and grows on',q[0]==['chilli'] and q[1]==['chilli',1] and q[2]=='chilli' and q[3]>=5 and .3<q[4]<.7,q)
    q=ev("()=>{const g=goat();g.friend=true;g.pen=0;g.pos.set(R.pos.x+6,0,R.pos.z);F_.P.length=0;const a=bed('carrot',10,0),b=bed('carrot',10,2.2),h=bed('chilli',11,1.1);for(let i=0;i<200;i++)F_.nibble();const safe=[a.g,b.g,h.g];h.k=null;for(let i=0;i<200;i++)F_.nibble();const eaten=[a.g,b.g];return [safe,eaten,F_.sore]}"); ok('no goat eats what stands beside it',q[0]==[1,1,1] and min(q[1])<.3,q)
    q=ev("async()=>{const C=await import('/src/cook.js');return [['chilli','meat','carrot'],['chilli','fish','egg','spice'],['chilli'],['meat','fish'],['chilli','meat','fish']].map(i=>{const d=C.cookDish(i,.9);return [d.name,d.eff,d.dur,d.kinds]})}"); print('  ',q); ok('a pot that cannot decide gets an effect',q[3][1] is None and q[4][1]=='swift' and q[0][0].startswith('Fiery') and 'undefined' not in str(q),q)
    q=ev("()=>{const H=mare(0,{},1.4),b=H.bo??={d:0,m:0,st:0,x:0,s:0,hot:0};S.leads.freeAll();b.s=.8;S.items.chilli=2;const L=S.remedy.list().find(e=>e.k==='rub');L?.run();go(1.5);return [L?.t,b.s,S.items.chilli,S.remedy.list().some(e=>e.k==='rub')]}"); ok('one pod warms a stiff back',q[0]=='Warm Luna’s back' and q[1]==0 and q[2]==1 and not q[3],q)
    q=ev("()=>{const w=B.worth('chilli',.5),h=B.heap('chilli',12,0);return [w,h,S.bird.food()?.[0]]}"); ok('they pay for it, but one patch is no gold mine',.7<q[0]<1.6 and 4<q[1]<10,q)
def trade(g):
    ev=g.evaluate; print('-- trade')
    q=ev("()=>{const n={},r=P.raid;T.v=100;S.items={};S.farm.P.length=0;for(let i=0;i<300;i++){fr_(r);}function fr_(){const R0={par:{mate:1}};const was=P.raid;P.raid={par:{mate:1}};const L=B.stock(P.raid);P.raid=was;for(const e of L)if(e.only)n[e.id]=(n[e.id]||0)+1}return n}"); print('  ',q); ok('all of them turn up in some chest',all(q.get(k,0)>3 for k in ['chilli','spice','tyrian','silkscarf']),q)
    q=ev("()=>{const n={};S.items.chilli=1;const has=()=>{let c=0;for(let i=0;i<120;i++){const was=P.raid;P.raid={par:{mate:1}};const L=B.stock(P.raid);P.raid=was;c+=L.some(e=>e.id==='chilli')}return c};const a=has();S.items.chilli=0;const p=bed('chilli',4,0,.3),b=has();F_.P.length=0;return [a,b,has()]}"); ok('no seeds for somebody who has them or grows them',q[0]==0 and q[1]==0 and q[2]>3,q)
    q=ev("()=>['chilli'].map(id=>[B.name({id,n:3}),B.why({id}).textContent,S.ICONS[id][0],S.about(id).note,S.about(id).A.map(a=>a[0]).join()])"); print('  ',q); ok('each says what it is for',all('undefined' not in str(x) and len(x[1])>8 and len(x[3])>20 for x in q),q)
def save(g):
    ev=g.evaluate; print('-- save'); LOAD="()=>window.__game&&__game.ready&&!document.body.classList.contains('loading')"
    q=ev("()=>{P.raid=null;flat();S.items={chilli:2};S.farm.P.length=0;bed('chilli',4,0,.6);S.lost=0;S.save();S.lost=1;return S.farm.P.length}")
    g.reload(); g.wait_for_function(LOAD,timeout=60000); start(g); ev(parley.KIT); ev(livestock.KIT); ev(KIT); sim(g,.5); q=ev("()=>[S.items.chilli,S.farm.P.map(p=>[p.k,+p.g.toFixed(1)])]"); ok('it all comes back',q==[2,[['chilli',.6]]],q)
def fn(g):
    boot(g)
    for w in WHAT: globals()[w](g)
    done()
if __name__=='__main__': run(fn,725,331)
