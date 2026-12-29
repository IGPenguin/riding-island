"""Barding, saddlebags and the pirate garments: how they sit, standing, galloping and grazing, and that they are saved."""
import sys,os,math; sys.path.insert(0,os.path.dirname(__file__))
from play import *
WHAT=os.environ.get('WHAT','bard bags wear').split()
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev("()=>{window.G=__game;window.S=G.surv;S.ward.all=true;const w=G.wide(200,86);LU.pos.set(w[0],0,w[1]);LU.yaw=0;LU.act=null;LU.wait=99;LU.graze=0;G.rider.pos.set(w[0]+.2,0,w[1]-7);G.rider.yaw=0;G.camSet(0)}"); sim(g,.6)
    def at():
        return ev("()=>[LU.pos.x,LU.pos.y,LU.pos.z,LU.yaw]")
    def around(n,views,tgt=(0,1.35,.4),f=40):
        x,y,z,a=at(); s,c=math.sin(a),math.cos(a); w=lambda p:[x+c*p[0]+s*p[2],y+p[1],z-s*p[0]+c*p[2]]
        for i,(p,t) in enumerate(views): close(g,f'{n}{i}',w(t or tgt),w(p),f)
    V=[((2.6,1.7,1.6),None),((.5,2.0,2.7),(0,1.75,1.1)),((-1.6,2.1,-2.3),(0,1.35,-.2)),((-.25,2.0,-2.5),(0,1.40,-.8))]
    if 'bard' in WHAT:
        for t in (1,2,3):
            ev("t=>{LU.tack({s:1,b:1,k:0,c:-1,sb:0,ar:t})}",t); sim(g,.4); around(f'bard{t}_',V)
    if 'bags' in WHAT:
        ev("()=>{LU.tack({s:1,b:1,k:1,c:0,sb:1,ar:0})}"); sim(g,.4); around('bags_',[((2.4,1.7,-1.2),(0,1.4,-.3)),((-.6,2.3,-2.4),(0,1.4,-.3)),((3.0,1.5,-.3),(0,1.3,-.1))])
    if 'wear' in WHAT:
        ev("()=>{G.rider.pos.set(LU.pos.x-6,0,LU.pos.z);G.rider.yaw=0}"); sim(g,.5)
        for i,W in enumerate([dict(head='eyepatch',top='sailorshirt',neck=None),dict(head='plume_tricorn',top='sailorshirt',neck='bandolier'),dict(head='earring',top='blouse',neck='bandolier'),dict(head='plume_tricorn',top='shirt',neck='bandolier',over='corsaircoat')]):
            if str(i) not in os.environ.get('ONLY','0123'): continue
            ev("W=>{Object.assign(S.ward.w,{over:null,neck:null},W);S.ward.show()}",W); sim(g,.4)
            x,y,z=ev("()=>[G.rider.pos.x,G.rider.pos.y,G.rider.pos.z]")
            close(g,f'wear{i}a',[x,y+1.25,z],[x+.5,y+1.5,z+1.7],38); close(g,f'wear{i}b',[x,y+1.25,z],[x-1.2,y+1.5,z-1.2],38)
            h=[x,y+1.63,z]; close(g,f'wear{i}c',h,[h[0]+.28,h[1]+.03,h[2]+.62],34)
def logic(g):
    """crafted and earned, put on and off, in hand from the bag, less hurt in the saddle, and all of it after a reload"""
    ev=g.evaluate; tour(g,.40); ride(g); ev("()=>{window.G=__game;window.S=G.surv;Object.assign(S.items,{saddle:1,saddlebag:1,hbard_iron:1,hbard_coral:1,cutlass:1,pike:1,bow:1,crossbow:1,gold:2});LU.tack({b:1});S.ward.equip('cutlass');S.ward.equip('bow');window.M=S.horseMenu}")
    say=lambda n,x: print(n,ev("()=>{try{return "+x+"}catch(e){return 'FAIL '+e}}"))
    say('no bag without a saddle',"[M.putSaddlebag(LU,true),LU.tk.sb]"); say('saddle, bag, iron',"[S.care.wear(LU,'s','saddle'),M.putSaddlebag(LU,true),M.putBarding(LU,3),LU.tk,S.items.hbard_iron,S.items.saddlebag]")
    say('iron for shells',"[M.putBarding(LU,2),LU.tk.ar,S.items.hbard_iron,S.items.hbard_coral]"); say('in the bag',"LU.bagWep"); ev("()=>{G.rider.pos.set(LU.pos.x+1.5,0,LU.pos.z)}"); sim(g,.5)
    say('belt beside the horse',"import('./src/archery.js').then(m=>{const b=m.carried(S);m.take(S,'pike');return [b,S.tool,LU.bagWep,m.carried(S)]})"); ev("()=>{G.rider.pos.set(LU.pos.x+40,0,LU.pos.z)}"); sim(g,.5); say('far away',"import('./src/archery.js').then(m=>m.carried(S))")
    say('hurt on foot',"(S.vitals.hp=1,S.vitals.invuln=0,S.vitals.hurt(.3,null,{}),+S.vitals.hp.toFixed(3))"); ev("()=>{S.vitals.hp=1;G.rider.pos.set(LU.pos.x+1,0,LU.pos.z);LU.speed=0;LU.act=null}"); sim(g,.3); g.keyboard.press('KeyG'); sim(g,4); say('mounted',"G.mode"); say('hurt in the saddle',"(S.vitals.hp=1,S.vitals.invuln=0,S.vitals.hurt(.3,null,{}),+S.vitals.hp.toFixed(3))")
    ev("()=>S.save()"); g.reload(); g.wait_for_function("()=>window.__game&&__game.ready",timeout=60000); print('after reload',ev("()=>{const G=__game,h=[...G.herd,...G.pool].find(h=>h.id===1);return [h.tk,h.bagWep,h.bard?.visible,h.bard?.tier.value]}"))
if __name__=='__main__': run(logic if 'logic' in WHAT else fn,844,600,False,None,1)
