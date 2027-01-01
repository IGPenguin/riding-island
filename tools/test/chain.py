"""Several tests in one running game: it boots once and puts the island back in between. chain.py OUT 'plan' 'WHAT=x roast' ..., or their names on stdin, one a line.
Prints one line for each: ok or BAD, seconds, name. run.py gives a BAD one a game of its own before it believes it."""
import contextlib, os, re, runpy, shlex, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from playwright.sync_api import sync_playwright
import play
WRONG = re.compile(r'^\s*(BAD|NOT|ERR|FAIL|FAILED|PROBLEM|Traceback)\b|^\s*!!|PAGEERR|^(problems|errors:) *\[.+\]|Error: ', re.M)
MARK = """()=>{const G=__game,S=G.surv,own=o=>Object.keys(o).filter(k=>typeof o[k]==='function'),copy=o=>structuredClone(o);
 const D=S.diary;window.__zero={win:[...Object.keys(window),'__zero'],fn:[G,S,S.c,S.combat,S.pirates,S.vitals,S.healer].filter(Boolean).map(o=>[o,own(o)]),map:['items','done','flags','seen','opts'].map(k=>[k,copy(S[k]||{})]),body:document.body.className,store:{...localStorage},tool:S.tool,food:S.food,ward:copy({w:S.ward.w,col:S.ward.col,dry:S.ward.dry,pair:S.ward.pair}),
  D:copy({ch:D.ch,did:D.did,track:D.track,pages:D.pages,at:D.at}),W:{tod:G.weather.tod,kind:G.weather.kind},me:G.rider.pos.toArray(),
  herd:[...G.herd,...(G.pool||[])].map(h=>[h,{...h,pos:h.pos.toArray(),tk:h.tk?{...h.tk}:null,g:h.g}])}}"""
RESET = """()=>{const Z=__zero,G=__game,S=G.surv,T=f=>{try{f()}catch(e){}},step=n=>{for(let i=0;i<n;i++)G.step(1/30)};
 for(const [o,had] of Z.fn)for(const k of Object.keys(o))if(typeof o[k]==='function'&&!had.includes(k))T(()=>{delete o[k]});
 T(()=>{G.input.stick=null;G.input.keys.clear();G.input.toggleGallop=G.input.gallop=G.input.lasso=G.input.crouchB=G.input.blockB=false;G.input.tap={}});
 T(()=>S.panel&&S.closePanel());T(()=>S.open&&S.toggle(false));T(()=>S.plan.stop());T(()=>S.ranch.stop());T(()=>S.ward.shut?.());T(()=>S.pirates.despawnRaid(true));T(()=>S.leads.freeAll());T(()=>{S.bird.told={};S.bird.load({})});
 S.rest=null;S.petting=null;S.busy=0;S.aiming=false;S.swing=0;T(()=>{if(G.mode==='ride'){G.input.tap.mount=1;step(110)}});T(()=>S.agility.clear());
 for(const b of [...S.builds])T(()=>S.camp.remove(b));for(const q of [...S.ranch.segs])T(()=>S.ranch.drop(q));T(()=>{S.camp.packed.length=0;S.camp.saddle()});
 for(const [k,v] of Z.map)S[k]=structuredClone(v);T(()=>Object.assign(S.diary,structuredClone(Z.D)));T(()=>{Object.assign(S.ward,structuredClone(Z.ward));S.ward.show()});S.tool=Z.tool;S.food=Z.food;T(()=>{S.vitals.hp=1});
 for(const [h,o] of Z.herd)T(()=>{for(const k of ['wild','tame','name','bond','fed','happy','age','size','sex','lame','hurt','wind','sc'])if(k in o&&h[k]!==o[k])h[k]=o[k];h.act=null;h.lead=null;h.flee=0;h.speed=0;h.pos.fromArray(o.pos);h.yaw=o.yaw});
 T(()=>{const q=G.think;q.q.length=0;q.next=null;q.t=0;q.on=false;q.e.classList.remove('on');q.mutter.said.clear();q.mutter.last=-1e9});T(()=>{S.pointer.L.length=0;S.pointer.way=null});
 document.body.className=Z.body+' play';delete document.documentElement.dataset.theme;T(()=>{localStorage.clear();for(const k in Z.store)localStorage.setItem(k,Z.store[k])});G.rider.pos.fromArray(Z.me);for(const k of Object.keys(window))if(!Z.win.includes(k))T(()=>{delete window[k]});T(()=>{const q=S.standing;q.parley.stop();q.barter.stop();q.load({});q.kept=null;q.parley.sit=null;q.parley.pal=null;q.parley.heard=[]});step(2)}"""
fresh_run = play.run; now = {}; MANY = 10  # so many in one page, then a new one


def shared(fn, w=844, h=390, touch=True, url=None, scale=1, storage=None, expect=None):
    if url or storage or expect or os.environ.get('SOFT') == '1': return fresh_run(fn, w, h, touch, url, scale, storage, expect)
    kind = (touch, scale)
    now['n'] = now.get('n', 0) + 1
    if now.get('kind') != kind or now['n'] > MANY:
        now['n'] = 1
        if now.get('c'): now['c'].close()
        c = now['c'] = now['b'].new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch, device_scale_factor=scale); play.indoors(c); g = now['g'] = c.new_page(); errs = now['errs'] = []; now['kind'] = kind
        g.on('console', lambda m: errs.append(m.text[:600]) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None); g.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:900]))
        t = time.time(); g.goto(play.URL); g.wait_for_function('window.__game&&__game.ready', timeout=90000); g.evaluate(MARK); print('load', round(time.time() - t, 1), flush=True)
    else: now['g'].evaluate(RESET); now['g'].set_viewport_size({'width': w, 'height': h}); now['g'].wait_for_timeout(150)
    now['errs'].clear()
    try: fn(now['g'])
    finally:
        for e in dict.fromkeys(now['errs']): print('ERR', e)


def main():
    out, lines = sys.argv[1], sys.argv[2:] or iter(lambda: sys.stdin.readline().strip(), ''); play.run = shared; keep = set(sys.modules); env0 = dict(os.environ); slot = play.turn()
    with sync_playwright() as p:
        now['b'] = play.launch(p); play.sync_playwright = lambda: contextlib.nullcontext(p)
        for line in lines:
            words = shlex.split(line); args = [w for w in words if '=' not in w]; tag = re.sub(r'\W+', '_', line).strip('_')[:60]; play.OUT = f'{out}/{tag}'; os.makedirs(play.OUT, exist_ok=True)
            os.environ.clear(); os.environ.update(env0, OUT=play.OUT, **dict(w.split('=', 1) for w in words if '=' in w)); sys.argv = [f'{HERE}/{args[0]}.py', *args[1:]]; play.BAD.clear(); play.turn = lambda: slot; t = time.time(); log = f'{play.OUT}/log.txt'; code = 0
            for m in set(sys.modules) - keep:
                if os.path.exists(f'{HERE}/{m}.py'): del sys.modules[m]
            with open(log, 'w', buffering=1) as f, contextlib.redirect_stdout(f):
                try: runpy.run_path(sys.argv[0], run_name='__main__')
                except SystemExit as e: code = e.code or 0
                except BaseException as e: print('Traceback', type(e).__name__, str(e)[:900]); code = 1; now['kind'] = None
            bad = code or WRONG.search(open(log, errors='replace').read()); print(f"{'BAD' if bad else 'ok '} {time.time() - t:.1f} {line}", flush=True)
            if bad: now['kind'] = None  # whatever it left behind goes with it
        now['b'].close()


if __name__ == '__main__': main()
