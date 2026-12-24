"""One shot, frame by frame: where the arrow is, how long its streak, and pictures as0 to as7."""
from play import *
def fn(g):
    ev=g.evaluate; tour(g,.42); ride(g); ev("()=>{window.G=__game;window.S=G.surv;Object.assign(S.items,{bow:1,arrows:6});S.tool='bow';const w=G.wide(62,168);G.rider.pos.set(w[0],0,w[1]);G.camSet(1);G.rider.yaw=1;LU.pos.x+=30}"); sim(g,1.5)
    ev("()=>{G.input.mode='touch';G.input.lasso=true}"); sim(g,1.4); ev("()=>{G.input.lasso=false}"); 
    for i in range(8):
        ev("()=>G.step(1/30)"); ev("()=>G.step(1/60)"); shot(g,f'as{i}'); print(i,ev("()=>S.arrows.map(a=>[+a.m.position.distanceTo(G.camera.position).toFixed(1),+a.t.toFixed(2),+a.len.toFixed(1),a.stuck|0,a.tr&&a.tr.visible, a.tr&&[...a.tr.scale].map(v=>+v.toFixed(2)), (()=>{const p=a.m.position.clone().project(G.camera);return [Math.round((p.x+1)*422),Math.round((1-p.y)*195)]})()])"))
run(fn,844,390,True,None,1.5)
