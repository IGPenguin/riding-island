# photographs and audits every screen at many sizes in one browser. python3 any_screen.py TAG sizes screens   e.g. any_screen.py a 393x671,725x331 hud,bag  | phone all
# it reports: small targets, overlaps, things at the edge, cut or spilling text, and widows (a last line of one short word). Pictures go to OUT
import sys
from play import *
SIZES={'393x671':'c','725x331':'d','390x664':'c','852x393':'l','375x667':'p','390x844':'p','430x932':'p','667x375':'l','844x390':'l','932x430':'l','1180x820':'t'}
PREP="""()=>{window.G=__game;window.S=G.surv;window.$=id=>document.getElementById(id);
 window.items=o=>{for(const k in S.items)delete S.items[k];Object.assign(S.items,o);S.dirty=true};
 window.FULL={lasso:1,axe:1,bow:1,rod:1,torch:1,shovel:1,organ:1,pic:1,arrows:9,wood:7,boards:5,fronds:4,coconut:12,banana:3,meat:1,stone:14,cloth:2,flower:6,carrot:3,corn:2,dung:2,fur:3,hide:2,skin:1,clam:3,crab:1,fish:2,grass:5,crown:1};
 window.closeAll=()=>{if(window.LU&&S.c.mode()==='ride'){G.input.tap.mount=1;for(let i=0;i<90;i++)G.step(1/30)}if(S.panel==='care')S.care.shut();if(S.panel==='call')S.call.shut();if(S.ring.on)S.ring.stop();for(const id of ['signs','brush'])if($(id))$(id).hidden=true;document.body.classList.remove('busy','lunge','grooming');if(S.open)S.toggle(false);if(S.panel&&S.panel!=='end')try{S.closePanel()}catch(e){};for(const id of ['card','end','belt','meter','fish','ride','choice','riddle','page','naming','cook','menu','photo'])if($(id))$(id).hidden=true;$('tilt').hidden=true;$('fade').classList.remove('on','now');if(document.body.classList.contains('shooting'))$('pX').click();if(S.ranch.mode)S.ranch.stop();document.body.classList.remove('racing','building','shooting','over','side-open');$('build').hidden=true;$('buff').hidden=true;S.buff=null;$('gains').replaceChildren();$('think').classList.remove('on');$('toast').classList.remove('on');$('aim').classList.remove('on');S.panel=null;S.busy=0;S.end=S.end0;G.input.frozen=false;G.input.photo=false;if($('photo')&&document.body.classList.contains('shooting'))$('pX').click()};
 }"""
DIARY="""()=>{const D=S.diary;D.ch=3;D.pages=[];for(let i=0;i<5;i++)D.pages.push({n:i+1,ch:Math.min(3,i),log:{},done:[],text:i<4?'The sea kept the ship and gave me back the axe, this book and a rope. I have a new friend. Luna threw everything at me and then, quite suddenly, stopped.':undefined});D.pages[4].log={chop:3,tame:['Luna'],ride:2600,shell:2,fish:3,dish:['Lagoon curry']};D.pages[4].done=['3:spade'];D.did['3:spade']=1;D.at=4;
 for(const k of ['camp','oasis','meadow','jungle','dune','high','marsh'])S.seen[k]=1;for(const k of ['home','arch','stones','temple'])S.seen['s_'+k]=1;for(let x=-420;x<420;x+=20)for(let z=-420;z<420;z+=20)if(x<160)S.eye.look(x,z,20);
 for(const k of ['home','top','arch'])S.lore.read[k]=1;S.hunt.got={oasis:1};S.hunt.cur='home';S.deeds.got={coco:1,rope:2,glue:2,skip:3,pic:4};S.deeds.n.pet=21;S.cloths[1]=S.cloths[2]=S.cloths[3]=1;
 const F=S.fish;const ids=S.FISHIDS||[];S.dirty=true}"""
