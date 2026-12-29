# the salt rock: picked up without being asked to put it down, then placed the way fences are built
from play import *
def s(g):
    ev=g.evaluate; tour(g,.42)
    ev("()=>{const G=__game,S=G.surv,H=G.herd[0];H.wild=false;H.tame=true;H.name='Isla';S.items.salt=1;S.dirty=true;const p=G.rider.pos;H.pos.set(p.x+5,0,p.z+4);H.act=null}"); sim(g,2)
    lab=lambda: ev("()=>document.getElementById('bAct').innerText.replace(/\\s+/g,' ').trim()"); print('near a horse, button says:',lab()); assert 'salt' not in lab().lower()
    ev("()=>{const S=__game.surv;S.pickd='salt';S.tabNow='Bag';S.toggle(true)}"); g.wait_for_timeout(300); shot(g,'salt_bag'); ev("()=>[...document.querySelectorAll('#dAct .do')].find(b=>b.textContent==='Put it down').click()"); sim(g,.5); print('mode',ev("()=>__game.surv.ranch.mode"),'button',lab()); shot(g,'salt_ghost')
    ev("()=>{__game.input.tap.act=1}"); sim(g,2.5); print('placed',ev("()=>__game.surv.builds.filter(b=>b.id==='salt').length"),'left in bag',ev("()=>__game.surv.items.salt||0"),'mode',ev("()=>__game.surv.ranch.mode"),'ghost',ev("()=>__game.surv.salt.ghost.visible")); shot(g,'salt_down'); sim(g,14); print('a horse comes:',ev("()=>__game.herd.some(H=>H.act?.salt)")); shot(g,'salt_lick')
    ok('it stands where she put it',ev("()=>__game.surv.builds.filter(b=>b.id==='salt').length")==1); ev("()=>{const S=__game.surv;S.items.salt=1;S.ranch.start('salt')}"); sim(g,.3); ev("()=>document.getElementById('bBuilt').click()"); sim(g,.3); print('Done cancels:',ev("()=>[__game.surv.ranch.mode,__game.surv.items.salt,__game.surv.salt.ghost.visible]"))
    done()
run(s,725,331,True)
