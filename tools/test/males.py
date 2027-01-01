"""Grown males from behind and from the side, standing, moving, sitting, lying, in many coats: only pictures. WHAT="horse move small ox" males.py"""
from strips import *
WHAT=os.environ.get('WHAT','horse move small ox').split()
BOOT="""async()=>{document.body.classList.add('photo');const q=n=>import('/src/'+n+'.js'),w=G.wide(200,86);window.W=w;(await q('landpack')).wipe((x,z)=>Math.hypot(x-w[0],z-w[1])<9);for(let x=-9;x<10;x++)for(let z=-9;z<10;z++)S.c.mow(w[0]+x,w[1]+z);R.pos.set(w[0]-40,0,w[1]);R.root.visible=false;
const M={horse:(await q('horse')).Horse,goat:(await q('goat')).Goat,ox:(await q('ox')).Ox,dog:(await q('dog')).Dog,cat:(await q('cat')).Cat};window.ON=[];window.H=(await q('island')).height;
window.mk=(k,g,o={})=>{const a=new M[k]({id:3,g,sex:'m',age:3,...o});G.scene.add(a.root);a.pos.set(w[0],H(...w),w[1]);a.yaw=0;a.lod?.(1);a.K=k;ON.push(a);return a};window.clear=()=>{for(const a of ON.splice(0))a.root.removeFromParent()};
window.run=(a,s,v=0)=>{for(let i=0;i<s*60;i++){const dt=1/60;if(a.K==='dog'||a.K==='cat'){a.want=v;a.dir=v?0:null;a.update(dt,null,true)}else{a.home??=a.pos.clone();a.wait=9;a.goal=null;a.stir(dt,v,v?0:null,false,20,{x:a.pos.x+20,z:a.pos.z,y:0},null,true)}}a.root.updateMatrixWorld(true)}}"""
def snap(g,y,z,a,up,r,f): 
    p=g.evaluate("()=>{const a=ON[ON.length-1];return [a.pos.x,a.root.position.y,a.pos.z,a.yaw,a.root.scale.x]}"); s=p[4]; c=[p[0]+math.sin(p[3])*z*s,p[1]+y*s,p[2]+math.cos(p[3])*z*s]; look(g,c,[c[0]+math.sin(p[3]+a)*r*s,c[1]+up*s,c[2]+math.cos(p[3]+a)*r*s],f); return grab(g)