# name: (setup js, wait ms, needs 3d render)
SC={
 'title':("()=>{document.body.classList.remove('play')}",700,1),
 'titlec':("()=>{document.body.classList.remove('play');$('go').textContent='Continue'}",700,0),
 'coach':("()=>{$('coach').hidden=false;$('coach').className='';document.body.classList.add('nobook','nocompass')}",700,1),
 'hud':("()=>{}",700,1),
 'bag':("()=>{items(FULL);S.tabNow='Bag';S.pickd='banana';S.meals=[{name:'Lagoon curry',food:.8,eff:'cosy',dur:120}];S.toggle(true)}",500,0),
 'bagfew':("()=>{items({axe:1,banana:2});S.meals=[];S.tabNow='Bag';S.pickd='axe';S.toggle(true)}",500,0),
 'bagempty':("()=>{items({});S.meals=[];S.tabNow='Bag';S.toggle(true)}",500,0),
 'baglasso':("()=>{items(FULL);S.tabNow='Bag';S.pickd='flower';S.toggle(true)}",500,0),
 'make':("()=>{items(FULL);S.toggle(true);S.page('Make')}",500,0),
 'make2':("()=>{items({wood:1});S.toggle(true);S.page('Make');}",500,0),
 **{'d'+k:("()=>{S.toggleDiary();S.diary.tab('%s')}"%k,2600 if k=='Map' else 500,0) for k in ['Do','Day','Map','Herd','Finds','Deeds']},
 'dHerdo':("()=>{S.toggleDiary();S.ranch.openH=LU.id;S.diary.tab('Herd')}",500,0),
 'dFinds2':("()=>{S.toggleDiary();S.diary.tab('Finds');$('dgFinds').scrollTop=700}",500,0),
 'dDayw':("()=>{S.toggleDiary();S.diary.open(1);S.diary.tab('Day')}",500,0),
 'ida':("()=>{S.lore.open('top',true)}",800,0),
 'pic':("()=>{S.hunt.open('home')}",1200,0),
 'cook':("()=>{items(FULL);S.cook.open(S.builds[0]||{});S.cook.sel=['banana','flower','meat'];S.cook.render()}",500,0),
 'cook0':("()=>{items({banana:1});S.cook.open(S.builds[0]||{})}",500,0),
 'dish':("()=>{S.cook.open({});S.cook.dish={name:'Perfect banana coconut pudding',food:.9,eff:'swift',dur:190,star:1};S.cook.render()}",500,0),
 'riddle':("()=>{for(const q of S.RELIDS||[])S.done['rel_'+q]=1;S.boons.puz.li=0;$('riddle').hidden=false;S.panel='riddle';S.boons.puz.ask()}",500,0),
 'naming':("()=>{S.nameHorse(LU,'She trusts me now',()=>{})}",500,0),
 'card':("()=>{S.card(S.hunt.H?.d||'<svg viewBox=\"0 0 24 24\" width=70><path d=\"M4 4h16v16H4z\"/></svg>','A captain’s spyglass','Brass, a little dented, and still sharp. I can see the whole west coast from up here. The far places show on the compass now.','Eva’s treasure, 2 of 6',9000)}",800,0),
 'ach':("()=>{S.card(DEED(),'Chef of the whole island','Eight different dishes. Not one complaint.','Achievement 12 of 43',9000,true)}",800,0),
 'gains':("()=>{S.gain('wood',4);S.gain('banana',3);S.gain('fronds',8);S.gain('stone',2);S.buff={e:'steady',t:131};S.ui()}",600,0),
 'think':("()=>{G.think?0:0;THINK('It trusts me a little. Shall I climb on? Or lead it home first?')}",500,0),
 'thinks':("()=>{THINK('Delicious.')}",500,0),
 'menu':("()=>{S.menu()}",500,0),
 'menu2':("()=>{S.menu();document.querySelectorAll('#menu details').forEach(d=>d.open=true);document.querySelector('#menu .sheet').scrollTop=9999}",500,0),
 'code':("()=>{S.menu();$('gCode').click()}",500,0),
 'photo':("()=>{$('oPhoto').click()}",500,1),
 'end':("()=>{ENDING()}",2000,0),
 'choice':("()=>{S.story.ask()}",500,0),
 'fade':("()=>{S.diary.card();$('fade').classList.add('on','now')}",500,0),
 'build':("()=>{items({boards:14,axe:1,wood:3});G.rider.mode;S.ranch.start('pen')}",600,1),
 'buildw':("()=>{items({boards:14,axe:1,wood:3});S.ranch.undo=[{l:[]}];S.ranch.start('walk')}",600,0),
 'belt':("()=>{items(FULL);BELT()}",500,0),
 'meter':("()=>{$('meter').hidden=false;$('mLabel').textContent='Give it rope!';$('mBar').style.width='45%';$('mRisk').style.width='70%';$('mHint').textContent='Pull when it is calm, let go when it bolts';$('think').classList.remove('on')}",500,0),
 'tame':("()=>{$('meter').hidden=false;$('mLabel').textContent='Stay on!';$('mBar').style.width='45%';$('mRisk').style.width='30%';$('mHint').textContent='Balance with the left stick: lean right';$('tilt').hidden=false;$('tilt').firstElementChild.style.left='70%'}",500,0),
 'aim':("()=>{$('aim').classList.add('on');$('aim').style.setProperty('--d',.5)}",500,0),
 'fishp':("()=>{BUSY();const f=$('fish');f.hidden=false;f.dataset.k='power';$('fMsg').textContent='Hold, then let go';$('fPow').style.width='60%'}",400,0),
 'fishb':("()=>{BUSY();const f=$('fish');f.hidden=false;f.dataset.k='bite';$('fMsg').textContent='Strike!'}",400,0),
 'fishf':("()=>{BUSY();const f=$('fish');f.hidden=false;f.dataset.k='fight';f.classList.add('good');$('fMsg').textContent='Hold to pull it into the green';$('fZone').style.left='30%';$('fZone').style.width='25%';$('fMark').style.left='44%';$('fProg').style.width='40%'}",400,0),
 'race':("()=>{document.body.classList.add('racing');const e=$('ride');e.hidden=false;e.children[0].textContent='1:23.4';e.children[1].textContent='3 of 9';e.children[2].hidden=false;e.children[2].textContent='+2.4';e.children[2].className='down';e.children[3].textContent='Eva 1:58.0'}",500,0),
 'toast':("()=>{const e=$('toast');e.firstElementChild.textContent='I need to face a fence to put a gate in it, and there is none here.';e.classList.add('on')}",500,0),
}
T_="const e=$('toast');e.firstElementChild.textContent='I would need two boards more for that. One palm makes eight.';e.classList.add('on')"
SC['tdiary']=("()=>{S.toggleDiary();S.diary.tab('Do');%s}"%T_,500,0);SC['tbag']=("()=>{items(FULL);S.toggle(true);%s}"%T_,500,0)
NEAR="const R=G.rider,H=LU;H.pos.set(R.pos.x+Math.sin(G.camSet.y??R.yaw)*1.4,0,R.pos.z+Math.cos(R.yaw)*1.4);H.pos.y=0;H.speed=0;H.graze=0;H.act=null;"
for _k in ['Care','Hair','Wear','Tricks','Diary','About']: SC['c'+_k]=("()=>{items(FULL);%sS.care.tab_='%s';S.care.open(LU)}"%(NEAR,_k),500,0)
SC['near']=("()=>{items(FULL);%s}"%NEAR,500,1); SC['camp']=("()=>{items(FULL);CAMP(1)}",500,1); SC['ride0']=("()=>{items(FULL);RIDE(0)}",500,1); SC['ride1']=("()=>{RIDE(1)}",500,1)
SC['call']=("()=>{const R=G.rider;LU.pos.set(R.pos.x+6,0,R.pos.z+6);LU.act=null;LU.tl={yes:3,no:3,hand:3,spin:3,bow:3};S.call.open()}",500,0)
SC['how']=("()=>{S.menu();$('gHow').click()}",500,0); SC['sky']=("()=>{S.menu();$('gSky').click()}",500,0); 
SC['menu']=("()=>{S.menu()}",500,0); SC.pop('menu2')
SC['lunge']=("()=>{const e=$('signs');e.hidden=false;e.firstChild.hidden=false;e.lastChild.textContent='One ear on me. It is listening.';document.body.classList.add('lunge')}",500,0)
SC['brush']=("()=>{const e=$('brush');e.hidden=false;e.firstElementChild.textContent='Where does it itch?';e.querySelector('i').style.width='40%';document.body.classList.add('grooming')}",400,0)
SC['letter']=("()=>{S.lore.letter('From my mother','We had your letter on a Tuesday, and I read it standing up. Your father has read it to the dog. We are well. Are you eating?','Letter one of four')}",600,0)
MAINLY=['hud','near','camp','coach','toast','gains','ride1','bag','baglasso','make','make2','dDo','dDay','dMap','dHerdo','dFinds','dDeeds','cCare','cHair','cWear','cTricks','cDiary','cAbout','cook','dish','naming','riddle','choice','ida','menu','how','sky','code','call','belt','build','photo','end','race','fishf','meter','lunge','brush']
AUDIT=r"""()=>{const out=[],W=innerWidth,H=innerHeight,cs=getComputedStyle(document.documentElement),px=k=>{const e=document.createElement('i');e.style.cssText='position:fixed;width:var('+k+')';document.body.append(e);const w=e.getBoundingClientRect().width;e.remove();return w},I={t:px('--t'),r:px('--r'),b:px('--b'),l:px('--l')};
 const vis=e=>{if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')return false;for(let p=e;p;p=p.parentElement){const s=getComputedStyle(p);if(s.visibility==='hidden'||s.display==='none'||+s.opacity<.05)return false}return true};
 const nm=e=>e.id?'#'+e.id:(e.parentElement?.closest('[id]')?'#'+e.parentElement.closest('[id]').id+' ':'')+e.tagName.toLowerCase()+(e.className&&e.className.baseVal===undefined?'.'+e.className:'')+(e.textContent?'"'+e.textContent.trim().slice(0,18)+'"':'');
 const clip=(e,r)=>{let q={l:r.left,t:r.top,r:r.right,b:r.bottom};for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll|hidden/.test(s.overflowY+s.overflowX)&&p!==document.body&&p!==document.documentElement){const R=p.getBoundingClientRect();q.l=Math.max(q.l,R.left);q.t=Math.max(q.t,R.top);q.r=Math.min(q.r,R.right);q.b=Math.min(q.b,R.bottom)}}return q};
 const top=[...document.querySelectorAll('.modal:not([hidden]),#end:not([hidden]),#fade.on,#photo:not([hidden])')],scope=top.length?top.at(-1):document.body;
 const btn=[];for(const e of scope.querySelectorAll('button,summary,input,a')){if(!vis(e)||e.disabled&&0)continue;const r=e.getBoundingClientRect(),q=clip(e,r);if(q.r-q.l<4||q.b-q.t<4)continue;let w=r.width,h=r.height;const a=getComputedStyle(e,'::before');if(a.content!=='none'&&a.position==='absolute'&&a.pointerEvents!=='none'&&parseFloat(a.top)<0){w-=parseFloat(a.left)+parseFloat(a.right);h-=parseFloat(a.top)+parseFloat(a.bottom)}
  if((w<43.5||h<43.5)&&e.tagName!=='A')out.push('small '+nm(e)+' '+Math.round(w)+'x'+Math.round(h));btn.push([e,r,q]);
  if(r.left<I.l-1||r.right>W-I.r+1||r.top<I.t-1||(r.bottom>H-Math.min(I.b,99)+1&&!e.closest('.side,.modal')))out.push('edge '+nm(e)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))}
 for(let i=0;i<btn.length;i++)for(let j=i+1;j<btn.length;j++){const [a,,p]=btn[i],[b,,q]=btn[j];if(a.contains(b)||b.contains(a))continue;const x=Math.min(p.r,q.r)-Math.max(p.l,q.l),y=Math.min(p.b,q.b)-Math.max(p.t,q.t);const round=getComputedStyle(a).borderRadius.startsWith('50%')&&getComputedStyle(b).borderRadius.startsWith('50%');if(x>1&&y>1&&!(round&&Math.hypot((p.l+p.r-q.l-q.r)/2,(p.t+p.b-q.t-q.b)/2)>(p.r-p.l+q.r-q.l)/2-1)){const za=a.closest('.side,.modal'),zb=b.closest('.side,.modal');if(za===zb&&!(a.id==='goal'&&b.id==='bDiary'))out.push('over '+nm(a)+' / '+nm(b)+' '+Math.round(x)+'x'+Math.round(y))}}
 const tw=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);let n;const seen=new Set();while(n=tw.nextNode()){if(!n.data.trim())continue;const e=n.parentElement;if(/SCRIPT|STYLE/.test(e.tagName)||!vis(e))continue;const s=getComputedStyle(e),f=parseFloat(s.fontSize);if(f<11){const k='tiny '+nm(e).slice(0,40)+' '+f;if(!seen.has(k)){seen.add(k);out.push(k)}}
  const R=document.createRange();R.selectNodeContents(n);for(const r of R.getClientRects()){let bx=e;while(bx&&getComputedStyle(bx).display==='inline')bx=bx.parentElement;const c=clip(e,r);let P=e.closest('button,.gain,#toast,#card,.sheet,.leaf,#goal,#prompt,#meter,#ride,.it,.rec,.side')||bx,B=P.getBoundingClientRect();if(r.right>B.right+1.5||r.left<B.left-1.5||(P.tagName==='BUTTON'&&(r.top<B.top-2||r.bottom>B.bottom+3))){const k='spill '+nm(e)+' in '+nm(P)+' '+Math.round(r.right-B.right)+','+Math.round(r.bottom-B.bottom);if(!seen.has(k)){seen.add(k);out.push(k)}}
   if(r.width&&(r.left<-1||r.right>W+1)){const k='off '+nm(e);if(!seen.has(k)){seen.add(k);out.push(k)}}}
  if(e.scrollWidth>e.clientWidth+1&&s.overflow==='hidden'){const k='cut '+nm(e);if(!seen.has(k)){seen.add(k);out.push(k)}} if(s.webkitLineClamp!=='none'&&e.scrollHeight>e.clientHeight+2){const k='clamp '+nm(e);if(!seen.has(k)){seen.add(k);out.push(k)}}}
 const blk=new Set();const tv=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);while(n=tv.nextNode()){if(!n.data.trim())continue;let e=n.parentElement;while(e&&getComputedStyle(e).display==='inline')e=e.parentElement;if(e&&vis(e)&&!/SCRIPT|STYLE|TEXTAREA/.test(e.tagName))blk.add(e)}
 for(const e of blk){const L=[];for(const q of e.childNodes){if(q.nodeType===1&&getComputedStyle(q).display!=='inline')continue;const R=document.createRange();R.selectNodeContents(q);for(const r of R.getClientRects()){if(r.width<1)continue;const l=L.find(l=>Math.abs(l.b-r.bottom)<r.height*.5);if(l){l.l=Math.min(l.l,r.left);l.r=Math.max(l.r,r.right)}else L.push({l:r.left,r:r.right,b:r.bottom})}}
  if(L.length<2)continue;L.sort((a,b)=>a.b-b.b);const w=Math.max(...L.map(l=>l.r-l.l)),z=L.at(-1),k=(z.r-z.l)/w,t=e.innerText?.trim().replace(/\s+/g,' ')||'';if(e.closest('button')&&!e.closest('.bk,.ida,#dBook,#bAct,#goal'))out.push(`wrap ${L.length} ${nm(e)} "${t}"`);else if(k<(L.length>2?.24:.4))out.push(`widow ${L.length} ${nm(e)} "${t.length>90?t.slice(0,30)+' … '+t.slice(-40):t}"`)}
 return [...new Set(out)]}"""
