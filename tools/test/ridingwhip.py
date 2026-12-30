"""The riding whip (no word) and being bucked off (`buck`): taps only in hand and at a gallop, the burst in numbers, patience, saving; a warning first, slowing down helps, how bad it was decides about pain and distance. `film`, `buckfilm`: pictures, OUT/whip_*.jpg, OUT/buckoff.jpg"""
from strips import *
GO="""()=>{window.SL=0;const t=S.rwhip.tap.bind(S.rwhip);S.rwhip.tap=H=>{SL++;t(H)};const b=S.body;window.CALM=()=>{LU.sour=0;LU.warn=0;LU.whipT=0;LU.whipped=0;LU.wind=1;LU.spurt=0;LU.bk=0;LU.buck=0;LU.huff=0;LU.lame=0;LU.bo={d:0,m:0,st:0,x:0,s:0,hot:0};LU.fed=1;b.halt=b.drop=0;b.toss=null;S.trust.no=null;S.rwhip.since=99;S.rwhip.sw=0;SL=0}}"""
def fn(g):
    setup(g); ev=g.evaluate; J=lambda js: T(g,js); w=ev("()=>G.wide(200,86)"); ev(GO)
    J("S.save0=S.save;S.diary.page.n=Math.max(6,S.diary.page.n);S.items.ridingwhip=1;S.items.stick=1;S.tool='hands';LU.act=null;LU.tame=true;LU.bond=110;LU.sc={};LU.tr='brave';LU.ch='wild';LU.tack({b:1,s:1,c:0});CALM();S.rides.run=null;S.leads.active.length&&S.leads.letGo()")
    q=ev('''async()=>{S.items.ridingwhip=0;S.items.stick=2;S.items.hide=2;S.busy=0;const src=await (await fetch('/src/survival.js')).text(),m=src.match(/\\{ id: 'ridingwhip'.*?need: \\{ (.*?) \\}/)[1];S.toggle(true);S.page('Make');S.mk='Horse';S.sig='';S.ui(true);const seen=/Riding whip/.test(document.body.innerText);S.toggle(false);S.craft({id:'ridingwhip',n:1,once:1,need:{stick:1,hide:1}});return [m,seen,S.items.ridingwhip,S.items.stick,S.items.hide]}'''); ok('on the Make page under Horse, from one stick and one hide',q[0]=='stick: 1, hide: 1' and q[1] and q[2:]==[1,1,1],q); go(g,3,0); J("S.items.ridingwhip=1;S.busy=0")
    def back(): ev("w=>{LU.pos.set(w[0],G.land.height(w[0],w[1]),w[1]);LU.yaw=0}",w)
    def run(s,tool='ridingwhip',gal=True,m=1,watch=None):
        back(); J(f"S.tool='{tool}'"); stick(g,m,gal,0); return ev("""([n,w])=>{const o=[];for(let i=0;i<n;i++){LU.bo.hot=0;LU.fed=1;if(w)LU.sour=0;if(Math.hypot(LU.pos.x-w0[0],LU.pos.z-w0[1])>50)LU.pos.set(w0[0],G.land.height(...w0),w0[1]);G.camSet(0);G.step(1/30);o.push(LU.speed)}return o}""",[int(s*30),watch])
    ev("w=>{window.w0=w}",w); mounted(g,w[0],w[1],0); ok('she rides',ev("()=>G.mode")=='ride')
    J('CALM()'); v0=run(9,'hands',watch=1); base=sum(v0[-90:])/90; ok('no tap without it in her hand',ev('()=>SL')==0)
    J('CALM()'); run(6,gal=False,m=1); ok('no tap without the gallop',ev('()=>SL')==0)
    J('G.input.stick=null'); go(g,2,0); J('CALM()'); v1=run(16,watch=1); n=ev('()=>SL'); top=max(v1[90:]); ok('one at the start, then every few seconds',n in(3,4),n); ok('each a short burst, no miracle',1.05<top/base<1.14,(round(base,2),round(top,2))); ok('and between them a normal gallop',min(v1[-60:])<base*1.03,round(min(v1[-60:]),2))
    J('G.input.stick=null'); go(g,2,0); J('CALM()'); run(7); a=ev('()=>[SL,+LU.sour.toFixed(2),LU.warn|0,!!LU.whipped]'); ok('a tap or two is fine',a[0]==2 and a[1]<.35 and not a[2] and not a[3],a)
    J('CALM();LU.bond=130'); r=[]; 
    for _ in range(16):
        run(3); r.append(ev('()=>[SL,+LU.sour.toFixed(2),LU.warn|0,LU.bond]')); 
        if r[-1][2]>1: break
    print('    ',r); ok('kept up, the ears go flat and then it bucks',r[-1][2]>1 and 5<=r[-1][0]<=12,r[-1]); ok('that costs a little trust, never a heart',110<=r[-1][3]<130,r[-1][3]); ok('and it slows down whatever she wants',ev('()=>S.body.drop>0||S.body.halt>0||!G.input.toggleGallop'))
    ok('its page says why',ev("()=>{const m=S.nature.mood(LU);return m[0]==='whip'&&/whip/.test(m[1])&&/whip/i.test(S.body.tip(LU))&&LU.di.some(q=>/whip/.test(q[1]))}"),ev("()=>S.nature.mood(LU)"))
    sv=ev("()=>{S.save0();const h=JSON.parse(localStorage.getItem('riding-island.save'));const q=h.horses.find(q=>q.id===LU.id);return [q.wh,q.so,h.items?.ridingwhip]}"); ok('it is saved',sv[0]==1 and sv[1]>.3,sv)
    J("G.input.stick=null;G.input.toggleGallop=false"); s0=ev('()=>LU.sour'); go(g,20,0); s1=ev('()=>LU.sour'); ok('standing, it forgets',s1<s0-.3,(round(s0,2),round(s1,2))); go(g,20,0); ok('and then it is over',not ev('()=>LU.whipped') and ev("()=>S.nature.mood(LU)[0]")!='whip')
    ok('something kind is quicker',ev("()=>{LU.sour=.6;LU.whipped=1;S.nature.kind(LU,.8);return LU.sour}")<.3)
    q=ev("""()=>{const o={},ch=LU.ch,g=LU.g;for(const c of ['sweet','dreamy','proud','shy']){LU.ch=c;LU.nat=null;CALM();S.rwhip.tap(LU);o[c]=+LU.sour.toFixed(3)}LU.ch=ch;LU.nat=null;LU.g={...g,Z:'ZZ'};CALM();S.rwhip.tap(LU);o.zebra=+LU.sour.toFixed(3);LU.g=g;LU.nat=null;CALM();return o}"""); ok('proud and nervous mind more, the zebra most',max(q['sweet'],q['dreamy'])<min(q['proud'],q['shy'])<q['zebra'],q)
    J("CALM();G.input.tap.mount=1"); go(g,4,0); J("S.tool='ridingwhip';SL=0"); p=ev('()=>[LU.sour,LU.bond]'); J("R.pos.set(LU.pos.x+1,0,LU.pos.z);R.yaw=-1.57"); go(g,.6,0); J("G.input.tap.act=1"); go(g,1,0); z=[ev("()=>G.mode"),ev('()=>SL'),ev('()=>[LU.sour,LU.bond]'),p]; ok('on foot it only cuts the air',z[0]=='walk' and z[1]==0 and z[2][0]<=p[0] and z[2][1]>=p[1],z)
    ev("()=>{LU.sour=.6;LU.whipped=1;S.items.ridingwhip=1;S.save0()}"); i=ev("()=>LU.id"); g.reload(); g.wait_for_function("()=>window.__game&&__game.begin&&!document.body.classList.contains('loading')",timeout=60000)
    z=ev("i=>{const s=__game.surv,H=s.c.herd().find(h=>h.id===i);return [H.whipped,H.sour,s.items.ridingwhip,s.nature.mood(H)[0]]}",i); ok('and there after loading, with the reason',z[0]==1 and z[1]>.5 and z[2]==1 and z[3]=='whip',z); done()
