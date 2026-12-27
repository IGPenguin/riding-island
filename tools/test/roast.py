"""Fish, meat, crab, corn and a banana on a stick: the film of it, that the pot is not needed, that getting up early gives the raw thing back; and the pot in the old house. out/roast*.jpg  (WHAT="film rest pot")"""
import os
from strips import *
BAD=[]; W=os.environ.get('WHAT','film rest pot').split()
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
SAY="()=>document.getElementById('think').firstElementChild.textContent+' / '+document.getElementById('toast').textContent"
def fire(g):
    ev=g.evaluate; ev("()=>{delete S.done.got_pot;S.cast.look();S.meals.length=0;for(const k of ['fish','meat','crab','corn','banana','coconut','clam'])S.items[k]=0;if(!window.F_){const p=C_.at(.4,13);R.pos.set(p[0],0,p[1]);S.place('fire',p[0]+3,p[1],0,900);window.F_=S.builds.at(-1)}S.busy=0;S.open=false;S.items.wood=0}")
    ev("()=>{F_.fuel=900;R.pos.set(F_.x-1.6,G.land.height(F_.x-1.6,F_.z+.5),F_.z+.5);R.yaw=1.6;R.speed=0}"); go(g,.4)
def view(g,a,r,u,f=36): p=ev_(g); look(g,[p[0],p[1]+.72,p[2]],[p[0]+math.sin(p[3]+a)*r,p[1]+u,p[2]+math.cos(p[3]+a)*r],f)
def ev_(g): return g.evaluate("()=>[(R.pos.x+F_.x)/2,F_.G.position.y,(R.pos.z+F_.z)/2,R.yaw]")
def fn(g):
    ev=g.evaluate; setup(g,float(os.environ.get('TOD','.42'))); ev("()=>{window.C_=S.c.sights.cave;document.body.classList.remove('photo')}")
    if 'film' in W:
        CL=[]
        for k in os.environ.get('ONLY','fish meat crab corn banana').split():
            fire(g); ev("k=>{S.items[k]=2}",k); go(g,.2); l=ev("()=>S.action()?.label"); ok('button for '+k,l==f'Roast the {k}',l); ev("()=>S.action().run()"); I=[]
            for i in range(12):
                if i in(5,10): p=ev("()=>{const p=S.roast.on.m.getWorldPosition(new G.V());return [p.x,p.y,p.z,R.yaw]}"); look(g,p[:3],[p[0]+math.sin(p[3]+1.2)*.8,p[1]+.25,p[2]+math.cos(p[3]+1.2)*.8],34); CL.append(grab(g))
                go(g,.12 if i<4 else .72); a,r=((1.45,2.7) if i<8 else (.55,2.6)); view(g,a,r,1.25); I.append(grab(g))
            sheet('roast_'+k,I,4,560);  go(g,2); ok('a dish',ev("()=>S.meals.length")==1 and ev("k=>S.items[k]",k)==1,ev("()=>JSON.stringify(S.meals[0])")); shot(g,'roast_dish'); ev("()=>document.getElementById('dishEat').click()"); go(g,.5); ok('eaten',ev("()=>S.meals.length")==0)
        sheet('roast_close',CL,2,620)
    if 'rest' in W:
        fire(g); ev("()=>{S.items.fish=1}"); go(g,.2); ev("()=>S.action().run()"); go(g,2.5); ev("()=>{G.input.tap.jump=1}"); go(g,.4); ok('gets up early, fish is back',ev("()=>!S.roast.on&&S.items.fish===1&&!S.roast.G.visible&&S.meals.length===0")); go(g,1); ok('free again',ev("()=>S.busy<=0"))
        fire(g); ev("()=>{S.items.coconut=2}"); go(g,.2); print('   only a coconut:',ev("()=>S.action()?.label")); ev("()=>{S.seen.home=0;S.action()?.run()}"); g.wait_for_timeout(200); print('  ',ev(SAY)); ev("()=>{S.seen.home=1;S.busy=0;S.cast.noPot()}"); g.wait_for_timeout(200); print('  ',ev(SAY))
    if 'pot' in W:
        fire(g); ev("()=>{S.done.oldsaddle=1}"); p=ev("()=>S.cast.potAt"); ev("p=>{const H=S.c.sights.homeG,w=H.localToWorld(new G.V(-.3,0,-.7));R.pos.set(w.x,p[1],w.z);R.yaw=Math.atan2(p[0]-w.x,p[2]-w.z);G.camSet(R.yaw)}",p); go(g,1.2); l=ev("()=>S.action()?.label"); ok('pot in the old house',l=='Take the pot',l); print('  ',ev(SAY)); q=ev("()=>{const H=S.c.sights.homeG,w=H.localToWorld(new G.V(.1,1.7,1.0));return [w.x,w.y,w.z]}"); look(g,[p[0],p[1]+.25,p[2]],q,46); I=[grab(g)]; q=ev("()=>{const H=S.c.sights.homeG,w=H.localToWorld(new G.V(-.05,1.65,3.4));return [w.x,w.y,w.z]}"); look(g,[p[0],p[1]+.4,p[2]],q,50); I.append(grab(g)); sheet('roast_pot',I,1,900)
        ev("()=>S.action().run()"); go(g,1); ok('hers',ev("()=>S.cast.has('pot')&&!S.cast.pot.visible")); ev("()=>{document.getElementById('card').hidden=true;S.busy=0}"); ev("()=>{F_.spit&&0;R.pos.set(F_.x-1.5,G.land.height(F_.x-1.5,F_.z),F_.z);S.items.fish=1}"); go(g,.4); ok('and now it says Cook',ev("()=>S.action()?.label")=='Cook'); ok('tripod stands',ev("()=>F_.spit.visible")); ev("()=>S.action().run()"); g.wait_for_timeout(200); shot(g,'roast_choice'); ok('and the stick is still there',ev("()=>!document.getElementById('cookStick').hidden&&document.getElementById('cookStick').textContent")=='The fish, on a stick'); ev("()=>document.getElementById('cookStick').click()"); go(g,3); I=[]
        for a in (1.45,.6): view(g,a,2.9,1.2); I.append(grab(g))
        sheet('roast_beside',I,2,700); go(g,4.5); ok('also done',ev("()=>S.meals.length")==1); ev("()=>document.getElementById('dishEat').click()")
        ev("()=>{S.items.bow=0;S.items.wood=2;S.items.hair=3;S.items.axe=1;S.items.arrows=0;S.toggle(true);S.page?.('Make')}"); go(g,.2); g.wait_for_timeout(200); ok('a bow can be made',ev("()=>{const b=[...document.querySelectorAll('.rec')].find(e=>/^Bow/.test(e.querySelector('b').textContent));b?.querySelector('.do')?.click();S.open&&S.toggle(false);return [S.items.bow,S.tool,S.items.wood,S.items.hair]}")==[1,'bow',1,0]); g.wait_for_timeout(200); print('  ',ev(SAY))
    print('problems',BAD)
if __name__=='__main__': run(fn,844,390)
