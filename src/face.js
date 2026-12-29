// Her face and hands as something alive: blood under the skin where the light turns, a little sweat or rain on it, wet eyes that move in their sockets.
import * as THREE from 'three';
import { furNoise, lamp } from './hair.js';
import { wind, UNDER, RAISE } from './dress.js';
import { LINE, LINE_GLSL, PART } from './scalp.js';
/** warmth 0..1 (sun, running), wetness is shared with her clothes */
export const flush = { value: 0 };
/** the colour of her hair at the skin, for the scalp under it; w: 1, up to 2 for all colours */
export const hue = { value: new THREE.Vector4(.300, .172, .074, 1) };
const LIGHT = `
void RE_Skin(const in IncidentLight dl,const in vec3 P,const in vec3 N,const in vec3 E,const in vec3 Nc,const in PhysicalMaterial m,inout ReflectedLight r){RE_Direct_Physical(dl,P,N,E,Nc,m,r);
  float nl=dot(N,dl.direction),e=smoothstep(-.28,.02,nl)*(1.-smoothstep(.02,.40,nl));r.directDiffuse+=dl.color*m.diffuseColor*RECIPROCAL_PI*vec3(.25,.092,.050)*e*(1.-eyeK)*(1.-.88*hairK); /* light that went in beside the shadow and comes out red */
  vec3 H=normalize(dl.direction+E);r.directSpecular+=dl.color*.030*pow(max(0.,dot(N,H)),22.)*smoothstep(0.,.3,nl)*(1.-eyeK)*(1.+2.2*sheenK);}
#undef RE_Direct
#define RE_Direct RE_Skin`;
/* the picture has hair painted on it. Over it goes a matt scalp in the colour of the roots; the painted wisps outside the hairline become skin, and a few fine strokes grow over the line. hairK: how much scalp */
const SCALP = `if(eyeK<.5&&P.y>1.505){float d=hairD(P);float ear=smoothstep(1.634,1.626,P.y)*smoothstep(-.080,-.074,P.z)*smoothstep(-.024,-.029,P.z);if(d>-.024){float az=atan(P.x,P.z+.055),st=texture(uFur,vec3(az*4.7,d*6.,.31)).r;d+=.0045+(texture(uFur,P*5.).g-.5)*.007+(texture(uFur,vec3(az*1.6,.2,.7)).b-.5)*.004;vec3 b=diffuseColor.rgb,sk=mix(vec3(.700,.385,.232),vec3(.550,.287,.172),smoothstep(-.02,-.08,P.z));sk=mix(max(b,sk*.94),sk,smoothstep(-.005,.002,d));b=mix(b,sk,smoothstep(-.024,-.010,d)*(1.-ear*smoothstep(-.001,-.004,d)));
  vec3 q=uHue.rgb;if(uHue.a>1.){vec3 rb=clamp(abs(fract(.07+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);q=mix(q,mix(vec3(.20),rb*rb,.84)*.78,uHue.a-1.);}
  /* few strokes at first, then more; the tone under them comes later and slowly */
  float n=smoothstep(-.010,.018,d),w=smoothstep(1.04-n,1.36-n,st)*.58;hairK=smoothstep(.000,.026,d);float px=.002+(uPart.x-.002)*smoothstep(-.098,.018,P.z),pw=.0005+.0011*texture(uFur,P*17.).r,pk=min(1.,uPart.y)*smoothstep(.002,-.0006,abs(P.x-px)-pw)*max(smoothstep(-.105,-.085,P.z)*step(1.68,P.y),step(1.5,uPart.y));
  pk*=smoothstep(.001,.008,d);w=max(w,hairK*.90)*(1.-.78*pk);hairK*=1.-.6*pk;diffuseColor.rgb=mix(b*mix(1.,.86,pk),q*(.52+.46*st),w);}}`;
