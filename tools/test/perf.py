from play import *
def s(g):
    ev=g.evaluate; tour(g,.42); ride(g); r=[]
    ev("()=>{const R=__game.renderer;R.info.autoReset=false;window.cost=()=>{R.info.reset();__game.render();const i=R.info.render;return [i.calls,Math.round(i.triangles/1000)]};window.cpu=n=>{const t=performance.now();for(let i=0;i<n;i++)__game.step(1/60);return +((performance.now()-t)/n).toFixed(2)}}")
    for n,x,z,y in [('beach',285,60,.3),('meadow',62,150,2.8),('jungle',12,-140,3.1),('oasis',140,20,-1.6),('lookout',-138,-100,1.0),('dunes',-150,100,.9),('lagoon',215,-90,-2),('home',-95,40,-1.9),('camp',262,96,-2)]:
        put(g,x,z,y); ev("y=>__game.camSet(y)",y); sim(g,.4); c=ev("cost()"); print(n.ljust(9),'calls',c[0],'ktris',c[1],'cpu ms',ev("cpu(40)"))
    print(ev("JSON.stringify(__game.renderer.info.memory)"), 'programs',ev("__game.renderer.info.programs.length"))
    # who draws what, at the busiest spot
    put(g,140,20,-1.6); ev("()=>__game.camSet(-1.6)"); sim(g,.3); print(ev("""()=>{const G=__game,F=new G.V().constructor,T={};G.scene.traverseVisible(o=>{if(!o.isMesh&&!o.isPoints&&!o.isLine)return;let p=o;while(p.parent&&p.parent!==G.scene)p=p.parent;const k=(p===G.surv.group?'surv':p===G.sights.group?'sights':p===G.wild.group?'wild':p===G.animals.group?'animals':p===G.volcano.group?'volc':p.type+p.children.length)+(o.isInstancedMesh?':inst':'');const t=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position?.count||0)/3*(o.isInstancedMesh?o.count:o.geometry.isInstancedBufferGeometry?o.geometry.instanceCount:1);T[k]??=[0,0];T[k][0]++;T[k][1]+=Math.round(t/1000)});return JSON.stringify(T)}"""))
run(s,844,390,True)
