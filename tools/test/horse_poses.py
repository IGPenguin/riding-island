# her arms with animals and in the saddle: numbers and two pictures each. args: names to run only some
import sys,os; WANT=sys.argv[1:]; sys.argv=['x']
from strips import *
import joints,horses
A=[ # name, before, every frame, times
 ('pet_L',"at(LU,.62,.95,1);S.pet(LU)",'',(.6,1.0)),('pet_R',"at(LU,-.62,.95,-1);S.pet(LU)",'',(.6,1.0)),('pet_goat',"const q=G.animals.goats[0];q.pos.set(R.pos.x+Math.sin(R.yaw)*.75,0,R.pos.z+Math.cos(R.yaw)*.75);q.yaw=R.yaw+1.57;q.goal=null;q.wait=9;S.pet(q)",'',(.6,1.0)),
 ('groom_mid',"at(LU,.85,0,1);S.care.start(LU)","const c=S.care.g;if(c){c.u=-.1+.2*Math.sin(T*3);c.v=1.25}",(.9,1.4)),('groom_low',"at(LU,.85,0,1);S.care.start(LU)","const c=S.care.g;if(c){c.u=.5;c.v=.85}",(.9,)),('groom_top',"at(LU,.85,0,1);S.care.start(LU)","const c=S.care.g;if(c){c.u=-.4;c.v=1.55}",(.9,)),
 ('lead',"LU.pos.set(R.pos.x-Math.sin(R.yaw)*1.6-1,0,R.pos.z-Math.cos(R.yaw)*1.6);S.leads.take(LU,true)","G.input.stick={id:1,x:0,y:0,dx:0,dy:-.6}",(1.2,1.6)),('lead_torch',"S.torchOn=true;LU.pos.set(R.pos.x-Math.sin(R.yaw)*1.6-1,0,R.pos.z-Math.cos(R.yaw)*1.6);S.leads.take(LU,true)","G.input.stick={id:1,x:0,y:0,dx:0,dy:-.6}",(1.4,)),
 ('hug',"const N=S.hens,b=N.make(1,R.pos.x+.8,R.pos.z,{tame:1,name:'Dotty'});N.lift(b)",'',(1.0,3.4)),
 ('mount',"at(LU,.95,.1,1);G.input.tap.mount=1",'',(.25,.5,.75,1.0,1.3)),('ride',"up()",'',(.5,)),('trot',"up()","G.input.stick={id:1,x:0,y:0,dx:0,dy:-.7}",(1.6,1.75)),('gallop',"up()","G.input.stick={id:1,x:0,y:0,dx:0,dy:-1};G.input.toggleGallop=true",(2.4,2.55)),('turn',"up()","G.input.stick={id:1,x:0,y:0,dx:T>1.2?.8:0,dy:-.6}",(1.9,)),
 ('ride_torch',"up();S.torchOn=true","G.input.stick={id:1,x:0,y:0,dx:0,dy:-.7}",(1.6,)),('ride_pet',"up();S.pet(LU)",'',(.7,1.1)),('ride_aim',"up();S.tool='bow'","G.input.lasso=true",(1.2,)),('ride_stone',"up();S.tool='stone'","G.input.lasso=T<1.2",(1.0,1.27,1.4)),('ride_whistle',"up()","S.hands.wh=.6",(.8,)),('dismount',"up();DM=1","if(DM&&T>.3){DM=0;G.input.tap.mount=1}",(.5,.75,1.0,1.25))]
