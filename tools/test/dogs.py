# the wild dogs: at the den, being fed until one comes along, a night raid with and without a guard, puppies
import sys,os; sys.argv=['x']+sys.argv[1:]
from strips import *
import horses
from stable_views import FLAT
WHAT=os.environ.get('WHAT','den feed raid guard pups').split()
def ready(g,tod=.42):
    ev=g.evaluate; setup(g,tod); ev(horses.SET); T(g,"window.Z=S.dogs;S.save=()=>{};A.forEach(h=>{h.pos.x+=900});Object.assign(S.items,{meat:9,axe:1,stone:9,wood:9,torch:1});G.weather.auto=false;S.hands.geT=99;S.tool='axe';window.think=()=>document.getElementById('think').firstElementChild.textContent;window.say=[];const t0=S.c.toast;S.c.toast=(m,ms)=>{say.push(m);t0(m,ms)}")
def dcam(g,D,a,r,y=.4,up=.3,f=40):
    p=g.evaluate(f"()=>[{D}.pos.x,{D}.pos.y,{D}.pos.z,{D}.yaw]"); b=p[3]+a; look(g,[p[0],p[1]+y,p[2]],[p[0]+math.sin(b)*r,p[1]+y+up,p[2]+math.cos(b)*r],f)
def wait(g,s):
    for _ in range(int(s/.5)): go(g,.5); g.wait_for_timeout(60)
