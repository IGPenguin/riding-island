from play import *
import sys
def s(g):
    ev=g.evaluate; tour(g,.40); ev("()=>document.body.classList.add('photo')")
    print(ev("()=>{const T=__game.sights.temple,p=T.G.position;return [p.x,p.y,p.z,T.y]}"))
    ev("""()=>{const T=__game.sights.temple;window.TC=(x,z,h,tx,tz,ty)=>{const c=__game.camera,G=T.G;G.updateMatrixWorld(true);const a=G.localToWorld(new c.position.constructor(x,h,z)),b=G.localToWorld(new c.position.constructor(tx,ty,tz));c.position.copy(a);c.lookAt(b);c.updateMatrixWorld()};window.GO=(x,z)=>{const G=T.G,a=G.localToWorld(new __game.camera.position.constructor(x,0,z));__game.rider.pos.set(a.x,0,a.z)}}""")
    V=[('a',34,-13,3.0,0,0,2.6,.36),('b',26,16,2.2,2,0,3,.36),('c',-30,-14,3.4,-4,0,2.5,.70),('d',3,1.4,1.8,-5.4,0,2.2,.42),('e',-2.4,-2.6,3.6,-1,.2,0,.42),('f',-22,8,2.2,-60,0,1,.735),('g',110,-48,16,-30,0,0,.45),('h',13,9,1.7,0,-2,3,.72),('i',-3.4,.5,2.3,-5.3,0,1.65,.42),('j',-3.3,1.9,3.7,-4.8,1.0,3.78,.42),('k',18.4,1.2,2.0,16.2,0,.9,.42),('l',2.2,0,4.4,-1.2,0,0,.42)]
    for n,x,z,h,tx,tz,ty,tod in V:
        if len(sys.argv)>1 and n not in sys.argv[1]: continue
        ev("t=>{__game.weather.tod=t}",tod); ev(f"()=>GO({min(20,max(-20,x*.6))},{z*.6+3})"); sim(g,1.2); ev(f"()=>TC({x},{z},{h},{tx},{tz},{ty})"); shot(g,'te_'+n,False)
run(s,960,540,False,scale=1)
