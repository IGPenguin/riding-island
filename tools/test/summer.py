"""Wild horses that bathe with her, salt by the spring, horses that steady each other, herbs and hens against flies. WHAT="wild friends herbs eaters", PICS=1"""
import os
from strips import *
WHAT=os.environ.get('WHAT','wild friends herbs eaters snake').split(); PICS=os.environ.get('PICS')
def start(g):
    setup(g); T(g,"S.save=()=>{};S.cast.look();S.diary.page.n=20;S.yards.day=20;S.dogs.done=1e9;S.healer.next=99;S.healer.d0=20;S.raiders.update=S.mates.update=()=>{};window.SAID=[];window.toast0=S.c.toast;S.c.toast=(m,t)=>{SAID.push(m);toast0(m,t)};window.C=G.wide(200,86);S.farm.D.length=0;LU.act=null;LU.bond=80;LU.pen=0;G.weather.pin?.('sun')")
def shot(g,n,at,frm,f=40): look(g,at,frm,f); cv2.imwrite(f'{OUT}/summer_{n}.jpg',grab(g),[1,88])
def pool(g,n,side):
    p=g.evaluate("()=>{const P=S.spring.at;return [P.x,P.y+.7,P.z,P.a]}"); a=p[3]+math.pi+side*.42; shot(g,n,p[:3],[p[0]+6.2*math.sin(a),p[1]+2.0,p[2]+6.2*math.cos(a)],46)
def wild(g):
    e=g.evaluate
    e("()=>{S.salt.L||S.salt.lay();S.spring.place();S.spring.open();LU.pos.set(C[0],0,C[1]);const s=S.spring.spot(0,7);R.pos.set(s.x,0,s.z);R.yaw=S.spring.at.a+Math.PI;G.weather.tod=.27;const W=G.herd.filter(h=>h.wild&&h.age>=2&&!h.first);window.W1=W[0];W.forEach(h=>{h.scare=h.bolt=h.nosy=h.nerve=0;h.task=null});S.feelings.home=()=>null}")
    r=e("()=>{const L=S.salt.L.filter(q=>q.warm),B=S.spring.B;const d=L.map(q=>+B.edge(...B.local(q.x,q.z)).toFixed(2)),n0=S.items.salt||0,q=L[0];R.pos.set(q.x,0,q.z);R.pos.x+=.7;G.step(1/30);S.busy=0;const a=S.action()?.label;S.salt.gone[q.i]=99;G.step(1/30);return [L.length,d,a,S.salt.here(q)]}"); ok('salt lies round the spring',r[0]>1 and min(r[1])>.3 and r[2]=='Take the salt rock' and r[3] is False,r)
    if PICS: e("q=>{delete S.salt.gone[S.salt.L.find(q=>q.warm).i]}",0); go(g,.1,0); p=e("()=>{const q=S.salt.L.find(q=>q.warm);return [q.x,q.m.position.y,q.z,Math.atan2(q.x-S.spring.at.x,q.z-S.spring.at.z)]}"); shot(g,'salt',[p[0],p[1]+.1,p[2]],[p[0]+2.2*math.sin(p[3]-.3),p[1]+1.5,p[2]+2.2*math.cos(p[3]-.3)],50); pool(g,'over',.2)
    e("()=>{const h=G.herd.filter(h=>h.wild&&h.age>=2&&!h.first).sort((a,b)=>a.id-b.id)[0];window.W1=h;const H0=S.wildbath.guests.bind(S.wildbath);S.wildbath.guests=n=>[h];window.HM=h.home.clone();S.spring.start();S.wildbath.sat=0}"); seen=0
    for i in range(45):
        go(g,2,0); q=e("()=>[W1.task?.spa?W1.task.p:-1,S.spring.pool(W1.pos.x,W1.pos.z)!==null,S.wildbath.baths(W1)]")
        if q[1]: seen=1
        if PICS and q[0]==3 and seen==1 and q[2]==0: seen=2; go(g,6,0); pool(g,'bath',3.1)
        if q[2]: break
    r=e("()=>[S.wildbath.baths(W1),S.wildbath.shy(W1),W1.wild,SAID.at(-1),HM.distanceTo(W1.home)<1]"); ok('a wild one comes, bathes beside her, and is less shy',seen and r[0]==1 and r[1]<.8 and r[2] and r[4],(seen,q,r))
    e("()=>S.spring.out()"); go(g,14,0); r=e("()=>[S.spring.pool(W1.pos.x,W1.pos.z)!==null,W1.task?.spa?1:0]"); ok('she gets up: it walks out as well',r[0] is False,r)
    e("()=>{W1.task=null;W1.scare=W1.bolt=0;S.dogs.raid=null;S.pirates?.raid&&S.pirates.despawnRaid(true);S.wildbath.V=[];S.wildbath.day=-1;S.wildbath.K={[W1.id]:2};S.spring.start();S.wildbath.sat=0}"); m=9
    for i in range(50):
        go(g,2,0); q=e("()=>{const h=W1.head.getWorldPosition(W1.pos.clone());return [W1.task?.p,Math.hypot(h.x-R.pos.x,h.z-R.pos.z),W1.task?.nose||0]}"); m=min(m,q[1])
        if q[2]: break
    if PICS: go(g,2,0); pool(g,'nose',1.7)
    ok('the one that knows her comes right up to her face',q[2]==1 and .1<m<1.1,(q,m))
    r=e("()=>{const o=[];S.wildbath.K[W1.id]=1;for(const v of [0,4]){S.spring.on=null;W1.scare=0;const A=W1.task||S.life;R.pos.set(W1.pos.x+6,W1.pos.y,W1.pos.z);R.speed=v;if(v&&!W1.task)S.c.life.give(W1,{k:'own',spa:1,p:3,T:99,f:()=>[0,null]});S.wildbath.V=[W1];S.wildbath.watch(R.pos,false);o.push([!!W1.task,W1.scare>0])}R.speed=0;S.wildbath.K[W1.id]=3;return o}"); ok('running at it ends that',r[1]==[False,True],r)
    r=e("()=>{const d=JSON.parse(JSON.stringify(S.wildbath.data())),W=S.wildbath;W.K={};W.load(d);W.load({k:{x:3,7:'a'}});W.load(null);const k=W.baths(W1),h=d.h[W1.id];W1.home=W1.pos.clone();W.here={};W.tk=0;W.update(.1);window.HB=h&&Math.hypot(W1.home.x-h[0],W1.home.z-h[1])<1;W1.wild=false;W1.tame=true;const b=W1.bond||0;W.tk=0;W.update(.1);const r=[k,(W1.bond||0)-b,W.K[W1.id]||0,HB];W1.wild=true;W1.tame=false;W1.bond=0;return r}"); ok('saved, and it counts once she has a rope on it',r[0]>=2 and r[1]>=5 and r[2]==0 and r[3],r)
    r=e("()=>{const W=S.wildbath,n=W.ways().length;LU.act={k:'own',spring:1.9};const a=W.ways().length;LU.act=null;const f={id:9001,dam:W1.id,age:.5,pos:W1.pos,wild:true};G.herd.push(f);delete W.guests;const q=W.guests(9).includes(W1);G.herd.pop();W1.scare=W1.bolt=0;W1.task=null;return [n,a,q,W.guests(9).includes(W1)]}"); ok('nobody shares a place, and a mare stays with her foal',r==[2,1,False,True],r)
