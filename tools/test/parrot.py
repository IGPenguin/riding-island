from play import *
import math
"""Her parrots. first: four visits, its name, its seat in every gait, scouting, leaving before a swim. flock: several, one shoulder. home: the pillar with sticks. feed: a piece for one that is hers.
sail: one sees the pirates and leads her there. watch: not in rain or asleep, from the house, on horseback. way: no way through water. WHAT="flock home" picks parts"""
WHAT=os.environ.get('WHAT','first flock home feed sail watch way').split()
FIVE="[[0,'Captain','m',0,1,0],[1,'Kiwi','f',0,2,0],[2,'Bosun','m',0,3,0],[3,'Mango','f',0,4,0],[4,'Admiral','m',0,5,0]]"
def begin(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.B=S.bird;S.diary.page.n=2;B.told={};B.load({});S.items.banana=9;S.items.lasso=1;S.tool=null;S.lore.read.top=1;let q=null;for(let a=.55;a<1.2&&!q;a+=.02){const r=G.land.shoreR(a)-16,x=Math.cos(a)*r,z=Math.sin(a)*r;if(!S.c.solids.some(o=>Math.hypot(o.x-x,o.z-z)<9))q=[x,z,a]}window.Q=q;G.rider.pos.set(q[0],0,q[1]);G.rider.yaw=-q[2];G.camSet(-q[2]);LU.pos.set(q[0]-8,0,q[1]-3);B.wait=0;S.done.got_glass=true;S.items.glass=1}"); sim(g,.3)
    ev("""()=>{S.pirates.nextDay=1e9;S.dogs.done=1e9;window.sim=n=>{for(let i=0;i<n*30;i++)G.step(1/30)};window.said=[];window.cries=0;const t=S.c.toast,rm=S.carry.room,np=S.pirates.notice,ta=S.tiny.actions,to=S.toss.actions;S.c.toast=(m,n)=>{said.push(m);return t(m,n)};B.squawk=function(w,p=this.lead){said.push(w);return B.constructor.prototype.squawk.call(this,w,p)};B.call=function(p,k,n=1){const y=B.constructor.prototype.call.call(this,p,k,n);if(y)cries+=n;return y};
     window.undo=()=>{S.c.toast=t;S.carry.room=rm;S.pirates.notice=np;S.tiny.actions=ta;S.toss.actions=to;for(const k of ['squawk','call','startle'])delete B[k]};B.startle=()=>{};S.carry.room=()=>1e9;S.tiny.actions=()=>{};/* no mountain in between */
     window.still=()=>{const L=B.mine.filter(p=>p.st!=='none');let m=99;for(const a of L)for(const b of L)if(a!==b)m=Math.min(m,a.pos.distanceTo(b.pos));return m};window.have=(l,o={})=>{B.load({l,t:[],d:1e9,...o});for(const p of B.mine)p.next=1e9};window.boat=a=>S.pirates.spawnNow(a);window.states=()=>B.mine.map(p=>p.st);window.face=(x,z)=>{const R=G.rider;R.yaw=Math.atan2(x-R.pos.x,z-R.pos.z)};window.now=()=>S.action()?.label||''}""")
