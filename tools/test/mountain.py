"""What the mountain wants, the warm spring, and what horses show: WHAT="wish bath rough herd" picks parts, PICS=1 makes pictures"""
import os
from strips import *
WHAT=os.environ.get('WHAT','wish bath herd rough').split(); PICS=os.environ.get('PICS')
def start(g):
    setup(g); T(g,"S.save=()=>{};S.cast.look();S.diary.ch=10;S.diary.page.n=20;S.yards.day=20;S.dogs.done=1e9;S.healer.next=99;S.healer.d0=20;S.tiny.actions=()=>{};window.W=S.wishes;window.V=G.volcano;window.SAID=[];window.toast0=S.c.toast;S.c.toast=(m,t)=>{SAID.push(m);toast0(m,t)};window.RIM=(a=.83,r=14.6)=>{R.pos.set(Math.cos(a)*r,0,Math.sin(a)*r);R.yaw=Math.atan2(-R.pos.x,-R.pos.z);S.busy=0}")
def wish(g):
    e=g.evaluate; I=[]
    r=e("()=>{V.base=20;V.soothe=0;V.span=[0,1];return [V.level(20),V.level(30),V.due(20),V.level(38)>.97]}"); ok('he takes twice as long now',r[0]<.05 and r[1]<.61 and 17<=r[2]<=19 and r[3],r)
    r=e("()=>{const n=[];V.test=.7;V.mood=.7;const s=G.surv.c.sound,o=s.rumble_;s.rumble_=()=>{n.push(1)};V.next=1;for(let i=0;i<600;i++)V.update(.5,{day:S.diary.page.n,playing:true,me:R.pos,cam:R.pos,fx:{emit(){}},sound:s,shake(){},toast(){},log(){},startle(){}});s.rumble_=o;V.test=undefined;return n.length}"); ok('five minutes of bad mood: a tremor or three',1<=r<=3,r)
    e("()=>{V.base=6;S.lore.read={};for(const k of Object.keys(S.diary.did))delete S.diary.did[k];V.mood=.7;V.test=.7}"); go(g,3,0); r=e("()=>[W.want,S.diary.page.also,W.side(),SAID.join(' ')]"); ok('it wants flowers first, and says so in pink',r[0]=='flower' and 'vol_look' in r[1] and r[2].startswith('pink smoke') and 'pink' in r[3],r)
    e("()=>{S.lore.read.rim=1}"); go(g,2,0); r=e("()=>S.diary.page.also"); ok('with her page read it is on the list',"vol_flower" in r,r)
    if PICS:
        for k in ('flower','sweet','shine','apple'):
            e("k=>{W.want=k;V.wish(WT[k].tint,k==='shine',99);}",k) if e("async()=>{window.WT=(await import('./src/wishes.js')).WANTS;return 1}") else 0
            go(g,1,0); e("()=>{const w=G.wide(200,86);R.pos.set(w[0],0,w[1])}"); look(g,[0,175,0],[330,40,210],46); I.append(grab(g))
        e("()=>{W.want='flower'}")
    r=e("()=>{RIM();Object.assign(S.items,{flower:3,gold:5,fish:2,apple:0,banana:0,berry:0,blueberry:0,pear:0,meat:0,carrot:0,coconut:0});S.tool=null;const a=S.action(),l=S.lure?.label;return [a?.label,l]}"); ok('something to give, and something else to give',r==['Give it flowers','Other gift'],r)
    r=e("()=>{S.action();S.lure.run();S.busy=0;const a=S.action();a.run();return [a.label,S.items.gold]}"); go(g,1,0); g.wait_for_timeout(1500); r+=e("()=>[S.items.gold,W.want,SAID.at(-1)]"); ok('gold is not it: back it comes',r[0]=='Give it gold' and r[1]==r[2]==5 and r[3]=='flower',r)
    e("()=>{RIM();W.pick=0;S.action().run();V.test=undefined}"); go(g,1,0); r=e("()=>[S.items.flower,W.want,W.gift,W.got.flower,V.base,W.growth,V.level(20)]"); ok('flowers are: it sleeps, and the garden grows twice as fast',r[0]==0 and r[1] is None and r[2]=='flower' and r[3]==1 and r[4]==20 and r[5]==2 and r[6]<.05,r)
    r=e("()=>{const [x,z]=W.gifted;R.pos.set(x+.8,0,z+.3);S.busy=0;const o=S.items.gold;const a=S.action();const l=a?.label;a?.run();return [l,o]}"); go(g,1.2,0); r+=e("()=>[S.items.gold,W.gift,S.items.salt>1]"); ok('and it has left something on the rim',r[0]=='Take the gift' and r[2]==r[1]+5 and r[3]==0 and r[4],r)
    r=e("()=>{W.got={flower:1,sweet:1,shine:1};W.want='shine';const d=JSON.parse(JSON.stringify(W.data()));W.load(d);const a=[W.want,W.next()];W.load({w:'moon',g:{x:3}});a.push(W.want);W.load(null);W.want=null;return a}"); ok('saved, nonsense does no harm, and the apple comes last',r==['shine','apple',None],r)
    r=e("()=>{W.want='shine';V.spent=0;W.was=0;V.blow=1;W.tk=0;W.update(1,0);const a=W.want;V.blow=0;V.spent=1;W.tk=0;W.update(1,0);const b=[a,W.ash,W.growth];V.spent=0;return b}"); ok('too late: the wish is gone, and the ash is good for something',r==[None,1,2],r)
    if PICS: sheet('smoke',I,2)