def friends(g):
    e=g.evaluate
    e("()=>{window.P=G.herd.find(h=>h!==LU&&h.age>=3);P.wild=false;P.tame=true;P.name=P.name||'Amber';P.bond=60;P.act=P.task=LU.act=LU.task=null;P.nerve=LU.nerve=0;LU.pos.set(C[0],0,C[1]);P.pos.set(C[0]+4,0,C[1]);R.pos.set(C[0]-8,0,C[1]);S.feelings.home=()=>null;for(const h of G.herd)if(h!==LU&&h!==P)h.pos.x+=150;S.rideout.K={};P.tr=LU.tr='calm_'}")
    r=e("()=>{const o=[];for(const k of [0,1]){S.rideout.K={[S.rideout.key(LU,P)]:k};P.nerve=0;const q=S.calmby.by(LU);o.push(+q.k.toFixed(2))}P.pos.x+=40;o.push(S.calmby.by(LU).k);P.pos.x-=40;return o}"); ok('the better they know each other, the steadier',r[1]>r[0]+.4 and r[2]==0,r)
    r=e("()=>{const o=[];for(const k of [0,1]){S.rideout.K={[S.rideout.key(LU,P)]:k};LU.nerve=P.nerve=0;S.calmby.jolt(.6);o.push(+LU.nerve.toFixed(2))}return o}"); ok('a bang goes through strangers, not through friends',r[0]>.35 and r[1]<r[0]*.65,r)
    e("()=>{S.rideout.K={[S.rideout.key(LU,P)]:.3};P.nerve=0;LU.nerve=.85;S.calmby.cool=0;S.calmby.told={};P.pos.set(C[0]+9,0,C[1]+3);SAID.length=0;window.K0=S.rideout.know(LU,P)}"); near=99; taken=0
    for i in range(30):
        go(g,1,0); q=e("()=>[P.act?.nm||0,P.pos.distanceTo(LU.pos),LU.nerve]"); near=min(near,q[1])
        if PICS and not taken and q[1]<1.3: taken=1; go(g,3,0); o=e("()=>[LU.pos.x,LU.pos.y+1.2,LU.pos.z,LU.yaw]"); shot(g,'friends',o[:3],[o[0]+5*math.sin(o[3]+.6),o[1]+.6,o[2]+5*math.cos(o[3]+.6)],42)
        if i>3 and not q[0]: break
    r=e("()=>[LU.nerve,S.rideout.know(LU,P)-K0,LU.act?.nm||0,SAID.join(' ')]"); ok('the friend comes over until it breathes again',.7<near<1.4 and r[0]<.12 and r[1]>.02 and len(r[3])>10,(near,r))
    r=e("()=>{S.rideout.K={[S.rideout.key(LU,P)]:1};P.pos.set(LU.pos.x+2,0,LU.pos.z);P.nerve=0;const a=S.calmby.holds(LU);P.nerve=.8;return [a,S.calmby.holds(LU)]}"); ok('a snake beside a steady friend is only a snake',r==[True,False],r)
    r=e("()=>{LU.act=P.act=null;S.herdlife.on.clear();LU.nerve=.9;P.nerve=0;S.nature.give(LU,S.waits.act(LU));LU.wp=1;S.calmby.cool=0;S.calmby.tk=0;S.calmby.update(.5);return [LU.act?.k,P.act?.nm||0]}"); ok('one that was told to wait is left to wait',r==['stay',0],r)
