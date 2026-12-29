# tricks: how fast they are learned, the pet button and its menu, a save, fetch with a stick, and films of every trick: out/tricks_*.jpg  (WHAT="learn button save fetch horse dog cat", ONLY="sit dead", UP=1 upright)
import os,json,base64
import numpy as np,cv2
from play import *
W=os.environ.get('WHAT','learn button save fetch horse dog cat').split(); ONLY=os.environ.get('ONLY','').split(); BAD=[]
def still(g,n): g.wait_for_timeout(650); shot(g,n)
def ok(n,c,x=''): print('  ok ' if c else '  !! ',n,x); c or BAD.append(n)
SET="""()=>{const G=window.G=__game,S=window.S=G.surv,R=window.R=G.rider;S.rest=null;S.busy=0;document.getElementById('start')?.remove();const a=.93,r=G.land.shoreR(a)-17,X=Math.cos(a)*r,Z=Math.sin(a)*r;window.X=X;window.Z=Z;R.pos.set(X+2.6,0,Z);for(const h of G.herd)if(h!==LU)h.pos.x-=300;LU.pos.set(X,0,Z);LU.yaw=1.2;LU.act=null;LU.wild=false;LU.tame=true;LU.bond=200;LU.age=3;LU.jel=0;G.weather.pin('sun');S.save=()=>{};
  window.go=(n,f)=>{for(let i=0;i<n;i++){f?.(i);G.step(1/30)}};window.said=()=>document.getElementById('think').firstElementChild.textContent;
  window.cam=(o,a,d,y,h)=>{const C=G.camera,p=o.pos,g=G.land.height(p.x,p.z);C.position.set(p.x+Math.sin(a)*d,g+y,p.z+Math.cos(a)*d);C.fov=34;C.updateProjectionMatrix();C.lookAt(p.x,g+h,p.z);C.updateMatrixWorld(true)};go(8)}"""
def frame(g,o,a,d,y,h,t=''):
    k=float(os.environ.get('NEAR','1')); d*=k; y*=.5+.5*k
    g.evaluate("([o,a,d,y,h])=>{cam(eval(o),eval(a),d,y,h);G.render()}",[o,a,d,y,h]); s=g.evaluate("()=>document.getElementById('view').toDataURL('image/jpeg',.9)"); im=cv2.resize(cv2.imdecode(np.frombuffer(base64.b64decode(s.split(',')[1]),np.uint8),1),(330,220)); cv2.putText(im,t,(6,18),0,.5,(255,255,255),1,cv2.LINE_AA); return im
def film(g,name,ids,start,over,o,a,d,y,h,n,step):
    rows=[]
    for k in ids:
        if ONLY and k not in ONLY: continue
        g.evaluate(start,k); row=[]
        for i in range(n): g.evaluate("n=>go(n)",int(step*30)); row.append(frame(g,o,a,d,y,h,f'{k} {round((i+1)*step,1)}'))
        rows.append(np.hstack(row)); t=0
        while not g.evaluate(over) and t<30: g.evaluate("()=>go(15)"); t+=.5
        ok(f'{k} comes to an end',t<30,round(n*step+t,1)); g.evaluate("()=>go(45)")
    cv2.imwrite(f'{OUT}/tricks_{name}.jpg',np.vstack(rows))
