"""Her hands and the bow: nothing in hand as a choice (belt, bag, X, saved), and letting the string down without a shot: by a second finger, by sliding onto the button, X, on horseback, through her eyes. Sideways, or UP=1. out/bow_*.jpg"""
import os
from strips import *
BAD=[]; UP=os.environ.get('UP'); N='u' if UP else 's'
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
PTR="""()=>{window.G=__game;window.S=G.surv;window.R=G.rider;const el=n=>document.getElementById(n),at=(n)=>{const r=el(n).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
 window.fin=(t,n,to,id=7)=>{const [x,y]=Array.isArray(to)?to:at(to||n);el(n).dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',clientX:x,clientY:y}))};
 window.st=()=>[!!S.aiming,+(S.draw||0).toFixed(2),S.items.arrows,S.arrows.length]}"""
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev(PTR)
    ev("()=>{G.input.mode='touch';document.body.dataset.input='touch';Object.assign(S.items,{lasso:1,bow:1,arrows:6,axe:1,shovel:1,bucket:1,rod:1,glass:1,organ:1,coconut:2,stone:3,stick:1});S.tool='axe';S.flags.eased=0;const w=G.wide(62,168);R.pos.set(w[0],0,w[1]);G.camSet(1);R.yaw=1;LU.pos.set(w[0]+30,0,w[1])}"); go(g,1.5)
    # hands
    ev("()=>document.getElementById('bSwap').click()"); ev("()=>{fin('pointerdown','bSwap');fin('pointerup','bSwap')}"); go(g,.2); caps=ev("()=>[...document.querySelectorAll('#belt .cap')].map(e=>e.textContent)"); print('  ',caps); ok('the belt begins with hands',caps[:1]==['Hands'] and 'undefined' not in caps and len(caps)==12); g.wait_for_timeout(250); shot(g,f'bow_belt_{N}')
    b=ev("()=>{const r=document.getElementById('belt').getBoundingClientRect();return [r.left,r.top,innerWidth-r.right,innerHeight-r.bottom].map(Math.round)}"); ok('the belt fits',min(b)>=0,b)
    ev("()=>document.querySelector('#belt button').click()"); go(g,1); ok('nothing in hand',ev("()=>[S.tool,S.hands.tool]")==['hands',None],ev("()=>[S.tool,S.hands.tool]")); g.wait_for_timeout(250); shot(g,f'bow_hands_{N}'); r=ev("()=>{const r=document.getElementById('bSwap').getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [document.getElementById('bSwap').hidden,e?.closest('button')?.id]}"); ok('it can be changed again',r==[False,'bSwap'],r)
    ok('saved',ev("()=>{S.save();return JSON.parse(localStorage.getItem('riding-island.save')).tool}")=='hands')
    ev("()=>{S.tool='axe';S.toggle(true)}"); go(g,.2); t=ev("()=>{const b=[...document.querySelectorAll('.it')].find(e=>/Axe/.test(e.textContent));b?.click();return !!b}"); go(g,.2); t=ev("()=>{const b=[...document.querySelectorAll('#bag button')].find(e=>e.textContent=='Put away');b?.click();const r=[!!b,S.tool];S.open&&S.toggle(false);return r}"); ok('put away from the bag',t==[True,'hands'],t)
    # the string goes back
    def aim(txt,ride_=False):
        ev("()=>{S.tool='bow';S.items.arrows=6;S.arrows.length=0}"); go(g,.6); g.wait_for_timeout(300); ok(txt+': no button before',ev("()=>getComputedStyle(document.getElementById('bEase')).display")=='none')
        ev("()=>fin('pointerdown','bAct')"); go(g,.9); a=ev("()=>st()"); ok(txt+': drawn',a[0] and a[1]==1,a); return a
    aim('second finger'); g.wait_for_timeout(250); shot(g,f'bow_drawn_{N}'); r=ev("()=>{const a=document.getElementById('bEase').getBoundingClientRect(),L=[...document.querySelectorAll('.pad button,#bEye,#bMenu')].filter(e=>e.id!='bEase'&&!e.hidden&&getComputedStyle(e).display!='none'&&getComputedStyle(e).visibility!='hidden'&&+getComputedStyle(e).opacity>.1).filter(e=>{const b=e.getBoundingClientRect();return b.width&&Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2)<(a.width+b.width)/2-1}).map(e=>e.id);return [L,Math.round(innerWidth-a.right),Math.round(a.top)]}"); ok('lies on nothing',r[0]==[] and r[1]>=0 and r[2]>=0,r)
    ev("()=>{fin('pointerdown','bEase',null,9)}"); I=[]
    for i in range(6): go(g,.1); I.append(grab(g))
    sheet(f'bow_back_{N}',I,3,560); ev("()=>fin('pointerup','bEase',null,9)"); a=ev("()=>st()"); ok('no shot, no arrow lost',a==[False,0,6,0],a); print('   says',ev("()=>[...document.querySelectorAll('#think,#toast')].map(e=>e.textContent)"))
    go(g,1); ok('she waits until the thumb is off',ev("()=>st()")[0]==False); ev("()=>fin('pointerup','bAct')"); go(g,.3); ok('still no shot',ev("()=>st()")==[False,0,6,0])
    aim('slide'); ev("()=>fin('pointermove','bAct','bEase')"); go(g,.2); a=ev("()=>st()"); ok('it slackens under the thumb',a[0] and .3<a[1]<.7,a); ev("()=>{const r=document.getElementById('bAct').getBoundingClientRect();fin('pointermove','bAct',[r.x-60,r.y])}"); go(g,.6); a=ev("()=>st()"); ok('off it again: drawn',a[0] and a[1]==1,a)
    ev("()=>{fin('pointermove','bAct','bEase');fin('pointerup','bAct','bEase')}"); go(g,.7); a=ev("()=>st()"); ok('let go on it: no shot',a==[False,0,6,0],a)
    aim('a real shot'); ev("()=>fin('pointerup','bAct')"); go(g,.1); a=ev("()=>st()"); ok('it still shoots',a[2]==5 and a[3]==1,a); go(g,2)
    ev("()=>{S.opts.eyes=1}"); aim('her eyes'); g.wait_for_timeout(250); shot(g,f'bow_eyes_{N}'); ev("()=>fin('pointerdown','bEase',null,9)"); go(g,.7); a=ev("()=>st()"); ok('her eyes: let down',a==[False,0,6,0],a); ev("()=>{fin('pointerup','bEase',null,9);fin('pointerup','bAct');S.opts.eyes=0}"); go(g,.5)
    p=ev("()=>[R.pos.x,R.pos.z]"); mounted(g,p[0]+2,p[1],1); ok('up',ev("()=>G.mode")=='ride'); aim('on horseback'); g.wait_for_timeout(250); shot(g,f'bow_ride_{N}'); ev("()=>fin('pointerdown','bEase',null,9)"); go(g,.7); a=ev("()=>[...st(),G.mode]"); ok('on horseback: let down, still in the saddle',a==[False,0,6,0,'ride'],a); ev("()=>{fin('pointerup','bEase',null,9);fin('pointerup','bAct')}"); go(g,.3)
    # keys
    if not UP:
        ev("()=>{S.tool='bow'}"); g.keyboard.down('KeyE'); go(g,.9); go(g,.2); print('   prompt:',ev("()=>[document.getElementById('prompt').textContent,G.input.mode]")); a=ev("()=>st()"); ok('keys: drawn',a[0],a); g.wait_for_timeout(250); shot(g,'bow_keys'); g.keyboard.press('KeyX'); go(g,.7); a=ev("()=>[...st(),S.tool]"); ok('keys: X lets it down and changes nothing',a==[False,0,6,0,'bow'],a); g.keyboard.up('KeyE'); go(g,.3); ok('keys: no shot',ev("()=>st()")[2]==6); g.keyboard.press('KeyX'); go(g,.2); ok('keys: X alone changes to the next one on the belt',ev("()=>S.tool")=='shovel',ev("()=>S.tool"))
    print('problems',BAD)
run(fn,393 if UP else 725,671 if UP else 331,True,None,1.5)
