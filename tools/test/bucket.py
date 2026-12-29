# the bucket: carried, filled, poured into a tub, thrown over a horse
import sys; sys.argv=['x']
from strips import *
from stable_life import ready
def fn(g):
    ev=g.evaluate; ready(g); T(g,"S.items.bucket=1;S.tool='bucket';S.bucket.level=.8;S.items.shovel=0;S.items.axe=0;ME(8,9,1)"); go(g,1); I=[]
    for a in(0,.8,1.6,-1.6): rcam(g,[0,.85,0],a,2.9,.25,36); I.append(grab(g))
    stick(g,.45); go(g,1.2)
    for a in(.9,1.6): go(g,.22); rcam(g,[0,.85,0],a,2.9,.25,36); I.append(grab(g))
    stick(g,1,True); go(g,1.5)
    for a in(.9,1.6): go(g,.16); rcam(g,[0,.85,0],a,2.9,.25,36); I.append(grab(g))
    stick(g,None); go(g,1); sheet('carry',I,4)
    # at the tub
    T(g,"HOR(A[0],-3.8,.58);S.stable.put(A[0],B,0);A[0].name='Luna';B.st[0].water=.1;ME(-2.8,2.9)"); go(g,.4); print(ev("()=>S.action()?.label")); T(g,"S.action().run()"); I=[]
    for k in range(8): go(g,.27); rcam(g,[0,1,.3],1.9 if k%2 else -1.0,2.9,.3,38); I.append(grab(g))
    print('tub',ev("()=>[B.st[0].water,S.bucket.level,B.st[0].hay]")); go(g,.6); sheet('pour',I,4)
    # over a muddy horse
    T(g,"S.bucket.level=1;window.K=A[1];ME(9,10,.5);const w=G.wide(200,86);R.pos.set(w[0],G.land.height(...w),w[1]);R.yaw=0;K.pos.set(w[0]+.3,0,w[1]+2.6);K.yaw=1.5;K.dirt=.9;K.act=null;K.name='Amber'"); go(g,.3); print(ev("()=>S.action()?.label"),ev("()=>K.dirt")); T(g,"const a=S.action();a&&/Wash/.test(a.label)?a.run():S.bucket.wash(K)"); I=[]
    for k in range(8): go(g,.2); rcam(g,[0,1,.6],-1.5,4.2,.4,40); I.append(grab(g))
    g.wait_for_timeout(600)
    for k in range(3): go(g,.5); g.wait_for_timeout(500)
    for k in range(4): go(g,.2); g.wait_for_timeout(180); rcam(g,[0,1,.6],-1.5,4.2,.4,40); I.append(grab(g))
    print('horse',ev("()=>[K.dirt,+K.wet.toFixed(2),document.getElementById('think').firstElementChild.textContent]")); sheet('wash',I,4)
    # at a pond
    print(ev("""()=>{let k=null;for(let r=40;r<330&&!k;r+=4)for(let a=0;a<6.3;a+=.1){const x=Math.cos(a)*r,z=Math.sin(a)*r;const f=S.drink.find(x,z,a,.6,1.6,1.1);if(f&&G.land.height(x,z)>0&&S.c.surface(x,z).water<G.land.height(x,z)){k=[x,z,Math.atan2(f.x-x,f.z-z)];break}}if(!k)return 'no pond';R.pos.set(k[0],G.land.height(k[0],k[1]),k[1]);R.yaw=k[2];G.camSet(R.yaw);S.food=.6;return k}""")); go(g,.4); print(ev("()=>S.action()?.label")); T(g,"S.action().run()"); I=[]
    for k in range(8): go(g,.26); rcam(g,[0,.8,.4],1.7 if k%2 else -.9,2.9,.35,38); I.append(grab(g))
    ok('filled at a pond',ev("()=>S.bucket.level")>.9); ok('the horse is clean and wet',ev("()=>K.dirt<.3&&K.wet>.5")); ok('the tub is full',ev("()=>B.st[0].water")>.6); sheet('fill',I,4)
    done()
if __name__=='__main__': run(fn,480,400,False,None,1)
