from play import *
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.F=S.farm;window.cl=(x,y,z,a,d,h,f=42)=>{const c=S.c.camera;c.fov=f;c.updateProjectionMatrix();c.position.set(x+Math.sin(a)*d,y+h,z+Math.cos(a)*d);c.lookAt(x,y,z);c.updateMatrixWorld();G.render()};window.hide=v=>document.querySelectorAll('body>*').forEach(e=>{if(e.id!='view'&&e.tagName!='SCRIPT')e.style.visibility=v?'hidden':''})}")
    ev("()=>{G.rider.pos.set(408,0,80);G.rider.yaw=1;LU.pos.set(418,0,60);S.items.shovel=1;S.tool='shovel';G.camSet(1.9)}"); sim(g,1.2); ev("()=>hide(1)")
    ev("()=>{const p=G.rider.pos;cl(p.x+.3,p.y+.85,p.z+.2,2.5,3.0,.3,46)}"); g.screenshot(path='out/fcA.jpg',type='jpeg',quality=90); ev("()=>{const p=G.rider.pos;cl(p.x+.3,p.y+.85,p.z+.2,-.6,3.0,.3,46)}"); g.screenshot(path='out/fcB.jpg',type='jpeg',quality=90)
    ev("()=>{G.input.tap.act=1}"); sim(g,.05)
    for i in range(10):
        sim(g,.13); print(i,ev("()=>{const V=G.V,m=S.shovel,R=G.rider.root,a=R.worldToLocal(m.localToWorld(new V(0,-.565,0))),b=R.worldToLocal(m.localToWorld(new V(0,.66,0)));return [S.how,+(1.3-S.swing).toFixed(2),m.visible,a.toArray().map(x=>+x.toFixed(2)),b.toArray().map(x=>+x.toFixed(2)),JSON.stringify(S.hands.on)]}"))
        ev("()=>{const p=G.rider.pos;cl(p.x+.4,p.y+.75,p.z+.3,2.5,2.7,.4,46)}"); g.screenshot(path=f'out/fc{i}.jpg',type='jpeg',quality=90)
run(fn,640,400)
