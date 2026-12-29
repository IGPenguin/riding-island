# somebody who plays: walks round things, presses the button, reads what the game says. Clocks inside the page run on game time, so an hour takes some minutes.
#   from player import *; run(fn, 725, 331): start(g); walk(g, x, z); press(g, 'Chop'); craft(g, 'Campfire'); LOG has every text with the minute it came
from play import *
import math,json,re
BOOT="""()=>{window.G=__game;window.S=G.surv;window.R=G.rider;window.C=S.cast;window.LOG=[];window.CK=0;
  let vt=performance.now(),n=1e6;const q=[];performance.now=()=>vt;window.setTimeout=(f,ms=0,...a)=>{q.push({id:++n,at:vt+(+ms||0),f,a});return n};window.clearTimeout=window.clearInterval=id=>{const i=q.findIndex(e=>e.id===id);if(i>=0)q.splice(i,1)};window.setInterval=(f,ms,...a)=>{q.push({id:++n,at:vt+ms,f,a,ev:Math.max(4,ms)});return n};
  window.tick=ms=>{vt+=ms;for(let k=0;k<60;k++){const e=q.filter(e=>e.at<=vt).sort((a,b)=>a.at-b.at)[0];if(!e)break;if(e.ev)e.at=vt+e.ev;else q.splice(q.indexOf(e),1);try{typeof e.f==='function'&&e.f(...e.a)}catch(x){console.error('timer',x)}}};
  const say=(k,t)=>LOG.push([+(CK/60).toFixed(2),k,String(t??'(nothing)').replace(/\\s+/g,' ').trim(),+G.weather.tod.toFixed(3),S.diary?.page.n]);
  const t0=S.c.toast,th=S.c.think,nt=S.c.note,cd=S.card.bind(S),sl=S.slip.bind(S);S.c.toast=(m,ms)=>{say('says',m);return t0(m,ms)};S.c.think=(m,ms)=>{say('thinks',m);return th(m,ms)};S.c.note=(m,...a)=>{say('NOTE',m);return nt(m,...a)};S.card=(a,t,x,...r)=>{say('CARD',t+' / '+S.brief(x));return cd(a,t,x,...r)};S.slip=(a,t,h)=>{say('DEED',t+' / '+(h||''));return sl(a,t,h)};
  let goal='',lab='',labT=0;window.LAB=[];window.go=k=>{for(let i=0;i<k;i++){G.step(1/30);CK+=1/30;tick(1000/30)}const e=document.getElementById('goal'),g=e.classList.contains('dimmed')?'':e.innerText.replace(/\\s+/g,' ');if(g&&g!==goal){goal=g;say('GOAL',g)}};
  /* what the big button offers, every quarter of a second: things that come and go by themselves show up as short lines */
  window.watch=()=>{const a=document.getElementById('prompt'),l=a&&!a.hidden?a.innerText.trim():'';if(l!==lab){if(lab&&CK-labT<1.2)LAB.push([+(CK/60).toFixed(2),lab,+(CK-labT).toFixed(2)]);lab=l;labT=CK}};
  G.input.mode='touch';document.body.dataset.in='touch'}"""
def ev(g,js,a=None): return g.evaluate(js,a) if a is not None else g.evaluate(js)
def wait(g,s):
    while s>0: n=min(s,2); ev(g,"n=>{for(let i=0;i<n;i+=6){go(6);watch()}}",round(n*30)); s-=n
def start(g):
    ev(g,"()=>{document.getElementById('go').click()}") if False else None
    ev(g,BOOT); g.click('#go'); wait(g,12)
ME="const M=G.mode==='ride'?S.c.horse():R;const p=M.pos;"
def stone(g):
    """nobody rides on when the horse limps. The hand work itself is tested in horsecare.py"""
    if ev(g,"()=>{const h=G.friend();if(G.mode!=='ride'||!h?.lame||!h.bo?.st)return false;h.bo.st=0;h.lame=0;return true}"): print('  a stone in the hoof: down, out with it, on we go'); wait(g,12)
