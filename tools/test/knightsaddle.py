"""The knight's saddle beside the Fallen Knight: where it lies, taken once and only once, also by somebody who took his armour long ago, and there after a reload. OUT/ks_*.jpg"""
from strips import *
def fn(g):
    setup(g,.42); ev=g.evaluate; J=lambda js: T(g,js); J("window.F=S.rpgFinds;S.save0=S.save;S.save=()=>{};S.tool='hands'"); p=ev("()=>F.spots.saddle&&[F.spots.saddle.x,F.spots.saddle.y,F.spots.saddle.z,F.spots.knight.x,F.spots.knight.y,F.spots.knight.z]"); ok('there is a place for it',bool(p),p)
    J(f"LU.pos.set({p[0]}+30,0,{p[2]});R.pos.set({p[0]}+{(p[3]-p[0])*-.25},0,{p[2]}+{(p[5]-p[2])*-.25});R.yaw=0"); go(g,1.2); ev("async()=>{for(let i=0;i<4;i++){await G.render()}}"); I=[]; dx,dz=p[3]-p[0],p[5]-p[2]; l=math.hypot(dx,dz); dx/=l; dz/=l
    J("R.root.visible=false")
    for a,d,h in ((0,2.0,1.1),(1.6,1.9,.9),(3.14,2.2,1.2),(4.6,1.6,.55)): s,c=math.sin(a),math.cos(a); look(g,[p[0],p[1]+.15,p[2]],[p[0]-(dx*c-dz*s)*d,p[1]+h,p[2]-(dz*c+dx*s)*d],44); I.append(grab(g))
    look(g,[p[0]+dx*2.4,p[1]+.6,p[2]+dz*2.4],[p[0]-dx*3.4-dz*2.2,p[1]+2.6,p[2]-dz*3.4+dx*2.2],50); I.append(grab(g)); look(g,[p[0]+dx*2.6,p[1]+.6,p[2]+dz*2.6],[p[0]+dx*2.6-dz*7,p[1]+2.6,p[2]+dz*2.6+dx*7],50); I.append(grab(g)); sheet('ks_place',I,3,620); J("R.root.visible=true")
    if os.environ.get('WHAT')=='look': return
    q=ev("()=>{const s=F.spots.saddle,k=F.spots.knight;return [Math.hypot(s.x-k.x,s.z-k.z),Math.abs(s.y-k.y),Math.min(...S.c.solids.filter(o=>o.r>0).map(o=>Math.hypot(o.x-s.x,o.z-s.z)-o.r))]}"); ok('a few steps off, on the level, in nobody’s way',4<q[0]<8 and q[1]<1.7 and q[2]>.9,[round(v,2) for v in q])
    ground=ev("()=>{const s=F.spots.saddle,M=F.saddleM;M.updateMatrixWorld(true);let lo=9,hi=-9;M.traverse(o=>{if(!o.isMesh)return;const P=o.geometry.attributes.position,v=new G.V();let a=9;for(let i=0;i<P.count;i+=3){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);a=Math.min(a,v.y-G.land.height(v.x,v.z))}lo=Math.min(lo,a);hi=Math.max(hi,a)});return [lo,hi]}"); ok('nothing floats: every part touches the ground',ground[1]<.03 and ground[0]>-.45,[round(v,2) for v in ground])
    lab="()=>S.action()?.label"
    def by(x,z): J(f"R.pos.set({x},0,{z});S.busy=0;R.speed=0"); go(g,.2); return ev(lab)
    near=[by(p[0]+math.sin(a)*1.1,p[2]+math.cos(a)*1.1) for a in (0,1.57,3.14,4.71)]; ok('its button from every side',all(q=='Take the old saddle' for q in near),near); J("F.got.longsword=F.got.shield=F.got.knight=false;F.syncMeshes()"); kn=[by(p[3]+math.sin(a)*1.5,p[5]+math.cos(a)*1.5) for a in (0,1.57,3.14,4.71)]; ok('and his own things keep theirs',all((q or '').startswith('Take the knight') for q in kn),kn)
    g.wait_for_timeout(900); go(g,.5); ok('she wonders about the horse, once',ev("()=>F.seen.saddle===true"))
    # somebody who has taken all the rest, before there was a saddle: an old save knows nothing of it
    q=ev("()=>{F.load({got:{longsword:1,shield:1,knight:1},seen:{knight:1}});return [F.got.saddle,F.saddleM.visible,!!F.got.knight]}"); ok('an old save still finds it',q==[False,True,True],q); J("F.hlT=1;R.pos.x+=200;S.flags.horseless=0;S.busy=0"); go(g,2); ok('and thinks of the horse some day',ev("()=>!!S.flags.horseless"))
    J("window.MK=[];F.marks((...a)=>MK.push(a[3]))"); ok('with a mark for it',ev("()=>MK.includes('The knight’s saddle')"),ev("()=>MK"))
    by(p[0]+.9,p[2]+.6); J("S.action().run()"); go(g,1.5); q=ev("()=>[S.items.sd_knight,F.got.saddle,F.saddleM.visible]"); ok('taken',q==[1,True,False],q); l=by(p[0]+.9,p[2]+.6); ok('and only once',l!='Take the old saddle' and ev("()=>{F.takeSaddle();return S.items.sd_knight}")==1,l)
    J("S.save=S.save0;S.save0()"); g.reload(); g.wait_for_function("()=>window.__game&&__game.ready",timeout=60000); q=ev("()=>{const S=__game.surv,F=S.rpgFinds;return [S.items.sd_knight,F.got.saddle,F.saddleM.visible,F.got.knight]}"); ok('still so after loading',q==[1,True,False,True],q); done()
if __name__=='__main__': run(fn,844,520,False,None,1)
