# a mare in foal, the birth, the first hour, the first days and friends in the herd: WHAT=film (one word per run, see README; FPS=60 steps finer)
import sys,os; W=os.environ.get('WHAT','look').split(); sys.argv=['x']
from strips import *
import horses
READY="""()=>{const w=G.wide(200,60);window.O=w;S.save=()=>{};R.pos.set(w[0],G.land.height(w[0],w[1]),w[1]);window.AT=(H,x,z,y)=>{H.pos.set(O[0]+x,G.land.height(O[0]+x,O[1]+z),O[1]+z);H.root.position.copy(H.pos);H.yaw=y;H.home=H.pos.clone();H.spot=null;H.to=null;H.speed=0;H.act=null;H.task=null;H.graze=0;H.motion.fresh=true};A.forEach((h,i)=>{if(i>1){h.pos.set(-600+i*8,0,600)}});S.nature.cool=1e9;S.tool=null;G.weather.auto=false;Object.assign(S.items,{grass:9,carrot:6,lasso:1});for(const k of ['ring','lunge','stable'])S.flags[k]=1}"""
def ready(g,tod=.40):
    setup(g,tod); g.evaluate(horses.SET); g.evaluate(READY); T(g,"window.M=A.find(h=>h.sex==='f');window.D=A.find(h=>h.sex==='m');AT(M,3,3,1.57);AT(D,30,30,0);window.Y=S.family;window.THINK=()=>document.getElementById('think').firstElementChild.textContent")
def foal(g,age=0,x=3,z=4.6,y=1.57):
    T(g,f"window.F=S.c.newHorse({{sex:'f',g:M.g,age:{age},tame:true,dam:M.id,sire:D.id,tr:'swift',ch:'cheeky',x:O[0]+{x},z:O[1]+{z},name:'Pip'}});AT(F,{x},{z},{y})")
def near(g,o,side,r,y=.8,up=.5,f=38,dz=0):
    p=g.evaluate("o=>{const h=eval(o);return [h.pos.x+Math.sin(h.yaw)*0,h.pos.y,h.pos.z,h.yaw]}",o); a=p[3]+side; q=[p[0]+math.sin(p[3])*dz,p[1]+y,p[2]+math.cos(p[3])*dz]; look(g,q,[q[0]+math.sin(a)*r,p[1]+y+up,q[2]+math.cos(a)*r],f)
def lookat(g):
    ready(g); I=[]
    for a in (0,1,2,3):
        foal(g,a); go(g,2); near(g,'F',-1.57,5.2,.8,.4,40); I.append(grab(g)); near(g,'F',.6,3.4,.6,.3,40); I.append(grab(g)); T(g,"G.herd.splice(G.herd.indexOf(F),1);F.root.removeFromParent()")
    sheet('look',I,4,700)
def belly(g):
    ready(g); I=[]
    for b in (0,.5,1):
        for tk in (0,1):
            T(g,f"M.uBelly.value={b};M.tack({{s:{tk},c:{tk}-1,k:0}});AT(M,3,3,1.57)"); go(g,.5); near(g,'M',-1.57,4.6,1.1,.2,40); I.append(grab(g)); near(g,'M',.35 if tk else 2.8,4.2,1.1,.3,40); I.append(grab(g))
    sheet('belly',I,4,700)
