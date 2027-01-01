"""The small optional lines in the diary, the steps of bringing a tree home, wild corn, and what the sea brings."""
from play import *
def fn(g):
    ev=g.evaluate; tour(g,.42); ev("""()=>{window.G=__game;window.S=G.surv;window.D=S.diary;window.R=G.rider;window.LU=G.herd[0];S.save=()=>{};S.cast.look();S.done.journal=S.done.got_journal=1;G.input.set('touch');
      window.go=n=>{for(let i=0;i<n;i++)G.step(1/30)};window.fresh=ch=>{D.ch=ch;D.did={};D.track=null;D.pages=[{n:6,ch,log:{},done:[]}];D.at=0;D.errT=0};LU.tame=true;LU.wild=false;LU.age=6;LU.bond=60;go(5)}""")
    also=lambda: ev("()=>D.page.also||[]")
    ev("()=>{fresh(1);S.items.corn=2;S.items.shovel=1;S.items.salt=2;S.farm.P=S.farm.P.filter(p=>p.k!=='corn');go(30)}"); ok('not in the first days',also()==[],also())
    ev("()=>{fresh(3);go(30)}"); ok('the last cob comes first',also()[:1]==['seed'],also())
    ev("()=>{for(let i=0;i<5;i++){D.errT=0;go(9)}}"); ok('never more than three, of three kinds',len(also())==3 and len(set(ev("async()=>{const v='?v='+(document.querySelector('script[type=module]').src.split('v=')[1]||''),{errand}=await import('/src/errands.js'+v);return D.page.also.map(i=>errand(i).kind)}")))==3,also())
    ok('they never hold up the day',ev("()=>!D.left().some(e=>e.k.startsWith('n:'))"))
    ev("()=>D.mind('n:seed')"); ev("()=>go(12)"); ok('an optional line can stand on the picture',ev("()=>document.getElementById('goal').textContent").startswith('Keep a cob'),ev("()=>document.getElementById('goal').textContent"))
    ev("()=>{S.farm.P.push({x:R.pos.x+30,y:0,z:R.pos.z,k:'corn',g:.3,m:0,h:2,s:0});go(30)}"); ok('planted: done, and off the picture',ev("()=>[!!D.did['n:seed'],D.track]")==[True,None],ev("()=>[D.did,D.track]"))
    ev("()=>D.sleep()"); ok('what is open comes along to the next day',len(also())==2 and 'seed' not in also(),also()); ev("()=>{D.errT=0;go(30)}"); ok('what is done does not come back','seed' not in also(),also())
    q=ev("()=>JSON.parse(JSON.stringify(D.data()))"); ok('saved with the page',q['pages'][-1]['also']==also(),q['pages'][-1])
    bad=ev("""async()=>{const v='?v='+(document.querySelector('script[type=module]').src.split('v=')[1]||''),{ERRANDS}=await import('/src/errands.js'+v),o=[];for(const q of ERRANDS)for(const k of ['when','ok','count','at'])if(q[k])try{q[k](S)}catch(e){o.push(q.id+' '+k+' '+e.message)}return o}"""); ok('every line can be asked',not bad,bad)
    # a whole tree home
    ev("()=>{fresh(3);LU.tack({});go(5);D.mind('3:tow');S.cats.base=()=>({x:R.pos.x,z:R.pos.z})}"); how=lambda: ev("()=>{D.how_=null;const h=D.how('3:tow');return h&&[h.side,!!h.at]}")
    ok('first the saddle',(how() or [''])[0].startswith('first a saddle'),how()); ev("()=>LU.tack({b:1,s:1})"); ok('then a palm close by',how()==['a palm close to camp will do',True],how())
    ev("()=>go(3)"); g.wait_for_timeout(2500); ev("()=>go(20)"); ok('and the picture says so',"close to camp" in ev("()=>document.getElementById('goal').textContent"),ev("()=>document.getElementById('goal').textContent"))
    ev("()=>{const o=S.c.solids.filter(o=>o.tree&&!o.tree.cut&&!o.tree.kit&&!o.tree.rope&&o.r>0&&G.land.offshore(o.x,o.z)<-30).sort((a,b)=>Math.hypot(a.x-R.pos.x,a.z-R.pos.z)-Math.hypot(b.x-R.pos.x,b.z-R.pos.z))[0];R.pos.set(o.x-1.4,G.land.height(o.x-1.4,o.z),o.z);S.fell(o,null);go(160)}"); ok('felled: the leaves',(how() or [''])[0].startswith('the leaves'),how())
    ev("()=>{S.sever(S.down.at(-1),3);go(20)}"); ok('then the horse',(how() or [''])[0].startswith('horse beside'),how())
    # corn
    n=ev("()=>S.wildfood.at.filter(p=>p.k==='corn').length"); ok('wild corn, but rare',2<=n<=4,n)
    r=ev("()=>{const q=S.forage.spots.find(p=>p.wild&&p.id==='corn'),n=S.items.corn||0;R.pos.set(q.x+.8,G.land.height(q.x+.8,q.z),q.z+.3);R.yaw=-1.9;S.tool=null;S.busy=0;S.closePanel();go(20);const l=S.action()?.label;S.action()?.run();go(40);return [l,(S.items.corn||0)-n,q.back>0]}"); ok('one cob a stalk',r[1]==1 and r[2],r)
    c=ev("()=>{const n=k=>{let c=0;for(let i=0;i<400;i++){S.tide.list.length=0;const q=S.tide.add(1,0);if(q.L.give.corn)c++;S.tide.group.remove(q.G)}S.tide.list.length=0;return c/400};S.farm.P=S.farm.P.filter(p=>p.k!=='corn');S.items.corn=9;const a=n();S.items.corn=0;return [a,n()]}"); ok('the sea brings corn, more of it when there is none',.1<c[0]<.4 and c[1]>c[0]+.15,c)
    h=ev("()=>{for(const k of ['corn','sunflower','berry','blueberry','tomato'])S.items[k]=0;S.flags.hens=1;S.hens.bareT=0;const b=S.hens.L.find(b=>!b.tame&&b.k<3);let t='';const q=S.c.think;S.c.think=(m,...a)=>{if(/hen/.test(m))t=m;return q(m,...a)};R.pos.set(b.p.x+4,b.p.y,b.p.z);S.flags.patches=[];S.pointer.L=[];S.busy=0;go(60);const a=S.pointer.L.some(p=>p.id==='wf');S.flags.patches=S.wildfood.at.map((_,i)=>i);S.hens.bareT=0;go(20);S.c.think=q;return [t,a,S.pointer.L.some(p=>p.id==='wf'),!!S.wildfood.known(['corn','sunflower','berry','blueberry','tomato'],R.pos)]}"); ok('empty pockets among hens: she knows what they like, and where it grows if she has passed it',h[0].startswith('Nothing in my pockets') and h[2]==h[3],h)
    q=ev("()=>{fresh(2);LU.tack({b:0,s:0});R.pos.set(205,G.land.height(205,119),119);S.items.saddle=S.items.oldsaddle=0;S.flags.oldsaddle=0;const o=[];for(const k of [0,1]){if(k)S.seen.s_home=1;else delete S.seen.s_home;S.glass.seen={};D.track=null;D.mind('2:saddle');S.pointer.L=[];S.busy=0;S.closePanel();go(30);o.push([D.side(D.next()),S.pointer.L.some(p=>p.id==='task'),D.goals().length])}return o}"); ok('a house she has never seen: only a direction',q[0][0].startswith('explore south-west') and q[0][1:]==[False,0],q); ok('once she has: the place itself, on the compass',not q[1][0].startswith('explore') and q[1][2]==1,q)
    done()
run(fn,390,664)
