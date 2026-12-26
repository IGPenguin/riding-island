"""The setting Frames 60 / 30 in the real loop: how many pictures a second there are, that only the setting changes it, and that "Cool" of older versions becomes 30: out/frames_*.jpg"""
from play import *
BAD=[]
def ok(what,yes,more=''): print('ok  ' if yes else 'BAD ',what,more); yes or BAD.append(what)
def fn(g):
    ev=g.evaluate; g.goto(URL.replace('?test','')); g.evaluate("()=>localStorage.setItem('riding-island.opts',JSON.stringify({q:3,music:0,fx:0}))"); g.reload(); g.wait_for_function("()=>window.__game&&__game.begin&&!document.body.classList.contains('loading')",timeout=120000); g.wait_for_timeout(1500)
    o=ev("()=>[__game.surv.opts.q,__game.surv.opts.half]"); ok('Cool of an older version is 30 frames now',o==[0,1],o); ev("()=>__game.begin()"); g.wait_for_timeout(6000); ev("()=>{const G=__game;G.surv.closePanel?.();if(G.surv.open)G.surv.toggle(false);G.input.mode='touch'}")
    N="async n=>{const G=__game,R=G.post,f=R.render;let k=0;R.render=(...a)=>{k++;return f.apply(R,a)};const t=performance.now();await new Promise(r=>setTimeout(r,n));R.render=f;return Math.round(k/(performance.now()-t)*1000)}"
    tick=ev("async()=>{let k=0,t=performance.now();const f=()=>{k++;performance.now()-t<900&&requestAnimationFrame(f)};requestAnimationFrame(f);await new Promise(r=>setTimeout(r,1000));return Math.round(k/.9)}"); print('    the browser itself',tick)
    a=ev(N,1500); ok('30: standing',22<=a<=32,a); ev("()=>{__game.input.stick={id:1,x:0,y:0,dx:.1,dy:-.9}}"); a=ev(N,1500); ok('30: walking, just the same',22<=a<=32,a)
    ev("()=>{__game.input.stick=null;document.getElementById('oF60').click()}"); g.wait_for_timeout(1200); b=ev(N,1500); ok('60: standing',b>tick*.75,b); ev("()=>{__game.input.stick={id:1,x:0,y:0,dx:.1,dy:-.9}}"); b=ev(N,1500); ok('60: walking',b>tick*.75,b); ev("()=>{__game.input.stick=null}")
    ok('it is remembered',ev("()=>JSON.parse(localStorage.getItem('riding-island.opts')).half")==0)
    for w,h in ((725,331),(393,671)): g.set_viewport_size({'width':w,'height':h}); g.wait_for_timeout(500); ev("()=>{const s=__game.surv;if(s.panel!=='menu')s.menu?s.menu():document.getElementById('bMenu').click()}"); g.wait_for_timeout(500); ev("()=>document.getElementById('oF30').scrollIntoView({block:'center'})"); g.wait_for_timeout(300); r=ev("()=>['oF60','oF30','oQl'].map(i=>{const b=document.getElementById(i),q=b.getBoundingClientRect();return [Math.round(q.left),Math.round(q.right),b.scrollWidth<=b.clientWidth+1]})"); ok(f'fits at {w}x{h}',all(q[0]>=0 and q[1]<=w and q[2] and q[1]>q[0] for q in r),r); shot(g,f'frames_{w}')
    print('problems',BAD)
run(fn,725,331)
