"""Which buttons show when: alone, beside a horse, on it, in the dark, hurt, in a fight. None on top of another, never more than needed (SIDE=1 sideways)."""
from play import *
SIDE=os.environ.get('SIDE')
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); g.context.new_cdp_session(g)
    ev("()=>{window.G=__game;window.S=G.surv;window.R=G.rider;S.save=()=>{};S.cast.look();S.done.journal=S.done.got_journal=1;G.input.set('touch');Object.assign(S.items,{torch:1,axe:1,lasso:1,bow:1,arrows:9,bandage:2});S.food=1;S.vitals.hp=1;S.crews=0;window.go=n=>{for(let i=0;i<n;i++)G.step(1/30)};for(let k=0;k<400;k++){const a=k*2.4,r=440-k*.2,x=Math.cos(a)*r,z=Math.sin(a)*r;if(G.land.offshore(x,z)>-9||G.land.offshore(x,z)<-30)continue;R.pos.set(x,G.land.height(x,z),z);R.yaw=0;LU.pos.set(x+30,0,z);go(2);S.busy=0;if(!S.action())break}window.BY=d=>{LU.act=null;LU.speed=0;LU.rest=99;LU.pos.set(R.pos.x,G.land.height(R.pos.x,R.pos.z+d),R.pos.z+d);LU.yaw=1.57;R.yaw=0}}")
    SEE="""()=>[...document.querySelectorAll('.pad button,#bEye,#bBug')].filter(e=>{const c=getComputedStyle(e);return !e.hidden&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.5}).map(e=>{const r=e.getBoundingClientRect();return [e.id,e.textContent.trim(),r.x+r.width/2,r.y+r.height/2,r.width/2]})"""
    def look(name,js,want,no,most):
        ev("()=>{%s}"%js); g.wait_for_timeout(450); ev("()=>go(1)"); g.wait_for_timeout(350); L=ev(SEE); pad=[q for q in L if q[0] not in('bEye','bBug')]; ids=[q[0] for q in L]; shot(g,('side_' if SIDE else 'up_')+name.replace(' ','_'))
        over=[(a[0],b[0]) for i,a in enumerate(pad) for b in pad[i+1:] if 'bSwap' not in (a[0],b[0]) and ((a[2]-b[2])**2+(a[3]-b[3])**2)**.5<a[4]+b[4]-3]
        ok(name,all(w in ids for w in want) and not any(n in ids for n in no) and len(pad)<=most and not over,([q[0][1:]+':'+q[1] for q in L],len(pad),over))
    look('alone',"BY(3.9);LU.pos.x+=1;go(14)",['bAct','bJump','bCrouch','bGallop'],['bHeal','bLight','bWhistle'],6)
    look('horse far away',"LU.pos.x+=60;go(14)",['bWhistle'],['bPet','bMount','bHeal'],6)
    look('beside a horse',"BY(1.5);S.tool='hands';go(14)",['bMount','bPet'],['bWhistle','bLure','bHeal'],7)
    look('hurt',"S.vitals.hp=.4;go(14)",['bHeal'],['bLight'],8)
    look('dark',"S.vitals.hp=1;G.weather.tod=.98;BY(60);go(20)",['bLight'],['bHeal'],8)
    look('riding',"G.weather.tod=.42;BY(1.5);go(4);G.input.tap.mount=1;go(110)",['bMount','bGallop'],['bWhistle','bCrouch','bLight'],7)
    ev("()=>{G.input.tap.mount=1;go(120)}")
    look('fight',"BY(60);const p=S.pirates;S.combat.inCombat=()=>true;S.tool='axe';document.body.classList.add('fight');go(40);document.body.classList.add('fight')",['bBlock','bCrouch','bAct','bEye','bBug'],['bWhistle','bPet'],7); done()
run(fn,*((725,331) if SIDE else (390,664)))
