"""Wells, bowls, the corn box, the parrots' bowl, a bucket for three, stables without end. WHAT="well bowls corn parrots stables book" picks parts, PICS=1 makes pictures"""
import os
from strips import *
WHAT=os.environ.get('WHAT','well bowls corn parrots stables book').split(); PICS=os.environ.get('PICS')
START="""()=>{const G=window.G=__game,s=window.S=G.surv;s.intro=()=>{};document.getElementById('start')?.remove();G.begin();s.rest=null;s.busy=0;s.cast.begin=()=>{};s.cast.old?.();window.R=G.rider;window.sim=n=>{for(let i=0;i<n;i++)G.step(1/30)};G.weather.pin('sun');G.weather.goto(.42);sim(20);s.busy=0;
 s.yards.day=s.diary.page.n=Math.max(4,s.diary.page.n);s.dogs.done=1e9;s.items.axe=0;s.flags.planned=1;window.act=l=>{const a=S.action();if(!a||l&&a.label!==l)return 'no: '+(a&&a.label);a.run();return a.label};
 for(let i=0;i<1500;i++){const a=i*2.4,r=3*Math.sqrt(i),x=200+Math.cos(a)*r,z=40+Math.sin(a)*r;let lo=1e9,hi=-1e9,ok=1;for(let k=0;k<24&&ok;k++){const q=k*2.4,e=13*Math.sqrt(k/24),h=S.c.surface(x+Math.cos(q)*e,z+Math.sin(q)*e);if(h.water>h.h)ok=0;lo=Math.min(lo,h.h);hi=Math.max(hi,h.h)}if(ok&&hi-lo<1.1&&!S.c.solids.some(o=>o.r>0&&Math.hypot(o.x-x,o.z-z)<12+o.r)){window.P=[x,z];break}}
 S.carry.room=()=>1e9;S.tiny.actions=()=>{};for(const o of S.plains.oxen)o.pos.x+=400;window.Y=S.yards;window.stand=(b,x,z)=>{const c=Math.cos(b.yaw),n=Math.sin(b.yaw);R.pos.set(b.x+x*c+z*n,0,b.z-x*n+z*c);R.yaw=b.yaw+Math.PI;S.busy=0;sim(3)};
 window.make=(id,x,z,yaw,need)=>{Object.assign(S.items,need);const r=Y.recipe(id);S.items.shovel=0;const was=JSON.stringify(Object.keys(r.need).map(k=>S.items[k]));Y.craft(r,{x:P[0]+x,z:P[1]+z,yaw});const b=S.builds.at(-1);S.busy=0;return b.id===id?b:null};return P}"""
def pic(g,name,b,frm,at,f=36):
    if PICS: g.evaluate("([b,a,c,f])=>{const B=(0,eval)(b),y=G.land.height(B.x,B.z),C=G.camera,o=(x,yy,z)=>{const q=Math.cos(B.yaw),n=Math.sin(B.yaw);return [B.x+x*q+z*n,y+yy,B.z-x*n+z*q]};G.render();C.position.set(...o(...c));C.fov=f;C.updateProjectionMatrix();C.lookAt(...o(...a));C.updateMatrixWorld(true)}",[b,at,frm,f]); g.evaluate("()=>S.update(0.001,S.c.time())"); return grab(g)
