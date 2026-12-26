"""Nobody says Eva before her first page (or the saddle) is found: every page of the game is opened in both states, and all texts passed through the filter are listed"""
from play import *
BAD=[]
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
SEEN="()=>{const L=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode;if(/\\bEva\\b/.test(n.data)&&!n.parentElement.closest('#choice,#page,script,style'))L.push(n.data.slice(0,90))}return L}"
def fn(g):
    g.set_default_timeout(8000); ev=g.evaluate; tour(g,.42); ev("()=>{window.G=__game;window.S=G.surv;for(let i=0;i<40;i++)G.step(1/60)}"); ok('she does not know her yet',ev("()=>S.lore.count===0&&!S.done.oldsaddle"))
    def tour_():
        out=[]
        for js in ("()=>S.c.toast('Chickens! Eva’s, or their great-great-grandchildren.',3000)","()=>S.c.note('Eva is watching. Thank you, Eva.',3000)","()=>S.card('<svg></svg>','Eva’s spade','It fits as if Eva had measured.','One of Eva’s rides',3000)","()=>{S.items.oldsaddle=1;S.items.pic=1;S.toggle(true)}","()=>S.page('Make')","()=>S.toggle(false)","()=>S.diary.open?S.diary.open():S.openDiary?.()"):
            ev(js); ev("()=>{for(let i=0;i<10;i++)G.step(1/60)}"); g.wait_for_timeout(120); out+=ev(SEEN)
            for i in range(ev("()=>document.querySelectorAll('#diary button.tab,#diary .tabbar button,#recipes .tabs button,#mkTabs button').length")):
                ev("i=>{const b=document.querySelectorAll('#diary button.tab,#diary .tabbar button,#recipes .tabs button,#mkTabs button')[i];b&&b.click()}",i); g.wait_for_timeout(60); out+=ev(SEEN)
        ev("()=>S.closePanel()"); return out
    a=tour_(); ok('her name is nowhere',not a,a[:5]); shot(g,'eva_before'); print('   ',ev("()=>document.getElementById('toast').textContent+' | '+document.getElementById('card').textContent"))
    N=ev("async()=>{const m=await import('./src/eva.js');return ['Eva is watching.','Straight on, Nora. Not too fast. Eva is watching.','“Eva needed 1:20.”','Who was Eva?','Mind your step. Good for the garden, says Eva.','Faster than Eva','Eva’s pages: 0 of 9'].map(m.nameless)}"); [print('   ',x) for x in N]; ok('it still reads well',N[0].startswith('Somebody') and 'far. ' not in N[1] and N[3]=='Who lived here?' and N[4].endswith('garden.'))
    ev("()=>{S.lore.read.home=1}"); b=tour_(); ok('after the first page she has a name',len(b)>2,len(b)); print('problems',BAD)
run(fn,725,331)
