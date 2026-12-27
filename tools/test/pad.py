"""The buttons on the right, upright and sideways: none on top of another, the menu of tricks with Stroke in it, the camera free while it is open, sprint that stays on, and the slider."""
from play import *
import cv2,numpy as np
OUT=os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'out'); os.makedirs(OUT,exist_ok=True); BAD=[]; TALL=os.environ.get('TALL')
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.R=G.rider;S.think&&(S.think.say=()=>{});document.getElementById('start')?.remove();G.input.set('touch');window.N=n=>{for(let i=0;i<n;i++)G.step(1/60);G.render()};S.items.bow=S.items.axe=S.items.torch=1;S.items.arrows=5;S.items.stone=2;S.flags.flint=1;S.done.got_bow=1;R.pos.set(-300,G.land.height(-300,-160),-160);R.yaw=0;LU.pos.set(-298.6,R.pos.y,-160);LU.act=null;N(60)}"); g.wait_for_timeout(500); I=[]
    def pic(): I.append(cv2.imdecode(np.frombuffer(g.screenshot(type='png'),np.uint8),1))
    BOX="""()=>{const L=[...document.querySelectorAll('.pad>button,#bEye,#bMenu')].filter(b=>b.offsetParent&&getComputedStyle(b).visibility!=='hidden'&&+getComputedStyle(b).opacity>0).map(b=>{const r=b.getBoundingClientRect();return [b.id,r.x+r.width/2,r.y+r.height/2,r.width/2]}),o=[];for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i],b=L[j];if([a[0],b[0]].includes('bSwap')&&[a[0],b[0]].includes('bAct'))continue;const d=Math.hypot(a[1]-b[1],a[2]-b[2])-a[3]-b[3];if(d<1)o.push([a[0],b[0],Math.round(d)])}return [L.map(q=>q[0]).join(' '),o]}"""
    r=ev(BOX); ok('no button on another, beside a horse',not r[1],r); pic(); ev("()=>{S.tool='bow';N(5);S.aiming=true;S.draw=.8;document.body.classList.add('draw');G.render()}"); g.wait_for_timeout(400); r=ev(BOX); ok('nor with a bow',not r[1],r); pic(); ev("()=>{S.aiming=false;S.draw=0;document.body.classList.remove('draw');S.tool=null;N(30)}")
    ok('two stones for the fire are not for throwing',not ev("async()=>(await import('./src/survival.js')).carried(S).includes('stone')"))
    b=g.locator('#bPet').bounding_box(); g.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2); ev("()=>N(20)"); t=ev("()=>[S.panel,...[...document.querySelectorAll('#call .cap')].map(e=>e.textContent)]"); ok('a tap opens the menu, with Stroke in it',t[0]=='call' and 'Stroke' in t,t)
    y=ev("()=>S.c.camYaw()"); ev("()=>{G.input.lx=.4;N(3)}"); y2=ev("()=>S.c.camYaw()"); ok('one can look round meanwhile',abs(y2-y)>.2,[y,y2]); pic(); g.locator('#call button:has-text("Stroke")').click(); ev("()=>N(10)"); ok('and it is done',ev("()=>!!S.petting||S.busy>0")); ev("()=>{N(300)}")
    b=g.locator('#bGallop').bounding_box(); g.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2); ev("()=>N(300)"); ok('sprint stays on, also standing still',ev("()=>G.input.toggleGallop"))
    b=g.locator('#bEye').bounding_box(); x,y=b['x']+b['width']/2,b['y']+b['height']/2; z=ev("()=>S.c.zoom()"); g.mouse.move(x,y); g.mouse.down(); g.wait_for_timeout(420); g.mouse.move(x,y+70,steps=4); ev("()=>N(20)"); pic(); z2=ev("()=>S.c.zoom()"); g.mouse.up(); ok('down is farther away',z2>z+.3,[z,z2])
    cv2.imwrite(f"{OUT}/pad{'_u' if TALL else ''}.jpg",np.hstack(I) if TALL else np.vstack([np.hstack(I[:2]),np.hstack(I[2:4])])); print('problems',BAD)
run(fn,*((393,671) if TALL else (725,331)))
