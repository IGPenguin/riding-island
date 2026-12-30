// Shade under a roof. Whatever stands in a building, or walks into it, gets only the light that comes in through the door:
// one list of dark rooms that every lit surface reads, like the light in the cave (cave.js). Lamps and fires are left alone.
import * as THREE from 'three';
const { sin, cos, min, max, abs, hypot } = Math, C = THREE.ShaderChunk, N = 6, W = 5, FAR = 78;
/** plain numbers: they are handed on to every material, not copied (air.js) */
const uRoom = { value: new Float32Array(N * W * 4) }, uRoomK = { value: new Float32Array([9999, 0, 0, 0]) };
for (const k of ['lambert', 'standard', 'physical']) Object.assign(THREE.ShaderLib[k].uniforms, { uRoom, uRoomK });
C.lights_pars_begin += `
#if defined(STANDARD)||defined(LAMBERT)
uniform vec4 uRoom[${N * W}],uRoomK;
/* 1: under the open sky. w: the place, n: the way it faces (a wall is dark on its inner side only) */
float roomLit(vec3 w,vec3 n){vec2 c=w.xz-uRoomK.xy;if(uRoomK.w<.5||dot(c,c)>uRoomK.z)return 1.;float k=1.;
for(int i=0;i<${N};i++){if(float(i)>=uRoomK.w)break;vec4 A=uRoom[i*${W}];vec2 d=w.xz-A.xy;if(dot(d,d)>46.)continue;
vec4 B=uRoom[i*${W}+1],O=uRoom[i*${W}+2],D=uRoom[i*${W}+3],E=uRoom[i*${W}+4];vec3 q=w+n*E.w;d=q.xz-A.xy;vec2 l=vec2(d.x*A.z-d.y*A.w,d.x*A.w+d.y*A.z);
float h=D.x-(D.y>=0.?abs(l.x)*D.y:abs(l.y-D.z)*-D.y),e=min(min(B.x-abs(l.x),l.y-B.y),min(h-q.y,q.y-D.w));if(e<=0.||l.y>B.z)continue;
vec3 o=vec3(max(abs(l.x-O.x)-O.y,0.),max(max(O.z-q.y,q.y-O.w),0.),B.z-l.y);if(E.y>.5&&E.y<1.5||E.y>2.5)o.z=min(o.z,B.x-abs(l.x));if(E.y>1.5)o.z=min(o.z,l.y-B.y);
float r2=dot(o,o),r=sqrt(r2),v=E.x/(E.x+r2)*(.45+.55*(o.z+.25)/(r+.25));vec2 m=vec2(n.x*A.z-n.z*A.w,n.x*A.w+n.z*A.z);v*=1.-(.28-.28*m.y)*smoothstep(0.,.5,r)*step(E.y,.5);
k=min(k,mix(1.,B.w+(E.z-B.w)*v,smoothstep(0.,.03,e)));}return k;}
#endif
`;
C.lights_fragment_begin = `
#if defined(STANDARD)||defined(LAMBERT)
float roomK=roomLit(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,normalize((vec4(normal,0.)*viewMatrix).xyz));
#endif
` + C.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', `$&
#if defined(STANDARD)||defined(LAMBERT)
if(roomK<1.)directLight.color*=mix(1.,roomK*roomK,smoothstep(20.,27.,length(vViewPosition)));
#endif`);
C.lights_fragment_end += `
#if defined(STANDARD)||defined(LAMBERT)
if(roomK<1.){reflectedLight.indirectDiffuse*=roomK*mix(vec3(.90,.98,1.10),vec3(1.),roomK);reflectedLight.indirectSpecular*=roomK*roomK;}
#endif
`;
// ---- which rooms there are -----------------------------------------------------------
/* w: half the width, z0, z1: back and front, base: what comes through the cracks. door: middle, half width, foot, head. reach: how far its light goes in, open: 1 the sides too, 2 the back too, 3 both.
   top: the ridge, slope: how fast the roof falls from there, to the sides (+) or from the line z = ridge to front and back (-). lit: how light it is at the door itself. skin: how thick the walls are at most */
