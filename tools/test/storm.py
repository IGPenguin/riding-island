from play import *
def fn(g):
    ev=g.evaluate; tour(g,.33)
    ev("()=>{window.G=__game;const W=G.weather;W.auto=false;W.set('storm');W.base=W.cloud=.1}")
    ev("()=>{G.camSet(1.0)}")
    out=[]
    for i in range(12):
        sim(g,12); q=ev("()=>{const W=G.weather;return [W.cloud,W.rain,W.flash,W.wet,G.renderer.info.render.calls].map(v=>+v.toFixed(2))}"); out.append(q)
        if i%2: ev("()=>{G.surv.busy=0;for(let i=0;i<40;i++){G.render()}}"); shot(g,f'wx{i//2}',False)
    print(out)
    ev("()=>{G.weather.set('sun')}"); 
    for i in range(6): sim(g,25); print(ev("()=>[G.weather.cloud,G.weather.rain].map(v=>+v.toFixed(2))"))
if __name__=='__main__': run(fn,w=480,h=220)
