"""Flies, and two horses out together: WHAT="flies out" picks parts, PICS=1 makes pictures"""
import os
from strips import *
WHAT=os.environ.get('WHAT','flies out').split(); PICS=os.environ.get('PICS')
def start(g):
    setup(g); T(g,"S.save=()=>{};S.cast.look();S.diary.page.n=20;S.yards.day=20;S.dogs.done=1e9;S.healer.next=99;S.healer.d0=20;window.SAID=[];window.toast0=S.c.toast;S.c.toast=(m,t)=>{SAID.push(m);toast0(m,t)};window.C=G.wide(200,86);window.B=S.buzz;R.pos.set(C[0],0,C[1]);S.farm.D.length=0;window.AIR=()=>{const w=G.weather;w.rain=0;w.gale=0;w.calm=1;w.night=0};AIR()")
CNT="()=>({a:B.L.filter(f=>f.h).length,s:B.L.filter(f=>f.sit).length,v:B.mesh.visible})"
def flies(g):
    e=g.evaluate; I=[]
    e("()=>{LU.act=null;LU.pos.set(C[0]+2.5,0,C[1]);LU.yaw=0;LU.tk.fy=0;S.nature.give(LU,{k:'stay',T:1e6,still:1});R.yaw=Math.PI/2;G.camSet(R.yaw)}")
    for _ in range(6): T(g,"AIR()"); go(g,1)
    r=e(CNT); ok('a warm still day: flies round the horse',r['a']>=6 and r['v'],r); m=0
    for _ in range(20): T(g,"AIR()"); go(g,.3); m=max(m,e(CNT)['s'])
    ok('and some sit down',m>0,m)
    r=e("()=>{const v=LU.pos.clone(),o=[];for(const f of B.L)if(f.sit&&f.h.o===LU)o.push(f.p.distanceTo(B.point(f,v)));return o}"); ok('where the horse is, not beside it',all(x<.02 for x in r),r)
    if PICS:
        hcam(g,'Head',[0,0,0],1.4,1.3,.15,40); I.append(grab(g)); p=e("()=>LU.pos.toArray()")
        for s,d in ((1,2.4),(-1,3.2)): look(g,[p[0],p[1]+1.25,p[2]-.1],[p[0]+s*d,p[1]+1.5,p[2]-.5],40); I.append(grab(g))
        T(g,"AIR();S.farm.drop(C[0]+1.5,C[1]-2)"); go(g,3); q=e("()=>{const d=S.farm.D[0];return [d.x,d.y,d.z]}"); look(g,[q[0],q[1]+.1,q[2]],[q[0]+.9,q[1]+.6,q[2]-.9],40); I.append(grab(g)); T(g,"S.farm.D.length=0")
    r=e("()=>{for(const f of B.L)if(f.h){f.sit=1;f.t=9;f.up=0;f.a=[.34,1.3,-.6];f.face=false}const n=B.shoo(LU);return [n,B.L.filter(f=>f.sit&&f.h?.o===LU).length]}"); ok('one flick and they are up',r[0]>3 and r[1]==0,r)
    r=e("()=>{const w=G.weather,o={};const n=()=>{B.deal(S.c.camera.position);return B.L.filter(f=>f.h).length};AIR();o.fair=n();LU.tk.fy=1;o.mask=n();o.face=B.L.filter(f=>f.h&&f.face).length;LU.tk.fy=0;w.rain=1;o.rain=n();w.rain=0;w.night=1;o.night=n();w.night=0;w.gale=1;o.gale=n();w.gale=0;LU.speed=4;o.trot=n();LU.speed=0;const g0=LU.g;LU.g={...g0,Z:'Zn'};B.deal(S.c.camera.position);o.zorse=n();LU.g={...g0,Z:'ZZ'};o.zebra=n();LU.g=g0;return o}")
    ok('none in rain, wind, dark or at a trot',r['rain']==r['night']==r['gale']==r['trot']==0,r); ok('a mask keeps them off the face',r['mask']<r['fair'] and r['face']==0,r); ok('stripes work, half of them half',r['zebra']<=1 and r['zebra']<r['zorse']<r['fair'],r)
    r=e("()=>{AIR();LU.pos.x+=40;const a=(B.deal(S.c.camera.position),B.L.filter(f=>f.h).length);S.farm.drop(R.pos.x+2,R.pos.z+1);B.deal(S.c.camera.position);const b=B.L.filter(f=>f.h).length;LU.pos.x-=40;S.farm.D.length=0;return [a,b]}"); ok('a heap has its own',r[0]==0 and r[1]>=2,r)
    r=e("()=>{const q=LU.pen,o=[];const p0=S.ranch.pen;LU.pen=7;S.ranch.pen=()=>7;LU.sour=0;LU.mk_=0;for(let i=0;i<4;i++)S.farm.D.push({x:LU.pos.x+i,y:LU.pos.y,z:LU.pos.z,k:0,s:1});B.mood(LU);o.push(LU.sour);for(let i=0;i<4;i++)S.farm.D.push({x:LU.pos.x+i,y:LU.pos.y,z:LU.pos.z+2,k:0,s:1});B.mood(LU);o.push(LU.sour,S.togs.mood(LU)?.[0]);S.farm.D.length=2;B.mood(LU);o.push(LU.sour);S.ranch.pen=p0;LU.pen=q;S.farm.D.length=0;return o}"); ok('too much muck in a pen spoils the mood, a shovel mends it',r[0]==0 and .25<r[1]<.4 and r[2]=='foul' and r[3]==0,r)
    if PICS and I: sheet('flies',I,2)
