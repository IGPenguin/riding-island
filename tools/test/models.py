from play import *
import sys
W=sys.argv[1] if len(sys.argv)>1 else ''
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g)
    ev("""()=>{const s=__game.surv;window.H=(x,z)=>__game.surv.c.surface(x,z).h;window.CV=(x,z,a,h,d,py)=>{const c=__game.camera,X=x-Math.sin(a)*d,Z=z-Math.cos(a)*d,y=H(x,z);c.position.set(X,Math.max(y+h,H(X,Z)+.25),Z);c.lookAt(x,y+py,z);c.updateMatrixWorld()};document.body.classList.add('photo');window.TP=(x,z)=>{__game.rider.pos.set(x,0,z)}}""")
    def cam(n,x,z,a,h,d,py,dx=6,dz=3,t=.8):
        if W and n[2:] not in W.split(','): return
        ev("([x,z])=>TP(x,z)",[x+dx,z+dz]); sim(g,t); ev("([x,z,a,h,d,p])=>CV(x,z,a,h,d,p)",[x,z,a,h,d,py]); shot(g,n,False)
    P=ev("""()=>{const s=__game.surv,o={},pal=s.c.solids.filter(q=>q.tree&&Math.hypot(q.x-150,q.z-90)<60)[2],oak=s.c.solids.filter(q=>q.fell&&q.fell.name==='tree'&&!q.fell.lean)[4];o.palm=[pal.x,pal.z];o.oak=[oak.x,oak.z];const S=__game.sights.spots;for(const k in S)o[k]=[S[k].x,S[k].z];o.ship=[s.ship.position.x,s.ship.position.z];const f=(id,i)=>{const q=s.forage.spots.filter(q=>q.id===id)[i];return [q.x,q.z]};o.banana=f('banana',2);o.clam=f('clam',3);o.shell=(()=>{const q=s.c.shells()[2].position;return [q.x,q.z]})();o.crate=s.finds.map(f=>[f.x,f.z])[0];return o}""")
    cam('aupalm',*P['palm'],.6,1.6,2.4,1.2); cam('aupalmtop',*P['palm'],.6,6,5,6.5); cam('auoak',*P['oak'],.9,1.6,3.2,1.6); cam('aubanana',*P['banana'],.7,1.4,2.2,.8)
    cam('auship',*P['ship'],-1.2,2.4,7,1.0,8,-6); cam('aucrate',*P['crate'],-1.0,1.4,2.2,.4); cam('auhome',*P['home'],.8,2.4,9,1.4,-9,-9); cam('austones',*P['stones'],2.2,2.2,11,1.4,9,9)
    cam('austones',*P['stones'],1.0,1.8,7,1.2); cam('aubones',*P['bones'],1.2,2.0,8,1.4); cam('auarch',*P['arch'],.8,2.6,18,5,9,9); cam('aushell',*P['shell'],.4,.5,.7,.05); cam('auclam',*P['clam'],.4,.5,.7,.05)
    print({k:[round(a) for a in v] for k,v in P.items()})
run(s,844,420,False,scale=1.1)
