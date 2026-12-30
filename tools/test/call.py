"""The whistle button from afar: a tap whistles, holding it opens the menu; slide and let go, or tap; every trick from across the meadow; wait, walk with me, come."""
import sys,os,math; sys.path.insert(0,os.path.dirname(__file__))
import horses; from play import *
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(horses.SET); ev("()=>{A.forEach((h,i)=>{if(i>1)h.pos.x+=400});const w=G.rider.pos;LU.pos.set(w.x+5,0,w.z+27);LU.yaw=1;LU.tl={wait:3,heel:3,yes:3,rear:3,bow:3,hug:3,smile:1};A[1].pos.set(w.x-9,0,w.z+18);A[1].tl={wait:3,heel:3};document.body.dataset.input='touch';S.save=()=>{}}"); sim(g,.8)
    def think(): return ev("()=>document.getElementById('think').firstElementChild.textContent+' | '+document.getElementById('toast').textContent")
    b=ev("()=>{const r=document.getElementById('bWhistle').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"); print('dots on the button',ev("()=>document.getElementById('bWhistle').className")); shot(g,'w0')
    def down(): g.mouse.move(*b); g.mouse.down(); ev("()=>{G.input.mode='touch'}")
    down(); sim(g,.1); g.mouse.up(); sim(g,.2); ok('from afar a tap whistles',ev("()=>S.panel")!='call'); sim(g,.1); ev("()=>{S.c.setFriend(LU);G.input.tap.whistle=1}"); sim(g,.3); print('whistle:',ev("()=>[S.panel,LU.comeT>0]"),think()); ev("()=>{LU.comeT=0;const w=G.rider.pos;LU.pos.set(w.x+5,0,w.z+27)}"); sim(g,.3)
    down(); sim(g,.5); print('hold:',ev("()=>[S.panel,[...document.querySelectorAll('#call .grid4 button')].map(b=>b.textContent),[...document.querySelectorAll('#call .who button')].map(b=>b.textContent)]")); shot(g,'w1')
    q=ev("()=>{const b=[...document.querySelectorAll('#call .grid4 button')].find(b=>/Rear/.test(b.textContent)).getBoundingClientRect();return [b.x+b.width/2,b.y+20]}"); g.mouse.move(*q,steps=6); shot(g,'w2'); g.mouse.up(); sim(g,.1); print('slide and let go:',ev("()=>[S.panel,LU.act&&LU.act.k+LU.act.n]")); 
    for i in range(20):
        sim(g,.25)
        if ev("()=>LU.rearT>.9"): break
    print('  up after',round((i+1)*.25,1)); sim(g,.4); shot(g,'w3'); sim(g,4)
    def menu(t,who=None):
        if ev("()=>LU.pos.distanceTo(G.rider.pos)<9||A[1].pos.distanceTo(G.rider.pos)<9"): ev("()=>{const w=G.rider.pos;for(const h of [LU,A[1]])if(h.pos.distanceTo(w)<9){S.nature.end(h);h.pos.set(w.x+(h===LU?6:-9),0,w.z+17)}}"); sim(g,.3)
        down(); sim(g,.5); g.mouse.up(); sim(g,.1)
        if who: ev("w=>[...document.querySelectorAll('#call .who button')].find(b=>b.textContent.replace(/ [♀♂].*/,'')===w).click()",who)
        r=ev("t=>{if(S.panel!=='call')return 'NO MENU';const b=[...document.querySelectorAll('#call .grid4 button')].find(b=>b.textContent===t);b?.click();return !!b}",t); sim(g,.1); return r
    print('bow',menu('Bow'),ev("()=>LU.act&&LU.act.n")); sim(g,3.4); shot(g,'w4'); sim(g,3); print('hug',menu('Hug'),ev("()=>[S.call.H.name,LU.act&&LU.act.k+LU.act.n,A[1].act&&A[1].act.k+A[1].act.n,LU.jel,LU.motion.life.lie,LU.motion.life.lieW]"),think()); d=[]
    for i in range(16): sim(g,.5); d.append(ev("()=>LU.pos.distanceTo(G.rider.pos).toFixed(1)+' '+(LU.act?LU.act.k+(LU.act.t|0):LU.task?.k||'-')"))
    print('  comes closer',d); shot(g,'w5'); sim(g,8)
    print('second horse',menu('Wait',ev("()=>A[1].name")),ev("()=>A[1].act?.k"),think()); print('follow me',menu('Follow','Luna'),ev("()=>LU.act?.k")); ev("()=>{G.input.stick={id:1,x:0,y:0,dx:0,dy:-.9}}"); d=[]
    for i in range(8): sim(g,1); d.append(ev("()=>+LU.pos.distanceTo(G.rider.pos).toFixed(1)"))
    print(ev('()=>G.mode'),'  distance while walking',d,'the other waits',ev("()=>A[1].act?.k")); shot(g,'w6'); ev("()=>{G.input.stick=null}"); sim(g,1); print('come',menu('Come',ev("()=>A[1].name")),ev("()=>[A[1].comeT>0,A[1].act]"))
    ev("()=>{const w=G.rider.pos;LU.pos.set(w.x-14,0,w.z+4);G.camSet&&0;for(const k of ['no','hand','smile','spin','lie'])LU.tl[k]=3;S.nature.end(LU);A[1].pos.x+=300}"); sim(g,.3); down(); sim(g,.9); g.mouse.up(); sim(g,.1); shot(g,'w7'); print('all tricks fit',ev("()=>{const r=document.getElementById('call').getBoundingClientRect();return [r.left|0,r.top|0,r.right|0,r.bottom|0,innerWidth,innerHeight]}")); ev("()=>[...document.querySelectorAll('#call .grid4 button')].find(b=>b.textContent==='Lie down').click()"); sim(g,5); shot(g,'w8'); print('camera turned to it',ev("()=>[G.rider.yaw.toFixed(2)]")); g.mouse.move(400,150); sim(g,2)
    down(); sim(g,.5); g.mouse.up(); sim(g,.1); g.mouse.click(250,120); sim(g,.1); ok('a tap beside it closes it',not ev("()=>S.panel")); done()
if __name__=='__main__': run(fn,*((390,760) if 'tall' in sys.argv else (725,331)),True,None,1.7)