def fn(g):
    setup(g); g.evaluate(horses.SET); T(g,"document.body.classList.add('photo');S.save=()=>{};Object.assign(S.items,{axe:0,shovel:0,bow:1,arrows:20,lasso:1,torch:1,stone:20,coconut:5,rod:0,brush:1});G.weather.auto=false;window.P0=[R.pos.x,R.pos.z];window.DM=0;for(const h of A)if(h!==LU)h.pos.x+=900;window.at=(H,side,along,s)=>{H.yaw=R.yaw;H.speed=0;const y=R.yaw;R.yaw=y-1.57*s;H.pos.set(R.pos.x-Math.cos(y)*side+Math.sin(y)*-along*0,0,R.pos.z+Math.sin(y)*side);H.pos.x-=Math.sin(y)*along;H.pos.z-=Math.cos(y)*along;H.arrived=9;H.motion.life.act=null};window.up=()=>{G.input.stick=null;at(LU,.95,.1,1);G.input.tap.mount=1;for(let i=0;i<200;i++)G.step(1/50)}"); joints.install(g); rows=[]
    for n,once,each,ts in A:
        if WANT and not any(n.startswith(w) for w in WANT): continue
        T(g,"if(G.mode==='ride'){G.input.stick=null;LU.speed=0;G.input.tap.mount=1;for(let i=0;i<200;i++)G.step(1/50)}S.care.stop?.(1);if(S.hens.held)S.hens.free?S.hens.free(S.hens.held):0;S.hens.held=null;if(LU.lead)S.leads.free(LU.lead,true);S.torchOn=false;S.tool=null;G.input.lasso=false;S.toss.on=S.toss.go=null;S.toss.arm=0;S.busy=S.swing=0;S.petting=null;S.panel=null;G.input.toggleGallop=false;G.input.stick=null;S.hands.wh=0;S.hands.ge=null;S.hands.geT=99;LU.pos.set(P0[0]+30,0,P0[1]);LU.speed=0;LU.act=null;R.pos.set(P0[0],0,P0[1]);R.yaw=.4;R.speed=0"); go(g,.5,None)
        g.evaluate("([o,e])=>{window.TT=0;window.EACH=new Function('T',e);new Function(o)()}",[once,each])
        for x in ts:
            g.evaluate("t=>{while(TT<t-1e-6){TT+=1/60;EACH(TT);G.step(1/60)}}",x)
            print(f'{n:13s} {x:4.2f}',g.evaluate("()=>[0,1].map(i=>{const c=R.cmd[i],a=R.angles(i),f=n=>a[n].toFixed(0).padStart(4);return (i?'L ':'R ')+(c.to?'join ':c.q?'hold ':'swing')+` flex${f('flex')} rad${f('rad')} sup${f('sup')} el${f('el')} rot${f('rot')} back${f('back')} in ${a.in.toFixed(1)}`}).join(' | ')+' '+G.mode+' '+R.act"))
            a=[]; ride_=n.startswith(('ride','trot','gallop','turn','mount','dis'))
            if G_(g)=='trans' or n.startswith(('mount','dis')):
                q=g.evaluate('()=>{const y=LU.yaw,l=[Math.cos(y),-Math.sin(y)],f=[Math.sin(y),Math.cos(y)],p=LU.pos;return [p.x+l[0]*.4,p.y+1.35,p.z+l[1]*.4,l,f]}')
                for b in (-1.6,1.2): look(g,q[:3],[q[0]+q[3][0]*2.6+q[4][0]*b,q[1]+.5,q[2]+q[3][1]*2.6+q[4][1]*b],46); a.append(grab(g))
            else:
              for s in ((.55,-.75) if not n.startswith(('pet','groom')) else (.9,2.6) if n!='pet_R' else (-.9,-2.6)): rcam(g,[0,1.15,.1] if G_(g)=='walk' else [0,.45,.25],s,3.0 if ride_ else 2.7,.35,40); a.append(grab(g))
            i=np.hstack(a); cv2.rectangle(i,(0,0),(i.shape[1],22),(20,20,20),-1); cv2.putText(i,f'{n} {x:.2f}',(6,16),cv2.FONT_HERSHEY_SIMPLEX,.5,(255,255,255),1,cv2.LINE_AA); rows.append(i)
            if len(rows)%20==0: sheet(f'h{len(rows)//20-1}',rows[-20:],5)
    k=len(rows)//20*20
    if len(rows)>k: sheet(f'h{k//20}',rows[k:],5)
def G_(g): return g.evaluate("()=>G.mode")
run(fn,240,330,False,None,1)
