from play import *
def s(g):
    ev=g.evaluate; tour(g,.62); ride(g)
    print(ev("""()=>{const G=__game,s=G.surv,c=G.camera;window.CAM=(x,y,z,tx,ty,tz)=>{c.position.set(x,y,z);c.lookAt(tx,ty,tz);c.updateMatrixWorld()};
      G.rider.pos.set(200,0,1);G.rider.yaw=0;LU.pos.set(197,0,-1);LU.yaw=.4;window.N0=s.c.solids.length;window.L0=s.c.logs().length;
      Object.assign(s.items,{wood:40,cloth:20,boards:20,fronds:20,hide:9,fur:9,axe:1,grass:9});s.friend_=0;return [s.builds.length,!!s.c.friend(),N0,L0]}"""))
    ev("()=>{const s=__game.surv;s.c.setFriend(LU);const X=200,Z=6;s.place('fire',X,Z,0,200);s.place('bed',X+2.2,Z+.6,1.2,0);s.place('tent',X-2.6,Z+2.4,.8,0);s.place('post',X+1.2,Z-2,0,0);s.place('rail',X-3.6,Z-2.2,.3,0);s.place('jump',X+5,Z+4,1.3,0)}"); sim(g,1)
    st="()=>{const s=__game.surv;return JSON.stringify({b:s.builds.map(b=>[b.id,+b.x.toFixed(1),+b.z.toFixed(1),+b.yaw.toFixed(2),Math.round(b.fuel||0)]),p:s.camp.packed.length,sol:s.c.solids.length-N0,logs:s.c.logs().length-L0,near:s.camp.b&&s.camp.b.id,vis:!document.getElementById('bPack').hidden})}"
    print('built',ev(st)); had=ev("()=>__game.surv.builds.map(b=>b.id).sort().join()")
    cam="([dx,h,dz,tx,ty,tz])=>{const p=__game.rider.pos;CAM(p.x+dx,p.y+h,p.z+dz,p.x+tx,p.y+ty,p.z+tz)}"
    ev("()=>document.body.classList.add('photo')"); ev(cam,[5,4,-3,0,.3,8]); shot(g,'p1',False)
    ev("()=>document.body.classList.remove('photo')")
    # single tap on the fire
    ev("()=>{__game.rider.pos.set(200,0,7.6)}"); sim(g,.3); print('near',ev(st)); shot(g,'p2',True)
    ev("()=>{__game.input.tap.pack=1}"); sim(g,.5); print('one',ev(st)); print(ev("()=>document.getElementById('toast').textContent"))
    ev("()=>{const s=__game.surv;__game.rider.pos.set(201.6,0,7.8)}"); sim(g,.8); print('near2',ev(st))
    # hold for the lot
    ev("()=>{__game.input.tap.pack=1;document.getElementById('bPack').classList.add('hit')}"); sim(g,.5); shot(g,'p3',True); sim(g,.6); ev("()=>document.getElementById('bPack').classList.remove('hit')"); sim(g,.5); print('all',ev(st)); print(ev("()=>document.getElementById('toast').textContent"))
    ev("()=>{const G=__game;G.surv.save();window.SV=localStorage}"); print(ev("()=>{for(const k in localStorage){const v=localStorage.getItem(k);if(v&&v.includes('packed'))return JSON.stringify(JSON.parse(v).packed)}}"))
    # behind the saddle
    ev("()=>{const G=__game;LU.pos.set(206,0,5);LU.yaw=.6;G.rider.pos.set(208,0,9);G.rider.yaw=-1.2}"); sim(g,.6); ev("()=>document.body.classList.add('photo')")
    ev("()=>{const p=LU.pos;CAM(p.x-2.4,p.y+2.3,p.z-2.6,p.x-.2,p.y+1.35,p.z-.3)}"); shot(g,'p4',False); ev("()=>{const p=LU.pos;CAM(p.x+3.0,p.y+1.7,p.z-1.2,p.x,p.y+1.3,p.z)}"); shot(g,'p5',False)
    ev("()=>document.body.classList.remove('photo')")
    # the bag
    ev("()=>{const s=__game.surv;s.toggle(true);s.tabNow='Make';s.sig='';s.ui(true)}"); g.wait_for_timeout(400); shot(g,'p6',True); print(ev("()=>[...document.querySelectorAll('#recipes h4,#recipes b')].slice(0,9).map(e=>e.textContent)")); ev("()=>__game.surv.toggle(false)")
    # up again somewhere else, facing another way
    ev("()=>{const G=__game;G.rider.pos.set(126,0,173);G.rider.yaw=2.2;LU.pos.set(122,0,169)}"); sim(g,.4); ev("()=>__game.surv.camp.setup()"); sim(g,.7); ok('all of it stands again',ev("()=>__game.surv.builds.map(b=>b.id).sort().join()")==had,had); print('again',ev(st)); print(ev("()=>document.getElementById('toast').textContent"),ev("()=>__game.surv.camp.packed.map(p=>p.id)"))
    ev("()=>document.body.classList.add('photo')"); ev("()=>{const p=__game.rider.pos,y=2.2,s=Math.sin(y),c=Math.cos(y);CAM(p.x-s*3+c*4.5,p.y+4.4,p.z-c*3-s*4.5,p.x+s*7,p.y,p.z+c*7)}"); shot(g,'p7',False)
    print(ev("()=>LU.pack?.visible"))
    done()
run(s,844,390,True,scale=1.5)
