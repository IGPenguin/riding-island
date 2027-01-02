"""What five landmarks leave her, the blankets that are sewn or picked up, and saves from before. Pictures: keep_*.jpg"""
from play import *
def main(g):
    ev=g.evaluate; tour(g,.42); ride(g)
    ev("""()=>{window.G=__game;window.S=G.surv;window.K=S.keepsakes;window.at=(x,z)=>{G.rider.pos.set(x,0,z);G.step(1/30)};for(const k in S.done)if(/^(left|boon|gift)_/.test(k))delete S.done[k];for(const k in S.cloths)delete S.cloths[k];for(const k of ['spiralstone','ochre','bonecomb','redbead','seashoes'])delete S.items[k];delete S.flags.favour}""")
    # old saves
    ok('nobody is painted who was never painted',g.evaluate("()=>__game.herd.every(H=>H.sign||H.uSign.value.w===0)"))
    ev("()=>{S.done.boon_cave=1;S.flags.favour=1;K.old()}"); ok('a place solved long ago gives its thing',ev("()=>S.items.ochre===1&&S.items.seashoes===1&&!S.items.redbead"))
    ev("()=>{S.items.ochre=0;K.old()}"); ok('only once',ev("()=>!S.items.ochre")); ev("()=>{for(const k of ['stones','cave','bones','arch','temple']){delete S.done['left_'+k]}for(const k of ['spiralstone','ochre','bonecomb','redbead','seashoes'])S.items[k]=0;for(const k of ['stones','cave','bones','arch','temple'])K.give(k)}"); ok('all five',ev("()=>['spiralstone','ochre','bonecomb','redbead','seashoes'].every(k=>S.items[k]===1&&S.about(k).note)")); ok('no blanket with them',ev("()=>Object.keys(S.cloths).length===0"))
    # the blanket in the house
    ev("()=>{const q=G.sights.spots.home.gift;S.done.oldsaddle=1;at(q.x+.7,q.z+.7)}"); sim(g,.3); ok('it lies on the table',ev("""()=>{let run=0;window.takeIt=()=>run();S.boons.actions((x,z,r,l,f)=>{if(l==='Take the blanket'&&Math.hypot(G.rider.pos.x-x,G.rider.pos.z-z)<r)run=f},G.rider.pos);return S.boons.cloth.visible&&!!run}"""))
    p=ev("()=>{const q=G.sights.spots.home.gift;return [q.x,q.y,q.z]}"); close(g,'keep_home',p,[p[0]+.7,p[1]+.75,p[2]+.9],45)
    ev("()=>takeIt()"); sim(g,1.5); g.wait_for_timeout(300); sim(g,.2); ok('and is hers',ev("()=>S.cloths[1]===1&&!S.boons.cloth.visible"))
    # sewn
    ev("()=>{Object.assign(S.items,{cloth:9,blueberry:9,grass:20,coal:9,sunflower:9})}"); import_="async i=>S.craft({id:'rug'+i,g:'Horse',cloth:i,need:(await import('./src/sights.js')).SEWN[i]})"
    for i in (2,3,4,5): ev(import_,i)
    ok('four are sewn',ev("()=>[2,3,4,5].every(i=>S.cloths[i])&&S.items.cloth===1"),ev("()=>[S.cloths,S.items.cloth]"))
    # on the horse
    ok('nobody is painted unasked',ev("()=>G.herd.every(h=>!h.sign&&!h.bead)"))
    ev("()=>{at(G.rider.pos.x+14,G.rider.pos.z+16);LU.pos.set(G.rider.pos.x+2,0,G.rider.pos.z);LU.speed=0;LU.cloth=-1;LU.tack({c:-1,s:0,b:0});K.bead(LU)}"); sim(g,.3)
    ok('paint is not free',ev("()=>{for(const k of ['rose','ash','coal','sunflower','blueberry','mushroom','glowbrush'])S.items[k]=0;return K.sign(LU,1,0)===false&&!LU.sign}"))
    ev("()=>Object.assign(S.items,{rose:2,ash:1,coal:1,sunflower:1,blueberry:3,mushroom:2,glowbrush:1})")
    for n,k in ((1,0),(2,3),(3,4),(1,1)):
        ok(f'colour {k}',ev("([n,k])=>K.sign(LU,n,k)",[n,k])); sim(g,1.2); q=ev("()=>{const H=LU,s=Math.sin(H.yaw),c=Math.cos(H.yaw),w=(x,y,z)=>[H.pos.x+(x*c+z*s)*H.size,H.pos.y+y*H.size,H.pos.z+(-x*s+z*c)*H.size];return [w(0,1.45,.5),w(2.1,1.6,.9)]}"); close(g,f'keep_sign{k}',q[0],q[1],34)
    ok('bead and sign are saved',ev("()=>{const h=S.c.stable().find(h=>h.id===LU.id);return h.sg===1&&h.sc_===1&&h.be===1}")); ok('each colour cost its own',ev("()=>!S.items.rose&&!S.items.sunflower&&!S.items.blueberry&&!S.items.ash&&S.items.coal===1")); ev("()=>{K.sign(LU,0);K.bead(LU)}"); ok('and come off',ev("()=>!LU.sign&&!LU.bead&&!LU.beadM&&LU.uSign.value.w===0"))
    # stone and horn
    r=ev("()=>{const H=G.herd.find(h=>h.wild);if(!H)return 'none';H.pos.set(G.rider.pos.x+8,0,G.rider.pos.z);H.scare=3;K.calm();return [H.scare,H.calmed>10,K.hush,K.acts('spiralstone')[0][1]===null]}"); ok('everybody breathes out, once a day',r==[0,True,True,True],r)
    # sea silver: across the strait, straight towards the islet, then standing still
    r=ev("""async()=>{const I=await import('./src/island.js');window.I=I;const a=-.80,r=I.shoreR(a)-9;K.shoe(LU);LU.pos.set(Math.cos(a)*r,0,Math.sin(a)*r);LU.pos.y=I.height(LU.pos.x,LU.pos.z);LU.yaw=Math.atan2(Math.cos(a),Math.sin(a));LU.ridden=true;LU.speed=10;LU.swim=0;let low=9,top=-9,n=0,deep=0;window.drive=w=>{S.c.drive(LU,1/30,w,LU.yaw);const f=I.waterY(LU.pos.x,LU.pos.z,S.c.time());return [LU.pos.y-f,f-I.height(LU.pos.x,LU.pos.z)]};for(let i=0;i<110;i++){const [d,w]=drive(11);if(w>1){n++;low=Math.min(low,d);top=Math.max(top,d);deep=Math.max(deep,LU.swim)}}return [n,+low.toFixed(2),+top.toFixed(2),+deep.toFixed(2),+LU.speed.toFixed(1)]}""")
    ok('it gallops on the water',r[0]>15 and r[1]>-.7 and r[3]<.3 and r[4]>7,r)
    p=ev("()=>{const H=LU,s=Math.sin(H.yaw),c=Math.cos(H.yaw);G.rider.pos.copy(H.pos);H.root.position.copy(H.pos);H.root.rotation.set(0,H.yaw,0);H.root.updateMatrixWorld(true);return [[H.pos.x,H.pos.y+1.1,H.pos.z],[H.pos.x+c*5.5+s*3,H.pos.y+1.5,H.pos.z-s*5.5+c*3]]}"); ev("()=>G.scene?.updateMatrixWorld()"); close(g,'keep_skim',p[0],p[1],50)
    r=ev("()=>{for(let i=0;i<150;i++)drive(0);const [d,w]=drive(0);return [w>1.5?+d.toFixed(2):'shallow',+LU.swim.toFixed(2),LU.skim]}"); ok('and sinks in when it stops',r[0]=='shallow' or r[0]<-1 and r[1]>.8 and r[2]==0,r)
    ok('without them it swims',ev("()=>{K.shoe(LU);LU.speed=10;LU.swim=0;for(let i=0;i<60;i++)drive(11);return !LU.skim}"))
    ev("()=>{S.ward.all=false;LU.pos.set(G.rider.pos.x+1.6,0,G.rider.pos.z);S.items.rose=5;S.horseMenu.open(LU);S.horseMenu.at='mane';S.horseMenu.draw()}"); g.wait_for_timeout(400); ev("()=>document.querySelector('#horseMenu .tins').scrollIntoView({block:'center'})"); shot(g,'keep_page')
    done()
run(main,844,500,False)
