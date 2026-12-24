"""The whole horse in the standard views, standing square, on a plain light, and the gaits from the side"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import horses; from play import *
def setup(g):
    ev=g.evaluate; tour(g,.36); ride(g); ev(horses.SET); ev("()=>{A.forEach((h,i)=>{if(i>1)h.pos.x+=400});const w=G.rider.pos;LU.pos.set(w.x+6,0,w.z+3);LU.yaw=0;A[1].pos.set(w.x+12,0,w.z+3);A[1].yaw=0;S.save=()=>{};for(const H of [LU,A[1]]){H.dirt=0;S.nature.give(H,{k:'stay',T:99}).t=4.05;H.graze=0}}"); sim(g,.45)
def look(g,n,h,x,y,z,tx,ty,tz,f=24): v=g.evaluate("([h,x,y,z,a,b,c])=>{const p=(h?A[1]:LU).pos;return [p.x+x,p.y+y,p.z+z,p.x+a,p.y+b,p.z+c]}",[h,x,y,z,tx,ty,tz]); close(g,n,v[3:],v[:3],f)
def fn(g):
    setup(g); h=1 if 'amber' in sys.argv else 0
    look(g,'v0',h,7.2,1.35,.10,0,1.12,.10); look(g,'v1',h,0,1.45,7.2,0,1.12,.0,20); look(g,'v2',h,0,1.45,-7.2,0,1.12,.0,20); look(g,'v3',h,4.6,1.7,5.4,0,1.12,.10); look(g,'v4',h,4.6,1.7,-5.4,0,1.12,.0); look(g,'v5',h,.02,7.5,.3,0,1.1,.3)
    look(g,'v6',h,2.6,1.9,1.35,0,1.85,1.20,22); look(g,'v7',h,1.7,1.9,3.1,0,1.85,1.20,22); look(g,'v8',h,3.2,.55,.55,0,.5,.45,22)
if __name__=='__main__': run(fn,900,700,False,None,1)
