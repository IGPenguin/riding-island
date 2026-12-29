"""Is anything left out that could be seen? At random places, on foot and on horseback, the picture is drawn once as the game does it and once with everything: all grass, and what stands behind hills.
The two must be the same. python3 tools/test/seen.py [seed] [places]. ISLE=1: on Coral Islet"""
import random
from play import *
import cv2, numpy as np
SEED=int(sys.argv[1]) if len(sys.argv)>1 else 5; N=int(sys.argv[2]) if len(sys.argv)>2 else 24
GRAB="()=>{__game.render();return document.getElementById('view').toDataURL('image/png')}"
ALL="""async on=>{const G=__game,R=await import('./src/ridge.js'),g=G.scene.children.find(c=>c.name==='grass').userData;R.open.all=on;if(on){g.all=1;for(const f of g.fields){const a=f.g.attributes.seed;a.array.set(f.all);a.clearUpdateRanges();a.needsUpdate=true;f.g.instanceCount=f.th.length;if(f.o)f.o.visible=true}}else{g.all=0;g.share=1.001-(g.flip=(g.flip||0)^1)*.0005}G.scene.userData.repack()}"""
LIGHT="""()=>{const G=__game,w=G.weather,r=w.env,W=r.width,H=r.height,b=new Uint16Array(4*W*H),h=v=>{const e=(v>>10)&31,f=v&1023;return e?2**(e-15)*(1+f/1024):2**-14*f/1024};G.renderer.readRenderTargetPixels(r,0,0,W,H,b);const q=[0,0,0];for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const k=y<H/2?(x<W/2?0:1):x<W/2?2:-1;if(k>=0)q[k]+=h(b[(y*W+x)*4+1])}return q}"""
def light(g):
    """the light of the sky has to follow the clock in all its parts, the blurred ones too"""
    ev=g.evaluate; go="t=>{const G=__game,w=G.weather;w.auto=false;w.tod=t;for(let i=0;i<420;i++){G.step(1/60);G.render()}}"; ev(go,.45); a=ev(LIGHT); ev(go,.93); b=ev(LIGHT); r=[round(y/x,2) for x,y in zip(a,b)]; print('light of the sky, night against noon',r,'' if max(r)<.4 else 'STUCK')
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g); rnd=random.Random(SEED); bad=0; worst=[]; tri=[0,0]; T=lambda: ev("()=>{const i=__game.renderer.info;i.autoReset=false;i.reset();__game.render();i.autoReset=true;return i.render.triangles}")
    ev("()=>{__game.pace.go(1);for(const h of __game.herd){h.act=null}}"); pic=lambda: cv2.imdecode(np.frombuffer(base64.b64decode(ev(GRAB).split(',')[1]),np.uint8),1).astype(int)
    for i in range(N):
        a,r,y=rnd.random()*6.283,(rnd.random()**.5)*430,rnd.random()*6.283; import math; x,z=math.cos(a)*r,math.sin(a)*r
        if os.environ.get('ISLE'): x,z=446+math.cos(a)*r*.2,-459+math.sin(a)*r*.2
        if not ev("([x,z])=>__game.land.offshore(x,z)<-4",[x,z]): continue
        put(g,x,z,y); ev("y=>__game.camSet(y)",y); sim(g,.5); ev("()=>{const c=__game.camera;c.position.y+=%f;c.rotateX(%f);c.updateMatrixWorld()}"%(rnd.random()*3,rnd.random()*.3-.2))
        ev('()=>{const w=__game.weather;w.envT=9;for(let i=0;i<60&&w.job;i++)__game.render()}'); ev(ALL,False); A=pic(); A=pic(); tri[0]+=T(); ev(ALL,True); B=pic(); B=pic(); tri[1]+=T(); ev(ALL,False); d=np.abs(A-B).max(2); n=int((d>16).sum())
        if n>12: bad+=1; print(f'place {i}: {x:.0f} {z:.0f} looking {y:.2f}: {n} dots differ'); cv2.imwrite(f'{OUT}/seen_{i}.jpg',np.hstack([A,B,np.repeat(np.clip(d*4,0,255)[:,:,None],3,2)]).astype(np.uint8))
        worst.append(n)
    light(g); ok('places all over the island',len(worst)>5,len(worst)); ok('nothing is left out that could be seen',not bad,bad)
    print('places',len(worst),'dots that differ, worst',max(worst),'| places with a difference',bad,'| triangles %dk, with everything %dk'%(tri[0]/len(worst)/1000,tri[1]/len(worst)/1000))
    done()
run(s,int(os.environ.get('W','393')),int(os.environ.get('H','671')),True)
