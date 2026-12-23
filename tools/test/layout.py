from play import *
exec(open('layout_base.py').read().split("def s(g)")[0].split("import *")[1])
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g); tc=lambda: ev("()=>{document.body.dataset.input='touch';__game.input.mode='touch'}")
    ev("""()=>{const s=__game.surv;Object.assign(s.items,{lasso:1,axe:1,bow:1,rod:1,arrows:9});s.tool='bow';s.dirty=true;s.diary.ch=2;s.diary.page.ch=2;for(const k of ['high','dune','meadow','jungle','marsh','oasis','volcano','camp','s_arch','s_falls','s_cave','s_home','s_stones'])s.seen[k]=1}"""); put(g,120,108,-2.0,True); sim(g,.4); g.keyboard.press('KeyG'); sim(g,3); g.keyboard.down('KeyW'); g.keyboard.down('ShiftLeft'); ev("()=>__game.camSet(-2)"); sim(g,3); tc(); shot(g,NM+'0'); g.keyboard.up('KeyW'); g.keyboard.up('ShiftLeft')
    ev("()=>{__game.surv.toggleDiary()}"); sim(g,.2); shot(g,NM+'1'); ev("()=>{__game.surv.closePanel();__game.surv.toggle(true)}"); sim(g,.2); shot(g,NM+'2')
for NM,w,h in (('qp',393,671),('ql',725,331)): run(s,w,h,True,scale=2)
