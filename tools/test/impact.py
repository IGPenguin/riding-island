"""What flies meets what stands: throws at coconuts, arrows into rock, crate, wreck, column, tree, tent; the bell, the fire, horses, a nut on the head."""
import sys,os,math; sys.path.insert(0,os.path.dirname(__file__))
from play import *
JS="""()=>{window.G=__game;window.S=G.surv;window.V=G.rider.pos.constructor;S.c.playing;Object.assign(S.items,{bow:1,arrows:30,stone:20,coconut:20,wood:9});
window.hot=o=>[o.x,o.z];
window.stand=(x,z,d,a=Math.atan2(z,x)+Math.PI)=>{const X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;G.rider.pos.set(X,G.land.height(X,Z),Z);G.rider.yaw=Math.atan2(x-X,z-Z);G.camSet(G.rider.yaw);};
window.loose=(x,y,z,d=6,a=Math.atan2(z,x)+Math.PI,sp=40)=>{const f=new V(x+Math.cos(a)*d,y+.15,z+Math.sin(a)*d),v=new V(x,y,z).sub(f).normalize().multiplyScalar(sp);S.bow.position.copy(f);S.draw=1;S.shoot();const q=S.arrows.at(-1);q.m.position.copy(f);q.v.copy(v);return window.AR=q};
window.state=()=>AR?[AR.stuck?'stuck':S.arrows.includes(AR)?'flying':'gone',AR.on?'palm':AR.host?'host':'',AR.spent?'spent':'',+(AR.fire||0).toFixed(1),[AR.m.position.x,AR.m.position.y-G.land.height(AR.m.position.x,AR.m.position.z),AR.m.position.z].map(v=>+v.toFixed(2)),document.getElementById('think').textContent]:null;
window.marks=[];const m=S.imp.mark;S.imp.mark=function(h,k){marks.push(h.kind);return m.call(this,h,k)};}"""
def fn(g):
    ev=g.evaluate; tour(g,.42); ev(JS); ev("()=>{S.done.fired=1}")
    # throw at a bunch, the thumb does the aiming
    for kind in ('stone','coconut'):
        ev("""k=>{const w=G.wide(212,86);window.P=S.c.solids.filter(o=>o.tree&&S.bunch(o)&&!o.left&&S.bunch(o).y-G.land.height(o.x,o.z)<9.5&&G.land.offshore(o.x,o.z)<-14).sort((a,b)=>Math.hypot(a.x-w[0],a.z-w[1])-Math.hypot(b.x-w[0],b.z-w[1]));window.T0=P[0];const B=S.bunch(T0);S.tool=k;stand(B.x,B.z,Math.max(7,(B.y-G.land.height(T0.x,T0.z))*1.0));G.input.mode='touch';G.input.lasso=true;}""",kind); sim(g,1.2)
        for i in range(50):
            r=ev("()=>{const c=G.camera,B=S.bunch(T0),d=B.clone().sub(c.position).normalize(),f=c.getWorldDirection(new V());G.input.lx-=(Math.atan2(d.x,d.z)-Math.atan2(f.x,f.z))*.25;G.input.ly-=(Math.asin(d.y)-Math.asin(f.y))*.25;const M=S.toss.solve(S.toss.exit(),S.toss.aim(1));return [!!M,+S.c.pitch().toFixed(2),M&&[M.B.x-B.x,M.B.y-B.y,M.B.z-B.z].map(v=>+v.toFixed(1))]}"); sim(g,1/30)
        print(kind,'on target, camera pitch',r); shot(g,'t_'+kind); ev("()=>{G.input.lasso=false}")
        for i in range(16):
            sim(g,.1)
            if ev("()=>T0.left<6"): break
        sim(g,.2); shot(g,'u_'+kind); sim(g,3); print('  left',ev("()=>T0.left"),'still rolling',ev("()=>S.toss.live.map(q=>[+q.t.toFixed(1),+q.v.length().toFixed(2),+(q.p.y-G.land.height(q.p.x,q.p.z)).toFixed(2)])"),'on the ground',ev("()=>(S.nuts||[]).filter(n=>n.k!=='stone').length"),ev("()=>document.getElementById('think').textContent"))
    ev("()=>{for(let i=0;i<3;i++)S.nutsDown(T0,2)}"); sim(g,.1); print('empty',ev("()=>[T0.shaken,T0.tree.bare,S.bunch(T0)]")); shot(g,'bare'); sim(g,2)
    # materials
    ev("()=>{S.tool='bow'}")
    def at(name,find,h,d=6,pic=False):
        q=ev(f"()=>{{const o=({find})();if(!o)return null;stand(o.x,o.z,d_={d}+4);window.O=o;return [o.x,G.land.height(o.x,o.z)+({h}),o.z]}}".replace('d_=',''))
        if not q: print(name,'- not found'); return
        sim(g,1.5); ev("()=>{G.render();marks.length=0}"); ev(f"q=>{{loose(q[0],q[1],q[2],{d})}}",q); sim(g,1.7); a=ev("()=>[...marks]"); s=ev("()=>state()"); print(name.ljust(16),a,s)
        if pic:
            p=s[4]; y=ev("p=>AR.m.position.y",p); f=ev("()=>[G.rider.pos.x,G.rider.pos.z]"); l=math.hypot(f[0]-p[0],f[1]-p[2]) or 1; close(g,name,[p[0],y,p[2]],[p[0]+(f[0]-p[0])/l*2.2+.8,y+.7,p[2]+(f[1]-p[2])/l*2.2+.8],45)
    C="S.c.solids"
    at('rock',f"()=>{C}.filter(o=>!o.tree&&!o.fell&&!o.h&&o.r>.8&&o.r<2.6&&!o.big&&!o.cave&&Math.hypot(o.x,o.z)>110&&G.land.offshore(o.x,o.z)<-12&&G.surv.imp.rock?.(o)!==0)[4]",.35,6,True)
    at('column',f"()=>{C}.filter(o=>o.h>4&&!o.cave)[2]",1.6,5,True)
    at('jungle tree',f"()=>{C}.filter(o=>o.fell&&!o.fell.kit?.whole&&o.r>.35)[4]",1.4,5,True)
    at('crate',"()=>S.cast.boxes.find(b=>b.solid)",.35,5,True)
    ev("()=>{const b=S.cast.boxes.find(b=>Math.hypot(b.x-O.x,b.z-O.z)<.1);if(b){b.G.removeFromParent();S.cast.boxes.splice(S.cast.boxes.indexOf(b),1)}}"); sim(g,1.4); print('  crate gone:',ev("()=>state()"))
    at('mast',"()=>{const p=S.cast.mast.localToWorld(new V(0,2,0));window.MH=p.y-G.land.height(p.x,p.z);return p}","MH",5,True)
    # camp
    ev("()=>{const w=G.wide(212,86);window.Q=w;S.place('fire',w[0],w[1],0,90);S.place('tent',w[0]+5,w[1],.6,0);S.place('bell',w[0]-4,w[1]+3,0,0);S.place('fire',w[0]+3,w[1]-7,0,0);for(const o of S.c.solids)if(o.tree&&Math.hypot(o.x-w[0],o.z-w[1])<9)o.tree.cut=true}")
    at('tent',"()=>({x:Q[0]+5,z:Q[1]})",1.0,5,True)
    at('bell post',"()=>({x:Q[0]-4,z:Q[1]+3})",1.0,5)
    ev("()=>{const b=S.builds.find(b=>b.id==='bell'),o=S.imp.bellAt(b);stand(o.x,o.z,13);window.BL=b;const f=o.clone().add(new V(9,.3,6));S.bow.position.copy(f);S.draw=1;S.shoot();window.AR=S.arrows.at(-1);AR.m.position.copy(f);AR.v.copy(o.clone().sub(f).normalize().multiplyScalar(40));AR.v.y+=.9}"); sim(g,.4); print('bell',ev("()=>[BL.toll,state()]")); sim(g,1)
    ev("()=>{BL.toll=0;const o=S.imp.bellAt(BL);S.tool='stone';const f=o.clone().add(new V(-6,0,4));S.toss.throw(S.toss.to(f,{B:o,t:.5}),1,'stone');S.toss.live.at(-1).p.copy(f)}"); sim(g,.7); print('bell, stone',ev("()=>BL.toll"))
    ev("()=>{S.tool='bow';const f=S.builds.find(b=>b.id==='fire'&&b.fuel>0);stand(f.x,f.z,4);window.FX=f;const y=f.G.position.y+.6;loose(f.x,y,f.z,5,Math.PI,34)}"); sim(g,.2); print('through the fire',ev("()=>state()")); p=ev("()=>[AR.m.position.x,AR.m.position.y,AR.m.position.z]"); close(g,'flame',p,[p[0],p[1]+.5,p[2]+3],50); sim(g,1); print('  then',ev("()=>state()"))
    ev("()=>{const f=S.builds.filter(b=>b.id==='fire').at(-1);window.F2=f;loose(f.x,f.G.position.y+.25,f.z,2,Math.PI,30);AR.fire=9}"); sim(g,.8); print('cold fire',ev("()=>[F2.fuel,state()]"))
    ev("()=>{const f=FX;S.toss.throw(new V(0,0,0),1,'coconut');S.toss.live.at(-1).p.set(f.x,f.G.position.y+1.6,f.z)}"); sim(g,.5); shot(g,'spit')
    # animals
    print('horse barred',ev("()=>{const H=S.c.herd().find(h=>h.root.visible)||S.c.herd()[0];stand(H.pos.x,H.pos.z,7);G.input.lasso=true;return H.name||'wild'}")); sim(g,.9); ev("()=>{const H=S.c.herd().slice().sort((a,b)=>a.pos.distanceTo(G.rider.pos)-b.pos.distanceTo(G.rider.pos))[0];window.HH=H}")
    for _ in range(30): ev("()=>{const c=G.camera,d=HH.pos.clone();d.y+=1.2;d.sub(c.position).normalize();const f=c.getWorldDirection(new V());G.input.lx-=(Math.atan2(d.x,d.z)-Math.atan2(f.x,f.z))*.3;G.input.ly-=(Math.asin(d.y)-Math.asin(f.y))*.3}"); sim(g,1/30)
    n=ev("()=>S.items.arrows"); print('  ring',ev("()=>document.getElementById('aim').className")); shot(g,'horse'); ev("()=>{G.input.lasso=false}"); sim(g,.3); print('  arrows kept',ok('no arrow at a horse',ev("()=>S.items.arrows")==n),ev("()=>document.getElementById('think').textContent"))
    ev("()=>{const A=S.c.animals().goats.find(q=>!q.friend&&!q.kid);window.GO=A;stand(A.pos.x,A.pos.z,24);window.D0=[A.pos.x,A.pos.z]}"); sim(g,.5); ev("()=>{const p=GO.pos.clone();p.x+=2;S.imp.stir(p,1)}"); sim(g,1.5); print('goat ran',ev("()=>+Math.hypot(GO.pos.x-D0[0],GO.pos.z-D0[1]).toFixed(1)"))
    # a nut on the head, one kicked along
    ev("()=>{const w=Q;G.rider.pos.set(w[0]+1,G.land.height(w[0]+1,w[1]+9),w[1]+9);G.rider.speed=0;S.toss.drop('coconut',new V(G.rider.pos.x+.05,G.rider.pos.y+4,G.rider.pos.z),new V())}"); sim(g,.75); print('head',ev("()=>document.getElementById('think').textContent")); shot(g,'ow'); sim(g,3)
    ev("()=>{const R=G.rider;S.toss.drop('coconut',new V(R.pos.x+Math.sin(R.yaw)*2.5,R.pos.y+.3,R.pos.z+Math.cos(R.yaw)*2.5),new V())}"); sim(g,2.5); n=ev("()=>[S.nuts.length,S.nuts.at(-1).x,S.nuts.at(-1).z]"); ev("()=>{G.camSet(G.rider.yaw);G.input.stick={id:1,x:0,y:0,dx:0,dy:-1}}"); sim(g,1.4); ev("()=>{G.input.stick={id:null,x:0,y:0,dx:0,dy:0}}"); sim(g,2.5); m=ev("()=>[S.nuts.length,S.nuts.at(-1).x,S.nuts.at(-1).z]"); print('kicked',round(math.hypot(m[1]-n[1],m[2]-n[2]),2),'m, still',m[0],'of',n[0])
    done()
if __name__=='__main__': run(fn,844,390,True,None,1.3)
