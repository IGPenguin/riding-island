from strips import *
# what she does while waiting, what a horse does by itself, two horses together, and firelight at 1, 2 and 4 metres
def fn(g):
    setup(g); T(g,"R.pos.set(296,0,151);R.yaw=1;G.camSet(1);LU.pos.set(-600,0,600);S.tool=null;S.dirty=true"); go(g,1.5); a=[]
    for k,L in (('far',3.6),('wipe',2.3),('shiver',5.2),('hips',6.5),('hair',3.6),('stretch',3.4),('hat',1.9)): T(g,f"H.ge={{k:'{k}',t:0,len:{L}}}"); go(g,L*.5); rcam(g,[0,1.15,0],.5,2.0,.15,42); a.append(grab(g)); T(g,"H.ge=null;H.geT=9"); go(g,.9)
    sheet('living_her',a,7,230); a=[]
    T(g,"R.pos.set(284,0,151);R.yaw=1.57;const b=G.herd.find(h=>h.id===5);window.LU=b;b.pos.set(296,0,151);b.home.copy(b.pos);b.yaw=0;b.scare=0;b.wait=99"); go(g,.5,1.57)
    for k,L in (('paw',3.9),('flank',2.6),('yawn',3.4),('shake',1.9)):
        T(g,f"LU.task={{k:'watch',t:0,n:99,T:99,y:LU.yaw}};LU.motion.do('{k}')")
        for i in range(2): go(g,L/3.2,1.57); cam(g,True,-1.2,5.0,1.1,.4,42); a.append(grab(g))
        go(g,1.5,1.57)
    T(g,"LU.task={k:'roll',t:0,n:0,T:17}"); go(g,3.1,1.57)
    for i in range(24): go(g,.6,1.57); cam(g,True,-1.2,5.0,.7,.9,42); a.append(grab(g))
    sheet('living_horse',a,8,200); a=[]
    T(g,"window.O2=G.herd.find(h=>h.id===3);O2.pos.set(302,0,155);O2.home.copy(O2.pos);O2.yaw=0;O2.scare=0;LU.task={k:'groom',o:O2,side:1,T:30,a:1,t:0,n:0};O2.task={k:'groom',o:LU,side:1,T:30,a:0,t:0,n:0}"); go(g,14,1.57)
    for i in range(3): go(g,2,1.57); hcam(g,'Head',[0,0,0],1.57+i*.9,5,.8,42); a.append(grab(g))
    T(g,"G.weather.tod=.92;G.weather.bake();S.place('fire',302,177,0,400);LU.pos.set(-600,0,600)")
    for d in (1.0,2.0,4.0): T(g,f"R.pos.set(302-Math.sin(.9)*{d},0,177-Math.cos(.9)*{d});R.yaw=.9;H.ge=null;H.geT=99"); go(g,2.2,.9); rcam(g,[0,1.3,.05],.6,1.4,.0,34); a.append(grab(g))
    sheet('living_more',a,6,260)
if __name__=='__main__': run(fn,w=380,h=340,scale=1.3)
