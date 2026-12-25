# wild carrots, garlic, tomatoes and berries: found, picked, eaten, cooked, sown, harvested, saved. out/wildfood.jpg: the four of them in a garden bed
import json,os,sys
import numpy as np,cv2
from play import *
SAVE=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'save_v4.json')).read(); BAD=[]
def fn(g):
    ev=g.evaluate; ev("()=>{const G=window.G=__game,s=window.S=G.surv;document.getElementById('start')?.remove();G.begin();s.rest=null;s.busy=0;G.weather.pin('sun');G.weather.goto(.45);window.sim=n=>{for(let i=0;i<n;i++)G.step(1/30)};sim(30);s.busy=0;window.IT=()=>['carrot','garlic','tomato','berry'].map(k=>s.items[k]||0)}")
    n=ev("()=>{const o={};for(const p of S.wildfood.at)o[p.k]=(o[p.k]||0)+1;return o}"); print('patches',n); [BAD.append('no '+k) for k in ('carrot','garlic','tomato','berry') if n.get(k,0)<4]
    for k in ('carrot','garlic','tomato','berry'):
        r=ev("""k=>{const q=S.forage.spots.find(p=>p.wild&&p.id===k&&!(p.back>0)),n=S.items[k]||0;G.rider.pos.set(q.x+.8,0,q.z+.3);G.rider.yaw=-1.9;S.tool=null;sim(40);const l=S.action()?.label;G.input.tap.act=1;sim(40);return [l,(S.items[k]||0)-n,q.back>0]}""",k); print(k,r); r[1]>0 or BAD.append('cannot take '+k)
    r=ev("()=>{const a=[];for(const k of ['tomato','berry','garlic']){S.items[k]=5;S.food=.3;S.eat(k);a.push([k,+S.food.toFixed(2),S.items[k]]);sim(50)}return a}"); print('eaten',r)
    print('dishes',ev("async()=>{const {cookDish}=await import('/src/cook.js');return [['tomato','garlic'],['tomato','garlic','meat'],['berry','egg'],['garlic','fish']].map(q=>cookDish(q,.9).name)}"))
    r=ev("""()=>{const F=S.farm,R=G.rider;S.items.shovel=1;const P=F.P.length;for(const [i,k] of ['tomato','garlic','berry','carrot'].entries()){const p={x:F.P[0]?.x??0,z:0,k:null,g:0,m:0,h:2,s:0};const b=S.forage.spots.find(q=>q.id==='grass')||{};p.x=R.pos.x+3+i*1.5;p.z=R.pos.z+4;p.y=S.c.surface(p.x,p.z).h;F.P.push(p);S.items[k]=3;F.sow(p,k)}sim(60);S.busy=0;sim(10);for(const p of F.P.slice(P))if(!p.k)p.k='x';return F.P.slice(P).map(p=>p.k)}"""); print('sown one after the other (one at a time):',r)
    r=ev("""()=>{const F=S.farm,L=F.P.slice(-4),K=['tomato','garlic','berry','carrot'];L.forEach((p,i)=>{p.k=K[i];p.g=1});F.draw();const a=[];for(const p of L){const n=S.items[p.k]||0,k=p.k;S.busy=0;F.harvest(p);sim(40);a.push([k,(S.items[k]||0)-n,p.k,+p.g.toFixed(2)])}L.forEach((p,i)=>{p.k=K[i];p.g=1});F.draw();return a}"""); print('harvest',r); [BAD.append('no harvest '+q[0]) for q in r if q[1]<3]
    ev("()=>{const L=S.farm.P.slice(-4),c=G.camera;sim(3);c.position.set(L[1].x+.7,L[1].y+1.5,L[1].z-3.1);c.lookAt(L[1].x+.75,L[1].y+.25,L[1].z);c.updateMatrixWorld();G.render()}"); shot(g,'wildfood',False)
    # who eats what: a horse berries, a goat a tomato, hens berries; nobody garlic
    r=ev('''()=>{const I=S.items,R=G.rider,out={};for(const k of ['carrot','corn','banana','coconut','grass','flower','berry','tomato'])I[k]=0;I.garlic=5;const at=(p,d=1.6)=>{R.pos.set(p.x+d,0,p.z);R.yaw=-1.57;R.speed=0;S.busy=0;S.tool=null};
      const H=G.herd[0];H.tame=true;H.wild=false;H.bond=12;H.fed=.3;H.act=null;H.speed=0;at(H.pos,1.9);sim(4);out.garlicHorse=!!S.action()?.label?.startsWith('Feed');I.berry=9;sim(4);const b0=H.bond;out.horse=[S.action()?.label];S.ranch.feed(H,'berry');out.horse.push(+(H.bond-b0).toFixed(1),+H.fed.toFixed(2));
      I.berry=0;I.tomato=5;const g=G.surv.c.animals().goats.find(g=>!g.friend&&!g.dead&&!g.kid);g.pos.set(R.pos.x+30,0,R.pos.z+30);at(g.pos,1.5);sim(2);at(g.pos,1.5);const A=S.action();out.goat=[A?.label];A?.run?.();sim(20);out.goat.push(!!g.friend,I.tomato);
      I.tomato=0;I.berry=9;const h=S.hens.make(0,R.pos.x+40,R.pos.z,{home:{x:R.pos.x+40,z:R.pos.z}});at(h.p,3);sim(3);out.hen=[S.action()?.label];for(let k=0;k<3&&!h.tame;k++){S.hens.scatter();S.busy=0;S.hens.feast=26;sim(420)}out.hen.push(!!h.tame,h.name,I.berry);return out}'''); print('who eats what',r)
    r['garlicHorse'] and BAD.append('a horse is offered garlic'); r['horse'][1]>0 or BAD.append('berries do nothing for a horse'); r['goat'][1] or BAD.append('goat'); r['hen'][1] or BAD.append('hen')
    r=ev("()=>{S.save();const k=Object.keys(localStorage).find(k=>/save$/.test(k)),d=JSON.parse(localStorage.getItem(k));return [d.farm.p.slice(-4).map(q=>q[2]),S.items.tomato]}"); print('saved',r); r[0]==[5,6,7,0] or BAD.append('saved numbers '+str(r[0])); print('problems',BAD)
run(fn,700,420,False,storage={'riding-island.save':SAVE})