def well(g):
    e=g.evaluate; I=[]
    r=e("()=>{window.W=make('well',0,0,.4,{stone:12,wood:4,boards:3});return [!!W,S.items.stone,S.items.wood,S.items.boards]}"); ok('a well out of stones and wood',r==[True,0,0,0],r)
    r=e("()=>{S.items.bucket=1;S.bucket.level=0;S.tool='bucket';stand(W,.2,1.5);return act('Fill the bucket')}"); ok('the bucket can be filled there',r=='Fill the bucket',r)
    for k in range(8):
        e("()=>sim(13)")
        if PICS: I.append(pic(g,'',"W",[2.3 if k%2 else -2.2,1.9,3.2],[.1,1.0,.6]))
    e("()=>sim(20)"); ok('and is full',e("()=>S.bucket.level")>.97,e("()=>S.bucket.level"))
    if PICS: sheet('well_draw',I,4)
    r=e("""()=>{window.T=[0,1,2,3].map(i=>{const b=S.place('trough',P[0]-9+i*4.5,P[1]+8,0,0);b.fill=.1;return b});const o=[];for(const b of T){stand(b,0,1);o.push(act('Fill the trough'));sim(90);o.push(+b.fill.toFixed(2),S.bucket.cups)}return o}"""); ok('one bucket, three troughs',r[:9]==['Fill the trough',1,2,'Fill the trough',1,1,'Fill the trough',1,0] and r[9]!='Fill the trough',r)
    r=e("""()=>{S.bucket.level=1;S.tool='bucket';R.pos.set(P[0]-6,0,P[1]-6);const s=R.speed;for(let i=0;i<900;i++){R.speed=6;S.bucket.update(1/30)}return [S.bucket.cups,S.bucket.level]}"""); ok('running spills, but never a whole tub',r[0]==3 and r[1]<1,r)
    r=e("""()=>{for(const b of T)b.fill=.1;Object.assign(S.items,{wood:6,boards:4,cloth:4});S.bucket.level=1;stand(W,.2,1.5);S.action();const a=S.lure;if(!a)return 'no lure';a.run();sim(30);const n=Y.well.pipes.size;for(let i=0;i<90;i++)sim(30);return [a.label,S.items.cloth,n,T.map(b=>+b.fill.toFixed(2))]}"""); ok('a wind wheel keeps the troughs full',r[0]=='Sails for the well' and r[1]==0 and r[2]==4 and min(r[3])>.9,r)
    if PICS: R_=[pic(g,'',"W",c,[0,1.7,0],46) for c in ([4.5,2.2,5.5],[-5.5,2.6,-3.5],[0,1.5,6.5],[2.0,1.6,2.0])]; R_+=[pic(g,'',"T[1]",[2.6,1.5,2.6],[.9,.4,0])]; sheet('well',R_,3)
    r=e("()=>{for(const b of [...T])S.camp.remove(b);T[0].fill=0;S.camp.remove(W);Y.well.gone(W);sim(80);return [Y.well.pipes.size,Y.well.all.length]}"); ok('without them no pipes',r==[0,0],r)
    r=e("""()=>{const P0=Y.well.ruin();if(!P0)return 'no ruin';R.pos.set(P0.x+1.6,0,P0.z+.6);R.yaw=Math.atan2(-1.6,-.6);S.busy=0;S.items.stone=S.items.wood=S.items.boards=0;sim(5);const a=act('Repair the well'),n=!!Y.well.old;Object.assign(S.items,{stone:6,wood:2,boards:2});S.busy=0;sim(3);const b=act('Repair the well');sim(40);const W2=window.O=Y.well.old;if(!W2)return [a,n,b];S.bucket.level=0;stand(W2,.2,1.5);S.food=.97;return [a,n,b,S.items.stone,S.flags.oldwell,act('Fill the bucket')]}"""); ok('Eva’s old one can be repaired, and works',r==['Repair the well',False,'Repair the well',0,1,'Fill the bucket'],r)
    e("()=>sim(120)")
    if PICS: sheet('well_old',[pic(g,'',"O",c,[0,1.0,0],46) for c in ([4.5,2.2,5.5],[-5.5,2.6,-3.5])],2)
