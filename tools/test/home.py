# She lets the reins go: from far corners of the island the horse has to find home, and water when it is thirsty. out/home_way.jpg: the ways on the map
import json,os,sys,time
import numpy as np,cv2
from play import *
A=[(-380,250),(430,-330),(-600,60),(60,420),(-150,-430),(560,120),(230,-250),(-420,-200)][:int(os.environ.get('N','8'))] # N: only the first corners
def fn(g):
    ev=g.evaluate; ev("()=>{const G=__game,s=G.surv;window.S=s;document.getElementById('start')?.remove();G.begin();s.rest=null;G.weather.pin('sun');G.weather.goto(.45);const H=G.herd[0];H.tame=true;H.wild=false;H.name='Luna';H.bo&&(H.bo.d=0);for(const h of G.herd)if(h!==H){h.pos.x+=900;h.wild=true}H.bond=1e4;H.bo&&(H.bo.d=0);window.H=H;for(let i=0;i<30;i++)G.step(1/30);H.act=null;H.pos.set(G.rider.pos.x+1.2,0,G.rider.pos.z);G.step(1/30);G.input.tap.mount=1;for(let i=0;i<150;i++)G.step(1/30)}")
    print('mode',ev("()=>S.c.mode()"),'level',ev("async()=>(await import('/src/bond.js')).level(H)"),'base',ev("()=>S.cats.base()"))
    t=ev("async()=>{const W=await import('/src/way.js');const a=performance.now();while(!W.survey(4));const b=performance.now();const p=W.find(-380,250,S.cats.base().x,S.cats.base().z);return [b-a,performance.now()-b,p&&p.length]}"); print('map ms',round(t[0],1),'first way ms',round(t[1],1),'corners',t[2])
    im=np.full((560,560,3),235,np.uint8); px=lambda x,z:(int((x+78+673)/1346*560),int((z+673)/1346*560)); C=ev("async()=>{const {height,offshore,fresh}=await import('/src/island.js');const o=[];for(let j=0;j<140;j++)for(let i=0;i<140;i++){const x=(i+.5)/140*1346-751,z=(j+.5)/140*1346-673;o.push(offshore(x,z)>-1||fresh(x,z)<0?-1:height(x,z))}return o}")
    for k,h in enumerate(C): i,j=k%140,k//140; im[j*4:j*4+4,i*4:i*4+4]=(205,170,120) if h<0 else [int(v*(1-min(h,140)/260)) for v in (150,205,200)]
    bad=[]
    for n,(x,z) in enumerate(A):
        r=ev("""([x,z])=>{const G=__game;S.sense.on=null;H.pos.set(x,0,z);H.speed=0;H.bo.d=0;for(let i=0;i<20;i++)G.step(1/30);H.bo.d=0;const k=S.sense.knows();window.T0=[];const w=S.sense.take();const o=S.sense.on;return [k,o&&o.L.length,document.getElementById('bHead').hidden,document.getElementById('bHead').textContent]}""",[x,z])
        if not r[1]: print('from',(x,z),r); (r[0]=='home') and bad.append((x,z)); continue
        t=0; T=[]
        while t<420:
            q=ev("()=>{const G=__game;for(let i=0;i<60;i++){H.bo.d=0;G.step(1/30)}return [H.pos.x,H.pos.z,H.speed,!!S.sense.on,H.depth||0,H.swim||0]}"); t+=2; T.append(q)
            if not q[3]: break
        d=ev("()=>Math.hypot(H.pos.x-S.cats.base().x,H.pos.z-S.cats.base().z)"); ok=d<12; ok or bad.append((x,z)); print('from',(x,z),'home' if ok else 'NOT HOME, left %d m'%d,'after',t,'s','deepest',round(max(q[4] for q in T),2),ev("()=>document.getElementById('think')?.textContent"))
        for a,b in zip(T,T[1:]): cv2.line(im,px(a[0],a[1]),px(b[0],b[1]),(40,40,200) if not ok else (60,60,60),2,cv2.LINE_AA)
        cv2.circle(im,px(x,z),4,(200,80,40),-1)
    cv2.imwrite(OUT+'/home_way.jpg',im); print('problems',bad)
run(fn,640,400,False,storage={'riding-island.save':open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'save_v4.json')).read()})