def bath(g):
    e=g.evaluate; I=[]
    r=e("()=>{const P=S.spring.place(),F=S.spring.find().map(v=>+v.toFixed(1));window.H0=G.land.height(P.x,P.z);S.spring.open();const c=G.land.CONE||{R:184};return [P&&Math.hypot(P.x,P.z),S.spring.G?1:0,S.diary.page.also,F,[P.x,P.z].map(v=>+v.toFixed(1))]}"); ok('a place at the foot of the mountain, always the same',r[0] and 185<r[0]<280 and r[1]==1 and 'vol_spring' in r[2] and r[3]==r[4],r)
    r=e("()=>{const P=S.spring.at,B=S.spring.B,o=[];let a=9,b=0;for(let i=0;i<60;i++){const s=S.spring.spot(i*.105,9);o.push(G.land.height(s.x,s.z));const q=i*.105;let r=0;for(;r<7&&S.spring.pool(...Object.values(S.spring.spot(q,r)))!==null;r+=.05);a=Math.min(a,r);b=Math.max(b,r)}const c=S.spring.pool(P.x,P.z);return [c-P.y,c-G.land.height(P.x,P.z),a,b,S.spring.pool(P.x+6,P.z)]}"); ok('sunk into the ground, knee deep, and far from round',r[0]<.1 and .45<r[1]<.75 and r[3]/r[2]>1.4 and r[2]>1.6 and r[4] is None,r)
    r=e("()=>{const B=S.spring.B,o=[];for(const [a,r] of [[1.9,1.15],[-1.95,1.15]]){for(const d of [-.9,.9]){const s=S.spring.spot(a,r);o.push(S.spring.pool(s.x+Math.sin(0)*d,s.z+d)!==null)}}return o}"); ok('room for two horses',all(r),r)
    e("()=>{const P=S.spring.at,s=S.spring.spot(0,7.5);R.pos.set(s.x,0,s.z);R.yaw=P.a+Math.PI;LU.act=null;LU.tame=true;LU.pen=0;const q=S.spring.spot(.9,9);LU.pos.set(q.x,0,q.z);LU.bond=60;LU.bo.s=.8;LU.bo.hot=.6;S.healer.ails.of(LU).l=1;S.healer.ails.of(LU).k=.4;S.vitals.hp=.4}"); stick(g,.5,False); e("()=>G.camSet(R.yaw)")
    for _ in range(30):
        go(g,.2)
        if e("()=>S.action()?.label")=='Sit down in the water': break
    stick(g,None); ok('one can walk up to it and in',e("()=>S.action()?.label")=='Sit down in the water',e("()=>S.action()?.label")); e("()=>S.action().run()"); go(g,4); y=e("()=>[R.pos.y-S.spring.at.y,S.action()?.label,S.slow()>0]"); ok('she sits in it',-.65<y[0]<-.35 and y[1]=='Get out',y)
    e("()=>{window.h0=S.vitals.hp}"); go(g,22); r=e("()=>[S.vitals.hp,!!S.flags.soaked,S.buff?.e,LU.bo.s,LU.bo.hot,Math.hypot(LU.pos.x-S.spring.at.x,LU.pos.z-S.spring.at.z)]"); ok('nothing hurts any more',r[0]==1 and r[1] and r[2]=='steady',r); ok('and the horse has come in after her',r[5]<2.75,r)
    go(g,18); r=e("()=>[LU.bo.s,LU.bo.hot,S.healer.ails.of(LU).l]"); ok('its legs are as good as new',r[0]<.2 and r[1]<.1 and r[2]==0,r)
    if PICS:
        P=e("()=>{const P=S.spring.at;return [P.x,P.y,P.z,P.a]}"); e("()=>S.spring.lit=1")
        for t,(a,d,h,y) in ((.45,(.2,9.5,3.4,.2)),(.45,(-1.3,8,2.2,.2)),(.45,(1.9,9,2.6,.2)),(.45,(2.75,7.5,3.2,.1)),(.93,(-.5,8.5,2.6,.3))):
            T(g,f"G.weather.goto({t})"); go(g,5 if t>.6 else .4); T(g,"S.spring.lit=1"); go(g,.1); look(g,[P[0],P[1]+y,P[2]],[P[0]+math.sin(P[3]+a)*d,P[1]+h,P[2]+math.cos(P[3]+a)*d],50); I.append(grab(g))
        sheet('spring',I,2); I=[]; T(g,"G.weather.goto(.42)"); go(g,1)
        for off,d in (((.5,1.2),2.3),((-1.3,.9),2.0)): q=e("()=>[R.pos.x,R.pos.y,R.pos.z,R.yaw]"); a=q[3]+off[0]; look(g,[q[0],q[1]+.5,q[2]],[q[0]+math.sin(a)*d,q[1]+off[1],q[2]+math.cos(a)*d],44); I.append(grab(g))
        sheet('springsit',I,2); T(g,"G.weather.goto(.42)")
    r=e("()=>{S.busy=0;const a=S.action();a.run();return [a.label,S.spring.on]}"); ok('and out again',r==['Get out',None],r)
