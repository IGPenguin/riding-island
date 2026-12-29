"""Boots in the stirrups: how far each sole is from its tread at every pace, on a full-grown and a young horse. OUT/feet.jpg"""
from strips import *
GAP="""()=>{const H=S.c.horse();R.root.updateMatrixWorld(true);H.root.updateMatrixWorld(true);return ['Right','Left'].map((n,i)=>{const b=R.N.find(q=>q.id===n+'Foot').b,t=R.N.find(q=>q.id===n+'ToeBase').b,f=b.getWorldPosition(new G.V()).lerp(t.getWorldPosition(new G.V()),.75),s=H.stirrups[i].getWorldPosition(new G.V());const q=H.root.worldToLocal(f.clone()).sub(H.root.worldToLocal(s.clone()));return q.toArray().map(v=>+v.toFixed(3))})}"""
def fn(g):
    setup(g); ev=g.evaluate; J=lambda js: T(g,js); w=ev("()=>G.wide(200,86)"); I=[]
    J("window.OWN=LU;S.items.lasso=1;S.tool='lasso'")
    for size in (0,1):
        J('LU.act=null;LU.tack({b:1,s:1,c:0})')
        if size: J("LU.size=1.12;LU.root.scale.setScalar(1.12)")
        mounted(g,w[0],w[1],0); 
        for nm,m,sp in (('still',0,False),('walk',.35,False),('trot',.9,False),('gallop',1,True)):
            stick(g,m,sp,0); go(g,2.2,0); L=[]
            for _ in range(6): go(g,.1,0); L.append(ev(GAP))
            ok(f'{"large" if size else "her"} horse, {nm}',all(abs(q[0])<.02 and .025<q[1]<.06 and abs(q[2])<.03 for l in L for q in l),L[0])
            if not size:
                p=ev("()=>{const v=S.c.horse().stirrups[1].getWorldPosition(new G.V());return [v.x,v.y,v.z,S.c.horse().yaw]}")
                for a in (1.4,.55): look(g,[p[0],p[1]+.1,p[2]],[p[0]+math.sin(p[3]+a)*1.0,p[1]+.18,p[2]+math.cos(p[3]+a)*1.0],36); I.append(grab(g))
        J("G.input.stick=null;G.input.toggleGallop=false"); go(g,3,0); J("G.input.tap.mount=1"); go(g,4,0)
    sheet('feet',I,4,460); done()
if __name__=='__main__': run(fn,700,560,False,None,1)
