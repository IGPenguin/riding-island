# the round pen: finding a place, putting it up, what it looks like, and a whole session with a horse
import sys,os; W=os.environ.get('WHAT','build').split(); sys.argv=['x']
from strips import *
import horses
FLAT="""()=>{let best=null,m=9,ok=0,n=0;const Z=S.ring;for(let i=0;i<5000;i++){const a=(i*2.39996)%6.283,r=110+((i*7.13)%180),x=Math.cos(a)*r,z=Math.sin(a)*r;if(G.land.offshore(x,z)>-22)continue;n++;R.pos.set(x,G.land.height(x,z),z);R.yaw=(i%8)*.785;const L=Z.layout();if(L.why)continue;ok++;if(window.GRASS&&GA(L.b.x,L.b.z)+GA(L.b.x+7,L.b.z)+GA(L.b.x-7,L.b.z)+GA(L.b.x,L.b.z+7)+GA(L.b.x,L.b.z-7)<4)continue;const b=L.b,h=[0,1,2,3,4,5,6,7].map(k=>G.land.height(b.x+Math.sin(k*.785)*8,b.z+Math.cos(k*.785)*8)),q=Math.max(...h)-Math.min(...h);if(q<m){m=q;best=[x,z,R.yaw]}if(m<.4&&ok>20)break}R.pos.set(best[0],G.land.height(best[0],best[1]),best[1]);R.yaw=best[2];G.camSet(R.yaw);return [...best.map(v=>+v.toFixed(2)),+m.toFixed(2),ok,n]}"""
def ready(g,tod=.40):
    ev=g.evaluate; setup(g,tod); ev(horses.SET); T(g,"S.save=()=>{};document.body.classList.add('photo');A.forEach(h=>h.pos.x+=900);Object.assign(S.items,{axe:1,wood:40,boards:30,grass:8,lasso:1});S.tool='axe';G.weather.auto=false;S.hands.geT=99;for(const k of['ring','lunge','stable'])S.flags[k]=1;window.SAY=()=>[document.getElementById('signs').innerText,document.getElementById('think').firstElementChild.textContent]")
    ev("async()=>{window.GA=(await import('/src/world.js')).grassAt;window.GRASS=1}"); print('place',ev(FLAT))
def built(g):
    ready(g); T(g,"window.B=S.ring.add(S.ring.layout().b);S.clearTrees();S.items.boards=6;const M=(H,x,z,y)=>{H.pos.set(B.x+x,G.land.height(B.x+x,B.z+z),B.z+z);H.yaw=y;H.home=H.pos.clone();H.spot=null;H.to=null;H.graze=0};window.PUT=M;window.ME=(x,z,y)=>{R.pos.set(B.x+x,G.land.height(B.x+x,B.z+z),B.z+z);R.yaw=y;G.camSet(y)}")
def cam(g,x,y,z,tx,ty,tz,f=50): p=g.evaluate("([a,b])=>[a,b].map(q=>[B.x+q[0],B.y+q[1],B.z+q[2]])",[[x,y,z],[tx,ty,tz]]); look(g,p[1],p[0],f)
def build(g):
    ev=g.evaluate; ready(g); I=[]; ev("()=>S.ring.start_()"); go(g,.4); rcam(g,[0,2,0],3.14,7,3,60); I.append(grab(g)); print(ev("()=>[S.action()?.label,S.ring.layout().why]")); T(g,"S.action().run()"); go(g,.1); T(g,"window.B=S.ring.L[0]"); go(g,1.2); rcam(g,[0,2,0],3.14,7,3,60); I.append(grab(g)); go(g,2.5)
    print(ev("()=>[S.items.boards,S.items.wood,S.ranch.segs.length,S.ranch.pens.map(p=>p.area),S.ranch.mode]"))
    cam(g,0,9,19,0,0,0,52); I.append(grab(g)); cam(g,-13,3.2,9,0,.6,0,50); I.append(grab(g)); cam(g,0,1.7,5.5,0,.9,-3,60); I.append(grab(g)); a=ev("()=>B.yaw"); cam(g,math.sin(a)*4,1.6,math.cos(a)*4,math.sin(a)*8.2,.9,math.cos(a)*8.2,55); I.append(grab(g)); sheet('build',I,3)
