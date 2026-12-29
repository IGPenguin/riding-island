"""What the five hearts open: no jump at two, a small one at three, a high one at four, and the way home by itself at five. And the button that says so."""
from play import *
BAD=[]
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
def fn(g):
    ev=g.evaluate; tour(g,.40); ev("()=>{window.G=__game;window.S=G.surv;window.R=G.rider;S.think&&(S.think.say=()=>{});G.input.set('touch');S.cats.base=()=>({x:-300,z:200});S.sense.hear=()=>{};window.go=n=>{for(let i=0;i<n;i++)G.step(1/60)}}")
    r=ev("""()=>{const o={},H=S.c.herd().find(h=>h.id===1),still=()=>{G.input.x=G.input.y=0;G.input.gallop=false};H.tame=true;H.wild=false;H.sc={wind:0,jump:0,bend:0,water:0,nerve:0,feet:0};H.sour=H.huff=0;H.tr='';G.input.poll=still;go(60);
      const J=document.getElementById('bJump'),B=document.getElementById('bHead');
      for(const [n,b] of [['two',40],['three',70],['four',115],['five',160]]){H.bond=b;H.act=null;H.speed=0;H.pos.set(-300,G.land.height(-300,-160),-160);if(G.mode!=='ride'){R.pos.set(H.pos.x+1.2,H.pos.y,H.pos.z);R.yaw=-1.57;go(4);for(let q=0;q<3&&G.mode!=='ride';q++){G.input.tap.mount=1;go(150)}}
        G.input.poll=()=>{G.input.x=0;G.input.y=.6;G.input.gallop=false};go(150);S.trust.no=null;H.speed=6;const shy=J.classList.contains('shy');G.input.tap.jump=1;let v=0;const y0=H.pos.y;let top=0;for(let i=0;i<70;i++){G.step(1/60);if(H.air)v=Math.max(v,H.vy)}G.input.poll=still;go(40);o[n]=[G.mode,shy,+(v*v/28).toFixed(2),!B.hidden]}return o}""")
    ok('two hearts: a grey button, and no jump',r['two'][1] and r['two'][2]==0,r['two']); ok('three hearts: a small jump',not r['three'][1] and .3<r['three'][2]<r['four'][2]*.78,[r['three'],r['four']]); ok('five hearts, not four: it knows the way home',r['five'][3] and not r['four'][3] and not r['three'][3],[r['four'],r['five']]); print('problems',BAD)
run(fn,725,331)
