"""Small habits: a zorse's own mind, waiting that takes practice, dogs that learn to stay and follow, hens and heaps, a cat on a horse. WHAT="zorse wait dog hens cat", PICS=1"""
import os
from strips import *
WHAT=os.environ.get('WHAT','zorse wait dog hens cat').split(); PICS=os.environ.get('PICS')
def start(g):
    setup(g); T(g,"S.save=()=>{};S.cast.look();S.diary.page.n=20;S.yards.day=20;S.dogs.done=1e9;S.healer.next=99;S.healer.d0=20;window.SAID=[];window.toast0=S.c.toast;S.c.toast=(m,t)=>{SAID.push(m);toast0(m,t)};window.C=G.wide(200,86);R.pos.set(C[0],0,C[1]);S.farm.D.length=0;LU.act=null;LU.pos.set(C[0]+3,0,C[1]);LU.bond=80;LU.pen=0;G.weather.pin?.('sun')")
def zorse(g):
    e=g.evaluate; I=[]
    r=e("async()=>{const Z=await import('./src/zebra.js'),g0=LU.g,o={};for(const [n,z] of [['horse','nn'],['zorse','Zn'],['zebra','ZZ']]){LU.g={...g0,Z:z};LU.bond=0;LU.sc={};o[n]=[S.trust.own(LU),S.livestock?0:0]}LU.g=g0;LU.bond=80;return o}"); ok('half a zebra\u2019s stubbornness',r['horse'][0]==0 and abs(r['zorse'][0]*2-r['zebra'][0])<.01 and r['zebra'][0]>.5,r)
    r=e("()=>{const g0=LU.g,h0=LU.hr;LU.g={...g0,Z:'Zn'};LU.hr=undefined;LU.grow(3);const a=LU.hr&&[LU.hr.m,LU.hr.ml];window.BACKTO=()=>{LU.g=g0;LU.hr=h0;LU.grow(3)};return a}"); ok('a short bristly mane by itself',r==[3,.30],r); go(g,1,0)
    if PICS: hcam(g,'Head',[0,-.2,0],1.5,2.6,.3,42); I.append(grab(g))
    r=e("()=>{const L=Object.values(S.pirates).find(q=>q?.offers&&q.one)||S.pirates.beasts||S.barter?.stock;return L?1:0}"); LS=r
    r=e("""async()=>{const M=await import('./src/livestock.js'),L=new M.Livestock(S,{kind:1}),z=L.horse(LU),w=L.why({k:'horse',A:LU,ok:true});BACKTO();LU.bond=100;const best=L.horse(LU);return [z,best,w]}"""); ok('worth more to the pirates than the best horse, and only if I want',r[0]>r[1]*1.2 and 'stripes' in r[2],r)
    if PICS: sheet('zorse',I,1)
