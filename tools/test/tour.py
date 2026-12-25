from play import *
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("()=>document.body.classList.add('photo')")
    V=[('beach',351,144,-1.2,.40,'sun'),('meadow',112,238,2.6,.36,'sun'),('jungle',33,-245,3.0,.45,'sun'),('dunes',-219,154,-2.2,.66,'sun'),('look',-216,-159,.9,.70,'sun'),('oasis',224,23,-2.2,.55,'sun'),('lagoon',237,-142,.9,.33,'sun'),('arch',-201,89,-1.6,.5,'sun'),('rain',168,112,-2.0,.5,'rain'),('fog',102,208,-2.4,.3,'fog'),('dusk',281,134,-1.4,.745,'sun'),('night',321,139,-1.4,.92,'sun')]
    for n,x,z,a,t,w in V:
        ev("([k,t])=>{const w=__game.weather;w.set(k);w.tod=t;w.rain=k=='rain'?1:0;w.fog=k=='fog'?1:0;w.wet=k=='rain'?1:0;w.bake?.()}",[w,t]); put(g,x,z,a,True)
        if n=='beach': sim(g,.4); g.keyboard.press('KeyG'); sim(g,3.2)
        ev("([x,z,a])=>{LU.pos.set(x,0,z);LU.yaw=a;__game.rider.pos.set(x,0,z);__game.camSet(a)}",[x,z,a]); sim(g,2.5); shot(g,'lk_'+n,False)
run(s,960,540,False,scale=1)
