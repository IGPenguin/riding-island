// Built and standing roofs that keep the rain off: the old house (cabin and porch), stables with a roof, tents and palm shelters.
// Shared between CPU splashes/dampness/audio and GPU rain streaks, veils and ground wetness.
import { updateIndoors } from './indoors.js';
import * as THREE from 'three';
import { height } from './island.js';
const { sin, cos, abs, min, max, hypot } = Math, clamp = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp;
const MAX = 8;
export const uRoofN = { value: 0 };
export const uRoofA = { value: Array.from({ length: MAX }, () => new THREE.Vector4()) };
export const uRoofB = { value: Array.from({ length: MAX }, () => new THREE.Vector4()) };
export const roofUniforms = { uRoofN, uRoofA, uRoofB };

export const GLSL_ROOF = `uniform int uRoofN;uniform vec4 uRoofA[${MAX}],uRoofB[${MAX}];
float roofOver(vec3 w){float k=0.;for(int i=0;i<${MAX};i++){if(i>=uRoofN)break;vec4 a=uRoofA[i],b=uRoofB[i];vec2 d=w.xz-a.xy;vec2 l=vec2(d.x*a.z-d.y*a.w,d.x*a.w+d.y*a.z);if(abs(l.x)>b.x||abs(l.y)>b.y)continue;float h=b.z-(b.w>=0.?abs(l.x)*b.w:abs(l.y)*(-b.w));if(w.y<h)k=max(k,smoothstep(0.,.35,h-w.y)*smoothstep(b.x,b.x-.18,abs(l.x))*smoothstep(b.y,b.y-.18,abs(l.y)));}return k;}\n`;

export const GLSL_ROOF_GROUND = `uniform int uRoofN;uniform vec4 uRoofA[${MAX}],uRoofB[${MAX}];
float roofGround(vec2 p){if(uRoofN<=0)return 0.;float k=0.;for(int i=0;i<${MAX};i++){if(i>=uRoofN)break;vec4 a=uRoofA[i],b=uRoofB[i];vec2 d=p-a.xy;vec2 l=vec2(d.x*a.z-d.y*a.w,d.x*a.w+d.y*a.z);if(abs(l.x)>b.x||abs(l.y)>b.y)continue;k=max(k,smoothstep(b.x,b.x-.26,abs(l.x))*smoothstep(b.y,b.y-.26,abs(l.y)));}return k;}\n`;

const pool = []; let scanT = 0, dampK = 1, hushK = 0;

/** collects up to MAX closest roofs around me, and updates shelter dryness + quiet rain audio */
export function updateRoofs(dt, me, sights, surv, sound) {
  if ((scanT -= dt) <= 0) {
    scanT = .30; pool.length = 0; updateIndoors(me, sights, surv);
    const put = (cx, cz, yaw, hw, hl, ridgeY, slope, offZ = 0) => {
      const c = cos(yaw), s = sin(yaw), x = cx + offZ * s, z = cz + offZ * c, d = hypot(x - me.x, z - me.z);
      if (d < 90) pool.push([d, x, z, c, s, hw, hl, ridgeY, slope]);
    };
    const H = sights?.homeG;
    if (H) {
      put(H.position.x, H.position.z, H.rotation.y, 2.95, 2.45, H.position.y + 4.04, -.58, 0);
      put(H.position.x, H.position.z, H.rotation.y, 2.95, .85, H.position.y + 2.58, 0, 3.01);
    }
    const K = surv?.shack?.roof; if (K) put(K.x, K.z, K.yaw, K.hw, K.hl, K.y, 0);
    for (const b of surv?.stable?.L || []) if (b.stage >= 2) put(b.x, b.z, b.yaw, 5.65, 2.93, b.y + 4.05, -.61, .18);
    for (const b of surv?.builds || []) {
      if (b.id === 'tent') put(b.x, b.z, b.yaw, 1.34, 1.60, b.G.position.y + 1.90, 1.42);
      else if (b.dry) put(b.x, b.z, b.yaw, ...b.dry);
      else if (b.id === 'shelter') put(b.x, b.z, b.yaw, 1.36, 1.68, b.G.position.y + 1.97, 1.45);
    }
    if (pool.length > MAX) pool.sort((a, b) => a[0] - b[0]);
    const n = uRoofN.value = min(MAX, pool.length);
    for (let i = 0; i < n; i++) {
      const q = pool[i];
      uRoofA.value[i].set(q[1], q[2], q[3], q[4]);
      uRoofB.value[i].set(q[5], q[6], q[7], q[8]);
    }
  }
  const underBuilt = underRoof(me.x, me.z, me.y + 1.2), dry = underBuilt || !!sights?.cave?.dryAt(me.x, me.z);
  if (dry && surv) surv.dry = max(surv.dry || 0, .4);
  dampK = clamp(dampK + (dry ? -dt / 50 : dt / 8), 0, 1);
  hushK = damp(hushK, underBuilt ? 1 : 0, 4, dt);
  sound?.roof_?.(hushK);
}

/** is world point (x, wy, z) under any standing/built roof? */
export function underRoof(x, z, wy) {
  const n = uRoofN.value, A = uRoofA.value, B = uRoofB.value;
  for (let i = 0; i < n; i++) {
    const a = A[i], b = B[i], dx = x - a.x, dz = z - a.y;
    const lx = dx * a.z - dz * a.w, lz = dx * a.w + dz * a.z;
    if (abs(lx) > b.x || abs(lz) > b.y) continue;
    const h = b.z - (b.w >= 0 ? abs(lx) * b.w : abs(lz) * (-b.w));
    if (wy < h) return true;
  }
  return false;
}

/** unified rain-dry check (cave + old house + stables + tents + shelters); y is metres above ground */
export function dryAt(x, z, sights, y = .1) {
  if (sights?.cave?.dryAt(x, z, y)) return true;
  return uRoofN.value > 0 && underRoof(x, z, height(x, z) + y);
}

export const roofDamp = () => dampK;
