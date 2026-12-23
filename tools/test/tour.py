from play import *
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("()=>document.body.classList.add('photo')")
    V=[('beach',250,100,-1.2,.40,'sun'),('meadow',70,150,2.6,.36,'sun'),('jungle',20,-150,3.0,.45,'sun'),('dunes',-140,100,-2.2,.66,'sun'),('look',-128,-90,.9,.70,'sun'),('oasis',128,20,-2.2,.55,'sun'),('lagoon',150,-90,.9,.33,'sun'),('arch',-120,40,-1.6,.5,'sun'),('rain',90,60,-2.0,.5,'rain'),('fog',60,120,-2.4,.3,'fog'),('dusk',180,90,-1.4,.745,'sun'),('night',220,95,-1.4,.92,'sun')]
    for n,x,z,a,t,w in V:
        ev("([k,t])=>{const w=__game.weather;w.set(k);w.tod=t;w.rain=k=='rain'?1:0;w.fog=k=='fog'?1:0;w.wet=k=='rain'?1:0;w.bake?.()}",[w,t]); put(g,x,z,a,True)
        if n=='beach': sim(g,.4); g.keyboard.press('KeyG'); sim(g,3.2)
        ev("([x,z,a])=>{LU.pos.set(x,0,z);LU.yaw=a;__game.rider.pos.set(x,0,z);__game.camSet(a)}",[x,z,a]); sim(g,2.5); shot(g,'lk_'+n,False)
run(s,960,540,False,scale=1)
