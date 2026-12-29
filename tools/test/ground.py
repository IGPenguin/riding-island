# groundwork: looking at what a horse is afraid of until it is not, standing tied, the first saddle, and riding past the thing. WHAT="tent fire goat crab bird puddle tied saddle ridden save"
import os; MINE=os.environ.get('WHAT','tent goat puddle tied saddle ridden save').split()
os.environ['WHAT']=''
from school import *
SAY="()=>document.getElementById('think').firstElementChild.textContent"
def fresh_(g):
    ready(g); T(g,"if(G.mode==='ride')G.input.tap.mount=1"); go(g,2.5); T(g,"LU.gr={f:0,s:0,t:0,h:0};LU.sc={};LU.kn={};LU.bond=14;LU.act=null;S.items.lasso=1;S.flags.looked=S.flags.retreat=0;S.hands.geT=99;G.herd.forEach(h=>{if(h!==LU)h.pos.set(-600,0,600)})"); bare(g)
def walk(g,ang,m=.5): stick(g,m,cy=ang)
def fear(g,k):
    fresh_(g); ev=g.evaluate; T(g,f"LU.nat=null;S.nature.mood(LU);LU.nat.fear='{k}'")
    if k=='puddle': ev("""async()=>{const {fresh}=await import('/src/island.js');let b=null;for(let i=0;i<40000&&!b;i++){const a=i*2.39996,r=60+(i*7.13)%340,x=Math.cos(a)*r,z=Math.sin(a)*r,d=fresh(x,z);if(d<2.5&&d>1.5&&G.land.offshore(x,z)<-20){const gx=fresh(x+1,z)-fresh(x-1,z),gz=fresh(x,z+1)-fresh(x,z-1),l=Math.hypot(gx,gz),X=x+gx/l*13,Z=z+gz/l*13;if(l>.1&&!S.c.solids.some(o=>Math.hypot(o.x-x,o.z-z)<4||Math.hypot(o.x-X,o.z-Z)<4||Math.hypot(o.x-(x+X)/2,o.z-(z+Z)/2)<4))b=[X,Z,x-gx/l*3,z-gz/l*3]}}window.A0=b}""")
    else: ev("()=>{window.A0=[P0[0],P0[1]-3,P0[0],P0[1]+11]}")
    T(g,{'tent':"S.place('tent',A0[2],A0[3],2.4,0)",'fire':"S.place('fire',A0[2],A0[3],0,900)",'goat':"window.GT=G.animals.goats[0];GT.friend=true",'crab':"window.CR=G.wild.crabs[0]",'bird':"window.BI_=G.animals.gulls[0]",'puddle':""}[k])
    keep={'goat':"GT.pos.set(A0[2],G.land.height(A0[2],A0[3]),A0[3]);GT.goal=null;GT.wait=9",'crab':"CR.off=false;CR.dig=0;CR.stun=0;CR.p.set(A0[2],G.land.height(A0[2],A0[3]),A0[3])",'bird':"BI_.stand=1;BI_.up=0;BI_.p.set(A0[2],G.land.height(A0[2],A0[3]),A0[3])"}.get(k,"")
    T(g,"R.pos.set(A0[0],0,A0[1]);LU.pos.set(A0[0]+1.4,0,A0[1]-1.4);LU.speed=0;LU.yaw=Math.atan2(A0[2]-A0[0],A0[3]-A0[1]);LU.graze=0;S.leads.take(LU,true)"); go(g,.3); I=[]; last=None; t=0; seen={}
    while t<150:
        if keep: T(g,keep)
        s=ev("()=>{const f=S.ground.f,to=Math.atan2(A0[2]-R.pos.x,A0[3]-R.pos.z);return [f&&f.p,f&&f.i,+LU.gr.f.toFixed(2),+Math.hypot(LU.pos.x-A0[2],LU.pos.z-A0[3]).toFixed(1),+(LU.lead?.gap||0).toFixed(1),+LU.speed.toFixed(1),to,Math.hypot(R.pos.x-A0[0],R.pos.z-A0[1])]}")
        if (s[0],s[1])!=last: last=(s[0],s[1]); print(round(t,1),s[:6],ev(SAY))
        if s[2]>=1: break
        if ev("()=>LU.eyed&&LU.eyed[1]>1&&!S.ground.f"): T(g,"S.diary.page.n++;S.ground.cool=0"); print('   next day')
        if s[0]=='look' or s[0]=='nose': stick(g,0)
        elif s[0]=='ok': walk(g,s[6]+math.pi)
        else: walk(g,s[6])
        go(g,.2); t+=.2
        key=(s[0],s[1])
        if s[0] in('look','nose','ok') and seen.get(key,0)<2 and len(I)<16:
            seen[key]=seen.get(key,0)+.25
            if seen[key] in(1.0,2.0): p=ev("()=>[LU.pos.x,LU.pos.y,LU.pos.z,LU.yaw]"); look(g,[p[0]+math.sin(p[3])*1.2,p[1]+1.0,p[2]+math.cos(p[3])*1.2],[p[0]+math.sin(p[3]+1.75)*6.4,p[1]+2.0,p[2]+math.cos(p[3]+1.75)*6.4],46); I.append(grab(g))
    ok(f'no longer afraid of: {k}',s[2]>=1); print(round(t,1),ev(SAY),ev("()=>[LU.balk,LU.sc,!!S.deeds.got.fear,S.ground.fear(LU,LU.kn)]")); stick(g,0); go(g,3); T(g,"S.leads.freeAll()"); sheet('fear_'+k,I,4,480)
