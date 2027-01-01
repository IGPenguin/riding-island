"""What she finds and how she is told: the dug-up chest stays shut until she opens it, once; a reload in between; old saves; the card with picture, name and what each thing does.
WHAT="chest save card finds look" loot.py   Pictures (look): loot_*.jpg"""
from play import *
WHAT=os.environ.get('WHAT','chest save card finds').split()
BOOT="""()=>{window.G=__game;window.S=G.surv;window.P=S.pirates;window.K=S.lootcard;window.R=G.rider;window.say=[];P.nextDay=99;if(P.raid)P.despawnRaid(false);for(const m of P.treasures.splice(0))P.group.remove(m.mesh);
const t=S.c.toast;S.c.toast=(m,ms)=>{say.push(m);t(m,ms)};K.hide();document.getElementById('lootBox').replaceChildren();document.getElementById('gains').replaceChildren();
window.can=()=>{const L=[];P.actions((x,z,r,label,run)=>{const d=Math.hypot(R.pos.x-x,R.pos.z-z);if(d<r)L.push({label,run})},R.pos);return L};window.press=w=>{const a=can().find(a=>a.label===w);a?.run();return !!a};
window.bury=()=>{const [x,,z]=G.wide(200,86);const m=P.addTreasure(x,z??G.wide(200,86)[1],false,true);R.pos.set(m.x+.95,G.land.height(m.x+.95,m.z),m.z);R.yaw=-Math.PI/2;return m};
window.card=()=>{const e=document.querySelector('#loot:not(.off)');return e&&{t:e.querySelector('.t')?.textContent||'',it:[...e.querySelectorAll('.lk')].map(q=>({n:q.querySelector('b').textContent,ic:!!q.querySelector('svg>*'),fx:[...q.querySelectorAll('.fx i')].map(i=>i.textContent),say:q.querySelector('.say')?.textContent})),sup:[...e.querySelectorAll('.sup>span')].map(q=>q.title||q.textContent)}};
window.sum=()=>Object.entries(S.items).reduce((a,[k,b])=>k==='worm'?a:a+(+b||0),0)}"""
def begin(g): tour(g); g.evaluate("()=>document.getElementById('start')?.remove()"); g.evaluate(BOOT); g.evaluate("()=>P.crew.load().then(()=>1)"); g.wait_for_function("()=>P.crew.ready",timeout=20000)
def chest(g):
    begin(g); ev=g.evaluate
    a=ev("""()=>{window.m=bury();S.items.shovel=1;const n=sum(),p=press('Dig up treasure');for(let i=0;i<90;i++)G.step(1/30);const u=m.chestM.userData;return {p,dug:m.dug,full:m.full,lid:u.lid.rotation.x,gold:u.goldMound.visible,seen:m.chestM.visible,got:sum()-n,card:card(),can:can().map(a=>a.label)}}""")
    ok('digging leaves a shut chest, and gives nothing',a['p'] and a['dug'] and a['full'] and a['lid']==0 and not a['gold'] and a['seen'] and a['got']==0 and not a['card'],a); ok('which can be opened',a['can']==['Open pirate chest'],a['can'])
    b=ev("""()=>{const n=sum(),L=[],u=m.chestM.userData;S.busy=0;press('Open pirate chest');const again=can().length;let at=-1,shine=0;for(let i=0;i<120;i++){G.step(1/30);L.push(+u.lid.rotation.x.toFixed(2));shine+=u.goldMound.visible;if(at<0&&sum()>n)at=+((i+1)/30).toFixed(2)}window.won=sum()-n;return {L,at,shine,again,open:L.at(-1),gold:u.goldMound.visible,got:won,card:card(),slips:document.getElementById('gains').textContent.replace(/\\+1 Worms?/,''),full:m.full,can:can().map(a=>a.label),said:say.splice(0)}}""")
    L=b['L']; ok('the lid rises bit by bit',len({x for x in L if -1.8<x<-.05})>8 and all(y<=x+1e-6 for x,y in zip(L,L[1:])) and b['open']<-1.8,L[:30]); ok('gold first, then it is hers',b['shine']>10 and .9<b['at']<3 and b['got']>20,(b['shine'],b['at'],b['got'])); ok('open and empty afterwards',not b['gold'] and not b['full'] and b['can']==[] and b['again']==0,b['can'])
    c=b['card']; ok('one card instead of slips and a list',c and 1<=len(c['it'])<=4 and len(c['sup'])>=4 and not b['slips'] and not any('bolts' in s for s in b['said']),(c,b['slips'],b['said'])); ok('each with picture, name, and what it does',all(q['n'] and q['ic'] and (q['fx'] or q['say']) for q in c['it']),c['it'])
    d=ev("()=>{const n=sum();P.lootTreasure(m);P.unearthTreasure(m);for(let i=0;i<60;i++)G.step(1/30);return sum()-n}"); ok('only once',d==0,d); g.wait_for_timeout(5700); ok('and the card goes away by itself',ev("()=>!document.getElementById('loot')"))
    e=ev("""()=>{P.nextDay=0;P.spawnNow();P.crew.now();const r=P.raid;r.phase='camp';r.s=1;for(const p of r.crew){p.state='ko';p.onBoat=false;p.fallT=1;p.looted=true}r.chest.visible=true;const C=r.chest.position,[x,z]=G.wide(200,86);C.set(x,G.land.height(x,z),z);r.mound=null;r.digX=x;r.digZ=z;R.pos.set(x+1,0,z);P.step=()=>{};const n=sum(),u=r.chest.userData,had=can().some(a=>a.label==='Open pirate chest');S.busy=0;press('Open pirate chest');let mid=0;for(let i=0;i<120;i++){G.step(1/30);if(u.lid.rotation.x<-.1&&u.lid.rotation.x>-1.7)mid++}const o={had,mid,got:sum()-n,looted:r.chestLooted,lid:u.lid.rotation.x,gold:u.goldMound.visible,can:can().some(a=>a.label==='Open pirate chest')};r.par&&(r.par.open=1);for(let i=0;i<30;i++)G.step(1/30);o.later=u.goldMound.visible;delete P.step;P.despawnRaid(false);return o}""")
    ok('their own chest just the same, and it stays empty',e['had'] and e['mid']>5 and e['got']>20 and e['looted'] and e['lid']<-1.8 and not e['gold'] and not e['later'] and not e['can'],e)
