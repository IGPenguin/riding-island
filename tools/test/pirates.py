"""The crews that raid the island. WHAT="look raid fight save beaches" (any of them), SEED, OUT. look: six of them close up beside her; raid: one from the sail to the last oar, with
pictures; fight: every movement as strips of frames; save: reload in the middle; beaches: many raids, many beaches, prints problems."""
import sys,os,math,json; sys.path.insert(0,os.path.dirname(__file__))
from play import *
from strips import grab,sheet,CAM
WHAT=os.environ.get('WHAT','look').split(); SEED=int(os.environ.get('SEED','7'))
BOOT="""seed=>{window.G=__game;window.S=G.surv;window.P=S.pirates;let s=seed;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<9;i++)Math.random();return P.crew.load()}"""
def start(g,tod=.42,seed=SEED):
    tour(g,tod); g.evaluate(BOOT,seed); g.wait_for_function("()=>P.crew.ready",timeout=20000)
def raid(g,a=None):
    g.evaluate("a=>{P.nextDay=0;P.spawnNow(a??undefined);P.crew.now()}",a)
def until(g,cond,most=240,dt=1/20):
    """steps the game until cond holds; returns seconds"""
    return g.evaluate("([c,n,dt])=>{const f=new Function('return '+c);let i=0;for(;i<n&&!f();i++)G.step(dt);return +(i*dt).toFixed(1)}",[cond,int(most/dt),dt])
def view(g,n,at,frm,f=42): close(g,n,at,frm,f)
def spot(g,i):
    return g.evaluate("i=>{const p=P.raid.crew[i];return [p.pos.x,p.pos.y,p.pos.z,p.yaw]}",i)
def around(g,n,x,y,z,yaw,d=2.6,h=.5,side=.5,f=38,up=1.05):
    s,c=math.sin(yaw+side),math.cos(yaw+side); view(g,n,[x,y+up,z],[x+s*d,y+up+h,z+c*d],f)
def look(g):
    start(g); ev=g.evaluate; raid(g); ev("""()=>{const w=G.wide(200,86);G.rider.pos.set(w[0],0,w[1]);G.rider.yaw=0;const r=P.raid;r.phase='camp';r.stay=1e9;r.crew.forEach((p,i)=>{p.onBoat=false;p.pos.set(w[0]+1.1+i*.95,0,w[1]);p.yaw=0});P.step=function(p,r,dt,t){p.pos.y=G.land.height(p.pos.x,p.pos.z);p.sus=0;this.place(p);this.animatePirate(p,dt,t,1)}}"""); sim(g,1.2)
    x,y,z=ev("()=>[G.rider.pos.x,G.rider.pos.y,G.rider.pos.z]"); n=ev("()=>P.raid.crew.length"); print(ev("()=>P.raid.crew.map(p=>p.kind+' '+p.look.face+' '+JSON.stringify(p.look.w)).join('\\n')"))
    for t,s in (('front',1),('back',-1)): view(g,'look_'+t,[x+n*.5,y+.95,z],[x+n*.5,y+1.35,z+s*(2.4+n*.62)],40)
    for i in range(n): px,py,pz,a=spot(g,i); h=py+1.60*ev("i=>P.raid.crew[i].tall",i); view(g,f'look_h{i}',[px,h,pz],[px+.28,h+.03,pz+.80],30)
def whole(g):
    start(g); raid(g,float(os.environ['A']) if 'A' in os.environ else None); ev=g.evaluate
    ev("()=>{const r=P.raid,a=r.a+.09,q=r.r-24;G.rider.pos.set(Math.cos(a)*q,0,Math.sin(a)*q)}")
    def boat(n,d=9,h=3,sd=.9):
        x,z,y,yaw=ev("()=>[P.raid.bx,P.raid.bz,P.raid.boat.group.position.y,P.raid.boatYaw]"); s,c=math.sin(yaw+sd),math.cos(yaw+sd); view(g,n,[x,y+1.0,z],[x+s*d,y+h,z+c*d],44)
    print('to the last cable',until(g,"P.raid.s>.55")); boat('r1_sail',14,3.4); print('oars',until(g,"(1-P.raid.s)*P.raid.len<26")); boat('r2_row',7,2.6,.8); boat('r2_rowb',5.5,2.2,2.4); boat('r2_rowc',3.6,1.9,1.75); sim(g,.9); boat('r2_rowd',3.6,1.9,1.75)
    print('on the sand',until(g,"P.raid.phase=='land'&&P.raid.t>2.2")); boat('r3_land',9,3,.5); print('march',until(g,"P.raid.phase=='march'&&P.raid.lug&&P.raid.lug.has&&P.raid.t>4"))
    i=ev("()=>P.raid.crew.indexOf(P.raid.lug)"); x,y,z,a=spot(g,i); around(g,'r4_lug',x,y,z,a,4.6,.8,.7,42); print('bury',until(g,"P.raid.phase=='bury'&&P.raid.dug>14")); x,z=ev("()=>[P.raid.digX,P.raid.digZ]"); y=ev("([x,z])=>G.land.height(x,z)",[x,z]); an=ev("()=>P.raid.a"); view(g,'r5_dig',[x,y+.7,z],[x-math.cos(an)*5+2,y+2.2,z-math.sin(an)*5],44)
    print('camp',until(g,"P.raid.phase=='camp'&&P.raid.t>22")); x,z=ev("()=>P.raid.fire?[P.raid.fire.x,P.raid.fire.z]:[P.raid.digX,P.raid.digZ]"); view(g,'r6_camp',[x,y+.9,z],[x-math.cos(an)*4.6,y+2.0,z-math.sin(an)*4.6+1.5],46); print('board',until(g,"P.raid.phase=='board'&&P.raid.t>9")); boat('r7_board',9,3,2.4); print('out',until(g,"P.raid.phase=='out'&&P.raid.t>9")); boat('r8_out',9,3,2.2); print('gone',until(g,"!P.raid"),'mounds',ev("()=>P.treasures.map(m=>[m.dug,m.seen])"),'left',ev("()=>P.group.children.length"))
