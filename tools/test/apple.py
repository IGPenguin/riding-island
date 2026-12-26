"""The apple tree: where it stands, its snake, picking and eating, Eva's pages. Pictures: out/apple_*.jpg"""
from play import *
BAD=[]
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
def fn(g):
    ev=g.evaluate; tour(g,.40); ev("()=>{window.G=__game;window.S=G.surv;window.A=S.apple;document.getElementById('hud').style.visibility='hidden'}"); g.wait_for_timeout(1500)
    at=ev("()=>A.at"); ok('it stands',bool(at),at); H=ev("()=>{const h=S.c.sights.spots.home;return [h.x,h.z]}"); print('    from the house',round(((at[0]-H[0])**2+(at[1]-H[1])**2)**.5),'m; triangles',ev("()=>A.G.children.map(m=>m.geometry.index.count/3*(m.count||1))"))
    P=ev("()=>S.lore.spots.map(q=>[q.id,Math.round(q.x),Math.round(q.z)])"); ok('thirteen pages lie about, the last one comes later',len(P)==13,len(P))
    def look(n,d,h,l,a,x=0,z=0): ev("([d,h,l,a,x,z])=>{const c=G.camera,[X,Z]=A.at,y=G.land.height(X,Z);c.position.set(X+Math.sin(a)*d,Math.max(y+h,G.land.height(X+Math.sin(a)*d,Z+Math.cos(a)*d)+.4),Z+Math.cos(a)*d);c.lookAt(X+x,y+l,Z+z);c.fov=45;c.updateProjectionMatrix();c.updateMatrixWorld();G.render()}",[d,h,l,a,x,z]); shot(g,'apple_'+n)
    ev("()=>{const R=G.rider,[X,Z]=A.at;R.pos.set(X+2.4,G.land.height(X+2.4,Z+2.2),Z+2.2);R.yaw=-2.3;for(let i=0;i<60;i++)G.step(1/60)}"); ev("()=>{document.getElementById('hud').style.visibility='';G.render()}"); shot(g,'apple_card'); ev("()=>{document.getElementById('hud').style.visibility='hidden';for(let i=0;i<900;i++)G.step(1/60)}"); look('all',9.5,2.2,1.7,.9); look('near',3.4,1.5,1.9,-.5); look('snake',2.3,.8,.25,.95,1.0,.7); look('far',38,4,2,2.2)
    ok('she has noticed',ev("()=>!!S.seen.s_apple&&!!S.flags.apple2")); ok('nobody can hurt the snake, and it hurts nobody',ev("()=>!S.c.wild.snakes.includes(S.c.wild.eden)&&!S.sting&&!S.c.wild.near(S.c.wild.eden.p,.5)?.snake"))
    n=ev("()=>{const q=S.forage.near(['apple'],S.c.me());if(!q)return 0;G.rider.pos.set(q.x+.4,G.land.height(q.x,q.z),q.z);return S.forage.spots.filter(p=>p.id==='apple').length}"); ok('six within reach',n==6,n)
    ev("()=>{S.items.apple=2;S.food=.4;S.eat('apple');for(let i=0;i<60;i++)G.step(1/60)}"); ok('eaten, and still here',ev("()=>S.items.apple===1&&S.food>.55")); ok('horses take one',ev("()=>{const H=S.c.herd()[0];return !!S.care&&(()=>{H.fed=.3;H.tame=true;S.care.feed(H,'apple');return S.items.apple===0||H.fed>.3})()}"))
    print('problems',BAD)
if __name__=='__main__': run(fn,760,430)
