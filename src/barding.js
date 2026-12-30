// Armour for a horse: a plate for the face, one for the chest, one for the croup. Cut out of the horse's own coat like the tack, so it moves with the skin.
import * as THREE from 'three';
import { furNoise, lamp } from './hair.js';
import { BUMP } from './dress.js';
import { BELLY } from './tack.js';
import { layers, cloth, BREATHE, COVER } from './layers.js';
const { abs, max, min } = Math;

export const BARDING = {
  1: { id: 'hbard_leather', name: 'Boiled hide armour', def: .14, charge: 1.20, deflect: .55, swim: 1, tags: ['Protects us both', 'Harder charge', 'Turns arrows'] },
  2: { id: 'hbard_coral', name: 'Reef shell armour', def: .12, charge: 1.15, deflect: .50, swim: 1.18, tags: ['Protects us both', 'Faster in water', 'Turns arrows'] },
  3: { id: 'hbard_iron', name: 'Corsair iron armour', def: .24, charge: 1.35, deflect: .80, swim: .95, tags: ['Protects us both best', 'Hardest charge', 'Heavy in water'] },
};

let SHELL = null;
/** which part a spot of the coat may belong to: 0 face, 1 chest, 2 croup. The shader cuts the exact edge */
const part = (x, y, z) => { if (z > .95 && y > 1.55) { const a = z - 1.08, b = y - 2.12, t = a * .62 - b * .78; return t > -.12 && t < .56 ? 0 : -1; } if (z > .20 && y > .92 && y < 1.84 && z < 1.05) return 1; return z < -.22 && y > .98 ? 2 : -1; };
/** 3: the strap along the ribs that ties chest and croup together, over a blanket and under the saddle */
const rib = (x, y, z) => z > -.30 && z < .27 && abs(x) > .1 && abs(y - 1.376 + (z - .22) * .075) < .055;
function shell(G, bones) {
  if (SHELL) return SHELL; const B = cloth(G, bones), P = G.attributes.position, N = G.attributes.normal, A = G.attributes.skinIndex, W = G.attributes.skinWeight, ix = G.index.array, get = ['getX', 'getY', 'getZ', 'getW'], map = new Map(), pos = [], nor = [], bp = [], si = [], sw = [], idx = [];
  const vid = (i, k) => { const key = i * 4 + k; let v = map.get(key); if (v === undefined) { map.set(key, v = pos.length / 3); const o = [.0085, .017, .018, .026][k], c = [P.getX(i), P.getY(i), P.getZ(i)], p = k === 3 ? B.p.subarray(i * 3, i * 3 + 3) : c, n = k === 3 ? B.n.subarray(i * 3, i * 3 + 3) : [N.getX(i), N.getY(i), N.getZ(i)]; pos.push(p[0] + n[0] * o, p[1] + n[1] * o, p[2] + n[2] * o); nor.push(...n); bp.push(...c, k); if (k === 3) { si.push(...B.si.subarray(i * 4, i * 4 + 4)); sw.push(...B.sw.subarray(i * 4, i * 4 + 4)); } else for (const g of get) { si.push(A[g](i)); sw.push(W[g](i)); } } return v; };
  for (let t = 0; t < ix.length; t += 3) { const k = [0, 1, 2].map(q => part(P.getX(ix[t + q]), P.getY(ix[t + q]), P.getZ(ix[t + q]))), m = max(...k); if (min(...k) < 0 || k.some(q => q !== m)) continue; idx.push(vid(ix[t], m), vid(ix[t + 1], m), vid(ix[t + 2], m)); }
  for (let t = 0; t < ix.length; t += 3) if ([0, 1, 2].every(q => rib(P.getX(ix[t + q]), P.getY(ix[t + q]), P.getZ(ix[t + q])))) idx.push(vid(ix[t], 3), vid(ix[t + 1], 3), vid(ix[t + 2], 3));
  const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(pos, 3)); g.setAttribute('normal', F(nor, 3)); g.setAttribute('bp', F(bp, 4)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', F(sw, 4)); g.setIndex(idx); return SHELL = g;
}
const DRAW = `
varying vec4 vB;uniform float uTier;uniform vec4 uWet;uniform highp sampler3D uFur;float ro,me;${BUMP}${COVER}
float thin(float w){return smoothstep(1.4,.45,w);}
float rnd(vec2 p){return fract(sin(dot(p,vec2(41.3,17.7)))*4375.5);}
/* rows of pieces that lie over the next row down. q: metres across and down. returns: across and down inside one piece (0..1), its number, how near its edge */
vec4 rows(vec2 q,vec2 size,float round_){vec2 g=q/size;float r=floor(g.y);vec4 o=vec4(0.);
  for(int i=1;i>=0;i--){float rr=r-float(i),x=g.x+.5*mod(rr,2.),c=fract(x),dn=g.y-rr,e=1.02+round_*(sqrt(max(0.,1.-pow(abs(c*2.-1.),2.6)))-1.)*.62+.42;if(dn<e){o=vec4(c,dn/1.44,rnd(vec2(floor(x),rr)),min((e-dn)*size.y,(.5-abs(c-.5))*size.x+(i==1?.004:0.)));if(i==1||true)return o;}}
  return vec4(fract(g.x+.5*mod(r,2.)),fract(g.y)/1.44,rnd(vec2(floor(g.x+.5*mod(r,2.)),r)),.004);}`;