def poses_(g):
    # every pose of a newborn, held still, from two sides
    ready(g); foal(g,0); T(g,"for(let i=0;i<40;i++)S.c.mow(F.pos.x+Math.cos(i)*i*.05,F.pos.z+Math.sin(i)*i*.05);AT(M,30,3,0);window.L=F.motion.life;S.nature.give(F,{k:'own',T:1e9,far:1,f:()=>[0,null]})"); I=[]
    if 'flat' in W: # asleep on either side
        for q in (1,-1):
            T(g,f"L.rise=null;L.flatW=0;L.lieW=1;L.lie=1;L.over=.2;L.side={q};L.flatW=1;L.fl=0"); go(g,5); near(g,'F',-1.57,2.0,.2,.5,42); I.append(grab(g)); near(g,'F',.2,2.0,.2,.5,42); I.append(grab(g)); near(g,'F',1.57,2.0,.2,.5,42); I.append(grab(g))
        return sheet('flat',I,3,700)
    P=[('lie',"L.rise={f:1,h:1}"),('up front',"L.rise={f:0,h:1};L.sp=.6"),('half',"L.rise={f:0,h:.55};L.sp=1"),('rump up',"L.rise={f:1,h:0}"),('stand',"L.rise=null;L.lieW=0;L.sp=1;L.swayW=1"),('nurse',"L.sp=0;L.swayW=0;L.nurseW=1;L.wagW=1"),('flat',"L.nurseW=0;L.wagW=0;L.lieW=1;L.flatW=1")]
    for n,js in P:
        T(g,js); go(g,5 if n=='flat' else 1.6); near(g,'F',-1.57,2.0,.42,.2,42); I.append(grab(g)); near(g,'F',-.5,2.0,.42,.4,42); I.append(grab(g))
    sheet('poses',I,4,700)
if os.environ.get('FPS'): GO=go; go=lambda g,s,cy=None,dt=1/float(os.environ['FPS']): GO(g,s,cy,dt)
def due(g,tod=.72):
    ready(g,tod); T(g,"AT(M,3,3,1.57);S.family.expect(M,D);M.exp.n=2;M.exp.d=1;M.exp.k=0;window.Y=S.family;window.THINK=()=>document.getElementById('think').firstElementChild.textContent;R.pos.set(O[0]+1,G.land.height(O[0]+1,O[1]),O[1])")
def ucam(g): return grab(g)
def birth(g):
    # restless, sitting down with her, three waves; what the player sees
    ev=g.evaluate; due(g); I=[]; print('state',ev("()=>[M.exp&&M.exp.n,G.weather.tod,!!Y.due]")); go(g,1.5); print(ev("()=>[Y.B&&Y.B.p,THINK()]"))
    for k in range(9): go(g,3); I.append(grab(g)); print(k,ev("()=>[Y.B&&Y.B.p,+Y.B.u.toFixed(1),M.act&&M.act.n,+M.motion.life.lie.toFixed(2),S.action()&&S.action().label,THINK()]"))
    sheet('b_restless',I,3,800); I=[]; J=[]
    ev("()=>{const a=S.action();a&&a.run()}"); print('joined',ev("()=>Y.B.p"))
    for k in range(70):
        go(g,.5); p=ev("()=>[Y.B&&Y.B.p,!!Y.g,!!(Y.B&&Y.B.F),+(Y.B?.u||0).toFixed(1),THINK()]")
        if p[1] and k%9==3: ev("()=>S.action()?.run()")
        if k%5==4: I.append(grab(g)); print(k*.5,p)
        if 0 and k%5==4 and p[1]: q=ev("()=>[R.pos.x,R.pos.y,R.pos.z,M.yaw,Y.g.side]"); a=q[3]+q[4]*1.2; look(g,[q[0],q[1]+.75,q[2]],[q[0]+math.sin(a)*1.0+math.sin(q[3])*2.0,q[1]+1.3,q[2]+math.cos(a)*1.0+math.cos(q[3])*2.0],40); J.append(grab(g))
        if p[2]: print('born',k*.5); break
    sheet('b_sit',I,3,800)
def hour(g):
    ev=g.evaluate; due(g); go(g,8); ev("()=>{Y.join()}"); go(g,4); 
    for k in range(80):
        go(g,.5)
        if ev("()=>!!Y.B.F"): break
    T(g,"document.getElementById('cut').style.opacity=0"); I=[]; J=[]; last=''
    for k in range(200):
        go(g,.5); p=ev("()=>Y.B?[Y.B.k,+Y.B.v.toFixed(1),Y.B.i,THINK(),+Y.B.F.motion.life.lf?.toFixed(2),+Y.B.F.motion.life.lh?.toFixed(2),S.panel]:null")
        if not p: print('over',k*.5,ev("()=>[S.panel,document.getElementById('nmTitle').textContent]")); break
        if p[0]!=last or k%12==0: print(k*.5,p); last=p[0]
        if k%4==0: I.append(grab(g))
    n=24
    for i in range(0,len(I),n): sheet(f'h_play{i//n}',I[i:i+n],4,640)
