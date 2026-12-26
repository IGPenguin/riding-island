# the Old Light and Ida's boat from the first look to the reward, a save, the diary: out/shores.jpg  (WHAT="light boat page")
import os,json
import numpy as np,cv2
from play import *
W=os.environ.get('WHAT','light boat page').split(); BAD=[]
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
    if 'light' in W:
        ev("()=>{window.L=S.c.sights.light;at(L.out(7,1));sim(40)}"); g.wait_for_timeout(400); print(ev("()=>[S.seen.s_light,document.getElementById('card').textContent.slice(0,90)]")); ok('seen',ev("()=>!!S.seen.s_light")); I.append(pic(g)); shut()
        ev("()=>{S.items.coconut=0;S.items.stone=0}"); ok('nothing to do below',ev("()=>{at(L.out(4.6,.4));return !/lamp/.test(lab()||'')}"))
        ev("()=>at(L.out(1.0,.5),L.y+6.25)"); ok('stands on top',abs(ev("()=>G.rider.pos.y-L.y")-6.2)<.1,ev("()=>+(G.rider.pos.y-L.y).toFixed(2)")); do('Look at the lamp'); print('   ',ev("()=>txt()"))
        ev("()=>{S.items.coconut=3;S.busy=0;sim(4)}"); do('Fill the lamp'); wait(1.5); ok('two coconuts',ev("()=>S.items.coconut")==1); do('Light the lamp'); print('   no stones:',ev("()=>txt()")); ok('still dark',not ev("()=>L.on"))
        ev("()=>{S.items.stone=2;S.busy=0;sim(4)}"); do('Light the lamp'); wait(4); ok('it burns',ev("()=>L.on")); I.append(pic(g)); wait(3); ok('hers',ev("()=>S.boons.has('light')")); I.append(pic(g)); wait(9); print('   ',ev("()=>[S.done.gift_light,S.cloths[9],document.getElementById('card').textContent.slice(0,80)]")); shut()
        ev("()=>{G.weather.goto(.95);S.items.torch=1;S.torchOn=false;S.items.stone=0;sim(200)}"); ok('torch lights itself, without stones',ev("()=>S.torchOn")); ev("()=>{at(L.out(13,3));G.camSet(Math.atan2(L.x-G.rider.pos.x,L.z-G.rider.pos.z));sim(30)}"); I.append(pic(g)); ev("()=>{G.weather.goto(.42);S.torchOn=false;sim(20)}")
    if 'boat' in W:
        ev("()=>{window.B=S.c.sights.boat;at(B.out(6.5,-2));sim(40)}"); g.wait_for_timeout(300); ok('seen',ev("()=>!!S.seen.s_boat")); I.append(pic(g)); shut(); ok('carved',ev("()=>!!B.horse")); ok('one rib gone',ev("()=>B.wood.visible&&!B.rib.visible"))
        ev("()=>at([B.gap.x,B.gap.z])"); do('Count the ribs'); print('   ',ev("()=>txt()")); ev("()=>{at([B.seat.x+.9,B.seat.z+.5]);sim(20)}"); I.append(pic(g)); do('Take the crooked timber'); wait(1.5); ok('taken',ev("()=>!B.wood.visible")); print('   ',ev("()=>txt()"))
        ev("()=>at([B.gap.x,B.gap.z])"); do('Fit the rib'); wait(3); ok('fitted',ev("()=>B.rib.visible&&B.open===1")); wait(3); ok('hers',ev("()=>S.boons.has('boat')")); wait(9); shut(); I.append(pic(g))
        ev("()=>{S.items.axe=1;S.items.wood=2;S.items.boards=0;S.craft(__game.surv.recipes?.find(r=>r.id==='boards')||{id:'boards',n:2,need:{wood:1},tool:'axe'})}"); ok('three boards out of a log',ev("()=>S.items.boards")==3,ev("()=>S.items.boards"))
    if 'page' in W:
        for k in ('light','boat'):
            ev("k=>{const q=S.lore.spots.find(q=>q.id===k);at([q.x+.6,q.z+.4]);S.lore.read[k]=0;S.lore.hide();sim(4)}",k); do('Read the page'); g.wait_for_timeout(250); I.append(pic(g)); ev("()=>{S.lore.shut();sim(4)}")
    ev("()=>S.save()"); d=ev("()=>{const s=JSON.parse(localStorage.getItem('riding-island.save'));return Object.keys(s.done).filter(k=>/light|boat|pz_oil|pz_rib|pz_lamp/.test(k))}"); print('saved',d)
    h=min(i.shape[0] for i in I); I=[i[:h] for i in I]; k=4 if I[0].shape[1]>h else 6; I+=[I[0]*0]*((-len(I))%k); cv2.imwrite(OUT+'/shores.jpg',np.vstack([np.hstack(I[i:i+k]) for i in range(0,len(I),k)])); print('problems',BAD)
w,h=(393,671) if os.environ.get('UP') else (725,331)
run(fn,w,h,True,storage={'riding-island.save':open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'save_v4.json')).read()})
