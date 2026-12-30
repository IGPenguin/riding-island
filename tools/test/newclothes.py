"""Every piece of clothing added since v0.10, on her: front, side, back and close, then running, riding, sitting, shooting and arms up, sensible sets, and what each costs to build.
newclothes.py look [ids or a set like head=hidehelm,hair=loose] | move [...] | sets | hair | page | dyes | glow | cost     (no word: cost and checks). out/nc_*.jpg"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from strips import *
import strips
BARE=dict(over=None,neck=None,arms=None,head=None,belt='belt',top='blouse',legs='breeches',feet='boots',under='bikini',hair='plait')
NEW=dict(head='hidehelm knighthelm eyepatch earring plume_tricorn hairbone woodmask',neck='gorget mailcoif seaglass coralneck coinneck linenchoker wovenshawl bandolier spikecollar',top='brigandine surcoat sailorshirt bandtop',over='bamboovest knightplate corsaircoat coat',
 arms='boneguards gauntlets coralcuffs wovenbands archerguard spikeband',belt='warbelt coinbelt coralbelt palmbelt pouchbelt braidsash silverbelt',legs='hidegreaves knightgreaves',feet='ironboots sabatons sandals espadrilles furboots pirateboots',under='reefsarong rashguard retrobikini petalwrap')
SLOT={i:k for k,v in NEW.items() for i in v.split()}
def bare_for(i): return dict(legs=None,feet=None,top=None,belt=None) if SLOT.get(i)=='under' else {}
# where to look (up from the ground), from how far
AT=dict(head=(1.62,1.05,.62),neck=(1.40,1.35,.85),top=(1.20,1.9,1.0),over=(1.15,2.1,1.1),arms=None,belt=(.98,1.25,.75),legs=(.55,1.9,1.0),feet=(.20,1.25,.75),under=(1.12,2.1,1.1),all=(1.0,3.3,1.6),hip=(.84,.75,.55),throat=(1.44,.62,.42))
def setup_(g,tod=.42):
    setup(g,tod); T(g,"S.ward.all=true;S.save=()=>{};S.think&&(S.think.say=()=>{});S.done.got_hat=1;window.Q=null;for(let i=0;i<360;i++){const a=i/57.3,r=G.land.shoreR(a)-13,x=Math.cos(a)*r,z=Math.sin(a)*r,h=G.land.height;let s=0;for(let k=-4;k<=4;k++)s=Math.max(s,Math.abs(h(x-Math.sin(a)*k,z+Math.cos(a)*k)-h(x,z)));if((!Q||s<Q[0])&&!G.surv.c.solids.some(o=>Math.hypot(o.x-x,o.z-z)<9))Q=[s,x,z]}R.pos.set(Q[1],0,Q[2]);LU.pos.set(Q[1]+40,0,Q[2]);R.yaw=.9;G.camSet(.9);S.ward.w.weapon=S.ward.w.ranged=null;window.bone=n=>R.flesh.skeleton.bones[R.N.indexOf(R.J[n])].getWorldPosition(new G.V())"); go(g,.6)
def wear(g,o,settle=.5):
    g.evaluate("([b,o])=>{S.ward.dry=null;Object.assign(S.ward.w,b,o);S.ward.show()}",[BARE,o]); go(g,settle)
def parse(a):
    if '=' not in a: return a,{**bare_for(a),SLOT.get(a,'top'):a},SLOT.get(a,'all')
    o={}; z='all'
    for q in a.split(','):
        k,v=q.split('=')
        if k=='at': z=v
        else: o[k]=None if v in('','0') else v
    return a,o,z
def label(i,t): i=i.copy(); cv2.rectangle(i,(0,0),(i.shape[1],20),(20,20,20),-1); cv2.putText(i,t,(5,15),cv2.FONT_HERSHEY_SIMPLEX,.45,(255,255,255),1,cv2.LINE_AA); return i
def views(g,name,zone):
    L=[]
    if AT.get(zone): y,r,c=AT[zone]; V=[([0,y,0],.35,r),([0,y,0],1.6,r),([0,y,0],3.5,r),([0,y+(.05 if zone in('top','over','under') else 0),.02],-.45,c)]
    else:
        p=g.evaluate("()=>{const v=bone('LeftForeArm').lerp(bone('LeftHand'),.6);return R.root.worldToLocal(v).toArray()}"); V=[(p,.5,.8),(p,1.7,.8),(p,3.0,.8),(p,1.0,.5)]
    for at,a,r in V: rcam(g,at,a,r,.12*r,34); L.append(grab(g))
    L[0]=label(L[0],name); return L
def looks(names,out,size=None):
    def f(g):
        setup_(g,float(os.environ.get('TOD','.42'))); rows=[]
        for a in names:
            n,o,z=parse(a); wear(g,o); rows+=views(g,n,z)
        for i in range(0,len(rows),16): sheet(f'{out}{i//16}',rows[i:i+16],4,size)
    return f
def moving(names,out):
    """running from the side and behind, bow drawn, both hands up at her hair, sitting on the ground, and in the saddle with her feet in the stirrups"""
    def f(g):
        setup_(g); rows=[]; T(g,"LU.tack({s:1,b:1,k:0,c:0});")
        P=g.evaluate("()=>[R.pos.x,R.pos.z]"); Y=2.5
        def at(b,a,r,dy=0,up=.2,f=38): p=g.evaluate("n=>{const v=bone(n);return [v.x,v.y,v.z,G.mode==='ride'?LU.yaw:R.yaw]}",b); y=p[3]+a; look(g,[p[0],p[1]+dy,p[2]],[p[0]+math.sin(y)*r,p[1]+dy+up,p[2]+math.cos(y)*r],f); return grab(g)
        for a in names:
            n,o,z=parse(a); wear(g,o,.2); T(g,f"R.pos.set({P[0]},0,{P[1]});R.yaw={Y};S.tool=null"); L=[]
            stick(g,1,True,Y); go(g,1.13,Y); L.append(at('Hips',1.2,2.9)); go(g,.14,Y); L.append(at('Hips',2.7,2.9)); stick(g,0,False,Y); go(g,.6,Y)
            T(g,"S.items.bow=1;S.items.arrows=9;S.tool='bow';G.input.lasso=true"); go(g,1.2,Y); L.append(at('Spine2',.9,2.0)); T(g,"S.items.bow=S.items.arrows=0;S.ward.w.ranged=null;S.tool='hands';G.input.lasso=false"); go(g,.8,Y)
            g.evaluate("([n,c])=>{for(let i=0;i<n;i++){S.hands.ge={k:'hair',t:1.5,len:3.6};G.camSet(c);G.step(1/30)}}",[24,Y]); L.append(at('Spine2',.6,2.0)); T(g,"S.hands.ge=null")
            g.evaluate("([n,c])=>{for(let i=0;i<n;i++){S.healer.P??=(window.PF={leg:1,D:{},st:0,p:0});S.healer.sit={t:i/30,k:1,e:0,yaw:R.yaw};G.camSet(c);G.step(1/30)}}",[30,Y]); L.append(at('Hips',.8,2.2,.15,.35)); T(g,"S.healer.sit=null;if(window.PF){S.healer.P=null;PF=null}"); go(g,.5,Y)
            mounted(g,P[0]+3,P[1],Y); L.append(at('Hips',1.1,2.9,-.05,.35)); L.append(at('LeftFoot',1.3,1.0,.12,.12))
            if g.evaluate("()=>G.mode")!='ride': print('NOT RIDING',n)
            T(g,"G.input.tap.mount=1"); go(g,3); L[0]=label(L[0],n); rows+=L
        for i in range(0,len(rows),42): sheet(f'{out}{i//42}',rows[i:i+42],7,280)
    return f
HAIR='pony plait plaits loose bun bob pixie strands slick wavy curly buzz undercut'.split()
SETS=['over=corsaircoat,top=blouse,neck=0,belt=braidsash,feet=pirateboots,head=plume_tricorn,hair=loose','over=corsaircoat,top=shirt,legs=jeans,feet=pirateboots,neck=bandolier','over=corsaircoat,top=0,neck=coralneck,legs=shorts,feet=sandals,belt=coralbelt','over=knightplate,top=surcoat,neck=mailcoif,head=knighthelm,arms=gauntlets,legs=knightgreaves,feet=sabatons,belt=0',
 'over=knightplate,top=blouse,neck=mailcoif,arms=gauntlets,belt=warbelt,feet=sabatons','over=bamboovest,top=shirt,arms=boneguards,head=hidehelm,neck=gorget,legs=hidegreaves,feet=ironboots,belt=warbelt','over=cape,top=brigandine,neck=gorget,legs=hidegreaves,feet=ironboots,belt=warbelt','over=bamboovest,top=0,legs=skirt,feet=sandals,belt=palmbelt,neck=seaglass',
 'top=sailorshirt,legs=linentrousers,feet=espadrilles,belt=braidsash,neck=linenchoker','top=surcoat,neck=mailcoif,legs=skirt,belt=silverbelt,feet=furboots','top=brigandine,legs=kilt,feet=furboots,belt=pouchbelt,arms=archerguard','under=rashguard,top=0,legs=shorts,feet=sandals,belt=coralbelt,arms=coralcuffs']
def cost(g):
    """milliseconds to build each piece on a processor slowed down six times (about a phone), and what the card gets: meshes on her, points in the one kit mesh. The oldest bikini takes 500 here"""
    setup_(g); slow=float(os.environ.get('SLOW','6')); g.context.new_cdp_session(g).send('Emulation.setCPUThrottlingRate',{'rate':slow})
    L=g.evaluate("""([N,B])=>{const n=()=>{let k=0;R.root.traverseVisible(o=>{if((o.isMesh||o.isInstancedMesh)&&o.geometry.index?.count!==0)k++});return k},o={};const put=x=>{Object.assign(S.ward.w,B,x);S.ward.show()};put({over:'denimjacket'});put({over:'ridingcoat'});o['(riding coat)']=[0,n(),R.kit.geometry.attributes.position.count,0];put({});for(const [k,v] of Object.entries(N))for(const id of v.split(' ')){put({});const t0=performance.now();put(k==='under'?{under:id,top:null,legs:null,feet:null,belt:null}:{[k]:id});const t1=performance.now();o[id]=[Math.round(t1-t0),n(),R.kit.geometry.attributes.position.count];put({});const t2=performance.now();put({[k]:id});o[id].push(Math.round(performance.now()-t2))}return o}""",[NEW,BARE]); bad=[]
    mid=sorted(v[0] for v in L.values())[len(L)//2]; most=800*max(1,mid/140) # a busy machine is slow with every piece
    for k,v in L.items(): print(f'{k:14s} first {v[0]:4d} ms  again {v[3]:3d} ms  meshes {v[1]:3d}  kit points {v[2]:6d}'); v[0]>most and bad.append(k)
    print('problems',bad+[i for i in SLOT if i not in L])
def page(g):
    """the page about her in the knight's things and the pirate's, every tile, and three dyes"""
    setup_(g); T(g,"S.done.raided=1;G.input.set('touch')"); I=[]
    def shot_(n): go(g,.6); g.evaluate("()=>G.render()"); g.screenshot(path=f'{OUT}/{n}.jpg',type='jpeg',quality=88)
    for n,o in (('a',SETS[3]),('b',SETS[0]),('c',SETS[7])):
        _,w,_=parse(o); wear(g,w); g.evaluate("a=>{S.ward.open(a)}",dict(a='over',b='belt',c='arms')[n]); shot_(f'nc_page_{n}'); T(g,"S.closePanel()"); go(g,.3)
def dyes(g):
    """a colour on every new piece that takes one: the main stuff changes, trims stay"""
    setup_(g); rows=[]
    for i in SLOT:
        _,o,z=parse(i); g.evaluate("i=>{S.ward.col={[i]:'blue',k:{[i]:1}}}",i); wear(g,o,.2); v=views(g,i,z); rows.append(v[3] if z!='head' else v[0]); 
        if len(rows)==1: rows[0]=label(rows[0],i)
        else: rows[-1]=label(rows[-1],i)
    T(g,"S.ward.col={}"); sheet('nc_dyes',rows,9,230)
def glow(names):
    def f(g):
        """the glowing dye on everything she wears, by night and by day"""
        rows=[]
        for tod in (.95,.42):
            setup_(g,tod)
            for a in names: n,o,z=parse(a); g.evaluate("o=>{S.ward.col={k:{}};for(const i of Object.values(o))if(i){S.ward.col[i]='glow';S.ward.col.k[i]=1}}",{**BARE,**o}); wear(g,o); rows+=views(g,n,z)
        T(g,"S.ward.col={}"); sheet('nc_glow',rows,8,300)
    return f
if __name__=='__main__':
    w=sys.argv[1:] or ['cost']; k,a=w[0],w[1:]; A=a or [i for i in SLOT]
    if a and a[0] in NEW: A=NEW[a[0]].split()
    o='nc_'+(a[0] if a and '=' not in a[0] else k)
    if k=='look': run(looks(A,o+'_'),420,470,False,None,1)
    elif k=='move': run(moving(A,'nc_move_'+(a[0] if a and '=' not in a[0] else '')+'_'),300,400,False,None,1)
    elif k=='sets': run(looks([s for s in SETS],'nc_sets_'),420,560,False,None,1)
    elif k=='setmove': run(moving(SETS if not a else [SETS[int(i)] for i in a],'nc_setmove_'),300,400,False,None,1)
    elif k=='hair': run(looks([f'head={h},hair={x},at=head' for h in (a or ['hidehelm','knighthelm','plume_tricorn','eyepatch']) for x in HAIR],'nc_hair_'),260,300,False,None,1)
    elif k=='page':
        for w,h in ((390,664),(725,331)): strips.OUT=OUT; run(page,w,h,True,None,1.5); [os.replace(f'{OUT}/nc_page_{n}.jpg',f'{OUT}/nc_page_{n}_{w}.jpg') for n in 'abc']
    elif k=='glow': run(glow(a or ['belt=belt','top=dress','over=cape,top=shirt,legs=jeans','top=surcoat,feet=pirateboots','over=corsaircoat','under=rashguard,top=0,legs=0,feet=0,belt=0']),420,560,False,None,1)
    elif k=='dyes': run(dyes,420,470,False,None,1)
    else: run(cost,420,470,False,None,1)
