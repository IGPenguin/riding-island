from play import *
from hu2 import close
import math
def fn(g):
    ev=g.evaluate; tour(g,.42); ev("()=>{window.G=__game;window.S=G.surv;for(const h of G.herd)h.pos.set(-600,0,600)}")
    H=lambda x,z: ev("p=>G.land.height(...p)",[x,z])
    x,z=-180.4,128.9; ev("()=>{G.rider.pos.set(-169,0,147)}"); sim(g,1); y=H(x,z)
    for i,(a,d,h) in enumerate([(2.4,9,2.0),(4.3,9,2.4)]): close(g,f'sv{i}',[x,y+1.4,z],[x+math.cos(a)*d,H(x+math.cos(a)*d,z+math.sin(a)*d)+h,z+math.sin(a)*d],48)
    x,z=36.1,-344.4; ev("()=>{G.rider.pos.set(51,0,-335)}"); sim(g,1); y=H(x,z)
    for i,(a,d,h) in enumerate([(.5,12,2.2),(2.2,13,1.8)]): close(g,f'sv{i+2}',[x,y+1.2,z],[x+math.cos(a)*d,H(x+math.cos(a)*d,z+math.sin(a)*d)+h,z+math.sin(a)*d],48)
    x,z=-683,63; ev("()=>{G.rider.pos.set(-663,0,71)}"); sim(g,1); y=H(x,z)
    for i,(a,d,h) in enumerate([(.3,17,2.2),(1.6,13,2.4)]): close(g,f'sv{i+4}',[x,y+2.2,z],[x+math.cos(a)*d,max(1,H(x+math.cos(a)*d,z+math.sin(a)*d))+h,z+math.sin(a)*d],48)
if __name__=='__main__': run(fn,w=640,h=420)
