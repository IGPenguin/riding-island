// The one zebra. Faster than any horse and higher over a jump, and not in the least impressed: harder to rope, harder to sit, and it stops when it has had enough.
// All of that wears off with hearts and lessons. Its foals with horses are born with a few stripes on neck and legs.
import { height, offshore, fresh, CONE } from './island.js';
import { grassAt } from './world.js';
import { pathAt, reserved } from './shade.js';
import { dice } from './rock.js';
const { min, max, sin, cos, abs, hypot } = Math, rnd = Math.random, pick = l => l[(rnd() * l.length) | 0];
export const ZEBRA = {
  /** at full gallop and over a jump, against an ordinary horse; the fastest trait of a horse is 1.07, the best jumper 1.16 */ fast: 1.12, jump: 1.24, reach: 1.16,
  /** on the rope: how much sooner it slips, how much slower it calms down. On its back: how wildly it goes. How far off it notices her */ slip: 1.35, calm: .62, buck: 1.4, shy: 1.35, /* and in the round pen, how much longer */ ring: 1.5,
  /** seconds between two ideas of its own, at most and at least; how much of what a horse learns it takes in */ mind: [44, 15], learn: .75,
};
export const isZebra = H => H?.g?.Z === 'ZZ';
/** 1: does what it likes, 0: a friend that has been taught. hearts 0..4, taught: what it has learned, 0..1 */
export const stubborn = (H, hearts, taught) => isZebra(H) ? max(0, min(1, 1.05 - .20 * hearts - .75 * taught)) : 0;
export const SAYS = ['NAME has stopped. There’s nothing here. That’s why, I think.', 'NAME would like to know who decided this.', 'No, says NAME, and looks at a bush.', 'NAME is counting its stripes. I wait.', 'We were going that way. NAME wasn’t.'];
/** where it is found: open grass, a long way from the beach she woke up on */
export function whereabouts(from) { const q = dice(4177); let best = null, b = -1e9; for (let i = 0; i < 1500; i++) { const x = -620 + q() * 1100, z = -470 + q() * 940; if (offshore(x, z) > -40 || fresh(x, z) < 14 || hypot(x, z) < CONE.R + 40 || grassAt(x, z) < .6 || pathAt(x, z) > .05 || reserved(x, z, 8) || abs(height(x + 4, z) - height(x - 4, z)) + abs(height(x, z + 4) - height(x, z - 4)) > 2) continue; const d = min(620, hypot(x - from[0], z - from[1])) + q() * 90; if (d > b) { b = d; best = [x, z]; } } return best; }
/** the pattern, on the animal as it was modelled: metres, hooves at 0, withers at 1.6, nose in front. zNeck: along the neck, the same for coat and mane */
export const STRIPES = `
float zNeck(float s,float sd){return -42.6-s*58.+.8*sin(s*17.+sd)+.45*sin(s*39.+sd*2.);}
float zNeckAt(vec2 zy){return dot(zy-vec2(.60,1.5),vec2(.72,.69));}
/* x: how dark, y: the brown shadow between two stripes */
vec2 stripes(vec3 b,float n1,float n2,float sd){
  float y=b.y,z=b.z,ax=abs(b.x),wb=(n1-.5)*2.6+(n2-.5)*.9;
  float ft=-(z+.18)*54.6+(y-1.3)*3.*smoothstep(-.18,.1,z);vec2 q=vec2(-(z+.18),y-.98);float th=atan(q.x,q.y),fh=th*23.5,hi=step(z,-.18);
  float f=mix(ft,fh,hi);f=mix(f,43.7+(.85-y)*80.,smoothstep(.98,.74,y)*step(z,-.25));f=mix(f,-32.8+(.98-y)*84.,smoothstep(1.10,.86,y)*step(-.05,z));
  float s=zNeckAt(vec2(z,y)),nk=smoothstep(.54,.80,z)*smoothstep(1.12,1.36,y);f=mix(f,zNeck(s,sd),nk);wb*=1.-.75*nk;
  float fl=(z-1.08)*.62-(y-2.12)*.78,fv=(z-1.08)*.78+(y-2.12)*.62,hd=smoothstep(-.035,.02,fl)*step(1.0,z)*step(1.5,y);
  float side=fl*118.+fv*46.,front=ax*225.+fl*10.;f=mix(f,mix(side,front,smoothstep(.030,.052,fv)),step(.5,hd));wb*=1.-.55*hd;
  float v=sin(f+wb),e=clamp(fwidth(f)*.8,.16,1.4),d=smoothstep(-e,e,v+.06-.16*hi*smoothstep(1.0,1.3,y));
  d*=mix(1.,smoothstep(1.03,1.13,y+(n1-.5)*.06),step(-.30,z)*step(z,.42)*smoothstep(.80,.92,y)); /* white under the belly, not on the legs */
  d=max(d,smoothstep(.024,.013,ax)*step(1.40,y)*step(z,.55)); /* the line along the back */
  d=max(d,smoothstep(.40,.47,fl)*hd);d=max(d,smoothstep(.13,.07,y)*.92); /* nose, and just over the hooves */
  float ear=smoothstep(2.20,2.24,y)*(1.-smoothstep(.03,.09,fl));d=mix(d,smoothstep(2.25,2.27,y)*smoothstep(2.335,2.315,y),ear);
  return vec2(d,smoothstep(.55,.95,-v)*hi*smoothstep(.9,1.1,y));
}`;
/** she sees it for the first time, and what it does with her afterwards */
export class Zebra {
  constructor(s) { this.s = s; this.t = 1; }
  get H() { return this.s.c.herd().find(isZebra); }
  update(dt) {
    if ((this.t -= dt) > 0) return; this.t = .6; const s = this.s, c = s.c, H = this.H; if (!H || !c.playing() || s.panel || s.open || s.rest) return; const me = c.me(), d = hypot(H.pos.x - me.x, H.pos.z - me.z), say = (k, m) => { if (s.flags[k]) return false; s.flag(k); c.toast(m, 4600); return true; };
    if (H.wild && !s.flags.zebra1 && s.diary.page.n >= 4 && !s.flags.zebra0 && d > 150 && c.playing() && c.weather.night < .2 && !(s.dogs?.raid) && say('zebra0', 'Hoofprints, narrower than ours. And on the thorn a hair, half black, half white.')) { s.pointer.at('wf', H.pos.x, H.pos.z, { up: 2, r: 30, T: 90 }); return; }
    if (H.wild && d < 85 && say('zebra1', 'That horse has stripes. It’s looking at me as if I were the odd one.')) { s.log('zebra'); s.pointer.at('wf', H.pos.x, H.pos.z, { up: 2, r: 6, T: 40 }); return; }
    if (H.tame && s.flags.zebra1 && say('zebra2', 'A zebra. Mine. It hasn’t agreed to that yet.')) return;
  }
}
