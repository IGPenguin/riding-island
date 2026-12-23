from play import *
W=sys.argv[1] if len(sys.argv)>1 else 'habcrt'
def act(g): return g.evaluate("()=>{const a=__game.surv.action();return a&&a.label}")
def doit(g,want):
    a=act(g); print(('ok ' if a==want else '!! ')+f'{want!r} -> {a!r}'); g.evaluate("()=>__game.surv.action()?.run()")
def s(g):
    ev=g.evaluate; tour(g,.40); ride(g)
    ev("()=>{window.S=__game.surv;window.B=S.boons;window.Z=B.puz;window.P=__game.sights.spots;window.go=(x,z,y=0)=>{__game.rider.pos.set(x,0,z);__game.rider.yaw=y;__game.camSet(y)};S.tool=null;for(const p of S.lore.spots)S.lore.read[p.id]=1;S.lore.hide();window.CAM=(x,y,z,tx,ty,tz)=>{const c=__game.camera;c.position.set(x,y,z);c.lookAt(tx,ty,tz);c.updateMatrixWorld()}}")
    toast=lambda: ev("()=>document.getElementById('toast').textContent"); card=lambda: ev("()=>document.getElementById('card').hidden?null:document.querySelector('#card b').textContent+' | '+document.querySelector('#card p').textContent")
    if 'h' in W:
        ev("()=>{const p=__game.sights.head.parent.position;go(p.x+1.6,p.z+1.6,Math.PI*1.25)}"); sim(g,.4); doit(g,'Look at the pump'); print('  ',toast())
        ev("()=>document.body.classList.add('photo')"); ev("()=>{const p=Z.bladeAt;go(p.x+1.2,p.z+.6,-2)}"); sim(g,.4); ev("()=>{const p=Z.bladeAt;CAM(p.x+2.2,p.y+1.9,p.z+2.0,p.x,p.y,p.z)}"); shot(g,'z1',False); doit(g,'Pick up the blade'); sim(g,1)
        ev("()=>{const p=__game.sights.head.parent.position;go(p.x+1.6,p.z+1.6,Math.PI*1.25)}"); sim(g,.4); doit(g,'Fit the blade'); sim(g,1.4)
        ev("()=>{const G=__game.sights.homeG.position;CAM(G.x+11,G.y+4.2,G.z+13,G.x-1,G.y+5,G.z)}"); shot(g,'z2',False)
        for i in range(8):
            doit(g,'Turn it a little'); sim(g,2.2); print('  spin',ev("()=>__game.sights.spin.toFixed(2)"),ev("()=>B.has('home')"))
            if ev("()=>B.has('home')"): break
        ev("()=>{const G=__game.sights.homeG.position;CAM(G.x+11,G.y+4.2,G.z+13,G.x-1,G.y+5,G.z)}"); shot(g,'z3',False); g.wait_for_timeout(1300); print('card',card()); g.wait_for_timeout(8200); print('card',card(),ev("()=>[S.done.gift_home,S.cloths[1]]"))
    if 'a' in W:
        ev("()=>document.body.classList.remove('photo')"); ev("()=>{const K=__game.sights.colt,y=Math.atan2(K.look.x-K.eye.x,K.look.z-K.eye.z);window.AY=y;go(K.eye.x+Math.sin(y)*14,K.eye.z+Math.cos(y)*14,y)}"); sim(g,.5); print('arch far',ev("()=>[Z.hold,__game.sights.colt.glow.toFixed(2)]"))
        ev("()=>{const K=__game.sights.colt;go(K.eye.x+Math.sin(AY)*3.7,K.eye.z+Math.cos(AY)*3.7,AY)}"); sim(g,.7); shot(g,'z4',True); sim(g,.6); sim(g,1.5); ev("()=>{document.getElementById('card').hidden=true}"); shot(g,'z5',True); print('arch',ev("()=>[Z.hold.toFixed(2),B.has('arch')]")); g.wait_for_timeout(3000); print('card',card())
    if 'b' in W:
        for k in range(1):
            tune=ev("()=>{const R=Z.rb[2].at;go(R.x+.3,R.z+.3);return Z.tune}"); print('tune',tune)
            def at(i): ev("i=>{const R=Z.rb[i].at,C=P.bones,l=Math.hypot(R.x,R.z);go(R.x-R.x/l*.8,R.z-R.z/l*.8,Math.atan2(R.x,R.z))}",i); sim(g,.25)
            at(2); doit(g,'Knock on the rib'); print('  ',ev("()=>Z.st")); sim(g,1.5); shot(g,'z6',True); sim(g,4); print('  ',ev("()=>Z.st"),toast())
            at((tune[0]+1)%5); doit(g,'Knock on the rib'); sim(g,.5); print('  wrong ->',ev("()=>Z.st")); sim(g,5.2)
            for i in tune: at(i); doit(g,'Knock on the rib'); sim(g,.5)
            print('  ',ev("()=>Z.st")); sim(g,4.6); shot(g,'z7',True); sim(g,4.5); print('bones',ev("()=>B.has('bones')")); at(1); doit(g,'Knock on the rib')
    if False: # the cave: see painted_wall.py
        ev("()=>{__game.weather.tod=.45;const w=__game.sights.cave.wallSpot;go(w[0]+w[2].n.x*2,w[1]+w[2].n.z*2,Math.atan2(-w[2].n.x,-w[2].n.z))}"); sim(g,1); print('hands',ev("()=>Z.hd.map(q=>[q.n,q.P.length/9,+q.x.toFixed(1),+q.z.toFixed(1)])"),toast()); ev("()=>document.body.classList.add('photo')"); shot(g,'z8',False)
        ev("()=>{S.items.torch=1;S.torchOn=true}"); sim(g,2.2); ev("()=>{const w=__game.sights.cave.wallSpot,h=w[2];CAM(h.p.x+h.n.x*4.2-h.n.z*-1.6,h.p.y+.5,h.p.z+h.n.z*4.2-h.n.x*1.6,h.p.x+h.n.z*2.0,h.p.y+.3,h.p.z-h.n.x*2.0)}"); shot(g,'z9',False)
        def hand(n): ev("n=>{const q=Z.hd.find(q=>q.n===n);go(q.x,q.z,Math.atan2(-q.h.n.x,-q.h.n.z))}",n); sim(g,.3)
        hand(3); doit(g,'Lay your hand on it'); g.wait_for_timeout(400); print('  wrong',ev("()=>Z.pos5"),toast()); sim(g,1)
        for n in range(1,6):
            hand(n); doit(g,'Lay your hand on it'); sim(g,.2); 
            if n==3: shot(g,'za',False)
            g.wait_for_timeout(330); sim(g,.8); print('  ',n,ev("()=>Z.pos5"))
        hand(0); doit(g,'Leave your own hand'); sim(g,1.4); ev("()=>{const w=__game.sights.cave.wallSpot,h=w[2];CAM(h.p.x+h.n.x*3.9-h.n.z*-1.2,h.p.y+.5,h.p.z+h.n.z*3.9-h.n.x*1.2,h.p.x+h.n.z*1.4,h.p.y+.2,h.p.z-h.n.x*1.4)}"); shot(g,'zb',False); print('cave',ev("()=>B.has('cave')"))
    if 'r' in W:
        ev("()=>document.body.classList.remove('photo')"); ev("()=>{const C=P.stones;go(C.x+7.6*Math.cos(.35),C.z+7.6*Math.sin(.35));__game.weather.tod=.70}"); sim(g,.4)
        def walk(turns,r0,r1,n,stop=True):
            for i in range(n+1):
                u=i/n; a=u*turns*6.283+.35; r=r0+(r1-r0)*u; ev("([a,r])=>{const C=P.stones;__game.rider.pos.x=C.x+Math.cos(a)*r;__game.rider.pos.z=C.z+Math.sin(a)*r;__game.rider.yaw=Math.atan2(-Math.sin(a),Math.cos(a))}",[a,r]); sim(g,.05)
                if i==int(n*.8) and stop: ev("()=>{const C=P.stones,y=__game.rider.pos.y;CAM(C.x+8,y+7,C.z+8,C.x,y,C.z)}"); ev("()=>document.body.classList.add('photo')"); shot(g,'zc',False); ev("()=>document.body.classList.remove('photo')"); __import__('builtins')
        walk(1.2,6.0,6.0,60,False); print('circle closes ->',ev("()=>Z.ts"),toast()); ev("()=>{const C=P.stones;go(C.x+7.6*Math.cos(.35),C.z+7.6*Math.sin(.35))}"); sim(g,.4)
        walk(1.7,6.0,1.5,110); print('spiral ->',ev("()=>[Z.ts,Z.turn.toFixed(1),B.has('stones')]")); sim(g,.3)
    if 't' in W:
        ev("()=>{const [x,z]=__game.sights.temple.altarAt;go(x+1.6,z+.3,-1.6)}"); sim(g,.4); doit(g,'Read the altar'); print('  ',toast()); ev("()=>{for(const q of __game.sights.temple.rel)S.done['rel_'+q.id]=1;S.relics()}"); sim(g,.2); doit(g,'Read the altar'); g.wait_for_timeout(300); shot(g,'zd',True)
        ev("()=>[...document.querySelectorAll('#rdA button')].find(b=>b.textContent==='Oil lamp').click()"); print('  ',ev("()=>document.getElementById('rdN').textContent"))
        for n in ['Painted jar','Dolphin tile','Silver coin','Oil lamp','Little bronze horse']: ev("n=>[...document.querySelectorAll('#rdA button')].find(b=>b.textContent===n).click()",n); print('  ',ev("()=>[document.getElementById('riddle').hidden,document.getElementById('rdQ').textContent,S.flags.favour]"))
    ev("()=>S.save()"); print('solved',ev("()=>Object.keys(__game.surv.done).filter(k=>/boon|gift/.test(k))"))
run(s,844,390,True,scale=1.5)
