"""The six hooded capes: colours, the hood button, hood up in the rain, never through her or the horse, sleeping, saving, both ways up: out/cape_*.jpg"""
from play import *
BAD=[]
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
IDS=['cape','capeblack','capegrey','capebrown','capegreen','capeblue']
def fn(g):
    ev=g.evaluate; tour(g,.40); ev("()=>{window.G=__game;window.S=G.surv;window.R=G.rider;window.W=S.ward;S.think&&(S.think.say=()=>{});S.done.got_hat=1;window.P={x:0,y:0,g:0};G.input.poll=()=>{G.input.x=P.x;G.input.y=P.y;G.input.gallop=!!P.g;G.input.pull=false};window.go=n=>{for(let i=0;i<n;i++)G.step(1/60)};go(60)}"); g.wait_for_timeout(1300)
    def cam(n,a,d,h,l): ev("([a,d,h,l])=>{const H=G.mode==='ride'?S.c.horse():null,p=(H||R).pos,q=(H||R).yaw+a,c=G.camera;c.position.set(p.x+Math.sin(q)*d,p.y+h,p.z+Math.cos(q)*d);c.lookAt(p.x,p.y+l,p.z);c.fov=34;c.updateProjectionMatrix();c.updateMatrixWorld();G.render()}",[a,d,h,l]); shot(g,'cape_'+n)
    ev("()=>{document.getElementById('hud').style.visibility='hidden'}")
    for i,id in enumerate(IDS): ev("id=>{S.items[id]=1;W.put(id);R.yaw=0;go(25)}",id); ok(id+' is on',ev("()=>R.cape.mesh.visible&&R.worn.over===W.w.over")); ev("i=>{W.hood=i%2;if(W.hood)W.w.head=null;W.show();go(5)}",i); cam(id,(.55,2.6)[i%3==2],2.9,1.35,1.0)
    DEEP="""()=>{const c=R.cape;let m=0;for(const q of c.p.slice(45)){for(const b of c.C){if(b.arm)continue;const d=q.clone().sub(b.a),t=Math.max(0,Math.min(1,d.dot(b.d)/b.d.lengthSq()));d.addScaledVector(b.d,-t);m=Math.max(m,b.r-d.length())}if(!Number.isFinite(q.x))m=99}return +m.toFixed(3)}"""
    ev("()=>{W.hood=0;W.show();P.y=1;P.g=1}"); D=[]
    for i in range(12): ev("n=>{P.x=n%4<2?.5:-.5;go(20)}",i); D.append(ev(DEEP))
    ok('stays outside of her body, running and turning (metres)',max(D)<.035,D)
    ev("()=>{P.x=P.y=P.g=0;go(60);const H=S.c.herd().find(h=>h.id===1);H.tame=true;H.wild=false;H.bond=200;H.sc={wind:1,jump:1};H.act=null;H.pos.set(R.pos.x+1.2,G.land.height(R.pos.x+1.2,R.pos.z),R.pos.z);H.speed=0;for(let q=0;q<4&&G.mode!=='ride';q++){G.input.tap.mount=1;go(150)}}"); ok('in the saddle',ev("()=>G.mode")=='ride'); D=[]
    ev("()=>{P.y=1;P.g=1}")
    for i in range(10): ev("n=>{P.x=n%4<2?.35:-.35;go(20)}",i); D.append(ev(DEEP))
    ok('and at a gallop',max(D)<.045,D); cam('gallop',1.9,4.6,2.0,1.5); ev("()=>{P.x=P.y=P.g=0;go(120);for(let q=0;q<4&&G.mode!=='walk';q++){G.input.tap.mount=1;go(150)}}")
    r=ev("""()=>{const o={};W.w.head='hat';W.hood=0;W.show();const w=S.c.weather,d=Object.getOwnPropertyDescriptor(w,'wet');const set=v=>Object.defineProperty(w,'wet',{value:v,writable:true,configurable:true});set(.9);W.update(.016);o.hat=!!R.hood;W.w.head=null;W.show();o.rain=!!R.hood;o.hair=R.mane.mesh.visible;set(0);W.update(.016);o.dry=!!R.hood;if(d)Object.defineProperty(w,'wet',d);return o}"""); ok('hood up in the rain, but not over a hat, and down again',r==dict(hat=False,rain=True,hair=False,dry=False),r)
    ev("()=>{document.getElementById('hud').style.visibility='';W.w.head='hat';W.show();W.open();W.at='over';W.draw()}"); t=lambda: ev("()=>document.querySelector('#me .dip').textContent"); a=t(); ev("()=>document.querySelector('#me .dip').click()"); ok('the button lifts the hood, the hat goes',a=='Hood up' and t()=='Hood down' and ev("()=>!!R.hood&&!R.hat.visible&&W.w.head===null"),[a,t()])
    for n,w,h in (('wide',725,331),('high',393,671)): g.set_viewport_size(dict(width=w,height=h)); ev("()=>go(30)"); g.wait_for_timeout(300); g.screenshot(path=f'{OUT}/cape_page_{n}.jpg',type='jpeg',quality=88)
    ev("()=>{S.closePanel();R.tuck(true);go(3)}"); ok('off in bed',ev("()=>!R.cape.mesh.visible")); ev("()=>{R.tuck(false);go(3)}"); ok('on again',ev("()=>R.cape.mesh.visible"))
    d=ev("()=>{const d=JSON.parse(JSON.stringify(W.data()));W.w.over=null;W.hood=0;W.load(d);return [W.w.over,W.hood]}"); ok('saved with the hood',d==['capeblue',True],d); ev("()=>{W.w.over=null;W.show()}"); ok('and gone when it is off',ev("()=>!R.cape.mesh.visible&&R.mane.mesh.visible"))
    print('problems',BAD)
if __name__=='__main__': run(fn,430,430)
