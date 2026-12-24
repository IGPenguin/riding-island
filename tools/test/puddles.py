from play import *
from hu2 import close
def fn(g):
    ev=g.evaluate; tour(g,.55,'rain'); ev("()=>{window.G=__game;for(const h of G.herd)h.pos.set(-600,0,600)}")
    for i,(x,z,y) in enumerate([(230,90,4.9),(82,200,3.6),(-60,122,4.2),(390,150,1.0)]):
        ev("([x,z,y])=>{G.rider.pos.set(x,0,z);G.camSet(y)}",[x,z,y]); sim(g,2); ev("y=>G.camSet(y)",y); sim(g,.2); shot(g,f'pu{i}',False)
        p=ev("()=>[G.rider.pos.x,G.rider.pos.y,G.rider.pos.z]"); close(g,f'pu{i+4}',p,[p[0]+1,p[1]+9,p[2]+1],60)
if __name__=='__main__': run(fn,w=800,h=400)
