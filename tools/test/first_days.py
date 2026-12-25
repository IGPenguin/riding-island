# the first days, played the way a person would: walking, reading the list, one thing after the other. python3 first_days.py [days]
import sys; ARG=sys.argv[1:]; sys.argv=['x']
from player import *
DAYS=int(ARG[0]) if ARG else 1
def fn(g):
    P=lambda js:ev(g,"()=>"+js); at=[0]
    def step(t): print(f"---- {t}   [{P('+(CK/60).toFixed(1)')} min, clock {P('+G.weather.tod.toFixed(2)')}, food {P('+S.food.toFixed(2)')}, left {P('S.diary.left().map(e=>e.k).join(` `)')}]"); at[0]=said(g,at[0])
    def go(js,near=1.2,m=1.0,**k):
        p=P(js); p or print('   nothing there',js)
        return p and walk(g,p[0],p[1],near,m,**k)
    def near_(id,lim=400): return f"(()=>{{const p=(G.mode==='ride'?S.c.horse():R).pos,l=S.forage.spots.filter(q=>q.id==='{id}'&&!(q.back>0)&&Math.hypot(q.x-p.x,q.z-p.z)<{lim}).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];return l&&[l.x,l.z]}})()"
    start(g); see(g,'d1_00_awake'); step('awake'); wait(g,8)
    go('C.axeAt',1.5); see(g,'d1_01_axe'); press(g,'Pull the axe',3); see(g,'d1_02_card'); wait(g,3); step('axe')
    go('[C.knot[0],C.knot[2]]',1.5); press(g,'Cut the rope',2); go('C.ropeXZ',1.3); press(g,'Take the rope',2); step('rope')
    go('C.bookAt',1.3); press(g,'Pick up',3); see(g,'d1_03_book'); wait(g,5); step('book')
    go('C.hatAt',1.6); press(g,'Take my hat',2); step('hat')
    go("(()=>{const b=C.boxes.find(b=>b.id==='cloth');return [b.x,b.z]})()",1.7); press(g,'Chop the crate',1.4,3); wait(g,1)
    for l in P("S.crack.loot.map(l=>[l.x,l.z])"): walk(g,*l,1.0); press(g,'Take the',1.4)
    step('crate')
    go("(()=>{const h=G.herd.find(h=>h.first);return [h.pos.x,h.pos.z]})()",11)
    for _ in range(20):
        h=P("(()=>{const h=G.herd.find(h=>h.first);return [h.pos.x,h.pos.z]})()"); walk(g,h[0],h[1],2.2,.45,12)
        if 'hand' in offers(g): break
    see(g,'d1_04_horse'); press(g,'Hold out',4); step('hand'); P("{G.input.tap.mount=1}"); wait(g,3.5); see(g,'d1_05_buck'); print('  named:',ride_out(g)); step('tamed')
    up(g); see(g,'d1_06_ride')
    go(near_('banana'),3,1); down(g); go(near_('banana'),1.2); press(g,'banana',1.4,1); P("S.eat('banana')"); wait(g,3); step('eaten')
    go("(()=>{const p=R.pos,o=G.surv.c.solids.filter(o=>o.tree&&!o.tree.kit&&!o.tree.cut&&!o.tree.rope).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];return [o.x,o.z]})()",1.3); see(g,'d1_07_palm'); print('  offers',offers(g))
    for i in range(6):
        if P("S.falling.length||S.down?.length"): break
        press(g,'Chop',1.6)
    wait(g,4); see(g,'d1_08_timber')
    for _ in range(30):
        q=P("(()=>{const p=R.pos,L=[];for(const l of S.down||[]){for(const j of l.joints)if(!j.cut)L.push([j.x,j.z,1.1]);for(const q of l.parts)if(q.free&&!q.got)L.push([q.G.position.x,q.G.position.z,1.0])}return L.sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z))[0]})()")
        if not q: break
        walk(g,q[0],q[1],q[2],limit=12); press(g,'Chop|Take|Pick',1.5)
    step('wood'); print('  has',P("JSON.stringify(S.items)"))
    for _ in range(9):
        q=P(near_('fur')); 
        if not q: break
        d=P(f"Math.hypot({q[0]}-R.pos.x,{q[1]}-R.pos.z)"); print('  fur is',round(d),'m away')
        if d>60: up(g); walk(g,q[0],q[1],4,1); down(g)
        walk(g,q[0],q[1],1.2); press(g,'fur|Gather|Pick',1.4)
        if P("(S.items.fur||0)>3"): break
    step('fur'); see(g,'d1_09_fur'); up(g)
    go("S.c.sights.cave.at(1,24)",5,1,limit=260); see(g,'d1_10_cave'); step('cave in sight'); go("S.c.sights.cave.at(.6,3)",2,.7); see(g,'d1_11_incave'); down(g); step('in the cave')
    craft(g,'Campfire'); see(g,'d1_12_fire'); print('  offers',offers(g)); step('fire')
    P("{Object.assign(S.items,{clam:S.items.clam||1})}"); go("(()=>{const b=S.builds.find(b=>b.id==='fire');return b&&[b.x,b.z]})()",1.6); press(g,'Cook',.5); see(g,'d1_13_cook'); P("(()=>{const b=document.querySelector('#cookList .it');b&&b.click();document.getElementById('cookGo').click()})()"); wait(g,6); see(g,'d1_14_dish'); P("document.getElementById('dishEat').click()"); wait(g,3); step('supper')
    craft(g,'Sleeping bag'); wait(g,2); see(g,'d1_15_bed'); print('  offers',offers(g),P("G.weather.tod")); step('bed'); sleep(g); see(g,'d1_17_morning'); step('morning')
    if DAYS>1: day2(g,P,step,go,near_)
    if DAYS>2: day3(g,P,step,go,near_)
    print('short lived buttons',P("LAB")); print('minutes',P("CK/60"))
