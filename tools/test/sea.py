from play import *
def fn(g):
    ev=g.evaluate; tour(g,.55,'rain'); ev("()=>{window.G=__game;for(const h of G.herd)h.pos.set(-600,0,600)}")
    for i,(k,c,r,tod) in enumerate([('sun',.08,0,.42),('grey',.62,0,.45),('rain',1,.9,.55),('sun',.1,0,.72)]):
        ev("([k,c,r,t])=>{const W=G.weather;W.set(k);W.base=W.cloud=c;W.fall=r;W.rain=r;W.wet=r;W.tod=t;W.bake();G.rider.pos.set(415,0,120);G.camSet(1.2)}",[k,c,r,tod]); sim(g,1.5); ev("()=>G.camSet(1.2)"); sim(g,.2); shot(g,f'se{i}',False)
if __name__=='__main__': run(fn,w=800,h=360)
