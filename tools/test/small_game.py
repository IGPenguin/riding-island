"""Arrows, stones and small game: twenty shots at a coiled snake, a winding one, a wild hen and one of her own; two stones at a snake"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import horses; from play import *
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(horses.SET); ev("""()=>{S.save=()=>{};A.forEach(h=>h.pos.x+=90);window.N=S.hens;Object.assign(S.items,{bow:1,arrows:60,stone:20,meat:0});S.tool='bow';const h=N.L[0].home;window.HX=h.x;window.HZ=h.z;G.input.mode='touch';window.K=G.wild.snakes[0];for(const q of G.wild.snakes)if(q!==K)q.p.x+=2000}""")
    def shoot(aim,off=0):
        ev("()=>{S.arrows.slice().forEach(a=>{a.stuck=.001});G.input.lasso=true}"); sim(g,1.15,1/30); ev("()=>{G.input.lasso=false}"); sim(g,.04,1/60); n=ev("()=>S.arrows.filter(a=>a.t<.2).length")
        if not n: return 'no arrow'
        ev("([t,o])=>{const a=S.arrows.find(a=>a.t<.2),T=eval(t),p=a.m.position,V=p.constructor,sp=Math.max(26,a.v.length()),d=new V(T[0]-p.x,T[1]-p.y,T[2]-p.z),L=Math.hypot(d.x,d.z),tt=L/sp;d.y+=.5*7*tt*tt;a.v.copy(d.normalize().multiplyScalar(sp));a.v.x+=(Math.random()-.5)*o;a.v.z+=(Math.random()-.5)*o}",[aim,off]); sim(g,1.0,1/30); return 'ok'
    # snakes
    for name,coil in (('coiled snake',1),('winding snake',0)):
        n=0
        for i in range(8):
            ev("c=>{Object.assign(K,{dead:0,looted:false,run:0,hold:-99,coil:c,want:c,lift:0,t:99,v:0,hit:9});K.p.set(HX+3,G.land.height(HX+3,HZ),HZ+1);const a=Math.random()*6.28,r=8;G.rider.pos.set(HX+3+Math.cos(a)*r,0,HZ+1+Math.sin(a)*r);G.rider.yaw=Math.atan2(-Math.cos(a),-Math.sin(a));G.camSet(G.rider.yaw);N.L.forEach(b=>{b.p.x=HX+60})}",coil); r=shoot("[K.p.x,G.land.height(K.p.x,K.p.z)+.05,K.p.z]"); n+=1 if ev("()=>!!K.dead") else 0
        ok(f'{name}: most arrows find it',n>5,(n,r))
    sim(g,.6); ev("()=>{G.rider.pos.set(K.p.x-.9,0,K.p.z);G.rider.yaw=Math.PI/2}"); sim(g,.2); print('button',ev("()=>S.action()?.label")); ev("()=>{K.p.x+=2000}")
    # hens
    n=0; m=0
    for i in range(8):
        ev("i=>{N.L.forEach((b,k)=>{b.p.x=HX+60+k});let b=N.L.find(b=>!b.dead&&!b.tame&&b.k<4);if(!b)b=N.make(i%3,HX,HZ,{home:{x:HX,z:HZ}});window.B=b;b.p.set(HX+2,0,HZ);b.act=0;b.at=99;const a=i*.8,r=9;G.rider.pos.set(HX+2+Math.cos(a)*r,0,HZ+Math.sin(a)*r);G.rider.yaw=Math.atan2(-Math.cos(a),-Math.sin(a));G.camSet(G.rider.yaw)}",i); shoot("[B.p.x,G.land.height(B.p.x,B.p.z)+.2,B.p.z]"); d=ev("()=>!!B.dead"); n+=d
        if d:
            if i==0:
                sim(g,1.6)
                P=lambda n,r=1.6,h=.7: close(g,n,ev("()=>[B.p.x,B.p.y+.08,B.p.z]"),ev("([r,h])=>[B.p.x+r*.5,B.p.y+h,B.p.z+r]",[r,h]),34); P('g0')
            ev("()=>{G.rider.pos.set(B.p.x-.9,0,B.p.z);G.rider.yaw=Math.PI/2}"); sim(g,.7); T=[]
            for _ in range(4):
                l=ev("()=>S.action()?.label"); T.append(l); ev("()=>{const A=S.action();A&&A.run()}"); sim(g,.8)
                if l=='Take the meat': m+=1; break
            if len(T)>1: print('  buttons',T)
    print('wild hens',n,'of 8, taken',m,'meat',ev("()=>S.items.meat"),'alive',ev("()=>N.L.filter(b=>!b.dead).map(b=>b.k).join('')"))
    ev("()=>{const b=N.make(1,HX+2,HZ,{home:{x:HX,z:HZ},tame:1,name:'Clementine'});window.B=b;b.act=0;b.at=99;G.rider.pos.set(HX-6,0,HZ);G.rider.yaw=Math.PI/2;G.camSet(Math.PI/2)}"); shoot("[B.p.x,G.land.height(B.p.x,B.p.z)+.2,B.p.z]"); print('her own: dead',ev("()=>!!B.dead"),'runs',ev("()=>B.act===8"),ev("()=>!!S.flags.nothen"))
    ev("()=>{for(const b of N.L)b.home={x:HX,z:HZ};G.rider.pos.set(HX+80,0,HZ);N.dawn();N.dawn()}"); print('two mornings later',ev("()=>N.L.filter(b=>!b.dead).map(b=>b.k).join('')"),'save',ev("()=>JSON.stringify(N.data()).length"))
    # stones at a snake: through the real throwing code
    ev("()=>{Object.assign(K,{dead:0,looted:false,run:0,hold:-99,coil:1,want:1,hurt:0,t:99,hit:9});K.p.set(HX+3,G.land.height(HX+3,HZ),HZ+1)}"); print('stone 1',ev("()=>{const f=Object.getOwnPropertyNames(Object.getPrototypeOf(S.toss));return f.join(' ')}"))
if __name__=='__main__': run(fn,844,390,True,None,1.5)
