# what every kind of dog and cat is good at: the naming card, the whistle, goats and hens brought home, arrows and driftwood fetched, a scent, walks, a warning, presents
import sys,os; sys.argv=['x']+sys.argv[1:]
from strips import *
import horses
WHAT=os.environ.get('WHAT','card goats hens arrow sea scent walk doll watch calm night book').split()
def ready(g,tod=.42):
    ev=g.evaluate; setup(g,tod); ev(horses.SET); T(g,"""window.Z=S.dogs;window.C=S.cats;window.K=S.knack;S.save=()=>{};A.forEach(h=>{h.pos.x+=900});Object.assign(S.items,{meat:9,fish:9,bow:1,arrows:3,axe:1});G.weather.auto=false;S.hands.geT=99;window.say=[];const t0=S.c.toast;S.c.toast=(m,ms)=>{say.push(m);t0(m,ms)}
        window.BR=(await0)=>0;Z.wild.forEach(D=>Z.drop(D));Z.joined=1e9;const w=G.wide(200,86);window.W=w;S.diary.page.n=4;S.diary.ch=9;K.meetT=1e9;S.stats=0
        window.spot=(x,z)=>{R.pos.set(x,G.land.height(x,z),z)};spot(w[0],w[1]);R.yaw=0;G.camSet(0)""")
    ev("async()=>{const B=await import('/src/dogbody.js');window.pure=i=>B.pure(i);window.mix=(a,b)=>B.cross(B.pure(a),B.pure(b))}")
    T(g,"window.dog=(i,o={})=>{Z.mine.forEach(D=>Z.drop(D));return window.D=Z.add({sex:'m',g:typeof i==='object'?i:pure(i),x:R.pos.x+1,z:R.pos.z-1,name:'Rufus',tame:1,trust:3,fed:1,...o})};window.cat=(k,c,o={})=>{C.mine.forEach(q=>C.drop?C.drop(q):C.L.splice(C.L.indexOf(q),1)&&q.root.removeFromParent());return window.Q=C.add({sex:'f',g:{c,t:1,w:.4,e:1,k},x:R.pos.x+1.5,z:R.pos.z+1,name:'Olive',tame:1,trust:3,fed:.9,love:6})}")
def wait(g,s,at=None):
    """at: whom she looks after; what is behind her back is not drawn"""
    for _ in range(int(s/.5)): at and T(g,f"const q={at};G.camSet(Math.atan2(q.pos.x-R.pos.x,q.pos.z-R.pos.z))"); go(g,.5); g.wait_for_timeout(12)
def frame(g,a,b,r=7,up=2.6,f=46,side=1.0):
    """both in one picture, seen from the side"""
    p=g.evaluate("([a,b])=>{const A_=eval(a),B_=eval(b);return [A_.x,A_.z,B_.x,B_.z,G.land.height((A_.x+B_.x)/2,(A_.z+B_.z)/2)]}",[a,b]); x,z=(p[0]+p[2])/2,(p[1]+p[3])/2; d=math.hypot(p[0]-p[2],p[1]-p[3]); n=math.atan2(p[2]-p[0],p[3]-p[1])+side*math.pi/2; q=max(r,d*1.15); cx,cz=x+math.sin(n)*q,z+math.cos(n)*q; gy=g.evaluate("([x,z])=>G.land.height(x,z)",[cx,cz]); look(g,[x,p[4]+.6,z],[cx,max(gy+.8,p[4]+up*q/r*.8),cz],f)
