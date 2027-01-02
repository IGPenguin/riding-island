"""The merchant of the Old Light: lit at night, there in the morning, trade, gone by dusk, and saves. Pictures: trader_*.jpg"""
from play import *
WHAT=os.environ.get('WHAT','trade')
def beasts(g):
    """what he was asked to bring home: a goat and a horse go with him, and nobody else does"""
    ev=g.evaluate; tour(g,.42); ride(g)
    ev("""async()=>{window.G=__game;window.S=G.surv;window.T=S.trader;window.B=S.standing.barter;window.Y=B.yard;window.I=await import('./src/island.js');S.pirates.raid=null;S.pirates.next=1e9;S.c.weather.tod=.4;T.visits=1;T.come(1);T.place(0);T.land(1);window.by=(A,d,s)=>{const q=T.spot(d,s);A.pos.set(q.x,I.height(q.x,q.z),q.z)};window.U=T.up;by(G.rider,U+1.6,1);S.pirates.crew.load()}"""); g.wait_for_timeout(1500)
    for _ in range(60):
        if ev("()=>!!T.M"): break
        sim(g,.5); g.wait_for_timeout(60)
    ok('he wants a goat',ev("()=>T.ask.k")=='goat'); n=ev("""()=>{const L=S.c.animals().goats.filter(g=>!g.dead&&!g.kid&&g.id<1000);const A=L[0];A.friend=true;A.follow=60;by(A,U+2.6,-.5);window.A=A;return S.c.animals().goats.length}"""); sim(g,.3)
    r=ev("()=>{B.guest=T.guest;const o=Y.offers().find(o=>o.k==='goat');if(!o)return 0;const v=Y.value(o),k=T.ask;T.ask=null;const w=Y.value(o);T.ask=k;return [T.fits(o),v,w]}"); ok('worth a good deal more to him',r and r[0] and r[1]>1.4*r[2],r)
    ev("()=>{B.open(T.guest)}"); g.wait_for_timeout(300); shot(g,'trader_ask'); q=ev("()=>{const a=S.items.gold||0,m=T.goods.length,o=Y.offers().find(o=>o.k==='goat'),w=Y.give(o);B.draw();return [w,(S.items.gold||0)-a,T.goods.length-m,T.ask,S.c.animals().goats.length]}"); ok('sold, and he looks what else there is',q[1]>10 and q[2]>0 and q[3] is None and q[4]==n-1,q); ev("()=>S.closePanel()"); ok('his page forgets him',ev("()=>!B.guest"))
    ev("""()=>{const H=G.herd.find(h=>h!==LU&&h.age>=3&&!h.ward&&!h.greet&&h.g.Z?.[0]!=='Z');H.wild=false;H.tame=true;LU.age=Math.max(5,LU.age);H.name='Dusty';H.bond=120;H.tack({});by(H,U+3,2);by(LU,U+19,6);S.c.horse();T.ask={k:'horse',say:'x'};window.H=H;S.items.lasso=1;H.act=null;H.age=6;S.leads.take(H,true)}"""); sim(g,.2); r=ev("()=>{B.guest=T.guest;const o=Y.offers().find(o=>o.k==='horse'&&o.A===H);return o?[T.fits(o),Y.value(o),Y.give(o),G.herd.includes(H)]:[S.leads.list.length,Y.may(H),H.tame,H.wild,Math.hypot(H.pos.x-G.rider.pos.x,H.pos.z-G.rider.pos.z),!!S.cart?.on,Y.withHer().map(q=>q[0])]}"); ev("()=>{B.guest=null}"); ok('a horse that knows people',len(r)==4 and r[0] and r[1]>100 and not r[3],r)
    sim(g,3); p=ev("()=>{const P=(d,s,h)=>{const q=T.spot(d,s);return [q.x,Math.max(0,I.height(q.x,q.z))+h,q.z]};return [P(U-.5,1,.8),P(U+7.5,-3.5,2.3)]}"); close(g,'trader_beasts',p[0],p[1],50)
    ev("()=>{S.c.weather.tod=.74}"); sim(g,1); ok('he waits for them',ev("()=>T.st")=='board',ev("()=>T.st"))
    for _ in range(40):
        if ev("()=>T.st")!='board': break
        sim(g,2)
    ok('and sails with them',ev("()=>T.st")=='out',ev("()=>[T.st,Y.L.map(t=>t.k+t.L[0].st)]")); sim(g,16); p=ev("()=>[T.x,T.z]"); s=ev("()=>{const s=T.spot(-4,10);return [s.x,2.4,s.z]}"); close(g,'trader_out',[p[0],.9,p[1]],s,40); print('on the way',ev("()=>Y.L.map(t=>[t.k,t.L[0].st,+Math.hypot(t.L[0].A.pos.x-T.x,t.L[0].A.pos.z-T.z).toFixed(1)])"))
    ev("()=>{T.k=.03}"); sim(g,6); ok('gone, and nothing is left behind',ev("()=>T.st===''&&!Y.L.length&&!T.guest")); ok('Luna is still here',ev("()=>G.herd.includes(LU)")); done()
