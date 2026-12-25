from play import *
import sys
W=sys.argv[1] if len(sys.argv)>1 else ''
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g)
    ev("""()=>{const s=__game.surv;Object.assign(s.items,{lasso:1,axe:1,wood:20,boards:20,torch:1});window.H=(x,z)=>__game.surv.c.surface(x,z).h;window.CV=(x,z,a,h,d,py)=>{const c=__game.camera,X=x-Math.sin(a)*d,Z=z-Math.cos(a)*d,y=H(x,z);c.position.set(X,Math.max(y+h,H(X,Z)+.25),Z);c.lookAt(x,y+py,z);c.updateMatrixWorld()};document.body.classList.add('photo');
    s.place('fire',345,134,0,200);s.place('shelter',351,128,.6);s.place('jump',339,128,.3);s.place('rail',352,140,1.2);s.place('post',342,139,0);s.place('bed',356,134,.4);s.ranch.add({x:333,z:140},{x:335.4,z:140});s.ranch.add({x:335.4,z:140},{x:337.8,z:140},true);s.ranch.add({x:337.8,z:140},{x:340.2,z:140})}""")
    ev("()=>__game.rider.pos.set(343,0,146)"); sim(g,1.5)
    for n,x,z,a,h,d,p in (('avfire',345,134,.6,1.0,1.9,.3),('avshel',351,128,.4,1.5,4.6,.9),('avjump',339,128,.2,1.2,3.4,.5),('avfence',336.6,140,3.0,1.4,3.6,.7),('avrail',352,140,.5,1.2,3,.7),('avbed',356,134,.4,1.3,2.4,.2)):
        if W and n[2:] not in W.split(','): continue
        ev("([x,z,a,h,d,p])=>CV(x,z,a,h,d,p)",[x,z,a,h,d,p]); shot(g,n,False)
    r=ev("""()=>{const w=__game.wild,o={};for(const k in w){const v=w[k];o[k]=Array.isArray(v)?'['+v.length+']'+(v[0]&&typeof v[0]==='object'?Object.keys(v[0]).slice(0,6).join():''):typeof v}return JSON.stringify(o)}"""); print(r[:1500])
run(s,844,420,False,scale=1.1)
