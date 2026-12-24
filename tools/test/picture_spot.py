import json,math
P=json.load(open('/tmp/t/plants.json')); arch=(-303,195); aim=(-298,203)
best=[]
for x in range(-300,-215,2):
  for z in range(120,215,2):
    d=math.hypot(x-aim[0],z-aim[1])
    if not 26<d<58: continue
    ux,uz=(x-aim[0])/d,(z-aim[1])/d; cx,cz=x+ux*14,z+uz*14
    if any(math.hypot(q[0]-x,q[1]-z)<2.6 or math.hypot(q[0]-cx,q[1]-cz)<2 for q in P['cac']+P['divi']+P['palm']): continue
    def seen(L,lo,hi,w=.40):
        o=[]
        for q in L:
            a=q[0]-cx,q[1]-cz; f=-(a[0]*ux+a[1]*uz); s=a[0]*uz-a[1]*ux
            if lo<f<hi and abs(s)/f<w and (abs(s)/f>.05): o.append((round(f),round(s/f,2)))
        return o
    c=seen(P['cac'],9,40); v=seen(P['divi'],12,46); p=seen(P['palm'],4,40)
    best.append((-(4-abs(len(c)-2.5)*1.5)+-(3 if len(v)==1 else 0)+len(p)*1.0+abs(d-38)*.03,x,z,round(d),c,v,p))
best.sort(key=lambda b:b[0])
for b in best[:8]: print(b)
