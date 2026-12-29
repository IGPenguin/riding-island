# getting to know a horse: every step of trust once, with its card, its line in the diary, and what changes with it
from strips import *
def s(g):
    ev=g.evaluate; setup(g); T(g,"S.save=()=>{};document.body.classList.remove('photo');LU.bond=0;LU.di=[];S.diary.page.n=3;S.flags.hbook=1;S.c.setFriend(LU);R.pos.set(246,0,54);LU.pos.set(248,0,55)"); go(g,.5); ok=[]
    for k,(need,name) in enumerate([(10,'warming to me'),(34,'is my friend'),(68,'steady with me'),(110,'trusts me'),(150,'knows my mind')],1):
        T(g,f"S.hush();S.bond.day={{}};LU.bond={need}-1;S.bond.add(LU,1,'pet')"); 
        for _ in range(12):
            go(g,.4); g.wait_for_timeout(120)
            if name in ev("()=>document.getElementById('card').innerText.toLowerCase()"): break
        card=ev("()=>document.getElementById('card').innerText.replace(/\\s+/g,' ')"); ok.append(name in card.lower()); print(k,LV(g),card[:150])
        if k in(1,5): shot(g,f'bond{k}')
        T(g,"S.hush()"); g.wait_for_timeout(500)
    print('diary',ev("()=>LU.di")); T(g,"LU.pen=0;R.pos.set(LU.pos.x+16,0,LU.pos.z)"); go(g,6); print('comes along by itself: distance',ev("()=>+LU.pos.distanceTo(R.pos).toFixed(1)")); print('all five cards shown' if all(ok) else 'PROBLEM: a card is missing',ok)
def LV(g): return g.evaluate("async()=>(await import('/src/bond.js')).level(LU)")
if __name__=='__main__': run(s,725,331,True)
