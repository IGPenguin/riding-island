import * as THREE from 'three';
import { GLSL_WAVES, GLSL_SKY, sky, shoreR, POND_Y, pondEdge, LAGOON, OASIS, SPRING, ISLET, isletShoreR, REEF } from './island.js';
import { bake } from './bake.js';
import { uShade, onMap } from './shade.js';
import { thin, addLOD, wind, near as eachStep } from './world.js';
import { slabs } from './see.js';
wind.uSea = sky.uSea; // the ground draws the wet edge of the same waves, and takes its numbers from here

const FRAG_COMMON = GLSL_SKY + /* glsl */`
uniform sampler2D uN;uniform float uTime;uniform vec4 uLamp;float roughSea=0.;
vec3 ripple(vec2 p,float k){vec2 t=uTime*vec2(.018,.013);
  vec3 a=texture2D(uN,p*.045+t).xyz+texture2D(uN,p*.13-t*1.7).xyz+texture2D(uN,vec2(-p.y,p.x)*.31+t*2.5).xyz-1.5;
  if(uRain>.02)a.xy+=(texture2D(uN,p*.83+uTime*vec2(.9,-.7)).xy+texture2D(uN,p.yx*1.37-uTime*vec2(1.1,.8)).xy-1.)*uRain*.55;return normalize(vec3(a.x*k,1.,a.y*k));}
vec3 shade(vec3 N,vec3 V,vec3 body,float rough){
  float F=.02+.98*pow(clamp(1.-dot(N,V),0.,1.),5.);F=min(F,.75);
  vec3 R=reflect(-V,N);R=normalize(vec3(R.x,abs(R.y)+.02+roughSea,R.z));
  vec3 H=normalize(V+uSun);float sp=pow(max(dot(N,H),1e-4),rough)*rough*.012;
  vec3 L=uLamp.xyz-vP;float ld=dot(L,L),lk=uLamp.w/(1.+ld*.05);L/=sqrt(ld)+1e-3;return mix(body,skyCol(R),F)+uSunC*sp*(1.-.9*smoothstep(.25,.75,uCloud))+vec3(1.,.42,.12)*lk*(.05+pow(max(dot(N,normalize(L+V)),1e-4),60.)*2.2);}`;

/** rings that open where a fish rose or a drop fell: one per cell at its own time */
const RINGS = `vec2 ringsAt(vec2 p,float cell,float rate,float share,float R){vec2 q=p/cell,i=floor(q);float t=uTime*rate+h21(i)*7.,n=floor(t),f=t-n;vec2 r=vec2(h21(i+n*.37),h21(i.yx+n*.61+3.));if(h21(i+n*1.3+9.)>share)return vec2(0.);vec2 d=(q-i-.22-r*.56)*cell;float l=length(d),w=(l-f*R)/(R*.16);return d/max(l,.01)*sin(w*3.2)*exp(-w*w)*(1.-f)*(1.-f);}`;

