from play import *
import sys
def fn(g):
    ev=g.evaluate; tour(g,.4); ride(g); ev("()=>{window.G=__game;window.S=G.surv;S.c.setFriend&&S.c.setFriend(LU);S.diary.ch=2;S.diary.did['0:loot']=1;S.done.got_stores=false;S.done.got_bow=false;S.done.got_compass=true;S.cast.look();document.body.classList.remove('nobook')}"); put(g,226,226,2.2); sim(g,.5)
    T='p' if len(sys.argv)>1 else 'l'
    ev("()=>{G.input.mode='touch';S.items.torch=1;S.add('wood',3);S.deeds.hit('skip');S.diary.did['2:tent']=1}"); sim(g,3); g.wait_for_timeout(2500); sim(g,3); shot(g,f'ly{T}0')
    ev("()=>{G.rider.pos.set(LU.pos.x+1,0,LU.pos.z);G.input.tap.mount=1}"); sim(g,4); ev("()=>{G.input.toggleGallop=true;G.input.stick={id:1,x:90,y:300,dx:.1,dy:-1};S.c.think('Those gulls are after something.')}"); sim(g,3); g.wait_for_timeout(500); sim(g,.3); shot(g,f'ly{T}1')
    ev("()=>{G.input.stick=null;S.toggleDiary()}"); sim(g,.3); g.wait_for_timeout(700); shot(g,f'ly{T}2'); ev("()=>{S.closePanel();document.getElementById('bMenu').click()}"); sim(g,.2); g.wait_for_timeout(600); shot(g,f'ly{T}3')
if __name__=='__main__': run(fn,*((390,700) if len(sys.argv)>1 else (725,331)),scale=1.5)
