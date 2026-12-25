# the pages about a horse as they look on her phone: Diary with nothing in it, with a history, and one line opened. SIZE=725x331 or 390x664
import os; os.environ['WHAT']=''
from ground import *
def fn(g):
    fresh_(g); ev=g.evaluate; n=os.environ.get('SIZE','725x331')
    T(g,"document.body.classList.remove('photo');G.input.mode='touch';document.documentElement.dataset.input='touch';document.body.dataset.input='touch';R.pos.set(P0[0],0,P0[1]);LU.pos.set(P0[0]+1.5,0,P0[1]+1.2);LU.yaw=2;S.diary.page.n=3"); go(g,1)
    T(g,"S.care.tab_='Diary';S.care.open(LU)"); go(g,.6); g.wait_for_timeout(200); shot(g,f'book_{n}_new')
    T(g,"S.closePanel();LU.kn={fear:1,char:1,like:1};LU.gr={f:.5,s:1,t:.4,h:0};LU.sc={wind:.45,jump:.2,feet:.75,bend:.1};LU.di=[[1,'I stayed on, and after that so did Luna.'],[3,'The first saddle. Four hops and a long look at it.'],[5,'Would not go another step. It’s a puddle. It’s this deep.'],[5,'Looked at puddles from far away, and breathed out.'],[6,'Friends. I think Luna decided that before I did.'],[8,'Luna picks the spot now. I only come along.']];LU.news=1;S.care.tab_='Care';S.care.open(LU)"); go(g,.6); g.wait_for_timeout(200); shot(g,f'book_{n}_care')
    T(g,"S.care.tab_='Diary';S.care.draw()"); g.wait_for_timeout(200); shot(g,f'book_{n}_list'); T(g,"document.querySelectorAll('#care .bk button')[1].click()"); g.wait_for_timeout(200); shot(g,f'book_{n}_how')
    T(g,"const e=document.querySelector('#care .scroll');e.scrollTop=e.scrollHeight"); g.wait_for_timeout(200); shot(g,f'book_{n}_history')
    T(g,"S.closePanel();S.diary.page.n=6;Object.assign(LU.bo,{d:.8,m:.9,st:0,x:.8});Object.assign(S.items,{bucket:1,salve:2,brush:1,grass:4,banana:2});S.bucket.level=1;S.care.tab_='Care';S.care.open(LU)"); go(g,.3); g.wait_for_timeout(200); shot(g,f'book_{n}_body')
    T(g,"S.closePanel();LU.huff=1;S.care.open(LU)"); go(g,.3); g.wait_for_timeout(200); shot(g,f'book_{n}_huff'); T(g,"LU.huff=0;S.closePanel();LU.bo.m=.9;S.items.pick=1;S.body.start(LU)"); go(g,3); [ (T(g,'G.input.lx=.05'),go(g,.05)) for _ in range(16)]; shot(g,f'book_{n}_hooves'); T(g,"S.body.done();S.care.tab_='Diary';S.care.open(LU)"); g.wait_for_timeout(200)
    T(g,"S.closePanel();S.items.journal=1;S.done.got_journal=1;S.ranch.openH=LU.id;S.toggleDiary();S.diary.tab('Herd')"); g.wait_for_timeout(300); shot(g,f'book_{n}_herd'); T(g,"S.closePanel();S.care.tab_='Diary';S.care.open(LU)"); g.wait_for_timeout(200)
    print('tabs fit',ev("()=>[...document.querySelectorAll('#care .tabbar button')].map(b=>[b.textContent,Math.round(b.getBoundingClientRect().width),b.scrollWidth>b.clientWidth+1])")); print('lines wider than the page',ev("()=>[...document.querySelectorAll('#care .scroll *')].filter(e=>e.scrollWidth>e.clientWidth+2&&e.clientWidth>0).length"))
if __name__=='__main__': run(fn,*map(int,os.environ.get('SIZE','725x331').split('x')),True,None,2)
