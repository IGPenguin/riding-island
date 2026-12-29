"""Picking out all four hooves: the iron has to touch the sole, not the leg. A film of each foot, far and near. OUT/clean_*.jpg"""
from strips import *
TIP="""()=>{const g=S.body.g;if(!g)return null;const F=LU.hoof[g.o[g.n]],M=S.body.M;F.updateWorldMatrix(true,false);M.updateWorldMatrix(true,true);const p=M.localToWorld(new G.V(0,.084,.044)),q=F.worldToLocal(p.clone());
 return {leg:g.o[g.n],p:g.p,tip:q.toArray().map(v=>+v.toFixed(3)),hold:F.worldToLocal(R.hand(g.sd>0?1:0,new G.V(0,0,0))).toArray().map(v=>+v.toFixed(3))}}"""
def fn(g):
    setup(g); ev=g.evaluate; J=lambda js: T(g,js); J("const w=G.wide(200,86);S.items.pick=1;S.save=()=>{};LU.pos.set(w[0],0,w[1]);LU.yaw=0;LU.act=null;LU.speed=0;R.pos.set(w[0]+1.2,0,w[1]+.6);R.yaw=-1.5"); go(g,1)
    print('sole',ev("""()=>{const F=LU.hoof[0],o=[];LU.root.updateMatrixWorld(true);LU.model.traverse(m=>{if(!m.isSkinnedMesh&&!m.isMesh)return;const P=m.geometry.attributes.position;if(!P||!/hoof|horn/i.test(m.name+m.material.name))return;o.push([m.name,m.material.name,P.count])});return o}"""))
    J("S.body.start(LU)")
    for n in range(4):
        for _ in range(60):
            go(g,.25)
            if ev("()=>S.body.g?.p==='hold'"): break
        go(g,.5); far=[]; near=[]; bad=[]
        for k in range(4):
            J("S.body.g&&(S.body.g.t=.6,S.body.g.ph=(S.body.g.ph||0)+1.5)"); go(g,.1); q=ev(TIP)
            if not q: break
            bad.append(q); p=ev("i=>{const F=LU.hoof[i],p=F.localToWorld(new G.V(0,-.09,.02));return p.toArray()}",q['leg']); s=1 if q['leg']%2==0 else -1; b=-1
            look(g,p,[p[0]+s*1.5,p[1]+.45,p[2]-1.1],38); far.append(grab(g)); look(g,p,[p[0]+s*.45,p[1]+.30,p[2]-.55],38); near.append(grab(g))
        ok(f"hoof {bad[0]['leg']}: the iron is on the sole",all(abs(q['tip'][0])<.06 and -.235<q['tip'][1]<-.170 and 0<q['tip'][2]<.125 for q in bad) and all(q['hold'][1]<-.12 for q in bad),[q['tip'] for q in bad]); sheet(f'clean_{n}',far+near,4,460); J("S.body.g.pr=1"); go(g,.3)
    done()
if __name__=='__main__': run(fn,700,560,False,None,1)