PAL="""k=>{const D=window.D=S[k+'s'].add({sex:'f',g:k==='dog'?{c:'ginger',f:[0,1,0,0,0,0]}:{c:'tabby',t:0,w:0,e:0,k:0},tame:1,trust:3,fed:1,name:k==='dog'?'Biscuit':'Pepper',x:X+1.2,z:Z+1.6,age:3});D.mode='follow';LU.pos.set(X-7,0,Z);S.nature.give(LU,{k:'stay',T:1e7});go(30);return [D.name,D.size]}"""
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(SET)
    if 'learn' in W:
        r=ev("""()=>{S.items.carrot=99;const Q=S.tricks,o=[];LU.tl={};LU.ln=null;const one=id=>{LU.fed=.5;const a=S.items.carrot;Q.horse(LU,id);const ate=a-S.items.carrot;go(3);if(LU.act)S.nature.end(LU);LU.rearT=-1;go(3);return ate};
          for(let i=0;i<5;i++)o.push(one('yes'));const first=[LU.tl.yes,LU.ln.b];const other=one('no');go(30*100);const b1=LU.ln.b;LU.ln.b=300;LU.ridden=true;for(let i=0;i<60;i++){LU.speed=5;Q.t=0;LU.ridden=true;Q.update(1)}const b2=LU.ln.b;LU.ridden=false;LU.speed=0;LU.ln.b=300;Q.ease(LU,150);const b3=LU.ln.b;
          LU.ln={n:0,b:0,t:0};let n=0;while(LU.tl.sit!==3&&n<20){if(LU.ln.b>0)LU.ln.b=0;one('sit');n++}LU.tl.bow=2;return {ate:o,first,other,b1,b2,b3,sit:n}}""")
        print('   ',r); ok('three bites, then nothing more',r['ate']==[1,1,1,0,0] and r['first'][0]==3 and r['other']==0); ok('time clears it slowly',150<r['b1']<230,r['b1']); ok('a ride clears it faster',r['b2']<140,r['b2']); ok('a brush too',r['b3']==150); ok('a hard one takes six',r['sit']==6)
        ev("()=>{LU.ln={n:0,b:240,t:0};S.items.carrot=5;S.panel=null;G.input.mode='touch';document.body.dataset.input='touch';S.care.tab_='Tricks';S.care.open(LU);go(20)}"); ok('the page opens',ev("()=>S.panel==='care'")); still(g,'tricks_page'); ev("()=>{S.closePanel();go(5)}")
        for k in ('dog','cat'):
            ev(PAL,k); r=ev("""k=>{S.items.fish=20;S.items.carrot=0;const Q=S.tricks,o=[];for(let i=0;i<5;i++){const a=S.items.fish;Q.pal(D,'sit');o.push(a-S.items.fish);go(3);if(D.trick)Q.stop(D);go(3)}S.care.P=null;S.care.pals.leaf='Tricks';S.care.openPal({k,o:D,pos:D.pos,e:0});go(12);return [o,D.tl,D.ln]}""",k); print('   ',k,r); ok(f'{k}: three lessons',r[0]==[1,1,1,0,0] and r[1]['sit']==3); still(g,f'tricks_{k}page'); ev("()=>{S.closePanel();go(5);D.pos.x+=60;D.root.visible=false;D.tame=0}")
    if 'button' in W:
        ev("()=>{G.input.mode='touch';document.body.dataset.input='touch';S.items.shovel=1;LU.tl={yes:3,rear:3,sit:3,spin:3};LU.ln=null;LU.pos.set(X,0,Z);R.pos.set(X+1.7,0,Z);R.yaw=-1.57;S.nature.give(LU,{k:'stay',T:1e7});S.tool=null;go(20)}")
        st="()=>['bPet','bMount','bWhistle','bAct'].map(i=>{const b=document.getElementById(i);return (b.hidden?'-':'')+b.textContent.trim()})"; at="()=>{const r=document.getElementById(document.getElementById('bPet').hidden?'bWhistle':'bPet').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"
        print('    beside the horse',ev(st)); ok('there, beside the horse',not ev("()=>document.getElementById('bPet').hidden")); still(g,'tricks_b0'); b=ev(at); g.mouse.move(*b); g.mouse.down(); ev("()=>{G.input.mode='touch';go(12)}"); ok('hold: the menu',ev("()=>S.panel==='call'")); still(g,'tricks_b1')
        q=ev("()=>{const b=[...document.querySelectorAll('#call .grid4 button')].find(b=>/Sit/.test(b.textContent)).getBoundingClientRect();return [b.x+b.width/2,b.y+20]}"); g.mouse.move(*q,steps=5); g.mouse.up(); ev("()=>go(3)"); ok('slide to a trick and let go',ev("()=>LU.act?.n==='sit'")); ev("()=>go(300)")
        ev("()=>{S.nature.end(LU);S.nature.give(LU,{k:'stay',T:1e7});S.tool='shovel';go(20)}"); print('    with a spade in hand',ev(st)); 
        ev("()=>{LU.pos.set(X-16,0,Z);go(20)}"); print('    from afar',ev(st)); ok('from afar it is the whistle',ev("()=>document.getElementById('bPet').hidden&&!document.getElementById('bWhistle').hidden")); g.wait_for_timeout(300); g.mouse.move(*ev(at)); g.mouse.down(); ev("()=>go(14)"); g.mouse.up(); ev("()=>{G.input.mode='touch';go(4)}"); ok('held, it opens the menu from afar',ev("()=>S.panel==='call'")); ev("()=>{S.call.shut();go(3)}")
        ev("()=>{for(const k in LU.tl)0;for(const k of ['yes','no','hand','smile','spin','back','count','bow','lie','rear','side','march','round','sit','dance','tall','dead','hug'])LU.tl[k]=3;S.call.open();G.step(1/30)}"); still(g,'tricks_b2'); r=ev("()=>{const a=document.getElementById('call').getBoundingClientRect();return [a.x,a.y,a.right,a.bottom,innerWidth,innerHeight,document.getElementById('call').scrollHeight-document.getElementById('call').clientHeight].map(Math.round)}"); ok('everything fits',r[0]>=0 and r[1]>=0 and r[2]<=r[4] and r[3]<=r[5] and r[6]<=1,r); ev("()=>{S.call.shut();go(3)}")
        c=ev("()=>{S.c.setFriend(LU);G.input.tap.whistle=1;go(2);return [S.panel,LU.comeT>0]}"); ok('the whistle only whistles',c==[None,True],c)
    if 'save' in W:
        ev(PAL,'dog'); r=ev("""()=>{D.tl={sit:3,paw:1.5};D.ln={n:0,b:120,t:0};D.love=7;const a=S.dogs.data().l.find(q=>q[0]===D.id);const n=S.dogs.L.length;S.dogs.load({l:[JSON.parse(JSON.stringify(a))]});const E=S.dogs.L.at(-1),o=S.dogs.data();S.dogs.load({l:[a.slice(0,15)]});const F=S.dogs.L.at(-1);return [E.tl,E.ln?.b,E.love,F.tl===undefined,F.ln===undefined]}"""); print('   ',r); ok('a dog keeps what it knows',r[0]=={'sit':3,'paw':1.5} and r[1]==120 and r[2]==7); ok('dogs from old saves',r[3] and r[4])
    if 'horse' in W: film(g,'horse','spin back side march round sit dance tall dead count'.split(),"k=>{LU.pos.set(X,0,Z);LU.yaw=1.3;R.pos.set(X+3,0,Z+.3);if(LU.act)S.nature.end(LU);LU.speed=0;LU.graze=0;go(20);S.nature.give(LU,{k:'trick',n:k,T:30})}","()=>LU.act?.k!=='trick'",'LU','2.9',7.2,1.7,1.0,8,1.0)
    if 'dog' in W: print(ev(PAL,'dog')); film(g,'dog','sit paw down speak spin roll beg dead dance'.split(),"k=>{D.pos.set(X+1.1,0,Z);D.yaw=1.5;S.tricks.ask(D,k)}","()=>!D.trick",'D','2.7',2.6,.75,.36,8,.65)
    if 'cat' in W: ev("()=>{for(const q of [...S.dogs.L])S.dogs.drop(q)}"); print(ev(PAL,'cat')); film(g,'cat','sit five spin flop up'.split(),"k=>{D.pos.set(X+1.6,0,Z);D.yaw=1.5;S.tricks.ask(D,k)}","()=>!D.trick",'D','2.6',1.7,.5,.18,8,.65)
    if 'fetch' in W:
        ev("()=>{for(const q of [...S.dogs.L])S.dogs.drop(q)}"); ev(PAL,'dog'); ev("()=>{D.pos.set(X-1.5,0,Z+1);S.items.stick=1;S.items.stone=0;S.tool='stick';S.panel=null;R.pos.set(X,0,Z);G.input.mode='touch';document.body.dataset.input='touch';window.turnTo=a=>{let y=S.c.camYaw();G.input.lx+=0;R.yaw=a;S.c.look?.(a)};turnTo(1.57);go(70)}")
        print('    waiting',ev("()=>[D.st,D.do,+D.pos.distanceTo(R.pos).toFixed(1),S.toss.kind,document.getElementById('bAct').textContent.trim()]")); ok('it comes round and stares at the stick',ev("()=>D.st==='stick'"))
        still(g,'tricks_f0'); row=[frame(g,'R','R.yaw+1.9',4.6,1.6,.8,'waits')]; ev("()=>{G.input.lasso=true;go(16)}"); row.append(frame(g,'R','R.yaw+1.9',4.6,1.6,.8,'winds up')); ok('it crouches while she winds up',ev("()=>D.k.bow>.4")); ev("()=>{G.input.lasso=false;go(3)}"); row.append(frame(g,'R','R.yaw+1.9',4.6,1.6,.8,'lets go')); ev("()=>go(6)"); row.append(frame(g,'S.toss.live[0]?S.toss.live[0].m.position&&{pos:S.toss.live[0].m.position}:R','2.4',4.6,1.6,1.2,'flies')); rows=[]; st=[]
        for i in range(60):
            ev("()=>go(9)"); r=ev("()=>[D.job?.k||'-',!!D.job?.m,+D.pos.distanceTo(R.pos).toFixed(1),S.items.stick||0]"); st.append(r)
            if len(row)<16 and (i%2==0 or r[1]): row.append(frame(g,'D','D.yaw+1.3',2.9,.9,.4,f'{round(.3*i,1)} {"has it" if r[1] else ""}'))
            if r[3]>0 and i>3: break
        for i in range(3): row.append(frame(g,'R','R.yaw+1.9',4.6,1.6,.8,'gives')); ev("()=>go(5)")
        while len(row)%5: row.append(row[-1]*0)
        cv2.imwrite(f'{OUT}/tricks_fetch.jpg',np.vstack([np.hstack(row[k:k+5]) for k in range(0,len(row),5)])); print('    seconds',round(.3*len(st),1),'furthest',max(q[2] for q in st)); ok('fetched and back in her hand',st[-1][3]==1 and ev("()=>S.toss.kind==='stick'"))
        ev("()=>{S.items.stick=1;S.tool='stick';D.job=null;D.pos.set(R.pos.x+Math.sin(R.yaw)*2,0,R.pos.z+Math.cos(R.yaw)*2);go(40)}"); Z=[frame(g,'R','R.yaw-.9',1.9,1.25,1.0,'in hand')]; ev("()=>{G.input.lasso=true;go(18)}"); Z+=[frame(g,'R','R.yaw-1.3',2.3,1.5,1.25,'wound up')]; ev("()=>{G.input.lasso=false;go(2)}"); Z+=[frame(g,'R','R.yaw-1.3',2.3,1.5,1.25,'comes over')]; ev("()=>go(3)"); Z+=[frame(g,'R','R.yaw-1.3',2.6,1.5,1.3,'let go')]
        for i in range(400):
            ev("()=>go(3)")
            if ev("()=>!!D.job?.m"): break
        ev("()=>go(18)"); Z+=[frame(g,'D','D.yaw+.5',1.7,.7,.45,'carries'),frame(g,'D','D.yaw-.9',1.5,.6,.45,'carries')]
        for i in range(400):
            ev("()=>go(1)")
            if ev("()=>S.hands.reach"): break
        for i in range(6): Z.append(frame(g,'R','R.yaw+1.4',2.6,1.2,.7,'gives')); ev("()=>go(3)")
        cv2.imwrite(f'{OUT}/tricks_stick.jpg',np.vstack([np.hstack(Z[k:k+4]) for k in range(0,12,4)])); ev("()=>go(30)")
        r=ev("""()=>{D.fn={n:1,t:S.c.time()};const o=[],one=()=>{D.job&&S.knack.end(D);S.items.stick=1;S.tool='stick';S.busy=0;S.toss.k=.6;S.toss.throw(S.toss.aim(.35),0,'stick');let n=0;while(!(S.items.stick>0)&&n<1500){go(3);n+=3}return n<1500?+(n/30).toFixed(1):-1};for(let i=0;i<9;i++)o.push(one());const tl=D.tl.fetch,n=D.fn.n,tired=S.sticks.tired(D),deed=!!S.deeds.done?.fetch;S.items.stick=1;S.toss.throw(S.toss.aim(.3),0,'stick');go(60);const lies=!D.job;return {o,tl,n,tired,lies}}"""); print('   ',r); ok('nine more, every one back',min(r['o'])>0); ok('it has learned to bring it',r['tl']==3); ok('then it is tired',r['tired'] and r['lies'])
        r=ev("""()=>{D.fn=null;D.job&&S.knack.end(D);S.items.axe=1;S.items.stick=1;S.tool='stick';S.toss.throw(S.toss.aim(.3),0,'stick');go(12);const a=S.tool;let n=0;while(!(S.items.stick>0)&&n<1500){go(3);n+=3}go(6);return [a,S.tool,document.getElementById('bAct').textContent.trim()]}"""); print('    with an axe in the bag',r); ok('the stick comes back into her hand, not the axe',r[0]=='stick' and r[1]=='stick')
        r=ev("""()=>{D.fn=null;for(const q of [...S.nuts])S.group.remove(q.m);S.nuts.length=0;const a=.93;let k=G.land.shoreR(a)-5;const x=Math.cos(a)*k,z=Math.sin(a)*k;R.pos.set(x,0,z);D.pos.set(x-1,0,z);go(20);S.items.stick=1;const v=S.toss.aim(.3);const l=Math.hypot(v.x,v.z);v.x=Math.cos(a)*l;v.z=Math.sin(a)*l;S.toss.throw(v,0,'stick');let n=0,w=0,low=0;while(!(S.items.stick>0)&&n<2600){go(3);n+=3;if(S.toss.live[0]?.wet)w=1;low=Math.min(low,D.pos.y)}return {sec:n/30,wet:w,deepest:+low.toFixed(2),back:S.items.stick||0}}"""); print('    into the sea',r); ok('the sea gives it back',r['back']==1); ok('and the dog keeps its head up',r['deepest']>-.5)
        r=ev("""()=>{go(200);for(const q of [...S.nuts])S.group.remove(q.m);S.nuts.length=0;S.items.stick=1;S.toss.throw(S.toss.aim(.4),0,'stick');let i=0;while(!D.job?.m&&i<600){go(3);i+=3}S.dogs.order(D,'come');go(3);const lies=S.nuts.filter(q=>q.k==='stick').length;go(60);S.tool=null;const w=S.sticks.again(D);let k=0;while(!(S.items.stick>0)&&k<900){go(3);k+=3}return {lies,w,back:S.items.stick||0,calls:S.knack.calls(D)}}"""); print('    called away',r); ok('called away it drops the stick, asked again it brings it',r['lies']==1 and r['w']==1 and r['back']==1)
        r=ev("()=>{const L=S.sticks.l;const p=L.filter(q=>q.back<1e9).sort((a,b)=>Math.hypot(a.x-R.pos.x,a.z-R.pos.z)-Math.hypot(b.x-R.pos.x,b.z-R.pos.z))[0];S.items.stick=0;S.tool=null;D.pos.x+=80;R.pos.set(p.x+.5,0,p.z);go(40);return [L.length,S.action()?.label]}"); print('    lying about',r); ok('one to pick up',r[1]=='Pick up the stick'); still(g,'tricks_f1')
    print('problems',BAD)
w,h=(393,671) if os.environ.get('UP') else (725,331)
run(fn,w,h,True)
