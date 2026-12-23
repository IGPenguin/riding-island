from play import *
exec(open('out/a2.py').read().split("def s(g)")[0].split("import sys")[1])
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g); K=g.keyboard; T=lambda: ev("()=>document.getElementById('think').textContent+' / '+document.getElementById('toast').textContent"); goal=lambda: ev("document.getElementById('goal').innerText.replace(/\\n/g,' | ')")
    ev("""()=>{const G=__game,s=G.surv,D=s.diary;D.ch=6;D.page.ch=6;D.page.n=9;Object.assign(s.items,{lasso:1,axe:1,wood:10,torch:1,cloth:1});s.done.got_cloth=1;for(const h of G.herd)if(h!==LU&&h.tame)h.tame=false;s.dirty=true}""")
    sim(g,1); print('ch6 goal:',goal()); top=ev("__game.surv.story.top"); print('top',top)
    print('build elsewhere:',end=' '); ev("()=>{const s=__game.surv;s.craft({id:'pyre',need:{wood:8},build:1})}"); sim(g,.2); print(T())
    put(g,top['x']+6,top['z'],-1.57,False); ev("()=>__game.camSet(-1.57)"); sim(g,.4)
    for i in range(14):
        ev("()=>{const s=__game.surv;s.craft({id:'pyre',need:{wood:8},build:1})}"); 
        if ev("!!__game.surv.story.pyre"): break
        ev("i=>{const r=__game.rider;r.yaw+=.9;r.pos.x+=(i%2?2:-2)}",i); sim(g,.1)
    print('pyre',ev("!!__game.surv.story.pyre"),T()); sim(g,1); shot(g,'g0')
    ev("()=>{const G=__game,s=G.surv;s.meals.push({name:'Grilled fish',food:.5,kinds:1});G.animals.goats[0].friend=true;const D=s.diary;D.did['6:safe']=1}"); sim(g,1); print('left',ev("__game.surv.diary.left().map(e=>e.k)"),goal())
    # night passes
    ev("()=>{const s=__game.surv,W=__game.weather;W.tod=.29;s.diary.sleep();s.diary.card();s.save()}"); print('chapter',ev("__game.surv.diary.ch"),ev("document.getElementById('fTitle').textContent"),ev("document.getElementById('fNote').textContent")); sim(g,20); print('mood',round(ev("__game.volcano.mood"),2),ev("__game.volcano.word()")); shot(g,'g1')
    P=ev("[__game.surv.story.pyre.x,__game.surv.story.pyre.z]"); put(g,P[0]+3.4,P[1]+.8,-1.57,False); ev("()=>{__game.weather.tod=.70;__game.camSet(-1.57)}"); sim(g,.5); print('too early:',ev("__game.surv.action()?.label")); K.press('KeyE'); sim(g,.3); print(T())
    ev("()=>{__game.weather.tod=.80}"); 
    for i in range(80):
        sim(g,.5)
        if ev("__game.volcano.blow")>0: break
    print('erupts at tod',round(ev("__game.weather.tod"),3),T(),'| goal',goal()); sim(g,6); shot(g,'g2')
    put(g,P[0]+3.0,P[1],-1.57,False); sim(g,.3); print(ev("__game.surv.action()?.label")); K.press('KeyE'); sim(g,2); print('signal',ev("__game.surv.flags.signal")); cam(g,P[0]+11,ev("__game.surv.story.pyre.G.position.y")+3,P[1]+8,P[0],ev("__game.surv.story.pyre.G.position.y")+2.4,P[1],60); shot(g,'g3'); sim(g,13); g.wait_for_timeout(500); shot(g,'g4'); print('card',ev("document.getElementById('card').innerText")); sim(g,14); print('saw',ev("__game.surv.flags.saw"),goal()); g.wait_for_timeout(3200); print(T())
    sim(g,30); print('after: mood',round(ev("__game.volcano.mood"),2),'blow',ev("__game.volcano.blow"))
    ev("()=>{const s=__game.surv,W=__game.weather;W.tod=.29;s.diary.sleep();s.diary.card()}"); print('chapter',ev("__game.surv.diary.ch"),ev("document.getElementById('fNote').textContent"));
    ev("()=>{document.getElementById('card').hidden=true;__game.surv.save()}"); sim(g,1); b=ev("[__game.surv.story.boat.position.x,__game.surv.story.boat.position.z]"); put(g,b[0]-7,b[1]-4,1.2,False); ev("()=>__game.camSet(1.0)"); sim(g,3); print('goal',goal()); shot(g,'g5'); put(g,b[0]-2.4,b[1],1.57,False); sim(g,.4); print(ev("__game.surv.action()?.label")); K.press('KeyE'); sim(g,.3); shot(g,'g6')
    (g.click('#pageOk') if ev("!document.getElementById('page').hidden") else None); sim(g,.3); g.click('#chStay'); g.wait_for_timeout(2600); sim(g,.2); shot(g,'g7'); print('end card:',ev("document.getElementById('end').innerText.replace(/\\n+/g,' / ')")); g.click('#endGo'); g.wait_for_timeout(4200); sim(g,1); print('after end: ch',ev("__game.surv.diary.ch"),'day',ev("__game.surv.diary.page.n"),'busy',ev("__game.surv.busy"),T(),'goal',goal(),'frozen',ev("__game.input.frozen")); shot(g,'g8')
run(s,844,390,True)
