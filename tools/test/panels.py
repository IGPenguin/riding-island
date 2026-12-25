# do windows really open, close and get out of the way? and does the frame loop leave the layout alone?
from any_screen import *
def go(g):
    ev=g.evaluate; inset(g,'p'); tour(g,.40); ride(g); ev(PREP); ev(DIARY); put(g,205,119,2.2); sim(g,1); ev("()=>items(FULL)")
    d=lambda q: ev("q=>{const e=document.querySelector(q),s=getComputedStyle(e);return [s.display,(+s.opacity).toFixed(2),s.transform==='none'?'-':s.transform.slice(0,40),s.pointerEvents]}",q)
    for name,op,cl,q in [('bag','S.toggle(true)','S.toggle(false)','#bag'),('diary','S.toggleDiary()','S.closePanel()','#diary'),('menu','S.menu()','S.closePanel()','#menu'),('page',"S.lore.open('top',true)",'S.closePanel()','#page'),('cook','S.cook.open({})','S.cook.close()','#cook'),('belt','G.input.tap.swap=1;G.step(.016)','G.input.tap.swap=1;G.step(.016)','#belt')]:
        ev("()=>{%s}"%op); a=d(q); g.wait_for_timeout(60); b=d(q); g.wait_for_timeout(300); c=d(q); ev("()=>{%s}"%cl); g.wait_for_timeout(70); e=d(q); g.wait_for_timeout(260); f=d(q); print(name,'open',a,b,c,'close',e,f)
    # tapping through: right after closing, a tap must reach the island
    ev("()=>S.menu()"); g.wait_for_timeout(300); g.click('#menuX'); g.wait_for_timeout(20); print('under the finger while closing:',ev("()=>document.elementFromPoint(190,400).id")); g.wait_for_timeout(300)
    # recipe button
    ev("()=>{S.pickd='flower';S.tabNow='Bag';S.toggle(true)}"); g.wait_for_timeout(300); ev("()=>[...document.querySelectorAll('#dAct .do')].find(b=>b.textContent==='Recipes').click()"); g.wait_for_timeout(300); print('wanted',ev("()=>document.querySelectorAll('.rec.want').length")); g.screenshot(path=f'{OUT}/flow_recipes.jpg',type='jpeg'); ev("()=>S.toggle(false)")
    # layout count over 120 frames
    c=g.context.new_cdp_session(g); c.send('Performance.enable'); m=lambda:{x['name']:x['value'] for x in c.send('Performance.getMetrics')['metrics']}
    for lab,js in [('walking','G.input.keys.add("KeyW")'),('turning with a thought','S.c.think("It trusts me a little. Shall I climb on?",9000)')]:
        ev("()=>{%s}"%js); sim(g,.5); a=m(); ev("()=>{for(let i=0;i<120;i++){G.camSet(i*.02);G.step(.016)}}"); b=m(); print(lab,'layouts',b['LayoutCount']-a['LayoutCount'],'styles',b['RecalcStyleCount']-a['RecalcStyleCount'],'per 120 frames')
    ev("()=>G.input.keys.clear()")
    # real frames, so that style and layout are really done
    a=m(); ev("async()=>{for(let i=0;i<60;i++){G.step(.016);await new Promise(r=>requestAnimationFrame(r))}}"); b=m(); print('60 painted frames: layouts',b['LayoutCount']-a['LayoutCount'],'ms',round((b['LayoutDuration']-a['LayoutDuration'])*1000,1),'styles',b['RecalcStyleCount']-a['RecalcStyleCount'],'ms',round((b['RecalcStyleDuration']-a['RecalcStyleDuration'])*1000,1))
run(go,w=390,h=844)
