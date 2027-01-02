"""Fighting, played for real and measured: every weapon, both kinds of blow, guard and parry, dodge and roll, lock, stun and rope, arrows and bandages, falling and getting up, from the saddle, on touch, keys and pad.
combat.py [part ...] with parts: blows feel guard dodge lock stun wounds fall carry far ride pad mine beasts brawl hud round saddle bull first. Two at a time: combat.py blows feel guard & combat.py dodge lock ..."""
import sys,random
from fight import *
BAD=[]; PARTS=sys.argv[1:] or 'blows feel guard dodge lock stun wounds fall carry far ride pad mine beasts brawl hud round saddle bull first'.split()
def ok(w,y,m=''): print('ok  ' if y else 'BAD ',w,m); y or BAD.append(w)
FIN="""()=>{const el=n=>document.getElementById(n),at=n=>{const r=el(n).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};window.fin=(t,n,id=7)=>{const [x,y]=at(n);el(n).dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',clientX:x,clientY:y}))};window.vis=n=>{const e=el(n);return !!e&&!e.hidden&&getComputedStyle(e).display!='none'}}"""
IDLE="()=>[!!S.weapons.atk,!!S.combat.dodgeMove,!!S.combat.takedown,S.combat.blocking,S.weapons.chargeT>0,!!S.vitals.healing,!!S.vitals.pulling,!!S.vitals.lying]"
def tap(g,b,s=.05): g.evaluate("b=>fin('pointerdown',b)",b); go(g,s); g.evaluate("b=>fin('pointerup',b)",b)
def hold(g,b,s): tap(g,b,s)
def fresh(g,id,L): g.evaluate("()=>{G.input.tap={};G.input.lasso=false;G.input.keys.clear();G.input.blockB=G.input.crouchB=false}"); clear(g); field(g); arm(g,id); go(g,.35); foes(g,L); go(g,.1); clear_=0
def part(n):
    y=n in PARTS
    if y: print('--',n)
    return y