def film(g):
    # twelve moments of one evening in one picture
    ev=g.evaluate; due(g,float(os.environ.get('TOD','.72'))); I=[]; go(g,9); ev("()=>{Y.join()}"); WANT=[('labour',5),('labour',16),('wake',3),('rest',4),('try',1.9),('rest',2.5),('try',2.6),('try',4.4),('stand',2),('totter',4),('wrong',3),('drink',5)]; n=0
    for k in range(1600):
        go(g,.1); q=ev("()=>Y.B?[Y.B.F?Y.B.k:Y.B.p,Y.B.F?Y.B.v:Y.B.u]:null")
        if not q or n>=len(WANT): break
        if ev("()=>!!Y.B.F"): T(g,"document.getElementById('cut').style.opacity=0")
        if q[0]==WANT[n][0] and abs(q[1]-WANT[n][1])<.06: I.append(grab(g)); n+=1
    sheet('film',I,3,800); print('film',n)
PALE="{E:'ee',A:'aa',C:'Cn',D:'nn',G:'nn',T:'nn'}"
def lying(g):
    # belly and legs on the ground: the mare, and a pale foal lying, half up, up; from the side, in front and behind at her eye level
    ready(g); T(g,"const g0=M.g;window.MG=g0;M.g="+PALE+";M.g={...M.g,C:'nn'};M.grow(3);"); T(g,f"window.F=S.c.newHorse({{sex:'f',g:{PALE},age:0,tame:true,dam:0,x:O[0]+3,z:O[1]+9,name:'Pip'}});AT(F,3,9,1.57);for(const h of [M,F])S.family.tread(h.pos.x,h.pos.z);R.pos.x-=12;for(const h of [M,F])S.nature.give(h,{{k:'own',T:1e9,far:1,f:()=>[0,null]}});M.motion.do('lie');M.motion.life.side=1")
    go(g,4); I=[]
    for a in (-1.57,-.5,0,1.2,3.6): near(g,'M',a,3.6,.55,.5,40); I.append(grab(g))
    T(g,"window.L=F.motion.life;L.sp=1")
    for f,h in ((1,1),(.5,1),(0,1),(0,.5),(0,0)):
        T(g,f"L.rise={{f:{f},h:{h}}}"); go(g,1.6)
        for a in (-1.57,-.5,0,1.2,3.6): near(g,'F',a,2.1,.36,.35,40); I.append(grab(g))
    sheet('lying',I,5,620)
    T(g,"L.rise={f:1,h:1}"); go(g,2); print(ev_(g))
