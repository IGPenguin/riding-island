import random,sys,os
from play import *
SEED=int(sys.argv[1]) if len(sys.argv)>1 else 1; MIN=float(sys.argv[2]) if len(sys.argv)>2 else 14
def s(g):
    random.seed(SEED); ev=g.evaluate; tour(g,.42); ride(g); K=g.keyboard; ev("()=>{const s=__game.surv;__game.weather.auto=true;Object.assign(s.items,{lasso:1,axe:1,bow:1,rod:1,torch:1,coconut:9,stone:20,wood:60,boards:40,fur:20,fronds:20,flower:20,arrows:40,cloth:12,meat:6,banana:6,fish:3,crab:2,grass:9});s.diary.ch=4;s.diary.page.ch=4}")
    if os.environ.get('JOINTS'): import joints; joints.install(g)
    # shader compile problems show up as console errors, bad numbers here
    bad=lambda: ev("""()=>{const G=__game,o=[],f=(n,p)=>{if(![p.x,p.y,p.z].every(Number.isFinite))o.push(n+' not finite')};f('rider',G.rider.pos);for(const h of G.herd)f('horse '+h.id,h.pos);G.animals.goats.forEach((g,i)=>f('goat '+i,g.pos));f('cam',G.camera.position);const c=G.camera.position,h=G.surv.c.surface(c.x,c.z).h;if(c.y<h-.05)o.push('camera under ground '+(h-c.y).toFixed(2));const l=Math.hypot(G.rider.pos.x,G.rider.pos.z);if(l>640)o.push('rider far out '+l.toFixed(0));const s=G.surv;if(s.camp.packed.some(p=>![p.x,p.z,p.yaw,p.f].every(Number.isFinite)))o.push('packed not finite');if(s.builds.some(b=>![b.x,b.z,b.yaw].every(Number.isFinite)))o.push('build not finite');if(!(s.food>=0&&s.food<=1))o.push('food '+s.food);for(const k in s.items)if(s.items[k]<0)o.push(k+' '+s.items[k]);return o}""")
    keys=['KeyE','KeyE','KeyE','KeyE','KeyG','Space','KeyQ','KeyX','KeyT','KeyH','KeyJ','KeyI','KeyM','Escape','ShiftLeft','KeyR','KeyP','KeyP']; mv=['KeyW','KeyW','KeyW','KeyA','KeyD','KeyS']; T=0; seen={}; spots=[(-150,-10),(-138,-8),(262,60),(120,110),(12,9),(108,20),(178,-80),(-150,100),(62,150),(12,-150),(-138,-100),(12,-176),(250,92)]
    recipes=['Set up the whole','Set up the whole','Pack up this','Campfire','Tent','Hitching','Horse jump','Lamp','Sleeping','Arrows','Boards','Fences']
    while T<MIN*60:
        r=random.random()
        if r<.08: x,z=random.choice(spots); put(g,x+random.uniform(-6,6),z+random.uniform(-6,6),random.uniform(0,6),random.random()<.5)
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
        for b in bad(): seen[b.split(' ')[0]+' '+b.split(' ')[1]]=b
        if random.random()<.02: ev("()=>__game.surv.save()")
    print('played',round(T/60,1),'min; day',ev("__game.surv.diary.page.n"),'builds',ev("[__game.surv.builds.length,__game.surv.camp.packed.length,__game.surv.boons.count]"),'deeds',ev("Object.keys(__game.surv.deeds.got).join(' ')")); print('problems',list(seen.values())[:12]); os.environ.get('JOINTS') and joints.report(g); ev("()=>__game.render()"); shot(g,'mk%d'%SEED)
run(s,844,390,True)
