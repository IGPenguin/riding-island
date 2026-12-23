// Fire you can carry and fire you can plant: flames, and three warm lights shared between whichever are closest.
import * as THREE from 'three';
import { sky } from './island.js';
/** a billboard flame; k is its strength */
export const flameMat = (seed = 0, k = { value: 1 }) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTime: sky.uTime, k, sd: { value: seed } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float uTime,k,sd;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 p=vec2(v.x-.5,v.y/max(k,.05));float t=uTime*2.2+sd;p.x+=(n(vec2(p.x*4.,p.y*4.-t*1.6))-.5)*.35*p.y;float w=.30*(1.-p.y)*smoothstep(-.02,.14,p.y);float d=1.-smoothstep(w*.25,w+.02,abs(p.x));float f=n(vec2(p.x*9.,p.y*6.-t*2.4))*.6+n(vec2(p.x*19.,p.y*13.-t*3.5))*.4;float a=smoothstep(.12,.75,d*(1.15-p.y)+f*.45-.28);vec3 c=mix(vec3(1.6,.28,.03),vec3(2.6,1.35,.32),smoothstep(.35,1.,a*(1.1-p.y)+d*.3));gl_FragColor=vec4(c,a*step(p.y,1.));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
const G = { }; export const flame = (w, h, seed) => { const m = new THREE.Mesh(G[w + '|' + h] ??= new THREE.PlaneGeometry(w, h).translate(0, h * .48, 0), flameMat(seed)); m.renderOrder = 4; return m; };
export class Lights {
  constructor(group) { this.L = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffa552', 0, 20, 1.5); group.add(l); return l; }); this.src = []; }
  /** one more light this frame: position, strength (a campfire is 1) */
  add(x, y, z, k) { this.src.push({ x, y, z, k }); }
  update(t, cam, night) {
    const s = this.src.sort((a, b) => ((a.x - cam.x) ** 2 + (a.z - cam.z) ** 2) / a.k - ((b.x - cam.x) ** 2 + (b.z - cam.z) ** 2) / b.k); this.L.forEach((l, i) => { const q = s[i]; if (!q) { l.intensity = 0; return; } l.position.set(q.x, q.y, q.z); l.intensity = q.k * (19 + 4 * Math.sin(t * 11 + i * 2) + 3 * Math.sin(t * 23 + 1 + i)) * (.22 + .95 * night); });
    const a = s[0], u = sky.uLamp.value; a ? u.set(a.x, a.y, a.z, a.k * (.15 + .85 * night) * (.9 + .1 * Math.sin(t * 13))) : u.set(0, -99, 0, 0); this.src = [];
  }
}