def session(g,H="A[0]",wild=False):
    ev=g.evaluate; built(g); T(g,f"window.K={H};K.name='Luna';K.pen=0;PUT(K,-4.5,1,0);ME(0,.6,-1.2);S.items.lasso=1;"+("K.wild=true;K.tame=false;K.calmed=60;K.bond=0;" if wild else "K.bond=40;")); go(g,.3); print(ev("()=>S.action()?.label")); T(g,"S.action().run()"); I=[]; q=0
    for k in range(400):
        go(g,.2); s=ev("()=>{const o=S.ring.on;if(!o)return null;return [o.m,+o.q.toFixed(2),+o.e.toFixed(2),o.g,+o.fear.toFixed(2),o.d,o.seen,+K.speed.toFixed(1),+Math.hypot(K.pos.x-B.x,K.pos.z-B.z).toFixed(1),o.half,o.p,o.line]}")
        if not s: print('over at',k*.2,ev("()=>[K.wild,K.bond,K.ls,SAY(),S.panel]")); break
        if k%12==0: print(round(k*.2,1),s)
        if s[0]=='work':
            if s[2]<.42 and k%6==0: T(g,"S.ring.crack()")
            if s[1]>=.5 and not s[9]: T(g,"S.ring.around(S.ring.on)"); print('turn')
            if s[1]>=.97: print('quiet',k*.2); T(g,"S.ring.tap()")
        if k in (4,5,20,40,60,90,110) or s[0]=='quiet' and k%7==0: T(g,"const c=S.ring.cam();0"); I.append(ingame(g))
    for k in range(5): go(g,.7); g.wait_for_timeout(500); I.append(ingame(g))
    print(ev("()=>[K.name,K.wild,K.act?.k,S.panel,SAY()]")); sheet('wild' if wild else 'session',I,4)
def ingame(g): return grab(g)
def start(g,setup_="",H="A[0]"):
    built(g); T(g,f"window.K={H};K.name='Luna';PUT(K,-4.5,1,0);ME(0,.6,-1.2);{setup_}"); go(g,.3); T(g,"S.ring.start(K,B)")
def pose(g):
    start(g,"K.bond=40"); T(g,"const o=S.ring.on;o.e=.6;o.q=.3;o.half=1"); go(g,3); I=[]
    for a in (.3,1.4,3.14,-1.4): rcam(g,[0,1.0,0],a,2.7,.2,40); I.append(grab(g))
    T(g,"S.ring.crack()")
    for k in range(12): go(g,.0667); rcam(g,[0,1.1,.3],-1.35,4.4,.3,44); I.append(grab(g))
    sheet('pose',I,4)
def signs(g):
    ev=g.evaluate; start(g,"K.bond=40"); T(g,"const o=S.ring.on;o.e=.6;o.half=1"); I=[]
    for q in (0,.3,.55,.85,.97):
        T(g,f"const o=S.ring.on;o.q={q};o.e=.5;o.t=.1"); go(g,3.2 if q<.9 else 1.6)
        for k in range(2):
            go(g,.35); p=ev("()=>[K.pos.x,K.pos.y,K.pos.z,K.yaw,S.ring.on.d]"); a=p[3]+p[4]*1.1*(1 if True else 1); look(g,[p[0]+math.sin(p[3])*.55,p[1]+1.35,p[2]+math.cos(p[3])*.55],[p[0]+math.sin(a)*3.6,p[1]+1.6,p[2]+math.cos(a)*3.6],42); I.append(grab(g))
    sheet('signs',I,4)
