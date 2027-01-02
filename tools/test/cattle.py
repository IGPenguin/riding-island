# oxen that become tame and have calves, the kick in mid-air, a dog that brings a whole herd in, mice in the garden and the cat: out/cattle_*.jpg  (WHAT="tame breed kick dog mice")
import os,json
MY=os.environ.get('WHAT','tame breed kick dog mice').split(); os.environ['WHAT']='none'
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'plains.py'),encoding='utf8').read().split("def fn(g):")[0]; exec(src); W=MY
def sheet(n,L,k):
    while len(L)%k: L.append(L[-1]*0)
    cv2.imwrite(f'{OUT}/cattle_{n}.jpg',np.vstack([np.hstack(L[i:i+k]) for i in range(0,len(L),k)]))
def part(g,w,h):
    g.evaluate('()=>__game.render()'); return cv2.resize(cv2.imdecode(np.frombuffer(g.screenshot(),np.uint8),1),(w,h))
MINE="""()=>{const h=oxh(0),m=h.L.find(o=>o.sex==='f'&&!o.kid),b=h.L.find(o=>o.sex==='m');window.COW=m;window.BULL=b;b.pos.set(h.x+3,0,h.z+22);window.PID=S.ranch.pen(b.pos);m.pos.set(h.x-2,0,h.z+24);for(const o of [m,b]){o.spot.copy(o.pos);Q.keep(o,1)}Q.slow(R.pos);window.said=[];const T=S.c.toast;S.c.toast=(a,...q)=>{said.push(a);return T(a,...q)}}"""
CAM="([o,a,d,y,h,f])=>{const q=eval(o),p=q.pos||q.p,g=G.land.height(p.x,p.z),A=(q.yaw||0)+a;freecam(p.x+Math.sin(A)*d,g+y,p.z+Math.cos(A)*d,p.x,g+h,p.z,f)}"
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(SET)
    if 'tame' in W or 'breed' in W: ev(PEN); ev(MINE); print('    pen',ev("()=>[S.ranch.pen(COW.pos),S.ranch.pen(BULL.pos),Q.mineH.map(h=>[h.pen,h.L.length])]"))
    if 'tame' in W:
        L=[]; ev("()=>{COW.trust=.1;S.items.grass=20;S.items.lasso=1;R.pos.set(COW.pos.x+1.7,0,COW.pos.z);R.yaw=-1.57;G.camSet(-1.9);go(20)}"); r=ev("()=>[S.care.pal?.k,document.querySelector('#bCare .cap')?.textContent,COW.pos.distanceTo(R.pos).toFixed(1)]"); print('    button',r); ok('the pet button is hers',r[0]=='ox')
        day=[]
        for d in range(4):
            r=ev("""()=>{const o=COW;S.busy=0;const n=()=>{R.pos.set(o.pos.x+1.7,0,o.pos.z);R.yaw=-1.57;S.busy=0;go(8)};n();for(let i=0;i<3;i++)S.cattle.feed(o);S.cattle.brush(o);S.cattle.brush(o);S.cattle.stroked(o);const t=o.trust;return [+t.toFixed(2),o.ate]}"""); day.append(r)
            if d==0: ev("()=>{S.busy=0;R.pos.set(COW.pos.x+1.6,0,COW.pos.z);R.yaw=-1.57;go(10);document.getElementById('bCare').click();go(45)}"); g.wait_for_timeout(300); L.append(part(g,725,331)); ev("()=>{S.closePanel();go(2)}")
            if r[0]>=1: break
            ev("()=>S.cattle.night()")
        print('    trust by day',day); ok('three days or so',2<=len(day)<=3+1 and day[-1][0]==1 and day[0][0]<.6); g.wait_for_timeout(1100); L.append(part(g,725,331)); r=ev("()=>[S.panel,document.getElementById('nmTitle').textContent,document.getElementById('nmName').value,document.getElementById('nmCoat').textContent]"); print('    naming',r); ok('it gets a name',r[0]=='naming' and r[2]); ev("()=>S.nameOk()"); ev("()=>go(20)")
        ev("()=>{S.busy=0;R.pos.set(COW.pos.x+1.6,0,COW.pos.z);R.yaw=-1.57;go(10);document.getElementById('bCare').click();go(45)}"); g.wait_for_timeout(300); L.append(part(g,725,331)); print('    page',ev("()=>document.querySelector('#care .scroll')?.innerText.replace(/\\n/g,' | ')")); ev("()=>{S.closePanel();go(2)}")
        r=ev("()=>{GATE.open=true;const o=COW;o.pos.set(GATE.G.position.x,0,GATE.G.position.z-4);o.follow=180;R.pos.set(o.pos.x,0,o.pos.z-4);R.yaw=Math.PI;G.camSet(Math.PI+.5);const a=[o.pos.x,o.pos.z];G.input.poll=()=>{G.input.x=0;G.input.y=.6};let m=0;for(let i=0;i<20;i++){go(15);m=Math.max(m,o.pos.distanceTo(R.pos))}G.input.poll=()=>{G.input.x=G.input.y=0};go(60);return [+Math.hypot(o.pos.x-a[0],o.pos.z-a[1]).toFixed(1),+m.toFixed(1),+o.pos.distanceTo(R.pos).toFixed(1)]}"); print('    follows: how far, furthest behind, at the end',r); ok('it follows without a rope',r[0]>8 and r[1]<9 and r[2]<4.5); L.append(cv2.resize(grab(g),(725,331)))
        r=ev("()=>{const d=JSON.parse(JSON.stringify(Q.data())),n=COW.name;for(const o of [...Q.oxen])o.root.removeFromParent();Q.oxen.length=0;Q.H.length=0;d.o.push([188,d.o[0][1]+3,d.o[0][2],0,1]);Q.saved=d;Q.build();window.COW=Q.oxen.find(o=>o.name===n&&n);const old=Q.oxen.find(o=>o.id===188);return [n,COW?.trust,COW?.friend,old?.friend,old?.trust,old?.kid]}"); print('    saved, loaded',r); ok('name and trust are kept, old saves load',r[1]==1 and r[2] and r[3] and r[4]==.1 and r[5]==False); sheet('tame',L,2)
    if 'breed' in W:
        L=[]; ev("()=>{const h=Q.H.find(h=>h.k==='ox'&&!h.own);GATE.open=false;S.ranch.survey();const P=S.ranch.penOf(S.ranch.pen({x:GATE.G.position.x,z:GATE.G.position.z+7}));window.COW=Q.oxen.find(o=>o.friend&&o.sex==='f');window.BULL=Q.oxen.find(o=>o.friend&&o.sex==='m'&&!o.kid);COW.pos.set(P.x-2,0,P.z);BULL.pos.set(P.x+3,0,P.z);Q.slow(R.pos)}"); n=[]
        for d in range(5): ev("()=>S.cattle.night()"); n.append(ev("()=>[COW.exp||0,S.cattle.mine.length,S.cattle.mine.filter(o=>o.kid).length,S.ranch.pen(COW.pos),S.ranch.pen(BULL.pos)]"))
        print('    nights: expecting, hers, calves',n); ok('a calf after three nights',n[0][0]==3 and n[2][2]==0 and n[3][2]==1); ok('and then a pause',n[4][0]==0)
        r=ev("()=>{const k=window.KID=S.cattle.mine.find(o=>o.kid);S.cattle.news=COW;S.cattle.morning();return [k.g,COW.id,BULL.id,k.dam,k.sire,k.trust,!!S.ranch.pen(k.pos),k.root.scale.x.toFixed(2)]}"); print('    calf',r); ok('it has two parents and is inside',r[3]==n and 0 or r[3]==r[1] and r[4]==r[2] and r[6] and r[0]['a'] in r[1:3] and r[0]['b'] in r[1:3])
        ev("()=>{KID.pos.set(COW.pos.x+1.2,0,COW.pos.z+.6);R.pos.set(COW.pos.x+4.5,0,COW.pos.z+2);go(40)}"); ev(CAM,["KID",1.3,4.2,1.4,.6,40]); L.append(grab(g)); s=[]
        for d in range(7): ev("()=>S.cattle.night()"); s.append(ev("()=>{const k=Q.oxen.find(o=>o.id===KID.id);window.KID=k;return [k.age,k.kid,+k.root.scale.x.toFixed(2),Q.oxen.filter(o=>o.id===k.id).length,Q.mineH.reduce((a,h)=>a+h.L.length,0)]}")); 
        print('    grows',s); ok('grown up after some nights',s[-1][1]==False and all(q[3]==1 for q in s)); ev("()=>{KID.pos.set(COW.pos.x+1.6,0,COW.pos.z+1.2);go(40)}"); ev(CAM,["KID",1.3,5.2,1.6,.8,40]); L.append(grab(g)); g.wait_for_timeout(6800); print('    said',ev("()=>said.slice(-3)"),ev("()=>Object.keys(S.deeds.got).join(' ')")); sheet('breed',L,2)
    if 'kick' in W:
        ev("()=>{window.said=[];const T=S.c.toast;S.c.toast=(a,...q)=>{said.push(a);return T(a,...q)};const h=oxh(0);LU.bond=115;LU.sc={jump:.5,wind:.5};LU.tl={};LU.ln=null;S.nature.end(LU);LU.act=null;for(const o of Q.oxen)o.pos.x+=60;R.pos.set(h.x,0,h.z);LU.pos.set(h.x+1.4,0,h.z);go(6);G.input.tap.mount=1;go(110);G.input.poll=()=>{G.input.x=0;G.input.y=.95;G.input.gallop=false}}"); print('    mode',ev("()=>G.mode"))
        J="""([n,sec])=>{let i=0;while(LU.air&&i++<90)G.step(1/60);/* open ground before every jump */LU.pos.set(-300,G.land.height(-300,-160),-160);LU.yaw=3.98;G.camSet(3.98);LU.speed=6;LU.bo=null;LU.sour=0;for(i=0;i<sec*60;i++)G.step(1/60);G.input.tap.jump=1;G.step(1/60);let a=LU.air;let k=0;while(LU.vy>1.6&&k++<60)G.step(1/60);if(n)G.input.tap.jump=1;G.step(1/60);return [a,LU.air,+LU.vy.toFixed(1),LU.cap?.w||0,LU.tl?.cap||0]}"""
        print('    a plain jump first',ev(J,[0,1.2])); ev("()=>go(40)"); g.wait_for_timeout(700); print('    said',ev("()=>said.slice(-2)")); ok('she notices the spare time',ev("()=>!!S.flags.cap2")); films=[]; tr=[]
        def film(tag):
            r=ev(J,[1,1.0]); tr.append(r); f=[]; mx=0
            for i in range(8):
                ev("([o,a,d,y,h,f])=>{const p=LU.pos,A=LU.yaw+a,g=p.y;freecam(p.x+Math.sin(A)*d,g+y,p.z+Math.cos(A)*d,p.x,g+h,p.z,f)}",["LU",1.57,5.2,1.0,.95,44]); im=grab(g,420); cv2.putText(im,f'{tag} {i*4/60:.2f}',(6,18),0,.5,(255,255,255),1,cv2.LINE_AA); f.append(im); mx=max(mx,ev("()=>LU.capW||0")); ev("()=>{for(let i=0;i<4;i++)G.step(1/60)}")
            films.append(np.hstack(f[:4])); films.append(np.hstack(f[4:])); ev("()=>go(30)"); return mx
        a=film('first'); 
        for i in range(2): ev(J,[1,.8]); ev("()=>go(30)")
        r=ev("()=>[LU.tl.cap,S.tricks.full(LU),LU.ln]"); print('    after three',r); ok('three lessons, then a break',abs(r[0]-9/8)<.01 and r[1]); ev(J,[1,.8]); ev("()=>go(30)"); ok('nothing more is learned',abs(ev("()=>LU.tl.cap")-9/8)<.01)
        for k in range(5): ev("()=>{LU.ln.b=0}"); ev(J,[1,.8]); ev("()=>go(30)")
        ok('eight and it knows it',ev("()=>LU.tl.cap")==3); g.wait_for_timeout(1500); b=film('known'); print('    height of the kick',round(a,2),round(b,2),tr); ok('the kick gets higher',b>a+.3)
        print('    said',ev("()=>said.slice(-4)"),ev("()=>!!S.deeds.got.capriole")); cv2.imwrite(f'{OUT}/cattle_kick.jpg',np.vstack(films)); ev("()=>{G.input.poll=()=>{G.input.x=G.input.y=0};LU.speed=0;go(20);S.closePanel?.();S.care.open(LU);S.care.tab_='Tricks';S.care.draw();go(2)}"); g.wait_for_timeout(300); ev("()=>{const e=document.querySelector('#care .scroll');e.scrollTop=9999}"); g.wait_for_timeout(200); cv2.imwrite(f'{OUT}/cattle_kick_page.jpg',cv2.imdecode(np.frombuffer(g.screenshot(),np.uint8),1)); ev("()=>{S.closePanel()}")
        r=ev("()=>{LU.tl={};LU.bond=50;LU.ln=null;const w=[];G.input.poll=()=>{G.input.x=0;G.input.y=.95};return w}"); print('    two hearts only',ev(J,[1,1.0]),ev("()=>said.slice(-1)")); ok('not learned without three hearts',not ev("()=>LU.tl?.cap"))
    if 'dog' in W:
        ev(PEN); ev("()=>{window.said=[];const T=S.c.toast;S.c.toast=(a,...q)=>{said.push(a);return T(a,...q)};const h=oxh(0);window.H0=h;h.L.forEach((o,i)=>{o.pos.set(h.x+(i%3-1)*3-9,0,h.z-14+(i/3|0)*3);o.spot.copy(o.pos)});h.x-=9;h.z-=14;R.pos.set(GATE.G.position.x-5,0,GATE.G.position.z-4);window.REX=S.dogs.add({sex:'m',name:'Rex',tame:1,trust:9,fed:1,age:3,mode:'follow',g:{c:'tan',w:0,s:1,b:0,m:1,p:0,e:0,n:0,l:.72,z:1.05,f:[0,1,0,0,0,0]},x:R.pos.x+1,z:R.pos.z+1});go(10)}"); print('    knows',ev("()=>S.knack.calls(REX)"))
        for k,name in (('ox','oxen'),('goat','goats')):
            L=[]
            if k=='goat': ev("()=>{const h=window.H0=Q.H.find(h=>h.k==='goat'&&h.L.length>3);for(const x of Q.H)if(x.k==='ox'){for(const o of x.L)o.pos.x+=140;x.x+=140}h.x=GATE.G.position.x+12;h.z=GATE.G.position.z-20;h.t=1e9;h.L.forEach((o,i)=>{o.pos.set(h.x+(i%3-1)*2,0,h.z+(i/3|0)*2);o.home.set(h.x,0,h.z)});REX.pos.set(R.pos.x+1,0,R.pos.z+1);go(10)}")
            ev("()=>{S.dogs.order(REX,'gather')}") ; print('   ',name,ev("()=>[said.at(-1),REX.job?.k,H0.L.length]")); n=[]
            for i in range(52):
                ev("()=>go(120)"); n.append(ev("()=>H0.L.concat(Q.mineH.flatMap(h=>h.L)).filter(o=>S.ranch.pen(o.pos)).length"))
                if i<16 and i%2==0: ev("()=>{const L=H0.L.filter(o=>!S.ranch.pen(o.pos)),o=L[0]||REX,p=o.pos,d=REX.pos;R.pos.set((p.x+d.x)/2+13,0,(p.z+d.z)/2-7);R.yaw=Math.atan2((p.x+d.x)/2-R.pos.x,(p.z+d.z)/2-R.pos.z);G.camSet(R.yaw);go(2)}"); L.append(grab(g))
                if not ev("()=>!!REX.job"): break
            sheet('dog_'+name,L,4); print('    inside, every four seconds',n,ev("()=>said.slice(-2)")); ok(f'the dog brings the {name} in',n[-1]>=.7*ev("()=>H0.L.length")); r=ev("()=>{GATE.open=false;go(90);return [Q.mineH.map(h=>h.L.length),S.ranch.goats().filter(g=>g.pen).length]}"); print('    gate shut',r); ev("()=>{GATE.open=true}")
        r=ev("()=>{GATE.open=false;for(const h of Q.H)if(h.k==='ox'&&!h.own&&h.L.length){h.run=0;h.x=REX.pos.x+18;h.z=REX.pos.z-10;for(const o of h.L)o.pos.set(h.x,0,h.z);break}S.dogs.order(REX,'gather');return [said.at(-1),!!REX.job]}"); print('    no gate',r); ok('says what is missing','open gate' in r[0] and not r[1])
    if 'mice' in W:
        ev("()=>{window.said=[];const T=S.c.toast;S.c.toast=(a,...q)=>{said.push(a);return T(a,...q)};S.diary.page.n=6;const h=oxh(3),x=h.x,z=h.z;for(const o of Q.oxen)o.pos.x+=80;for(const D of S.dogs.L)D.pos.x+=200;const F=S.farm;F.P.length=0;for(const [i,k] of ['carrot','corn','tomato','carrot'].entries())F.P.push({x:x+(i%2)*1.5,z:z+(i>>1)*1.5,y:G.land.height(x+(i%2)*1.5,z+(i>>1)*1.5),k,g:.95,m:0,h:2,s:0});F.draw();window.BX=x;window.BZ=z;R.pos.set(x+7,0,z+3);LU.pos.set(x+30,0,z);R.yaw=-2;go(5);window.MM=S.mice.come(F.P[0]);S.mice.come(F.P[3])}"); L=[]; z=[]
        for i in range(16): ev("()=>go(24)"); z.append(ev("()=>[MM.st,+Math.hypot(MM.p.x-MM.gx,MM.p.z-MM.gz).toFixed(1),+MM.up.toFixed(2)]")); ev("()=>{const p=MM.p,y=p.y,a=MM.yaw+1.2,d=.55;S.mice.M.begin();for(const m of S.mice.L)S.mice.M.put(m.p,m.yaw,m.s,m.ph,Math.min(1,m.v*.8),m.up,m.nib);S.mice.M.end();freecam(p.x+Math.sin(a)*d,y+.20,p.z+Math.cos(a)*d,p.x,y+.05,p.z,30)}"); L.append(grab(g))
        print('    a visit',z); g0=ev("()=>S.farm.P[0].g"); ok('it sits and eats',any(q[0]=='eat' for q in z)); L=L[-8:]; ev("()=>{MM.stay=99;go(300)}"); g1=ev("()=>S.farm.P[0].g"); print('    plant',round(g0,3),round(g1,3)); ok('the plant loses a little',g1<g0+.001 and g1>.6); print('    said',ev("()=>said"))
        r=ev("()=>{const m=S.mice.L[0];window.M0=m;if(!m)return ['-'];R.pos.set(m.p.x+1.3,0,m.p.z);go(3);const a=m.st;go(100);return [a,S.mice.L.includes(m)]}"); print('    she comes near',r); ok('gone in one dash',r[0]=='run' and not r[1]); sheet('mice',L,4); L=[]
        ev("()=>{S.mice.L.length=0;R.pos.set(BX+4.5,0,BZ+3.5);R.yaw=Math.atan2(-3,-2.6);G.camSet(R.yaw);window.CAT=S.cats.add({sex:'f',name:'Tilly',tame:1,trust:9,fed:.4,age:3,g:{k:0,c:'grey'},x:BX-3,z:BZ-3});CAT.trust=9;go(20)}"); got=0; res=[]; fed=ev("()=>CAT.fed")
        for k in range(10):
            ev("()=>{S.mice.fear=0;S.mice.L.length=0;CAT.st='idle';CAT.hunt=null;CAT.on=null;CAT.goal=null;CAT.do={};CAT.wt=.1;CAT.pos.set(BX-3,G.land.height(BX-3,BZ-3),BZ-3);CAT.yaw=1;window.MM=S.mice.come(S.farm.P[1]);if(MM){MM.p.set(BX-1,0,BZ+5)}}"); a='-'
            for i in range(60):
                ev("()=>go(15)"); st=ev("()=>[MM.st,!!CAT.hunt,+CAT.pos.distanceTo(MM.p).toFixed(1),S.mice.L.includes(MM)]")
                if k<4 and i%2==0 and len(L)<12: ev("()=>{const p=CAT.pos,y=G.land.height(p.x,p.z);freecam(p.x+1.9,y+.8,p.z+1.7,p.x+(MM.p.x-p.x)*.35,y+.12,p.z+(MM.p.z-p.z)*.35,40)}"); L.append(grab(g))
                if st[0]=='dead' and len(L)<16: ev("()=>go(20)"); ev("()=>{const p=CAT.pos,y=G.land.height(p.x,p.z);freecam(p.x+1.0,y+.55,p.z+.9,p.x,y+.12,p.z,34)}"); L.append(grab(g))
                if st[0]=='dead': a='caught'; got+=1; break
                if st[0]=='run' or not st[3]: a='away'; break
            res.append(a)
        print('    the cat',res,'fed',round(fed,2),round(ev("()=>CAT.fed"),2),ev("()=>said.slice(-3)")); ok('she gets some and misses some',2<=got<=10); sheet('mice_cat',L or [grab(g)],4)
        r=ev("()=>{let a=0,b=0;const F=S.farm;for(let i=0;i<200;i++){for(const p of F.P)p.g=.9;S.mice.night();if(S.mice.news)a++}const t=S.mice.news;S.cats.L.splice(S.cats.L.indexOf(CAT),1);for(let i=0;i<200;i++){for(const p of F.P)p.g=.9;S.mice.night();if(S.mice.news){b++;window.NN=S.mice.news}}return [a/2,b/2,window.NN]}"); print('    nights with news, with a cat and without, in %',r)
for w in MY: W=[w]; run(fn,725,331,True) # each part on a fresh island
print('problems',BAD)
