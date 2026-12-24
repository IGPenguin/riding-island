from play import *
from hu2 import close
import math
def fn(g):
    ev=g.evaluate; tour(g,.40,'sun',False); ev("()=>{window.G=__game;window.S=G.surv;for(const k of ['journal','hat','compass','stores','cloth','pot','bow','lasso'])delete S.done['got_'+k];for(const h of G.herd)h.pos.set(-200,0,150);S.cast.look()}")
    B=ev("()=>({b:S.cast.boxes.map(b=>[b.id,b.x,b.y,b.z]),n:[...S.cast.nestAt,S.cast.nest.position.y],w:S.wake0,j:S.cast.bookAt,h:S.cast.hatAt,r:S.cast.ropeXZ,a:S.cast.axeAt})"); print(json.dumps(B)); w=B['w']
    for k in ('a','r','j','h'): print(k,round(math.hypot(B[k][0]-w[0],B[k][1]-w[1])))
    for b in B['b']: print(b[0],round(math.hypot(b[1]-w[0],b[3]-w[1])))
    print('nest',round(math.hypot(B['n'][0]-w[0],B['n'][1]-w[1])))
    i=0
    for b in B['b']:
        x,y,z=b[1:]; ev("p=>{G.rider.pos.set(p[0]*.98,0,p[1]*.98)}",[x,z]); sim(g,.8); a=math.atan2(z,x)
        for d,h,t,f in ((6,1.7,-.5,45),(16,3.0,.6,45)): 
            X=x-math.cos(a+t)*d; Z=z-math.sin(a+t)*d; gy=ev("p=>G.land.height(...p)",[X,Z]); close(g,f'fi{i}',[x,y+ (1.2 if d>9 else .6),z],[X,gy+h,Z],f); i+=1
    x,z,y=B['n']; ev("p=>{G.rider.pos.set(p[0]+3,0,p[1]+3)}",[x,z]); sim(g,.8)
    close(g,'fi6',[x,y+1.3,z],[x+1.1,y+1.95,z+.9],45); close(g,'fi7',[x,y+1.0,z],[x+5,y+1.9,z+4],45)
import json
if __name__=='__main__': run(fn,w=640,h=420)
