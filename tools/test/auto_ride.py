from play import *
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g); put(g,120,108,-2.0,True); ev("()=>__game.camSet(-2)"); sim(g,.4); g.keyboard.press('KeyG'); sim(g,3.2)
    P="(t,x,y,id=7)=>{const el=document.getElementById('view');el.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true}))}"
    ev(f"()=>{{window.PE={P};HTMLElement.prototype.setPointerCapture=()=>{{}};PE('pointerdown',120,300)}}"); ev("()=>PE('pointermove',122,250)"); sim(g,.5); ev("()=>PE('pointermove',124,190)"); sim(g,.2); shot(g,'cr0'); ev("()=>PE('pointerup',124,190)"); sim(g,3); a=ev("()=>[LU.pos.x,LU.pos.z,LU.speed,__game.input.cruise]"); sim(g,3); print(a,ev("()=>[LU.pos.x,LU.pos.z,LU.speed,__game.input.cruise,document.getElementById('stick').className]")); shot(g,'cr1')
    ev("()=>PE('pointerdown',120,300)"); sim(g,1.6); print('after touch',ev("()=>[LU.speed,__game.input.cruise,document.getElementById('stick').className]")); ev("()=>PE('pointerup',120,300)")
    g.keyboard.press('KeyR'); sim(g,2); print('R',ev("()=>[LU.speed,__game.input.cruise]")); g.keyboard.down('KeyS'); sim(g,.3); g.keyboard.up('KeyS'); sim(g,2); print('S',ev("()=>[LU.speed,__game.input.cruise]")); sim(g,1); g.keyboard.press('KeyG'); sim(g,3); ev("()=>{document.body.classList.add('photo')}")
    ev("()=>{const R=__game.rider;__game.camSet(R.yaw);window.CM=(a,h,d,py)=>{const c=__game.camera,p=R.root.position,y=R.root.rotation.y+a;c.position.set(p.x+Math.sin(y)*d,p.y+h,p.z+Math.cos(y)*d);c.lookAt(p.x,p.y+py,p.z);c.updateMatrixWorld()}}")
    for i in range(80):
        sim(g,.4); q=ev("()=>__game.rider.idle%24")
        if 10.2<q<10.7: ev("()=>CM(.5,1.6,1.7,1.35)"); shot(g,'cr2',False)
        if 20.2<q<20.7: ev("()=>CM(.5,1.6,1.7,1.35)"); shot(g,'cr3',False); break
run(s,844,390,True,scale=1.2)