DOG="const D=S.dogs.add({sex:'m',g:S.dogs.genes(),age:3,tame:1,trust:3,fed:.3,name:'Rufus',x:P[0]+6,z:P[1]+3});D.pos.y=G.land.height(D.pos.x,D.pos.z);"
CAT="const K=S.cats.add({sex:'f',g:{c:'ginger',t:1,w:.3,e:0},age:3,tame:1,trust:3,fed:.3,name:'Olive',x:P[0]-5,z:P[1]+2});"
def bowls(g):
    e=g.evaluate
    r=e("()=>{window.B=make('bowls',0,0,0,{coconut:1,boards:1});S.items.fish=5;S.items.meat=9;S.items.cooked=2;stand(B,0,.9);const a=act('Fill the bowl');sim(40);return [!!B,a,B.n,S.items.fish,S.items.meat,S.items.cooked]}"); ok('a bowl takes eight pieces, and not her roast',r==[True,'Fill the bowl',8,0,6,2],r)
    r=e("()=>{S.bucket.level=1/3;S.items.bucket=1;S.tool='bucket';stand(B,.1,.9);const a=act('Fill the water bowl');sim(90);return [a,B.w,S.bucket.cups]}"); ok('and water',r==['Fill the water bowl',1,0],r)
    r=e("()=>{"+DOG+CAT+"window.D=D;window.K=K;R.pos.set(P[0]+3,0,P[1]-7);S.tool='hands';window.sick=0;for(let i=0;i<40;i++)sim(30);return [D.fed,K.fed,B.n,Math.min(D.love,K.love)]}"); ok('dog and cat eat by themselves',r[0]>.8 and r[1]>.8 and r[2]==7 and r[3]>0,r)
    if PICS:
        I=[pic(g,'',"B",[.5,.7,1.0],[0,.05,0])]; e("()=>{D.fed=.3}"); n=0
        while n<60 and not e("()=>D.eatW>.5"): e("()=>sim(10)"); n+=1
        e("()=>sim(18)"); I.append(pic(g,'',"B",[1.5,.9,1.5],[0,.2,0])); e("()=>sim(90)"); e("()=>{K.fed=.3}"); n=0
        while n<60 and not e("()=>K.do.eat"): e("()=>sim(10)"); n+=1
        e("()=>sim(25)"); I.append(pic(g,'',"B",[1.1,.7,1.2],[0,.1,0])); sheet('bowls',I,3)
    r=e("()=>{D.fed=K.fed=.2;if(B.meal){B.meal.q.eaten=1;B.meal=null}const n=B.n;Y.bowls.night();return [D.fed,K.fed,n-B.n]}"); ok('and over night',r==[1,1,1],r)
    r=e("()=>{D.fed=K.fed=.05;B.n=0;for(let i=0;i<8;i++)sim(30);return [D.fed<.2,K.fed<.2,S.dogs.bait.length+S.cats.bait.length]}"); ok('an empty bowl feeds nobody',r==[True,True,0],r)
    r=e("()=>{const Z=S.dogs.add({sex:'m',g:S.dogs.genes(),age:3,x:P[0]+9,z:P[1]});B.n=4;B.k='meat';D.fed=K.fed=1;D.age=2;Z.st='raid';S.dogs.raid={t:0,ph:'ring',T:{k:'her',p:R.pos},L:[Z],a:0,n:0,rt:99};G.weather.goto(.95);R.pos.set(P[0]-14,0,P[1]);for(let i=0;i<40&&S.dogs.raid;i++)sim(15);const o=[!!Z.full,B.n,!!S.dogs.raid];S.dogs.raid=null;S.dogs.drop(Z);G.weather.goto(.42);return o}"); ok('a wild pack takes the bowl and goes',r[0] and r[1]<4 and not r[2],r)
    e("()=>{S.dogs.drop(D);S.cats.L.splice(S.cats.L.indexOf(K),1);K.root.removeFromParent();S.camp.remove(B);sim(10)}")
def corn(g):
    e=g.evaluate
    r=e("()=>{window.C=make('henfeeder',0,0,.5,{boards:5,wood:2});S.items.corn=20;stand(C,0,1);const a=act('Fill the corn box');sim(40);return [!!C,a,C.n,S.items.corn]}"); ok('twelve cobs go into the box',r==[True,'Fill the corn box',12,8],r)
    r=e("()=>{const H=S.hens;window.Q=[0,1,2,3].map(i=>{const b=H.make(i%3,P[0]+4+i*.5,P[1]+3,{tame:1,trust:3,name:'Hen'+i,home:{x:P[0]+4,z:P[1]+3}});return b});S.hens.was=null;window.Q2=H.make(1,P[0]-4,P[1]+3,{home:{x:P[0]-4,z:P[1]+3}});R.pos.set(P[0]+2,0,P[1]-8);Y.bowls.gk=0;const n=[];for(let i=0;i<14;i++){sim(30);n.push(Q.filter(b=>b.act===7).length)}return [Math.max(...n),Q.map(b=>b.ate),Q2.trust,C.n,H.grain.length]}"); ok('hens come to the tray and eat, and the box makes no friends',r[0]>1 and sum(r[1])>6 and r[2]==0 and 11<r[3]<12,r)
    if PICS:
        e("()=>{for(let i=0;i<20&&S.hens.feast>0;i++)sim(30);Y.bowls.gk=0;sim(150)}"); sheet('corn',[pic(g,'',"C",c,[0,.3,0]) for c in ([1.6,1.0,2.0],[-1.8,1.2,-1.6],[0,.8,2.4])],3)
    r=e("()=>{const H=S.hens,n=C.n;let a=0,b=0;for(let i=0;i<30;i++){H.eggs.length=0;C.n=12;H.dawn();a+=H.eggs.reduce((q,o)=>q+(Q.includes(o.of)?o.n:0),0);H.eggs.length=0;C.n=0;H.dawn();b+=H.eggs.reduce((q,o)=>q+(Q.includes(o.of)?o.n:0),0)}H.eggs.length=0;C.n=n;return [a/30,b/30]}"); ok('more eggs from hens with enough corn',r[0]>r[1]+.8,r)
    e("()=>{const H=S.hens;H.L=H.L.filter(b=>!Q.includes(b)&&b!==Q2&&!(Math.hypot(b.p.x-P[0],b.p.z-P[1])<30));S.camp.remove(C);sim(5)}")
