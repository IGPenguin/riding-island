"""Saddles from elsewhere: how each sits on a horse, with and without her, over the rugs, at every pace; on and off, what they do, saving. OUT/saddle_*.jpg   WHAT="look" [KIND="1 2"] pictures only"""
from strips import *
from saddle_feet import GAP
def view(g,n,rider=True): # side, three quarters behind, behind, before
    T(g,f"R.root.visible={str(rider).lower()}"); I=[]
    p=g.evaluate("()=>[LU.pos.x,LU.pos.y,LU.pos.z,LU.yaw]")
    for a,d,h,t,f in ((1.45,3.1,1.75,1.50,34),(2.45,2.7,2.1,1.55,32),(3.05,2.5,2.2,1.6,32),(.75,2.7,2.1,1.6,32)): look(g,[p[0],p[1]+t,p[2]],[p[0]+math.sin(p[3]+a)*d,p[1]+h,p[2]+math.cos(p[3]+a)*d],f); I.append(grab(g))
    T(g,"R.root.visible=true"); return I
def close(g,k): # her seat, belly and hands against it: standing, at a trot, a gallop, pulling up, over a jump
    I=[]
    def snap():
        p=g.evaluate("()=>{const m=LU.backMatrix(new LU.backG.matrix.constructor()),v=new G.V(0,1.78,0).applyMatrix4(m);return [v.x,v.y,v.z,LU.yaw]}")
        for a,d,h in ((2.25,1.35,.45),(.80,1.35,.40)): look(g,p[:3],[p[0]+math.sin(p[3]+a)*d,p[1]+h,p[2]+math.cos(p[3]+a)*d],36); I.append(grab(g))
    stick(g,0); go(g,1,0); snap(); stick(g,.9,False,0); go(g,2,0); snap(); stick(g,1,True,0); go(g,3.2,0); snap(); T(g,"G.input.tap.jump=1;G.input.jumpNow=true"); go(g,.3,0); snap(); go(g,1.4,0); T(g,"G.input.stick=null;G.input.toggleGallop=false"); go(g,.45,0); snap(); go(g,2,0); return I
def fn(g):
    setup(g); ev=g.evaluate; J=lambda js: T(g,js); w=ev("()=>G.wide(200,86)"); ev("async()=>{window.SD=await import('/src/saddles.js')}"); J("window.OWN=LU;S.save0=S.save;S.save=()=>{};S.items.lasso=1;S.tool='lasso';S.ward.all=0;S.done.mended=1;LU.act=null;LU.tack({b:1,s:1,c:0})"); only=os.environ.get('WHAT')=='look'; kinds=[int(k) for k in os.environ.get('KIND','').split()] or ev("()=>SD.SADDLES.filter(Boolean).map(q=>q.k)")
    mounted(g,w[0],w[1],0)
    for k in kinds:
        q=ev("k=>SD.SADDLES[k]",k); J(f"LU.tack({{sk:{k},c:0,rg:0}})"); go(g,.6,0); I=view(g,k,False)+view(g,k); sheet(f"saddle_{q['id'][3:]}",I,4,560); L=[]
        if os.environ.get('CLOSE'): I=close(g,k); sheet(f"saddle_{q['id'][3:]}_close",I[::2]+I[1::2],5,460)
        if only: continue
        for m,sp in ((0,False),(.9,False),(1,True)): stick(g,m,sp,0); go(g,1.6,0); L+=[ev(GAP) for _ in range(4) if not go(g,.1,0)]
        ok(f"{q['name']}: boots on the tread at every pace",all(abs(q_[0])<.022 and .02<q_[1]<.065 and abs(q_[2])<.035 for l in L for q_ in l),L[0]); J("G.input.stick=null;G.input.toggleGallop=false"); go(g,2,0)
    if not kinds==ev("()=>SD.SADDLES.filter(Boolean).map(q=>q.k)"): return
    fits(g,ev,J); wears(g,ev,J); finds(g,ev,J); stored(g,ev); bartered(g,ev); saved(g,ev,J); done()
