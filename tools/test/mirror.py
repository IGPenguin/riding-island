"""The page about her: scrolling with a finger, turning, up and down, two fingers, her small movements, how strong a dye is, and the diamond that opens everything until the game is loaded again."""
from play import *
import cv2,numpy as np,json
OUT=os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'out'); os.makedirs(OUT,exist_ok=True); BAD=[]; TALL=os.environ.get('TALL')
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
def fn(g):
    ev=g.evaluate; cd=g.context.new_cdp_session(g); touch=lambda t,P: cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(P)]})
    def drag(A,B,n=8):
        touch('touchStart',A)
        for i in range(1,n+1): touch('touchMove',[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for a,b in zip(A,B)]); g.wait_for_timeout(16)
        touch('touchEnd',[]); g.wait_for_timeout(120)
    def tap(sel): b=g.locator(sel).first.bounding_box(); p=[(b['x']+b['width']/2,b['y']+b['height']/2)]; touch('touchStart',p); g.wait_for_timeout(30); touch('touchEnd',[]); g.wait_for_timeout(460)
    tour(g,.40); ev("()=>{window.G=__game;window.S=G.surv;window.W=S.ward;window.R=G.rider;S.think&&(S.think.say=()=>{});document.getElementById('start')?.remove();G.input.set('touch');window.N=n=>{for(let i=0;i<n;i++)G.step(1/60);G.render()};N(20);W.open('hair');N(30)}")
    shot=lambda: cv2.imdecode(np.frombuffer(g.screenshot(type='png'),np.uint8),1)
    L=g.locator('#me .scroll').bounding_box(); x=L['x']+L['width']/2; r=ev("()=>{const s=document.querySelector('#me .scroll');return [s.scrollHeight,s.clientHeight,s.scrollTop]}"); drag([(x,L['y']+L['height']*.8)],[(x,L['y']+L['height']*.2)]); g.wait_for_timeout(300); s=ev("()=>document.querySelector('#me .scroll').scrollTop"); ok('a finger scrolls the hairstyles',s>40,r+[s])
    tap('#me .row >> nth=5'); ok('and a tap still chooses one',ev("()=>W.w.hair")!='pony',ev("()=>W.w.hair"))
    ev("()=>{W.at='top';W.draw()}"); w,h=ev("()=>[innerWidth,innerHeight]"); cx,cy=(w*(.45 if TALL else .27),h*.3); q=ev("()=>[W.spin,W.lift,W.zoom]"); drag([(cx,cy)],[(cx+60,cy+50)]); q1=ev("()=>[W.spin,W.lift,W.zoom]"); drag([(cx-20,cy),(cx+20,cy)],[(cx-60,cy),(cx+60,cy)]); ev("()=>N(40)"); q2=ev("()=>[W.spin,W.lift,W.zoom]"); ok('turns, goes up and down, comes nearer',abs(q1[0]-q[0])>.2 and q1[1]>.1 and q2[2]>1.6,[q,q1,q2]); a=shot(); ev("()=>{W.zoom=1;W.lift=0;W.spin=.3;N(40)}")
    F=[]; seen=ev("()=>{const o={};window.B=0;for(let i=0;i<4200;i++){G.step(1/60);const k=S.hands.ge?.k;if(k)o[k]=(o[k]||0)+1;if(R.face.morphTargetInfluences[R.mo.eyeBlinkLeft]>.5)B++}return [o,B]}"); ok('small movements, and she blinks',len(seen[0])>=4 and seen[1]>8,seen)
    ev("()=>{W.w.head=null;W.show()}")
    for k in ['sway','down','back','sleeve','lean','tuck']:
        P=[]
        for u in (.25,.5,.75): ev("([k,u])=>{W.poseT=99;const T={sway:5.2,lean:5.6,hips:5,tuck:2.8,down:3.8,back:4.2,sleeve:3.8}[k];S.hands.ge={k,t:0,len:T};for(let i=0;i<T*u*60;i++)G.step(1/60);G.render()}",[k,u]); f=shot(); f=f[:,int(w*.22):int(w*.62)] if not TALL else f[:int(h*.62),60:330]; cv2.putText(f:=f.copy(),k,(8,20),0,.6,(255,255,255),2); P.append(f)
        F.append(np.hstack(P))
    ev("()=>{W.w.head='hat';W.show()}"); cv2.imwrite(f'{OUT}/mirror_moves.jpg',np.vstack([np.hstack(F[i:i+2]) for i in range(0,6,2)]))
    ev("()=>{W.w.top='blouse';W.at='top';S.items.blueberry=20;W.vat=true;W.dye('blue');W.draw();N(5)}"); b=shot(); v=g.locator('#me .strong input').bounding_box(); y=v['y']+v['height']/2; k0=ev("()=>W.col.k?.blouse??null"); drag([(v['x']+v['width']*.65,y)],[(v['x']+v['width']*.98,y)]); ev("()=>N(5)"); c=shot(); drag([(v['x']+v['width']*.95,y)],[(v['x']+v['width']*.06,y)]); ev("()=>N(5)"); d=shot(); k2=ev("()=>W.col.k.blouse"); ok('the slider makes a dye stronger and weaker',k0 is None and k2<.35,[k0,k2]); cv2.imwrite(f'{OUT}/mirror_dye.jpg',np.vstack([np.hstack([a,b]),np.hstack([c,d])]))
    ev("()=>{W.vat=false;for(const l of ['bare','dye'])W.looks.add(l);S.items.axe=1;W.at='top';W.draw()}"); top=lambda: ev("()=>[...document.querySelectorAll('#me header button')].filter(b=>b.offsetParent).map(b=>[b.classList[0],Math.round(b.getBoundingClientRect().x),Math.round(b.getBoundingClientRect().y)])"); t0=top(); L=[]
    for k in ('kit','mind','vat'): tap('#me .'+k); L.append((k,top()==t0,ev("()=>{const h=document.querySelector('#me h2');return h.scrollWidth<=h.clientWidth}"))); cv2.imwrite(f'{OUT}/mirror_{k}{"_tall" if TALL else ""}.jpg',shot()); tap('#me .'+k)
    ok('the small buttons stay, whichever is open',len(t0)==5 and all(a and b for _,a,b in L),(t0,L))
    ev("()=>{W.vat=false;S.closePanel();N(5);S.menu();N(2)}"); g.locator('#oGem').scroll_into_view_if_needed(); g.wait_for_timeout(100); m=shot(); b=g.locator('#oGem').bounding_box(); p=[(b['x']+22,b['y']+22)]; touch('touchStart',p); g.wait_for_timeout(1200); touch('touchEnd',[]); g.wait_for_timeout(50); e=ev("()=>W.all"); touch('touchStart',p); g.wait_for_timeout(3300); touch('touchEnd',[]); g.wait_for_timeout(200); f=ev("()=>W.all"); n=shot(); ok('the diamond: three seconds, not one',not e and f,[e,f]); cv2.imwrite(f'{OUT}/mirror_gem.jpg',np.hstack([m,n]))
    r=ev("()=>{S.closePanel();const L=[...W.looks].filter(k=>W.own(k)).length;W.put('jeans');W.put('tank');const d=W.data();return [L,W.w.top,d.w.top,d.w.legs]}"); ok('everything is hers, but the save keeps what she really has',r[0]>40 and r[1]=='tank' and r[2]=='blouse',r)
    print('problems',BAD)
run(fn,*((393,671) if TALL else (725,331)))
