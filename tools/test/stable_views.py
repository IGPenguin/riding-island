# the stable from outside and inside, step by step
import sys; sys.argv=['x']
from strips import *
import horses
FLAT="""()=>{let best=null,m=9;const Z=S.stable;for(let i=0;i<9000;i++){const a=(i*2.39996)%6.283,r=60+((i*7.13)%230),x=Math.cos(a)*r,z=Math.sin(a)*r;if(G.land.offshore(x,z)>-22)continue;R.pos.set(x,G.land.height(x,z),z);R.yaw=(i%8)*.785;const {b,why}=Z.plan();if(why)continue;const h=[[-5.5,-2.4],[5.5,-2.4],[5.5,2.9],[-5.5,2.9],[0,0]].map(([X,Y])=>{const p=Z.at(b,X,Y);return G.land.height(p.x,p.z)}),q=Math.max(...h)-Math.min(...h);if(q<m){m=q;best=[x,z,R.yaw]}if(m<.25)break}R.pos.set(best[0],G.land.height(best[0],best[1]),best[1]);R.yaw=best[2];G.camSet(R.yaw);return [...best,m]}"""
def cam(g,x,y,z,tx,ty,tz,f=50): p=g.evaluate("([a,b])=>{const B=S.stable.L[0],p=S.stable.at(B,a[0],a[2]),q=S.stable.at(B,b[0],b[2]);return [[p.x,B.y+a[1],p.z],[q.x,B.y+b[1],q.z]]}",[[x,y,z],[tx,ty,tz]]); look(g,p[1],p[0],f)
def fn(g):
    ev=g.evaluate; setup(g,.40); ev(horses.SET); T(g,"S.save=()=>{};document.body.classList.add('photo');A.forEach(h=>h.pos.x+=900);Object.assign(S.items,{axe:1,wood:40,fronds:20,boards:30,grass:8,shovel:1});S.tool='axe';G.weather.auto=false;S.hands.geT=99")
    print('flat place',ev(FLAT)); go(g,.5); T(g,"const {b,why}=S.stable.plan();window.WHY=why;window.B=S.stable.add(b)"); print(ev("()=>[WHY,B.y]")); I=[]; go(g,.3); cam(g,7,3.2,9.5,0,1.2,0); I.append(grab(g))
    for n in range(4): T(g,f"S.stable.raise(B,{n},true)"); go(g,.4); cam(g,7,3.2,9.5,0,1.2,0); I.append(grab(g))
    T(g,"B.st.forEach((q,i)=>{q.hay=.9-.4*i;q.water=.9-.3*i;q.dung=i})"); go(g,.5); cam(g,0,1.9,8.2,0,1.5,0,58); I.append(grab(g)); cam(g,-8,3.4,-8,0,1.6,0); I.append(grab(g)); cam(g,-.6,1.5,4.4,-.9,1.0,0,50); I.append(grab(g)); cam(g,1.2,1.7,3.6,4.4,.8,-.6,55); I.append(grab(g))
    sheet('st',I,3)
if __name__=='__main__': run(fn,640,400,False,None,1)
