# the dog in every pose it knows, and running
import sys; sys.argv=['x']
from strips import *
def ready(g):
    ev=g.evaluate; setup(g,.40); ev("""async()=>{const {Dog}=await import('/src/dog.js');const w=G.wide(200,86);window.W=w;const LP=await import('/src/landpack.js');LP.wipe((x,z)=>Math.hypot(x-w[0],z-w[1])<7);for(let x=-7;x<8;x++)for(let z=-7;z<8;z++)G.surv.c.mow(w[0]+x,w[1]+z);R.pos.set(w[0]-30,0,w[1]);window.mk=(g,o)=>{const d=new Dog({id:3,g,sex:'m',...o});G.scene.add(d.root);d.pos.set(w[0],0,w[1]);d.yaw=0;d.lod(1);return d};window.D=mk({c:'ginger',w:.3,s:0,b:0,m:.3,p:0,e:0});window.tick=(d,s,f)=>{for(let i=0;i<s*30;i++){f&&f(d,i);d.update(1/30,null,true)}}}"""); go(g,.3)
def dcam(g,a,r,y=.38,up=.12,f=34,d='D'):
    p=g.evaluate(f"()=>[{d}.pos.x,{d}.pos.y,{d}.pos.z,{d}.yaw]"); b=p[3]+a; look(g,[p[0],p[1]+y,p[2]],[p[0]+math.sin(b)*r,p[1]+y+up,p[2]+math.cos(b)*r],f)
def fn(g):
    ev=g.evaluate; ready(g); I=[]; P=[('stand',''),('sit','D.do={sit:1}'),('lie','D.do={lie:1}'),('nap','D.do={lie:1};D.nap=1'),('bow','D.nap=0;D.do={bow:1};D.wagW=1;D.tailW=1'),('low','D.do={low:1};D.wagW=0;D.tailW=.1;D.jawW=.15'),('sniff','D.jawW=0;D.do={sniff:1}'),('howl','D.do={howl:1,sit:1}'),('over','D.do={over:1};D.tailW=.4;D.wagW=.6'),('pant','D.do={sit:1};D.heat=1.0'),('eat','D.heat=0;D.do={};D.eatW=1'),('scratch','D.eatW=0;D.do={sit:1}')]
    for n,js in P:
        T(g,js+";tick(D,2.6)"); n=='scratch' and T(g,'D.scr=0;tick(D,.8)'); dcam(g,1.35,1.75); I.append(grab(g))
    sheet('poses',I,4,480); I=[]
    for v in(1.0,2.6,7.5):
        T(g,f"D.do={{}};D.pos.set(W[0],0,W[1]-3);D.yaw=0;D.want={v};D.dir=0;D.tailW=.3;D.wagW=.1;tick(D,1.6);D.pos.z=W[1]-2;D.fresh=true;tick(D,.5)")
        for k in range(6): T(g,"tick(D,.07)" if v>5 else "tick(D,.1)"); dcam(g,1.57,1.9,.32,.05); I.append(grab(g))
    sheet('gaits',I,6,320); I=[]
    T(g,"D.root.visible=false;D.pos.x+=40;window.Q=mk({c:'black',w:.4,s:1,b:0,m:0,p:0,e:2},{age:0,id:5});window.N=mk({c:'sand',w:.6,s:0,b:0,m:.6,p:1,e:1},{age:1,id:8,sex:'f'});N.pos.x+=.5;Q.do={sit:1};Q.wagW=1;tick(Q,2);N.do={bow:1};N.wagW=1;N.tailW=1;tick(N,2)")
    dcam(g,.5,1.1,.15,.12,34,'Q'); I.append(grab(g)); T(g,"Q.do={over:1};N.do={lie:1};tick(Q,2);tick(N,2)"); dcam(g,.8,1.0,.12,.2,34,'Q'); I.append(grab(g)); T(g,"Q.do={};Q.dir=0;Q.want=2.4;tick(Q,1);N.do={sit:1};tick(N,2)"); dcam(g,1.4,.9,.12,.08,34,'Q'); I.append(grab(g)); dcam(g,.4,1.1,.25,.1,34,'N'); I.append(grab(g)); sheet('pups',I,4,480)
if __name__=='__main__': run(fn,640,480,False,None,1)
