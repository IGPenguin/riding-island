"""Pictures of every weapon: models (close up, three sides), hand (carried, from three sides), stow (hip and back, cape and skirt, in the saddle), moves (a strip of each blow). acts (guard, dodge, roll, hurt, fall, bandage ...). arms.py models|hand|stow|ride|rides|moves|acts|steps|joints [id ...]"""
import sys
from fight import *
ALL=['cutlass','scimitar','goldscimitar','royalsword','machete','kukri','longsword','rapier','excalibur','pike','trident','boardaxe','pickaxe','mattock','warclub','crossbow','arbalest','hornbow','lavabow','buckler','kiteshield']
what=sys.argv[1] if len(sys.argv)>1 else 'models'; ids=sys.argv[2:] or ALL
def label(im,t): cv2.putText(im,t,(6,18),cv2.FONT_HERSHEY_SIMPLEX,.5,(0,0,0),3); cv2.putText(im,t,(6,18),cv2.FONT_HERSHEY_SIMPLEX,.5,(255,255,255),1); return im
def fn(g):
    setup(g); field(g); go(g,1); ev=g.evaluate
    if what=='models':
        p=ev("()=>{G.rider.root.updateMatrixWorld(true);const m=G.rider.pos;return [m.x+4,m.y+1.6,m.z]}"); I=[]
        ev("()=>{import('./src/weapons.js').then(m=>window.WM=m)}"); g.wait_for_function('window.WM')
        for id in ids:
            n=ev("""([id,p])=>{if(window.TM)G.scene.remove(TM);const m=TM=WM.makeWeaponMesh(id);G.scene.add(m);m.position.set(...p);m.rotation.set(0,0,0);m.updateMatrixWorld(true);let b=[9,-9];const v=new G.V();m.traverse(o=>{const q=o.geometry?.attributes.position;if(q)for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);const l=v.length()*Math.sign(v.y||1);b[0]=Math.min(b[0],v.y);b[1]=Math.max(b[1],v.y);b[2]=Math.max(b[2]||0,Math.abs(v.x),Math.abs(v.z))}});let t=0,d=0;m.traverse(o=>{if(o.isMesh){d++;t+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3}});return [...b,t,d]}""",[id,p])
            print(id,[round(x,2) for x in n]); cb=id in('crossbow','arbalest'); lo,hi=(-.36,.40) if cb else n[:2]; h=(hi-lo)/2+.03; row=[]
            for a,dst,at,f in ((1.45,3.0,0,.0),(.25,3.0,0,.0),(1.0,.62,-1,.12),(1.0,.62,1,.12)): # flat side, edge side, hilt, head
                T(g,"TM.rotation.set(0,0,0);TM.quaternion.setFromEuler(new TM.rotation.constructor(%f,0,-Math.PI/2));%s;TM.position.set(%f,%f,%f);TM.updateMatrixWorld(true)"%(a,"TM.rotation.set(%f,Math.PI/2,0,'YXZ');TM.rotateZ(%f)"%(0,a-1.2) if cb else "TM.rotateY(0)",p[0]-(lo+hi)/2,p[1],p[2]))
                q=[p[0]+at*(h-.17 if h>.3 else h*.4),p[1],p[2]]; d=h*dst if not at else .62; look(g,q,[q[0]+at*.05,q[1]+d*.25,q[2]+d],38); row.append(label(grab(g),id))
            I+=row
        for i in range(0,len(I),24): sheet(f'arms_models{i//24}',I[i:i+24],4,400)
    if what in('hand','stow'):
        I=[]
        for id in ids:
            arm(g,'cutlass+' if id=='buckler' else 'cutlass*' if id=='kiteshield' else id); 
            if what=='stow': T(g,"S.tool='hands'")
            go(g,.9)
            for a,r,off,f in ((.5,2.6,[0,1.0,0],40),(-1.5,2.6,[0,1.0,0],40),(3.3,2.6,[0,1.0,0],40),(-.7,.75,[-.22,1.0,.2],40) if what=='hand' else (2.2,2.6,[0,1.0,0],40)): rcam(g,off,a,r,.15,f); I.append(label(grab(g),id))
        for i in range(0,len(I),24): sheet(f'arms_{what}{i//24}',I[i:i+24],8 if what=='stow' else 8,240)
    if what=='ride':
        I=[]; p=ev("()=>[R.pos.x,R.pos.z]"); mounted(g,p[0]+2,p[1],1)
        for id in ids:
            arm(g,'cutlass+' if id=='buckler' else 'cutlass*' if id=='kiteshield' else id); go(g,.6)
            for a in (.6,-1.4,3.3): cam(g,True,a,3.4,1.5,.3,40); I.append(label(grab(g),id))
        for i in range(0,len(I),24): sheet(f'arms_ride{i//24}',I[i:i+24],6,300)
    if what=='moves':
        KIND=(sys.argv[3] if len(sys.argv)>3 else 'light,light2,heavy').split(',')
        for id in sys.argv[2].split(','):
            I=[]; arm(g,'cutlass+' if id=='buckler' else 'cutlass*' if id=='kiteshield' else id); go(g,1)
            for k in KIND:
                go(g,1.6); T(g,"S.weapons.combo=%d;S.vitals.stam=1;S.busy=0"%({'light2':1,'light3':2}.get(k,0)))
                if k=='jump': T(g,"G.input.tap.jump=1"); go(g,.2)
                if k=='roll': T(g,"S.combat.rollAttackT=.4")
                if k=='counter': T(g,"S.combat.guardCounterT=1")
                T(g,"S.weapons.attack(S.tool,{kind:'%s'})"%(k if k=='heavy' else 'light')); d=ev("()=>S.weapons.atk?.dur||.5"); n=8
                R0=[]
                for i in range(n):
                    go(g,d/n*1.12,None,d/n*1.12/3)
                    rcam(g,[0,1.05,.2],-1.35,3.0,.1,40); a=grab(g); rcam(g,[0,1.05,.2],2.6,2.8,.35,40); b=grab(g); R0.append((label(a,f'{id} {k} {i}'),b))
                I+=[x[0] for x in R0]+[x[1] for x in R0]
            sheet(f'arms_moves_{id}',I,8,200)
    if what=='rides': # blows from the saddle, at a canter
        I=[]; p=ev("()=>[R.pos.x,R.pos.z]"); mounted(g,p[0]+2,p[1],1); T(g,"S.combat.unlock()")
        for id in ids:
            arm(g,id); T(g,"G.input.mode='touch';G.input.stick={id:1,x:0,y:0,dx:0,dy:-1};G.input.toggleGallop=true"); go(g,1.2,1); T(g,"S.vitals.stam=1;S.weapons.attack(S.tool)"); d=ev("()=>S.weapons.atk?.dur||.7"); a=[]; b=[]; k=ev("()=>S.weapons.atk?.kind")
            for i in range(8): go(g,d/8*1.1,1,d/8/3*1.1); cam(g,True,-1.35,3.9,1.5,.2,40); a.append(label(grab(g),f'{id} {k} {i}')); cam(g,True,-.35,3.9,1.5,.5,40); b.append(grab(g))
            I+=a+b; go(g,1.2,1)
        for i in range(0,len(I),48): sheet(f'arms_rides{i//48}',I[i:i+48],8,200)
    if what=='steps': # round him, back from him; thrown dead from the saddle; run over by a bull
        I=[]; arm(g,'cutlass'); T(g,"G.input.mode='touch'")
        for n,x,y in (('left',-1,0),('right',1,0),('back',0,1),('back left',-.7,.7),('left to right',-1,0)):
            clear(g); field(g); foes(g,[['cutlass',3.2,0]]); T(g,"S.vitals.stam=1;S.combat.lockTarget(FOES[0]);G.input.stick={id:1,x:0,y:0,dx:%f,dy:%f}"%(x,y)); go(g,1.0); a=[]; b=[]
            for i in range(12):
                if n=='left to right' and i==2: T(g,"G.input.stick.dx=1")
                go(g,.05,None,.025); rcam(g,[0,.80,0],0,2.9,.1,40); a.append(label(grab(g),n+f' {i}')); rcam(g,[0,.80,0],-1.57,2.9,.1,40); b.append(grab(g))
            I+=a+b
        T(g,"G.input.stick=null"); sheet('arms_steps0',I,12,150); I=[]; clear(g); field(g); go(g,.5); p=ev("()=>[R.pos.x,R.pos.z]"); mounted(g,p[0]+2,p[1],1); T(g,"S.wake0=[R.pos.x,R.pos.z+4];S.camp.home=()=>null;S.vitals.hp=.05;S.vitals.invuln=0;S.vitals.hurt(.9,{x:R.pos.x+3,z:R.pos.z})")
        for i in range(24): go(g,.13); rcam(g,[0,.6,0],-1.1,4.2,.5,40); I.append(label(grab(g),f'thrown {i}'))
        go(g,3); T(g,"document.getElementById('fade').classList.remove('on')"); clear(g); field(g); arm(g,'cutlass'); go(g,1); T(g,"S.combat.rammed({x:R.pos.x+Math.sin(R.yaw),z:R.pos.z+Math.cos(R.yaw)})")
        for i in range(12): go(g,.08); rcam(g,[0,.8,0],-1.2,3.6,.3,40); I.append(label(grab(g),f'rammed {i}'))
        sheet('arms_steps1',I,12,150)
    if what=='joints': # does any of it bend her arms further than an arm goes?
        import joints; joints.install(g); T(g,"S.combat.inCombat=()=>true;document.body.classList.remove('photo')")
        for id in [i for i in ids if i not in('buckler','kiteshield')]:
            arm(g,id); go(g,.6)
            for js,t in (("S.weapons.combo=0;S.weapons.attack(S.tool)",1.4),("S.weapons.combo=1;S.weapons.attack(S.tool)",1.4),("S.weapons.combo=2;S.weapons.attack(S.tool)",1.4),("S.weapons.attack(S.tool,{kind:'heavy'})",1.6),("S.combat.guardCounterT=1;S.weapons.attack(S.tool)",1.2),("S.combat.rollAttackT=1;S.weapons.attack(S.tool)",1.2),("G.input.blockB=true",.7),("G.input.blockB=false;S.combat.startDodge(true)",1),("S.combat.startDodge(false)",.8)): T(g,"S.vitals.stam=1;S.vitals.exhausted=false;S.busy=0;R.act0=1;"+js); go(g,t)
        T(g,"S.vitals.hp=.4;S.items.bandage=1;S.vitals.heal()"); go(g,1.6); p=ev("()=>[R.pos.x,R.pos.z]"); mounted(g,p[0]+2,p[1],1); T(g,"G.input.stick={id:1,x:0,y:0,dx:0,dy:-1};G.input.toggleGallop=true")
        for id in ('cutlass','rapier','boardaxe','excalibur','pike'): arm(g,id); go(g,1,1); T(g,"S.vitals.stam=1;S.weapons.attack(S.tool)"); go(g,1.6,1)
        joints.report(g,30,25)
    if what=='acts':
        ACT={'guard':("G.input.blockB=true",.8,"G.input.blockB=false"),'hit':("G.input.blockB=true;S.combat._letGo=1e9;S.combat.interceptHit({pos:{x:R.pos.x+Math.sin(R.yaw),y:0,z:R.pos.z+Math.cos(R.yaw)}},.1)",.5,"G.input.blockB=false"),'dodgeL':("G.input.stick={id:1,x:0,y:0,dx:-1,dy:0};S.combat.startDodge(false)",.55,"G.input.stick=null"),'dodgeB':("S.combat.startDodge(false)",.55,""),'roll':("G.input.stick={id:1,x:0,y:0,dx:0,dy:-1};S.combat.startDodge(true)",.85,"G.input.stick=null"),
         'bandage':("S.items.bandage=2;S.vitals.hp=.4;S.vitals.heal()",1.5,""),'arrow':("S.vitals.hurt(.1,{x:R.pos.x+Math.sin(R.yaw)*5,z:R.pos.z+Math.cos(R.yaw)*5},{arrow:1})",.5,""),'pull':("S.vitals.pullArrow()",1.0,""),'hurtF':("S.vitals.invuln=0;S.vitals.hurt(.2,{x:R.pos.x+Math.sin(R.yaw),z:R.pos.z+Math.cos(R.yaw)})",.6,""),'hurtB':("S.vitals.invuln=0;S.vitals.hurt(.2,{x:R.pos.x-Math.sin(R.yaw),z:R.pos.z-Math.cos(R.yaw)})",.6,""),
         'fall':("S.vitals.invuln=0;S.vitals.hp=.05;S.vitals.hurt(.9,{x:R.pos.x+1,z:R.pos.z});window.KEEP=[R.pos.x,R.pos.z]",1.6,""),'rise':("S.vitals.dying.t=9;S.wake0=KEEP;document.getElementById('fade').classList.remove('on')",2.2,""),'jump':("G.input.tap.jump=1",.12,"S.weapons.attack(S.tool)"),'slam':("0",.95,""),'counter':("S.combat.guardCounterT=1;S.weapons.attack(S.tool)",.62,""),'rollhit':("S.combat.rollAttackT=.4;S.weapons.attack(S.tool)",.62,""),
         'choke':("S.tool='hands';S.combat.startTakedown(FOES[0],'choke')",1.3,""),'bind':("S.tool='hands';S.combat.startTakedown(FOES[0],'hogtie')",1.1,""),'riposte':("S.combat.startTakedown(FOES[0],'riposte',S.tool)",.85,"")}
        id=ids[0] if sys.argv[2:] else 'cutlass'; I=[]; arm(g,id); go(g,1); n=8
        for k in (sys.argv[3] if len(sys.argv)>3 else 'guard,hit,dodgeL,dodgeB,roll,bandage,arrow,pull,hurtF,hurtB,jump,slam,counter,rollhit,choke,bind,riposte,fall,rise').split(','):
            js,d,after=ACT[k]
            if k in('choke','bind','riposte'): clear(g); foes(g,[['cutlass',1.2,0]]); T(g,"FOES[0].yaw=R.yaw%s"%('+Math.PI' if k=='riposte' else ''))
            if k not in('slam','rise','pull'): arm(g,id); go(g,1.2); T(g,"S.vitals.stam=1;S.vitals.exhausted=false")
            T(g,"S.combat.inCombat=()=>true;"+js); a=[];b=[]
            for i in range(n):
                go(g,d/n,None,d/n/max(1,round(d/n*45))); rcam(g,[0,.95,.2],-1.35,3.2,.1,40); a.append(label(grab(g),f'{k} {i}')); rcam(g,[0,.95,.2],.4,3.2,.35,40); b.append(grab(g))
            if after: T(g,after)
            T(g,"delete S.combat.inCombat"); I+=a+b
        for i in range(0,len(I),n*6): sheet(f'arms_acts{i//(n*6)}',I[i:i+n*6],n,200)
run(fn,460,300 if what=='models' else 460,False,scale=1)
