"""Eva's boat: the last rib goes in and a frigate bird brings the blanket: its way, the fall, the thing on the ground; and saves in every state of the riddle. out/courier*.jpg  (WHAT="film saves near")"""
import os,json
from strips import *
BAD=[]; W=os.environ.get('WHAT','film near saves').split(); HERE_=os.path.dirname(os.path.abspath(__file__))
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
def ready_(g):
    ev=g.evaluate; ev("()=>{const G=window.G=__game,s=window.S=G.surv;document.getElementById('start')?.remove();G.begin();s.rest=null;s.busy=0;s.diary.ch=4;window.R=G.rider;window.B=s.c.sights.boat;window.M=s.boons.puz.mail;G.weather.pin('sun');G.weather.goto(+'"+os.environ.get('TOD','.42')+"');window.at=(x,z)=>{R.pos.set(x,G.land.height(x,z),z);R.vy=0;S.busy=0;S.hush?.()}}")
STRAY="""()=>{window.stray=(who,dx,dz)=>{const L=who=='cat'?S.cats.L:S.dogs.L,D=L.find(D=>!D.tame);if(!D)return 'no '+who;for(const o of [...S.cats.L,...S.dogs.L])if(!o.tame&&o!==D&&Math.hypot(o.pos.x-R.pos.x,o.pos.z-R.pos.z)<40)o.pos.x+=300;D.trust=0;D.chew=0;D.flee=0;D.b=null;const x=R.pos.x+dx,z=R.pos.z+dz;D.pos.set(x,S.c.surface(x,z).h,z);G.camSet(Math.atan2(dx,dz));const r=S.action()?.label;D.pos.x+=300;return r}}"""
def fn(g):
    ev=g.evaluate; ready_(g)
    if 'near' in W: # the bird alone, close by, in five poses
        ev("()=>{const D=M.spot();window.BP=new G.V(D.x,D.y+6,D.z);at(D.x+6,D.z)}"); go(g,.3); I=[]
        for a,u,ph,am,ro,r in ((1.35,.25,0,.03,0,3.0),(.5,-.75,0,.03,.25,2.8),(2.3,.9,1.57,.52,0,3.1),(2.3,.5,4.7,.52,0,3.1),(1.57,.15,0,.03,0,1.15),(.2,-.1,0,.03,0,1.6)):
            ev("([ph,am,ro])=>{M.F.begin();M.F.put(BP,0,-.04,ro,ph,am,0,0,.05,0);M.F.done()}",[ph,am,ro]); p=ev("()=>BP.toArray()"); p=[p[0],p[1],p[2]+(.24 if r<2 else 0)]; look(g,p,[p[0]+math.sin(a)*r,p[1]+u,p[2]+math.cos(a)*r],36); I.append(grab(g))
        sheet('courier_bird',I,3,620); ev("()=>{M.F.begin();M.F.done()}")
    if 'film' in W:
        ev("()=>{S.done.pz_rib=1;delete S.done.pz_boat;delete S.done.boon_boat;delete S.done.gift_boat;delete S.cloths[10];at(B.gap.x,B.gap.z);G.camSet(Math.atan2(B.x-R.pos.x,B.z-R.pos.z))}"); go(g,.4); ok('fit the rib',ev("()=>S.action()?.label")=='Fit the rib'); ev("()=>S.action().run()"); I=[]; J=[]; st=''; t=0; told=''
        while t<48:
            go(g,.1,None,1/30); t+=.1; s=ev("()=>M.st")
            if s!=st: print('   ',round(t,1),s,ev("()=>[Math.round(M.q||0),document.getElementById('think').textContent]")); st=s
            k=round(t*10)
            if s in('fly','fall') and k%13==0 and len(I)<20: g.evaluate('()=>__game.step(.001)'); I.append(grab(g))
            if s=='fly' and ev("()=>M.off-M.q<14") and k%4==0 or s=='fall' and k%5==0:
                if len(J)<20: q=ev("()=>{const D=M.D,k=3*82;return [M.st=='fly'?M.p.x:M.P[k],(M.st=='fly'?M.p.y-.4:M.P[k+1]+.2),M.st=='fly'?M.p.z:M.P[k+2],D.x,D.y,D.z]}"); look(g,q[:3],[q[3]+5.5,q[4]+2.2,q[5]+4],34); J.append(grab(g))
            if s=='lie': break
            g.wait_for_timeout(30); w=ev("()=>document.getElementById('think').textContent")
            if w!=told: told=w; print('      says',round(t,1),w)
        sheet('courier_sky',I,4,520); sheet('courier_fall',J,4,500); ok('it lies there',st=='lie',round(t,1)); q=ev("()=>[M.x,M.D.y,M.z]"); I=[]
        for a,r,u in ((.4,1.6,.9),(2.2,1.5,.5),(4,3.4,1.5)): look(g,[q[0],q[1]+.05,q[2]],[q[0]+math.sin(a)*r,q[1]+u,q[2]+math.cos(a)*r],40); I.append(grab(g))
        sheet('courier_down',I,3,620); go(g,6); ev("()=>at(M.x+.6,M.z+.5)"); go(g,.4); l=ev("()=>S.action()?.label"); ok('take it',l=='Take the blanket',l); shot(g,'courier_take'); ev("()=>S.action().run()"); go(g,1); g.wait_for_timeout(700); print('   ',ev("()=>[!!S.done.boon_boat,S.cloths[10],M.M.visible,document.getElementById('card').textContent.slice(0,90)]")); ok('both are hers',ev("()=>!!S.done.boon_boat&&!!S.done.gift_boat&&!!S.cloths[10]&&!M.M.visible")); g.wait_for_timeout(7800); print('   ',ev("()=>document.getElementById('card').textContent.slice(0,120)")); ok('nothing left to do',ev("()=>{S.busy=0;at(B.gap.x,B.gap.z);G.step(1/30);return !/rib|blanket/.test(S.action()?.label||'')}")); go(g,14); ok('the bird is gone',ev("()=>!M.F.mesh.visible"))
    if 'saves' in W: # a stray that could be fed must not stand in the way of the blanket
        ev("()=>{S.done.pz_rib=1;S.done.pz_boat=1;delete S.done.boon_boat;delete S.done.gift_boat;S.items.meat=3;S.items.fish=2;M.st='';S.boons.puz.mailT=undefined;at(B.gap.x,B.gap.z)}"); go(g,1)
        ev(STRAY); r=[]
        for off in (.3,.8,1.4): ev("o=>at(M.x+o,M.z)",off); go(g,.1); r+=[ev("([w,d])=>stray(w,d,0)",[w,d]) for w in ('cat','dog') for d in (2.5,6,-4)]
        ok('a stray beside it',set(r)=={'Take the blanket'},set(r))
    if 'saves' in W:
        for name,d in (('nothing done',{}),('has the timber',{'pz_rib':1}),('rib in, nothing yet',{'pz_rib':1,'pz_boat':1}),('chest had opened',{'pz_rib':1,'pz_boat':1,'boon_boat':1}),('all of it',{'pz_rib':1,'pz_boat':1,'boon_boat':1,'gift_boat':1})):
            ev("d=>{S.save=()=>{};const s=JSON.parse(localStorage.getItem('riding-island.save'));for(const k of ['pz_rib','pz_boat','boon_boat','gift_boat'])delete s.done[k];s.cloths=(s.cloths||[]).filter(k=>k!==10);Object.assign(s.done,d);if(d.gift_boat)s.cloths.push(10);localStorage.setItem('riding-island.save',JSON.stringify(s))}",d); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=90000); ready_(g); ev("()=>at(B.gap.x,B.gap.z)"); go(g,1)
            r=ev("()=>({st:M.st,lab:S.action()?.label,wood:B.wood.visible,rib:B.rib.visible,boon:!!S.done.boon_boat,cloth:!!S.cloths[10]})"); print('   ',name,r)
            if name=='rib in, nothing yet': ev("()=>at(M.x+.5,M.z+.4)"); go(g,.3); ok(name,ev("()=>S.action()?.label")=='Take the blanket'); q=ev("()=>[M.x,M.D.y,M.z]"); look(g,[q[0],q[1]+.05,q[2]],[q[0]+1.3,q[1]+.9,q[2]+1],40); sheet('courier_waits',[grab(g)],1,800)
            else: ok(name,{'nothing done':r['lab']=='Count the ribs','has the timber':r['lab']=='Fit the rib'}.get(name,r['boon'] and r['cloth'] and r['rib']))
    print('problems',BAD)
if __name__=='__main__': run(fn,844,390,storage={'riding-island.save':open(os.path.join(HERE_,'save_v4.json')).read()})