def friends(g):
    # two that like each other keep the flies off, one calls when the other is led away, they meet again; and the oldest mare goes first
    ev=g.evaluate; ready(g); I=[]
    T(g,"R.pos.x-=9;window.mk=(n,x,z,yaw,sex='m')=>{const H=S.c.newHorse({sex,g:M.g,age:4,tame:true,x:O[0]+x,z:O[1]+z,name:n});AT(H,x,z,yaw);return H};window.P=mk('Bruno',2.2,3.4,2.4);window.K=mk('Kite',-4,-3,1,'f');G.weather.rain=0;S.nature.pal=(o=>H=>H===M?P:H===P?M:null)();S.c.life.wait=1e9;Y.walkT=1e9;M.saddle=P.saddle=null;S.c.life.give(M,{k:'flies',o:P,side:1,T:40,a:1});S.c.life.give(P,{k:'flies',o:M,side:1,T:40,a:0})")
    for k in range(6): go(g,2.5); near(g,'M',-1.57 if k%2 else 1.57,5.6,1.2,.9,40); I.append(grab(g))
    print('flies',ev("()=>[M.task?.k,M.task?.on,P.task?.on,+M.pos.distanceTo(P.pos).toFixed(2),M.kn?.pal,P.kn?.pal]"))
    T(g,"S.c.life.end(M);window.L0=1;P.lead=0;P.pos.x+=24;P.root.position.copy(P.pos)"); go(g,1); T(g,"Object.defineProperty(P,'ridden',{get:()=>true,set(){},configurable:true});P.pos.x+=5")
    BY="R.pos.set((M.pos.x+P.pos.x)/2-7,0,(M.pos.z+P.pos.z)/2-7);R.pos.y=G.land.height(R.pos.x,R.pos.z);R.yaw=.78;S.c.look?.(.78)"
    for k in range(3): T(g,'R.pos.set(M.pos.x-6,0,M.pos.z-6);R.yaw=.78;S.c.look?.(.78)'); go(g,1.3); near(g,'M',.9,4.6,1.5,1.2,40); I.append(grab(g))
    print('miss',ev("()=>[M.act?.n,+M.pos.distanceTo(P.pos).toFixed(1),!!S.c.combo(),S.nature.free(M),THINK()]"))
    T(g,"delete P.ridden;P.ridden=false;S.nature.end(M);Y.off[M.id].t=99;Y.off[M.id].w=60;P.pos.set(M.pos.x+14,0,M.pos.z+3);P.pos.y=G.land.height(P.pos.x,P.pos.z)"); 
    for k in range(12): T(g,BY); go(g,1.6); q=ev('()=>[(M.pos.x+P.pos.x)/2,(M.pos.y+P.pos.y)/2,(M.pos.z+P.pos.z)/2,Math.atan2(P.pos.x-M.pos.x,P.pos.z-M.pos.z)]'); a=q[3]+1.57; look(g,[q[0],q[1]+1,q[2]],[q[0]+math.sin(a)*7,q[1]+2.2,q[2]+math.cos(a)*7],40); I.append(grab(g)); print('meet',ev("()=>[M.act?.n,P.act?.n,M.task?.k,+M.pos.distanceTo(P.pos).toFixed(2),+M.speed.toFixed(1)]"))
    sheet('friends',I,3,800); I=[]
    T(g,"for(const h of [M,P,K]){S.nature.end(h);S.c.life.end(h);h.comeT=0;h.arrived=0}AT(M,0,0,0);AT(P,3,4,1);AT(K,-4,-3,2);R.pos.x=O[0]-16;Y.walkT=0;window.Q=Y.leader()"); go(g,.6); print('leader',ev("()=>[Q.name,Q.act?.n,M.act?.n,P.act?.n,K.act?.n,S.flags.leadmare]"))
    for k in range(9):
        go(g,2.2); q=ev("()=>[Q.pos.x,Q.pos.y,Q.pos.z,Q.yaw]"); a=q[3]+1.57; look(g,[q[0]-math.sin(q[3])*3,q[1]+1,q[2]-math.cos(q[3])*3],[q[0]-math.sin(q[3])*3+math.sin(a)*11,q[1]+3,q[2]-math.cos(q[3])*3+math.cos(a)*11],46); I.append(grab(g)); print('file',ev("()=>[M,P,K].map(h=>[h.act?.n||'-',+h.speed.toFixed(1)].join())"))
    sheet('leadmare',I,3,800)
