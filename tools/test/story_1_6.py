from play import *
def s(g):
    ev=g.evaluate; K=g.keyboard; T=lambda: ev("()=>document.getElementById('think').textContent+' / '+document.getElementById('toast').textContent"); did=lambda: ev("Object.keys(__game.surv.diary.did).join(' ')"); lab=lambda: ev("__game.surv.action()?.label")
    def go(x,z,dx=.9,dz=.2):
        ev("([x,z,dx,dz])=>{const r=__game.rider;r.pos.set(x+dx,0,z+dz);r.yaw=Math.atan2(-dx,-dz);r.speed=0}",[x,z,dx,dz]); sim(g,.35)
    def E(want=None,t=.8,n=1):
        for i in range(n):
            l=lab(); 
            if want and (not l or want not in l): print('   !! wanted',want,'got',l,T()); return False
            K.press('KeyE'); sim(g,t)
        return True
    def left(): return ev("__game.surv.diary.left().map(e=>e.k)")
    def horsework():
        # what the list says about the horse: a brush, Eva's saddle, a bridle
        L=left(); at=ev("()=>[__game.rider.pos.x,__game.rider.pos.z]")
        if '1:brush' in L:
            ev("()=>{const s=__game.surv;s.items.coconut=(s.items.coconut||0)+1;s.items.wood=(s.items.wood||0)+1}"); craft('Grooming brush')
            ev("()=>{const G=__game,h=G.herd.find(h=>h.tame);window.TH=h;h.speed=0;h.comeT=0;h.pos.set(G.rider.pos.x+1.2,0,G.rider.pos.z);G.surv.busy=0}"); sim(g,.4); ev("()=>__game.surv.care.start(TH)")
            for i in range(230):
                ev("i=>{const c=__game.surv.care.g;if(!c)return;const r=Math.floor(i/26);c.u=-.75+1.65*((r%2?25-i%26:i%26)/25);c.v=1.02+r*.085;__game.input.lx=.03}",i); sim(g,1/30)
            ev("()=>__game.surv.care.stop()"); print('   brushed, horsehair',ev("()=>__game.surv.items.hair"))
        if '2:saddle' in L: q=ev("()=>__game.surv.care.at"); go(q[0],q[1],1,.3); ev("()=>{__game.rider.pos.y=__game.surv.care.stand.position.y}"); sim(g,.3); E('Take the old saddle',1.2); ev("()=>{document.getElementById('card').hidden=true}")
        if '2:mend' in L: ev("()=>{const s=__game.surv;s.items.hair=Math.max(3,s.items.hair||0);s.items.fur=Math.max(1,s.items.fur||0)}"); craft('Mend'); ev("()=>{const G=__game,h=G.herd.find(h=>h.tame);G.surv.care.wear(h,'s','saddle')}"); print('   saddle on',ev("()=>__game.herd.find(h=>h.tame).tk.s"))
        if '3:bridle' in L: ev("()=>{const s=__game.surv;s.items.hair=Math.max(4,s.items.hair||0)}"); craft('Bridle')
        sim(g,1.2); go(at[0],at[1],0,0)
    def sleep():
        horsework()
        ev("()=>{const s=__game.surv;if(s.panel==='naming')s.nameOk()}"); print('  left before sleep',left()); ev("()=>{__game.weather.tod=.72}"); sim(g,.3); (K.press('KeyE'),sim(g,.1)) if 'Sleep' in str(lab()) else print('  !! no bed here',lab()); (print('   !! did not lie down',lab(),ev("__game.surv.tool"),g.inner_text('#toast'),ev("[__game.surv.panel,__game.surv.busy,__game.surv.toss.on,__game.surv.leads.active.length]")) if not ev("!!__game.surv.rest") else None); g.wait_for_timeout(2900); sim(g,.1); g.wait_for_timeout(700); shot(g,'day%d'%ev("__game.surv.diary.page.n")); print('  card:',g.inner_text('#fade').replace('\n',' / ')); g.wait_for_timeout(3600); sim(g,7.5); print('  day',ev("__game.surv.diary.page.n"),'ch',ev("__game.surv.diary.ch"),'mode',ev("__game.mode"),'busy',ev("__game.surv.busy"),'herd',ev("__game.herd.length"),'mood',round(ev("__game.volcano.mood"),2))
    def breakin(id):
        ev('()=>{const h=__game.herd.find(h=>h.id=='+str(id)+'),r=__game.rider;r.pos.set(h.pos.x+1.4,0,h.pos.z)}'); sim(g,.3); K.press('KeyG'); sim(g,2.8); print(' breaking',ev("__game.combo?.type"))
        for i in range(200):
            b=ev("__game.combo?.type=='break'?__game.combo.bal:null")
            if b is None: break
            K.up('KeyA'); K.up('KeyD'); K.down('KeyA') if b>.06 else K.down('KeyD') if b<-.06 else None; sim(g,.1)
        K.up('KeyA'); K.up('KeyD'); g.wait_for_timeout(1100); sim(g,.2); print(' naming',ev("!document.getElementById('naming').hidden")); 
        if ev("!document.getElementById('naming').hidden"): g.click('#nmOk')
    g.click('#go'); g.wait_for_timeout(5200); sim(g,6); print('awake',ev("!__game.surv.rest"),T()); shot(g,'x0')
    C="__game.surv.cast."
    go(*ev(C+"axeAt"),1.2,.5); E('Pull the axe',1.6)
    p=ev("(()=>{const p=__game.surv.cast.palm;return [p.x,p.z]})()"); go(*p,1.2,.4); E('Cut the rope',2.4); go(*ev(C+"ropeXZ"),.9,.4); E('Take the rope')
    go(*ev(C+"bookAt")); E('Pick up'); go(*ev(C+"hatAt")); E('Take my hat')
    for i in range(4):
        b=ev("(()=>{const b=__game.surv.cast.boxes[0];return b&&[b.x,b.z]})()")
        if not b: break
        go(*b,1.2,.5); E('Chop the crate',1.5,3); sim(g,.6)
        for l in ev("()=>__game.surv.crack.loot.map(l=>[l.x,l.z])"): go(*l,.7,.2); E('Take the',.6)
    go(*ev('__game.surv.range.bowAt'),.8,.3); E('Take the bow',1.4)
    go(*ev(C+'nestAt'),.9,.2); E('Reach into',1.2)
    g.wait_for_timeout(2500); sim(g,2); ev("()=>{const h=__game.herd.find(h=>h.id==1);h.greet=0;h.trot=0;h.nerve=0;h.speed=0}"); h=ev("(()=>{const h=__game.herd.find(h=>h.id==1);return [h.pos.x,h.pos.z]})()"); go(h[0],h[1],1.6,.5); E('Hold out',2); breakin(1); sim(g,.4); K.press('KeyG'); sim(g,3); ev("()=>{const [x,z]=__game.sights.cave.at(.5,2),r=__game.rider.pos;r.set(x,0,z)}"); sim(g,.6); ev("()=>{const h=__game.horse;h.pos.set(305,0,61);h.graze=1}"); print(' first horse',ev("JSON.stringify(__game.surv.flags)"))
    print(' got',ev("JSON.stringify(__game.surv.items)"),did())
    b=ev("(()=>{const s=__game.surv.forage.spots.filter(p=>p.id=='banana'&&Math.hypot(p.x-330,p.z-90)<190)[0];return [s.x,s.z]})()"); go(*b); E('bananas'); ev("()=>__game.surv.eat('banana')"); sim(g,.4); print(' ate',did())
    ev("()=>{__game.surv.tool='axe'}"); o=ev("(()=>{const o=__game.surv.c.solids.find(o=>o.tree&&o.tree.ms.length==3&&Math.hypot(o.x-360,o.z-100)<70&&!__game.surv.c.solids.some(q=>q!==o&&Math.hypot(q.x-o.x,q.z-o.z)<5));return [o.x,o.z]})()"); go(*o,1.1,0)
    for i in range(4): E('Chop the palm')
    sim(g,4)
    for k in (3,2,1,0):
        j=ev("k=>{const j=__game.surv.down[0].joints[k];return [j.x,j.z]}",k); go(*j,.7,.5); E('Chop',1.4)
    for i in range(14):
        p=ev("(()=>{const s=__game.surv,q=s.down?.[0]?.parts.find(q=>!q.got);if(q)return [q.G.position.x,q.G.position.z];const n=s.nuts?.[0];return n?[n.x,n.z]:null})()")
        if not p: break
        go(*p,.5,.1); E('Take',.6)
    print(' after the palm',ev("JSON.stringify(__game.surv.items)"))
    ev("()=>{const s=__game.surv;s.items.wood+=3}"); go(498,140,0,0)
    def craft(id):
        ev("()=>{__game.surv.toggle(true);__game.surv.page('Make')}"); sim(g,.1); ok=ev("""t=>{const b=[...document.querySelectorAll('.rec')].find(e=>e.querySelector('b').textContent.startsWith(t));const q=b?.querySelector('.do');q?.click();return !!q}""",id); ev("()=>{const s=__game.surv;if(s.open)s.toggle(false);if(s.plan.on){for(let i=0;i<16&&s.plan.spot().why;i++)__game.rider.yaw+=.4;s.plan.action().run()}}"); sim(g,.4); print('  craft',id,ok,T()); return ok
    for i in range(8): # nothing burns without two stones: the nearest ones (a stick or a crab beside one may come first)
        if (ev("__game.surv.items.stone") or 0)>1: break
        p=ev("()=>{const s=__game.surv,T=s.c.time(),m=s.c.me();return s.toss.pebbles.l.filter(p=>!(p.back>T)).map(p=>[p.x,p.z,Math.hypot(p.x-m.x,p.z-m.z)]).sort((a,b)=>a[2]-b[2])[0]}"); print('  a stone',round(p[2]),'m away'); go(p[0],p[1],.5,.1); ok_=any(w in (lab() or '') for w in ('stone','stick','crab')); E(None if ok_ else 'Pick up the stone',.6)
    go(498,140,0,0); craft('Campfire'); sim(g,2.4); f=ev("(()=>{const b=__game.surv.builds.find(b=>b.id=='fire');return [b.x,b.z]})()"); go(*f,1.4,.3); print(' ',lab())
    if E('Roast',.3): sim(g,8); print('  supper',g.inner_text('#dishName')); ev("()=>document.getElementById('dishKeep').click()"); sim(g,.3)
    for i in range(5):
        q=ev("(()=>{const s=__game.surv.forage.spots.find(p=>p.id=='fur'&&!(p.back>0));return [s.x,s.z]})()"); go(*q,.6,.2); E('fur',.6)
    go(503,148,0,0); craft('Sleeping bag'); bd=ev("(()=>{const b=__game.surv.builds.find(b=>b.id=='bed');return [b.x,b.z]})()"); go(*bd,.9,.3); print(' did',did()); sleep()
    # ---- chapter 2: one of the wild ones
    W=ev("()=>window.W_=__game.herd.find(h=>h.wild&&h.age>=3).id"); ev("()=>{__game.surv.rides.best.surf={t:40,n:1};__game.surv.tool='lasso'}")
    h=ev("(()=>{const h=__game.herd.find(h=>h.id==window.W_);h.wait=40;h.goal=null;h.graze=1;return [h.pos.x,h.pos.z]})()"); ev("()=>{__game.surv.tool='lasso'}"); go(h[0],h[1],-11.5,0); ev("()=>{__game.camSet(1.57)}"); sim(g,.3); print(' prompt',g.inner_text('#prompt'),did())
    for a in range(5):
        ev("()=>{const h=__game.herd.find(h=>h.id==window.W_),r=__game.rider,w=Math.atan2(h.pos.x-r.pos.x,h.pos.z-r.pos.z);r.yaw=w;__game.camSet(w);h.scare=0}"); K.press('KeyE'); sim(g,2.3)
        if ev("__game.combo?.type")=='rope': break
        h=ev("(()=>{const h=__game.herd.find(h=>h.id==window.W_);h.wait=40;h.goal=null;h.scare=0;return [h.pos.x,h.pos.z]})()"); go(h[0],h[1],-10,0)
    print(' combo',ev("__game.combo?.type"))
    for i in range(160):
        if not ev("!!__game.combo"): break
        (K.up if ev("__game.combo.bolt") else K.down)('KeyE'); sim(g,.15)
    K.up('KeyE'); sim(g,.3); print(' calmed, on the rope:',ev("__game.surv.leads.list.length"),T(),did()); shot(g,'x1')
    breakin(W)
    sim(g,.3); ev("([x,z])=>{__game.horse.pos.set(x+3,0,z)}",f); sim(g,1); print(' did',did()); K.press('KeyG'); sim(g,3.2); go(*bd,.9,.3); ev("()=>{__game.surv.eat('coconut');__game.surv.items.banana=5;__game.surv.eat('banana')}"); sim(g,.6); sleep()
    # ---- chapter 3
    ev("()=>{const s=__game.surv;s.flag('moved');Object.assign(s.items,{wood:30,boards:3,fur:9,flower:12,cloth:4,fronds:9,meat:3,clam:2});}"); go(530,152,0,0); ev("()=>{__game.rider.yaw=2.4}"); 
    for a in range(12):
        craft('Tent') 
        if ev("__game.surv.done.tent"): break
        ev("()=>{const r=__game.rider;r.yaw+=.8;r.pos.x-=1.5}"); sim(g,.1)
    q=ev("()=>__game.surv.care.at"); go(q[0],q[1],1,.3); ev("()=>{__game.rider.pos.y=__game.surv.care.stand.position.y}"); sim(g,.3); E('Take the old saddle',1.2); q=ev("()=>__game.surv.cast.potAt"); go(q[0],q[2],-.3,.9); E('Take the pot',.8); g.wait_for_timeout(500); ev("()=>{document.getElementById('card').hidden=true}"); print('  the pot',ev("()=>__game.surv.cast.has('pot')"))
    go(*f,1.4,.3); ev("()=>{__game.surv.items.wood+=2}"); 
    for a in range(3):
        l=lab(); print('  at fire',l)
        if l and 'Cook' in l: break
        K.press('KeyE'); sim(g,4.5 if l and 'Light' in l else .5)
    E('Cook',.3); ev("()=>{const L=()=>[...document.querySelectorAll('#cookList .it')];L()[0].click();L()[1].click();L()[2].click();document.getElementById('cookGo').click()}"); sim(g,5); print('  dish',g.inner_text('#dishName')); ev("()=>document.getElementById('dishKeep').click()"); sim(g,.3)
    ev("()=>{const h=__game.friend();h.pos.set(__game.rider.pos.x+1.5,0,__game.rider.pos.z)}"); sim(g,.2); craft('Flower garland'); ev("()=>{__game.surv.flags.cleared=1;__game.surv.c.shells().slice(0,6).forEach((q,i)=>__game.surv.c.takeShell(i));__game.weather.tod=.72;for(const b of __game.surv.builds)if(b.id==='fire')b.fuel=Math.max(b.fuel,200)}"); sim(g,1); go(*f,1.4,.3); sim(g,1); t=ev("(()=>{const b=__game.surv.builds.find(b=>b.id=='tent');return b?[b.x,b.z,b.yaw]:null})()"); print(' tent',t,did()); go(t[0],t[1],2.2,.4); sleep()
    # ---- chapter 4: a pen in one tap, goats on the rope
    ev("()=>{const s=__game.surv,F=s.farm;s.items.wood=40;s.items.shovel=1;s.items.carrot=4;for(let i=0;i<3;i++)F.P.push({x:417+i*2,z:100,y:s.c.surface(417+i*2,100).h,k:'carrot',g:.1,m:0,h:2,s:0});F.draw();const r=__game.rider;r.pos.set(443,0,77)}"); ev("()=>__game.surv.ranch.start('pen')"); 
    for a in range(12):
        if not ev("__game.surv.ranch.layout().why"): break
        ev("()=>{const r=__game.rider;r.yaw+=.6;r.pos.x-=1}"); 
    sim(g,.1); K.press('KeyE'); sim(g,2.2); pc=ev("(()=>{const p=__game.surv.ranch.pens[0];return p?[p.x,p.z]:null})()"); print(' pen',pc)
    ev("""([x,z])=>{const G=__game,A=G.animals.goats;A[0].pos.set(x,0,z);A[1].pos.set(x+1,0,z+1);const m=G.herd.find(h=>h.id==1),st=G.herd.find(h=>h.sex=='m'&&h.id!=1&&h.wild)||G.herd.find(h=>h.sex=='m'&&h.id!=1);st.wild=false;st.tame=true;st.name='Rusty';st.calmed=0;st.tack();G.scene.add(st.reins);m.pos.set(x-1,0,z);st.pos.set(x,0,z-1);m.fed=st.fed=.9;m.bond=900}""",pc); sim(g,2)
    for k in ('carrot','corn','flower'): ev("k=>{const s=__game.surv,F=s.farm;s.items[k]=(s.items[k]||0)+1;const p=F.P[3];p.k=null;F.sow(p,k)}",k); sim(g,1.2)
    print(' did',did().split(' ')[-6:]); go(*bd,.9,.3); sleep(); 
    if ev("!document.getElementById('naming').hidden"): print('  foal!',g.inner_text('#nmTitle')); g.click('#nmOk'); sim(g,.3)
    # ---- chapter 5: explore
    print(' goals on compass',ev("JSON.stringify(__game.surv.diary.goals().map(q=>q.name))")); craft('Torch'); tp=ev("[__game.surv.story.top.x,__game.surv.story.top.z]"); go(*tp,3,2); sim(g,1)
    for k in ('home','arch','bones'): q=ev("k=>[__game.sights.spots[k].x,__game.sights.spots[k].z]",k); go(*q,4,4); sim(g,1.6)
    ev("()=>{__game.surv.flag('fished');__game.surv.flag('harvest');__game.surv.food=.5;__game.surv.items.carrot=2;__game.surv.eat('carrot');__game.surv.done.boon_home=1}"); sim(g,.6); print(' did',did().split(' ')[-5:]); go(*bd,.9,.3); sleep(); 
    if ev("!document.getElementById('naming').hidden"): g.click('#nmOk'); sim(g,.3)
    # ---- chapter 6: the Old Man
    sim(g,2); shot(g,'x2'); go(12.5,8,0,0); sim(g,.6); print(' rim',lab()); 
    for a in range(3):
        l=lab(); K.press('KeyE'); sim(g,1.6); 
        if ev("!document.getElementById('page').hidden"): g.click('#pageOk'); sim(g,.2)
    for q in ev("__game.surv.lore.spots.filter(q=>!__game.surv.lore.read[q.id]).slice(0,4).map(q=>[q.x,q.z])"):
        go(*q,.5,.3); 
        for a in range(3):
            K.press('KeyE'); sim(g,.6)
            if ev("!document.getElementById('page').hidden"): g.click('#pageOk'); sim(g,.2); break
    ev("()=>{const s=__game.surv;s.rides.best.round={t:30,n:1};s.place('post',498,157,0);s.place('post',490,153,0)}"); sim(g,1); print(' did',[k for k in did().split(' ') if k.startswith('5:')],'left',left()); go(*bd,.9,.3); sleep(); print(' final chapters next: ch',ev("__game.surv.diary.ch"),left()); 
    ev("()=>{__game.surv.toggleDiary();document.getElementById('dtDay').click();document.getElementById('dPrev').click()}"); sim(g,.1); shot(g,'x3'); ev("()=>{document.getElementById('dNext').click();document.getElementById('dWrite').click()}"); g.wait_for_timeout(3000); print(' recap:',g.inner_text('#dText')[:500])
run(s,844,390,True)