def wait(g):
    e=g.evaluate; WT="()=>{LU.act=null;S.waits.W.clear();LU.comeT=0;LU.pos.set(C[0]+3,0,C[1]);S.nature.give(LU,S.waits.act(LU))}"
    r=e("()=>{LU.wp=undefined;const a=S.waits.time(LU);LU.wp=0;const b=S.waits.time(LU);LU.wp=.5;const c=S.waits.time(LU);return [a===Infinity,b,c]}"); ok('an old hand waits for ever, a beginner a minute or two',r[0] and 70<r[1]<125 and r[2]>300,r)
    e("()=>{LU.wp=0;R.pos.x=C[0]-16;window.BANG=S.waits.bang;S.waits.bang=()=>{}}"); e(WT); go(g,3,0); e("()=>{LU.act.patient=40}"); go(g,45,0); r=e("()=>[LU.act?.patient||0,LU.wp,SAID.at(-1)]"); ok('then it has had enough, and has learned a little',r[0]==0 and .05<r[1]<.15,r)
    e("()=>{LU.wp=.3}"); e(WT); go(g,35,0); r=e("()=>[LU.act?.patient>0,(S.nature.end(LU),1)]"); go(g,2,0); r.append(e("()=>LU.wp")); ok('fetched in time it learns more',r[0] and .37<r[2]<.55,r)
    r=e("()=>{delete S.waits.bang;const o=[];for(const p of [.3,.8]){LU.wp=p;LU.act=null;S.waits.W.clear();S.nature.give(LU,S.waits.act(LU));S.waits.tk=0;S.waits.update(1);S.waits.bang(.5);o.push(!!LU.act)}return o}"); ok('a bang ends it, until it has practised',r==[False,True],r)
    r=e("()=>{const P=G.herd.find(h=>h!==LU),t0=P.tame;P.tame=true;const o=[];for(const p of [.3,.6]){LU.wp=p;LU.act=null;S.waits.W.clear();P.pos.set(LU.pos.x+5,0,LU.pos.z);S.nature.give(LU,S.waits.act(LU));S.waits.tk=0;S.waits.update(1);LU.act.t=12;P.pos.x+=60;S.waits.tk=0;S.waits.update(1);o.push(!!LU.act)}P.tame=t0;LU.act=null;return o}"); ok('so do friends who leave',r==[False,True],r)
    r=e("()=>{LU.wp=0;LU.act=null;S.waits.W.clear();LU.act={k:'stall',w:.1,t:50,p:0};S.waits.tk=0;S.waits.update(1);const n=S.waits.W.size;LU.act=null;return n}"); ok('on its way into the stall it is not waiting',r==0,r)
    r=e("()=>{LU.wp=.97;LU.act=null;S.waits.gain(LU,.2);return [LU.wp,S.waits.word(LU)]}"); ok('at last for good',r==[1,'any time'],r)
def dog(g):
    e=g.evaluate
    e("()=>{window.D=S.dogs.add({sex:'m',g:S.dogs.genes(),age:3,tame:1,trust:3,fed:.3,name:'Biscuit',green:1,x:C[0]+1.5,z:C[1]+1});S.items.meat=20;R.speed=0}"); go(g,1,0)
    r=e("async()=>{const M=await import('./src/tricks.js'),O=S.dogs.add({sex:'f',g:S.dogs.genes(),age:3,tame:1,trust:3,fed:1,name:'Old',x:C[0]+2,z:C[1]+2});const a=[M.obeys(D,'guard'),M.obeys(D,'heel'),M.obeys(O,'guard'),M.obeys(O,'heel')];S.dogs.L.splice(S.dogs.L.indexOf(O),1);O.root.removeFromParent();return a}"); ok('only a new dog has to learn it',r==[False,False,True,True],r)
    r=e("()=>{const o=[];for(let i=0;i<3;i++){D.trick=null;D.st='idle';if(D.ln)D.ln.b=0;S.tricks.pal(D,'guard');o.push(+(D.tl?.guard||0).toFixed(2))}return [o,S.items.meat]}"); ok('three bites and it knows how to stay',r==[[1,2,3],17],r)
    r=e("()=>{D.trick=null;D.st='idle';S.dogs.order(D,'guard');const a=D.mode;S.dogs.order(D,'come');const d=JSON.parse(JSON.stringify(S.dogs.data())),q=d.l.find(x=>x[0]===D.id);return [a,D.mode,q.at(-1),q[15].guard]}"); ok('stays, comes, and is saved that way',r==['guard','follow',1,3],r)
    r=e("()=>{const f0=S.feelings.home;S.feelings.home=()=>({x:C[0],z:C[1]});D.st='idle';D.pos.set(C[0]+40,0,C[1]);const me={x:C[0]+140,z:C[1],y:0};me.distanceTo=()=>0;const V=D.pos.clone().set(me.x,0,me.z);D.hc=0;const a=S.dogs.homeward(D,V);D.tl.heel=3;const b=S.dogs.homeward(D,V);S.feelings.home=f0;return [a,b,D.want>0]}"); ok('far off it turns for home, until it has learned to follow',r==[True,False,True],r)
    r=e("()=>{const P=S.care.pals,C_={tile:(i,t)=>t,icon:()=>'',name:()=>''};D.tl={};const a=P.dog({k:'dog',o:D},C_,'',()=>{})[2];D.tl={guard:3,heel:3};const b=P.dog({k:'dog',o:D},C_,'',()=>{})[2];return [a,b]}"); ok('both lessons are on its page, until they are learned',r[0][:2]==['Stay and guard','Follow'] and len(r[1])<len(r[0]),r)
