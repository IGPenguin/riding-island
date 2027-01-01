"""What animals do with each other and with her: meetings, runs, frights, games, thieves, head-butts and kicks. WHAT names the parts, FILM=1 makes strips to look at."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from strips import *
WHAT=os.environ.get('WHAT','meet herd dogs cats mixed tease her wild raid gull bonk').split(); FILM=os.environ.get('FILM')
SET="""()=>{window.G=__game;window.S=G.surv;window.M=S.mates;window.E=S.herdlife;window.Q=S.raiders;window.K=S.bonk;const w=window.w=G.wide(200,86);M.wait=M.wt=M.hush=E.runT=K.t=Q.wait=Q.gull=Q.butt=Q.nib=K.rest=1e6;S.nature.cool=1e6;S.dogs.raid=null;S.dogs.done=99;
 window.T0=G.herd.filter(h=>h.id<7);E.scan=1e6;G.herd.forEach((h,i)=>{h.home.set(-600,0,600);h.pos.set(-600+i*40,0,600);h.scare=h.bolt=h.nerve=0;h.first=h.greet=0;h.act=h.task=null});
 window.horse=(i,x,z,o={})=>{const h=T0[i];h.act=h.task=null;h.wild=false;h.tame=true;h.name=h.name||['Luna','Amber','Shadow','Ember','Dune','Rusty'][i]||'X'+i;h.bond=20;h.fed=.9;h.age=3;h.miss=0;h.fearT=h.itT=1e6;h.ward=0;h.lame=0;h.rest=60;if(!h.tk){h.tack({});G.scene.add(h.reins)}h.flee=h.comeT=h.arrived=0;h.air=false;h.pos.set(w[0]+x,0,w[1]+z);h.home.copy(h.pos);h.spot=null;h.speed=0;Object.assign(h,o);return h};
 window.calm=(...l)=>{for(const h of l){E.stop(h);if(h.act)S.nature.end(h);if(h.task)S.c.life.end(h);h.flee=h.nerve=h.arrived=0;h.rearT=-1;h.motion.life.lieW=h.motion.life.lie=0;h.rest=60;h.to=null}S.c.life.wait=1e6};calm(...T0);window.dog=(x,z,o={})=>{const d=S.dogs.add({g:S.dogs.genes(),sex:'m',tame:1,trust:3,fed:1,name:o.age<3?'Pip':['Rufus','Juno','Moss'][S.dogs.mine.length%3],mode:'guard',post:{x:w[0]+x,z:w[1]+z},x:w[0]+x,z:w[1]+z,...o});return d};
 window.cat=(x,z,o={})=>{const d=S.cats.add({g:{c:'tabby',t:1,w:.3,e:0},sex:'f',tame:1,trust:3,fed:1,name:['Olive','Tar','Fig'][S.cats.mine.length%3],x:w[0]+x,z:w[1]+z,...o});d.own={x:w[0]+x,z:w[1]+z};d.miaow=1e6;d.gt=1e6;return d};
 window.goat=(x,z,o={})=>G.surv.c.animals().addGoat({sex:'m',g:{W:'nn',B:'Bn',S:'nn',P:'nn'},age:3,x:w[0]+x,z:w[1]+z,friend:true,...o});
 window.me=(x,z,y=0)=>{G.rider.pos.set(w[0]+x,0,w[1]+z);G.rider.yaw=y;G.rider.speed=0;G.camSet(y)};me(0,-9);G.input.mode='touch';S.nature.talk=0}"""
SAID=set()
def said(g):
    t=g.evaluate("()=>{S.nature.talk=0;const e=document.getElementById('think');return e.classList.contains('on')?e.firstElementChild.textContent:''}"); t and SAID.add(t)
def film(g,name,at,secs,n=8,r=7,up=2.2,f=40,side=None,own=''):
    """at: js for the point to look at. own: through the camera of the game, turned to there: what is out of its sight is not drawn"""
    I=[]
    for i in range(n):
        go(g,secs/n); said(g)
        if FILM and own: T(g,f"const q={own};G.camSet(Math.atan2(q.x-G.rider.pos.x,q.z-G.rider.pos.z))"); go(g,.04); I.append(grab(g))
        elif FILM:
            p=g.evaluate("()=>{const p="+at+";return [p.x,p.y||G.land.height(p.x,p.z),p.z]}"); a=.9 if side is None else side; look(g,[p[0],p[1]+.5,p[2]],[p[0]+math.sin(a)*r,p[1]+up,p[2]+math.cos(a)*r],f); I.append(grab(g))
    if I: sheet('lively_'+name,I,4,480)
def until(g,js,secs,step=.5):
    for i in range(int(secs/step)):
        go(g,step); said(g)
        if g.evaluate("()=>!!("+js+")"): return round((i+1)*step,1)
    return 0
def game(g,k,who,more='{}',secs=25,pic='A[0].pos||A[0].p',**kw):
    """starts one, films its middle, and waits for everybody to be let go"""
    g.evaluate("([k,who,m])=>{for(const q of [...M.G])M.end(q);me(0,-14);window.P=eval(who);window.A=P.map(p=>p.o);window.GM=M.start(k,P,22,eval('('+m+')'))}",[k,who,more]); film(g,k+kw.pop('tag',''),pic,kw.pop('film',9),**kw); ok(k+' ends',until(g,"!M.G.includes(GM)&&A.every(a=>a.game==null&&!a.hand&&a.st!=='game'&&a.st!=='tease'&&!(a.motion&&E.has(a)))",secs+8))
def fn(g):
    tour(g,.40); ride(g); g.evaluate(SET); go(g,1); ev=g.evaluate
    if 'meet' in WHAT:
        ev("()=>{window.a=horse(0,-4,0);window.b=horse(1,6,2);E.mem={};E.meet(a,b)}"); film(g,'meet','a.pos.clone().lerp(b.pos,.5)',10,12); ok('a meeting ends',until(g,"!E.has(a)&&!E.has(b)",30)); ok('and they know each other',ev("()=>E.met(a,b)")>=1)
        ev("()=>{calm(a,b);E.mem={};E.meet(a,b);for(const h of [a,b])if(E.on.get(h).M)E.on.get(h).M.hot=1}"); ok('strangers quarrel now and then',until(g,"a.motion.pin>.3||b.motion.pin>.3",25,.2)); until(g,"!E.has(a)&&!E.has(b)",20)
    if 'herd' in WHAT:
        ev("()=>{window.a=horse(0,-4,0);window.b=horse(1,6,2);window.c=horse(2,2,6);window.d=horse(3,-5,6);for(const h of [a,b]){h.pos.x=w[0]+(h===a?-3:3);h.pos.z=w[1]+2}calm(a,b,c,d);window.z0=a.pos.clone();E.run([a,b,c,d])}"); film(g,'run','a.pos',10,12,r=16,up=5); ok('they run together',ev("()=>[a,b,c,d].filter(h=>h.speed>4).length")>=3); ok('and stop by themselves',until(g,"[a,b,c,d].every(h=>!E.has(h)&&h.speed<.6)",30)); ok('nobody has left the island',ev("()=>[a,b,c,d].every(h=>G.land.offshore(h.pos.x,h.pos.z)<0)"))
        ev("()=>{E.alarmT=0;calm(a,b,c,d);for(const h of [a,b,c,d]){h.bond=5;h.pos.set(w[0]+(h.id%3)*3,0,w[1]+h.id*2)}window.p0=a.pos.clone();E.alarm({x:w[0]-9,z:w[1]},null,1)}"); ok('one fright, and all of them go',until(g,"[a,b,c,d].filter(h=>h.flee>0).length>1",3,.1)); ok('a short one',until(g,"[a,b,c,d].every(h=>!(h.flee>0)&&!E.has(h)&&h.speed<1)",18))
        ev("()=>{a.pos.set(w[0]-5,0,w[1]);b.pos.set(w[0]+2,0,w[1]+2);b.yaw=1.5;me(0,-9);calm(a,b);E.prank(a,b)}"); film(g,'prank','b.pos',12,12); ok('a prank ends',until(g,"!E.has(a)&&!E.has(b)",30))
        ev("()=>{a.pos.set(w[0]-5,0,w[1]);b.pos.set(w[0]+2,0,w[1]+2);calm(a,b);E.shift(a,b)}"); ok('grass changes hands',until(g,"!E.has(a)&&!E.has(b)",24)); ev("()=>{calm(a,b);a.fed=.5;b.fed=.5;me(0,0);a.pos.set(w[0]+1.5,0,w[1]);b.pos.set(w[0]+7,0,w[1]+3);E.cool={};S.herdlife.fed(a)}"); ok('one gets a carrot, the other one comes',until(g,"E.has(b,'beg')",4)); until(g,"!E.has(b)",16)
        ev("()=>{calm(a,b,c);me(0,-9);[a,b,c].forEach((h,i)=>h.pos.set(w[0]+i*3,0,w[1]+i));const W=G.weather;W.set('rain');W.base=W.cloud=1;W.fall=1;W.rain=.9;W.wet=1;E.huddle([a,b,c])}"); film(g,'rain','a.pos',18,4,r=9); ok('tails to the wind',ev("()=>{const y=[a,b,c].map(h=>h.yaw);return Math.cos(y[0]-y[1])>.9&&Math.cos(y[0]-y[2])>.9}")); ev("()=>{const W=G.weather;W.set('sun');W.base=W.cloud=.09;W.fall=W.rain=W.wet=0}"); until(g,"!E.has(a)",5)
        ok('kept in the save',ev("()=>{E.mem[E.key(a,b)]=2;const d=JSON.parse(JSON.stringify(E.data()));const n=E.mem;E.mem={};E.load(d);return Object.keys(E.mem).length>0&&JSON.stringify(E.mem)===JSON.stringify(d.m)}"))
    ev("()=>{T0.forEach((h,i)=>{E.stop(h);h.act=h.task=null;h.pos.set(-600+i*40,0,600)})}")
    if {'dogs','cats','mixed','tease','her'}&set(WHAT):
        ev("()=>{window.d1=dog(-2,0);window.d2=dog(2,1,{sex:'f'});window.pup=dog(0,3,{age:1});window.c1=cat(-1,4);window.c2=cat(1,5)}"); go(g,1)
        if 'dogs' in WHAT:
          for k,n in (('chase',9),('tug',9),('tumble',8)): game(g,k,"[{k:'dog',o:d1},{k:'dog',o:%s}]"%('pup' if k=='tumble' else 'd2'),film=n,r=4,up=1.4)
        if 'dogs' in WHAT: game(g,'tail',"[{k:'dog',o:pup}]",r=3,up=1)
        if 'cats' in WHAT:
          for k in ('tumble','wash','chase'): game(g,k,"[{k:'cat',o:c1},{k:'cat',o:c2}]",tag='_cats',r=1.7,up=.7)
        if 'cats' in WHAT: game(g,'bap',"[{k:'dog',o:d1},{k:'cat',o:c1}]",r=2.4,up=.9,film=12); game(g,'zoom',"[{k:'cat',o:c2}]",r=6,film=5)
        if {'mixed','tease'}&set(WHAT): ev("()=>{window.h1=horse(0,3,3,{ch:'wild'});window.h2=horse(1,-3,5,{ch:'cheeky'});window.kid=goat(-3,2,{age:1,sex:'f'});window.nan=goat(3,0,{sex:'f'})}")
        if 'mixed' in WHAT: game(g,'nose',"[{k:'cat',o:c1},{k:'horse',o:h1}]",pic='c1.pos',film=16,r=2.6,up=.8); game(g,'chase',"[{k:'dog',o:d1},{k:'horse',o:h1}]",tag='_horse',r=8,up=2.4); game(g,'chase',"[{k:'goat',o:kid},{k:'dog',o:pup}]",tag='_kid',r=4,up=1.4); game(g,'spar',"[{k:'horse',o:h1},{k:'horse',o:h2}]",r=7,film=14)
        if 'mixed' in WHAT: ev("()=>{const o=S.plains.oxen.find(o=>o.kid);window.ox=o;S.plains.keep(o,1);o.pos.set(w[0]-4,0,w[1]+1);o.spot.copy(o.pos);window.hs=S.hens.L.filter(b=>!b.dead&&b.k<3).slice(0,3);hs.forEach((b,i)=>{b.tame=1;b.p.set(w[0]+i,0,w[1]-1+i*.5);b.home={x:w[0],z:w[1]};b.act=0;b.wn=undefined})}"); game(g,'chase',"[{k:'ox',o:ox},{k:'dog',o:d1}]",tag='_calf',r=6,up=2)
        if 'mixed' in WHAT: ok('there are hens',ev("()=>hs.length")>1); game(g,'worm',"hs.map(o=>({k:'hen',o}))",pic='hs[0].p',r=3,up=1.2)
        if 'tease' in WHAT: ev("()=>{const B=S.bird;B.load({l:[[0,'Kiwi','m',0,1,9]]});window.par=B.mine[0]}"); ok('a parrot of her own',ev("()=>!!par"))
        if 'tease' in WHAT:
            for who in ('dog','goat'):
                ev("()=>{par.st='perch';par.b.p.set(w[0]+4,G.land.height(w[0]+4,w[1])+2,w[1]);par.T=0;d1.pos.set(w[0],0,w[1]);nan.pos.set(w[0],0,w[1]+1)}"); game(g,'tease',"[{k:'parrot',o:par},{k:'%s',o:%s}]"%(who,'d1' if who=='dog' else 'nan'),"{len:8}",pic=('d1' if who=='dog' else 'nan')+'.pos',tag='_'+who,film=14,n=12,r=5,up=2)
        # she walks up, they look, she runs, and is one of them
        if 'her' in WHAT:
         ev("()=>{d1.pos.set(w[0],0,w[1]);d2.pos.set(w[0]+2,0,w[1]);me(0,-14);window.GM=M.start('chase',[{k:'dog',o:d1},{k:'dog',o:d2}],60);G.input.stick=null}"); go(g,2); ev("()=>{const p=d1.pos;G.rider.pos.set(p.x,0,p.z-5)}"); ok('they have seen her',until(g,"GM.seen",3,.1)); ok('they look up',until(g,"GM.look>0||GM.ask>0",2,.05)); stick(g,1,True); ok('she runs and is one of them',until(g,"GM.her",9,.2)); film(g,'her','G.rider.pos',8,12,r=8,up=3); ok('somebody gets caught',until(g,"GM.n>0",12)); stick(g,0); ok('she stands still, and it is over',until(g,"!M.G.includes(GM)",14)); ok('they like her for it',ev("()=>d1.love>0"))
        # left to themselves
        if 'her' in WHAT: ev("()=>{me(0,-8);M.wait=0;M.was=null;M.tired=new WeakMap();[d1,d2,pup].forEach((d,i)=>{d.pos.set(w[0]+i*2,0,w[1]);d.st='idle';d.nap=0;d.chew=0})}"); ok('they start by themselves',until(g,"(M.wait=Math.min(M.wait,1),M.G.length)",40))
        ev("()=>{for(const q of [...M.G])M.end(q);M.wait=1e6;for(const q of [d1,d2,pup])S.dogs.drop(q);for(const q of [c1,c2]){S.cats.L.splice(S.cats.L.indexOf(q),1);q.root.removeFromParent()}T0.forEach((h,i)=>{E.stop(h);h.act=h.task=null;h.pos.set(-600+i*40,0,600)})}")
    if 'wild' in WHAT:
        ok('water near some wild ones',ev("""()=>{let n=0;const A=G.surv.c.animals().goats.filter(g=>!g.friend&&!g.dead).slice(0,4);for(let r=40;r<330&&!n;r+=6)for(let a=0;a<6.3;a+=.2){const q=S.nature.water({pos:{x:Math.cos(a)*r,z:Math.sin(a)*r}});if(q){A.forEach((g,i)=>{g.pos.set(q.x+(i%2)*2,0,q.z+(i>>1)*2);g.home.copy(g.pos);g.lie=0;g.lieW=0;g.v=0;g.sc=false});G.rider.pos.set(q.x+24,0,q.z);window.wg=A;n=1;break}}M.cool.water=0;if(n)for(let i=0;i<40&&!M.G.some(q=>q.k==='water');i++){for(const q of [...M.G])M.end(q);M.cool.water=0;M.wild(G.rider.pos)}return n&&M.G.some(q=>q.k==='water')}""")); ok('they drink',until(g,"M.G[0]&&M.G[0].P.some(p=>p.h.eat)",50)); film(g,'water','M.G[0]?M.G[0].P[0].o.pos:wg[0].pos',4,4,own='wg[0].pos'); ok('and go back to what they did',until(g,"!M.G.length&&wg.every(g=>!g.hand)",60))
        ev("()=>{const h=window.wh=T0[4];h.wild=true;h.tame=false;h.scare=h.bolt=h.nerve=0;h.act=h.task=null;const q=S.nature.water({pos:wg[0].pos})||{x:wg[0].pos.x,z:wg[0].pos.z};h.pos.set(q.x,0,q.z);h.home.copy(h.pos);h.goal=null;h.greet=h.first=h.calmed=h.lead=0;h.depth=0;h.swim=0;window.WN=E.water([h]);window.WA=E.on.get(h)}"); ok('a wild horse drinks',until(g,"E.has(wh,'water')&&wh.graze>.7",40)); ev("()=>{const p=wh.pos;G.rider.pos.set(p.x+4,0,p.z)}"); ok('and stops when she comes close',until(g,"!E.has(wh)",4)); ev("()=>me(0,-9)")
    if 'raid' in WHAT:
        ev("()=>{S.flags.harvest=1;S.farm.P.length=0;for(let i=0;i<4;i++)for(let j=0;j<2;j++)S.farm.P.push({x:w[0]+i*1.4,z:w[1]+j*1.4,y:G.land.height(w[0]+i*1.4,w[1]+j*1.4),k:['corn','carrot','tomato','berry'][i],g:1,m:0,h:2,s:0});S.farm.draw();window.at=k=>S.farm.P.find(p=>p.k===k);me(2,-10)}")
        for k,crop,who in (('horse','carrot',"horse(0,-6,2)"),('goat','corn',"window.nan||goat(-5,1)"),('hen','tomato',"(()=>{const b=S.hens.L.find(b=>!b.dead&&b.k<3);b.tame=1;b.p.set(w[0]-1,0,w[1]-3);b.home={x:w[0],z:w[1]};b.act=0;return b})()"),('parrot','corn',"G.surv.c.animals().parrots.find(b=>!b.dead&&!b.own)")):
            ev("([k,c,o])=>{me(2,-10);window.p=at(c);p.e=0;const q=eval(o);if(k==='goat'){q.pos.set(w[0]-4,0,w[1]+1);q.hand=null}if(k==='parrot'){q.st=0;q.p.set(w[0]+12,p.y+9,w[1]+6)}window.R_=Q.begin(p,{k,o:q,w:1})}",[k,crop,who]); ok(f'a {k} eats {crop}',until(g,"p.e>0",45)); film(g,'raid_'+k,'window.p',5,4,r=4.5,up=1.6); left=ev("()=>p.e"); ok('never all of it',0<left<=2,left); ev("()=>{if(Q.r){const o=Q.pos(Q.r);G.rider.pos.set(o.x,0,o.z-3)}}"); stick(g,1,True,0); ok('and runs when she comes running',until(g,"!Q.r",5,.1)); stick(g,0)
        ok('bites are kept in the save',ev("()=>{at('carrot').e=1;const d=JSON.parse(JSON.stringify(S.farm.data()));return d.p.some(q=>q[7]===1)}")); ok('a fence or a cat keeps them out',ev("()=>{const c=cat(0,0);c.age=3;const r=!Q.open(at('tomato'),'hen',{p:at('tomato')});S.cats.L.splice(S.cats.L.indexOf(c),1);c.root.removeFromParent();return r}"))
        ev("()=>{window.dg=dog(3,3);window.g9=window.nan||goat(-5,1);g9.pos.set(w[0]-2,0,w[1]);g9.hand=null;at('corn').e=0;me(2,-12);Q.begin(at('corn'),{k:'goat',o:g9,w:1})}"); ok('a dog on guard sends a goat off',until(g,"dg.game&&dg.game.k==='shoo'",25) and until(g,"!Q.r",12)); ev("()=>{S.dogs.drop(dg)}")
        # the beach, a bag with fish in it, and a gull
    if 'gull' in WHAT:
        ev("()=>{const g=G.surv.c.animals().gulls.find(g=>g.stand&&!g.dead);window.gl=g;const a=Math.atan2(g.p.z,g.p.x),r=Math.hypot(g.p.x,g.p.z)-9;for(let k=0;k<60;k++){const b=a+(k%2?1:-1)*k*.006,x=Math.cos(b)*r,z=Math.sin(b)*r;if(G.land.offshore(x,z)<-2&&!S.c.solids.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+3)){G.rider.pos.set(x,0,z);break}}G.rider.speed=0;S.items.fish=3;G.input.stick=null}"); go(g,1.5); ok('a gull has an eye on the fish',ev("()=>Q.eye(G.rider.pos)&&(gl=Q.g.g,true)")); film(g,'gull','G.rider.pos.clone().setY(G.rider.pos.y+1.6)',9,12,own='Q.g?Q.g.g.p:G.rider.pos'); ok('it takes one',until(g,"S.items.fish===2",12,.2)); ok('and flies off with it',until(g,"Q.g&&Q.g.ph==='eat'",14)); ok('every gull is somewhere',ev("()=>S.c.animals().gulls.every(g=>Number.isFinite(g.p.x+g.yaw))")); film(g,'gull_eats','gl.p',2,4,own='gl.p')
        ev("()=>{G.rider.pos.set(Q.g.g.p.x+3,0,Q.g.g.p.z)}"); ok('it lets go when she comes',until(g,"Q.lie&&!Q.g",5,.1)); ev("()=>{const q=Q.lie;G.rider.pos.set(q.x+.8,0,q.z);G.rider.yaw=-1.57}"); go(g,.6); ok('hers again',ev("()=>{const L=[];Q.actions((x,z,r,l,f)=>L.push(f));L[0]?.();return L.length}")); go(g,2); ok('back in the bag',ev("()=>S.items.fish")==3)
    if 'bonk' in WHAT:
        ev("()=>{me(0,0);window.bl=goat(3.5,0,{friend:false});bl.sc=false;for(let i=0;i<40&&!K.g;i++){K.rest=0;K.billy(.1,G.rider.pos)}window.hp=S.vitals.hp}"); ok('a wild billy warns first',ev("()=>K.g&&K.g.p==='warn'")); film(g,'billy','G.rider.pos',7,16,r=5,up=1.6); ok('then she lies in the grass',ev("()=>S.vitals.hp<hp")); ok('and gets up again',until(g,"!S.vitals.lying&&S.busy<=0",8)); ok('he is done',until(g,"!K.g&&!bl.hand",10)); ok('it hurts, it does not kill',ev("()=>S.vitals.hp")>.5); ev("()=>{const q=G.surv.c.animals().goats;q.splice(q.indexOf(bl),1);bl.root.removeFromParent();S.vitals.hp=1}")
        for bond,kicks in ((0,1),(150,0)):
            ev("b=>{window.h=horse(0,0,0,{bond:b,yaw:0,kickT:0,ch:'proud'});E.stop(h);h.act=h.task=null;me(0,-1.7);K.t=0;S.vitals.hp=1;h.swim=h.depth=0}",bond); go(g,.5); ev("()=>{h.yaw=0;h.pos.set(w[0],0,w[1]);me(0,-1.7)}"); w=until(g,"E.has(h,'kick')",3,.1); ok('a stranger behind it gets a warning' if kicks else 'a good friend does not',bool(w)==bool(kicks))
            if kicks: ok('ears flat, one leg up',until(g,"h.pin===1&&h.hup",1,.05)); ev("()=>{h.yaw=0;me(0,-1.7);K.warn(h,2)}"); film(g,'kick','h.pos',5,16,r=5.5,up=1.6,side=1.57); ok('and then the hoof',ev("()=>S.vitals.hp<1")); ok('the horse lets it be',until(g,"!E.has(h)&&!h.hup&&!h.air",12)); until(g,"!S.vitals.lying&&S.busy<=0",8)
    for t in sorted(SAID): (FILM or 'NAME' in t or 'undefined' in t or 'CROP' in t or 'OTHER' in t) and print('BAD ' if 'NAME' in t or 'undefined' in t or 'CROP' in t or 'OTHER' in t else 'said',t)
    done()
if __name__=='__main__': run(fn,844,390)