def stable(g): return g.evaluate("()=>{const b=S.stable.add({x:C[0]+14,z:C[1],yaw:-1.57});for(let n=0;n<4;n++)S.stable.raise(b,n,true);window.B=b;return b.stage}")
def herbs(g):
    e=g.evaluate; stable(g); e("()=>{S.hens.L.length=0;S.c.wild.lizs.forEach(q=>{q.dead=0;q.held=1});const p=S.stable.at(B,.55,3.4);R.pos.set(p.x,0,p.z);R.yaw=B.yaw+Math.PI;for(const k of ['euca','sage','fennel','garlic'])S.items[k]=0;LU.pos.set(C[0]-20,0,C[1])}"); go(g,.3,0)
    r=e("()=>{const D=S.diary.page;D.also=[];B.st[0].h=LU.id;LU.pos.set(B.x,0,B.z+6);LU.tk&&(LU.tk.fy=0);const o=[];for(const v of [.1,.6]){for(let i=0;i<70;i++){LU.fly_=v;S.flyguard.pester(.5)}o.push(D.also.includes('flyherbs'))}const q=S.diary.items().find(x=>x.k==='n:flyherbs');o.push(!!q,SAID.at(-1));LU.pos.set(C[0]-20,0,C[1]);return o}"); ok('flies bother a horse that lives there: it goes on the list',r[:3]==[False,True,True] and 'flies' in r[3],r)
    r=e("async()=>{const M=(await import('./src/flyguard.js')).HERBSET.make[0],o=[];for(const [a,b,c,d] of [[0,0,0,0],[2,1,0,5],[0,0,0,4],[1,0,0,0]]){Object.assign(S.items,{euca:a,sage:b,fennel:c,garlic:d});o.push([S.has(M.need),JSON.stringify(M.need)])}return o}"); ok('three of what there is, garlic last',[x[0] for x in r]==[False,True,True,False] and r[1][1]=='{"euca":2,"sage":1}' and r[2][1]=='{"garlic":3}',r)
    r=[e("()=>{S.busy=0;return S.action()?.label}"),e("()=>{Object.assign(S.items,{euca:2,sage:1,fennel:0,garlic:5});S.flyguard.make();G.step(1/30);S.busy=0;const a=S.action();const l=a?.label;if(l==='Hang up the herbs')a.run();return [l,S.items.euca,S.items.sage,S.items.garlic]}")]; go(g,1.5,0); r.append(e("()=>{const q=S.diary.items().find(x=>x.k==='n:flyherbs');return [S.items.flyherbs,!!B.hbG,S.action()?.label,S.flags.flypest]}")); ok('made, then hung over the doors',r[0]!='Hang up the herbs' and r[1]==['Hang up the herbs',0,0,5] and r[2][:2]==[0,True] and r[2][2]!='Hang up the herbs' and r[2][3]==0,r)
    r=e("()=>{const p={x:B.x,z:B.z},o=[];for(const d of [0,3,6]){B.hb.d=20-d;o.push(+S.flyguard.left(p).toFixed(2))}B.hb.d=20;o.push(S.flyguard.left({x:B.x+40,z:B.z}));return o}"); ok('fewer flies, less so every day, none of it far away',r[0]<.35 and r[0]<r[1]<r[2]==1 and r[3]==1,r)
    if PICS:
        for w,h in ((390,664),(725,331)): g.set_viewport_size({'width':w,'height':h}); e("()=>{document.body.classList.remove('photo');S.items.euca=4;S.toggle(true);S.page('Make','flyherbs');document.querySelector('.rec.want')?.scrollIntoView({block:'center'})}"); go(g,.3,0); g.wait_for_timeout(400); g.screenshot(path=f'{OUT}/summer_make{w}.png'); e("()=>{S.toggle(false);document.body.classList.add('photo')}")
        g.set_viewport_size({'width':844,'height':390})
        for d in (0,5): w=e("d=>{B.hb.d=20-d;S.flyguard.tint(B);const p=S.stable.at(B,-1,7.2),q=S.stable.at(B,.2,2.6);return [q.x,B.y+2,q.z,p.x,B.y+1.9,p.z]}",d); shot(g,'herbs%d'%d,w[:3],w[3:],46)
    r=e("()=>{B.hb.d=20;const d=JSON.parse(JSON.stringify(S.stable.data())),q=d.at(-1);const L=S.stable.L;S.stable.L=[];S.stable.load([{...q,x:q.x+60}]);const b=S.stable.L[0];S.flyguard.tk=0;S.flyguard.update(.1);const r=[q.hb,b.hb,!!b.hbG];b.G.removeFromParent();S.stable.L=[];S.stable.load([{...q,x:q.x+90,hb:['x']}]);r.push(S.stable.L[0].hb||0);S.stable.L[0].G.removeFromParent();S.stable.L=L;return r}"); ok('saved with the stable',r[0]==[20,'euca','euca','sage'] and r[1]=={'d':20,'k':['euca','euca','sage']} and r[2] and r[3]==0,r)
    e("()=>{S.c.wild.lizs.forEach(q=>{q.held=0});B.G.removeFromParent();S.stable.L.splice(S.stable.L.indexOf(B),1)}")