def foal(g):
    # three lessons on three days, and the first ride
    ev=g.evaluate; start(g,"K.dam=A[1].id;K.grow(0);K.bond=12;K.ls=null;K.age=0;S.items.lasso=1"); I=[]
    for n in (1,2,3):
        if n>1: T(g,f"S.ring.stop();S.leads.freeAll();K.act=null;K.age={n-1};K.grow({n-1});S.diary.page.n+=1;PUT(K,-4,1,0);ME(0,.6,-1.2)"); go(g,.4); print(n,ev("()=>[S.action()?.label,K.ls,S.ring.may(K)]")); ev("()=>S.ring.start(K,B)")
        for k in range(300):
            if n==2: # she walks round with it, and stands still when it stops
                ev("()=>{const o=S.ring.on;if(!o)return;const a=Math.atan2(R.pos.x-B.x,R.pos.z-B.z),r=Math.hypot(R.pos.x-B.x,R.pos.z-B.z),y=a+Math.PI/2+(r-4.6)*.4;G.camSet(y);G.input.mode='touch';G.input.stick=K.balk?null:{id:1,x:0,y:0,dx:0,dy:-.62}}")
            go(g,.25); s=ev("()=>{const o=S.ring.on;if(!o)return null;return [o.m,o.p,o.i,+o.q.toFixed(2),+o.sum.toFixed(2),+K.speed.toFixed(1),+(K.lead?.gap||0).toFixed(1),o.half,+o.e.toFixed(2),o.line]}")
            if not s: print('over at',k*.25,ev("()=>[K.ls,K.bond,SAY()]")); break
            if k%16==0: print(k*.25,s)
            if n==3:
                if s[8]<.4 and k%6==0: T(g,"S.ring.crack()")
                if s[3]>=.5 and not s[7]: T(g,"S.ring.around(S.ring.on)")
                if s[3]>=.97 and s[0]=='work': T(g,"S.ring.tap()")
            if k%(14 if n==1 else 24)==8 and len(I)<18: I.append(ingame(g))
        T(g,"G.input.stick=null"); go(g,1)
        for _ in range(4): g.wait_for_timeout(500); go(g,.6)
        I.append(ingame(g))
    go(g,2.5); T(g,"S.ring.stop();K.act=null;K.age=3;K.grow(3);K.pos.set(R.pos.x+1.2,R.pos.y,R.pos.z);G.input.tap.mount=1"); go(g,3); g.wait_for_timeout(900); go(g,.5); print('first ride',ev("()=>[G.mode,K.ls,K.bond,SAY()]")); I.append(ingame(g)); sheet('foal',I,5)
def ui(g):
    # as it looks on her phone, both ways up, and walking in front of the shoulder
    ev=g.evaluate; start(g,"K.bond=40"); T(g,"document.body.classList.remove('photo');G.input.mode='touch';document.documentElement.dataset.input='touch';document.body.dataset.input='touch'"); n=os.environ.get('NAME','ui')
    T(g,"S.ring.stop();S.ring.whip.cold=1"); go(g,.5); shot(g,n+'0'); T(g,"S.ring.start(K,B);const o=S.ring.on;o.e=.6"); go(g,4); shot(g,n+'1'); T(g,"S.ring.on.half=1;S.ring.on.q=.94;S.ring.on.seen=3"); go(g,1.6); shot(g,n+'2'); T(g,"S.ring.tap()"); go(g,3); shot(g,n+'3')
    T(g,"S.ring.resume(.6);S.ring.on.q=.3"); go(g,2)
    for k in range(14):
        T(g,"G.input.stick={id:1,x:0,y:0,dx:-.62,dy:-.45}"); go(g,.4); print(ev("()=>{const o=S.ring.on;return o&&[+S.ring.bear(K,R.pos).toFixed(2),o.g,+o.e.toFixed(2),o.d,+K.speed.toFixed(1),+Math.hypot(R.pos.x-B.x,R.pos.z-B.z).toFixed(1),o.line,+R.dir.toFixed(2)]}")); k==3 and shot(g,n+'4')