def first(g):
    """the one and only, from the first look to the shoulder"""
    ev=g.evaluate; ev("()=>{delete B.startle}")
    st=lambda: ev("()=>[B.st,B.f,B.b.p.toArray().map(v=>+v.toFixed(1)),+B.b.p.distanceTo(G.rider.pos).toFixed(1),G.camera.position.distanceTo(B.b.p).toFixed(1),document.querySelector('#think span').textContent,document.querySelector('#bAct').textContent.trim()]")
    def cam(n,da,d=1.5,h=1.75,f=36,at=1.5):
        r=ev("()=>[...G.rider.root.position.toArray(),G.rider.root.rotation.y]"); y=r[1]; close(g,n,(r[0],y+at,r[2]),(r[0]+math.sin(r[3]+da)*d,y+h,r[2]+math.cos(r[3]+da)*d),f)
    def visit():
        for i in range(8):
            sim(g,1); 
            if ev("()=>B.st")=='sit': break
        print('visit',st()); shot(g,'b1'); r=ev("()=>B.b.p.toArray()"); close(g,'b2',(r[0],r[1]+.15,r[2]),(r[0]+1.1,r[1]+.5,r[2]+.9),36)
    visit()
    print('nothing in the way:',ev("()=>{const y=Math.atan2(B.b.p.x-G.rider.pos.x,B.b.p.z-G.rider.pos.z);G.rider.yaw=y;return S.action()?.label}"),'| log at her feet:',ev("()=>{const y=G.rider.yaw,L={parts:[{G:{position:{x:G.rider.pos.x+Math.sin(y)*.8,z:G.rider.pos.z+Math.cos(y)*.8}},kind:'log',free:1,t:1}],joints:[]};const was=S.down;S.down=[L];const r=S.action()?.label;S.down=was;return r}"),'| bird behind her:',ev("()=>{const y=G.rider.yaw;G.rider.yaw=y+3.1;const r=S.action()?.label;G.rider.yaw=y;return r||'nothing'}"))
    for k in range(4):
        def feed():
            for i in range(14):
                if ev("()=>B.st")=='sit': break
                ev("()=>{if(B.st==='none'||B.st==='gone')B.wait=0}"); sim(g,1)
            ev("()=>{const y=Math.atan2(B.b.p.x-G.rider.pos.x,B.b.p.z-G.rider.pos.z);G.rider.yaw=y;G.camSet(y-.35)}"); sim(g,.3); print(k,'ready',st()); ev("()=>{G.input.tap.act=1}"); 
            for i in range(16):
                sim(g,.5)
                if k==0 and i in(1,7,9) or k==2 and i in(4,8,11) or k==3 and i in(5,7): cam(f'f{k}_{i}',.55,2.6,1.7,40,1.1)
            print(k,'after',st())
        feed()
    for i in range(6): sim(g,.5)
    ok('four visits, and it is hers',ev("()=>B.f")==4); print('naming',ev("()=>[S.panel,document.getElementById('nmTitle').textContent,document.getElementById('nmCoat').textContent,document.getElementById('nmName').value]")); shot(g,'naming'); ev("()=>S.nameOk?.()"); g.wait_for_timeout(100); sim(g,1); print(st())
    def foot():
        cam('s1',.5); cam('s2',-2.6,1.6,1.8); cam('s3',1.6)
        ev("()=>{G.input.keys.add('KeyW')}"); sim(g,1.2); cam('s4',.6); sim(g,.13); cam('s5',2.6); ev("()=>{G.input.keys.delete('KeyW')}"); sim(g,.5); shot(g,'s6'); ev("()=>B.squawk('Shiny!')"); sim(g,.3); shot(g,'s7')
    foot()
    def horse():
        ev("()=>{LU.pos.copy(G.rider.pos);LU.pos.x+=1.3;LU.yaw=G.rider.yaw}"); ev("()=>{G.input.tap.mount=1}"); sim(g,3); print('up',st())
        for i in range(12):
            if ev("()=>B.st")=='hers': break
            sim(g,.5)
        ev("()=>{B.rear=false}"); cam('r1',.7,2.0,1.3,40,.75); ev("()=>{B.rear=true}"); sim(g,.05); cam('r2',2.4,2.6,1.2,40,.3); cam('r3',1.57,2.4,1.0,40,.2)
        ev("()=>{G.input.keys.add('KeyW');B.next=999;B.wing=999}"); sim(g,2.5)
        for i in range(4): cam(f'c{i}',2.3,2.8,1.1,38,.3); sim(g,.12)
        ev("()=>{B.rear=false;G.input.keys.add('ShiftLeft')}"); sim(g,2.5)
        for i in range(4): cam(f'g{i}',1.2,2.4,1.0,38,.7); sim(g,.10)
        shot(g,'r5'); print('gallop',st())
    horse()
    def scout():
        ev("()=>{G.input.keys.clear()}"); sim(g,2.5); ev("()=>{const a=Math.atan2(G.rider.pos.z,G.rider.pos.x);S.tide.add(a+.16,-3,0)}"); sim(g,.2); ev("()=>{B.next=0;B.told={}}"); sim(g,1.2); print('scout',st(),ev("()=>B.goal&&B.goal.k")); shot(g,'q1'); ev("()=>{const q=B.goal;if(q)G.camSet(Math.atan2(q.x-G.rider.pos.x,q.z-G.rider.pos.z))}"); sim(g,5); shot(g,'q2'); print(st()); ev("()=>{const q=B.goal;if(q){LU.pos.set(q.x-5,0,q.z-3);G.rider.pos.copy(LU.pos)}}"); sim(g,.5); shot(g,'q3'); sim(g,4); print(st())
        ev("()=>{const a=Math.atan2(LU.pos.z,LU.pos.x),r=Math.hypot(LU.pos.x,LU.pos.z);LU.pos.x+=Math.cos(a)*45;LU.pos.z+=Math.sin(a)*45}"); sim(g,2.5); print('sea',st(),ev("()=>LU.depth")); shot(g,'q4')
    scout()
    r=ev("()=>{const q=S.diary.page.n;const was=!!B.guest;S.diary.page.n=q+3;B.days();const g=B.guest;return [was,!!g,g&&g.k!==0,g?.f,B.mine.length,B.friend,B.name===B.mine[0].name]}"); ok('the next one only comes days later, in other colours',r==[False,True,True,1,1,True,True],r)
    ev("()=>{S.diary.page.n-=3;G.input.keys.clear();if(G.mode==='ride'){G.rider.pos.set(Q[0],0,Q[1]);LU.pos.set(Q[0],0,Q[1]);G.input.tap.mount=1}}"); sim(g,4)
