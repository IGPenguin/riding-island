# the body of a horse and its patience: hooves, a stone, thirst, cooling down, a scrape, the salt lick, being thrown off and making up. WHAT="hooves stone water hot scrape salt temper food home save"
import os; PARTS=os.environ.get('WHAT','hooves stone water hot scrape salt temper food home save').split()
os.environ['WHAT']=''
from ground import *
ST="()=>{const b=LU.bo;return {d:+b.d.toFixed(2),m:+b.m.toFixed(2),st:b.st,x:+b.x.toFixed(2),s:+b.s.toFixed(2),hot:+b.hot.toFixed(2),sour:+(LU.sour||0).toFixed(2),huff:+(LU.huff||0).toFixed(2),act:LU.act?.k,v:+LU.speed.toFixed(1),mode:G.mode}}"
def here(g,foot=True):
    fresh_(g); T(g,"S.diary.page.n=5;S.diary.ch=9;LU.bond=60;LU.sour=0;LU.huff=0;LU.fed=.8;Object.assign(LU.bo,{d:.1,m:.2,st:0,x:0,s:0,hot:0});S.body.said={};if(LU.act)S.nature.end(LU);R.pos.set(P0[0]+1.4,0,P0[1]+.4);LU.pos.set(P0[0],0,P0[1]);LU.yaw=0;LU.speed=0"); go(g,.3)
    if not foot: T(g,"G.input.tap.mount=1"); go(g,3.2)
def scrub(g): T(g,"G.input.lx=.07*(Math.random()<.5?-1:1);G.input.ly=.05")
def hooves(g,stone=0):
    here(g); ev=g.evaluate; T(g,f"LU.gr.h=.3;LU.bo.m=.9;LU.bo.st={stone};S.items.pick=1;S.body.start(LU)"); I=[]; last=None; n=0
    for k in range(1700):
        go(g,.0334); scrub(g); s=ev("()=>{const q=S.body.g;return q?[q.n,q.p]:null}")
        if not s: print('done after',round(k*.0334,1)); break
        if s!=last: last=s; n=0
        n+=1
        if n==22 and s[1] in('ask','hold','walk') and len(I)<16: I.append(grab(g))
    ok('four clean hooves'+(', and the stone is out' if stone else ''),ev("()=>LU.bo.m<.1&&!LU.bo.st")); print(ev(ST),ev("()=>[LU.gr.h,S.items.stone,LU.di]"),ev(SAY)); sheet('hooves'+('_stone' if stone else ''),I,4,480)
def stone(g):
    here(g,False); ev=g.evaluate; T(g,"LU.bo.m=.9;S.body.stone(LU)"); print('says',ev(SAY)); stick(g,.7,cy=0); I=[]; go(g,2)
    for k in range(12): go(g,.12); cam(g,True,math.pi/2,5.2,1,.2,40); I.append(grab(g))
    ok('it limps',ev("()=>LU.speed")<3.5); print('limps, asked to trot:',ev(ST)); sheet('limp',I,4,480); stick(g,0); go(g,1); T(g,"G.input.tap.mount=1"); go(g,2.5); print('button',ev("()=>S.action()?.label")); hooves(g,3)
def water(g):
    here(g); ev=g.evaluate; T(g,"LU.bo.d=.9;S.items.bucket=1;S.bucket.level=1;S.tool='bucket'"); go(g,.5); print(ev("()=>[S.nature.mood(LU),S.care.want(LU),S.action()?.label]")); T(g,"S.body.water(LU)"); I=[]
    for k in range(12): go(g,.5); p=ev('()=>[S.bucket.M.position.x,LU.pos.y+1.1,S.bucket.M.position.z,LU.yaw]'); look(g,p[:3],[p[0]+math.sin(p[3]+1.5)*3.4,p[1]+.5,p[2]+math.cos(p[3]+1.5)*3.4],46); k in(5,6) and print('nose',ev("()=>{const n=LU.chin(new G.V());return [+(n.y-LU.pos.y).toFixed(2),+((n.x-LU.pos.x)*Math.sin(LU.yaw)+(n.z-LU.pos.z)*Math.cos(LU.yaw)).toFixed(2),'bucket',+(S.bucket.M.position.y-.3-LU.pos.y).toFixed(2),+LU.pos.distanceTo(new G.V(S.bucket.M.position.x,LU.pos.y,S.bucket.M.position.z)).toFixed(2)]}")); I.append(grab(g))
    ok('it has drunk',ev("()=>LU.bo.d<.2&&S.bucket.level<.7")); print(ev(ST),ev("()=>S.bucket.level"),ev(SAY)); sheet('water',I,4,480)