def save(g):
    begin(g); ev=g.evaluate
    a=ev("""()=>{const m=bury();P.unearthTreasure(m);const d=JSON.parse(JSON.stringify(P.data()));P.load(d);const q=P.treasures[0],u=q.chestM.userData,o={f:d.treasures[0].full,dug:q.dug,full:q.full,lid:u.lid.rotation.x,seen:q.chestM.visible,sticks:q.sticksM.visible,mark:P.mapMarks().length};const n=sum();S.busy=0;press('Open pirate chest');for(let i=0;i<120;i++)G.step(1/30);o.got=sum()-n;const e=JSON.parse(JSON.stringify(P.data()));o.f2=e.treasures[0].full;P.load(e);const w=P.treasures[0].chestM.userData;o.after=[P.treasures[0].full,w.lid.rotation.x,w.goldMound.visible,can().length,P.mapMarks().length];return o}""")
    ok('a shut one is kept over a reload, marked, and opens later',a['f']==1 and a['dug'] and a['full'] and a['lid']==0 and a['seen'] and not a['sticks'] and a['mark']==1 and a['got']>20,a); ok('and an emptied one stays empty',a.get('f2') is None and not a['after'][0] and a['after'][1]<-1.8 and not a['after'][2] and a['after'][3:]==[0,0],a['after'])
    b=ev("()=>{const [x,z]=G.wide(200,86);P.load({nextDay:99,treasures:[{x,z,yaw:0,dug:1,seen:1},{x:x+20,z,yaw:0,dug:0,seen:1}]});R.pos.set(x+1,0,z);const n=sum();P.lootTreasure(P.treasures[0]);const u=P.treasures[0].chestM.userData;return [P.treasures[0].full,can().length,sum()-n,u.goldMound.visible,u.lid.rotation.x<-1.8,P.treasures[1].dug]}"); ok('in an old save what was dug up has been looted',b==[False,0,0,False,True,False],b)
