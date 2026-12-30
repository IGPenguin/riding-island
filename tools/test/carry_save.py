"""Piles and the limit over a save: with and without a cart, twenty piles, and an old save with far too much in the bag"""
import json,os
from play import *
KEY='riding-island.save'
GO="()=>{const G=window.G=__game,s=window.S=G.surv;s.intro=()=>{};document.getElementById('start')?.remove();G.begin();s.rest=null;s.busy=0;window.sim=n=>{for(let i=0;i<n;i++)G.step(1/30)};sim(10)}"
PL="()=>S.cart.piles.map(q=>[Math.round(q.x),Math.round(q.z),q.G]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])"
def again(g,change=None):
    d=json.loads(g.evaluate("k=>{S.save();return localStorage.getItem(k)}",KEY)); change and change(d); s=json.dumps(d); g.evaluate("([k,s])=>{S.save=()=>{};localStorage.setItem(k,s)}",[KEY,s]); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=90000); g.evaluate(GO); return d
def fn(g):
    g.evaluate(GO); ok('no cart yet, no pile',g.evaluate("()=>[!!S.cart.is,S.cart.piles.length]")==[False,0])
    g.evaluate("()=>{S.items.wood=30;const p=G.rider.pos;window.X0=[p.x,p.z];let n=0;for(let i=0;i<20;i++){const a=i*2.4,r=9*Math.sqrt(i+1);S.cart.heap(150+Math.cos(a)*r,40+Math.sin(a)*r,a,{wood:i+1,boards:2})}S.add('wood',11);sim(3)}")
    was=g.evaluate(PL); again(g); r=g.evaluate(PL); ok('twenty piles and what did not fit, all saved before there is a cart',r==was and len(r)>=20 and not g.evaluate("()=>!!S.cart.is"),[len(was),len(r)]); n=g.evaluate("()=>S.items.wood"); ok('the bag as it was',n==30,n)
    r=g.evaluate("()=>{const q=S.cart.piles[0],b=Object.keys(q.G).sort((x,y)=>q.G[y]-q.G[x])[0];S.items.wood=0;S.items.boards=0;G.rider.pos.set(q.x,0,q.z+1.1);S.busy=0;const run=[];S.cart.actions((x,z,r,l,f)=>{if(/^Take/.test(l)&&Math.hypot(x-q.x,z-q.z)<.1)run.push([l,f])},G.rider.pos);const n=q.G[b];run[0][1]();sim(40);return [run[0][0],S.items[b]===Math.min(30,n)]}"); ok('and they can be used before the cart is mended',r[1],r)
    g.evaluate("()=>{S.cart.build(170,60,0);S.cart.G={wood:7};sim(3)}"); was=g.evaluate(PL); again(g); r=g.evaluate("()=>[!!S.cart.is,S.cart.G.wood]"); ok('with a cart the same',r==[True,7] and g.evaluate(PL)==was,r)
    again(g,lambda d:d['items'].update(wood=700,boards=300,stone=90)); r=g.evaluate("()=>{const a=[S.items.wood,S.items.boards,S.items.stone,S.carry.room('wood')];S.pay({wood:5});a.push(S.items.wood);return a}"); ok('an old save with far too much keeps all of it',r==[700,300,90,0,695],r)
    again(g,lambda d:d.update(cart={'p':[[1,'x',0,{'wood':3}],None,[150,40,0,{'wood':-2,'gold':5}],[152,41,0,{'boards':4}]]})); r=g.evaluate(PL); ok('nonsense among the piles does no harm',r==[[152,41,{'boards':4}]],r)
    done()
run(fn,390,664,storage={KEY:open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'save_v4.json')).read()})
