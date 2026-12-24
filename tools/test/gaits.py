from play import *
from hu2 import close
import math
# contact sheet of her movements at the new speeds: walk, run, sprint; then the horse: walk, trot, canter, gallop
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev("()=>{window.G=__game;window.S=G.surv;for(const h of G.herd)if(h!==LU)h.pos.set(-600,0,600);LU.pos.set(200,0,300)}")
    def strip(tag,m,sp,horse,n=6):
        ev("([m,s])=>{G.input.mode='touch';G.input.toggleGallop=s;G.input.stick={id:1,x:0,y:0,dx:0,dy:-m}}",[m,sp]); ev("()=>G.camSet(2.6)")
        for _ in range(12): ev("()=>G.camSet(2.6)"); sim(g,.25)
        for i in range(n):
            ev("()=>G.camSet(2.6)"); sim(g,.10,1/60); p=ev("h=>{const o=h?LU:G.rider;return [o.pos.x,o.pos.y,o.pos.z,o.yaw]}",horse); a=p[3]+math.pi/2; r=6.4 if horse else 3.2; y=1.15 if horse else .95
            close(g,f'{tag}{i}',[p[0],p[1]+y,p[2]],[p[0]+math.sin(a)*r,p[1]+y+.25,p[2]+math.cos(a)*r],38)
    ev("()=>{G.rider.pos.set(410,0,100)}"); sim(g,.5); strip('w',.6,False,False); ev("()=>{G.rider.pos.set(410,0,100)}"); strip('r',1,False,False); ev("()=>{G.rider.pos.set(410,0,100)}"); strip('s',1,True,False)
    ev("()=>{G.input.stick=null;G.rider.pos.set(405,0,110);LU.pos.set(406.2,0,110);LU.yaw=2.6;G.input.tap.mount=1}"); sim(g,4); print(ev("()=>G.mode"))
    for t,m,s in (('hw',.3,False),('ht',.7,False),('hc',1,False),('hg',1,True)): ev("()=>{LU.pos.set(406,0,110);LU.yaw=2.6}"); strip(t,m,s,True)
if __name__=='__main__': run(fn,w=380,h=340)