# what one of them does, second by second: seconds, pictures, which kind, how far round him the camera stands, code run every frame (p, u: seconds, q: 0..1 of it)
MOVES={
 'walk':(1.1,8,'cutlass',1.57,"p.v=p.speed=1.6"),'run':(.7,8,'brute',1.57,"p.v=p.speed=3.6;p.alerted=1"),'side':(1.2,8,'cutlass',.4,"p.v=p.speed=1.35;p.moveYaw=p.yaw+1.57;p.alerted=1"),'back':(1.2,8,'machete',1.2,"p.v=p.speed=1.35;p.moveYaw=p.yaw+3.14;p.alerted=1"),
 'slash':(1.1,10,'cutlass',.75,"p.alerted=1;p.windupDur=.62;BLOW(p,u-.05,.62)"),'slashb':(1.1,10,'cutlass',.75,"p.alerted=1;p.alt=1;p.windupDur=.62;BLOW(p,u-.05,.62)"),'chop':(1.5,10,'brute',.75,"p.alerted=1;p.windupDur=.95;BLOW(p,u-.05,.95)"),'thrust':(1.25,10,'pike',.95,"p.alerted=1;p.windupDur=.72;BLOW(p,u-.05,.72)"),
 'bow':(2.1,10,'archer',.9,"p.alerted=1;p.aimT=u<1.05?u+.01:0;p.loadT=u>=1.05&&u<1.85?1.85-u:0"),'xbow':(2.9,10,'crossbow',.9,"p.alerted=1;p.aimT=u<1.25?u+.01:0;p.loadT=u>=1.25&&u<2.75?2.75-u:0"),'guard':(.7,6,'cutlass',.6,"p.alerted=1;p.guardT=u>.15&&u<.55?1:0"),
 'hurt':(.6,6,'machete',1.1,"p.alerted=1;p.hitFrom=0;p.flinch=u>.1?Math.max(0,.52-u):0"),'hurts':(.6,6,'brute',.5,"p.alerted=1;p.hitFrom=1.5;p.flinch=u>.1?Math.max(0,.52-u):0"),'kneel':(1.6,8,'cutlass',.9,"p.alerted=1;p.staggerT=1.7-u"),'caught':(.8,6,'machete',.5,"p.lassoed=1"),
 'dig':(1.6,10,'machete',1.0,"p.digging=true"),'lug':(1.1,8,'brute',1.0,"p.v=p.speed=1.45;p.lug=p.has=true;P.raid.phase='march';P.raid.lug=p"),'warm':(2,6,'pike',.8,"p.do='warm'"),'talk':(3,8,'cutlass',.6,"p.do='talk'"),'scan':(4,8,'machete',.6,"p.do='scan'"),'search':(2,8,'cutlass',.8,"p.do='search';p.v=p.speed=1"),
 'fall':(1.2,8,'cutlass',1.4,"p.state='dead';p.fallWay=1;p.fallT=q*1.15>1?1:q*1.15"),'fallf':(1.2,8,'machete',1.4,"p.state='ko';p.fallWay=-1;p.fallT=q*1.15>1?1:q*1.15"),'tied':(3,8,'brute',.4,"if(p.state!=='tied')P.tie(p);p.fallT=1"),'tiedb':(3,6,'cutlass',2.9,"if(p.state!=='tied')P.tie(p);p.fallT=1")}
