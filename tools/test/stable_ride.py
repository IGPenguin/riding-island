# riding out of a stall and home again, leading, whistling, tricks, brushing, a storm
import sys; sys.argv=['x']
from strips import *
from stable_life import ready,cam
def fn(g):
    ev=g.evaluate; ready(g); L=lambda n:print(n,ev("()=>[...A.slice(0,3).map(LOC),G.mode,'her '+S.stable.to(B,R.pos).map(e=>e.toFixed(1)),B.doors.map(d=>+d.a.toFixed(1)).join()]")); I=[]
    T(g,"A.slice(0,3).forEach((h,i)=>{h.outT=0;S.stable.put(h,B,i)});ME(-3.8,3.2)"); go(g,1); L('home'); T(g,"G.input.tap.mount=1")
    for k in range(9): go(g,1); I.append(grab(g)) if k%2==0 else 0
    L('after mount'); T(g,"G.camSet(B.yaw)"); stick(g,1); go(g,2.5); stick(g,None); go(g,1.5); L('rode off'); ok('out of the door on horseback',ev("()=>G.mode==='ride'&&S.stable.to(B,R.pos)[1]>10")); 
    # turn round and ride in
    T(g,"LU.pos.copy((()=>{const p=S.stable.at(B,-3.8,5);p.y=0;return new G.V(p.x,G.land.height(p.x,p.z),p.z)})());LU.yaw=B.yaw+Math.PI;LU.speed=0;G.camSet(LU.yaw)"); stick(g,.4,False)
    for k in range(6): go(g,.8,ev("()=>B.yaw+Math.PI")); I.append(grab(g)) if k%2==0 else 0
    stick(g,None); L('rode in'); T(g,"G.input.tap.mount=1"); go(g,4); L('got off'); go(g,6); L('settled'); I.append(grab(g)); sheet('ride',I,3)
    T(g,"ME(-2,16,Math.PI)"); go(g,.5); T(g,"G.input.tap.whistle=1;S.call?.come?.(LU)"); ev("()=>{LU.act&&S.nature.end(LU);LU.comeT=60}"); 
    for k in range(6): go(g,2)
    L('whistled'); T(g,"S.leads.take(A[1])"); go(g,2); L('led?'); T(g,"ME(-.9,5)"); go(g,3); L('led'); T(g,"ME(-.9,3)"); go(g,2); print(ev("()=>S.action()?.label")); T(g,"S.action()?.run()"); go(g,14); L('put back')
    T(g,"S.care.trick&&0;A[2].tl={spin:3};S.nature.give(A[2],{k:'zoom',T:3})"); go(g,12); L('silly in the stall')
    T(g,"ME(2,3.2);S.items.brush=1"); go(g,1); T(g,"S.care.start?.(A[2])"); go(g,9); L('brush'); print(ev("()=>[!!S.care.g,document.getElementById('think').firstElementChild.textContent]")); T(g,"S.care.stop(1)"); go(g,1)
    T(g,"ME(4,16);A.slice(0,3).forEach((h,i)=>{if(h.act){h.act.done=1;S.nature.end(h)}h.outT=0;h.arrived=0;h.comeT=0;HOR(h,-10+9*i,22+3*i,1);h.home=h.pos.clone()})"); go(g,1); T(g,"G.weather.set?G.weather.set('storm'):0;G.weather.rain=1;G.weather.wantRain=1"); L('storm')
    for k in range(40):
        T(g,"G.weather.rain=1"); go(g,3)
        if ev("()=>A.slice(0,3).every(h=>/p4/.test(LOC(h)))"): break
    L('dry'); ok('out of the storm by themselves',ev("()=>A.slice(0,3).filter(h=>/p4/.test(LOC(h))).length")==3); cam(g,2.4,2.0,7.4,0,1.2,0,58); cv2.imwrite(OUT+'/storm.jpg',grab(g))
    done()
if __name__=='__main__': run(fn,640,400,False,None,1)
