"""The journal: what stays in the picture while it is open, and holding its button opens the map (SIDE=1 sideways)."""
from play import *
SIDE=os.environ.get('SIDE')
def fn(g):
    ev=g.evaluate; tour(g,.42); ev("()=>{window.G=__game;window.S=G.surv;S.save=()=>{};S.cast.look();S.done.journal=S.done.got_journal=1;S.panel&&S.closePanel();delete S.flags.maphold;G.input.set('touch');window.go=n=>{for(let i=0;i<n;i++)G.step(1/30)};go(20);G.render()}"); g.wait_for_timeout(500)
    B="()=>{const r=document.querySelector('#bDiary .disc').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"; x,y=ev(B)
    SEE="""()=>{const D=document.getElementById('diary').getBoundingClientRect(),o={};for(const q of ['#bDiary .disc','#bMenu','#bBug','#bars','#compass','#goal']){const e=document.querySelector(q),r=e.getBoundingClientRect();let v=1;for(let p=e;p;p=p.parentElement)v*=+getComputedStyle(p).opacity;o[q]=getComputedStyle(e).visibility==='visible'&&v>.9&&(r.bottom<=D.top+1||r.top>=D.bottom||r.right<=D.left+1||r.left>=D.right-1)}return o}"""
    def press(ms): g.mouse.move(x,y); g.mouse.down(); g.wait_for_timeout(ms); g.mouse.up(); ev("()=>go(3)"); g.wait_for_timeout(700); ev("()=>go(3)")
    st=lambda: ev("()=>[S.panel||'',S.diary.view||'']")
    press(80); q=ev(SEE); shot(g,('side_' if SIDE else 'up_')+'journal'); want=['#bDiary .disc','#bMenu','#bBug','#bars']+([] if SIDE else ['#compass','#goal']); ok('a tap opens it',st()[0]=='diary',st()); ok('and the bar stays, clear of the book',all(q[k] for k in want),q); ok('the button stays where it was',ev(B)==[x,y],ev(B))
    press(80); ok('another tap closes it',st()[0]=='',st()); first=st()[1]
    press(650); shot(g,('side_' if SIDE else 'up_')+'map'); ok('held: the map',st()==['diary','Map'],st()); press(80); ok('and the next tap opens the page from before',st()==['',first],st())
    press(80); ev("()=>S.diary.tab('Map')"); ev("()=>{delete S.flags.maphold;S.closePanel()}"); ok('she finds out by herself',ev("()=>S.flags.maphold===1"))
    press(80); r=ev("()=>{const r=document.getElementById('bMenu').getBoundingClientRect();return [r.x+17,r.y+17]}"); g.mouse.click(*r); ev("()=>go(3)"); g.wait_for_timeout(300); ok('settings open from the journal',st()[0]=='menu',st()); ev("()=>S.closePanel()"); ok('nothing left behind',not ev("()=>document.body.classList.contains('reading')")); done()
run(fn,*((725,331) if SIDE else (390,664)))
