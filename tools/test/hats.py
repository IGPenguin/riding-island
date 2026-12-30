"""Every hat and head piece with every hairstyle, from the front and from the side: how low it sits and what pokes through. HATS="tricorn hidehelm" picks some, HAIRS likewise."""
import sys,os,cv2,numpy as np,base64; sys.path.insert(0,os.path.dirname(__file__))
from play import *
HATS=os.environ.get('HATS','plume_tricorn tricorn hidehelm knighthelm eyepatch earring woodmask hairbone').split(); HAIRS=os.environ.get('HAIRS','pony plait plaits loose bun pixie bob strands slick wavy curly buzz undercut').split()
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("()=>{window.G=__game;window.S=G.surv;S.ward.all=true;const w=G.wide(200,86);G.rider.pos.set(w[0],0,w[1]);G.rider.yaw=0;LU.pos.set(w[0]+30,0,w[1]);Object.assign(S.ward.w,{over:null,neck:null})}"); sim(g,.5)
    for h in HATS:
        row=[]
        for k in HAIRS:
            ev("([h,k])=>{Object.assign(S.ward.w,{head:h,hair:k});S.ward.show();G.rider.idle=1}",[h,k]); sim(g,.25); x,y,z=ev("()=>G.rider.pos.toArray()"); two=[]
            for dx,dz in ((.33,.62),(.70,-.12)):
                g.evaluate(CAM,[x+dx,y+1.70,z+dz,x,y+1.63,z,34]); d=ev("()=>{G.render();return document.getElementById('view').toDataURL('image/jpeg',.88)}"); im=cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),1); two.append(cv2.resize(im,(260,260),interpolation=cv2.INTER_AREA))
            im=np.vstack(two); cv2.putText(im,k,(6,18),0,.5,(255,255,255),2); row.append(im)
        cv2.imwrite(f'{OUT}/hat_{h}.jpg',np.hstack(row),[1,88])
if __name__=='__main__': run(fn,520,520,False)