def guard(g):
    # born in the night: the mare steps between, until somebody sits down
    ev=g.evaluate; ready(g); foal(g,0); T(g,"F.fo={im:.18,nm:1,d:0};S.c.life.wait=1e9;M.bond=0;M.lv=0"); I=[]; print('level',ev("()=>[M.bond,F.act?.n,F.act?.m]"))
    T(g,"F.act&&(F.act.m='mum',F.act.w=60);const a=M.yaw+1.57;R.pos.set(F.pos.x+Math.sin(a)*8,0,F.pos.z+Math.cos(a)*8);R.yaw=a+Math.PI")
    for k in range(12):
        T(g,"const d=Math.hypot(F.pos.x-R.pos.x,F.pos.z-R.pos.z);if(!Y.sit&&d>3.6){const a=Math.atan2(F.pos.x-R.pos.x,F.pos.z-R.pos.z);R.yaw=a;R.pos.x+=Math.sin(a)*1.3;R.pos.z+=Math.cos(a)*1.3}") if k<6 else None
        if k==7: ev("()=>{Y.sit={t:0,film:0,a:0}}")
        go(g,1); q=ev("()=>[(F.pos.x+R.pos.x)/2,F.pos.y+.8,(F.pos.z+R.pos.z)/2,M.yaw]"); look(g,q[:3],[q[0]+math.sin(q[3])*6.5,q[1]+1.4,q[2]+math.cos(q[3])*6.5],44); I.append(grab(g)); print(k,ev("()=>[M.act?.n,!!M.sulk,+Math.hypot(F.pos.x-R.pos.x,F.pos.z-R.pos.z).toFixed(1),+Math.hypot(M.pos.x-R.pos.x,M.pos.z-R.pos.z).toFixed(1),THINK()]"))
    sheet('guard',I,4,640)
def page(g):
    # what her page says on each of the three days, the bed of grass and what the big button offers
    ev=g.evaluate; due(g,.45); I=[]
    for n in (0,1,2):
        T(g,f"M.exp.n={n};M.exp.k=0;M.saddle=1;S.closePanel();Y.B=null;M.act=null;AT(M,3,3,1.57);R.pos.set(O[0]+3,0,O[1]+5);S.care.tab_='{'About' if n==1 else 'Care'}';S.care.open(M)"); go(g,.4); g.wait_for_timeout(250); shot(g,f"page_{n}_{'tall' if int(os.environ.get('SIZE','844x390').split('x')[0])<500 else 'wide'}")
    T(g,"S.closePanel();AT(M,3,3,1.57);R.pos.set(O[0]+3,0,O[1]+5.6);R.yaw=Math.PI;S.busy=0;S.items.grass=8"); go(g,.5); print('offer',ev("()=>[S.action()?.label,document.getElementById('act')?.innerText]"))
    T(g,"Y.makeBed(M)"); go(g,2); print('bed',ev("()=>[!!Y.bed,S.items.grass,M.exp.k,THINK(),Y.tip(M)]")); q=ev("()=>[Y.bed.x,G.land.height(Y.bed.x,Y.bed.z),Y.bed.z]"); look(g,[q[0],q[1]+.3,q[2]],[q[0]+3,q[1]+2.1,q[2]+4.5],44); sheet('bed',[grab(g)],1,800)
def night(g):
    # it happens while she sleeps: outside, and in the stable
    ev=g.evaluate; due(g,.75); T(g,"M.exp.d=0;Y.pt=1e9;D.pos.x+=60;window.b={id:'bed',x:O[0]-12,z:O[1]-12,yaw:0};R.pos.set(b.x,0,b.z);S.diary.ch=2"); T(g,"S.sleep(b)")
    for k in range(30):
        go(g,1); g.wait_for_timeout(500); t=ev("()=>THINK()"); (k>8) and print(' ',k,t)
    print('morning',ev("()=>[+G.weather.tod.toFixed(2),G.herd.filter(h=>h.dam===M.id).map(h=>[h.name,h.age,h.fo,+h.pos.distanceTo(M.pos).toFixed(1)]),!!M.exp,M.wait,THINK()]"))
    T(g,"window.F=G.herd.find(h=>h.dam===M.id);R.pos.set(F.pos.x+5,0,F.pos.z+5);R.yaw=Math.atan2(-5,-5);S.c.look(R.yaw);S.rest=null;S.busy=0;S.closePanel()"); I=[]
    for k in range(6): go(g,1.5); I.append(grab(g)); print(k,ev("()=>[F.act?.m,F.name,S.panel,THINK(),document.querySelector('#naming h2,#name h2')?.textContent]"))
    sheet('morning',I,3,800)