def film(g):
    setup(g); ev=g.evaluate; w=ev("()=>G.wide(200,86)"); ev(GO); T(g,"S.items.ridingwhip=1;S.tool='ridingwhip';S.save=()=>{};S.diary.page.n=6;LU.tame=true;LU.bond=110;LU.tack({b:1,s:1,c:0});CALM()"); mounted(g,w[0],w[1],0); L=[]
    VI=((-1.57,3.3),(2.75,3.4),(-2.2,1.9))
    def pic(k):
        for a,r in VI[:k]: p=ev("()=>[LU.pos.x,LU.pos.y,LU.pos.z,LU.yaw]"); y=p[3]+a; c=[p[0]-math.sin(p[3])*.25,p[1]+1.55,p[2]-math.cos(p[3])*.25]; look(g,c,[c[0]+math.sin(y)*r,c[1]+.35,c[2]+math.cos(y)*r],36); L.append(grab(g))
    pic(3); stick(g,1,True,0); go(g,1.2,0); ev("()=>{CALM();S.rwhip.run=true;S.rwhip.next=0}")
    for t in range(8): go(g,.0667,0); pic(3)
    sheet('whip_ride',L,6,330); T(g,"G.input.stick=null;G.input.toggleGallop=false"); go(g,3,0); T(g,"G.input.tap.mount=1"); go(g,4,0); L.clear(); T(g,"LU.pos.x+=30;S.tool='ridingwhip'"); go(g,.8,0)
    def her(): 
        for a in (-.7,-1.9): rcam(g,[0,1.0,0],a,2.7,.2,36); L.append(grab(g))
    her(); stick(g,.7,False,0); go(g,.8,0); her(); stick(g,0,False,0); go(g,.8,0); T(g,"S.rwhip.swish()")
    for t in range(4): go(g,.11,0); her()
    sheet('whip_walk',L,6,330)
