// What she wears. The model brings a shirt, breeches and boots as plain shapes; here they become cloth and leather: a yoke and a pleat, seams with
// stitches, folds that gather where she bends and run when the wind gets under the shirt, sleeves rolled to the elbow, a neckerchief,
// a woven straw hat with a pinched crown, and hair that swings.
import * as THREE from 'three';
import { furNoise, lamp } from './hair.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, PI, hypot, exp, atan2 } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** billow: air under the shirt, time, twist of the back, lean; wet 0..1 */
export const wind = { uRide: { value: new THREE.Vector4() }, uDamp: { value: 0 } };
/** noise, seams and a bump from any height in metres, for cloth and leather alike */
export const BUMP = `
vec4 cn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture(uFur,(i+f+.5)/32.);}
float ridge(float n){n=1.-abs(2.*n-1.);return n*n;}
float seam(float d){d=abs(d);return -smoothstep(.0035,0.,d);}
float stitch(float d,float along){return .6*smoothstep(.0012,.0004,abs(abs(d)-.005))*smoothstep(-.2,.3,sin(along*1500.));}
vec3 bumped(vec3 N,float h){vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition),a=cross(Y,N),b=cross(N,X);float d=dot(X,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(max(abs(d),1e-12)*N-g);}
`;
const FRAG = 'varying vec3 vP;uniform vec4 uRide;uniform float uDamp;uniform highp sampler3D uFur;float hC;' + BUMP;
function weave(m, key, { vert = '', height, colour, rough = '' }) {
  m.onBeforeCompile = s => { lamp(s); Object.assign(s.uniforms, wind, { uFur: { value: furNoise() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;uniform vec4 uRide;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvP=position;{vec3 p=position;float ax=abs(p.x);${vert}}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat hH=0.;{vec3 p=vP;float ax=abs(p.x),st=0.;vec3 c=diffuseColor.rgb;hC=0.;${height}${colour}c*=mix(1.,.55,uDamp);diffuseColor.rgb=c;}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${rough}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,hH);'); };
  m.customProgramCacheKey = () => 'wear' + key;
}
const FOLDS = 'vec4 n1=cn(p*vec3(12.,8.,12.)+vec3(uRide.z*.7,uRide.w*.5,0.)),n2=cn(p*vec3(29.,17.,29.)+vec3(3.1,uRide.z*1.3,1.7));float fo=ridge(n1.r)*.6+ridge(n2.g)*.28+n1.b*.25;';
export function wearShirt(m) {
  m.color.set('#fff'); m.normalScale?.setScalar(1.5); m.roughness = .93;
  weave(m, 'shirt', {
    vert: `float up=smoothstep(1.02,1.13,p.y),bk=smoothstep(.03,-.05,p.z)*up*smoothstep(1.40,1.28,p.y)*smoothstep(.17,.10,ax),rp=sin(p.y*41.+uRide.y*19.+p.x*11.)*.5+sin(p.y*27.-uRide.y*12.7-p.x*17.)*.5;
      transformed+=normal*uRide.x*bk*(.020+.008*rp);float bl=smoothstep(.972,1.0,p.y)*smoothstep(1.12,1.04,p.y)*smoothstep(.20,.17,ax);transformed+=normal*bl*.014;transformed.y-=bl*.018;`,
    height: `${FOLDS}
      vec3 u=vec3(.688,-.624,0.);float sl=dot(vec2(ax-.172,p.y-1.38),u.xy);bool arm=sl>-.012&&dot(vec2(ax-.172,p.y-1.38),vec2(.624,.688))>-.085;
      float back=smoothstep(.0,-.05,p.z)*(arm?0.:1.),low=smoothstep(1.17,1.03,p.y)*(arm?0.:1.),yo=p.y-1.338-.010*cos(p.x*22.);
      hH=(fo-.4)*.0055*(arm?1.15:.75+.6*low);
      hH+=back*sin(atan(p.x,-.02-p.z)*30.+n1.g*3.)*.0022*low; // gathered into the belt
      vec2 pit=vec2(ax-.150,p.y-1.285);float r=length(pit),fa=atan(pit.y,-pit.x);hH+=sin(fa*13.+n1.b*4.+uRide.z)*.0026*smoothstep(.17,.03,r)*smoothstep(.0,.025,r)*(arm?.6:1.); // drawn towards the arm
      hH+=back*sin((p.y+n1.r*.03)*85.+uRide.y*uRide.x*8.)*.0016*(.35+uRide.x)*smoothstep(1.06,1.14,p.y)*smoothstep(1.34,1.24,p.y);
      float ys=back*smoothstep(.17,.155,ax),pl=(ax-.017)+.0*p.y,pk=back*step(p.y,1.338-.0)*smoothstep(1.12,1.24,p.y);
      hH+=ys*(seam(yo)*.0022+step(0.,yo)*.0012);hH+=pk*seam(pl)*.0024*smoothstep(.02,.0,abs(pl));float so=smoothstep(1.24,1.27,p.y)*smoothstep(.128,.142,ax);hH+=seam(sl-.004)*.0020*so;
      st=ys*stitch(yo-.007,p.x)+stitch(sl-.004,p.y)*so;hC=smoothstep(.0,.55,fo)*(1.-.45*max(ys*smoothstep(.006,0.,abs(yo)),max(pk*smoothstep(.006,0.,abs(pl)),smoothstep(.006,0.,abs(sl-.004))*so)));
      if(sl>.296||(!arm&&p.y<.998+.0025*sin(atan(p.x,p.z)*9.)))discard; /* sleeves are rolled, and the shirt hangs over the belt in one clean line */`,
    colour: `float lum=dot(c,vec3(.33)),hem=smoothstep(1.075,1.03,p.y)*(arm?0.:1.);lum=mix(lum,max(lum,.80),hem);/* the painted shade of a ponytail she no longer has */lum=mix(lum,max(lum,.88),smoothstep(1.20,1.27,p.y)*smoothstep(.045,.0,p.z)*(arm?0.:1.));c=mix(vec3(lum),c,.35*(1.-hem));c=min(c,vec3(1.))*vec3(.70,.655,.575);c*=mix(.70,1.04,hC);c*=.94+.10*n1.a+.05*sin(p.x*1500.)*sin((p.y-p.z)*1500.)*smoothstep(2.6,.8,length(vViewPosition));
      c=mix(c,vec3(.50,.42,.31)*lum,.30*smoothstep(1.10,.98,p.y)*(arm?0.:1.)+.16*smoothstep(.55,.85,n2.r));c*=1.-.35*st;`
  });
}
export function wearBreeches(m) {
  m.normalScale?.setScalar(1.5); m.roughness = .95;
  weave(m, 'breeches', {
    height: `if(p.y>.979)discard;${FOLDS}float kn=smoothstep(.13,.03,abs(p.y-.50)),hp=smoothstep(.12,.02,abs(p.y-.90)),side=atan(p.z+.03,ax-.10);
      hH=(fo-.4)*(.0025+.0040*kn+.0035*hp);hH+=sin((p.y+n1.g*.02)*190.)*.0014*kn*smoothstep(.02,-.05,p.z)+sin((p.y-ax*.5+n1.b*.03)*120.)*.0016*hp;float sd=(p.z+.012)*step(.10,ax),mk=smoothstep(-.03,-.06,p.z)*smoothstep(.80,.83,p.y);hH+=seam(sd)*.0018*step(.10,ax)+seam(p.x)*.002*mk;
      float seatE=length(vec2((ax-.085)*.9,(p.y-.80)*.62))-.115+.0*side;hH+=(seam(seatE)*.0016-smoothstep(.004,-.004,seatE)*.0010)*smoothstep(-.012,-.035,p.z);st=stitch(seatE,p.y+p.x)*smoothstep(-.012,-.035,p.z)+stitch(sd,p.y)*step(.10,ax);hC=smoothstep(.0,.6,fo);`,
    colour: `c*=mix(.74,1.05,hC)*(.92+.14*n1.a);c=mix(c,c*vec3(.62,.54,.47),smoothstep(.004,-.004,seatE)*smoothstep(-.012,-.035,p.z)*.85);c*=1.-.30*st;c=mix(c,vec3(.46,.36,.24),.22*smoothstep(.62,.45,p.y)*n2.r);`
  });
}
export function wearBoots(m) {
  m.roughness = .46; m.color.setRGB(.115, .052, .026);
  weave(m, 'boots', {
    vert: 'float ar=smoothstep(-.052,-.040,p.z)*smoothstep(.062,.018,p.z)*smoothstep(.030,.0,p.y);transformed.y+=ar*.013;transformed.xz+=normal.xz*smoothstep(.030,.012,p.y)*.0035;', // a heel, an arch and a welt
    height: 'vec3 pr=mat3(.80,.36,-.48,-.48,.86,-.15,.36,.35,.86)*p;vec4 n1=cn(pr*vec3(22.,16.,22.)),n2=cn(pr*57.+n1.rgb*2.6)*.6+cn(pr.zxy*131.+n1.gbr*3.)*.4;float an=smoothstep(.075,.02,abs(p.y-.145)),bl=step(.90,p.y);hH=(n2.r-.5)*.0008+sin((p.y+n1.r*.02)*260.)*.0022*an+ridge(n1.g)*.0016*smoothstep(.2,.4,p.y)*(1.-bl);float top=(p.y-.455);hH+=seam(top)*.0016+seam((p.z+.075)*step(.06,ax))*.0*bl;st=stitch(top,p.x+p.z)*(1.-bl)+bl*smoothstep(.0012,.0004,abs(abs(p.y-.976)-.0135))*step(0.,sin((p.x+p.z)*900.));',
    colour: 'c*=.70+.55*n1.a;c=mix(c,c*vec3(1.9,1.75,1.6)+.015,smoothstep(.56,.80,n2.g)*.34);c=mix(c,c*1.7+vec3(.05,.03,.01),st*.7);c=mix(c,vec3(.36,.27,.17),smoothstep(.13,.0,p.y+(n1.b-.5)*.10)*.34*(1.-uDamp));{float so=smoothstep(.0245,.0225,p.y),cap=length(vec2(ax-.118-.012,p.z-.150)*vec2(1.,1.))-.062;c=mix(c,vec3(.040,.027,.018)*(.7+.6*n2.b),so);c*=1.-.55*smoothstep(.0035,.0,abs(p.y-.0265));c*=1.-.45*smoothstep(.0022,.0,abs(cap))*step(.04,p.z)*(1.-so);c=mix(c,c*1.5+.03,smoothstep(.0009,.0003,abs(abs(cap)-.0042))*step(.04,p.z)*step(0.,sin(p.x*1500.))*(1.-so)*.7);}',
    rough: 'roughnessFactor=clamp(roughnessFactor+(cn(vP*31.).b-.5)*.35+.35*smoothstep(.16,.0,vP.y),.2,1.);'
  });
}
/** cloth, skin, leather or metal, by the fourth number of the colour */
export function kitMat(skirt) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .9 }); mat.onBeforeCompile = s => { lamp(s); s.uniforms.uFur = { value: furNoise() }; s.uniforms.uDamp = wind.uDamp; s.uniforms.uRide = wind.uRide; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;uniform vec4 uRide;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;' + (skirt ? '{float f=smoothstep(1.44,1.36,position.y)*step(abs(position.x),.12)*step(1.2,position.y);transformed+=normal*f*(uRide.x*.010+.010*uRide.x*sin(uRide.y*21.+position.y*60.+position.x*30.));}' : '')); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG).replace('#include <color_fragment>', `float kd=vColor.a,hH;{vec4 a=cn(vP*34.),b=cn(vP*90.);float cl=step(kd,.25),le=step(.75,kd);hH=(ridge(a.r)*.0022+ridge(b.g)*.0008)*cl+(b.r-.5)*.0007*le;diffuseColor.rgb=vColor.rgb*(cl>0.?.80+.30*smoothstep(0.,.6,ridge(a.r)*.7+ridge(b.g)*.3):.84+.26*a.b)*mix(1.,.6,uDamp*cl);diffuseColor.a=1.;}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kd<.25?.94:kd<.75?.56:kd<1.5?.48:.28;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=step(1.5,kd)*.9;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,hH);'); }; mat.customProgramCacheKey = () => 'kit' + (skirt ? 1 : 0); return mat;
}
/** flat lists of points that belong to bones; everything here is one mesh with one material */
class Kit {
  constructor(rider) { this.J = rider.J; this.N = rider.N; this.p = []; this.c = []; this.si = []; this.sw = []; this.i = []; }
  bone(k) { return this.N.indexOf(this.J[k]); }
  /** a sheet of (u, v): at(u, v) -> [x, y, z], col, weights(p) -> [[bone, w], ...] */
  sheet(nu, nv, at, col, wt, closed) { const b = this.p.length / 3, W = nu + (closed ? 0 : 1); for (let j = 0; j <= nv; j++) for (let i = 0; i < W; i++) { const p = at(i / nu, j / nv); this.p.push(...p); const c = typeof col === 'function' ? col(i / nu, j / nv, p) : col; this.c.push(...c); const w = wt(p).slice(0, 4); while (w.length < 4) w.push([0, 0]); this.si.push(...w.map(q => q[0])); this.sw.push(...w.map(q => q[1])); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * W + i, d = b + j * W + (i + 1) % W; this.i.push(a, d, a + W, d, d + W, a + W); } }
  mesh(mat, sk, bind) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 4)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setIndex(this.i); g.computeVertexNormals(); const m = new THREE.SkinnedMesh(g, mat); m.bind(sk, bind); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; }
}
/** bare forearms, grown out of the edge of her hands: the same mesh, the same picture, so there is neither a gap nor another tone */
export function arms(m, bone) {
  const g = m.geometry, A = g.attributes, I = g.index, V3 = i => new V().fromBufferAttribute(A.position, i), all = {}, same = {}, key = i => `${A.position.getX(i).toFixed(5)},${A.position.getY(i).toFixed(5)},${A.position.getZ(i).toFixed(5)}`, K = Array.from({ length: A.position.count }, (_, i) => key(i)); K.forEach((k, i) => (same[k] ??= []).push(i));
  for (let i = 0; i < I.count; i += 3) for (let q = 0; q < 3; q++) { const a = I.getX(i + q), b = I.getX(i + (q + 1) % 3); all[K[a] + '|' + K[b]] = [a, b]; }
  const P = [...A.position.array], N = [...A.normal.array], U = [...A.uv.array], SI = [], SW = [], X = [...I.array], get = ['getX', 'getY', 'getZ', 'getW']; for (let i = 0; i < K.length; i++) for (const f of get) { SI.push(A.skinIndex[f](i)); SW.push(A.skinWeight[f](i)); } const ROWS = 13;
  for (const [s, S] of [[1, 'Left'], [-1, 'Right']]) {
    const e = new V(s * .359, 1.210, -.063), h = new V(s * .524, 1.063, .031), d = h.clone().sub(e), L = d.length(); d.normalize(); const x = new V(0, 0, 1).addScaledVector(d, -d.z).normalize(), y = new V().crossVectors(d, x), fa = bone(S + 'ForeArm'), ha = bone(S + 'Hand');
    const next = {}; for (const k in all) { const [a, b] = all[k]; if (A.position.getX(a) * s > .4 && !all[K[b] + '|' + K[a]]) next[K[a]] = [a, b]; } const E = [], k0 = Object.keys(next)[0]; let k = k0; do { E.push(next[k]); k = K[next[k][1]]; } while (k !== k0 && next[k] && E.length < 40); if (k !== k0) continue;
    // two columns for each edge of the hand; row 0 lies on that edge, the last one hides in the sleeve
    const n = E.length * 2, G = [], ring = c => { const [a, b] = E[(c >> 1) % E.length], p = V3(a); return (c & 1 ? p.lerp(V3(b), .5) : p).sub(e); }, mid = new V(); for (let c = 0; c < n; c++) mid.addScaledVector(ring(c), 1 / n); const mx = mid.dot(x), my = mid.dot(y);
    for (let c = 0; c < n; c++) { const q = ring(c), qx = q.dot(x), qy = q.dot(y), tr = q.dot(d), a = atan2((qy - my) * 1.5, qx - mx), col = []; for (let r = 0; r <= ROWS; r++) { const v = r / ROWS, t = tr + (.056 - tr) * v, R = .0405 - .0160 * ss(.06, L - .02, t) + .0035 * exp(-(((t - .075) / .035) ** 2)), f = 1 - ss(0, .30, v), bx = cos(a) * R, by = sin(a) * R * (1 - .22 * ss(.08, L, t)); col.push(e.clone().addScaledVector(d, t).addScaledVector(x, bx + (qx - bx) * f).addScaledVector(y, by + (qy - by) * f)); } G.push(col); }
    const M = G.map(c => c.map(() => new V())), w = new V(), u = new V(), face = (a, b, c) => { const [A_, B_, C_] = [a, b, c].map(q => G[q[0]][q[1]]); u.copy(B_).sub(A_).cross(w.copy(C_).sub(A_)); for (const q of [a, b, c]) M[q[0]][q[1]].add(u); };
    for (let c = 0; c < n; c++) for (let r = 0; r < ROWS; r++) { const c1 = (c + 1) % n; face([c1, r], [c, r], [c, r + 1]); face([c1, r], [c, r + 1], [c1, r + 1]); }
    for (let c = 0; c < n; c++) { for (const q of M[c]) q.normalize(); if (c & 1) continue; const ids = same[K[E[c >> 1][0]]]; /* its own ones look into the sleeve that was there */ for (const i of ids) { N.splice(i * 3, 3, ...M[c][0].toArray()); U[i * 2] += A.uv.getX(i) < .5 ? -.006 : .006; } }
    E.forEach(([a, b], i) => { const o = P.length / 3; for (let q = 0; q < 3; q++) for (let r = 0; r <= ROWS; r++) { const c = (i * 2 + q) % n, p = G[c][r], t = p.clone().sub(e).dot(d), k = r ? ss(L - .055, L + .005, t) : 1, f = q / 2; P.push(...p.toArray()); N.push(...M[c][r].toArray()); U.push(A.uv.getX(a) * (1 - f) + A.uv.getX(b) * f + .006 * (A.uv.getX(a) < .5 ? -1 : 1), A.uv.getY(a) * (1 - f) + A.uv.getY(b) * f); SI.push(ha, fa, 0, 0); SW.push(k, 1 - k, 0, 0); if (!r && q !== 1) for (let z = 0; z < 4; z++) { const id = q ? b : a; SI[SI.length - 4 + z] = A.skinIndex[get[z]](id); SW[SW.length - 4 + z] = A.skinWeight[get[z]](id); } }
      const W = ROWS + 1; for (let q = 0; q < 2; q++) for (let r = 0; r < ROWS; r++) { const v = o + q * W + r; X.push(v + W, v, v + 1, v + W, v + 1, v + W + 1); } });
  }
  const F = (a, n) => new THREE.Float32BufferAttribute(a, n), H = new THREE.BufferGeometry(); H.setAttribute('position', F(P, 3)); H.setAttribute('normal', F(N, 3)); H.setAttribute('uv', F(U, 2)); H.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); H.setAttribute('skinWeight', F(SW, 4)); H.setIndex(X); m.geometry = H;
}
/** rolled sleeves over bare forearms, a neckerchief, a pouch on the belt, a buckle. The fourth number of a colour says how it shines: 0 cloth, .5 skin, 1 leather, 2 metal */
export function kit(rider, sk, bind) {
  const K = new Kit(rider), lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, shirt = [.70, .655, .575], red = lin('#7e3026'), B = k => K.bone(k);
  for (const [s, S] of [[1, 'Left'], [-1, 'Right']]) {
    const e = new V(s * .359, 1.210, -.063), h = new V(s * .524, 1.063, .031), d = h.clone().sub(e), L = d.length(); d.normalize(); const x = new V(0, 0, 1).addScaledVector(d, -d.z).normalize(), y = new V().crossVectors(d, x), fa = B(S + 'ForeArm'), ha = B(S + 'Hand'), ua = B(S + 'Arm'), pt = (a, t, r, k = 1, sag = 0) => { const q = e.clone().addScaledVector(d, t).addScaledVector(x, cos(a) * r).addScaledVector(y, sin(a) * r * k); q.y -= sag; return q.toArray(); };
    // three turns of the sleeve, each a little wider than the last, none quite straight
    for (let n = 0; n < 3; n++) K.sheet(22, 8, (u, v) => { const a = u * 6.2832, w = v * PI, t0 = .047 + n * .019 + .005 * sin(a * 2 + n * 2.1 + s), r = .0500 + .0035 * n + .0025 * sin(a * 3 + n * 1.7), b = .0085; return pt(a, t0 - cos(w * 1.55) * .015, r + sin(w * 1.15) * b + .0015 * sin(a * 7 + n * 3), 1); }, (u, v) => { const k = (.70 + .34 * sin(v * PI)) * (.95 + .07 * sin(u * 40 + n)); return [...shirt.map(q => q * k), 0]; }, p => { const t = new V(...p).sub(e).dot(d), k = ss(.0, -.03, t); return [[fa, 1 - k], [ua, k]]; }, true);
  }
  // neckerchief: folded round the neck, a corner down the back, a knot and two ends in front
  { const c = new V(0, 1.448, -.052), ne = B('Neck'), s2 = B('Spine2'), wt = p => { const k = ss(1.40, 1.47, p[1]); return [[s2, 1 - k * .7], [ne, k * .7]]; }; K.sheet(40, 9, (u, v) => { const a = u * 6.2832, bk = max(0, -sin(a)), t = v * 6.2832 * .62 - .5, wob = sin(a * 5 + v * 5) * .0022 + sin(a * 11 + 2) * .0012; return [c.x + cos(a) * (.0665 + sin(t) * .013 + wob), c.y - .012 + .022 * bk + cos(t) * .020 + .006 * sin(a * 2 + 1) - .022 * max(0, sin(a)), c.z + sin(a) * (.070 - .016 * bk + sin(t) * .013 + wob)]; }, (u, v) => { const k = .72 + .42 * sin(v * 3.1) + .10 * sin(u * 63 + v * 9); return [...red.map(q => q * k), 0]; }, wt, true);
    if (0) K.sheet(12, 9, (u, v) => { const x = (u * 2 - 1), w = .098 * (1 - v) ** .85 + .004, y = 1.452 - v * .098; return [x * w, y - abs(x) * .004, -.1325 - .026 * ss(0, .35, v) - .006 * ss(.3, 1, v) - .004 * cos(x * 7 + v * 4) * (1 - v) + abs(x) ** 2 * (.030 - .012 * v) * (1 - v * .6)]; }, (u, v) => { const k = .80 + .22 * cos((u - .5) * 16 + v * 5) + .1 * v, e = min(u, 1 - u) * (1 - v) < .035 || v > .93; return [...(e ? [.62, .50, .36] : red).map(q => q * k), 0]; }, wt);
    for (const s of [-1, 1]) K.sheet(4, 6, (u, v) => { const x = u * 2 - 1; return [s * (.006 + v * .030) + x * (.006 + .012 * sin(v * 2.6)), 1.405 - v * .070, .030 + v * .030 + .004 * cos(x * 3 + v * 6)]; }, (u, v) => [...red.map(q => q * (.75 + .4 * u)), 0], wt); K.sheet(10, 6, (u, v) => { const a = u * 6.2832, b = v * PI; return [cos(a) * sin(b) * .014, 1.410 + cos(b) * .013, .034 + sin(a) * sin(b) * .012]; }, [...red.map(q => q * .9), 0], wt, true); }
  // belt: a brass buckle, and a pouch behind the left hip
  { const hi = B('Hips'), wt = () => [[hi, 1]], lea = lin('#4a2816'), brass = [.55, .38, .14]; K.sheet(12, 10, (u, v) => { const a = u * 2 - 1, b = v * 2 - 1; return [a * .023, .9655 + b * .0185, .1275 + .004 * (1 - a * a)]; }, (u, v) => { const e = max(abs(u - .5), abs(v - .5)) > .30 || abs(u - .5) < .05 && v > .4; return e ? [...brass, 2] : [...lea, 1]; }, wt);
    K.sheet(12, 8, (u, v) => { const a = u * 6.2832, b = v, sx = .034 * (abs(cos(a)) ** .5) * Math.sign(cos(a)), sz = .017 * (abs(sin(a)) ** .6) * Math.sign(sin(a)), k = sin(min(1, b * 1.15) * PI * .5) ** .5 * (1 - .15 * b); return [.103 + sx * k * .93 + sz * .55, .985 - b * .075, -.108 + sz * k * 1.05 + sx * .55 - .022]; }, (u, v) => { const flap = v < .46, k = (flap ? 1.15 : .85) * (abs(v - .46) < .04 ? .5 : 1); return [...lea.map(q => q * k), 1]; }, wt, true); }
  return K.mesh(kitMat(true), sk, bind);
}

