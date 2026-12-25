# games that had reached the old ending (she stayed, or sailed and came back) go on into the last chapter; a round pen and what a horse learned in it survive a reload
from play import *
import json,sys
KEY='riding-island.save'
def make(end):
    def f(g):
        ev=g.evaluate; tour(g,.4); ride(g); ev("""e=>{const G=window.G=__game,S=window.S=G.surv;Object.assign(S.items,{boards:40,axe:1});for(let i=0;i<9000;i++){const a=(i*2.39996)%6.283,r=110+((i*7.13)%180);G.rider.pos.set(Math.cos(a)*r,0,Math.sin(a)*r);G.rider.yaw=(i%8)*.785;const L=S.ring.layout();if(!L.why){S.ring.add(L.b,[4]);break}}LU.ls={f:3,d:2,j:2,r:1};const D=S.diary;D.ch=9;D.pages=[{n:1,ch:0,log:{},done:[]},{n:12,ch:8,log:{},done:['8:boat']},{n:13,ch:9,log:{},done:[]},{n:14,ch:9,log:{},done:[]}];D.at=3;S.end=e;S.save()}""",end); sim(g,.2); out[0]=ev("()=>{const s=JSON.parse(localStorage.getItem('%s'));s.end='%s';return JSON.stringify(s)}"%(KEY,end)); print('saved',ev("()=>JSON.stringify([S.ring.data(),S.ranch.data().seg.length])"))
    return f
def look(g):
    ev=g.evaluate; ev("()=>{window.G=__game;window.S=G.surv;G.begin()}"); g.wait_for_timeout(400); sim(g,1)
    print(ev("()=>JSON.stringify({end:S.end,ch:S.diary.ch,pages:S.diary.pages.map(p=>p.ch),post:S.flags.post,letter:S.flags.letter,left:S.diary.left().map(e=>e.k),ring:S.ring.data(),segs:S.ranch.segs.length,pens:S.ranch.pens.length,ls:G.herd.filter(h=>h.ls).map(h=>[h.name,h.ls]),goal:document.getElementById('goal').innerText,kept:S.kept.end})"))
out=[None]
for e in ('stay','sail'): run(make(e)); run(look,storage={KEY:out[0]})
