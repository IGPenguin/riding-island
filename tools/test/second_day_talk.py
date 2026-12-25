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
    J=lambda: json.dump(ev('()=>LOG'),open(OUT+'/talk2.json','w'))
    for _ in range(40): # she has to be on her feet first: getting up sets the clock to the first morning
        if ev("()=>!S.rest&&S.busy<1&&!!S.cast.up"): break
        run_(1)
    run_(4)
    # the first day is over: she has everything near, the first horse is hers, and it is late
    ev('''()=>{S.cast.up=1;for(const k of ['axe','journal','lasso','hat','cloth','pot'])S.done['got_'+k]=true;S.items.axe=1;S.items.lasso=1;S.items.cloth=4;S.cast.look();const h=G.herd.find(h=>h.first);h.greet=0;h.wild=false;h.tame=true;h.name='Luna';h.tack();S.c.setFriend&&S.c.setFriend(h);S.flags.ate=1;S.flags.calm=1;S.seen.s_cave=1;
      for(const i of ['loot','hello','climb','cave','eat','chop','fire','cook','fur','bed'])S.diary.did['0:'+i]=1;G.weather.tod=.80;{const q=S.c.sights.cave.at(.4,2.0);G.rider.pos.set(q[0],0,q[1])}h.pos.set(-272,0,-16)}'''); run_(4)
    print('label',ev("()=>document.getElementById('bAct').textContent")); act(1,2); g.wait_for_timeout(9000); run_(10); J()
    print('day',ev("()=>[S.diary.page.n,S.diary.ch,G.weather.tod,G.mode]"))
    ev("()=>{const f=G.herd.find(h=>h.tame);if(f&&G.mode!=='ride'){G.rider.pos.set(f.pos.x+1,0,f.pos.z);G.input.tap.mount=1}}"); run_(5); print(ev("()=>G.mode"))
    def ring(a0,a1,n): return [(lambda a:tuple(ev("a=>{const r=G.land.shoreR(a)-9;return [Math.cos(a)*r,Math.sin(a)*r]}",a)))(a0+(a1-a0)*i/n) for i in range(n+1)]
    P=[(-179,142),(0,226),(123,333),(282,282),(445,202)]+ring(.45,1.9,9)+[(123,333),(275,137),(352,-152),(170,-283),(36,-333),(-125,-272),(-238,-169),(-270,-197)]
    for x,z in P:
        walk(x,z,8,1.0,60); run_(2); J()
        if ev("()=>S.rest"): break
    print('minutes',ev("()=>CK/60"),'tod',ev("()=>G.weather.tod")); J()
    for q in ev('()=>LOG'): print(*q)
if __name__=='__main__': run(fn,w=725,h=331)
