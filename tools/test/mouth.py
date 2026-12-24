"""The horse's mouth up close: shut, yawning, smiling, neighing"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import horses; from play import *
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(horses.SET); ev("()=>{A.forEach((h,i)=>{if(i>1)h.pos.x+=400});const w=G.rider.pos;LU.pos.set(w.x+3,0,w.z+3);LU.yaw=2.4;A[1].pos.set(w.x+30,0,w.z+6);S.save=()=>{}}"); sim(g,1)
    print(ev("()=>[LU.motion.life.jaw,LU.motion.life.chew]"),ev("()=>{const G=LU.mouth?.geometry;return G?[G.attributes.position.count,LU.coat.geometry.attributes.position.count,LU.coat.geometry.index.count/3]:'NO MOUTH'}"))
    def pic(n,a,b,c,f=26,look=.40,ly=-.40):
        v=ev("""([a,b,c,l,ly])=>{const q=LU.head.matrixWorld.elements,H=LU.head.getWorldPosition(LU.pos.clone()),y=LU.yaw,f=[Math.sin(y),Math.cos(y)],r=[Math.cos(y),-Math.sin(y)],J=LU.head.localToWorld(LU.pos.clone().set(0,ly,l));return [J.x+f[0]*c+r[0]*a,J.y+b,J.z+f[1]*c+r[1]*a,J.x,J.y,J.z]}""",[a,b,c,look,ly]); close(g,n,v[3:],v[:3],f)
    pic('m0',.9,.05,.25); 
    ev("()=>LU.motion.do('yawn')"); sim(g,1.7); print('jaw',ev("()=>[LU.motion.life.jaw,LU.uLip.value,LU.mouth.visible]")); pic('m1',.9,.05,.25,30,.36,-.50); pic('m2',.12,.02,1.0,30,.36,-.50); pic('m3',.5,.25,.7,30,.36,-.52); sim(g,3); ev("()=>LU.motion.do('smile')"); 
    for i in range(14):
        sim(g,.2)
        if ev('()=>LU.uLip.value')>.85: break
    print(ev('()=>[LU.uLip.value,LU.motion.life.act?.k]')); pic('m4',.45,-.1,.8); pic('m5',.9,0,.1); sim(g,3); ev("()=>S.c.sound.whinny(1)"); sim(g,.5); print('call',ev('()=>[LU.motion.life.call,LU.motion.life.jaw]')); pic('m6',.8,0,.5,30); sim(g,3); ev("()=>{LU.graze=1;LU.happy=0}"); sim(g,.5)
    pic('m7',.55,.55,.25,30,.30,-.40)
    ev("()=>{S.nature.end(LU);A[1].pos.set(LU.pos.x+1.6,0,LU.pos.z)}"); sim(g,.4); ev("()=>A[1].motion.do('yawn')"); sim(g,1.6); ev("()=>{window.LU0=LU;LU=A[1]}") if 0 else None
run(fn,900,700,False,None,1)