def eaters(g):
    e=g.evaluate
    e("()=>{G.weather.tod=.5;G.weather.calm=1;S.hens.L.length=0;LU.pos.set(C[0],0,C[1]);LU.act={k:'own',T:1e9,t:0,p:0,f:()=>[0,null]};R.pos.set(C[0]-3.2,0,C[1]);R.yaw=1.57;window.A0=S.flyguard.left(LU.pos);S.hens.load({b:[[0,C[0]+1.5,C[1]+1,C[0],C[1],1,3,'Berta',5,0,-1,0]],e:[]})}")
    r=e("()=>{const b=S.hens.L[0];window.HEN=b;if(!b)return null;b.tame=1;b.k=0;b.p.set(C[0]+1.5,0,C[1]+1);b.home={x:C[0],z:C[1]};b.act=0;return [A0,S.flyguard.left(LU.pos)]}"); ok('a hen about means fewer flies',bool(r) and r[1]<r[0]-.08,r)
    e("()=>{const f=S.flyguard;window.ATE=0;const o=f.eat.bind(f);f.eat=(q,k)=>{ATE++;o(q,k)};window.NEARH=0}")
    for i in range(40):
        go(g,1,0); q=e("()=>{const d=Math.hypot(HEN.p.x-LU.pos.x,HEN.p.z-LU.pos.z);if(d<1)NEARH++;if(!HEN.flyH&&HEN.act<4&&!HEN.heap){HEN.flyH=LU;HEN.flyN=14;HEN.flyA=.1;HEN.flyS=.42}return [ATE,NEARH,S.buzz.any]}")
        if PICS and q[1]==3: o=e("()=>[HEN.p.x,HEN.p.y+.4,HEN.p.z]"); shot(g,'hen',o,[o[0]-2.6,o[1]+.5,o[2]-1.6],44)
        if q[0]>1: break
    ok('she stands under the horse and eats some',q[0]>1 and q[1]>0 and q[2],q)
    r=e("()=>{const c=S.c.wild.lizs[0];S.farm.D.push({x:C[0]-2,y:LU.pos.y,z:C[1]+2.5,age:0});const d=S.farm.D[0];c.dead=0;c.held=0;c.cut=0;c.p.set(d.x+1.4,0,d.z);c.run=0;c.t=9;c.yaw=0;window.LZ=c;ATE=0;HEN.p.x+=60;HEN.home.x+=60;HEN.flyH=null;return 1}"); m=9
    for i in range(30):
        go(g,1,0); q=e("()=>[ATE,Math.hypot(LZ.p.x-S.farm.D[0].x,LZ.p.z-S.farm.D[0].z)]"); m=min(m,q[1])
        if q[0]: break
    ok('a lizard by the heap has one too',q[0]>0 and m<.5,(q,m)); e("()=>{S.farm.D.length=0;LU.act=null}")