VIEW=[(math.pi,-.10),(math.pi-.75,-.05),(math.pi/2,-.12)]
def fn(g):
    setup(g,.42); ev=g.evaluate; ev(BOOT); go(g,.4)
    if 'horse' in WHAT or 'move' in WHAT:
        ev("()=>{window.K=G.herd.find(h=>h.sex==='m')||G.pool.find(h=>h.sex==='m');if(!G.herd.includes(K)){G.herd.push(K);G.scene.add(K.root)}for(const h of G.herd)if(h!==K)h.pos.set(-600,0,600);K.wild=false;K.tame=true;K.fed=.9;K.name='Rex';window.G0=K.g;ON.push(K);K.K='horse';window.still=()=>{R.pos.set(W[0],0,W[1]-7);R.yaw=0;G.camSet(0);K.pos.set(W[0],0,W[1]);K.yaw=0;K.speed=0;K.goal=null;window.V=0;K.act={k:'own',T:1e9,f:()=>[V,V?0:null]}}}")
        C=[('bay',{}),('black',{'A':'aa'}),('chestnut',{'E':'ee'}),('palomino',{'E':'ee','C':'Cn'}),('grey',{'G':'Gn'}),('pinto',{'T':'Tn'}),('zebra',{'Z':'ZZ'})]; B={'E':'Ee','A':'Aa','C':'nn','D':'nn','G':'nn','T':'nn'}
        if 'horse' in WHAT:
            I=[]
            for n,c in C:
                ev("g=>{K.g=g;K.grow(3);still()}",{**B,**c}); go(g,1.5)
                for a,u in VIEW: I.append(snap(g,.98,-.56,a,u,1.9,34))
            sheet('males_horse',I,6,1800)
        if 'move' in WHAT:
            I=[]; ev("g=>{K.g=g;K.grow(3);still()}",{**B,'E':'ee','C':'Cn'})
            for v in (1.5,3.6,10):
                ev("v=>{still();K.pos.z=W[1]-3-v;V=v}",v)
                for k in range(4): ev("n=>{for(let i=0;i<n;i++){R.pos.set(K.pos.x,0,K.pos.z-7);G.camSet(0);G.step(1/60)}}",66 if k==0 else 7); I+= [snap(g,.98,-.56,math.pi-.25,-.08,2.0,34)]
            sheet('males_gait',I,4,1500)
        ev("()=>{K.pos.set(-600,0,600);ON.length=0}")
    if 'small' in WHAT:
        I=[]
        for k,coats,y,z,r in (('goat',[{'W':'WW','B':'nn','S':'nn','P':'nn'},{'W':'nn','B':'BB','S':'nn','P':'nn'},{'W':'nn','B':'nn','S':'Sn','P':'nn'}],.44,-.25,.95),('dog',[{'c':'ginger','w':.3,'s':0,'b':0,'m':.3,'p':0,'e':0},{'c':'black','w':.1,'s':1,'b':0,'m':0,'p':0,'e':2},{'c':'sand','w':.9,'s':0,'b':0,'m':0,'p':1,'e':1}],.36,-.275,.85),('cat',[{'c':'ginger','w':.2,'k':0},{'c':'black','w':0,'k':0},{'c':'silver','w':.5,'k':1}],.38,-.33,.65)):
            for c in coats:
                ev("([k,g])=>{clear();run(window.D=mk(k,g),1)}",[k,c])
                for a,u in VIEW: I.append(snap(g,y,z,a,u,r,34))
        sheet('males_small',I,6,1800); I=[]
        P=[('dog',{'c':'ginger','w':.3,'s':0,'b':0,'m':.3,'p':0,'e':0},.34,-.27,.9,["D.do={sit:1}","D.do={lie:1}","D.do={over:1}","D.do={};V=1.2","V=7"]),('cat',{'c':'ginger','w':.2,'k':0},.36,-.32,.75,["D.do={sit:1}","D.do={loaf:1}","D.do={over:1}","D.do={};V=.8","V=6"]),('goat',{'W':'nn','B':'nn','S':'nn','P':'nn'},.42,-.25,1.0,["D.lieW=1;D.side=1","D.lieW=0;V=1","V=4"])]
        for k,c,y,z,r,A in P:
            ev("([k,g])=>{clear();window.V=0;run(window.D=mk(k,g),1)}",[k,c])
            for js in A:
                T(g,"window.V=0;"+js+";D.actT=99;D.wait=9;if(V){D.pos.z=W[1]-1}run(D,V?1.1:2.8,V)")
                low=.5 if 'sit' in js or 'lie' in js or 'loaf' in js else 1
                if 'over' in js:
                    c=g.evaluate('()=>{D.B.body.updateWorldMatrix(true,false);const e=D.B.body.matrixWorld.elements;return [e[12],e[13],e[14],D.yaw,D.root.scale.x]}')
                    for o in (math.pi*.8,math.pi/2): look(g,c[:3],[c[0]+math.sin(c[3]+o)*r*c[4]*1.3,c[1]+.8*c[4],c[2]+math.cos(c[3]+o)*r*c[4]*1.3],34); I.append(grab(g))
                else: I+=[snap(g,y*low,z,a,u*(0 if low<1 else 1)+(.04 if low<1 else 0),r,34) for a,u in (VIEW[0],VIEW[2])]
        sheet('males_pose',I,6,1800)
    if 'ox' in WHAT:
        I=[]; ev("()=>{clear()}")
        for i in (3,4): 
            ev("i=>{clear();const o=S.plains.oxen.find(o=>o.sex==='m'&&!o.kid);run(window.D=mk('ox',o?o.g:{},{id:i}),1)}",i); I+=[snap(g,.40,-.24,a,u,.95,34) for a,u in VIEW]
        T(g,"D.lieW=1;D.side=1;run(D,3)"); I+=[snap(g,.2,-.24,a,.04,.95,34) for a,_ in VIEW]; T(g,"D.lieW=0;run(D,2,0);run(D,1.2,1)"); I+=[snap(g,.40,-.24,a,u,.95,34) for a,u in VIEW]; sheet('males_ox',I,6,1800)
if __name__=='__main__': run(fn,620,460,False,None,1)