const PAINT = `float hH=0.;{vec3 b=vB.xyz,c=vec3(.1);if(vB.w>1.5&&under(b))discard;float k=vB.w,ax=abs(b.x),sd=1.,strap=1.,bk=1.;vec2 q=vec2(0.);ro=.6;me=0.;
  if(k<.5){vec2 r=vec2(b.z-1.08,b.y-2.12);float t=r.x*.62-r.y*.78,v=r.x*.78+r.y*.62,w=.046+.016*smoothstep(.10,.20,t)+.020*smoothstep(.25,.33,t)-.024*smoothstep(.36,.50,t);
    sd=max(max(ax-w,.062+ax*.32-t),t-.498+ax*ax*14.);sd=max(sd,.035-v);q=vec2(b.x,t);float c1=t-.050+v*.30,c2=t-.405+v*.10;strap=min(max(abs(c1),b.y-2.150),abs(c2))-.0085;bk=min(length(vec2(c1,v+.075)),length(vec2(c2,v+.055)));}
  else if(k<1.5){float top=1.455-(b.z-.30)*.26,low=1.055+max(0.,.60-b.z)*.36;sd=max(max(b.y-top,low-b.y),.335-b.z);float c1=b.z-.385+(b.y-1.44)*.20,c2=b.y-1.34-(.34-b.z)*.30,c3=b.y-1.175-(.34-b.z)*.18;strap=min(max(abs(c1),1.40-b.y),max(min(abs(c2),abs(c3)),b.z-.37))-.0145;bk=min(length(vec2(c1,b.y-1.525)),min(length(vec2(c2,b.z-.300)),length(vec2(c3,b.z-.300))));q=vec2(sign(b.x)*(ax*1.05+max(0.,.86-b.z)),1.46-b.y);}
  else if(k>2.5){float c1=b.y-1.376+(b.z-.22)*.075;strap=abs(c1)-.0135;bk=length(vec2(c1,b.z+.12));}
  else{float dn=1.60-b.y+ax*.22,low=.36+.035*cos(b.z*22.);sd=max(dn-low,b.z+.365);float c1=ax-.095,c2=dn-.255;strap=max(min(abs(c1),abs(c2)),-.38-b.z)-.0135;bk=min(length(vec2(c1,b.z+.335)),length(vec2(c2,b.z+.320)));sd=max(sd,-min(length(vec3(ax,b.y-1.500,b.z+.945))-.092,max(max(ax-.080,b.y-1.500),b.z+.80))); /* an arch for the tail, open below */q=vec2(b.z,dn);}
  if(min(sd,strap)>0.)discard;vec4 n=cn(b*30.),n2=cn(b*95.),n3=cn(b*8.);float e=-sd,rim=k<.5?.0085:.0165;
  if(uTier<1.5){ /* boiled hide: laced scales, a rolled edge with studs */
    vec4 s=rows(q,k<.5?vec2(.030,.034):vec2(.046,.050),.75);float w=thin(fwidth(q.y)*90.);c=vec3(.128,.056,.025)*(.62+.55*s.z+.35*n.r);c*=mix(.9,.42+.75*s.y,w);c=mix(c,c*vec3(1.9,1.7,1.5)+.012,smoothstep(.0075,.002,s.w)*w*.55*n2.r*1.6);c*=1.-.62*smoothstep(.0022,.0,s.w)*w;
    float lace=smoothstep(.0028,.0014,length(vec2((s.x-.5)*(k<.5?.030:.046),(s.y-.42)*(k<.5?.046:.070))));c=mix(c,vec3(.44,.34,.20),lace*w);hH=(s.y*.0050+(n.r-.5)*.0016)*w+n2.r*.0005;ro=.50+.22*n.g;
    if(e<rim){float z=e/rim*2.-1.;c=vec3(.060,.027,.013)*(1.15+.6*n.g);hH=sqrt(max(0.,1.-z*z))*.0050;ro=.46;}}
  else if(uTier<2.5){ /* shells sewn on woven kelp: each a fan with ribs, no two of one colour */
    vec2 sz=k<.5?vec2(.036,.032):vec2(.064,.056);vec4 s=rows(q,sz,1.);float w=thin(fwidth(q.y)*70.),x=s.x*2.-1.,an=x/(.30+s.y),rb=.5+.5*cos(an*21.),ring=.5+.5*sin(s.y*46.+s.z*9.+rb);
    vec3 a=mix(vec3(.72,.60,.46),vec3(.66,.26,.19),smoothstep(.30,.85,s.z)),pale=vec3(.80,.74,.64);a=mix(a,vec3(.44,.40,.42),step(.90,s.z)*.7);c=mix(pale,a,.35+.65*smoothstep(.95,.25,s.y));c*=mix(1.,.72+.30*rb,w*.9)*mix(1.,.90+.12*ring,w);c*=.72+.42*n.r;c*=1.-.66*smoothstep(.0040,.0,s.w)*w;c*=mix(1.,.60+.52*smoothstep(.05,.5,s.y),w);
    hH=(rb*.0016+s.y*.0062)*w;ro=.34+.25*n.g;
    if(e<rim){float u=(b.x+b.y*.7+b.z)*170.,z=e/rim,tw=.5+.5*sin(u+z*5.);c=mix(vec3(.030,.075,.052),vec3(.085,.15,.085),tw)*(.7+.6*n2.g);hH=tw*.0022+sin(z*3.14)*.003;ro=.85;}}
  else{ /* salvaged iron: wide lames, hammered, rivets along each, brass on the edge, rust where the sea sat */
    float H=k<.5?.110:.098,y=q.y/H,r=floor(y),f=fract(y),ed=min(f,1.-f)*H,w=thin(fwidth(q.y)*60.),id=rnd(vec2(r,k)),ham=cn(vec3(q*vec2(26.,30.),k+2.)).r;c=mix(vec3(.21,.225,.24),vec3(.34,.355,.37),.35*id+.65*ham);me=.82;ro=.40+.26*n.g;hH=(ham-.5)*.0058+f*.0050;
    c*=1.-.72*smoothstep(.0035,.0,f*H)*w;c=mix(c,vec3(.60,.62,.64),smoothstep(.004,.001,(1.-f)*H)*.6*w);vec2 rv=vec2((fract(q.x/.052)-.5)*.052,(f-.17)*H);float rr=length(rv);if(rr<.0056&&w>.2){hH+=.0036*sqrt(1.-rr*rr/.0000314);c=mix(vec3(.50,.36,.13),vec3(.66,.50,.22),n2.g);ro=.34;}else c*=1.-.35*smoothstep(.011,.0056,rr)*w;
    float rust=smoothstep(.56,.74,n3.r*.55+n.b*.35+.22*smoothstep(.022,.0,ed)+.16*smoothstep(.03,.0,e));c=mix(c,vec3(.165,.062,.024)*(.6+.9*n2.b),rust*.85);me*=1.-rust*.9;ro=mix(ro,.92,rust);
    if(e<rim){float z=e/rim*2.-1.;c=vec3(.56,.40,.15)*(.55+.6*n.r);c=mix(c,vec3(.10,.15,.11),smoothstep(.60,.80,n.b)*.6);hH=sqrt(max(0.,1.-z*z))*.0050;ro=.36+.2*n.g;me=.85;}}
  if(k<.5){ /* a ridge down the face, and one round boss under the brow */ float t=q.y,d=length(vec2(b.x,(t-.165)*.9));if(uTier>2.5)hH+=.006*smoothstep(.014,.0,ax);if(d<.0235){float z=d/.0235;vec3 m=uTier<1.5?vec3(.52,.37,.14):uTier<2.5?vec3(.80,.77,.72):vec3(.58,.43,.17);c=m*(.62+.5*n.r)*(1.-.55*smoothstep(.82,1.,z))*(z<.5&&z>.42?.6:1.);hH=.010*sqrt(1.-z*z);ro=.30;me=uTier<1.5||uTier>2.5?.85:.0;}}
  if(sd>0.){float z=strap+.0;c=vec3(.085,.038,.018)*(1.1+.6*n.r)*(1.-.5*smoothstep(-.004,0.,z));c=mix(c,vec3(.44,.36,.24),smoothstep(.0014,.0005,abs(z+.0045))*step(0.,sin((b.y+b.z)*800.))*.6);hH=-smoothstep(-.004,0.,z)*.002;ro=.48;me=0.;if(uTier>1.5&&uTier<2.5)c=mix(c,vec3(.05,.10,.065)*(.8+.7*n.r),.75);float R=k<.5?.0125:.0195,h_=k<.5?.006:.010;if(bk<R&&bk>h_){float y=(bk-(R+h_)*.5)/((R-h_)*.5);c=vec3(.60,.44,.18)*(.6+.5*n.g);hH=.004*sqrt(max(0.,1.-y*y));ro=.30;me=.85;}e=1.;}c*=1.-.45*smoothstep(.0028,.0,e);if(!gl_FrontFacing)c*=.35;diffuseColor.rgb=c*mix(1.,.72,uWet.w);}`;
/** one mesh for one horse; u.value: which armour, see BARDING */
export function barding(src, geo, uWet, uBelly = { value: 0 }) {
  const uTier = { value: 1 }, m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    lamp(s); Object.assign(s.uniforms, { uTier, uWet, uBelly, uFur: { value: furNoise() } }, layers(uBelly));
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bp;varying vec4 vB;' + BELLY + BREATHE).replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=bp;if(bp.w>2.5)transformed+=normal*(uLi.z-.026);transformed+=breathe(bp.xyz,normal);transformed=belly(transformed);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + DRAW).replace('#include <color_fragment>', PAINT).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(ro,ro*.7,uWet.w);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=me;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,hH);');
  }; m.customProgramCacheKey = () => 'barding7'; const q = new THREE.SkinnedMesh(shell(geo, src.skeleton.bones), m); q.bind(src.skeleton, src.bindMatrix); q.receiveShadow = true; q.visible = false; q.tier = uTier; return q;
}
