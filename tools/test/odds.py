"""The odds and ends: cactus and pears, crabs with arrow and stone, a crate on the lasso, a turtle, a tumbleweed, clams, a torch and a snake, a hen in her arms"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import horses; from play import *
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev(horses.SET); ev("""()=>{S.save=()=>{};A.forEach(h=>h.pos.x+=900);window.O=S.odds;Object.assign(S.items,{axe:0,shovel:1,bow:1,arrows:20,lasso:1,torch:0,stone:20});G.input.mode='touch'}""")
    go=lambda x,z,d,a=0.0: ev("([x,z,d,a])=>{const X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;G.rider.pos.set(X,0,Z);G.rider.yaw=Math.atan2(x-X,z-Z);G.camSet(G.rider.yaw);G.rider.speed=0}",[x,z,d,a])
    lab=lambda: ev("()=>S.action()?.label"); act=lambda: ev("()=>{const A=S.action();A&&A.run()}")
    cam=lambda n,r=2.4,h=1.3,a=.9,f=44,ty=.8: (lambda v: close(g,n,v[3:],v[:3],f))(ev("([r,h,a,ty])=>{const p=G.rider.pos,y=G.rider.yaw+a;return [p.x+Math.sin(y)*r,p.y+h,p.z+Math.cos(y)*r,p.x+Math.sin(G.rider.yaw)*.5,p.y+ty,p.z+Math.cos(G.rider.yaw)*.5]}",[r,h,a,ty]))
    pears=ev("async()=>{const q=(document.querySelector('script[type=module]').src.split('v=')[1]||'');const m=await import('/src/flora.js'+(q?'?v='+q:''));window.PE=m.PEARS;return [PE.length,PE[0].x,PE[0].z,PE[1].x,PE[1].z]}")
    go(pears[1],pears[2],.95); sim(g,.4); a=lab(); act(); sim(g,.3); cam('o0'); sim(g,.6); ev("()=>{S.items.axe=1}"); go(pears[3],pears[4],.95); sim(g,.3); b=lab(); act(); sim(g,1.3); print('1 pears:',a,'|',b,'->',ev("()=>S.items.pear"))
    c=ev("()=>{const o=G.surv.c.solids.filter(o=>o.thorn&&!o.low);return [o.length,o[0].x,o[0].z,o[0].r]}"); go(c[1],c[2],c[3]+.62); sim(g,.3); a=lab(); f0=ev("()=>S.food"); act(); sim(g,.45); cam('o1',2.6,1.6); sim(g,.9); ev("()=>{S.odds.ouch=0;const o=G.surv.c.solids.filter(o=>o.thorn&&!o.low)[0],p=G.rider.pos,d=Math.hypot(p.x-o.x,p.z-o.z);p.x=o.x+(p.x-o.x)/d*(o.r+.35);p.z=o.z+(p.z-o.z)/d*(o.r+.35);G.rider.speed=4;S.odds.update(.016,0)}"); print('  cactus:',a,'food +',round(ev("()=>S.food")-f0,2),'needles',ev("()=>S.odds.ouch>0"))
    # crab with an arrow, crab with a stone
    ev("()=>{const a=.6,r=__game.land.shoreR(a)-4;window.CX=Math.cos(a)*r;window.CZ=Math.sin(a)*r;G.rider.pos.set(CX-4*Math.cos(a),0,CZ-4*Math.sin(a));G.rider.yaw=Math.atan2(CX-G.rider.pos.x,CZ-G.rider.pos.z);G.camSet(G.rider.yaw)}"); sim(g,.5); n=0
    for i in range(6):
        ev("()=>{const k=G.wild.crabs[0];k.off=false;k.dig=0;k.out=0;k.stun=99;k.p.set(CX,0,CZ);window.CR=k;S.tool='bow';G.input.lasso=true}"); sim(g,1.1,1/30); ev("()=>{G.input.lasso=false}"); sim(g,.04,1/60)
        ev("()=>{const a=S.arrows.find(a=>a.t<.2);if(!a)return;const p=a.m.position,V=p.constructor,sp=30,d=new V(CX-p.x,G.land.height(CX,CZ)+.05-p.y,CZ-p.z),tt=Math.hypot(d.x,d.z)/sp;d.y+=3.5*tt*tt;a.v.copy(d.normalize().multiplyScalar(sp))}"); sim(g,.6,1/30); n+=ev("()=>CR.off?1:0")
    print('2 crab by arrow:',n,'of 6, crabs',ev("()=>S.items.crab")); ev("()=>{const k=CR;k.off=false;k.dig=0;k.out=0;k.stun=0;k.p.set(CX,0,CZ);S.toss.bonk({k:'stone',p:{x:CX+.2,y:G.land.height(CX,CZ)+.1,z:CZ},v:{multiplyScalar(){}}});}"); print('  stone: dizzy',ev("()=>CR.stun>0")); ev("()=>{G.rider.pos.x+=(CX-G.rider.pos.x)*.7;G.rider.pos.z+=(CZ-G.rider.pos.z)*.7}"); sim(g,.3); a=lab(); cam('o2',1.6,1.1,.7,40,.3); act(); sim(g,.6); print('  then',a,'crabs',ev("()=>S.items.crab"))
    # crate on the lasso
    ev("()=>{S.tide.list.length=0;const a=.9,R=__game.land.shoreR(a);S.tide.add(a,9,0);const q=S.tide.list[0];q.stop=8.9;window.QQ=q;G.rider.pos.set(Math.cos(a)*(R-3),0,Math.sin(a)*(R-3));G.rider.yaw=Math.atan2(Math.cos(a),Math.sin(a));G.camSet(G.rider.yaw);S.tool='lasso'}"); sim(g,.6); b=lab(); act(); sim(g,2.2); print('3 crate:',b,ev("()=>[G.combo?.type,QQ.o.toFixed(1)]")); cam('o3',5,2.2,2.4,55,.8); shot(g,'o4',True); sim(g,3); o=ev("()=>QQ.o.toFixed(1)"); sim(g,14); print('  after 3 s',o,'end',ev("()=>[G.combo?.type||'done',QQ.o.toFixed(1),S.action()?.label]"))
    # turtle
    t=ev("()=>{const q=G.wild.turts[0];return [q.p.x,q.p.z]}"); ev("()=>{S.tool='axe'}"); go(t[0],t[1],1.1,2); sim(g,.4); a=lab(); act(); sim(g,.35); cam('o5',2.0,1.2,1.0,42,.35); sim(g,1); print('4 turtle:',a)
    # tumbleweed
    ev("()=>{const w=G.wild.weeds[0],p=G.rider.pos;window.WE=w;const o=G.surv.c.solids.find(o=>o.thorn&&!o.low);p.set(o.x+6,0,o.z);w.p.set(p.x+1.2,G.land.height(p.x+1.2,p.z)+.3,p.z);G.rider.yaw=Math.PI/2}"); a=lab(); w0=ev("()=>S.items.wood||0"); act(); sim(g,.7); print('5 tumbleweed:',a,'wood +',ev("()=>S.items.wood||0")-w0); ev("()=>{S.items.torch=1;S.torchOn=true;S.torchUp=true}"); sim(g,.3); ev("()=>{const w=WE,p=G.rider.pos;w.fire=0;w.p.set(p.x+1.2,G.land.height(p.x+1.2,p.z)+.3,p.z);G.rider.yaw=Math.PI/2}"); b=lab(); act(); sim(g,.8); v=ev("()=>[WE.p.x,WE.p.y,WE.p.z]"); close(g,'o6',v,[v[0]-2.2,v[1]+1.0,v[2]+2.2],44); print('  with a torch:',b,'burning',ev("()=>WE.fire>0")); sim(g,8); print('  burnt out',ev("()=>WE.p.x>9000"))
    # snake and torch
    r={}
    for torch in (0,1):
        ev("t=>{S.torchOn=!!t;const k=G.wild.snakes[0];window.K=k;Object.assign(k,{dead:0,run:0,hold:0,nerve:3.5,coil:1,want:1,t:99,hit:0,h:null,eye:0});G.rider.pos.set(k.p.x-3.4,0,k.p.z);G.rider.yaw=Math.PI/2}",torch); T=0
        while T<9 and not ev("()=>K.run>0"): sim(g,.25); T+=.25
        r[torch]=T
    ok('a snake gives way to a torch sooner',r[1]<r[0],r); print('7 snake gives way after',r[0],'s, with a torch',r[1],'s')
    # clams
    ev("()=>{S.torchOn=false;S.items.torch=0;S.items.clam=0;S.tool='shovel';const a=2.1,r=__game.land.shoreR(a)-3.5;window.LA=a;window.LR=r}"); 
    for i in range(6): ev("i=>{const a=LA+i*.006,r=LR;G.rider.pos.set(Math.cos(a)*r,0,Math.sin(a)*r);G.rider.yaw=Math.atan2(-Math.sin(a),Math.cos(a));S.busy=0;S.farm.dig()}",i); sim(g,.7); (cam('o7',2.4,1.4,.9,44,.4) if i==0 else None); sim(g,1.2)
    ok('clams in the sand',ev("()=>S.items.clam")>1); print('6 clams from six holes:',ev("()=>S.items.clam"))
    # hen in her arms
    ev("()=>{const N=S.hens,h=N.L[0].home;const b=N.make(1,h.x+2,h.z,{tame:1,name:'Dotty'});S.items.axe=0;S.tool=null;G.rider.pos.set(h.x+1.2,0,h.z);G.rider.yaw=Math.PI/2;N.lift(b)}"); sim(g,1.2); ev("()=>{G.camSet(G.rider.yaw)}"); sim(g,3.4); print('8 hen: fond',ev("()=>S.hens.fond.toFixed(2)"),ev("()=>!!S.flags.hencuddle")); cam('o8',1.7,1.6,.25,34,1.25); sim(g,.75); cam('o9',1.7,1.6,.25,34,1.25)
    done()
if __name__=='__main__': run(fn,900,640,True,None,1.4)
