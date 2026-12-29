"""The crews that raid the island. WHAT="look raid fight save beaches" (any of them), SEED, OUT. look: six of them close up beside her; raid: one from the sail to the last oar, with
pictures; fight: every movement as strips of frames; save: reload in the middle; beaches: many raids, many beaches, prints problems."""
import sys,os,math,json; sys.path.insert(0,os.path.dirname(__file__))
from play import *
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
    ev("()=>{const r=P.raid,a=r.a+.35,q=r.r-24;G.rider.pos.set(Math.cos(a)*q,0,Math.sin(a)*q)}")
    def boat(n,d=9,h=3,sd=.9):
        x,z,y,yaw=ev("()=>[P.raid.bx,P.raid.bz,P.raid.boat.group.position.y,P.raid.boatYaw]"); s,c=math.sin(yaw+sd),math.cos(yaw+sd); view(g,n,[x,y+1.0,z],[x+s*d,y+h,z+c*d],44)
    print('to the last cable',until(g,"P.raid.s>.55")); boat('r1_sail',14,3.4); print('oars',until(g,"P.raid.s>.955")); boat('r2_row',7,2.6,.8); boat('r2_rowb',5.5,2.2,2.4)
    print('on the sand',until(g,"P.raid.phase=='land'&&P.raid.t>2.2")); boat('r3_land',9,3,.5); print('march',until(g,"P.raid.phase=='march'&&P.raid.lug&&P.raid.lug.has&&P.raid.t>4"))
    i=ev("()=>P.raid.crew.indexOf(P.raid.lug)"); x,y,z,a=spot(g,i); around(g,'r4_lug',x,y,z,a,4.6,.8,.7,42); print('bury',until(g,"P.raid.phase=='bury'&&P.raid.dug>14")); x,z=ev("()=>[P.raid.digX,P.raid.digZ]"); y=ev("([x,z])=>G.land.height(x,z)",[x,z]); an=ev("()=>P.raid.a"); view(g,'r5_dig',[x,y+.7,z],[x-math.cos(an)*5+2,y+2.2,z-math.sin(an)*5],44)
    print('camp',until(g,"P.raid.phase=='camp'&&P.raid.t>22")); x,z=ev("()=>P.raid.fire?[P.raid.fire.x,P.raid.fire.z]:[P.raid.digX,P.raid.digZ]"); view(g,'r6_camp',[x,y+.9,z],[x-math.cos(an)*4.6,y+2.0,z-math.sin(an)*4.6+1.5],46); print('board',until(g,"P.raid.phase=='board'&&P.raid.t>9")); boat('r7_board',9,3,2.4); print('out',until(g,"P.raid.phase=='out'&&P.raid.t>9")); boat('r8_out',9,3,2.2); print('gone',until(g,"!P.raid"),'mounds',ev("()=>P.treasures.map(m=>[m.dug,m.seen])"),'left',ev("()=>P.group.children.length"))
if __name__=='__main__':
    for w in WHAT: run({'look':look,'raid':whole}[w],1000,600,False)
