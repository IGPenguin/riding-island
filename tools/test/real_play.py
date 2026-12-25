# real states of the game, not staged ones: riding, the bow, the rod, night. python3 live.py 390x844 TAG
from ph import *
import sys
def go(g):
    ev=g.evaluate; k=SIZES[SZ]; inset(g,k); frame(g,k); tour(g,.40); ride(g); ev(PREP); ev(DIARY); put(g,205,119,2.2); sim(g,1)
    ev("()=>{items({lasso:1,axe:1,torch:1,bow:1,arrows:6,banana:2,rod:1,wood:3});S.tool='axe'}")
    def sh(n,w=350):
        g.wait_for_timeout(w); ev("()=>{G.step(.016);G.render()}"); g.screenshot(path=f'{TAG}_{n}_{SZ}.jpg',type='jpeg',quality=88); a=[x for x in ev(AUDIT) if 'goal 21' not in x]; a and print(n,' | '.join(a[:12]))
    ev("()=>{G.input.tap.mount=1}"); sim(g,3.2); sh('ride0'); ev("()=>{G.camSet(LU.yaw);G.input.keys.add('KeyW');G.input.toggleGallop=true;G.input.mode='touch'}"); sim(g,3); sh('ride1'); ev("()=>{G.input.keys.clear();G.input.toggleGallop=false}"); sim(g,3); ev("()=>{G.input.tap.mount=1}"); sim(g,2.5)
    ev("()=>{S.tool='bow';put_()}") if 0 else ev("()=>{S.tool='bow';G.rider.pos.x+=9;S.hunt.cur=null}"); sim(g,.4); ev("()=>{G.input.lasso=true}"); sim(g,1.2); sh('bow'); ev("()=>{G.input.lasso=false}"); sim(g,1)
    ev("()=>{G.weather.tod=.97;G.weather.bake()}"); sim(g,.4); sh('night'); ev("()=>S.light()"); sim(g,.5); ev("()=>THINK_()") if 0 else ev("()=>S.c.think('That is my whole list, apart from sleep.',9000)"); sim(g,.5); sh('nthink')
    ev("()=>{S.toggle(true)}"); sh('nbag'); ev("()=>{S.toggle(false)}"); ev("()=>{G.weather.tod=.5;G.weather.kind='fog';G.weather.set('fog');G.weather.bake()}"); sim(g,.5); sh('fog')
    # the real rod, at the edge of the sea
    ev("""()=>{S.torchOn=false;S.tool='rod';G.weather.set('sun');G.weather.bake();const h=S.c;const P=G.rider.pos;}""")
    print(ev("""async()=>{const v=(document.querySelector('script[type=module]').src.split('v=')[1]||'');const I=await import('/src/island.js?v='+v);const a=.3;for(let r=I.shoreR(a)-8;r<I.shoreR(a)+3;r+=.4){G.rider.pos.set(Math.cos(a)*r,0,Math.sin(a)*r);G.rider.yaw=Math.atan2(Math.cos(a),Math.sin(a));G.camSet(G.rider.yaw);G.step(.03);if(S.fish.spot())return 'spot '+r}return 'none'}"""))
    ev("()=>{G.input.lasso=true;G.input.tap.act=1}"); sim(g,.7); sh('cast'); ev("()=>{G.input.lasso=false}"); sim(g,1.6); sh('wait'); print(ev("()=>S.fish.on"))
SZ=sys.argv[1]; TAG=sys.argv[2]; w,h=map(int,SZ.split('x')); run(go,w=w,h=h)
