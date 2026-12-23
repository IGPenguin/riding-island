from play import *
# goats in the garden, the herd book, foal characters
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); sim(g,1); ev("()=>{window.G=__game;window.S=G.surv;window.H=S.hunt;S.hunt.next=99;for(const h of G.herd.slice(0,4)){if(!h.tame){h.wild=false;h.tame=true;h.name='N'+h.id;h.tack();G.scene.add(h.reins)}}LU.bond=60}")
    n=0
    print(ev("""()=>{const F=S.farm,g=S.ranch.goats()[0];let n=0,m=0;for(let i=0;i<200;i++){F.P.length=0;for(let j=0;j<5;j++)F.P.push({x:g.pos.x+3+j,y:5,z:g.pos.z,k:'carrot',g:.8,m:0,h:2,s:0});F.nibble();n+=F.ate}S.farm.ate=0;S.ranch.pen=()=>1;F.nibble();m=F.ate;delete S.ranch.pen;return [n/200,'fenced',m,S.ranch.goats().length]}"""))
    ev("()=>{S.farm.ate=1;S.farm.nibbled()}"); g.wait_for_timeout(3600); sim(g,.2); print(ev("()=>document.getElementById('think')?.innerText"))
    ev("()=>{S.panel||S.diary.open?.()}"); print(ev("()=>[...S.c.herd()].map(h=>[h.id,h.tr])")); print(ev("()=>Object.getOwnPropertyNames(Object.getPrototypeOf(S.diary))"))
run(fn)
