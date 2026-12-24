from play import *
import sys
W=(725,331) if len(sys.argv)<2 else (390,760)
def fn(g):
    ev=g.evaluate; tour(g,.4); ride(g); ev("()=>{window.G=__game;window.S=G.surv;S.c.setFriend&&S.c.setFriend(LU)}"); sim(g,1)
    ev("()=>{G.rider.pos.set(-540+30,0,60)}"); sim(g,2); g.wait_for_timeout(700); shot(g,'cd0'); g.wait_for_timeout(7000)
    ev("()=>{S.card('<svg viewBox=0></svg>','Ida’s garden book','When to sow, when to wait, and a pressed flower for every year she stayed. Whatever you plant grows half as fast again. And there was seed in the back pocket.','Ida’s treasure, 1 of 6',8200)}"); g.wait_for_timeout(1400); sim(g,.2); shot(g,'cd1'); g.wait_for_timeout(7000)
    ev("()=>{S.boons.give('bones')}"); g.wait_for_timeout(5500); sim(g,.2); shot(g,'cd2'); g.wait_for_timeout(7500)
    ev("()=>{LU.bond=12;S.bond.add(LU,30,'x',1)}"); sim(g,1); g.wait_for_timeout(900); shot(g,'cd3'); g.wait_for_timeout(7500)
    ev("()=>{const R=S.rides.R[0].g[0];G.rider.pos.set(R.x-6,0,R.z-6)}"); sim(g,.5); g.wait_for_timeout(700); shot(g,'cd4'); g.wait_for_timeout(7500)
    ev("()=>{S.c.think('Those gulls are after something.');S.card('<svg viewBox=\"0 0 24 24\" width=\"60\"></svg>','My hat','Horses mind me less when I wear it.','',4000)}"); g.wait_for_timeout(500); sim(g,.3); shot(g,'cd5')
if __name__=='__main__': run(fn,*W)
