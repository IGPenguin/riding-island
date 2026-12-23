import * as THREE from 'three';
import { GLSL_WAVES, GLSL_SKY, sky, shoreR, POND_Y, pondEdge, LAGOON, OASIS } from './island.js';

const FRAG_COMMON = GLSL_SKY + /* glsl */`
uniform sampler2D uN;uniform float uTime;uniform vec4 uLamp;
vec3 ripple(vec2 p,float k){vec2 t=uTime*vec2(.018,.013);
  vec3 a=texture2D(uN,p*.045+t).xyz+texture2D(uN,p*.13-t*1.7).xyz+texture2D(uN,vec2(-p.y,p.x)*.31+t*2.5).xyz-1.5;
  if(uRain>.02){vec2 q=p*7.;a.xy+=(vec2(vn(q+uTime*11.),vn(q.yx-uTime*12.))-.5)*uRain*1.5;}return normalize(vec3(a.x*k,1.,a.y*k));}
vec3 shade(vec3 N,vec3 V,vec3 body,float rough){
  float F=.02+.98*pow(clamp(1.-dot(N,V),0.,1.),5.);F=min(F,.75);
  vec3 R=reflect(-V,N);R.y=abs(R.y)+.02;
  vec3 H=normalize(V+uSun);float sp=pow(max(dot(N,H),1e-4),rough)*rough*.012;
  vec3 L=uLamp.xyz-vP;float ld=dot(L,L),lk=uLamp.w/(1.+ld*.05);L/=sqrt(ld)+1e-3;return mix(body,skyCol(R),F)+uSunC*sp+vec3(1.,.42,.12)*lk*(.05+pow(max(dot(N,normalize(L+V)),1e-4),60.)*2.2);}`;