def inset(g,k):
    i={'c':(0,0,0,0),'d':(0,0,8,0),'p':(47,0,34,0),'l':(0,47,21,47),'t':(24,0,20,0)}[k]
    g.evaluate("""([t,r,b,l])=>{let e=document.getElementById('sim');if(!e){e=document.createElement('style');e.id='sim';document.head.append(e)}e.textContent=`:root{--t:${t}px;--r:${r}px;--b:${b}px;--l:${l}px}`}""",list(i))
def frame(g,k):
    # the notch and the home bar, drawn over the picture so that anything under them shows
    g.evaluate("""k=>{document.getElementById('nf')?.remove();const d=document.createElement('div');d.id='nf';d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:99';const b=s=>{const e=document.createElement('i');e.style.cssText='position:absolute;background:#000;'+s;d.append(e)};if(k==='p'){b('top:0;left:calc(50% - 62px);width:124px;height:32px;border-radius:0 0 18px 18px');b('bottom:8px;left:calc(50% - 67px);width:134px;height:5px;border-radius:3px')}if(k==='l'){b('left:0;top:calc(50% - 62px);height:124px;width:32px;border-radius:0 18px 18px 0');b('bottom:7px;left:calc(50% - 100px);width:200px;height:5px;border-radius:3px')}document.body.append(d)}""",k)
