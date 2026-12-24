# every pose of her arms, one after another: the angles in numbers and two pictures each. args: names to run only some
import sys,os; WANT=sys.argv[1:]; sys.argv=['x']
from strips import *
import joints,horses
P=[] # name, once, every frame, times
def add(n,once='',each='',ts=(.8,)): P.append((n,once,each,ts))
N="S.tool=null;"
for t in ('axe','shovel','rod','lasso','coconut','stone','bow'): add('hold_'+t,f"S.tool='{t}'")
add('torch',N+"S.torchOn=true"); 
add('aim',"S.tool='bow'","G.input.lasso=T<1.6",(.5,1.4,1.68,1.85)); add('aim_up',"S.tool='bow';G.camSet(UPY,-.5)","G.input.lasso=true",(1.4,))
for k in ('coconut','stone'): add('toss_'+k,f"S.tool='{k}'","G.input.lasso=T<1.2",(.4,1.1,1.26,1.32,1.45,1.6))
for n,p in (('up',-.5),('flat',.35),('down',.62)): add('stone_'+n,f"S.tool='stone';window.CP=S.c.pitch;S.c.pitch=()=>{p}","G.input.lasso=T<1.2",(.4,1.1,1.24,1.30,1.45))
add('coconut_up',"S.tool='coconut';window.CP=S.c.pitch;S.c.pitch=()=>-.5","G.input.lasso=T<1.2",(.4,1.1,1.3))
add('toss_torch',"S.tool='stone';S.torchOn=true","G.input.lasso=T<1.2",(1.1,1.3,1.5))
TG="S.target={x:R.pos.x+Math.sin(R.yaw)*.95,z:R.pos.z+Math.cos(R.yaw)*.95,y:R.pos.y+%s,r:.18,d:.95,low:%d,hit(){}};"
add('chop',"S.tool='axe'","if(!W.a&&T>.5){W.a=1;S.strike('axe');"+TG%('1.0',0)+"}",(.62,.78,.9,.98,1.05,1.2,1.35)); add('chop_low',"S.tool='axe'","if(!W.a&&T>.5){W.a=1;S.strike('axe');"+TG%('.25',1)+"}",(.62,.78,.9,.98,1.05,1.2,1.35)); add('chop_torch',"S.tool='axe';S.torchOn=true","if(!W.a&&T>.5){W.a=1;S.strike('axe');"+TG%('1.0',0)+"}",(.78,.98,1.2))
add('dig',"S.tool='shovel'","if(!W.a&&T>.5){W.a=1;S.spade(R.pos.x+Math.sin(R.yaw)*.9,R.pos.z+Math.cos(R.yaw)*.9,()=>{})}",(.7,.95,1.1,1.35,1.55,1.75))
add('punch',N,"if(!W.a&&T>.5){W.a=1;S.strike('punch')}",(.6,.72,.85)); add('shake',N,"if(!W.a&&T>.5){W.a=1;S.strike('punch');"+TG%('1.2',0)+"S.target.d=.68}",(.6,.72,.85))
add('whistle',N,"S.hands.wh=.6"); add('organ',N,"if(!W.a){W.a=1;S.hunt.tune=7.5}",(.9,1.6)); add('eat',N,"if(!W.a&&T>.3){W.a=1;S.hands.eat('#f2d06a')}",(.6,.9))
for n,x,y,how in (('low',.5,.05,'take'),('mid',.5,.9,'take'),('high',.4,1.7,'take'),('give',.6,1.1,'give'),('open',.55,.4,'open')): add('reach_'+n,N,f"if(!W.a&&T>.4){{W.a=1;S.hands.take(R.pos.x+Math.sin(R.yaw)*{x},R.pos.y+{y},R.pos.z+Math.cos(R.yaw)*{x},()=>{{}},'{how}')}}",(.58,.63))
add('reach_torch',N+"S.torchOn=true","if(!W.a&&T>.4){W.a=1;S.hands.take(R.pos.x+Math.sin(R.yaw)*.5,R.pos.y+.05,R.pos.z+Math.cos(R.yaw)*.5,()=>{},'take')}",(.61,))
add('read',N,"S.panel='page'"); add('read_axe',"S.tool='axe'","S.panel='page'")
for k,L in (('far',3.6),('hat',1.9),('wipe',2.3),('shiver',5.2),('fire',7.5),('hips',6.5),('hair',3.6),('stretch',3.4)): add('wait_'+k,N+("S.builds.push(window.FI={id:'fire',fuel:9,x:R.pos.x+Math.sin(R.yaw)*1.2,z:R.pos.z+Math.cos(R.yaw)*1.2,old:1});const U=S.update;S.update=function(...a){const i=S.builds.indexOf(FI);if(i>=0)S.builds.splice(i,1);U.apply(S,a);if(i>=0)S.builds.push(FI)};S.update.U=U" if k=='fire' else ''),f"if(!S.hands.ge||S.hands.ge.k!=='{k}')S.hands.ge={{k:'{k}',t:{L*.3},len:{L}}}",(.6,L*.35))
add('glass',N+"S.glass.have=true;S.glass.on=true",'',(.25,.9))
add('perch',N,"S.bird.offer={t:T,hand:true,by:2};S.bird.eating=()=>{}")
for f in ('power','fly','wait','fight','land'): add('fish_'+f,"S.tool='rod';S.fish.update=()=>{};S.fish.pw=.8",f"S.fish.on='{f}';S.fish.t={'T*.6' if f in('fly','land') else 'T'};S.fish.down=1",(.4,.9))
add('drink',N,"S.drink.on={p:FR3(.5),y:R.pos.y-.02,t:T,yaw:R.yaw,n:0,x:R.pos.x,z:R.pos.z};",(.5,1.1,1.6))
FC="S.c.combo=()=>({type:'%s',t:T,bal:0,prog:.4,target:{pos:FR3(4),neck:null},id:1})"
add('rope_swing',"S.tool='lasso'",FC%'swing',(.5,.6,.7,.8)); add('rope_fling',"S.tool='lasso'",FC%'fly',(.05,.12,.25,.5)); add('rope_pull',"S.tool='lasso'",FC%'rope'+";S.c.input.pull=T>.5",(.4,1.1)); add('rope_haul',"S.tool='lasso'",FC%'haul'+";S.c.input.pull=T>.5",(.4,1.1))
SEAT="()=>[R.pos.x,R.pos.z]"
def fn(g):
    setup(g); T(g,"S.save=()=>{};Object.assign(S.items,{axe:1,shovel:1,bow:1,arrows:20,lasso:1,torch:1,stone:20,coconut:5,rod:1});window.C0=S.c.combo;window.FU=S.fish.update;window.BE=S.bird.eating;window.FR3=d=>new G.V(R.pos.x+Math.sin(R.yaw)*d,R.pos.y,R.pos.z+Math.cos(R.yaw)*d);G.weather.auto=false;for(const h of G.herd)h.pos.x+=900"); joints.install(g); rows=[]
    for n,once,each,ts in P:
        if WANT and not any(n.startswith(w) for w in WANT): continue
        T(g,"if(window.CP){S.c.pitch=CP;CP=null}S.c.combo=C0;S.fish.update=FU;S.bird.eating=BE;S.bird.offer=null;S.fish.on=null;S.drink.on=null;S.panel=null;S.glass.on=false;S.hands.ge=null;S.hands.geT=99;S.hands.wh=0;S.hands.eatT=0;S.hands.reach=null;S.hunt.tune=0;S.torchOn=false;S.tool=null;G.input.lasso=false;S.toss.on=S.toss.go=null;S.toss.arm=0;S.busy=S.swing=0;S.petting=null;S.c.input.pull=false;if(S.update.U)S.update=S.update.U;if(window.FI){S.builds.splice(S.builds.indexOf(FI),1);FI=null}G.input.stick=null;R.pos.set(410,0,100);R.yaw=2.2;R.speed=0;window.UPY=2.2;G.camSet(2.2)"); go(g,.8,2.2)
        g.evaluate("([o,e])=>{window.W={};window.TT=0;window.EACH=new Function('T',e);new Function(o)()}",[once,each])
        t=0
        for k,x in enumerate(ts):
            g.evaluate("t=>{while(TT<t-1e-6){TT+=1/60;EACH(TT);G.camSet(2.2);EACH(TT);G.step(1/60)}}",x)
            print(f'{n:13s} {x:4.2f}',g.evaluate("()=>[0,1].map(i=>{const c=R.cmd[i],a=R.angles(i),f=n=>a[n].toFixed(0).padStart(4);return (i?'L ':'R ')+(c.to?'join ':c.q?'hold ':'swing')+` flex${f('flex')} rad${f('rad')} sup${f('sup')} el${f('el')} rot${f('rot')} back${f('back')} in ${a.in.toFixed(1)}`}).join(' | ')+' '+R.act"))
            a=[]
            for s in (.55,-.75): rcam(g,[0,1.15,.1],s,2.5,.12,40); a.append(grab(g))
            i=np.hstack(a); cv2.rectangle(i,(0,0),(i.shape[1],22),(20,20,20),-1); cv2.putText(i,f'{n} {x:.2f}',(6,16),cv2.FONT_HERSHEY_SIMPLEX,.5,(255,255,255),1,cv2.LINE_AA); rows.append(i)
            if len(rows)%20==0: sheet(f'p{len(rows)//20-1}',rows[-20:],5)
    k=len(rows)//20*20
    if len(rows)>k: sheet(f'p{k//20}',rows[k:],5)
run(fn,240,330,False,None,1)
