"""Campfires: ten minutes on their own, longer with wood, a minute in the rain, not under a roof, and cold after a night."""
from strips import *
def fn(g):
    setup(g); ev=g.evaluate; J=lambda js: T(g,js); J("S.save=()=>{};S.opts.talk=2;const w=G.wide(200,86);window.P0=[w[0],w[1]];S.items.wood=5;S.items.stone=5;R.pos.set(w[0],0,w[1]-2.2);R.yaw=0;LU.pos.set(w[0]+30,0,w[1])"); go(g,.3)
    fire=lambda: J("window.F=S.place('fire',P0[0],P0[1],0,600);S.hearth.ring(F,0)"); out="()=>!(F.fuel>0)"; said=lambda: ev("()=>document.getElementById('think').textContent")
    def until(most,step=.2):
        t=0
        while t<most and not ev(out): ev("([n,d])=>{for(let i=0;i<n;i++)S.hearth.burn(F,d,3)}",[25,step]); t+=25*step
        return t
    fire(); t=until(900); ok('ten minutes without anybody',560<t<640,t); J("F.fuel=20"); go(g,.2); ok('one log is some minutes more',abs(ev("()=>{const a=F.fuel;S.hearth.feed(F);return F.fuel-a}")-240)<.01)
    J("F.fuel=600;F.wet=0;G.weather.rain=G.weather.fall=1;__game.think.on=false;__game.think.q.length=0"); t=until(300); ok('rain gets it, but not at once',30<t<90,t); go(g,.3); ok('and she sees it','rain' in said(),said()); shot(g,'fire_rain'); ok('no new one in the rain',ev("()=>/rain/.test(S.hearth.no(F.x,F.z))"))
    J("S.camp.remove(F);S.items.stone=9;S.flags.flint=1;G.weather.rain=0;G.weather.fall=0"); fire(); go(g,.3); l=ev("()=>{const L=[];S.hearth.actions((x,z,r,t,run)=>L.push([t,run]),R.pos);window.A_=L[0];return L[0]?.[0]}"); J("A_[1]()"); go(g,1.2); ok('a ring of stones for five',l=='Ring of stones' and ev("()=>F.ring===1&&F.stones.visible&&S.items.stone")==4,l); shot(g,'fire_ring'); t=until(1500); ok('and it lasts longer',850<t<950,t); J("F.fuel=600;F.wet=0;G.weather.rain=G.weather.fall=1"); t=until(300); ok('also in the rain',90<t<150,t)
    q=ev("()=>{G.weather.rain=G.weather.fall=0;S.hearth.ring(F,0);S.camp.take([F]);const a=S.camp.data()[0],p=S.camp.packed[0].ring;S.camp.load([a]);return [a.at(-1),p,S.camp.packed[0].ring,S.camp.load([['fire',1,2,0,0,9]]),S.camp.packed[0].ring]}"); ok('packed and saved as it was, old ones keep their stones',[q[0],q[1],q[2],q[4]]==[0,0,0,1],q)
    r=ev("()=>{const q=G.surv.c.sights.cave,[x,z]=q.at(.4,1);window.F=S.place('fire',x,z,0,600);G.weather.rain=1;return S.hearth.roofed(F)}"); t=until(200); ok('in the cave it stays',r and not ev(out),(r,t))
    J("G.weather.rain=G.weather.fall=0;G.weather.tod=.9;S.hearth.pass(400)"); ok('a nap leaves some',ev("()=>F.fuel")>=0); J("F.fuel=1200;R.pos.set(P0[0],0,P0[1]+8);window.B=S.place('bed',P0[0]+4,P0[1]+8,0,0);S.busy=0;S.sleep(B)"); g.wait_for_timeout(3600); go(g,.3); ok('cold in the morning',ev(out),ev("()=>[F.fuel,G.weather.tod]")); done()
if __name__=='__main__': run(fn,390,664)