def main(tag,sizes,names,scale=1):
    def go(g):
        tour(g,TOD,KIND); ride(g); g.evaluate(PREP); g.evaluate(DIARY)
        g.evaluate("""async()=>{const t=await import('/src/temple.js?v='+(document.querySelector('script[type=module]').src.split('v=')[1]||''));S.RELIDS=t.RELICS.map(r=>r.id);const f=await import('/src/fishing.js?v='+(document.querySelector('script[type=module]').src.split('v=')[1]||''));f.FISH.slice(0,5).forEach(q=>S.fish.log[q.id]={n:3,cm:41});f.FINDS.slice(0,3).forEach(q=>S.fish.finds[q.id]=1);const d=await import('/src/deeds.js?v='+(document.querySelector('script[type=module]').src.split('v=')[1]||''));window.DEED=()=>d.stamp(d.DEEDS.find(q=>q.id==='cook'))}""")
        g.evaluate("""()=>{for(const h of G.herd.slice(0,4))if(h!==LU){h.wild=false;h.tame=true;h.name=['Biscuit','Thunderbolt','Marguerite'][h.id%3]}LU.bond=60;LU.sex='f';window.THINK=m=>{G.surv.c.think(m,9000);for(let i=0;i<8;i++)G.step(.016)};window.BUSY=()=>{setTimeout(()=>{$('fish').hidden=false;document.body.classList.add('busy');$('goal').classList.add('dimmed')},60)};window.ENDING=()=>{S.story.card('stay')};window.BELT=()=>{G.input.tap.swap=1;G.step(.016)};window.CAMP=()=>{const R=G.rider;if(!S.builds.some(b=>b.id==='post')){S.place('post',R.pos.x+1,R.pos.z+.6,0);}LU.pos.set(R.pos.x+30,0,R.pos.z)};window.RIDE=on=>{if(G.surv.c.mode()!=='ride'){const R=G.rider;LU.pos.set(R.pos.x+1.2,0,R.pos.z);LU.act=null;G.input.tap.mount=1;for(let i=0;i<110;i++)G.step(1/30)}if(on){G.input.keys.add('KeyW');for(let i=0;i<30;i++)G.step(1/30);G.input.keys.clear()}}}""")
        put(g,205,119,2.2); sim(g,1.5); g.evaluate("()=>G.camSet(LU.yaw+.3)"); sim(g,.7)
        for sz in sizes:
            w,h=map(int,sz.split('x')); k=SIZES[sz]; g.set_viewport_size({'width':w,'height':h}); inset(g,k); frame(g,k); g.wait_for_timeout(420); g.evaluate("()=>{G.step(.016);G.render()}")
            seen=set()
            for nmz in names:
                js,ms,r3=SC[nmz]
                try:
                    if not nmz.startswith('title'): g.evaluate("()=>document.body.classList.add('play')")
                    g.evaluate("()=>{closeAll();document.body.classList.remove('nobook','nocompass');$('coach').hidden=true}"); g.evaluate("()=>{items({lasso:1,axe:1,torch:1,bow:1,arrows:6,banana:2});S.tool='lasso';G.step(.016)}"); g.evaluate(js); g.evaluate("()=>{for(let i=0;i<9;i++)G.step(.016)}"); g.wait_for_timeout(ms)
                    if r3: g.evaluate("()=>{G.step(.016);G.render()}")
                    g.screenshot(path=f'{OUT}/{tag}_{nmz}_{sz}.jpg',type='jpeg',quality=88)
                    a=g.evaluate(AUDIT)
                    a=[x for x in a if not (x in seen or seen.add(x))] if not nmz.startswith('zz') else a
                    if a: print(f'{sz} {nmz}: '+' | '.join(a[:24]),flush=True)
                    if q:=[x for x in a if x.startswith(('off ','cut ','clamp ','over #')) and not any(k in x for k in FINE)]: ok(f'{nmz} at {sz}',0,q)
                except Exception as e: ok(f'{nmz} at {sz}',0,str(e)[:300])
    w,h=map(int,sizes[0].split('x')); run(go,w=w,h=h,scale=float(os.environ.get('SCALE',scale)))
TOD=.42; KIND='sun'
# a panel lies over the first three, and Whistle fades into Mount
FINE='#bMenu / #bTake','#bEye / #bTake','#bEye / #bBuilt','#bWhistle / #bMount'
if __name__=='__main__':
    tag=sys.argv[1]; sizes=list(SIZES) if sys.argv[2]=='all' else ['393x671','725x331'] if sys.argv[2]=='phone' else sys.argv[2].split(','); names=list(SC) if sys.argv[3]=='all' else MAINLY if sys.argv[3]=='main' else sys.argv[3].split(','); main(tag,sizes,names); done()
