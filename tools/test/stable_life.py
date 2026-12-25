# horses and their stable: going in, looking out, the night, the morning, going out
import sys; sys.argv=['x']
from strips import *
import horses
from stable_views import FLAT
def cam(g,x,y,z,tx,ty,tz,f=50): p=g.evaluate("([a,b])=>{const B=S.stable.L[0],p=S.stable.at(B,a[0],a[2]),q=S.stable.at(B,b[0],b[2]);return [[p.x,B.y+a[1],p.z],[q.x,B.y+b[1],q.z]]}",[[x,y,z],[tx,ty,tz]]); look(g,p[1],p[0],f)
def ready(g,tod=.40):
    ev=g.evaluate; setup(g,tod); ev(horses.SET); T(g,"S.save=()=>{};document.body.classList.add('photo');A.forEach(h=>h.pos.x+=900);Object.assign(S.items,{axe:1,wood:40,fronds:20,boards:30,grass:8,shovel:1});G.weather.auto=false;S.hands.geT=99;S.stable.set=1")
    ev(FLAT); go(g,.3); T(g,"const {b}=S.stable.plan();window.B=S.stable.add(b);for(let n=0;n<4;n++)S.stable.raise(B,n,true);window.ME=(x,z,y=Math.PI)=>{const p=S.stable.at(B,x,z);R.pos.set(p.x,G.land.height(p.x,p.z),p.z);R.yaw=B.yaw+y;G.camSet(R.yaw)};window.HOR=(H,x,z,y=0)=>{const p=S.stable.at(B,x,z);H.pos.set(p.x,G.land.height(p.x,p.z),p.z);H.yaw=B.yaw+y;H.speed=0};window.LOC=H=>{const [x,z]=S.stable.to(B,H.pos);return H.name+' '+x.toFixed(2)+' '+z.toFixed(2)+' p'+(H.act?.p)+' '+(H.act?.m||'')+' yaw'+(Math.atan2(Math.sin(H.yaw-B.yaw),Math.cos(H.yaw-B.yaw))).toFixed(2)};B.st.forEach((q,i)=>{q.h=A[i].id;q.hay=.8;q.water=.8});")
def fn(g):
    ev=g.evaluate; ready(g); I=[]; T(g,"ME(.5,8.5)"); T(g,"HOR(A[0],-9,6,1);HOR(A[1],2,-7,0);HOR(A[2],7,9,3);A.slice(0,3).forEach(H=>{if(H.act)S.nature.end(H);S.stable.send(H)})"); t=0
    for i in range(16):
        go(g,1.5); t+=1.5; print(t,ev("()=>A.slice(0,3).map(LOC)"),ev("()=>B.doors.map(d=>+d.a.toFixed(1))"))
        if i<12: cam(g,4.5,3.0,9.5,0,1.1,0); I.append(grab(g))
    sheet('in',I,4,480); I=[]
    cam(g,0,1.8,6.6,0,1.4,0,62); I.append(grab(g)); cam(g,-.9,1.7,3.6,-.9,1.5,0,55); I.append(grab(g)); cam(g,-6.5,1.8,4.0,-1.5,1.4,.5,50); I.append(grab(g)); cam(g,-1.6,3.0,-3.4,-.9,1.0,.4,60); I.append(grab(g)); sheet('home',I,2)
if __name__=='__main__': run(fn,960,600,False,None,1)
