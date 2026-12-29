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
if __name__=='__main__':
    for w in WHAT: run({'look':look,'raid':whole,'fight':fight}[w],1000,600,False)