def hot(g):
    here(g,False); ev=g.evaluate; T(g,"LU.heat=1;LU.bo.hot=.9"); stick(g,.36,cy=0); go(g,30); print('30 s at a walk',ev(ST)); T(g,"LU.bo.hot=.9"); stick(g,0); go(g,1); T(g,"G.input.tap.mount=1"); go(g,40); print('left standing hot 40 s',ev(ST),ev("()=>S.nature.mood(LU)")); T(g,"LU.bo.hot=.9;S.items.bucket=1;S.bucket.level=1;S.tool='bucket';R.pos.set(LU.pos.x+1.4,0,LU.pos.z)"); go(g,.3); print('button',ev("()=>S.action()?.label")); T(g,"S.bucket.wash(LU)"); go(g,3); g.wait_for_timeout(500); go(g,.3); print('after the bucket',ev(ST))
def scrape(g):
    here(g); T(g,"LU.bo.x=.8;S.items.salve=2;LU.dirt=0"); go(g,.6); I=[]
    for a in (.75,1.3): hcam(g,'Chest',[0,0,.2],a,2.6,.2,36); I.append(grab(g))
    T(g,"S.body.salve(LU)"); go(g,30); print('30 s after salve',g.evaluate(ST)); sheet('scrape',I,2)
def salt(g):
    here(g); ev=g.evaluate; go(g,.6); print('lying along the shore',ev("()=>S.salt.L.map(q=>[Math.round(q.x),Math.round(q.z),+G.land.offshore(q.x,q.z).toFixed(1)])")); I=[]
    p=ev("()=>{const q=S.salt.L[0];R.pos.set(q.x+1.1,0,q.z);R.yaw=-1.57;return [q.x,q.m.position.y+.12,q.z]}"); go(g,.7); look(g,p,[p[0]+.8,p[1]+.6,p[2]+1.1],38); I.append(grab(g)); print('button',ev("()=>S.action()?.label")); T(g,"S.action().run()"); go(g,.8); print('in the bag',ev("()=>[S.items.salt,S.salt.here(S.salt.L[0]),JSON.stringify(S.salt.data())]"),ev(SAY))
    T(g,"R.pos.set(P0[0]+7,0,P0[1]+5);R.yaw=.5;LU.wind=.2"); go(g,.6); T(g,"S.ranch.start('salt')"); go(g,.6); print('from the bag',ev("()=>S.action()?.label")); T(g,"S.action().run()"); go(g,.8); T(g,"window.SA=S.builds.find(b=>b.id==='salt')")
    T(g,"R.pos.x+=5")
    for k in range(44):
        go(g,.6)
        if k in(9,13,17): print('nose to rock',ev("()=>{const n=LU.chin(new G.V());return [+(n.y-SA.G.position.y).toFixed(2),+Math.hypot(n.x-SA.x,n.z-SA.z).toFixed(2),LU.act?.k]}")); p=ev("()=>[SA.x,SA.G.position.y+.4,SA.z,LU.yaw]"); look(g,p[:3],[p[0]+math.sin(p[3]+1.6)*2.9,p[1]+.8,p[2]+math.cos(p[3]+1.6)*2.9],44); I.append(grab(g))
    print('after',ev("()=>[LU.salted>S.c.time(),SA.fuel,+S.body.breath(LU).toFixed(2),S.nature.mood(LU),LU.di]"),ev(SAY)); T(g,"R.pos.set(SA.x+1,0,SA.z);R.yaw=-1.57;if(LU.act)S.nature.end(LU);LU.pos.x+=9"); go(g,.4); print('button at the rock',ev("()=>S.action()?.label"))
    T(g,"SA.fuel=1;S.salt.had(LU,SA)"); ok('licked away',not ev("()=>S.builds.some(b=>b.id==='salt')")); print('said',ev(SAY)); print('saved',ev("()=>S.c.stable().find(h=>h.id===1).sa")); sheet('salt',I,2,640)
def burst(g):
    # one burst without and one with salt: how long, how fast, and how soon the next one is ready
    here(g,False); ev=g.evaluate; T(g,"S.items.lasso=0;S.tool=null")
    for w in ('without salt','with salt'):
        T(g,f"LU.salted={'S.c.time()+1800' if w[4]==' ' else 0};LU.pos.set(P0[0],0,P0[1]-10);LU.yaw=0;LU.wind=1;LU.spurt=0;LU.heat=0;LU.flow=0;LU.bo.hot=0"); stick(g,1,True,0); go(g,2.2); T(g,"G.input.tap.act=1"); go(g,.07); n=t=0; top=0
        while ev("()=>LU.spurt>0") and n<400: T(g,"G.input.toggleGallop=true;S.flow.k=0"); go(g,.0334); n+=1; top=max(top,ev("()=>LU.speed"))
        while ev("()=>LU.wind<1") and t<1500: T(g,"S.flow.k=0;LU.pos.x=P0[0];LU.pos.z=P0[1]"); go(g,.0334); t+=1
        print(w,'burst',round(n*.0334,1),'s, top speed',round(top,1),', ready again after',round(t*.0334,1),'s')