def stall(g):
    # her evening comes while she stands in the stable: she walks out by herself; the foal of a night in the stall lies there with her
    import stable_life; ev=g.evaluate; stable_life.ready(g,.70); T(g,"window.Y=S.family;window.THINK=()=>document.getElementById('think').firstElementChild.textContent;S.save=()=>{};ME(-2,9);A.slice(0,3).forEach((h,i)=>{h.outT=0;h.home=null;HOR(h,-10+9*i,14+i,2);h.home=h.pos.clone()});window.M=A.slice(0,3).find(h=>h.sex==='f');window.D=A.find(h=>h.sex==='m');G.weather.tod=.80;G.weather.bake()"); go(g,45); print('in',ev("()=>[M.act?.k,LOC(M)]"))
    T(g,"S.family.expect(M,D);M.exp.n=2;M.exp.d=1;Y.pt=0;ME(-2,7)")
    for k in range(16): go(g,3); print(k,ev("()=>[M.act?.k,M.act?.n,Y.B?.p,LOC(M),S.stable.over(M.pos.x,M.pos.z,0),THINK()]"))
    T(g,"Y.drop();M.exp.n=2;M.exp.d=0;Y.pt=1e9"); go(g,45); print('again in',ev("()=>[M.act?.k,LOC(M)]")); print('night',ev("()=>{S.ranch.night();S.stable.night();window.F=G.herd.find(h=>h.dam===M.id);return [LOC(M),F&&LOC(F),F&&S.stable.over(F.pos.x,F.pos.z,0)]}"))
    T(g,"G.weather.tod=.285;G.weather.bake()"); I=[]
    for k in range(8): go(g,4); print('m',k,ev("()=>[LOC(M),LOC(F),F.act?.m,+F.pos.distanceTo(M.pos).toFixed(1)]"))
    q=ev("()=>[F.pos.x,F.pos.y,F.pos.z]"); look(g,[q[0],q[1]+.7,q[2]],[q[0]+4,q[1]+2.2,q[2]+4],46); sheet('stall',[grab(g)],1,800)
def save(g):
    # what is written down is read again
    ev=g.evaluate; due(g,.40); foal(g,1); print(ev("()=>{F.fo={im:.44,nm:1,d:3,first:1};M.exp.n=1;M.exp.k=2;Y.lay(O[0]+8,O[1]+8);const d=JSON.parse(JSON.stringify(Y.data())),a=JSON.stringify(d);M.exp=null;F.fo=null;Y.bed.G.removeFromParent();Y.bed=null;Y.load(d);const b=JSON.stringify(Y.data());Y.load(undefined);Y.load({});Y.load({m:[[9999,1]],f:[[9999]]});return [a===b,a]}"))
def odd(g):
    # she sits down while the mare already lies there, from both sides, and somebody disturbs the newborn
    ev=g.evaluate; I=[]
    for sd in (1,-1):
        due(g)
        for k in range(200):
            go(g,.5)
            if ev("()=>Y.B?.p==='pace'&&M.motion.life.lie>.9"): break
        T(g,f"R.pos.set(M.pos.x+Math.cos(M.yaw)*1.6*{sd},0,M.pos.z-Math.sin(M.yaw)*1.6*{sd});Y.join()"); go(g,6); print(sd,'waited',k*.5,ev("()=>[Y.B.p,Y.B.w,Y.g?.side,M.motion.life.side,R.pos.x-M.pos.x,R.pos.z-M.pos.z].map(v=>typeof v==='number'?+v.toFixed(2):v)")); go(g,3); I.append(grab(g)); go(g,8); I.append(grab(g))
        go(g,24); print('born',ev("()=>[Y.B?.k,!!Y.B?.F]")); T(g,"S.nature.end(Y.B.F);Y.loose(Y.B.F)"); go(g,2); I.append(grab(g)); print('disturbed',ev("()=>[Y.B?.k,Y.B?.F.motion.life.rise,Y.B?.F.act?.n]"))
        for k in range(120):
            go(g,1)
            if not ev("()=>!!Y.B"): break
        print('end',k,ev("()=>[S.panel,THINK()]")); T(g,"S.closePanel();const f=Y.foalOf(M);if(f){G.herd.splice(G.herd.indexOf(f),1);f.root.removeFromParent()}M.exp=null;Y.sit=null")
    sheet('odd',I,3,800)
