from play import *
import math
# the keeper's spyglass: in its fork on the lighthouse, taking it, raising it (a strip), far views from the Lookout, map and Finds page. `p`: phone upright. `n`: night, dolphins and the moon
SET="()=>{window.G=__game;window.S=G.surv;window.L=S.glass;S.lore.read.top=1;S.lore.hide();L.hi=9}"
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(SET); ev("()=>{LU.pos.x+=4}"); A=sys.argv[1:]
    def cam(n,da,d=2.2,h=1.2,f=36): r=ev("()=>[...G.rider.pos.toArray(),G.rider.yaw]"); close(g,n,(r[0],r[1]+1.05,r[2]),(r[0]+math.sin(r[3]+da)*d,r[1]+h,r[2]+math.cos(r[3]+da)*d),f)
    def look(n,frm,to,up=None,secs=2.6):
        ev("([x,z,X,Z])=>{const h=G.land.height;if(G.mode!=='ride')G.rider.pos.set(x,h(x,z),z);const y=Math.atan2(X-x,Z-z);G.rider.yaw=y;G.camSet(y)}",[*frm,*to]); sim(g,1.2); ev("()=>{S.tool='glass';G.input.tap.act=1;G.input.lasso=true}"); sim(g,.6)
        ev("([X,Z,Y])=>{const e=L.eye;L.wy=L.yaw=Math.atan2(X-e.x,Z-e.z);L.wp=L.pitch=Math.atan2((Y??Math.max(0,G.land.height(X,Z))+3)-e.y,Math.hypot(X-e.x,Z-e.z))}",[*to,up]); sim(g,secs); g.wait_for_timeout(250); shot(g,n); print(n,ev("()=>[L.what&&L.what.id,L.range|0,document.querySelector('#think span').textContent]")); ev("()=>{G.input.lasso=false}"); sim(g,.7)
    P=ev("()=>{const p=S.c.sights.spots,o={};for(const k in p)o[k]=[p[k].x,p[k].z];o.top=[S.story.top.x+4,S.story.top.z+3];return o}")
    if not A:
        K=ev("()=>{const K=S.c.sights.light;window.K_=K;return [K.x,K.z,K.y,K.top]}"); ev("()=>{const [x,z]=[L.at[0],L.at[1]];G.rider.pos.set(K_.x+(x-K_.x)*1.0,K_.y,K_.z+(z-K_.z)*1.0)}"); sim(g,.4); print('from below',ev("()=>[+(G.rider.pos.y-K_.y).toFixed(1),S.action()?.label]"))
        ev("()=>{G.rider.pos.set(L.at[0],K_.y+K_.top+.05,L.at[1]);G.rider.yaw=Math.atan2(L.tag.x-L.at[0],L.tag.z-L.at[1]);G.camSet(G.rider.yaw+.5)}"); sim(g,1.6); print('up there',ev("()=>[+(G.rider.pos.y-K_.y).toFixed(1),S.action()?.label,document.getElementById('think').textContent]")); shot(g,'sg_nest'); q=ev("()=>L.tag.toArray()"); ox,oz=[(q[0]-K[0]),(q[2]-K[1])]; l=math.hypot(ox,oz); ox/=l; oz/=l; close(g,'sg_nest2',(q[0],q[1],q[2]),(q[0]-ox*.9+oz*.9,q[1]+.45,q[2]-oz*.9-ox*.9),40); close(g,'sg_nest3',(q[0],q[1]-1,q[2]),(q[0]+ox*7+oz*5,q[1]+.6,q[2]+oz*7-ox*5),40)
        ev("()=>{G.input.tap.act=1}"); sim(g,1.6); ok('she takes it',ev("()=>[L.have,S.tool]")==[True,'glass']); cam('sg_hand',-.9); ev("()=>{S.tool='axe'}"); sim(g,.6); cam('sg_belt',1.9); ev("()=>{S.tool='glass'}"); sim(g,.6); ev("()=>{G.input.tap.act=1;G.input.lasso=true}")
        for i in range(4): sim(g,.05,.025); cam(f'sg_up{i}',-.8 if i%2==0 else .9)
        ev("()=>{G.input.lasso=false}"); sim(g,1); print('down again',ev("()=>[L.on,L.fp,G.rider.root.visible]"))
    ev("()=>{L.have||L.get();S.hush()}"); sim(g,.4)
    for n in ('arch','temple','home') if 'p' not in A else ('arch',): look('sg_'+n,P['top'],P[n])
    look('sg_crater',P['top'],[0,0],64)
    if 'n' in A:
        ev("()=>{G.weather.tod=.93;G.weather.bake()}"); sim(g,1); r=ev("()=>{const s=G.scene.children.find(m=>m.geometry?.parameters?.radius===3000).material.uniforms.uSun.value;return [s.x,s.y,s.z]}"); t=P['top']; look('sg_moon',t,[t[0]+r[0]*900,t[1]+r[2]*900],ev("()=>L.eye.y")+r[1]*900,3.5)
    ev("()=>{S.toggleDiary();S.diary.tab('Map')}"); g.wait_for_timeout(3500); shot(g,'sg_map'); ev("()=>{S.diary.tab('Finds')}"); g.wait_for_timeout(300); ev("()=>{const e=[...document.querySelectorAll('#dgFinds p')].find(p=>/glass/.test(p.textContent));e&&e.scrollIntoView()}"); shot(g,'sg_finds')
    ok('far landmarks are known now',ev("()=>!!L.data().s.s_temple&&!!L.data().s.s_home"),ev("()=>L.data()")); done()
run(fn,*((331,725) if 'p' in sys.argv else (725,331)),True,None,2)
