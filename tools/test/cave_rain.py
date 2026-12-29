"""Rain and the cave: she stands under the rock in the entrance, inside, and looks out; the camera of the game. Counts every drop and splash under the roof. out/cave_rain.jpg"""
from strips import *
def fn(g):
    ev=g.evaluate; setup(g,.42,'rain'); ev("()=>{window.C_=S.c.sights.cave;const W=G.weather;W.rain=1;W.fall=1;W.cloud=W.base=1;W.wet=1;W.pin?.('rain')}"); I=[]
    # where she stands (x, z of the cave), which way she looks (z of the cave she faces), camera behind her
    for n,x,z,tx,tz in (('mouth in',.2,6.6,.2,-6),('mouth out',.2,6.6,.2,20),('edge in',.2,7.3,.2,-6),('middle out',.2,2,.2,20),('back',.6,-3.5,.6,-9),('outside in',.2,13,.2,-6)):
        ev("([x,z,tx,tz])=>{const p=C_.at(x,z),q=C_.at(tx,tz);R.pos.set(p[0],G.land.height(p[0],p[1]),p[1]);R.yaw=Math.atan2(q[0]-p[0],q[1]-p[1]);R.speed=0;window.YAW_=R.yaw}",[x,z,tx,tz])
        for k in range(70): ev("()=>{G.camSet(YAW_);G.weather.rain=1;G.weather.fall=1;G.weather.wet=1;G.step(1/30)}")
        I.append(grab(g)); ok(n,ev("([x,z])=>C_.dryAt?C_.dryAt(...C_.at(x,z)):null",[x,z])==(n!='outside in'))
    sheet('cave_rain',I,2,844); done()
if __name__=='__main__': run(fn,844,390)