def flock(g):
    if g.evaluate("()=>G.mode")=='ride': g.evaluate("()=>{G.input.keys.clear();G.input.tap.mount=1}"); sim(g,4) # the part before may leave her in the saddle
    ev=g.evaluate; ev(f"()=>have({FIVE})"); sim(g,22); r=ev("()=>[states(),still(),B.F.mesh.count,B.mine.every(p=>p.pos.distanceTo(G.rider.pos)<30)]"); ok('one on the shoulder, the others sit about, none on top of another',r[0].count('hers')==1 and r[0][0]=='hers' and r[0].count('perch')+r[0].count('tree')+r[0].count('fly')+r[0].count('flank')==4 and r[1]>.55 and r[3],r); shot(g,'flock_sit')
    ok('each has its colours, says what it does, and knows what it is',ev("()=>new Set(B.mine.map(p=>p.colour)).size===5&&B.mine.every(p=>p.says().length>5&&p.css.length===2&&/^[fm]$/.test(p.sex)&&p.mode==='come'&&p.pos.isVector3)"))
    ev("()=>{G.input.keys.add('KeyW');G.camSet(-1.2)}"); sim(g,3); m=[]
    for i in range(24): sim(g,.4); m.append(ev("()=>[still(),Math.max(...B.mine.map(p=>p.pos.distanceTo(G.rider.pos)))]")); i in(6,15) and shot(g,f'flock_walk{i}')
    ok('she walks, they fly along and keep apart',min(a for a,_ in m)>.55 and max(b for _,b in m)<22,[min(a for a,_ in m),max(b for _,b in m)])
    ev("()=>{G.input.keys.clear();B.top.wing=999;LU.pos.copy(G.rider.pos);LU.pos.x+=1.3;LU.yaw=G.rider.yaw}"); sim(g,.3); ev("()=>{G.input.tap.mount=1}"); sim(g,7); ev("()=>{G.input.keys.add('KeyW');G.input.keys.add('ShiftLeft')}"); m=[]
    for i in range(24): sim(g,.4); m.append(ev("()=>[still(),Math.max(...B.mine.map(p=>p.pos.distanceTo(G.rider.chest.getWorldPosition(new G.V())))),B.mine.filter(p=>p.st==='hers').length,Math.min(...B.mine.filter(p=>!/hers|dock|home/.test(p.st)).map(p=>p.pos.distanceTo(LU.pos))),LU.speed,G.horse===LU,G.mode]")); i in(8,16,22) and shot(g,f'flock_ride{i}')
    ok('the same at a gallop, and nobody on the horse',ev("()=>G.mode")=='ride' and min(q[0] for q in m)>.5 and max(q[1] for q in m[8:])<34 and max(q[2] for q in m)==1 and min(q[3] for q in m)>1.4 and max(q[4] for q in m)>6,[min(q[0] for q in m),max(q[1] for q in m[8:]),min(q[3] for q in m),max(q[4] for q in m),m[3]])
    ev("()=>{G.input.keys.clear()}"); sim(g,3); ev("()=>{G.input.tap.mount=1}"); sim(g,4)
    ev("()=>{cries=0;said.length=0}"); sim(g,40); r=ev("()=>[cries,G.mode]"); ok('five of them are no din: forty seconds',r[0]<22 and r[1]=='walk',r)
    r=ev("()=>{const p=B.mine[2];B.order(p,'come');sim(9);return [B.top===p,B.lead===p,states(),B.mine.filter(p=>/hers|dock|home/.test(p.st)).length]}"); ok('told once more to come: it gets the shoulder',r[0] and r[1] and r[3]==1,r)
    r=ev("()=>{G.weather.fall=1;for(let i=0;i<260;i++){G.weather.rain=.9;G.step(1/30)}const a=states();G.weather.fall=G.weather.rain=0;G.weather.base=.09;for(let i=0;i<300;i++){G.weather.rain=0;G.step(1/30)}return [a,states()]}"); ok('heavy rain: all of them sit in the trees or look for one',all(s in('tree','fly','circle') for s in r[0]),r)
    # the next one: three pieces, a name, and the one before keeps its shoulder
    ev("()=>{have([[0,'Captain','m',0,1,0]],{g:[1,1]});S.items.banana=9;B.guest.wait=0;LU.pos.x-=60;/* or she feeds the horse */G.camSet(G.rider.yaw);G.weather.tod=.42}"); sim(g,12)
    for k in range(3):
        for i in range(40):
            if ev("()=>B.guest?.st")=='sit': break
            ev("()=>{const p=B.guest;if(p&&/none|gone/.test(p.st))p.wait=0;S.busy=0;document.getElementById('think').classList.remove('on')}"); sim(g,1)
        r=ev("()=>{const p=B.guest;if(!p)return 0;face(p.pos.x,p.pos.z);S.busy=0;const a=S.action();if(!a||!a.label.startsWith('Offer some '))return [a?.label,p.st];a.run();return 1}"); k or ok('a stranger comes although one sits on her shoulder',r==1 and ev("()=>B.top.st")in('hers','circle','home','dock','tree','fly'),[r,ev("()=>[B.top.st,B.guest.st]")]); sim(g,8); k==2 and shot(g,'flock_second')
    for i in range(20):
        if ev("()=>S.panel")=='naming': break
        sim(g,.5)
    r=ev("()=>[S.panel,document.getElementById('nmCoat').textContent,document.getElementById('nmName').value,B.mine.length]"); ok('and is asked for its name',r[0]=='naming' and 'Green' in r[1] and r[2]!='Captain',r); shot(g,'flock_name'); ev("()=>S.nameOk?.()"); sim(g,14); r=ev("()=>[B.mine.map(p=>p.name),B.guest,B.top.name,B.due>S.diary.page.n,B.mine.filter(p=>/hers|dock|home/.test(p.st)).length]"); ok('two, and still one on the shoulder',len(r[0])==2 and r[1] is None and r[2]=='Captain' and r[3] and r[4]==1,r)