SCENE="""([bond,sour,fear,extra])=>{const w=w0;S.body.toss=null;S.buckoff.w=null;S.buckoff.cool=0;S.buckoff.pain=null;S.vitals.hp=1;S.vitals.dying=null;S.vitals.invuln=0;if(LU.act)S.nature.end(LU);CALM();LU.pos.set(w[0],G.land.height(w[0],w[1]),w[1]);LU.yaw=0;LU.bond=bond;LU.sour=sour;LU.warn=sour>.6?3:0;S.tool='hands';S.buckoff.fear=fear;Object.assign(LU,extra||{});window.EV=[]}"""
def buck(g):
    setup(g); ev=g.evaluate; w=ev("()=>G.wide(200,86)"); ev("w=>{window.w0=w}",w); ev(GO); ev("()=>{S.save=()=>{};S.diary.page.n=8;S.diary.ch=9;S.items={...S.items,lasso:1};LU.tame=true;LU.tr='deep';LU.ch='cheeky';LU.nat=null;LU.act=null;LU.tack({b:1,s:1,c:0});S.rides.run=null;const a=S.buckoff.ask.bind(S.buckoff),l=S.buckoff.bolt.bind(S.buckoff);S.buckoff.ask=(H,y)=>{EV.push(['ask',y]);a(H,y)};S.buckoff.bolt=(H,d,f)=>{EV.push(['bolt',Math.round(d)]);l(H,d,f)};window.EV=[]}")
    def up():
        for _ in range(4):
            if ev("()=>G.mode")=='ride': return
            ev("()=>{LU.huff=0;if(LU.act)S.nature.end(LU);G.input.stick=null;G.input.toggleGallop=false;S.vitals.hp=1;LU.speed=0;R.pos.set(LU.pos.x+1.1,0,LU.pos.z);R.yaw=-1.57}"); go(g,.4,0); T(g,'G.input.tap.mount=1'); go(g,3,0)
        ok('up again',False,ev("()=>G.mode"))
    def ride(bond,sour,fear,extra=None,gal=True,T_=14,seat=0,each=''):
        """hard on, until she sits in the grass or T_ seconds have gone"""
        up(); stick(g,1,True,0); go(g,2.5,0); ev(SCENE,[bond,sour,fear,extra]); ev("s=>{window.K0??=S.ward.k;S.ward.k=function(q){return q==='seat'?s:K0.call(this,q)}}",seat); warned=None; t=0
        while t<T_ and ev("()=>G.mode")=='ride':
            hard=gal or warned is None; stick(g,1 if hard else .3,hard,0); go(g,.1,0); t+=.1; T(g,'LU.wind=1;'+each)
            if warned is None and ev("()=>EV.length"): warned=t
        off=ev("()=>G.mode")!='ride'; r=dict(off=off,warn=warned,t=round(t,1)); 
        if off:
            stick(g,0,False,0); go(g,2.2,0); r['hp']=round(1-ev('()=>S.vitals.hp'),3); far=0
            for _ in range(24): go(g,.5,0); far=max(far,ev("()=>LU.pos.distanceTo(R.pos)"))
            r['far']=round(far,1); r['dry']=ev("()=>G.land.offshore(LU.pos.x,LU.pos.z)<-4")
        r['ev']=ev('()=>EV'); r['huff']=ev('()=>LU.huff||0'); return r
    a=ride(5,.2,.75,each='S.buckoff.fear=Math.max(S.buckoff.fear,.7);'); ok('a new horse, a fright and the gallop: off she goes',a['off'],a); ok('but it asked first',a['ev'] and a['ev'][0]==['ask','fright'] and a['t']-a['warn']>2,a)
    T(g,"S.c.callAll?S.c.callAll({x:R.pos.x,z:R.pos.z}):0"); go(g,16,0); ok('frightened, it comes when she calls',a['huff']==0 and ev("()=>LU.pos.distanceTo(R.pos)")<12 and a['far']>14,round(ev("()=>LU.pos.distanceTo(R.pos)"),1))
    b=ride(5,1.0,1,dict(whipped=1),each='S.buckoff.fear=1;LU.sour=Math.max(LU.sour,1);'); ok('worse hurts more and runs further',b['off'] and b['hp']>a['hp'] and b['far']>a['far']+8,(a['hp'],a['far'],b['hp'],b['far'])); ok('never more than a quarter',b['hp']<=.251 and a['hp']>.04); ok('on dry land',a['dry'] and b['dry'])
    c=ride(5,.2,.75,gal=False); ok('slowing down is enough',not c['off'] and c['warn'] is not None,c); up(); stick(g,1,True,0); go(g,2.5,0); ev(SCENE,[5,.2,.9,None]); go(g,.3,0); q0=ev("()=>!!S.buckoff.w"); stick(g,0,False,0); T(g,"LU.speed=0"); go(g,.8,0); T(g,"S.pet(LU)"); go(g,.2,0); ok('a hand on the neck ends it at once',q0 and ev("()=>!S.buckoff.w&&S.buckoff.fear===0")); T(g,'S.petting=null')
    m=ride(40,.2,.68,each='S.buckoff.fear=Math.max(S.buckoff.fear,.68);'); ok('a mild one: a tenth or so, a few metres and a look back',m['off'] and .08<m['hp']<.16 and m['ev'][-1][1]<16,m)
    fr=ev('''()=>{const o={},B=S.buckoff,b={id:'fire',fuel:50,x:LU.pos.x+1,z:LU.pos.z};B.fear=0;LU.act=null;const ok_=B.ok;B.ok=()=>true;const v=LU.speed;LU.speed=7;S.builds.push(b);B.around(LU);S.builds.splice(S.builds.indexOf(b),1);o.fire=B.fear;B.fear=0;B.around(LU);o.none=B.fear;LU.speed=v;B.ok=ok_;B.fear=0;return o}'''); ok('a fire close by at speed frightens, an empty field does not',fr['fire']>.5 and fr['none']==0,fr)
    e=ride(180,1.0,1,each='S.buckoff.fear=1;LU.sour=1;'); ok('of one mind: never',not e['off'] and not e['ev'],e); f=ride(120,1.0,1,each='S.buckoff.fear=1;LU.sour=1;'); ok('a close friend neither',not f['off'],f)
    h=ride(80,0,0); ok('and nobody does it out of the blue',not h['off'] and not h['ev'],h); i=ride(5,.0,0,T_=8); ok('not even a new one',not i['off'] and not i['ev'],i)
    j=ride(5,.2,.75,seat=.25,each='S.buckoff.fear=Math.max(S.buckoff.fear,.7);'); ok('a good seat stays on longer, or altogether',not j['off'] or j['t']-j['warn']>b['t']-b['warn']+1,(j,b['t']))
    up(); ev(SCENE,[5,.9,1,None]); T(g,'S.buckoff.cool=200'); stick(g,1,True,0); go(g,6,0); ok('not twice in a few minutes',ev("()=>G.mode")=='ride' and not ev('()=>EV.length')); T(g,'S.buckoff.cool=0;S.diary.page.n=3'); ev(SCENE,[5,.9,1,None]); stick(g,1,True,0); go(g,6,0); ok('nor in the first days',ev("()=>G.mode")=='ride' and not ev('()=>EV.length')); T(g,'S.ward.k=K0'); done()
