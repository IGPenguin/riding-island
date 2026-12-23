from play import *
import sys
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("()=>{window.G=__game;window.S=G.surv;window.F=S.farm;window.cl=(x,y,z,a,d,h,f=42)=>{const c=S.c.camera;c.fov=f;c.updateProjectionMatrix();c.position.set(x+Math.sin(a)*d,y+h,z+Math.cos(a)*d);c.lookAt(x,y,z);c.updateMatrixWorld();G.render()};window.hide=v=>document.querySelectorAll('body>*').forEach(e=>{if(e.id!='view'&&e.tagName!='SCRIPT')e.style.visibility=v?'hidden':''})}")
    def cap(n): g.screenshot(path=f'out/{n}.jpg',type='jpeg',quality=90)
    print(ev("()=>[F.P.length,F.spadeAt,S.items.shovel]")); w=ev("()=>F.home(2,9.4)"); y=ev("([x,z])=>S.c.surface(x,z).h",w)
    ev("([x,z])=>{G.rider.pos.set(x+3.4,0,z+2);LU.pos.set(x+40,0,z)}",w); sim(g,.6); ev("()=>hide(1)")
    for n,(a,d,h) in enumerate([(.4,6.5,3.0),(2.6,5.5,2.2),(4.4,4.5,1.8)]): ev("([x,y,z,a,d,h])=>cl(x,y+.3,z,a,d,h)",[w[0],y,w[1],a,d,h]); cap(f'fa{n}')
    ev("()=>hide(0)"); ev("()=>{const s=F.spadeAt;G.rider.pos.set(s.x+1,0,s.z+.6);G.rider.yaw=Math.atan2(-1,-.6);G.camSet(G.rider.yaw+.5)}"); sim(g,.4); print(ev("()=>S.action()?.label")); shot(g,'fa3'); ev("()=>{G.input.tap.act=1}"); sim(g,.9); time.sleep(.3); shot(g,'fa4'); print(ev("()=>[S.items.shovel,S.tool]"))
    # digging, frame by frame, on open grass
    ev("()=>{G.rider.pos.set(150,0,150);G.rider.yaw=1;LU.pos.set(158,0,150);G.camSet(1.9);Object.assign(S.items,{carrot:3,corn:2,coconut:2,banana:2,flower:3,dung:3})}"); sim(g,.6); shot(g,'fb0'); time.sleep(4); ev("()=>{G.input.tap.act=1}"); sim(g,.05)
    for i in range(8): sim(g,.15); ev("()=>{hide(1);const p=G.rider.pos;cl(p.x+.4,p.y+.8,p.z+.3,-.6,2.6,.5,46)}"); cap(f'fc{i}'); ev("()=>hide(0)")
    print(ev("()=>[F.P.at(-1),document.getElementById('bAct').textContent]")); sim(g,.4); ev("()=>{G.input.tap.act=1}"); sim(g,1.6); print(ev("()=>[F.P.at(-1).h,S.action()?.label,F.choice()]")); shot(g,'fb1')
    if len(sys.argv)>1: return
    ev("()=>{S.swap()}"); sim(g,.2); print(ev("()=>[S.action()?.label,F.seed]")); ev("()=>{G.input.tap.act=1}"); sim(g,1.2); print(ev("()=>[F.P.at(-1).k,S.action()?.label]")); ev("()=>{G.input.tap.act=1}"); sim(g,1.6); print(ev("()=>[F.P.at(-1).m,S.items.dung]"))
    # every kind at every age
    ev("()=>{F.P=[];const K=['carrot','corn','flower','banana','coconut'];K.forEach((k,j)=>[.1,.25,.5,.8,1].forEach((g,i)=>{const x=150+i*1.7,z=140+j*(j>2?2.6:1.6);F.P.push({x,z,y:S.c.surface(x,z).h,k:k,g:g,m:i%2,h:2,s:0});S.c.mow(x,z)}));F.draw();for(const p of F.P)if(p.k==='coconut'&&p.g>=1)F.tree(p);F.D=[];for(let i=0;i<4;i++)F.drop(147+i*.7,147+i%2);F.draw()}"); ev("()=>{G.rider.pos.set(146,0,143)}"); sim(g,.6); ev("()=>hide(1)")
    for n,(x,z,a,d,h) in enumerate([(153.5,141.5,3.5,6.5,2.4),(153,147,3.9,11,3.4),(147.8,147.3,.6,2.2,1.0),(156.8,140,3.6,2.4,.9),(156.8,141.6,3.6,3.2,1.0)]): ev("([x,z,a,d,h])=>cl(x,S.c.surface(x,z).h+.45,z,a,d,h)",[x,z,a,d,h]); cap(f'fd{n}')
run(fn)
