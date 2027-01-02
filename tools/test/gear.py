"""The shield on her arm and the one thing in her pocket: choosing, none at all, old saves, and what each of them does. Pictures: gear_*.jpg"""
from play import *
def main(g):
    ev=g.evaluate; tour(g,.42)
    ev("""()=>{window.G=__game;window.S=G.surv;window.W=S.ward;for(const k of ['buckler','kiteshield','goldshield','loadeddice','doubloon','bosunknot'])S.items[k]=0;delete W.w.shield;delete W.w.trinket;G.rider.pos.set(60,0,430);G.step(1/30)}""")
    ok('nothing at first',ev("()=>W.shield===null&&W.trinket===null")); ev("()=>{S.items.buckler=1}"); a=ev("()=>W.shield"); ev("()=>{S.items.kiteshield=1}"); ok('the best one while nobody has chosen',a=='buckler' and ev("()=>W.shield")=='kiteshield')
    ok('her choice holds',ev("()=>{W.put('buckler');S.items.goldshield=1;return W.shield==='buckler'&&S.tool!=='buckler'}")); ok('and so does none',ev("()=>{W.off('shield');return W.shield===null}"))
    d=ev("()=>JSON.parse(JSON.stringify(W.data()))"); ok('none is saved as none',ev("d=>{W.load(d);return W.shield===null}",d)); ok('an old save takes the best',ev("d=>{delete d.w.shield;delete d.w.trinket;W.load(d);return W.shield==='goldshield'}",d))
    # the golden shield
    ev("()=>{S.pirates.spawnNow(1.45);S.pirates.crew.load()}"); g.wait_for_timeout(1200)
    r=ev("""()=>{const P=S.pirates,r=P.raid,R=G.rider;for(const p of r.crew){p.onBoat=false;p.alerted=true;p.pos.set(R.pos.x+30,0,R.pos.z+30)}const [a,b]=r.crew;const at=(p,d,s)=>{p.pos.set(R.pos.x+Math.sin(R.yaw)*d+Math.cos(R.yaw)*s,R.pos.y,R.pos.z+Math.cos(R.yaw)*d-Math.sin(R.yaw)*s)};at(a,1.6,0);at(b,2.6,.8);window.a=a;window.b=b;S.combat.blocking=true;S.combat.parryT=0;const q=S.combat.interceptHit(a,.2);return [!!q,a.blindT>3,!(b.blindT>0)]}"""); ok('a block blinds the nearest, and only him',r==[True,True,True],r)
    ok('he does not strike',ev("()=>{a.atkCd=0;a.windup=0;for(let i=0;i<60;i++)S.pirates.stepCombat(a,S.pirates.raid,1/30,G.rider.pos,1.6);return a.windup===0&&a.blindT>0&&a.blindT<2}")); ok('and sees again',ev("()=>{for(let i=0;i<70;i++)S.pirates.stepCombat(a,S.pirates.raid,1/30,G.rider.pos,1.6);return !(a.blindT>0)}"))
    ev("()=>{S.combat.dazT=0;W.put('kiteshield');S.combat.interceptHit(a,.2)}"); ok('no other shield does that',ev("()=>!(a.blindT>0)")); ev("()=>{S.pirates.despawnRaid(false);S.combat.blocking=false}")
    # what is in her pocket
    ok('one at a time',ev("()=>{S.items.loadeddice=S.items.doubloon=S.items.bosunknot=1;W.put('loadeddice');return W.trinket==='loadeddice'}")); r=ev("()=>{const B=S.standing.barter,q={id:'x',v:20},a=B.price(q);W.put('doubloon');return [a,B.price(q)]}"); ok('dice make things cheaper',r[0]<r[1],r)
    r=ev("()=>{const V=S.vitals;S.done.doubloon=0;V.hp=.2;V.invuln=0;V.hurt(.9,{x:0,z:0});const a=[V.hp>0,!V.dying];V.invuln=0;V.hp=.2;const d=V.die;let n=0;V.hurt(.9,{x:0,z:0});return [...a,V.hp]}"); ok('the coin stops one blow a day',r[0] and r[1] and r[2]==0,r)
    ev("()=>{const V=S.vitals;V.hp=1;V.dying=0;V.lying=null;V.invuln=0}"); done()
def page(g):
    ev=g.evaluate; tour(g,.42); ev("""()=>{window.G=__game;window.S=G.surv;G.rider.pos.set(60,0,430);Object.assign(S.items,{buckler:1,kiteshield:1,goldshield:1,loadeddice:1,doubloon:1,bosunknot:1,cutlass:1});S.ward.put('cutlass');S.ward.put('goldshield');G.step(1/30);S.ward.open('shield')}"""); sim(g,1); w=g.viewport_size['width']; shot(g,f'gear_shield_{w}')
    r=ev("""()=>{const B=[...document.querySelectorAll('#me .slot')].map(b=>b.getBoundingClientRect()),p=document.querySelector('#me .pick').getBoundingClientRect();return [B.length,B.every(q=>q.top>=0&&q.bottom<=innerHeight&&q.left>=0&&q.right<=innerWidth),Math.round(Math.min(...B.map(q=>q.height))),B.some((a,i)=>B.some((b,j)=>j>i&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)),B.some(a=>a.left<p.right-1&&p.left<a.right-1&&a.top<p.bottom-1&&p.top<a.bottom-1)]}"""); ok('fourteen places, all to be touched',r[0]==14 and r[1] and r[2]>=34 and not r[3] and not r[4],r)
    ev("()=>{S.ward.at='trinket';S.ward.draw()}"); shot(g,f'gear_trinket_{w}'); ev("()=>S.closePanel()"); done()
W_=os.environ.get('WHAT','do')
if W_=='do': run(main,844,500,False)
else: run(page,*((390,664) if W_=='up' else (725,331)),True,None,1.5)
