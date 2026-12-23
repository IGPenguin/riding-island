from play import *
def s(g):
    ev=g.evaluate; K=g.keyboard; T=lambda: ev("()=>document.getElementById('think').textContent+' / '+document.getElementById('toast').textContent"); goal=lambda: ev("document.getElementById('goal').innerText.replace(/\\n/g,' | ')+' [hidden:'+(document.getElementById('goal').hidden||getComputedStyle(document.getElementById('goal')).opacity)+']'")
    for k in (WHICH,):
        tour(g,.42); ride(g); ev("()=>{__game.herd[0]&&0}")
        ev("""()=>{const G=__game,s=G.surv,D=s.diary;D.ch=8;D.page.ch=8;D.page.n=11;s.flags.signal=1;s.flags.saw=1;Object.assign(s.items,{lasso:1,axe:1,wood:10,torch:1});s.dirty=true;for(const k of ['home','arch','falls'])s.lore.read[k]=1}""")
        sim(g,2); b=ev("[__game.surv.story.boat.position.x,__game.surv.story.boat.position.z]"); put(g,b[0]-2.4,b[1],1.57,False); sim(g,.5); print(k,'goal',goal(),'|',ev("__game.surv.action()?.label")); K.press('KeyE'); sim(g,.4)
        print(' page:',ev("!document.getElementById('page').hidden"),ev("document.getElementById('page').innerText.replace(/\\n+/g,' / ')")[:900]); g.wait_for_timeout(500); shot(g,'e1'+k); g.click('#pageOk'); sim(g,.3); print(' choice:',ev("!document.getElementById('choice').hidden"),ev("document.getElementById('choice').innerText.replace(/\\n+/g,' / ')")); shot(g,'e2'+k)
        # not yet, then ask again: no second page
        g.click('#chWait'); sim(g,.3); print(' wait -> frozen',ev("__game.input.frozen"),'panel',ev("__game.surv.panel")); K.press('KeyE'); sim(g,.3); print(' again -> page',ev("!document.getElementById('page').hidden"),'choice',ev("!document.getElementById('choice').hidden"))
        g.click('#ch'+k); g.wait_for_timeout(2600); sim(g,.2); shot(g,'e3'+k); print(' end card:',ev("document.getElementById('end').innerText.replace(/\\n+/g,' / ')")); g.click('#endGo'); g.wait_for_timeout(4600); sim(g,1); print(' after end: ch',ev("__game.surv.diary.ch"),'day',ev("__game.surv.diary.page.n"),'busy',ev("__game.surv.busy"),T(),'goal',goal(),'frozen',ev("__game.input.frozen")); shot(g,'e4'+k)
        ev("()=>{__game.surv.toggleDiary();document.getElementById('dtDo').click()}"); sim(g,.2); shot(g,'e5'+k); print(' todo:',ev("document.getElementById('diary').innerText.replace(/\\n+/g,' / ')")[:500])
        # save survives a reload after the end
        ev("()=>{__game.surv.closePanel();__game.surv.save()}"); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=150000); print(' reload: go=',g.inner_text('#go')); ev("()=>__game.begin()"); sim(g,2); print(' ch',ev("__game.surv.diary.ch"),'ship',ev("__game.surv.story.S?.visible"),'pages',ev("Object.keys(__game.surv.lore.read)"),goal())
for WHICH in ('Stay','Sail'): run(s,844,390,True)
