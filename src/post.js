// Final image: HDR scene, soft bloom, sun shafts through the palms, colour grade.
// A single dot of "less than no light" (some shader overshoots) used to be blurred into a dark disc at night: nothing below zero gets in.
import * as THREE from 'three';
import { sky } from './island.js';
/** the look of the hour, set by the weather: tint of shade, tint of light; colour, contrast, vignette, bloom */
export const grade = { uSh: { value: new THREE.Color(1, 1, 1) }, uLi: { value: new THREE.Color(1, 1, 1) }, uK: { value: new THREE.Vector4(1, 1, .3, .42) } };
export class Post {
  constructor(renderer) {
    this.r = renderer; this.can = this.on = renderer.capabilities.isWebGL2 && !!(renderer.extensions.get('EXT_color_buffer_float') || renderer.extensions.get('EXT_color_buffer_half_float')); const H = { type: THREE.HalfFloatType, depthBuffer: false };
    // k: how sharp the scene is drawn, as a share of the canvas. rich: glow and sun shafts, or only the grade. Neither changes what the shaders are built for, so a step up or down never builds them again
    this.k = 1; this.rich = true; this.dark = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.dark.needsUpdate = true;
    this.main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.q = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(4, 4, H)); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene(); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene.add(this.quad); this.sv = new THREE.Vector3(); this.sz = new THREE.Vector2();
    const M = (u, f) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f });
    this.bright = M({ t: { value: null }, px: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=clamp(texture2D(t,v+o*px).rgb,0.,6.);}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.2,l),1.);}');
    this.blur = M({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.19;vec2 o0=d*1.646,o1=d*4.733,o2=d*7.4;c+=(texture2D(t,v+o0).rgb+texture2D(t,v-o0).rgb)*.285+(texture2D(t,v+o1).rgb+texture2D(t,v-o1).rgb)*.105+(texture2D(t,v+o2).rgb+texture2D(t,v-o2).rgb)*.015;gl_FragColor=vec4(c,1.);}');
    this.rays = M({ t: { value: null }, s: { value: new THREE.Vector2() }, k: { value: 0 } }, 'uniform sampler2D t;uniform vec2 s;uniform float k;void main(){vec2 d=(s-v)*.80/16.;vec2 p=v+d*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=vec3(0.);float w=1.;for(int i=0;i<16;i++){vec2 e=step(abs(p-.5),vec2(.5));c+=min(texture2D(t,p).rgb,vec3(2.5))*w*e.x*e.y;w*=.926;p+=d;}gl_FragColor=vec4(c/16.*k,1.);}');
    this.final = M({ t: { value: null }, b: { value: null }, r: { value: null }, uNight: sky.uNight, uTime: sky.uTime, ...grade }, `uniform sampler2D t,b,r;uniform float uNight,uTime;uniform vec3 uSh,uLi;uniform vec4 uK;void main(){vec3 c=max(texture2D(t,v).rgb,0.)+texture2D(b,v).rgb*uK.w+texture2D(r,v).rgb;
      const vec3 W=vec3(.25,.6,.15);float l=dot(c,W);
      // colour: dull things gain most, what is already strong stays as it is
      float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),has=(mx-mn)/(mx+.02);c=max(vec3(0.),mix(vec3(l),c,1.+(uK.x-1.)*(1.6-1.3*has)));
      // deeper shade (light parts are left alone, so nothing white burns out), cool in the dark and warm in the light
      c*=pow(clamp(l/.20,1e-3,1.),uK.y-1.);c*=mix(uSh,uLi,smoothstep(.03,.75,l));
      // the eye at night: colour fades and turns to silver, but a fire keeps its own
      float cool=1.-smoothstep(.04,.40,c.r-c.b);c=mix(c,l*vec3(.66,.90,1.42),uNight*.50*cool*(1.-.45*smoothstep(.15,.9,l)));
      vec2 ed=v-.5;c*=1.-dot(ed,ed)*uK.z;
      gl_FragColor=vec4(c,1.);
      // film: the usual curve washes strong light out to cream, so half of it is done colour by colour, which keeps a sunset orange
      #ifdef TONE_MAPPING
      gl_FragColor.rgb=mix(toneMapping(c),saturate(RRTAndODTFit(c*toneMappingExposure/.6)),.55);
      #endif
      gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*gl_FragColor.rgb*(3.-2.*gl_FragColor.rgb),.10);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(uTime)*vec2(47.,17.),vec2(.06711056,.00583715))))-.5)*.014;}`);
  }
  size() { const s = this.r.getDrawingBufferSize(this.sz); if (!this.on) return; s.multiplyScalar(this.k).round(); this.main.setSize(s.x, s.y); this.q.forEach(q => q.setSize(Math.max(2, s.x >> 2), Math.max(2, s.y >> 2))); this.bright.uniforms.px.value.set(1 / s.x, 1 / s.y); this.r.properties.get(this.main).__ignoreDepthValues = true; /* nobody reads the depth afterwards: a phone need not write it to memory, four samples a pixel */ }
  pass(m, out) { this.quad.material = m; this.r.setRenderTarget(out); this.r.render(this.scene, this.cam); }
  render(scene, cam) {
    const r = this.r; cam.updateMatrixWorld(); sky.uEye.value.setFromMatrix4(cam.matrixWorld); { const s = this.on ? this.sz.set(this.main.width, this.main.height) : r.getDrawingBufferSize(this.sz), h = Math.tan(cam.fov * Math.PI / 360) / cam.zoom; sky.uPx.value.set(1 / s.x, 1 / s.y, h * cam.aspect, h); } this.sky?.paint(cam); if (!this.on) { r.setRenderTarget(null); r.render(scene, cam); return; }
    r.setRenderTarget(this.main); r.render(scene, cam); const [a, b, c] = this.q, sh = r.shadowMap.autoUpdate, u = this.final.uniforms; r.shadowMap.autoUpdate = false; u.t.value = this.main.texture; u.b.value = u.r.value = this.dark; if (!this.rich) { this.pass(this.final, null); r.shadowMap.autoUpdate = sh; return; }
    this.bright.uniforms.t.value = this.main.texture; this.pass(this.bright, a); const sv = this.sv.copy(sky.uSun.value).multiplyScalar(1000).add(cam.position).project(cam), f = sv.z < 1 ? Math.max(0, 1 - Math.max(0, Math.hypot(sv.x, sv.y) - .9) / .7) * (1 - .95 * Math.min(1, sky.uCloud.value * 1.15)) : 0; /* nor under a closed sky */
    if (f > .002) { this.rays.uniforms.t.value = a.texture; this.rays.uniforms.s.value.set(sv.x * .5 + .5, sv.y * .5 + .5); this.rays.uniforms.k.value = f * .75 * (1 - sky.uNight.value * .7); this.pass(this.rays, c); u.r.value = c.texture; } // no shafts with the sun behind
    for (const w of [1, 2.2]) { this.blur.uniforms.t.value = a.texture; this.blur.uniforms.d.value.set(w / a.width, 0); this.pass(this.blur, b); this.blur.uniforms.t.value = b.texture; this.blur.uniforms.d.value.set(0, w / a.height); this.pass(this.blur, a); }
    u.b.value = a.texture; this.pass(this.final, null); r.shadowMap.autoUpdate = sh;
  }
}
