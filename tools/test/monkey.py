import random,sys,os
from play import *
SEED=int(sys.argv[1]) if len(sys.argv)>1 else 1; MIN=float(sys.argv[2]) if len(sys.argv)>2 else 14
def s(g):
    random.seed(SEED); ev=g.evaluate; tour(g,.42); ride(g); K=g.keyboard; ev("()=>{const s=__game.surv;__game.weather.auto=true;Object.assign(s.items,{lasso:1,axe:1,bow:1,rod:1,torch:1,coconut:9,stone:20,wood:60,boards:40,fur:20,fronds:20,flower:20,arrows:40,cloth:12,meat:6,banana:6,fish:3,crab:2,grass:9});s.diary.ch=4;s.diary.page.ch=4}")
    if os.environ.get('JOINTS'): import joints; joints.install(g)
    if os.environ.get('STABLE'): # a stable with horses in it, and she is there most of the time
        print('stable',ev("""()=>{const G=__game,S=G.surv,R=G.rider,Z=S.stable;Object.assign(S.items,{shovel:1,bucket:1,brush:1});let n=0;for(let i=0;i<9000;i++){const a=(i*2.39996)%6.283,r=60+((i*7.13)%230);R.pos.set(Math.cos(a)*r,0,Math.sin(a)*r);R.yaw=(i%8)*.785;const {b,why}=Z.plan();if(!why){const q=Z.add(b);for(let k=0;k<4;k++)Z.raise(q,k,true);G.herd.slice(0,5).forEach((h,i)=>{h.tame=true;h.wild=false;h.bond=50;h.name=h.name||'H'+h.id;h.age=Math.max(3,h.age);if(!h.tk){h.tack({});G.scene.add(h.reins)}const p=Z.at(q,-6+4*i,9);h.pos.set(p.x,0,p.z);if(i<3){q.st[i].h=h.id;q.st[i].dung=i}});G.weather.auto=true;window.ZB=q;return [q.x,q.z]}}}"""))
    if os.environ.get('RING'): # a round pen, a tame horse, a wild one and a foal taking turns in it
        print('ring',ev("""()=>{const G=__game,S=G.surv,R=G.rider,Z=S.ring;for(let i=0;i<9000;i++){const a=(i*2.39996)%6.283,r=110+((i*7.13)%180);R.pos.set(Math.cos(a)*r,0,Math.sin(a)*r);R.yaw=(i%8)*.785;const L=Z.layout();if(!L.why){const b=Z.add(L.b);S.clearTrees();const [t,w,f]=G.herd;t.tame=true;t.wild=false;t.name='Tam';t.bond=30;f.tame=true;f.wild=false;f.name='Fo';f.dam=t.id;f.age=1;f.grow(1);for(const h of[t,f])if(!h.tk){h.tack({});G.scene.add(h.reins)}w.wild=true;w.tame=false;window.RB=b;window.RH=[t,w,f];return [b.x,b.z]}}}"""))
    if os.environ.get('DOGS'): # two of her own, hens and goats loose, and a pack every night
        ev("""()=>{const G=__game,S=G.surv,Z=S.dogs,m=G.rider.pos;for(const [x,n] of [['m','Rufus'],['f','Juno']])Z.add({sex:x,g:Z.genes(),x:m.x+2,z:m.z+2,name:n,tame:1,trust:3,fed:1});for(let i=0;i<4;i++)S.hens.make(i%3,m.x+6+i,m.z+5,{home:{x:m.x+7,z:m.z+5},tame:1,name:'H'+i});S.ranch.goats().slice(0,3).forEach((g,i)=>{g.friend=true;g.pos.set(m.x-6,0,m.z+i);g.home.set(m.x-6,0,m.z)});S.diary.page.n=4;S.items.meat=30}""")
    if os.environ.get('HORSE'): # poles, barrels and salt lie about, and horses with everything the matter
        ev("""()=>{const G=__game,S=G.surv;Object.assign(S.items,{bucket:1,brush:1,pick:1,salve:9,salt:6,saddle:2});S.diary.page.n=6;S.bucket.level=1;G.herd.slice(0,4).forEach((h,i)=>{h.tame=true;h.wild=false;h.name=h.name||'H'+h.id;h.bond=[12,40,90,160][i];h.gr={f:0,s:i?2:0,t:0,h:.2};if(!h.tk){h.tack({});G.scene.add(h.reins)}})}""")
    # shader compile problems show up as console errors, bad numbers here
    bad=lambda: ev("""()=>{const G=__game,o=[],f=(n,p)=>{if(![p.x,p.y,p.z].every(Number.isFinite))o.push(n+' not finite')};f('rider',G.rider.pos);for(const h of G.herd)f('horse '+h.id,h.pos);G.animals.goats.forEach((g,i)=>f('goat '+i,g.pos));f('cam',G.camera.position);const c=G.camera.position,h=G.surv.c.surface(c.x,c.z).h;if(c.y<h-.05)o.push('camera under ground '+(h-c.y).toFixed(2));const l=Math.hypot(G.rider.pos.x,G.rider.pos.z);if(l>640)o.push('rider far out '+l.toFixed(0));const s=G.surv;if(s.camp.packed.some(p=>![p.x,p.z,p.yaw,p.f].every(Number.isFinite)))o.push('packed not finite');if(s.builds.some(b=>![b.x,b.z,b.yaw].every(Number.isFinite)))o.push('build not finite');if(!(s.food>=0&&s.food<=1))o.push('food '+s.food);for(const k in s.items)if(s.items[k]<0)o.push(k+' '+s.items[k]);return o}""")
    keys=['KeyE','KeyE','KeyE','KeyE','KeyG','Space','KeyQ','KeyX','KeyT','KeyH','KeyJ','KeyI','KeyM','Escape','ShiftLeft','KeyR','KeyP','KeyP']; mv=['KeyW','KeyW','KeyW','KeyA','KeyD','KeyS']; T=0; seen={}; spots=[(-248,-31),(-236,-29),(372,93),(195,178),(12,9),(204,23),(274,-123),(-231,154),(100,241),(19,-247),(-226,-169),(19,-273),(360,125)]
    ev("()=>{for(const i of ['gHome','oBench','codeLoad'])document.getElementById(i).disabled=true}") # these leave the page, and are meant to
    recipes=['Set up the whole','Set up the whole','Pack up this','Campfire','Tent','Hitching','Horse jump','Lamp','Sleeping','Arrows','Boards','Fences']
    while T<MIN*60:
        r=random.random()
        if os.environ.get('STABLE') and r<.30: x,z,y=ev("([a,b])=>{const p=__game.surv.stable.at(ZB,a,b);return [p.x,p.z,ZB.yaw]}",[random.uniform(-5,5),random.uniform(1.8,5)]); put(g,x,z,y+3.14+random.uniform(-.5,.5),False)
        elif os.environ.get('RING') and r<.22:
            if not ev("()=>!!__game.surv.ring.on"): x,z=ev("()=>[RB.x,RB.z]"); put(g,x+random.uniform(-3,3),z+random.uniform(-3,3),random.uniform(0,6),False); ev("i=>{const G=__game,S=G.surv;RH.forEach((h,k)=>{if(h.ridden||h.lead)return;if(h.act)S.nature.end(h);const a=k===i?4:22;h.pos.set(RB.x+a,G.land.height(RB.x+a,RB.z),RB.z);h.calmed=k===i&&h.wild?60:0});RH[2].ls&&(RH[2].ls.d=-1);S.ring.start(RH[i],RB)}",random.randrange(3))
            elif random.random()<.6: ev("()=>{const o=__game.surv.ring.on;o.half=1;o.q=Math.min(1,o.q+.4);o.e=.6}")
        elif r<.08: x,z=random.choice(spots); put(g,x+random.uniform(-6,6),z+random.uniform(-6,6),random.uniform(0,6),random.random()<.5)
        if r<.03: ev("t=>{__game.weather.tod=t}",random.random())
        m=random.choice(mv); K.down(m); 
        if random.random()<.4: K.down('ShiftLeft')
        for _ in range(random.randint(1,5)):
            k=random.choice(keys); d=random.choice((.04,.04,.3,.9)); K.down(k); sim(g,d,1/20); K.up(k); sim(g,random.choice((.05,.2,.6,1.2)),1/20); T+=d+.5
        K.up(m); K.up('ShiftLeft'); ev("([a,b])=>{__game.input.lx+=a;__game.input.ly+=b}",[random.uniform(-1.5,1.5),random.uniform(-.4,.4)])
        if random.random()<.12: ev("""t=>{const s=__game.surv;if(s.panel||s.busy>5)return;if(!s.open)s.toggle(true);s.page('Make');const b=[...document.querySelectorAll('.rec')].find(e=>e.querySelector('b').textContent.startsWith(t));b?.querySelector('.do')?.click();if(s.open)s.toggle(false)}""",random.choice(recipes))
        if random.random()<.25: # get out of whatever is open
            ev("()=>{const s=__game.surv,q=i=>{const e=document.getElementById(i);return e&&!e.hidden};if(q('naming'))document.getElementById('nmOk').click();else if(q('page'))document.getElementById('pageOk').click();else if(q('choice'))document.getElementById('chWait').click();else if(q('photo'))document.getElementById('pX').click();else if(s.panel)s.closePanel();if(s.open)s.toggle(false);if(s.ranch.mode)s.ranch.stop?.()}"); g.wait_for_timeout(30)
        if random.random()<.06: ev("()=>__game.render()")
        if os.environ.get('STABLE'):
            for q in ev("()=>{const Z=__game.surv.stable,o=[],t=__game.surv.c.time();for(const h of __game.herd){const A=h.act,b=Z.L.find(b=>Z.inside(b,h.pos,-.3)),k=A?.k==='stall'?A.p+(A.m||''):A?A.k:'none';if(h.lk!==k||!(b||A?.k==='stall')||h.ridden||h.lead){h.lk=k;h.lt=t}else if(t-h.lt>75&&k!=='4front'&&k!=='4bed')o.push('stuck '+k+' '+h.name+' '+Z.to(ZB,h.pos).map(e=>e.toFixed(1)))}return o}"): seen[q]=q
        if os.environ.get('RING'):
            for q in ev("()=>{const S=__game.surv,o=S.ring.on,t=S.c.time(),L=[];RH.forEach(h=>{if(h.act?.k==='ring'&&(!o||o.H!==h)&&h.act.p!=='out')L.push('ring act left over '+h.name);if(!h.act&&(h.motion.life.longW||h.motion.life.lickW))L.push('sign left over '+h.name)});if(!o&&document.body.classList.contains('lunge'))L.push('lunge class');const k=o?o.m+o.p+(o.i||0)+o.q.toFixed(1)+o.H.id:'';if(k!==RB.k){RB.k=k;RB.t=t}else if(o&&o.m!=='work'&&o.m!=='rope'&&t-RB.t>40)L.push('ring stuck '+k);window.JN=(window.JN||0);return L}"): seen[q]=q
        if os.environ.get('HORSE'):
            for q in ev("""r=>{const G=__game,S=G.surv,L=[],R=G.rider,h=G.herd.find(h=>h.ridden)||G.herd.filter(h=>h.tame).sort((a,b)=>a.pos.distanceTo(R.pos)-b.pos.distanceTo(R.pos))[0],t=S.c.time();if(!h)return L;const on=G.mode==='walk'&&!S.panel&&!S.open&&!S.rest&&!S.ring.on&&!(S.busy>0)&&!S.body.g&&!S.care.g;
              if(on&&h.pos.distanceTo(R.pos)>6&&r[0]<.5&&!h.act?.b)h.pos.set(R.pos.x+2,G.land.height(R.pos.x+2,R.pos.z),R.pos.z);
              if(on&&r[1]<.10)S.body.start(h);else if(on&&r[1]<.16){h.bo.d=.9;S.bucket.level=1;S.body.water(h)}else if(on&&r[1]<.22)S.leads.take(h,true);else if(on&&r[1]<.26)S.c.solids.length&&S.place(['poles','barrel','salt','tent'][r[2]*4|0],R.pos.x+4,R.pos.z+3,r[3]*6,99);else if(on&&r[1]<.30){h.huff=1}else if(on&&r[1]<.34)S.care.open(h);
              if(G.mode==='ride'){if(r[1]<.05)S.body.stone(h);if(r[1]>.95){h.sour=.99;h.warn=3;S.body.cross(h,.2)}if(r[1]>.6&&r[1]<.75)G.input.legB=true;else G.input.legB=false}
              if(S.body.g){G.input.lx=.2;if(S.body.g!==window.HG){window.HG=S.body.g;window.HT=t}else if(t-HT>90)L.push('hooves stuck '+S.body.g.p+S.body.g.n)}
              for(const q of G.herd){for(const k of['sl','bk','hi','stf','sour','huff','eye'])if(q[k]!==undefined&&!Number.isFinite(q[k]))L.push('horse '+k+' '+q[k]);if(q.bo&&!Object.values(q.bo).every(v=>v===undefined||Number.isFinite(v)))L.push('horse body '+JSON.stringify(q.bo));if(q.balk&&!q.lead)L.push('balk left over '+q.name);if(q.hup&&!S.body.g)L.push('hoof left up '+q.name)}
              if(!S.body.g&&!S.care.g&&document.body.classList.contains('grooming'))L.push('grooming left over');return L}""",[random.random() for _ in range(4)]): seen[q]=q
        if os.environ.get('DOGS'):
            if random.random()<.05: ev("()=>{const Z=__game.surv.dogs;__game.weather.tod=.9;Z.done=0;if(!Z.raid)Z.begin(__game.rider.pos)}")
            if random.random()<.02: ev("()=>{const Z=__game.surv.dogs;Z.night();Z.morning();while(Z.wild.length<2)Z.pack(1)}")
            for q in ev("()=>__game.surv.dogs.L.filter(D=>![D.pos.x,D.pos.y,D.pos.z,D.yaw,D.v].every(Number.isFinite)||D.root.visible&&![...D.B.head.quaternion,...D.B.l00.quaternion].every(Number.isFinite)).map(D=>'dog '+D.id+' '+D.st)"): seen[q]=q
        for b in bad(): seen[b.split(' ')[0]+' '+b.split(' ')[1]]=b
        if random.random()<.02: ev("()=>__game.surv.save()")
    print('played',round(T/60,1),'min; day',ev("__game.surv.diary.page.n"),'builds',ev("[__game.surv.builds.length,__game.surv.camp.packed.length,__game.surv.boons.count]"),'deeds',ev("Object.keys(__game.surv.deeds.got).join(' ')")); os.environ.get('RING') and print('ring',ev("()=>[RH.map(h=>[h.name,h.wild,h.ls,h.bond|0]),__game.surv.ring.data()]")); print('problems',list(seen.values())[:12]); os.environ.get('JOINTS') and joints.report(g); ev("()=>__game.render()"); shot(g,'mk%d'%SEED)
run(s,844,390,True)
