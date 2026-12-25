from play import *
# a season in the garden: walk to a horse's heap, scoop, plant, rain, night, harvest, feed, save and load
def fn(g):
    ev=g.evaluate; tour(g,.32); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.F=S.farm}"); th=lambda: ev("()=>document.getElementById('think').textContent")
    ev("()=>{S.items.shovel=1;S.tool='shovel';S.items.carrot=2;S.items.coconut=1;const x=150,z=150;G.rider.pos.set(x,0,z);G.rider.yaw=1;LU.pos.set(x+5,0,z+3);LU.poo=.2;G.camSet(1.9)}"); sim(g,2); print('heaps',ev("()=>F.D.map(d=>[d.x|0,d.z|0])"),th()); time.sleep(1.2); shot(g,'fw0')
    act=lambda t=1.8: (ev("()=>{G.input.tap.act=1}"),sim(g,t)); lab=lambda: ev("()=>S.action()?.label")
    ev("()=>{const d=F.D[0];G.rider.pos.set(d.x+.9,0,d.z+.5);G.rider.yaw=Math.atan2(-.9,-.5)}"); sim(g,.3); print(lab()); act(.75); shot(g,'fw1'); sim(g,1); print(ev("()=>[S.items.dung,F.D.length]"),th())
    def bed(x,z):
        ev("([x,z])=>{G.rider.pos.set(x,0,z);G.rider.yaw=0;LU.pos.set(x+9,0,z)}",[x,z]); sim(g,.3)
        for _ in range(6): # until the bed is ready: something may have to be picked up first
            if ev("()=>!!F.at"): break
            print(' ',lab()); act()
        print(' ',lab(),ev("()=>F.seed"))
    bed(225,232); act(1.4); print(lab(),ev("()=>F.at")); act(); print('plots',ev("()=>F.P.slice(-1).map(p=>[p.k,p.g,p.m])")); 
    bed(228,232); act(1.4); print('plots',ev("()=>F.P.slice(-2).map(p=>[p.k,+p.g.toFixed(3),p.m])"))
    ev("()=>{G.weather.set('rain');G.weather.left=999}"); sim(g,60,1/15); print('a minute of rain',ev("()=>F.P.slice(-2).map(p=>[p.k,+p.g.toFixed(3)])"),th()); shot(g,'fw2')
    ev("()=>F.night(true)"); print('night',ev("()=>[F.P.slice(-2).map(p=>[p.k,+p.g.toFixed(3)]),F.D.length]")); ev("()=>{G.weather.set('sun');G.weather.rain=0;G.weather.tod=.35;for(const p of F.P)if(p.k)p.g=Math.max(p.g,.995)}"); sim(g,8,1/15); print('grown',ev("()=>[F.P.slice(-2).map(p=>[p.k,p.g]),F.palms,F.trees.size]"),th())
    ev("()=>{const p=F.P.at(-2);G.rider.pos.set(p.x,0,p.z-1.2);G.rider.yaw=0;G.camSet(.6)}"); sim(g,.5); shot(g,'fw3'); print(lab()); act(1.2); print(ev("()=>[S.items.carrot,F.n,F.P.at(-2)]"),th())
    ev("()=>{LU.pos.set(G.rider.pos.x+1.5,0,G.rider.pos.z);LU.fed=.4}"); sim(g,.4); print(lab()); act(1); print(ev("()=>[LU.fed,LU.happy,LU.bond]"),th())
    ev("()=>{const p=F.P.at(-1);G.rider.pos.set(p.x+1.1,0,p.z);S.items.axe=1}"); sim(g,.4); print('palm:',lab()); ev("()=>S.save()"); d=json.loads(ev("()=>localStorage.getItem('riding-island.save')"))['farm']; print('saved',len(d['p']),d['p'][-1],d['n'],d['t'])
    for i in range(6): act(1.1)
    sim(g,4); print('cut',ev("()=>[F.trees.size,F.P.length]")); print('errors none')
run(fn)
