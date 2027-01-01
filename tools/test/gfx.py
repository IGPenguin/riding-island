"""The page Graphics: every step shows in the picture and can be taken back; memory let go comes back when asked for; a visit that broke off makes the next one lighter; the pace never settles below 55 frames."""
from play import *
def s(g):
    ev=g.evaluate; tour(g); sim(g,.2)
    R=ev("""()=>{const G=__game,X=G.gfx,S=G.scene.children.find(c=>c.isDirectionalLight).shadow,gr=G.scene.children.find(c=>c.name==='grass'),now=()=>{G.step(1/60);G.render();return [G.post.main.samples,G.post.main.width,S.mapSize.x,+gr.userData.share.toFixed(2),gr.visible,G.post.rich]+''},a=now(),out=[];G.surv.menu('set');G.surv.menuPage('gfx');
      const wide=[...document.querySelectorAll('#gfxRows .seg button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent);for(const k of ['sharp','grass','shade','edge','glow']){document.getElementById('gx_'+k+(k==='sharp'?1:k==='edge'?1:0)).click();if(now()===a)out.push(k);document.getElementById('gfxReset').click();if(now()!==a)out.push(k+' stays')}G.surv.closePanel();return [out,wide,G.surv.opts.gx||null]}""")
    ok('every step shows, and goes again',R[0]==[] and R[2] is None,R); ok('no name is cut off',not R[1],R[1])
    R=ev("""async()=>{const {SPARED}=await import('./src/spare.js'),G=__game;let a=null,same=0;G.scene.traverse(o=>{for(const q of Object.values(o.geometry?.attributes||{}))if(!a&&Object.getOwnPropertyDescriptor(q,'array')?.get)a=q});const n=a?.array.length;return [SPARED.n,Math.round(SPARED.bytes/1048576),n,n/a.itemSize===a.count,a.array.some(v=>v!==0)]}""")
    ok('memory goes, and comes back when asked for',R[0]>100 and R[1]>40 and R[3] and R[4],R)
    R=ev("""async()=>{const {Lean}=await import('./src/gfx.js'),m={alive:'1'},st={get:(k,d)=>m[k]??d,set:(k,v)=>{m[k]=String(v)}},a=new Lean(st),b=(m.alive='0',new Lean(st)),c=(m.alive='1',new Lean(st));return [a.n,a.fell,b.n,b.fell,c.n]}""")
    ok('a visit that broke off makes the next one lighter, an ordinary goodbye does not',R==[1,True,1,False,2],R)
    R=ev("""async()=>{const {Pace}=await import('./src/pace.js'),cost=[5,2.25,1.8,1.5,1.3,1],run=k=>{let i=1;const p=new Pace(n=>{i=n},cost,null);p.cap=.0167;p.probe=0;for(let f=0;f<3000;f++)p.frame(Math.max(1/60,k*cost[i]),60);return [i,Math.round(1/Math.max(1/60,k*cost[i]))]};return [run(.007),run(.0088),run(.011)]}""")
    ok('the pace: 60 stays, 50 is not good enough',R[0][0]==1 and all(q[1]>=55 for q in R),R); done()
run(s,725,331,True,scale=2)
