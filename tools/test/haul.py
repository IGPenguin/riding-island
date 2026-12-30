# the working horse: WHAT="pull trees moods root home chop plough save" haul.py. Ends with `problems []`
import os
from strips import *
WHAT=os.environ.get('WHAT','pull trees moods root home chop plough save').split(); BAD=[]
def bad(*a): BAD.append(' '.join(map(str,a))); print('!!',*a)
def ready(g):
    setup(g,.40); T(g,"""S.save=()=>{};const W=S.c.wild;for(const q of [...W.lizs,...W.herms])q.p.x=9999;W.lizards=W.hermits=()=>{};Object.assign(S.items,{axe:1,lasso:1});S.tool=null;LU.tack({b:1,s:1,k:1});LU.gr={f:1,s:2,t:1,h:1};LU.bond=90;LU.nat=null;S.nature.think=()=>{};S.diary.page.n=4;S.body.cross=()=>{};S.flags.legs=1;window.U=S.haul;window.SAY=[];const q=S.c.toast;S.c.toast=(t,...a)=>{SAY.push(t);return q(t,...a)};Object.defineProperty(S.c,'playing',{value:()=>true});
      window.LONE=(f,r=13)=>S.c.solids.filter(o=>o.tree&&!o.tree.cut&&!o.tree.rope&&!o.tree.kit&&G.land.offshore(o.x,o.z)<-24&&f(o,o.tree.H*o.tree.s)&&!S.c.solids.some(q=>q!==o&&q.r>0&&Math.hypot(q.x-o.x,q.z-o.z)<r));
      window.BY=(x,z)=>{const h=G.land.height;R.pos.set(x+.6,h(x+.6,z),z);LU.pos.set(x+2.6,h(x+2.6,z+1.8),z+1.8);LU.act=null;LU.speed=0;LU.fed=1;LU.comeT=0;LU.flee=0}""")
said=lambda g:g.evaluate("()=>SAY.splice(0)")
st=lambda g:g.evaluate("()=>{const T=U.on;return T?{p:T.p,kind:T.D.kind,met:+T.met.toFixed(1),q:+(T.q||0).toFixed(2),v:+(T.v||0).toFixed(2),air:+T.air.toFixed(2),fret:+T.fret.toFixed(2),hold:T.hold|0,job:T.job?T.job.st:0}:null}")
label=lambda g:g.evaluate("()=>S.action()?.label||''")
def press(g,word):
    l=label(g)
    if word not in l: bad('button says',repr(l),'instead of',word); return False
    T(g,"S.action().run()"); return True
def tied(g):
    for k in range(260):
        go(g,.1); s=st(g)
        if not s: bad('never tied',said(g)); return False
        if s['p']=='go': go(g,2.4); return True
    bad('it took too long to tie'); return False
def side(g,ang=1.3,r=8.5,up=2.4,back=1.6,f=42): p=g.evaluate("b=>{const a=U.on?.p==='go'?U.on.dir:LU.yaw;return [LU.pos.x-Math.sin(a)*b,LU.pos.y+.8,LU.pos.z-Math.cos(a)*b,a]}",back); a=p[3]+ang; look(g,p[:3],[p[0]+math.sin(a)*r,p[1]+up,p[2]+math.cos(a)*r],f)
def fell(g,lo=7,hi=9.4,lim=1.2):
    """a palm comes down, its crown is cut off, and the horse stands beside it"""
    T(g,f"const o=LONE((o,h)=>h>{lo}&&h<{hi}&&U.roots.heft(o)<{lim})[0];window.O=o;R.pos.set(o.x-1.4,G.land.height(o.x-1.4,o.z),o.z);S.fell(o,null)"); go(g,5)
    T(g,"S.sever(S.down.at(-1),3)"); go(g,.6)
    T(g,"const v=new G.V();S.down.at(-1).parts[0].G.near.getWorldPosition(v);BY(v.x,v.z)"); go(g,.4)
def tow(g,secs,turn=0,dt=1/60):
    y=g.evaluate("()=>U.on.dir"); n=int(secs/.5)
    for k in range(n): a=y+turn*k/max(1,n-1); stick(g,.5,False,a); go(g,.5,a,dt)
    stick(g,0)
