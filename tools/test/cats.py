# the cats of the Homestead: watching, being fed until one moves in, a day at her camp, a night at her feet, a dog, kittens, an old save
import sys,os; sys.argv=['x']+sys.argv[1:]
from strips import *
import horses
WHAT=os.environ.get('WHAT','den feed camp night dog kittens save').split()
def ready(g,tod=.42):
    ev=g.evaluate; setup(g,tod); ev(horses.SET); T(g,"window.Z=S.cats;S.save=()=>{};A.forEach(h=>{h.pos.x+=900});Object.assign(S.items,{meat:9,fish:9});G.weather.auto=false;S.hands.geT=99;window.say=[];const t0=S.c.toast;S.c.toast=(m,ms)=>{say.push(m);t0(m,ms)}")
def dcam(g,D,a,r,y=.13,up=.12,f=34):
    p=g.evaluate(f"()=>[{D}.pos.x,{D}.gy,{D}.pos.z,{D}.yaw]"); b=p[3]+a; look(g,[p[0],p[1]+y,p[2]],[p[0]+math.sin(b)*r,p[1]+y+up,p[2]+math.cos(b)*r],f)
def wait(g,s):
    for _ in range(int(s/.5)): go(g,.5); g.wait_for_timeout(30)
def fn(g):
    ev=g.evaluate; ready(g); st=lambda:ev("()=>Z.L.map(D=>[D.id,D.name||D.coat,D.st,D.trust,D.tame,D.fed.toFixed(1),D.pos.distanceTo(R.pos).toFixed(1),D.on?'up':'',Object.keys(D.do).filter(k=>D.do[k]).join('+')].join(' '))"); NEAR="Z.L.filter(q=>!q.tame).sort((a,b)=>a.pos.distanceTo(R.pos)-b.pos.distanceTo(R.pos))[0]"
    home=lambda r:T(g,f"const d=Z.den;const p=Z.free({{x:d.x+{r},z:d.z}},0,2);R.pos.set(p.x,G.land.height(p.x,p.z),p.z);R.yaw=Math.atan2(d.x-p.x,d.z-p.z);G.camSet(R.yaw)")
    if 'den' in WHAT:
        home(22); wait(g,20); print('den',st(),'places',ev("()=>Z.homeP&&Z.homeP.length")); I=[]
        for i in range(3): dcam(g,f'Z.L[{i}]',.7,1.5); I.append(grab(g))
        home(11); wait(g,8); print(st(),ev("say.splice(0)")); I.append(grab(g)); sheet('den',I,2)
    if 'feed' in WHAT:
        home(9); I=[]; T(g,"Z.L.forEach((D,i)=>{if(D.pos.distanceTo(R.pos)>11){const p=Z.free(R.pos,6,9);D.on=null;D.pos.set(p.x,0,p.z)}})"); wait(g,1)
        for k in range(70):
            l=ev("()=>{if(S.busy>0||Z.on)return null;const D="+NEAR+";if(D){R.yaw=Math.atan2(D.pos.x-R.pos.x,D.pos.z-R.pos.z);G.camSet(R.yaw)}const a=(()=>{const a=S.action();return S.lure||a})();if(a&&/Put down|sniff/.test(a.label)){a.run();return a.label}return null}"); wait(g,1.5)
            if l and 'Put' in l: T(g,"const y=R.yaw+3.14;R.pos.x+=Math.sin(y)*2.6;R.pos.z+=Math.cos(y)*2.6;R.pos.y=G.land.height(R.pos.x,R.pos.z)")
            if l or k%8==0: print(k,l,st(),ev("say.splice(0)"))
            if k%6==3: dcam(g,NEAR,.9,1.5); I.append(grab(g))
            if ev("()=>"+NEAR+".ate>1&&"+NEAR+".trust<3"): T(g,"Z.night();S.diary.page.n++")
            if l and 'sniff' in l: rcam(g,[0,.5,.5],1.2,1.9,.2,40); I.append(grab(g)); go(g,.5); rcam(g,[0,.5,.5],-.9,1.8,.2,40); I.append(grab(g)); break
        wait(g,3); print(st(),ev("say.splice(0)"),ev("()=>document.getElementById('nmTitle').textContent+' | '+document.getElementById('nmCoat').textContent+' | '+document.getElementById('nmName').value")); shot(g,'name'); T(g,"document.getElementById('nmOk').click()"); wait(g,4); print(ev("say.splice(0)")); I.append(grab(g)); sheet('feed',I[-12:],4)
    # her camp on a flat place
    T(g,"const w=G.wide(200,86);window.W=w;R.pos.set(w[0],G.land.height(w[0],w[1]),w[1]);R.yaw=0;G.camSet(0);S.place('fire',w[0]+2,w[1]+3,0,900);S.place('bed',w[0]-1.6,w[1]+3.4,.4);S.place('barrel',w[0]+4,w[1]+1.2,0);let D=Z.mine[0]||Z.add({sex:'f',g:{c:'tortie',t:0,w:.55,e:3},x:0,z:0,name:'Olive'});Object.assign(D,{tame:1,trust:3,fed:.9,love:6,flee:0,on:null,jp:null,st:'idle',do:{},goal:null});D.pos.set(w[0]+3,0,w[1]+5);D.fresh=true;D.greet=1")
    if 'camp' in WHAT:
        I=[]
        for k in range(24):
            wait(g,2.5 if k<5 else 6); dcam(g,'Z.mine[0]',.9,1.3); I.append(grab(g))
            if k%4==0: print(k,st(),ev("say.splice(0)"))
        sheet('camp',I,6,380)
        T(g,"const D=Z.mine[0];D.on=null;D.st='idle';D.do={};D.nap=0;D.wt=30;D.goal=null;D.pos.set(R.pos.x+.2,0,R.pos.z+1.1)"); wait(g,.5); print('act',ev("()=>{const a=(()=>{const a=S.action();return S.lure||a})();a&&a.run();return a&&a.label}")); I=[]
        for a in (1.2,-1.0,.4,1.6): go(g,.7); rcam(g,[0,.45,.4],a,1.9,.2,40); I.append(grab(g))
        sheet('stroke',I,4,420); wait(g,3); print(ev("say.splice(0)"))
    if 'night' in WHAT:
        T(g,"G.weather.tod=.86;G.weather.bake()"); wait(g,1); I=[]; T(g,"S.sleep(S.builds.find(b=>b.id==='bed'))"); go(g,1.2); p=ev("()=>[S.rest.x,R.pos.y,S.rest.z]"); look(g,[p[0],p[1]+.2,p[2]],[p[0]+2.2,p[1]+1.5,p[2]+1.6],44); I.append(grab(g)); print('asleep',st()); dcam(g,'Z.mine[0]',.9,1.3); I.append(grab(g)); g.wait_for_timeout(7600); wait(g,6); print('morning',st(),ev("say.splice(0)")); sheet('night',I,2)
        T(g,"S.panel&&S.closePanel&&S.closePanel();S.busy=0;S.rest=null")
    if 'dog' in WHAT:
        T(g,"G.weather.tod=.45;G.weather.bake();const D=Z.mine[0];D.st='idle';D.on=null;D.do={};D.goal=null;D.pos.set(R.pos.x+2,0,R.pos.z+2);window.BO=S.dogs.add({sex:'m',g:{c:'sand',w:.4,s:0,b:0,m:.5,p:0,e:1},x:R.pos.x+2.9,z:R.pos.z+2.6,name:'Rufus',tame:1,trust:3})"); I=[]
        for k in range(4): go(g,.5); T(g,"BO.pos.x+=(Z.mine[0].pos.x-BO.pos.x)*.2;BO.v=2"); dcam(g,'Z.mine[0]',1.4,1.9,.2); I.append(grab(g))
        print('dog',st(),ev("say.splice(0)")); sheet('dog',I,4,420); T(g,"S.dogs.drop(BO)")
    if 'kittens' in WHAT:
        T(g,"const D=Z.mine[0];D.sex='f';D.wait=0;D.fed=1;D.age=3;for(let i=0;i<30&&Z.mine.length<2;i++)Z.night()"); ok('kittens',ev("()=>Z.mine.length")>1); print('kittens',st()); wait(g,2); I=[]
        for k in range(8): wait(g,3); dcam(g,'Z.mine[1]',.9,.9,.08); I.append(grab(g))
        print(st()); sheet('kittens',I,4,420)
    if 'save' in WHAT:
        r=(ev("()=>{const d=JSON.parse(JSON.stringify(Z.data()));const n=Z.L.length;const o=new Z.constructor(S);o.saved=d;o.build();const m=o.L.map(q=>[q.name,q.tame,q.age].join(' '));const e=new Z.constructor(S);e.saved=undefined;e.build();const r=[n,o.L.length,m,e.L.length,JSON.stringify(d).length];for(const q of[...o.L,...e.L])q.root.removeFromParent();return r}")); ok('every cat is in the save, and an old save gets its cats',r[0]==r[1]>6 and r[3]>4,r)
if __name__=='__main__': run(fn,844,390,True,None,2); done()