def fn(g):
    ev=g.evaluate; ready(g); st=lambda:ev("()=>Z.L.map(D=>[D.id,D.coat,D.st,D.trust,D.tame,D.nerve.toFixed(1),D.pos.distanceTo(R.pos).toFixed(1),Object.keys(D.do).filter(k=>D.do[k]).join('+')].join(' '))")
    print('den',ev("()=>[Z.den,G.land.height(Z.den.x,Z.den.z)]"))
    if 'den' in WHAT:
        T(g,"const d=Z.den;R.pos.set(d.x+40,0,d.z);R.pos.y=G.land.height(R.pos.x,R.pos.z);R.yaw=-1.57;G.camSet(-1.57)"); I=[]; wait(g,14); print(st()); 
        for i in range(3): dcam(g,f'Z.L[{i}]',.6,2.2); I.append(grab(g))
        p=ev("()=>[Z.den.x,G.land.height(Z.den.x,Z.den.z),Z.den.z]"); look(g,[p[0],p[1]+.4,p[2]],[p[0]+7,p[1]+2.2,p[2]+5],50); I.append(grab(g))
        T(g,"R.pos.x=Z.den.x+20;R.pos.y=G.land.height(R.pos.x,R.pos.z)"); wait(g,3); print(st(),ev("say.splice(0)")); I.append(grab(g)); T(g,"R.pos.x=Z.den.x+9"); wait(g,1); print(st()); I.append(grab(g)); sheet('den',I,3)
    if 'feed' in WHAT:
        T(g,"const d=Z.den;R.pos.set(d.x+15,0,d.z);R.pos.y=G.land.height(R.pos.x,R.pos.z);R.yaw=-1.57;G.camSet(-1.57);Z.L.forEach((D,i)=>{D.pos.set(d.x+i*1.5,0,d.z+i);D.flee=0;D.nerve=0;D.st='idle'})"); wait(g,1); I=[]; got=0
        for k in range(26):
            l=ev("()=>{if(S.busy>0||Z.on)return null;const D=Z.wild.sort((a,b)=>a.pos.distanceTo(R.pos)-b.pos.distanceTo(R.pos))[0];if(D){R.yaw=Math.atan2(D.pos.x-R.pos.x,D.pos.z-R.pos.z);G.camSet(R.yaw)}const a=(()=>{const a=S.action();return S.lure||a})();if(a&&/^Offer|Hold out/.test(a.label)){a.run();return a.label}return a&&a.label}"); wait(g,2.5)
            if l and('Throw' in l or 'Hold' in l): print(k,l,ev("say.splice(0)")); dcam(g,'Z.wild.sort((a,b)=>a.pos.distanceTo(R.pos)-b.pos.distanceTo(R.pos))[0]',.9,2.6); I.append(grab(g))
            if l and 'Hold' in l:
                rcam(g,[0,.7,.5],1.3,2.6,.2,38); I.append(grab(g)); go(g,.4); rcam(g,[0,.7,.5],-.9,2.4,.2,38)
                I.append(grab(g)); break
            if k%5==4: print('   ',st())
        wait(g,2); print(st(),ev("say.splice(0)"),ev("()=>document.getElementById('naming').hidden"),ev("()=>document.getElementById('nmTitle').textContent+' | '+document.getElementById('nmCoat').textContent+' | '+document.getElementById('nmName').value")); shot(g,'name'); T(g,"document.getElementById('nmOk').click()"); wait(g,3); I.append(grab(g)); dcam(g,'Z.mine[0]',.7,2.2); I.append(grab(g)); sheet('feed',I[-12:],4)
        ok('one of them comes along',ev("()=>Z.mine.length")==1)
    def raid(guard):
        # her camp on a flat place: three hens and a goat, no fence
        T(g,"if(Z.raid)Z.raid=null;Z.done=0;S.diary.page.n=4;S.torchOn=false;const w=G.wide(200,86);window.W=w;R.pos.set(w[0],G.land.height(w[0],w[1]),w[1]);R.yaw=0;G.camSet(0);S.hens.L.forEach(b=>{b.tame=0});for(let i=0;i<3;i++){const b=S.hens.make(i,w[0]+2+i*.7,w[1]+6,{home:{x:w[0]+3,z:w[1]+6},tame:1,name:['Pip','Dotty','Olive'][i]});}G.weather.tod=.90;G.weather.bake()"); go(g,.5)
        if guard: T(g,"let D=Z.mine[0]||Z.add({sex:'m',g:{c:'sand',w:.4,s:0,b:0,m:.5,p:0,e:1},x:0,z:0,name:'Rufus',tame:1,trust:3});D.tame=1;D.fed=1;D.pos.set(W[0]+4,0,W[1]+4);Z.order(D,'guard')")
        else: T(g,"Z.mine.forEach(D=>Z.drop(D))")
        T(g,"while(Z.wild.length<3)Z.pack(1);Z.wild.forEach(D=>{D.trust=0;D.nerve=0;D.flee=0;D.st='idle'});Z.begin(R.pos)"); print('begin',ev("()=>Z.raid&&[Z.raid.T.k,Z.raid.ph]")); I=[]
        for k in range(44):
            wait(g,1.5); r=ev("()=>Z.raid&&[Z.raid.ph,Z.raid.T.k,Z.raid.t.toFixed(0)].join(' ')")
            if k%3==0 or not r: print(r,st(),ev("say.splice(0)"))
            if k%4==2 or not r: 
                p=ev("()=>{const D=(Z.raid?Z.raid.who:0)||Z.wild[0],h=S.hens.L.find(b=>b.tame);const c=h?h.p:R.pos;return [c.x,c.y,c.z,D.pos.x,D.pos.z]}"); a=math.atan2(p[0]-p[3],p[2]-p[4]); look(g,[p[0],p[1]+.5,p[2]],[p[0]+math.sin(a)*7,p[1]+2.4,p[2]+math.cos(a)*7],50); I.append(grab(g))
            if not r: break
        print('left',ev("()=>S.hens.L.filter(b=>b.tame).map(b=>b.name)")); return I
    if 'raid' in WHAT: sheet('raid',raid(False),4)
    if 'guard' in WHAT: sheet('guard',raid(True),4); ok('the guard scares two of them or more',ev("()=>Z.wild.filter(D=>D.nerve>.8).length")>1,ev("()=>Z.wild.map(D=>+D.nerve.toFixed(1))"))
    if 'pups' in WHAT:
        T(g,"G.weather.tod=.35;G.weather.bake();const w=G.wide(200,86);window.W=w;R.pos.set(w[0],G.land.height(w[0],w[1]),w[1]);R.yaw=0;G.camSet(0);Z.mine.forEach(D=>Z.drop(D));Z.add({sex:'m',g:{c:'sand',w:.4,s:0,b:0,m:.5,p:0,e:1},x:w[0]+2,z:w[1]+4,name:'Rufus',tame:1,trust:3,fed:1});Z.add({sex:'f',g:{c:'black',w:.4,s:1,b:0,m:0,p:0,e:2},x:w[0]+3,z:w[1]+4,name:'Juno',tame:1,trust:3,fed:1});Z.night()"); ok('no puppies after one night',ev("()=>Z.mine.length")==2); T(g,"for(let i=0;i<4;i++)Z.night();Z.morning()"); ok('but after a few',ev("()=>Z.mine.length")>2); print(st()); I=[]
        for k in range(8): wait(g,3); p=ev("()=>{const D=Z.mine[2]||Z.mine[0];return [D.pos.x,D.pos.y,D.pos.z]}"); look(g,[p[0],p[1]+.25,p[2]],[p[0]+2.6,p[1]+1.3,p[2]+2.2],42); I.append(grab(g))
        print(st(),ev("say.splice(0)")); sheet('pups',I,4); T(g,"for(let i=0;i<3;i++)Z.night()"); print(st(),ev("()=>Z.news")); T(g,"const d=JSON.stringify(Z.data());window.DD=d"); print(ev("DD.length"),ev("DD.slice(0,200)"))
if __name__=='__main__': run(fn,640,400,False,None,1); done()
