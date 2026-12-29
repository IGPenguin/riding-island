from play import *
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); sim(g,1); ev("()=>{window.G=__game;window.S=G.surv;window.H=S.hunt;S.items.shovel=1;S.items.axe=1;S.diary.page.n=3}")
    a=lambda: ev("()=>S.action()?.label")
    ev("()=>{H.wash();H.b.o=-.4}"); sim(g,.3); b=ev("()=>{const b=H.b;G.rider.pos.set(b.x-1.5*Math.cos(b.a),0,b.z-1.5*Math.sin(b.a));G.rider.yaw=Math.atan2(b.x-G.rider.pos.x,b.z-G.rider.pos.z);G.camSet(G.rider.yaw+2.6);return [b.x,b.z]}"); sim(g,1.2); print('act',a()); shot(g,'hu1')
    ev("()=>S.action().run()"); sim(g,1.2); g.wait_for_timeout(1400); g.wait_for_function("()=>{const i=document.getElementById('pageI');return i.complete&&i.naturalWidth>0}"); shot(g,'hu2'); g.set_viewport_size({'width':390,'height':844}); g.wait_for_timeout(500); shot(g,'hu3'); g.set_viewport_size({'width':844,'height':390}); g.wait_for_timeout(300)
    ev("()=>document.getElementById('pageOk').click()"); g.wait_for_timeout(700); sim(g,.5); print('panel',ev("()=>[S.panel,S.items.pic,H.cur,document.getElementById('pageI').hidden]"))
    ev("()=>{const h=H.H;G.rider.pos.set(h.x+9,0,h.z+9);S.tool='shovel';G.rider.yaw=Math.atan2(-1,-1);G.camSet(G.rider.yaw)}"); sim(g,1.5); shot(g,'hu4'); ev("()=>S.farm.dig()"); sim(g,2.5); print('missed',ev("()=>[H.hits,S.farm.P.length]"))
    ev("()=>{const h=H.H;G.rider.pos.set(h.x+.9,0,h.z+.3);G.rider.yaw=Math.atan2(h.x-G.rider.pos.x,h.z-G.rider.pos.z);G.camSet(G.rider.yaw+2.3)}"); sim(g,.8); print('act',a())
    for i in range(3):
        ev("()=>S.action()?.run()"); sim(g,1.9); print(i,ev("()=>H.hits"),a()); shot(g,f'hu5{i}')
    ok('three strokes and the box is there',a()=='Open the box',a()); ev("()=>S.action()?.run()"); sim(g,.9); shot(g,'hu6'); g.wait_for_timeout(900); sim(g,1.2); shot(g,'hu7'); print(ev("()=>[JSON.stringify(H.data()),S.items.pic,document.getElementById('card').innerText]"))
    ok('it is opened and hers',ev("()=>H.data().g.length===1&&!S.items.pic"),ev("()=>H.data()")); done()
if __name__=='__main__': run(fn)