def rough(g):
    """what goes wrong between two features: a pause at the wrong moment, animals in the water, a knock while she bathes"""
    e=g.evaluate
    e("()=>{RIM();S.items.apple=1;W.want='apple';W.got={flower:1,sweet:1,shine:1};S.busy=0;W.give('apple','apple',1);window.PL=S.c.playing;S.c.playing=()=>false}"); go(g,9,0); r=[e("()=>S.spring.opened")]; e("()=>{S.c.playing=PL}"); go(g,9,0); r.append(e("()=>S.spring.opened")); ok('a pause after the apple does not lose the spring',r==[False,True],r)
    r=e("()=>{const f=S.flags.warmspring;S.flags.warmspring=0;W.soon=null;W.tk=0;W.update(.1,0);const a=W.soon?.k;W.soon=null;S.flags.warmspring=f;return a}"); ok('a save that has lost it gets it back',r=='apple',r)
    e("()=>{const s=S.spring.spot(0,6.5);R.pos.set(s.x,0,s.z);R.yaw=S.spring.at.a+Math.PI;LU.pos.set(s.x+30,0,s.z);window.D=S.dogs.add({sex:'m',g:S.dogs.genes(),age:3,tame:1,trust:3,fed:1,name:'B',x:s.x,z:s.z});S.spring.start();D.st='come';D.wt=12}"); dp=0
    for _ in range(14): go(g,.5,0); dp=max(dp,e("()=>{const w=S.spring.pool(D.pos.x,D.pos.z);return w===null?0:w-D.pos.y}"))
    ok('a dog comes to the edge, not along the bottom',dp<.35,dp); r=e("()=>{const s=S.spring.spot(0,.5),q=S.spring.spot(0,12);return [S.noRoom(s.x,s.z,1),S.noRoom(q.x,q.z,1)]}"); ok('nobody builds in the water',r[0]=='Too close to the water.' and r[1]!=r[0],r)
    r=e("()=>{S.spring.out();S.items.bucket=1;S.tool='bucket';S.bucket.level=0;let q=3;while(S.spring.pool(...Object.values(S.spring.spot(.9,q)))!==null)q+=.1;const s=S.spring.spot(.9,q+.4);R.pos.set(s.x,0,s.z);R.yaw=S.spring.at.a+.9+Math.PI;G.step(1/30);S.busy=0;const L=[];const a=S.action();L.push(a?.label,S.lure?.label,S.bucket.up,S.bucket.level,S.items.bucket,S.tool||0,+S.spring.B.edge(...S.spring.B.local(R.pos.x,R.pos.z)).toFixed(2));return L}"); ok('the bucket can be filled there','Fill the bucket' in r[:2],r)
    e("()=>{S.tool=null;S.items.bucket=0;S.busy=0;const s=S.spring.spot(0,4.5);R.pos.set(s.x,0,s.z);S.spring.start()}"); go(g,1.5,0)
    e("()=>{window.y0=R.pos.y;G.input.tap.jump=1}"); go(g,.5,0); ok('a jump gets her up',e("()=>S.spring.on")is None); r=[]
    for js in ("S.vitals.hurt(.1,{x:R.pos.x+1,z:R.pos.z})","S.bonk.floor({x:R.pos.x+1,z:R.pos.z},.1,5)"): e("()=>{S.busy=0;S.vitals.lying=null;S.vitals.hp=.8;const s=S.spring.spot(0,4.5);R.pos.set(s.x,0,s.z);S.spring.start()}"); go(g,1.5,0); T(g,js); go(g,.3,0); r.append(e("()=>S.spring.on"))
    ok('so does being hurt',r==[None,None],r); go(g,4,0)
    e("()=>{const s=S.spring.spot(1.9,5);LU.flee=0;LU.scare=0;LU.nerve=0;LU.comeT=0;LU.task=null;LU.act=null;LU.bond=90;LU.pen=0;LU.pos.set(s.x,0,s.z);const q=S.spring.spot(0,5);R.pos.set(q.x,0,q.z);S.feelings.home=()=>null;S.spring.start()}")
    for _ in range(20):
        go(g,2,0)
        if e("()=>LU.act?.p===2"): break
    why=e("()=>[LU.act?.k,LU.act?.nm,LU.act?.spring,LU.act?.p,LU.nerve,LU.scare,LU.huff,LU.lead&&1,+LU.pos.distanceTo(S.spring.at).toFixed(1),!!S.spring.on,S.wildbath.V.length,S.vitals.lying&&1,SAID.at(-1)]")
    r=[e("()=>S.spring.pool(LU.pos.x,LU.pos.z)!==null"),e("()=>LU.depth")]; e("()=>S.spring.out()"); go(g,18,0); r.append(e("()=>S.spring.pool(LU.pos.x,LU.pos.z)!==null")); ok('the horse walks out again',r[0] and r[1]<.6 and not r[2],(r,why))
    e("()=>{const C=window.C=G.wide(200,86);S.feelings.home=()=>({x:C[0],z:C[1]})}"); r=[]
    for js in ("S.nature.give(LU,{k:'own',cart:1,T:1e9,far:2,f:()=>[0,null]})","S.nature.give(LU,S.waits.act(LU))"): e("()=>{LU.wp=undefined;LU.act=null;LU.pos.set(C[0]+15,0,C[1]);"+js+";S.busy=0;S.feelings.off=300;S.feelings.told=0;R.pos.set(C[0]-15,0,C[1]);S.feelings.tk=0}"); go(g,1.5,0); r.append(e("()=>LU.act?.cart?'cart':LU.act?.k"))
    ok('a horse before the cart, or told to wait, stays where it is',r==['cart','stay'],r)
