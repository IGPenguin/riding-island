// A bolt of lightning that is really there: it hangs from the cloud, wanders down, forks, and touches the sea or a hill. The same few hundred points are written anew for every strike.
import * as THREE from 'three';
import { sky } from './island.js';
import { PREMUL } from './fxparts.js';
const R = Math.random, r_ = () => Math.random() - .5, MAIN = 48, KIDS = 9, KID = 14, N = MAIN + KIDS * KID;
export class Bolt {
  constructor() {
    const g = this.g = new THREE.BufferGeometry(), I = [], E = new Float32Array(N * 8); this.a = new Float32Array(N * 12); this.b = new Float32Array(N * 12); this.k = new Float32Array(N * 8); for (let i = 0; i < N; i++) { const o = i * 4; I.push(o, o + 1, o + 2, o, o + 2, o + 3); E.set([-1, 0, 1, 0, 1, 1, -1, 1], i * 8); }
    g.setIndex(I); g.setAttribute('position', new THREE.BufferAttribute(this.a, 3)); g.setAttribute('to', new THREE.BufferAttribute(this.b, 3)); g.setAttribute('kind', new THREE.BufferAttribute(this.k, 2)); g.setAttribute('edge', new THREE.Float32BufferAttribute(E, 2)); this.u = { ...sky, uB: { value: new THREE.Vector4(0, 0, 0, 1) } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMUL, side: THREE.DoubleSide, uniforms: this.u, vertexShader: `attribute vec3 to;attribute vec2 kind,edge;uniform vec4 uB,uPx;uniform float uFogD;varying float vX,vL;void main(){vec4 a=projectionMatrix*viewMatrix*vec4(position,1.),b=projectionMatrix*viewMatrix*vec4(to,1.);if(a.w<1.||b.w<1.){gl_Position=vec4(2.,2.,2.,1.);return;}
      vec2 asp=vec2(uPx.y/uPx.x,1.),d=(b.xy/b.w-a.xy/a.w)*asp;float l=length(d);d=l>1e-5?d/l:vec2(0.,1.);vec4 p=edge.y<.5?a:b;float w=max(uB.w*mix(3.2,1.5,step(.5,kind.y))*projectionMatrix[1][1]/p.w,uPx.y*mix(9.,5.,step(.5,kind.y)));p.xy+=(vec2(-d.y,d.x)*edge.x+d*(edge.y*2.-1.)*.12)*w/asp*p.w;
      vX=edge.x;vL=(kind.y<.5?uB.x:uB.y)*smoothstep(kind.x-.02,kind.x,uB.z)*exp(-p.w*uFogD*.55);gl_Position=p;}`, fragmentShader: 'varying float vX,vL;void main(){float x=abs(vX),g=smoothstep(.17,.05,x)*9.+.30*pow(max(0.,1.-x),2.5);gl_FragColor=vec4(vec3(.74,.80,1.25)*g*vL,0.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.visible = false; this.t = 9; this.hits = [0, .13, .22, .34]; this.pt = new Float32Array((MAIN + 1) * 3); this.q = new Float32Array((KID + 1) * 3);
  }
  /** a jagged way from A to B: the ends stay, everything between is pushed aside, first far and then ever less */
  path(P, n, ax, ay, az, bx, by, bz, wild) {
    for (let i = 0; i <= n; i++) { const t = i / n; P[i * 3] = ax + (bx - ax) * t; P[i * 3 + 1] = ay + (by - ay) * t; P[i * 3 + 2] = az + (bz - az) * t; } const L = Math.hypot(bx - ax, by - ay, bz - az) * wild;
    for (let s = n / 2, k = L * .16; s >= 1; s /= 2, k *= .56) { const h = Math.max(1, Math.round(s)); for (let i = h; i < n; i += h * 2) { const x = r_() * 2 * k, z = r_() * 2 * k, y = r_() * k * .7; for (let j = Math.max(1, i - h + 1); j < Math.min(n, i + h); j++) { const w = 1 - Math.abs(j - i) / h; P[j * 3] += x * w; P[j * 3 + 1] += y * w; P[j * 3 + 2] += z * w; } } }
  }
  lay(P, n, at, t0, t1, kid) { for (let i = 0; i < n; i++) { const o = (at + i) * 12, q = (at + i) * 8, s = i * 3, t = t0 + (t1 - t0) * i / n; for (let c = 0; c < 4; c++) { for (let e = 0; e < 3; e++) { this.a[o + c * 3 + e] = P[s + e]; this.b[o + c * 3 + e] = P[s + 3 + e]; } this.k[q + c * 2] = t; this.k[q + c * 2 + 1] = kid; } } }
  /** from the cloud at A to the ground at B; size: how thick (1 is the real thing, less for the sparks in a volcano's smoke) */
  fire(ax, ay, az, bx, by, bz, size = 1) {
    const L = Math.hypot(bx - ax, by - ay, bz - az); this.path(this.pt, MAIN, ax, ay, az, bx, by, bz, 1); this.lay(this.pt, MAIN, 0, 0, 1, 0);
    for (let k = 0; k < KIDS; k++) { const i = 4 + (R() * (MAIN - 14) | 0), P = this.pt, l = L * (.10 + R() * .24) * (1 - i / MAIN * .5), x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], dx = (P[i * 3 + 9] - x), dy = (P[i * 3 + 10] - y), dz = (P[i * 3 + 11] - z), m = Math.hypot(dx, dy, dz) || 1, a = R() * 6.283, w = .55 + R() * .6; this.path(this.q, KID, x, y, z, x + (dx / m + Math.cos(a) * w) * l * .8, y + dy / m * l * (.6 + R() * .4), z + (dz / m + Math.sin(a) * w) * l * .8, 1.25); this.lay(this.q, KID, MAIN + k * KID, i / MAIN, Math.min(1, i / MAIN + .3), 1); }
    for (const k of ['position', 'to', 'kind']) this.g.attributes[k].needsUpdate = true; this.t = 0; this.u.uB.value.w = size; this.hits[1] = .10 + R() * .06; this.hits[2] = R() < .7 ? this.hits[1] + .07 + R() * .10 : 9; this.hits[3] = R() < .4 ? this.hits[1] + .22 + R() * .12 : 9; this.mesh.visible = true;
  }
  /** how bright it is now, 0..1 */
  step(dt) { if (this.t > 1) return this.mesh.visible = false, 0; this.t += dt; const t = this.t, B = this.u.uB.value; let b = 0; for (const h of this.hits) if (t > h) b = Math.max(b, Math.exp(-(t - h) * 17)); B.x = b; B.y = Math.exp(-t * 9) * .55; B.z = t / .045; this.mesh.visible = b > .004; return b; }
}