def ask(g,k): return g.evaluate("k=>{S.call.pick(k,D);return say.splice(0)}",k)
PEN="""for(const q of [...S.ranch.segs])S.ranch.drop(q);const x=W[0]+OX,z=W[1]+OZ,P=(a,b,g)=>S.ranch.add({x:x+a[0],z:z+a[1]},{x:x+b[0],z:z+b[1]},g);const L=[-6,-2,2,6];for(let i=0;i<3;i++){P([L[i],6],[L[i+1],6]);P([-6,L[i]],[-6,L[i+1]]);P([6,L[i]],[6,L[i+1]]);const q=P([L[i],-6],[L[i+1],-6],i===1);if(i===1){window.GT=q;q.open=true}}S.ranch.dirty=true;S.ranch.update(.6);S.ranch.survey()"""
def fn(g):
    ev=g.evaluate; ready(g); bad=[]
    if 'card' in WHAT:
        print('kinds',ev("()=>[0,1,2,3,4,5].map(i=>{const D=dog(i);return Z.kind(D)+' | '+K.of(D)+' | '+K.calls(D).join(' ')})")); print('mixed',ev("()=>[[1,2],[3,5],[2,4],[0,1]].map(([a,b])=>{const D=dog(mix(a,b));return Z.kind(D)+' | '+K.of(D)+' | '+K.calls(D).join(' ')})")); print('old save, no papers',ev("()=>{const D=dog({c:'sand',w:.4,s:0,b:0,m:.5,p:0,e:1});return Z.kind(D)+' | '+K.of(D)+' | '+K.calls(D).join(' ')}"))
        print('cats',ev("()=>[[0,'tabby'],[1,'tabby'],[2,'manul'],[3,'seal']].map(([k,c])=>{const q=cat(k,c);return C.card(q).look.name})"))
        T(g,"const D=dog(mix(1,2));document.body.classList.remove('photo');S.nameHorse(Z.card(D),'A friend with a tail',()=>{})"); go(g,.3); shot(g,'card'); T(g,"document.getElementById('nmOk').click();D.pos.set(R.pos.x+1.5,0,R.pos.z+3)"); go(g,1); T(g,"S.call.open();S.call.H=D;S.call.draw()"); go(g,.2); shot(g,'wheel'); T(g,"S.call.shut()"); T(g,"document.body.classList.add('photo')")
    if 'goats' in WHAT:
        T(g,"dog(1);say.length=0;"+PEN.replace('OX','0').replace('OZ','16')); T(g,"const L=S.ranch.goats().slice(0,3);window.GO=L;L.forEach((q,i)=>{q.friend=true;q.pos.set(W[0]+[-14,-10,16][i],0,W[1]+[14,22,20][i]);q.home.copy(q.pos);q.kid=false});R.pos.set(W[0]-3,R.pos.y,W[1]+3)"); go(g,1); print('ask',ask(g,'gather')); I=[]; t=0
        while t<150 and ev("()=>!!D.job"):
            wait(g,2,'D'); t+=2; os.environ.get('LOG') and print(t,ev("()=>D.job&&JSON.stringify({d:[D.pos.x-W[0],D.pos.z-W[1],D.v],g:GO.map(q=>[q.pos.x-W[0],q.pos.z-W[1],q.v,q.goal?1:0]),j:[D.job.T.o===GO[0]?0:D.job.T.o===GO[1]?1:2,D.job.T0,D.job.near,D.job.det]},(k,v)=>typeof v==='number'?+v.toFixed(1):v)"))
            if t%6==0: frame(g,'D.pos','D.job?D.job.T.p:W0'.replace('W0','D.pos'),6); I.append(grab(g))
        n=ev("()=>GO.map(q=>!!S.ranch.pen(q.pos))"); os.environ.get('LOG') and print(ev("()=>[Z.loose(75,D.pos).length,K.stray(D).length,GO.map(q=>[q.friend,q.pen,!!q.lead,q.follow,q.lost||0]),S.ranch.pens]")); print('goats in the pen',n,'after',t,'s',ev("say.splice(0)")); sheet('goats',I[:16],4,480); all(n) or bad.append('goats')
        frame(g,'D.pos','GT.G.position',9,3.4); shot(g,'goats_end',False); T(g,"for(const q of [...S.ranch.segs])S.ranch.drop(q);GO.forEach(q=>q.pos.x+=400)")
    if 'hens' in WHAT:
        T(g,"dog(3);say.length=0;S.hens.L.forEach(b=>{b.tame=0});S.place('bed',W[0]+2,W[1]+4,.4);window.HE=[0,1,2,0].map((k,i)=>S.hens.make(k,W[0]+[-16,-18,14,-15][i],W[1]+[20,16,22,17][i],{home:{x:W[0]-10,z:W[1]+18},tame:1,name:['Pip','Dotty','Olive','Hazel'][i]}));G.weather.tod=.74"); I=[]; t=0
        while ev('G.weather.night')<.12: T(g,'G.weather.tod+=.004'); go(g,.1)
        T(g,'D.gt=0'); wait(g,2); print('at dusk, by itself',ev("()=>D.job&&D.job.k"),ev("G.weather.night"))
        while t<150 and ev("()=>!!D.job"):
            wait(g,2,'D'); t+=2; os.environ.get('LOG') and print(t,ev("()=>D.job&&JSON.stringify({d:[D.pos.x-W[0],D.pos.z-W[1]],h:HE.map(q=>[q.p.x-W[0],q.p.z-W[1],q.act]),j:[HE.indexOf(D.job.T.o),D.job.T0,D.job.near,D.job.det,D.job.via]},(k,v)=>typeof v==='number'?+v.toFixed(1):v)"))
            if t%4==0: frame(g,'D.pos','D.job?D.job.T.p:D.pos',4.2,1.9); I.append(grab(g))
        n=ev("()=>HE.map(b=>+Math.hypot(b.p.x-W[0]-2,b.p.z-W[1]-4).toFixed(1))"); print('hens from the bed',n,'after',t,'s',ev("say.splice(0)")); I and sheet('hens',I[:16],4,480); max(n)<14 or bad.append('hens'); T(g,"HE.forEach(b=>S.hens.L.splice(S.hens.L.indexOf(b),1));S.builds.splice(0);G.weather.tod=.42;G.weather.bake()")
    if 'arrow' in WHAT:
        T(g,"dog(2);say.length=0;S.items.arrows=3;const V3=G.V;for(const [x,z] of [[5,14],[-6,17]]){const a={m:new R.root.constructor(),v:new V3(),stuck:150,t:1,tt:2,d:new V3(0,-.8,.6)};const q=S.mesh(S.arrowGeo(),S.arrowM);a.m=q;q.position.set(R.pos.x+x,G.land.height(R.pos.x+x,R.pos.z+z)+.25,R.pos.z+z);S.arrows.push(a)}"); I=[]; t=0
        while t<40 and ev("()=>S.arrows.length>0||!!D.job"):
            wait(g,1,'D'); t+=1
            if ev("()=>!!D.job"): frame(g,'D.pos','R.pos',3.4,1.5); I.append(grab(g))
        n=ev("S.items.arrows"); print('arrows',n,'after',t,'s',ev("say.splice(0)")); I and sheet('arrow',I[:16],4,480); n==5 or bad.append('arrows')
    if 'sea' in WHAT:
        T(g,"const a=.55;let r=700;while(G.land.offshore(Math.cos(a)*r,Math.sin(a)*r)>-5)r-=1;spot(Math.cos(a)*r,Math.sin(a)*r);R.yaw=Math.atan2(Math.cos(a),Math.sin(a));G.camSet(R.yaw);dog(2);D.pos.set(R.pos.x-1,0,R.pos.z-1);say.length=0;window.IT=JSON.stringify(S.items)"); go(g,1); print('ask',ask(g,'fetch')); I=[]; t=0
        while t<40 and ev("()=>!!D.job"):
            wait(g,1,'D'); t+=1; frame(g,'D.pos','R.pos',3.4,1.5); I.append(grab(g))
        ok=ev("()=>JSON.stringify(S.items)!==IT"); print('from the sea',ok,'after',t,'s',ev("say.splice(0)")); go(g,.5); frame(g,'D.pos','R.pos',2.6,1.2); I.append(grab(g)); sheet('sea',I[:16],4,480); ok or bad.append('sea'); T(g,"spot(W[0],W[1])")
    if 'scent' in WHAT:
        T(g,"dog(5);const P=G.surv.c.sights.remains.L.filter(p=>p.say);S.flags={...S.flags};for(const k in S.flags)if(k.startsWith('rm_'))delete S.flags[k];const q=P[3];window.PP=q;const l=Math.hypot(q.x,q.z);spot(q.x-q.x/l*60,q.z-q.z/l*60);D.pos.set(R.pos.x+1,0,R.pos.z);say.length=0"); go(g,1); print('ask',ask(g,'seek'),ev("()=>D.job&&[D.job.P?.id,D.job.x,D.job.z]")); I=[]; t=0
        while t<90 and ev("()=>!!D.job"):
            T(g,"const d=D.pos.distanceTo(R.pos);R.yaw=Math.atan2(D.pos.x-R.pos.x,D.pos.z-R.pos.z);if(d>4){const k=.5*2.4;R.pos.x+=Math.sin(R.yaw)*k;R.pos.z+=Math.cos(R.yaw)*k;R.pos.y=G.land.height(R.pos.x,R.pos.z)}G.camSet(R.yaw)"); go(g,.5); g.wait_for_timeout(8); t+=.5
            if t%4==0: frame(g,'D.pos','R.pos',5,2.2); I.append(grab(g))
            if ev("()=>!!D.job?.found"): break
        ok=ev("()=>!!D.job?.found"); print('found',ok,'after',t,'s',ev("say.splice(0)")); go(g,2); p=ev("[D.pos.x,D.pos.y,D.pos.z,PP.x,PP.z]"); a=math.atan2(p[0]-p[3],p[2]-p[4]); look(g,[p[0],p[1]+.5,p[2]],[p[0]+math.sin(a+.5)*5,p[1]+1.9,p[2]+math.cos(a+.5)*5],50); I.append(grab(g)); sheet('scent',I[-12:],4,480); ok or bad.append('scent'); T(g,"spot(W[0],W[1]);dog(0);Z.drop(D)")
    def stroll(n,k,c,T_=16):
        T(g,f"cat({k},'{c}');S.place('bed',W[0]-2,W[1]-3,.4);G.weather.tod=.42;G.weather.bake();say.length=0;R.yaw=0;Q.al=.2"); I=[]; seen=0
        for i in range(T_):
            stick(g,.45,False,0); go(g,1,0); g.wait_for_timeout(8); s=ev("()=>[Q.st,Q.pos.distanceTo(R.pos)]"); seen+=s[0]=='along'; os.environ.get('LOG') and print(i,ev("()=>JSON.stringify([Q.st,Q.al,Q.on?1:0,!!Q.jp,Q.age,Q.greet,Q.goal?1:0,R.speed,Q.pos.distanceTo(R.pos),Q.g.k,K.cat(Q,1),C.L.includes(Q)],(k,v)=>typeof v==='number'?+v.toFixed(2):v)"))
            if i%2: frame(g,'Q.pos','R.pos',2.8,1.1); I.append(grab(g))
        stick(g,0); 
        for i in range(8):
            go(g,1.5); frame(g,'Q.pos','R.pos',2.8,1.1); I.append(grab(g))
        os.environ.get('LOG') and print(ev("()=>JSON.stringify([Q.st,Q.do,Q.on?1:0,Q.fed,Q.flee,Q.greet,R.speed,S.busy,S.panel,G.mode,G.input.frozen,G.weather.night,G.weather.rain,C.base(),R.pos.x-W[0],R.pos.z-W[1],Q.pos.distanceTo(R.pos),!!S.combo])"))
        print(n,'beside her for',seen,'of',T_,'s',ev("say.splice(0)")); sheet(n,I[:16],4,480); return seen
    if 'walk' in WHAT: any(stroll('walk',1,'tabby')>5 for _ in range(3)) or bad.append('walk'); T(g,"spot(W[0],W[1])") # a cat does not come every time
    if 'doll' in WHAT:
        T(g,"S.builds.splice(0);C.seenB.clear();cat(3,'seal');Q.pos.set(R.pos.x+9,0,R.pos.z+5);Q.dl=2;say.length=0;R.speed=0"); # with a perch about it may prefer that

        for i in range(24): go(g,1.5)
        n=ev("Q.pos.distanceTo(R.pos)"); frame(g,'Q.pos','R.pos',2.6,1.1); shot(g,'doll',False); print('ragdoll came to',round(n,1),'m'); n<3.4 or bad.append('doll')
    if 'watch' in WHAT:
        T(g,"cat(2,'manul');Q.pos.set(R.pos.x+3,0,R.pos.z+2);G.weather.tod=.90;G.weather.bake();Z.wild.length||Z.pack(3);Z.done=0;Z.raid=null;Z.rt=.1;Z.sure=1;say.length=0;K.warned=0;S.diary.page.n=9"); go(g,2); a=ev("()=>[!!Z.raid,Q.watch>0,Z.rt]"); frame(g,'Q.pos','R.pos',2.8,1.1); shot(g,'watch',False); print('warned',a,ev("say.splice(0)")); wait(g,a[2]+6); b=ev("()=>!!Z.raid"); print('and they come',b,ev("say.splice(0)")); (not a[0] and a[1] and b) or bad.append('watch'); T(g,"Z.raid=null;Z.wild.forEach(D=>Z.drop(D));G.weather.tod=.42;G.weather.bake()")
    if 'calm' in WHAT:
        T(g,"dog(4);LU.pos.set(R.pos.x+3,0,R.pos.z+2);LU.nerve=1;D.pos.set(R.pos.x+2,0,R.pos.z+1);say.length=0"); a=ev("LU.nerve"); wait(g,5); b=ev("LU.nerve"); T(g,"Z.drop(D);LU.nerve=1"); wait(g,5); c=ev("LU.nerve"); print('nerve after 5 s: with a retriever',round(b,2),'without',round(c,2),ev("say.splice(0)")); b<c or bad.append('calm')
    if 'night' in WHAT:
        print('forty nights',ev("()=>{const n={};dog(0);cat(0,'tabby');for(let i=0;i<40;i++){const o=[];D.fed=Q.fed=1;K.dogs(o);K.cats(o);for(const [t] of o){const k=t.replace(/Rufus|Olive/g,'_').slice(0,34);n[k]=(n[k]||0)+1}}return n}")); print('ragdoll',ev("()=>{cat(3,'seal');const o=[];K.cats(o);return [K.doll,o.map(q=>q[0])]}"))
    if 'book' in WHAT:
        T(g,"dog(mix(3,5));document.body.classList.remove('photo');S.items.pot=0;S.done.got_journal=1;S.toggleDiary();S.diary.tab('Herd')"); go(g,.2); g.wait_for_timeout(300); shot(g,'book'); print('jobs',ev("K.jobs"),ev("()=>JSON.stringify(S.diary.page.log)"))
    print('problems',bad)
if __name__=='__main__': run(fn,640,400,False,None,1)
