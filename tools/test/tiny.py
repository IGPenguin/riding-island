# a butterfly on her hand, a hermit crab on her palm, a lizard and the tail it leaves, and what the tail is good for
import sys; sys.argv=['x']
from strips import *
import horses,joints
def fn(g):
    ev=g.evaluate; setup(g); ev(horses.SET); T(g,"S.save=()=>{};document.body.classList.add('photo');A.forEach(h=>h.pos.x+=900);Object.assign(S.items,{axe:1,bow:0,lasso:0,torch:0,rod:1});S.tool=null;window.Y=S.tiny;G.weather.auto=false;S.hands.geT=99"); joints.install(g); lab=lambda: ev("()=>S.action()?.label")
    ang=lambda: ev("()=>[0,1].map(i=>{const a=R.angles(i);return ['flex','rad','sup','el','rot'].map(k=>k+' '+a[k].toFixed(0)).join(' ')}).join(' | ')+' '+R.act")
    def pic(n,a=.45,r=1.5,y=1.25,up=.15,f=34): rcam(g,[0.05,y,.2],a,r,up,f); shot(g,n)
    T(g,"G.input.stick=null;R.speed=0;C.wild?0:0;const F=S.c.wild.flies;F.forEach((f,i)=>{f.p.set(R.pos.x+3+i*.2,R.pos.y+1,R.pos.z+4);f.g=1})".replace("C.wild?0:0;","")); go(g,3); t0=0; st=[]
    for i in range(60):
        go(g,.25); s=ev("()=>Y.fly?.her||0"); st.append(s)
        if s==1 and st.count(1)==3: pic('b0')
        if s==2 and st.count(2)==4: pic('b1'); pic('b2',.2,.75,1.18,.12,30); pic('b3',-.7,2.6,1.1,.1,40); print('butterfly sits after',3+i*.25,'s',ang())
        if s==2 and st.count(2)>8: break
    stick(g,.6); go(g,.3); print('she moves: on hand',ev("()=>Y.fly?1:0"),'hand up',ev("()=>Y.up.toFixed(2)")); T(g,"G.input.stick=null")
    # hermit crab
    T(g,"const a=2.1,r=G.land.shoreR(a)-9;R.pos.set(Math.cos(a)*r,0,Math.sin(a)*r);R.yaw=1;G.camSet(1)"); go(g,1); T(g,"window.HC=S.c.wild.herms[0];HC.p.set(R.pos.x+Math.sin(R.yaw)*.9,R.pos.y,R.pos.z+Math.cos(R.yaw)*.9);HC.yaw=HC.wy=0;HC.t=9;HC.go=0"); go(g,.3); a=lab(); T(g,"G.input.tap.act=1"); go(g,.35); pic('h0',.5,2.4,.8,.3,44); go(g,1.0); pic('h1'); print('crab:',a,'|',ang(),'hide',ev("()=>HC.hide.toFixed(2)")); go(g,1.9); pic('h2',.25,.75,1.18,.18,30); print('later hide',ev("()=>HC.hide.toFixed(2)")); go(g,3.3); print('after',ev("()=>[!!Y.held,!!HC.held,Math.hypot(HC.p.x-R.pos.x,HC.p.z-R.pos.z).toFixed(2)]"))
    # lizard: creeping up works, running does not
    for run_ in (1,0):
        T(g,"window.LZ=S.c.wild.lizs[0];R.pos.set(P0?P0[0]:210,0,P0?P0[1]:100)".replace("P0?P0[0]:210","210").replace("P0?P0[1]:100","100")); T(g,"R.yaw=0;R.speed=0;G.camSet(0)"); go(g,.3); T(g,"LZ.p.set(R.pos.x,0,R.pos.z+4.5);LZ.run=0;LZ.t=30;LZ.cut=0;LZ.v=0;LZ.push=0"); stick(g,1 if run_ else .35,False,0); fled=None
        for i in range(120):
            go(g,.05,0); d,r=ev("()=>[Math.hypot(LZ.p.x-R.pos.x,LZ.p.z-R.pos.z),LZ.run]")
            if r>0: fled=round(d,2); break
            if d<1.55: break
        T(g,"G.input.stick=null"); print('lizard, she','runs' if run_ else 'creeps','- fled at' if fled else '- close enough at',fled or round(d,2))
    T(g,"S.tool=null;S.items.axe=0"); go(g,.4); a=lab(); T(g,"S.flags.tailed=0;G.input.tap.act=1"); go(g,1.1); p=ev("()=>Y.tail?[Y.tail.m.position.x,Y.tail.m.position.y,Y.tail.m.position.z]:null"); print('lizard:',a,'tail',p)
    if p: look(g,p,[p[0]+.35,p[1]+.45,p[2]+.4],36); shot(g,'l0'); go(g,.15); look(g,p,[p[0]+.35,p[1]+.45,p[2]+.4],36); shot(g,'l0b')
    go(g,.3); T(g,"R.pos.set(Y.tail.m.position.x,0,Y.tail.m.position.z-.9);R.yaw=0"); go(g,.4); b=lab(); T(g,"G.input.tap.act=1"); go(g,.8); ok('the tail stays, and is picked up',ev("()=>S.items.tail>0"),b)
    T(g,"LZ.p.set(R.pos.x,0,R.pos.z+.9);LZ.run=0;LZ.t=30;LZ.v=0;Math.random0=Math.random;Math.random=()=>.3;Y.grab(LZ);Math.random=Math.random0"); go(g,1.2); pic('l1'); pic('l2',.25,.75,1.18,.18,30); ok('a lizard in her hand',ev("()=>Y.held?.k")=='liz'); print('caught',ang(),'cut',ev("()=>LZ.cut")); go(g,5); print('let go',ev("()=>[!!Y.held,LZ.held]"))
    T(g,"S.items.tail=1;S.fish.bait=0"); print('deed',ev("()=>S.deeds.got.small||S.flags.bfly&&S.flags.hermit&&S.flags.lizard"))
    done()
run(fn,560,460,False,None,1)