def walk(g,x,z,near=1.0,m=1.0,limit=200,sprint=False):
    """the stick, held towards a place; when something is in the way, round it"""
    t=0; side=1; best=1e9; bad=0; n=0
    while t<limit:
        n+=1; n%20 or stone(g)
        d=ev(g,"([x,z,m,o,sp])=>{"+ME+"const d=Math.hypot(x-p.x,z-p.z);const a=Math.atan2(x-p.x,z-p.z)+o;G.camSet(a);G.input.toggleGallop=sp;G.input.stick={id:1,x:0,y:0,dx:0,dy:-m};for(let i=0;i<(d>9?15:4);i++){go(1);if(Math.hypot(x-p.x,z-p.z)<.9)break}watch();return Math.hypot(x-p.x,z-p.z)}",[x,z,m if best>4 else min(m,.55),side*1.1 if bad>2 else 0,sprint])
        t+=.5 if d>9 else .13
        if d<near: break
        if d<best-.12: best=d; bad=max(0,bad-1)
        else:
            bad+=1
            if bad>9: side=-side; bad=3; best=d+1.5
    ev(g,"()=>{G.input.stick=null;G.input.toggleGallop=false;go(8);watch()}"); return t<limit
def approach(g,js,near=20,m=1.0,limit=200,sprint=False):
    """after somebody who moves"""
    t0=ev(g,"()=>CK")
    while ev(g,"()=>CK")-t0<limit:
        h=ev(g,"()=>{const h="+js+",p=(G.mode==='ride'?S.c.horse():R).pos;return [h.pos.x,h.pos.z,h.pos.distanceTo(p)]}")
        if h[2]<near: return True
        far=h[2]>near+25; walk(g,h[0],h[1],near,m if far else .55,3,sprint and far)
    print('   !! never got near',js); return False
def label(g): return ev(g,"()=>{const a=document.getElementById('prompt');return (a&&!a.hidden?a.innerText.trim():'')}")
def offers(g): return ev(g,"()=>S.action()?.label||''")
def press(g,want=None,w=1.4,n=1):
    for i in range(n):
        l=offers(g)
        if l=='Read the page': ev(g,"()=>{G.input.tap.act=1;go(3)}"); wait(g,1.5); ev(g,"()=>{S.panel==='page'&&S.closePanel()}"); wait(g,.5); l=offers(g)
        if want and not re.search(want,l or ''): print('   !! wanted',want,'but the button says',repr(l),ev(g,"()=>JSON.stringify({m:G.mode,at:[Math.round(R.pos.x),Math.round(R.pos.z)],busy:+S.busy.toFixed(1),aim:S.aiming,ranch:S.ranch.mode,ring:!!S.ring.on,held:!!S.hens.held,panel:S.panel,open:S.open,combo:S.c.combo()?.type})")); return False
        ev(g,"()=>{G.input.tap.act=1;go(3)}"); wait(g,w)
    return True
def craft(g,name):
    """opens the bag, taps the recipe"""
    ok=ev(g,"""t=>{S.toggle(true);S.page('Make');const b=[...document.querySelectorAll('.rec')].find(e=>e.querySelector('b').textContent.startsWith(t));const q=b?.querySelector('.do'),w=b?.querySelector('small')?.textContent;q?.click();if(S.open)S.toggle(false);if(S.plan.on){for(let i=0;i<16&&S.plan.spot().why;i++)R.yaw+=.4;S.plan.action().run()}return [!!q,w]}""",name); wait(g,1); ok[0] or print('   !! cannot make',name,ok[1]); return ok[0]
def see(g,name,ui=True): ev(g,"()=>{G.render()}"); shot(g,name,ui)
def said(g,frm=0):
    L=ev(g,"n=>LOG.slice(n)",frm)
    for a in L: print(f'{a[0]:7.2f}  {a[3]:.2f} {a[1]:7s}{a[2]}')
    return frm+len(L)
