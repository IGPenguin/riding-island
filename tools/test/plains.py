# life on the plains: how much of the grass has an animal near, pictures of herds near and far, stampede, bull, driving into a pen, hunting, saving: out/plains_*.jpg  (WHAT="map views run bull pen rope hunt save")
import os,json,base64
import numpy as np,cv2
from play import *
W=os.environ.get('WHAT','map views run bull pen rope hunt save').split(); BAD=[]
def ok(n,c,x=''): print('  ok ' if c else '  !! ',n,x); c or BAD.append(n)
SET="""()=>{const G=window.G=__game,S=window.S=G.surv,R=window.R=G.rider,Q=window.Q=S.plains;S.rest=null;S.busy=0;S.save=()=>{};document.getElementById('start')?.remove();G.weather.pin('sun');window.V=R.pos.constructor;window.LU=G.herd.find(h=>h.tame)||G.herd[0];LU.wild=false;LU.tame=true;LU.bond=200;LU.age=3;LU.jel=0;
  window.go=(n,f)=>{for(let i=0;i<n;i++){f?.(i);G.step(1/30)}};window.oxh=i=>Q.H.filter(h=>h.k==='ox')[i];window.at=(h,d,a=0)=>{const x=h.x+Math.sin(a)*d,z=h.z+Math.cos(a)*d;R.pos.set(x,G.land.height(x,z),z);R.yaw=a+Math.PI;G.camSet(R.yaw)};
  window.freecam=(x,y,z,X,Y,Z,f)=>{const C=G.camera;C.position.set(x,y,z);C.fov=f||40;C.updateProjectionMatrix();C.lookAt(X,Y,Z);C.updateMatrixWorld(true)};go(8)}"""
def grab(g,w=640): s=g.evaluate("()=>{__game.render();return document.getElementById('view').toDataURL('image/jpeg',.92)}"); im=cv2.imdecode(np.frombuffer(base64.b64decode(s.split(',')[1]),np.uint8),1); return cv2.resize(im,(w,int(w*im.shape[0]/im.shape[1])))
def sheet(n,L,k): 
    while len(L)%k: L.append(L[-1]*0)
    cv2.imwrite(f'{OUT}/plains_{n}.jpg',np.vstack([np.hstack(L[i:i+k]) for i in range(0,len(L),k)]))