def home(g):
    ev=g.evaluate; ev(f"()=>{{have({FIVE});S.tool=null;said.length=0}}"); sim(g,2)
    ok('no house: it cannot stay, and she says why',ev("()=>B.order(B.mine[1],'home')")==False and ev("()=>B.mine[1].mode==='come'&&said.some(t=>/house/.test(t))"))
    r=ev("()=>{Object.assign(S.items,{wood:20,boards:20,fronds:20});S.toggle(true);S.page('Make');S.mk='Ranch';S.sig='';S.ui(true);const q=[...document.querySelectorAll('#recipes .rec')].find(e=>e.querySelector('b').textContent==='Parrot home');q?.scrollIntoView({block:'center'});return [!!q,q?.querySelector('.need').textContent]}"); g.wait_for_timeout(700); ok('it is on the Make page, under Ranch',r[0],r); shot(g,'home_make')
    r=ev("()=>{S.toggle(false);const i={...S.items};S.busy=0;const a=Q[2];S.yards.craft(S.yards.recipe('parrothome'),{x:Q[0]-Math.cos(a)*5,z:Q[1]-Math.sin(a)*5,yaw:-a+Math.PI/2});window.H=B.home;sim(1);return [!!H,i.wood-S.items.wood,i.boards-S.items.boards,i.fronds-S.items.fronds,S.yards.craft(S.yards.recipe('parrothome'),{x:0,z:0,yaw:0}),S.yards.of('parrothome').length]}"); ok('built and paid for, and there is only one',r[:4]==[True,5,2,4] and r[5]==1,r)
    ev("()=>{G.rider.pos.set(H.x+Math.sin(H.yaw)*2.4,0,H.z+Math.cos(H.yaw)*2.4);face(H.x,H.z);G.camSet(G.rider.yaw);B.mine.slice(1).forEach(p=>B.order(p,'home'))}"); sim(g,16)
    r=ev("()=>{const o=new G.V(),A=S.yards.aviary;return [states(),B.mine.slice(1).map(p=>p.st==='roost'?A.seat(H,p.seat_,o).distanceTo(p.pos):0),new Set(B.mine.slice(1).map(p=>p.seat_)).size]}"); ok('four fly in and sit, each on a stick of its own',r[0].count('roost')>=3 and max(r[1])<.02 and r[2]==4,r); shot(g,'home_four')
    h=ev("()=>[H.x,H.G.position.y,H.z,H.yaw]")
    for i,(a,d,y) in enumerate(((0,3.6,1.7),(1.57,3.6,1.7),(3.14,3.6,1.7),(-.8,2.6,2.0))): close(g,f'home_{i}',(h[0],h[1]+1.5,h[2]),(h[0]+math.sin(h[3]+a)*d,h[1]+y,h[2]+math.cos(h[3]+a)*d),44)
    r=ev("""()=>{const out=[],go=(x,z)=>{const c=Math.cos(H.yaw),s=Math.sin(H.yaw),l=Math.hypot(x,z),X=x/l*1.35,Z=z/l*1.35;G.rider.pos.set(H.x+X*c+Z*s,0,H.z-X*s+Z*c);face(H.x+x*c+z*s,H.z-x*s+z*c);S.busy=0;out.push(now())};S.items.corn=3;for(const k of ['banana','coconut','carrot','berry','tomato','chilli'])S.items[k]=0;S.toss.actions=()=>{};for(const p of B.mine)if(p.mode==='home'&&p.st!=='roost')p.roost();const P=[[0,.56],[.6,.08],[-.58,.08],[0,-.56],[.46,-.4]];for(const q of P)go(...q);go(-.43,.43);for(const p of B.mine)p.fed=S.diary.page.n;go(-.43,.43);return [out,P.map((_,i)=>B.mine.find(p=>p.mode==='home'&&p.seat_===i)?.name||'')]}"""); ok('look at a bird: take it along; at a free stick: leave one; at the bowl: offer something',all(a==(f'Take {n} along' if n else 'Leave Captain here') for a,n in zip(r[0],r[1])) and r[0][5]=='Offer some corn' and not r[0][6].startswith('Offer'),r)
    r=ev("()=>{for(const p of B.mine)p.fed=0;const p=B.hungry(),n=S.items.corn;S.busy=0;const a=B.feed_(p);sim(3.2);const st=p.st,f=H.food.visible;return [a,n-S.items.corn,st,f,p.fed===S.diary.page.n,p.name]}"); ok('one piece goes into the bowl, and somebody comes for it',r[0] and r[1]==1 and r[2] in('eat','fly') and r[3] and r[4],r); sim(g,1); close(g,'home_bowl',(h[0],h[1]+1.1,h[2]),(h[0]+math.sin(h[3]-1.5)*2.2,h[1]+1.5,h[2]+math.cos(h[3]-1.5)*2.2),44); sim(g,12); r=ev("()=>[B.offer,H.food.visible,states()]"); ok('then it sits on its stick again',r[0] is None and not r[1] and r[2].count('roost')>=3,r)
    r=ev("()=>{const s=new Set();let two=0;for(const p of B.mine)p.stay=Math.min(p.stay,8);for(let i=0;i<50;i++){sim(1);const L=states();L.forEach(x=>s.add(x));if(L.filter(x=>x==='round').length>1)two++;for(const p of B.mine)if(p.st==='roost')p.stay=Math.min(p.stay,10)}return [[...s],two]}"); ok('by day they fly their rounds, one at a time',"round" in r[0] and r[1]==0,r)
    r=ev("()=>{const W=G.weather;W.tod=.95;W.skip=0;B.night();sim(4);const a=states(),n=B.mine[1].says();W.tod=.42;sim(2);return [a,n,G.weather.night]}"); ok('at night they sleep there',r[0][1:]==['roost']*4 and 'sleeps' in r[1],r)
    r=ev("()=>{said.length=0;B.off=0;const p=G.rider.pos,q=p.clone();p.x+=90*Math.sign(-p.x);sim(1);B.off=99;p.copy(q);sim(3);return [said.slice(),states()]}"); ok('she was away: one of them says hello',any('!' in t for t in r[0]),r)
    r=ev("()=>{B.order(B.mine[1],'come');sim(7);return [states(),B.mine[1].mode,B.mine[1].seat_]}"); ok('told to come: it comes',r[1]=='come' and r[0][1] in('flank','perch','fly','tree') and r[2]==-1,r)
    r=ev("()=>{const p=G.rider.pos;p.x-=200*Math.sign(p.x);sim(1);const a=B.order(B.mine[1],'home');sim(1);const b=B.mine[1].st;sim(32);const c=B.mine[1].st;B.order(B.mine[2],'come');const d=B.mine[2].st;sim(20);return [a,b,c,d,B.mine[2].pos.distanceTo(p),B.mine[2].st]}"); ok('from far away it needs its time, both ways',r[0] and r[1]=='away' and r[2] in('roost','round','fly') and r[3]=='none' and r[4]<40,r)
    r=ev("()=>{G.rider.pos.set(H.x+1.2,0,H.z+1.2);face(H.x,H.z);sim(.5);S.tool='axe';S.items.axe=1;S.busy=0;const l=now();const w=S.items.wood;S.yards.down(H);S.tool=null;sim(3);return [l,S.items.wood-w,B.home,B.mine.every(p=>p.mode==='come'),states()]}"); ok('taken down: they all come with her again',r[0]=='Take the parrot home down' and r[1]==3 and r[2] is None and r[3] and 'roost' not in r[4],r)
