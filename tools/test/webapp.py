# started from the home screen of an iPhone: iOS begins with too little height (the clock is missing) and corrects it a moment later without a word.
# Chrome cannot cut the strip off, so this checks what makes iOS give it back, and that the picture, the buttons and the touches follow. One iPhone, or two with the word all, upright and sideways
from play import *
BAD=[]; ASK='@media(display-mode:standalone),(display-mode:fullscreen)'
def ok(what,yes,more=''): print('ok  ' if yes else 'BAD ',what,more); yes or BAD.append(what)
def app(r):
    a=r.fetch(); t=a.text(); ok('the page asks how it was started',t.count(ASK)==1); r.fulfill(response=a,body=t.replace(ASK,'@media all'))
def go(g):
    ev=g.evaluate; W,H,T=g.size; root="()=>{const e=document.documentElement,s=getComputedStyle(e);return [s.position,e.offsetHeight,innerHeight,s.overflowY]}"
    r=ev(root); ok('in a tab the page stays pinned',r[0]=='fixed' and r[1]==r[2],r)
    g.context.new_cdp_session(g).send('Emulation.setSafeAreaInsetsOverride',{'insets':{'top':T,'topMax':T,'bottom':34,'bottomMax':34}})
    g.add_init_script("Object.defineProperty(navigator,'standalone',{value:true});addEventListener('resize',e=>e.isTrusted&&e.stopImmediatePropagation(),true)"); g.route('**/index.html*',app); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=60000)  # iOS says nothing about the new height
    r=ev(root); ok('as an app it lies in the flow, a full screen tall',r[0]=='static' and r[1]==r[2] and r[3]=='hidden',r)
    tour(g); ev("()=>{document.body.dataset.input='touch';__game.input.mode='touch'}")
    see="()=>{const v=document.getElementById('view'),r=v.getBoundingClientRect(),c=__game.camera;return {box:[r.top,r.width,r.height],aspect:+c.aspect.toFixed(3),dots:+(v.width/v.height).toFixed(3)}}"
    whole="q=>{const e=document.querySelector(q),r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return [Math.round(r.top),Math.round(r.bottom),e.contains(document.elementFromPoint(x,y))]}"
    def fits(n,w,h):
        g.set_viewport_size({'width':w,'height':h}); g.wait_for_timeout(1200); sim(g,.3); s=ev(see); ok(f'{n}: the picture fills it',s['box']==[0,w,h] and abs(s['aspect']-w/h)<.004 and abs(s['dots']-w/h)<.004,s)
        for q in ('#bBag','#bAct','#bMenu'): b=ev(whole,q); ok(f'{n}: {q} is whole and under the finger',b[0]>=0 and b[1]<=h and b[2],b)
        shot(g,f'webapp_{w}x{h}')
    fits('late',W,H); fits('sideways',H,W); fits('upright again',W,H)
    g.touchscreen.tap(*ev("()=>{const r=document.getElementById('bBag').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")); sim(g,.3); ok('a tap opens the bag',ev("()=>!!__game.surv.open")); ev("()=>scrollTo(0,99)"); ok('nothing scrolls',ev("()=>scrollY")==0); print('    ',ev("async()=>(await import('./src/screen.js')).sizes?.()"))
for w,h,t in ((393,852,59),(390,844,47))[:1+('all' in sys.argv)]:
    def one(g): g.size=(w,h,t); go(g)
    run(one,w,h-t,scale=2)
print('problems',BAD); sys.exit(len(BAD)>0)
