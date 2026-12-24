from play import *
def fn(g):
    ev=g.evaluate; tour(g,.46); ev("()=>{window.G=__game;window.S=G.surv}")
    print(ev("()=>JSON.stringify(Object.fromEntries(Object.entries(G.sights.spots).map(([k,v])=>[k,[Math.round(v.x),Math.round(v.z)]])))"))
    print('goats',ev("()=>G.surv.c.animals().goats.length"),'herd',ev("()=>[...G.herd,...G.pool].map(h=>[h.id,Math.round(h.pos.x),Math.round(h.pos.z)]).join(' ')"))
    ev("""()=>{const c=G.surv.c.camera,o=c.updateMatrixWorld;window.top_=(x,y,z,X,Z,f)=>{c.up.set(0,0,-1);if(Math.hypot(x-X,z-Z)>5)c.up.set(0,1,0);c.position.set(x,y,z);c.lookAt(X,0,Z);c.fov=f;c.far=4000;c.updateProjectionMatrix();c.updateMatrixWorld();}}""")
    for n,a in (('t0',(0,1150,1,0,0,60)),('t1',(560,230,420,0,0,50)),('t2',(-700,220,-420,0,0,50)),('t3',(-100,240,700,0,0,50))):
        ev("a=>{sky_=G.weather;G.weather.scene.fog.density=0;top_(...a)}",a); ev("""()=>{const L=[];G.weather.scene.traverse(o=>{});}""")
        ev("()=>{G.render()}"); shot(g,n,False)
if __name__=='__main__': run(fn,w=900,h=700)