def herd(g):
    e=g.evaluate; I=[]
    e("()=>{window.ALONE=()=>{S.dogs.raid=null;if(S.pirates?.raid)S.pirates.despawnRaid(true)};ALONE()}")
    e("()=>{const w=G.wide(200,86);window.C=w;R.pos.set(w[0],0,w[1]);LU.act=null;LU.pos.set(w[0]+3,0,w[1]);LU.yaw=0;LU.bond=80}")
    up="()=>LU.motion.tail[0][0]"
    def mood(js):
        g.evaluate("()=>{window.T0=S.feelings.tail;S.feelings.tail=()=>{}}")
        for _ in range(8): T(g,js); go(g,.2,0)
        if PICS: hcam(g,'Tail1',[0,0,0],2.5,4.2,.4,36); I.append(grab(g))
        v=e(up); g.evaluate("()=>{S.feelings.tail=T0}"); return v
    a,b,c=mood("LU.motion.life.tlW=0"),mood("LU.motion.life.tlW=1"),mood("LU.motion.life.tlW=-1"); ok('a tail goes up with joy and down with fear',b>a+.35 and c<a-.15,(a,b,c))
    r=e("()=>{const f=S.feelings,L=LU.motion.life,o=[];LU.act=null;L.alert=0;LU.flee=1;LU.speed=0;o.push(f.tail(LU));LU.flee=0;LU.pin=.5;L.swT=5;f.tail(LU);o.push(L.swT<.6);LU.pin=0;L.alert=1;o.push(f.tail(LU));L.alert=0;LU.speed=0;o.push(f.tail(LU));return o}"); ok('fear, annoyance, interest, nothing',r==[-1,True,.5,0],r)
    r=e("()=>{const f=S.feelings,W=S.c.weather;ALONE();SAID.length=0;LU.act=null;LU.pos.set(R.pos.x+6,0,R.pos.z);f.sky='sun';W.rain=0;W.cloud=.1;W.kind='storm';f.rainy=0;f.storm(R.pos);return [LU.motion.life.alert>0,LU.act?.k]}"); g.wait_for_timeout(2500); r.append(e("()=>SAID.join(' ')")); e("()=>{S.c.weather.pin('sun');LU.act=null}"); ok('they know about the storm first',r[0] and r[1]=='own' and len(r[2])>10,r)
    r=e("()=>{const f=S.feelings,h={x:C[0],z:C[1]};f.home=()=>h;SAID.length=0;LU.act=null;LU.huff=0;LU.pos.set(h.x+20,0,h.z);f.off=300;f.told=0;S.busy=0;R.pos.set(h.x-15,0,h.z);f.tk=0;return LU.pos.distanceTo(R.pos)}")
    for _ in range(14): e("()=>ALONE()"); go(g,1,0)
    q=e("()=>[LU.pos.distanceTo(R.pos),S.feelings.off,SAID.join(' ')]"); ok('somebody comes to meet her when she has been away',q[0]<5<r and q[1]==0 and len(q[2])>8,(r,q,e("()=>[S.panel,S.open,S.rest&&1,S.busy,!!S.dogs.raid,S.pirates?.raid?.phase,S.c.combo()?.type,LU.act?.k]")))
    r=e("()=>{const b=S.place('bed',C[0],C[1],0,0);window.BD=b;R.pos.set(b.x+1.2,0,b.z);R.speed=0;LU.act=null;LU.comeT=0;LU.arrived=0;LU.pos.set(b.x+14,0,b.z+4);S.feelings.nite=0;S.feelings.bed=0;G.weather.goto(.80);return 1}"); 
    for _ in range(52): e("()=>{if(/pillow|camp/.test(LU.act?.k))S.nature.end(LU);if(S.pirates?.raid)S.pirates.despawnRaid(true)}"); go(g,.5,0)
    q=e("()=>[Math.hypot(LU.pos.x-BD.x,LU.pos.z-BD.z),LU.act?.k,S.feelings.nite]"); ok('and comes over when she goes to bed',q[0]<4.6 and q[2]>0,(q,e("()=>{const f=S.feelings;return [f.bed,f.quiet(),S.sleepy(),R.speed,Math.hypot(R.pos.x-BD.x,R.pos.z-BD.z),S.panel,S.open,!!S.rest,S.busy,!!S.pirates?.raid,!!S.c.combo(),S.c.mode(),LU.pen,LU.comeT,LU.arrived]}"))); e("()=>{S.camp.remove(BD);LU.act=null;G.weather.goto(.42)}")
    r=e("()=>{const n=[],s=S.c.sound,o=s.zebra;s.zebra=v=>n.push(v);const Z=G.herd.find(h=>h.g?.Z==='ZZ')||Object.assign(G.herd.find(h=>h!==LU),{});const g0=Z.g;if(Z.g.Z!=='ZZ')Z.g={...Z.g,Z:'ZZ'};Z.pos.set(R.pos.x+20,0,R.pos.z);S.feelings.call(Z);Z.g=g0;s.zebra=o;return n}"); ok('a zebra has a voice of its own',len(r)>0 and r[0]>.5,r)
    if PICS: sheet('tails_mood',I,3)
def fn(g):
    start(g)
    for k,f in (('wish',wish),('bath',bath),('rough',rough),('herd',herd)):
        if k in WHAT: f(g)
    g.evaluate("()=>{S.c.toast=toast0;delete S.tiny.actions}"); done()
if __name__=='__main__': run(fn,480,400)
