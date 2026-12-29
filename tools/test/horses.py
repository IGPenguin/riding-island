"""What horses do by themselves: every act once, with a picture and whether it ran to its end."""
import sys,os,math; sys.path.insert(0,os.path.dirname(__file__))
from play import *
SET="""()=>{window.G=__game;window.S=G.surv;const L=G.herd.filter(h=>h!==LU).slice(0,5);window.A=[LU,...L];const w=G.wide(200,86);A.forEach((h,i)=>{h.wild=false;h.tame=true;h.name=h.name||['Luna','Amber','Shadow','Ember','Dune','Rusty'][h.id-1]||'X'+h.id;h.bond=60;h.dirt=.3;h.fed=.8;h.age=3;h.first=0;h.greet=0;if(!h.tk){h.tack({});G.scene.add(h.reins)}h.fearT=9999;h.miss=0;h.itT=999;h.pos.set(w[0]+(i?40+i*6:4),0,w[1]+(i?30:3));h.home=h.pos.clone();h.speed=0});G.rider.pos.set(w[0],0,w[1]);G.rider.yaw=0;G.camSet(0);S.nature.cool=999;Object.assign(S.items,{carrot:4,banana:3});G.input.mode='touch'}"""
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev(SET); sim(g,1); print('characters',ev("async()=>{const N=await import('/src/nature.js');return A.map(h=>[h.id,h.name,N.nature(h).c,N.nature(h).like,N.nature(h).spot,N.nature(h).fear].join(' '))}"))
    def pic(n,H='LU',side=1,d=3.6,h=1.7,fov=46):
        p=ev("H=>{const h=eval(H);return [h.pos.x,h.pos.y,h.pos.z,G.rider.pos.x,G.rider.pos.z]}",H); mx,mz=(p[0]+p[3])/2,(p[2]+p[4])/2; a=math.atan2(p[0]-p[3],p[2]-p[4])+math.pi/2*side; close(g,'h_'+n,[mx,p[1]+1.2,mz],[mx+math.sin(a)*d,p[1]+h,mz+math.cos(a)*d],fov)
    def act(k,H='LU',at=(3,-3),T=20,snap=None,more='{}',side=1,d=3.6):
        ev("([k,H,x,z,m])=>{const h=window.HH=eval(H);if(h.act)S.nature.end(h);const R=G.rider;R.speed=0;h.pos.set(R.pos.x+x,0,R.pos.z+z);h.pos.y=G.land.height(h.pos.x,h.pos.z);h.speed=0;h.arrived=0;h.rearT=-1;h.motion.life.lieW=0;h.motion.life.lie=0;h.motion.life.act=null;document.getElementById('think').firstElementChild.textContent='';S.nature.give(h,{k,T:60,...eval('('+m+')')})}",[k,H,at[0],at[1],more]); sim(g,.05)
        done=None; words=set()
        for i in range(int(T*4)):
            sim(g,.25); w=ev("()=>document.getElementById('think').firstElementChild.textContent"); w and words.add(w)
            if snap and abs(i*.25-snap)<.13: pic(k,'HH',side,d)
            if ev("()=>!HH.act"): done=round((i+1)*.25,1); break
        k=='camp' or ok(k+' comes to its end',done); print(k.ljust(8),'done after' if done else 'STILL GOING',done or ev("()=>JSON.stringify({...HH.act,o:0,snake:0,m:0,hat:!!HH.act.hat})"),'|',' / '.join(words)[:150])
    act('greet',at=(9,8),snap=6.5); act('nudge',at=(-4,2),snap=7); act('pillow',at=(3,-4),T=30,snap=12,d=3)
    ev("()=>{G.surv.items.carrot=4}"); act('thief','A.find(h=>h.id===6)||A[1]',at=(3,-4)); print('  carrots left',ev("()=>S.items.carrot"))
    act('hat','A.find(h=>h.id===6)||A[1]',at=(-3,-4),T=60,snap=9,d=8); print('  hat back',ev("()=>G.rider.hat.visible"))
    ev("()=>{const w=G.rider.pos;S.toss.drop('coconut',new G.V(w.x+6,G.land.height(w.x+6,w.z+4)+.3,w.z+4),new G.V())}"); sim(g,2); act('ball','A.find(h=>h.id===6)||A[1]',at=(3,3),T=50,snap=12,more="{m:S.nuts.at(-1).m}",d=7)
    act('zoom',at=(8,8),T=20,snap=5,d=16); act('rub',at=(6,6),T=40,snap=14,more="S.nature.tree(LU)||{}",d=6); act('nap',at=(4,3),T=40,snap=12,more="{T:20}",d=5)
    ev("()=>{const w=G.rider.pos;S.nature.water&&0;}"); ev("()=>{LU.jel=1;LU.jelBy='Amber'}"); act('sulk',at=(0,3.5),T=20,snap=6,more="{T:12}",d=5); ev("()=>{S.nature.kind(LU,1)}"); print('  forgiven',ev("()=>[LU.jel,document.getElementById('think').firstElementChild.textContent]"))
    act('roll',at=(5,3),T=30,snap=8,d=6)
    ev("()=>{const w=G.rider.pos;S.place('fire',w.x+5,w.z-2,0,90);S.place('bed',w.x+2,w.z-3,0,0);G.weather.tod=.92;G.weather.bake()}"); sim(g,.3); act('camp',at=(9,5),T=30,snap=26,more="S.nature.bedSpot(S.builds.at(-1),LU)",d=6)
    print('morning',ev("()=>{const b=S.builds.at(-1);G.weather.tod=.3;G.weather.bake();const f=S.nature.morning(b);S.nature.woke(f);return [f&&f.name,f&&f.act&&f.act.k,f&&+Math.hypot(f.pos.x-b.x,f.pos.z-b.z).toFixed(2)]}")); sim(g,1.2); p=ev("()=>{const b=S.builds.at(-1);return [b.x,b.G.position.y,b.z]}"); close(g,'h_morning',[p[0],p[1]+.8,p[2]],[p[0]+3.2,p[1]+1.9,p[2]+3.6],50); print('  said',ev("()=>document.getElementById('think').firstElementChild.textContent"))
    print('water',ev("()=>{const w=G.wide(30,40);let k=0;for(let r=40;r<330;r+=6)for(let a=0;a<6.3;a+=.2){LU.pos.set(Math.cos(a)*r,0,Math.sin(a)*r);const q=S.nature.water(LU);if(q){k=q;break}if(k)break}window.W=k;return !!k}"))
    ev("()=>{G.rider.pos.set(W.x+3,0,W.z+1)}"); act('drink',at=(4,4),T=60,snap=14,more="W",d=6)
    ev("()=>{G.rider.pos.set(LU.pos.x+8,0,LU.pos.z)}"); sim(g,.5)
    # out riding: the friend comes along
    ev("()=>{const B=A.find(h=>h.id===6)||A[1];window.B=B;B.pos.set(LU.pos.x+7,0,LU.pos.z+6);B.bond=60;G.rider.pos.set(LU.pos.x+.9,0,LU.pos.z);G.input.tap.mount=1}"); sim(g,3); ev("()=>{G.input.stick={id:1,x:0,y:0,dx:0,dy:-1}}"); far=[]
    for i in range(14): sim(g,1); far.append(ev("()=>[Math.round(B.pos.distanceTo(LU.pos)),B.act?.k||'-'].join('')"))
    print('riding out',ev("()=>G.mode"),far); shot(g,'h_tag')
if __name__=='__main__': run(fn,844,390,True,None,1.3)
