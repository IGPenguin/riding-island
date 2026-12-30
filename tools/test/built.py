"""What she built away from home is on the map and the compass: a goat pen with its name, a fence, a coop; nothing twice, home keeps its own mark"""
from play import *
def fn(g):
    ev=g.evaluate; tour(g,.42)
    ev("""()=>{window.G=__game;window.S=G.surv;window.R=G.rider;S.save=()=>{};S.done.journal=S.done.got_journal=1;S.builds.length=0;S.ranch.clear?.();S.ranch.segs.length=0;S.ranch.dirty=true;G.input.set('touch');
      window.mod=()=>import('./src/built.js');const w=window.W0=G.wide(200,86);R.pos.set(w[0]+40,0,w[1]);S.eye.look(w[0],w[1],420);S.eye.look(0,0,420);
      window.sq=(x,z,r,n=4)=>{const P=[[-r,-r],[r,-r],[r,r],[-r,r],[-r,-r]].map(q=>({x:x+q[0],z:z+q[1]}));for(let i=0;i<n;i++)S.ranch.add(P[i],P[i+1],i===0);S.ranch.hush=1;S.ranch.survey()};sq(w[0],w[1],3)}"""); sim(g,.2)
    B="async()=>(await mod()).built(S).map(q=>[q.k,q.name,Math.round(q.x-W0[0]),Math.round(q.z-W0[1])])"
    q=ev(B); ok('an empty pen, once, in its middle',q==[['fence','My pen',0,0]],q)
    ev("()=>{const A=window.A=S.c.animals().goats.find(g=>!g.kid&&!g.dead&&g.id<1000);A.friend=true;A.pos.set(W0[0],0,W0[1]);S.ranch.t=0}"); sim(g,1); q=ev(B); ok('with a goat in it, a goat pen',q[0][1]=='My goat pen' and len(q)==1,q)
    q=ev("async()=>{const m=(await import('./src/hud.js')).Hud.prototype.marks.call({s:S}).filter(q=>q.name==='My goat pen');return m.length}"); ok('on the compass',q==1,q)
    ev("()=>{S.toggleDiary();S.diary.tab('Map')}"); sim(g,.2); g.wait_for_timeout(1500); ev("()=>G.render()"); shot(g,'built_map'); ok('on the map',ev("()=>S.panel==='diary'&&S.diary.view==='Map'"))
    q=ev("()=>{const e=document.getElementById('goal'),r=e.getBoundingClientRect(),D=document.getElementById('diary').getBoundingClientRect();return [getComputedStyle(e).visibility,getComputedStyle(e).opacity,r.bottom<=D.top+1]}"); ok('the next thing to do stays above the book',q==['visible','1',True],q); ev("()=>S.closePanel()")
    ev("()=>{sq(W0[0]+60,W0[1],3,2);S.builds.push({id:'coop',x:W0[0]+64,z:W0[1]},{id:'post',x:W0[0]-60,z:W0[1]})}"); q=ev(B); ok('what stands together is one mark, a lone torch none',[r[0] for r in q]==['coop','fence'],q); ev("()=>S.builds.length=0"); q=ev(B); ok('an unfinished fence counts too',[r[1] for r in q]==['My goat pen','My fence'],q)
    ev("()=>S.builds.push({id:'bed',x:W0[0]+5,z:W0[1]+5})"); q=ev(B); ok('beside her bed it is the ranch, not a second mark',[r[1] for r in q]==['My fence'],q); ev("()=>S.builds.length=0"); done()
if __name__=='__main__': run(fn,390,664)