def down(g):
    # lying down and getting up the ordinary way, every third of a second: no belly in the air over folded legs
    ready(g); T(g,"M.g="+PALE+";M.grow(3)"); T(g,f"window.F=S.c.newHorse({{sex:'f',g:{PALE},age:0,tame:true,dam:0,x:O[0]+3,z:O[1]+9,name:'Pip'}});AT(F,3,9,1.57);for(const h of [M,F])for(let i=0;i<60;i++)S.c.mow(h.pos.x+Math.cos(i)*i*.07,h.pos.z+Math.sin(i)*i*.07);R.pos.x-=12;for(const h of [M,F])S.nature.give(h,{{k:'own',T:1e9,far:1,f:()=>[0,null]}})"); go(g,2)
    for o,r in (('M',4.2),('F',2.3)):
        I=[]; T(g,f"{o}.motion.do('lie')")
        for k in range(16):
            if k==8: go(g,3); T(g,f"{o}.motion.life.lieW=0")
            go(g,.3); near(g,o,-1.35,r,.6 if o=='M' else .35,.3,40); I.append(grab(g))
        sheet('down_'+o,I,4,640)
KEY='riding-island.save'; out=[None]
def reload_a(g):
    # a mare in foal, a foal she knows and a bed go through a real save, and so does a save from before all this
    ev=g.evaluate; tour(g,.4); ride(g); out[0]=ev("""k=>{const G=__game,S=G.surv,Y=S.family,D=G.herd.find(h=>h.sex==='m');D.tame=true;D.wild=false;D.name='Rex';if(!D.tk){D.tack({});G.scene.add(D.reins)}const F=S.c.newHorse({sex:'f',g:LU.g,age:1,tame:true,dam:LU.id,sire:D.id,tr:'swift',ch:'cheeky',x:LU.pos.x+2,z:LU.pos.z,name:'Pip'});F.fo={im:.44,nm:1,d:3,first:1};Y.expect(LU,D);LU.exp.n=1;LU.exp.k=2;Y.lay(LU.pos.x+4,LU.pos.z+4);S.fresh=0;S.save();const a=localStorage.getItem(k),o=JSON.parse(a);delete o.family;return [a,JSON.stringify(o)]}""",KEY); print('saved',[len(x) for x in out[0]])
def reload_b(g):
    ev=g.evaluate; ev("()=>__game.begin()"); g.wait_for_timeout(400); sim(g,8); print(ev("()=>JSON.stringify({herd:__game.herd.filter(h=>h.tame).map(h=>[h.name,h.age,h.exp?.n,h.exp?.k,h.uBelly.value,h.fo,h.act?.n]),bed:!!__game.surv.family.bed})"))
def ev_(g): return g.evaluate("()=>{const o={};for(const [n,H] of [['mare',M],['foal',F]])o[n]=['Front_Lower_L','Front_Cannon_L','Front_Hoof_L','Front_Cannon_R','Hind_Lower_L','Hind_Cannon_L','Hind_Hoof_L','Hind_Lower_R','Hind_Cannon_R','Hind_Hoof_R'].map(b=>{const p=H.bone(b).getWorldPosition(new G.V());return b.replace('_','')+' '+((p.y-G.land.height(p.x,p.z))/H.size).toFixed(3)});return JSON.stringify(o)}")
def born(g,age=0,im=.4,tod=.40):
    ready(g,tod); foal(g,age,3,4.6,1.57); T(g,f"window.Y=S.family;AT(M,3,3,1.57);F.fo={{im:{im},nm:1,d:0}};window.THINK=()=>document.getElementById('think').firstElementChild.textContent;R.pos.set(O[0]-6,G.land.height(O[0]-6,O[1]),O[1]);R.yaw=1.2;for(let i=0;i<60;i++)S.c.mow(M.pos.x+Math.cos(i)*i*.12,M.pos.z+Math.sin(i)*i*.12)")
