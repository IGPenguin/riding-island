# falling trees: crates, fences, other palms, horses under it, her own camp in the way, water
import sys; sys.argv=['x']
from strips import *
import horses
check=ok
def fn(g):
    ev=g.evaluate; setup(g); ev(horses.SET); T(g,"S.save=()=>{};document.body.classList.add('photo');Object.assign(S.items,{axe:1,lasso:1,boards:20});S.tool='axe';G.weather.auto=false;A.forEach(h=>h.pos.x+=900);window.J=0;const j=S.c.jolt;S.c.jolt=k=>{J=Math.max(J,k);j(k)}")
    ev("""()=>{window.PALM=(alone)=>{const l=S.c.solids.filter(o=>o.tree&&!o.tree.cut&&!o.tree.rope&&!o.tree.kit&&Math.hypot(o.x,o.z)<330);const near=(o,r)=>l.filter(q=>q!==o&&Math.hypot(q.x-o.x,q.z-o.z)<r);
      if(alone)return l.find(o=>near(o,13).length===0&&S.c.solids.filter(q=>q!==o&&Math.hypot(q.x-o.x,q.z-o.z)<11).length===0&&G.land.offshore(o.x,o.z)<-14);
      let b=null,m=0;for(const o of l)for(const q of near(o,6)){if(Math.hypot(q.x-o.x,q.z-o.z)<2)continue;const dx=q.x-o.x,dz=q.z-o.z,L=Math.hypot(dx,dz);let n=0;for(const r of near(o,16)){const x=r.x-o.x,z=r.z-o.z,h=(x*dx+z*dz)/L,k=Math.abs(x*dz-z*dx)/L;if(h>1&&k<.35+h*.06)n++}if(n>m){m=n;b=[o,q]}}return b};
      window.STAND=(o,dx,dz)=>{const l=Math.hypot(dx,dz);R.pos.set(o.x-dx/l*1.3,0,o.z-dz/l*1.3);R.yaw=Math.atan2(dx,dz);G.camSet(R.yaw)};
      window.SIDE=(o,d,H,far)=>{const c=G.camera,mx=o.x+d.x*H*.5,mz=o.z+d.z*H*.5;c.position.set(mx+d.z*far,G.land.height(mx,mz)+far*.32+1.2,mz-d.x*far);c.lookAt(mx,G.land.height(mx,mz)+1.6,mz);c.fov=50;c.updateProjectionMatrix();c.updateMatrixWorld()}}""")
    def fell(name,times,far=15,H=8.5):
        T(g,"window.FO.d0={x:Math.sin(R.yaw),z:Math.cos(R.yaw)};S.fell(FO.o)"); I=[]; t0=0
        for x in times:
            sim(g,x-t0,1/60); t0=x; ev("([h,f])=>SIDE(FO.o,S.falling[0]?.d||FO.d||FO.d0,h,f)",[H,far]); ev("()=>{FO.d=S.falling[0]?.d||FO.d;const m=G.camera;const p=m.position.clone(),q=m.quaternion.clone();window.KP=[p,q]}"); I.append(grab(g))
        sim(g,2.5,1/60); sheet('f_'+name,I,len(I)); return ev("()=>({J:+J.toFixed(2),fall:S.falling.length,cut:S.cut.length})")
    q=ev("async()=>{const M=await import('./src/archery.js'),w=S.ward.w.weapon,all=S.ward.all;S.ward.all=false;S.items.cutlass=1;S.ward.w.weapon='cutlass';S.tool='lasso';M.take(S,'axe');const r=[M.carried(S).includes('axe'),M.carried(S).includes('cutlass'),S.tool,S.ward.w.weapon];S.items.cutlass=0;S.ward.w.weapon=w;S.ward.all=all;S.tool='axe';return r}"); check('the axe is a tool whatever blade she wears',q==[True,True,'axe','cutlass'])
    # 1: a crate, a fence and a horse in the way
    ok=ev("()=>{const o=PALM(1);if(!o)return 0;window.FO={o};STAND(o,1,.3);return [o.x,o.z,o.tree.H*o.tree.s]}"); print('lone palm',ok); go(g,.5)
    T(g,"const o=FO.o,d=[Math.sin(R.yaw),Math.cos(R.yaw)],P=h=>[o.x+d[0]*h,o.z+d[1]*h];S.ranch.add?0:0;window.FP=P")
    print(ev("()=>{const P=FP,o=FO.o,q=S.tide.list.find(q=>!q.open&&q.L.k!=='chest')||S.tide.list[0];const d=[Math.sin(R.yaw),Math.cos(R.yaw)],mk=(h)=>{const p=P(h);return {a:{x:p[0]-d[1]*1.6,z:p[1]+d[0]*1.6},b:{x:p[0]+d[1]*1.6,z:p[1]-d[0]*1.6}}};const s=mk(3.4);S.ranch.place?.(s.a,s.b);const b=S.cast.boxes[0];if(b){const p=P(5.4);b.x=p[0];b.z=p[1];b.y=G.land.height(...p);b.G.position.set(b.x,b.y,b.z);b.solid.x=b.x;b.solid.z=b.z}const p=P(6.8);LU.pos.set(p[0],0,p[1]);LU.yaw=1;LU.speed=0;LU.act=null;return [S.ranch.segs.length,!!b,Object.getOwnPropertyNames(Object.getPrototypeOf(S.ranch)).join(' ')]}"))
    go(g,.3); n0=ev("()=>[S.ranch.segs.length,S.cast.boxes.length,S.items.boards]"); r=fell('crate',(.3,1.2,1.7,2.0,2.25,2.6)); check('crate and fence are broken',ev("()=>S.cast.boxes.length")<n0[1]); print(' before',n0,'after',ev("()=>[S.ranch.segs.length,S.cast.boxes.length,S.crack.loot.map(l=>l.label)]"),r,'horse from the trunk',ev("()=>{const [h,l]=S.timber.at(FO.o,FO.d,LU.pos);return [h.toFixed(1),l.toFixed(1)]}"),'flags',ev("()=>['tcrate','tfence','tclose'].filter(k=>S.flags[k])"))
    # 2: one into the next
    ok=ev("()=>{const b=PALM(0);if(!b)return 0;window.FO={o:b[0]};STAND(b[0],b[1].x-b[0].x,b[1].z-b[0].z);return Math.hypot(b[1].x-b[0].x,b[1].z-b[0].z)}"); print('palm next to a palm',ok); go(g,.4); c0=ev("()=>S.cut.length"); r=fell('domino',(.4,1.1,1.6,2.1,2.6,3.4),19); check('a whole row goes down',ev("()=>S.cut.length")-c0>1); print(' went down',ev("()=>S.cut.length")-c0,r,'deed',ev("()=>S.deeds.n?.domino||S.deeds.got?.domino||0"))
    # 3: the camp stands exactly there
    miss=0; tot=0
    for k in range(4):
        q=ev("k=>{const l=S.c.solids.filter(o=>o.tree&&!o.tree.cut&&!o.tree.rope&&!o.tree.kit&&G.land.offshore(o.x,o.z)<-25);const o=l[(k*37+11)%l.length],a=k*1.7,d=new G.V(Math.sin(a),0,Math.cos(a)),H=o.tree.H*o.tree.s;const b={id:'tent',x:o.x+d.x*H*.55,z:o.z+d.z*H*.55};S.builds.push(b);const e=S.timber.aim(o,d,H);S.builds.pop();const [h,s]=S.timber.at(o,e,b);return [+(Math.acos(Math.min(1,d.dot(e)))*57).toFixed(0),+Math.abs(s).toFixed(1)]}",k); print(' tent in the way: turned by',q[0],'degrees, misses it by',q[1],'m')
    done()
run(fn,460,340,False,None,1)
