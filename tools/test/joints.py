# are her arms ever bent in a way no arm can bend? joints.install(g) writes down, for every movement she makes, the angles of
# wrist, forearm, elbow and shoulder; joints.report(g) lists the movements that go past what a real arm does comfortably.
# monkey.py with JOINTS=1 uses it while playing at random; run this file alone for the list of set movements
REC="""()=>{const R=G.rider,V=G.V,D=57.2958,Q=R.root.quaternion.constructor;window.JL={};if(R.arm0)return;R.arm0=R.arm;const v=()=>new V();
 R.angles=function(i){const H=this.H[i],S=H.S,J=this.J,a=J[S+'Arm'],e=J[S+'ForeArm'],h=H.h,sg=i?1:-1,hq=h.q.clone().multiply(h.bq.clone().invert()),y=H.y.clone().applyQuaternion(hq),z=H.z.clone().applyQuaternion(hq),pn=H.x.clone().multiplyScalar(-sg).applyQuaternion(hq),up=e.p.clone().sub(a.p).normalize(),lo=h.p.clone().sub(e.p).normalize(),el=Math.acos(Math.max(-1,Math.min(1,up.dot(lo))))*D;
  const flex=Math.atan2(-lo.dot(pn),lo.dot(z))*D,rad=Math.atan2(-lo.dot(y),Math.hypot(lo.dot(z),lo.dot(pn)))*D; const n0=up.clone().negate().addScaledVector(lo,up.dot(lo)).normalize(),yp=y.clone().addScaledVector(lo,-y.dot(lo)).normalize();const sup=Math.atan2(v().crossVectors(n0,yp).dot(lo),n0.dot(yp))*D*(i?-1:1);
  const tq=this.hips.quaternion.clone().multiply(this.torso.quaternion).invert(),u=up.clone().applyQuaternion(tq),f=lo.clone().applyQuaternion(tq),q=new Q().setFromUnitVectors(new V(0,-1,0),u),r0=new V(0,0,1).applyQuaternion(q),fp=f.clone().addScaledVector(u,-f.dot(u)).normalize(),rot=Math.atan2(v().crossVectors(r0,fp).dot(u),r0.dot(fp))*D*(i?-1:1);
  const T=p=>p.clone().sub(this.hips.position).applyQuaternion(this.hips.quaternion.clone().invert()).sub(this.torso.position).applyQuaternion(this.torso.quaternion.clone().invert()),ip=p=>{const t=T(p);return t.y>-.12&&t.y<.46?Math.hypot(t.x/.150,(t.z+.015)/.112):9};
  return {flex,rad,sup,el,rot,back:Math.atan2(-u.z,-u.y)*D,in:Math.min(ip(h.p),ip(e.p.clone().lerp(h.p,.5))),u,f}};
 R.arm=function(i,dt){this.arm0(i,dt);if(!dt||window.JOFF)return;const c=this.cmd[i],g=this.angles(i),k=(G.mode+' '+this.act+' '+(c.to?'join':c.q?'hold':'swing')+' '+(i?'L':'R')).replace(/\\d+/g,''),o=JL[k]??={n:0,b:0,w:null,mw:0,s:0};o.n++;
  const over=(x,lo,hi)=>Math.max(0,x-hi,lo-x);const E=g.el>22?1:.3,ex={flex:over(g.flex,-52,55),rad:over(g.rad,-32,20),sup:E*over(g.sup,-88,88),rot:g.el>25?over(g.rot,-80,92):0,el:over(g.el,0,142),back:g.back>90||g.back<-170?0:over(g.back,-190,62),in:g.in<1?(1-g.in)*90:0};
  let t=0;for(const q in ex)t+=ex[q]; o.s+=t;if(t>5)o.b++;if(t>o.mw){o.mw=t;o.w={...Object.fromEntries(Object.entries(g).filter(([q,x])=>typeof x==='number').map(([q,x])=>[q,+x.toFixed(q==='in'?2:0)])),why:Object.entries(ex).filter(([q,x])=>x>3).map(([q,x])=>q+' '+x.toFixed(0)).join(', '),sh:this.shape[i]}}};}"""
def install(g): g.evaluate("()=>{window.G=__game;window.S=G.surv;window.R=G.rider}"); g.evaluate(REC)
def report(g,top=60,floor=6):
    L=g.evaluate("()=>Object.entries(JL).map(([k,o])=>[k,o.n,o.b,o.s/o.n,o.mw,o.w])"); L.sort(key=lambda r:-(r[3]+r[4]*.3)); print(len(L),'movements written down')
    for k,n,b,m,mw,w in L[:top]:
        if mw<floor: continue
        print(f"{k:46s} {b:4d}/{n:<5d} mean {m:4.0f} worst {mw:4.0f} | {w['why']} | flex {w['flex']} rad {w['rad']} sup {w['sup']} elbow {w['el']} rot {w['rot']} back {w['back']} in {w['in']} {w['sh']}")
