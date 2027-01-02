"""Nothing on the head of a horse that is free at home, a halter or bridle as soon as she needs it, and on all the time out on a trip: out/headgear_*.jpg"""
from play import *
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g)
    ev("""()=>{window.G=__game;window.S=G.surv;const s=S.togs,h0=s.home.bind(s);window.AT=null;s.home=H=>AT===null?h0(H):AT;G.input.poll=()=>{G.input.x=G.input.y=0;G.input.gallop=false};const y=(x,z)=>G.land.height(x,z);
      window.on=()=>[LU.uTk.value.z>0,LU.reins.visible,LU.knot.visible||LU.bits.visible];window.all=v=>on().every(q=>q===v);window.sec=n=>{for(let i=0;i<n*30;i++)G.step(1/30)};window.me=(d)=>{G.rider.pos.set(LU.pos.x+d,y(LU.pos.x+d,LU.pos.z),LU.pos.z)};
      for(const h of G.herd)if(h!==LU)h.pos.set(200,y(200,0),0);LU.pos.set(-300,y(-300,-150),-150);LU.home.copy(LU.pos);LU.bond=90;LU.fed=1;LU.stay=()=>{LU.act=null;LU.comeT=0;LU.arrived=9;LU.speed=0}}""")
    def pic(n): ev("()=>{document.getElementById('hud').style.visibility='hidden';const c=G.camera,p=LU.pos,a=LU.yaw+.9;c.position.set(p.x+Math.sin(a)*2.7,p.y+1.9,p.z+Math.cos(a)*2.7);c.lookAt(p.x+Math.sin(LU.yaw)*.7,p.y+1.4,p.z+Math.cos(LU.yaw)*.7);c.fov=42;c.updateProjectionMatrix();c.updateMatrixWorld()}"); shot(g,'headgear_'+n)
    ok('out on a trip it stays on, close by and far away',ev("()=>{AT=false;me(1.5);S.leads.take(LU);sec(.3);S.leads.freeAll();LU.stay();const o=[];for(const d of [1.5,6,30,90]){LU.held=0;me(d);LU.stay();sec(1);o.push(!LU.off&&LU.uTk.value.z>0)}me(1.5);LU.stay();sec(1.5);return all(true)&& o.every(q=>q)}"),ev('()=>on()')); pic('trip')
    ok('at home it waits while she is about',ev("()=>{AT=true;LU.held=20;me(1.5);LU.stay();sec(1);return all(true)}")); ok('it does not vanish before her eyes',ev("()=>{LU.held=0;me(6);LU.stay();sec(1);return all(true)}"))
    ok('her hand takes it off',ev("()=>{me(1.4);S.busy=0;S.hands.reach=null;LU.held=0;LU.stay();const n=S.hands.n;G.step(1/30);return all(false)&&S.hands.n>n}"),ev('()=>on()')); ev("()=>sec(.6)"); pic('free')
    ok('leading puts it on',ev("()=>{S.leads.take(LU);G.step(1/30);return all(true)}")); pic('led'); ok('so does her bridle',ev("()=>{LU.tack({b:1});G.step(1/30);return LU.bits.visible&&!LU.knot.visible&&LU.uTk.value.z===2}"))
    ok('off at the door of its box, and not before',ev("()=>{S.leads.freeAll();me(7);LU.stay();LU.act={k:'stall',p:0};const f=S.togs.dress(LU,.03,true);LU.act.p=1;const t=S.togs.dress(LU,.03,true);LU.act=null;return f===true&&t===false}"))
    ok('mounting puts it on, riding keeps it',ev("()=>{LU.stay();me(1.2);G.input.tap.mount=1;sec(3);return G.mode==='ride'&&all(true)}"),ev('()=>[G.mode,on()]')); ev("()=>{G.input.tap.mount=1;sec(3)}")
    ok('saved as it is, either way',ev("()=>{const r=()=>{S.save();return JSON.parse(localStorage.getItem('riding-island.save')).horses.find(h=>h.id===1).hg};LU.inHand(false);const a=r();LU.inHand(true);return a===0&&r()===1}"))
    done()
if __name__=='__main__': run(fn,700,430)
