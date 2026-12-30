"""Bandanas, spiked collars and bells on dogs, goats and oxen: giving and taking back, who fits what, looting, wild dogs, compass, bell, saving and a reload"""
from play import *
SET="""()=>{window.G=__game;window.S=G.surv;window.B=S.bands;window.R=G.rider;S.ward.all=false;for(const k of ['neckbandana','neckbandanared','neckbandanablack','neckbandanaskull','spikecollar','bellcollar'])S.items[k]=0;S.ward.w.neck='scarf';
const w=G.wide(200,86);window.W0=w;R.pos.set(w[0],0,w[1]);const at=(A,x,z)=>{A.pos.set(w[0]+x,0,w[1]+z);A.band=null};
window.D=S.dogs.L[0];Object.assign(D,{tame:1,trust:3,name:'Rufus',mode:'guard',st:'idle',post:{x:w[0]+2,z:w[1]}});if(D.age<3)D.grow(3);at(D,2,0);
window.A=S.c.animals().goats.find(g=>!g.kid&&!g.dead&&g.id<1000);A.friend=true;at(A,-2,0);window.O=S.plains.oxen.find(o=>!o.kid&&!o.dead&&o.sex==='f');S.plains.keep(O,1);O.friend=true;O.trust=1;at(O,0,4);O.spot.copy(O.pos);B.t=0;window.has=k=>S.items[k]|0}"""
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev(SET); sim(g,.2)
    ok('nothing to give: nothing happens',ev("()=>{B.turn('dog',D);return !D.band}"))
    ev("()=>Object.assign(S.items,{neckbandana:1,neckbandanared:1,spikecollar:1,bellcollar:2})")
    q=ev("()=>{const o=[];for(let i=0;i<5;i++){B.turn('dog',D);o.push([D.band,has('neckbandana'),has('neckbandanared'),has('spikecollar'),has('bellcollar')].join())}return o}")
    ok('a tap goes through what fits a dog, and each thing comes back',q==['neckbandana,0,1,1,2','neckbandanared,1,0,1,2','spikecollar,1,1,0,2',',1,1,1,2','neckbandana,0,1,1,2'],q)
    ok('no bell for a dog, no spikes for an ox',ev("()=>!B.tile({k:'dog',o:Object.assign(Object.create(D),{age:1})},S.care)&&!Object.assign(O).band&&(()=>{const L=[];for(let i=0;i<6;i++){B.turn('ox',O);L.push(O.band)}while(O.band)B.turn('ox',O);return !L.includes('spikecollar')&&L.includes('bellcollar')&&L.includes('neckbandanared')})()"))
    ev("()=>{S.ward.w.neck='neckbandanared';B.put('ox',O,'neckbandanared');B.put('goat',A,'bellcollar')}"); sim(g,1)
    ok('her own goes off her neck',ev("()=>S.ward.w.neck!=='neckbandanared'&&has('neckbandanared')===0"))
    q=ev("()=>{G.scene.updateMatrixWorld(true);const h=O.B.head,g=O.tied.m.geometry,p=g.attributes.position,V=G.V,i=O.rig.NAMES.indexOf('head');let x=0,only=true;for(let k=0;k<p.count;k++){x+=p.getX(k)/p.count;only&&=g.attributes.skinIndex.getX(k)===i&&g.attributes.skinWeight.getX(k)===1}const e=O.tied.hang.getWorldPosition(new V()).distanceTo(h.getWorldPosition(new V()))/O.root.scale.x;return [+x.toFixed(3),only,+e.toFixed(3),O.tied.hang.parent===h]}")
    ok('the ox has it round its left horn, moved by the head alone',.05<q[0]<.16 and q[1] and .05<q[2]<.25 and q[3],q)
    q=ev("()=>{const s=D.tied.m.skeleton===D.mesh.skeleton,a=[];for(const d of [1,8,30,60]){D.lod(d);R.pos.x=D.pos.x+d;B.update(.01,1);a.push(D.tied.m.visible)}R.pos.set(W0[0],0,W0[1]);return [s,a]}"); ok('seen near, gone far away, through every detail of the coat',q==[True,[True,True,True,False]],q)
    q=ev("()=>{const v=(document.querySelector('script[type=module]').src.split('v=')[1]||'');const L=[];S.hud.marks.call(S.hud).forEach(m=>L.push(m));return L.length}") if ev("()=>!!S.hud?.marks") else None
    q=ev("()=>{const n=()=>B.seen().map(q=>q.k).sort().join(),R0=R.pos.x,o=[n()];R.pos.x+=300;o.push(n());R.pos.x=R0+700;o.push(n());R.pos.x=R0;const L=[];B.marks((...a)=>L.push(a[0]+a[4]));return [...o,L.length,B.mapMarks().length]}"); ok('bandanas show from a hill away, a bell from two',q==['dog,goat,ox','goat','',3,3],q)
    q=ev("()=>{B.rang=0;A.v=1;for(let i=0;i<200;i++)B.chew(A,.05);return B.rang}"); ok('the bell clonks as it walks',5<=q<=25,q)
    q=ev("()=>{B.put('goat',A,'spikecollar');A.pen=0;A.lead=null;const L=S.dogs.loose().filter(q=>q.o===A).length;B.put('goat',A,'bellcollar');return [L,S.dogs.loose().filter(q=>q.o===A).length]}"); ok('wild dogs do not pick a goat with spikes',q==[0,1],q)
    q=ev("()=>{const n=has('bellcollar');A.dead=1;A.back=200;B.back(A);const a=has('bellcollar')-n;A.dead=0;B.put('goat',A,'bellcollar');A.dead=1;A.back=0;B.scan(R.pos);const b=has('bellcollar')-n;A.dead=0;A.back=0;return [a,b,A.band]}"); ok('from a dead one it comes back, looted or not',q==[1,1,None],q)
    g.wait_for_timeout(200); ev("()=>{B.put('goat',A,'bellcollar');B.scan(R.pos);S.care.pal=null}"); ids=ev("()=>[D.id,A.id,O.id]"); ev("()=>S.save()")
    q=ev("()=>JSON.parse(localStorage.getItem('riding-island.save'))"); s=json.dumps(q); ok('all three are in the save','neckbandana"' in s and 'bellcollar' in s)
    g.reload(); g.wait_for_function("()=>window.__game&&__game.ready",timeout=60000); tour(g,.42,old=False) if False else ev("()=>{__game.begin()}"); sim(g,1.2)
    q=ev("([d,a,o])=>{const S=__game.surv;return [S.dogs.L.find(q=>q.id===d)?.band,S.c.animals().goats.find(q=>q.id===a)?.band,S.plains.oxen.find(q=>q.id===o)?.band,S.items.bellcollar|0]}",ids); ok('and there after a reload',q==['neckbandana','bellcollar','neckbandanared',1],q)
    q=ev("()=>{const S=__game.surv,d=S.dogs.data();d.l=d.l.map(q=>q.slice(0,18));S.dogs.L.splice(0).forEach(D=>D.root.removeFromParent());S.dogs.load(d);return S.dogs.L.length>0&&S.dogs.L.every(D=>!D.band)}"); ok('a save from before has none',q)
    done()
if __name__=='__main__': run(fn,700,430)
