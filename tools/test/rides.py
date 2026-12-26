from play import *
W=sys.argv[1].split(',') if len(sys.argv)>1 else ['surf','round','long']
def s(g):
    ev=g.evaluate; tour(g,.40); ride(g)
    print(ev("()=>__game.surv.rides.R.map(r=>[r.id,r.g.length,r.len.toFixed(0),r.par.toFixed(1)].join(' '))"))
    ev("""()=>{const G=__game;window.S=G.surv;window.SPUR=1;S.c.setFriend(LU);LU.fed=1;window.R_=S.rides;
      window.pilot=(n,dt)=>{for(let i=0;i<n;i++){const r=R_.run,H=G.horse;if(!r)return false;const g=r.R.g[r.i],p=r.R.g[r.i-1],a=Math.sin(g.yaw),b=Math.cos(g.yaw),al=(H.pos.x-g.x)*a+(H.pos.z-g.z)*b,tx=g.x-a*Math.min(9,Math.max(0,-al-2)),tz=g.z-b*Math.min(9,Math.max(0,-al-2));G.camSet(Math.atan2(tx-H.pos.x,tz-H.pos.z));G.input.keys.add('KeyW');G.input.keys.add('ShiftLeft');for(const L of G.logs){const d=Math.hypot(L.position.x-H.pos.x,L.position.z-H.pos.z);const c=L.worldToLocal(H.pos.clone());if(d<9&&Math.abs(c.z)<3.6&&Math.abs(c.z)>1.5&&Math.abs(c.x)<L.userData.half+.4)G.input.tap.jump=1}if(window.SPUR&&H.speed>8&&(H.wind??1)>=1)G.input.tap.act=1;G.step(dt)}return true}}""")
    for id in W:
        ev("""id=>{const G=__game,r=R_.R.find(r=>r.id===id),g=r.g[0];G.input.keys.clear();if(G.mode==='ride'){LU.pos.set(g.x-Math.sin(g.yaw)*12,0,g.z-Math.cos(g.yaw)*12);LU.yaw=g.yaw}else{G.rider.pos.set(g.x-Math.sin(g.yaw)*12+1,0,g.z-Math.cos(g.yaw)*12);LU.pos.set(g.x-Math.sin(g.yaw)*12,0,g.z-Math.cos(g.yaw)*12);LU.yaw=g.yaw}LU.speed=0;G.camSet(g.yaw)}""",id); sim(g,.5)
        if ev("()=>__game.mode")!='ride': ev("()=>{__game.input.tap.mount=1}"); sim(g,3.2)
        ev("()=>{document.getElementById('card').hidden=true}"); shot(g,f'rd_{id}0',True)
        ev("id=>{const r=R_.R.find(r=>r.id===id);__game.camSet(r.g[0].yaw);__game.input.keys.add('KeyW')}",id)
        for i in range(60):
            sim(g,.1)
            if ev("()=>!!R_.run"): break
        k=0
        while ev("()=>pilot(30,1/30)") and k<140:
            k+=1
            if k in (6,17): 
                ev("()=>{document.getElementById('card').hidden=true}"); shot(g,f'rd_{id}{k}',True)
            if k%15==0: print('  ',id,k,ev("()=>{const r=R_.run;return r&&[r.i,r.t.toFixed(1),r.pen,r.split.toFixed(1),__game.horse.speed.toFixed(1)].join(' ')}"))
        print(id,'best',ev("id=>JSON.stringify(R_.best[id])",id),ev("id=>R_.rank(id)",id),ev("()=>document.getElementById('toast').textContent")); g.wait_for_timeout(900); shot(g,f'rd_{id}e',True); ev("()=>__game.input.keys.clear()"); sim(g,1.5)
    ev("()=>{S.toggleDiary();S.diary.tab('Finds')}"); g.wait_for_timeout(300); ev("()=>{const p=[...document.querySelectorAll('#diary p')].find(e=>/^Eva’s rides/.test(e.textContent));p.scrollIntoView({block:'start'})}"); g.wait_for_timeout(200); shot(g,'rd_diary',True); print(ev("()=>[...Object.keys(S.deeds.got),S.cloths[8]]"), ev("()=>localStorage.length"))
if __name__=="__main__": run(s,844,390,True,scale=1.5)
