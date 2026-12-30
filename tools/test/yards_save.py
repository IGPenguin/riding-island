"""What lies in a chest is never lost: saved, loaded, with a damaged save, with a chest too few, and a save from before there were chests"""
import json,os
from play import *
KEY='riding-island.save'
GO="()=>{const G=window.G=__game,s=window.S=G.surv;s.intro=()=>{};document.getElementById('start')?.remove();G.begin();s.rest=null;s.busy=0;window.sim=n=>{for(let i=0;i<n;i++)G.step(1/30)};sim(10)}"
SEE="()=>S.builds.filter(b=>b.yd).map(b=>[b.id,b.goods||+b.fill.toFixed(2),b.meals?b.meals.map(m=>m.name):0])"
def again(g,change=None):
    d=json.loads(g.evaluate("k=>{S.save();return localStorage.getItem(k)}",KEY)); change and change(d); s=json.dumps(d); g.evaluate("([k,s])=>{S.save=()=>{};localStorage.setItem(k,s)}",[KEY,s]); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=90000); g.evaluate(GO); return d
def fn(g):
    g.evaluate(GO); ok('an old save loads, without any of them',g.evaluate(SEE)==[] and g.evaluate("()=>S.herd!==0&&G.herd.length>0"))
    old=g.evaluate("()=>({...S.items})"); g.evaluate("""()=>{const p=G.rider.pos,a=S.place('chest',p.x+3,p.z,.3,0),b=S.place('trough',p.x-4,p.z,.3,0),c=S.place('chest',p.x+3,p.z+3,1,0),d=S.place('hayrack',p.x-4,p.z+4,0,0);S.yards.chest.stow(a,{wood:12345,apple:3});a.goods.moonrock=2;a.meals.push({name:'Test pie',food:.5,kinds:1});S.yards.chest.stow(c,{stone:8,sunhat:1,longsword:1,hbard_leather:1});S.ward.col.sunhat='red';b.fill=.6;d.fill=.25}""")
    was=g.evaluate(SEE); again(g); r=g.evaluate(SEE); ok('everything is where it was, unknown things too',r==was and r[0][1]=={'wood':12345,'apple':3,'moonrock':2},r); again(g); ok('and a second time',g.evaluate(SEE)==was)
    n=g.evaluate("()=>[S.items.stone||0,S.items.wood||0]"); again(g,lambda d:d['builds'].remove([b for b in d['builds'] if b[0]=='chest'][1])); r=g.evaluate(SEE); m=g.evaluate("()=>[S.items.stone||0,S.items.wood||0]"); ok('one chest too few in the save: its stones and gear are in the bag',m==[n[0]+8,n[1]] and g.evaluate("()=>[S.items.sunhat,S.items.longsword,S.items.hbard_leather,S.ward.col.sunhat]")==[1,1,1,'red'] and [q[0] for q in r]==['chest','trough','hayrack'] and r[0]==was[0],[n,m,r])
    again(g,lambda d:d['yards'].insert(0,['trough','x']) or d['yards'].append(None) or d['yards'].append(['chest',{'g':{'wood':'7','fur':-3,'hide':None},'m':[None,{'x':1}]}])); r=g.evaluate(SEE); ok('nonsense in the save does no harm',r[0]==was[0] and g.evaluate("()=>S.items.wood||0")==n[1]+7,r)
    again(g,lambda d:d.pop('yards')); r=g.evaluate(SEE); ok('without the new part they stand there empty',[q[0] for q in r]==['chest','trough','hayrack'] and r[0][1]=={} and r[1][1]==0,r)
    r=g.evaluate("()=>{const b=S.builds.find(b=>b.id==='chest');S.yards.chest.stow(b,{wood:5});S.camp.remove(b);S.save();const d=JSON.parse(localStorage.getItem('riding-island.save'));return [d.items.wood-S.items.wood,S.items.wood]}"); ok('saved in the very moment it is taken away: in the bag already',r[0]==0 and r[1]>=5,r)
    g.evaluate("()=>{const p=G.rider.pos,b=S.place('chest',p.x+3,p.z,0,0);S.meals.length=0;for(let i=0;i<70;i++)b.meals.push({name:'Stew '+i,food:.4,kinds:1});S.yards.down(b)}"); again(g); r=g.evaluate("()=>S.meals.length"); ok('seventy meals out of a chest are still seventy after loading',r==70,r)
    done()
run(fn,390,664,storage={KEY:open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'save_v4.json')).read()})
