# the first minutes exactly as a new player gets them: python3 fresh.py 390x844 TAG
from ph import *
import sys
def go(g):
    ev=g.evaluate; w,h=map(int,SZ.split('x')); k=SIZES[SZ]; inset(g,k); frame(g,k); g.wait_for_timeout(300); ev("()=>{window.G=__game;window.S=G.surv;window.$=id=>document.getElementById(id);G.weather.auto=false;G.render()}")
    def sh(n):
        ev("()=>{G.step(.016);G.render()}"); g.wait_for_timeout(350); g.screenshot(path=f'{TAG}_{n}_{SZ}.jpg',type='jpeg',quality=88); a=ev(AUDIT); a and print(n,' | '.join(a[:12]))
    sh('f0'); ev("()=>$('go').click()"); g.wait_for_timeout(2600); sim(g,1); sh('f1')
    for i in range(12):
        sim(g,2); g.wait_for_timeout(700)
        if ev("()=>!S.rest&&S.busy<1"): break
    g.wait_for_timeout(500); sim(g,.5); sh('f2'); g.wait_for_timeout(4200); ev("()=>{G.input.keys.add('KeyW')}"); sim(g,3); ev("()=>G.input.keys.clear()"); sh('f3')
    ev("()=>{S.done.got_journal=1;S.items.axe=1;S.items.lasso=1;S.items.banana=1;S.cast.look?.()}"); sim(g,3); g.wait_for_timeout(600); sim(g,.3); sh('f4'); print(ev("()=>document.body.className+' '+$('goal').textContent"))
    ev("()=>S.toggleDiary()"); g.wait_for_timeout(400)
    for q in ['Do','Day','Map','Herd','Finds','Deeds']: ev("k=>S.diary.tab(k)",q); g.wait_for_timeout(1500 if q=='Map' else 250); sh('e'+q)
    ev("()=>S.closePanel()"); g.wait_for_timeout(300); ev("()=>{G.weather.tod=.98;G.weather.bake()}"); sim(g,.3); sh('n')
SZ=sys.argv[1]; TAG=sys.argv[2]; w,h=map(int,SZ.split('x'))
run(go,w=w,h=h)