def fight(g):
    start(g); raid(g); ev=g.evaluate; import cv2
    ev("""()=>{window.BLOW=(p,u,w)=>{p.windup=p.swingT=p.recover=0;if(u<0)return;if(u<w)p.windup=w-u;else if(u<w+.36)p.swingT=w+.36-u;else if(u<w+.71)p.recover=w+.71-u};const w=window.W0=[P.raid.digX,P.raid.digZ];G.rider.pos.set(w[0],0,w[1]+7);const r=P.raid;r.phase='camp';r.stay=1e9;P.notice=P.perceive=P.phase=()=>{};
    for(const k of ['cutlass','archer','crossbow','pike','machete','brute'])if(!r.crew.some(p=>p.kind===k)){const p=P.makePirate(k,0,0);p.seatIdx=r.crew.length;r.crew.push(p)}P.crew.now();r.crew.forEach(p=>{p.onBoat=false;p.Y=P.killPirate});
    P.step=function(p,r,dt,t){p.root.visible=p===window.X;if(p!==window.X)return;window.U+=dt;const u=U,q=u/DUR;p.windup=p.swingT=p.recover=p.aimT=p.loadT=p.flinch=p.staggerT=p.guardT=p.lassoed=0;p.v=p.speed=0;p.do=null;p.alerted=false;p.digging=false;p.moveYaw=p.yaw;if(U>=0)DO(p,u,q);if(p.v){p.pos.x+=Math.sin(p.moveYaw)*p.v*dt;p.pos.z+=Math.cos(p.moveYaw)*p.v*dt}p.pos.y=G.land.height(p.pos.x,p.pos.z);this.place(p);this.animatePirate(p,dt,t,3)}}""")
    names=os.environ.get('M','').split() or list(MOVES)
    for n in names:
        sec,k,kind,side,js=MOVES[n]; ev("([k,js,d])=>{const r=P.raid,p=window.X=r.crew.find(p=>p.kind===k&&p.state==='alive')||r.crew.find(p=>p.kind===k);p.state='alive';for(const o of p.ropes||[])p.root.remove(o);p.ropes=null;p.droppedWep=false;p.alt=0;p.has=p.lug=false;r.lug=null;r.phase='camp';p.pos.set(W0[0],0,W0[1]);p.yaw=0;window.DUR=d;window.U=-.4;window.DO=new Function('p','u','q',js)}",[kind,js,sec]); sim(g,.4); ims=[]
        for i in range(k):
            x,y,z,a=ev("()=>[X.pos.x,X.pos.y,X.pos.z,X.yaw]"); low=n in('fall','fallf','tied','tiedb'); d=5.6 if n!='thrust' else 6.4; cy=y+(.55 if low else .95); g.evaluate(CAM,[x+math.sin(a+side)*d,cy+(1.3 if low else .45),z+math.cos(a+side)*d,x,cy,z,27]); im=grab(g); h,w=im.shape[:2]; c=int(h*(.5 if low or n in('thrust','lug') else .36)); ims.append(im[:,w//2-c:w//2+c]); m=max(1,round(sec/k*60)); ev("([m,dt])=>{for(let i=0;i<m;i++)G.step(dt)}",[m,sec/k/m])
        sheet('s_'+n,ims,k)
        if 'STILL' in os.environ:
            ims=[]
            for a2,up in ((.6,.9),(2.2,.9),(-1.4,1.3)): g.evaluate(CAM,[x+math.sin(a+a2)*3,cy+up,z+math.cos(a+a2)*3,x,cy-(.3 if low else 0),z,36]); ims.append(grab(g))
            sheet('c_'+n,ims,3); print(n,ev("()=>['Hips','LeftLeg','LeftFoot','RightLeg','RightFoot','Head'].map(k=>k+' '+X.mate.J[k].p.toArray().map(v=>v.toFixed(2))).join(' | ')"))
SIM="""([seed,a,plan])=>{
 let s=seed;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<9;i++)Math.random();const bad=new Map(),say=(k,x)=>{if(!bad.has(k))bad.set(k,x)},H=G.land.height,V=G.V,me=G.rider.pos,vit=S.vitals,sol=S.c.solids;
 P.despawnRaid(false);for(const p of P.leftBehind.splice(0))P.disposePirate(p);for(const m of P.treasures.splice(0))P.group.remove(m.mesh);const kids=P.group.children.length,geo=G.renderer.info.memory.geometries;P.nextDay=0;P.spawnNow(a??undefined);P.crew.now();const r=P.raid,E=[Math.cos(r.a),Math.sin(r.a)],T={},log=[];const n0=r.crew.length;
 const at=(d,w=0)=>{const x=r.digX-E[0]*d-E[1]*w,z=r.digZ-E[1]*d+E[0]*w;me.set(x,H(x,z),z)};at(plan==='quiet'?60:90,20);let t=0,cd=0,hits=0,hurt0=0,start=new Map(),most=0,mode0=null,shots=0;const dt=1/30,orig=vit.hurt.bind(vit);let dmgs=[];vit.hurt=(d,f,o)=>{dmgs.push([+t.toFixed(1),+(d>2?d/100:d).toFixed(2)])};
 const last=new Map();let i=0;for(;i<30*900&&P.raid;i++){t+=dt;const R=P.raid;T[R.phase]=(T[R.phase]||0)+dt;
  if(plan==='fight'||plan==='half'||plan==='flee'){const L=R.crew.filter(p=>p.state==='alive'&&!p.onBoat&&!p.hop&&!p.flee);const go=R.phase==='camp'||R.phase==='bury'&&R.dug>12||hits>0;if(go&&L.length){L.sort((a,b)=>a.pos.distanceTo(me)-b.pos.distanceTo(me));const p=L[0],d=Math.hypot(p.pos.x-me.x,p.pos.z-me.z),run=plan==='flee'&&hits>3;if(run){me.x-=E[0]*5.5*dt;me.z-=E[1]*5.5*dt}else if(d>1.6){me.x+=(p.pos.x-me.x)/d*4.4*dt;me.z+=(p.pos.z-me.z)/d*4.4*dt}me.y=H(me.x,me.z);if(!run&&d<2.1&&(cd-=dt)<=0){cd=1.05;hits++;const v=new V((p.pos.x-me.x)/d*3,.4,(p.pos.z-me.z)/d*3);P.hitByPlayer(p,18,plan==='half'?22:5,v,{weapon:'cutlass'});}}
   if(plan==='half'&&hits>0){const D=R.crew.filter(p=>p.state==='ko');for(const p of D)if(Math.random()<.02)P.tie(p);for(const p of R.crew)if(p.state!=='alive'&&!p.looted&&p.pos.distanceTo(me)<4)P.loot(p)}}
  try{P.update(dt,t)}catch(e){say('threw '+e.message,e.stack.split('\\n').slice(0,3).join(' '));if(bad.size>4)break}
  if(/half|fight/.test(plan)&&t>420)at(150,0);if(!P.raid)break;let w=0;for(const p of P.raid.crew){const g=H(p.pos.x,p.pos.z),k=p.kind+' '+P.raid.phase;if(!isFinite(p.pos.x+p.pos.y+p.pos.z+p.yaw))say('nan '+k,t);const l=last.get(p);if(l&&!p.hop&&!p.onBoat&&!l[3]&&p.state==='alive'){const v=Math.hypot(p.pos.x-l[0],p.pos.z-l[1])/dt;if(v>9)say('jump '+k,[v.toFixed(1),t.toFixed(1)]);if(Math.abs(p.pos.y-g)>.05)say('not on the ground '+k,p.pos.y-g);if(p.alerted&&g<-1.1)say('deep '+k,g);for(const o of sol)if(o.r>.2&&Math.hypot(o.x-p.pos.x,o.z-p.pos.z)<o.r*.7&&(o.top??99)>p.pos.y+.4)say('inside something '+k,[o.r,t.toFixed(1)])}last.set(p,[p.pos.x,p.pos.z,p.pos.y,!!p.hop||p.onBoat]);if(p.windup>0||p.swingT>0)w++;if(p.mate){for(const n of p.mate.N)if(!isFinite(n.p.x+n.q.w)){say('bone '+k+' '+n.id,t);break}}}most=Math.max(most,w)}
 vit.hurt=orig;if(P.raid)say('never ended',[P.raid.phase,P.raid.t.toFixed(0)]);if(most>2)say('blows at once',most);const states=r.crew.map(p=>p.kind[0]+':'+p.state[0]+(p.flee?'f':'')+(p.onBoat?'b':'')).join(' '),end=P.group.children.length;for(const p of P.leftBehind.splice(0))P.disposePirate(p);for(const w of P.drops.splice(0))P.group.remove(w.m);const mound=P.treasures.length;for(const m of P.treasures.splice(0))P.group.remove(m.mesh);for(const q of P.shots.splice(0))P.group.remove(q.m);if(P.group.children.length!==kids)say('left in the scene',P.group.children.length-kids);if(plan==='quiet'&&!mound)say('no mound','');
 return {n:n0,secs:+t.toFixed(0),T:Object.fromEntries(Object.entries(T).map(([k,v])=>[k,Math.round(v)])),hits,hurt:dmgs.length,first:dmgs.slice(0,6),most,states,mound,bad:[...bad]}}"""
def manners(g):
    # a raid comes by itself on its day; they warn her before they draw; walking off again is allowed; a chest is not to be touched
    start(g); ev=g.evaluate; prob=[]
    a=ev("""()=>{P.nextDay=P.dayNum();P.due=0;P.wt=9;const W=G.weather;W.gale=0;W.kind='sun';W.tod=.33;P.saved=null;let n=0;for(;n<30*300&&!P.raid;n++){P.watch(1/30);W.tod+=.4/9000}return [!!P.raid,+W.tod.toFixed(2),+P.due.toFixed(2)]}"""); print('comes by itself',a); a[0] or prob.append('did not come')
    for sneak in (1,.55):
        q=ev("""k=>{P.despawnRaid(false);P.nextDay=0;P.spawnNow();P.crew.now();const r=P.raid,H=G.land.height,E=[Math.cos(r.a),Math.sin(r.a)],me=G.rider.pos;let t=0;const out={},st=()=>[r.wary?1:0,r.crew.filter(p=>p.alerted).length],go=(s,f)=>{for(let i=0;i<s*30;i++){t+=1/30;S.agility.stealthK=k;if(f&&f(i/30)===false)return i/30;me.y=H(me.x,me.z);P.update(1/30,t)}return s},at=d=>{me.x=r.fire?r.fire.x-E[0]*d:r.digX-E[0]*d;me.z=r.fire?r.fire.z-E[1]*d:r.digZ-E[1]*d};at(70);go(400,()=>r.phase!=='camp');r.stay=1e9;go(10,()=>{at(60)});out.far=st();let w=0;out.seenAt=null;let d=40;go(40,()=>{d-=1.6/30;if(d<9)return false;at(d);if(r.wary&&out.seenAt===null)out.seenAt=+d.toFixed(1)});out.at9=st();go(2.5,()=>at(9));out.stand9=st();go(8,u=>at(9+u*3));out.gone=st();d=20;out.drawn=+go(30,()=>{d=Math.max(3.4,d-1.6/30);at(d);return !r.crew.some(p=>p.alerted)}).toFixed(1);out.drawnAt=+d.toFixed(1);out.end=st();return out}""",sneak); print('sneaking' if sneak<1 else 'walking',q)
        if q['far']!=[0,0] or q['at9'][1] or q['stand9'][1] or q['gone'][1]: prob.append(q)
    print('problems',prob)
def cost(g):
    # what six of them, boat and fire cost: draw calls, triangles, milliseconds a frame, seconds of sewing and the longest single bite of it
    tour(g,.42); print('before a raid is due: loaded',g.evaluate("()=>!!__game.surv.pirates.crew.ready"),'waiting',g.evaluate("()=>performance.getEntriesByType('resource').filter(e=>/pirate/.test(e.name)&&/glb/.test(e.name)).length")); start(g); ev=g.evaluate
    q=ev("""()=>{const now=()=>performance.now();let a=now(),worst=0,n=0;P.nextDay=0;let seed=5;while(true){P.spawnNow(1.05);if(P.raid.crew.length===6)break}const t0=now()-a;while(P.raid.crew.some(p=>!p.mate)&&n<4000){a=now();P.crew.work(3);worst=Math.max(worst,now()-a);n++}return {spawn:+t0.toFixed(0),frames:n,worst:+worst.toFixed(1)}}"""); print('sewn',q)
    ev("""()=>{const r=P.raid;r.phase='camp';r.s=1;r.dug=99;r.stay=1e9;P.kindle(r,r.digX+3,r.digZ);r.crew.forEach((p,i)=>{p.onBoat=false;const a=i;p.pos.set(r.digX+3+Math.cos(a)*2,0,r.digZ+Math.sin(a)*2)});P.phase=P.perceive=()=>{};G.rider.pos.set(r.digX-3,0,r.digZ-4)}"""); sim(g,1)
    m="""on=>{P.group.visible=on;const x=P.raid.digX+3,z=P.raid.digZ,y=G.land.height(x,z),C=G.camera,c=G.renderer.getContext(),px=new Uint8Array(4);C.position.set(x-D,y+2.4,z-D*.6);C.lookAt(x,y+1,z);C.updateMatrixWorld(true);const I=G.renderer.info,was=I.autoReset;I.autoReset=false;I.reset();G.render();const r=[I.render.calls,Math.round(I.render.triangles/1000)];I.autoReset=was;return r}"""
    for d in (5,12,30): ev("d=>{window.D=d}",d); ev("d=>{P.animD=d;const f=P.constructor.prototype.animatePirate;P.animatePirate=function(p,dt,t){f.call(this,p,dt,t,d)}}",d); sim(g,.5); a=ev(m,True); b=ev(m,False); print(f'{d} m: with [draws, k triangles]',a,'without',b)
    ev("()=>{P.group.visible=true;delete P.animatePirate}"); print('one update, ms',ev("""()=>{for(const p of P.raid.crew)p.alerted=true;let a=performance.now();for(let i=0;i<300;i++)P.update(1/60,i/60);return +((performance.now()-a)/300).toFixed(2)}"""))
def save(g):
    # leave in the middle and come back; then loot, tie, carry and drown
    start(g); ev=g.evaluate; prob=[]
    for ph in ('sail','march','bury','camp'):
        r=ev("""ph=>{P.despawnRaid(false);for(const p of P.leftBehind.splice(0))P.disposePirate(p);for(const m of P.treasures.splice(0))P.group.remove(m.mesh);P.nextDay=0;P.spawnNow();P.crew.now();const q=P.raid,a=q.a;G.rider.pos.set(Math.cos(a)*(q.r-110),0,Math.sin(a)*(q.r-110));let t=0;for(let i=0;i<9000&&!(P.raid.phase===ph&&P.raid.t>9);i++){t+=1/30;P.update(1/30,t)}const c=P.raid.crew;if(ph==='camp'){P.knockOut(c[0]);P.tie(c[0]);P.killPirate(c[1]);P.loot(c[1]);for(let i=0;i<60;i++)P.update(1/30,t)}
        const d=JSON.parse(JSON.stringify(P.data())),A=[P.raid.phase,...P.raid.crew.map(p=>[p.kind,p.look.face,p.wep,p.state,p.looted])];const size=JSON.stringify(d).length;P.despawnRaid(false);for(const p of P.leftBehind.splice(0))P.disposePirate(p);P.load(d);G.step(1/30);P.crew.now();const B=P.raid?[P.raid.phase,...P.raid.crew.map(p=>[p.kind,p.look.face,p.wep,p.state,p.looted])]:null;const same=JSON.stringify(A)===JSON.stringify(B);let n=0;for(;n<30*600&&P.raid;n++){t+=1/30;P.update(1/30,t)}return {ph,same,size,ends:!P.raid,after:Math.round(n/30),mounds:P.treasures.length,A,B}}""",ph)
        print(r['ph'],'same',r['same'],'bytes',r['size'],'ends',r['ends'],r['after'],'s, mounds',r['mounds']); (r['same'] and r['ends'] and r['mounds']) or prob.append(r)
    old=ev("()=>{try{P.load({nextDay:4,lastAngles:[1,2],treasures:[{x:300,z:300,dug:0,seen:1}]});P.load({});P.load(null);return 'old saves fine'}catch(e){return 'old save: '+e.message}}"); print(old)
    L=ev("""()=>{const out=[];let miss=0,twice=0;for(let k=0;k<8;k++){P.despawnRaid(false);P.spawnNow();P.crew.now();for(const p of P.raid.crew){p.onBoat=false;const w=P.wornOf(p).length;const had=new Set(Object.keys(S.items).filter(i=>S.items[i]>0)),W=JSON.stringify(P.wornOf(p)).slice(0,300);P.killPirate(p);P.loot(p);P.crew.now();const got=Object.keys(S.items).filter(i=>S.items[i]>0&&!had.has(i)),cl=got.filter(i=>WEAR_[i]);for(const c of cl){if(!W.includes('"'+c+'"'))miss++;out.push(p.kind+':'+c)}const w2=P.wornOf(p).length;if(cl.length&&w2>=w)twice++}}return {got:out,notWorn:miss,stillOn:twice}}""") if ev("async()=>{const w=await import('./src/wardrobe.js'),c=await import('./src/crew.js');window.WEAR_=w.WEAR;P.wornOf=p=>c.worn(p.mate);return 1}") else 0
    print('loot',json.dumps(L)); (L['notWorn'] or L['stillOn']) and prob.append(L); print('problems',[json.dumps(p)[:900] for p in prob])
def blades(g):
    # every weapon they carry, close
    start(g); ev=g.evaluate; raid(g); ims=[]; ev("""()=>{P.notice=P.perceive=P.phase=()=>{};const r=P.raid;r.phase='camp';G.rider.pos.set(r.digX,0,r.digZ+4);['cutlass','scimitar','rapier','machete','kukri','crossbow','arbalest','bow','pike','axe','boardaxe','mattock'].forEach((w,i)=>{const k=/bow/.test(w)&&w!=='bow'||w==='arbalest'?'crossbow':w==='bow'?'archer':w==='pike'?'pike':/axe|matt/.test(w)?'brute':'cutlass',p=P.makePirate(k,r.digX,r.digZ,{w,l:null,crew:[]});p.seatIdx=i;p.wep=w;p.tag=w;r.crew.push(p)});P.crew.now();P.step=function(p,r,dt,t){p.root.visible=p===window.X;if(p!==window.X)return;p.pos.set(r.digX,G.land.height(r.digX,r.digZ),r.digZ);p.yaw=0;p.onBoat=false;p.alerted=true;p.atkCd=9;p.speed=p.v=0;this.place(p);this.animatePirate(p,dt,t,2)}}""")
    n=ev("()=>P.raid.crew.length")
    for i in range(n):
        if not ev("i=>{window.X=P.raid.crew[i];return !!X.tag}",i): continue
        sim(g,.8); x,y,z=ev("()=>X.pos.toArray()"); g.evaluate(CAM,[x-.9,y+(1.5 if 'LOW' not in os.environ else 1.0),z+1.9,x-.12,y+(1.25 if 'LOW' not in os.environ else .75),z+.2,38]); im=grab(g); h,w=im.shape[:2]; ims.append(im[:,w//2-h//2:w//2+h//2])
    sheet('blades',ims,6,330)
def strap(g):
    # whoever carries the chest, close, while he still wades
    start(g,seed=int(os.environ.get('SEED','7'))); raid(g); ev=g.evaluate; ev("()=>{const r=P.raid,a=r.a+.09,q=r.r-24;G.rider.pos.set(Math.cos(a)*q,0,Math.sin(a)*q)}"); print(ev("()=>P.raid.crew.map(p=>p.kind+' '+p.wep+' '+JSON.stringify(p.look.w)).join('\\n')")); until(g,"P.raid.phase=='march'&&P.raid.lug&&P.raid.lug.has&&P.raid.t>4"); i=ev("()=>P.raid.crew.indexOf(P.raid.lug)"); x,y,z,a=spot(g,i)
    for n,sd in (('a',.7),('b',2.4),('c',-1.5)): around(g,f't{SEED}_'+n,x,y,z,a,3,.1,sd,42,.8)
def far(g):
    # all six, seen through a long lens from where each rougher shape begins
    start(g); raid(g); ev=g.evaluate; ev("""()=>{const w=G.wide(200,86),r=P.raid;P.notice=P.perceive=P.phase=()=>{};r.phase='camp';for(const k of ['cutlass','archer','crossbow','pike','machete','brute'])if(!r.crew.some(p=>p.kind===k)){const p=P.makePirate(k,0,0);p.seatIdx=r.crew.length;r.crew.push(p)}P.crew.now();G.rider.pos.set(P.raid.digX,0,P.raid.digZ);
    r.crew.forEach((p,i)=>{p.onBoat=false;p.pos.set(r.digX-3+i*1.05,0,r.digZ);p.yaw=0});P.step=function(p,r,dt,t){p.v=p.speed=window.VV||0;p.pos.y=G.land.height(p.pos.x,p.pos.z);this.place(p);this.animatePirate(p,dt,t,window.D)}}"""); x,z=ev("()=>[P.raid.digX,P.raid.digZ]"); y=ev("([x,z])=>G.land.height(x,z)",[x,z]); ims=[]
    for d in (3,6,18):
        ev("d=>{window.D=d;window.VV=1.4}",d); sim(g,.45); g.evaluate(CAM,[x-.4,y+1.4,z+max(d,8),x-.4,y+.95,z,14.2*8/max(d,8)]); ims.append(grab(g)); print(d,ev("()=>P.raid.crew.map(p=>p.mate.cloth.geometry.drawRange.count/3+'+'+p.mate.skin.geometry.drawRange.count/3)"))
    sheet('far',ims,1)
def sims(g):
    start(g); prob=[]; ev=g.evaluate; t0=time.time()
    for sd in map(int,os.environ.get('SEEDS','3 11 29').split()):
        for plan in os.environ.get('PLANS','quiet fight half flee').split():
            q=ev(SIM,[sd*7919+len(plan),None,plan]); b=q.pop('bad'); print(sd,plan,json.dumps(q)); prob+= [f'{sd} {plan} {x}' for x in b]
    print('took',round(time.time()-t0),'s, geometries',ev("()=>G.renderer.info.memory.geometries")); print('problems',prob)
def beaches(g):
    start(g); print(json.dumps(g.evaluate("""()=>{const L=[];let bad=0;for(let i=0;i<60;i++){const q=P.pickSpot(),h=G.land.height(q.landX,q.landZ);P.lastAngles.push(q.a);if(P.lastAngles.length>5)P.lastAngles.shift();L.push([+q.a.toFixed(2),+h.toFixed(2),+G.land.height(q.digX,q.digZ).toFixed(1),Math.round(Math.hypot(q.landX-G.rider.pos.x,q.landZ-G.rider.pos.z))]);if(h<-1||h>.6)bad++}let ok=0;for(let a=0;a<360;a++)if(P.berth(a/57.3))ok++;return {ok,bad,L:L.sort((a,b)=>a[0]-b[0])}}""")))
def rule(g):
    """how many come depends on who came home; what they carry is drawn anew; both survive a reload; who else notices"""
    start(g); ev=g.evaluate; bad=[]
    def ok(n,c,v=''):
        print('ok ' if c else 'BAD',n,v); c or bad.append(n)
    ev("""()=>{window.go=(down,ph='out')=>{P.nextDay=0;P.spawnNow();const r=P.raid,n=r.crew.length;r.phase=ph;r.spotted=true;r.crew.forEach((p,i)=>{p.onBoat=i>=down;if(i<down)p.state=['dead','ko','tied'][i%3]});S.tidings.t=0;S.tidings.update(.1);P.despawnRaid(true);S.tidings.t=0;S.tidings.update(.1);return n};P.strength=2}""")
    ok('nobody hurt: never more than two',ev("()=>[go(0),go(0),go(0),go(0)]")==[2,2,2,2]); a=ev("()=>[go(1),go(0),go(0),go(2),go(4),go(6),go(0),go(0)]"); ok('friends come looking, and calm down again',a[0]==2 and a[1]==3 and a[2]==2 and a[4]==4 and a[5]==6 and a[7]==5,a)
    ok('who sleeps through it changes nothing for the worse',ev("()=>{P.strength=2;P.nextDay=0;P.spawnNow();P.despawnRaid(true);return P.strength}")==2)
    kit=ev("()=>{const L=[];for(let k=0;k<40;k++){const n=2+k%5,h=P.hands(n);L.push(h)}return L}"); ok('two who shoot at most, one strong one, somebody at the front',all(sum(q in('archer','crossbow') for q in h)<=2 and h.count('brute')<=1 and h[0] not in('archer','crossbow') and len(h)==2+k%5 for k,h in enumerate(kit)),len({'|'.join(sorted(h)) for h in kit}))
    w=ev("()=>{const L=[];for(let k=0;k<12;k++){P.spawnNow(k*.5);L.push(P.raid.crew.map(p=>[p.wep,p.look.w.top,p.look.w.over,p.look.w.head,p.look.w.legs,p.look.man].join()));P.despawnRaid(false)}return L}"); ok('no two raids alike',len({'|'.join(c) for c in w})==12); al=[x for c in w for x in c]; print('  weapons',sorted({x.split(',')[0] for x in al}),'different people',len(set(al)),'of',len(al)); ok('nobody twice in a crew',all(len(set(c))==len(c) for c in w))
    ok('women too',.15<sum(x.endswith('false') for x in al)/len(al)<.6)
    r=ev("()=>{P.strength=5;P.missed=3;P.nextDay=0;P.spawnNow();const a=P.raid.crew.map(p=>p.k+p.wep+JSON.stringify(p.look)),d=JSON.parse(JSON.stringify(P.data()));return [a.length,d.n,d.mi,d.raid.crew.length]}"); ok('saved',r==[5,5,3,5],r); r=ev("()=>{const d=JSON.parse(JSON.stringify(P.data())),a=P.raid.crew.map(p=>p.wep+p.look.face);P.despawnRaid(false);P.load(d);P.saved&&P.resume();return [P.strength,P.missed,P.raid?P.raid.crew.map(p=>p.wep+p.look.face).join()===a.join():null]}"); ok('the same people after a reload',r==[5,3,True],r)
    ok('an old save starts small',ev("()=>{const d=JSON.parse(JSON.stringify(P.data()));delete d.mi;d.n=9;P.despawnRaid(false);P.load(d);return P.strength}")==2)
    ok('diary',ev("()=>S.diary.page.log.raid?.length>3"),ev("()=>[...new Set(S.diary.page.log.raid)]")); print('  deeds',ev("()=>Object.keys(S.deeds.got)"))
    r=ev("""()=>{P.despawnRaid(false);P.spawnNow();const r=P.raid,H=G.herd.find(h=>!h.ridden&&!h.air&&!(h.depth>.1)),me=G.rider.pos;H.tame=true;H.wild=0;H.bond=0;H.act=H.with=H.lead=null;H.flee=H.comeT=H.huff=H.away=H.swim=0;H.rearT=-1;r.phase='camp';const p=r.crew[0];p.onBoat=false;p.alerted=true;p.pos.set(H.pos.x+6,H.pos.y,H.pos.z);r.alarm=1;S.tidings.horses(r);const L=[];S.tidings.far((...a)=>L.push(a));return [H.act?.k,L.map(q=>q[5].say)]}"""); ok('a horse shies',r[0]=='shy',r); ok('the glass sees them',len(r[1])==1)
    print('problems',bad)
def treasure(g):
    """what a chest holds: one thing for her, one for a horse and two more, all she never had, nothing twice; never from a pirate, never crafted; worn, saved, taken off"""
    start(g); ev=g.evaluate; bad=[]
    def ok(n,c,v=''):
        print('ok ' if c else 'BAD',n,v); c or bad.append(n)
    J,F=ev("async()=>{window.J=(await import('./src/jewels.js')).JEWELS;const f=await import('./src/finery.js');window.F=f.FINERY;window.fine=f;return [J.length,F.length]}"); ok('enough of both',J>=12 and F>=10,[J,F])
    r=ev("""()=>{const keep={...S.items},all=P.hoard(),ids=all.map(q=>q.id),horse=new Set(all.filter(q=>q.horse).map(q=>q.id)),hits={},toast=S.c.toast;S.c.toast=()=>{};const clear=()=>{for(const id of ids)delete S.items[id];P.found.clear()};let pair=0;const N=2500;for(let n=0;n<N;n++){clear();P.awardTreasureLoot(0,0,0);const f=[...P.found];for(const id of f)hits[id]=(hits[id]||0)+1;if(f.some(q=>horse.has(q))&&f.some(q=>!horse.has(q)))pair++}
      clear();const seen=[],per=[],both=[];while(P.hoard().length){const b=new Set(P.found),h=P.hoard(),can=h.some(q=>q.horse)&&h.some(q=>!q.horse);P.awardTreasureLoot(0,0,0);const now=[...P.found].filter(q=>!b.has(q));per.push(now.length);if(can)both.push(now.some(q=>horse.has(q))&&now.some(q=>!horse.has(q)));seen.push(...now);for(const id of now)delete S.items[id]}const deed=!!S.deeds.got.crownjewels,g=S.items.gold||0;P.awardTreasureLoot(0,0,0);const more=(S.items.gold||0)-g;
      const back=P.data().fd.length;P.load({fd:[...P.found]});const kept=P.found.size;P.load({});const old=P.found.size;clear();Object.assign(S.items,keep);S.c.toast=toast;const sp=f=>{const v=ids.filter(f).map(k=>hits[k]||0),m=v.reduce((a,b)=>a+b,0)/v.length;return [Math.min(...v)/m,Math.max(...v)/m].map(q=>+q.toFixed(2))};return {n:ids.length,horses:horse.size,seen:seen.length,twice:seen.length-new Set(seen).size,per,both:both.every(Boolean),pair:pair/N,deed,more,back,kept,old,hers:sp(q=>!horse.has(q)),its:sp(q=>horse.has(q))}}"""); print('   ',{k:v for k,v in r.items() if k!='per'})
    ok('always one thing for her and one for a horse',r['pair']==1 and r['both']); ok('in each heap all are equally likely',all(q[0]>.7 and q[1]<1.3 for q in (r['hers'],r['its'])),[r['hers'],r['its']]); ok('four in each chest until all are found, then gold',all(q==4 for q in r['per'][:-1]) and r['more']>=20,[r['per'][-1],r['more']]); ok('nothing twice, even when she gave it away',r['seen']==r['n'] and r['twice']==0,[r['n'],r['seen']]); ok('what was found is saved, and old saves know nothing of it',r['back']==r['kept']==r['n'] and r['old']==0,[r['back'],r['kept'],r['old']]); ok('the deed',r['deed'])
    ok('never crafted',ev("async()=>{const W=(await import('./src/wardrobe.js')).WEAR,R=(await import('./src/survival.js')).RECIPES||[];return J.every(k=>W[k]&&!W[k][6])&&!R.some(r=>F.some(f=>!f.make&&f.id===r.id)||J.includes(r.id))}")); ok('what she makes herself is not buried',ev("()=>{const k={...S.items},d=P.found;S.items={};P.found=new Set();const L=P.hoard().filter(q=>q.fine).map(q=>q.id);S.items=k;P.found=d;return F.filter(f=>f.make).length===11&&F.every(f=>L.includes(f.id)===!(f.make||f.trade))}"))
    ok('never on a pirate',ev("()=>{for(const k of [...J,...F.map(f=>f.id)])delete S.items[k];for(let i=0;i<14;i++){P.spawnNow(i*.45);for(const p of P.raid.crew){p.state='dead';p.onBoat=false;P.loot(p);if(!p.looted)throw new Error('not looted')}P.despawnRaid(false)}return ![...J,...F.map(f=>f.id)].some(k=>S.items[k])}"))
    r=ev("""()=>{const H=G.herd.find(h=>!h.ridden);H.tame=true;H.wild=false;H.name='Luna';H.tack({s:1,b:1});for(const f of F)S.items[f.id]=1;const o=[];for(const f of F){fine.put(S,H,f,true);o.push(H.tk[f.at]===f.n&&!S.items[f.id])}
      const w=['fm','fs','fb','fl'].map(a=>H.tk[a]),n=F.filter(f=>S.items[f.id]>0).length;S.items.hbard_iron=1;S.horseMenu.putBarding(H,3);const a=['fm','fs','fb','fl','ar'].map(a=>H.tk[a]);fine.put(S,H,F[0],true);return [o.every(q=>q),w,n,a,H.tk.ar,F.reduce((k,f)=>k+(S.items[f.id]||0),0)+['fm','fs','fb','fl'].filter(a=>H.tk[a]).length]}"""); ok('put on, swapped, and armour makes room',r[0] and r[1]==[14,6,6,5] and r[2]==F-4 and r[3][:3]==[0,0,0] and r[3][3]==5 and r[3][4]==3 and r[4]==0 and r[5]==F,r)
    ev("()=>{G.input.set?.('touch');const H=G.herd.find(h=>h.name=='Luna');for(const id of ['hf_skullmask','hf_admiral','hf_suns','hf_velvetwraps'])fine.put(S,H,F.find(f=>f.id==id),true);const w=G.wide(200,86);H.pos.set(w[0],0,w[1]);G.rider.pos.set(w[0]+2,0,w[1]);H.act=null}"); sim(g,.4); t=ev("()=>{S.save();const q=JSON.parse(localStorage.getItem('riding-island.save'));return JSON.stringify(q).match(/.tk.:.[-0-9][-0-9,]*./g)}"); ok('saved',any(json.loads(q[5:])[6:10]==[3,1,1,2] for q in t),t)
    ev("()=>S.horseMenu.open(G.herd.find(h=>h.name=='Luna'),'fine')"); sim(g,1.2); ev("()=>G.render()"); z=g.viewport_size; g.screenshot(path=f"{OUT}/treasure_{z['width']}.jpg",type='jpeg',quality=88)
    r=ev("()=>[...document.querySelectorAll('#horseMenu .slot')].map(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.width>30&&r.height>30})"); ok('eleven slots, all on the screen',len(r)==11 and all(r),r.count(False)); ev("()=>S.closePanel()"); print('problems',bad)
if __name__=='__main__':
    for w in WHAT: run({'look':look,'raid':whole,'fight':fight,'sims':sims,'manners':manners,'cost':cost,'rule':rule,'treasure':treasure,'save':save,'blades':blades,'far':far,'strap':strap,'beaches':beaches}[w],*map(int,os.environ.get('SIZE','1000x600').split('x')),False)
