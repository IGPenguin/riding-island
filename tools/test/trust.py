# what a horse agrees to, by hearts: how fast it goes with the button held. out/refuse.jpg: a refusal, picture by picture
import json,os,sys
import numpy as np,cv2
from play import *
def fn(g):
    ev=g.evaluate; ev("""()=>{const G=__game,s=G.surv;window.G=G;window.S=s;document.getElementById('start')?.remove();G.begin();s.rest=null;G.weather.pin('sun');G.weather.goto(.45);const H=window.H=G.herd[0];H.tame=true;H.wild=false;H.name='Luna';for(const h of G.herd)if(h!==H)h.pos.x+=900;for(let i=0;i<30;i++)G.step(1/30);H.act=null;H.pos.set(G.rider.pos.x+1.2,0,G.rider.pos.z);G.step(1/30);G.input.tap.mount=1;for(let i=0;i<150;i++)G.step(1/30);
      window.go=(x,z,yaw)=>{H.pos.set(x,0,z);H.yaw=yaw;H.speed=0;H.act=null;H.bo&&Object.assign(H.bo,{d:0,m:0,st:0});H.fed=1;H.wind=1;H.sour=0;G.camSet?.(yaw)};window.stick=(k,gal)=>{const I=G.input;I.mode='touch';I.toggleGallop=!!gal;I.stick=k?{id:1,x:0,y:0,dx:0,dy:-k}:null}}""")
    print(ev("()=>S.c.mode()"))
    W=os.environ.get('WHAT','speed film')
    top=[]
    for b in (0,10,34,68,110,150) if 'speed' in W else ():
        r=ev("""b=>{const G=__game;H.bond=b;H.sc={};S.trust.no=null;go(-60,250,1.5708);let m=0,w='';for(let i=0;i<330;i++){H.bond=b;G.camSet(H.yaw);stick(1,1);G.step(1/30);m=Math.max(m,H.speed)}return [ 'fastest '+m.toFixed(1),'now '+H.speed.toFixed(1),S.trust.word(H),S.trust.row(H)[2]]}""",b); top.append(float(r[0].split()[1])); print('bond',b,r)
    if top: ok('the more it trusts her, the faster',top==sorted(top) and top[0]<7 and top[-1]>11,top)
    if 'film' not in W and 'jump' not in W: return done()
    n=ev("()=>{S.place('jump',H.pos.x+40,H.pos.z,1.5708,1);window.J=S.builds.at(-1);G.step(1/30);return [J.x,J.z,J.yaw]}"); print('a jump at',n)
    J_=[]
    for b,sk,ang in ((0,0,0),(10,0,0),(10,.3,0),(10,.3,.75),(34,0,0),(68,0,0),(110,0,0),(110,0,.75)) if 'jump' in W else ():
        JUMP='''([b,sk,ang])=>{let ok=0,no=0,through=0,A=[];S.flags.refused=1;for(let k=0;k<14;k++){H.bond=b;H.sc={jump:sk};S.trust.no=null;S.trust.said=0;const a=J.yaw+ang,sx=Math.sin(a),sz=Math.cos(a);go(J.x-sx*15,J.z-sz*15,a);H.air=false;let j=0,n=0;for(let i=0;i<170;i++){const d=(J.x-H.pos.x)*sx+(J.z-H.pos.z)*sz;stick(d>-6?1:0,1);G.camSet(a);if(d<3.4&&d>1&&!j&&!n){G.input.tap.jump=1}G.step(1/30);if(H.air)j=1;if(S.trust.no)n=1;if(n&&d<-.6&&!H.air&&!j)through=1;if(d<-4||n&&i>150)break}ok+=j&&!n;no+=n}return [ok,no,through]}'''; r=ev(JUMP,[b,sk,ang])
        for _ in range(6): # one in ten refuses: fourteen clean ones are only luck
            if not (b==110 and ang and not r[1]): break
            r=ev(JUMP,[b,sk,ang])
        J_.append(r); print(f'bond {b:3} practice {sk} angle {ang}: jumped {r[0]}, refused {r[1]} of 14', 'WENT THROUGH' if r[2] else '')
    if J_: ok('no jump before the third heart, every jump after it',[r[0] for r in J_]==[0,0,0,0,0,14,14,J_[-1][0]],J_); ok('crooked it may refuse',J_[-1][0]<14 and J_[-1][1]>0,J_[-1]); ok('never through the rail',not any(r[2] for r in J_))
    if 'film' not in W: return done()
    ev("()=>{H.bond=0;H.sc={};S.trust.no=null;delete S.flags.refused;const a=J.yaw;go(J.x-Math.sin(a)*13,J.z-Math.cos(a)*13,a)}"); L=[]
    for i in range(130):
        r=ev("()=>{const a=J.yaw,d=(J.x-H.pos.x)*Math.sin(a)+(J.z-H.pos.z)*Math.cos(a);stick(1,1);G.input.stick.dx=Math.sin(1.35);G.input.stick.dy=-Math.cos(1.35);G.camSet(a+1.35);if(d<3.4&&!S.trust.no&&!window.QQ){G.input.tap.jump=1;window.QQ=1}G.step(1/30);return d}")
        if r<6.5 and i%4==0 and len(L)<12: ev("()=>__game.render()"); L.append(cv2.imdecode(np.frombuffer(g.screenshot(),np.uint8),1))
    print(ev("()=>document.getElementById('think')?.textContent"))
    if L: L=(L+[L[-1]]*12)[:12]; cv2.imwrite(OUT+'/refuse.jpg',np.vstack([np.hstack([cv2.resize(q,(480,300)) for q in L[i:i+4]]) for i in (0,4,8)]))
    done()
run(fn,640,400,False,storage={'riding-island.save':open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'save_v4.json')).read()})