def out(g):
    e=g.evaluate; I=[]
    e("()=>{window.P=G.herd.find(h=>h!==LU&&!h.ridden&&(h.age??3)>=3&&h.g?.Z!=='ZZ');P.tame=true;P.wild=false;P.name='Pepper';P.age=6;P.bond=60;P.pen=0;P.act=null;P.flee=0;P.nerve=0;P.calmed=0;P.size=1;LU.bond=80;LU.act=null;S.rideout.K={}}")
    e("()=>{window.W2=G.wide(200,86);LU.pos.set(W2[0],0,W2[1]);P.pos.set(W2[0]+6,0,W2[1]-4)}"); w=e("()=>W2"); mounted(g,w[0],w[1],0); ok('in the saddle',e("()=>S.c.mode()")=='ride',e("()=>S.c.mode()"))
    e("()=>{P.pos.set(LU.pos.x+6,0,LU.pos.z-4);P.act=null;P.task=null}"); DIST="()=>P.pos.distanceTo(LU.pos)"
    def ridefor(s,m,sp):
        o=[]; stick(g,m,sp)
        for i in range(int(s/.5)):
            e("()=>{const h=S.c,y=Math.atan2(W2[0]-LU.pos.x,W2[1]-LU.pos.z);if(Math.hypot(W2[0]-LU.pos.x,W2[1]-LU.pos.z)>55)window.YY=y;G.camSet(window.YY??LU.yaw)}"); go(g,.5); o.append(e(DIST))
        return o
    a=ridefor(12,.6,False); r=e("()=>[P.act?.k,SAID.join(' ')]"); ok('the second one comes along without a rope',r[0]=='tag',r)
    b=ridefor(10,1,True); v=e("()=>[LU.speed,P.speed]"); ok('gallops when we gallop',v[0]>6 and v[1]>5 and max(b[-6:])<22,(v,b[-6:]))
    if PICS: cam(g,True,math.pi*.75,11,1.6,.8,42); I.append(grab(g))
    far=sum(b[-8:])/8; e("()=>{S.rideout.K[S.rideout.key(P,LU)]=.95}"); c=ridefor(10,1,True); near_=sum(c[-8:])/8; ok('those who know each other stay close',near_<far-1.5 and near_<5,(far,near_)); hit=min(c[-12:]); ok('but not inside one another',hit>1.0,hit)
    if PICS: cam(g,True,math.pi*.75,11,1.6,.8,42); I.append(grab(g))
    stick(g,None); go(g,9); r=e("()=>[LU.speed,P.speed,P.pos.distanceTo(LU.pos),P.act?.k,P.graze]"); ok('stops when we stop, and grazes',r[0]<.3 and r[1]<.3 and r[2]<5 and r[3]=='tag' and r[4]>.5,r)
    e("()=>{S.feelings.home=()=>null;S.c.getOff()}"); go(g,6); r=e("()=>[S.c.mode(),P.act?.k,P.pos.distanceTo(LU.pos)]"); ok('waits while she is on foot',r[0]=='walk' and r[1]=='tag' and r[2]<7,r)
    e("()=>{S.feelings.home=()=>({x:R.pos.x,z:R.pos.z})}"); go(g,4); ok('and is off duty at home',e("()=>P.act?.k")!='tag',e("()=>P.act?.k"))
    r=e("()=>{const Q=S.rideout,k=Q.key(P,LU);Q.K[k]=.3;const d=JSON.parse(JSON.stringify(Q.data()));Q.K={};Q.load(d);const a=Q.K[k];Q.load({x:1,'1_2':'no'});Q.load(null);P.act=null;const f=Q.fit(P,LU);P.pen=3;const g=Q.fit(P,LU);P.pen=0;S.nature.give(P,{k:'stay',T:99});const h=Q.fit(P,LU);P.act=null;return [a,f,g,h]}"); ok('saved; nobody leaves a pen or a place it was told to keep',r==[.3,True,False,False],r)
    if PICS: sheet('rideout',I,2)
def fn(g):
    start(g)
    for k,f in (('flies',flies),('out',out)):
        if k in WHAT: f(g)
    g.evaluate("()=>{S.c.toast=toast0}"); done()
if __name__=='__main__': run(fn,480,400)