def feed(g):
    ev=g.evaluate; ev(f"()=>{{have({FIVE});for(const k of ['banana','corn','coconut','carrot','berry','tomato','chilli'])S.items[k]=0;S.tool=null;G.rider.pos.set(Q[0],0,Q[1])}}"); sim(g,20)
    ok('empty pockets: nothing',ev("()=>[B.treat(),B.feed_(B.mine[0])]")==[None,False]); ev("()=>{S.items.corn=4;S.items.chilli=1;B.top.wing=999;B.top.next=999}")
    for i in range(20):
        if ev("()=>B.top.st")=='hers': break
        sim(g,1)
    r=ev("()=>{const a=[B.treat(),B.feed_(B.top)];sim(2);return [...a,S.items.corn,B.offer?.at,B.arm,S.bird.offer!=null,S.tool,!!S.hands.reach,S.swing]}"); ok('the one on the shoulder takes it out of her hand',r[:6]==['corn',True,3,'her',2,True],r); p=ev("()=>[...G.rider.root.position.toArray(),G.rider.root.rotation.y]")
    for n,a in(('feed_hand',.5),('feed_hand2',-.9)): close(g,n,(p[0],p[1]+1.5,p[2]),(p[0]+math.sin(p[3]+a)*1.5,p[1]+1.7,p[2]+math.cos(p[3]+a)*1.5),36)
    sim(g,5); ok('and it is gone',ev("()=>!B.offer&&!B.bit.visible&&B.top.st==='hers'"),ev("()=>[B.offer?.t,B.top.st]"))
    r=ev("()=>{const p=B.mine[3],a=B.feed_(p);sim(4.5);return [a,p.st,B.bit.visible]}"); ok('another one comes down for it',r[0] and r[1] in('eat','fly') and r[2],r); shot(g,'feed_ground'); sim(g,9); r=ev("()=>[B.offer,B.mine[3].st]"); ok('and flies off again',r[0] is None and r[1]!='eat',r)
    r=ev("()=>{const c=B.card(B.mine[3]);c.name='Turmeric';return [c.bird,c.sex,c.age,c.look.name,B.mine[3].name,c.name]}"); ok('a new name',r==[1,'f',9,'Yellow macaw','Turmeric','Turmeric'],r)