def hens(g):
    e=g.evaluate
    r=e("()=>{const b=S.hens.L.find(q=>q.k<3&&!q.dead);window.B=b;b.tame=1;b.name='Dotty';b.p.set(C[0]+3,0,C[1]+2);b.p.y=G.land.height(b.p.x,b.p.z);b.home={x:b.p.x,z:b.p.z};b.act=0;b.at=0;b.scared=0;const d=S.farm.drop(C[0]+5,C[1]+3);window.P0={x:C[0]+7,y:d.y,z:C[1]+4,h:2,g:.1,k:'carrot',s:0,m:0,w:1,yaw:0};S.farm.P.push(P0);const fresh=S.henwork.find(b);d.age=100;return [!!fresh,S.henwork.find(b)===d]}"); ok('a fresh heap is not interesting, an old one is',r==[False,True],r)
    n=0
    for n in range(40):
        go(g,4,0)
        if not e("()=>S.farm.D.length"): break
    r=e("()=>[S.farm.D.length,P0.m,SAID.at(-1)]"); ok('she takes it apart, and the bed gets it',r[0]==0 and r[1]==1,(r,n*4))
def cat(g):
    e=g.evaluate; I=[]
    e("()=>{window.K=S.cats.L[0];K.tame=1;K.age=3;K.name='Moss';K.love=5;K.trust=9;K.pos.set(C[0]+5,0,C[1]+1);K.st='idle';K.on=null;K.jp=null;K.goal=null;K.flee=0;K.g={...K.g};LU.tk.s=0;LU.act=null;LU.task=null;LU.nerve=0;R.pos.set(C[0]-4,0,C[1]);window.w=G.weather}")
    T(g,"w.tod=.45;w.night=0;w.rain=0"); r=e("()=>S.catback.cool"); T(g,"w.tod=.72;w.rain=0"); r=[r,e("()=>S.catback.cool")]; ok('a matter of cool evenings',r==[False,True],r)
    go(g,1.5,0); e("()=>{K.greet=0;K.st='idle';K.goal=null;K.nap=0;K.do={};K.pos.set(LU.pos.x+3,0,LU.pos.z+1);LU.act=null;S.catback.start(K,LU)}"); n=0
    for n in range(30):
        go(g,.5,0)
        if e("()=>S.catback.on?.up"): break
    go(g,8,0); r=e("()=>[!!S.catback.on?.up,K.pos.y-LU.pos.y,Math.hypot(K.pos.x-LU.pos.x,K.pos.z-LU.pos.z),K.k.curl,LU.speed]"); ok('up it goes, and sleeps there',r[0] and 1.5<r[1]<1.75 and r[2]<.4 and r[3]>.8 and r[4]<.05,r)
    if PICS:
        p=e("()=>LU.pos.toArray()"); a=e("()=>LU.yaw")
        for s,d,h in ((1.57,3.0,2.0),(.6,2.2,2.4)): look(g,[p[0],p[1]+1.55,p[2]],[p[0]+math.sin(a+s)*d,p[1]+h,p[2]+math.cos(a+s)*d],36); I.append(grab(g))
        sheet('catback',I,2)
    e("()=>{S.nature.end(LU);LU.speed=1}"); go(g,3,0); r=e("()=>[S.catback.on,!!K.on,K.pos.y-G.land.height(K.pos.x,K.pos.z)]"); ok('when the horse has other plans it jumps down',r[0] is None and not r[1] and abs(r[2])<.1,r)
def fn(g):
    start(g)
    for k,f in (('zorse',zorse),('wait',wait),('dog',dog),('hens',hens),('cat',cat)):
        if k in WHAT: f(g)
    g.evaluate("()=>{S.c.toast=toast0}"); done()
if __name__=='__main__': run(fn,480,400)
