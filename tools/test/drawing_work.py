from play import *
import sys
new=sys.argv[1]=='new'
P={'beach':(410,100,2.6),'meadow':(82,215,3.6),'jungle':(36,-262,1.2),'lagoon':(236,-104,4.6),'dunes':(-215,135,3.9),'high':(-178,-128,.9),'open':(200,60,4.9)} if new else {'beach':(300,60,2.6),'meadow':(60,150,3.6),'jungle':(30,-190,1.2),'lagoon':(170,-70,4.6),'dunes':(-150,90,3.9),'high':(-134,-100,.9),'open':(150,60,4.9)}
def fn(g):
    ev=g.evaluate; tour(g,.4); ev("()=>{window.G=__game;G.renderer.info.autoReset=false}")
    for n,(x,z,y) in P.items():
        ev("([x,z,y])=>{G.rider.pos.set(x,0,z);G.rider.yaw=y;G.camSet(y)}",[x,z,y]); sim(g,1.5); ev("y=>G.camSet(y)",y); sim(g,.2)
        r=ev("""()=>{const I=G.renderer.info,o=[];G.renderer.shadowMap.autoUpdate=false;I.reset();G.render();o.push(I.render.calls,Math.round(I.render.triangles/1000));G.renderer.shadowMap.autoUpdate=true;I.reset();G.render();o.push(I.render.calls,Math.round(I.render.triangles/1000));let t=performance.now();for(let i=0;i<120;i++)G.step(1/60);o.push(+((performance.now()-t)/120).toFixed(2));return o}""")
        print(n,'main calls %d tris %dk | with shadow calls %d tris %dk | step %.2f ms'%tuple(r))
run(fn,760,350,True,url=f"http://localhost:{8124 if new else 8125}/index.html?test")
