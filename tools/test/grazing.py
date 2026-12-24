"""A horse with its nose on the ground, from six sides, and how far its lips are from the sand.   grazing.py [amber] """
import sys; import os; sys.path.insert(0,os.path.dirname(__file__))
import body; from body import *
def fn(g):
    setup(g); ev=g.evaluate; ev("()=>{HH.graze=1;HH.motion.last=-1;S.nature.give(HH,{k:'stay',T:99}).t=6}"); sim(g,3.5); print(ev("()=>[HH.motion.life.reach,HH.motion.life.up,HH.motion.life.r].map(v=>v.toFixed(2)).join(' ')"))
    ev("()=>{HH.motion.life.upG=0;HH.motion.life.up=0;HH.motion.life.upT=99}"); sim(g,.6); print(ev("()=>[HH.motion.life.reach,HH.motion.life.up,HH.motion.life.r].map(v=>v.toFixed(2)).join(' ')"))
    print(ev('''()=>{const m=HH.coat,P=m.geometry.attributes.position,q=HH.pos.clone();let b=9,z=0;HH.root.updateMatrixWorld(true);for(let i=0;i<P.count;i++){if(P.getZ(i)<1.35||P.getY(i)<1.4)continue;q.fromBufferAttribute(P,i);m.applyBoneTransform(i,q);q.applyMatrix4(m.matrixWorld);const h=q.y-G.land.height(q.x,q.z);if(h<b)b=h}return 'lowest point of the face (long face) above ground '+b.toFixed(3)}'''))
    ev("()=>{const d=HH.detail.bind(HH);HH.detail=()=>d(true);HH.detail()}"); sim(g,.05)
    look(g,'s0',6.4,1.1,.55,0,.85,.45,24); look(g,'s1',-6.4,1.1,.55,0,.85,.45,24); look(g,'s2',3.6,1.2,4.6,0,.75,.75,24); look(g,'s3',2.0,.95,1.5,0,.72,1.05,34); look(g,'s4',.05,1.6,5.5,0,.75,.9,24); look(g,'s5',2.9,1.7,-1.2,0,.95,.7,34)
run(fn,900,700,False,None,1)
