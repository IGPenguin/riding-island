"""The page as a player gets it: no ?test, the real loop, touch on. Starts a new game, moves, looks, opens the bag, and lists every error the page throws."""
from play import *
def fn(g):
    g.goto(URL.replace('?test','')); g.wait_for_function("()=>window.__game&&__game.begin&&!document.body.classList.contains('loading')",timeout=120000); g.wait_for_timeout(3000)
    g.evaluate("()=>{window.ERR=[];addEventListener('error',e=>ERR.push(e.message));addEventListener('unhandledrejection',e=>ERR.push(''+e.reason));const o=console.error;console.error=(...a)=>{ERR.push(a.map(String).join(' ').slice(0,300));o(...a)};__game.begin()}")
    g.wait_for_timeout(9000); g.evaluate("()=>{__game.input.mode='touch';__game.input.stick={id:1,x:0,y:0,dx:.1,dy:-.9}}"); g.wait_for_timeout(9000); shot(g,'loop0')
    g.evaluate("()=>{__game.input.stick=null;__game.surv.toggle(true)}"); g.wait_for_timeout(2500); g.evaluate("()=>__game.surv.toggle(false)")
    g.evaluate("()=>{const G=__game,w=G.reef.w.group.position;G.rider.pos.set(w.x-9,-1.2,w.z+2);G.reef.dive();G.input.stick={id:1,x:0,y:0,dx:0,dy:-.8}}"); g.wait_for_timeout(9000); shot(g,'loop1'); g.evaluate("()=>{__game.input.stick=null;__game.input.tap.jump=1}"); g.wait_for_timeout(12000); shot(g,'loop2')
    print('mode',g.evaluate("()=>[__game.mode,__game.reef.on,__game.renderer.info.programs.length]")); print('errors:',g.evaluate("()=>ERR"))
if __name__=='__main__': run(fn,844,390)
