"""Hunting flamingos: arrows at standing and flying ones, what the aim shows, wading in to take meat and feathers, the axe. flamingo_*.jpg"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from strips import *
bad=[]
def ok(n,v,more=''): print('  ok ' if v else '  NOT',n,more); v or bad.append(n)
def fn(g):
    ev=g.evaluate; setup(g,.42); ev("async()=>{window.LG=(await import('./src/island.js')).LAGOON}"); ev("()=>{S.save=()=>{};S.diary.page.n=6;window.F=S.c.wild.flams;Object.assign(S.items,{bow:1,arrows:60,axe:1,meat:0,feathers:0});S.tool='bow';G.input.mode='touch';window.PUT=(f,d)=>{const p=f.fly?f.v3.p:f.p,L=Math.atan2(p.z-LG.z,p.x-LG.x);R.pos.set(p.x+Math.cos(L)*d,0,p.z+Math.sin(L)*d);R.yaw=Math.atan2(p.x-R.pos.x,p.z-R.pos.z);R.speed=0;G.camSet(R.yaw)};R.pos.set(F[4].p.x+30,0,F[4].p.z+8)}"); go(g,1)
    def shoot(h):
        ev("()=>{S.arrows.slice().forEach(a=>{a.stuck=.001});G.input.lasso=true}"); go(g,1.1); ev("()=>{G.input.lasso=false}"); go(g,.04,None,1/60)
        r=ev("h=>{const a=S.arrows.find(a=>a.t<.2);if(!a)return 'no arrow';const q=B.fly?B.v3.p:B.p,p=a.m.position,V=p.constructor,sp=Math.max(26,a.v.length()),lead=B.fly?Math.hypot(q.x-p.x,q.z-p.z)/sp:0,d=new V(q.x+(B.fly?B.v3.v.x*lead:0)-p.x,q.y+(B.fly?B.v3.v.y*lead:h*B.s)-p.y,q.z+(B.fly?B.v3.v.z*lead:0)-p.z),tt=Math.hypot(d.x,d.z)/sp;d.y+=.5*7*tt*tt;a.v.copy(d.normalize().multiplyScalar(sp));return 'ok'}",h); go(g,.9); return r
    for name,h in (('body',.92),('neck',1.25),('legs',.45)):
        n=0
        for i in range(3): ev("i=>{const f=window.B=F.find(q=>!q.dead&&!q.fly)||F.find(q=>!q.dead);if(!f)return;if(f.fly)f.fly=0;f.off=0;PUT(f,11)}",i); r=shoot(h); n+=ev("()=>!!B.dead"); ev("()=>{if(!B.dead)return;window.LAST=B}")
        print(name,n,'of 3',r,'depth',ev('()=>+S.c.depth().toFixed(2)'))
        if name=='body': ok('arrows bring them down',n==3)
        ev("()=>{for(const f of F)if(f!==window.LAST){f.dead=0;f.looted=false;f.fly=0;f.rv=null;f.off=0}}")
    ev("()=>{const f=window.B=F.find(q=>!q.dead&&!q.fly);PUT(f,14);f.off=.01}"); go(g,1.2); fl=ev("()=>B.fly"); r=shoot(0); print('flying',fl,r,ev("()=>!!B.dead"))
    p=ev("()=>window.LAST&&[LAST.p.x,LAST.p.y,LAST.p.z,LAST.dead,LAST.looted]"); print(p)
    if not p: print('problems',bad+['nothing died']); return
    close(g,'flamingo_dead',(p[0],p[1]+.2,p[2]),(p[0]+2.2,p[1]+1.5,p[2]+1.4),44)
    T(g,"S.tool=null;S.aiming=false;S.busy=0;PUT(LAST,1.2)"); go(g,.6); L=[]
    for _ in range(7):
        l=ev("()=>S.action()?.label"); L.append(l); ev("()=>S.action()?.run()"); go(g,.8)
        if l=='Take the meat' or l and 'flamingo' in l.lower(): break
    n=ev("()=>[S.items.meat,S.items.feathers,!!LAST.looted]"); ok('meat and feathers',n[0]>=2 and n[1]>=3 and n[2],[L,n]); 
    ev("()=>{for(const f of F){f.dead=0;f.looted=false;f.fly=0;f.rv=null;f.off=0}window.B=F[2];S.tool='axe';S.busy=0;PUT(B,1.3)}"); go(g,.2); ev("()=>PUT(B,1.3)"); print('axe:',ev("()=>S.action()?.label")); print('problems',bad)
run(fn,725,331,True)
