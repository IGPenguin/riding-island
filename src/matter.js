// What things are made of: bone, field stone, canvas, straw. One picture of noise gives them all their stains, grain and small bumps.
import * as THREE from 'three';
import { noiseTex } from './shade.js';
import { grain } from './grain.js';
/** a surface that has been outside for years. `code` works on q (the colour); a..d are noise from coarse to fine, e runs along the height, vR is the place in the world, vL in the model */
export function matter(key, o, code, bump = .4, f = 7) {
  const m = new THREE.MeshStandardMaterial({ roughness: .9, vertexColors: true, ...o }); m.onBeforeCompile = s => {
    s.uniforms.uNo = { value: noiseTex() }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR,vRn,vL;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
mat4 mm=modelMatrix*instanceMatrix;
#else
mat4 mm=modelMatrix;
#endif
vR=(mm*vec4(position,1.)).xyz;vRn=normalize(mat3(mm)*normal);vL=position;`);
    const lumpy = bump > 0; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR,vRn,vL;uniform sampler2D uNo;float mz(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(uNo,(i+f*f*(3.-2.*f)+.5)/256.,-9.).r;}float m3(vec3 p){vec3 w=abs(vRn)+.05;w/=w.x+w.y+w.z;return mz(p.yz)*w.x+mz(p.zx+17.)*w.y+mz(p.xy+31.)*w.z;}')
      .replace('#include <color_fragment>', `#include <color_fragment>\n{float a=m3(vR*.9+3.),b=m3(vR*3.3+7.),c=m3(vR*11.),d=m3(vR*29.+3.),e=m3(vR*vec3(7.,.8,7.));vec3 q=diffuseColor.rgb;${code}diffuseColor.rgb=q;}`)
      .replace('#include <normal_fragment_maps>', !lumpy ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>\n{float fd=1.-smoothstep(5.,30.,length(vViewPosition));if(fd>0.){vec3 q=vR*${f.toFixed(2)};float a=m3(q),x=m3(q+vec3(.35,0.,0.)),y=m3(q+vec3(0.,.35,0.)),z=m3(q+vec3(0.,0.,.35));vec3 n=inverseTransformDirection(normal,viewMatrix);normal=normalize((viewMatrix*vec4(normalize(n-(vec3(x,y,z)-a)*${bump.toFixed(2)}*fd),0.)).xyz);}}`); };
  m.customProgramCacheKey = () => 'mt' + key; return m;
}
export const bone = () => matter('bone', { color: '#e0d5bc', side: THREE.DoubleSide, roughness: .86 }, 'float nr=1.-smoothstep(3.,16.,length(vViewPosition));q*=.58+.26*a+.18*b+.14*c;q=mix(q,q*vec3(.98,.80,.56),smoothstep(.40,.78,e*.6+b*.4)*.70);q=mix(q,vec3(dot(q,vec3(.34)))*vec3(1.03,1.02,.97),.55*smoothstep(.1,.9,vRn.y));q*=1.-.34*smoothstep(.52,.86,d*.55+c*.45);float cr=smoothstep(.035,.0,abs(m3(vR*vec3(4.1,2.2,4.1)+40.+c*.16)-.5))*smoothstep(.46,.62,b);q*=1.-.42*cr*nr;q=mix(q,vec3(.42,.30,.10)*(.6+.6*d),smoothstep(.66,.80,b*.45+c*.35+d*.2)*smoothstep(.0,.6,vRn.y+.2)*.5);q=mix(q,vec3(.24,.27,.15)*(.6+.6*c),(1.-smoothstep(.5,2.1,vR.y+b*1.1))*.70);', .95, 9);
export const fieldstone = () => matter('field', { color: '#b3a694' }, 'q*=.62+.34*b+.22*c+.18*d;q=mix(q,vec3(.40,.42,.27)*(.6+.6*c),smoothstep(.48,.80,a*.4+c*.3+d*.3)*smoothstep(-.3,.7,vRn.y+.4)*.5);q=mix(q,vec3(.66,.63,.55),smoothstep(.62,.86,b*.3+c*.4+d*.3)*.4);{float g=m3(vR*61.+5.);q*=.80+.40*g;q*=1.-.30*smoothstep(.62,.80,d);}', 1.15, 15);
export const cloth = color => matter('cloth', { color, side: THREE.DoubleSide, roughness: .96 }, 'float wv=.5+.5*sin(vL.x*620.)*sin(vL.z*620.);{float l=dot(q,vec3(.3,.6,.1));q=mix(q,vec3(l*1.15,l*1.02,l*.86),.20+.30*smoothstep(.40,.75,a*.6+b*.4));}q*=.74+.18*a+.18*b;q=mix(q,vec3(.30,.24,.16),.30*smoothstep(.55,.80,b*.5+c*.5));q*=1.-.16*(1.-smoothstep(1.,4.,length(vViewPosition)))*wv;q=mix(q,q*vec3(.80,.72,.60),smoothstep(.55,.85,b*.5+a*.5)*.5);', .42, 10);
export const straw = () => matter('straw', { side: THREE.DoubleSide, roughness: .85 }, 'q*=.72+.30*b+.22*d;', 0, 1);
export const wool = () => matter('wool', { color: '#ddcfb4', side: THREE.DoubleSide, roughness: 1 }, 'q*=.84+.16*b+.10*d;', 0, 1);
/** sawn or split wood that has seen some weather: silver where sun and rain reach it, warm underneath, damp and dark near the ground */
export const oldWood = (color, roughness = .88, painted = false) => { const c = new THREE.Color(color), l = Math.max(c.r, c.g, c.b); if (l < .62) c.multiplyScalar(Math.min(2.1, .62 / l)); return matter('wood', { color: c, roughness, side: THREE.DoubleSide, vertexColors: painted, map: grain(), bumpMap: grain(), bumpScale: 1.6 }, 'float l=dot(q,vec3(.3,.6,.1)),up=smoothstep(-.1,.9,vRn.y);q=mix(q,vec3(l)*vec3(1.10,1.06,.98),(.18+.42*up)*smoothstep(.25,.75,a*.5+c*.5));q*=.78+.24*b+.20*c;q=mix(q,q*vec3(.60,.50,.40),smoothstep(.56,.84,b*.6+a*.4)*.5);', 0); };
