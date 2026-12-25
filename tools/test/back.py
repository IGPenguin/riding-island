from play import *
import sys,json
SETS=json.loads(sys.argv[1])
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("()=>{const s=__game.surv;Object.assign(s.items,{lasso:1,axe:1,bow:1,rod:1,arrows:9});s.tool='lasso';s.dirty=true;document.body.classList.add('photo');window.CM=(a,h,d,py)=>{const c=__game.camera,p=__game.rider.root.position,y=__game.rider.root.rotation.y+a;c.position.set(p.x+Math.sin(y)*d,p.y+h,p.z+Math.cos(y)*d);c.lookAt(p.x,p.y+py,p.z);c.updateMatrixWorld()}}")
    put(g,106,241,2.6,True); ev("()=>__game.camSet(2.6)"); sim(g,1)
    for i,b in enumerate(SETS):
        sim(g,.1)
        for j,a in enumerate((3.14,2.2,1.57)): ev(f"()=>CM({a},1.5,2.0,1.15)"); shot(g,f'bk{i}{j}',False)
    g.keyboard.press('KeyG'); sim(g,3.2); g.keyboard.down('KeyW'); sim(g,2)
    for i,b in enumerate(SETS):
        sim(g,.1); ev("()=>CM(2.7,.9,2.6,.45)"); shot(g,f'bk{i}3',False)
run(s,420,420,False,scale=1)