def spawn(g,a):
    """a boat, and everybody in it drawn: that takes real time"""
    g.evaluate("a=>S.pirates.spawnNow(a)",a); g.wait_for_function("()=>{const P=S.pirates;P.crew.load?.();P.crew.work(9);return P.raid.crew.every(p=>p.mate)}",timeout=60000)
LEAD="""([ride,pace,secs])=>{const P=S.pirates,me=ride?LU.pos:G.rider.pos;const r=P.raid,o=new G.V();let n=0,far=0,wet=0,t=0,first=null,min=1e9,c0=cries,ls=0,lt=0,turn=0;for(;t<secs;t+=1/30){const O=B.lookout.on;if(O&&first===null)first=t;if(!O&&first!==null)break;if(O?.trek.pts&&pace){O.trek.at(O.s+pace/30+.2,o);/* against a trunk: round it */if(O.s>ls+.5){ls=O.s;lt=t}else if(t-lt>1.5){lt=t;turn=1.5}turn=Math.max(0,turn-1/30);const a=Math.atan2(o.x-me.x,o.z-me.z)+(turn?1.2:0);me.x+=Math.sin(a)*pace/30;me.z+=Math.cos(a)*pace/30}G.step(1/30);if(O&&t-first>6&&O.trek.pts)far=Math.max(far,O.p.pos.distanceTo(S.c.me()));wet=Math.max(wet,S.c.depth());min=Math.min(min,B.lookout.dist(r,S.c.me()))}
 return {first,t,far,wet,min,end:!B.lookout.on,phase:P.raid?.phase,noticed:r.noticed,wary:r.wary,cries:cries-c0,said:said.filter(q=>/!$/.test(q)).slice(-16)}}"""
