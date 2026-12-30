"""She walks round a horse, not into it; it is darker under a roof than in front of it; version and changelog in the settings; ♀ and ♂ in the book; staying and following are taught; who is male"""
from play import *
def go(g):
    ride(g); tour(g,.42); put(g,259.2,-154.2,.3); sim(g,1)
    r=g.evaluate("""()=>{const G=__game,R=G.rider,o=[];for(const a of [Math.PI,Math.PI/2,0]){const y=LU.yaw+a,X=LU.pos.x,Z=LU.pos.z;R.pos.set(X+Math.sin(y)*2.3,0,Z+Math.cos(y)*2.3);for(let i=0;i<50;i++){LU.act=null;LU.speed=0;R.pos.x-=Math.sin(y)*.04;R.pos.z-=Math.cos(y)*.04;G.step(1/30)}o.push(+Math.hypot(R.pos.x-LU.pos.x,R.pos.z-LU.pos.z).toFixed(2))}return o}""")
    ok('behind, beside and in front she stops at the horse',1.2<r[0]<1.45 and .7<r[1]<.95 and 1.05<r[2]<1.3,r)
    r=g.evaluate("""async()=>{const G=__game,S=G.surv,I=await import('./src/indoors.js'),o=[];let i=0;G.rider.pos.set(259,0,-150);const B=['doghouse','goatshed','tent','shelter'].map(k=>S.place(k,250+6*i++,-160,0,0));for(let n=0;n<40;n++)G.step(1/30);for(const b of B){const y=b.G.position.y+.3;o.push([b.id,+I.lightAt(b.x,y,b.z-.3).toFixed(2),I.lightAt(b.x,y,b.z+3)])}return o}""")
    ok('dark inside, never black, and nothing changes outside',all(.15<q[1]<.8 and q[2]==1 for q in r),r)
    r=g.evaluate("()=>{const b=document.getElementById('oLog'),c=document.getElementById('changelog');b.click();const o=[b.textContent,!c.hidden,document.querySelectorAll('#chList .ch-rel').length];document.getElementById('chX').click();const e=document.createElement('ul');__game.surv.ranch.book(e);return [...o,c.hidden,e.textContent]}")
    ok('the version in the settings opens the changelog',r[0].startswith('v') and r[1] and r[2]>20 and r[3],r[:4]); ok('a mare has her sign next to her name','Luna ♀' in r[4],r[4][:40])
def learn(g):
    ride(g); tour(g,.42); put(g,259.2,-154.2,.3); sim(g,1)
    r=g.evaluate("""()=>{const G=__game,S=G.surv,Q=S.tricks;S.hushed=1;const know=()=>{S.call.H=LU;S.call.L=[LU];S.call.draw();return [...S.call.el.querySelectorAll('.cap')].map(e=>e.textContent)};LU.tl={};const a=know();S.items.apple=9;let n=0;for(;n<9&&!((LU.tl.wait||0)>2.99);n++){LU.fed=.4;LU.ln=null;LU.act=null;LU.jel=0;Q.horse(LU,'wait')}const b=know();S.call.shut();S.call.pick('wait',LU);return [a,n,S.items.apple,b,LU.act?.k]}""")
    ok('Wait and Follow are not there until they are taught','Wait' not in r[0] and 'Follow' not in r[0] and 'Come' in r[0],r[0]); ok('three bites, then it can be asked for',r[1]==3 and r[2]==6 and 'Wait' in r[3] and 'Follow' not in r[3] and r[4]=='stay',r[1:])
    r=g.evaluate("()=>{const S=__game.surv,L=q=>[...__game.herd,...S.dogs.L,...S.cats.L].filter(q);return [L(X=>X.male&&X.sex!=='m').length,L(X=>X.sex==='m'&&X.age>=3&&!X.male).length,L(X=>X.male).length]}"); ok('only grown males, and all of them',r[0]==0 and r[1]==0 and r[2]>0,r)
def chicks(g):
    r=g.evaluate("""()=>{const G=__game,H=G.surv.hens,me=G.rider.pos,S=G.surv,L=[],said=[],say=H.say;H.say=t=>said.push(t);for(let i=0;i<5;i++)L.push(H.make(4,me.x+200+i,me.z,{tame:1,home:{x:me.x+200,z:me.z}}));const when=[];let n=0;for(let d=0;d<7;d++){H.dawn();for(let i=0;i<180;i++){H.growing(10);n+=10;L.forEach((b,j)=>{if(b.k!==4&&!when[j])when[j]=n})}}const far=said.length;L.forEach(b=>b.p.set(me.x+2,me.y,me.z));for(let i=0;i<30;i++)H.growing(10);H.say=say;for(const b of L)H.L.splice(H.L.indexOf(b),1);return [when.sort((a,b)=>a-b),far,said.length]}""")
    w=r[0]; ok('chicks grow up one by one',len(w)==5 and None not in w and len(set(w))>=4 and w[-1]-w[0]>600,w); ok('she hears of it when she sees them, not before',r[1]==0 and r[2]==5,r)
def shovel(g):
    r=g.evaluate("""()=>{const G=__game,S=G.surv,F=S.farm,R=G.rider,o=[],w=F.worms;let k=0;F.worms=()=>k++;const run=f=>{k=0;S.busy=0;f();for(let i=0;i<120;i++)G.step(1/30);return k};S.tool='shovel';S.items.shovel=1;const d={x:R.pos.x+1,z:R.pos.z};F.D.push(d);const a=S.items.dung|0;o.push(run(()=>F.scoop(d)),(S.items.dung|0)-a);o.push(run(()=>S.spade(R.pos.x+1,R.pos.z,()=>{})));F.worms=w;return o}""")
    ok('worms come out of the ground, not out of the muck',r==[0,1,1],r)
def both(g): go(g); learn(g); chicks(g); shovel(g)
run(both,390,664); done()
