from play import *
import math,json,random
# a careful player's first day: everything the game says, with the minute it says it
def fn(g):
    ev=g.evaluate; ev("""()=>{window.G=__game;window.S=G.surv;window.LOG=[];window.T0=0;window.CK=0;
      const seen={};const watch=(id,kind)=>{const e=document.getElementById(id);let last='';new MutationObserver(()=>{const t=e.innerText.replace(/\\s+/g,' ').trim(),on=!e.hidden&&(id!=='toast'||e.classList.contains('on'));if(on&&t&&t!==last){last=t;LOG.push([+(CK/60).toFixed(1),kind,t])}if(!on)last=''}).observe(e,{childList:true,subtree:true,characterData:true,attributes:true})};
      watch('toast','toast');watch('card','CARD');watch('think','think');new MutationObserver(m=>m.forEach(q=>q.addedNodes.forEach(n=>LOG.push([+(CK/60).toFixed(1),'slip',n.textContent])))).observe(document.getElementById('gains'),{childList:true});
      const st=G.step;window.go=(n)=>{for(let i=0;i<n;i++){G.step(1/30);CK+=1/30}}}"""); g.click('#go'); g.wait_for_timeout(5000)
    def run_(s):
        while s>0: ev("n=>go(n)",30); g.wait_for_timeout(110); s-=1   # real clocks get a tenth of the time
    def walk(x,z,near=1.0,m=1.0,limit=240):
        t=0
        while t<limit:
            d=ev("([x,z,m])=>{const p=G.mode==='ride'?(G.friend()||G.herd.find(h=>h.first)).pos:G.rider.pos;const d=Math.hypot(x-p.x,z-p.z);G.camSet(Math.atan2(x-p.x,z-p.z));G.input.mode='touch';G.input.stick={id:1,x:0,y:0,dx:0,dy:-m};return d}",[x,z,m])
            if d<near: break
            run_(1) if d>9 else (ev("()=>go(6)"),g.wait_for_timeout(30)); t+=1 if d>9 else .2
        ev("()=>{G.input.stick=null}"); ev("()=>go(12)")
    def act(n=1,w=1.6):
        for _ in range(n): ev("()=>{G.input.tap.act=1}"); ev("()=>go(3)"); run_(w)
    J=lambda: json.dump(ev('()=>LOG'),open('/tmp/t/talk.json','w'))
    run_(16); C="S.cast."
    walk(*ev(C+"axeAt"),1.5); act(1,3); run_(6)
    p=ev("()=>[S.cast.palm.x,S.cast.palm.z]"); walk(*p,1.5); act(2,2); walk(*ev(C+"ropeXZ"),1.3); act(1,2); run_(5)
    walk(*ev(C+"bookAt"),1.3); act(1,2); run_(12)
    walk(*ev(C+"hatAt"),1.6); act(1,2); run_(8)
    b=ev("()=>{const b=S.cast.boxes.find(b=>b.id==='cloth');return [b.x,b.z]}"); walk(*b,1.6); act(4,1.4)
    for l in ev("()=>S.crack.loot.map(l=>[l.x,l.z])"): walk(*l,1.0); act(1,1.4)
    run_(10)
    h=ev("()=>{const h=G.herd.find(h=>h.first);return [h.pos.x,h.pos.z]}"); walk(h[0],h[1],12); 
    for _ in range(12):
        h=ev("()=>{const h=G.herd.find(h=>h.first);return [h.pos.x,h.pos.z]}"); walk(h[0],h[1],2.2,.6,20)
        if 'hand' in ev("()=>document.getElementById('bAct').textContent"): break
    act(1,3); ev("()=>{G.input.tap.mount=1}"); run_(4)
    for _ in range(300):
        q=ev("()=>{const c=S.c.combo();if(!c||c.type!=='break')return null;G.input.stick={id:1,x:0,y:0,dx:c.bal>0?-1:1,dy:0};go(3);return c.bal}")
        if q is None: break
        g.wait_for_timeout(15)
    ev("()=>{G.input.stick=null}"); g.wait_for_timeout(1500); run_(3); ev("()=>{const n=document.getElementById('naming');if(!n.hidden)document.getElementById('nmOk').click()}"); print('tamed',ev("()=>!!G.friend()"),ev("()=>G.mode")); run_(8)
    ev("()=>{if(G.friend()&&G.mode!=='ride'){G.rider.pos.set(G.friend().pos.x+1,0,G.friend().pos.z);G.input.tap.mount=1}}"); run_(4)
    # wander inland and wait for the weather
    for x,z in [(300,60),(200,60),(150,30),(60,150),(-40,130),(-100,90),(-150,30),(-170,-8)]:
        walk(x,z,5,1.0,120); run_(6); J()
        if ev("()=>S.rest"): break
    while ev("()=>G.weather.tod<.72") and ev("()=>CK<2400"): run_(20)
    J()
    print('minutes',ev("()=>CK/60"),'tod',ev("()=>G.weather.tod")); L=ev("()=>LOG"); json.dump(L,open('/tmp/t/talk.json','w'))
    for a in L: print(*a)
if __name__=='__main__': run(fn,w=725,h=331)