def tied(g):
    fresh_(g); ev=g.evaluate; T(g,"window.RL=S.place('rail',P0[0],P0[1],0,0);R.pos.set(P0[0]+.6,0,P0[1]-2.4);LU.pos.set(P0[0]-.4,0,P0[1]-2.0);LU.yaw=0;S.leads.take(LU,true);S.leads.tieTo({x:P0[0],z:P0[1],y:RL.G.position.y+.95})"); I=[]
    for k in range(40):
        go(g,1); 
        if k in(6,12,18,26): cam(g,True,1.9,5.5,1,.4,44); I.append(grab(g))
    print('near, 40 s',ev("()=>[+LU.gr.t.toFixed(2),!!LU.lead,+Math.hypot(LU.pos.x-P0[0],LU.pos.z-P0[1]).toFixed(1)]")); T(g,"R.pos.set(P0[0]+30,0,P0[1])"); go(g,60); print('far, 60 s',ev("()=>[+LU.gr.t.toFixed(2),!!LU.lead]"),ev(SAY)); T(g,"if(!LU.lead){LU.pos.set(P0[0]-.4,0,P0[1]-2);S.leads.take(LU,true);S.leads.tieTo({x:P0[0],z:P0[1],y:RL.G.position.y+.95})}"); go(g,80); print('after',ev("()=>[+LU.gr.t.toFixed(2),!!LU.lead,S.ground.lines(LU)]"),ev(SAY)); sheet('tied',I,4,480)
def saddle(g):
    fresh_(g); ev=g.evaluate; T(g,"LU.tack({s:0});S.items.saddle=1;R.pos.set(P0[0],0,P0[1]);LU.pos.set(P0[0]+3,0,P0[1]+2);LU.yaw=0;S.care.wear(LU,'s','saddle')"); I=[]
    for k in range(48):
        go(g,.2)
        if k%3==0: cam(g,True,1.6,5.5,1,.4,44); I.append(grab(g))
    print('put on',ev("()=>[LU.act?.k,LU.gr.s,LU.buck]"),ev(SAY)); T(g,"window.PL=LU.pos.clone();R.pos.set(LU.pos.x+1.2,0,LU.pos.z);G.input.tap.mount=1"); go(g,3.2); print('up',ev("()=>G.mode")); stick(g,.70,cy=0); J=[]
    for k in range(30): go(g,.16); cam(g,True,1.6,6.2,1.2,.4,44); J.append(grab(g))
    print('ridden at once',ev("()=>[LU.gr.s,LU.buck,G.mode,+LU.speed.toFixed(1),S.ground.hop&&S.ground.hop.n]"),ev(SAY)); sheet('saddle_on',I,4,480); sheet('saddle_hops',J,6,400)
    stick(g,0); T(g,"G.input.tap.mount=1"); go(g,2.5); T(g,"LU.gr.s=1;LU.dist=0;S.leads.take(LU,true)"); walk(g,1,.6)
    for k in range(40): go(g,.5)
    ok('used to the saddle',ev("()=>LU.gr.s")>1); print('led round',ev("()=>[LU.gr.s,+LU.dist.toFixed(0)]"),ev(SAY)); stick(g,0); T(g,"S.leads.freeAll()")
def ridden(g):
    ready(g); ev=g.evaluate; T(g,"LU.nat=null;S.nature.mood(LU);LU.nat.fear='tent';LU.bond=14;S.place('tent',P0[0]+3.4,P0[1]+7,0,0);const o=S.nature.show;S.nature.show=function(H,k,T){if(k==='!')SH++;return o.call(this,H,k,T)}"); out=[]
    for f,n in ((0,0),(.75,.3),(.9,.9),(1,0)):
        T(g,f"LU.gr={{f:{f},s:2,t:1,h:1}};LU.sc={{nerve:{n}}};window.SH=0")
        for i in range(12): T(g,"LU.pos.set(P0[0],0,P0[1]);LU.yaw=0;LU.speed=4;LU.fearT=0"); stick(g,.7,cy=0); go(g,3)
        out.append((f,n,ev("()=>SH")))
    ok('the more it knows, the less it jumps',out[0][2]>out[-1][2] and out[-1][2]<3,out)
def save(g):
    ready(g); T(g,"LU.gr={f:.5,s:2,t:.333,h:1}"); print(g.evaluate("()=>JSON.stringify(S.c.stable().find(h=>h.id===1).gr)")); print('old save',g.evaluate("async()=>{const {oldHand:o}=await import('/src/ground.js');return JSON.stringify([o({tame:1,tk:[0,1,1,0]},50),o({tame:1,tk:[-1,0,0,0]},12),o({},0)])}"))
def fn(g):
    for w in MINE: print('---',w); {'tied':tied,'saddle':saddle,'ridden':ridden,'save':save}.get(w,lambda g:fear(g,w))(g)
if __name__=='__main__': run(fn,640,400,False); done()
