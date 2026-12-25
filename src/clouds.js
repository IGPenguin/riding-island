// The clouds. A real volume of cloud is marched through, far too dear to do for every pixel of every frame, so it is painted into a
// small panorama of the sky instead, a thin strip per frame. The sky then blends from the last finished panorama to the next one and
// slides both along with the wind, so nothing ever jumps. What is kept is not colour but light (how much sun, how much sky, how thick):
// the colours of the hour are put in when the sky is drawn, and lightning can light the clouds from inside.
import * as THREE from 'three';
import { sky, GLSL_DOME } from './island.js';
export const SPREAD = 26000, W = 2560, H = 320; // metres until the cloud map repeats; size of the panorama
let seed = 4711; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** one tileable picture with four kinds of noise. R: heaps of cloud, each cell a tower of its own size, in flocks. G, B, A: soft fields from broad to fine */
function fields(N = 256) {
  const o = new Uint8Array(N * N * 4), lat = n => Float32Array.from({ length: n * n }, rnd);
  const layer = (n, L = lat(n)) => (x, y) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = i % n, b = (a + 1) % n, c = (j % n) * n, d = ((j + 1) % n) * n; return (L[c + a] * (1 - u) + L[c + b] * u) * (1 - v) + (L[d + a] * (1 - u) + L[d + b] * u) * v; };
  const fbm = (n, k) => { const l = []; let a = 1, s = 0; for (let i = 0; i < k; i++, a *= .52) { l.push([layer(n << i), a]); s += a; } return (x, y) => { let q = 0; for (const [f, a] of l) q += f(x, y) * a; return q / s; }; };
  const cells = n => { const P = Array.from({ length: n * n }, () => [rnd(), rnd(), .42 + .58 * rnd() ** 1.3]); return (x, y) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y); let m = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const p = P[((j + b + n) % n) * n + (i + a + n) % n], dx = i + a + p[0] - x, dy = j + b + p[1] - y, k = p[2] * (1 - (dx * dx + dy * dy) / (.95 * p[2])); if (k > m) m = k; } return m; }; };
  const big = cells(15), mid = cells(33), flock = fbm(4, 3), g = fbm(4, 5), b = fbm(16, 4), a = fbm(48, 3);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, f = flock(u, v), i = (y * N + x) * 4; o[i] = 255 * Math.min(1, Math.max(0, big(u, v) * .72 + mid(u, v) * .26 + (f - .5) * 1.05)); o[i + 1] = 255 * ss(.2, .8, g(u, v)); o[i + 2] = 255 * ss(.15, .85, b(u, v)); o[i + 3] = 255 * ss(.12, .88, a(u, v)); }
  const t = new THREE.DataTexture(o, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.clone = () => t; return t; // every material shares this very picture
}
/** a cube of round lumps, two sizes: what makes a cumulus look like a cauliflower */
function lumps(N = 32) {
  const o = new Uint8Array(N * N * N * 2), cell = n => { const P = new Float32Array(n * n * n * 3).map(rnd); return (x, y, z) => { x *= n; y *= n; z *= n; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const q = ((((k + c + n) % n) * n + (j + b + n) % n) * n + (i + a + n) % n) * 3, X = i + a + P[q] - x, Y = j + b + P[q + 1] - y, Z = k + c + P[q + 2] - z, d = X * X + Y * Y + Z * Z; if (d < m) m = d; } return Math.max(0, 1 - Math.sqrt(m) * .95); }; };
  const A = cell(4), B = cell(9); let i = 0; for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { o[i++] = 255 * A(x / N, y / N, z / N); o[i++] = 255 * B(x / N, y / N, z / N); }
  const t = new THREE.Data3DTexture(o, N, N, N); t.format = THREE.RGFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const PAINT = /* glsl */`precision highp sampler3D;varying vec2 v;uniform sampler2D uAirN;uniform sampler3D uLump;uniform vec3 S;uniform vec2 uGone;uniform float uCover,uRise,uSeed;
${GLSL_DOME}
#define BASE 760.
#define TALL 2000.
float lmp;
// sixteen starting points in every block of four by four: SMOOTH below averages exactly such a block, so no grain is left
float bay(vec2 p){vec2 a=mod(floor(p),4.),b=mod(a,2.),c=floor(a*.5);return (4.*(2.*mod(b.x+b.y,2.)+b.y)+2.*mod(c.x+c.y,2.)+c.y+.5)/16.;}
float dens(vec3 p,float h,float fine){ // h: 0 at the flat base, 1 at the highest top
  float c=texture2D(uAirN,p.xz/${SPREAD.toFixed(1)},0.).r,fair=smoothstep(.60,1.12,c),lid=.30+.62*c;
  if(mix(pow(fair,.60)*1.12,lid,uCover)<=h)return -1.; // well clear of anything
  vec3 q=p/1900.+vec3(0.,-uRise,0.);vec2 l=texture(uLump,q).rg;float b=l.r*.58+l.g*.42;if(fine>.5){vec2 f=texture(uLump,q*3.1+.3).rg;b=b*.66+(f.r*.55+f.g*.45)*.34;}b=smoothstep(.18,.80,b);lmp=b;
  float eat=(1.-b)*mix(.42,.80,h),top=mix(pow(max(0.,fair-eat*.60),.60)*1.14-eat*.34,lid-(1.-b)*.30,uCover);
  return clamp((top-h)*mix(11.,6.,uCover),0.,1.)*smoothstep(0.,.022,h);}
void main(){
  vec3 d=domeDir(v);float a=1./(2.*620000.),y=d.y;
  float s0=(-y+sqrt(y*y+4.*a*BASE))/(2.*a),s1=(-y+sqrt(y*y+4.*a*(BASE+TALL)))/(2.*a);
  float T=1.,sun=0.,amb=0.,ds=max((s1-s0)/80.,60.),s=s0+ds*(bay(gl_FragCoord.xy)+fract(uSeed*.37)*.06);
  float cx=d.x*S.x+d.z*S.z;
  float fine=0.,dt=ds*.34; // long strides through clear air; where a cloud may be, one stride back and then short steps until it is behind us
  for(int i=0;i<170;i++){if(s>s1||T<.02)break;vec3 p=vec3(d.x*s+uGone.x,0.,d.z*s+uGone.y);float h=(s*y+s*s*a-BASE)/TALL;p.y=h*TALL;
    float k=dens(p,h,fine);
    if(k>-.5){if(fine<.5){fine=4.;s+=dt-ds;continue;}fine=4.;}
    if(k>.003){float b0=smoothstep(.05,.75,lmp),t=0.,l=38.,far=0.;for(int j=0;j<5;j++){far+=l;vec3 q=p+S*far;float hq=q.y/TALL;if(hq<1.02&&hq>-.02)t+=max(0.,dens(q,hq,j<2?1.:0.))*l;l*=1.9;}
      float e=(exp(-t*.012)*.80+exp(-t*.0018)*.20)*mix(.38,1.,b0),x=exp(-k*dt*.022),w=T*(1.-x);sun+=w*e;amb+=w*mix(.34,1.,clamp(h*1.6,0.,1.))*mix(.62,1.,b0);T*=x;}
    if(fine>.5){fine-=1.;s+=dt;}else s+=ds;}
  // high ice clouds: combed by the wind, in patches
  float r0=(-y+sqrt(y*y+4.*a*7800.))/(2.*a);vec2 p=(d.xz*r0+uGone*.6)/1000.;p=mat2(.88,.47,-.47,.88)*p;vec2 wq=vec2(texture2D(uAirN,p*.011,0.).g,texture2D(uAirN,p*.013+.4,0.).g)-.5;
  float st=texture2D(uAirN,vec2(p.x*.0045,p.y*.017)+wq*.16,0.).g*.44+texture2D(uAirN,vec2(p.x*.0045,p.y*.034)+wq*.22,0.).b*.34+texture2D(uAirN,vec2(p.x*.0062,p.y*.05)+wq*.30,0.).a*.22,pa=smoothstep(.40,.86,texture2D(uAirN,p*.0042+.7,0.).g);
  float ci=pow(smoothstep(.30,.92,st),1.7)*pa*(1.-.7*uCover);
  gl_FragColor=vec4(sun,amb,ci,1.-T);}`;
