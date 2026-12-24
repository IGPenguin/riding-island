import cv2,numpy as np,sys,os
O=os.environ.get('OUT',os.path.dirname(os.path.abspath(__file__))+'/out')
c=int(sys.argv[1]); w=int(sys.argv[2]); r=[cv2.imread(f'{O}/{k}.jpg') for k in sys.argv[3:]]
h=max(int(x.shape[0]*w/x.shape[1]) for x in r); r=[cv2.copyMakeBorder(y:=cv2.resize(x,(w,int(x.shape[0]*w/x.shape[1])),interpolation=cv2.INTER_AREA),0,h-y.shape[0],0,0,cv2.BORDER_CONSTANT) for x in r]
while len(r)%c: r.append(np.zeros_like(r[0]))
cv2.imwrite(O+'/m.jpg',np.vstack([np.hstack(r[i:i+c]) for i in range(0,len(r),c)]),[1,90])
