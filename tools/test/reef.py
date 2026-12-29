"""Diving, from the beach to the last pearl: the mast is seen, she swims out, dives, takes five pearls and the bell, rides the turtle, runs out of breath and comes up by herself."""
from play import *
import math
def fn(g):
    ev=g.evaluate; tour(g,.42); ev("()=>{window.G=__game;window.S=G.surv;window.R=G.reef;window.L=[];const o=G.ui.m.toast;R.c.toast=(m,t)=>{L.push(m);o(m,t)}}"); print('built in',round(ev("()=>R.took")),'ms')
    ev("()=>{S.done.got_hat=1;const a=.44,r=G.land.shoreR(a)-9;G.rider.pos.set(Math.cos(a)*r,0,Math.sin(a)*r);G.rider.yaw=Math.PI/2-a;G.camSet(Math.PI/2-a)}"); sim(g,2)
    ev("()=>{window.go=(x,z,y)=>{const w=R.w.group.position,p=R.on?R.p:G.rider.pos,X=x+w.x,Z=z+w.z,a=Math.atan2(X-p.x,Z-p.z);if(R.on){R.cy=a;R.cp=Math.atan2(p.y-y,Math.hypot(X-p.x,Z-p.z))+.10}else G.camSet(a);G.input.stick={id:1,x:0,y:0,dx:0,dy:-.95};return Math.hypot(X-p.x,Z-p.z,R.on?p.y-y:0)}}")
    n=0
    while ev("()=>go(-6,0,0)")>3 and n<120: sim(g,.5); n+=1
    print('swam out in',n*.5,'s'); print('button:',ev("()=>[G.reef.action()?.label,document.getElementById('bAct').textContent.trim()]"))
    def dive():
        for _ in range(40):
            if ev("()=>{const a=R.action();if(a&&a.label==='Dive'){a.run();return 1}return R.on?1:0}"): return
            ev("()=>go(0,0,0)"); sim(g,.3)
    dive(); up=0
    for i in range(5):
        c=ev("i=>{const c=R.w.clams[i];return [c.x,c.z,c.y]}",i); k=0
        while not ev("i=>R.w.clams[i].got",i) and k<500:
            k+=1
            if not ev("()=>R.on"): up+=1; dive()
            d=ev("([x,z,y])=>go(x,z,y+.6)",c)
            if d<1.3: ev("()=>{G.input.stick=null}")
            sim(g,.15); ev("()=>{const a=R.action();if(a&&a.label==='Take the pearl')a.run()}")
        print('pearl',i+1,'after',round(k*.15),'s, breath',round(ev("()=>R.air"),2))
    b=ev("()=>{const b=R.w.bellAt;return [b.x,b.z,b.y]}"); k=0
    while not ev("()=>R.f.b") and k<500:
        k+=1
        if not ev("()=>R.on"): up+=1; dive()
        if ev("([x,z,y])=>go(x,z,y)",b)<1.2: ev("()=>{G.input.stick=null}")
        sim(g,.15); ev("()=>{const a=R.action();if(a&&a.label==='Take the bell')a.run()}")
    print('bell after',round(k*.15),'s, came up',up,'times'); k=0
    while not ev("()=>!!R.tow") and k<400:
        k+=1
        if not ev("()=>R.on"): dive()
        ev("()=>{const t=R.w.turtle.position;go(t.x,t.z,t.y+.4)}"); sim(g,.15); ev("()=>{const a=R.action();if(a&&a.label==='Hold on')a.run()}")
    print('turtle after',round(k*.15),'s'); sim(g,4); shot(g,'reef0'); ev("()=>{G.input.stick=null}"); k=0
    while ev("()=>R.on") and k<260: sim(g,.5); k+=1
    print('came up by herself after',k*.5,'s; breath',ev("()=>R.air")); sim(g,1); shot(g,'reef1'); print(ev("()=>JSON.stringify([S.flags.reef,S.items.bell,G.rider.hat.visible,document.body.className])"))
    for m in ev("()=>L"): print('  ',m)
    ok('five pearls, the bell, the turtle, and air again',ev("()=>[R.f.p,!!R.f.b,!!R.f.t,R.on]")==[31,True,True,False],ev("()=>R.f"))
    s=ev("()=>{S.save();return JSON.stringify(Object.keys(localStorage))}"); print(s[:200])
if __name__=='__main__': run(fn,844,390); done()
