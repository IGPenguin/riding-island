// Fire you can carry and fire you can plant: flames, and three warm lights shared between whichever are closest.
import * as THREE from 'three';
import { sky } from './island.js';
/** a billboard flame; k is its strength */
export const flameMat = (seed = 0, k = { value: 1 }) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTime: sky.uTime, k, sd: { value: seed } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float uTime,k,sd;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float y=v.y/max(k,.05);if(y>1.)discard;float t=uTime*1.75+sd*3.1,x=v.x-.5;x+=((n(vec2(sd,y*2.1-t*1.35))-.5)*.34+(n(vec2(x*5.+sd,y*5.2-t*2.5))-.5)*.20)*y;
      float w=.33*pow(1.-y,.70)*smoothstep(-.05,.17,y),d=1.-abs(x)/max(w,.001),f=n(vec2(x*7.+sd,y*3.1-t*2.3))*.62+n(vec2(x*15.,y*7.4-t*4.1))*.38,q=d+(f-.56)*(1.0+2.3*y)-y*.30;float a=smoothstep(.02,.42,q)*smoothstep(1.,.80,y);
      vec3 c=mix(vec3(1.25,.16,.012),vec3(2.5,.92,.12),smoothstep(.05,.62,q));c=mix(c,vec3(3.1,2.15,.82),smoothstep(.45,1.15,q*(1.18-y*.9)));c+=vec3(.05,.10,.35)*smoothstep(.10,.0,y)*.6;gl_FragColor=vec4(c,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
const G = { }; export const flame = (w, h, seed) => { const m = new THREE.Mesh(G[w + '|' + h] ??= new THREE.PlaneGeometry(w, h).translate(0, h * .48, 0), flameMat(seed)); m.renderOrder = 4; return m; };
/** a bed of coals: it brightens and dims as the air moves over it, and goes on glowing a while after the flames */
export const embers = r => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 30).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: sky.uTime, k: { value: 0 }, R: { value: r } }, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform float uTime,k,R;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float d=length(p)/R,c=n(p*26.)*.6+n(p*61.)*.4,b=n(p*5.+vec2(uTime*.5,-uTime*.35)),g=smoothstep(.36,.70,c+b*.28-.10-d*.22)*smoothstep(1.,.55,d);gl_FragColor=vec4(mix(vec3(1.3,.12,.01),vec3(3.,1.1,.16),g*b*1.5),g*k);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.renderOrder = 3; return m; };
export class Lights {
  constructor(group) { this.L = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffa552', 0, 20, 1.5); group.add(l); return l; }); this.src = []; }
  /** one more light this frame: position, strength (a campfire is 1) */
  add(x, y, z, k) { this.src.push({ x, y, z, k }); }
  update(t, cam, night) {
    const s = this.src.sort((a, b) => ((a.x - cam.x) ** 2 + (a.z - cam.z) ** 2) / a.k - ((b.x - cam.x) ** 2 + (b.z - cam.z) ** 2) / b.k); this.L.forEach((l, i) => { const q = s[i]; if (!q) { l.intensity = 0; return; } l.position.set(q.x, q.y, q.z); l.intensity = q.k * (19 + 4 * Math.sin(t * 11 + i * 2) + 3 * Math.sin(t * 23 + 1 + i)) * (.22 + .95 * night); });
    const a = s[0], u = sky.uLamp.value; a ? u.set(a.x, a.y, a.z, a.k * (.15 + .85 * night) * (.9 + .1 * Math.sin(t * 13))) : u.set(0, -99, 0, 0); this.src = [];
  }
}
