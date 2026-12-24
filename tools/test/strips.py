# strips of pictures for judging movement: sheet() puts frames in one file, cam() rides along beside her or the horse,
# hcam() / rcam() look at a point on the horse's bones or on her from any angle (0 = from the front)
from play import *
import cv2,numpy as np,math
def grab(g):
    d=g.evaluate("()=>{__game.render();return document.getElementById('view').toDataURL('image/jpeg',.92)}"); return cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),1)
def look(g,at,frm,f=38): g.evaluate(CAM,[*frm,*at,f])
def sheet(name,ims,cols,w=None):
    if w: ims=[cv2.resize(x,(w,int(x.shape[0]*w/x.shape[1])),interpolation=cv2.INTER_AREA) for x in ims]
    while len(ims)%cols: ims.append(np.zeros_like(ims[0]))
    cv2.imwrite(f'{OUT}/{name}.jpg',np.vstack([np.hstack(ims[i:i+cols]) for i in range(0,len(ims),cols)]),[1,88])
def T(g,js): return g.evaluate("()=>{"+js+"}")
def setup(g,tod=.40,kind='sun'):
    tour(g,tod,kind); ride(g); T(g,"window.G=__game;window.S=G.surv;window.R=G.rider;window.H=S.hands;for(const h of G.herd)if(h!==LU)h.pos.set(-600,0,600);document.body.classList.add('photo')")
def go(g,s,cy=None,dt=1/30): g.evaluate("([n,dt,c])=>{for(let i=0;i<n;i++){if(c!==null)G.camSet(c);G.step(dt)}}",[max(1,int(s/dt)),dt,cy])
def stick(g,m,sprint=False,cy=None): g.evaluate("([m,s,c])=>{G.input.mode='touch';G.input.toggleGallop=s;G.input.stick=m?{id:1,x:0,y:0,dx:0,dy:-m}:null;if(c!==null)G.camSet(c)}",[m,sprint,cy])
def cam(g,horse,side=math.pi/2,r=6.4,y=1.15,up=.25,f=38):
    p=g.evaluate("h=>{const o=h?LU:G.rider;return [o.pos.x,o.pos.y,o.pos.z,o.yaw]}",horse); a=p[3]+side; look(g,[p[0],p[1]+y,p[2]],[p[0]+math.sin(a)*r,p[1]+y+up,p[2]+math.cos(a)*r],f)
def hcam(g,bone,off,a,r,up=0,f=38):
    p=g.evaluate("([n,o])=>{const b=LU.bone(n),v=new G.V(...o);b.updateWorldMatrix(true,false);v.applyMatrix4(b.matrixWorld);return [v.x,v.y,v.z,LU.yaw]}",[bone,off]); y=p[3]+a; look(g,p[:3],[p[0]+math.sin(y)*r,p[1]+up,p[2]+math.cos(y)*r],f)
def rcam(g,off,a,r,up=0,f=38):
    p=g.evaluate("o=>{const v=new G.V(...o);G.rider.root.updateMatrixWorld(true);v.applyMatrix4(G.rider.root.matrixWorld);return [v.x,v.y,v.z,G.rider.root.rotation.y]}",off); y=p[3]+a; look(g,p[:3],[p[0]+math.sin(y)*r,p[1]+up,p[2]+math.cos(y)*r],f)
def mounted(g,x,z,yaw): T(g,f"G.input.stick=null;R.pos.set({x-1.2},0,{z});LU.pos.set({x},0,{z});LU.yaw={yaw};G.input.tap.mount=1"); go(g,4)
