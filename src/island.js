// Shape of the island and motion of the sea. The same formulas exist in JS (gameplay)
// and GLSL (ocean + wet sand), so hooves splash exactly where you see water.
import * as THREE from 'three';

export const POND_Y = 2.15;
const R = [[28, 2, .6], [18, 3, 2.1], [9, 5, 4], [4, 9, 1]];
export const shoreR = a => R.reduce((r, [k, n, p]) => r + k * Math.sin(n * a + p), 290);
/** metres from the waterline: positive = out to sea, negative = inland */
export const offshore = (x, z) => Math.hypot(x, z) - shoreR(Math.atan2(z, x));

const fr = x => x - Math.floor(x);
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, y) => fr(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
export const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 5) * .17;
export const smooth = ss;
export const pondEdge = a => 25 + 4 * Math.sin(2 * a + 1) + 2.2 * Math.sin(3 * a + 4) + Math.sin(7 * a);
/** two fresh waters: the oasis in the middle and a lagoon in the marsh. Distance to the nearest bank, negative = in the water */
export const LAGOON = { x: 178, z: -108, k: 1.12, turn: 1.9 };
export const fresh = (x, z) => { const X = x - LAGOON.x, Z = z - LAGOON.z; return Math.min(Math.hypot(x, z) - pondEdge(Math.atan2(z, x)), Math.hypot(X, Z) - LAGOON.k * pondEdge(Math.atan2(Z, X) + LAGOON.turn)); };

// ---- the lie of the land -----------------------------------------------------
/** places with a character of their own: centre and reach in metres */
export const PLACES = [
  { id: 'high', name: 'The Lookout', x: -138, z: -108, r: 112 }, { id: 'dune', name: 'The Dunes', x: -160, z: 118, r: 92 }, { id: 'meadow', name: 'Flower Meadow', x: 62, z: 168, r: 98 },
  { id: 'jungle', name: 'The Deep Green', x: 12, z: -176, r: 98 }, { id: 'marsh', name: 'Heron Lagoon', x: 178, z: -108, r: 66 }, { id: 'oasis', name: 'The Oasis', x: 0, z: 0, r: 52 }, { id: 'camp', name: 'Wreck Beach', x: 262, z: 111, r: 58 },
];
const P = Object.fromEntries(PLACES.map(p => [p.id, p]));
/** how much (0..1) a spot belongs to a place; edges wander so nothing looks drawn with a compass */
export const share = (id, x, z) => { const p = P[id], d = Math.hypot(x - p.x, z - p.z) / p.r; return d > 1.35 ? 0 : ss(1.06, .74, d + (noise(x * .025 + 40, z * .025 + 9) - .5) * .42); };
export const placeAt = (x, z) => { let b = null, m = .55; for (const p of PLACES) { const s = share(p.id, x, z); if (s > m) { m = s; b = p; } } return b; };

export function height(x, z) {
  const s = offshore(x, z), inl = -s;
  if (s > 0) return Math.max(-7, -.055 * s);
  let h = inl < 26 ? .055 * inl : 1.43 + .02 * Math.min(inl - 26, 90);
  const k = ss(24, 60, inl), far = ss(40, 95, inl), marsh = share('marsh', x, z);
  h += k * (1 - marsh * .8) * (fbm(x * .035 + 7, z * .035) * 3.4 - .6) + ss(18, 34, inl) * ss(60, 36, inl) * (.35 + .9 * noise(x * .06, z * .06));
  h += far * (1 - marsh) * (noise(x * .013 + 5, z * .013 + 2) * .65 + noise(x * .027, z * .027 + 8) * .35 - .30) * 15; // long rolling hills
  const dx = x - P.high.x, dz = z - P.high.z;
  if (Math.abs(dx) < 170 && Math.abs(dz) < 150) { // the highland: a broad mountain with a shoulder and rocky ribs
    const m = Math.exp(-((dx / 60) ** 2 + (dz / 47) ** 2)), q = Math.exp(-(((dx - 62) / 34) ** 2 + ((dz + 34) / 30) ** 2)), rib = 1 - Math.abs(noise(x * .045 + 3, z * .045) * 2 - 1);
    h += ss(8, 60, inl) * (m * 38 + q * 13 + ss(.12, .5, m) * (rib * rib * 7 - 2.5)); }
  const dn = share('dune', x, z); if (dn > 0) { const u = (x * .55 + z * .84) * .185 + noise(x * .03, z * .03) * 5; h += dn * ss(16, 50, inl) * (1.4 + 2.5 * (.5 + .5 * Math.sin(u + .55 * Math.sin(u))) * (.5 + noise(x * .02 + 9, z * .02))); }
  // fresh water lies flat, with a gentle bank
  const d = fresh(x, z); if (d < 26) { const w = ss(2, 26, d), bank = POND_Y + .1 + Math.max(0, d) * .06; h = h * w + bank * (1 - w); if (d < 1.5) h = Math.min(h, POND_Y + .19 - ss(1.5, -9, d) * 1.35); }
  return h;
}