/** takes the steps of the march out again; an edge stays an edge */
const SMOOTH = /* glsl */`varying vec2 v;uniform sampler2D t;void main(){const vec2 z=vec2(${W}.,${H}.);vec4 m=vec4(0.),q=m,o=texture2D(t,v);float s=0.;
  for(int j=-2;j<3;j++)for(int i=-2;i<3;i++){float w=(i==-2||i==2?.5:1.)*(j==-2||j==2?.5:1.);m+=texture2D(t,vec2(v.x+float(i)/z.x,clamp(v.y+float(j)/z.y,.5/z.y,1.-.5/z.y)))*w;s+=w;}
  gl_FragColor=m/s;}`;
export class Clouds {
  constructor(renderer) {
    this.r = renderer; this.can = renderer.capabilities.isWebGL2; sky.uAirN.value = fields(); if (!this.can) return;
    const rt = () => { const t = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false, generateMipmaps: false }); t.texture.wrapS = THREE.RepeatWrapping; return t; }; this.t = [rt(), rt(), rt()]; this.raw = rt(); this.gone = [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()]; this.k = -1; this.drift = new THREE.Vector2(); this.last = new THREE.Vector3(9, 9, 9); this.lc = -9; this.sun = new THREE.Vector3();
    this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uAirN: sky.uAirN, uLump: { value: lumps() }, S: { value: new THREE.Vector3(0, 1, 0) }, uGone: { value: new THREE.Vector2() }, uCover: { value: 0 }, uRise: { value: 0 }, uSeed: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: PAINT }); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); q.frustumCulled = false; this.scene.add(q); this.quad = q; this.f = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: this.raw.texture } }, vertexShader: this.m.vertexShader, fragmentShader: SMOOTH });
  }
  /** a panorama begins: the light and the wind it is painted for */
  begin(sun, cover) { const u = this.m.uniforms; u.S.value.copy(sun); u.uCover.value = cover; u.uGone.value.copy(this.drift); u.uSeed.value = (u.uSeed.value + 17.3) % 97; u.uRise.value = (sky.uTime.value * .0022) % 1; this.gone[2].copy(this.drift); this.k = 0; this.last.copy(sun); this.lc = cover; }
  /** some rows are painted, and the ones just finished are smoothed: three behind, because each looks at its neighbours */
  strip(from, n) { const r = this.r, a = r.autoClear, tm = r.toneMapping, sh = r.shadowMap.autoUpdate, old = r.getRenderTarget(), end = from + n >= H, y0 = Math.max(0, from - 3), y1 = end ? H : from + n - 3; r.autoClear = r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NoToneMapping; for (const [t, m, y, k] of [[this.raw, this.m, from, n], [this.t[2], this.f, y0, y1 - y0]]) { if (k <= 0) continue; t.scissorTest = true; t.scissor.set(0, y, W, k); this.quad.material = m; r.setRenderTarget(t); r.render(this.scene, this.cam); } r.setRenderTarget(old); r.autoClear = a; r.toneMapping = tm; r.shadowMap.autoUpdate = sh; }
  turn() { const t = this.t, g = this.gone; t.push(t.shift()); g.push(g.shift()); sky.uCloA.value = t[0].texture; sky.uCloB.value = t[1].texture; this.k = -1; }
  /** everything at once: when the game starts, or when the hour or the weather was set by hand */
  all(sun, cover) { if (!this.can) return; this.begin(sun, cover); for (let i = 0; i < 16; i++) this.strip(i * H / 16, H / 16); this.turn(); this.gone[0].copy(this.gone[1]); sky.uCloA.value = this.t[1].texture; this.slide(); }
  /** is what hangs in the sky still about right? */
  stale(sun, cover, d = .90, c = .30) { return this.last.dot(sun) < d || Math.abs(this.lc - cover) > c; }
  slide() { const o = sky.uCloO.value, g = this.gone, d = this.drift; o.set(d.x - g[0].x, d.y - g[0].y, d.x - g[1].x, d.y - g[1].y); sky.uCloK.value = Math.max(0, this.k) / H; }
  /** once per frame: a few more rows, and the finished ones move on */
  tick(dt, sun, cover, wx, wz) { // two rows every other picture; each strip means two targets to be fetched and put away again, and nobody sees whether a cloud takes three seconds or five to change
    this.drift.x -= wx * 20 * dt; this.drift.y -= wz * 20 * dt; if (!this.can) return; if (this.k < 0) this.begin(sun, cover);
    if (this.rush === 1) { this.rush = 2; this.begin(sun, cover); } this.odd = !this.odd; const n = Math.min(H - this.k, this.rush ? 16 : this.stale(sun, cover, .97, .08) ? 5 : this.odd ? 0 : 2); if (!n) return this.slide(); this.strip(this.k, n); this.k += n; if (this.k >= H) { this.turn(); this.k = 0; this.slide(); this.k = -1; this.rush = 0; } else this.slide();
  }
}