def parrots(g):
    e=g.evaluate
    r=e("()=>{window.A=make('parrothome',0,0,.2,{wood:5,boards:2,fronds:4});S.bird.load({f:4,n:'Rio',s:'m',t:[],l:[[0,'Rio','m',1,1,0],[1,'Kiwi','f',1,2,0]],g:0,d:99,o:1,w:0});sim(150);S.items.banana=0;S.items.corn=14;stand(A,-.43,1.2);const a=act('Fill the parrots’ bowl');sim(30);const n=A.n;return [!!A,a,S.items.corn,n]}"); ok('ten cobs into the bowl of the parrot home',r[0] and r[1]=='Fill the parrots’ bowl' and r[2]==4 and r[3]>=9,r)
    r=e("()=>{for(let i=0;i<30;i++)sim(30);return [S.bird.mine.map(p=>p.fed===S.diary.page.n),A.n,A.food.visible]}"); ok('both have had their share, once',r==[[True,True],9,True],r)
    if PICS: sheet('parrots',[pic(g,'',"A",c,[-.43,1.1,.43],30) for c in ([-1.6,1.7,2.0],[1.5,2.2,2.6])],2)
    r=e("()=>{R.pos.set(P[0]+120,0,P[1]);S.diary.page.n++;Y.day=S.diary.page.n;for(let i=0;i<20;i++)sim(30);const o=[S.bird.mine.map(p=>p.fed===S.diary.page.n),A.n];S.diary.page.n--;Y.day=S.diary.page.n;R.pos.set(P[0]+4,0,P[1]);S.camp.remove(A);Y.aviary.gone(A);S.bird.load({f:0,l:[]});sim(20);return o}"); ok('also when she is far away',r[0]==[True,True] and r[1]==8,r)
def stables(g):
    e=g.evaluate
    r=e("""()=>{const L=S.stable,o=[],t=S.c.toast;let said='';S.c.toast=m=>{said+=m};for(let i=0;i<5;i++){const b=L.add({x:P[0]-60+i*30,z:P[1]-60,yaw:0});for(let n=0;n<4;n++)L.raise(b,n,true)}R.pos.set(P[0],0,P[1]);L.start();o.push(S.ranch.mode,said);S.ranch.stop();S.c.toast=t;sim(20);const d=L.data();o.push(d.length);for(const b of [...L.L])L.drop(b);L.load(d);o.push(L.L.length);for(const b of [...L.L])L.drop(b);return o}"""); ok('five stables, and a sixth may be planned',r[0]=='stable' and 'enough' not in r[1] and r[2:]==[5,5],r)
def book(g):
    r=g.evaluate("()=>{const a=S.place('bowls',P[0],P[1],0,0),b=S.place('trough',P[0]+4,P[1],0,0);b.fill=.1;a.n=0;S.toggleDiary();S.diary.tab('Herd');sim(2);const t=[...document.querySelectorAll('#dBook>li')].map(e=>e.innerText.replace(/\\n+/g,' | '));S.closePanel?.();S.camp.remove(a);S.camp.remove(b);return t.slice(-2)}"); ok('the page with the animals says what wants filling',any('Bowls' in t and 'empty' in t for t in r) and any('troughs' in t and 'dry' in t for t in r),r)
def save(g):
    r=g.evaluate("()=>{const a=S.place('bowls',P[0],P[1],0,0),b=S.place('henfeeder',P[0]+4,P[1],0,0),c=S.place('well',P[0]-5,P[1],0,0);a.n=5.5;a.k='fish';a.w=.5;b.n=7;b.k='corn';Y.well.load(c,1);const d=JSON.parse(JSON.stringify(Y.data()));a.n=b.n=a.w=0;for(const q of [a,b,c])S.camp.remove(q);Y.well.gone(c);const L=['bowls','henfeeder','well'].map((k,i)=>S.place(k,P[0]-5+i*5,P[1],0,0));Y.load([...d,['bowls','x'],null]);const o=[L[0].n,L[0].k,L[0].w,L[1].n,L[2].wheel];for(const q of L)S.camp.remove(q);Y.well.gone(L[2]);return o}"); ok('all of it is saved',r==[5.5,'fish',.5,7,1],r)
def fn(g):
    p=g.evaluate(START); ok('found a level place',p is not None,p)
    for k,f in (('well',well),('bowls',bowls),('corn',corn),('parrots',parrots),('stables',stables),('book',book)):
        if k in WHAT: f(g)
    save(g); g.evaluate("()=>{delete S.tiny.actions;delete S.carry.room}"); done()
if __name__=='__main__': run(fn,480,400)
