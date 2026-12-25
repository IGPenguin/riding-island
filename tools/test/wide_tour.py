from play import *
# places all over the wider island, from the player's own camera
P=[('beach',.36,538,131,2.6),('meadow',.60,120,313,3.6),('jungle',.42,47,-365,1.2),('oasis',.50,200,37,1.0),('lagoon',.66,335,-164,2.6),('dunes',.40,-303,190,3.9),('high2',.36,-248,-187,2.4),('high',.55,-266,-197,.6),('volcano',.45,44,30,3.9),('home',.45,-167,145,3.6),('cave',.38,-251,-19,4.7),('cape',.72,-607,76,4.6),('open1',.42,303,91,4.9),('open2',.64,-29,358,2.4),('open3',.50,210,-280,5.3),('arch',.44,-369,280,3.9),('bones',.40,-549,-144,3.9),('stones',.62,51,-331,3.9)]
def s(g):
    ev=g.evaluate; tour(g,.4); ev("()=>{document.body.classList.add('photo');window.S=__game.surv;window.G=__game;for(const h of G.herd)h.pos.set(-600,0,600)}")
    for n,tod,x,z,yaw in P:
        if len(sys.argv)>1 and n not in sys.argv[1].split(','): continue
        ev("t=>{const w=__game.weather;w.tod=t;w.bake()}",tod)
        ev("([x,z,y])=>{const G=__game;G.rider.pos.set(x,0,z);G.rider.yaw=y;G.camSet(y)}",[x,z,yaw]); sim(g,1.2); ev("y=>__game.camSet(y)",yaw); sim(g,.4); shot(g,'t2_'+n,False)
if __name__=='__main__': run(s,760,350,True,scale=1)
