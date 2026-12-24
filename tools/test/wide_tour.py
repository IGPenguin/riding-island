from play import *
# places all over the wider island, from the player's own camera
P=[('beach',.36,410,100,2.6),('meadow',.60,82,215,3.6),('jungle',.42,36,-262,1.2),('oasis',.50,104,34,1.0),('lagoon',.66,236,-104,2.6),('dunes',.40,-215,135,3.9),('high2',.36,-160,-118,2.4),('high',.55,-178,-128,.6),('volcano',.45,44,30,3.9),('home',.45,-88,92,3.6),('cave',.38,-150,-6,4.7),('cape',.72,-470,60,4.6),('open1',.42,200,60,4.9),('open2',.64,-20,250,2.4),('open3',.50,150,-200,5.3),('arch',.44,-282,214,3.9),('bones',.40,-418,-110,3.9),('stones',.62,40,-228,3.9)]
def s(g):
    ev=g.evaluate; tour(g,.4); ev("()=>{document.body.classList.add('photo');window.S=__game.surv;window.G=__game;for(const h of G.herd)h.pos.set(-600,0,600)}")
    for n,tod,x,z,yaw in P:
        if len(sys.argv)>1 and n not in sys.argv[1].split(','): continue
        ev("t=>{const w=__game.weather;w.tod=t;w.bake()}",tod)
        ev("([x,z,y])=>{const G=__game;G.rider.pos.set(x,0,z);G.rider.yaw=y;G.camSet(y)}",[x,z,yaw]); sim(g,1.2); ev("y=>__game.camSet(y)",yaw); sim(g,.4); shot(g,'t2_'+n,False)
if __name__=='__main__': run(s,760,350,True,scale=1)
