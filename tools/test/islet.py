"""Coral Islet from end to end: across the strait on foot and on horseback, the riddle played like a stranger, every find, a reload, and saves from before it grew.
WHAT="swim play finds rpg save old solved map look night" islet.py   Pictures: islet_*.jpg. Ends with `problems []`"""
from play import *
WHAT=os.environ.get('WHAT','swim play finds rpg save old solved map look night').split(); bad=[]
OUT_=OUT
def ok(c,t):
    print(('ok   ' if c else 'BAD  ')+t)
    if not c: bad.append(t)
READY="""async()=>{window.G=__game;window.S=G.surv;window.I=await import('./src/island.js');window.at=(u,v)=>I.onIslet(u,v);window.go=(u,v,yaw)=>{const [x,z]=at(u,v);G.rider.pos.set(x,I.height(x,z),z);if(yaw!==undefined){G.rider.yaw=yaw;G.camSet(yaw)}G.rider.vy=0};
window.say=[];const t=G.surv.c.toast;G.surv.c.toast=(m,ms)=>{say.push(m);t(m,ms)};const n=G.surv.c.note;G.surv.c.note=(m,ms)=>{say.push('note: '+m);n(m,ms)};
window.can=()=>{const L=[],s=S,P=G.rider.pos;const near=(x,z,r,label,run)=>{const d=Math.hypot(P.x-x,P.z-z);if(d<r)L.push([label,d,run])};s.islet.actions(near,P);s.rpgFinds.actions(near,P);return L.sort((a,b)=>a[1]-b[1])};
window.press=w=>{const q=can().find(q=>q[0].includes(w));if(!q)return 'no '+w+': '+can().map(q=>q[0]).join(', ');q[2]();return 'ok'}}"""
def begin(g,tod=.42): tour(g,tod); ride(g); g.evaluate(READY)
def said(g): return g.evaluate("()=>say.splice(0)")
def swim(g):
    ev=g.evaluate; begin(g)
    for horse in (0,1):
        # from the main beach straight across, steering at the landing beach the way a player holds the stick
        ev("""h=>{const [x1,z1]=at(-99,6),a=Math.atan2(z1,x1),r=I.shoreR(a)-6,x=Math.cos(a)*r,z=Math.sin(a)*r;if(h){LU.pos.set(x,I.height(x,z),z);G.surv.c.setFriend(LU)}G.rider.pos.set(x,I.height(x,z),z);window.goal=at(-70,8)}""",horse)
        r=ev("""h=>{const dt=1/30,c=S.c,R=G.rider;let deep=0,low=9,n=0,dead=0;for(;n<30*200;n++){const p=h?LU.pos:R.pos,w=Math.atan2(goal[0]-p.x,goal[1]-p.z);if(h){c.drive(LU,dt,4,w)}else{G.input.stick={id:1,x:0,y:0,dx:0,dy:-1};G.camSet(w)}G.step(dt);const io=I.isletOffshore(p.x,p.z),d=c.surface(p.x,p.z);deep=Math.max(deep,d.water-d.h);low=Math.min(low,p.y);if(io<-12)break}G.input.stick=null;const p=h?LU.pos:R.pos;return [n/30,+deep.toFixed(2),+low.toFixed(2),+I.isletOffshore(p.x,p.z).toFixed(1),+(p.y-I.height(p.x,p.z)).toFixed(2)]}""",horse)
        ok(r[3]<-10 and abs(r[4])<.5,f"{'horse' if horse else 'on foot'}: across in {r[0]:.0f} s, deepest {r[1]} m, ends {r[3]} m from the water, {r[4]} m over the ground")
    ok(ev("()=>S.seen.islet===1&&S.deeds.has?.('islet')!==false"),'the islet is found'); print(said(g))