def ride_out(g):
    """stay on while it bucks, then whatever name it is given"""
    for _ in range(400):
        q=ev(g,"()=>{const c=S.c.combo();if(!c||c.type!=='break')return null;G.input.stick={id:1,x:0,y:0,dx:c.bal>.04?-1:c.bal<-.04?1:0,dy:0};go(3);return c.bal}")
        if q is None: break
    ev(g,"()=>{G.input.stick=null}"); wait(g,1.5); r=ev(g,"()=>{const n=document.getElementById('naming');if(n.hidden)return '';const t=document.getElementById('nmTitle').textContent+' '+document.getElementById('nmName').value;document.getElementById('nmOk').click();return t}"); wait(g,1); return r
def down(g):
    """out of the saddle, wherever that is"""
    for _ in range(6):
        if ev(g,"()=>G.mode")=='walk': return True
        ev(g,"()=>{G.input.stick=null;if(G.mode==='ride')G.input.tap.mount=1;go(2)}"); wait(g,1.5)
    print('   !! still',ev(g,"()=>G.mode")); return False
def up(g):
    """on her own horse; it comes when she whistles"""
    for i in range(14):
        if ev(g,"()=>G.mode")=='ride': return True
        d=ev(g,"()=>{const h=G.friend();return h?[h.pos.x,h.pos.z,h.pos.distanceTo(R.pos)]:null}")
        if not d: return False
        if d[2]>6 and i%4==0: ev(g,"()=>{G.input.tap.whistle=1;go(2)}"); wait(g,min(12,2+d[2]/5))
        elif d[2]>2.4: walk(g,d[0],d[1],2.2,.8,14)
        else: ev(g,"()=>{G.input.tap.mount=1;go(2)}"); wait(g,3)
    print('   !! not on the horse',d,ev(g,"()=>{const h=G.friend();return [G.mode,h.act?.k,h.speed,!!h.lead,h.age,S.busy,S.panel,offers_=S.action()?.label,document.getElementById('bMount').hidden,LOG.slice(-3)]}")); return False
def lasso(g,js,tries=6):
    """js: the animal. Walks up slowly, throws, holds while it is calm and lets go when it bolts"""
    ev(g,"()=>{S.tool='lasso';S.dirty=true}")
    for k in range(tries):
        for _ in range(30):
            if approach(g,js,10.5,.6,20): break
        ev(g,"()=>{const h="+js+",p=(G.mode==='ride'?S.c.horse():R).pos;G.camSet(Math.atan2(h.pos.x-p.x,h.pos.z-p.z));go(6)}"); ev(g,"()=>{G.input.tap.act=1;go(4)}"); wait(g,2.2)
        for _ in range(500):
            c=ev(g,"()=>{const c=S.c.combo();if(!c||c.type==='swing'||c.type==='fly'){go(6);return c?c.type:null}G.input.lasso=!(c.bolt>0);go(4);return c.type}")
            if c is None: break
        ev(g,"()=>{G.input.lasso=false;go(5)}")
        if ev(g,"()=>S.leads.active.length>0||(("+js+").calmed>0)"): return True
    print('   !! no luck with the rope'); return False
def sleep(g):
    """bed, resting first when there is nothing left to do and it is still light"""
    for _ in range(8):
        b=ev(g,"()=>{const p=R.pos,b=S.builds.filter(b=>['tent','bed','shelter'].includes(b.id)).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];return b?[b.x,b.z]:null}")
        if not b: print('   !! no bed'); return False
        down(g); walk(g,b[0],b[1],1.2,limit=60); l=offers(g)
        if re.search('^Sleep|^Rest',l): press(g,None,2); wait(g,12)
        else: print('   !! at the bed the button says',repr(l)); wait(g,5)
        if l.startswith('Sleep'): return True
    return False
