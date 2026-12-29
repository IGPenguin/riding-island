"""The shack, the needle, the rack and the bench: what is locked, what opens it, saved and packed. look: pictures only; up: phone upright. craft_*.jpg"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from strips import *
UP='up' in sys.argv; LOOK='look' in sys.argv; X='craft_up_' if UP else 'craft_'; bad=[]
def ok(n,v,more=''): print('  ok ' if v else '  NOT',n,more); v or bad.append(n)
def fn(g):
    ev=g.evaluate; setup(g,.40); ev("()=>{S.diary.page.n=6;window.W=[];const t=S.c.toast;S.c.toast=(a,b)=>{W.push(a);t(a,b)}}"); said=lambda: ev("()=>W.splice(0)")
    K=ev("()=>{const k=S.shack;return k.G?[k.x,k.y,k.z,k.yaw]:null}"); print('shack',K); ok('it stands',bool(K)); x,y,z,w=K
    at=lambda a,b,h: (x+math.cos(w)*a+math.sin(w)*b,y+h,z-math.sin(w)*a+math.cos(w)*b)
    T(g,f"R.pos.set({at(0,3.4,0)[0]},0,{at(0,3.4,0)[2]});R.yaw={w}+Math.PI;G.camSet(R.yaw)"); go(g,1.2)
    if LOOK:
        for n,(p,t,f) in {'front':((2.6,6.2,2.0),(.3,0,1.1),40),'far':((-5,17,3.2),(0,0,1.2),40),'inside':((-.1,2.2,1.75),(.3,-.9,.9),46),'table':((.55,.35,1.35),(.6,-.9,.80),36),'back':((-4.6,-4.6,2.3),(0,0,1.1),42),'side':((5.8,-1.2,1.7),(0,0,1.1),42),'shelf':((-.2,.5,1.6),(-1.6,-.5,1.36),40)}.items():
            if n in('inside','table','shelf'): T(g,f"R.pos.set({at(4,6,0)[0]},0,{at(4,6,0)[2]})"); go(g,.1)
            close(g,X+'shack_'+n,at(*t),at(*p),f)
        ev("()=>{const p=[R.pos.x+3,R.pos.z+3];S.place('rack',p[0],p[1],.4,0);S.place('bench',p[0]+3,p[1]-.5,.2,0);window.RB=[p[0],S.builds.at(-1).G.position.y,p[1]]}"); go(g,.2); q=ev("()=>RB")
        T(g,'R.pos.set(RB[0]-1.1,0,RB[2]+.1);R.yaw=.8'); go(g,.3); close(g,X+'rack',(q[0]-.3,q[1]+.8,q[2]),(q[0]-.3+math.sin(.75)*3.4,q[1]+1.4,q[2]+math.cos(.75)*3.4),40); close(g,X+'bench',(q[0]+3,q[1]+.7,q[2]-.5),(q[0]+3+math.sin(.6)*2.6,q[1]+1.7,q[2]-.5+math.cos(.6)*2.6),36); print('problems',bad); return
    ok('the map learns of it',ev("()=>!!S.seen.s_shack"),said()); ev("()=>document.body.classList.remove('photo')"); go(g,.3); shot(g,X+'found')
    J="k=>{const r=S.craft_.lack({id:k});return r&&r.no}"; ev("()=>{S.items={cloth:9,hide:9,hair:20,wood:12,boards:12,stone:9,gold:9,fur:9,clam:9,feathers:3};S.ward.all=false}")
    v=[ev(J,k) for k in ('blouse','boots','buckler','bandana','mend','bridle','tent','warclub','bow')]; ok('locked and not locked',v==['Needs a sewing needle','Needs a tanning rack','Needs a workbench']+[None]*6,v)
    ev("()=>{S.toggle(true);S.page('Make');S.mk='Wear';S.sig='';S.ui(true)}"); shot(g,X+'wear'); ev("()=>{S.craft({id:'blouse',need:{cloth:2}});S.toggle(false)}"); ok('she says what is missing',ev("()=>S.items.cloth")==9,said())
    for n,l in (('table','Take the needle'),('shelf','Take the cloth')):
        T(g,f"const q=S.shack.{n};R.pos.set(q[0]+Math.sin({w})*.95,0,q[1]+Math.cos({w})*.95);R.yaw={w}+Math.PI;S.busy=0;R.speed=0"); go(g,.3); a=ev("()=>S.action()?.label"); shot(g,X+n); ok(l,a==l,a); ev("()=>S.action().run()"); go(g,1.6)
    v=ev("()=>[S.items.needle,S.items.cloth,S.shack.pin.children[0].visible,S.shack.bolts.children[0].visible]"); ok('taken',v==[1,14,False,False],[v,said()])
    ok('the needle opens sewn things',ev(J,'blouse') is None and ev(J,'boots') is not None)
    T(g,f"const q=[{at(0,16,0)[0]},{at(0,16,0)[2]}];R.pos.set(q[0],0,q[1]);S.busy=0"); go(g,.4); said()
    for k,n in (('rack','boots'),('bench','buckler')):
        ev("k=>{S.busy=0;R.pos.x+=k==='bench'?4:0;S.craft(S.R_?.[k]||{id:k,build:1,need:k==='rack'?{wood:3,hair:4}:{boards:4,stone:2}});if(S.plan.on){for(let i=0;i<16&&S.plan.spot().why;i++)R.yaw+=.4;S.plan.action().run()}}",k); go(g,.6); ok(k+' stands',ev("k=>S.builds.some(b=>b.id===k)",k),said()); ok(k+' opens '+n,ev(J,n) is None); T(g,f"const b=S.builds.find(b=>b.id==='{k}');R.pos.set(b.x+Math.sin(b.yaw)*1.2,0,b.z+Math.cos(b.yaw)*1.2);R.yaw=b.yaw+Math.PI;S.busy=0;R.speed=0"); go(g,.4); print('   ',ev("()=>S.action()?.label")); ev("()=>{S.action()?.run()}"); go(g,.1); shot(g,X+k+'_page'); ok(k+' opens the page',ev("()=>S.open")); ev("()=>S.toggle(false)")
    ev("()=>{R.pos.x+=40}"); go(g,.2); ok('from afar it says where',ev(J,'boots')=='At the tanning rack',ev(J,'boots'))
    ev("()=>{S.camp.take(S.builds.filter(b=>b.id==='rack'))}"); go(g,1); ok('packed',ev("()=>S.camp.packed.map(p=>p.id)")==['rack']); d=ev("()=>{S.save();const k=Object.keys(localStorage).find(k=>/save$/.test(k));const d=JSON.parse(localStorage.getItem(k));return [d.done.got_needle,d.items.needle,d.flags.shack]}"); ok('saved',d==[1,1,1],d)
    # thoughts and the Me page
    v=ev("()=>{const M=G.think.mutter,c=k=>{M.said.clear();M.last=-1e9;let n=0;for(let i=0;i<60;i++){M.last=-1e9;M.said.clear();if(!M.keep('Good shot',2000,k))n++}return n};return [c(0),c(1),c(2),M.keep('A snake',4000,0)]}"); ok('talk: rarely, now and then, often',v[0]==0 and 15<v[1]<55 and v[2]==60 and not v[3],v)
    T(g,"for(const l of ['bare'])S.ward.looks.add(l);S.busy=0;R.pos.x+=10"); go(g,1.2); ev("()=>{S.ward.open('head');S.ward.at='head';S.ward.draw()}"); go(g,.6); shot(g,X+'me'); ev("()=>document.querySelector('#me .mind').click()"); shot(g,X+'mind'); ev("()=>document.querySelectorAll('#me .row')[0].click()"); ok('set to rarely',ev("()=>S.opts.talk===0&&G.think.level()===0")); ev("()=>{S.opts.talk=1;S.saveOpts()}"); print('problems',bad)
run(fn,*((390,664) if UP else (725,331)),True,scale=2)
