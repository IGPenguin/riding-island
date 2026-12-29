"""Fresh water: she drinks from her hands, the horse under her lowers its head; and how often the herd lies down by day and by night."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import horses; from play import *
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(horses.SET); ev("()=>{S.save=()=>{};document.body.dataset.input='touch';G.input.mode='touch'}"); T=ev("async()=>{const m=await import('/src/island.js?v='+(document.querySelector('script[type=module]').src.split('v=')[1]||''));window.FR=m.fresh;window.OA=m.OASIS;return [m.OASIS.x,m.OASIS.z]}"); 
    ev("()=>{let r=60,a=1;const x=()=>[OA.x+Math.cos(a)*r,OA.z+Math.sin(a)*r];while(FR(...x())>1.0)r-=.1;for(;r>8;r-=.1){const [X,Z]=x();G.rider.pos.set(X,0,Z);G.rider.yaw=Math.atan2(OA.x-X,OA.z-Z);S.food=.5;for(const k of ['banana','apple','carrot','coconut','berry'])S.items[k]=0;S.meals.length=0;if(S.drink.spot_())break}const [X,Z]=x();G.camSet(G.rider.yaw-.9);A.forEach((h,i)=>{if(i>0)h.pos.x+=300;else h.pos.set(X+9,0,Z+9)})}"); sim(g,1)
    print('offered',ev("()=>S.remedy.best()?.k"),'button',ev("()=>document.getElementById('bHeal').textContent.trim()"),'big one',ev("()=>document.getElementById('bAct').textContent.trim()")); ev("()=>{S.busy=0;S.remedy.tap()}"); n=[]
    for i in range(8):
        sim(g,.33,.0275); v=ev("()=>{const p=G.rider.pos,y=G.rider.yaw,r=[Math.cos(y),-Math.sin(y)],f=[Math.sin(y),Math.cos(y)];return [p.x+f[0]*1.1+r[0]*2.0,p.y+1.3,p.z+f[1]*1.1+r[1]*2.0,p.x+f[0]*.3,p.y+.75,p.z+f[1]*.3]}"); close(g,f'd{i}',v[3:],v[:3],40); n.append(f'd{i}')
    ok('she drinks',ev("()=>S.food")>.5,ev("()=>S.food")); shot(g,'dx')
    ev("()=>{const p=G.rider.pos;LU.fed=.3;LU.pos.set(p.x,0,p.z);LU.yaw=G.rider.yaw;S.nature.end(LU);G.rider.pos.x+=.8}"); sim(g,.6); ev("()=>{G.input.tap.mount=1}"); sim(g,3.4); ev("()=>{const a=1;let r=60;const x=()=>[OA.x+Math.cos(a)*r,OA.z+Math.sin(a)*r];while(FR(...x())>1.0)r-=.1;const [X,Z]=x();LU.pos.set(X,0,Z);LU.yaw=Math.atan2(OA.x-X,OA.z-Z);LU.fed=.3}"); sim(g,.4); print(ev("()=>[G.mode,document.getElementById('bAct').textContent.trim(),LU.fed.toFixed(2)]")); shot(g,'d8'); ev("()=>{G.input.tap.act=1}"); sim(g,3); shot(g,'d9'); sim(g,7); print('horse fed',ev("()=>LU.fed.toFixed(2)"),'graze',ev("()=>LU.graze.toFixed(2)"))
def lying(g):
    ev=g.evaluate
    for tod,name in ((.42,'day'),(.02,'night')):
        tour(g,tod); ride(g); ev(horses.SET); ev("()=>{S.save=()=>{};G.input.tap.mount=0;A.forEach((h,i)=>{const w=G.rider.pos;h.pos.set(w.x+(i%3-1)*14+3,0,w.z+(i/3|0)*14+9)});window.LY=0;window.LN=0;window.EV=0;window.WAS=new Map()}")
        for i in range(40):
            ev("([n,tod])=>{for(let i=0;i<n;i++){G.step(.05);if(i%20===0){if(G.surv.c.weather)G.surv.c.weather.tod=tod;for(const h of A){const l=h.motion.life.lie>.3;LN++;if(l)LY++;if(l&&!WAS.get(h))EV++;WAS.set(h,l)}}}}",[300,tod])
        print(name,'10 minutes, six horses: share of time lying',ev("()=>(LY/LN*100).toFixed(1)+' %, times '+EV"))
if __name__=='__main__': run(lying if 'lie' in sys.argv else fn,725,331,True,None,1.7)