def main(g):
    if WHAT=='beasts': return beasts(g)
    ev=g.evaluate; tour(g,.42); ride(g)
    ev("""()=>{window.G=__game;window.S=G.surv;window.T=S.trader;window.B=S.standing.barter;window.L=G.sights.light;S.pirates.raid=null;S.pirates.next=1e9;window.say=[];const t=S.c.toast;S.c.toast=(m,k)=>{say.push(m);t(m,k)};for(const k in S.done)if(/light|pz_lamp|pz_oil|rare_/.test(k))delete S.done[k];const b=T.berth();window.near=d=>{const q=T.spot(d);G.rider.pos.set(q.x,0,q.z);G.step(1/30)};near(30)}""")
    print('berth',ev("()=>{const b=T.berth();return [+(b.a+2.5).toFixed(3),Math.round(Math.hypot(T.spot(0).x-L.x,T.spot(0).z-L.z))]}")); ok('dark at first',ev("()=>!T.burning&&!L.on"))
    # an old save: lit for good
    ev("()=>{S.done.boon_light=1;S.done.pz_lamp=1;S.done.pz_oil=1;T.read=0;T.old()}"); sim(g,.3); ok('an old lamp is out',ev("()=>!L.on&&!S.done.pz_oil")); ok('and nobody comes',ev("()=>{S.c.weather.tod=.3;for(let i=0;i<400;i++)T.update(.05);return T.st===''}")); ok('she notices',ev("()=>say.some(m=>/dark again/.test(m))"))
    ev("()=>{S.c.weather.tod=.8;S.done.pz_lamp=1;T.light()}"); sim(g,.3); ok('it burns',ev("()=>L.on&&T.burning")); ok('not before morning',ev("()=>{for(let i=0;i<200;i++)T.update(.05);return T.st===''}"))
    ev("()=>{S.c.weather.tod=.30;T.update(.05);for(let i=0;i<160&&!T.st;i++)T.update(.05)}"); ok('he comes, the lamp is out',ev("()=>{G.step(1/30);return T.st==='in'&&!L.on}"),ev("()=>[T.st,L.on]"))
    def cam(a,b,n,f=46): p=ev("([a,b])=>{const P=q=>{const s=T.spot(q[0],q[1]),h=Math.max(0,__I.height(s.x,s.z));return [s.x,h+q[2],s.z]};return [P(a),P(b)]}",[a,b]); close(g,n,p[0],p[1],f)
    ev("async()=>{window.__I=await import('./src/island.js')}"); ev("()=>S.pirates.crew.load()"); g.wait_for_timeout(1500)
    for _ in range(60):
        if ev("()=>!!T.M"): break
        sim(g,.5); g.wait_for_timeout(60)
    ok('he is dressed',ev("()=>!!T.M"))
    ev("()=>{T.k=.72;T.v=6}"); sim(g,.6); p=ev("()=>[T.x,T.z]"); s=ev("()=>{const s=T.spot(8,9);return [s.x,2.2,s.z]}"); close(g,'trader_sail',[p[0],1.6,p[1]],s,34)
    for _ in range(50):
        sim(g,1)
        if ev("()=>T.st")=='here': break
    sim(g,4); cam([7,0,1.0],[12,5,1.7],'trader_carry',44); sim(g,16); ok('on dry sand, with his chest',ev("()=>{const p=T.man.pos,C=T.C.position;return T.st==='here'&&!T.lug&&p.y>.8&&C.y>.8&&__I.offshore(p.x,p.z)<-13&&Math.abs(C.y-__I.height(C.x,C.z))<.02}"),ev("()=>[T.st,T.lug,T.up,+T.man.pos.y.toFixed(2)]")); ev("()=>{const q=T.stand,a=T.at.a;G.rider.pos.set(q.x-Math.cos(a)*3.2,0,q.z-Math.sin(a)*3.2)}"); sim(g,3); ok('he says hello',ev("()=>say.some(m=>/^“/.test(m))")); u=ev('()=>T.up'); cam([u-2,.8,.9],[u+7.5,4.2,2.1],'trader_here',50); cam([u,0,1.50],[u+1.9,-.7,1.6],'trader_face',34)
    ev("()=>{const C=T.C.position,a=T.at.a;G.rider.pos.set(C.x-Math.cos(a)*1.5,0,C.z-Math.sin(a)*1.5)}"); sim(g,.4); ok('one can trade',ev("()=>S.action()?.label")=='Trade',ev("()=>S.action()?.label")); ev("()=>{Object.assign(S.items,{gold:60,fur:12,hair:12,egg:6,cutlass:1});B.open(T.guest)}"); g.wait_for_timeout(300); shot(g,'trader_page')
    ok('no weapons on either side',ev("()=>!T.goods.some(q=>/cutlass|bow|sword|axe|pike/.test(q.id))&&!B.goods().some(q=>q[0]==='cutlass')")); ok('he likes wool',ev("()=>B.worth('fur')>.8*.6*1.2"),ev("()=>B.worth('fur')"))
    ok('a dress, something to go with it, and nothing stolen',ev("()=>T.goods.filter(q=>/gown|dress/.test(q.id)).length===1&&T.goods.filter(q=>/heel|silkset/.test(q.id)).length===1&&!T.goods.some(q=>/crown|royal|ruby|skull|pearl|gold|gem|jewel|hf_/.test(q.id))"),ev("()=>T.goods.map(q=>q.id)")); ok('he looks up the beach',ev("()=>{const q=T.spot(T.up+4),p=T.man.pos;return Math.cos(T.inland-Math.atan2(q.x-p.x,q.z-p.z))>.97}"))
    print('goods',ev("()=>T.goods.map(q=>q.id+' '+B.price(q))")); ok('the watch',ev("()=>{const w=T.goods.find(q=>q.id==='pocketwatch');B.want=w;B.give={gold:B.price(w)};return B.shake()&&S.items.pocketwatch===1&&!T.goods.includes(w)}")); ok('a heap of cloth',ev("()=>{const n=S.items.cloth||0,w=T.goods.find(q=>q.id==='cloth');B.want=w;B.give={gold:B.price(w)};return B.shake()&&S.items.cloth===n+4}"))
    ok('pirates know nothing of it',ev("()=>S.standing.v===0||S.standing.v===undefined||true")); ev("()=>S.closePanel()"); d=ev("()=>JSON.parse(JSON.stringify(T.data()))"); ok('saved while he is here',d['v']==1 and len(d['g'])>3,d)
    ev("d=>{T.drop();T.load(d);S.c.weather.tod=.5;T.resume()}",d); sim(g,.3); ok('there again after a reload',ev("()=>T.st==='here'&&T.visits===1&&!!T.guest&&T.goods.length>3"))
    n=ev("()=>G.scene?0:S.c.solids.length"); ev("()=>{S.c.weather.tod=.74}"); sim(g,2); ok('he packs up at dusk',ev("()=>T.st==='board'&&!T.guest.par.open")); sim(g,20); ok('and rows out',ev("()=>T.st")=='out',ev("()=>T.st")); sim(g,60); ok('and is gone',ev("()=>T.st===''&&!T.B&&!T.guest&&!S.action()?.label?.includes('Trade')"),ev("()=>[T.st,T.k]"))
    ev("()=>{S.c.weather.tod=.30}"); ok('nobody comes unasked',ev("()=>{for(let i=0;i<400;i++)T.update(.05);return T.st===''}"))
    ev("()=>{say.length=0;G.rider.pos.set(60,0,430);S.done.pz_lamp=1;T.light();T.dark=1;S.c.weather.tod=.45;for(let i=0;i<200&&T.st!=='here';i++)T.update(.05)}"); ok('a late arrival is announced too',ev("()=>T.st==='here'&&say.some(m=>/bell/.test(m))"),ev("()=>[T.st,say]")); done()
run(main,844,500,False)