/** straw: plaited round and round the brim, up and down the crown; dark where the head has been, pale at the edge, and the sun comes through it a little */
export function strawMat() {
  const m = new THREE.MeshStandardMaterial({ color: '#b89c6c', roughness: .88, side: THREE.DoubleSide }); m.onBeforeCompile = s => { lamp(s); s.uniforms.uFur = { value: furNoise() }; s.uniforms.uDamp = wind.uDamp; s.uniforms.uRide = wind.uRide; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG).replace('#include <color_fragment>', `float hH;{vec3 p=vP;float r=length(p.xz/vec2(.93,1.)),a=atan(p.z,p.x),cr=step(p.y,.115)*step(r,.1005)*smoothstep(.0,.006,p.y),u=mix(r*105.,p.y*105.,cr),row=floor(u),f=fract(u),n=a*74.+row*1.57,tw=.5+.5*sin(n);float h=sin(f*3.1416)*(.55+.45*tw);hH=h*.0011;vec4 q=cn(vec3(p*21.)),q2=cn(vec3(row*3.7,a*9.,4.));vec3 c=diffuseColor.rgb*(.66+.42*h)*(.82+.34*q2.r);c=mix(c,c*vec3(1.12,1.04,.86),q.g*.5);c=mix(c,c*vec3(.50,.38,.27),smoothstep(.030,.0,abs(p.y-.036)-.004)*cr*(.55+.35*q.b));c*=mix(1.,.62,smoothstep(.122,.098,r)*(1.-cr));c=mix(c,vec3(.23,.12,.055),smoothstep(.197,.201,r)*.9);c*=mix(1.,.66,uDamp);diffuseColor.rgb=c;}`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,hH);').replace('#include <opaque_fragment>', '{float bk=max(0.,-dot(normalize(vNormal),directionalLights[0].direction)*(gl_FrontFacing?1.:-1.));outgoingLight+=diffuseColor.rgb*vec3(1.,.72,.38)*directionalLights[0].color*bk*.055;}\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'straw2'; return m;
}
export function hatShape(loft) {
  const brim = loft([[.004, .088, .103], [.0, .115, .130], [-.006, .150, .165], [-.012, .180, .196], [-.014, .203, .219], [-.0165, .206, .222], [-.019, .203, .219], [-.017, .180, .196], [-.010, .150, .165], [.001, .115, .130], [.010, .088, .103]], 48, 2), p = brim.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = hypot(x, z), a = Math.atan2(z, x), e = max(0, r - .095), up = (x / r) ** 2; p.setY(i, p.getY(i) + e ** 1.35 * (1.55 * up ** 1.4 - .62 * (z / r) ** 2) + e * (.030 * sin(a * 3 + .8) + .022 * sin(a * 5 + 2))); p.setX(i, x * (1 - .55 * e * up)); } brim.computeVertexNormals();
  const crown = loft([[.0, .090, .105], [.03, .0895, .1035], [.065, .085, .098], [.092, .078, .090], [.106, .066, .078], [.110, .046, .058], [.108, .022, .030], [.107, .001, .001]], 40, 4), c = crown.attributes.position;
  for (let i = 0; i < c.count; i++) { let x = c.getX(i), y = c.getY(i); const z = c.getZ(i), t = ss(.05, .11, y), f = ss(-.075, .085, z); y += t * (.012 * (1 - f) - .006 * f); y -= t * .026 * exp(-((x / .020) ** 2)) * (.45 + .55 * f); x *= 1 - .26 * t * exp(-(((z - .062) / .030) ** 2)) - .05 * t; c.setXYZ(i, x, y, z); } crown.computeVertexNormals(); return { brim, crown };
}
