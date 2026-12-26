"""How long a tail can be: short, normal, long and a long plait, on a horse and on the zebra; the page, cutting, growing, saving: out/tail_*.jpg"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import horses; from play import *
BAD=[]
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(horses.SET); ev("()=>{window.Z=S.c.herd().find(h=>h.g.Z==='ZZ');A.forEach(h=>{if(h!==LU&&h!==Z)h.pos.x+=400});const w=G.rider.pos;LU.pos.set(w.x+3,0,w.z+3);Z.tame=true;Z.wild=false;Z.name='Dot';Z.age=3;Z.pos.set(w.x+10,0,w.z+3);S.save0=S.save;S.save=()=>{}}"); ev("async()=>{const v=(document.querySelector('script[type=module]').src.split('v=')[1]||'');window.MN=await import('/src/mane.js'+(v?'?v='+v:''))}"); sim(g,.6)
    HOLD="()=>{for(const H of [LU,Z]){H.yaw=0;H.graze=0;H.happy=9;S.nature.end(H);S.nature.give(H,{k:'stay',T:99}).t=4.05}}"
    for z in (0,1):
        for n,t in (('short',2),('normal',0),('long',3),('plait',1)):
            low=ev("([z,t])=>{const H=z?Z:LU,m=z?3:0;H.hr={m,t,d:'',e:0,ml:z?.15:1,tl:MN.tailEnd(H,t===1?3:t)};MN.wearHair(H);return H.hr.tl}",[z,t]); ev(HOLD); sim(g,1.2)
            v=ev("z=>{const p=(z?Z:LU).pos;return [p.x+2.9,p.y+1.35,p.z-2.6,p.x,p.y+.95,p.z-.35]}",z); close(g,f'tail_{z}{n}',v[3:],v[:3],34)
    ev("()=>{LU.hr={m:0,t:0,d:'',e:0,ml:1,tl:1};MN.wearHair(LU)}"); w=lambda: g.wait_for_timeout(760)
    ev("()=>S.care.open(LU)"); r=[]
    ev("()=>S.care.dress(LU,{t:3})"); w(); r.append(ev("()=>[LU.hr.t,LU.hr.tl]")); ev("()=>S.care.grow(100)"); r.append(ev("()=>+LU.hr.tl.toFixed(2)")); ev("()=>S.care.grow(900)"); r.append(ev("()=>+LU.hr.tl.toFixed(2)"))
    ev("()=>S.care.dress(LU,{t:1})"); w(); r.append(ev("()=>[LU.hr.t,+LU.hr.tl.toFixed(2)]")); ev("()=>S.care.dress(LU,{t:0})"); w(); r.append(ev("()=>[LU.hr.t,+LU.hr.tl.toFixed(2)]")); ev("()=>S.care.dress(LU,{t:0})"); w(); r.append(ev("()=>[LU.hr.t,+LU.hr.tl.toFixed(2)]"))
    ok('grows slowly, keeps its length in a plait, asks before the scissors',r==[[3,1],1.14,1.26,[1,1.26],[1,1.26],[0,1]],r)
    ev("()=>{Z.hr={m:3,t:0,d:'',e:0,ml:.15,tl:.74};S.care.grow(5000)}"); ok('a zebra’s tail stays as it is',ev("()=>Z.hr.tl")==.74)
    ev("()=>{const b=[...document.querySelectorAll('#care button')].find(b=>/hair/i.test(b.textContent)||/hair/i.test(b.getAttribute('aria-label')||''));b?.click()}")
    for n,W,H in (('wide',725,331),('high',393,671)): g.set_viewport_size(dict(width=W,height=H)); g.wait_for_timeout(300); shot(g,'tail_page_'+n)
    print('problems',BAD)
run(fn,700,560,False,None,1) if __name__=='__main__' else None
