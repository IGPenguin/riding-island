// The zebras: a stallion, and far away from him a mare. Faster than any horse and higher over a jump, and not in the least impressed: harder to rope, harder to sit, and it stops when it has had enough.
// All of that wears off with hearts and lessons. Its foals with horses are born with a few stripes on neck and legs.
import { height, offshore, fresh, CONE } from './island.js';
import { grassAt } from './world.js';
import { pathAt, reserved } from './shade.js';
import { dice } from './rock.js';
import { level } from './bond.js';
import { NECK } from './genes.js';
const { min, max, sin, cos, abs, hypot } = Math, rnd = Math.random, pick = l => l[(rnd() * l.length) | 0];
export const ZEBRA = {
  /** at full gallop and over a jump, against an ordinary horse; the fastest trait of a horse is 1.07, the best jumper 1.16 */ fast: 1.12, jump: 1.24, reach: 1.16,
  /** on the rope: how much sooner it slips, how much slower it calms down. On its back: how wildly it goes. How far off it notices her */ slip: 1.35, calm: .62, buck: 1.4, shy: 1.35, /* a zorse at full gallop */ zorse: 1.05, /* and in the round pen, how much longer */ ring: 1.5,
  /** seconds between two ideas of its own, at most and at least; how much of what a horse learns it takes in */ mind: [150, 50], learn: .75,
};
export const isZebra = H => H?.g?.Z === 'ZZ', isZorse = H => H?.g?.Z === 'Zn';
/** mane and mind of a zebra, or half of it */
export const STIFF = H => !!H?.g?.Z && H.g.Z[0] === 'Z';
/** 1: does what it likes, 0: a friend that has been taught. hearts 0..5, taught: what it has learned, 0..1 */
export const stubborn = (H, hearts, taught) => STIFF(H) ? (isZebra(H) ? 1 : .5) * max(0, min(1, 1.0 - .26 * hearts - .60 * taught)) : 0;
export const SAYS = ['NAME has stopped. There’s nothing here. That’s why, I think.', 'NAME would like to know who decided this.', 'No, says NAME, and looks at a bush.', 'NAME is counting its stripes. I wait.', 'We were going that way. NAME wasn’t.'];
/** where it is found: open grass, a long way from the beach she woke up on */
export function whereabouts(from, other) { const q = dice(4177); let best = null, b = -1e9; for (let i = 0; i < 1500; i++) { const x = -620 + q() * 1100, z = -470 + q() * 940; if (offshore(x, z) > -40 || fresh(x, z) < 14 || hypot(x, z) < CONE.R + 40 || grassAt(x, z) < .6 || pathAt(x, z) > .05 || reserved(x, z, 8) || abs(height(x + 4, z) - height(x - 4, z)) + abs(height(x, z + 4) - height(x, z - 4)) > 2) continue; const d = min(620, hypot(x - from[0], z - from[1]), other ? hypot(x - other[0], z - other[1]) : 1e9) + q() * 90; if (d > b) { b = d; best = [x, z]; } } return best; }
/** the pattern, on the animal as it was modelled: metres, hooves at 0, withers at 1.6, nose in front. zNeck: along the neck, the same for coat and mane */
export const STRIPES = `
${NECK}
float zNeckAt(vec2 zy){return dot(zy-vec2(.60,1.5),vec2(.72,.69));}
/* one more stripe between a and b: it forks off at one end and runs out at the other. w: where in the pattern we are, as cos and sin */
vec2 zFork(vec2 w,vec2 p,vec2 a,vec2 b){vec2 u=p-a,v=p-b;u/=max(length(u),1e-4);v/=max(length(v),1e-4);vec2 t=vec2(dot(u,v),v.x*u.y-v.y*u.x);return vec2(w.x*t.x-w.y*t.y,w.y*t.x+w.x*t.y);}
vec2 zW(float f){return vec2(cos(f),sin(f));}
/* x: how dark, y: the brown shadow between two stripes. v: what sets this one apart: how many, how broad, where they fork */
vec2 stripes(vec3 b,float n1,float n2,float sd,vec4 v_){
  float y=b.y,z=b.z,ax=abs(b.x),wb=(n1-.5)*(3.4+2.4*v_.z)+(n2-.5)*1.7,L=step(0.,b.x*(v_.w-.5)),hi=step(z,-.16);
  float ft=-(z+.16)*zF(v_)+(y-1.3)*3.*smoothstep(-.16,.1,z)+(y-1.25)*(y-1.25)*9.*smoothstep(-.16,.05,z);vec2 q=vec2(-(z+.16),y-.80);float fh=atan(q.x,q.y)*(18.5+6.*v_.y+2.5*smoothstep(1.1,1.5,y));
  float la=smoothstep(1.02,.74,y)*step(z,-.22),lc=smoothstep(1.10,.86,y)*step(-.05,z),leg=max(la,lc);
  /* every region is a wave of its own; where two meet they are mixed as waves, so stripes join or fork there and never fold back */
  vec2 w=zW(mix(ft,fh,hi)+wb);w=mix(w,zW(35.+(.85-y)*(61.+22.*v_.w+14.*smoothstep(.6,.3,y))+b.x*7.+wb*.45),la);w=mix(w,zW(-32.8+(.98-y)*(67.+22.*v_.w)+b.x*7.+wb*.45),lc);
  float s=zNeckAt(vec2(z,y)),low=smoothstep(.62,.74,z),nk=smoothstep(.54,.80,z)*smoothstep(mix(1.12,.88,low),mix(1.36,1.04,low),y);
  float fl=(z-1.08)*.62-(y-2.12)*.78,fv=(z-1.08)*.78+(y-2.12)*.62,hd=smoothstep(-.035,.02,fl)*step(1.0,z)*step(1.5,y);
  vec2 p=vec2(z,y);w/=max(length(w),.02);float o=(v_.x-.5)*.16,o2=(v_.y-.5)*.16,far_=smoothstep(.015,.10,ax);
  {vec2 u=w;if(L>.5){u=zFork(u,p,vec2(.16+o,1.22),vec2(.13+o,.80));u=zFork(u,p,vec2(-.055+o2,1.40+o),vec2(-.03+o2,1.75));u=zFork(u,p,vec2(-.60,1.16+o2),vec2(-.95,1.12));if(v_.z>.35)u=zFork(u,p,vec2(.47,1.10+o2),vec2(.40,1.46+o));}
    else{u=zFork(u,p,vec2(.03+o,1.13+o2),vec2(.05,.80));if(v_.y>.35)u=zFork(u,p,vec2(.27+o2,1.38-o),vec2(.26+o2,1.75));u=zFork(u,p,vec2(-.50-o,1.31),vec2(-.90,1.42));u=zFork(u,p,vec2(-.40,1.02),vec2(-.72,.92+o));u=zFork(u,p,vec2(.52,1.22-o),vec2(.62,1.02));}w=mix(w,u,far_);} /* its own on each side, the same on the middle line */
  w=mix(w,zW(zNeck(s,sd,v_)+wb*.28),nk);
  float side=fl*118.+fv*46.,front=ax*(203.+44.*v_.z)+fl*10.;if(hd>.5)w=zW(mix(side,front,smoothstep(.030,.052,fv))+wb*.38);
  w/=max(length(w),.02);float e=clamp((length(dFdx(w))+length(dFdy(w)))*.5,.055,1.2);
  float belly=smoothstep(-.36,-.26,z)*smoothstep(.36,.24,z)*smoothstep(1.24,.94,y+(n1-.5)*.10)*smoothstep(.78,.86,y),wide=(n2-.5)*.75+(n1-.5)*.60; /* no stripe is as wide as the next, and none has a ruled edge */
  float v=asin(clamp(w.y,-1.,1.))*.6366,d=smoothstep(-e,e,v+.04+(v_.z-.5)*.36+wide*(1.-.45*hd)-.12*hi*smoothstep(1.0,1.3,y)*(1.-leg)-1.5*belly);
  d*=mix(1.,smoothstep(.90,1.0,y),step(-.30,z)*step(z,.42)*smoothstep(.80,.92,y)); /* white under the belly, not on the legs */
  d=max(d,smoothstep(.024,.013,ax+(n2-.5)*.008)*step(1.40,y)*step(z,.55)); /* the line along the back */
  d=max(d,smoothstep(.40,.47,fl)*hd);d=max(d,smoothstep(.13,.07,y)*.92); /* nose, and just over the hooves */
  float ear=smoothstep(2.20,2.24,y)*(1.-smoothstep(.03,.09,fl));d=mix(d,smoothstep(2.25,2.27,y)*smoothstep(2.335,2.315,y),ear);
  return vec2(d,smoothstep(.62,.96,-v+wide*.5)*hi*smoothstep(.9,1.1,y)*(1.-leg)*(.1+1.8*v_.w));
}`;
/** she sees it for the first time, and what it does with her afterwards */
export class Zebra {
  constructor(s) { this.s = s; this.t = 1; }
  /** the one the story is about: hers, or else the nearest */
  get H() { const me = this.s.c.me(), d = h => hypot(h.pos.x - me.x, h.pos.z - me.z), L = this.s.c.herd().filter(isZebra); return L.find(h => h.tame) || L.sort((a, b) => d(a) - d(b))[0]; }
  /** the other one, still wild and full grown */
  get mate() { const H = this.H; return H?.tame ? this.s.c.herd().find(h => isZebra(h) && h.wild && h.sex !== H.sex && h.age >= 3) : null; }
  update(dt) {
    if ((this.t -= dt) > 0) return; this.t = .6; const s = this.s, c = s.c, H = this.H; if (!H || !c.playing() || s.panel || s.open || s.rest) return; const me = c.me(), d = hypot(H.pos.x - me.x, H.pos.z - me.z), say = (k, m) => { if (s.flags[k]) return false; s.flag(k); c.toast(m, 4600); return true; };
    if (H.wild && !s.flags.zebra1 && s.diary.page.n >= 4 && !s.flags.zebra0 && d > 150 && c.playing() && c.weather.night < .2 && !(s.dogs?.raid) && say('zebra0', 'Hoofprints, narrower than ours. And on the thorn a hair, half black, half white.')) { s.pointer.at('wf', H.pos.x, H.pos.z, { up: 2, r: 30, T: 90 }); return; }
    if (H.wild && d < 85 && say('zebra1', 'That horse has stripes. It’s looking at me as if I were the odd one.')) { s.log('zebra'); s.pointer.at('wf', H.pos.x, H.pos.z, { up: 2, r: 6, T: 40 }); return; }
    if (H.tame && level(H) === 5 && d < 30 && say('zebradye', `I know every one of ${H.name}’s stripes now. With some charcoal I could paint them.`)) return;
    { const M = this.mate, e = M ? hypot(M.pos.x - me.x, M.pos.z - me.z) : 0; if (M && e < 85 && say('zebra4', `Another one. ${M.sex === 'f' ? 'A mare' : 'A stallion'}. ${H.name} isn’t the last of the stripes.`)) { s.pointer.at('wf', M.pos.x, M.pos.z, { up: 2, r: 6, T: 40 }); return; }
      if (M && s.flags.zebra2 && d < 30 && !(c.weather.night > .2) && level(H) > 0 && say('zebra3', `${H.name} barks at the horizon, like a small dog. Far away somebody barks back.`)) { s.pointer.at('wf', M.pos.x, M.pos.z, { up: 2, r: 30, T: 90 }); return; } }
    if (H.tame && s.flags.zebra1 && say('zebra2', 'A zebra. Mine. It hasn’t agreed to that yet.')) return;
  }
}