def play(g):
    ev=g.evaluate; begin(g); ev("()=>{S.items.mushroom=0;go(-2,17)}"); sim(g,.5)
    ev("()=>go(...I.isletUV(S.islet.bellAt.x,S.islet.bellAt.z).map((q,i)=>q-(i?.9:0)))"); sim(g,.3); print(ev("()=>can().map(q=>q[0])")); ok(ev("()=>press('Ring')")=='ok','an empty shrine: the bell can be rung'); sim(g,1); print(said(g)); ok(not ev("()=>S.islet.solved"),'and nothing opens')
    ev("()=>{const q=S.islet.bowlSpots[0];G.rider.pos.x=q.x+.7;G.rider.pos.z=q.z}"); sim(g,.3); ok(ev("()=>press('bowl')")=='ok','the bowl says what it wants'); print(said(g))
    ev("()=>{const q=S.islet.steleAt;G.rider.pos.x=q.x+.6;G.rider.pos.z=q.z+.6}"); sim(g,.3); ok(ev("()=>press('carving')")=='ok','the carving can be read'); print(said(g))
    n=ev("()=>{let n=0;for(const s of S.forage.spots)if(s.id==='mushroom'&&I.isletOffshore(s.x,s.z)<0&&n<3){S.forage.take(s);S.items.mushroom=(S.items.mushroom||0)+1;n++}return [n,S.forage.spots.filter(s=>I.isletOffshore(s.x,s.z)<0).reduce((o,s)=>(o[s.id]=(o[s.id]||0)+1,o),{})]}"); ok(n[0]==3,f'three caps grow on the islet: {n[1]}')
    for i in range(3): ev("i=>{const q=S.islet.bowlSpots[i];G.rider.pos.x=q.x+.7;G.rider.pos.z=q.z}",i); sim(g,.8); ok(ev("()=>press('glowing cap')")=='ok',f'bowl {i+1}')
    print(said(g)); ok(not ev("()=>S.islet.solved"),'the bell still has to be rung'); ev("()=>{const q=S.islet.bellAt;G.rider.pos.x=q.x+.8;G.rider.pos.z=q.z}"); sim(g,.5); ok(ev("()=>press('Ring')")=='ok','ring'); ok(ev("()=>S.islet.solved&&S.items.glowbrush>0"),'solved, brush in the bag')
    for i in range(6): sim(g,.45); ev("()=>{const i=S.islet,[x,z]=i.W(6.2,1.9);const c=G.camera;c.position.set(x,i.sy+2.2,z);const [X,Z]=i.W(0,0);c.fov=48;c.updateProjectionMatrix();c.lookAt(X,i.sy+1.5,Z);c.updateMatrixWorld(true)}"); shot(g,f'islet_ring{i}',False)
    g.wait_for_timeout(1700); print(said(g))
def finds(g):
    ev=g.evaluate; begin(g); ev("()=>{S.items.flower=2}"); I=ev("()=>({...S.items})")
    for spot,w in (('chest','chest'),('tridentAt','trident'),('den','shell'),('cairn','bottle'),('wreckAt','boards')):
        ev("k=>{const q=S.islet[k];G.rider.pos.set(q.x+.9,I.height(q.x+.9,q.z),q.z)}",spot); sim(g,.6); d=ev("k=>{const q=S.islet[k];return +Math.hypot(G.rider.pos.x-q.x,G.rider.pos.z-q.z).toFixed(2)}",spot); r=ev("w=>press(w)",w); ok(r=='ok',f'{spot}: {d} m away, {r}'); sim(g,1)
    ev("()=>{const q=S.islet.clams[0];G.rider.pos.set(q.x+.8,0,q.z)}"); sim(g,.5); ok(ev("()=>press('coral')")=='ok','clams under the coral')
    ev("()=>{const o=S.islet.beasts.T[0];o.hide=0;o.in=0;G.rider.pos.set(o.p.x+Math.sin(o.yaw)*1.5,0,o.p.z+Math.cos(o.yaw)*1.5)}"); sim(g,.5); ok(ev("()=>press('neck')")=='ok','a tortoise is scratched'); sim(g,1.6); ok(ev("()=>press('flower')")=='ok','and fed')
    g.wait_for_timeout(900); print('\n'.join(said(g))); J=ev("()=>({...S.items})"); print({k:J[k]-(I.get(k) or 0) for k in J if J[k]!=(I.get(k) or 0)})
def save(g):
    ev=g.evaluate; begin(g); ev("()=>{const i=S.islet;i.bowls=[1,1,1];i.awaken();i.chestOpen=true;i.gotTrident=true;i.got={den:1,top:1};go(-40,6);i.sync();S.save()}"); sim(g,.5); ev("()=>{S.save()}"); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=60000); ev(READY); g.evaluate("()=>{S.cast.begin=()=>{};G.begin()}"); sim(g,.6)
    r=ev("()=>{const i=S.islet,p=G.rider.pos;return [i.solved,i.fire.visible,i.chestOpen,i.tridentProp.visible,i.denPearls.visible,i.bottle.visible,I.isletOffshore(p.x,p.z)<-10,Math.abs(p.y-I.height(p.x,p.z))<.3,S.items.glowbrush]}"); ok(r==[True,True,True,False,False,False,True,True,1],f'after a reload {r}')
