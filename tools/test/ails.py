"""What her own horse can come down with: a hot leg, a sour stomach, long hooves; and a save with a patient, a bandage and long hooves in it. ails.py side holds the phone sideways."""
import sys,os,math; sys.path.insert(0,os.path.dirname(__file__))
from strips import *
W,H=(725,331) if 'side' in sys.argv else (393,671); bad=[]
def ok(name,v,more=''): print('  ok ' if v else '  NOT',name,more); v or bad.append(name)
def fn(g):
    e=g.evaluate; setup(g,.36); T(g,"LU.bond=60;S.diary.page.n=9;S.diary.ch=4;S.healer.d0=9;S.healer.next=99;const p=G.wide(200,86);R.pos.set(p[0],0,p[1]);LU.pos.set(p[0]+2,0,p[1]+1);LU.home=LU.pos.clone();Object.assign(S.items,{grass:6,carrot:3,bucket:1,cloth:2,poultice:1,fennel:2,rasp:1,pick:1,aloe:1});S.bucket.level=1;S.flags.pail=1;S.healer.ails.last={leg:-9,belly:-9};document.body.classList.remove('photo');window.W=[];const t=S.c.toast;S.c.toast=(a,b)=>{W.push(a);t(a,b)}"); go(g,3)
    said=lambda: e("()=>W.splice(0)"); lab=lambda: e("()=>S.action()?.label"); act=lambda: e("()=>{const A=S.action();A&&A.run()}"); A=lambda k: e("k=>S.healer.ails.of(LU)[k]",k)
    def beside(d=1.6): T(g,f"const a=LU.yaw+1.1;R.pos.set(LU.pos.x+Math.sin(a)*{d},0,LU.pos.z+Math.cos(a)*{d});R.yaw=a+Math.PI;G.camSet(R.yaw);G.input.stick=null"); go(g,.4)
    def tile(t): return e("t=>{const b=[...document.querySelectorAll('#care button')].find(b=>b.textContent.trim().startsWith(t));if(b)b.click();return b&&b.textContent.trim()}",t)
    def until(js,s,step=.5):
        for i in range(int(s/step)):
            if e(f"()=>!!({js})"): return True
            go(g,step)
        return False
    def work(n=''):
        until("S.body.g&&(S.body.g.p==='do'||S.body.g.p==='hold')",14,.2); go(g,1)
        for i in range(120):
            e("()=>{for(let k=0;k<12;k++){G.input.lx=(G.input.lx||0)+.018;G.step(1/30)}}")
            if i==3 and n: shot(g,'ails_'+n)
            if not e("()=>!!S.body.g"): break
        go(g,1.4)
    e("()=>S.healer.ails.strain(LU)"); go(g,2); ok('a hot leg shows',e("()=>LU.lame>0&&LU.hurt>.2&&S.nature.mood(LU)[0]==='leg'"),said()); beside(); e("()=>S.care.open(LU)"); go(g,.6); shot(g,'ails_page'); ok('on its page',tile('Leg'),''); work('cool'); ok('cooled',A('cold')==1,said()); beside(); ok('wrap it',lab()=='Wrap the leg',lab()); act(); work('wrap'); ok('wrapped',A('w')==1,said())
    T(g,"S.healer.night();S.diary.page.n++;S.healer.update(0,0)"); beside(); ok('off again the next day',lab()=='Take off the bandage',lab()); act(); work(); ok('well again',A('l')==0 and e("()=>!LU.lame"),said())
    e("()=>S.healer.ails.sour(LU)"); go(g,26); ok('a sour stomach shows',e("()=>S.nature.mood(LU)[0]==='belly'"),said()); beside(1.8); ok('tea',lab()=='Tea for Luna',lab()); act(); go(g,3); shot(g,'ails_tea'); go(g,5); ok('drunk',A('tea')==1,said()); beside(); e("()=>{G.input.tap.mount=1}"); go(g,3); e("()=>{G.input.mode='touch';G.input.stick={id:1,x:0,y:0,dx:0,dy:-.4};G.camSet(LU.yaw)}"); ok('walked away',until("!S.healer.ails.of(LU).c",90)); go(g,3); print('  ',said()); e("()=>{G.input.stick=null;G.input.tap.mount=1}"); go(g,4)
    T(g,"S.healer.ails.of(LU).n=1.05;S.healer.ails.look(LU,S.healer.ails.of(LU))"); beside(); e("()=>S.care.open(LU)"); go(g,.6); ok('long hooves on its page',tile('Trim'),e("()=>S.nature.mood(LU)")); work('trim'); ok('four short ones',A('n')==0 and A('sure')>0,said())
    # a save in the middle of it all
    e("()=>{const h=S.healer;h.next=1;h.arrive();const P=h.P;P.st=3;P.wr=1;P.D={n:h.day,food:1};P.hp={x:P.x+3,z:P.z,f:'grass',k:1};h.birds(0);const a=h.ails.of(LU);a.l=2;a.k=.5;a.w=1;a.n=.8;S.save()}"); d=e("()=>[S.healer.P.id,S.healer.H.pos.x,S.healer.H.pos.z]"); g.reload(); g.wait_for_function("()=>window.__game&&window.__game.ready",timeout=90000); g.wait_for_timeout(800)
    T(g,"window.G=__game;window.S=G.surv;window.R=G.rider;window.LU=G.herd.find(h=>h.id===1)"); e("()=>{for(let i=0;i<60;i++)G.step(1/30)}"); print('  ',d,e("()=>{const h=S.healer;return [h.P&&{...h.P,said:0},h.H&&[h.H.id,h.H.ward,h.H.lame,+h.H.hurt.toFixed(2)],h.heap.visible,[...h.legs.on.keys()].map(H=>H.id),h.ails.of(LU)]}"))
    ok('the patient is still there',e("()=>{const h=S.healer;return h.P?.st===3&&h.H?.ward===1&&h.H.lame>0&&h.heap.visible&&h.legs.on.size===2}")); ok('her own horse too',e("()=>{const a=S.healer.ails.of(LU);return a.l===2&&a.w===1&&a.n===.8}")); print('problems',bad)
run(fn,W,H,True)