def fits(g,ev,J): # with everything else a horse can carry
    J("LU.tack({sk:0,rg:0,st:0})"); go(g,.3,0); I=[]
    for nm,sk,t in (('rain rug',1,'rg:1'),('fur, bags, lantern',1,'rg:2,sb:1,ln:1'),('its armour',1,'rg:0,ar:3'),('shabrack',2,'ar:0,fs:2,fb:1'),('bags, collar',3,'fs:0,fb:0,sb:1,k:1'),('hoods',2,'sb:0,k:0,st:2')):
        J("LU.tack({rg:0,ar:0,fs:0,fb:0,sb:0,ln:0,k:0,st:0});LU.tack({sk:%d,%s})"%(sk,t)); go(g,.4,0); p=ev("()=>[LU.pos.x,LU.pos.y,LU.pos.z,LU.yaw]")
        for a in (1.45,2.6): look(g,[p[0],p[1]+1.35,p[2]],[p[0]+math.sin(p[3]+a)*3.1,p[1]+1.9,p[2]+math.cos(p[3]+a)*3.1],36); I.append(grab(g))
    sheet('saddle_with',I,4,460); J("LU.tack({rg:0,ar:0,fs:0,fb:0,sb:0,ln:0,k:0,st:0,sk:0})")
def wears(g,ev,J):
    q=ev("()=>SD.SADDLES.filter(Boolean).map(q=>{LU.tack({sk:q.k});const W=S.ward,o={};for(const k of ['seat','leap','pace','def','charm','awe','sneak','bow','hit','rope']){const v=+(W.k(k)-(W.sum[k]||0)).toFixed(3);if(v)o[k]=v}return [q.id,o]})"); print('   ',q)
    ok('every one gives something and costs something',all(any(v>0 for v in o.values()) and any(v<0 for v in o.values()) for _,o in q)); ok('all royal ones are worth the same',len({str(o) for i,o in q if 'royal' in i})==1)
    ok('velvet in the rain charms nobody',ev("()=>{LU.tack({sk:2});const w=G.weather.wet;G.weather.wet=1;const a=SD.saddleFx(LU,'charm',1),b=SD.saddleFx(LU,'charm',0);G.weather.wet=w;return a===0&&b>0}"))
    J("LU.tack({sk:0});G.input.tap.mount=1"); go(g,4,0); ok('on foot they count for nothing',ev("()=>{LU.tack({sk:1});const r=S.togs.tread('seat');LU.tack({sk:0});return r}")==0)
    J("for(const k of ['saddle','bridle','collar','saddlebag','hlantern','hoods','pegs','blocks',...Object.keys(SD.SADDLE_ID)])S.items[k]=0;S.items.collar=S.items.saddlebag=S.items.hlantern=S.items.hoods=1;LU.tack({s:1,sk:0,st:0});S.horseMenu.open(LU,'saddle')"); g.wait_for_timeout(200)
    names=ev("()=>[...document.querySelectorAll('#horseMenu .row b')].map(b=>b.textContent)"); ok('nobody is told about saddles she does not have',not any('knight' in n.lower() or 'royal' in n.lower() for n in names),names)
    J("S.items.sd_knight=S.items.sd_royalred=S.items.sd_royalblack=1;S.horseMenu.draw()"); row="n=>{[...document.querySelectorAll('#horseMenu .row')].find(b=>b.querySelector('b').textContent===n).click();return [LU.tk.s,LU.tk.sk,S.items.saddle|0,S.items.sd_knight|0,S.items.sd_royalred|0,S.items.sd_royalblack|0]}"
    J("S.horseMenu.putPiece(LU,'k','collar',true);S.horseMenu.putSaddlebag(LU,true);S.togs.put(LU,'hlantern',true);S.togs.put(LU,'hoods',true)")
    q=[ev(row,'Knight’s saddle'),ev(row,'Royal saddle'),ev("()=>{[...document.querySelectorAll('#horseMenu .ends button')].find(b=>b.textContent==='Black').click();return [LU.tk.sk,S.items.sd_royalred,S.items.sd_royalblack]}")]; ok('from one to the next, the others go into the bag',q==[[1,1,1,0,1,1],[1,2,1,1,0,1],[5,1,0]],q); ok('collar, bags, lantern and stirrups stay on',ev("()=>[LU.tk.k,LU.tk.sb,LU.tk.ln,LU.tk.st]")==[1,1,1,2]); shot(g,'saddle_page')
    q=ev(row,'Black royal saddle'); go(g,.2,0); ok('off again, with everything that hung from it',q[:3]==[0,0,1] and ev("()=>[S.items.sd_royalblack,S.items.collar,S.items.saddlebag,S.items.hlantern,S.items.hoods,LU.tk.k,LU.tk.sb,LU.tk.ln,LU.tk.st]")==[1,1,1,1,1,0,0,0,0],(q,ev("()=>[S.items.sd_royalblack,S.items.collar,S.items.saddlebag,S.items.hlantern,S.items.hoods,LU.tk.k,LU.tk.sb,LU.tk.ln,LU.tk.st]")))
    q=ev("()=>{SD.putSaddle(S,LU,'sd_knight');S.horseMenu.toggleBare();const a=[LU.tk.s,LU.tk.sk,S.items.sd_knight];S.horseMenu.toggleBare();return [...a,LU.tk.s,LU.tk.sk,S.items.sd_knight,S.items.saddle]}"); ok('Bareback and back into the same one',q==[0,0,1,1,1,0,1],q); q=ev(row,'Western saddle'); ok('and the western one goes on like before',q==[1,0,0,1,1,1],q); J("S.closePanel()")
