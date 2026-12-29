from play import *
import sys
def fn(g):
    ev=g.evaluate; ev("()=>{window.G=__game;window.S=G.surv;window.C=S.cast;S.intro=()=>{S.rest.waking=true;S.rest.t=-.2};G.begin()}"); sim(g,5); time.sleep(3)
    th=lambda: ev("()=>document.getElementById('think').classList.contains('on')?document.getElementById('think').textContent:''")
    # how long is a day?
    print('minutes of light, dark',ev("""async()=>{const w=await import('./src/weather.js');let t=.25,s=0,d=0,n=0;while(s<2000){const r=w.rate(t);t+=r*.5;s+=.5;(t%1>.25&&t%1<.745)?d+=.5:n+=.5;if(t>=1.25)break}return [d/60,n/60]}"""))
    for k in ['axe','journal','hat','compass']: ev("k=>{C.get(k)}",k); sim(g,.1)
    time.sleep(6)
    last=''
    for i in range(48):
        sim(g,10,1/15); a=th()
        if a and a!=last: print(' ',round(ev("()=>G.weather.tod"),3),round(ev("()=>G.weather.rain"),2),a); last=a
        time.sleep(.15)
        if ev("()=>G.weather.tod")>.545 and not ev("()=>window.p1"): ev("()=>{window.p1=1;const c=S.c.sights.spots.cave;G.rider.pos.set(205,0,119);G.camSet(Math.atan2(c.x-120,c.z-70))}"); sim(g,.4); time.sleep(3.5); sim(g,.1); shot(g,'nc0')
        if ev("()=>G.weather.rain")>.8: break
    ev("()=>{const [x,z]=S.c.sights.cave.at(1,24);G.rider.pos.set(x,0,z);G.camSet(Math.atan2(S.c.sights.spots.cave.x-x,S.c.sights.spots.cave.z-z));G.weather.tod=.70}"); sim(g,1.2); time.sleep(5); sim(g,.2); shot(g,'nc1'); print(ev("()=>document.getElementById('goal').innerText"),'|',th())
    ev("()=>{const [x,z]=S.c.sights.cave.at(.6,2.6);G.rider.pos.set(x,0,z);G.weather.tod=.735}"); sim(g,1.2); time.sleep(6); sim(g,.5); shot(g,'nc2'); print(ev("()=>[S.action()?.label,document.getElementById('goal').innerText,G.weather.tod]"),th())
    if len(sys.argv)>1: ev("()=>{const [x,z]=S.c.sights.cave.at(-1.2,1.2);S.place('bed',x,z,.5,0);const [a,b]=S.c.sights.cave.at(1.3,-.2);S.place('fire',a,b,0,240);G.rider.pos.set(x+1.2,0,z+.3)}"); sim(g,.6); shot(g,'nc5')
    ev("()=>{G.input.tap.act=1}"); sim(g,1.2); print('rest',ev("()=>[!!S.rest,S.rest?.y]")); time.sleep(1.3); shot(g,'nc3b' if len(sys.argv)>1 else 'nc3'); time.sleep(4.5); sim(g,.2); time.sleep(4); sim(g,5); time.sleep(1.2); sim(g,.2); shot(g,'nc4b' if len(sys.argv)>1 else 'nc4'); ok('asleep, and it is morning',ev("()=>S.diary.page.n===2&&G.weather.tod>.2&&G.weather.tod<.5")); print('morning',ev("()=>[S.diary.page.n,S.diary.ch,S.food,S.buff,G.weather.tod,G.weather.kind,S.diary.left().map(e=>e.k).join(' ')]"),th())
run(fn); done()