WILD="G.herd.filter(h=>h.wild&&h.age>=3).sort((a,b)=>a.pos.distanceTo(R.pos)-b.pos.distanceTo(R.pos))[0]"
def out(g):
    """by the mouth of the cave, not through its wall"""
    if ev(g,"()=>{const p=S.c.me();return S.c.sights.cave.inside(p.x,p.z)}"):
        for d in (6,14,24): p=ev(g,"d=>S.c.sights.cave.at(1,d)",d); walk(g,p[0],p[1],1.6,.9,20)
def into(g,P):
    """home, if home is the cave"""
    q=P("S.c.sights.cave.at(1,26)"); ride_to(g,P,q[0],q[1],5)
    for d in (14,6,2.5): p=ev(g,"d=>S.c.sights.cave.at(1,d)",d); walk(g,p[0],p[1],1.6,.7,20)
def brush(g,P):
    """the brush over one side of the horse, the way the thumb goes"""
    P("(()=>{const h=G.friend();S.care.start(h)})()"); wait(g,1)
    for i in range(230):
        if not P("!!S.care.g"): break
        ev(g,"i=>{const c=S.care.g;const r=Math.floor(i/26);c.u=-.75+1.65*((r%2?25-i%26:i%26)/25);c.v=1.02+r*.085;G.input.lx=.03;go(1)}",i)
    see(g,'d2_brush'); P("S.care.stop()"); wait(g,2)
