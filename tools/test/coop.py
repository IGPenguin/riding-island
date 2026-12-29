# six hens go to bed in their house, the hatch is shut, morning, eggs, saving; then a hen on a nest in the wild. out/coop.jpg
import json,os
import numpy as np,cv2
from play import *
from play import run as run_
def shot(g): return cv2.imdecode(np.frombuffer(g.screenshot(),np.uint8),1)
def sheet(n,L,k): cv2.imwrite(OUT+f'/{n}.jpg',np.vstack([np.hstack(L[i:i+k]) for i in range(0,len(L),k)]))
def run(fn,w,h):
    def f(g):
        g.evaluate("()=>{const G=window.G=__game,s=window.S=G.surv;document.getElementById('start')?.remove();G.begin();s.rest=null;s.busy=0;G.weather.pin('sun');G.weather.goto(.42);window.sim=n=>{for(let i=0;i<n;i++)G.step(1/30)};sim(40);s.busy=0}"); fn(g)
    run_(f,w,h,False,storage={'riding-island.save':open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'save_v4.json')).read()})
def fn(g):
    g.evaluate("()=>{document.body.classList.add('photo');document.querySelectorAll('#hud,#prompt').forEach(e=>e.style.display='none');const p=G.rider.pos;p.set(200,0,40);sim(5);S.hens.L.length=0;S.hens.eggs.length=0;S.place('coop',206,44,-1.2,1);window.B=S.coop.B[0];const f=S.smallgame;f.update=()=>{f.feathers.length=0};window.HE=[0,1,2,3,0,1].map((k,i)=>{const [x,z]=S.coop.at(B,[-2.5,0,2.4,.6,-1.5,1.2][i],[-1.5,-2,-1.2,2.5,1.8,-1.6][i]);return S.hens.make(k,x,z,{home:{x:B.x+3,z:B.z+2},tame:1,name:'ABCDEF'[i]})});S.coop.move(B);G.rider.pos.set(199,0,40)}"); L=[]
    g.evaluate("()=>{G.weather.goto(.735)}"); t=0
    while t<90 and g.evaluate("()=>HE.filter(h=>h.inn).length")<6: g.evaluate("()=>sim(60)"); t+=2
    print('all in after',t,'s',g.evaluate("()=>HE.map(h=>[h.name,!!h.inn])"))
    V=lambda a,d,h,y:g.evaluate("([a,d,h,y])=>{const c=G.camera,t=B.yaw+a,q=B.G.position;c.position.set(q.x+Math.sin(t)*d,q.y+h,q.z+Math.cos(t)*d);c.lookAt(q.x,q.y+y,q.z);c.updateMatrixWorld();G.render()}",[a,d,h,y])
    print('button',g.evaluate("()=>{const [x,z]=S.coop.at(B,-.27,1.9);G.rider.pos.set(x+.5,0,z+.4);S.tool=null;S.busy=0;sim(8);const l=S.action()?.label;G.input.tap.act=1;sim(50);return [l,B.open,S.action()?.label,document.getElementById('think').textContent]}")); V(.35,2.6,1.2,.7); L.append(shot(g))
    ok('no dog can take them at night',g.evaluate("()=>HE.every(h=>S.coop.safe(h))")); print('night, a dog cannot take them:',g.evaluate("()=>S.dogs.loose().filter(q=>q.k==='hen').length"),g.evaluate("()=>HE.every(h=>S.coop.safe(h))"))
    print('sleep',g.evaluate("()=>{S.hens.dawn();G.weather.goto(.31);sim(20);return [S.hens.eggs.map(e=>[e.box,e.n]),B.open]}")); V(1.45,1.9,1.35,.6); L.append(shot(g))
    r=g.evaluate("()=>{S.busy=0;const l=S.action()?.label;G.input.tap.act=1;sim(60);return [l,B.open]}"); ok('the hatch opens again',r[1],r)
    for i in range(3): g.evaluate("()=>sim(45)"); V(.4,3.2,1.3,.55); L.append(shot(g))
    g.evaluate("()=>sim(400)"); ok('out again in the morning',g.evaluate("()=>HE.every(h=>!h.inn&&!h.cp)"))
    print('eggs',g.evaluate("()=>{const [x,z]=S.coop.at(B,2.1,.2);G.rider.pos.set(x,0,z);S.busy=0;sim(8);const l=S.action()?.label,n=S.items.egg||0;G.input.tap.act=1;sim(40);return [l,(S.items.egg||0)-n]}"))
    print('saved',g.evaluate("()=>{S.save();const d=JSON.parse(localStorage.getItem('riding-island.save'));return [d.builds.filter(b=>b[0]==='coop'),d.hens.e,d.hens.b.length]}"))
    print('wild nests',g.evaluate("()=>S.nests.L.map(p=>[Math.round(p.x),Math.round(p.z)])"))
    g.evaluate("()=>{const q=S.nests.L[0];G.rider.pos.set(q.x+9,0,q.z+2);G.weather.goto(.45);S.closePanel?.();sim(60)}"); q="()=>{const p=S.nests.L[0],c=G.camera,y=S.c.surface(p.x,p.z).h;c.position.set(p.x+1.3,y+1.0,p.z+1.2);c.lookAt(p.x,y+.12,p.z);c.updateMatrixWorld();G.render();return [!!p.b,p.b&&p.b.act,p.e&&p.e.n]}"
    print('a hen sits on it',g.evaluate(q)); L.append(shot(g))
    print('coming near',g.evaluate("()=>{const p=S.nests.L[0];G.rider.pos.set(p.x+1.1,0,p.z+.6);S.busy=0;sim(30);const l=S.action()?.label,n=S.items.egg||0;G.input.tap.act=1;sim(40);return [l,(S.items.egg||0)-n,p.e.n,document.getElementById('think').textContent]}")); g.evaluate(q); L.append(shot(g)); g.evaluate("()=>{G.rider.pos.x+=9;sim(420)}"); r=g.evaluate(q); ok('she comes back to her nest',r[0],r); L.append(shot(g)); sheet('coop',L,4)
    done()
run(fn,560,380)
