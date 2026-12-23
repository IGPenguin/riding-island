// A carpet of real grass blades that follows the camera. The GPU reads the terrain from a small map,
// so thousands of clumps cost one draw call. Blades bend with the wind and part around the horse.
import * as THREE from 'three';
import { height } from './island.js';
import { grassAt, wind, GLSL_WIND, glow } from './world.js';
export function makeGrass(n) {
  const N = 576, W = 704, d = new Uint16Array(N * N * 2), hf = THREE.DataUtils.toHalfFloat, H = new Float32Array(N * N), at = i => ((i + .5) / N - .5) * W; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = Math.hypot(at(i), at(j)) < 356 ? height(at(i), at(j)) : -5;
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const o = j * N + i, e = 2 * W / N; d[o * 2] = hf(H[o]); d[o * 2 + 1] = hf(H[o] < .8 ? 0 : grassAt(at(i), at(j), Math.hypot(H[o + 1] - H[o - 1], H[o + N] - H[o - N]) / e)); }
  const map = new THREE.DataTexture(d, N, N, THREE.RGFormat, THREE.HalfFloatType); map.minFilter = map.magFilter = THREE.LinearFilter; map.needsUpdate = true;
  const P = [], I = [], U = []; for (let b = 0; b < 6; b++) { const a = b * 2.4, r = .03 + .05 * (b % 3), h = .75 + .35 * ((b * 7) % 5) / 5, cx = Math.cos(a) * r, cz = Math.sin(a) * r, sx = Math.cos(a + 1.3), sz = Math.sin(a + 1.3), o = P.length / 3, lean = .20 + .1 * (b % 2); [[0, .013], [.45, .011], [.8, .006], [1, 0]].forEach(([t, w], k) => { const q = lean * t * t, X = cx + Math.cos(a) * q, Z = cz + Math.sin(a) * q; for (const s of k < 3 ? [-1, 1] : [0]) { P.push(X + sx * w * s, h * t * (1 - .12 * t), Z + sz * w * s); U.push(b / 6, t); } }); I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4, o + 3, o + 5, o + 4, o + 4, o + 5, o + 6); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I); const s = new Float32Array(n * 4); for (let i = 0; i < s.length; i++) s[i] = Math.random(); g.setAttribute('seed', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
  const uClear = { value: Array.from({ length: 8 }, () => new THREE.Vector3(9999, 0, .01)) }, uMe = { value: new THREE.Vector4(0, 0, 0, 1) }, m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = q => {
    Object.assign(q.uniforms, wind, { uMap: { value: map }, uMe, uClear }); q.vertexShader = q.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 seed;uniform sampler2D uMap;uniform vec4 uMe;uniform vec3 uClear[8];varying vec3 vG;${GLSL_WIND}`)
      .replace('#include <begin_vertex>', `vec3 transformed=position;{const float B=46.;vec2 f=-normalize(vec2(viewMatrix[0][2],viewMatrix[2][2]))*15.;vec2 c=cameraPosition.xz+f;vec2 w=mod(seed.xy*B-c+B*.5,B)-B*.5+c;vec4 T=texture2D(uMap,w/704.+.5);
        float D=length(w-c)/(B*.5),k=smoothstep(.30,.62,T.g+(seed.z-.5)*.3)*(1.-smoothstep(.72,1.,D))*(.38+.42*seed.w+.25*sin(w.x*.21)*sin(w.y*.17));for(int i=0;i<8;i++)k*=smoothstep(uClear[i].z*.65,uClear[i].z+.01,length(w-uClear[i].xy));float an=seed.z*6.283,ca=cos(an),sa=sin(an);transformed.xz=mat2(ca,sa,-sa,ca)*position.xz*(.7+k*.8);transformed.y*=k;float t=uv.y*uv.y;
        float gu=gust(w);vec2 wd=normalize(uWind.xz)*length(uWind.xz);transformed.xz+=wd*gu*t*k*.42+vec2(sin(uTime*4.+w.x*3.),cos(uTime*3.4+w.y*3.))*.025*t*gu;
        vec2 to=w-uMe.xy;float push=smoothstep(1.25,.2,length(to))*t;transformed.xz+=normalize(to+.001)*push*.42;transformed.y*=1.-push*.65;
        transformed+=vec3(w.x,T.r-.02,w.y);if(k<.03)transformed=vec3(0.,-50.,0.);
        vG=mix(vec3(.045,.085,.016),mix(vec3(.24,.34,.07),vec3(.42,.42,.13),smoothstep(.55,1.,seed.w+.2*sin(w.x*.09+w.y*.07))),uv.y)*(.8+.4*seed.z);}`);
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <color_fragment>', 'diffuseColor.rgb=vG;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
  }; m.customProgramCacheKey = () => 'grassfield'; glow(m, .5); const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.userData.me = uMe.value; mesh.userData.clear = uClear.value; return mesh;
}
