"""Her own dog and the pirates: it growls before anybody has seen anybody, then helps in the fight. Pictures of both."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from strips import *
def fn(g):
    setup(g); J=lambda js: T(g,js); ev=g.evaluate; BAD=[]
    def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
    J("document.body.classList.remove('photo');const w=G.wide(200,86);window.W=w;window.said=[];const t=S.c.toast;S.c.toast=(a,...q)=>{said.push(a);return t(a,...q)};const Z=window.Z=S.dogs;R.pos.set(w[0],G.land.height(...w),w[1]);LU.pos.set(w[0]+50,0,w[1]);window.D=Z.add({sex:'m',g:{c:'sand',w:.4,s:0,b:0,m:.5,p:0,e:1},x:w[0]+1.5,z:w[1]+1,name:'Rufus',tame:1,trust:3});D.tame=1;D.fed=1;D.age=4;Z.order(D,'follow');const P=S.pirates;P.spawnNow(0);const r=P.raid;window.C=r.crew;C.forEach((p,i)=>{p.onBoat=false;p.pos.set(w[0]+26+i*2,G.land.height(w[0]+26+i*2,w[1]+3*i),w[1]+3*i);p.alerted=false});r.phase='ashore_test'")
    I=[]
    for i in range(5):
        go(g,.6); p=ev("()=>[D.pos.x,D.pos.y,D.pos.z]"); 
        if i in(1,2,3): look(g,[p[0],p[1]+.4,p[2]],[p[0]+1.6,p[1]+1.0,p[2]-1.8],45); I.append(grab(g))
    ok('it growls first',any('growls' in x for x in ev("()=>said")),ev("()=>[said,C.map(p=>p.alerted)]"))
    J("said.length=0;C.slice(1).forEach(p=>p.pos.x+=300);const p=C[0];p.pos.set(W[0]+8,G.land.height(W[0]+8,W[1]),W[1]);p.alerted=true;window.HP=p.hp")
    for i in range(24):
        go(g,.25); p=ev("()=>[C[0].pos.x,C[0].pos.y,C[0].pos.z,D.pos.distanceTo(C[0].pos),C[0].hp,C[0].state]")
        if p[3]<3 and len(I)<9: look(g,[p[0],p[1]+.7,p[2]],[p[0]+2.6,p[1]+1.6,p[2]-3.2],45); I.append(grab(g))
    ok('and bites',p[4]<ev("()=>HP") or p[5]!='alive',p[3:]); ok('no errors in the way',ev("()=>D.st")!='' ,ev("()=>[D.st,said]")); sheet('raid_dogs',I,3,520); print('problems',BAD)
if __name__=='__main__': run(fn,844,480,False)
