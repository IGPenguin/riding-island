# every kind of weather comes up by itself, does what it should and goes again; her hat in a gale; the buttons in the menu: out/skies.jpg
import os
import numpy as np,cv2
from play import *
BAD=[]
def pic(g): g.evaluate('()=>G.render()'); return cv2.imdecode(np.frombuffer(g.screenshot(),np.uint8),1)
def fn(g):
    ev=g.evaluate; I=[]
    def ok(n,c,x=''): print('  ok ' if c else '  !! ',n,x); c or BAD.append(n)
    ev("()=>{const G=window.G=__game,s=window.S=G.surv;document.getElementById('start')?.remove();G.begin();s.rest=null;s.busy=0;s.diary.ch=4;window.W=G.weather;W.auto=false;window.run=(k,sec)=>{W.fair();W.gale=W.calm=W.shine=0;W.kind=k;W.left=1e9;W.hurry=0;let bolts=0,o=W.strike;W.strike=function(a){bolts++;return o.call(this,a)};for(let i=0;i<sec*20;i++){W.tod=.45;W.update(1/20,null,true);S.skies.update(1/20)}for(let i=0;i<10;i++)G.step(1/20);W.strike=o;return {cloud:+W.cloud.toFixed(2),rain:+W.rain.toFixed(2),fog:+W.fog.toFixed(2),gale:+W.gale.toFixed(2),calm:+W.calm.toFixed(2),bow:+W.bow.toFixed(2),bolts,said:document.getElementById('think').textContent}};G.rider.pos.set(452,0,150)}")
    for k,f in (('shower',lambda r:.25<r['rain']<.6 and r['cloud']<.35 and r['bow']>.8 and not r['bolts']),('wind',lambda r:r['gale']>.95 and r['rain']<.02),('haze',lambda r:r['calm']>.95 and r['cloud']<.08),('rain',lambda r:.5<r['rain']<.8 and not r['bolts']),('storm',lambda r:r['rain']>.7 and r['gale']>.5 and r['bolts']>0),('fog',lambda r:r['fog']>.95)):
        r=ev("k=>run(k,170)",k); ok(k,f(r),r)
    ok('and the sun again',ev("()=>{W.kind='sun';for(let i=0;i<20*130;i++){W.tod=.45;W.update(1/20,null,true)}return W.rain<.02&&W.fog<.1&&W.cloud<.2}"))
    n=ev("()=>{const n={};let k='sun';for(let i=0;i<4000;i++){W.kind=k;W.tod=(i%50)/50;k=W.next();n[k]=(n[k]||0)+1}W.kind='sun';W.tod=.45;return n}"); print('  what comes how often',n); ok('all of them come',len(n)==12)
    ok('no heat at night',ev("()=>{for(let i=0;i<900;i++){W.kind='sun';W.tod=.9;if(W.next()==='haze')return false}W.tod=.45;return true}"))
    # the hat: gone, found, on again; and one she leaves behind is there in the morning
    ev("()=>{S.done.got_hat=true;G.rider.hat.visible=true;W.gale=1;W.kind='wind';S.busy=0;S.skies.lost=0;S.skies.off()}"); ok('the hat is off',ev("()=>!!S.skies.hat&&!G.rider.hat.visible")); I.append(pic(g))
    r=ev("()=>{for(let i=0;i<240;i++)G.step(1/30);const H=S.skies.hat,p=H.h.position,d=Math.hypot(p.x-G.rider.pos.x,p.z-G.rider.pos.z);G.rider.pos.set(p.x+.9,0,p.z);S.tool=null;S.busy=0;for(let i=0;i<8;i++)G.step(1/30);const l=S.action()?.label;return [H.done,+d.toFixed(1),l]}"); ok('it lies within reach',r[0]==1 and 4<r[1]<26 and r[2]=='Pick up the hat',r); I.append(pic(g))
    ev("()=>{S.action().run();for(let i=0;i<40;i++)G.step(1/30)}"); ok('on her head again',ev("()=>G.rider.hat.visible&&!S.skies.hat"))
    ev("()=>{S.busy=0;S.skies.lost=0;S.skies.off();for(let i=0;i<200;i++)G.step(1/30);S.skies.morning()}"); g.wait_for_timeout(5600); ok('back in the morning',ev("()=>G.rider.hat.visible&&!S.skies.hat"))
    ev("()=>{W.auto=true;S.menu();document.querySelector('#menu').dataset.page='sky'}"); g.wait_for_timeout(300); I.append(pic(g)); ok('eight buttons fit',ev("()=>[...document.querySelectorAll('#menu .pg.sky button')].every(b=>b.scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().right<=innerWidth)"))
    ev("()=>document.getElementById('w_wind').click()"); ok('the button',ev("()=>W.kind==='wind'&&document.getElementById('w_wind').classList.contains('on')"))
    cv2.imwrite(OUT+'/skies.jpg',np.hstack(I)); print('problems',BAD)
w,h=(393,671) if os.environ.get('UP') else (725,331)
run(fn,w,h,True,storage={'riding-island.save':open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'save_v4.json')).read()})
