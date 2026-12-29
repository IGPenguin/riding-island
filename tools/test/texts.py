# every text in the menus, at the size of the phone: a last line of a word or two, words that break inside a button, text that is cut
# texts.py [upright|sideways]   silence under a heading means everything fits
from any_screen import *
WANT=('widow','wrap','cut','spill','clamp','off')
def go(g):
    ev=g.evaluate; tour(g); ride(g); ev(PREP); ev(DIARY); put(g,205,119,2.2); sim(g,1)
    ev("""async()=>{const v='?v='+(document.querySelector('script[type=module]').src.split('v=')[1]||''),m=async f=>import('/src/'+f+'.js'+v);window.M={};for(const f of ['deeds','fishing','temple','lore','sights','boons','hunt','spyglass'])M[f]=await m(f)}""")
    for size,kind in [('393x671','c'),('725x331','d')]:
        if len(sys.argv)>1 and (sys.argv[1]=='upright')!=(size=='393x671'): continue
        w,h=map(int,size.split('x')); g.set_viewport_size({'width':w,'height':h}); inset(g,kind); g.wait_for_timeout(300); print('==',size); seen=set(); g.add_style_tag(content='*,*::before,*::after{transition:none!important;animation:none!important}')
        def look(what,js):
            try: ev(js)
            except Exception as e: return print('FAIL',what,str(e)[:300])
            for x in ev(AUDIT):
                if x.startswith(WANT) and x not in seen: seen.add(x); print(' ',what+':',x); x.startswith(('cut','spill','clamp','off')) and '○○○○' not in x and ok('it fits: '+what,0,x)
        for k in ev("()=>Object.keys(S.ICONS)"): look('bag '+k,"()=>{closeAll();items({'%s':3});S.tabNow='Bag';S.pickd='%s';S.toggle(true)}"%(k,k)); ev("()=>document.querySelector('#detail p')?.textContent||0") or print('  no note:',k)
        ev("()=>{window.ALL=Object.fromEntries(Object.keys(S.ICONS).map(k=>[k,30]))}")
        for t,js in [('nothing','items({salt:1,bell:1,oldsaddle:1})'),('everything','items(ALL);for(const k of ["torch","rod","bucket","brush","pick","coat","crown","band"])delete S.items[k];S.done.mended=1')]: look('make, '+t,"()=>{closeAll();%s;S.toggle(true);S.page('Make')}"%js)
        for t,js in [('open','S.deeds.got={}'),('done','S.deeds.got=Object.fromEntries(M.deeds.DEEDS.map(d=>[d.id,1]))')]: look('deeds, '+t,"()=>{closeAll();%s;S.toggleDiary();S.diary.tab('Deeds')}"%js)
        for t,js in [('open','S.boons.has=()=>false'),('done','S.boons.has=()=>true;for(const q of M.sights.SIGHTS)S.seen["s_"+q.id]=1;for(const q of M.temple.RELICS)S.done["rel_"+q.id]=1;for(const p of M.lore.PAGES)S.lore.read[p.id]=1;M.fishing.FISH.forEach(q=>S.fish.log[q.id]={n:3,cm:41});M.fishing.FINDS.forEach(q=>S.fish.finds[q.id]=1);for(const r of S.rides.R)S.seen["r_"+r.id]=1')]: look('finds, '+t,"()=>{closeAll();%s;S.toggleDiary();S.diary.tab('Finds')}"%js)
        for ch in range(9): look(f'to do, chapter {ch}',"()=>{closeAll();const D=S.diary;D.ch=%d;D.page.ch=%d;D.page.done=[];D.page.extra=[];D.did={};S.toggleDiary();D.tab('Do')}"%(ch,ch))
        for k in range(5): look(f'animals, {k} hearts',"()=>{closeAll();LU.bond=[0,12,40,90,200][%d];S.toggleDiary();S.ranch.openH=LU.id;S.diary.tab('Herd')}"%k)
        near="closeAll();const R=G.rider;LU.pos.set(R.pos.x+1,0,R.pos.z+1);LU.act=null;"
        for t in ['Care','Wear','Tricks','Diary','Hair','About']:
            for st,js in [('new','items({});LU.kn={};LU.tl={};LU.bond=0;LU.itch=1;LU.dirt=1;'),('known','items(ALL);LU.kn={char:1,like:1,hate:1,spot:1,fear:1,pal:1,rub:1,ball:1,camp:1};LU.tl={yes:3,no:3,hand:3,smile:3,spin:3,bow:3,lie:3,rear:3,hug:3};LU.bond=200;')]: look(f'horse, {t}, {st}',"()=>{%s%sS.care.tab_='%s';S.care.open(LU)}"%(near,js,t))
        for i,p in enumerate(ev("()=>M.lore.PAGES.map(p=>p.id)")): look('page '+p,"()=>{closeAll();S.lore.open('%s')}"%p)
        for n,js in [('settings','S.menu()'),('controls',"S.menu();$('gHow').click()"),('weather',"S.menu();$('gSky').click()"),('other phone',"S.menu();$('gCode').click()"),('call','LU.tl={yes:3,no:3,hand:3,smile:3,spin:3,bow:3,lie:3,rear:3,hug:3};const R=G.rider;LU.pos.set(R.pos.x+5,0,R.pos.z);S.call.open()'),('choice','S.story.ask()')]: look(n,"()=>{closeAll();%s}"%js)
if __name__=='__main__': run(go,w=393,h=671); done()
