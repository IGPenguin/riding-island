from play import *
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("()=>{document.body.classList.add('photo');window.CM=(x,z,a,h,d,py)=>{const c=__game.camera,H=__game.scene;const y=__game.rider.pos.y;c.position.set(x-Math.sin(a)*d,y+h,z-Math.cos(a)*d);c.lookAt(x,y+py,z);c.updateMatrixWorld()}}")
    put(g,66,150,2.6,True); ev("()=>__game.camSet(2.6)"); sim(g,1.5); ev("()=>CM(68,146,2.6,.55,1.9,.15)"); shot(g,'vf0',False)
    put(g,-140,100,-2.2,True); ev("()=>{__game.camSet(-2.2);__game.weather.tod=.64}"); sim(g,2.5); shot(g,'vf1',False)
    put(g,-128,-90,.9,True); ev("()=>{__game.camSet(.9);__game.weather.tod=.5}"); sim(g,2.5); shot(g,'vf2',False)
    put(g,20,-150,3.0,True); ev("()=>{__game.camSet(3);__game.weather.tod=.45}"); sim(g,2.5); shot(g,'vf3',False)
    put(g,180,90,-1.4,True); ev("()=>{__game.camSet(-1.4);__game.weather.tod=.745}"); sim(g,2.5); shot(g,'vf4',False)
    put(g,220,95,-1.4,True); ev("()=>{__game.camSet(-1.4);__game.weather.tod=.92}"); sim(g,2.5); shot(g,'vf5',False)
run(s,960,540,False,scale=1)