PEN="""()=>{const h=oxh(0),x=h.x,z=h.z+16,s=7,P=[[-s,0],[-1.6,0],[1.6,0],[s,0],[s,14],[-s,14]];const A=(a,b,g)=>S.ranch.add({x:x+a[0],z:z+a[1]},{x:x+b[0],z:z+b[1]},g);A(P[0],P[1]);A(P[1],P[2],1);A(P[2],P[3]);A(P[3],P[4]);A(P[4],P[5]);A(P[5],P[0]);S.ranch.survey();const q=S.ranch.segs.find(q=>q.gate);q.open=true;window.GATE=q;h.t=1e9;return S.ranch.pens.map(p=>[p.id,Math.round(p.area)])}"""
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(SET); print('    herds',ev("()=>Q.H.map(h=>h.k+(h.L?.length||0)+'@'+Math.round(h.x)+','+Math.round(h.z)).join(' ')"),'pastures',ev("()=>Q.P.length"),'far shapes',ev("()=>[...Q.D.ox.M,...Q.D.goat.M].map(q=>q.m.geometry.index.count/3)"))
    if 'map' in W:
        P=np.array(ev("""()=>{const L=G.land,an=[];for(const h of G.herd)an.push([h.pos.x,h.pos.z]);for(const g of S.c.animals().goats)an.push([g.pos.x,g.pos.z]);for(const o of Q.oxen)an.push([o.pos.x,o.pos.z]);const P=[];for(let x=-760;x<=760;x+=10)for(let z=-760;z<=760;z+=10){if(L.offshore(x,z)>-12||Math.hypot(x,z)<190)continue;if(Math.hypot(L.height(x+3,z)-L.height(x-3,z),L.height(x,z+3)-L.height(x,z-3))/6>.3)continue;let d=1e9;for(const a of an)d=Math.min(d,Math.hypot(a[0]-x,a[1]-z));P.push(d)}return P}"""))
        q={d:round(100*float((P<d).mean())) for d in (40,60,90,120,160)}; print('    % of the plains with an animal within',q); ok('hardly any empty grass',q[120]>=85 and q[90]>=65)
    if 'views' in W:
        L=[]
        for i in range(4): ev("i=>{const h=oxh(i);at(h,15,i*1.7);go(60)}",i); L.append(grab(g))
        for d in (45,95,160): ev("d=>{const h=oxh(1);at(h,d,2.2);go(40)}",d); L.append(grab(g))
        ev("()=>{const h=Q.H.find(h=>h.k==='goat'&&h.L.length>3),c=h.chief;R.pos.set(c.pos.x+9,0,c.pos.z+6);R.yaw=Math.atan2(-9,-6);G.camSet(R.yaw);go(50)}"); L.append(grab(g)); sheet('views',L,4)
        print('    drawn',ev("()=>{const r=G.renderer||G.post?.renderer;return [Q.D.ox.M.map(q=>q.n),Q.D.goat.M.map(q=>q.n)]}"))
    if 'run' in W:
        ev("()=>{const h=oxh(0);at(h,30);R.pos.x+=2;LU.pos.set(R.pos.x+1.4,0,R.pos.z);S.nature.end?.(LU);LU.act=null;go(6);G.input.tap.mount=1;go(110)}"); print('    mode',ev("()=>G.mode")); L=[]; r=ev("()=>{const h=oxh(0);window.H0=[h.x,h.z];const p=LU.pos,a=Math.atan2(h.x-p.x,h.z-p.z);LU.yaw=a;G.camSet(a);G.input.mode='touch';G.input.poll=()=>{G.input.x=0;G.input.y=1;G.input.gallop=true};return a}")
        for i in range(8): ev("()=>go(18)"); L.append(grab(g))
        sheet('run',L,4); r=ev("()=>{const h=oxh(0);return [+Math.hypot(h.x-H0[0],h.z-H0[1]).toFixed(1),+h.run.toFixed(1),h.L.map(o=>+o.v.toFixed(1))]}"); print('    after five seconds',r); ok('they ran',r[0]>5 and sorted(r[2])[len(r[2])//2]>4); ev("()=>{G.input.x=G.input.y=0;G.input.gallop=false;G.input.poll=()=>{};LU.speed=0;go(20);G.input.tap.mount=1;go(80)}")
    if 'bull' in W:
        L=[]; r=ev("()=>{const h=oxh(1),b=h.L[0];b.rest=0;h.peace=0;R.pos.set(b.pos.x+5.5,0,b.pos.z);R.yaw=-1.57;G.camSet(-1.9);const T=[];window.T_=T;return b.sex}")
        ks=[]
        for i in range(20): ev("()=>go(16)"); ks.append(ev("()=>{const b=oxh(1).L[0];return (b.mad?.k||'-')+b.pos.distanceTo(R.pos).toFixed(1)}")); L.append(grab(g))
        print('    bull',ks); sheet('bull',L,4); ok('he says so, comes, and stops',any(k.startswith('go') for k in ks) and any(k.startswith('stop') for k in ks))
    if 'pen' in W:
        print('    pen',ev(PEN)); ev("()=>{const h=oxh(0);h.L.forEach((o,i)=>{o.pos.set(h.x+(i%3-1)*2.2,0,h.z+(i/3|0)*2.4-3);o.spot.copy(o.pos)});h.z-=0;R.pos.set(h.x,0,h.z-13);LU.pos.set(h.x+1.4,0,h.z-13);LU.act=null;S.tool=null;go(6);G.input.tap.mount=1;go(110);LU.yaw=0;G.camSet(0);G.input.poll=()=>{const h=Q.H.find(h=>h.k==='ox'),p=LU.pos,o=h.L.filter(o=>!S.ranch.pen(o.pos)).sort((a,b)=>a.pos.z-b.pos.z)[0];const tx=o?o.pos.x:p.x,a=Math.atan2(tx-p.x+(tx-GATE.G.position.x)*.8,(o?o.pos.z:p.z)-p.z);G.camSet(a);G.input.x=0;G.input.y=o&&o.pos.distanceTo(p)>4.5?.42:0;G.input.gallop=false}}")
        L=[]; n=[]
        for i in range(24):
            ev("()=>go(45)"); n.append(ev("()=>oxh(0).L.filter(o=>S.ranch.pen(o.pos)).length+(Q.mineH[0]?.L.length||0)"))
            if i%3==0: L.append(grab(g))
            if n[-1]>=ev("()=>Q.H[0].L.length"): break
        sheet('pen',L,4); print('    inside',n,ev("()=>G.mode")); ok('most of them went in',max(n)>=4); r=ev("()=>{G.input.poll=()=>{};G.input.x=G.input.y=0;GATE.open=false;go(70);return [Q.mineH.map(h=>h.L.length),oxh(0).L.length,!!S.flags.oxmine,S.plains.data().o.length]}"); print('    gate shut',r); ok('those inside are hers',r[0] and r[0][0]>=4)
    if 'save' in W and 'pen' in W:
        r=ev("()=>{const d=JSON.parse(JSON.stringify(Q.data())),n=Q.oxen.length;for(const o of [...Q.oxen])o.root.removeFromParent();Q.oxen.length=0;Q.H.length=0;Q.saved=d;Q.build();return [d.o.length,Q.mineH.reduce((a,h)=>a+h.L.length,0),n,Q.oxen.length,new Set(Q.oxen.map(o=>o.id)).size,S.ranch.data().goats.length]}"); print('    saved, loaded',r); ok('her oxen are still hers, nobody twice',r[0]==r[1] and r[2]==r[3]==r[4]); ok('goats that belong to nobody are not in the save',r[5]<24)
    if 'rope' in W:
        L=[]
        for who,ride_ in (('f',0),('f',1),('m',1)):
            ev("([who,r])=>{if(G.mode==='ride'){G.input.poll=()=>{};LU.speed=0;G.input.tap.mount=1;go(90)}const h=Q.H.filter(h=>h.k==='ox'&&!h.own&&h.L.some(o=>o.sex===who&&!o.kid&&!o.friend)).at(who==='m'?-1:0),o=window.O=h.L.find(o=>o.sex===who&&!o.kid&&!o.friend);h.run=0;h.fr=0;R.pos.set(o.pos.x+9,0,o.pos.z);LU.pos.set(R.pos.x+1.3,0,R.pos.z);LU.act=null;S.items.lasso=1;S.tool='lasso';go(4);if(r){G.input.tap.mount=1;go(110)}const p=S.c.me();G.camSet(Math.atan2(o.pos.x-p.x,o.pos.z-p.z));R.yaw=G.mode==='walk'?S.c.camYaw():R.yaw;G.input.poll=()=>{const c=S.c.combo();G.input.x=G.input.y=0;G.input.pull=!!(c&&c.type==='rope'&&!c.bolt)};go(2)}",[who,ride_]); lab=ev("()=>document.getElementById('bAct').textContent.trim()"); t=ev("()=>{const m=S.c.me();window.M0=[m.x,m.z];S.c.throwLasso();/* whoever stands best in the way */const Z=S.c.combo()?.target;if(Z?.rig?.ox)window.O=Z;let n=0,d=0,shot=0;while(n<2400&&!O.lead&&!(n>90&&!S.c.combo())){go(3);n+=3;const c=S.c.combo();if(c?.type==='rope'&&c.t>1.2&&!shot){shot=n;break}}return [n/30,!!O.lead,S.c.combo()?.type||'-']}"); L.append(grab(g))
            r=ev("()=>{let n=0;while(n<2700&&!O.lead&&S.c.combo()){go(3);n+=3}const m=S.c.me();return [n/30,!!O.lead,+Math.hypot(m.x-M0[0],m.z-M0[1]).toFixed(1),said_()]}") if False else ev("()=>{let n=0;while(n<2700&&!O.lead&&S.c.combo()){go(3);n+=3}const m=S.c.me();return [+(n/30).toFixed(1),!!O.lead,+Math.hypot(m.x-M0[0],m.z-M0[1]).toFixed(1)]}"); print('    lasso',who,'riding' if ride_ else 'on foot',lab,t,'until calm, caught, dragged',r); ok('caught and on the rope',r[1])
            q=ev("()=>{const m=S.c.me(),x=m.x,z=m.z;G.input.poll=()=>{G.input.x=0;G.input.y=.5;G.input.pull=false};G.camSet(S.c.camYaw()+2.6);go(260);const p=S.c.me();G.input.poll=()=>{G.input.x=G.input.y=0};go(20);return [+Math.hypot(p.x-x,p.z-z).toFixed(1),+O.pos.distanceTo(p).toFixed(1),!!O.lead]}"); print('    walked, it is behind by',q); ok('it follows',q[0]>5 and q[1]<6 and q[2]); L.append(grab(g)); r=ev("()=>{S.leads.letGo();go(70);return [!!O.lead,O.friend,Q.data().o.some(q=>q[0]===O.id),Q.mineH.filter(h=>h.L.includes(O)).length]}"); ok('let go, it stays hers',r==[False,True,True,1],r)
        sheet('rope',L,3)
    if 'hunt' in W:
        ev("()=>{const p=G.mode;if(p==='ride'){G.input.tap.mount=1;go(80)}S.items.bow=1;S.items.arrows=20;S.items.meat=0;S.tool='bow';const h=oxh(2)||oxh(1),o=window.O=h.L.find(o=>o.sex==='f'&&!o.kid);for(const q of h.L)if(q!==o)q.pos.x-=9;R.pos.set(o.pos.x+12,0,o.pos.z);go(10)}"); L=[]
        r=ev("""()=>{const out=[];for(let k=0;k<6&&!O.dead;k++){S.draw=1;S.bow.position.copy(R.pos).setY(R.pos.y+1.4);R.pos.set(O.pos.x+11,0,O.pos.z);go(1);const n=S.arrows.length;S.shoot();const a=S.arrows.at(-1),S_=O.root.scale.x,q=new V(O.pos.x+Math.sin(O.yaw)*O.v*.2,O.pos.y+.52*S_,O.pos.z+Math.cos(O.yaw)*O.v*.2);a.m.position.set(O.pos.x+9,O.pos.y+1.3,O.pos.z);a.v.copy(q.sub(a.m.position).normalize().multiplyScalar(40));go(12);out.push([O.hurt||0,!!O.dead,+O.pos.distanceTo(R.pos).toFixed(0)])}return out}"""); print('    arrows',r); ok('three arrows',r[-1][1] and r[-1][0]==3); ev("()=>{R.pos.set(O.pos.x+2.4,0,O.pos.z+1.2);R.yaw=Math.atan2(-2.4,-1.2);G.camSet(R.yaw+.5);S.tool=null;go(50)}"); L.append(grab(g)); r=ev("()=>{const a=S.action(),l=a?.label;const n=Q.oxen.length;a?.run();go(60);return [l,S.items.meat,S.items.hide,n-Q.oxen.length,Q.data().d.length]}"); print('    ',r); ok('meat',r[0]=='Gather meat' and r[1]>=6 and r[3]==1); L.append(grab(g)); sheet('hunt',L,2)
        r=ev("()=>{const h=Q.H.find(h=>h.k==='ox'&&!h.own&&h.L[0]?.sex==='m'),b=h.L[0];R.pos.set(b.pos.x+12,0,b.pos.z);const f=S.food=.8;h.fr=0;S.arrow=null;const m={position:new V(b.pos.x,1,b.pos.z)};S.draw=1;S.shoot();const a=S.arrows.pop();Q.hit(b,a);let n=0;const T=[];while(S.food>f-.1&&n<300){go(1);if(n%25===0)T.push([b.mad?.k,+(b.mad?.t||0).toFixed(1),+b.pos.distanceTo(R.pos).toFixed(1),+b.v.toFixed(1),+h.run.toFixed(1),G.mode]);n++}return [n/30,+S.food.toFixed(2),T]}"); print('    a bull that was hit',r); ok('he gets even',r[1]<.75)
    print('problems',BAD)
run(fn,725,331,True)
