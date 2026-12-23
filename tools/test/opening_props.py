from play import *
import sys
# close-ups of everything there is to find, and the horse over her
def fn(g):
    g.evaluate("()=>{window.G=__game;window.S=G.surv;window.C=S.cast;window.cl=(x,y,z,a,d,h,f=42)=>{const c=S.c.camera;c.fov=f;c.updateProjectionMatrix();c.position.set(x+Math.sin(a)*d,y+h,z+Math.cos(a)*d);c.lookAt(x,y,z);c.updateMatrixWorld();G.render()}}")
    g.evaluate("()=>{S.intro=()=>{};G.begin();document.body.classList.remove('play')}"); sim(g,1.2)
    def c(n,e):
        g.evaluate(f"()=>{{{e}}}"); g.screenshot(path=f'out/oc{n}.jpg',type='jpeg',quality=90)
    g.evaluate("()=>{document.querySelectorAll('body>*').forEach(e=>{if(e.id!='view'&&e.tagName!='SCRIPT')e.style.visibility='hidden'})}")
    if len(sys.argv)>1: L=['cloth']
    else: L=['cloth','bow','compass','stores']
    c('0',"const w=S.wake0;cl(w[0],.9+0*1,w[1],Math.atan2(w[0]-S.ship.position.x,w[1]-S.ship.position.z)-.25,6.5,1.4)")
    c('1',"const p=C.log.position;cl(p.x,p.y+.35,p.z,C.logYaw+1.1,2.6,1.1)")
    c('2',"const p=C.book.position;cl(p.x,p.y+.02,p.z,1.2,1.15,.8)")
    c('3',"const p=C.hat.parent.position;cl(p.x,p.y+1.0,p.z,2.2,2.6,.5)")
    c('4',"const k=C.knot;cl(k[0],k[1]+1.8,k[2],Math.atan2(S.wake0[0]-k[0],S.wake0[1]-k[2])+.5,7,.4)")
    c('5',"const k=C.knot;cl(...k,Math.atan2(S.wake0[0]-k[0],S.wake0[1]-k[2])+.5,1.3,.25)")
    c('6',"const k=C.coil.position;cl(k.x,k.y-.3,k.z,Math.atan2(S.wake0[0]-k.x,S.wake0[1]-k.z)+.8,2.6,-.4)")
    c('7',"const b=C.boxes[0];cl(b.x,b.y+.3,b.z,1.0,2.6,1.2)")
    for i,n in enumerate(L):
        g.evaluate("n=>{const b=C.boxes.find(q=>q.id==n);window.B=b;G.rider.pos.set(b.x+1.3,0,b.z+.9);for(let i=0;i<3;i++)S.crack.blow(b)}",n); sim(g,1.6); g.evaluate("()=>{G.rider.pos.x-=60}"); c(f'8{i}',"cl(B.x+.2,B.y+.12,B.z+.1,.6,1.8,1.2)")
if __name__=='__main__': run(fn,760,430,False)