/** what stands in the surf: x, z and how thick; the sea breaks white around it */
export const seaRocks = Array.from({ length: 12 }, () => new THREE.Vector3(9999, 9999, 0)); let rocksN = 0; export const inSurf = (x, z, r) => { if (rocksN < 12) seaRocks[rocksN++].set(x, z, r); };
export function makeOcean(normals) {
  // A polar grid whose rings follow the shoreline: dense where waves break, coarse at the horizon.
  const rings = []; for (let s = -13; s < 1900; s += s < 42 ? .42 : (s - 42) * .055 + .5) rings.push(s);
  const SEG = 8, PER = 64, group = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { ...sky, uN: { value: normals }, uRocks: { value: seaRocks } },
    vertexShader: /* glsl */`
      attribute vec2 sa;uniform float uTime;varying vec3 vP,vN;varying vec4 vW;varying float vS;
      ${GLSL_WAVES}
      void main(){float s=sa.x,a=sa.y,r=shoreR(a)+s;vec3 w=wave(s,a,uTime);
        float far=1.-smoothstep(150.,420.,s);
        vec2 d=vec2(cos(a),sin(a));
        float e=.35,h1=wave(s+e,a,uTime).y,h2=wave(s,a+.006,uTime).y;
        float dr=(h1-w.y)/e*far,dt=(h2-w.y)/(.006*r)*far;
        float y=w.y*far;
        // small cross-chop offshore
        vec2 p=d*r;float ch=smoothstep(14.,60.,s)*far;
        float c1=dot(p,vec2(.31,.17))+uTime*1.5,c2=dot(p,vec2(-.14,.36))+uTime*1.3;
        y+=ch*(.11*sin(c1)+.09*sin(c2));vec2 g=ch*(.11*cos(c1)*vec2(.31,.17)+.09*cos(c2)*vec2(-.14,.36));
        // the crest leans toward the beach before it breaks
        float lean=smoothstep(34.,18.,s)*smoothstep(3.,14.,s)*max(0.,w.y)*.9;
        p-=d*lean;
        vN=normalize(vec3(-(d.x*dr-d.y*dt)-g.x,1.,-(d.y*dr+d.x*dt)-g.y));
        vS=s;vW=vec4(phaseOf(s,a,uTime),w.z,a,y);vP=vec3(p.x,y+.05*smoothstep(4.,0.,s),p.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    fragmentShader: /* glsl */`
      varying vec3 vP,vN;varying vec4 vW;varying float vS;uniform vec3 uRocks[12];
      ${FRAG_COMMON}
      ${GLSL_WAVES}
      void main(){
        float depth=mix(runup(vW.z,uTime),vP.y,smoothstep(.5,5.,vS))-bedY(vS);if(depth<.002)discard;
        vec3 V=cameraPosition-vP;float D=length(V);V/=D;
        vec3 rp=ripple(vP.xz,mix(.42,.10,smoothstep(20.,500.,D))*mix(.35,1.,smoothstep(0.,1.2,depth)));
        vec3 N=normalize(vN+vec3(rp.x,0.,rp.z));
        float f=fract(vW.x+.5)-.5,g=vW.y;
        // colour of the water column: clear shallows, turquoise lagoon, deep blue
        vec3 deep=vec3(.006,.066,.115),mid=vec3(.022,.235,.265),shal=vec3(.125,.43,.385);
        float k=1.-exp(-depth*.42);
        vec3 body=mix(shal,mid,smoothstep(0.,.45,k));body=mix(body,deep,smoothstep(.45,.98,k));
        float patchy=fbm2(vP.xz*.03);body*=.78+.45*patchy;
        // seagrass and coral heads seen through the lagoon
        float reef=smoothstep(.52,.62,fbm2(vP.xz*.085+9.))*smoothstep(12.,26.,vS)*smoothstep(120.,60.,vS);body=mix(body,body*vec3(.42,.52,.50)+vec3(.012,.018,.004),reef*.75);
        // light shining through thin crests
        float back=pow(max(dot(-V,normalize(uSun+vec3(0.,-.25,0.))),0.),2.);
        float thin=smoothstep(.15,1.,vP.y)*smoothstep(-.3,0.,f);
        body+=vec3(.05,.42,.36)*thin*(.35+back*1.3);
        body*=uAmb;
        vec3 col=shade(N,V,body,180.);
        // ---- foam
        vec2 q=vP.xz;float big=fbm2(q*.22+vec2(uTime*.03,0.));
        float lace=1.-abs(fbm2(q*1.1+vec2(0.,uTime*.12))*2.-1.);float fine=fbm2(q*4.2-uTime*.1);
        float tex=lace*.65+fine*.5;
        float brk=smoothstep(30.,20.,vS+(big-.5)*16.)*smoothstep(-1.,5.,vS);   // surf zone
        float front=smoothstep(-.13,-.05,f)*smoothstep(.09,.0,f)*brk*g;        // tumbling lip
        float trail=smoothstep(-.02,.03,f)*pow(max(0.,1.-f*2.),1.6)*brk;       // carpet left behind
        float edge=smoothstep(.085,.0,depth)*step(vS,6.);                       // swash line
        float sheet=smoothstep(7.,-3.,vS)*.42;
        float fo=smoothstep(.62,1.02,front*.72+tex*.62)*step(.02,front);
        fo=max(fo,smoothstep(1.08,1.42,trail*.72+tex)*.9);
        fo=max(fo,smoothstep(1.06,1.34,sheet+tex)*.8);
        fo=max(fo,edge*smoothstep(.35,.7,tex)*.95);
        float cap=smoothstep(30.,80.,vS)*smoothstep(400.,80.,D)*smoothstep(.70,.80,big)*smoothstep(-.1,0.,f)*smoothstep(.12,.02,f);
        fo=max(fo,cap*smoothstep(.55,.8,tex)*.7);
        if(vS<90.)for(int i=0;i<12;i++){float rl=length(q-uRocks[i].xy)-uRocks[i].z;if(rl<6.){float sz=.45+uRocks[i].z*.34,w=sz*(1.+(big-.5)*1.1+.28*sin(uTime*1.25+float(i)*2.3));fo=max(fo,(1.-smoothstep(0.,w,rl))*smoothstep(.40,.86,tex+.42*(1.-smoothstep(0.,w*.5,rl))));}}
        fo=clamp(fo,0.,1.);
        float lit=.55+.5*max(dot(normalize(N+vec3(0.,.6,0.)),uSun),0.);
        // tiny sun glitter
        float gl=pow(max(dot(reflect(-V,normalize(N+vec3(rp.z,0.,rp.x)*.8)),uSun),0.),420.)*smoothstep(300.,20.,D);col+=uSunC*gl*3.;
        vec3 foam=mix(uHor*.5,vec3(1.)*(uSunC*.35+.62)*uAmb,.75)*lit*(.66+.42*smoothstep(.35,.95,tex));
        col=mix(col,foam,fo);
        float alpha=1.-exp(-depth*2.1);alpha=max(alpha,.16*smoothstep(0.,.03,depth));
        alpha=max(alpha,fo);alpha=max(alpha,smoothstep(.55,.95,1.-max(dot(N,V),0.))*.7*smoothstep(0.,.08,depth));
        vec3 vd=-V;vd.y=max(vd.y,0.);
        col=mix(col,skyCol(normalize(vec3(vd.x,.012,vd.z))),1.-exp(-pow(D/900.,1.6)));col=fogMix(col,D);alpha=max(alpha,smoothstep(.5,1.,uFogD*D));alpha*=mix(1.,smoothstep(.0,.022,depth),smoothstep(60.,20.,D)*step(vS,8.));
        gl_FragColor=vec4(col,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  for (let g = 0; g < SEG; g++) {
    const sa = [], pos = [], idx = [];
    for (let i = 0; i <= PER; i++) for (const s of rings) {
      const a = -Math.PI + (g + i / PER) / SEG * Math.PI * 2, r = shoreR(a) + s; sa.push(s, a); pos.push(Math.cos(a) * r, 0, Math.sin(a) * r);
    }
    const n = rings.length;
    for (let i = 0; i < PER; i++) for (let k = 0; k < n - 1; k++) { const a = i * n + k; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('sa', new THREE.Float32BufferAttribute(sa, 2)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, mat); m.renderOrder = 2; group.add(m);
  }
  return group;
}

export function makePonds(normals) { const G = new THREE.Group(); G.add(makePond(normals, OASIS), makePond(normals, LAGOON)); return G; }
function makePond(normals, { x, z, k, turn }) {
  const pts = [], idx = [], N = 72; pts.push(0, 0, 0);
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, r = k * pondEdge(a + turn) + 2.5; pts.push(Math.cos(a) * r, 0, Math.sin(a) * r); idx.push(0, 1 + (i + 1) % N, 1 + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, uniforms: { ...sky, uN: { value: normals }, uAt: { value: new THREE.Vector4(x, z, k, turn) } },
    vertexShader: `varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: /* glsl */`varying vec3 vP;uniform vec4 uAt;${FRAG_COMMON}
      float edge(float a){return 25.+4.*sin(2.*a+1.)+2.2*sin(3.*a+4.)+sin(7.*a);}
      void main(){vec2 q=vP.xz-uAt.xy;float d=uAt.z*edge(atan(q.y,q.x)+uAt.w)-length(q);float t=smoothstep(-1.5,9.,d);
        vec3 V=normalize(cameraPosition-vP);vec3 N=ripple(vP.xz*1.6,.10);
        vec3 body=mix(vec3(.10,.42,.36),vec3(.01,.17,.17),t)*uAmb;
        vec3 c=shade(N,V,body,260.);
        c=fogMix(c,length(cameraPosition-vP));gl_FragColor=vec4(c,mix(.35,.93,t));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.position.set(x, POND_Y, z); m.renderOrder = 1; return m;
}
