from play import *
def s(g):
    ev=g.evaluate; tour(g,.42)
    ev("()=>{const s=__game.surv;s.items.axe=1;s.tool='axe';s.dirty=true;document.body.classList.add('photo')}")
    ev("""()=>{window.FIND=(n,k)=>{const s=__game.surv,l=s.c.solids.filter(o=>o.fell&&!o.fell.cut&&o.fell.name===n&&(k===undefined||!!o.fell.lean===k)&&Math.hypot(o.x,o.z)<250);l.sort((a,b)=>Math.hypot(a.x-100,a.z-80)-Math.hypot(b.x-100,b.z-80));return l[1]||l[0]};
    window.CAM=(o,a,h,d,y)=>{const c=__game.camera,R=__game.rider.pos;c.position.set(o.x+Math.sin(a)*d,R.y+h,o.z+Math.cos(a)*d);c.lookAt(o.x,R.y+y,o.z);c.updateMatrixWorld()}}""")
    act=lambda: ev("()=>{const s=__game.surv,p=s.prompt?.()||s.act;return s.c?document.querySelector('#prompt')?.textContent:0}")
    for nm,q in (('oak',"FIND('tree',false)"),('divi',"FIND('tree',true)"),('bam',"FIND('bamboo')"),('man',"FIND('mangrove')")):
        at=ev(f"()=>{{const o=window.OO={q};if(!o)return null;const G=__game,r=(o.fell.kit.whole?o.fell.kit.r*o.fell.s:o.r)+.8;G.rider.pos.set(o.x+r*.8,0,o.z+r*.6);G.rider.yaw=Math.atan2(-.8,-.6);G.camSet(G.rider.yaw);return [o.x,o.z,o.fell.name,o.fell.hits]}}"); print(nm,at)
        if not at: continue
        sim(g,.6); w0=ev("()=>__game.surv.items.wood||0")
        for h in range(at[3]):
            g.keyboard.press('KeyE'); sim(g,.62)
            if h==at[3]-2: ev("()=>CAM(OO,.4+Math.PI/2,1.5,4.2,1.2)"); shot(g,f'tr_{nm}0',False)
            sim(g,.5)
        ok(f'{nm} falls',ev("()=>OO.fell.cut")); print(' cut',ev("()=>[OO.fell.cut,__game.surv.falling.length]"))
        ev("()=>CAM(OO,.6+Math.PI*.5,3.2,13,2)"); shot(g,f'tr_{nm}1',False); sim(g,2.2); ev("()=>CAM(OO,.6+Math.PI*.5,3.2,13,1)"); shot(g,f'tr_{nm}2',False); sim(g,2.5)
        print(' down',ev("()=>__game.surv.down?.map(L=>[L.joints.map(j=>[+j.x.toFixed(1),+j.y.toFixed(1),+j.z.toFixed(1)]),L.parts.length])"))
        # work through it
        acts=[]
        for k in range(24):
            t=ev("""()=>{const s=__game.surv,G=__game;let b=null;for(const L of s.down||[]){for(const j of L.joints)if(!j.cut){b={x:j.x,z:j.z,d:1.0};break}if(!b)for(const q of L.parts)if(!q.got){b={x:q.kind==='whole'?q.x:q.G.position.x,z:q.kind==='whole'?q.z:q.G.position.z,d:.9};break}if(b)break}if(!b)return null;const R=G.rider.pos;R.set(b.x+b.d*.8,0,b.z+b.d*.6);G.rider.yaw=Math.atan2(-.8,-.6);G.camSet(G.rider.yaw);return 1}""")
            if not t: break
            sim(g,.15); acts.append(ev("()=>__game.surv.current?.label??document.getElementById('hint')?.textContent??''")); g.keyboard.press('KeyE'); sim(g,.9)
            if k in (2,5): ev("()=>CAM(OO,.6+Math.PI*.5,3.2,11,1)"); shot(g,f'tr_{nm}{3 if k==2 else 4}',False)
        n1=ev("()=>__game.surv.items.wood||0"); ok(f'{nm} gives something',n1>w0 or nm=='bam',n1-w0); print(' steps',k,acts,'wood',ev("()=>__game.surv.items.wood"))
    done()
run(s,520,400,False,scale=1)