def sail(g):
    ev=g.evaluate; ev(f"()=>{{have({FIVE});G.rider.pos.set(Q[0],0,Q[1]);G.camSet(-.2)}}"); sim(g,14); ev("()=>{S.pirates.notice=()=>{};said.length=0;S.flags.birdsail=0}")
    spawn(g,1.5); r=ev(LEAD,[False,4.5,200]); ok('from the other side of the bay: seen within seconds, and it leads her there',r['first'] is not None and r['first']<9 and 'Sail! Sail!' in r['said'] and 40<r['min']<48 and r['noticed']==1,r); ok('always in sight, never through the water',r['far']<30 and r['wet']<.9,[r['far'],r['wet']]); ok('the last word, and they have not seen her',r['said'][-1]=='There! There!' and not r['wary'] and len(r['said'])<16,r['said']); shot(g,'sail_there')
    r=ev("()=>{said.length=0;G.rider.pos.set(Q[0],0,Q[1]);sim(8);return [!!B.lookout.on,said]}"); ok('once for each boat',not r[0] and 'Sail! Sail!' not in r[1],r)
    ev(f"()=>{{S.pirates.despawnRaid(true);S.pirates.nextDay=1e9;have({FIVE});said.length=0}}"); sim(g,14)
    r=ev("()=>{S.pirates.spawnNow(1.2);const r=S.pirates.raid;r.noticed=1;r.phase='camp';r.t=-500;r.s=1;r.crew.forEach((p,i)=>{p.onBoat=false;p.pos.set(r.digX+i,G.land.height(r.digX+i,r.digZ),r.digZ);p.hop=null});sim(2);return [!!B.lookout.on,said]}"); ok('ashore already, and she saw the sail herself: it leads all the same',r[0],r)
    sim(g,14); r=ev("()=>{const O=B.lookout.on;return O&&[O.idle,O.p.pos.distanceTo(G.rider.pos)]}"); ok('she stands still: it comes back for her',r and r[0]>6 and r[1]<14,r); shot(g,'sail_wait'); r=ev("()=>{sim(90);return [!!B.lookout.on,states()]}"); ok('she does not want to: it lets her be',not r[0] and 'lead' not in r[1],r)
