// The snake: one body along a path the vertex shader lays out, winding or coiled. When it warns, the neck stands up in an S,
// the tail goes up beside the coil and buzzes. The rattlesnake has the rattle; the others only wish they had.
import * as THREE from 'three';
import { smooth as ss } from './island.js';
export const LONG = 1.35;
/** x, y across the body, tag = how far along: below 0 the rattle, 0 tail, 1 nose, above 1 the tongue. colour: r what it is made of, g belly, b how far round */
export function snakeGeo() {
  const P = [], C = [], T = [], I = [], C0 = 16;
  const tube = (rows, mat, prof) => { const b = T.length; rows.forEach((t, i) => { for (let k = 0; k <= C0; k++) { const a = -Math.PI / 2 + k / C0 * 6.2832, [x, y] = prof(t, a); P.push(x, y, 0); T.push(t); C.push(mat, ss(-.45, -.75, Math.sin(a)), k / C0); if (i && k < C0) { const p = b + i * (C0 + 1) + k, q = p - C0 - 1; I.push(q, p, q + 1, q + 1, p, p + 1); } } }); };
  // body, then a head like a blunt spearhead: narrow neck, wide jaw, flat crown, brows over the eyes
  const body = []; for (let i = 0; i <= 84; i++) body.push(i / 84 * .938); const head = []; for (let i = 1; i <= 26; i++) head.push(.938 + .062 * (1 - (1 - i / 26) ** 1.25));
  tube([...body, ...head], 1, (t, a) => {
    const c = Math.cos(a), s = Math.sin(a); if (t <= .938) { const r = .0052 + .0165 * ss(0, .16, t) + .0033 * ss(.12, .45, t) - .0125 * ss(.60, .938, t); return [c * r, s * r * (s < 0 ? .80 : .96)]; }
    const u = (t - .938) / .062, end = Math.sqrt(Math.max(0, 1 - ((u - .80) / .20) ** 2)), w = (.0125 + .0125 * ss(.04, .34, u) - .0115 * ss(.42, .88, u)) * (u > .80 ? end : 1), h = (.0110 + .0030 * ss(.05, .40, u) - .0060 * ss(.50, .95, u)) * (u > .80 ? end : 1), n = .74, X = Math.sign(c) * Math.abs(c) ** n * w, Y = Math.sign(s) * Math.abs(s) ** (s > 0 ? .62 : .85) * h * (s < 0 ? .78 : 1), brow = Math.exp(-(((u - .60) / .13) ** 2)) * Math.exp(-(((s - .62) / .26) ** 2));
    return [X * (1 + .14 * brow) - (Math.abs(s + .28) < .14 && u > .2 ? Math.sign(c) * .0011 : 0), Y + .0022 * brow]; });
  for (const e of [-1, 1]) { const g = new THREE.SphereGeometry(.0041, 10, 8), p = g.attributes.position, b = T.length; for (let i = 0; i < p.count; i++) { P.push(e * .0150 + p.getX(i) * .8, .0052 + p.getY(i), 0); T.push(.938 + .062 * .62 + p.getZ(i) / LONG); C.push(0, 0, .5); } for (let i = 0; i < g.index.count; i++) I.push(b + g.index.getX(i)); }
  // nine horn rings on the tail, flat like a stack of buttons on edge
  const N = 9, D = .0105, rows = []; for (let i = 0; i <= N * 6; i++) rows.push(-i / (N * 6) * N * D / LONG); rows.reverse(); tube(rows, .75, (t, a) => { const d = -t * LONG / D, k = Math.floor(d), f = d - k, r = (.0098 - .00055 * d) * (.62 + .38 * Math.sin(Math.min(1, f * 1.25) * Math.PI) ** .6) * (d >= N - .02 ? .05 : 1); return [Math.cos(a) * r * .70, Math.sin(a) * r * 1.12]; });
  for (const f of [-1, 1]) { const b = T.length; for (const [u, w, x] of [[-.004, .0017, 0], [.022, .0013, 0], [.036, .0005, .0056]]) for (const e of [-1, 1]) { P.push(e * w + f * x, -.0025, 0); T.push(1 + u); C.push(.25, 0, .5); } for (const k of [0, 2]) I.push(b + k, b + k + 1, b + k + 2, b + k + 2, b + k + 1, b + k + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('tag', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(I);
  /* normals of the straight snake; the shader turns them with the body */
  const q = g.clone(), z = q.attributes.position; for (let i = 0; i < z.count; i++) z.setZ(i, T[i] * LONG); q.computeVertexNormals(); const n = q.attributes.normal; for (let i = 0; i < T.length; i++) { const x = P[i * 3], y = P[i * 3 + 1]; if (n.getX(i) * x + n.getY(i) * y < 0 && C[i * 3] !== 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } g.setAttribute('normal', n); return g;
}
/** where the middle of the body is. D: phase, coil 0..1, warning 0..1 and strike 1..2, kind */
export const SNAKE_H = `varying vec4 vSn;varying float vMa;
vec3 snk(float u,vec4 D,float T){float co=D.y,li=min(D.z,1.),hit=max(0.,D.z-1.),w=max(u,0.);
  vec3 a=vec3(sin(u*13.+D.x*6.283)*.085*(1.-.5*w)*sin(min(1.,w*5.)*1.57),.006*smoothstep(.9,1.,u),(u-.5)*${LONG});
  float r0=.172,k=.00923,th=(r0-sqrt(max(1e-5,r0*r0-2.*k*${LONG}*w)))/k,r=r0-k*th;vec3 b=vec3(cos(th)*r,.012*sin(th*.5+1.)*w+.030*smoothstep(.55,1.,w),sin(th)*r);
  float v=(w-.70)/.30;if(v>0.){float s=smoothstep(0.,.38,v)*li;vec3 q=vec3(sin(v*6.283)*.028*(1.-v)*(1.-hit),.035+.19*smoothstep(0.,.8,v)+.006*sin(T*2.1)*v,-.02-.085*sin(v*3.1416)*(1.-.8*hit)+.04*pow(max(0.,(v-.6)/.4),1.5)+.40*hit*v);q.y-=.05*hit*v;b=mix(b,q,s);}
  float up=(1.-smoothstep(0.,.17,w))*co*li*(D.w<.5?1.:.32);b.y+=up*.115+max(0.,-u)*${LONG}*up;b.z+=min(u,0.)*${LONG}*(1.-up);b.x-=up*.030;
  float bz=up*smoothstep(.10,-.05,u);b.x+=sin(T*211.+D.x*40.)*.0085*bz;b.z+=sin(T*173.+D.x*11.)*.0045*bz;
  return mix(a,b,co);}
`;
export const SNAKE = `float t=tag,K=dat.w,fat=K<.5?1.26:K<1.5?.90:.80;vec2 q=position.xy*fat;float he=smoothstep(.935,.955,t);if(K>.5)q.x*=1.-.20*he;q*=1.+.10*(1.-fat)*he*4.;q*=1.+.022*sin(uTime*1.7+dat.x*9.)*smoothstep(.15,.35,t)*(1.-smoothstep(.65,.85,t))*(1.+dat.z);
  if(t<0.&&K>.5){t=0.;q*=0.;}if(t>1.){float lick=pow(max(0.,sin(uTime*13.+dat.x*20.)),.6)*step(.55-.5*min(dat.z,1.),sin(uTime*1.7+dat.x*37.));t=1.+(t-1.)*lick-.004;}
  vec3 c=snk(t,dat,uTime),T=normalize(snk(t+.006,dat,uTime)-snk(t-.006,dat,uTime)),S=normalize(cross(vec3(0.,1.,0.),T)+vec3(.12,0.,0.)*step(.9,abs(T.y))),U=cross(T,S);
  transformed=c+S*q.x+U*q.y+vec3(0.,.0185*fat*(t<.938?1.:.8)*smoothstep(-.03,.10,t)+.005,0.);/*N*/vNormal=normalize(normalMatrix*mat3(instanceMatrix)*(S*normal.x+U*normal.y+T*normal.z));vSn=vec4(t,color.b,K,color.g);vMa=color.r;/*N*/`;
export const SNAKE_F = `{float t=vSn.x,K=vSn.z,s=abs(vSn.y-.5)*2.;vec3 a,b,d,p;
  if(K<.5){a=vec3(.40,.285,.165);b=vec3(.115,.068,.040);d=vec3(.70,.57,.38);p=vec3(.66,.55,.38);}else if(K<1.5){a=vec3(.135,.235,.045);b=vec3(.060,.125,.026);d=vec3(.44,.50,.16);p=vec3(.52,.56,.26);}else{a=vec3(.46,.060,.026);b=vec3(.020,.017,.018);d=vec3(.74,.60,.34);p=d;}
  vec3 c;float hd=smoothstep(.940,.950,t);
  if(K<1.5){float q=abs(fract(t*(K<.5?17.:29.))-.5)*2.,e=q+s*(K<.5?1.55:1.1)+.10*sin(t*410.+s*31.);float m=1.-smoothstep(.66,.76,e),rim=smoothstep(.64,.74,e)*(1.-smoothstep(.84,.96,e));c=mix(a,mix(b*1.9,b,smoothstep(.25,.62,e)),m*(K<.5?1.:.75));c=mix(c,d,rim*(K<.5?.85:.30));float q2=abs(fract(t*17.+.5)-.5)*2.;if(K<.5)c=mix(c,b*1.5,(1.-smoothstep(.30,.50,q2+abs(s-.66)*4.))*.7);}
  else{float q=fract(t*11.);c=q<.42?a:q<.53?d:q<.89?b:d;}
  if(K<1.5){c=mix(c,a*.92,hd*.85);float ln=(s-.42)*2.+(t-.975)*4.;c=mix(c,b,hd*(1.-smoothstep(.07,.13,abs(ln)))*.9);c=mix(c,d,hd*smoothstep(.11,.15,abs(ln))*(1.-smoothstep(.17,.24,abs(ln)))*.6);}else c=mix(c,b,smoothstep(.970,.975,t));
  if(K<.5&&t<.075)c=mix(vec3(.055,.048,.042),vec3(.60,.54,.43),smoothstep(-.25,.25,sin(t*420.)));
  /* scales, in staggered rows, each with its keel; the broad plates underneath */
  vec2 g=vec2(vSn.y*24.,t*118.*(1.+hd));g.y+=.5*mod(floor(g.x),2.);vec2 f=fract(g)-.5;float far=smoothstep(.35,1.1,max(fwidth(g.x),fwidth(g.y))),sc=1.-smoothstep(.26,.54,length(f*vec2(1.,.82)));sc=mix(sc,.62,far);float ke=(1.-smoothstep(.03,.14,abs(f.x)))*(1.-far);
  c*=.56+.60*sc+.16*ke;c*=.86+.28*fract(sin(dot(floor(g),vec2(12.9,78.2)))*43758.5)*(1.-far)+.14*far;
  float be=vSn.w*(K<1.5?.9:.15);c=mix(c,p*(.72+.28*smoothstep(.0,.22,abs(fract(t*150.)-.5))),be);
  if(vMa<.12)c=vec3(.012,.010,.008);else if(vMa<.5)c=vec3(.035,.006,.010);else if(vMa<.9)c=mix(vec3(.30,.215,.115),vec3(.56,.44,.26),smoothstep(-.4,.7,sin(t*${(LONG / .0105 * 6.2832).toFixed(1)})));
  diffuseColor.rgb=c;}`;
