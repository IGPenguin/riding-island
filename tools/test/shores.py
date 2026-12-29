# the Old Light and Eva's boat from the first look to the reward, a save, the diary: out/shores.jpg  (WHAT="climb light boat page")
import os,json
import numpy as np,cv2
from play import *
W=os.environ.get('WHAT','climb light boat page').split(); BAD=[]
def pic(g):
    g.evaluate('()=>G.render()'); return cv2.imdecode(np.frombuffer(g.screenshot(),np.uint8),1)
def fn(g):
    ev=g.evaluate; I=[]
    ev("()=>{const G=window.G=__game,s=window.S=G.surv;document.getElementById('start')?.remove();G.begin();s.rest=null;s.busy=0;s.diary.ch=4;G.weather.pin('sun');G.weather.goto(.42);window.sim=n=>{for(let i=0;i<n;i++)G.step(1/30)};window.lab=()=>S.action()?.label;window.at=(p,y)=>{G.rider.pos.set(p[0],y??0,p[1]);G.rider.vy=0;S.tool=null;S.busy=0;sim(6)};window.txt=()=>document.getElementById('think').textContent;sim(30)}")
    def ok(n,c,x=''): print('  ok ' if c else '  !! ',n,x); c or BAD.append(n)
    def do(want): a=ev("()=>lab()"); ok(want,a==want,a); ev("()=>{S.action()?.run();sim(8)}")
    def wait(s): 
        for _ in range(int(s*2)): ev("()=>sim(15)"); g.wait_for_timeout(500)
    def shut(): ev("()=>{const c=document.getElementById('card');c.hidden=true;S.busy=0}")
    if 'climb' in W: # on foot from the beach to the balcony, pushing outwards all the way round it, and down again
        ev("""()=>{const L=window.L=S.c.sights.light,I=G.input,poll=I.poll;I.poll=()=>{};const p=G.rider.pos,loc=()=>[Math.hypot(p.x-L.x,p.z-L.z),p.y-L.y],push=q=>{const r=q-S.c.camYaw();I.x=-Math.sin(r);I.y=Math.cos(r);G.step(1/30)},
          to=(x,z)=>{const [X,Z]=L.out(x,z);for(let i=0;i<90&&Math.hypot(X-p.x,Z-p.z)>.3;i++)push(Math.atan2(X-p.x,Z-p.z))},round=(s,n,end)=>{let i=0;for(;i<n&&!end?.(loc());i++){const w=Math.atan2(p.z-L.z,p.x-L.x);push(Math.atan2(-Math.sin(w)*s,Math.cos(w)*s))}return i};
          at(L.out(15,.6));S.busy=0;to(8.2,0);to(5.4,.2);const rock=loc()[1];to(3.6,1.35);const steps=round(1,400,l=>l[1]>L.top-.02);const top=loc()[1];let low=99,far=0;round(1,30);for(let k=0;k<14;k++){for(let i=0;i<12;i++){const w=Math.atan2(p.z-L.z,p.x-L.x);push(Math.atan2(Math.cos(w),Math.sin(w)));low=Math.min(low,loc()[1]);far=Math.max(far,loc()[0])}round(1,9)}
          const view=!!S.done.pz_view;round(-1,900,l=>l[1]<.05);window.CL={rock,steps,top,low,far,down:loc()[1],view};I.x=I.y=0;I.poll=poll}"""); C=ev("()=>CL"); print('   ',{k:round(v,2) for k,v in C.items()})
        ok('up on foot',abs(C['rock'])<.1 and abs(C['top']-ev("()=>L.top"))<.1 and C['steps']<330); ok('nobody falls off',C['low']>2 and C['far']<3.7); ok('down again',abs(C['down'])<.1); ok('draws the coast',C['view']); shut()
    if 'light' in W:
        ev("()=>{window.L=S.c.sights.light;at(L.out(14,2));sim(40)}"); g.wait_for_timeout(400); print(ev("()=>[S.seen.s_light,document.getElementById('card').textContent.slice(0,90)]")); ok('seen',ev("()=>!!S.seen.s_light")); I.append(pic(g)); shut()
        ev("()=>{S.items.coconut=0;S.items.stone=0}"); ok('nothing to do below',ev("()=>{at(L.out(4.3,-2.6));return !/lamp/.test(lab()||'')}"))
        ev("()=>at(L.out(1.3,.6),L.y+L.top+.05)"); ok('stands on top',abs(ev("()=>G.rider.pos.y-L.y-L.top"))<.1,ev("()=>+(G.rider.pos.y-L.y).toFixed(2)")); ev("()=>{const q=S.c.wild.herms[0],p=G.rider.pos;q.p.set(p.x+.3,G.land.height(p.x+.3,p.z),p.z)}"); do('Look at the lamp'); print('   ',ev("()=>txt()"))
        ev("()=>{S.items.coconut=3;S.busy=0;sim(4)}"); do('Fill the lamp'); wait(1.5); ok('two coconuts',ev("()=>S.items.coconut")==1); do('Light the lamp'); print('   no stones:',ev("()=>txt()")); ok('still dark',not ev("()=>L.on"))
        ev("()=>{S.items.stone=2;S.busy=0;sim(4)}"); do('Light the lamp'); wait(4); ok('it burns',ev("()=>L.on")); I.append(pic(g)); wait(3); ok('hers',ev("()=>S.boons.has('light')")); I.append(pic(g)); wait(9); print('   ',ev("()=>[S.done.gift_light,S.cloths[9],document.getElementById('card').textContent.slice(0,80)]")); shut()
        ev("()=>{G.weather.goto(.95);S.items.torch=1;S.torchOn=false;S.items.stone=0;sim(200)}"); ok('torch lights itself, without stones',ev("()=>S.torchOn")); ev("()=>{at(L.out(22,9));G.camSet(Math.atan2(L.x-G.rider.pos.x,L.z-G.rider.pos.z));sim(30)}"); I.append(pic(g)); ev("()=>{G.weather.goto(.42);S.torchOn=false;sim(20)}")
    if 'boat' in W:
        ev("()=>{window.B=S.c.sights.boat;at(B.out(6.5,-2));sim(40)}"); g.wait_for_timeout(300); ok('seen',ev("()=>!!S.seen.s_boat")); I.append(pic(g)); shut(); ok('carved',ev("()=>!!B.horse")); ok('one rib gone',ev("()=>B.wood.visible&&!B.rib.visible"))
        ev("()=>at([B.gap.x,B.gap.z])"); do('Count the ribs'); print('   ',ev("()=>txt()")); ev("()=>{at([B.seat.x+.9,B.seat.z+.5]);sim(20)}"); I.append(pic(g)); do('Take the crooked timber'); wait(1.5); ok('taken',ev("()=>!B.wood.visible")); print('   ',ev("()=>txt()"))
        ev("()=>at([B.gap.x,B.gap.z])"); do('Fit the rib'); wait(3); ok('fitted',ev("()=>B.rib.visible")); wait(26); ok('the bird was here',ev("()=>S.boons.puz.mail.st")=='lie'); ev("()=>{const M=S.boons.puz.mail;at([M.x+.5,M.z+.4]);S.busy=0;sim(4)}"); do('Take the blanket'); wait(1); ok('hers',ev("()=>S.boons.has('boat')")); wait(10); shut(); I.append(pic(g))
        ev("()=>{S.items.axe=1;S.items.wood=2;S.items.boards=0;S.craft(__game.surv.recipes?.find(r=>r.id==='boards')||{id:'boards',n:2,need:{wood:1},tool:'axe'})}"); ok('three boards out of a log',ev("()=>S.items.boards")==3,ev("()=>S.items.boards"))
    if 'page' in W:
        for k in ('light','boat'):
            ev("k=>{const q=S.lore.spots.find(q=>q.id===k);at([q.x+.6,q.z+.4]);S.lore.read[k]=0;S.lore.hide();sim(4)}",k); do('Read the page'); g.wait_for_timeout(250); I.append(pic(g)); ev("()=>{S.lore.shut();sim(4)}")
    ev("()=>S.save()"); d=ev("()=>{const s=JSON.parse(localStorage.getItem('riding-island.save'));return Object.keys(s.done).filter(k=>/light|boat|pz_oil|pz_rib|pz_lamp/.test(k))}"); print('saved',d)
    h=min(i.shape[0] for i in I); I=[i[:h] for i in I]; k=4 if I[0].shape[1]>h else 6; I+=[I[0]*0]*((-len(I))%k); cv2.imwrite(OUT+'/shores.jpg',np.vstack([np.hstack(I[i:i+k]) for i in range(0,len(I),k)])); print('problems',BAD)
w,h=(393,671) if os.environ.get('UP') else (725,331)
run(fn,w,h,True,storage={'riding-island.save':open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'save_v4.json')).read()})
