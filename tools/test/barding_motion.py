"""Armour, saddlebags and the camp pack on a moving horse: gallop, grazing, jump, rearing, lying down, a foal, a mare in foal, wet, night, with everything else she can wear.
WHAT="gallop graze jump rear lie foal mare wet night all pack" picks some, TIER=1..3 the armour."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from strips import *
WHAT=os.environ.get('WHAT','gallop graze jump rear lie foal mare wet night all pack').split(); TIER=int(os.environ.get('TIER','3'))
def fn(g):
    setup(g); ev=g.evaluate; J=lambda js: T(g,js); J("const w=G.wide(200,86);window.P0=[w[0],w[1]];S.c.setFriend(LU);LU.bond=200;S.ward.all=true;S.bond.update=()=>{}")
    tack=lambda **k: J("LU.tack("+json.dumps({**dict(s=1,b=1,k=0,c=1,sb=1,ar=TIER),**k})+")")
    def stand():
        J("G.input.stick=null;LU.pos.set(P0[0],G.land.height(...P0),P0[1]);LU.yaw=0;LU.act=null;LU.wait=999;LU.graze=0;LU.speed=0;LU.fed=1;R.pos.set(P0[0]+9,0,P0[1]-9);G.camSet(0)"); go(g,1)
    def film(name,n,dt,side=math.pi/2,r=6,y=1.2,up=.3,cols=4,w=420,cy=0,f=38,step=None):
        ims=[]
        for i in range(n): step and step(i); go(g,dt,cy); cam(g,True,side,r,y,up,f); ims.append(grab(g))
        sheet(name,ims,cols,w)
    def views(name,r=3.4):
        ims=[]
        for a,y,up in ((1.57,1.25,.2),(.45,1.5,.3),(2.5,1.35,.6),(math.pi,1.4,.8),(-1.2,1.3,.3),(0,1.6,.5)): cam(g,True,a,r,y,up); ims.append(grab(g))
        sheet(name,ims,3,560)
    tack(); stand()
    if 'pack' in WHAT:
        tack(ar=0); J("S.camp.packed=[{id:'tent',x:0,z:0,yaw:0,f:0,fuel:0},{id:'fire',x:1,z:1,yaw:0,f:0,fuel:0},{id:'bed',x:2,z:0,yaw:0,f:0,fuel:0}];S.done.got_pot=1;S.camp.saddle()"); go(g,.5); views('pack'); tack(); J("S.camp.saddle()"); go(g,.3); views('pack_armour')
    if 'all' in WHAT:
        J("S.camp.packed=[];S.camp.saddle()"); tack(k=1); J("LU.wearGarland(S.c.bloom);LU.mf=1;LU.bloomG=S.c.bloom;LU.wearMane(S.c.bloom)"); go(g,.5); views('all')
        J("LU.wearGarland(0);LU.mf=0;LU.wearMane(0)")
    if 'graze' in WHAT:
        tack(); stand(); film('graze',4,.6,r=4.6,step=lambda i: J("LU.graze=1;LU.act=null;LU.fed=.3")); cam(g,True,.5,3.2,.9,.5); shot(g,'graze_front',False); J("LU.graze=0")
    if 'lie' in WHAT:
        tack(); stand(); J("LU.bond=40;LU.task={k:'lie',T:60,t:0}"); go(g,7); views('lie',4.2); J("LU.task=null;LU.motion.life.lieW=0;LU.bond=200"); go(g,4)
    if 'rear' in WHAT:
        tack(); stand(); J("LU.rearT=0"); film('rear',8,.28,r=6)
    if 'wet' in WHAT: tack(); stand(); J("LU.uWet&&(LU.uWet.value.w=1)"); views('wet')
    if 'foal' in WHAT:
        J("window.F=G.herd.find(h=>h!==LU);F.tame=true;F.wild=false"); print('foal',ev("()=>{const L=window.LU;try{L.setAge?.(1.2)}catch(e){return String(e)};return [L.age,L.size]}"))
    if 'mare' in WHAT:
        tack(); stand(); J("LU.uBelly&&(LU.uBelly.value=1)"); views('mare'); J("LU.uBelly&&(LU.uBelly.value=0)")
    if 'gallop' in WHAT or 'jump' in WHAT:
        tack(); stand(); J("LU.wait=0;LU.bond=200"); mounted(g,*ev("()=>P0"),0); stick(g,1,True,0); go(g,3,0); film('gallop',8,.055,r=6.5,y=1.3); film('gallop_back',4,.07,side=2.6,r=5,y=1.5,up=.7)
        if 'jump' in WHAT: J("G.input.tap.jump=1"); film('jump',8,.09,r=6.5,y=1.5)
        J("G.input.stick=null")
    if 'night' in WHAT: J("G.weather.tod=.95;G.weather.bake()"); go(g,.5); views('night')
if __name__=='__main__': run(fn,760,560,False,None,1)