// ---- waves -----------------------------------------------------------------
const T = 7.5, TAU = Math.PI * 2;
const wob = a => .32 * Math.sin(3 * a) + .2 * Math.sin(7 * a + 1) + .1 * Math.sin(13 * a + 2);
const sig = s => s / 34 + 1.2 * (1 - Math.exp(-s / 24));
const setAmp = (n, a) => .72 + .28 * Math.sin(n * 2.4 + 2 * a) * Math.cos(n * 1.1 + 5 * a);
// tongues of water along the swash line
const lobes = (n, a) => 1 + .20 * Math.sin(37 * a + n * 2.1) + .13 * Math.sin(83 * a - n * 1.3) + .06 * Math.sin(171 * a + n);
export const wavePhase = (a, t) => t / T + wob(a);
export function waterY(x, z, t) {
  const a = Math.atan2(z, x), s = Math.hypot(x, z) - shoreR(a);
  const p0 = wavePhase(a, t), n0 = Math.floor(p0), q = p0 - n0, A = .36 * setAmp(n0, a) * lobes(n0, a);
  const L = -.05 + A * (q < .3 ? Math.sin(q / .3 * TAU / 4) : Math.cos((q - .3) / .7 * TAU / 4));
  let y = L * Math.exp(-Math.max(s, 0) / 10);
  if (s > 0) {
    const P = sig(s) + p0, n = Math.floor(P + .5), f = P - n, near = ss(34, 10, s);
    const w = f < 0 ? .17 - .10 * near : .19;
    const amp = ss(-2, 24, s) * (.42 + .62 * Math.exp(-(((s - 25) / 20) ** 2)));
    y += amp * (setAmp(n, a) * Math.exp(-((f / w) ** 2)) - .25);
  }
  return y;
}

export const GLSL_WAVES = /* glsl */`
#define TAU 6.2831853
float shoreR(float a){return 290.+28.*sin(2.*a+.6)+18.*sin(3.*a+2.1)+9.*sin(5.*a+4.)+4.*sin(9.*a+1.);}
float bedY(float s){return max(-7.,-.055*s);}
float wob(float a){return .32*sin(3.*a)+.2*sin(7.*a+1.)+.1*sin(13.*a+2.);}
float sig(float s){return s/34.+1.2*(1.-exp(-s/24.));}
float setAmp(float n,float a){return .72+.28*sin(n*2.4+2.*a)*cos(n*1.1+5.*a);}
float lobes(float n,float a){return 1.+.20*sin(37.*a+n*2.1)+.13*sin(83.*a-n*1.3)+.06*sin(171.*a+n);}
float runup(float a,float t){float p=t/${T.toFixed(1)}+wob(a),n=floor(p),q=p-n;
  return -.05+.36*setAmp(n,a)*lobes(n,a)*(q<.3?sin(q/.3*TAU/4.):cos((q-.3)/.7*TAU/4.));}
// height the sand is still soaked to after the last run-ups
float soaked(float a,float t){float p=t/${T.toFixed(1)}+wob(a),n=floor(p),q=p-n;
  float cur=.36*setAmp(n,a)*lobes(n,a)*(q<.3?0.:1.-.5*(q-.3)),prev=.36*setAmp(n-1.,a)*lobes(n-1.,a)*(.65-.5*q);return max(cur,prev);}
// returns y, x = position in wave cycle (-.5 front .. .5 back), z = wave strength
vec3 wave(float s,float a,float t){
  float y=runup(a,t)*exp(-max(s,0.)/10.);
  float P=sig(max(s,0.))+t/${T.toFixed(1)}+wob(a),n=floor(P+.5),f=P-n,near=smoothstep(34.,10.,s);
  float w=f<0.?.17-.10*near:.19;
  float amp=smoothstep(-2.,24.,s)*(.42+.62*exp(-(s-25.)*(s-25.)/400.));
  float g=setAmp(n,a),e=exp(-f*f/(w*w));
  if(s>0.)y+=amp*(g*e-.25);
  return vec3(f,y,g);
}`;

// ---- shared sky ------------------------------------------------------------
export const sky = {
  uSun: { value: new THREE.Vector3(.55, .42, .3).normalize() },
  uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSunC: { value: new THREE.Color() },
  uTime: { value: 0 }, uAmb: { value: 1 }, uNight: { value: 0 }, uCloud: { value: 0 }, uRain: { value: 0 }, uWet: { value: 0 }, uBow: { value: 0 }, uFogD: { value: .0014 }, uFogC: { value: new THREE.Color() },
};
export const GLSL_SKY = /* glsl */`
uniform vec3 uSun,uTop,uHor,uSunC,uFogC;uniform float uAmb,uNight,uCloud,uRain,uFogD;
vec3 fogMix(vec3 c,float D){float q=uFogD*D;return mix(c,uFogC,1.-exp(-q*q));}
vec3 skyCol(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uTop,1.-exp(-h*4.2));
  float m=max(dot(d,uSun),0.);return c+uSunC*(pow(m,6.)*.13+pow(m,60.)*.22);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
