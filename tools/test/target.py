"""The straw target and the venom: how it looks from all sides, six arrows into it and out again, what they count, the steadier hand, packed and put up, saved with arrows in it; venom from a snake, dipped arrows chosen on purpose, a cow and a bull. out/target_*.jpg  (WHAT="look shoot save venom")"""
import os
from strips import *
BAD=[]; W=os.environ.get('WHAT','look shoot save venom').split()
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
SAY="()=>[...document.querySelectorAll('#think,#toast')].map(e=>e.textContent).filter(Boolean).join(' / ')"
def begin(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.R=G.rider;LU.pos.x+=60;Object.assign(S.items,{bow:1,arrows:9,grass:8,wood:4,axe:1});S.tool='bow';const w=G.wide(62,168);R.pos.set(w[0],0,w[1]);R.yaw=1;G.camSet(1)}"); go(g,1)
def aim_at(g,dx,dy):
    """turn the picture until its middle lies dx, dy metres beside the middle of the target, and shoot"""
    ev=g.evaluate; ev("()=>{G.input.lasso=true}"); go(g,.8)
    for k in range(12):
        ev("""([dx,dy])=>{const m=T_.boss,c=G.camera,p=m.localToWorld(new G.V(dx,dy,-.09)).sub(c.position),f=c.getWorldDirection(new G.V()),a=Math.atan2(p.x,p.z)-Math.atan2(f.x,f.z),l=p.length(),e=Math.asin(p.y/l)-Math.asin(f.y);G.input.lx-=Math.atan2(Math.sin(a),Math.cos(a))*.8;G.input.ly-=e*.8}""",[dx,dy]); go(g,.1)
    ev("()=>{G.input.lasso=false}"); go(g,1.2)
