from play import *
import sys
W,H=(390,844) if 'p' in sys.argv[1:] else (844,390); P='op' if W<H else 'ol'
def act(g):
    g.evaluate("()=>{__game.input.q?.add?.('act');__game.input.press?.('act')}")
def fn(g):
    G=lambda e:g.evaluate(f"()=>{{const G=__game,S=G.surv,C=S.cast;return {e}}}")
    sim(g,.3); shot(g,P+'0'); g.evaluate("()=>__game.begin()"); time.sleep(1.2); g.screenshot(path=f'out/{P}1.jpg',type='jpeg'); time.sleep(4.2)
    for i in range(3): sim(g,1.2); shot(g,f'{P}2{i}')
    sim(g,2); time.sleep(1.2); sim(g,.3); shot(g,P+'3')
    print('mode',G('[G.mode,!!S.rest,S.busy,C.up,[...document.body.classList].join(" "),document.getElementById("think").textContent]'))
    time.sleep(3.8); sim(g,.5); shot(g,P+'4'); print(G('document.getElementById("think").textContent'), G('S.c.herd().map(h=>[h.id,h.first,h.pos.x|0,h.pos.z|0,C.meet])'))
    def goto(e,off=1.4,sp=None):
        g.evaluate("([e,off])=>{const G=__game,S=G.surv,C=S.cast;let q=eval(e);if(!Array.isArray(q))q=[q.x,q.z];const [x,z]=q,l=Math.hypot(x,z);const p=G.rider.pos;const a=Math.atan2(p.x-x,p.z-z);p.x=x+Math.sin(a)*off;p.z=z+Math.cos(a)*off;G.rider.yaw=a+Math.PI;G.rider.speed=0;G.camSet(a+Math.PI-.5)}",[e,off]); sim(g,.6)
    def do(n=1.6):
        l=G("document.getElementById('bAct').textContent"); g.evaluate("()=>{__game.input.tap.act=1}"); sim(g,n); return l
    snap=lambda n: (g.evaluate("()=>{window.G=__game;window.S=G.surv;window.C=S.cast}"),shot(g,P+n))
    th=lambda: g.evaluate("()=>[document.getElementById('think').classList.contains('on'),document.getElementById('think').textContent]")
    goto('C.axeAt'); snap('5'); print('act',do(.6)); sim(g,1); print(G('Object.keys(S.done).join()')); time.sleep(.3); snap('6'); time.sleep(5)
    goto('C.palm',1.5); g.evaluate("()=>{__game.input.ly=-.25}"); snap('7'); print('act',do(.7),th()); snap('8'); sim(g,1.6); snap('9'); goto('C.ropeXZ',1.5); print('act',do(.8)); print(G('Object.keys(S.done).join()')); time.sleep(5)
    goto('C.bookAt',1.5); snap('a'); print('act',do(.8)); time.sleep(.4); snap('b'); time.sleep(5.6)
    goto('C.hatAt',1.7); snap('c'); print('act',do(.8)); time.sleep(5)
    goto('C.boxes[0]',1.7); snap('d'); 
    for i in range(3): print('chop',do(.5)); snap('e%d'%i); sim(g,1.1)
    snap('f'); print('act',do(.8)); print(G('Object.keys(S.done).join()')); time.sleep(.3); snap('g'); time.sleep(5)
    goto('C.boxes.find(b=>b.id=="compass")',1.7); 
    for i in range(3): do(1.6)
    snap('h'); print('act',do(.8)); time.sleep(5); sim(g,.5); snap('i'); print(G('[C.count,Object.keys(S.done).join()]'))
fn_=fn
if __name__=='__main__': run(fn,W,H)
