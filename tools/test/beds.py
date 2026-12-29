# digging beds: the outline on good earth, on sand and where it cannot be; beds side by side fall into a row
import sys; sys.argv=['x']
from play import *
SIZE=[int(v) for v in os.environ.get('SIZE','390x664').split('x')]
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("async()=>{const G=window.G=__game,S=window.S=G.surv;window.F=S.farm;window.GA=(await import('/src/world.js')).grassAt;G.input.mode='touch';document.body.dataset.input='touch';S.items.axe=1;S.items.lasso=1;for(const h of G.herd)if(h.pos)h.pos.x+=600;G.weather.auto=false}")
    if ev("G.mode")!='walk': ev("()=>{G.input.tap.mount=1}"); sim(g,2)
    ev("()=>{S.items.shovel=1;S.tool='shovel'}")
    find=lambda want: ev("""w=>{for(let i=0;i<9000;i++){const a=(i*2.39996)%6.283,r=100+((i*7.13)%190),x=Math.cos(a)*r,z=Math.sin(a)*r;if(G.land.offshore(x,z)>-9)continue;G.rider.pos.set(x,G.land.height(x,z),z);G.rider.yaw=(i%8)*.785;const p=F.spot(),y=F.why(p.x,p.z),k=y?'no':GA(p.x,p.z)<.25?'sand':'soil';let open=1;for(const q of G.solids||[])0;if(k===w&&(w!=='soil'||GA(p.x+4,p.z)>.5&&GA(p.x-4,p.z)>.5&&GA(p.x,p.z+4)>.5)&&(w!=='no'||/steep|room/.test(y))){G.camSet(G.rider.yaw);return [x|0,z|0,y]}}}""",want)
    print('soil at',find('soil')); sim(g,.6); g.wait_for_timeout(250); shot(g,'d1'); lab=lambda: ev("()=>[document.getElementById('bAct').innerText.trim(),S.action()?.label,F.sees,document.getElementById('think').firstElementChild.textContent]"); print(lab())
    n=ev("()=>F.P.length"); act=lambda t=1.9: (ev("()=>{G.input.tap.act=1}"),sim(g,t)); act(); print(lab()); act(); print('beds',ev("()=>F.P.length")-n,ev("()=>F.P.at(-1).h"),lab())
    for k in range(4): # along the row
        ev("k=>{const a=F.P.at(-1);G.rider.pos.x+=Math.sin(G.rider.yaw+1.57)*1.3;G.rider.pos.z+=Math.cos(G.rider.yaw+1.57)*1.3;}",k); sim(g,.4); act(); act(); print(lab())
    ok('beds in a row, one step apart',ev("()=>F.P.slice(-4).every((p,i,l)=>!i||Math.abs(Math.hypot(p.x-l[i-1].x,p.z-l[i-1].z)-1.4)<.1)")); print('row',ev("()=>F.P.slice(-5).map((p,i,l)=>i?+Math.hypot(p.x-l[i-1].x,p.z-l[i-1].z).toFixed(2):0)")); ev("()=>{G.rider.pos.x-=Math.sin(G.rider.yaw)*1.6;G.rider.pos.z-=Math.cos(G.rider.yaw)*1.6}"); sim(g,.4); shot(g,'d2')
    print('sand at',find('sand')); sim(g,.5); print(lab()); shot(g,'d3'); print('no at',find('no')); sim(g,.5); ok('not on a slope',lab()[2]=='no',lab()); shot(g,'d4'); act(.5); print(lab())
    ev("()=>{S.tool='axe'}"); sim(g,.3); print('axe:',lab(),ev("()=>F.gh.visible"))
    done()
run(fn,SIZE[0],SIZE[1],True)
