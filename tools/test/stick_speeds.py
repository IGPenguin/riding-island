from play import *
def fn(g):
    ev=g.evaluate; tour(g,.40); ride(g); ev("()=>{window.G=__game}"); put(g,226,226,2.2); sim(g,.5)
    V=[]
    for m,s in ((.3,0),(.6,0),(.79,0),(.9,0),(1,0),(1,1)):
        ev("([m,s])=>{G.input.mode='touch';G.input.stick={id:1,x:0,y:0,dx:0,dy:-m};G.input.toggleGallop=!!s}",[m,s]); sim(g,2.5); V.append(round(ev("()=>G.rider.speed"),2))
    ok('on foot: the farther the stick, the faster',V==sorted(V) and 0<V[0]<V[2]<V[3]<V[5],V); V=[]
    ev("()=>{G.input.stick=null}"); sim(g,.7); print('sprint off',ev("()=>[G.input.toggleGallop,G.rider.speed]"))
    ev("()=>{G.rider.pos.set(LU.pos.x+1,0,LU.pos.z);G.input.tap.mount=1}"); sim(g,4); print(ev("()=>G.mode"))
    for m,s in ((.3,0),(.6,0),(.78,0),(.9,0),(1,0),(1,1)):
        ev("([m,s])=>{G.input.stick={id:1,x:0,y:0,dx:0,dy:-m};LU.pos.set(226,0,226);LU.yaw=2.2;G.input.toggleGallop=!!s}",[m,s]); sim(g,4); V.append(round(ev("()=>LU.speed"),2))
    ok('and on horseback',V==sorted(V) and 0<V[0]<V[2]<V[5],V); done()
if __name__=='__main__': run(fn,w=480,h=220)
