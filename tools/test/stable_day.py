# a day at the stable: building it with the axe, what the button offers, evening, night, morning, letting them out, a storm
import sys; sys.argv=['x']
from strips import *
import horses
from stable_life import ready,cam
from stable_views import FLAT
LAB="()=>S.near?.label||document.getElementById('act')?.textContent"
def fn(g):
    ev=g.evaluate; I=[]; ready(g); T(g,"window.ACT=()=>S.actions?S.actions():null"); 
    # the axe: a second one is put up blow by blow
    T(g,"S.stable.drop(B);Object.assign(S.items,{wood:12,boards:0,fronds:8});S.tool='axe'"); ev(FLAT); go(g,.4); T(g,"S.stable.start()"); go(g,.3); print('mode',ev("()=>S.ranch.mode"),ev("()=>S.stable.ghost.visible")); I.append(grab(g)); T(g,"S.stable.action().run();window.B=S.stable.L[0]"); go(g,.5); T(g,"ME(1.2,4.4)"); go(g,.4)
    def press():
        return ev("()=>{const a=S.action();if(!a)return null;const l=a.label;a.run();return l}")
    for n in range(14):
        l=press(); go(g,1.2); print(n,l,ev("()=>[B.stage,B.hits,B.pop&&B.pop.n,S.items.wood,S.items.boards,S.items.fronds,document.getElementById('think').firstElementChild.textContent]"))
        if n in(0,1,3): I.append(grab(g))
        if n==5: T(g,"S.items.wood=20")
    ok('built, with a roof, stalls and doors',ev("()=>B.stage")==4); T(g,"ME(5,8,Math.PI-.3)"); go(g,.3); I.append(grab(g)); sheet('axe',I,3)
    # what the button says, from each place in front of the doors
    T(g,"S.items.grass=6;S.items.shovel=1;S.items.wood=0;B.st.forEach(q=>{q.h=0;q.hay=q.water=0});A.forEach((h,i)=>{if(i<4)HOR(h,-6+3*i,9,2)});A[3].wild=0")
    def at(x,z): T(g,f"ME({x},{z});S.busy=0;S.swing=0"); go(g,.1); return ev("()=>S.action()?.label")
    for i,c in enumerate([-3.8,-.9,2.0]): print('empty',[at(c+d,2.5) for d in(-1,0,1)])
    at(-.9,2.3); print(press(),ev("()=>[B.st.map(q=>q.h),A.slice(0,4).map(h=>h.act?.k)]")); go(g,.6); at(2.0,2.3); print(press()); go(g,.3)
    T(g,"window.LEAD=S.leads.take?1:0"); print('full?',ev("()=>S.stable.of(A[0])&&1"))
    T(g,"ME(-1,6)"); 
    for k in range(9): go(g,2); print(ev("()=>B.st.map((q,i)=>{const H=A.find(h=>h.id===q.h);return H?LOC(H):0})"))
    T(g,"B.st[1].dung=2;B.st[1].hay=0")
    for i,c in enumerate([-3.8,-.9,2.0]): print('home',[at(c+d,2.5) for d in(-1,0,1)])
    at(-.9,2.4); print(press()); I=[]
    for k in range(6): go(g,.5); I.append(grab(g))
    print('dung',ev("()=>[B.st[1].dung,S.items.dung]")); at(-1.9,2.5); print(press()); go(g,1); print('hay',ev("()=>[B.st[1].hay,S.items.grass]")); I.append(grab(g)); go(g,3); I.append(grab(g)); at(-.9,2.4); T(g,"B.st[1].dung=0"); print(press()); go(g,1.2); I.append(grab(g)); sheet('jobs',I,3)
    at(.1,2.4); print(press()); I=[]
    for k in range(8): go(g,1.2); I.append(grab(g))
    print(ev("()=>B.st.map((q,i)=>{const H=A.find(h=>h.id===q.h);return H?LOC(H):0})")); sheet('out',I,4,480)
    ok('two of them out in the morning, the stalls remember',ev("()=>B.st.filter(q=>q.h).length")>1)
    # it lay down, and she is far off with her back to it: it gets up and goes out all the same
    T(g,"window.L0=A.find(h=>h.id===B.st[0].h)||A[0];B.st[0].h=L0.id;G.weather.tod=.45;S.stable.put(L0,B,0);const L=L0.motion.life;L.lie=L.lieW=1;L0.act.p=5;L0.act.w=0;ME(0,75,0)"); t=0
    while t<60 and ev("()=>L0.act?.p===5"): go(g,1,ev("()=>B.yaw")); t+=1
    ok('a horse that nobody looks at gets up and leaves too',t<30,t)
    done()
if __name__=='__main__': run(fn,900,520,False,None,1)