/* one skin from the chin to the toes: the pictures of head and body were painted in two shades and with shadows in them. What is fine in them stays */
const TONE = 'vec3(.600,.315,.198)', ONE = { face: `{float nk=smoothstep(1.545,1.490,P.y)*(1.-hairK),L=dot(diffuseColor.rgb,vec3(.30,.56,.14)),B=dot(texture2D(map,vMapUv,4.).rgb,vec3(.30,.56,.14));diffuseColor.rgb=mix(diffuseColor.rgb,${TONE}*clamp(L/max(B,.01),.90,1.08),nk);}`,
  bare: `{vec3 r=diffuseColor.rgb/vec3(.565,.291,.185);float ax=abs(P.x),ends=min(1.,smoothstep(.36,.50,ax)+smoothstep(.16,.08,P.y)),side=smoothstep(.055,.090,ax)*smoothstep(1.08,1.14,P.y)*(1.-ends);diffuseColor.rgb=${TONE}*(1.+(r-1.)*mix(.30*(1.-side),.85,ends));}`, body: '' };
function skin(m, key, face) {
  const uGaze = { value: new THREE.Vector2() }; m.onBeforeCompile = s => {
    lamp(s);
    Object.assign(s.uniforms, { uGaze, uFlush: flush, uHue: hue, uLine: { value: LINE }, uPart: PART, uDamp: wind.uDamp, uLap: wind.uLap, uFur: { value: furNoise() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying float vEye;uniform vec2 uGaze;vec3 look(vec3 p){float s=sin(uGaze.y),c=cos(uGaze.y);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);s=sin(uGaze.x);c=cos(uGaze.x);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvP=position;vEye=0.;' + (face ? 'if(uv.x>.206&&uv.x<.3205&&uv.y>.874&&uv.y<.990){vEye=1.;objectNormal=look(objectNormal);}' : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (face ? 'if(vEye>.5){vec3 ec=vec3(sign(position.x)*.0300,1.61267,.02927);transformed=ec+look(position-ec);}' : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying float vEye;uniform float uFlush,uDamp;uniform vec4 uHue;uniform highp sampler3D uFur;float eyeK,sheenK,irisK,hairK;' + (face ? LINE_GLSL : '') + (key === 'bare' ? UNDER : ''))
      .replace('#include <map_fragment>', `#include <map_fragment>
        eyeK=step(.5,vEye);irisK=0.;hairK=0.;vec3 P=vP;${face ? SCALP : ''}${ONE[key]}vec4 nz=texture(uFur,P*7.),np=texture(uFur,P*23.);float X=abs(P.x);
        ${face ? `if(eyeK>.5){vec2 q=(vMapUv-vec2(.2628,.9310))/.0185;float r=length(q),an=atan(q.y,q.x);irisK=smoothstep(1.08,.92,r);
          // grey-green, darker at its edge, lighter towards the light; the pupil is black. The painted highlight of the picture goes
          vec3 ir=mix(vec3(.082,.078,.044),vec3(.030,.044,.039),smoothstep(.45,.95,r))*(.72+.45*(.5+.5*sin(an*31.+sin(an*13.)*2.)))*(1.+.55*smoothstep(.3,-.8,q.y*-1.));ir=mix(ir,vec3(.012,.016,.016),smoothstep(.80,1.02,r));ir=mix(ir,vec3(.002),smoothstep(.47,.38,r));
          vec3 wh=mix(diffuseColor.rgb,vec3(.46,.425,.40),.70);wh=mix(wh,vec3(.50,.27,.22),smoothstep(1.9,3.3,r)*.45);diffuseColor.rgb=mix(wh,ir,irisK);
          float dy=P.y-1.6127;diffuseColor.rgb*=mix(.40,1.,smoothstep(.0085,.0005,dy)); // in the shade of lid and lashes
        }else{
          float cheek=exp(-(pow((X-.040)/.020,2.)+pow((P.y-1.575)/.020,2.)))*step(.0,P.z),nose=exp(-(pow(X/.014,2.)+pow((P.y-1.582)/.014,2.)))*step(.05,P.z),lip=smoothstep(.10,.22,diffuseColor.r-diffuseColor.g*1.35)*smoothstep(.030,.022,X)*step(1.530,P.y)*step(P.y,1.566);
          diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,.82,.78),clamp(cheek*(.32+.60*uFlush)+nose*(.28+.4*uFlush),0.,1.));
          float fr=smoothstep(.80,.92,np.r)*(cheek*.8+nose*.6);diffuseColor.rgb*=1.-fr*.22; /* freckles: she has been here for a while */ sheenK=lip*.9;}` : ''}
        if(eyeK<.5){diffuseColor.rgb*=.96+.08*nz.g;sheenK=max(sheenK,max(uDamp,uFlush*.6)*(.4+.6*smoothstep(.45,.7,nz.r)));sheenK*=1.-hairK;diffuseColor.rgb*=1.-.12*uDamp;${key === 'bare' ? 'float so=smoothstep(.030,.004,P.y+(np.r-.5)*.028)*(.35+.65*smoothstep(.35,.62,np.b));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.385,.245),so*.62*(1.-.85*uDamp));sheenK*=1.-so;{float un=under_(vP);diffuseColor.rgb*=un;sheenK*=un;}' : ''}}`)
      .replace('#include <normal_fragment_maps>', key === 'bare' ? THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale*(1.-.9*smoothstep(.070,.100,abs(vP.x))*step(abs(vP.x),.24)*smoothstep(1.12,1.18,vP.y)*smoothstep(1.42,1.36,vP.y));') : '#include <normal_fragment_maps>' + (face ? '\nnormal=normalize(mix(normal,nonPerturbedNormal,hairK));' : '')) // an old crease beside her chest
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=eyeK>.5?mix(.22,.07,irisK):clamp(roughness*(.90+.24*np.g)-.20*sheenK+.3*hairK,.2,1.);')
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>' + LIGHT)
      .replace('#include <opaque_fragment>', `if(eyeK>.5){vec3 e=normalize(vNormal),E=normalize(vViewPosition),R=reflect(-E,e);R=normalize((vec4(R,0.)*viewMatrix).xyz);vec3 sky=vec3(0.);
        #ifdef USE_ENVMAP
        sky=textureCubeUV(envMap,normalize(vec3(R.x,max(R.y,.15),R.z)),.05).rgb;
        #endif
        float hz=R.y+.04*sin(atan(R.x,R.z)*11.);outgoingLight+=sky*smoothstep(.18,.55,hz)*(.055+.5*pow(1.-saturate(dot(e,E)),3.));
        #if NUM_DIR_LIGHTS>0
        {vec3 H=normalize(directionalLights[0].direction*vec3(.6,1.,1.)+E*1.15);float g=max(0.,dot(e,H));outgoingLight+=directionalLights[0].color*smoothstep(.982,.994,g)*.55;}
        #endif
      }
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'skin' + key; return uGaze;
}
export const wearFace = m => { m.roughness = .60; return skin(m, 'face', true); };
export const wearSkin = m => skin(m, 'body', false);
/** her skin below the neck, with a navel: a small upright hollow, dark inside, its lower rim in the light */
export const wearBare = m => { const r = skin(m, 'bare', false), old = m.onBeforeCompile; m.onBeforeCompile = (s, g) => { old(s, g); s.uniforms.uSeat = wind.uSeat; s.uniforms.uHigh = wind.uHigh; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;uniform float uSeat,uHigh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest=position;' + RAISE + 'transformed-=normal*(.024*uSeat*smoothstep(.66,.76,position.y)*smoothstep(.985,.95,position.y)*smoothstep(.03,-.03,position.z)*step(abs(position.x),.24));');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <opaque_fragment>', `{vec2 nv=(vRest.xy-vec2(0.,NAVEL))/vec2(.0058,.0084);float nd=length(nv),front=step(.02,vRest.z);outgoingLight*=1.-front*(.62*smoothstep(1.,.25,nd)*(1.-.35*smoothstep(-.2,-.9,nv.y))+.10*smoothstep(2.6,1.,nd));outgoingLight*=1.+front*.10*smoothstep(.5,.0,abs(nd-1.25))*step(nv.y,0.);}\n#include <opaque_fragment>`.replace('NAVEL', '1.0870')); }; return r; };