def misc(g):
    ev=g.evaluate; start(g,"K.bond=40"); T(g,"document.body.classList.remove('photo');const o=S.ring.on;o.e=.6"); go(g,2)
    print('in front:'); 
    for k in range(12):
        T(g,"const s=S.ring.on.d>0?-1:1;G.input.mode='touch';G.input.stick={id:1,x:0,y:0,dx:s*.75*(R.speed>=0?1:1)*1,dy:-.3}"); go(g,.35); print(ev("()=>{const o=S.ring.on;return o&&[+S.ring.bear(K,R.pos).toFixed(2),o.g,+o.e.toFixed(2),o.d,+K.speed.toFixed(1),+Math.hypot(R.pos.x-B.x,R.pos.z-B.z).toFixed(1),o.lean?.toFixed(2),+(o.ah||0).toFixed(2),o.lk,o.line]}"))
    T(g,"G.input.stick=null;S.ring.on.q=.6;S.ring.tap()"); 
    for k in range(9): go(g,.7); print('half way',ev("()=>{const o=S.ring.on;return o&&[o.m,o.p,+K.speed.toFixed(1),+K.pos.distanceTo(R.pos).toFixed(1),o.line]}"))
    T(g,"S.ring.on.q=.96;S.ring.tap()"); go(g,3); T(g,"G.input.stick={id:1,x:0,y:0,dx:0,dy:-.7}"); go(g,.8); T(g,"G.input.stick=null"); print('moved',ev("()=>[S.ring.on.p,S.ring.on.strike,S.ring.on.line]")); go(g,2.2); print(ev("()=>S.ring.on&&[S.ring.on.p,S.ring.on.line]"))
    T(g,"S.ring.stop()"); go(g,.2); print('stopped',ev("()=>[K.act,document.body.className,document.getElementById('signs').hidden,!!S.ring.on]"))
    # a call from outside: the gate lets it out
    T(g,"window.GT=S.ring.gate(B);const a=B.yaw+2.4;R.pos.set(B.x+Math.sin(a)*24,0,B.z+Math.cos(a)*24);K.comeT=20;K.arrived=0")
    for k in range(16): go(g,1); print('called',ev("()=>[K.act?.k,K.act?.i,+K.comeT.toFixed(1),GT.open,+Math.hypot(K.pos.x-B.x,K.pos.z-B.z).toFixed(1),+K.pos.distanceTo(R.pos).toFixed(1)]")) if k%3==0 else 0
    print('gate shut again',ev("()=>[GT.open,B.hold]"))
    # save and load, a gap, mending, taking it down
    print('data',ev("()=>JSON.stringify([S.ring.data(),S.ranch.data().seg.length,S.ranch.segs.length])"))
    T(g,"const q=S.ranch.segs.find(q=>q.ring&&q.ring.i===5);S.timber.fence(q,{x:1,z:0})"); go(g,1); print('hit',ev("()=>[S.ring.data(),S.ranch.segs.length,B.M.geometry.index.count,S.ranch.pens.length]")); T(g,"const a=B.yaw+5*Math.PI/10;ME(Math.sin(a)*7,Math.cos(a)*7,a)"); go(g,.3); I=[grab(g)]; print(ev("()=>S.action()?.label")); T(g,"S.action().run()"); go(g,.5); I.append(grab(g)); print('mended',ev("()=>[S.ring.data()[0][3],S.ranch.segs.length,S.ranch.pens.length]"))
    T(g,"S.ranch.start('take')"); go(g,.2); print(ev("()=>S.action()?.label")); T(g,"S.action().run()"); go(g,.2); print(ev("()=>S.action()?.label")); n=ev("()=>S.items.boards"); T(g,"S.action().run();S.ranch.stop()"); go(g,.6); print('down',ev("()=>[S.ring.L.length,S.ranch.segs.length,S.items.boards,S.group.children.length]"),n); I.append(grab(g)); go(g,2); I.append(grab(g)); sheet('misc',I,2)
def turn_(g):
    ev=g.evaluate; start(g,"K.bond=40"); T(g,"const o=S.ring.on;o.e=.6;o.half=1;o.q=.4"); go(g,3); T(g,"S.ring.around(S.ring.on)"); I=[]
    for k in range(12): go(g,.2); T(g,"0"); look(g,ev("()=>[K.pos.x,K.pos.y+1,K.pos.z]"),ev("()=>[B.x*1.0+(K.pos.x-B.x)*.1,B.y+3.0,B.z+(K.pos.z-B.z)*.1]"),50); I.append(grab(g))
    sheet('turn',I,4)
def fn(g):
    for w in W: {'pose':pose,'signs':signs,'misc':misc,'ui':ui,'foal':foal,'turn':turn_,'build':build,'session':session,'wild':lambda g:session(g,wild=True)}[w](g)
if __name__=='__main__': run(fn,*map(int,os.environ.get('SIZE','640x400').split('x')),'SIZE' in os.environ,None,1)
