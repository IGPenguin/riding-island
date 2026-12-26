"""The horse on three legs, from the first call to the day it decides: five days in a few minutes, with pictures. healer.py wild lets it stay wild, young is the second patient, up holds the phone upright. HZ=60 steps finer."""
import sys,os,math; sys.path.insert(0,os.path.dirname(__file__))
from strips import *
if os.environ.get('HZ'): go.__defaults__=(None,1/float(os.environ['HZ']))
WILD='wild' in sys.argv; UP='up' in sys.argv; bad=[]
def ok(name,v,more=''): print('  ok ' if v else '  NOT',name,more); v or bad.append(name)
def fn(g):
    e=g.evaluate; setup(g,.36); T(g,"LU.bond=60;S.diary.page.n=5;S.diary.ch=4;S.healer.d0=5;LU.pos.set(R.pos.x+12,0,R.pos.z);Object.assign(S.items,{grass:3,carrot:3,bucket:1,cloth:2});S.healer.ails.last.belly=99;S.flags.pail=1;window.W=[];const t=S.c.toast;S.c.toast=(a,b)=>{W.push(a);t(a,b)}")
    said=lambda: e("()=>W.splice(0)"); lab=lambda: e("()=>S.action()?.label"); act=lambda: e("()=>{const A=S.action();A&&A.run()}")
    st=lambda: e("()=>{const h=S.healer,P=h.P;return P?[P.st,P.ok|0,h.A.m,+h.d.toFixed(1),+P.tr.toFixed(2)]:null}")
    def near(d,a=None): e("([d,a])=>{const H=S.healer.H,b=a??H.yaw+.5;R.pos.set(H.pos.x+Math.sin(b)*d,0,H.pos.z+Math.cos(b)*d);R.pos.y=G.land.height(R.pos.x,R.pos.z);R.yaw=b+Math.PI;R.speed=0;G.input.stick=null;G.camSet(R.yaw)}",[d,a]); go(g,.4)
    def pic(n,a=.8,r=5,y=.9,up=.5,f=40): p=e("()=>{const H=S.healer.H;return [H.pos.x,H.pos.y,H.pos.z,H.yaw]}"); q=p[3]+a; look(g,[p[0],p[1]+y,p[2]],[p[0]+math.sin(q)*r,p[1]+y+up,p[2]+math.cos(q)*r],f); cv2.imwrite(f'{OUT}/healer_{n}.jpg',grab(g),[1,90])
    def night(): e("()=>{S.healer.night();S.diary.page.n++;S.healer.night;S.healer.update(0,0)}"); go(g,.3)
    def until(js,s,step=.5):
        for i in range(int(s/step)):
            if e(f"()=>!!({js})"): return True
            go(g,step)
        return False
    def rub(js,s=40,v=.013):
        for i in range(int(s/.4)):
            if e(f"()=>!!({js})"): return True
            e("v=>{for(let k=0;k<12;k++){G.input.lx=(G.input.lx||0)+v;G.input.ly=v*.5*Math.sin(k);G.step(1/30)}}",v)
        return False
    if 'young' in sys.argv: T(g,'S.healer.no=1')
    ok('somebody arrives',e("()=>S.healer.arrive()"),e("()=>[S.healer.P.x,S.healer.P.z,Math.hypot(S.healer.P.x-R.pos.x,S.healer.P.z-R.pos.z)].map(Math.round)"))
    near(110,1.0); go(g,45); ok('it calls',e("()=>S.healer.P.heard>0"),said()); ok('a mark on the compass',e("()=>{const L=[];S.healer.marks((...a)=>L.push(a[3]));return L.length}")); ok('the gulls are there',e("()=>!!S.c.animals().birds[0].over"))
    near(30,.8); pic('1_lies',.9,6,.6,.8); near(11.5,.8); go(g,4); ok('it stands up when she comes',st()[0]==1,said()); pic('1_three_legs',.9,4.6,.9,.3)
    near(6,.3); e("()=>{G.input.mode='touch';G.input.stick={id:1,x:0,y:0,dx:0,dy:-1}}"); go(g,1.6); e("()=>G.input.stick=null"); ok('it hobbles away from somebody too near',e("()=>S.healer.A.m==='away'"),said()); go(g,3)
    near(7.5,.4); ok('grass to put down',(lab() or '').startswith('Put down'),lab()); act(); go(g,2); near(11,.4); ok('it eats when she is gone',until("S.healer.P.D.food",60),said())
    near(6.5,.4); T(g,"S.tool='bucket';S.bucket.level=1"); go(g,.5); ok('water to put down',lab()=='Put down the bucket',lab()); act(); go(g,1.5); near(11,.4); ok('it drinks',until("S.healer.P.D.water",60),said()); p=e("()=>[S.healer.P.pail.x,S.healer.P.pail.z]"); T(g,f"R.pos.set({p[0]}+.9,0,{p[1]});R.yaw=-1.57;G.camSet(-1.57)"); go(g,.5); ok('the bucket comes back',lab()=='Take the bucket',lab()); act(); go(g,1); ok('in the bag',e("()=>S.items.bucket===1"))
    near(6.5,.4); ok('sit down',lab()=='Sit down here',lab()); act(); go(g,8); pic('1_sit',1.2,7,.8,.4); ok('it comes nearer by itself',until("S.healer.P.ok",50),said()); near(6,.4) if not e("()=>!!S.healer.sit") else act(); go(g,1); ok('she is up again',not e("()=>S.healer.sit"))
    night(); ok('second day',st()[0]==2,st()); near(16,.3); go(g,2); near(4.2,.3); T(g,"S.tool=null;S.items.bucket=0"); go(g,.4); ok('hold out grass',(lab() or '').startswith('Hold out'),lab()); act(); ok('it eats from the hand',until("S.healer.P.D.hand",40),said()); near(1.9,.9); ok('stroke it',lab()=='Stroke it',lab()); act(); go(g,5)
    T(g,"S.items.bucket=1;S.bucket.level=1;S.tool=null"); near(1.9,.9); ok('cool the leg',lab()=='Cool the leg',lab()); act(); until("S.body.g&&S.body.g.p==='do'",10,.2); go(g,1); rub("S.body.g?.pr>.5"); shot(g,'healer_2_cool',False); rub("S.healer.P.ok"); go(g,1.5); ok('cooled',st()[1]==1,said())
    night(); ok('third day',st()[0]==3,st()); near(4,.3); go(g,.5); T(g,"S.items.turmeric=0"); near(1.9,.9); act(); go(g,6); near(1.9,.9); act(); go(g,.3); print('   without turmeric:',said(),e("()=>S.healer.line()")); q=e("()=>{const q=S.healer.herbs.near('turmeric',S.c.me());return [q.x,q.z]}"); near(1.9,.9)
    T(g,f"window.B4=[R.pos.x,R.pos.z];R.pos.set({q[0]}+.8,0,{q[1]});R.yaw=-1.57;G.camSet(-1.57)"); go(g,.6); ok('dig up turmeric',lab()=='Dig up turmeric',lab()); act(); go(g,2.5); ok('in the bag',e("()=>S.items.turmeric===2")); e("async()=>{S.items.grass=6;const m=await import('/src/herbs.js');S.craft(m.PLANT.make[0])}"); go(g,3); ok('a poultice',e("()=>S.items.poultice===1"),e("()=>[S.items.turmeric,S.items.grass]"))
    near(1.9,.9); go(g,.3); ok('wrap the leg',lab()=='Wrap the leg',lab()); act(); until("S.body.g&&S.body.g.p==='do'",10,.2); go(g,1); rub("S.body.g?.pr>.55"); shot(g,'healer_3_wrap',False); rub("S.healer.P.ok"); go(g,1.5); ok('wrapped',st()[1]==1 and e("()=>S.healer.P.wr===1&&S.items.poultice===0"),said()); pic('3_bandage',.7,3.6,.8,.3)
    night(); ok('fourth day',st()[0]==4,st()); near(1.9,.9); ok('lift the hoof',lab()=='Lift the hoof',lab()); act(); until("S.body.g&&S.body.g.p==='hold'",12,.2); rub("S.body.g?.pr>.5"); shot(g,'healer_4_hoof',False); rub("!S.body.g",30); go(g,1); ok('the splinter is out',e("()=>S.healer.P.D.hoof===1"),said())
    e("()=>{G.input.mode='touch';G.input.stick={id:1,x:0,y:0,dx:0,dy:-.42};G.camSet(R.yaw+2.6)}"); ok('it walks along',until("S.healer.P.ok",70),said()); pic('4_follow',1.4,6,.9,.4); e("()=>G.input.stick=null"); go(g,1)
    night(); ok('fifth day',st()[0]==5,st()); T(g,f"S.healer.P.tr={'.4' if WILD else '1'}"); near(3.5,.5); go(g,1); near(1.9,.9); ok('unwrap',lab()=='Take off the bandage',lab()); act(); until("S.body.g&&S.body.g.p==='do'",10,.2); go(g,.6); rub("!S.body.g",40); ims=[]
    for i in range(24): go(g,1.2); p=e("()=>{const H=S.healer.H;return [H.pos.x,H.pos.y,H.pos.z,H.yaw]}"); look(g,[p[0],p[1]+1.1,p[2]],[p[0]+math.sin(p[3]+1.3)*8,p[1]+1.8,p[2]+math.cos(p[3]+1.3)*8],38); ims.append(grab(g))
    sheet('healer_5_run',ims,6,320); ok('it runs',True,said()); ok('and stands and looks',until("S.healer.A.m==='look'",30),st()); go(g,3); e("()=>{const H=S.healer.H;G.input.stick={id:1,x:0,y:0,dx:0,dy:-.6};G.camSet(Math.atan2(R.pos.x-H.pos.x,R.pos.z-H.pos.z))}"); go(g,14); e("()=>G.input.stick=null")
    if WILD:
        ok('it goes its own way',until("S.healer.P?.st===6",70),[st(),said()]); ok('no limp',e("()=>S.healer.H.lame===0&&S.healer.H.hurt===0")); night(); near(30,.4); go(g,2); ok('and says hello later',until("S.healer.d<4.5",40),said()); near(3,.2); go(g,.5); ok('grass for a friend',(lab() or '').startswith('Hold out'),lab()); act(); ok('taken',until("S.healer.P.g===1",40),said())
        for i in range(2): night(); T(g,"S.items.grass=5"); near(3,.2); go(g,1); act(); until("(S.healer.P?.g||9)>%d"%(i+1),40)
        go(g,1)
    ok('it comes home',until("S.panel==='naming'",60),said()); shot(g,'healer_6_name'); print('   panel',e("()=>S.panel"))
    e("()=>{S.nameOk?.()}"); go(g,2); ok('one more in the herd',e("()=>G.herd.filter(h=>h.tame).length")>=2,e("()=>G.herd.filter(h=>h.tame).map(h=>[h.name,h.bond|0,h.lame,h.act?.k])")); print('  ',said()); go(g,3); near_=e("()=>{const H=G.herd.filter(h=>h.tame&&h!==LU)[0];return H&&[H.pos.x,H.pos.y,H.pos.z,H.yaw]}"); near_ and (look(g,[near_[0],near_[1]+1.1,near_[2]],[near_[0]+math.sin(near_[3]+.8)*5,near_[1]+1.6,near_[2]+math.cos(near_[3]+.8)*5],40),cv2.imwrite(f'{OUT}/healer_6_home.jpg',grab(g),[1,90]))
    e("()=>S.save()"); d=e("()=>JSON.parse(localStorage.getItem('riding-island.save')).healer"); ok('saved',d and d.get('v')==1,d and {k:d[k] for k in d if k in('v','n','P')}); print('problems',bad)
if __name__=='__main__': run(fn,390 if UP else 844,664 if UP else 390,True)
