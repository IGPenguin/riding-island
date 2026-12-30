// One air for the whole island. Every material three.js makes gets the same haze and mist as the sea and the sky, and the shadows of
// the drifting clouds: those are looked up once per corner of a triangle, not per pixel, so they cost next to nothing.
import * as THREE from 'three';
import { sky, GLSL_AIR } from './island.js';
import { SPREAD } from './clouds.js';
const uSunMap = { value: null }, uSunN = { value: 1 }, C = THREE.ShaderChunk, own = { uAirG: sky.uAirG, uAirS: sky.uAirS, uAirM: sky.uAirM, uAirW: sky.uAirW, uAirN: sky.uAirN, uSunMap, uSunN };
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
// Shadows: three reads sixteen spots of the map per pixel and compares each by hand. The graphics card can compare and blend four at a time, so four looks at the depth itself
// give the very same soft edge (weights 1-f, 1, 1, f both ways). Lamps that are off or too far away are not worked out at all: most of the day that is three times the light for nothing.
C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];', `uniform highp sampler2DShadow uSunMap;uniform float uSunN;
float sunShadow(vec4 c,float bias){vec3 p=c.xyz/c.w;p.z+=bias;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;
vec2 u=p.xy*uSunN,f=fract(u+.5),b=u-f,w0=2.-f,w1=1.+f,q=(b-1.+1./w0)/uSunN,r=(b+1.+f/w1)/uSunN;
return (texture(uSunMap,vec3(q,p.z))*w0.x*w0.y+texture(uSunMap,vec3(r.x,q.y,p.z))*w1.x*w0.y+texture(uSunMap,vec3(q.x,r.y,p.z))*w0.x*w1.y+texture(uSunMap,vec3(r,p.z))*w1.x*w1.y)/9.;}`);
C.lights_fragment_begin = C.lights_fragment_begin.replace('pointLight = pointLights[ i ];', 'pointLight = pointLights[ i ];\nif ( pointLight.color.r > 0.0 ) {').replace(/(getPointShadow\([^;]*;\s*#endif\s*)(RE_Direct\([^;]*;)/, '$1if ( directLight.visible ) $2\n}')
  .replace(/getShadow\( directionalShadowMap\[ i \], [^)]*vDirectionalShadowCoord\[ i \] \)/, 'sunShadow( vDirectionalShadowCoord[ i ], SUN_BIAS )');
// Ground and grass throw no shadow themselves, so theirs may begin right at the hoof. Everything else needs the small gap, or it would shade itself.
C.shadowmap_pars_fragment = `#ifdef TOUCHES\n#define SUN_BIAS 0.\n#else\n#define SUN_BIAS directionalLightShadow.shadowBias\n#endif\n` + C.shadowmap_pars_fragment;
C.shadowmap_vertex = C.shadowmap_vertex.replace('directionalLightShadows[ i ].shadowNormalBias', 'directionalLightShadows[ i ].shadowNormalBias * SUN_LIFT');
C.shadowmap_pars_vertex = `#ifdef TOUCHES\n#define SUN_LIFT 0.\n#else\n#define SUN_LIFT 1.\n#endif\n` + C.shadowmap_pars_vertex;
/** the picture the lamp takes: its depth is what the shaders read, in 16 bits (2 mm steps) */
export function sunMap(shadow) { const n = shadow.mapSize.x, d = new THREE.DepthTexture(n, n, THREE.UnsignedShortType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; shadow.map = new THREE.WebGLRenderTarget(n, n, { format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: d }); shadow.map.texture.name = 'sun'; uSunMap.value = d; uSunN.value = n; shadow.camera.updateProjectionMatrix(); /* three does this only when it makes the map itself */ }
for (const k of ['basic', 'lambert', 'phong', 'standard', 'physical', 'toon', 'matcap', 'points', 'dashed', 'sprite', 'shadow']) Object.assign(THREE.ShaderLib[k].uniforms, own); // plain number arrays are handed on, not copied: one change reaches all
/** the camera turns every lamp's place into its own view, and every shader is told, also of lamps that are out (their place is never read): those keep still. After the first picture */
export function quiet(r, scene) { let L = null; scene.traverse(o => { L ||= o.material && !Array.isArray(o.material) && r.properties.get(o.material).uniforms?.pointLights?.value; }); for (const q of L || []) { const p = q.position, was = p.applyMatrix4; p.applyMatrix4 = function (m) { return q.color.r > 0 ? was.call(this, m) : this.set(0, 0, 0); }; } }
/** set by the weather: depth of the cloud shadows, where the sun stands, how far the clouds have come */
export function shadeBy(depth, S, drift) { const w = sky.uAirW.value, k = 760 / Math.max(.28, S.y); w[0] = S.x * k + drift.x; w[1] = S.z * k + drift.y; w[2] = 1 / SPREAD; w[3] = depth; }
