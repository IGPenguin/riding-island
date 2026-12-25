# The drawings in the bottles: the game is photographed at each hiding place, then drawn over with a pencil.
# python3 tools/drawings.py [names]   (needs a server on port 8124, see tools/test/README.md)
import os, sys; ROOT = os.path.abspath(os.path.dirname(__file__) + '/..'); sys.path.insert(0, ROOT + '/tools/test'); os.chdir(ROOT + '/tools/test/out')
from play import *
import math, base64
# as they stood before the island grew the last time; `grow` in island.js says where that is now
P={ 'oasis':((119,4),(138,22),11), 'home':((-101,77),(-84,99),11), 'lagoon':((252,-153),(213,-133),11), 'rockhorse':((-298,203),(-280,170),14), 'bones':((-434,-124),(-421,-106),12), 'temple':((-540,50),(-521,60),13) }
def fn(g):
    tour(g,.40); ev=g.evaluate; ev("()=>{const G=__game;G.surv.busy=9;for(const h of G.herd)h.root.visible=false}")
    now=ev("async P=>{const I=await import('./src/island.js');return Object.fromEntries(Object.entries(P).map(([k,[l,q,D]])=>[k,[I.grow(...l),I.grow(...q),D]]))}",P)
    for k,((lx,lz),(x,z),D) in now.items():
        if len(sys.argv)>1 and k not in sys.argv[1:]: continue
        a=math.atan2(x-lx,z-lz); cx,cz=x+math.sin(a)*D,z+math.cos(a)*D
        ev("([x,z])=>{const G=__game;G.rider.pos.set(x,0,z)}",[cx,cz]); sim(g,.7,.1)
        r=ev("""async([x,z,cx,cz,lx,lz])=>{const G=__game,C=G.camera,V=C.position.constructor,I=await import('./src/island.js'),ht=I.height; G.rider.root.visible=false; for(const h of G.herd)h.root.visible=false; const y=ht(x,z),cy=Math.max(ht(cx,cz),y-1)+1.9; const o=[C.position.clone(),C.quaternion.clone(),C.fov]; C.position.set(cx,cy,cz); C.fov=52; C.updateProjectionMatrix(); C.lookAt(new V(x+(lx-x)*.4,Math.max(y+1.2,Math.min(ht(lx,lz)+1.5,y+4)),z+(lz-z)*.4)); C.updateMatrixWorld(true); G.scene.traverse(o=>{if(o.userData.mow)o.visible=false;const b=o.geometry&&(o.geometry.boundingSphere||(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere));if(o.isMesh&&!o.isInstancedMesh&&b&&b.radius>1500)o.userData.big=o.visible,o.visible=false}); G.render(); const d=document.getElementById('view').toDataURL('image/jpeg',.95),q=[]; for(let i=0;i<4;i++){const a=i*Math.PI/2+.5+Math.atan2(cx-x,cz-z)+Math.PI/4-.5,X=x+Math.sin(a)*.75,Z=z+Math.cos(a)*.75,p=new V(X,ht(X,Z)+.02,Z).project(C);q.push([(p.x+1)/2,(1-p.y)/2])} window.big=[];G.scene.traverse(q=>{if(q.userData.big!==undefined){big.push(q.name+' '+q.geometry.type+' '+Math.round(q.geometry.boundingSphere.radius));q.visible=q.userData.big;delete q.userData.big}});C.position.copy(o[0]);C.quaternion.copy(o[1]);C.fov=o[2];C.updateProjectionMatrix(); return {d,q,y,big}}""",[x,z,cx,cz,lx,lz])
        open(f'sk/{k}.jpg','wb').write(base64.b64decode(r['d'].split(',')[1])); json.dump(r['q'],open(f'sk/{k}.json','w')); print(k,round(r['y'],1),r['q'][0],r['big'])
