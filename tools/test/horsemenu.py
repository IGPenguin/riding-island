"""The horse's Tack page: every slot at both phone sizes, light and dark, measured (targets under 38 px, cut text, things on top of each other) and used by touch.
SIZE=390x664 picks one, DARK=1 only the dark one, WHAT="look use" what."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from play import *
SLOTS='head mane garland barding collar saddle bag cloth bloom tail'.split(); BAD=[]
MEASURE="""()=>{const o=[],V=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width&&r.height&&s.visibility!=='hidden'&&s.display!=='none'?r:null},M=document.getElementById('horseMenu');
 const B=[...M.querySelectorAll('button')].filter(V);for(const b of B){const r=V(b),t=(b.getAttribute('aria-label')||b.textContent).slice(0,24),sc=b.closest('.scroll')||b.closest('.who');const x=getComputedStyle(b,'::before'),ex=x.content!=='none'?2*Math.max(0,-parseFloat(x.top)||0):0;if((r.width<36||r.height+ex<40)&&!sc)o.push('small '+t+' '+Math.round(r.width)+'x'+Math.round(r.height));if(!sc&&(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight))o.push('off '+t)}
 for(const e of M.querySelectorAll('h2,b,small,.hint,.dip,.fx i'))if(V(e)&&(e.scrollWidth>e.clientWidth+1&&e.clientWidth))o.push('cut '+e.textContent.slice(0,40));
 const S=[...M.querySelectorAll('.slot,.who,.pick')].map(e=>[e,V(e)]).filter(q=>q[1]);for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const a=S[i][1],b=S[j][1];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)o.push('over '+(S[i][0].getAttribute('aria-label')||S[i][0].textContent||'pick').slice(0,20)+' / '+(S[j][0].getAttribute('aria-label')||S[j][0].className).slice(0,20))}
 const p=M.querySelector('.scroll');o.push('scroll '+p.clientHeight+'/'+p.scrollHeight);return o}"""
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g)
    ev("""()=>{window.G=__game;window.S=G.surv;const w=G.wide(200,86);LU.pos.set(w[0],0,w[1]);LU.yaw=0;LU.act=null;LU.wait=99;G.rider.pos.set(w[0]+1.6,0,w[1]);G.camSet(0);G.input.set?.('touch');LU.bond=120;const o=G.herd.filter(h=>h!==LU).slice(0,2);o.forEach((h,i)=>{h.tame=true;h.wild=false;h.name=['Pumpernickel','Zephyr'][i];h.tack({});h.pos.set(w[0]+6+i*3,0,w[1]+5);h.act=null;h.wait=99});
      Object.assign(S.items,{saddle:1,bridle:1,collar:1,saddlebag:1,hbard_leather:1,hbard_coral:1,cutlass:1,pike:1,machete:1,bow:1,crossbow:1,flower:9,daisy:3});S.cloths[0]=S.cloths[1]=S.cloths[2]=1;LU.tack({s:1,b:1,k:0,c:1,ar:0,sb:1});S.done.mended=1}"""); sim(g,.5)
    W=f"{g.viewport_size['width']}"
    ev("()=>S.horseMenu.open(LU)"); 
    for dark in ([1] if os.environ.get('DARK') else [0,1]):
        ev(f"()=>{{S.opts.dark={dark};S.applyTheme()}}")
        for k in SLOTS:
            ev(f"()=>{{S.horseMenu.at='{k}';S.horseMenu.spin=S.horseMenu.slotSpin('{k}');S.horseMenu.fresh_=true;S.horseMenu.draw()}}"); sim(g,.4); shot(g,f'hm{W}_{dark}_{k}')
            if not dark:
                r=ev(MEASURE); print(W,k,r); BAD.extend(f'{W} {k} {x}' for x in r if x.split()[0] in('small','off','cut','over'))
        ev("()=>{S.horseMenu.at='mane';S.horseMenu.vat=true;S.horseMenu.draw()}"); sim(g,.3); shot(g,f'hm{W}_{dark}_vat'); ev("()=>{S.horseMenu.vat=false}")
    ev("()=>{S.opts.dark=0;S.applyTheme()}")
    if 'use' in os.environ.get('WHAT','use'):
        def tap(sel): 
            g.locator(sel).first.tap(); sim(g,.2)
        ev("()=>{S.horseMenu.draw()}"); tap('#horseMenu .slot[data-k=collar]'); tap('#horseMenu .row:nth-of-type(2)'); print('collar on',ev("()=>LU.tk")); tap('#horseMenu .dip'); print('bareback',ev("()=>[LU.tk,S.items.saddle,S.items.saddlebag,S.items.collar]")); tap('#horseMenu .dip'); print('again',ev("()=>LU.tk"))
        r=ev("async()=>{S.items.gfm=0;LU.tack({s:1,b:1,k:1,c:1,ar:1,sb:1,fm:1});S.horseMenu.draw();return LU.saddleG.visible&&LU.bits.visible}"); hid=[]
        for k,q in dict(head='b',saddle='s',cloth='c',barding='ar',fine='fm').items(): tap(f'#horseMenu .slot[data-k={k}]'); tap('#horseMenu .eye button'); hid.append(ev("q=>!!LU.hid[q]&&!!document.querySelector('#horseMenu .slot.sel.hid')&&LU.tk[q]>0",q))
        z=ev("()=>[LU.saddleG.visible,LU.saddleBagG.visible,LU.bits.visible,LU.bard.visible,LU.finerM.visible,LU.uTk.value.toArray(),LU.dressed]"); shot(g,f'hm{W}_hidden'); print('hidden',r,hid,z); r and all(hid) and z==[False]*5+[[0,0,1,0],True] or BAD.append('hiding tack')
        tap('#horseMenu .slot[data-k=collar]'); t=g.inner_text('#horseMenu .eye button'); d=ev("()=>{S.save();return JSON.parse(localStorage.getItem('riding-island.save')).horses?.find?.(h=>h.id===LU.id)?.hi}"); tap('#horseMenu .eye button'); print('with the saddle',t,d,ev("()=>[LU.saddleG.visible,LU.uTk.value.w]")); t=='Hidden with the saddle' and sorted(d or [])==['ar','b','c','fm','s'] and ev("()=>LU.saddleG.visible&&LU.uTk.value.w===1") or BAD.append('hidden with the saddle')
        ev("()=>{LU.tack({ar:2})}"); ev("()=>LU.bard.visible") or BAD.append('a new piece is seen')
        tap('#horseMenu .who button:nth-child(2)'); print('other horse',ev("()=>S.horseMenu.H.name")); tap('#horseMenu .x'); print('closed',ev("()=>[S.panel,document.getElementById('horseMenu').hidden,G.input.frozen]"))
    print('problems',BAD)
if __name__=='__main__':
    for z in os.environ.get('SIZE','390x664 725x331').split(): w,h=map(int,z.split('x')); run(fn,w,h,True)
