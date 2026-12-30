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
    J("S.body.done()"); go(g,1.2); fence(g,J,ev)
    done()
# issue 9: how far chest, quarters and she herself stay from the rails while the hooves are done
ROOM="""()=>{const D=p=>Math.min(...S.ranch.segs.map(q=>S.ranch.dist(q,p))),f=k=>({x:LU.pos.x+Math.sin(LU.yaw)*k*LU.size,z:LU.pos.z+Math.cos(LU.yaw)*k*LU.size});return [Math.min(...[-.95,-.5,0,.5,.9].map(k=>D(f(k)))),D(R.pos)]}"""
def fence(g,J,ev):
    CASES=[('rump to the rails',.75,0),('nose to the rails',.75,3.14),('along the rails',.7,1.57),('in a corner',.8,.8),('tied to a post',.75,1.57)]
    J("const w=G.wide(200,86);window.W0=w;const P=[[-3.9,0],[-1.3,0],[1.3,0],[3.9,0]];for(let i=0;i<3;i++)S.ranch.add({x:w[0]+P[i][0],z:w[1]},{x:w[0]+P[i+1][0],z:w[1]});for(let i=0;i<3;i++)S.ranch.add({x:w[0]+3.9,z:w[1]+i*2.6},{x:w[0]+3.9,z:w[1]+(i+1)*2.6})")
    for n,(name,d,yaw) in enumerate(CASES):
        x='3.9-.8' if n==3 else '0'
        J(f"if(S.body.g)S.body.done();if(LU.act)S.nature.end(LU);LU.speed=0;LU.sl=LU.bk=0;LU.pos.set(W0[0]+{x},0,W0[1]+{d});LU.yaw={yaw};R.pos.set(LU.pos.x-1.5,0,LU.pos.z+1.8);R.yaw=1.5;S.busy=0"); go(g,.1); a=ev(ROOM); n==4 and J("S.items.lasso=1;S.leads.take(LU,true);LU.lead.tie={x:W0[0]+1.3,z:W0[1],y:LU.pos.y+1}"); J("S.body.start(LU)"); ims=[]; low=[9,9]; feet=0
        for k in range(130):
            go(g,.25); q=ev("()=>S.body.g&&[S.body.g.p,S.body.g.n]")
            if not q: break
            if q[0]=='hold': r=ev(ROOM); low=[min(a,b) for a,b in zip(low,r)]; J("S.body.g.pr=1"); feet+=1; ims.append(shoot(g))
        ok(f'{name}: all four feet, and nobody stands in the fence',feet>3 and low[0]>.30 and low[1]>.22,([round(v,2) for v in a],[round(v,2) for v in low],feet)); n==4 and ok('and it is still tied',ev("()=>!!LU.lead?.tie&&Math.hypot(LU.lead.tie.x-LU.pos.x,LU.lead.tie.z-LU.pos.z)<2.1")); ims and sheet(f'clean_fence{n}',ims[:4],4,460)
    J("S.body.g&&S.body.done();for(const q of [...S.ranch.segs])S.ranch.drop(q);LU.lead&&S.leads.free(LU.lead,true)")
def shoot(g):
    c=g.evaluate("()=>[LU.pos.x,LU.pos.y,LU.pos.z]"); look(g,[c[0],c[1]+.8,c[2]],[c[0]-3.2,c[1]+2.6,c[2]+4.4],44); return grab(g)
if __name__=='__main__': run(fn,700,560,False,None,1)