def mode(g,m,more=''): T(g,f"const A=F.act;if(!A)throw 'no act';A.m='{m}';A.w=9;A.in=0;A.wt=0;A.after=0;A.st=0;A.u=0;{more}")
def days(g):
    ev=g.evaluate; born(g); go(g,1.5); print(ev("()=>[F.act&&F.act.m,F.act&&F.act.n]"))
    def strip(n,secs,every,side,r,y,up,f,who='F',cols=4):
        I=[]
        for k in range(int(secs/every)):
            go(g,every); near(g,who,side,r,y,up,f); I.append(grab(g))
        sheet(n,I,cols,640); print(n,ev("()=>[F.act&&F.act.m,THINK(),+F.fo.im.toFixed(2),+F.pos.distanceTo(M.pos).toFixed(2)]"))
    mode(g,'milk'); strip('d_milk',16,1,-1.2,4.6,.8,.5,42,'M')
    mode(g,'sleep'); strip('d_sleep',16,1,-1.2,3.4,.4,.8,42)
    go(g,1); mode(g,'up'); strip('d_up',6,.5,-1.2,3.4,.4,.6,42)
    mode(g,'play','A.w=11'); strip('d_play',12,.4,-1.2,9,.8,2.2,46,'M',5)
def curious(g):
    ev=g.evaluate; born(g,0,.45); T(g,"R.pos.set(M.pos.x+1,G.land.height(M.pos.x+1,M.pos.z+6),M.pos.z+6);R.yaw=3.1;G.camSet(3.1)"); go(g,2.5); print(ev("()=>[S.action()&&S.action().label,F.act.m]")); ev("()=>{Y.sit={t:0}}"); I=[]; J=[]
    for k in range(80):
        go(g,.5); p=ev("()=>[F.act&&F.act.m,F.act&&F.act.st,+F.fo.im.toFixed(2),+F.pos.distanceTo(R.pos).toFixed(2),S.action()&&S.action().label,THINK()]")
        if k%4==0: print(k*.5,p)
        if p[4] and p[4].startswith('Stroke') and k%5==0: ev("()=>S.action().run()")
        if k%3==0: I.append(grab(g))
        if 30<k<42 or k>66: p=ev("()=>[(F.pos.x+R.pos.x)/2,R.pos.y,(F.pos.z+R.pos.z)/2,Math.atan2(F.pos.x-R.pos.x,F.pos.z-R.pos.z)]"); a=p[3]-1.45; look(g,[p[0],p[1]+.75,p[2]],[p[0]+math.sin(a)*2.5,p[1]+1.05,p[2]+math.cos(a)*2.5],38); J.append(grab(g))
    sheet('c_sit',I[:28],4,640); sheet('c_near',J,4,640)
if __name__=='__main__':
    def fn(g):
        for w in W: {'look':lookat,'belly':belly,'poses':poses_,'flat':poses_,'birth':birth,'hour':hour,'days':days,'film':film,'lying':lying,'friends':friends,'guard':guard,'page':page,'night':night,'stall':stall,'save':save,'odd':odd,'down':down,'curious':curious}[w](g)
    if 'reload' in W: run(reload_a); a=out[0]; run(reload_b,storage={KEY:a[0]}); run(reload_b,storage={KEY:a[1]}); sys.exit()
    run(fn,*[int(v) for v in os.environ.get('SIZE','844x390').split('x')])
