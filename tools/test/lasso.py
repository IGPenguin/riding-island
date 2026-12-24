"""The lasso: swinging, flying, on the horse"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import horses; from play import *
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev('()=>{window.G=__game}'); ev("""()=>{window.S=__game.surv;S.save=()=>{};S.items.lasso=1;S.tool='lasso';const H=G.herd.find(h=>h!==G.horse)||G.herd[0]||G.pool[0];if(!G.herd.includes(H))G.herd.push(H);H.wild=true;H.tame=false;window.WH=H;const p=G.rider.pos,k0=Math.hypot(p.x,p.z);p.x*=(k0-32)/k0;p.z*=(k0-32)/k0;H.pos.set(p.x+Math.sin(G.rider.yaw)*7,0,p.z+Math.cos(G.rider.yaw)*7);H.yaw=G.rider.yaw+1.5;H.bolt=0;H.scare=0;H.calmed=0;G.camSet(G.rider.yaw)}"""); sim(g,.5)
    cam=lambda n: (lambda v: close(g,n,v[3:],v[:3],46))(ev("()=>{const p=G.rider.pos,y=G.rider.yaw;return [p.x-Math.sin(y)*2.6+Math.cos(y)*2.2,p.y+2.0,p.z-Math.cos(y)*2.6-Math.sin(y)*2.2,p.x+Math.sin(y)*2.5,p.y+1.1,p.z+Math.cos(y)*2.5]}"))
    ev("()=>{for(const H of G.herd)if(H!==WH)H.pos.x+=60;G.input.tap.act=1}"); sim(g,.55); print(ev("()=>S.action()?.label")); print(ev("()=>G.combo?.type||[S.tool,G.mode]")); cam('l0'); sim(g,.62); cam('l1'); sim(g,.9); print(ev("()=>G.combo?.type||'none'")); cam('l2')
if __name__=='__main__': run(fn,900,700,False,None,1.2)