def day2(g,P,step,go,near_):
    see(g,'d2_00'); wait(g,6); step('second morning'); P("S.items.banana?S.eat('banana'):S.meals.length&&S.eatMeal(0)"); wait(g,2); step('breakfast')
    d=P("(()=>{const h="+WILD+";window.WH=h;return [h.id,h.pos.distanceTo(R.pos),h.name]})()"); print('  the nearest wild one is',d); out(g); up(g)
    approach(g,'WH',21,1,240,True); step('found them'); see(g,'d2_01_herd'); down(g)
    ok=lasso(g,'WH'); see(g,'d2_02_rope'); step('rope '+str(ok))
    for _ in range(8):
        h=P("[WH.pos.x,WH.pos.z]"); walk(g,h[0],h[1],2.2,.6,10)
        if P("!document.getElementById('bMount').hidden"): break
    P("{G.input.tap.mount=1}"); wait(g,3.5); print('  named:',ride_out(g)); step('second horse')
    down(g); wait(g,2); go(near_('coconut'),1.2) or print('  no coconut near'); offers(g).startswith('Take') and press(g,'coconut'); print('  has',P("JSON.stringify(S.items)")); P("{S.items.coconut=Math.max(1,S.items.coconut||0);S.items.wood=Math.max(2,S.items.wood||0)}"); craft(g,'Grooming brush'); step('brush made'); P("{const h=G.friend();R.pos.set(h.pos.x+1.6,0,h.pos.z)}"); wait(g,1); brush(g,P); step('brushed')
    up(g); q=P("(()=>{const r=S.rides.R.find(r=>r.id==='surf');return [r.g[0].x,r.g[0].z,r.g.length]})()"); print('  the leaning post is',round(P(f"Math.hypot({q[0]}-S.c.me().x,{q[1]}-S.c.me().z)")),'m away'); walk(g,q[0],q[1],12,1,300,True); see(g,'d2_03_post'); step('at the post')
    for k in (-10,8): q=ev(g,"k=>{const g=S.rides.R.find(r=>r.id==='surf').g[0];return [g.x+Math.sin(g.yaw)*k,g.z+Math.cos(g.yaw)*k]}",k); walk(g,q[0],q[1],2.5,.8,25)
    t=0
    while P("!!S.rides.run") and t<150:
        q=P("(()=>{const r=S.rides.run;const p=r.R.g[r.i];return [p.x,p.z]})()"); ev(g,"([x,z])=>{const p=S.c.me();G.camSet(Math.atan2(x-p.x,z-p.z));G.input.toggleGallop=true;G.input.stick={id:1,x:0,y:0,dx:0,dy:-1};go(8)}",q); t+=.27
        if abs(t%9)<.27: see(g,'d2_04_race')
    ev(g,"()=>{G.input.stick=null;G.input.toggleGallop=false;go(20)}"); step('the ride, '+str(round(t))+' s'); print('  best',P("JSON.stringify(S.rides.best)"))
    into(g,P); step('home'); see(g,'d2_05_home'); sleep(g); step('third morning'); see(g,'d3_00')
def gather(g,P,near_,id,n,want):
    """walk or ride to the next one until there are n of them"""
    t0=P("CK")
    for _ in range(24):
        if P(f"(S.items.{id}||0)")>=n: break
        q=P(near_(id,900))
        if not q: print('  no',id,'anywhere'); break
        d=P(f"Math.hypot({q[0]}-S.c.me().x,{q[1]}-S.c.me().z)")
        if d>45: up(g); walk(g,q[0],q[1],5,1,200,True)
        down(g); walk(g,q[0],q[1],1.1,limit=40); press(g,want,1.2)
    print(f"  {id}: {P(f'S.items.{id}||0')} after {(P('CK')-t0)/60:.1f} min")
def wood(g,P,n):
    """fells palms and carries the logs off until there are n"""
    t0=P("CK"); down(g); ev(g,"()=>{S.tool='axe';S.dirty=true}")
    for _ in range(4):
        if P("S.items.wood||0")>=n: break
        o=P("(()=>{const p=R.pos,o=S.c.solids.filter(o=>o.tree&&!o.tree.kit&&!o.tree.cut&&!o.tree.rope).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];return [o.x,o.z]})()"); walk(g,o[0],o[1],1.3,limit=90)
        for i in range(6):
            if P("S.falling.length||S.down?.length"): break
            press(g,'Chop',1.6)
        wait(g,4)
        for _ in range(30):
            q=P("(()=>{const p=R.pos,L=[];for(const l of S.down||[]){for(const j of l.joints)if(!j.cut)L.push([j.x,j.z,1.1]);for(const q of l.parts)if(q.free&&!q.got)L.push([q.G.position.x,q.G.position.z,1.0])}return L.sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z))[0]})()")
            if not q: break
            walk(g,q[0],q[1],q[2],limit=12); press(g,'Chop|Take|Pick',1.5)
    print(f"  wood: {P('S.items.wood||0')} after {(P('CK')-t0)/60:.1f} min")