/** what stands in the surf: x, z and how thick; the sea breaks white around it */
/** the coral heads as seen from above: x, z from the middle of the reef, and how wide */
export const reefHeads = Array.from({ length: 16 }, () => new THREE.Vector3(0, 0, 0));
export const seaRocks = Array.from({ length: 12 }, () => new THREE.Vector3(9999, 9999, 0)); let rocksN = 0; export const inSurf = (x, z, r) => { if (rocksN < 12) seaRocks[rocksN++].set(x, z, r); };
export function makeOcean(normals) {
  // A polar grid whose rings follow the shoreline: dense where waves break, coarse at the horizon.
  const rings = []; for (let s = -13; s < 1900; s += s < 42 ? .42 : (s - 42) * .055 + .5) rings.push(s);
  const SEG = 16, PER = 32, group = new THREE.Group();
  const uIsle = { value: 0 }, paint = isle => new THREE.ShaderMaterial({
    transparent: true, defines: isle ? { ISLE_SEA: '' } : {},
    uniforms: { ...sky, uIsle, uN: { value: normals }, uRocks: { value: isle ? isleRocks : seaRocks }, uReef: { value: new THREE.Vector3(REEF.x, REEF.z, REEF.r) }, uHeads: { value: reefHeads }, uMat: { value: bake().tiles } },
    vertexShader: /* glsl */`
      attribute vec2 sa;uniform float uTime;varying vec3 vP,vN;varying vec4 vW;varying float vS;
      ${GLSL_WAVES}
      void main(){
        #ifdef ISLE_SEA
        vec2 d=vec2(cos(sa.y),sin(sa.y)),p=ISLE.xy+d*(isleR(sa.y)+sa.x);float a=atan(p.y,p.x),s=length(p)-shoreR(a),k=isleSea(s,sa.x),E=isleOpen(sa.y);
        vec3 w=k>.5?waveE(sa.x,sa.y,uTime,E):wave(s,a,uTime);float y=seaY(p,uTime);vec2 g=vec2(seaY(p+vec2(.6,0.),uTime),seaY(p+vec2(0.,.6),uTime))-y;
        vN=normalize(vec3(-g.x/.6,1.,-g.y/.6));vS=mix(s,sa.x,k)+16.*(1.-abs(2.*k-1.))*step(0.,sa.x);float ww=k>.5?sa.x:s;
        p-=d*smoothstep(34.,18.,sa.x)*smoothstep(3.,14.,sa.x)*max(0.,w.y)*.7*k;
        vW=vec4(k>.5?phaseOf(sa.x,sa.y,uTime):phaseOf(s,a,uTime),w.z*mix(.4,1.,E),k>.5?sa.y:a,chop(p,ww,uTime).y*smoothstep(14.,50.,ww)*mix(.5,1.,E));vP=vec3(p.x,y+.05*smoothstep(4.,0.,sa.x),p.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
        #else
        float s=sa.x,a=sa.y,r=shoreR(a)+s;vec3 w=wave(s,a,uTime);
        float far=1.-smoothstep(220.,560.,s);
        vec2 d=vec2(cos(a),sin(a));
        float e=.35,h1=wave(s+e,a,uTime).y,h2=wave(s,a+.006,uTime).y;
        float dr=(h1-w.y)/e*far,dt=(h2-w.y)/(.006*r)*far;
        vec2 p=d*r,c=vec2(0.),g=vec2(0.);if(s>14.){c=chop(p,s,uTime);g=(vec2(chop(p+vec2(.7,0.),s,uTime).x,chop(p+vec2(0.,.7),s,uTime).x)-c.x)/.7*far;}
        float y=(w.y+c.x)*far;
        // the crest leans toward the beach before it breaks, and a roll of white water runs ahead of it
        float lean=smoothstep(34.,18.,s)*smoothstep(3.,14.,s)*max(0.,w.y)*.9;y+=smoothstep(-.17,-.08,w.x)*smoothstep(.04,-.04,w.x)*smoothstep(30.,20.,s)*smoothstep(3.,9.,s)*w.z*(.13+.10*uSea);
        p-=d*lean;
        vN=normalize(vec3(-(d.x*dr-d.y*dt)-g.x,1.,-(d.y*dr+d.x*dt)-g.y));
        vS=s;vW=vec4(phaseOf(s,a,uTime),w.z,a,c.y*smoothstep(14.,50.,s));vP=vec3(p.x,y+.05*smoothstep(4.,0.,s),p.y);
        // round the islet the sea is the islet's
        {vec2 q=p-ISLE.xy;float l=dot(q,q);if(s>0.&&l<36100.){float b=atan(q.y,q.x),io=sqrt(l)-isleR(b),k=isleSea(s,io);if(k>0.){float h=seaY(p,uTime);vec2 e=vec2(seaY(p+vec2(.7,0.),uTime),seaY(p+vec2(0.,.7),uTime))-h;vP.y=h;vN=normalize(vec3(-e.x/.7,1.,-e.y/.7));vS=mix(s,io,k)+16.*(1.-abs(2.*k-1.));}}}
        gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
        #endif
        }`,
    fragmentShader: /* glsl */`
      varying vec3 vP,vN;varying vec4 vW;varying float vS;uniform float uIsle;uniform vec3 uRocks[12];uniform vec3 uReef;uniform vec3 uHeads[16];uniform sampler2DArray uMat;uniform float uPlank;
      ${FRAG_COMMON}${RINGS}
      vec4 foamAt(vec2 p){return texture(uMat,vec3(p,7.));}
      ${GLSL_WAVES}
      void main(){
        #ifdef ISLE_SEA
        vec2 iq=vP.xz-ISLE.xy;float ib=atan(iq.y,iq.x),io=length(iq)-isleR(ib),ms=length(vP.xz)-shoreR(atan(vP.z,vP.x)),bed=max(max(-7.,-.055*ms),isleBed(io,ib))-.9*smoothstep(9.,24.,min(ms,io));
        float depth=mix((runup(vW.z,uTime)+.05)*(.55+.45*isleOpen(ib))-.05,vP.y,smoothstep(.5,5.,io))-bed;if(depth<.002)discard;
        #else
        if(uIsle>.5){vec2 iq=vP.xz-ISLE.xy;if(dot(iq,iq)<32400.&&length(iq)-isleR(atan(iq.y,iq.x))<30.)discard;}
        float bed=bedY(vS),depth=mix(runup(vW.z,uTime),vP.y,smoothstep(.5,5.,vS))-bed;if(depth<.002)discard;
        #endif
        vec3 V=cameraPosition-vP;float D=length(V);V/=D;roughSea=.42*uSea; // a rough sea mirrors the dark sky higher up, not the pale edge of it
        vec3 rp=ripple(vP.xz,mix(.42,.10,smoothstep(20.,500.,D))*(1.+.7*uSea)*mix(.35,1.,smoothstep(0.,1.2,depth)));
        if(uRain>.02&&D<16.){vec2 rg=(ringsAt(vP.xz,.55,1.7,.8,.30)+ringsAt(vP.xz+7.3,.83,1.3,.8,.42))*.32*uRain*smoothstep(16.,7.,D);rp=vec3(rp.x+rg.x,rp.y,rp.z+rg.y);}
        vec3 N=normalize(vN+vec3(rp.x,0.,rp.z));
        float f=fract(vW.x+.5)-.5,g=vW.y,cap=vW.w;vec2 q=vP.xz;
        // one picture of foam, looked up at three sizes: broad patches, the threads a film tears into, and bubbles
        vec4 t0=foamAt(q*.013+uTime*vec2(.0012,.0007)),t1=foamAt(q*.155+vec2(uTime*.006,(t0.a-.5)*.25)),t2=foamAt(vec2(-q.y,q.x)*.52+vec2(t0.b*.4,-uTime*.012));float big=t0.b;
        // colour of the water column: clear shallows, turquoise lagoon, deep blue
        vec3 deep=vec3(.006,.066,.115),mid=vec3(.022,.235,.265),shal=vec3(.125,.43,.385);
        float k=1.-exp(-depth*.42);
        vec3 body=mix(shal,mid,smoothstep(0.,.45,k));body=mix(body,deep,smoothstep(.45,.98,k));
        body*=.80+.42*foamAt(q*.0045+.37).b;
        // seagrass and coral heads seen through the lagoon
        if(vS>10.&&vS<122.){float reef=smoothstep(.50,.66,foamAt(q*.021+.6).b*.62+t1.a*.38)*smoothstep(12.,26.,vS)*smoothstep(120.,60.,vS);body=mix(body,body*vec3(.42,.52,.50)+vec3(.012,.018,.004),reef*.75);}
        #ifndef ISLE_SEA
        // the bowl she dives in (reef.js): deeper blue, and the coral heads as dark shapes that waver with the swell
        {vec2 rq=vP.xz-uReef.xy;float rd=length(rq);if(rd<uReef.z){float rk=smoothstep(uReef.z,uReef.z*.55,rd);vec2 w=rq+N.xz*2.6;float h=0.;for(int i=0;i<16;i++)h=max(h,smoothstep(1.25,.55,length(w-uHeads[i].xy)/max(uHeads[i].z,.1)));body=mix(body,vec3(.030,.205,.262),rk*.55);body=mix(body,vec3(.046,.088,.082),h*rk*.72);}}
        #endif
        // light shining through thin crests
        float back=pow(max(dot(-V,normalize(uSun+vec3(0.,-.25,0.))),0.),2.);
        float thin=max(smoothstep(.15,1.,vP.y)*smoothstep(-.3,0.,f)*smoothstep(60.,30.,vS),smoothstep(.55,.95,cap)*smoothstep(.2,1.3,vP.y));
        body+=vec3(.05,.42,.36)*thin*(.35+back*1.3);
        // under a closed sky the sun no longer reaches the bottom: the turquoise goes, green and grey stay, and the storm stirs up sand
        {float l=dot(body,vec3(.25,.55,.20)),cl=uCloud*.62+uRain*.22;body=mix(body,l*vec3(.62,.92,.90)+vec3(.010,.016,.014)*uRain*smoothstep(80.,0.,vS),cl)*(1.-.30*uCloud-.16*uRain);}
        body*=uAmb;
        vec3 col=shade(N,V,body,180.);
        // ---- foam: how much of the water it covers here. Little leaves only threads, much closes the holes between them
        float lace=t1.r*.58+t2.r*.42+(t2.g-.5)*.16;
        float brk=smoothstep(31.+16.*uSea,21.+9.*uSea,vS+(big-.5)*14.)*smoothstep(-1.,5.,vS);  // surf zone
        float sect=foamAt(vec2(vW.z*4.3,floor(vW.x+.5)*.37)).b; // a wave does not break everywhere at once
        float front=smoothstep(-.150,-.080,f+(t1.a-.5)*.09)*smoothstep(.07,-.01,f)*brk*smoothstep(.40,.72,g)*mix(smoothstep(.30,.56,sect+.25*uSea+.35*smoothstep(16.,8.,vS)),1.,smoothstep(10.,5.,vS)); // tumbling lip
        float trail=smoothstep(-.02,.03,f)*pow(max(0.,1.-f*2.),1.5)*brk;      // carpet left behind
        float edge=smoothstep(.075,.0,depth)*step(vS,6.);                      // swash line
        float cov=max(front*1.35,trail*(.42+.62*g));
        cov=max(cov,smoothstep(8.,-3.,vS)*(.36+.30*big));cov=max(cov,edge*1.05);
        cov=max(cov,smoothstep(12.,22.,vS)*smoothstep(60.,32.,vS)*.26*smoothstep(.45,.75,big)); // yesterday's foam, still drifting outside the surf
        // whitecaps, and in a storm long streaks drawn out by the wind
        {float fr_=1.-smoothstep(500.,1400.,D);float w=smoothstep(.97-.62*uSea,1.02-.22*uSea,cap+(big-.5)*.30)*(.35+.95*uSea);cov=max(cov,w*fr_);
          if(uSea>.05&&vS>18.){float st=foamAt(vec2(dot(q,vec2(.92,.39))*.011,dot(q,vec2(-.39,.92))*.085)).a;cov=max(cov,uSea*.70*smoothstep(.48,.74,st)*smoothstep(18.,40.,vS)*fr_);}}
        if(vS<90.)for(int i=0;i<12;i++){float rl=length(q-uRocks[i].xy)-uRocks[i].z;if(rl<8.){float sz=(.45+uRocks[i].z*.34)*(1.+uSea),w=sz*(1.+(big-.5)*1.1+.28*sin(uTime*1.25+float(i)*2.3));cov=max(cov,1.15*(1.-smoothstep(0.,w,rl)));}}
        float fo=smoothstep(1.02-cov,1.30-cov,lace)*smoothstep(.05,.22,cov);
        float lit=.55+.5*max(dot(normalize(N+vec3(0.,.6,0.)),uSun),0.);
        // it stands up from the water: lit on the side of the sun, dark under the lip of the breaker
        if(D<70.&&fo>.01){float r1=foamAt(vec2(-q.y,q.x)*.52+vec2(t0.b*.4,-uTime*.012)+vec2(-uSun.z,uSun.x)*.022).r;lit*=1.+(t2.r-r1)*1.1*smoothstep(70.,30.,D);}
        lit*=mix(1.,.44+.60*smoothstep(-.15,-.045,f),front);
        // tiny sun glitter, and on a clear night the road of the moon
        float gl=pow(max(dot(reflect(-V,normalize(N+vec3(rp.z,0.,rp.x)*.8)),uSun),0.),mix(420.,150.,uNight))*smoothstep(mix(300.,900.,uNight),20.,D);col+=uSunC*gl*mix(3.,1.9,uNight)*(1.-.95*smoothstep(.25,.75,uCloud));
        vec3 foam=mix(uHor*.5,vec3(1.)*(uSunC*.35+.62)*min(uAmb,1.),.75)*(1.+.28*uSea)*lit*(.70+.36*smoothstep(.35,.95,lace));
        foam+=vec3(.040,.052,.086)*(1.-min(uAmb,1.)); // by moonlight still paler than wet sand
        col=mix(col,foam,fo);
        // plankton: what the water does to it, it answers with light
        if(uPlank>.01){float gw=max(front*(.35+.65*lace),max(edge*.45,trail*trail*.22))*(.15+.85*fo)+.8*smoothstep(.80,.97,t2.g*t1.r)*max(front,smoothstep(14.,2.,vS)*.30);col+=vec3(.006,.170,.210)*gw*uPlank*smoothstep(150.,20.,D);}
        #ifdef ISLE_SEA
        float alpha=1.-exp(-depth*mix(.95,2.1,smoothstep(1.3,2.8,depth)));
        #else
        float alpha=1.-exp(-depth*2.1);
        #endif
        alpha=max(alpha,.16*smoothstep(0.,.03,depth));
        alpha=max(alpha,fo);alpha=max(alpha,smoothstep(.55,.95,1.-max(dot(N,V),0.))*.7*smoothstep(0.,.08,depth));
        vec3 vd=-V;vd.y=max(vd.y,0.);
        col=mix(col,skyCol(normalize(vec3(vd.x,.012,vd.z))),1.-exp(-pow(D/900.,1.6)));col=fogMix(col,D);alpha=max(alpha,smoothstep(.5,1.,uFogD*D));alpha*=mix(1.,smoothstep(.0,.022,depth),smoothstep(60.,20.,D)*step(vS,8.));
        gl_FragColor=vec4(col,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }), mat = paint(false);
  group.add(isleSea(paint(true), uIsle));
  for (let g = 0; g < SEG; g++) {
    const sa = [], pos = [], idx = [];
    for (let i = 0; i <= PER; i++) for (const s of rings) {
      const a = -Math.PI + (g + i / PER) / SEG * Math.PI * 2, r = shoreR(a) + s; sa.push(s, a); pos.push(Math.cos(a) * r, 0, Math.sin(a) * r);
    }
    const n = rings.length;
    for (let i = 0; i < PER; i++) for (let k = 0; k < n - 1; k++) { const a = i * n + k; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('sa', new THREE.Float32BufferAttribute(sa, 2)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, mat); m.renderOrder = 2; group.add(m); const parts = []; for (const [off, r] of [[-6, 16], [22, 20], [60, 40], [140, 70], [300, 110], [620, 210], [1300, 420]]) for (let i = 0; i < 6; i++) { const a = -Math.PI + (g + (i + .5) / 6) / SEG * Math.PI * 2, R = shoreR(a) + off; parts.push([Math.cos(a) * R, 1.6, Math.sin(a) * R, Math.max(r, R * .035)]); } slabs(m, parts);
    // from further inland the same water with a quarter of the points: nobody can count the ripples behind a hill
    const near = rings.findIndex(s => s > 42), R = rings.map((_, k) => k).filter(k => k < near ? k % 3 === 0 : (k - near) % 2 === 0); if (R.at(-1) !== n - 1) R.push(n - 1); const id2 = []; for (let i = 0; i < PER; i += 2) for (let q = 0; q < R.length - 1; q++) { const a = i * n + R[q], b = i * n + R[q + 1], c = a + 2 * n, d = b + 2 * n; id2.push(a, c, b, b, c, d); }
    const lo = new THREE.BufferGeometry(); lo.setAttribute('position', geo.attributes.position); lo.setAttribute('sa', geo.attributes.sa); lo.setIndex(id2); const f = new THREE.Mesh(lo, mat); f.renderOrder = 2; f.visible = false; group.add(f); slabs(f, parts); const a = -Math.PI + (g + .5) / SEG * Math.PI * 2, r = shoreR(a); addLOD({ x: Math.cos(a) * r, z: Math.sin(a) * r, r: 80, near: [m], far: [f], d: 70, is: false });
  }
  return group;
}

/** what stands in the islet's surf */
export const isleRocks = Array.from({ length: 12 }, () => new THREE.Vector3(9999, 9999, 0)); let isleN = 0; export const inIsleSurf = (x, z, r) => { if (isleN < 12) isleRocks[isleN++].set(x, z, r); };
/** the water round the islet: rings that follow its own shore, only there when she is near. Meanwhile the big sea has a hole in it */
function isleSea(mat, uIsle) {
  const G = new THREE.Group(), R = []; for (let s = -13; s < 37; s += s < 14 ? .42 : .75) R.push(s); const n = R.length, SEG = 6, PER = 44, lod = [];
  for (let g = 0; g < SEG; g++) {
    const sa = [], pos = [], I = [], J = [], K = R.map((_, k) => k).filter(k => k % 3 === 0 || k === n - 1); for (let i = 0; i <= PER; i++) for (const s of R) { const a = -Math.PI + (g + i / PER) / SEG * Math.PI * 2, r = isletShoreR(a) + s; sa.push(s, a); pos.push(ISLET.x + Math.cos(a) * r, 0, ISLET.z + Math.sin(a) * r); }
    for (let i = 0; i < PER; i++) for (let k = 0; k < n - 1; k++) { const a = i * n + k; I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } for (let i = 0; i < PER; i += 2) for (let q = 0; q < K.length - 1; q++) { const a = i * n + K[q], b = i * n + K[q + 1], c = a + 2 * n, d = b + 2 * n; J.push(a, c, b, b, c, d); }
    const P = new THREE.Float32BufferAttribute(pos, 3), S = new THREE.Float32BufferAttribute(sa, 2), ms = [I, J].map(q => { const o = new THREE.BufferGeometry(); o.setAttribute('position', P); o.setAttribute('sa', S); o.setIndex(q); const m = new THREE.Mesh(o, mat); m.renderOrder = 3; G.add(m); return m; }), a = -Math.PI + (g + .5) / SEG * Math.PI * 2, r = isletShoreR(a); ms[1].visible = false; lod.push({ x: ISLET.x + Math.cos(a) * r, z: ISLET.z + Math.sin(a) * r, m: ms });
  }
  eachStep.push((x, z) => { const on = Math.hypot(x - ISLET.x, z - ISLET.z) < 330; uIsle.value = on ? 1 : 0; G.visible = on; if (on) for (const c of lod) { const f = Math.hypot(x - c.x, z - c.z) > 105; c.m[0].visible = !f; c.m[1].visible = f; } }); return G;
}

/** what stands around a pond, seen from the middle of the water: painted face by face while you ride up to it, in plain light, and lit in the water by whatever the sky does now */
class Bank {
  constructor(x, z) { this.rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.cube = new THREE.CubeCamera(7, 420, this.rt); this.cube.position.set(x, POND_Y + .35, z); this.at = 0; this.uOn = { value: 0 }; this.busy = false; }
  /** one face: at loading (near), or, should that not have happened, while the water is drawn */
  step(r, scene, cam, near) {
    if (this.busy || this.at > 4 || !near && cam.position.distanceTo(this.cube.position) > 170) return; this.busy = true; const C = this.cube; if (!this.at) { C.coordinateSystem = r.coordinateSystem; C.updateCoordinateSystem(); C.updateMatrixWorld(true); }
    const face = [0, 1, 2, 4, 5][this.at++], had = r.getRenderTarget(), f0 = r.getActiveCubeFace(), m0 = r.getActiveMipmapLevel(), auto = r.shadowMap.autoUpdate, clear = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(), hid = [], sun = scene.children.find(o => o.isDirectionalLight), hemi = scene.children.find(o => o.isHemisphereLight), keep = [sun.intensity, hemi.intensity, hemi.color.clone(), hemi.groundColor.clone(), scene.fog.density, sky.uSunC.value.clone(), sky.uNight.value];
    const lamps = []; scene.traverse(o => { if (o.isPointLight) { lamps.push([o, o.intensity]); o.intensity = 0; } }); // dark, but still there: without them every material would be built a second time, for a scene with no lamps
    for (const o of scene.children) if (o.visible && !o.isLight && !o.userData.still) for (const q of lamps.some(l => l[0].parent === o) ? o.children : [o]) if (q.visible && !q.isLight) { hid.push(q); q.visible = false; } sun.intensity = 0; hemi.intensity = Math.PI; hemi.color.set('#fff'); hemi.groundColor.set('#777'); scene.fog.density = 0; sky.uSunC.value.setRGB(.5, .5, .5); sky.uNight.value = 0;
    thin(C.position); r.shadowMap.autoUpdate = false; r.setClearColor(0, 0); r.setRenderTarget(this.rt, face); r.state.buffers.depth.setMask(true); this.rt.texture.generateMipmaps = this.at > 4; r.clear(); r.render(scene, C.children[face]);
    thin(cam.position); for (const o of hid) o.visible = true; for (const [l, k] of lamps) l.intensity = k; [sun.intensity, hemi.intensity] = keep; hemi.color.copy(keep[2]); hemi.groundColor.copy(keep[3]); scene.fog.density = keep[4]; sky.uSunC.value.copy(keep[5]); sky.uNight.value = keep[6]; r.setClearColor(clear, ca); r.shadowMap.autoUpdate = auto; r.setRenderTarget(had, f0, m0); if (cam.viewport) r.state.viewport(cam.viewport); if (this.at > 4) this.uOn.value = 1; this.busy = false;
  }
}
export function makePonds(normals) { const G = new THREE.Group(); const spring = makePond(normals, SPRING, 0); G.add(makePond(normals, OASIS, 0), makePond(normals, LAGOON, 1), spring); addLOD({ x: SPRING.x, z: SPRING.z, r: 0, near: [spring], d: 230 }); return G; }
function makePond(normals, { x, z, k, turn }, marsh) {
  const pts = [], idx = [], N = 72; pts.push(0, 0, 0);
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, r = k * pondEdge(a + turn) + 2.5; pts.push(Math.cos(a) * r, 0, Math.sin(a) * r); idx.push(0, 1 + (i + 1) % N, 1 + i); }
  const g = new THREE.BufferGeometry(), bank = new Bank(x, z); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, uniforms: { ...sky, uN: { value: normals }, uAt: { value: new THREE.Vector4(x, z, k, turn) }, uBank: { value: bank.rt.texture }, uOn: bank.uOn, uMat: { value: bake().tiles }, uShade },
    vertexShader: `varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: /* glsl */`varying vec3 vP;uniform vec4 uAt;uniform samplerCube uBank;uniform float uOn;uniform sampler2DArray uMat;uniform sampler2D uShade;${FRAG_COMMON}
      float edge(float a){return 25.+4.*sin(2.*a+1.)+2.2*sin(3.*a+4.)+sin(7.*a);}
      ${RINGS}
      void main(){vec2 q=vP.xz-uAt.xy;float d=uAt.z*edge(atan(q.y,q.x)+uAt.w)-length(q),depth=smoothstep(-1.5,9.,d)*1.35-.19;if(depth<-.03)discard;
        vec3 V=cameraPosition-vP;float D=length(V);V/=D;
        // still water with cat's paws where the wind touches it
        float paw=smoothstep(.42,.70,fbm2(vP.xz*.045+vec2(uTime*.03,-uTime*.017)))*smoothstep(0.,6.,d);vec3 N=ripple(vP.xz*mix(.9,2.1,paw),mix(.030,.125,paw)*mix(1.,.45,smoothstep(20.,70.,D)));
        vec2 rg=ringsAt(vP.xz,3.7,.21,.16,1.25)*.16;if(uRain>.02)rg+=(ringsAt(vP.xz,.55,1.7,.8,.30)+ringsAt(vP.xz+7.3,.83,1.3,.8,.42))*.35*uRain*smoothstep(30.,8.,D);N=normalize(N+vec3(rg.x,0.,rg.y));
        // light is lost on the way to the bottom and back: brown-green in the marsh, clearer in the oasis
        float cosv=max(dot(V,vec3(0.,1.,0.)),.12),path=max(depth,0.)*(1.+.75/sqrt(1.-(1.-cosv*cosv)*.56)),al=1.-exp(-path*${marsh ? '1.45' : '.80'});
        vec3 body=${marsh ? 'mix(vec3(.075,.092,.040),vec3(.016,.034,.021),al)' : 'mix(vec3(.070,.150,.110),vec3(.010,.062,.058),al)'}*(uAmb*.55+uSunC*max(uSun.y,0.)*.75);
        float under=texture2D(uShade,${onMap('vP.xz')}).r;body*=1.-.45*under;
        float F=.02+.98*pow(clamp(1.-dot(N,V),0.,1.),5.);F=min(F,.86);vec3 R=reflect(-V,N);R.y=abs(R.y)+.012;
        vec3 mir=skyCol(R);if(uOn>.5){float rr=length(R.xz),Rc=uAt.z*25.+9.;vec2 dr=R.xz/rr;float b=dot(q,dr),t=-b+sqrt(max(b*b+Rc*Rc-dot(q,q),0.));vec3 h=vec3(q+dr*t,t*R.y/rr-.35).xzy;h.y=max(h.y,.2);vec4 k=textureLod(uBank,h,1.+paw*1.6);vec3 lit=k.rgb*(vec3(uAmb)*.40+uSunC*(.16+.42*max(uSun.y,0.))*(1.-uNight)+uSunC*uNight*.25);mir=mix(mir,lit,clamp(k.a,0.,1.));}
        vec3 c;float A;A=al*(1.-F)+F;c=(body*al*(1.-F)+mir*F)/max(A,.02);
        vec3 H=normalize(V+uSun);float sp=pow(max(dot(N,H),1e-4),420.);c+=uSunC*sp*5.*(1.-under);{vec3 L=uLamp.xyz-vP;float ld=dot(L,L);c+=vec3(1.,.42,.12)*uLamp.w/(1.+ld*.05)*(.02+pow(max(dot(N,normalize(L/sqrt(ld)+V)),1e-4),60.)*2.2);}
        // what floats: a pale skin of pollen drawn into streaks, duckweed in the lee of the bank, a leaf here and there
        vec3 light=vec3(uAmb)*.42+uSunC*(.12+.62*max(uSun.y,0.));vec2 fl=vP.xz+vec2(uTime*.012,uTime*.007);vec4 fm=texture(uMat,vec3(fl*.09,7.));float lee=smoothstep(9.,1.5,d);float skin=smoothstep(.52,.74,fm.a*.62+fbm2(fl*.16)*.5)*(.10+.32*lee)*(1.-paw*.8);
        c=mix(c,vec3(.36,.36,.20)*light,skin*.55);A=max(A,skin*.6);
        float wd=smoothstep(.50,.60,fbm2(fl*.21+${marsh ? '4.' : '31.'})*.8+lee*.20)*smoothstep(-.2,1.2,d)*smoothstep(${marsh ? '10.,4.' : '6.,2.'},d);if(wd>.01){vec4 dw=texture(uMat,vec3(fl*1.9,4.));float on=smoothstep(.10,.24,dw.a)*smoothstep(1.02-wd,1.14-wd,fm.r*.5+dw.a*.5);vec3 n2=normalize(vec3(dw.r-.5,1.1,dw.g-.5));c=mix(c,mix(vec3(.075,.120,.022),vec3(.225,.275,.060),dw.a)*light*(.55+.6*dw.b)*(.8+.4*max(dot(n2,uSun),0.)),on);A=max(A,on);}
        if(d<14.)for(int k=0;k<2;k++){float sz=k==0?.62:.95;vec2 u=(fl+float(k)*3.7)/sz,i=floor(u),e=(u-i-.5)*sz;vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3)),dot(i,vec2(419.2,371.9)),dot(i,vec2(53.7,97.3)))+float(k)*9.)*43758.5453);if(h.x>.50*smoothstep(14.,2.,d))continue;
          e-=(h.yz-.5)*(sz-.30);float a=h.w*39.;e=mat2(cos(a),-sin(a),sin(a),cos(a))*e;float l=mix(.075,.13,h.y),t=e.x/l;if(abs(t)>1.)continue;e.y+=(e.x*e.x-l*l*.3)*(h.z-.5)*5.;float w=l*.36*(1.-t*t)*(1.-.30*t)+.0004,q=abs(e.y)/w,px=length(fwidth(vP.xz))*.7/w,on=smoothstep(1.+px,1.-px,q)*min(1.,w/.004);
          vec3 lc=mix(mix(vec3(.20,.11,.045),vec3(.44,.33,.09),h.z*h.z),vec3(.20,.25,.07),step(.84,h.w));lc*=(.80+.28*step(0.,e.y))*(1.-.35*smoothstep(.0035,.0,abs(e.y)));c=mix(c,lc*light,on);A=max(A,on);} // dead leaves: one for a cell at most, each with its own bend, length and colour
        A*=smoothstep(-.02,.035,depth);c=fogMix(c,D);gl_FragColor=vec4(c,A);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.onBeforeRender = (r, s, c) => bank.step(r, s, c); m.userData.paint = (r, s, c) => bank.step(r, s, c, true); m.position.set(x, POND_Y, z); m.renderOrder = 1; return m;
}