def temper(g):
    here(g,False); ev=g.evaluate; T(g,"S.items.lasso=0;S.tool=null;LU.heat=1;LU.bo.hot=.93"); stick(g,1,True,0); print('ride a steaming horse hard and dig in the heels'); I=[]; said=None; k=0; film=0
    while k<1500 and ev("()=>G.mode")=='ride':
        if k%12==0: T(g,"G.input.tap.act=1;G.input.toggleGallop=true")
        go(g,.0667); k+=1; s=ev(SAY)
        if s!=said: said=s; print(round(k*.0667,1),ev("()=>+LU.sour.toFixed(2)"),s)
        if ev("()=>!!S.body.toss") and k%2==0 and len(I)<10: cam(g,True,1.5,7,1.2,.5,46); I.append(grab(g))
        T(g,"if(LU.pos.distanceTo(new G.V(P0[0],LU.pos.y,P0[1]))>60){LU.pos.x=P0[0];LU.pos.z=P0[1]}")
    for q in range(12): go(g,.14); cam(g,True,1.9,8,1,.8,50); I.append(grab(g))
    stick(g,0); go(g,2); g.wait_for_timeout(300); print('thrown',round(k*.0667,1),ev(ST),ev(SAY)); sheet('thrown',I,6,400)
    for q in range(5): go(g,1.5); print(ev(ST),'away',ev("()=>+LU.pos.distanceTo(R.pos).toFixed(1)"))
    T(g,"R.pos.set(LU.pos.x+1.6,0,LU.pos.z);G.input.tap.mount=1"); go(g,.5); print('wants to get on:',ev("()=>G.mode"),ev(SAY)); go(g,3); T(g,"R.pos.set(LU.pos.x+14,0,LU.pos.z)"); go(g,.2); T(g,"S.c.whistle()"); go(g,.2); print('whistles:',ev(SAY),ev("()=>LU.comeT")); return
def huffy(g): here(g); T(g,"LU.huff=1;LU.di=[]"); go(g,.6)
def food(g):
    huffy(g); ev=g.evaluate; T(g,"S.items.banana=9;S.items.brush=1;LU.fed=.1"); print('page',ev("()=>[S.nature.mood(LU),S.care.want(LU),S.body.tip(LU)]"))
    for w,js in [('stroke',"S.pet(LU)"),('stroke',"S.pet(LU)"),('banana',"S.ranch.feed(LU,'banana')"),('banana',"S.ranch.feed(LU,'banana')"),('banana',"S.ranch.feed(LU,'banana')"),('stroke',"S.pet(LU)")]:
        T(g,"R.pos.set(LU.pos.x+1.4,0,LU.pos.z)"); T(g,js); go(g,2.6); print(w,ev("()=>+LU.huff.toFixed(2)"),ev(SAY))
        if ev("()=>LU.huff")<=0: break
    T(g,"LU.huff=1;S.care.start(LU)"); T(g,"const G_=S.care.g;for(const c of S.care.tab.C)G_.cells.add(c);S.care.stop()"); go(g,.4); print('one good brushing leaves',ev("()=>+LU.huff.toFixed(2)")); g.wait_for_timeout(800); print('diary',ev("()=>LU.di")); T(g,"LU.huff=0;S.nature.end(LU);R.pos.set(LU.pos.x+1.4,0,LU.pos.z);G.input.tap.mount=1"); go(g,3.2); print('carries her again:',ev("()=>G.mode"))
def home(g):
    huffy(g); ev=g.evaluate; T(g,"S.place('fire',P0[0],P0[1]+26,0,900);S.leads.take(LU,true)"); stick(g,.6,cy=0)
    for k in range(60):
        go(g,.5)
        if ev("()=>!(LU.huff>0)"): break
    ok('led home, forgiven',ev("()=>LU.huff")<.2); print('led home, forgiven after',k*.5,ev(ST),ev("()=>LU.di")); stick(g,0); T(g,"S.leads.freeAll()")
def save(g):
    here(g); T(g,"Object.assign(LU.bo,{d:.33,m:.5,st:2,x:-.4,s:.2});LU.huff=.7;LU.sour=.2"); print(g.evaluate("()=>{const h=S.c.stable().find(h=>h.id===1);return JSON.stringify([h.bo,h.so,h.hu])}")); print(g.evaluate("async()=>{const {readBody:r}=await import('/src/body.js');return JSON.stringify([r(undefined),r([.33,.5,2,-.4,.2])])}"))
def fn(g):
    for w in PARTS: print('---',w); globals()[w](g)
if __name__=='__main__': run(fn,640,400,False); done()
