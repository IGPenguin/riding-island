# after the story: every morning three small wishes on the list, others than yesterday; a day of them, and the page it leaves
import sys; sys.argv=['x']
from player import *
def fn(g):
    start(g); P=lambda js:ev(g,"()=>"+js)
    P("{C.old();S.end='home';S.items={lasso:1,axe:1,rod:1,bow:1,arrows:9,organ:1,bucket:1,brush:1,flower:9,banana:3,meat:3};S.flags.join=1;S.flags.escort=1;S.rides.best.surf={t:70,n:2};S.done.boon_arch=1;S.seen.s_arch=1;for(const h of G.pool.splice(0)){G.herd.push(h);G.scene.add(h.root)};G.herd.slice(0,4).forEach((h,i)=>{h.wild=false;h.tame=true;h.name=['Luna','Amber','Dune','Rusty'][i];h.tack({});G.scene.add(h.reins)});G.weather.tod=.32;S.diary.finish(10);S.rest=null;S.busy=0}"); wait(g,1.5); seen=[]
    for day in range(6):
        w=P("S.diary.page.wish"); L=P("S.diary.left().map(e=>e.q.text+' | '+e.q.side)"); print('day',P("S.diary.page.n"),w,L); assert len(w)==3 and not set(w)&set(seen); seen=w
        if day==0: wait(g,6); see(g,'free0'); P("S.toggleDiary()"); wait(g,.5); g.wait_for_timeout(500); see(g,'free1'); P("S.closePanel()")
        for k in w: P({'swim':"S.diary.log('swim',9)",'arch':"S.log('arch')",'fish':"S.log('fish')",'far':"S.log('ride',5200)",'shell':"S.log('shell',3)",'tune':"S.log('tune')",'dish':"S.log('dish3')",'race':"S.log('race','x')",'sun':"S.diary.page.log.sunset=1",'wash':"S.log('wash','Luna')",'brush':"{S.log('brush','Luna');S.log('brush','Amber')}",'ring':"S.log('join','Luna')",'egg':"S.log('egg',1)",'crop':"S.log('crop','corn')",'dog':"S.log('fetched','x')",'jump':"S.log('jump',10)",'crab':"S.log('crab',3)",'offer':"S.log('offer')",'lost':"S.log('place','x')",'herd':"S.log('herdrun')",'dolph':"S.log('dolphins')"}[k]); wait(g,1)
        print('   left',P("S.diary.left().length"),'idle',P("S.idle"),ev(g,"()=>LOG.splice(0).filter(l=>l[1]!='GOAL').map(l=>l[2])")); P("{G.weather.tod=.30;S.diary.sleep()}"); wait(g,1.5)
if __name__=='__main__': run(fn,725,331); done()
