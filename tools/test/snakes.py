"""Snakes: it warns, it goes; cornered it turns; hunted with the axe; meat and skin"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
import horses; from play import *
def fn(g):
    ev=g.evaluate; tour(g,.36); ride(g); ev(horses.SET); ev("()=>{S.save=()=>{};A.forEach(h=>h.pos.x+=60);S.items.axe=1;S.items.meat=0;const k=G.wild.snakes[0];window.K=k;for(const q of G.wild.snakes)if(q!==k)q.p.x+=2000;k.s=1.2;k.want=1;k.coil=1;const h=k.p;G.rider.pos.set(h.x-3.6,0,h.z);G.rider.yaw=Math.PI/2;G.camSet(Math.PI/2)}"); sim(g,.4)
    P=lambda n,r=1.9,h=.75,f=40: close(g,n,ev("()=>[K.p.x,K.p.y||G.land.height(K.p.x,K.p.z),K.p.z]"),ev("([r,h])=>[K.p.x-r*.4,G.land.height(K.p.x,K.p.z)+h,K.p.z+r]",[r,h]),f)
    ev("()=>{K.p.y=G.land.height(K.p.x,K.p.z)}"); L=[]
    for i in range(16):
        sim(g,.5); L.append(ev("()=>[Math.hypot(K.p.x-G.rider.pos.x,K.p.z-G.rider.pos.z).toFixed(1),K.coil.toFixed(1),K.v.toFixed(1),(K.run||0)>0?'run':'']"));
        if i==0: ev("()=>{K.p.y=G.land.height(K.p.x,K.p.z)}"); P('k0')
        if L[-1][3] and 'k1' not in globals(): globals()['k1']=1; sim(g,.7); ev("()=>{K.p.y=G.land.height(K.p.x,K.p.z)}"); P('k1',2.4,1.1)
    print(' '.join('/'.join(a) for a in L)); print('said',ev("()=>Object.keys(S.flags).filter(k=>/snake/.test(k)).join(' ')"))
    # hunt it
    n=0
    for i in range(12):
        ev("()=>{const a=K.yaw+Math.PI;G.rider.pos.set(K.p.x+Math.sin(a)*1.35,0,K.p.z+Math.cos(a)*1.35);G.rider.yaw=K.yaw;S.sting=0}"); sim(g,.06); b=ev("()=>S.action()?.label"); 
        if b!='Strike the snake': print('button',b); sim(g,.3); continue
        ev("()=>S.action().run()"); sim(g,.40); 
        if n==0: ev("()=>{K.p.y=G.land.height(K.p.x,K.p.z)}"); P('k2',2.6,1.3,50)
        n+=1; sim(g,.9)
        if ev("()=>!!K.dead"): break
    print('strikes',n,'dead',ev("()=>K.dead")); sim(g,1.2); P('k3'); print('button',ev("()=>S.action()?.label")); ev("()=>S.action()?.run()"); sim(g,.8); ok('one snake, some meat and a skin',ev("()=>S.items.meat>0&&S.items.skin>0")); print('meat',ev("()=>[S.items.meat,S.items.skin]"),ev("()=>document.getElementById('think')?.textContent||''")); shot(g,'k4',True)
    # stones
    ev("()=>{const k=G.wild.snakes[1];k.p.x-=2000;window.K=k;const T=S.toss}"); done()
if __name__=='__main__': run(fn,1000,700,False,None,1.3)