const ROOMS = {
  doghouse: [{ w: .565, z0: -.645, z1: .645, base: .17, door: [0, .24, 0, .64], reach: .62, top: 1.215, slope: .82, skin: .05 }],
  goatshed: [{ w: 1.755, z0: -1.155, z1: 1.155, base: .27, door: [0, 1.70, .30, .98], reach: 1.25, top: 1.68, slope: -.557, skin: .05 }],
  coop: [{ w: .785, z0: -.565, z1: .565, base: .20, door: [-.27, .165, .55, 1.04], reach: .50, top: 1.60, slope: -.60, skin: .05, foot: .50 }, { w: .52, z0: -.18, z1: .18, base: .40, door: [0, .5, .60, .85], reach: .30, top: .94, slope: 0, skin: .04, foot: .52, x: .97, turn: Math.PI / 2 }],
  tent: [{ w: 1.30, z0: -1.56, z1: 1.60, base: .46, door: [0, .55, 0, 1.25], reach: 1.05, top: 1.90, slope: 1.46, skin: .12 }],
  shelter: [{ w: 1.32, z0: -1.60, z1: 1.60, base: .30, door: [0, .75, 0, 1.4], reach: 1.05, open: 2, top: 1.98, slope: 1.49, skin: .06 }],
  home: [{ w: 2.6, z0: -2.1, z1: 2.1, base: .62, door: [-.05, .55, 0, 2.2], reach: 1.8, lit: .95, top: 4.02, slope: -.58, skin: .06 }, { w: 2.75, z0: 2.1, z1: 3.95, base: .80, door: [0, 2.75, 0, 2.3], reach: 2.9, open: 1, top: 2.75, slope: 0, skin: .06 }],
  shack: [{ w: 1.76, z0: -1.36, z1: 1.36, base: .33, door: [0, 1.75, 0, 2.5], reach: 1.7, top: 2.60, slope: -.185, ridge: 1.36, skin: .06 }],
  /* the roof alone, and later with walls: the stalls, and the place in front of the doors */
  posts: [{ w: 5.6, z0: -2.72, z1: 2.98, base: .38, door: [0, 5.6, 0, 3], reach: 2.9, open: 3, top: 4.05, slope: -.61, ridge: .3, skin: .06 }],
  stable: [{ w: 5.34, z0: -2.19, z1: 1.485, base: .36, door: [0, 5.2, 1.15, 3.3], reach: 2.1, lit: .90, top: 4.05, slope: -.61, ridge: .3, skin: .06 }, { w: 5.6, z0: 1.485, z1: 2.98, base: .45, door: [0, 5.6, 0, 2.6], reach: 3.0, open: 1, top: 4.05, slope: -.61, ridge: .3, skin: .06 }],
};
const L = [], pool = []; let left = 0;
const slot = () => pool[left] ??= { r: null, x: 0, y: 0, z: 0, yaw: 0, d: 0, k: 1 };
function add(kind, x, y, z, yaw, me, gate = 1) { for (const r of ROOMS[kind]) { const q = slot(), c = cos(yaw), s = sin(yaw); q.r = r; q.x = x + (r.x || 0) * c; q.z = z - (r.x || 0) * s; q.y = y; q.yaw = yaw + (r.turn || 0); q.d = hypot(q.x - me.x, q.z - me.z); q.gate = r.turn ? 1 : gate; if (q.d < FAR) { L.push(q); left++; } } }
/** a few times a second: the nearest rooms, and one circle round them all, so that everything outside it asks only once */
export function updateIndoors(me, sights, surv) {
  L.length = left = 0; const H = sights?.homeG, K = surv?.shack; if (H) add('home', H.position.x, H.position.y, H.position.z, H.rotation.y, me); if (K?.roof) add('shack', K.x, K.y, K.z, K.yaw, me);
  for (const b of surv?.stable?.L || []) if (b.stage >= 2) add(b.stage > 2 ? 'stable' : 'posts', b.x, b.y, b.z, b.yaw, me);
  for (const b of surv?.builds || []) if (ROOMS[b.id] && b.G) add(b.id, b.x, b.G.position.y, b.z, b.yaw, me, b.id === 'coop' ? b.hk ?? 1 : 1);
  if (L.length > N) L.sort((a, b) => a.d - b.d); const n = min(N, L.length), u = uRoom.value, G = uRoomK.value; let cx = 0, cz = 0, R = 0; for (let i = 0; i < n; i++) { cx += L[i].x / n; cz += L[i].z / n; }
  for (let i = 0; i < n; i++) {
    const q = L[i], r = q.r, o = i * W * 4, k = min(1, (FAR - q.d) / 14), up = v => 1 + (v - 1) * k; R = max(R, hypot(q.x - cx, q.z - cz) + 6.8);
    u[o] = q.x; u[o + 1] = q.z; u[o + 2] = cos(q.yaw); u[o + 3] = sin(q.yaw); u[o + 4] = r.w; u[o + 5] = r.z0; u[o + 6] = r.z1; u[o + 7] = up(r.base);
    u[o + 8] = r.door[0]; u[o + 9] = r.door[1]; u[o + 10] = q.y + r.door[2] - (r.door[2] ? 0 : 1); u[o + 11] = q.y + r.door[3]; u[o + 12] = q.y + r.top; u[o + 13] = r.slope; u[o + 14] = r.ridge || 0; u[o + 15] = q.y + (r.foot ?? -.7);
    u[o + 16] = (r.reach * q.gate) ** 2 + 1e-4; u[o + 17] = r.open || 0; u[o + 18] = up(r.lit ?? 1); u[o + 19] = r.skin;
  }
  G[0] = n ? cx : 9999; G[1] = cz; G[2] = R * R; G[3] = n;
}
/** for tests: how light it is there, as the shaders work it out (facing up) */
export function lightAt(x, y, z) {
  const u = uRoom.value, G = uRoomK.value; let k = 1; for (let i = 0; i < G[3]; i++) { const o = i * W * 4, a = j => u[o + j], Y = y + a(19), dx = x - a(0), dz = z - a(1), lx = dx * a(2) - dz * a(3), lz = dx * a(3) + dz * a(2), h = a(12) - (a(13) >= 0 ? abs(lx) * a(13) : abs(lz - a(14)) * -a(13)), e = min(a(4) - abs(lx), lz - a(5), h - Y, Y - a(15)); if (e <= 0 || lz > a(6)) continue;
    const ox = max(abs(lx - a(8)) - a(9), 0), oy = max(a(10) - Y, Y - a(11), 0), m = a(17); let oz = a(6) - lz; if (m === 1 || m === 3) oz = min(oz, a(4) - abs(lx)); if (m > 1) oz = min(oz, lz - a(5)); const r2 = ox * ox + oy * oy + oz * oz, r = Math.sqrt(r2); let v = a(16) / (a(16) + r2) * (.45 + .55 * (oz + .25) / (r + .25)); if (m < .5) v *= 1 - .28 * min(1, max(0, r / .5)) ** 2 * (3 - 2 * min(1, r / .5)); k = min(k, a(7) + (a(18) - a(7)) * v); } return k;
}
