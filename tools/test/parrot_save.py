"""Her parrots and their house in the save: an old save with the one macaw, several with their colours and places, damaged lists, a house that is gone"""
import json,os
from play import *
KEY='riding-island.save'
GO="()=>{const G=window.G=__game,s=window.S=G.surv;window.B=s.bird;s.intro=()=>{};document.getElementById('start')?.remove();G.begin();s.rest=null;s.busy=0;window.sim=n=>{for(let i=0;i<n;i++)G.step(1/30)};sim(10)}"
SEE="()=>B.mine.map(p=>[p.name,p.sex,p.colour,p.mode,p.id])"
def again(g,change=None):
    d=json.loads(g.evaluate("k=>{S.save();return localStorage.getItem(k)}",KEY)); change and change(d); s=json.dumps(d); g.evaluate("([k,s])=>{S.save=()=>{};localStorage.setItem(k,s)}",[KEY,s]); g.reload(); g.wait_for_function('window.__game&&__game.ready',timeout=90000); g.evaluate(GO); return d
def fn(g):
    g.evaluate(GO); again(g,lambda d:d.__setitem__('bird',{'f':4,'n':'Figaro','s':'f','t':['par0','c1,2']})); r=g.evaluate("()=>[B.friend,B.name,B.f,B.guest,!!B.told.par0]"); ok('the one parrot of an old save keeps its name, its orange and comes along',g.evaluate(SEE)==[['Figaro','f','orange','come',1]] and r==[True,'Figaro',4,None,True],[g.evaluate(SEE),r]); ok('the next one is not there at once',g.evaluate("()=>{sim(30);return !B.guest&&B.due>S.diary.page.n}"))
    again(g,lambda d:d.__setitem__('bird',{'f':2,'n':'','s':0,'t':[]})); r=g.evaluate("()=>[B.friend,B.f,B.guest.k,B.mine.length]"); ok('half befriended in an old save: still is',r==[False,2,0,0],r)
    g.evaluate("""()=>{const p=G.rider.pos,b=window.H=S.place('parrothome',p.x+5,p.z,.7,0);B.load({l:[[0,'Figaro','f',0,1,0],[1,'Kiwi','m',1,2,3],[4,'Madam','f',1,7,0]],g:[3,2],d:9,o:1,t:['x'],w:1.25});sim(20)}"""); was=g.evaluate(SEE); d=again(g); r=g.evaluate("()=>[B.home?.id,B.guest.colour,B.guest.f,B.due,B.lookout.done,B.top.name,B.mine[1].fed,B.mine.map(p=>p.st),B.mine[1].seat_!==B.mine[2].seat_]"); ok('names, colours, sexes and places come back, the house too',g.evaluate(SEE)==was and len(was)==3 and r[:7]==['parrothome','yellow',2,9,1.25,'Figaro',3] and r[7][1:]==['roost','roost'] and r[8],[was,r])
    ok('an older version of the game would still find the first one',d['bird']['f']==4 and d['bird']['n']=='Figaro' and d['bird']['s']=='f',d['bird'])
    def bad(d): d['bird']['l']=[None,5,[9,'Odd','x',1,1],[1,''],[2,'Pepper','f',0,1],[2],[3,'A name that is much too long for it','m',1,-4,'x']]+[[1,f'P{i}','m',0,i+20,0] for i in range(9)]; d['bird']['g']=['a',99]; d['bird']['w']='x'; d['bird']['t']=5
    again(g,bad); r=g.evaluate(SEE); ok('nonsense does no harm, and five are the most',len(r)==5 and [q[0] for q in r][:2]==['Odd','Pepper'] and len({q[4] for q in r})==5 and all(len(q[0])<19 for q in r) and g.evaluate("()=>{sim(60);return B.guest===null}"),r)
    again(g,lambda d:(d['bird'].__setitem__('l',[[1,'Kiwi','m',1,2,0]]),d.__setitem__('builds',[b for b in d['builds'] if b[0]!='parrothome']))); g.evaluate("()=>sim(30)"); r=g.evaluate("()=>[B.home,B.mine[0].mode]"); ok('the house is missing in the save: it comes with her',r==[None,'come'],r)
    again(g,lambda d:d.__setitem__('bird','rubbish')); ok('no parrots at all: one may still come',g.evaluate("()=>!B.friend&&!!B.guest&&B.mine.length===0")); done()
run(fn,390,664,storage={KEY:open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'save_v4.json')).read()})
