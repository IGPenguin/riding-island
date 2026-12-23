// One air for the whole island. Every material three.js makes gets the same haze and mist as the sea and the sky, and the shadows of
// the drifting clouds: those are looked up once per corner of a triangle, not per pixel, so they cost next to nothing.
import * as THREE from 'three';
import { sky, GLSL_AIR } from './island.js';
import { SPREAD } from './clouds.js';
const C = THREE.ShaderChunk, own = { uAirG: sky.uAirG, uAirS: sky.uAirS, uAirM: sky.uAirM, uAirW: sky.uAirW, uAirN: sky.uAirN };
C.fog_pars_vertex = `#ifdef USE_FOG
varying vec3 vAir;varying vec2 vAirK;uniform vec4 uAirW;uniform sampler2D uAirN;
#endif`;
C.fog_vertex = `#ifdef USE_FOG
vAir=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;vAirK=vec2(1.);
#if __VERSION__ >= 300
{vec2 aw=vAir.xz+cameraPosition.xz;vAirK=vec2(1.-uAirW.w*smoothstep(.60,.80,textureLod(uAirN,(aw*3.4+uAirW.xy)*uAirW.z,1.).r),.25+1.5*textureLod(uAirN,(aw*17.+uAirW.xy*2.2)*uAirW.z,1.).g);}
#endif
#endif`;
C.fog_pars_fragment = `#ifdef USE_FOG
varying vec3 vAir;varying vec2 vAirK;uniform vec3 fogColor;uniform float fogDensity;${GLSL_AIR}
#endif`;
C.fog_fragment = `#ifdef USE_FOG
gl_FragColor.rgb=airOn(gl_FragColor.rgb,vAir,fogColor,fogDensity,vAirK.y);
#endif`;
C.lights_pars_begin = C.lights_pars_begin.replace('light.color = directionalLight.color;', `light.color = directionalLight.color;
#ifdef USE_FOG
light.color *= vAirK.x;
#endif`);
for (const k of ['basic', 'lambert', 'phong', 'standard', 'physical', 'toon', 'matcap', 'points', 'dashed', 'sprite', 'shadow']) Object.assign(THREE.ShaderLib[k].uniforms, own); // plain number arrays are handed on, not copied: one change reaches all
/** set by the weather: depth of the cloud shadows, where the sun stands, how far the clouds have come */
export function shadeBy(depth, S, drift) { const w = sky.uAirW.value, k = 760 / Math.max(.28, S.y); w[0] = S.x * k + drift.x; w[1] = S.z * k + drift.y; w[2] = 1 / SPREAD; w[3] = depth; }
