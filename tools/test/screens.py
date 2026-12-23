# every screen a player sees, on both ways of holding the phone
from play import *
def go(g,tag):
    ev=g.evaluate; shot(g,tag+'0'); tour(g,.36); ride(g); ev("()=>{window.G=__game;window.S=G.surv;Object.assign(S.items,{shovel:1,axe:1,rod:1,torch:1,wood:7,boards:5,fronds:4,coconut:2,banana:3,meat:1,stone:4,cloth:2,organ:1,flower:6,carrot:3,arrows:9,bow:1,lasso:1,pic:1,fur:3});S.hunt.cur='home';LU.bond=60;S.hunt.got={oasis:1};S.diary.page.n=5;for(const k of ['camp','oasis','meadow','jungle'])S.seen[k]=1;S.seen.s_home=1;S.seen.s_arch=1;S.dirty=true}"); put(g,120,70,2.2); sim(g,2); ev("()=>G.camSet(LU.yaw+.3)"); sim(g,1); shot(g,tag+'1')
    ev("()=>{S.toggle(true)}"); g.wait_for_timeout(500); shot(g,tag+'2'); ev("()=>S.page('Make')"); g.wait_for_timeout(300); shot(g,tag+'3'); ev("()=>S.toggle(false)")
    for i,b in enumerate(ev("()=>{S.diary.open();return [...document.querySelectorAll('#diary button')].map(b=>b.id||b.textContent.slice(0,12))}")[:8]): print(i,b,end=' ')
    g.wait_for_timeout(600); shot(g,tag+'4'); n=ev("()=>[...document.querySelectorAll('#diary [role=tab],#diary .tab,#diary .tabs button')].length"); print('tabs',n)
    for i in range(1,min(n,6)): ev("i=>[...document.querySelectorAll('#diary [role=tab],#diary .tab,#diary .tabs button')][i].click()",i); g.wait_for_timeout(400); shot(g,tag+'d'+str(i))
    ev("()=>S.closePanel()"); g.wait_for_timeout(200)
    ev("()=>{G.input.tap.mount=1}"); sim(g,3); ev("()=>{G.camSet(LU.yaw);G.input.keys.add('KeyW');G.input.keys.add('ShiftLeft')}"); sim(g,3); shot(g,tag+'5'); ev("()=>G.input.keys.clear()")
which=sys.argv[1] if len(sys.argv)>1 else 'p'
if __name__=='__main__': run(lambda g: go(g,'rv_'+which), w=390 if which=='p' else 844, h=844 if which=='p' else 390, scale=1.5)