def fn(g):
    ev=g.evaluate; begin(g); ev("()=>{S.toggle(true);S.page('Make')}"); go(g,.2); g.wait_for_timeout(200)
    r=ev("()=>{const b=[...document.querySelectorAll('.rec')].find(e=>/^Straw target/.test(e.querySelector('b').textContent));b?.querySelector('.do')?.click();S.open&&S.toggle(false);if(S.plan.on){for(let i=0;i<16&&S.plan.spot().why;i++)R.yaw+=.4;S.plan.action().run()}window.T_=S.builds.find(b=>b.id==='target');return [!!T_,S.items.grass,S.items.wood]}"); ok('built',r==[True,0,2],r); print('  ',ev(SAY)); go(g,1)
    p=ev("()=>[T_.x,T_.G.position.y,T_.z,T_.yaw]")
    if 'look' in W:
        I=[]
        for a,rr_,u in ((math.pi+.35,1.7,1.5),(math.pi+.8,2.8,1.6),(-.6,2.9,1.7),(math.pi/2,2.7,1.2),(math.pi,1.1,1.25),(math.pi+.5,9,2.2)): b=p[3]+a; look(g,[p[0],p[1]+(1.1 if rr_<2 else .95),p[2]],[p[0]+math.sin(b)*rr_,p[1]+u,p[2]+math.cos(b)*rr_],40); I.append(grab(g))
        sheet('target_look',I,3,620); print('  points',ev("()=>[T_.boss.geometry.index.count/3,...T_.G.children.map(m=>(m.geometry.index?.count||m.geometry.attributes.position.count)/3|0)]"))
    ev("()=>{window.back=d=>{const y=T_.yaw+Math.PI;R.pos.set(T_.x+Math.sin(y)*d,0,T_.z+Math.cos(y)*d);R.yaw=T_.yaw;G.camSet(T_.yaw)};back(14)}"); go(g,1)
    if 'shoot' in W:
        ev("()=>{S.archery.sway=0;const l=S.c.wild.lizs[0],p=[T_.x+Math.sin(T_.yaw)*.4,T_.z+Math.cos(T_.yaw)*.4];window.LIZ=()=>l.p.set(p[0],G.land.height(...p),p[1]);LIZ()}")
        for i,(x,y) in enumerate(((0,0),(.13,0),(0,.25),(-.37,0),(0,-.5),(.03,.03))):
            ev('()=>LIZ()'); aim_at(g,x,y); print('  ',i,(x,y),ev("()=>[S.archery.at(T_).map(a=>a.ring),S.items.arrows,+S.archery.k.toFixed(3)]"),ev(SAY)); 
            if i==0: shot(g,'target_first')
        L=ev("()=>S.archery.at(T_).map(a=>a.ring)"); print('   where',ev("()=>S.archery.at(T_).map(a=>{const q=T_.boss.worldToLocal(a.m.position.clone().addScaledVector(a.d,.2));return [+q.x.toFixed(2),+q.y.toFixed(2)]})")); ok('the rings count, whatever sits behind it',L==[10,8,6,4,2,10],L)
        I=[]
        for a,rr_,u in ((math.pi,1.5,1.25),(math.pi+1.1,1.7,1.4)): b=p[3]+a; look(g,[p[0],p[1]+1.1,p[2]],[p[0]+math.sin(b)*rr_,p[1]+u,p[2]+math.cos(b)*rr_],40); I.append(grab(g))
        sheet('target_arrows',I,2,800)
        go(g,170,None,1/10); ok('they stay in it',ev("()=>S.archery.at(T_).length")==6); ev("()=>{S.c.wild.lizs[0].p.set(9999,0,9999);for(const w of S.c.wild.weeds)w.p.set(9999,0,9999);back(1.3)}"); go(g,.5); l=ev("()=>S.action()?.label"); n=ev("()=>S.items.arrows"); ok('not taken by walking up',n==3,n); ok('Take the arrows',l=='Take the arrows',l); ev("()=>S.action().run()"); go(g,1); g.wait_for_timeout(150); ok('out again',ev("()=>[S.archery.at(T_).length,S.items.arrows]")==[0,9],ev("()=>S.items.arrows")); print('  ',ev(SAY)); shot(g,'target_pull')
        k=ev("()=>S.archery.k"); ok('a steadier hand, a little',.02<k<.17,k); print('  ',ev("()=>S.about('bow').note"))
        ev("()=>{const t=S.diary.page.n;for(let i=0;i<60;i++){S.archery.struck({m:0},T_.boss,T_.boss.localToWorld(new G.V(0,0,-.09)))}}"); ev("()=>{back(14)}"); go(g,.2); ev("()=>{for(let i=0;i<60;i++)S.archery.struck({m:0},T_.boss,T_.boss.localToWorld(new G.V(0,0,-.09)))}"); ok('not more than so much on one day',ev("()=>S.archery.n")<=.1601,ev("()=>[S.archery.n,S.archery.k]"))
    if 'save' in W:
        ev("()=>{back(14)}"); go(g,.6); aim_at(g,.1,.1); a=ev("()=>{const a=S.archery.at(T_).at(-1);S.save();return [...a.m.position.toArray(),a.ring]}"); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=90000)
        ev("()=>{const G=window.G=__game,s=window.S=G.surv;document.getElementById('start')?.remove();G.begin();s.rest=null;s.busy=0;window.R=G.rider;window.T_=s.builds.find(b=>b.id==='target')}"); go(g,.5); b=ev("()=>{const a=S.archery.at(T_)[0];return a?[...a.m.position.toArray(),a.ring]:null}"); ok('saved with the arrow in it',b and max(abs(x-y) for x,y in zip(a,b))<.02,(a,b)); ok('and the hand',ev("()=>S.archery.k")>.01)
        ev("()=>{const n=S.items.arrows;window.n0=n;R.pos.set(T_.x-Math.sin(T_.yaw)*1.5,0,T_.z-Math.cos(T_.yaw)*1.5);S.camp.take([T_])}"); go(g,1); ok('packed, arrow back',ev("()=>[S.items.arrows-n0,S.builds.some(b=>b.id==='target'),S.camp.packed.length]")==[1,False,1],ev("()=>[S.items.arrows-n0,S.camp.packed]")); print('  ',ev(SAY))
        ev("()=>{R.pos.x+=6;S.toggle(true);S.page('Make')}"); go(g,.2); g.wait_for_timeout(200); r=ev("()=>{const b=[...document.querySelectorAll('.rec')].find(e=>/^Straw target/.test(e.querySelector('b').textContent));b?.querySelector('.do')?.click();S.open&&S.toggle(false);if(S.plan.on){for(let i=0;i<16&&S.plan.spot().why;i++)R.yaw+=.4;S.plan.action().run()}return S.builds.filter(b=>b.id==='target').length}"); ok('put up again',r==1,r)
    if 'venom' in W:
        ev("()=>{S.flags.venom=0;S.items.venom=0;const k=window.K_=G.surv.c.wild.snakes[0];S.items.axe=1;S.killSnake(k);R.pos.set(k.p.x+.9,0,k.p.z);S.busy=0}"); go(g,1.2); l=ev("()=>{const k=K_.p;for(let i=0;i<14&&S.action()?.label!=='Take the meat and the skin';i++){const a=i*.45,r=.5+i%3*.3;R.pos.set(k.x+Math.sin(a)*r,0,k.z+Math.cos(a)*r);R.yaw=a+Math.PI}return S.action()?.label}"); ok('the snake',l=='Take the meat and the skin',l); ev("()=>S.action().run()"); go(g,1); ok('venom',ev("()=>S.items.venom")==1); said=[]
        for i in range(36):
            g.wait_for_timeout(500); go(g,.5); q=ev(SAY); said+=[q] if q and q not in said[-1:] else []
            if any('teeth' in q for q in said): break
        print('  ',said); ok('she says what the teeth are for',any('teeth' in q for q in said)); shot(g,'target_snake')
        ev("()=>{S.items.arrows=5;S.tool='bow';S.toggle(true);S.page('Make')}"); go(g,.2); g.wait_for_timeout(200); shot(g,'target_make'); r=ev("()=>{const b=[...document.querySelectorAll('.rec')].find(e=>/^Venom arrows/.test(e.querySelector('b').textContent));b?.querySelector('.do')?.click();S.open&&S.toggle(false);return [S.items.varrows,S.items.arrows,S.items.venom||0,S.archery.on]}"); ok('three dipped, not yet on the string',r==[3,2,0,False],r); go(g,.3); print('  ',ev(SAY))
        ok('plain ones on the string',ev("()=>[S.archery.left,S.archery.on]")==[2,False]); ev("()=>{S.swap();const w=G.wide?.(200,86)||[R.pos.x,R.pos.z];for(let k=0;k<40&&S.action();k++)R.pos.set(w[0]+(k%8)*3,0,w[1]+(k>>3)*3)}"); go(g,.4); t=ev("()=>[document.getElementById('bAct').textContent.trim(),S.archery.on,S.tool]"); ok('and Venom once chosen',t==['Venom 3',True,'bow'],t); g.wait_for_timeout(200); shot(g,'target_venom')
        # a real one, through the air at a cow — pick a clear line so no calf or other ox stands along the 46m sightline
        ev("()=>{S.archery.sway=0;window.O_=S.plains.oxen.find(o=>!o.dead&&!o.kid&&!o.friend&&!o.hurt&&o.sex==='f');S.busy=0}")
        for i in range(3): # a cow does not stand still: one of three may go past her
            if ev('()=>O_.dead>0'): break
            if i: go(g,9,None,1/10)
            ev("""()=>{const o=O_;let best=o.yaw+1.5,clear=-1;for(let k=0;k<24;k++){const a=o.yaw+1.5+k*Math.PI/12,rx=o.pos.x+Math.sin(a)*13,rz=o.pos.z+Math.cos(a)*13,dx=-Math.sin(a),dz=-Math.cos(a);let m=99;for(const q of [...S.plains.oxen,...G.herd,...G.animals.goats]){if(q===o||q.dead)continue;const vx=q.pos.x-rx,vz=q.pos.z-rz,u=vx*dx+vz*dz;if(u>-1&&u<47)m=Math.min(m,Math.hypot(vx-dx*u,vz-dz*u))}if(m>clear){clear=m;best=a}}R.pos.set(o.pos.x+Math.sin(best)*13,0,o.pos.z+Math.cos(best)*13);R.yaw=best+Math.PI;G.camSet(best+Math.PI);S.busy=0}"""); go(g,.5)
            ev("()=>{const o=O_,a=Math.atan2(o.pos.x-R.pos.x,o.pos.z-R.pos.z);G.camSet(a);G.input.lasso=true}"); go(g,.8); ev("()=>{const o=O_,c=G.camera,p=o.pos.clone();p.y+=.53*o.root.scale.x;p.sub(c.position);const f=c.getWorldDirection(new G.V()),a=Math.atan2(p.x,p.z)-Math.atan2(f.x,f.z);G.input.lx-=Math.atan2(Math.sin(a),Math.cos(a));G.input.ly-=Math.asin(p.y/p.length())-Math.asin(f.y)}"); go(g,.1)
            if i==0: shot(g,'target_cow')
            ev("()=>{G.input.lasso=false}"); go(g,1); print('   cow',ev("()=>[O_.hurt,O_.dead>0,S.items.varrows||0,S.items.arrows,S.archery.on]"))
        ok('two that hit bring her down',ev("()=>O_.dead>0&&O_.hurt===5"),ev("()=>[O_.dead,O_.hurt]"))
        for sex,n in (('f',2),('m',2)):
            ev("x=>{const o=window.O_=S.plains.oxen.find(o=>!o.dead&&!o.kid&&!o.friend&&!o.hurt&&o.sex===x);window.h0=0;for(let i=1;i<9&&!o.dead;i++){const m=new S.nock.constructor(S.arrowGeo(true),S.arrowM);S.group.add(m);S.plains.hit(o,{m,venom:true});window.h0=i}}",sex); ok('falls: '+sex,ev("()=>[O_.dead>0,h0]")==[True,n],ev("()=>[O_.dead,h0]"))
        ev("()=>{const o=O_;R.pos.set(o.pos.x+1.6,0,o.pos.z);S.busy=0;S.items.arrows=0}"); go(g,1.6); ev("()=>{for(const q of S.c.wild.lizs)q.p.set(9999,0,9999)}"); l=ev("()=>{const o=O_;for(let k=0;k<12;k++){const a=k*.524,q=S.action();if(q?.label==='Gather meat')break;R.pos.set(o.pos.x+Math.sin(a)*1.3,0,o.pos.z+Math.cos(a)*1.3)}return S.action()?.label}"); ok('its meat',l=='Gather meat',l); ev("()=>S.action()?.run()"); go(g,.2); said=[]
        for i in range(10): g.wait_for_timeout(400); go(g,.5); q=ev(SAY); said+=[q] if q and q not in said[-1:] else []
        print('  ',said); ok('a word about the meat',any('stomach' in q for q in said)); ok('the arrows are plain again',ev("()=>S.items.arrows")==2)
    print('problems',BAD)
run(fn,844,390,True,None,1.5)
