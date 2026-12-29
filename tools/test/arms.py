"""Pictures of every weapon: models (close up, three sides), hand (carried, from three sides), stow (hip and back, cape and skirt, in the saddle), moves (a strip of each blow). arms.py models|hand|stow|ride|moves [id ...]"""
import sys
from strips import *
ALL=['cutlass','scimitar','machete','kukri','longsword','rapier','excalibur','pike','trident','boardaxe','pickaxe','mattock','warclub','crossbow','arbalest','hornbow','lavabow','buckler']
what=sys.argv[1] if len(sys.argv)>1 else 'models'; ids=sys.argv[2:] or ALL
ARM="""id=>{const W=S.weapons,w=S.ward.w;for(const k in S.items)if(/cutlass|scimitar|machete|kukri|longsword|rapier|excalibur|pike|trident|boardaxe|pickaxe|mattock|warclub|crossbow|arbalest|hornbow|lavabow|buckler/.test(k))S.items[k]=0;S.items.bow=0;S.items.axe=0;S.items.shovel=0;S.items.bolts=9;S.items.arrows=9;S.items[id]=1;if(id=='buckler'){S.items.cutlass=1;id='cutlass'}S.ward.equip?.(id);S.tool=id;S.flags.eased=1}"""
def place(g): T(g,"const w=G.wide(62,168);R.pos.set(w[0],0,w[1]);R.yaw=1;LU.pos.set(w[0]+30,0,w[1]);S.busy=0;G.input.stick=null")
def label(im,t): cv2.putText(im,t,(6,18),cv2.FONT_HERSHEY_SIMPLEX,.5,(0,0,0),3); cv2.putText(im,t,(6,18),cv2.FONT_HERSHEY_SIMPLEX,.5,(255,255,255),1); return im
def fn(g):
    setup(g); place(g); go(g,1); ev=g.evaluate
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
            ev(ARM,id); 
            if what=='stow': T(g,"S.tool='hands'")
            go(g,.9)
            for a,r,off,f in ((.5,2.6,[0,1.0,0],40),(-1.5,2.6,[0,1.0,0],40),(3.3,2.6,[0,1.0,0],40),(-.7,.75,[-.22,1.0,.2],40) if what=='hand' else (2.2,2.6,[0,1.0,0],40)): rcam(g,off,a,r,.15,f); I.append(label(grab(g),id))
        for i in range(0,len(I),24): sheet(f'arms_{what}{i//24}',I[i:i+24],8 if what=='stow' else 8,240)
    if what=='ride':
        I=[]; p=ev("()=>[R.pos.x,R.pos.z]"); mounted(g,p[0]+2,p[1],1)
        for id in ids:
            ev(ARM,id); go(g,.6)
            for a in (.6,-1.4,3.3): cam(g,True,a,3.4,1.5,.3,40); I.append(label(grab(g),id))
        for i in range(0,len(I),24): sheet(f'arms_ride{i//24}',I[i:i+24],6,300)
    if what=='moves':
        KIND=(sys.argv[3] if len(sys.argv)>3 else 'light,light2,heavy').split(',')
        for id in sys.argv[2].split(','):
            I=[]; ev(ARM,id); go(g,1)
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
run(fn,460,300 if what=='models' else 460,False,scale=1)
