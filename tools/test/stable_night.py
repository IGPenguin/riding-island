# evening, night, sleeping in the hay, morning, a storm, leading one in, getting on at the door
import sys; sys.argv=['x']
from strips import *
from stable_life import ready,cam
def fn(g):
    ev=g.evaluate; ready(g,.70); I=[]; pr=lambda n:print(n,ev("()=>[+G.weather.tod.toFixed(2),+G.weather.night.toFixed(2),...A.slice(0,3).map(LOC)]"))
    T(g,"ME(-2,7);A.slice(0,3).forEach((h,i)=>{h.outT=0;h.home=null;HOR(h,-14+14*i,16+i,2);h.home=h.pos.clone()});B.st[2].hay=.1;B.st[2].water=0;B.st[2].dung=2")
    go(g,2); pr('day'); T(g,"G.weather.tod=.775;G.weather.bake()"); go(g,3); pr('dusk')
    for k in range(8): go(g,3); pr(k)
    cam(g,5.0,2.2,8.0,0,1.2,0); I.append(grab(g)); cam(g,-1.4,1.7,4.4,-.6,1.3,0,58); I.append(grab(g))
    T(g,"G.weather.tod=.9;G.weather.bake()"); go(g,34)
    for _ in range(12): # one may stand guard over another for a minute first (herdlife.js)
        if ev("()=>A.slice(0,3).every(h=>/p4/.test(LOC(h)))"): break
        go(g,5)
    go(g,3); pr('late'); ok('all in their stalls at night',ev("()=>A.slice(0,3).filter(h=>/p4/.test(LOC(h))).length")==3); cam(g,-.9,2.3,2.2,-.9,.5,-1.0,62); I.append(grab(g)); cam(g,4.0,2.0,3.6,3.2,.6,-.6,60); I.append(grab(g)); cam(g,6.5,2.6,9,0,1.2,0,46); I.append(grab(g))
    # to bed
    T(g,"ME(4.35,1.0,Math.PI)"); go(g,.3); print('label',ev("()=>[S.action()?.label,S.sleepy()]")); T(g,"S.action().run()"); 
    for k in range(4): go(g,1.0); (k in(1,3)) and I.append(grab(g))
    g.wait_for_timeout(200)
    for k in range(10): go(g,1.0); g.wait_for_timeout(500); 
    pr('morning'); ok('she slept in the hay until morning',.2<ev("()=>G.weather.tod")<.5); print(ev("()=>[B.st.map(q=>[q.hay,q.water,q.dung].map(e=>+(+e).toFixed(2)).join('/')),A.slice(0,3).map(h=>[h.fed,h.slept,h.happy|0,h.bond]),document.getElementById('think').firstElementChild.textContent,S.rest?.k||S.rest]")); I.append(grab(g)); cam(g,1.4,1.8,6.6,-.4,1.3,0,60); I.append(grab(g)); sheet('night',I,3)
    done()
if __name__=='__main__': run(fn,800,480,False,None,1)
