from play import *
import sys
W=sys.argv[1] if len(sys.argv)>1 else ''
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g)
    ev("""()=>{const s=__game.surv;Object.assign(s.items,{lasso:1,axe:1,wood:20,boards:20,torch:1});window.H=(x,z)=>__game.surv.c.surface(x,z).h;window.CV=(x,z,a,h,d,py)=>{const c=__game.camera,X=x-Math.sin(a)*d,Z=z-Math.cos(a)*d,y=H(x,z);c.position.set(X,Math.max(y+h,H(X,Z)+.25),Z);c.lookAt(x,y+py,z);c.updateMatrixWorld()};document.body.classList.add('photo');
    s.place('fire',240,92,0,200);s.place('shelter',246,86,.6);s.place('jump',234,86,.3);s.place('rail',247,98,1.2);s.place('post',237,97,0);s.place('bed',251,92,.4);s.ranch.add({x:228,z:98},{x:230.4,z:98});s.ranch.add({x:230.4,z:98},{x:232.8,z:98},true);s.ranch.add({x:232.8,z:98},{x:235.2,z:98})}""")
    ev("()=>__game.rider.pos.set(238,0,104)"); sim(g,1.5)
    for n,x,z,a,h,d,p in (('avfire',240,92,.6,1.0,1.9,.3),('avshel',246,86,.4,1.5,4.6,.9),('avjump',234,86,.2,1.2,3.4,.5),('avfence',231.6,98,3.0,1.4,3.6,.7),('avrail',247,98,.5,1.2,3,.7),('avbed',251,92,.4,1.3,2.4,.2)):
        if W and n[2:] not in W.split(','): continue
        ev("([x,z,a,h,d,p])=>CV(x,z,a,h,d,p)",[x,z,a,h,d,p]); shot(g,n,False)
    r=ev("""()=>{const w=__game.wild,o={};for(const k in w){const v=w[k];o[k]=Array.isArray(v)?'['+v.length+']'+(v[0]&&typeof v[0]==='object'?Object.keys(v[0]).slice(0,6).join():''):typeof v}return JSON.stringify(o)}"""); print(r[:1500])
run(s,844,420,False,scale=1.1)
