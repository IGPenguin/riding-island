from play import *
import json,sys
def make(g):
    ev=g.evaluate; tour(g,.4); ride(g); ev("""()=>{window.G=__game;window.S=G.surv;Object.assign(S.items,{wood:40,boards:40,shovel:1,cloth:4,fur:6});G.rider.pos.set(232,0,40)}"""); sim(g,.5)
    ev("()=>S.ranch.start('pen')"); ev("()=>S.ranch.finish?.()"); sim(g,.5)
    ev("""()=>{const P=(id,x,z)=>S.place(id,x,z,0);P('fire',270,84);P('bed',273,82);P('tent',266,88);P('post',262,80);
      const F=S.farm;for(let i=0;i<3;i++)F.P.push({x:215+i*2,z:52,y:G.land?0:0,k:'carrot',g:.4,m:0,h:2,s:0});
      for(const [a,b,c,d] of [[240,30,248,30],[248,30,248,38],[248,38,240,38],[240,38,240,30]])S.ranch.add({x:a,z:b},{x:c,z:d},0);S.ranch.survey();
      LU.pos.set(244,0,34);G.animals.goats[0].pos.set(243,0,33);S.seen.high=1;S.seen.s_home=1;S.eye.look(262,111,80);S.eye.look(-100,30,60);S.rides.best.surf={t:42.2,n:2};G.rider.pos.set(268,0,86);S.save()}"""); sim(g,.3); ev("()=>S.save()")
    open(HERE+'/save_v4.json','w').write(ev("()=>localStorage.getItem('riding-island.save')"))
def look(g):
    ev=g.evaluate; ev("()=>{window.G=__game;window.S=G.surv;G.begin()}"); g.wait_for_timeout(400); sim(g,1)
    print(ev("""()=>JSON.stringify({w:JSON.parse(localStorage.getItem('riding-island.save')).w,me:[G.rider.pos.x,G.rider.pos.z],b:S.builds.map(b=>[b.id,b.x,b.z]),pens:S.ranch.pens.map(p=>Math.round(p.area)),seg:S.ranch.segs.length,lu:G.herd.filter(h=>h.tame).map(h=>[h.name,h.pos.x,h.pos.z,h.pen]),farm:S.farm.P.map(p=>[p.x,p.z]).slice(0,9),goat:G.animals.goats[0].pos,ride:S.rides.best})""")); ok('camp, pen, horse and garden are still there',ev("()=>S.builds.length>3&&S.ranch.pens.length>0&&G.herd.some(h=>h.tame)&&S.farm.P.length>2")); ok('nothing in the sea',ev("()=>S.builds.every(b=>G.land.offshore(b.x,b.z)<0)")); G="()=>G.camSet(2.2)"; ev(G); sim(g,.5); shot(g,'mg0'); ev("()=>S.toggleDiary()"); ev("()=>{const b=[...document.querySelectorAll('#diary button')].find(b=>b.textContent==='Map');b&&b.click()}"); g.wait_for_timeout(2500); shot(g,'mg1')
if sys.argv[1:2]==['make']: run(make)
else:
    # look v3 / look v4: saves from the two smaller islands
    for v in sys.argv[2:] or ['v3','v4']: print(v); run(look,storage={'riding-island.save':open(HERE+f'/save_{v}.json').read()})
    done()
