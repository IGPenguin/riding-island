from play import *
from hu2 import close
def fn(g):
    ev=g.evaluate; tour(g,.40); ev("()=>{window.G=__game;window.S=G.surv;delete S.done.got_hat;S.cast.look();for(const h of G.herd)h.pos.set(-200,0,150)}"); 
    p=ev("()=>{const h=S.cast.hat,v=h.getWorldPosition(h.position.clone()),q=h.parent;return [v.x,v.y,v.z,q.rotation.y,q.position.x,q.position.y,q.position.z,h.visible,q.visible]}"); print(p)
    ev("p=>{G.rider.pos.set(p[0]+Math.sin(p[3])*9,0,p[2]+Math.cos(p[3])*9)}",p); sim(g,1)
    import math
    for i,(a,r,h,f) in enumerate([(0,2.6,.5,45),(.9,2.4,.3,45),(-.9,2.6,.6,45),(.1,7,1.2,40)]):
        y=p[3]+a; close(g,f'ht{i}',[p[4],p[5]+.75,p[6]],[p[4]+math.sin(y)*r,p[5]+.75+h,p[6]+math.cos(y)*r],f)
if __name__=='__main__': run(fn,w=700,h=600)