def finds(g,ev,J):
    q=ev("""async()=>{const L=await import('/src/saddleloot.js'),P=S.pirates,F0=P.found,I0={...S.items},roy=SD.SADDLES.filter(q=>q?.royal).map(q=>q.id),clear=()=>{for(const id of roy)S.items[id]=0;P.found=new Set()};for(const h of G.herd)if(h.tk?.sk>1)h.tack({sk:0});const N=6000;let a=0,b=0;for(let i=0;i<N;i++){clear();if(L.chestSaddle(S))a++}for(let i=0;i<N;i++){clear();P.found.add(roy[0]);if(L.chestSaddle(S))b++}
      const want={};for(const [k,id] of [['red','hf_crimson'],['blue','hf_admiral'],['green','hf_brocade'],['black','hf_jolly']]){clear();P.found.add(id);want[k]=L.nextRoyal(S).royal}clear();const none=L.nextRoyal(S).royal;clear();const t=S.c.toast,K=S.lootcard.show;S.c.toast=()=>{};S.lootcard.show=()=>{};const n={};for(let i=0;i<500;i++){const w=roy.map(id=>S.items[id]|0);P.awardTreasureLoot(0,0,0);roy.forEach((id,k)=>{n[id]=Math.max(n[id]||0,S.items[id]|0)})}S.c.toast=t;S.lootcard.show=K;const all=L.nextRoyal(S);
      clear();const W=L.SADDLE_WARES.filter(w=>w.id.startsWith('sd_royal')),on=()=>W.filter(w=>!w.owned(S)).map(w=>w.id),o1=on();W.find(w=>w.id===o1[0]).give(S);const o2=on(),shape=L.SADDLE_WARES.every(w=>['id','step','v','name','line','why','icon'].every(k=>w[k])&&w.step>=2&&w.step<=4),mark=P.found.has(o1[0])&&S.items[o1[0]]===1;P.found=F0;Object.assign(S.items,I0);return {a:a/N,b:b/N,want,none,n,all,o1,o2,shape,mark}}""")
    ok('one chest in eight, and another colour far more rarely',.10<q['a']<.14 and .02<q['b']<.05,(q['a'],q['b'])); ok('the colour that goes with what she owns',all(k==v for k,v in q['want'].items()),(q['want'],q['none'])); ok('never one twice, however many chests',all(v==1 for v in q['n'].values()) and len(q['n'])==4 and not q['all'],q['n']); ok('for the barter: one colour at a time, in its shape, and marked as found',len(q['o1'])==1 and len(q['o2'])==1 and q['o1']!=q['o2'] and q['shape'] and q['mark'],(q['o1'],q['o2']))