def card(g):
    begin(g); ev=g.evaluate
    a=ev("()=>{K.show([{id:'cutlass',n:1},{id:'royalcrown',n:1},{id:'hf_crimson',n:1},{id:'hbard_iron',n:1},{id:'sd_knight',n:1},{id:'bolts',n:8}],{title:'Pirate treasure',gold:12});return card()}"); N=[q['n'] for q in a['it']]
    ok('gear, clothes and horse things say what they do',a['t']=='Pirate treasure' and all(q['fx'] and all(f[0] in '▲▼' for f in q['fx']) for q in a['it']),a['it']); ok('at most four big rows, the rest in one line, nothing missing',len(N)<=4 and len(N)+len(a['sup'])==7 and '12 Gold coins' in a['sup'] and '8 Crossbow bolts' in a['sup'],(N,a['sup']))
    b=ev("()=>{K.show([{id:'gold',n:3},{id:'machete',n:1}]);return card()}"); ok('a second find joins the first',b['it'][0]['n']=='Machete' and '15 Gold coins' in b['sup'],b)
    g.locator('#loot').tap(); g.wait_for_timeout(450); ok('a tap puts it away',ev("()=>!document.getElementById('loot')"))
    c=ev("()=>{const n=S.items.wood||0;S.add('wood',2);const slip=document.getElementById('gains').textContent;document.getElementById('gains').replaceChildren();let thrown=0;try{K.take(()=>{throw 1})}catch{thrown=1}S.add('stone',1);return [slip,card(),thrown,document.getElementById('gains').children.length]}"); ok('gathering keeps its slips, and a mistake does not swallow the next one',c==['+2 Wood',None,1,1],c)
    ok('said aloud, politely',ev("()=>document.getElementById('lootBox').getAttribute('aria-live')")=='polite')
    for w,h in ((390,664),(725,331)):
        g.set_viewport_size({'width':w,'height':h}); g.wait_for_timeout(300)
        q=ev("""()=>{K.hide();document.getElementById('lootBox').replaceChildren();K.show(['royalcrown','eveninggown','rubyneck','jewelbelt','hf_crimson','hbard_iron'].map(id=>({id,n:1})).concat([['bolts',8],['bandage',2],['cloth',2],['gold',31]].map(([id,n])=>({id,n}))),{title:'Pirate treasure'});document.getElementById('loot').style.animation='none';const b=document.getElementById('loot').getBoundingClientRect(),hit=[];for(const s of ['bBag','bEye','bMenu','bBug','bDiary','goal','compass','bAct','bWhistle','bars']){const e=document.getElementById(s),r=e?.getBoundingClientRect();if(r?.width&&getComputedStyle(e).visibility!=='hidden'&&r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)hit.push(s)}return [hit,Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom),card().it.length]}""")
        ok(f'covers no button at {w}x{h}',not q[0] and q[3]<=w and q[4]<h*.8,q)
