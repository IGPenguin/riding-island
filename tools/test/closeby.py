"""She walks round a horse, not into it; it is darker under a roof than in front of it; version and changelog in the settings; ♀ and ♂ in the book"""
from play import *
def go(g):
    ride(g); tour(g,.42); put(g,259.2,-154.2,.3); sim(g,1)
    r=g.evaluate("""()=>{const G=__game,R=G.rider,o=[];for(const a of [Math.PI,Math.PI/2,0]){const y=LU.yaw+a,X=LU.pos.x,Z=LU.pos.z;R.pos.set(X+Math.sin(y)*2.3,0,Z+Math.cos(y)*2.3);for(let i=0;i<50;i++){LU.act=null;LU.speed=0;R.pos.x-=Math.sin(y)*.04;R.pos.z-=Math.cos(y)*.04;G.step(1/30)}o.push(+Math.hypot(R.pos.x-LU.pos.x,R.pos.z-LU.pos.z).toFixed(2))}return o}""")
    ok('behind, beside and in front she stops at the horse',1.2<r[0]<1.45 and .7<r[1]<.95 and 1.05<r[2]<1.3,r)
    r=g.evaluate("""async()=>{const G=__game,S=G.surv,I=await import('./src/indoors.js'),o=[];let i=0;G.rider.pos.set(259,0,-150);const B=['doghouse','goatshed','tent','shelter'].map(k=>S.place(k,250+6*i++,-160,0,0));for(let n=0;n<40;n++)G.step(1/30);for(const b of B){const y=b.G.position.y+.3;o.push([b.id,+I.lightAt(b.x,y,b.z-.3).toFixed(2),I.lightAt(b.x,y,b.z+3)])}return o}""")
    ok('dark inside, never black, and nothing changes outside',all(.15<q[1]<.8 and q[2]==1 for q in r),r)
    r=g.evaluate("()=>{const b=document.getElementById('oLog'),c=document.getElementById('changelog');b.click();const o=[b.textContent,!c.hidden,document.querySelectorAll('#chList .ch-rel').length];document.getElementById('chX').click();const e=document.createElement('ul');__game.surv.ranch.book(e);return [...o,c.hidden,e.textContent]}")
    ok('the version in the settings opens the changelog',r[0].startswith('v') and r[1] and r[2]>20 and r[3],r[:4]); ok('a mare has her sign next to her name','Luna ♀' in r[4],r[4][:40])
run(go,390,664); done()