def fn(g):
    ev=g.evaluate; setup(g); ev(FIN); field(g); go(g,1); T(g,"G.input.mode='touch';document.body.dataset.input='touch';document.body.classList.remove('photo');for(const o of S.plains.oxen)o.mad=null")
    if part('blows'):
        for id in 'stick warclub shovel machete kukri cutlass scimitar goldscimitar royalsword longsword rapier excalibur axe boardaxe pickaxe mattock pike trident'.split():
            W=ev("id=>import('./src/weapons.js').then(m=>{const w=m.WEAPONS[id];return [w.reach,w.step,w.hit,w.dur,w.dmg,w.stam]})",id)
            fresh(g,id,[['brute',W[0]+W[1]-.12,.1]]); ev("()=>{const p=FOES[0];p.armor=1;p.hp=p.maxHp=900;p.daze=-900;p.maxPoise=p.poise=900;p.alerted=true}")
            s0=ev("()=>S.vitals.stam"); tap(g,'bAct'); go(g,.017,None,1/60); a=ev("()=>S.weapons.atk&&[S.weapons.atk.kind,S.vitals.stam]"); near=9; when=None
            for i in range(90):
                go(g,.0167,None,1/60); r=ev("""()=>{const p=FOES[0],v=new G.V(),W=S.weapons;let d=9;for(const f of [.4,.6,.8,1]){W.bladePoint(f,v);const y=Math.min(Math.max(v.y,p.pos.y+.3),p.pos.y+1.65);d=Math.min(d,Math.hypot(v.x-p.pos.x,v.y-y,v.z-p.pos.z))}return [d,900-p.hp,W.atk?.t]}""")
                if r[2] is not None: near=min(near,r[0])
                if r[1]>0 and when is None: when=(r[2],r[0]); left=2
                elif when and left>0: left-=1; when=(when[0],min(when[1],r[0])) # the picture in which it bites and the next two
                if r[2] is None: break
            good=when is not None and when[1]<.62 and near<.50
            ok(f'{id}: hits with the blade there',bool(a) and a[0]=='light' and good,f'lands at {when and round(when[0],2)} (wanted {W[2]}), blade {when and round(when[1],2)} from him, nearest {round(near,2)}, dmg {r[1]}')
            if id in('cutlass','rapier'): go(g,.1); ok('  costs breath',abs(s0-a[1]-W[5])<.02,(s0,a[1])); go(g,5); ok('  which comes back',ev("()=>S.vitals.stam>=S.vitals.maxStam()-.01"))
    if part('breath'):
        clear(g); T(g,"S.potions.on.po_run=99;S.vitals.regDelay=0;S.vitals.stam=1;S.food=1")
        def run_(sp,s): T(g,"S.vitals.stam=.8;S.vitals.regDelay=0;S.vitals.exhausted=false;G.input.toggleGallop=%s;G.input.stick={id:1,x:0,y:0,dx:0,dy:-1}"%str(sp).lower()); go(g,s); return ev("()=>[S.vitals.stam,R.speed]")
        a=run_(False,2); ok('a fast run with the stick costs nothing',a[0]>.8 and a[1]>4.6,a); b=run_(True,2); ok('a sprint does',b[0]<.75 and b[1]>a[1],b)
        T(g,"G.input.stick=null;G.input.toggleGallop=false;S.potions.on.po_run=0;S.items.axe=1;S.tool='axe';S.busy=0"); go(g,1); T(g,"S.vitals.stam=.8;S.vitals.regDelay=0"); y=ev("()=>S.weapons.attack('axe')"); go(g,.1); c=ev("()=>S.vitals.stam"); ok('an axe without a foe costs nothing',y and c>=.8,(y,c)); go(g,1.5)
    if part('feel'):
        fresh(g,'longsword',[['cutlass',1.7,0]]); ev("()=>{FOES[0].hp=900;FOES[0].daze=-900;FOES[0].poise=FOES[0].maxPoise=900}")
        N=ev("()=>S.weapons.n"); tap(g,'bAct'); go(g,.36); tap(g,'bAct'); go(g,.6); tap(g,'bAct'); go(g,1.4); ok('three taps, three blows',ev("()=>S.weapons.n")-N==3,ev("()=>S.weapons.n")-N)
        T(g,"window.KIND=[];const A=S.weapons.attack;S.weapons.attack=function(...a){const r=A.apply(this,a);if(r)KIND.push(this.atk.kind);return r}")
        hold(g,'bAct',.5); go(g,1.5); hold(g,'bAct',1.2); go(g,1.2); ok('held: heavy, and by itself when held too long',ev("()=>KIND")==['heavy','heavy'],ev("()=>KIND"))
        ev("()=>{KIND.length=0;fin('pointerdown','bAct')}"); go(g,.5); ev("()=>S.toggle(true)"); go(g,.2); ev("()=>fin('pointerup','bAct')"); go(g,.2); ev("()=>S.toggle(false)"); go(g,.6); ok('the bag swallows a held blow',ev("()=>KIND")==[] and ev("()=>S.weapons.chargeT")==0,ev("()=>KIND"))
        ev("()=>{KIND.length=0;G.input.tap.jump=1}"); go(g,.2); tap(g,'bAct',.04); hp=ev("()=>FOES[0].hp"); y=0
        for i in range(40):
            go(g,.033); r=ev("()=>[R.aloft,FOES[0].hp]")
            if r[1]<hp: y=r[0]; break
        ok('out of a jump: lands with her feet',ev("()=>KIND")==['jump'] and r[1]<hp and y<.05,(ev("()=>KIND"),y,hp-r[1])); go(g,1.2)
        T(g,"S.vitals.stam=.02;S.vitals.exhausted=true;S.vitals.regDelay=9;KIND.length=0"); tap(g,'bAct'); go(g,.05); d=ev("()=>S.weapons.atk?.dur"); go(g,2); ok('without breath slower, not never',d and d>.8,d); T(g,"S.vitals.regDelay=0"); go(g,6); ok('breath comes back from nothing',ev("()=>!S.vitals.exhausted&&S.vitals.stam>.5"))
        # what one hits: who stands behind her is not hit
        fresh(g,'cutlass',[['cutlass',1.3,0],['pike',-1.3,0]]); h=ev("()=>FOES.map(p=>p.hp)"); tap(g,'bAct'); go(g,1); r=ev("()=>FOES.map(p=>p.hp)"); ok('nobody behind her is hit',r[0]<h[0] and r[1]==h[1],(h,r))
        fresh(g,'scimitar',[['cutlass',1.25,-.8],['pike',1.25,.8]]); h=ev("()=>FOES.map(p=>p.hp)"); tap(g,'bAct'); go(g,1); r=ev("()=>FOES.map(p=>p.hp)"); ok('the wide blade takes two',r[0]<h[0] and r[1]<h[1],(h,r))
        fresh(g,'cutlass',[]); ev("()=>{S.items.venom=1;S.weapons.coat('venom')}"); foes(g,[['cutlass',1.4,0]]); ev("()=>{FOES[0].hp=FOES[0].maxHp=200}"); tap(g,'bAct'); go(g,.8); a=ev("()=>[FOES[0].hp,FOES[0].poisonT]"); go(g,3); b=ev("()=>FOES[0].hp"); ok('venom goes on working',a[1]>5 and b<a[0]-3,(a,b))
        clear(g); ok('nothing left over',not any(ev(IDLE)),ev(IDLE))
    if part('guard'):
        hit="k=>{const p=FOES[0];S.vitals.invuln=0;const b=S.combat.interceptHit(p,.14);if(b!=='parry')S.vitals.hurt(b?b.dmg:.14,p.pos,b?{blocked:true}:{});return b==='parry'?1:b?2:0}"
        fresh(g,'cutlass',[['cutlass',1.6,0]]); ok('the guard button is there',ev("()=>vis('bBlock')"))
        ev("()=>fin('pointerdown','bBlock')"); go(g,.1); ok('a fresh guard parries',ev(hit)==1); go(g,.5); h=ev("()=>S.vitals.hp"); s=ev("()=>S.vitals.stam"); ok('an old one only blocks',ev(hit)==2); r=ev("()=>[S.vitals.hp,S.vitals.stam]"); ok('  most of it, for breath',0<h-r[0]<.05 and r[1]<s-.08,(h,s,r))
        for i in range(3): ev("()=>fin('pointerup','bBlock')"); go(g,.07); ev("()=>fin('pointerdown','bBlock')"); go(g,.07); 
        ok('lifting it again and again is no parry',ev(hit)==2)
        ev("()=>{const p=FOES[0];p.pos.x=R.pos.x-Math.sin(R.yaw)*1.4;p.pos.z=R.pos.z-Math.cos(R.yaw)*1.4}"); ok('nothing held behind her back',ev(hit)==0); ev("()=>{const p=FOES[0];p.pos.x=R.pos.x+Math.sin(R.yaw)*1.5;p.pos.z=R.pos.z+Math.cos(R.yaw)*1.5;S.vitals.hp=1}")
        go(g,.5); ev("()=>{S.vitals.stam=.1}"); ev(hit); go(g,.1); ok('her arms give way when breath is gone',not ev("()=>S.combat.blocking")); ev("()=>fin('pointerup','bBlock')"); go(g,4)
        ok('and she can lift it again',(ev("()=>fin('pointerdown','bBlock')"),go(g,.3),ev("()=>S.combat.blocking"))[2]); ev("()=>{S.items.buckler=1}"); go(g,.5); h=ev("()=>S.vitals.hp"); ev("()=>{S.vitals.invuln=0;S.vitals.hurt(.2,FOES[0].pos,{arrow:1})}"); ok('a shield stops an arrow',ev("()=>[S.vitals.hp,S.vitals.stuck.length]")==[h,0]); ev("()=>fin('pointerup','bBlock')"); go(g,.2)
        # against a real one: his swing is seen coming, and the parry goes with it
        fresh(g,'cutlass',[['cutlass',1.6,0]]); wake(g); done=0
        for i in range(200):
            go(g,.033); w=ev("()=>FOES[0].windup")
            if 0<w<.16: ev("()=>fin('pointerdown','bBlock')"); go(g,.25); done=ev("()=>[FOES[0].staggerT,S.vitals.hp]"); break
        ok('parried when his blow comes: he staggers',done and done[0]>2 and done[1]==1,done); ev("()=>fin('pointerup','bBlock')"); go(g,.2); l=ev("()=>document.getElementById('bAct').textContent.trim()"); hp=ev("()=>FOES[0].hp"); tap(g,'bAct'); go(g,1.2); r=ev("()=>[FOES[0].hp,FOES[0].state]"); ok('and is open for a riposte',l in('Finish him','Finish her') and r[0]<hp-60,(l,hp,r))
        clear(g); go(g,.5); ok('nothing left over',not any(ev(IDLE)),ev(IDLE))
    if part('dodge'):
        fresh(g,'cutlass',[['cutlass',2.2,0]]); s=ev("()=>S.vitals.stam"); p0=ev("()=>[R.pos.x,R.pos.z]"); tap(g,'bCrouch',.06); go(g,.1); a=ev("()=>[!!S.combat.dodgeMove,S.combat.dodgeMove?.roll,S.combat.iframes>0,S.vitals.stam]"); ok('a tap: aside',a[:3]==[True,False,True] and a[3]<s-.1,a); ev("()=>{S.vitals.hp=1;S.vitals.hurt(.3,FOES[0].pos)}"); ok('  nothing touches her meanwhile',ev("()=>S.vitals.hp")==1); go(g,.6); d=ev("p=>Math.hypot(R.pos.x-p[0],R.pos.z-p[1])",p0); ok('  as far as a leap goes',.8<d<2.4,d)
        T(g,"S.vitals.stam=1"); p0=ev("()=>[R.pos.x,R.pos.z]"); hold(g,'bCrouch',.3); a=ev("()=>[S.combat.dodgeMove?.roll]"); low=(9,)
        for i in range(24): go(g,.033); low=min(low,tuple(ev("()=>{return ['LeftFoot','RightFoot','LeftToeBase','RightToeBase','Head','Hips','LeftHand','RightHand'].map(n=>[+(R.J[n].p.y-R.lay(R.J[n].p.x,R.J[n].p.z)).toFixed(3),n]).sort((a,b)=>a[0]-b[0])[0]}")))
        d=ev("p=>Math.hypot(R.pos.x-p[0],R.pos.z-p[1])",p0); ok('held: a roll',a==[True] and 1.6<d<4,(a,d)); ok('  nothing of her in the ground',low[0]>-.055,low)
        go(g,.6); T(g,"S.vitals.stam=.03;S.vitals.exhausted=true;S.vitals.regDelay=2"); tap(g,'bCrouch'); go(g,.05); ok('no breath, no leap',not ev("()=>!!S.combat.dodgeMove")); T(g,"S.vitals.stam=1;S.vitals.exhausted=false")
        tap(g,'bAct'); go(g,.42); tap(g,'bCrouch'); go(g,.05); ok('out of a landed blow she can leap',ev("()=>!!S.combat.dodgeMove&&!S.weapons.atk")); go(g,1.2); hold(g,'bCrouch',.3); go(g,.55); tap(g,'bAct',.03); go(g,.03); ok('a blow out of the roll',ev("()=>S.weapons.atk?.kind")=='roll',ev("()=>S.weapons.atk?.kind")); go(g,1.2)
        ok('nothing left over',not any(ev(IDLE)),ev(IDLE)); clear(g); go(g,.3); ok('without anybody near the button sneaks again',ev("()=>document.getElementById('bCrouch').textContent.trim()")=='Sneak')
    if part('lock'):
        fresh(g,'cutlass',[['cutlass',4,0],['pike',6,2]]); ev("()=>{G.input.mode='keys'}"); g.keyboard.press('KeyU'); go(g,.1); a=ev("()=>FOES.indexOf(S.combat.locked)"); ok('U: the one before her',a==0,a); go(g,.5); g.keyboard.press('KeyU'); go(g,.1); ok('again: lets go',ev("()=>!S.combat.locked")); g.keyboard.press('KeyU'); go(g,.1); ev("()=>S.pirates.killPirate(FOES[0])"); go(g,.1); ok('lets go of the dead',ev("()=>!S.combat.locked&&!S.combat.reticle.visible"))
        g.keyboard.press('KeyU'); go(g,.1); ok('then the next one',ev("()=>FOES.indexOf(S.combat.locked)")==1); ev("()=>{R.pos.x+=40}"); go(g,.1); ok('lets go of who is far away',ev("()=>!S.combat.locked")); ev("()=>{G.input.mode='touch'}")
        fresh(g,'cutlass',[['cutlass',3,0]]); go(g,.3); T(g,"G.camSet(R.yaw)"); go(g,.8); xy=ev("()=>{const v=new G.V(FOES[0].pos.x,FOES[0].pos.y+1.2,FOES[0].pos.z).project(G.camera);return [(v.x*.5+.5)*innerWidth,(.5-v.y*.5)*innerHeight]}"); ev("p=>{G.input.tapAt={x:p[0],y:p[1]}}",xy); go(g,.1); ok('a finger on him',ev("()=>!!S.combat.locked"),xy)
    if part('stun'):
        fresh(g,'stick',[['cutlass',1.2,0]]); tap(g,'bAct'); go(g,.9); tap(g,'bAct'); go(g,.9); tap(g,'bAct'); go(g,.9); a=ev("()=>FOES[0].state"); ok('three with a stick: out cold',a=='ko',a); T(g,"S.items.lasso=1;S.tool='lasso';FOES[0].looted=true;FOES[0].loot=null"); go(g,.8); l=ev("()=>document.getElementById('bAct').textContent.trim()"); T(g,"const p=FOES[0];S.combat.startTakedown(p,'hogtie')"); go(g,1.5); ok('and tied up',ev("()=>FOES[0].state")=='tied',l)
        T(g,"S.combat.pickUp(FOES[0])"); go(g,.6); ok('carried',ev("()=>S.combat.carrying===FOES[0]")); T(g,"S.combat.throwBody()"); go(g,2); ok('and thrown',ev("()=>!S.combat.carrying&&!FOES[0].thrown&&S.combat.thrownBodies.length==0"))
        fresh(g,'cutlass',[['cutlass',1.0,0]]); T(g,"FOES[0].yaw=R.yaw;S.tool='hands'"); go(g,.3)
        for i in range(4): T(g,"FOES[0].alerted=false"); go(g,.034)
        l=ev("()=>document.getElementById('bAct').textContent.trim()"); T(g,"FOES[0].alerted=false"); tap(g,'bAct'); go(g,1.8); ok('from behind, bare hands',ev("()=>FOES[0].state")=='ko',(l,ev("()=>FOES[0].state")))
        fresh(g,'cutlass',[['cutlass',1.0,0]]); T(g,"FOES[0].yaw=R.yaw;"); go(g,.3); T(g,"FOES[0].alerted=false"); tap(g,'bAct'); go(g,1.4); ok('from behind, a blade',ev("()=>FOES[0].state")=='dead',ev("()=>FOES[0].state")); ok('nothing left over',not any(ev(IDLE)),ev(IDLE))
    if part('wounds'):
        fresh(g,'cutlass',[]); hp=ev("()=>S.vitals.hp"); d0=ev("()=>S.ward.k('def')||0"); ev("()=>S.vitals.hurt(.2,{x:R.pos.x+3,z:R.pos.z},{arrow:1})"); a=ev("()=>[S.vitals.hp,S.vitals.stuck.length]"); ok('an arrow stays in her',a[1]==1 and abs(hp-a[0]-.2*(1-d0))<.01,(a,d0)); go(g,.6); go(g,8); ok('and bleeds',ev("()=>S.vitals.hp")<a[0]); l=ev("()=>[vis('bHeal'),document.getElementById('bHeal').textContent.trim()]"); ok('the button says so',l==[True,'Pull'],l); T(g,"G.input.tap.heal=1"); go(g,1.3); ok('pulled out, and kept',ev("()=>[S.vitals.stuck.length,S.items.arrows]")==[0,10],ev("()=>[S.vitals.stuck.length,S.items.arrows]"))
        T(g,"S.vitals.hp=.4;S.items.bandage=2;S.vitals.hurtT=0"); go(g,.2); T(g,"G.input.tap.heal=1"); go(g,.5); ev("()=>{S.vitals.invuln=0;S.vitals.hurt(.05,{x:R.pos.x+1,z:R.pos.z})}"); go(g,1.2); ok('a blow spoils the bandage, and it is not lost',ev("()=>[S.items.bandage,!!S.vitals.healing]")==[2,False]); h=ev("()=>S.vitals.hp"); T(g,"S.busy=0;G.input.tap.heal=1"); go(g,1.8); ok('in peace it helps',ev("()=>S.vitals.hp")>h+.4 and ev("()=>S.items.bandage")==1)
        T(g,"S.vitals.invuln=0;S.vitals.hp=1"); ev("()=>{S.vitals.hurt(.1,{x:R.pos.x+1,z:R.pos.z});S.vitals.hurt(.1,{x:R.pos.x,z:R.pos.z+1})}"); ok('two at once count once',ev("()=>S.vitals.hp")>.89,ev("()=>S.vitals.hp"))
        T(g,"const k=S.ward.k;S.ward.k=function(q){return q==='def'?.3:k.apply(this,arguments)};S.vitals.invuln=0;S.vitals.hp=1;S.vitals.hurt(.2,null);S.ward.k=k"); ok('armour takes its part',abs(ev("()=>S.vitals.hp")-.86)<.005,ev("()=>S.vitals.hp"))
    if part('fall'):
        fresh(g,'cutlass',[]); T(g,"S.items.bandage=3;S.wake0=[R.pos.x+30,R.pos.z];S.camp.home=()=>null;S.vitals.hp=.1;S.vitals.invuln=0;S.vitals.hurt(.9,{x:R.pos.x+1,z:R.pos.z})"); go(g,1.3); a=ev("()=>[!!S.vitals.lying,R.hips.position.y,document.getElementById('fade').classList.contains('on')]"); ok('she goes down, and one sees it',a[0] and a[1]<.25 and not a[2],a); go(g,.6); ok('then it gets dark',ev("()=>document.getElementById('fade').classList.contains('on')")); go(g,1.6); a=ev("()=>[!!S.vitals.dying,S.vitals.hp,!!S.vitals.deathBag,S.items.bandage||0]"); ok('and wakes somewhere else, without her things',a[0]==False and a[1]>.7 and a[2] and a[3]==0,a); go(g,2.6); ok('on her feet',ev("()=>[!!S.vitals.lying,S.busy>0,R.J.Hips.p.y>.8]")==[False,False,True],ev("()=>[!!S.vitals.lying,S.busy,R.J.Hips.p.y]"))
        d=ev("()=>{S.save();return JSON.parse(localStorage.getItem('riding-island.save')).vitals}"); ok('the bag is in the save',d['deathBag']['items'].get('bandage')==3,d['deathBag']); T(g,"const b=S.vitals.deathBag;R.pos.set(b.x,0,b.z+.05)"); go(g,.4); l=ev("()=>document.getElementById('bAct').textContent.trim()"); tap(g,'bAct'); go(g,.8); ok('found again, sword in hand',l=='My gear' and ev("()=>[S.items.bandage,S.tool,!!S.vitals.deathBag]")==[3,'cutlass',False],(l,ev("()=>[S.items.bandage,S.tool]")))
        T(g,"G.input.stick={id:1,x:0,y:0,dx:0,dy:-1}"); p0=ev("()=>[R.pos.x,R.pos.z]"); go(g,1); ok('she walks',ev("p=>Math.hypot(R.pos.x-p[0],R.pos.z-p[1])",p0)>1.5); T(g,"G.input.stick=null")
    if part('carry'):
        def mid(id='cutlass'): fresh(g,id,[]); T(g,"S.combat.inCombat=()=>true;S.weapons.attack(S.tool)"); go(g,.1)
        mid(); p=ev("()=>[R.pos.x,R.pos.z]"); T(g,f"LU.pos.set({p[0]}+1,0,{p[1]});"); a=ev(IDLE)
        for i in range(12): ev("()=>{if(G.mode==='walk')G.input.tap.mount=1}"); go(g,.1)
        go(g,4); ok('into the saddle: no blow left',not any(ev(IDLE)) and ev("()=>G.mode")=='ride',(a,ev(IDLE),ev("()=>G.mode"))); T(g,"G.input.tap.mount=1"); go(g,3)
        for m,js,n in (('water',"const a=2;let r=200;while(G.S&&0);for(r=150;r<600;r+=2){const s=S.c.surface(Math.cos(a)*r,Math.sin(a)*r);if(s.water-s.h>1.6)break}R.pos.set(Math.cos(a)*r,0,Math.sin(a)*r)",1.0),('bag',"S.toggle(true)",.5),('held guard, then the bag',"G.input.blockB=true",.3)):
            mid(); T(g,js); go(g,n)
            if 'guard' in m: T(g,"S.toggle(true)"); go(g,.2); ok('no guard under the bag',not ev("()=>S.combat.blocking")); T(g,"G.input.blockB=false")
            T(g,"S.open&&S.toggle(false)"); go(g,1.2); ok(m+': no blow left',not any(ev(IDLE)),ev(IDLE)); T(g,"delete S.combat.inCombat")
        mid(); T(g,"S.vitals.stuck.push&&S.vitals.night();S.weapons.drop()"); T(g,"S.combat.startDodge(true)"); go(g,.1); s=ev("()=>{S.save();return localStorage.getItem('riding-island.save')}"); T(g,"const d=JSON.parse(localStorage.getItem('riding-island.save'));S.weapons.load(d.weapons);S.vitals.load(d.vitals);S.combat.load(d.combat)"); go(g,.1); ok('a loaded game: no move left',not any(ev(IDLE)),ev(IDLE)); T(g,"delete S.combat.inCombat")
    if part('far'):
        for id,lo in (('bow',30),('hornbow',30),('lavabow',45),('crossbow',55),('arbalest',80)):
            fresh(g,id,[['cutlass',11,0]]); T(g,"FOES[0].hp=FOES[0].maxHp=400;FOES[0].daze=-900;G.camSet(R.yaw)"); go(g,.6); T(g,"S.combat.lockTarget(FOES[0])"); go(g,1.2); b=ev("()=>[S.items.arrows,S.items.bolts]"); ev("()=>fin('pointerdown','bAct')"); go(g,1.2); T(g,"S.archery.sway=0"); ev("()=>fin('pointerup','bAct')"); go(g,1.2); r=ev("()=>[400-FOES[0].hp,FOES[0].burnT,S.items.arrows,S.items.bolts]"); ok(id+' hits what she looks at',r[0]>=lo,(r,b))
            if id=='lavabow': ok('  and burns',r[1]>0)
            if 'b' in id[-1:] or id in('crossbow','arbalest'):
                t=ev("()=>S.weapons.reloadT"); go(g,3); ok('  loads again',ev("()=>S.weapons.reloadT")==0,t)
        fresh(g,'bow',[['cutlass',9,0]]); T(g,"S.items.varrows=3;S.archery.tip=true;FOES[0].hp=FOES[0].maxHp=400;FOES[0].daze=-900;G.camSet(R.yaw);S.combat.lockTarget(FOES[0])"); go(g,1.2); ev("()=>fin('pointerdown','bAct')"); go(g,1.2); ev("()=>fin('pointerup','bAct')"); go(g,1); r=ev("()=>[400-FOES[0].hp,FOES[0].poisonT,S.items.varrows]"); ok('venom on an arrow',r[0]>40 and r[1]>0 and r[2]==2,r)
    if part('ride'):
        HIT={'cutlass':.29,'scimitar':.29,'goldscimitar':.29,'boardaxe':.43}
        for id,kind in (('cutlass','mounted'),('scimitar','mounted'),('pike','charge'),('boardaxe','mounted'),('goldscimitar','mounted')): # the pike needs a fresh horse
            clear(g); field(g); arm(g,id); go(g,.2); p=ev("()=>[R.pos.x,R.pos.z]"); mounted(g,p[0]+2,p[1],1); T(g,"G.input.stick={id:1,x:0,y:0,dx:0,dy:-1};G.input.toggleGallop=true"); go(g,3.2,1); ev("()=>{const k=R.yaw;R.yaw=LU.yaw;const o=R.pos.clone();R.pos.copy(LU.pos);window.O=o}"); foes(g,[['cutlass',7.5,-1.25]]); ev("()=>{FOES[0].hp=FOES[0].maxHp=400;FOES[0].daze=-900}"); v=ev("()=>LU.speed"); hit=0; K=None; reach=9
            for i in range(60):
                go(g,.033,1); d=ev("()=>{const p=FOES[0].pos,H=LU,f=(p.x-H.pos.x)*Math.sin(H.yaw)+(p.z-H.pos.z)*Math.cos(H.yaw);return [f,LU.speed]}")
                if K is None and d[0]<d[1]*(.33 if kind=='charge' else HIT[id])+(1.9 if kind=='charge' else .7): tap(g,'bAct',.03); K=ev("()=>S.weapons.atk?.kind")
                r=ev("()=>{const v=S.weapons.bladePoint(.9,new G.V()),p=FOES[0];return [400-p.hp,Math.hypot(v.x-p.pos.x,v.z-p.pos.z)]}")
                if S_(r): reach=min(reach,r[1])
                if r[0]>0: hit=r[0]; break
            ok(f'{id} from the saddle at {v:.0f} m/s',K==kind and hit>0,(K,hit,'blade',round(r[1],2)))
            T(g,"G.input.stick=null;G.input.toggleGallop=false"); go(g,2.5,1); T(g,"G.input.tap.mount=1"); go(g,3); ok('  down again, nothing left over',not any(ev(IDLE)) and ev("()=>G.mode")=='walk',(ev(IDLE),ev("()=>G.mode")))
    if part('pad'):
        ev("()=>{window.PD={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[PD];window.pb=(i,v)=>{PD.buttons[i]={pressed:!!v,value:v?1:0}}}")
        fresh(g,'cutlass',[['cutlass',1.6,0]]); ev("()=>{window.BELT=0;G.input.set('pad')}"); go(g,.1); ev("()=>pb(4,1)"); go(g,.3); a=ev("()=>[S.combat.blocking,S.tool!='cutlass']"); ev("()=>pb(4,0)"); go(g,.1); b=ev("()=>S.tool!='cutlass'"); ok('LB guards and changes nothing',a[0] and not a[1] and not b,(a,b)); h=ev("()=>FOES[0].hp"); ev("()=>pb(5,1)"); go(g,.06); ev("()=>pb(5,0)"); go(g,.8); ok('RB strikes',ev("()=>FOES[0].hp")<h); ev("()=>pb(1,1)"); go(g,.06); ev("()=>pb(1,0)"); go(g,.06); ok('B leaps aside',ev("()=>!!S.combat.dodgeMove")); go(g,1); ev("()=>pb(1,1)"); go(g,.3); ok('B held rolls',ev("()=>!!S.combat.dodgeMove?.roll")); ev("()=>pb(1,0)"); go(g,1); T(g,"G.camSet(Math.atan2(FOES[0].pos.x-R.pos.x,FOES[0].pos.z-R.pos.z))"); go(g,.2); ev("()=>pb(11,1)"); go(g,.05); ev("()=>pb(11,0)"); go(g,.1); ok('the right stick locks',ev("()=>!!S.combat.locked")); clear(g); go(g,1); T(g,"S.items.lasso=S.items.rod=1"); ev("()=>pb(4,1)"); go(g,.1); ev("()=>pb(4,0)"); go(g,.2); ok('in peace LB changes the tool again',ev("()=>S.tool")!='cutlass',ev("()=>S.tool")); ev("()=>{delete navigator.getGamepads;G.input.set('touch')}")
    if part('mine'):
        fresh(g,'pickaxe',[]); T(g,"const o=S.c.solids.filter(o=>o.rock&&o.r>.5&&o.r<1.5&&!o.broken&&S.c.surface(o.x+o.r+1,o.z).water<S.c.surface(o.x+o.r+1,o.z).h).sort((a,b)=>Math.hypot(a.x-R.pos.x,a.z-R.pos.z)-Math.hypot(b.x-R.pos.x,b.z-R.pos.z))[0];window.RO=o;R.pos.set(o.x+o.r+.8,0,o.z);R.yaw=-Math.PI/2"); go(g,.6); l=ev("()=>document.getElementById('bAct').textContent.trim()"); s=ev("()=>S.items.stone||0")
        for i in range(6): T(g,"S.vitals.stam=1"); tap(g,'bAct'); go(g,1.3)
        ok('a rock comes apart',ev("()=>S.weapons.broken.length>0") and ev("()=>S.items.stone||0")>s,(l,ev("()=>[RO.mineHits,RO.r,S.items.stone]")))
    if part('beasts'):
        fresh(g,'axe',[]); r=ev("()=>{const o=S.plains.oxen.find(o=>!o.dead&&!o.kid&&!o.friend&&o.sex!=='m');o.pos.set(R.pos.x+Math.sin(R.yaw)*1.5,0,R.pos.z+Math.cos(R.yaw)*1.5);o.v=0;window.OX=o;return o.root.scale.x}"); n=0
        while n<4 and not ev("()=>OX.hurt>=1"): n+=1; ev("()=>{const o=OX;o.pos.set(R.pos.x+Math.sin(R.yaw)*1.5,0,R.pos.z+Math.cos(R.yaw)*1.5);o.v=0;S.weapons.attack('axe')}"); go(g,1.2)
        ok('an ox feels it',ev("()=>OX.hurt")>=1,(ev("()=>OX.hurt"),f'after {n} blows'))
        fresh(g,'cutlass',[]); ev("()=>{const D=S.dogs.wild[0];if(!D)return;D.pos.set(R.pos.x+Math.sin(R.yaw)*1.4,0,R.pos.z+Math.cos(R.yaw)*1.4);window.DG=D}"); T(g,"window.DG&&S.weapons.attack('cutlass')"); go(g,1); d=ev("()=>window.DG?Math.hypot(DG.pos.x-R.pos.x,DG.pos.z-R.pos.z):9"); ok('a wild dog thinks again',d>2,d)
    if part('brawl'):
        random.seed(4); out=[]
        # an even fight has luck in it: up to nine of them, until she has won one and been hurt in one
        for id in ('cutlass','warclub','rapier')*3:
            if len(out)>2 and any(o[2]==0 for o in out) and any(o[3]<.95 for o in out): break
            fresh(g,id,[['cutlass',5,1],['machete',6,-2]]); wake(g); t=0; down=0
            while t<45:
                s=ev("()=>[FOES.filter(p=>p.state=='alive').length,S.vitals.hp,!!S.vitals.dying,Math.min(...FOES.filter(p=>p.state=='alive').map(p=>p.windup>0?p.windup:9)),Math.min(...FOES.filter(p=>p.state=='alive').map(p=>Math.hypot(p.pos.x-R.pos.x,p.pos.z-R.pos.z)))]")
                if s[2] or not s[0]: break
                if s[3]<.25 and random.random()<.5: tap(g,'bCrouch',.05); go(g,.35); t+=.4
                elif s[4] is not None and s[4]<2.1: tap(g,'bAct',.05 if random.random()<.8 else .4); go(g,.3); t+=.4
                else: T(g,"const p=FOES.filter(p=>p.state=='alive').sort((a,b)=>Math.hypot(a.pos.x-R.pos.x,a.pos.z-R.pos.z)-Math.hypot(b.pos.x-R.pos.x,b.pos.z-R.pos.z))[0];G.camSet(Math.atan2(p.pos.x-R.pos.x,p.pos.z-R.pos.z));G.input.stick={id:1,x:0,y:0,dx:0,dy:-.7}"); go(g,.2); T(g,"G.input.stick=null"); t+=.2
            out.append((id,round(t),s[0],round(s[1],2)))
        print('  two raiders, a middling fighter:',out); ok('neither hopeless nor a stroll',any(o[2]==0 for o in out) and any(o[3]<.95 for o in out),out)
        go(g,4); clear(g); go(g,2); ok('she stands there afterwards',not any(ev(IDLE)),ev(IDLE))
    if part('hud'):
        BOX="""()=>{const L=[...document.querySelectorAll('.pad>button,#bEye,#bMenu,#bBug')].filter(b=>b.offsetParent&&getComputedStyle(b).visibility!=='hidden'&&+getComputedStyle(b).opacity>0).map(b=>{const r=b.getBoundingClientRect();return [b.id,r.x+r.width/2,r.y+r.height/2,r.width/2]});const o=[];for(let i=0;i<L.length;i++){const a=L[i];if(a[1]-a[3]<-1||a[1]+a[3]>innerWidth+1||a[2]+a[3]>innerHeight+1||a[2]-a[3]<-1)o.push(a[0]+' outside');for(let j=0;j<i;j++){const b=L[j],d=a[3]+b[3]-Math.hypot(a[1]-b[1],a[2]-b[2]);if(d>2)o.push(a[0]+' on '+b[0]+' '+d.toFixed(0))}}return [L.map(a=>a[0]+':'+document.getElementById(a[0]).textContent.trim()),o,Object.fromEntries(L.map(a=>[a[0],Math.round(Math.hypot(innerWidth-a[1],innerHeight-a[2]))]))]}"""
        for w,h,n in ((390,664,'u'),(725,331,'s')):
            g.set_viewport_size({'width':w,'height':h}); fresh(g,'cutlass',[['cutlass',2.2,.3],['archer',6,-2]]); ev("()=>{Object.assign(S.items,{torch:1,bandage:3,lasso:1,coconut:3,bucket:1});S.vitals.hp=.45;FOES[0].hp=40;G.camSet(R.yaw);S.combat.lockTarget(FOES[0])}"); go(g,1); g.wait_for_timeout(500); r=ev(BOX); ok(n+' in a fight: no button on another',not r[1],r[:2]); ok(n+' guard, dodge and strike lie under the thumb',all(k in r[2] and r[2][k]<215 for k in ('bBlock','bCrouch','bAct')),r[2]); shot(g,f'combat_hud_{n}')
            ev("()=>{S.vitals.invuln=0;S.vitals.hurt(.05,{x:R.pos.x+3,z:R.pos.z},{arrow:1});FOES[0].staggerT=3;FOES[0].pos.x=R.pos.x+Math.sin(R.yaw)*1.4;FOES[0].pos.z=R.pos.z+Math.cos(R.yaw)*1.4}"); go(g,.6); g.wait_for_timeout(500); r=ev(BOX); ok(n+' hurt, and he staggers',not r[1],r[:2]); shot(g,f'combat_hud2_{n}'); clear(g)
            field(g); arm(g,'cutlass'); p=ev("()=>[R.pos.x,R.pos.z]"); mounted(g,p[0]+2,p[1],1); foes(g,[['pike',7,-2]]); T(g,"S.combat.lockTarget(FOES[0])"); go(g,1); g.wait_for_timeout(400); r=ev(BOX); ok(n+' on the horse',not r[1],r[:2]); shot(g,f'combat_hud3_{n}'); clear(g); T(g,"G.input.tap.mount=1"); go(g,3)
    if part('round'): # eyes on him: round him, back from him, away from him at a run
        for n,x,y,sp in (('to the left',-1,0,False),('to the right',1,0,False),('backwards',0,1,False),('towards him',0,-1,False),('away at a run',0,1,True)):
            fresh(g,'cutlass',[['cutlass',9 if y<0 else 4,0]]); T(g,"S.vitals.stam=1;G.camSet(R.yaw);S.combat.lockTarget(FOES[0]);G.input.toggleGallop=%s;G.input.stick={id:1,x:0,y:0,dx:%f,dy:%f}"%(str(sp).lower(),x,y)); go(g,.5); a=ev("()=>[R.pos.x,R.pos.z]"); go(g,.7); r=ev("""a=>{const f=Math.atan2(FOES[0].pos.x-R.pos.x,FOES[0].pos.z-R.pos.z),d=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))*57.3,m=Math.atan2(R.pos.x-a[0],R.pos.z-a[1]);return [d(R.yaw,f),d(m,R.yaw),R.speed,R.act.split('|')[0]].map(q=>typeof q=='number'?+q.toFixed(1):q)}""",a)
            want={'to the left':(60,120),'to the right':(60,120),'backwards':(150,180),'towards him':(0,25),'away at a run':(0,25)}[n]; ok(n,(r[0]>120 if sp else r[0]<14) and want[0]<=r[1]<=want[1] and (r[2]>4.5 if sp else r[2]>1.2),('off him, off her nose, m/s',r))
            low=ev("()=>{let l=9,x=9;for(let i=0;i<30;i++){G.step(1/30);const a=R.J.LeftFoot.p,b=R.J.RightFoot.p;l=Math.min(l,...['LeftToeBase','RightToeBase'].map(n=>R.J[n].p.y-R.lay(R.J[n].p.x,R.J[n].p.z)));if(Math.abs(a.z-b.z)<.10)x=Math.min(x,a.x-b.x)}return [+l.toFixed(3),+x.toFixed(3)]}"); sp or n=='towards him' or ok('  boots above the ground and not through each other',low[0]>-.06 and low[1]>.04,low); T(g,"G.input.stick=null;G.input.toggleGallop=false")
        clear(g); go(g,.3); T(g,"G.input.stick={id:1,x:0,y:0,dx:0,dy:1}"); go(g,1); ok('nobody there: she turns as always',ev("()=>Math.abs(R.dir)")<.2); T(g,"G.input.stick=null")
    if part('saddle'):
        fresh(g,'cutlass',[]); p=ev("()=>[R.pos.x,R.pos.z]"); mounted(g,p[0]+2,p[1],1); T(g,"S.items.bandage=1;S.wake0=[R.pos.x+20,R.pos.z];S.camp.home=()=>null;S.vitals.hp=.05;S.vitals.invuln=0;S.vitals.hurt(.9,{x:R.pos.x+3,z:R.pos.z})"); H=[]
        for i in range(44): go(g,.0667,None,.0333); H.append(ev("()=>S.vitals.dying?R.J.Head.p.y+R.root.position.y-S.c.surface(R.pos.x,R.pos.z).h:null"))
        H=[h for h in H if h is not None]; k=next(i for i,h in enumerate(H) if h<.45); ok('killed in the saddle: down once and staying down',max(H[k:])<.5,(round(H[0],2),round(max(H[k:]),2),len(H)-k)); go(g,4); ok('  and up again at home, on foot',ev("()=>[G.mode,!!S.vitals.lying,!!R.limp,S.busy>0,R.J.Hips.p.y>.8]")==['walk',False,False,False,True],ev("()=>[G.mode,!!S.vitals.lying,!!R.limp,S.busy,R.J.Hips.p.y]"))
        T(g,"const b=S.vitals.deathBag;if(b)S.vitals.recoverBag()"); go(g,1); p=ev("()=>[R.pos.x,R.pos.z]"); mounted(g,p[0]+2,p[1],1); T(g,"S.c.throwOff()"); go(g,2.5); ok('  a plain fall still ends on her feet',ev("()=>[G.mode,R.J.Hips.p.y>.8]")==['walk',True])
    if part('bull'):
        def bull(d): fresh(g,'cutlass',[]); ev("""d=>{const P=S.plains,h=P.H.find(h=>h.k==='ox'&&!h.own&&h.L.some(o=>o.sex==='m'&&!o.dead)),o=h.L.find(o=>o.sex==='m'&&!o.dead);window.BU=o;window.SAY=[];S.c.toast=(q=>function(t,...a){SAY.push(t);return q.call(this,t,...a)})(S.c.toast);h.x=R.pos.x+Math.sin(R.yaw)*d;h.z=R.pos.z+Math.cos(R.yaw)*d;for(const q of h.L){q.pos.x=h.x+(q===o?0:30);q.pos.z=h.z;q.lieW=0;q.rest=0}o.pos.y=R.pos.y;o.yaw=R.yaw+Math.PI;o.hurt=1;o.mad={k:'go',t:-4,hot:1};h.run=0;h.peace=0;S.vitals.hp=1;S.vitals.invuln=0}""",d)
        bull(13); f=ev("()=>S.food"); p=ev("()=>[R.pos.x,R.pos.z]"); told=None; t=0
        for i in range(150):
            go(g,.05); t+=.05
            if told is None and ev("()=>SAY.some(t=>/not going to stop/.test(t))"): told=t
            if ev("()=>S.vitals.hp")<1: break
        r=ev("()=>[S.vitals.hp,S.food,R.speed]"); q=ev("()=>[R.pos.x,R.pos.z]"); go(g,1.2); d=ev("p=>Math.hypot(R.pos.x-p[0],R.pos.z-p[1])",q); ok('a bull that means it: a warning first, then it hurts',told is not None and t-told>.5 and .7<r[0]<.85,(told,t,r,ev("()=>SAY"))); d=ev("p=>Math.hypot(R.pos.x-p[0],R.pos.z-p[1])",p); ok('  and knocks her back, not away',.6<d<2.6 and not any(ev(IDLE)[:-1]),d); go(g,6); h=ev("()=>S.vitals.hp"); ok('  once',h>.7,h); ok('  and she is on her feet again',not any(ev(IDLE)),ev(IDLE))
        bull(13)
        for i in range(150):
            go(g,.05)
            if ev("()=>Math.hypot(BU.pos.x-R.pos.x,BU.pos.z-R.pos.z)")<4: T(g,"const w=BU.mad.line+Math.PI/2-S.c.camYaw();G.input.mode='touch';G.input.stick={id:1,x:0,y:0,dx:-Math.sin(w),dy:-Math.cos(w)};window.LN=BU.mad.line"); go(g,.034); T(g,"S.combat.dodgeMove||S.combat.startDodge(true);G.input.stick=null"); break
        tr=[]
        for i in range(24): go(g,.07); tr.append(ev("()=>[(R.pos.x-BU.pos.x)*Math.sin(LN)+(R.pos.z-BU.pos.z)*Math.cos(LN),Math.hypot(BU.pos.x-R.pos.x,BU.pos.z-R.pos.z),S.combat.iframes,S.vitals.hp].map(q=>q?.toFixed?+q.toFixed(2):q)"))
        T(g,"G.input.stick=null"); ok('  a roll in time and he goes past',ev("()=>S.vitals.hp")>.99 and tr[0][0]>2 and tr[-1][0]<-1 and not ev("()=>!!BU.mad?.hot"),tr); T(g,"BU.mad=null"); clear(g)
    if part('first'):
        clear(g); field(g); go(g,.5); ev("()=>G.render()"); r=ev("""()=>{const P=()=>G.renderer.info.programs.length,a=P(),W=S.weapons;for(const o of [...Object.values(W.meshes),...Object.values(W.sheaths),W.bucklerM,W.trail.m]){const v=o.visible,p=o.position.clone();o.visible=true;o.position.copy(R.pos).add(new G.V(0,1,0));o.updateMatrixWorld(true);G.render();o.visible=v;o.position.copy(p)}return [a,P(),G.renderer.info.render.calls]}"""); ok('no shader is built when a weapon is drawn for the first time',r[0]==r[1],r)
        r=ev("async()=>{const m=await import('./src/arms.js?again='+Math.random()),t=performance.now();for(const id of Object.keys(S.weapons.meshes))m.makeWeaponMesh(id);return performance.now()-t}"); ok('all of them are made quickly',r<160,round(r))
    print('problems',BAD)
def S_(r): return True
run(fn,390,664,True,None,1)