import cv2, numpy as np
rng=np.random.default_rng(4)
def noise(h,w,s,seed=0):
    r=np.random.default_rng(seed); return cv2.resize(r.random((max(2,h//s),max(2,w//s))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
def hatch(h,w,ang,gap,seed):
    y,x=np.mgrid[0:h,0:w].astype(np.float32); a=np.radians(ang); u=x*np.cos(a)+y*np.sin(a)+(noise(h,w,90,seed)-.5)*26+(noise(h,w,14,seed+1)-.5)*2.4; p=np.abs(((u/gap)%1)-.5)*2; k=np.floor(u/gap); br=np.sin(k*12.9898+ (x*np.sin(a)-y*np.cos(a))/46+seed)*.5+.5
    return p, br
def draw(k):
    im=cv2.imread(f'sk/{k}.jpg'); h,w=im.shape[:2]; q=json.load(open(f'sk/{k}.json')); sky=(im.max(2)<9).astype(np.uint8); sky=cv2.morphologyEx(sky,cv2.MORPH_OPEN,np.ones((3,3))); keep=np.zeros_like(sky); n,l=cv2.connectedComponents(sky); top=set(l[0:4].ravel())|set(np.unique(l[:int(h*.45)])); 
    for i in top-{0}: keep[l==i]=1
    sky=keep.astype(bool); im[sky]=235
    for _ in range(3): im=cv2.bilateralFilter(im,9,34,7)
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); g=cv2.createCLAHE(2.2,(6,5)).apply(g); g[sky]=255; f=g.astype(np.float32)/255
    # an unsure hand
    dx=(noise(h,w,40,1)-.5)*7+(noise(h,w,12,2)-.5)*2; dy=(noise(h,w,40,3)-.5)*7+(noise(h,w,12,4)-.5)*2; y,x=np.mgrid[0:h,0:w].astype(np.float32); f=cv2.remap(f,x+dx,y+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    d1=cv2.GaussianBlur(f,(0,0),1.3)-cv2.GaussianBlur(f,(0,0),3.2); line=np.clip(-d1*9-.10,0,1); d2=cv2.GaussianBlur(f,(0,0),2.4)-cv2.GaussianBlur(f,(0,0),6); line=np.maximum(line,np.clip(-d2*6-.12,0,1)*.7)
    dark=np.zeros_like(f); s=cv2.GaussianBlur(f,(0,0),2.2)
    for t,ang,gap,wt in [(.60,52,8,.42),(.44,38,7,.52),(.30,-48,7,.60),(.17,75,5,.75)]:
        p,br=hatch(h,w,ang,gap,int(t*100)); m=np.clip((t-s)*5,0,1); dark=np.maximum(dark,m*np.clip((p-.52+m*.18)*3.4,0,1)*wt*(.55+.45*br))
    ink=np.clip(1-(1-line*.92)*(1-dark),0,1); grain=.62+.5*noise(h,w,2,9)*noise(h,w,3,8)*1.9; ink=np.clip(ink*grain,0,1)
    # it fades out towards the edges of the page, not in a straight line
    e=np.minimum(np.minimum(x,w-x)/w,np.minimum(y*1.2,(h-y)*1.2)/h)+ (noise(h,w,60,11)-.5)*.07+(noise(h,w,16,12)-.5)*.03; ink*=np.clip((e-.045)*16,0,1)
    paper=np.stack([np.full((h,w),v,np.float32) for v in (.70,.84,.90)],2)*(.93+.10*noise(h,w,120,21)[...,None]+.05*noise(h,w,3,22)[...,None]); out=paper*(1-ink[...,None])+np.array([.16,.17,.20],np.float32)*ink[...,None]
    # the cross, in red chalk
    m=np.zeros((h,w),np.float32); Q=[np.array([a*w,b*h]) for a,b in q]
    c=sum(Q)/4; Q=[c+np.array(v,float) for v in [(-31,-17),(-30,19),(31,20),(33,-18)]]
    for a,b,sd in [(Q[0],Q[2],5),(Q[1],Q[3],6)]:
        r=np.random.default_rng(sd); L=[a+(b-a)*t+r.normal(0,1.1,2) for t in np.linspace(-.12,1.12,16)]
        for u,v in zip(L,L[1:]): cv2.line(m,tuple(int(z*16) for z in u),tuple(int(z*16) for z in v),1.,8,cv2.LINE_AA,4)
    m=cv2.GaussianBlur(m,(0,0),1)*np.clip(.5+1.1*noise(h,w,3,31),0,1); out=out*(1-m[...,None]*.92)+np.array([.13,.16,.62],np.float32)*m[...,None]*.92
    out=(np.clip(out,0,1)*255).astype(np.uint8); out=cv2.resize(out,(810,540),interpolation=cv2.INTER_AREA); cv2.imwrite(f'{ROOT}/assets/ida/{k}.webp',out,[cv2.IMWRITE_WEBP_QUALITY,62]); return out
if __name__=='__main__':
    os.makedirs('sk',exist_ok=True); run(fn,w=1080,h=720,touch=False)
    for k in P:
        if len(sys.argv)<2 or k in sys.argv[1:]: draw(k)