OLD="""()=>{const s=JSON.parse(localStorage.getItem('riding-island.save'));s.w=7;s.me=[372,-399];s.islet={b:[1,1,0],s:0,c:1,t:1};s.seen.islet=1;s.builds=[['fire',384,-418,0,0],['bed',386,-416.5,0,0]];s.horses[0].x=390;s.horses[0].z=-400;localStorage.setItem('riding-island.save',JSON.stringify(s))}"""
def old(g):
    ev=g.evaluate; begin(g); ev("()=>{go(-40,6);S.save()}"); keys=ev("()=>Object.keys(localStorage)"); k=[q for q in keys if q.endswith('save')][0]; ev("()=>{S.save=()=>{}}"); ev(OLD.replace('riding-island.save',k)); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=60000); ev(READY); ev("()=>{S.cast.begin=()=>{};G.begin()}"); sim(g,1)
    r=ev("()=>{const p=G.rider.pos,i=S.islet,f=(x,z)=>[+I.isletOffshore(x,z).toFixed(1),+I.fresh(x,z).toFixed(1)];return {me:[...f(p.x,p.z),+(p.y-I.height(p.x,p.z)).toFixed(2)],builds:S.builds.map(b=>[b.id,...f(b.x,b.z),+(b.y??0).toFixed(1)]),bowls:i.bowls,chest:i.chestOpen,trident:i.gotTrident,horse:G.herd.map(h=>f(h.pos.x,h.pos.z)[0]).sort((a,b)=>a-b)[0]}}"); print(r)
    ok(r['me'][0]<-5 and abs(r['me'][2])<.4,'she stands on dry land'); ok(len(r['builds'])==2 and all(b[1]<-5 for b in r['builds']),'so does her camp'); ok(r['horse']<-5,'and her horse'); ok(r['bowls']==[1,1,0] and r['chest'] and r['trident'],'what was found stays found')
def solved(g):
    """the little islet's puzzle was done, the chest open, and she stood at its shrine"""
    ev=g.evaluate; begin(g); ev("()=>{go(-40,6);S.save()}"); k=[q for q in ev("()=>Object.keys(localStorage)") if q.endswith('save')][0]; ev("()=>{S.save=()=>{}}")
    ev("k=>{const s=JSON.parse(localStorage.getItem(k));s.w=7;s.me=[380.7,-408];s.islet={b:[1,1,1],s:1,c:1,t:1};s.seen.islet=1;s.horses[0].x=384;s.horses[0].z=-404;localStorage.setItem(k,JSON.stringify(s))}",k); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=60000); ev(READY); ev("()=>{S.cast.begin=()=>{};G.begin()}"); sim(g,1)
    r=ev("()=>{const p=G.rider.pos,i=S.islet;return {off:I.isletOffshore(p.x,p.z),up:p.y-I.height(p.x,p.z),s:i.solved,b:i.bowls,fire:i.fire.visible,c:i.chestOpen,t:i.gotTrident,prop:i.tridentProp.visible,brush:S.items.glowbrush}}"); print(r)
    ok(r['off']<-5 and abs(r['up'])<.4,'she stands on dry land, not under it'); ok(r['s'] and r['b']==[1,1,1] and r['fire'] and r['c'] and r['t'] and not r['prop'] and r['brush']==1,'the puzzle stays solved, the chest open, one brush')
def map_(g):
    ev=g.evaluate; begin(g); ev("()=>{go(-40,6)}"); sim(g,.5); ev("()=>{S.openPanel?.('map')||S.show?.('map')}"); m=ev("""async()=>{const M=await import('./src/map.js'),cv=document.createElement('canvas');cv.style.cssText='position:fixed;left:0;top:0;width:844px;height:500px;z-index:99999;background:#fcf6e7';cv.id='mm';document.body.append(cv);const p=G.rider.pos;M.drawMap(cv,{seen:S.seen,eye:S.eye,me:p,yaw:1,treasures:[...S.rpgFinds.mapMarks(),...S.islet.mapMarks()],mood:0});return 1}"""); g.screenshot(path=f'{OUT}/islet_map.jpg',type='jpeg',quality=88)
