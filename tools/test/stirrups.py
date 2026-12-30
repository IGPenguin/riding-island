"""Stirrups: pegs, hoods, carved blocks. Boots sit right in each at every pace, on and off by their row, what they do, saving. OUT/stirrup_*.jpg   WHAT="look" for the pictures only"""
from strips import *
from saddle_feet import GAP
KIND=[(0,'rings',None),(1,'pegs','pegs'),(2,'hoods','hoods'),(3,'blocks','blocks')]
def fn(g):
    setup(g); ev=g.evaluate; J=lambda js: T(g,js); w=ev("()=>G.wide(200,86)"); J("window.OWN=LU;S.save0=S.save;S.save=()=>{};S.items.lasso=1;S.tool='lasso';S.ward.all=0;S.done.mended=1;LU.act=null;LU.tack({b:1,s:1,c:0});S.ward.w.feet='boots'"); only=os.environ.get('WHAT')=='look'
    mounted(g,w[0],w[1],0)
    for n,k,_ in KIND:
        J(f"LU.tack({{st:{n}}})"); I=[]
        for nm,m,sp in (('still',0,False),('trot',.9,False),('gallop',1,True)):
            if only and nm!='still': continue
            stick(g,m,sp,0); go(g,2.0,0); L=[]
            for _ in range(5): go(g,.1,0); L.append(ev(GAP))
            ok(f'{k}, {nm}: the soles on the tread',all(abs(q[0])<.02 and .025<q[1]<.06 and abs(q[2])<.03 for l in L for q in l),L[0])
            p=ev("()=>{const v=S.c.horse().stirrups[1].getWorldPosition(new G.V());return [v.x,v.y,v.z,S.c.horse().yaw]}")
            for a,d,u in (((1.45,.46,.04),(.25,.50,.10),(2.6,.50,.12),(.9,.46,-.16)) if nm=='still' else ((1.45,.75,.12),)): look(g,[p[0],p[1]+.06,p[2]],[p[0]+math.sin(p[3]+a)*d,p[1]+.06+u,p[2]+math.cos(p[3]+a)*d],34); I.append(grab(g))
        sheet(f'stirrup_{k}',I,len(I),440)
    J("G.input.stick=null;G.input.toggleGallop=false"); go(g,3,0)
    if only: return
    q=ev("()=>[0,1,2,3].map(n=>{LU.tack({st:n});const W=S.ward,b=W.sum.seat||0;return [+(W.k('seat')-b).toFixed(2),+(W.k('bow')-(W.sum.bow||0)).toFixed(2),+(W.k('leap')-(W.sum.leap||0)).toFixed(2),+(W.k('charm')-(W.sum.charm||0)).toFixed(2)]})"); ok('each gives something and takes something',q==[[0,0,0,0],[-.06,0,0,0],[.06,0,-.06,0],[0,.06,-.06,.06]],q)
    q=ev("()=>[0,1].map(n=>{LU.tack({st:n});const B=S.buckoff,o=S.c.throwOff,b=B.bolt,l=LU.bond;S.c.throwOff=()=>{};B.bolt=()=>{};LU.bond=0;LU.sour=1.1;B.fear=1;B.land({H:LU,x:1,why:'angry'});const d=B.pain?.dmg;B.pain=null;S.c.throwOff=o;B.bolt=b;LU.bond=l;LU.sour=0;LU.huff=0;B.cool=99;return d})"); ok('out of the pegs a fall hurts less',q[0] and q[1] and .5<q[1]/q[0]<.7,q)
    J("LU.tack({st:0});G.input.tap.mount=1"); go(g,4,0); ok('on foot they count for nothing',ev("()=>{LU.tack({st:3});const r=S.togs.tread('bow');LU.tack({st:0});return r}")==0)
    J("for(const k of ['pegs','hoods','blocks','saddle'])S.items[k]=1;S.horseMenu.open(LU,'saddle')"); g.wait_for_timeout(200)
    row="n=>{const b=[...document.querySelectorAll('#horseMenu .row')].find(b=>b.querySelector('b').textContent===n);b.click();return [LU.tk.st,LU.tk.s,S.items.pegs,S.items.hoods,S.items.blocks]}"
    q=[ev(row,n) for n in ('Foot pegs','Hooded stirrups','Carved stirrups','Leather rings')]; ok('one kind at a time, the others go back into the bag',q==[[1,1,0,1,1],[2,1,1,0,1],[3,1,1,1,0],[0,1,1,1,1]],q); shot(g,'stirrup_page')
    q=ev("()=>{S.togs.put(LU,'hoods',true);const n=S.items.saddle;S.horseMenu.putPiece(LU,'s','saddle',false);S.togs.update(.1,0);const a=[LU.tk.s,LU.tk.st,S.items.hoods];S.horseMenu.draw();S.togs.put(LU,'hoods',true);a.push(LU.tk.st);S.horseMenu.putPiece(LU,'s','saddle',true);return a}"); ok('they come off with the saddle, and need one',q==[0,0,1,0],q)
    q=ev("()=>{S.togs.put(LU,'blocks',true);S.horseMenu.toggleBare();const a=[LU.tk.st,S.items.blocks];S.horseMenu.toggleBare();S.closePanel();return [...a,LU.tk.st,S.items.blocks]}"); ok('Bareback and back again',q==[0,1,3,0],q)
    J("S.save=S.save0;S.save0()"); i=ev("()=>LU.id"); q=ev("i=>JSON.parse(localStorage.getItem('riding-island.save')).horses.find(h=>h.id===i).tk",i); ok('saved behind the old fields',q[13]==3 and len(q)==14,q)
    g.reload(); g.wait_for_function("()=>window.__game&&__game.ready",timeout=60000); z=ev("i=>{const G=__game,h=[...G.herd,...G.pool].find(h=>h.id===i);return [h.tk.st,h.hangG.map(p=>p.children[0].geometry.attributes.position.count)]}",i); ok('and there after loading',z[0]==3 and z[1][0]==z[1][1]>900,z); done()
if __name__=='__main__': run(fn,844,390,True,None,1)
