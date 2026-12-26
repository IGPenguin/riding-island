// Her face and hands as something alive: blood under the skin where the light turns, a little sweat or rain on it, wet eyes that move in their sockets.
import * as THREE from 'three';
import { furNoise, lamp } from './hair.js';
import { wind } from './dress.js';
/** warmth 0..1 (sun, running), wetness is shared with her clothes */
export const flush = { value: 0 };
/** her dyed hair, for what is painted on her head: colour, and 1 (2: all colours) */
export const hue = { value: new THREE.Vector4() };
const LIGHT = `
void RE_Skin(const in IncidentLight dl,const in vec3 P,const in vec3 N,const in vec3 E,const in vec3 Nc,const in PhysicalMaterial m,inout ReflectedLight r){RE_Direct_Physical(dl,P,N,E,Nc,m,r);
  float nl=dot(N,dl.direction),e=smoothstep(-.42,.02,nl)*(1.-smoothstep(.02,.55,nl));r.directDiffuse+=dl.color*m.diffuseColor*RECIPROCAL_PI*vec3(.42,.135,.07)*e*(1.-eyeK)*(1.-.88*hairK); /* light that went in beside the shadow and comes out red */
  vec3 H=normalize(dl.direction+E);r.directSpecular+=dl.color*.030*pow(max(0.,dot(N,H)),22.)*smoothstep(0.,.3,nl)*(1.-eyeK)*(1.+2.2*sheenK);}
#undef RE_Direct
#define RE_Direct RE_Skin`;
/* the hue changes, light and dark of the painted strands stay. hairK: where the picture has hair, measured on it: rising from the ear to the forehead, falling behind the ear */
const DYED = `if(uHue.a>.5){vec3 b=diffuseColor.rgb;float L=dot(b,vec3(.30,.56,.14));vec3 q=uHue.rgb;if(uHue.a>1.5){float hu=.02+clamp((.035-P.z)*1.3,0.,.20);q=clamp(abs(fract(hu+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);q=mix(vec3(.20),q*q,.84)*.78;}diffuseColor.rgb=mix(b,q*(.22+L*3.6),hairK);}`;
function skin(m, key, face) {
  const uGaze = { value: new THREE.Vector2() }; m.onBeforeCompile = s => {
    lamp(s);
    Object.assign(s.uniforms, { uGaze, uFlush: flush, uHue: hue, uDamp: wind.uDamp, uFur: { value: furNoise() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying float vEye;uniform vec2 uGaze;vec3 look(vec3 p){float s=sin(uGaze.y),c=cos(uGaze.y);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);s=sin(uGaze.x);c=cos(uGaze.x);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvP=position;vEye=0.;' + (face ? 'if(uv.x>.206&&uv.x<.3205&&uv.y>.874&&uv.y<.990){vEye=1.;objectNormal=look(objectNormal);}' : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (face ? 'if(vEye>.5){vec3 ec=vec3(sign(position.x)*.0300,1.61267,.02927);transformed=ec+look(position-ec);}' : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying float vEye;uniform float uFlush,uDamp;uniform vec4 uHue;uniform highp sampler3D uFur;float eyeK,sheenK,irisK,hairK;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        eyeK=step(.5,vEye);irisK=0.;hairK=0.;vec3 P=vP;${face ? 'hairK=smoothstep(.0,.014,P.y-1.623-1.08*max(0.,P.z+.036)+2.3*max(0.,-.072-P.z)+.015*smoothstep(-.036,-.010,P.z));' : ''}${face ? DYED : ''}vec4 nz=texture(uFur,P*7.),np=texture(uFur,P*23.);float X=abs(P.x);
        ${face ? `if(eyeK>.5){vec2 q=(vMapUv-vec2(.2628,.9310))/.0185;float r=length(q),an=atan(q.y,q.x);irisK=smoothstep(1.08,.92,r);
          // grey-green, darker at its edge, lighter towards the light; the pupil is black. The painted highlight of the picture goes
          vec3 ir=mix(vec3(.082,.078,.044),vec3(.030,.044,.039),smoothstep(.45,.95,r))*(.72+.45*(.5+.5*sin(an*31.+sin(an*13.)*2.)))*(1.+.55*smoothstep(.3,-.8,q.y*-1.));ir=mix(ir,vec3(.012,.016,.016),smoothstep(.80,1.02,r));ir=mix(ir,vec3(.002),smoothstep(.47,.38,r));
          vec3 wh=mix(diffuseColor.rgb,vec3(.46,.425,.40),.70);wh=mix(wh,vec3(.50,.27,.22),smoothstep(1.9,3.3,r)*.45);diffuseColor.rgb=mix(wh,ir,irisK);
          float dy=P.y-1.6127;diffuseColor.rgb*=mix(.40,1.,smoothstep(.0085,.0005,dy)); // in the shade of lid and lashes
        }else{
          float cheek=exp(-(pow((X-.040)/.020,2.)+pow((P.y-1.575)/.020,2.)))*step(.0,P.z),nose=exp(-(pow(X/.014,2.)+pow((P.y-1.582)/.014,2.)))*step(.05,P.z),lip=smoothstep(.10,.22,diffuseColor.r-diffuseColor.g*1.35)*smoothstep(.030,.022,X)*step(1.530,P.y)*step(P.y,1.566);
          diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,.82,.78),clamp(cheek*(.32+.60*uFlush)+nose*(.28+.4*uFlush),0.,1.));
          float fr=smoothstep(.80,.92,np.r)*(cheek*.8+nose*.6);diffuseColor.rgb*=1.-fr*.22; /* freckles: she has been here for a while */ sheenK=lip*.9;}` : ''}
        if(eyeK<.5){diffuseColor.rgb*=.96+.08*nz.g;sheenK=max(sheenK,max(uDamp,uFlush*.6)*(.4+.6*smoothstep(.45,.7,nz.r)));diffuseColor.rgb*=1.-.12*uDamp;${key === 'bare' ? 'float so=smoothstep(.030,.004,P.y+(np.r-.5)*.028)*(.35+.65*smoothstep(.35,.62,np.b));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.385,.245),so*.62*(1.-.85*uDamp));sheenK*=1.-so;' : ''}}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=eyeK>.5?mix(.22,.07,irisK):clamp(roughness*(.90+.24*np.g)-.20*sheenK,.2,1.);')
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>' + (key === 'bare' ? LIGHT.replace('-.42,.02', '-.20,.02').replace('.02,.55', '.02,.30').replace('.42,.135,.07', '.19,.075,.043') : LIGHT))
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
/** the skin under her clothes: large, even planes, so the red in the shade stays a narrow line */
export const wearBare = m => skin(m, 'bare', false);