def snake(g):
    e=g.evaluate
    e("()=>{document.body.classList.remove('photo');S.seen.s_apple=1;S.flags.apple2=1;S.flags.apple3=0;S.flags.sn_hello=0;S.flags.sn_stole=0;LU.pos.set(C[0],0,C[1]);S.dogs.mine.forEach(d=>d.pos.x+=99);const p=S.c.wild.eden.p;R.pos.set(p.x+1.9,0,p.z+1.2);R.yaw=Math.atan2(-1.9,-1.2);S.wishes.want=null;S.serpent.wait=.5;window.N=()=>{S.serpent.hush();S.serpent.talk();return S.serpent.e.textContent}}"); go(g,1.2,0)
    r=e("()=>[S.serpent.e.textContent,S.serpent.e.classList.contains('on'),!!S.flags.sn_hello]"); ok('it speaks first',r[0].startswith('You came back') and r[1] and r[2],r)
    go(g,6,0); ok('and she has thoughts about that',e("()=>SAID.some(t=>t.startsWith('It talks'))&&!S.serpent.e.classList.contains('on')"))
    r=e("()=>{const o=[];for(const k of ['flower','sweet','shine','apple']){S.wishes.want=k;o.push(N())}S.wishes.want=null;return o}"); ok('it knows what the smoke means',[w in t for w,t in zip(('flowers','sweet','glitters','one of mine'),r)]==[True]*4,r)
    r=e("()=>{const o=[];for(let i=0;i<9;i++)o.push(N());return [new Set(o).size,o.map(t=>t.length).sort((a,b)=>b-a)[0]]}"); ok('never the same twice until all is said',r[0]==9 and r[1]<90,r)
    r=e("()=>{S.serpent.hush();S.busy=0;G.step(1/30);const p=S.c.wild.eden.p;R.pos.set(p.x+.9,0,p.z+.9);G.step(1/30);S.busy=0;const l=[];S.serpent.actions((x,z,r,t)=>l.push(t),R.pos);return l}"); ok('she can ask for more',r==['Talk to the snake'],r)
    if PICS:
        for w,h in ((390,664),(725,331)): g.set_viewport_size({'width':w,'height':h}); g.wait_for_timeout(200); go(g,.4,e("()=>Math.atan2(S.c.wild.eden.p.x-R.pos.x,S.c.wild.eden.p.z-R.pos.z)")+(.0 if w<h else 2.6)); e("()=>{S.serpent.hush();G.think.e.classList.remove('on');S.serpent.talk();G.step(1/30);G.render()}"); g.wait_for_timeout(300); g.screenshot(path=f'{OUT}/summer_snake{w}.png')
        g.set_viewport_size({'width':844,'height':390})
    r=e("()=>{S.spring.place();S.spring.open();const s=S.spring.spot(0,4);R.pos.set(s.x,0,s.z);G.step(1/30);G.step(1/30);S.flags.soaked=1;return [S.serpent.warm,N(),N()]}"); ok('at the spring it talks about the spring',r[0] and len(r[1])>10,r)
    r=e("()=>{N();R.pos.x+=40;G.step(1/30);return S.serpent.e.classList.contains('on')}"); ok('nobody shouts after her',r is False); e("()=>document.body.classList.add('photo')")
def fn(g):
    start(g); ALL=dict(snake=snake,wild=wild,friends=friends,herbs=herbs,eaters=eaters)
    for k in WHAT: g.evaluate("()=>{S.busy=0;S.panel&&S.closePanel()}"); ALL[k](g)
    done()
run(fn,844,390)
