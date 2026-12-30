"""Nothing a horse wears comes through what lies over it: every shape of saddle with every blanket, rug, shabrack, armour and bags, at every pace, a slim horse and one in foal. How it measures: layers.js. OUT/layers_*.jpg   WHAT=look pictures only"""
from strips import *
TOL=2.0; FEW=12; ROPE=75 # millimetres, and how many spots of a centimetre may be worse than 1.5
UNDER=[('nothing','c:-1'),('blanket','c:0'),('rain rug','c:-1,rg:1'),('fur','c:-1,rg:2')]+[(f'shabrack {k}',f'c:-1,fs:{k}') for k in range(1,8)]+[('armour',f'c:-1,ar:3'),('armour, blanket','c:0,ar:1')]
CLEAR='rg:0,ar:0,fs:0,fb:0,fm:0,fl:0,sb:0,ln:0,k:0,st:0,c:-1,sk:0'
def combos(kinds): return [(f'{k} + {n}{b and " + bags"}',f'Object.assign({{{CLEAR}}},{{s:1,sk:{k},{t},{"sb:1,k:1" if b else ""}}})') for k in kinds for n,t in UNDER for b in ('',1)]
def ropes(g,ev,J,at): # what pulls a cart and a log, over all of it
    J("window.K=S.cart;K.build(LU.pos.x,LU.pos.z,0);window.HK=S.haul.kit;const V=G.V;window.PULL=k=>{const a=LU.yaw,s=Math.sin(a),c=Math.cos(a),p=LU.pos;if(k){K.x=p.x-s*2.45;K.z=p.z-c*2.45;K.a=a;K.y=p.y;K.S.body.position.set(K.x,p.y,K.z);K.S.body.rotation.set(0,a,0);K.S.body.updateWorldMatrix(true,true);K.S.kit.draw(LU,K.S.body);return K.S.kit.R.mesh}const b=new V(p.x-s*1.5,p.y+.45,p.z-c*1.5);HK.draw(LU,b,a,1,new V(b.x-s,p.y+.3,b.z-c),null,1,null,1);return HK.ropes.mesh}")
    for k,n in ((1,'cart'),(0,'log')): J(f"window.ROPE={k}"); at(n)
    J("window.ROPE=undefined")
