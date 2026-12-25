from play import *
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g); tc=lambda: ev("()=>{document.body.dataset.input='touch';__game.input.mode='touch'}")
    ev("""()=>{const s=__game.surv;Object.assign(s.items,{lasso:1,axe:1,bow:1,rod:1,torch:1,coconut:3,stone:4,wood:14,boards:30,flower:3});s.tool='stone';s.dirty=true;for(const k of ['high','dune','meadow','jungle','marsh','oasis','s_arch','s_falls','s_cave'])s.seen[k]=1}"""); tc()
    p=ev("(()=>{const l=[...__game.surv.toss.pebbles.l].sort((a,b)=>Math.hypot(a.x-275,a.z-60)-Math.hypot(b.x-275,b.z-60));return [l[1].x,l[1].z]})()"); put(g,p[0]+.7,p[1],-1.2,False); ev("()=>{LU.pos.set(__game.rider.pos.x-9,0,__game.rider.pos.z)}"); sim(g,.6); tc(); sim(g,.4); shot(g,NM+'0')
    ev("()=>{__game.surv.deeds.hit('whale')}"); sim(g,1.5); g.wait_for_timeout(400); shot(g,NM+'1'); ev("()=>{document.getElementById('card').hidden=true}")
    ev("()=>{LU.pos.set(__game.rider.pos.x+1.4,0,__game.rider.pos.z)}"); g.keyboard.press('KeyG'); sim(g,2); tc(); sim(g,.4); ev("()=>__game.surv.c.toast('You are getting hungry. Coconuts or roast meat will help.')"); sim(g,.2); g.wait_for_timeout(300); shot(g,NM+'2')
    g.keyboard.press('KeyG'); sim(g,2.2); ev("()=>{__game.surv.ranch.start('pen')}"); sim(g,.4); tc(); sim(g,.4); shot(g,NM+'3'); ev("()=>__game.surv.ranch.stop?.()"); ev("()=>{__game.surv.menu();const m=document.querySelector('#menu .sheet');m.scrollTop=250}"); sim(g,.2); shot(g,NM+'4')
for NM,w,h in (('pp',393,671),('pl',725,331)): run(s,w,h,True,scale=2)