def buckfilm(g):
    setup(g); ev=g.evaluate; w=ev("()=>G.wide(200,86)"); ev("w=>{window.w0=w}",w); ev(GO); ev("()=>{S.save=()=>{};S.diary.page.n=8;S.diary.ch=9;LU.tame=true;LU.tr='deep';LU.act=null;LU.tack({b:1,s:1,c:0})}"); mounted(g,w[0],w[1],0); stick(g,1,True,0); go(g,2,0); ev(SCENE,[5,.2,.8,None]); L=[]; k=0; off=0
    while k<150 and off<22:
        stick(g,0 if off else 1,not off,0); T(g,"if(G.mode==='ride')S.buckoff.fear=.8"); go(g,.1,0); k+=1; on=ev("()=>[!!S.buckoff.w,!!S.body.toss,G.mode]"); off+=on[2]!='ride'
        if on[1] or off and off%2 or on[0] and k%5==0: p=ev("()=>[(LU.pos.x+R.pos.x)/2,R.pos.y,(LU.pos.z+R.pos.z)/2]"); look(g,[p[0],p[1]+1.0,p[2]],[p[0]-6.4-off*.2,p[1]+1.9,p[2]+1],44); L.append(grab(g))
    sheet('buckoff',L[:36],6,330)
if __name__=='__main__':
    F={'film':film,'buckfilm':buckfilm,'buck':buck}.get((sys.argv+[''])[1],fn); run(F,560,440,False) if 'film' in F.__name__ else run(F,700,430)