def fn(g):
    setup(g); ev=g.evaluate; J=lambda js: T(g,js); w=ev("()=>G.wide(200,86)"); ev("async()=>{window.LM=await import('/tools/test/layers.js');window.SD=await import('/src/saddles.js')}"); J("S.save=()=>{};S.items.lasso=1;S.tool='lasso';S.ward.all=1;S.done.mended=1;LU.act=null;LU.tack({b:1,s:1,c:0})"); mounted(g,w[0],w[1],0)
    kinds=ev("()=>[0,...SD.SADDLES.filter(q=>q&&q.royal!=='blue'&&q.royal!=='green'&&q.royal!=='black').map(q=>q.k)]"); # the royal ones share one shape
    C=combos(kinds); J("window.CO=["+','.join(t for _,t in C)+"];window.RES=CO.map(()=>[0,0,0,0,0].map(()=>({mm:0,n:0,at:null,p:''})));for(const t of CO)LU.tack(t);window.LY=new LM.Layers(LU,G.renderer);LU.skins.frustumCulled=false")
    MEAS="""p=>{LU.root.updateMatrixWorld(true);LY.aim();CO.forEach((t,i)=>{LU.tack(t);LU.saddleBagG.updateMatrixWorld(true);LY.rope=window.ROPE===undefined?null:PULL(ROPE);LY.zero();LY.take();LY.read().forEach((q,k)=>{const o=RES[i][k===3&&LY.rope?4:k];o.n=Math.max(o.n,q.n);if(q.mm>o.mm){o.mm=q.mm;o.at=q.at;o.p=p}})});LY.done()}"""
    HEAT=os.environ.get('HEAT','').split(); I=[] # numbers of combinations to draw at every pace
    def heat(name):
        for k in HEAT if name in os.environ.get('AT',name).split(',') else []: d=ev("k=>{const o=CO[k];LU.root.updateMatrixWorld(true);LU.tack(o);LU.saddleBagG.updateMatrixWorld(true);LY.rope=window.ROPE===undefined?null:PULL(ROPE);LY.aim();LY.zero();LY.take();LY.read();return LY.heat()}",int(k)); I.append(cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),1))
    pairs=[]
    def which(name): # which piece through which, for the combinations in HEAT
        for k in HEAT:
            q=ev("k=>{LU.root.updateMatrixWorld(true);LU.tack(CO[k]);LU.saddleBagG.updateMatrixWorld(true);LY.aim();const O=LM.ORDER,r=[],u=LY.q.material.uniforms.pair.value;for(let a=1;a<8;a++)for(let b=0;b<a;b++){u.set(a,b);LY.zero();LY.take();const m=LY.read().reduce((x,y)=>y.mm>x.mm?y:x);if(m.mm>2)r.push(`${O[b]} through ${O[a]} ${m.mm} mm ${m.n} spots ${m.at}`)}u.set(-1,-1);LY.done();return r}",int(k)); q and pairs.append(f'      {name}: {C[int(k)][0]}: '+'; '.join(q))
    def at(name): t=time.time(); ev(MEAS,name); heat(name); os.environ.get('PAIRS') and which(name); HEAT and J('LU.tack(CO.at(-1))'); os.environ.get('TIME') and print(name,round(time.time()-t,1))
    def off(): T(g,"G.input.stick=null;G.input.toggleGallop=false")
    go(g,.5,0); at('stand'); stick(g,.45,False,0); go(g,1.5,0); at('walk'); go(g,.3,0); at('walk'); stick(g,.9,False,0); go(g,1.5,0); at('trot'); go(g,.17,0); at('trot'); stick(g,1,False,0); go(g,1.5,0); at('canter'); stick(g,1,True,0); go(g,2.5,0)
    for k in range(4): at('gallop'); go(g,.1,0)
    go(g,.2,.6); at('gallop, turning'); go(g,.3,-.6); at('gallop, turning'); T(g,"G.input.tap.jump=1;G.input.jumpNow=true"); go(g,.2,0); at('jump'); go(g,.25,0); at('jump'); go(g,.3,0); at('landing'); go(g,1,0); off(); go(g,.5,0); J("LU.uBreath.value=.019"); at('out of breath'); go(g,1.5,0)
    J("Object.defineProperty(LU.uBelly,'value',{get:()=>1,set(){},configurable:true})"); go(g,.3,0); at('in foal'); stick(g,.9,False,0); go(g,1.2,0); at('in foal, trot'); off(); go(g,1.5,0); J("delete LU.uBelly.value;LU.uBelly.value=0"); ropes(g,ev,J,at)
    if I: sheet('layers_heat',[cv2.resize(x,None,fx=2,fy=2,interpolation=0) for x in I],1)
    q=ev("()=>[1,2,5].map(sk=>{LU.tack({s:1,sk,c:0,rg:0,fs:0,ar:0});return LU.uTk.value.x>.5})"); ok('a saddle with a cloth of its own hides the everyday blanket',not any(q),q); q=ev("()=>{LU.tack({sk:0});const a=LU.uTk.value.x;LU.hideTack('s',1);LU.tack({sk:1});LU.hideTack('s',1);const b=LU.uTk.value.x;LU.hideTack('s',0);return [a,b]}"); ok('the western one lies on it, and it is back without a saddle',q==[1,1],q)
    R=ev("()=>RES"); bad=0; same={}
    for (n,_),r in zip(C,R):
        b=[f"{what} {q['mm']} mm, {q['n']} spots, {q['p']} {q['at']}" for what,q in zip(('cloth in cloth','coat','through the seat','through the bags','over the ropes'),r) if q['mm']>TOL and q['n']>(ROPE if what=='over the ropes' else FEW)]
        if b: bad+=1; same.setdefault(' | '.join(b),[]).append(n)
    if os.environ.get('PAIRS'): print(*pairs,sep='\n')
    for b,L in same.items(): print('   ',', '.join(L[:6]),f'and {len(L)-6} more' if len(L)>6 else '','|',b)
    ok(f'{len(C)} ways to dress it, nothing comes through',not bad,f'{bad} bad; worst '+str([max(r[k]["mm"] for r in R) for k in range(5)])); done()
if __name__=='__main__': run(fn,844,520,False,None,1)
