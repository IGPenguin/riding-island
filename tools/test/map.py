from play import *
def s(g):
    ev=g.evaluate; tour(g,.42)
    op=lambda n: (ev("()=>{const s=__game.surv;if(s.panel!=='diary'&&!document.getElementById('diary').hidden===false)s.toggleDiary();if(document.getElementById('diary').hidden)s.toggleDiary();s.diary.tab('Map')}"), g.wait_for_timeout(3600), g.screenshot(path=f'out/{n}.jpg',type='jpeg',quality=90), ev("()=>__game.surv.toggleDiary()"))
    sim(g,2.5); shot(g,'bg'); op(NM+'0')
    ev("()=>{const s=__game.surv;for(const [x,z] of [[336,123],[300,115],[268,87],[244,59],[208,35],[149,174],[106,260],[148,268],[277,222]]){s.explore({x,z});for(let i=0;i<8;i++)s.eye.look(x+i*4,z-i*3,48)}s.place('tent',340,101,0)}"); op(NM+'1')
    ev("()=>{const s=__game.surv;for(let a=0;a<6.28;a+=.05)for(const r of [120,170,220,270,320,370,420,470,520,570])s.explore({x:Math.cos(a)*r,z:Math.sin(a)*r});for(const k in __game.sights.spots){s.seen['s_'+k]=1}__game.volcano.mood=.6}"); op(NM+'2')
    ev("()=>{const s=__game.surv;s.toggleDiary();s.diary.tab('Map');const q=s.spots.find(p=>p.id==='s_stones');s.map({x:q.x,y:q.y})}"); g.wait_for_timeout(200); g.screenshot(path=f'out/{NM}3.jpg',type='jpeg',quality=90)
    print(ev("()=>{const s=__game.surv;s.save();const d=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/save/.test(k))));return [d.eye?.length,d.sk]}"))
for NM,w,h in (('mp',393,671),('ml',725,331)): run(s,w,h,True,scale=2)
