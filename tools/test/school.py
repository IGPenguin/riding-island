# schooling in the saddle: stepping back and aside, ground poles, barrels, what a horse has learned and that it is kept. WHAT="legs poles barrel learn save"
import os,sys; W=os.environ.get('WHAT','legs poles barrel learn save').split()
from strips import *
LEGS="([x,y,on])=>{G.input.mode='touch';G.input.legB=on;G.input.stick=on===null?null:{id:1,x:0,y:0,dx:x,dy:-y}}"
INFO="()=>[+LU.pos.x.toFixed(2),+LU.pos.z.toFixed(2),+LU.yaw.toFixed(2),+(LU.sl||0).toFixed(2),+(LU.bk||0).toFixed(2),+LU.speed.toFixed(2),+LU.rearT.toFixed(1)]"
def ready(g):
    setup(g); T(g,"S.save=()=>{};LU.bond=60;LU.sc={};LU.tack({b:1,s:1});G.weather.auto=false")
    # a flat, empty place
    g.evaluate("""async()=>{const h=G.land.height,{fresh}=await import('/src/island.js');let b=null,m=9;for(let i=0;i<4000;i++){const a=i*2.39996,r=110+(i*7.13)%170,x=Math.cos(a)*r,z=Math.sin(a)*r;if(G.land.offshore(x,z)>-26||fresh(x,z)<16||S.c.solids.some(o=>Math.hypot(o.x-x,o.z-z)<11))continue;let lo=9e9,hi=-9e9;for(let k=0;k<12;k++){const y=h(x+Math.sin(k*.52)*(k%2?9:4),z+Math.cos(k*.52)*(k%2?9:4));lo=Math.min(lo,y);hi=Math.max(hi,y)}if(hi-lo<m){m=hi-lo;b=[x,z]}if(m<.35)break}window.P0=b;window.PM=m}"""); print('flat',g.evaluate("()=>[...P0,PM]"))
    x,z=g.evaluate("()=>P0"); T(g,"LU.pos.set(P0[0],0,P0[1]);LU.yaw=0;LU.speed=0;G.input.stick=null"); g.evaluate("()=>G.mode")=='ride' or mounted(g,x,z,0); print('mode',g.evaluate("()=>G.mode"))
def bare(g): T(g,"G.scene.traverse(o=>{if(o.userData.clear&&o.userData.me)o.visible=false})")
def legs(g):
    ready(g); bare(g); T(g,"G.camSet(0)")
    # a short tap still rears, holding it does not
    T(g,"G.input.tap.jump=1;G.input.legB=true"); go(g,.1); T(g,"G.input.legB=false"); go(g,.3); print('tap: rears',g.evaluate("()=>LU.rearT>=0")); go(g,3)
    for name,x,y in [('back',0,-1),('left',-1,0),('right',1,0),('high',0,1)]:
        a=g.evaluate(INFO); T(g,"G.input.tap.jump=1"); g.evaluate(LEGS,[x,y,True]); I=[]; go(g,1.6)
        for k in range(8): go(g,.14); cam(g,True,math.pi/2 if name in('back','high') else 0,5.2,1.0,.2,40); I.append(grab(g))
        b=g.evaluate(INFO); g.evaluate(LEGS,[0,0,False]); g.evaluate(LEGS,[0,0,None]); go(g,1.2); ok(name+': a few steps, still facing the same way',math.hypot(b[0]-a[0],b[1]-a[1])>.4 and abs(b[2]-a[2])<.2 and b[6]<0,b); print(name,'moved',round(math.hypot(b[0]-a[0],b[1]-a[1]),2),'turned',round(b[2]-a[2],2),'reared',b[6]>=0,b); sheet('legs_'+name,I,4,480)