CAMP="()=>{for(let i=0;i<9000;i++){const a=i*2.39996,r=230+(i*7.31)%260,x=Math.cos(a)*r,z=Math.sin(a)*r,f=G.land.offshore(x,z);if(f>-26||f<-80||S.c.solids.some(o=>o.r>0&&Math.hypot(o.x-x,o.z-z)<4))continue;S.builds.length=0;S.place('tent',x,z,0);U.yard.at=null;if(U.yard.look())return U.yard.at}return null}"
def play(g):
    ready(g); ev=g.evaluate
    if 'pull' in WHAT:
        fell(g); press(g,'Hitch the log'); 
        if tied(g):
            I=[]; s0=st(g)
            for k in range(8): tow(g,1.0,.1); side(g); I.append(grab(g))
            s=st(g); print('pull',s,said(g)); sheet('haul_pull',I,4,560)
            if not s or s['met']<4: bad('the log hardly moved',s0,s)
            go(g,2); press(g,'Unhitch'); go(g,.5)
            if st(g): bad('still tied')
    if 'trees' in WHAT: # through a wood, at 30 and at 60 frames: never through a trunk, never a leap
        for dt in (1/30,1/60):
            r=ev("""dt=>{if(U.on)U.off(1);for(const D of [...U.list])if(D.geo)U.gone(D);LU.sc={tow:1,pull:.8};let c=null,m=0;for(const o of S.c.solids){if(!o.tree||G.land.offshore(o.x,o.z)>-30)continue;const n=S.c.solids.filter(q=>q.tree&&Math.hypot(q.x-o.x,q.z-o.z)<22).length;if(n>m&&n<30){m=n;c=o}}
              const o=LONE((o,h)=>h>7&&h<8.5)[1];R.pos.set(o.x-1.4,0,o.z);S.fell(o,null);const F=S.falling.at(-1);while(S.falling.includes(F))G.step(1/60);const L=S.down.at(-1);S.sever(L,3);for(let i=0;i<40;i++)G.step(1/60);const D=U.take(L,0,3);D.x=c.x+3;D.z=c.z+3;D.roll=0;U.fit(D);const e=U.end(D,1,new G.V());BY(e.x,e.z);U.hitch(LU,D,1);for(let i=0;i<900&&U.on&&U.on.p!=='go';i++)G.step(1/30);if(!U.on)return null;
              let worst=9,leap=0,g=null,still=0,most=0,s=1;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<100/dt;i++){const T=U.on;if(!T)break;T.air=1;T.fret=0;U.day={};if(!T.hold)U.lines(T);if(!g||Math.hypot(g[0]-LU.pos.x,g[1]-LU.pos.z)<4||still>12){const a=rnd()*6.28,r=10+rnd()*12;g=[c.x+Math.cos(a)*r,c.z+Math.sin(a)*r];still=0}
                const a=Math.atan2(g[0]-LU.pos.x,g[1]-LU.pos.z);G.input.mode='touch';G.input.stick={id:1,x:0,y:0,dx:0,dy:-.5};G.camSet(a);const b=[T.B.x,T.B.z],m0=T.met;G.step(dt);if(!U.on)break;const d=Math.hypot(T.B.x-b[0],T.B.z-b[1]);if(T.t>1&&d>leap)leap=d;still=T.met-m0<.002?still+dt:0;most=Math.max(most,still);
                for(const q of S.c.solids){if(!(q.r>0)||Math.abs(q.x-T.F.x)>14||Math.abs(q.z-T.F.z)>14)continue;const vx=T.B.x-T.F.x,vz=T.B.z-T.F.z,u=Math.max(0,Math.min(1,((q.x-T.F.x)*vx+(q.z-T.F.z)*vz)/(vx*vx+vz*vz))),k=Math.hypot(T.F.x+vx*u-q.x,T.F.z+vz*u-q.z)-Math.min(q.r,q.tree?.30:q.r)-T.D.r;if(k<worst)worst=k}}
              G.input.stick=null;const met=U.on?.met;U.off(1);return {met:met|0,worst:+worst.toFixed(3),leap:+(leap/dt).toFixed(1),most:+most.toFixed(1)}}""",dt); print('trees',round(1/dt),r)
            if not r or r['met']<60 or r['worst']<-.08 or r['leap']>4: bad('trees',r)
    if 'moods' in WHAT:
        T(g,"for(const D of [...U.list])if(D.geo)U.gone(D);LU.sc={};LU.tk.k=0"); fell(g,9.2,13,9); press(g,'Hitch the log'); said(g)
        if tied(g): tow(g,6); s=st(g); t=said(g); print('saddle only',s,t); s and s['met']>.5 and s['q']>1.02 and bad('pulled what it cannot pull')
        T(g,"U.off(1);LU.tk.k=1;for(const D of U.list)if(D.geo){D.b=D.a+1;U.shape(D);U.fit(D)}const D=U.list.find(D=>D.geo),e=U.end(D,-1,new G.V());BY(e.x,e.z)"); go(g,.4); press(g,'Hitch the log')
        if tied(g):
            for k in range(60):
                tow(g,1,0)
                if not st(g): break
            t=said(g); print('never a pause',k,st(g),t)
            if st(g): bad('a raw horse should not put up with that')
    T(g,"if(U.on)U.off(1);for(const D of [...U.list])if(D.geo)U.gone(D);LU.flee=0;LU.tk.k=1;LU.sc={tow:.9,pull:.4,home:0}"); go(g,1)
    if 'root' in WHAT:
        T(g,"const o=LONE((o,h)=>h>4.6&&h<6.2&&U.roots.fits(o))[0];window.O=o;BY(o.x,o.z)"); go(g,.4); press(g,'Hitch the palm')
        if tied(g):
            y=ev("()=>U.on.dir"); c=ev("()=>[O.x,G.land.height(O.x,O.z)+1.6,O.z]"); I=[]; a=y+1.35
            for k in range(24): stick(g,.5,False,y); go(g,.32,y,1/60); look(g,c,[c[0]+math.sin(a)*10,c[1]+1.0,c[2]+math.cos(a)*10],48); I.append(grab(g))
            stick(g,0); s=st(g); print('root',s,said(g)); sheet('haul_root',I,6,430)
            if not s or s['kind']!='trunk': bad('the palm still stands',s)
            T(g,"U.off(1)")
    if 'home' in WHAT:
        print('camp',ev(CAMP)); T(g,"LU.sc={tow:.9,pull:.4,home:3}")
        for n in range(3):
            if not ev("""n=>{const B=U.yard.at,l=S.c.solids.filter(o=>U.roots.fits(o)&&o.tree.H*o.tree.s>4&&Math.hypot(o.x-B[0],o.z-B[1])>55+n*20&&Math.hypot(o.x-B[0],o.z-B[1])<150+n*20);for(const o of l){BY(o.x,o.z);G.step(1/30);const a=S.action();if(a&&/Hitch the palm/.test(a.label)){a.run();if(U.on)return true}}return false}""",n): bad('no palm for the trip'); break
            if not tied(g) or not press(g,'Send'): continue
            r=ev("()=>{let t=0;for(;t<600;t+=1/30){G.step(1/30);if(!U.on?.job||U.on.job.st==='there')break}const T=U.on,j=T?.job;return {t:t|0,met:T?.met|0,st:j?.st,slot:j?.slot,off:j&&+Math.hypot(T.D.x-j.x,T.D.z-j.z).toFixed(2)}}"); print('home',r)
            if r.get('st')!='there' or r['off']>1: bad('trip',n,r); T(g,"U.on&&U.off(1)"); continue
            T(g,"const j=U.on.job;BY(j.x+5,j.z+5);LU.pos.set(U.on.D.x+Math.sin(j.dir)*7,0,U.on.D.z+Math.cos(j.dir)*7);LU.comeT=100"); go(g,2)
            if st(g): bad('it should have come to her')
        p=ev("()=>[U.yard.at[0],G.land.height(U.yard.at[0],U.yard.at[1])+.4,U.yard.at[1],U.yard.at[2]]"); look(g,p[:3],[p[0]+math.sin(p[3]+.9)*10,p[1]+4,p[2]+math.cos(p[3]+.9)*10],50); cv2.imwrite(f'{OUT}/haul_pile.jpg',grab(g))
        if 'chop' in WHAT:
            T(g,"LU.pos.x+=30;S.items.boards=S.items.wood=S.items.fronds=0;window.D=U.list.find(D=>D.crown&&Math.hypot(D.x-U.yard.at[0],D.z-U.yard.at[1])<9)"); n=0
            while ev("()=>U.list.includes(D)") and n<12:
                T(g,"const k=D.crown?1:.72;R.pos.set(D.x+Math.cos(D.yaw)*D.half*k+.8*Math.sin(D.yaw),0,D.z-Math.sin(D.yaw)*D.half*k+.8*Math.cos(D.yaw));R.pos.y=G.land.height(R.pos.x,R.pos.z)"); go(g,.4)
                if 'Pick' in label(g) or 'leaves' in label(g): T(g,"S.action().run()"); go(g,1.5); continue
                if not press(g,'Chop'): break
                go(g,2.4); n+=1
            b=ev("()=>[S.items.boards|0,S.items.wood|0]"); print('chop',n,'blows',b); (b[0]<6 or b[0]/max(1,n)<1.2) and bad('chop',n,b) # standing between two trunks she cuts both
    if 'plough' in WHAT:
        T(g,"if(U.on)U.off(1);if(LU.act)S.nature.end(LU);LU.sc={tow:1,pull:.4};R.pos.set(U.old.x+2,U.old.ya,U.old.z+1.5)"); go(g,1.5); print('homestead',said(g)); T(g,"const e=[1,-1].map(k=>U.end(U.old,k,new G.V())).sort((a,b)=>S.c.solids.filter(o=>o.r>0&&Math.hypot(o.x-a.x,o.z-a.z)<5).length-S.c.solids.filter(o=>o.r>0&&Math.hypot(o.x-b.x,o.z-b.z)<5).length)[0];BY(e.x,e.z)"); go(g,.4); press(g,'Hitch the old trunk')
        if tied(g):
            I=[]
            for k in range(8): tow(g,1); side(g,ang=2.0,r=9,up=3,back=3); I.append(grab(g))
            print('old trunk',st(g),said(g),ev("()=>[S.flags.ploughfree,U.pl.under]")); sheet('haul_old',I,4,560); ev("()=>!!S.flags.ploughfree") or bad('the plough is still under the tree')
        T(g,"if(U.on)U.off(1);const p=U.pl,o=U.old;p.under=0;const h=G.land.height;window.P1=null;for(let i=0;i<9000&&!P1;i++){const a=i*2.39996,r=200+(i*5.13)%250,x=Math.cos(a)*r,z=Math.sin(a)*r;if([0,1.5,3,4.5,6,7.5,9,10.5].every(u=>!U.soil(x,z-u)&&!S.c.solids.some(o=>o.r>0&&Math.hypot(o.x-x,o.z-z+u)<2.6)))P1=[x,z]}p.x=P1[0];p.z=P1[1];p.yaw=Math.PI/2;U.fit(p);const e=U.end(p,1,new G.V());BY(e.x,e.z)"); go(g,2); n0=ev("()=>S.farm.P.length"); press(g,'Hitch the plough')
        if tied(g):
            T(g,"U.on.D===U.pl&&U.lower(U.pl)"); I=[]
            for k in range(12): tow(g,1); side(g,ang=2.2,r=5.5,up=2.2,back=2.4,f=48); I.append(grab(g))
            n=ev("()=>S.farm.P.length")-n0; print('plough',n,'beds',st(g),said(g)); sheet('haul_plough',I,4,560); n<4 and bad('beds',n); T(g,"U.on&&U.off(1)")
    if 'save' in WHAT:
        a,b=ev("""()=>{if(U.on)U.off(1);const w=U.wild[2].position;if(!U.taken.includes(2)){const E=U.drift(2,w.x+5,w.z+4,.3);U.fit(E);U.add(E)}const f=()=>U.list.filter(D=>D.kind!=='old'&&D.kind!=='plough').map(D=>[D.kind,D.n,Math.round(D.x*4+.1)/4,Math.round(D.z*4+.1)/4,Math.round(D.half*2+.1)/2,!!D.crown,!!D.lump].join(' ')).sort().join('|');const a=f(),d=JSON.parse(JSON.stringify(U.data()));for(const D of [...U.list])U.gone(D);U.taken=[];U.old=U.pl=null;U.load(d);U.settle();return [a,f()]}"""); print('save',a); a!=b and bad('not the same after loading',b)
        T(g,"for(const q of [undefined,null,{},{l:[['t',1,2]],t:[99],y:3},{l:'x'}]){U.load(q);U.settle()}"); go(g,1)
run(play,844,480,False,None,1); print('problems',BAD)