def watch(g):
    """when it keeps quiet, one that stays at home, and the way on horseback"""
    ev=g.evaluate; ev("()=>{S.pirates.notice=()=>{};S.flags.birdsail=0}")
    one=f"()=>{{S.pirates.despawnRaid(true);S.pirates.nextDay=1e9;have({FIVE});said.length=0;G.rider.pos.set(Q[0],0,Q[1])}}"
    ev(one); sim(g,12); ev("()=>{const W=G.weather;W.fall=1;W.rain=.9;sim(2)}"); spawn(g,1.9); sim(g,8); r=ev("()=>{const W=G.weather;const a=!!B.lookout.on,b=W.rain;W.fall=0;for(let i=0;i<300;i++){W.rain=Math.min(W.rain,.1);G.step(1/30)}return [a,!!B.lookout.on,b]}"); ok('not in heavy rain, but as soon as it is over',r[:2]==[False,True],r)
    ev(one); sim(g,12); r=ev("()=>{const W=G.weather,n=W.tod;W.tod=.97;sim(4);S.pirates.spawnNow(1.9);sim(8);const a=!!B.lookout.on,b=W.night;S.pirates.raid.noticed=2;sim(3);const c=!!B.lookout.on;W.tod=n;sim(2);return [a,b>.6,c]}"); ok('asleep at night, unless she knows of them',r==[False,True,True],r)
    ev(one); r=ev(f"()=>{{const a=Q[2];S.place('parrothome',Q[0]-Math.cos(a)*5,Q[1]-Math.sin(a)*5,0,0);have({FIVE}.map(q=>[q[0],q[1],q[2],1,q[4],q[5]]));G.rider.pos.x-=Math.cos(a)*120;G.rider.pos.z-=Math.sin(a)*120;sim(3);S.pirates.spawnNow(a+.25);sim(8);const O=B.lookout.on;return [!!O,O?.p.mode,O?.p.pos.distanceTo(G.rider.pos),B.lead===O?.p,said,states(),!!B.home,B.lookout.done,[S.pirates.raid?.s,G.weather.rain,G.weather.night,G.weather.fog,S.panel,S.open,S.rest]]}}"); ok('one that keeps the house sees the beach, and comes to fetch her',r[0] and r[1]=='home' and r[2]<30 and r[3],r)
    r=ev("()=>{S.pirates.despawnRaid(true);S.pirates.nextDay=1e9;sim(1);const a=B.mine.find(p=>p.goal);sim(45);const s=states();S.camp.remove(B.home);sim(1);return [!!a,s]}"); ok('they are gone: it goes home',not r[0] and all(s in('roost','round','fly') for s in r[1]),r)
    ev(one); sim(g,3); ev("()=>{LU.pos.copy(G.rider.pos);LU.pos.x+=1.3;LU.yaw=G.rider.yaw;G.input.tap.mount=1}"); sim(g,8); ev("()=>{said.length=0}"); spawn(g,1.9); sim(g,8)
    for i in range(3):
        ev("()=>{const p=B.lookout.on?.p.pos,m=S.c.me();if(p)G.camSet(Math.atan2(p.x-m.x,p.z-m.z));G.input.keys.add('KeyW');G.input.keys.add('ShiftLeft')}"); sim(g,1.2); shot(g,f'sail_ride{i}')
    ev("()=>{G.input.keys.clear()}"); r=ev(LEAD,[True,10,200]); ok('and on horseback, faster',ev("()=>G.mode")=='ride' and r['first'] is not None and r['far']<40 and r['min']<48 and r['wet']<1.3 and r['said'][-1]=='There! There!',r); ev("()=>{G.input.tap.mount=1;S.pirates.despawnRaid(true)}"); sim(g,4)
def way(g):
    r=g.evaluate("""async()=>{const {Trek}=await import('./src/trek.js'),L=await import('./src/island.js'),out={n:0,none:0,wet:[],worst:0,long:0,sum:0},T=new Trek();for(const a of [0,.9,1.8,2.7,3.6,4.5,5.4])for(const b of [.3,1.5,2.4,3.3,4.2,5.1,6]){const r=L.shoreR(a)-40,q=L.shoreR(b)-6;T.pts=null;T.start(Math.cos(a)*r,Math.sin(a)*r,Math.cos(b)*q,Math.sin(b)*q);while(T.busy){const t=performance.now();T.step();out.worst=Math.max(out.worst,performance.now()-t)}out.n++;if(!T.pts){out.none++;continue}const o={};let w=0;for(let s=0;s<T.len-12;s+=3){T.at(s,o);if(L.offshore(o.x,o.z)>1||L.fresh(o.x,o.z)<0)w++}if(w)out.wet.push([a,b,w*3]);const d=Math.hypot(Math.cos(a)*r-Math.cos(b)*q,Math.sin(a)*r-Math.sin(b)*q);out.long=Math.max(out.long,T.len/Math.max(d,60))}return out}"""); ok('a dry way from every shore to every other',r['n']==49 and r['none']==0 and not r['wet'],r); ok('and no picture waits for it',r['worst']<12,r['worst'])
def fn(g):
    for w in WHAT: begin(g); print('--',w); globals()[w](g); g.evaluate('()=>undo()')
    done()
run(fn,844,390,True,None,1.5)
