from play import *
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.F=S.farm}"); act=lambda t=1.8: (ev("()=>{G.input.tap.act=1}"),sim(g,t)); lab=lambda: ev("()=>S.action()?.label")
    ev("()=>{S.items.shovel=1;S.items.axe=1;S.tool='shovel';S.items.carrot=1;S.items.coconut=1;G.rider.pos.set(272,0,70);G.rider.yaw=2;LU.pos.set(280,0,60);G.camSet(2.6)}"); sim(g,.5); act(); act(); print(lab(),ev("()=>[F.at.s,F.choice(),document.getElementById('think').textContent]")); shot(g,'fp0'); act(1); print(ev("()=>F.P.at(-1).k"),ev("()=>document.getElementById('think').textContent"))
    ev("()=>{S.swap()}"); sim(g,.2); print(lab()); act(1); print(ev("()=>[F.P.at(-1).k]"))
    for i,k in enumerate([.12,.29,.5,.8]): ev("k=>{F.P.at(-1).g=k;F.draw()}",k); sim(g,.2); shot(g,f'fp{i+1}')
    ev("()=>{F.P.at(-1).g=.9999}"); sim(g,1); print('tree',ev("()=>[F.trees.size,F.palms,F.P.at(-1).g]")); ev("()=>{const p=F.P.at(-1);G.rider.pos.set(p.x-4,0,p.z-3);G.camSet(Math.atan2(4,3))}"); sim(g,.4); shot(g,'fp5')
    ev("()=>{const p=F.P.at(-1);S.tool='axe';G.rider.pos.set(p.x-1.1,0,p.z)}"); sim(g,.4); print(lab())
    for i in range(5): act(1.05); print('  ',lab(),ev("()=>F.trees.size"))
    sim(g,4); print('cut',ev("()=>[F.trees.size,F.P.length,S.down.length]")); shot(g,'fp6')
    ev("()=>{S.items.axe=0;S.tool='shovel';G.rider.pos.set(272,0,80);G.rider.yaw=2}"); sim(g,.3)
run(fn)
