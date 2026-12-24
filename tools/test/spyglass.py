from play import *
import math
# the lookout's spyglass: the crow's nest, taking it, raising it (a strip), far views from the Lookout, map and Finds page. `p`: phone upright. `n`: night, dolphins and the moon
SET="()=>{window.G=__game;window.S=G.surv;window.L=S.glass;S.lore.read.top=1;S.lore.hide();L.hi=9}"
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(SET); ev("()=>{LU.pos.x+=4}"); a=ev("()=>[...L.at,...L.top.position.toArray(),L.top.rotation.y]"); y=a[5]; A=sys.argv[1:]
    def cam(n,da,d=2.2,h=1.2,f=36): r=ev("()=>[...G.rider.pos.toArray(),G.rider.yaw]"); close(g,n,(r[0],r[1]+1.05,r[2]),(r[0]+math.sin(r[3]+da)*d,r[1]+h,r[2]+math.cos(r[3]+da)*d),f)
    def look(n,frm,to,up=None,secs=2.6):
        ev("([x,z,X,Z])=>{const h=G.land.height;if(G.mode!=='ride')G.rider.pos.set(x,h(x,z),z);const y=Math.atan2(X-x,Z-z);G.rider.yaw=y;G.camSet(y)}",[*frm,*to]); sim(g,1.2); ev("()=>{S.tool='glass';G.input.tap.act=1;G.input.lasso=true}"); sim(g,.6)
        ev("([X,Z,Y])=>{const e=L.eye;L.wy=L.yaw=Math.atan2(X-e.x,Z-e.z);L.wp=L.pitch=Math.atan2((Y??Math.max(0,G.land.height(X,Z))+3)-e.y,Math.hypot(X-e.x,Z-e.z))}",[*to,up]); sim(g,secs); g.wait_for_timeout(250); shot(g,n); print(n,ev("()=>[L.what&&L.what.id,L.range|0,document.querySelector('#think span').textContent]")); ev("()=>{G.input.lasso=false}"); sim(g,.7)
    P=ev("()=>{const p=S.c.sights.spots,o={};for(const k in p)o[k]=[p[k].x,p[k].z];o.top=[S.story.top.x+4,S.story.top.z+3];return o}")
    if not A:
        ev("a=>{G.rider.pos.set(a[0]+Math.sin(a[5])*1.2,0,a[1]+Math.cos(a[5])*1.2);G.rider.yaw=a[5]+3.1416;G.camSet(a[5]+3.5)}",a); sim(g,2.5); shot(g,'sg_nest'); close(g,'sg_nest2',(a[2]+math.sin(y)*.4,a[3]+.05,a[4]+math.cos(y)*.4),(a[2]+math.sin(y+.7)*2.4,a[3]+1.2,a[4]+math.cos(y+.7)*2.4),40)
        ev("()=>{G.input.tap.act=1}"); sim(g,1.6); print('hers',ev("()=>[L.have,S.tool]")); cam('sg_hand',-.9); ev("()=>{S.tool='axe'}"); sim(g,.6); cam('sg_belt',1.9); ev("()=>{S.tool='glass'}"); sim(g,.6); ev("()=>{G.input.tap.act=1;G.input.lasso=true}")
        for i in range(4): sim(g,.05,.025); cam(f'sg_up{i}',-.8 if i%2==0 else .9)
        ev("()=>{G.input.lasso=false}"); sim(g,1); print('down again',ev("()=>[L.on,L.fp,G.rider.root.visible]"))
    ev("()=>{L.have||L.get();S.hush()}"); sim(g,.4)
    for n in ('arch','temple','home') if 'p' not in A else ('arch',): look('sg_'+n,P['top'],P[n])
    look('sg_crater',P['top'],[0,0],64)
    if 'n' in A:
        ev("()=>{G.weather.tod=.93;G.weather.bake()}"); sim(g,1); r=ev("()=>{const s=G.scene.children.find(m=>m.geometry?.parameters?.radius===3000).material.uniforms.uSun.value;return [s.x,s.y,s.z]}"); t=P['top']; look('sg_moon',t,[t[0]+r[0]*900,t[1]+r[2]*900],ev("()=>L.eye.y")+r[1]*900,3.5)
    ev("()=>{S.toggleDiary();S.diary.tab('Map')}"); g.wait_for_timeout(3500); shot(g,'sg_map'); ev("()=>{S.diary.tab('Finds')}"); g.wait_for_timeout(300); ev("()=>{const e=[...document.querySelectorAll('#dgFinds p')].find(p=>/glass/.test(p.textContent));e&&e.scrollIntoView()}"); shot(g,'sg_finds')
    print(ev("()=>JSON.stringify(L.data())"))
run(fn,*((331,725) if 'p' in sys.argv else (725,331)),True,None,2)