def ride_to(g,P,x,z,near=5,sprint=True): up(g); d=P(f"Math.hypot({x}-S.c.me().x,{z}-S.c.me().z)"); t=P("CK"); walk(g,x,z,near,1,400,sprint); print(f"  rode {d:.0f} m in {(P('CK')-t)/60:.1f} min")
def day3(g,P,step,go,near_):
    print('  has',P("JSON.stringify(S.items)"),P("S.meals.length"),'meals'); wait(g,8); step('third morning')
    out(g); gather(g,P,near_,'fur',7,'fur'); wood(g,P,4); step('things for the tent'); craft(g,'Tent'); see(g,'d3_01_tent'); step('tent')
    q=P("S.care.at"); ride_to(g,P,q[0],q[1],14); see(g,'d3_02_homestead'); down(g); d=P("(()=>{const F=S.c.sights.floor;return F&&[F.x,F.z,F.yaw]})()"); print('  floor',d); [walk(g,*ev(g,"([a,b])=>{const F=S.c.sights.floor;return [F.x+Math.cos(F.yaw)*a+Math.sin(F.yaw)*b,F.z-Math.sin(F.yaw)*a+Math.cos(F.yaw)*b]}",k),.8,.8,15) for k in ([0,8],[0,4],[0,1.5])]; walk(g,q[0],q[1],1.2,.6,12); print('  offers',offers(g)); see(g,'d3_03_saddle'); press(g,'saddle',2) ; step('the old house')
    print('  has',P("JSON.stringify(S.items)")); brush(g,P); print('  hair',P("S.items.hair")); craft(g,'Mend'); see(g,'d3_04_mended'); P("{const h=G.friend();h&&S.care.wear(h,'s','saddle')}"); wait(g,2); step('saddled'); see(g,'d3_05_saddled')
    for k in ('stores','bow'):
        b=P(f"(()=>{{const b=C.boxes.find(b=>b.id==='{k}');return b&&[b.x,b.z]}})()")
        if not b: continue
        ride_to(g,P,b[0],b[1],8); down(g); walk(g,b[0],b[1],1.6); see(g,'d3_06_'+k); press(g,'Chop the crate',1.4,3); wait(g,1)
        for l in P("S.crack.loot.map(l=>[l.x,l.z])"): walk(g,*l,1.0); press(g,'Take the',1.4)
        step(k)
    b=P("C.nestAt"); ride_to(g,P,b[0],b[1],8); down(g); walk(g,b[0],b[1],1.4); press(g,'Reach',2); see(g,'d3_07_compass'); step('compass')
    gather(g,P,near_,'flower',7,'flower'); up(g); down(g); P("{const h=G.friend();R.pos.set(h.pos.x+1.6,0,h.pos.z)}"); craft(g,'Flower garland'); see(g,'d3_08_garland'); step('garland')
    print('  has',P("JSON.stringify(S.items)")); craft(g,'Boards') ; craft(g,'Horse jump'); step('jump'); see(g,'d3_09_jump')
    q=P("(()=>{const b=S.builds.find(b=>b.id==='tent');return [b.x,b.z]})()"); ride_to(g,P,q[0],q[1],9); step('home again'); print('  left',P("S.diary.left().map(e=>e.k+' '+e.q.text+' | '+(typeof e.q.side==='function'?e.q.side(S):e.q.side))")); sleep(g); step('fourth morning')
if __name__=='__main__': run(fn,725,331,scale=1)
