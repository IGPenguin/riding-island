"""A hand on the flank, by character: a shy horse springs aside, a proud one leans back first, a dreamy one needs a moment, a friend moves at a touch. From before the chest it backs, from behind it goes on. OUT/manner_*.jpg"""
from strips import *
WHO=[('touch','sweet',80,0),('step','sweet',0,0),('lean','proud',0,0),('jump','shy',0,0),('brisk','wild',0,0),('doze','dreamy',0,0)]
def fn(g):
    setup(g); ev=g.evaluate; J=lambda js: T(g,js); J("S.save=()=>{};S.tool='hands';window.w=G.wide(200,86);S.flags.nudge_horse=1"); names=os.environ.get('WHO','').split()
    def place(ch,bond,l,f): J(f"if(LU.act)LU.act=null;LU.ch='{ch}';LU.nat=null;LU.bond={bond};LU.happy=0;LU.speed=0;LU.sl=LU.bk=0;LU.air=false;LU.graze=0;LU.pos.set(w[0],G.land.height(...w),w[1]);LU.yaw=0;R.pos.set(w[0]+{l},0,w[1]+{f});R.yaw=Math.atan2({-l},{-f});R.speed=0;S.busy=0;S.nudge.again=null;LU.arrived=5"); go(g,1.2)
    def push(film=None,secs=3.6):
        J("LU.arrived=0;S.busy=0;window.P0=LU.pos.clone();const w=S.nudge.who();w&&S.nudge.push(w);window.QQ=!!w"); tr=[]; ims=[]; n=int(secs/.1)
        for i in range(n):
            go(g,.1); tr.append(ev("()=>[LU.pos.x-P0.x,LU.pos.z-P0.z,LU.motion.life.lean||0,LU.pos.y-G.land.height(LU.pos.x,LU.pos.z),Math.hypot(LU.pos.x-R.pos.x,LU.pos.z-R.pos.z),R.pos.x-w[0],!S.nudge.up]"))
            if film and i in film: p=ev("()=>P0.toArray()"); look(g,[p[0]-.1,p[1]+1.0,p[2]],[p[0]+1.0,p[1]+1.5,p[2]+4.6],34); ims.append(grab(g))
        return tr,ims
    seen={}
    for k,ch,bond,_ in WHO:
        if names and k not in names: continue
        place(ch,bond,1.15,-.1); m=ev("async()=>(await import('/src/nudge.js')).manner(LU)"); tr,ims=push([2,4,6,8,11,14,18,24],4.6); sheet(f'manner_{k}',ims,4,420); start=next((i*.1 for i,q in enumerate(tr) if abs(q[0])>.06),9)-next((i*.1 for i,q in enumerate(tr) if q[6]),0); early=[abs(q[0]) for q in tr[:7]]; lean=max((q[2] for q in tr),key=abs); up=max(q[3] for q in tr); end=tr[-1]; seen[k]=(m,round(start,1),round(lean,2),round(up,2),round(end[0],2),round(end[1],2),round(end[4],2)); ok(f'{ch} with {bond}: {k}',m==k and end[0]<-.7 and abs(end[1])<.35,seen[k])
    if not names:
        ok('the friend moves first, the proud and the dreamy one last',seen['touch'][1]<=seen['step'][1]<seen['lean'][1] and seen['doze'][1]>1,[(k,v[1]) for k,v in seen.items()]); ok('only the proud one leans, towards her',seen['lean'][2]>.5 and all(abs(v[2])<.05 for k,v in seen.items() if k!='lean')); ok('only the shy one leaves the ground, and not far',.03<seen['jump'][3]<.25 and all(v[3]<.05 for k,v in seen.items() if k!='jump'))
        for nm,l,f,want in (('from before its chest it backs',.1,1.5,-1),('from behind it goes on',.1,-1.45,1)): place('sweet',0,l,f); tr,_=push(None,4); ok(nm,tr[-1][1]*want>.7 and abs(tr[-1][0])<.35,[round(v,2) for v in tr[-1][:2]])
        place('shy',0,1.15,-.1); J("LU.happy=45"); ok('stroked first, the shy one just steps over',ev("async()=>(await import('/src/nudge.js')).manner(LU)")=='step')
        place('proud',0,1.15,-.1); J("S.ranch.add({x:w[0]-1.1,z:w[1]-2},{x:w[0]-1.1,z:w[1]+2})"); go(g,.3); tr,_=push(None,5); ok('she steps up to it before she pushes',.6<tr[-1][5]<1.0,tr[-1][5]); ok('a fence beside it: never through it',tr[-1][0]>-.55,[round(v,2) for v in tr[-1][:2]]); J("for(const q of [...S.ranch.segs])S.ranch.drop(q)")
    done()
if __name__=='__main__': run(fn,840,520,False,None,1)
