// Saddles from elsewhere: the knight's from beside the Fallen Knight, the royal one from pirates. Each does what it would do in real life, the bad side too.
// All sit on the back where the first one sits: the same seat for her, another shape in front, behind and below. tk.sk says which (0: the western one).
import { Sheets, seatOf } from './tack.js';
const { sin, cos, min, max, abs, PI, exp, hypot, floor } = Math, TAU = PI * 2, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, P = d => `<path d="${d}"/>`;
const sh = (c, k, s = 1) => [c[0] * k, c[1] * k, c[2] * k, s], rnd = (a, b = 0) => { const x = sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - floor(x); }, spots = (x, y) => { const i = floor(x), j = floor(y), f = ss(0, 1, x - i), g = ss(0, 1, y - j), m = (a, b, t) => a + (b - a) * t; return m(m(rnd(i, j), rnd(i + 1, j), f), m(rnd(i, j + 1), rnd(i + 1, j + 1), f), g); };
const LEA = [.115, .048, .021], DARK = [.055, .026, .013], OLD = [.105, .058, .034], IRON = [.30, .27, .24], RUST = [.150, .062, .026], RED = [.215, .050, .034], CREAM = [.50, .43, .31], GOLD = [.66, .42, .10], SILVER = [.62, .63, .64];
/** the royal one: colours of the velvet as on the shabracks and masks it belongs to (finery.js) */
const VELVET = { red: [.230, .010, .022], blue: [.014, .034, .150], green: [.007, .105, .052], black: [.017, .016, .018] };
const ICO = {
  knight: P('M5 4c-.5 4 .5 8 3 9.500h8c2-1.500 3-4 3-7.500M8 13.500c-1 3-1 5-.5 7M16 13.500l.5 4M5 4l2-1.500M19 6l-1.500-2M9.500 17v4.500h4V17zM11.500 17v-3.500') + P('M11 6.500h2M12 5v5'),
  royal: P('M4 6.500c1 4 2.500 6.500 4.500 7.500h7c2.500-1 4-3.500 4.500-7.500M8.500 14l-2 6.500M15.500 14l2 6.500M6.500 20.500h11M8 5l1.500 2L12 3.500 14.500 7 16 5l-.5 4.500h-7z') + '<circle cx="12" cy="17.200" r="1.200"/>',
};
const ROYAL = { seat: .04, charm: .16, awe: .06, leap: -.10, pace: -.06, sneak: -.10 }, ROYAL_SAY = 'Velvet and gold. It makes an entrance. Rain, mud and jumps are for somebody else.';
/** id, name, line; fx: as with what she wears; hang: how much lower and further forward the stirrups are; skirt: which cloth and how it is cut; hue, metal: of the royal one */
export const SADDLES = [null,
  { id: 'sd_knight', name: 'Knight’s saddle', say: 'Built for holding on: high in front, high behind. Heavy for the horse, no friend of jumps.', ico: 'knight', fx: { seat: .14, def: .08, awe: .04, leap: -.14, pace: -.10 }, hang: [-.030, .035], skirt: 1, a: RED, b: CREAM, make: knight, tread: iron },
  ...[['red', 'Red', GOLD], ['blue', 'Blue', GOLD], ['green', 'Green', GOLD], ['black', 'Black', SILVER]].map(([k, n, m]) => ({ id: 'sd_royal' + k, name: `${n} royal saddle`, say: ROYAL_SAY.replace('gold', m === SILVER ? 'silver' : 'gold'), ico: 'royal', fx: ROYAL, hang: [0, 0], skirt: 2, a: VELVET[k], b: m, royal: k, make: royal, tread: gilt })),
];
SADDLES.forEach((q, k) => { if (q) q.k = k; });
export const SADDLE_ID = Object.fromEntries(SADDLES.filter(Boolean).map(q => [q.id, q])), SADDLE_ITEMS = Object.fromEntries(SADDLES.filter(Boolean).map(q => [q.id, [q.name, ICO[q.ico]]])), SADDLE_NOTES = Object.fromEntries(SADDLES.filter(Boolean).map(q => [q.id, q.say + ' It goes on from the horse’s own page.']));
/** the item behind the saddle a horse wears */
export const saddleItem = H => SADDLES[H.tk?.sk || 0]?.id || 'saddle';
/** in the bag or on a horse */
export const hasSaddle = (s, id) => s.items[id] > 0 || s.c.herd().some(H => H.tk?.s && SADDLES[H.tk.sk]?.id === id);
/** what the saddle on this horse gives her while she sits in it. Wet velvet impresses nobody */
export const saddleFx = (H, does, wet = 0) => { const q = H?.tk?.s && SADDLES[H.tk.sk]; return !q || q.royal && does === 'charm' && wet > .5 ? 0 : q.fx[does] || 0; };
/** another saddle under everything that hangs on this one, or off with it (id '') */
export function putSaddle(s, H, id) {
  const all = s.ward?.all, q = SADDLE_ID[id], k = q ? q.k : 0; if (!id || H.age < 3) { if (H.tk?.s) s.horseMenu.putPiece(H, 's', 'saddle', false); return true; } if (!all && !(s.items[id] > 0)) return false;
  if (!H.tk?.s) { if (all) { H.tk.sk = k; s.horseMenu.putPiece(H, 's', id, true); } else s.care.wear(H, 's', id); return true; }
  if (saddleItem(H) === id) return true; if (!all) { const old = saddleItem(H); s.items[old] = (s.items[old] || 0) + 1; s.items[id]--; } H.tack({ sk: k }); s.c.sound.burst(420, .10, .20, 'lowpass', 1, 170); s.c.sound.creak(); s.camp.saddle(); s.dirty = true; s.save(); return true;
}
// ---- shapes ----
const half = t => .150 - .072 * ss(.38, .92, t) - .012 * ss(.12, 0, t), top = t => 1.672 + .040 * ss(.26, .02, t) + .062 * ss(.66, .95, t);
/** what she sits on: the same for every saddle. col(across -1..1, along 0..1), lift: quilting */
function pan(S, col, lift = () => 0) { S.add(26, 30, (u, v) => { const a = (u * 2 - 1) * 1.38, w = half(v), y = top(v) - (1 - cos(a)) * (.105 + .02 * v) - .010 * exp(-(((u - .5) / .10) ** 2)) * ss(.15, .4, v) * ss(.95, .7, v); return [sin(a) * w * 1.06, y + lift(u * 2 - 1, v), -.250 + v * .485]; }, (u, v) => col(u * 2 - 1, v)); }
/** the wall behind her (s 1) or before her (s -1): h high, w wide, p: how square, lean: away from her, wrap: how far the ends come round her. Faces: near, rim, far (a -1..1, b 0..1) */
function wall(S, { s, z, h, w, p = 2.6, lean, wrap, y, r = .0125, near, rim, far, peak = () => 1, bump = () => 0 }) {
  const H = a => h * (1 - abs(a) ** p) * peak(a) + .004, Z = (a, b) => z + s * (-lean * b * (1 - .4 * a * a) + wrap * a * a);
  S.add(56, 32, (u, v) => { const a = u * 2 - 1, x = sin(a * 1.32) * .172 * w, e = H(a), y0 = y(a); if (v < .25) { const b = v / .25; return [x, y0 + e * b * .93, Z(a, b) + s * .008]; } if (v < .5) { const q = (v - .25) / .25 * PI * 1.25 - .5; return [x * (1 + .02 * sin(q)), y0 + e * .97 + sin(q + .3) * r + .002, Z(a, 1) + s * (cos(q + .3) * r - .006)]; } const b = 1 - (v - .5) / .5; return [x * (1 + .06 * (1 - b)), y0 - .020 * (1 - b) + e * b * .93, Z(a, b) + s * (-.019 - .030 * (1 - b) ** 2 - bump(a, b))]; },
    (u, v) => { const a = u * 2 - 1; return v < .25 ? near(a, v / .25) : v < .5 ? rim(a, (v - .25) / .25) : far(a, 1 - (v - .5) / .5); });
}
const knob = (S, x, y, z, r, col, sy = 1) => S.add(10, 6, (u, v) => { const a = u * TAU, b = v * PI; return [x + sin(b) * cos(a) * r, y + cos(b) * r * sy, z + sin(b) * sin(a) * r]; }, col, true);
/** iron that has lain in salt air: metal here, brown there */
const rusty = (x, y, k = 1) => spots(x, y) > .52 ? sh(RUST, .7 + .8 * rnd(x, y), 0) : sh(IRON, k * (.7 + .5 * rnd(y, x)), 2);
/** boards, painted red with a cream cross, and what weather left of it */
const painted = (cx, cy) => (a, b) => { const c = spots(a * 8 + cx, b * 5 + 3) * .75 + .25 * spots(a * 19, b * 11 + cx), x = abs(a) < .11 + .10 * (b - cy) ** 2 && b < .93 || abs(b - cy) < .10 + .12 * a * a && abs(a) < .50; return c > .74 ? sh([.17, .115, .075], .9, 0) : sh(x ? CREAM : RED, .70 + .45 * c, 0); };
function knight() {
  const S = new Sheets(), worn = (a, b) => { const e = spots(a * 5 + 9, b * 4), k = ss(.45, .85, e); return [0, 1, 2].map(i => (OLD[i] + ([.19, .115, .070][i] - OLD[i]) * k) * (.85 + .3 * spots(a * 14, b * 11))).concat(1); };
  pan(S, (a, t) => { const e = abs(a); return e < .74 ? worn(a, t * 3) : sh(DARK, e < .80 ? .6 : 1.3 + .5 * spots(a * 9, t * 20)); });
  wall(S, { s: 1, z: -.244, h: .180, w: 1.22, p: 3.4, lean: .085, wrap: .150, r: .0100, y: a => 1.690 - (1 - cos(a * 1.32)) * .118, near: (a, b) => worn(a * 2, b * 2 + 4), rim: (a, q) => rusty(a * 14, q * 3), far: painted(0, .55) });
  wall(S, { s: -1, z: .222, h: .118, w: .70, p: 3.0, lean: .040, wrap: .030, r: .0095, y: a => 1.738 - (1 - cos(a * 1.32)) * .150, near: (a, b) => worn(a * 2 + 5, b * 2), rim: (a, q) => rusty(a * 9 + 20, q * 3), far: painted(5, .50) });
  for (const [n, W, Y, Z] of [[9, 1.22, a => 1.690 - (1 - cos(a * 1.32)) * .118 + .180 * (1 - abs(a) ** 3.4) * .82, a => -.244 - .085 * .82 * (1 - .4 * a * a) + .150 * a * a - .0265], [5, .70, a => 1.738 - (1 - cos(a * 1.32)) * .150 + .118 * (1 - abs(a) ** 3) * .80, a => .222 + .040 * .8 * (1 - .4 * a * a) - .030 * a * a + .0265]]) for (let i = 0; i < n; i++) { const a = (i / (n - 1) * 2 - 1) * .80; knob(S, sin(a * 1.32) * .172 * W * 1.01, Y(a), Z(a), .0065, rusty(i * 3.1 + n, 2)); }
  for (const e of [-1, 1]) S.add(3, 8, (u, v) => { const x = e * (.108 + (u - .5) * .004 + .060 * v), y = 1.660 - v * .17; return [x + (u - .5) * .010, y, -.292 - .012 * sin(v * 4) + (u - .5) * .016]; }, (u, v) => sh(OLD, 1.1 - .4 * v)); // what tied his bundle
  return S.geo();
}
function royal(q) {
  const S = new Sheets(), M = (k = 1) => sh(q.b, k, 2), vel = (a, t, k = 1) => sh(q.a, k * (.75 + .45 * spots(a * 22, t * 30)), 0), dia = (a, t) => { const x = a * 3.2, y = t * 8, f = abs((x + y) % 1 + ((x + y) % 1 < 0 ? 1 : 0) - .5) * 2, g = abs((x - y) % 1 + ((x - y) % 1 < 0 ? 1 : 0) - .5) * 2; return min(1 - f, 1 - g); }, in_ = (a, t) => abs(a) < .72 && t > .10 && t < .90;
  pan(S, (a, t) => { const e = abs(a); return e > .72 && e < .80 ? M(.95) : in_(a, t) ? vel(a, t, .62 + .75 * ss(0, .35, dia(a, t))) : vel(a, t, .95); }, (a, t) => (in_(a, t) ? .0055 * ss(0, .4, dia(a, t)) : 0) + (abs(abs(a) - .76) < .05 ? .0030 : 0));
  const scroll = (n, m) => (a, b) => { const r = hypot(a * 1.15, b - .10), f = abs(cos(Math.atan2(a, b - .10) * n)), g = b > .80 ? 1 : r < .30 ? .5 + .5 * cos(r * 9) : f; return M(.50 + .72 * g * m); }, relief = n => (a, b) => b > .12 && b < .86 ? .0060 * abs(cos(Math.atan2(a, b - .10) * n)) * ss(.12, .3, b) : 0;
  wall(S, { s: 1, z: -.246, h: .118, w: 1.08, p: 2.2, lean: .058, wrap: .090, r: .0115, y: a => 1.688 - (1 - cos(a * 1.32)) * .112, peak: a => 1 + .22 * exp(-((a / .20) ** 2)), near: (a, b) => vel(a, b, 1 - .3 * b), rim: (a, t) => M(.75 + .45 * abs(sin(a * 60 + t * 6))), far: scroll(7, 1), bump: relief(7) });
  wall(S, { s: -1, z: .222, h: .076, w: .68, p: 2.2, lean: .040, wrap: .022, r: .0100, y: a => 1.738 - (1 - cos(a * 1.32)) * .150, peak: a => 1 + .25 * exp(-((a / .22) ** 2)), near: (a, b) => vel(a, b + 2), rim: (a, t) => M(.75 + .45 * abs(sin(a * 42 + t * 6))), far: scroll(5, 1), bump: relief(5) });
  const cy = 1.738 + .076 * 1.25 + .020; knob(S, 0, cy, .258, .0125, M(1.05)); knob(S, 0, 1.688 + .118 * 1.22 + .020, -.314, .0125, M(1.05)); for (const e of [-1, 1]) knob(S, e * .052, 1.688 + .118 * .93 + .014, -.302, .0080, M(1));
  for (const e of [-1, 1]) { // a tassel on each side behind
    const x = e * .128, z = -.300; S.add(8, 6, (u, v) => { const a = u * TAU, r = .0030; return [x + e * v * .012 + cos(a) * r, 1.650 - v * .045, z + sin(a) * r]; }, M(.8), true); knob(S, x + e * .013, 1.600, z, .0100, M(1)); S.add(18, 5, (u, v) => { const a = u * TAU, r = .0075 + .0060 * v + .0014 * (floor(u * 18) % 2); return [x + e * (.014 + v * .010) + cos(a) * r, 1.596 - v * .058, z + sin(a) * r]; }, (u, v) => M(floor(u * 18) % 2 ? 1 : .55), true);
  } return S.geo();
}
/** a leather of its own length, folded */
const leather = (S, w, y1, c) => { for (const [o, k] of [[1, 1.25], [-1, .8]]) S.add(4, 16, (u, v) => { const x = (u * 2 - 1) * o; return [(o > 0 ? .006 : -.001) + .008 * sin(v * PI) - .003 * x * x, -.02 - v * (y1 - .02), x * w]; }, u => sh(c, abs(u * 2 - 1) > .7 ? k * .6 : k, c === LEA || c === OLD ? 1 : 0)); };
/** an arch from the leather down to a flat tread at y = -.50; the side towards the horse is slimmer */
const arch = (S, { h, w, r, z, col, foot }) => { S.add(8, 40, (u, v) => { const a = v * TAU, c = cos(a), s = sin(a), low = c < -.35, y = -.506 + h * .5 + c * h * .5, x = s * w * (s < 0 ? .80 : 1) * (c > 0 ? 1 - .22 * c * c : (1 + .10 * -c)), q = u * TAU, fl = ss(-.45, -.80, c), k = r * (1 + fl * .1), nx = s * (1 - fl), ny = c * (1 - fl) - fl; return [.004 + x + nx * cos(q) * k, (low ? max(y, -.506) : y) + ny * cos(q) * k * -(fl ? 1 : -1), sin(q) * (r + (z - r) * fl + foot * (1 - fl))]; }, (u, v) => col(v, u), true); };
function iron() { const S = new Sheets(); leather(S, .0125, .365, OLD); arch(S, { h: .142, w: .060, r: .0052, z: .021, foot: .003, col: (v, u) => rusty(v * 26, u * 3 + 7, 1.1) }); return S.geo(); }
function gilt(q) {
  const S = new Sheets(); leather(S, .0150, .368, q.a); arch(S, { h: .140, w: .062, r: .0068, z: .027, foot: .006, col: v => sh(q.b, .6 + .5 * abs(sin(v * TAU * 11)), 2) }); knob(S, .004, -.366, 0, .0110, sh(q.b, 1.05, 2)); for (const y of [-.415, -.455]) knob(S, .068 - (y > -.43 ? .008 : 0), y, 0, .0085, sh(q.b, 1.1, 2), .9); return S.geo();
}
const MADE = {}, HUNG = {};
export const saddleShape = q => MADE[q.k] ??= q.make(q), saddleTread = q => HUNG[q.k] ??= q.tread(q);
/** which cloth of its own a saddle brings, 0: none, it lies on the blanket */
export const skirtOf = K => K.s ? SADDLES[K.sk || 0]?.skirt || 0 : 0;
/** what a horse shows: the saddle itself, how its stirrups hang, and the cloth under it, which is painted onto the skirts (FLAPS) */
export function fitSaddle(H, K) {
  if (!H.saddleG) return; const q = K.s ? SADDLES[K.sk || 0] : null, m = H.saddleG.children[0]; m.geometry = q ? saddleShape(q) : seatOf(); H.hangG.forEach((p, i) => { p.position.set((i ? 1 : -1) * .268, 1.548 + (q ? q.hang[0] : 0), .095 + (q ? q.hang[1] : 0)); p.tread(K.st || 0, q); });
  const U = H.skins.sd; if (q) { U.uSa.value.set(...q.a); U.uSb.value.set(...q.b); }
}
/** the skirts of these saddles, drawn where those of the western one would be. dn: down from the spine, metres; uSa: cloth, uSb: braid, or what is painted on it */
export const FLAPS = `
        float dn=1.64-b.y;vec4 n=cn(b*vec3(26.)),n2=cn(b*90.),n3=cn(b*9.);float sgn=step(0.,b.x);
        if(uSd<1.5){ /* a knight's cloth in rags, and over it a flap of old leather */
          float rag=.022*(n3.r-.5)+.018*(n.g-.5),low=.465-.085*smoothstep(.06,.22,b.z)+.030*sin(b.z*23.+sgn*2.)+rag*2.2,sd=max(max(b.z-.272,-.400-b.z)+rag*(1.-smoothstep(-.15,.10,b.z)),dn-low),f1=max(max(abs(b.z-.045)-.150+.05*smoothstep(.12,.30,dn),dn-.315),.0);f1=max(abs(b.z-.045)-.150+.05*smoothstep(.12,.30,dn),dn-.315);
          if(f1<0.&&ax>.035){on=true;ro=.62;c=vec3(.105,.058,.034)*(.70+.95*n.r);c=mix(c,vec3(.21,.130,.080),.7*smoothstep(.45,.80,n3.g*.7+n.g*.3));c*=1.-.45*smoothstep(-.012,0.,f1);float se=smoothstep(.0016,.0006,abs(f1+.013))*step(.2,sin((b.y+b.z)*700.))*step(.35,n3.b);c=mix(c,cream*.55,se*.8);hH=(n.r-.5)*.0030+(n2.r-.5)*.0010;}
          else if(sd<0.&&!(n3.b*.6+n.b*.4>.60&&dn>.385)){on=true;ro=.96;float we=sin(b.y*1100.)*sin(b.z*1100.),old=smoothstep(.40,.72,n3.r*.6+n.r*.4),flake=smoothstep(.38,.50,n.g*.55+n2.g*.45);vec2 q=vec2(b.z+.262,dn-.262);bool arm=abs(q.x)<.019+1.1*q.y*q.y&&abs(q.y)<.125||abs(q.y)<.019+1.1*q.x*q.x&&abs(q.x)<.098;
            c=mix(uSa,uSa*.55+vec3(.09,.075,.055),old);if(arm)c=mix(c,uSb*(.80+.25*n2.r),.25+.75*flake);c*=(.62+.5*n.b)*(1.+.12*we);c*=mix(.45,1.,smoothstep(0.,.030,-sd+.012*n2.r));c=mix(c,vec3(.12,.090,.060),.55*smoothstep(.30,.50,dn)*n3.g);hH=(n.r-.5)*.0032+we*.0003;}
        }else{ /* velvet with a braid, a vine beside it and a crown in the corner behind; a fringe all along */
          float low=.300+.075*smoothstep(.02,-.27,b.z),sd=max(max(b.z-.272,-.300-b.z),dn-low),e=-sd,nap=n2.r*.5+n.g*.5;
          if(sd<0.){on=true;c=uSa*(.60+.85*nap)+uSa*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.5)*2.2;ro=.90;hH=(nap-.5)*.0018;float al=b.z*.9-b.y,gold=0.;
            if(e<.0125){float z=e/.0125*2.-1.,tw=.5+.5*sin(al*560.+e*420.);c=uSb*(.45+.75*tw*(1.-z*z*.6));ro=.30;hH=.0040*sqrt(max(0.,1.-z*z))+tw*.0014;}
            else if(e>.020&&e<.046){float y=(e-.033)/.013,x=al/.040,zz=abs(fract(x)-.5)*2.,d2=length(vec2((fract(x+.5)-.5)*2.8,y+.30))-.34,d3=length(vec2((fract(x)-.5)*2.8,y-.30))-.34;gold=step(min(min(.74-0.+0.*y,abs(y-(zz*1.3-.65))-.22),min(d2,d3)),0.);}
            else{vec2 p=(vec2(b.z+.205,dn-.255))/.040;if(abs(p.x)<1.05&&abs(p.y)<1.05){float ar=.34*abs(cos(p.x*4.712));if(abs(p.y-.42)<.13&&abs(p.x)<.68||p.y<.24&&p.y>.04-ar*1.55&&abs(p.x)<.68+max(0.,.2-p.y)*.22)gold=1.;for(float i=-1.;i<=1.;i++)if(length(p-vec2(i*.667,-.58))<.13)gold=1.;}}
            if(gold>.5){c=uSb*(.55+.55*abs(sin((b.z+b.y)*1500.)));ro=.30;hH=.0030;}
          }else if(dn>low&&dn<low+.030&&b.z<.269&&b.z>-.297&&fract((b.z+dn*.04*sin(b.z*90.))*150.)<.62){on=true;c=uSb*(.40+.75*sin(fract(b.z*150.)*4.));ro=.30;hH=.002;}
        }`;