def saved(g,ev,J):
    J("LU.act=null;S.items.sd_royalblue=1;S.items.sd_knight=1;SD.putSaddle(S,LU,'sd_royalblue');S.save=S.save0;S.save0()"); i=ev("()=>LU.id"); q=ev("i=>JSON.parse(localStorage.getItem('riding-island.save')).horses.find(h=>h.id===i).tk",i); ok('saved behind the old fields',len(q)==15 and q[2]==1 and q[14]==3,q)
    g.reload(); g.wait_for_function("()=>window.__game&&__game.ready",timeout=60000); q=ev("async i=>{const M=await import('/src/saddles.js'),G=__game,h=[...G.herd,...G.pool].find(h=>h.id===i);return [h.tk.sk,h.saddleG.children[0].geometry===M.saddleShape(M.SADDLES[3]),G.surv.items.sd_knight,h.uBelly.lay.uSd.value]}",i); ok('and all there after loading',q==[3,True,1,2],q)
def bartered(g,ev): # the five that only the pirates have
    q=ev("""async()=>{const L=await import('/src/saddleloot.js'),W=L.SADDLE_WARES.filter(w=>!w.id.startsWith('sd_royal')),k={...S.items},o=[];LU.tack({s:1,sk:0});for(const w of W){S.items[w.id]=0;const a=w.owned(S);w.give(S);const b=w.owned(S),i=S.items[w.id];SD.putSaddle(S,LU,w.id);const c=w.owned(S),n=S.items[w.id];o.push([w.id,w.step,w.v,a,b,i,c,n,LU.hangG[0].children[0].geometry.uuid,LU.lay.own])}LU.tack({sk:0});Object.assign(S.items,k);return {o,royal:L.SADDLE_WARES.find(w=>w.id==='sd_royalred').v}}"""); L=q['o']; print('   ',[l[:3] for l in L])
    ok('five more, dearer the longer the friendship, far below the royal one',len(L)==5 and all(2<=l[1]<=4 and l[2]<q['royal']*.75 for l in L) and max(l[2] for l in L if l[1]==2)<min(l[2] for l in L if l[1]>2)); ok('bought once, in the bag or on the horse',all(l[3:8]==[False,True,1,True,0] for l in L),L); ok('each with stirrups of its own',len({l[8] for l in L})==5); ok('two of them lie on the everyday blanket',[l[0] for l in L if not l[9]]==['sd_stock','sd_cavalry'])
    m=ev("""async()=>{const t=JSON.stringify([(await import('/src/care.js')).MAKE,(await import('/src/craft.js')).CRAFT]);return Object.keys(SD.SADDLE_ID).filter(i=>i.startsWith('sd_')&&t.includes(i))}"""); ok('and none of them can be made',m==[],m)
def stored(g,ev):
    r=ev("""async()=>{const {SADDLE_WARES}=await import('/src/saddleloot.js'),k={...S.items},f=S.pirates.found,I=SADDLE_WARES.map(w=>w.id);S.pirates.found=new Set();const tk=G.herd.filter(h=>h.tk).map(h=>[h,h.tk.sk]);for(const [h] of tk)h.tk.sk=0;for(const i of I)S.items[i]=0;const b=S.place('chest',R.pos.x+3,R.pos.z,0,0);G.step(1/30);const o=SADDLE_WARES.filter(w=>!w.owned(S)).length,back=S.chest.stow(b,Object.fromEntries(I.map(i=>[i,1]))),n=SADDLE_WARES.filter(w=>!w.owned(S)).length,out=I.every(i=>S.chest.fetch(b,i,1)===1);S.camp.remove(b);S.chest.all.splice(0);S.items=k;S.pirates.found=f;for(const [h,q] of tk)h.tk.sk=q;return [o,Object.keys(back).length,n,out]}"""); ok('stored in the chest it is still hers: nobody offers it again',r==[6,0,0,True],r)
if __name__=='__main__': run(fn,844,520,False,None,1)
