# how fast a horse becomes a friend: a day of riding only, and days with care and lessons too
from play import *
def s(g):
    ev=g.evaluate; tour(g,.42)
    print(ev("""()=>{const S=__game.surv,B=S.bond,o=[],P=S.diary.page,n0=P.n,H=__game.herd[0];H.tame=true;H.tr='swift';const lv=()=>[10,34,68,110,150].filter(q=>H.bond>=q).length;
      H.bond=0;B.day={};for(let i=0;i<300;i++){B.add(H,8*.0012*1);B.add(H,.5,'jump')}o.push('five minutes in the saddle: '+H.bond.toFixed(1)+' points, '+lv()+' hearts');
      const day=(care)=>{P.n++;for(let i=0;i<900;i++)B.add(H,.01);for(const q of ['pet','pet','greet'])B.add(H,1.6,q);B.add(H,4,'carrot');if(care)for(const [n,q] of [[6,'brush'],[4,'hooves'],[5,'ring'],[2,'schoolfeet'],[1,'poles']])B.add(H,n,q)};
      for(const care of [0,1]){H.bond=0;const at=[];for(let d=1;d<=60;d++){day(care);while(at.length<lv())at.push(d)}o.push((care?'with care and lessons':'riding, petting, a carrot')+': hearts on day '+at.join(', '))}P.n=n0;return o.join('\\n')}"""))
run(s,390,664,True)
