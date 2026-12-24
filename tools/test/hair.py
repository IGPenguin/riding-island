"""How a horse can wear its hair: every mane, tail and colour, up close and from the page"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import horses; from play import *
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(horses.SET); ev("()=>{A.forEach((h,i)=>{if(i>1)h.pos.x+=400});const w=G.rider.pos;LU.pos.set(w.x+3,0,w.z+3);LU.yaw=0;A[1].pos.set(w.x+10,0,w.z+3);A[1].yaw=0;S.save=()=>{};Object.assign(S.items,{coal:9,ash:9,carrot:9,corn:9,flower:30,clam:9,grass:30})}"); ev("async()=>{const v=(document.querySelector('script[type=module]').src.split('v=')[1]||'');window.MN=await import('/src/mane.js'+(v?'?v='+v:''))}"); sim(g,.6)
    def pic(n,h,a=2.9,b=0.75,c=1.75,f=36):
        v=ev("([k,a,b,c])=>{const H=k?A[1]:LU,p=H.pos;return [p.x+a,p.y+c,p.z+b,p.x,p.y+1.35,p.z+.05]}",[h,a,b,c]); close(g,n,v[3:],v[:3],f)
    N=[]
    for i,(h,hr,mf) in enumerate(((0,dict(m=0,t=0,d=''),0),(0,dict(m=1,t=1,d=''),0),(0,dict(m=1,t=1,d='rainbow'),1),(0,dict(m=2,t=2,d='coal',ml=.42,tl=.56),0),(0,dict(m=3,t=0,d='copper',ml=.42),0),(0,dict(m=0,t=0,d='pink'),1),(1,dict(m=1,t=0,d='violet'),0),(1,dict(m=0,t=1,d='gold'),0),(1,dict(m=0,t=0,d='violet',e=1),0))):
        ev("([h,o,mf])=>{const H=h?A[1]:LU;H.hr=Object.assign({m:0,t:0,d:'',e:0,ml:1,tl:1},o);H.bloomG=S.c.bloom;H.mf=mf;H.wearMane(0);if(mf)H.wearMane(S.c.bloom);MN.wearHair(H);H.graze=0;H.happy=9;S.nature.end(H);S.nature.give(H,{k:'stay',T:99}).t=4.05;H.yaw=0;H.graze=0}",[h,hr,mf]); sim(g,.55); pic(f'h{i}',h); N.append(f'h{i}')
    HOLD="()=>{for(const H of [LU,A[1]]){H.yaw=0;H.graze=0;S.nature.give(H,{k:'stay',T:99}).t=4.05}}"
    def near(n,h,x,y,z,tx,ty,tz,f=36): v=ev("([h,x,y,z,a,b,c])=>{const p=(h?A[1]:LU).pos;return [p.x+x,p.y+y,p.z+z,p.x+a,p.y+b,p.z+c]}",[h,x,y,z,tx,ty,tz]); close(g,n,v[3:],v[:3],f)
    ev("()=>{LU.hr={m:1,t:1,d:'',e:0,ml:1,tl:1};LU.mf=0;LU.wearMane(0);MN.wearHair(LU);A[1].hr={m:1,t:1,d:'coal',e:0,ml:1,tl:1};MN.wearHair(A[1])}"); ev(HOLD); sim(g,.4); near('h9',0,1.5,1.9,.9,0,1.7,.75); near('h10',1,1.5,1.9,.9,0,1.7,.75); near('h11',0,1.0,1.4,-2.0,0,1.0,-1.0)
    print(ev("()=>[LU.plaits.map(p=>p&&p.geometry.attributes.position.count)]"))
run(fn,900,700,False,None,1) if __name__=='__main__' else None
