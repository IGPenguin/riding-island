"""Whose dog house it is and whether the goats' gate is shut survive a reload, a damaged save, and a dog that is gone"""
import json,os
from play import *
KEY='riding-island.save'
GO="()=>{const G=window.G=__game,s=window.S=G.surv;s.intro=()=>{};document.getElementById('start')?.remove();G.begin();s.rest=null;s.busy=0;s.dogs.done=1e9;window.sim=n=>{for(let i=0;i<n;i++)G.step(1/30)};sim(40)}"
SEE="()=>{const o=S.yards.of('doghouse')[0],h=S.yards.of('goatshed')[0];return [o?.said||'',h?.open,S.yards.shed.all.length,S.ranch.goats().filter(g=>g.friend&&g.sh).length]}"
def again(g,change=None):
    d=json.loads(g.evaluate("k=>{S.save();return localStorage.getItem(k)}",KEY)); change and change(d); g.evaluate("([k,s])=>{S.save=()=>{};localStorage.setItem(k,s)}",[KEY,json.dumps(d)]); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=90000); g.evaluate(GO)
def fn(g):
    g.evaluate(GO); ok('an old save loads without them',g.evaluate("()=>S.yards.kennel.all.length+S.yards.shed.all.length")==0)
    g.evaluate("""()=>{const p=G.rider.pos,A=S.c.animals(),D=S.dogs.add({sex:'m',g:S.dogs.genes(),age:4,tame:1,trust:3,fed:1,name:'Biscuit',x:p.x+3,z:p.z});const b=S.place('doghouse',p.x+4,p.z,.3,0);S.yards.kennel.give(b,D);
     window.h=S.place('goatshed',p.x-6,p.z,.3,0);for(const i of [0,1]){const g=A.addGoat({sex:'f',g:A.goats[0].g,age:3,x:p.x-6,z:p.z+4,h:[p.x-6,p.z+4]});g.friend=true;g.name='Goat '+i}G.weather.tod=.95;G.weather.skip=0;S.yards.shed.night();S.yards.shed.shut(h,true);sim(20)}""")
    r=g.evaluate(SEE); ok('before',r==['Biscuit',False,1,2],r); again(g); r=g.evaluate(SEE); ok('after loading: the name, the shut gate, two goats behind it',r==['Biscuit',False,1,2],r); ok('and they are still inside',g.evaluate("()=>S.ranch.goats().filter(g=>S.yards.shed.safe(g)).length")==2)
    again(g,lambda d:[q.__setitem__(1,{'x':1}) for q in d['yards'] if q[0]=='doghouse']); ok('nonsense instead of a dog: it finds its house by itself or stands empty',g.evaluate("()=>S.yards.of('doghouse').length")==1)
    g.evaluate("()=>{const D=S.dogs.mine[0];D&&S.yards.kennel.give(S.yards.of('doghouse')[0],D)}"); again(g,lambda d:d['dogs'].__setitem__('l',[])); r=g.evaluate(SEE); ok('the dog is gone: no name over the door, no error',r[0]=='' or not g.evaluate("()=>S.yards.of('doghouse')[0].N.visible"),r)
    again(g,lambda d:d.pop('yards')); r=g.evaluate(SEE); ok('without the new part: the gate stands open',r[1:3]==[True,1],r); done()
run(fn,390,664,storage={KEY:open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'save_v4.json')).read()})