def finds(g):
    begin(g); ev=g.evaluate; ev("()=>{window.only=f=>{K.hide();document.getElementById('lootBox').replaceChildren();document.getElementById('gains').replaceChildren();f();return new Promise(r=>setTimeout(()=>{const c=card();r(c&&{...c,slips:document.getElementById('gains').children.length})},750))}}")
    L={'pirate':"()=>{P.spawnNow();P.crew.now();const p=P.raid.crew[0];p.state='dead';p.droppedWep=false;delete S.items[p.lootWeapon];P.loot(p);P.despawnRaid(false)}",'blade':"()=>{const [x,z]=G.wide(200,86);R.pos.set(x,0,z);delete S.items.kukri;P.dropWeapon({lootWeapon:'kukri',kind:'machete',pos:R.pos.clone()});for(let i=0;i<20;i++)P.updateDrops(.03,R.pos);press('Pick up Jungle kukri')}",
      'tide chest':"()=>{const q=S.tide.add(1,0,6);S.tide.openIt(Object.assign(q,{x:0,z:0}))}",'tide barrel':"()=>{const q=S.tide.add(1.2,0,4);S.tide.gain(q,1)}",'stores':"()=>{delete S.done.got_stores;S.cast.get('stores')}",'bow':"()=>{delete S.done.got_bow;S.cast.get('bow')}",
      'sword':"()=>{S.rpgFinds.got.longsword=0;S.rpgFinds.takeLongsword()}",'armour':"()=>{S.rpgFinds.got.knight=0;S.rpgFinds.takeKnightArmour()}",'saddle':"()=>{S.rpgFinds.got.saddle=0;S.rpgFinds.takeSaddle()}",'shield':"()=>{S.rpgFinds.got.shield=0;S.rpgFinds.takeShield()}",'corsair':"()=>{S.rpgFinds.got.corsair=0;S.rpgFinds.openCorsair();for(let i=0;i<20;i++)G.step(1/30)}",
      'hermit':"()=>{S.islet.chestOpen=false;S.islet.openChest()}",'trident':"()=>{S.islet.gotTrident=false;S.islet.takeTrident()}",'den':"()=>{S.islet.got.den=0;S.islet.openDen()}"}
    for k,f in L.items():
        q=ev(f"()=>only({f})"); ok(k,bool(q) and q['slips']==0 and len(q['it'])+len(q['sup'])>0 and all(i['ic'] and i['n'] and 'undefined' not in i['n'] for i in q['it']),q)
def look(g):
    begin(g); ev=g.evaluate; ev("()=>{const m=window.m=bury();P.unearthTreasure(m);R.pos.set(m.x+1.05,G.land.height(m.x+1.05,m.z),m.z);G.camSet&&G.camSet(-Math.PI/2);window.N=n=>{for(let i=0;i<n;i++)G.step(1/60)};N(60);S.hush?.()}"); x,y,z=ev("()=>[m.x,m.y,m.z]")
    cam=lambda n: close(g,n,[x+.1,y+.45,z],[x+.9,y+1.35,z+2.9],40)
    cam('loot_shut'); ev("()=>{S.busy=0;press('Open pirate chest')}")
    for i,f in enumerate((20,40,24,22,22,22,16,50)): ev("n=>N(n)",f); cam(f'loot_open{i}')
    close(g,'loot_empty',[x,y+.25,z],[x+.2,y+1.5,z+1.1],44)
    for dark in (0,1):
        ev("d=>{d?document.documentElement.dataset.theme='dark':delete document.documentElement.dataset.theme}",dark)
        for tag,w,h in (('tall',390,664),('wide',725,331)):
            g.set_viewport_size({'width':w,'height':h}); g.wait_for_timeout(300)
            for n,L in (('1',[['rapier',1]]),('3',[['royalcrown',1],['hf_crimson',1],['cloth',2]]),('many',[['royalcrown',1],['eveninggown',1],['hf_crimson',1],['hbard_iron',1],['sd_royalred',1],['bolts',8],['bandage',2],['cloth',2],['gold',31]])):
                ev("L=>{K.hide();document.getElementById('lootBox').replaceChildren();K.show(L.map(([id,n])=>({id,n})),{title:L.length>1?'Pirate treasure':''});S.c.think('Somebody will miss this.',3000);N(20)}",L); g.wait_for_timeout(450); shot(g,f'loot_{tag}_{n}{"_dark" if dark else ""}')
def fn(g):
    for k in WHAT: globals()[k](g)
    done()
run(fn,scale=2 if 'look' in WHAT else 1)
