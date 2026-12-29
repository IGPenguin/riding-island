"""Stroking a horse from its left and from its right, with a bow in hand: a film of each side. The bow has to be out of the hand that strokes."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from strips import *
def fn(g):
    setup(g); ev=g.evaluate; J=lambda js: T(g,js)
    J("const w=G.wide(200,86);window.P0=[w[0],w[1]];S.items.bow=1;S.items.arrows=5;S.items.hornbow=1")
    for tool in ('bow','hornbow','hands'):
        for side,nm in ((1,'left'),(-1,'right')):
            J(f"S.petting=null;S.busy=0;S.tool='{tool}';LU.pos.set(P0[0],G.land.height(...P0),P0[1]);LU.yaw=0;LU.speed=0;R.pos.set(P0[0]+{side}*1.0,0,P0[1]+.8);R.yaw={-side}*Math.PI/2;R.speed=0"); go(g,1.2,0); J("S.pet(LU)")
            ims=[]
            for i in range(6): go(g,.28,0); rcam(g,[0,1.25,.25],math.pi*(.80 if i%2 else -.70),2.3,.35,40); ims.append(grab(g))
            sheet(f'stroke_{tool}_{nm}',ims,6,330)
if __name__=='__main__': run(fn,700,700,False,None,1)
