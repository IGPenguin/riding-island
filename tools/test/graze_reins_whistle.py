from play import *
exec(open('cam.py').read().split("def s(g)")[0].split("import sys")[1])
import math
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g); K=g.keyboard; put(g,194,181,1.2,True); sim(g,.4); K.press('KeyG'); sim(g,2.2)
    def side(n,h=1.1,d=3.6,off=.3,a=1.57,fov=48):
        p=ev("[LU.pos.x,LU.pos.y,LU.pos.z,LU.yaw]"); y=p[3]+a; f=(math.sin(p[3]),math.cos(p[3])); cx,cz=p[0]+f[0]*off,p[2]+f[1]*off; cam(g,cx+math.sin(y)*d,p[1]+h+.3,cz+math.cos(y)*d,cx,p[1]+h,cz,fov); shot(g,n,False)
    ev("()=>{LU.graze=0}"); sim(g,.4); side('gz0'); 
    for i in range(80):
        sim(g,.25)
        if ev("LU.graze")>.97: break
    sim(g,1); print('graze',ev("LU.graze"),i); side('gz1'); side('gz2',1.3,3.0,1.0,.0); side('gz3',1.5,2.6,.9,.6)
    K.press('KeyG'); sim(g,2.5); put(g,192,177,.6,False); sim(g,8); side('gz4',.9,3.4)
    K.press('KeyQ'); sim(g,.5); p=ev("[__game.rider.pos.x,__game.rider.pos.y,__game.rider.pos.z,__game.rider.yaw]"); cam(g,p[0]+math.sin(p[3]+.5)*1.5,p[1]+1.6,p[2]+math.cos(p[3]+.5)*1.5,p[0],p[1]+1.4,p[2],42); shot(g,'gz5',False)
run(s,844,480,True)