def poles(g):
    ready(g); T(g,"window.PB=S.place('poles',P0[0],P0[1]+9,0,0)"); go(g,.3); I=[]
    look(g,g.evaluate("()=>[PB.x,PB.G.position.y,PB.z]"),g.evaluate("()=>[PB.x+4.5,PB.G.position.y+2.6,PB.z-4.6]"),45); I.append(grab(g))
    for sp,m in (('walk',.36),('trot',.70)):
        T(g,"LU.pos.set(P0[0],0,P0[1]);LU.yaw=0;LU.speed=0;G.camSet(0)"); go(g,.3); J=[]
        for k in range(200):
            stick(g,m,cy=0); go(g,.1); q=g.evaluate("()=>[LU.pos.z-P0[1],LU.speed,LU.motion.hi]")
            if 6.2<q[0]<13 and len(J)<16: cam(g,True,math.pi/2,4.6,.7,.35,40); J.append(grab(g))
            if q[0]>14: break
        # which hooves came down on a pole
        print(sp,q,g.evaluate("()=>[S.flags.poles,S.flags.polesok,LU.sc.feet]")); sheet('poles_'+sp,J,4,480)
    sheet('poles',I,1)
def barrel(g):
    ready(g); T(g,"window.BB=[[0,14],[12,24],[-12,24]].map(([x,z])=>S.place('barrel',P0[0]+x,P0[1]+z,0,0))"); go(g,.2); I=[]; p=g.evaluate("()=>[BB[0].x,BB[0].G.position.y,BB[0].z]"); look(g,[p[0],p[1]+.5,p[2]],[p[0]+1.8,p[1]+1.3,p[2]-2],40); I.append(grab(g)); n=0
    for k in range(700):
        # ride a circle of 3 m round one barrel after the other
        r=g.evaluate("""()=>{const i=window.BI||0,b=BB[i];if(!b)return null;const dx=LU.pos.x-b.x,dz=LU.pos.z-b.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,dz);window.BA??=a;window.BS=(window.BS||0)+Math.atan2(Math.sin(a-BA),Math.cos(a-BA));BA=a;const y=d>5?Math.atan2(-dx,-dz)+.5:a+Math.PI/2+(d-3.2)*.45;if(Math.abs(BS)>6.6){window.BI=i+1;BS=0;window.BA=undefined}G.camSet(y);G.input.mode='touch';G.input.stick={id:1,x:0,y:0,dx:0,dy:-.72};return [i,+d.toFixed(1),+BS.toFixed(1),+LU.speed.toFixed(1)]}""")
        if not r: break
        go(g,.1)
        if k in(30,45,60,75): cam(g,True,2.6,8,1.2,2.2,48); I.append(grab(g))
    ok('once round the barrels',g.evaluate("()=>!!S.flags.barrel")); print('rounds over at',k*.1,g.evaluate("()=>[S.flags.barrel,!!S.deeds.got.clover,LU.sc,BB.map(b=>b.rock||0)]")); sheet('barrel',I,3,560)
def learn(g):
    ready(g); T(g,"for(let d=1;d<9;d++){S.diary.page.n=d;for(let i=0;i<4000;i++){S.school.learn(LU,'wind',.002)}window.DD=[...(window.DD||[]),+LU.sc.wind.toFixed(2)]}"); ok('it learns, a little every day',g.evaluate("()=>DD[0]<.5&&DD[1]>DD[0]&&DD.at(-1)>=.9"),g.evaluate("()=>DD")); print('breath after each day',g.evaluate("()=>DD")); print('what she says',g.evaluate("()=>S.school.q.map(q=>[q.k,q.n])"))
    for k in range(6): go(g,1); 
    print(g.evaluate("()=>document.getElementById('think').firstElementChild.textContent")); T(g,"for(const k of['jump','bend','water','nerve','feet'])LU.sc[k]=.75"); print(g.evaluate("()=>S.hbook.rows(LU).map(r=>[r[0],r[1],r[2]])"))
def save(g):
    ready(g); T(g,"LU.sc={wind:.4123456,jump:.2}"); ok('and it is kept',g.evaluate("()=>{const q=S.c.stable().find(h=>h.id===1).sc;return q.wind===.412&&q.jump===.2}"))
def fn(g):
    for w in W: print('---',w); {'legs':legs,'poles':poles,'barrel':barrel,'learn':learn,'save':save}[w](g)
if __name__=='__main__': run(fn,640,400,False); done()
