"""The horse's mouth up close: shut, yawning (from three sides and straight in), smiling, neighing"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import horses; from play import *
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(horses.SET); ev("()=>{A.forEach((h,i)=>{if(i>1)h.pos.x+=400});const w=G.rider.pos;LU.pos.set(w.x+3,0,w.z+3);LU.yaw=2.4;A[1].pos.set(w.x+30,0,w.z+6);S.save=()=>{}}"); sim(g,1)
    print(ev("()=>{const G=LU.mouth?.geometry;return G?['points inside',G.attributes.position.count]:'NO MOUTH'}"))
    # a, b, c: right of, above and in front of the lips, in the head's own frame, so a turned head is still seen from the same side
    def pic(n,a,b,c,f=26): v=ev("""([a,b,c])=>{const M=LU.head.matrixWorld.clone().multiply(LU.headInv),V=LU.pos.clone(),T=V.clone().set(0,1.585,1.455).applyMatrix4(M),P=V.clone().set(a,1.585+b,1.455+c).applyMatrix4(M);return [P.x,P.y,P.z,T.x,T.y,T.z]}""",[a,b,c]); close(g,n,v[3:],v[:3],f)
    pic('m0',.9,0,.35); ev("()=>LU.motion.do('yawn')"); sim(g,1.7); print('jaw',ev("()=>[LU.motion.life.jaw,LU.uLip.value]")); pic('m1',.75,-.25,.42); pic('m2',.0,-.50,.62); pic('m3',.40,-.42,.60); pic('m4',.0,-.30,.42,34); pic('m7',.12,-.05,.60,30); pic('m8',.55,-.42,.0,34); pic('m9',.0,-.36,.36,30); sim(g,3); ev("()=>LU.motion.do('smile')")
    for i in range(14):
        sim(g,.2)
        if ev('()=>LU.uLip.value')>.85: break
    pic('m5',.55,-.10,.60); pic('m6',.05,-.10,.85)
if __name__=='__main__': run(fn,900,700,False,None,1)