def look(g,tag='',tod=.42):
    ev=g.evaluate; begin(g,tod); ev("async()=>{window.W=await import('./src/world.js')}")
    for n,(u,v,h,U,V,H,f) in dict(shore=(-160,20,3,0,20,8,45),spring=(-34,-22,4,-10,4,1,55),shrine=(-3,16,1.9,3,26,1.7,58),arch=(-8,128,3,14,114,3,55),lagoon=(-10,-60,6,-2,-92,0,60),wreck=(50,-34,2.6,58,-22,.8,55),camp=(-26,-43,1.8,-21,-51,.6,50),grotto=(9,101,1.7,17,98,.8,70)).items():
        p=ev("""q=>{const [x,z]=at(q[0],q[1]),[X,Z]=at(q[3],q[4]);const m=[(x*3+X)/4,(z*3+Z)/4];if(I.isletOffshore(...m)<3)G.rider.pos.set(X+1.2,I.height(X,Z),Z);return [x,Math.max(0,I.height(x,z))+q[2],z,X,Math.max(0,I.height(X,Z))+q[5],Z]}""",[u,v,h,U,V,H]); sim(g,.4)
        for _ in 0,1: ev("p=>{G.camera.position.set(...p.slice(0,3));W.thin(G.camera.position)}",p); close(g,f'islet_{tag}{n}',p[3:],p[:3],f)
def rpg(g):
    ev=g.evaluate; begin(g); print(ev("()=>Object.entries(S.rpgFinds.spots).map(([k,q])=>k+' '+[q.x,q.y,q.z].map(v=>v.toFixed(1)).join(' '))"))
    def at_(k,d=1.6): ev("([k,d])=>{const q=S.rpgFinds.spots[k];const a=q.yaw||.4;G.rider.pos.set(q.x+Math.sin(a)*d,0,q.z+Math.cos(a)*d)}",[k,d]); sim(g,.6)
    at_('knight'); ok(ev("()=>press('sword')")=='ok','the knight gives up his sword'); sim(g,1.2); ok(ev("()=>press('shield')")=='ok','his shield'); sim(g,1.2); W=ev("()=>JSON.stringify(S.ward.w)"); ok(ev("()=>press('armour')")=='ok','and his armour'); sim(g,1.2); ok(ev("()=>JSON.stringify(S.ward.w)")==W and ev("()=>S.items.sabatons>0&&S.items.kiteshield>0"),'it goes into the wardrobe, not onto her')
    at_('excalibur'); ok(ev("()=>press('Pull the sword')")=='ok','the sword moves'); sim(g,2.5); at_('corsair'); ok(ev("()=>press('chest')")=='ok','the corsair\'s chest opens'); sim(g,2)
    ev("()=>{delete S.items.pike}"); at_('elder'); ok(ev("()=>press('mask')")=='ok','the one with the smile gives up his mask'); sim(g,1.2); ok(ev("()=>press('pike')")=='ok','and his pike'); sim(g,1.2); ok(ev("()=>S.items.woodmask>0&&S.items.pike===1&&can().length===0"),'mask and pike are hers')
    ok(ev("()=>S.items.longsword>0&&S.items.excalibur>0&&S.items.knightplate>0&&S.items.corsaircoat>0"),'all of it is in the bag'); print(said(g)); ev("()=>S.save()"); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=60000); ev(READY); ev("()=>{S.cast.begin=()=>{};G.begin()}"); sim(g,.6)
    ok(ev("()=>{const f=S.rpgFinds;return f.got.knight&&f.got.shield&&!f.shieldM.visible&&f.got.excalibur&&f.got.corsair&&f.got.longsword&&!f.excaliburM.visible&&!f.knightArmorM.visible&&!f.longswordM.visible&&!f.corsairLoot.visible}"),'and it stays taken after a reload'); ok(ev("()=>{const e=S.rpgFinds.elder;const y=e.got.mask&&e.got.pike&&!e.maskM.visible&&!e.pikeM.visible;e.load();const o=!e.got.mask&&e.maskM.visible;return y&&o}"),'the smile too, and an old save still finds him')
def night(g): look(g,'night_',.93)
def main(g):
    for w in WHAT:
        if w!=WHAT[0]: g.evaluate("()=>{const s=window.__game.surv;s.save=()=>{};localStorage.clear()}"); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=60000)
        print('---',w); {'map':map_}.get(w,globals().get(w))(g)
    print('problems',bad)
run(main,844,500,False)
