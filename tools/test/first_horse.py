from play import *
import sys
run_=len(sys.argv)>1 and sys.argv[1]=='run'
def fn(g):
    ev=g.evaluate; ev("()=>{window.G=__game;window.S=G.surv;window.C=S.cast;S.intro=()=>{S.rest.waking=true;S.rest.t=-.2};G.begin()}"); sim(g,6); time.sleep(3); 
    st=lambda: ev("()=>{const h=G.herd.find(h=>h.id===1),p=G.rider.pos;return {d:+Math.hypot(h.pos.x-p.x,h.pos.z-p.z).toFixed(1),nerve:+(h.nerve||0).toFixed(2),bolt:+(h.bolt||0).toFixed(1),sp:+h.speed.toFixed(1),rs:+G.rider.speed.toFixed(1),greet:h.greet,trot:h.trot,calm:+(h.calmed||0).toFixed(0),act:S.action()?.label,say:document.getElementById('think').classList.contains('on')?document.getElementById('think').textContent:''}}")
    print(st()); sim(g,9); print('grazing',st()); shot(g,'fh0')
    aim="()=>{const h=G.herd.find(h=>h.id===1),p=G.rider.pos;G.camSet(Math.atan2(h.pos.x-p.x,h.pos.z-p.z))}"
    def approach(runit,n=60,stop=2.2):
        ev("r=>{G.input.keys.add('KeyW');r&&G.input.keys.add('ShiftLeft')}",runit)
        for i in range(n):
            ev(aim); sim(g,.5); s=st()
            if s['bolt']>0 or s['d']<stop: break
        ev("()=>G.input.keys.clear()"); return i*.5,s
    if run_:
        print('RUN',approach(True)); sim(g,.6); shot(g,'fh1'); time.sleep(1.1)
        for i in range(8): sim(g,2); print('  ',st())
        shot(g,'fh2')
        ev("()=>{const h=G.herd.find(h=>h.id===1),p=G.rider.pos,a=Math.atan2(p.x-h.pos.x,p.z-h.pos.z);p.x=h.pos.x+Math.sin(a)*22;p.z=h.pos.z+Math.cos(a)*22}")
    print('WALK',approach(False)); shot(g,'fh3'); ev("()=>{G.input.tap.act=1}"); sim(g,.7); shot(g,'fh4'); sim(g,1); time.sleep(.2); print(st()); shot(g,'fh5')
    ev("()=>{G.input.tap.mount=1}"); sim(g,3); print(ev("()=>[G.mode,G.combo?.type,S.flags]")); shot(g,'fh6')
run(fn)
