// Final image: HDR scene, soft bloom, sun shafts through the palms, colour grade.
// A single dot of "less than no light" (some shader overshoots) used to be blurred into a dark disc at night: nothing below zero gets in.
import * as THREE from 'three';
import { sky } from './island.js';
/** the look of the hour, set by the weather: tint of shade, tint of light; colour, contrast, vignette, bloom */
export const grade = { uSh: { value: new THREE.Color(1, 1, 1) }, uLi: { value: new THREE.Color(1, 1, 1) }, uK: { value: new THREE.Vector4(1, 1, .3, .42) } };
/** light without transparency in half the memory: can this card draw into it, edges smoothed? */
const slim = r => { const g = r.getContext(), b = g.createRenderbuffer(), f = g.createFramebuffer(); if (!r.extensions.get('EXT_color_buffer_float')) return false; g.bindRenderbuffer(g.RENDERBUFFER, b); g.renderbufferStorageMultisample(g.RENDERBUFFER, 4, g.R11F_G11F_B10F, 4, 4); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, b); const ok = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE && !g.getError(); g.bindFramebuffer(g.FRAMEBUFFER, null); g.bindRenderbuffer(g.RENDERBUFFER, null); g.deleteFramebuffer(f); g.deleteRenderbuffer(b); return ok; };
export class Post {
  constructor(renderer) {
    this.r = renderer; this.can = this.on = renderer.capabilities.isWebGL2 && !!(renderer.extensions.get('EXT_color_buffer_float') || renderer.extensions.get('EXT_color_buffer_half_float')); const S = this.slim = this.on && slim(renderer) ? { internalFormat: 'R11F_G11F_B10F', format: 'RGB' } : {}, H = { type: THREE.HalfFloatType, depthBuffer: false, ...S };
    // k: how sharp the scene is drawn, as a share of the canvas. rich: glow and sun shafts, or only the grade. Neither changes what the shaders are built for, so a step up or down never builds them again
    this.k = 1; this.rich = true; this.dark = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.dark.needsUpdate = true;
    this.main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, ...S }); this.q = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(4, 4, H)); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene(); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene.add(this.quad); this.sv = new THREE.Vector3(); this.sz = new THREE.Vector2();
    const M = (u, f) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f });
    this.bright = M({ t: { value: null }, px: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=clamp(texture2D(t,v+o*px).rgb,0.,6.);}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.2,l),1.);}');
    this.blur = M({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.19;vec2 o0=d*1.646,o1=d*4.733,o2=d*7.4;c+=(texture2D(t,v+o0).rgb+texture2D(t,v-o0).rgb)*.285+(texture2D(t,v+o1).rgb+texture2D(t,v-o1).rgb)*.105+(texture2D(t,v+o2).rgb+texture2D(t,v-o2).rgb)*.015;gl_FragColor=vec4(c,1.);}');
    this.rays = M({ t: { value: null }, s: { value: new THREE.Vector2() }, k: { value: 0 } }, 'uniform sampler2D t;uniform vec2 s;uniform float k;void main(){vec2 d=(s-v)*.80/16.;vec2 p=v+d*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=vec3(0.);float w=1.;for(int i=0;i<16;i++){vec2 e=step(abs(p-.5),vec2(.5));c+=min(texture2D(t,p).rgb,vec3(2.5))*w*e.x*e.y;w*=.926;p+=d;}gl_FragColor=vec4(c/16.*k,1.);}');
    this.final = M({ t: { value: null }, uDot: { value: new THREE.Vector3() }, b: { value: null }, r: { value: null }, uSunScr: { value: new THREE.Vector3(.5, .5, 0) }, uSunC: sky.uSunC, uRain: sky.uRain, uNight: sky.uNight, uTime: sky.uTime, ...grade }, `uniform vec3 uDot;
      // drawn with fewer dots than it is shown with: the edges get back what the stretching took (after AMD's RCAS), never beyond what lies next to them
      vec3 th(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}
      vec3 crisp(sampler2D t,vec2 v){vec3 e=max(texture2D(t,v).rgb,0.);if(uDot.z<.01)return e;e=th(e);vec3 n=th(max(texture2D(t,v+vec2(0.,uDot.y)).rgb,0.)),s=th(max(texture2D(t,v-vec2(0.,uDot.y)).rgb,0.)),w=th(max(texture2D(t,v-vec2(uDot.x,0.)).rgb,0.)),o=th(max(texture2D(t,v+vec2(uDot.x,0.)).rgb,0.));
        vec3 lo=min(min(n,s),min(w,o)),hi=max(max(n,s),max(w,o)),a=lo/max(4.*hi,1e-4),q=(1.-hi)/min(4.*lo-4.,-1e-4),l=max(-a,q);float k=clamp(max(l.r,max(l.g,l.b)),-.1875,0.)*uDot.z;e=clamp((k*(n+s+w+o)+e)/(4.*k+1.),0.,.995);return e/(1.-max(e.r,max(e.g,e.b)));}
      uniform sampler2D t,b,r;uniform float uNight,uTime,uRain;uniform vec3 uSh,uLi,uSunScr,uSunC;uniform vec4 uK;void main(){vec3 raw=crisp(t,v),bl=texture2D(b,v).rgb,c=raw+bl*uK.w+texture2D(r,v).rgb;
      // subtle optical sun-glare halo and faint warm lens ghost when looking toward a clear sun (0 extra passes)
      if(uSunScr.z>.005){vec2 ds=v-uSunScr.xy,g1=v-(1.-uSunScr.xy),g2=v-mix(uSunScr.xy,vec2(.5),1.55);float d0=length(ds),gl=exp(-d0*4.8)*.16+exp(-d0*14.)*.22;float gh=smoothstep(.24,.04,length(g1))*.038+smoothstep(.12,.02,length(g2))*.030;c+=uSunC*(gl+gh*vec3(1.15,.92,.72))*uSunScr.z;}
      // gentle rain mist along the outer edge of the lens during heavy rain
      vec2 ed=v-.5;float er=dot(ed,ed);if(uRain>.15){float rk=smoothstep(.14,.38,er)*smoothstep(.15,.9,uRain);float drop=fract(sin(dot(floor(v*vec2(58.,34.)+vec2(0.,uTime*1.4)),vec2(127.1,311.7)))*43758.5453);c=mix(c,c*.88+bl*.22+vec3(.025,.032,.040)*(1.-uNight*.7),rk*(.26+.18*smoothstep(.72,.96,drop)));}
      const vec3 W=vec3(.25,.6,.15);float l=dot(c,W);
      // colour: dull things gain most, what is already strong stays as it is
      float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),has=(mx-mn)/(mx+.02);c=max(vec3(0.),mix(vec3(l),c,1.+(uK.x-1.)*(1.6-1.3*has)));
      // deeper shade (light parts are left alone, so nothing white burns out), cool in the dark and warm in the light
      c*=pow(clamp(l/.20,1e-3,1.),uK.y-1.);c*=mix(uSh,uLi,smoothstep(.03,.75,l));
      // subtle local micro-clarity on sunlit midtones using the already-sampled blur buffer
      c=max(vec3(0.),c+(raw-bl)*.045*(1.-uNight*.65)*smoothstep(.02,.18,l)*(1.-smoothstep(.85,1.8,l)));
      // the eye at night: colour fades and turns to silver, but a fire keeps its own
      float cool=1.-smoothstep(.04,.40,c.r-c.b);c=mix(c,l*vec3(.66,.90,1.42),uNight*.50*cool*(1.-.45*smoothstep(.15,.9,l)));
      c*=1.-er*uK.z;
      gl_FragColor=vec4(c,1.);
      // film: the usual curve washes strong light out to cream, so half of it is done colour by colour, which keeps a sunset orange
      #ifdef TONE_MAPPING
      gl_FragColor.rgb=mix(toneMapping(c),saturate(RRTAndODTFit(c*toneMappingExposure/.6)),.55);
      #endif
      gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*gl_FragColor.rgb*(3.-2.*gl_FragColor.rgb),.10);
      #include <colorspace_fragment>
      {vec2 e=(v-vec2(.5,.55))/vec2(.7071,.7778);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.0157,.0941,.1333),.30*clamp((length(e)-.58)/.57,0.,1.));}
      gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(uTime)*vec2(47.,17.),vec2(.06711056,.00583715))))-.5)*.014;}`);
  }
  size() { const s = this.r.getDrawingBufferSize(this.sz); if (!this.on) return; s.multiplyScalar(this.k).round(); this.main.setSize(s.x, s.y); this.q.forEach(q => q.setSize(Math.max(2, s.x >> 2), Math.max(2, s.y >> 2))); this.bright.uniforms.px.value.set(1 / s.x, 1 / s.y); this.final.uniforms.uDot.value.set(1 / s.x, 1 / s.y, this.k < 1 ? Math.min(.6, (1 / this.k - 1) * 3.5) : 0); this.r.properties.get(this.main).__ignoreDepthValues = true; /* nobody reads the depth afterwards: a phone need not write it to memory, four samples a pixel */ }
  /** looks a dot makes at an edge: 2 or 4. Leaves need them too, so never none */
  smooth(n) { if (this.main.samples === n) return; this.main.samples = n; this.main.dispose(); this.size(); }
  /** nobody is looking: the big pictures go, and are made again by the next one drawn */
  rest() { this.main.dispose(); for (const q of this.q) q.dispose(); }
  pass(m, out) { this.quad.material = m; this.r.setRenderTarget(out); this.r.render(this.scene, this.cam); }
  render(scene, cam) {
    const r = this.r; cam.updateMatrixWorld(); sky.uEye.value.setFromMatrix4(cam.matrixWorld); { const s = this.on ? this.sz.set(this.main.width, this.main.height) : r.getDrawingBufferSize(this.sz), h = Math.tan(cam.fov * Math.PI / 360) / cam.zoom; sky.uPx.value.set(1 / s.x, 1 / s.y, h * cam.aspect, h); } this.sky?.paint(cam); if (!this.on) { r.setRenderTarget(null); r.render(scene, cam); return; }
    r.setRenderTarget(this.main); r.render(scene, cam); const [a, b, c] = this.q, sh = r.shadowMap.autoUpdate, u = this.final.uniforms; r.shadowMap.autoUpdate = false; u.t.value = this.main.texture; u.b.value = u.r.value = this.dark; u.uSunScr.value.z = 0; if (!this.rich) { this.pass(this.final, null); r.shadowMap.autoUpdate = sh; return; }
    this.bright.uniforms.t.value = this.main.texture; this.pass(this.bright, a); const sv = this.sv.copy(sky.uSun.value).multiplyScalar(1000).add(cam.position).project(cam), f = sv.z < 1 ? Math.max(0, 1 - Math.max(0, Math.hypot(sv.x, sv.y) - .9) / .7) * (1 - .95 * Math.min(1, sky.uCloud.value * 1.15)) : 0; /* nor under a closed sky */
    if (f > .002) { const sx = sv.x * .5 + .5, sy = sv.y * .5 + .5, clearSun = f * (1 - sky.uNight.value) * Math.max(0, Math.min(1, sky.uSun.value.y * 5 + .15)); u.uSunScr.value.set(sx, sy, clearSun * (1 - sky.uRain.value * .8)); this.rays.uniforms.t.value = a.texture; this.rays.uniforms.s.value.set(sx, sy); this.rays.uniforms.k.value = f * .75 * (1 - sky.uNight.value * .7); this.pass(this.rays, c); u.r.value = c.texture; } // no shafts with the sun behind
    for (const w of [1, 2.2]) { this.blur.uniforms.t.value = a.texture; this.blur.uniforms.d.value.set(w / a.width, 0); this.pass(this.blur, b); this.blur.uniforms.t.value = b.texture; this.blur.uniforms.d.value.set(0, w / a.height); this.pass(this.blur, a); }
    u.b.value = a.texture; this.pass(this.final, null); r.shadowMap.autoUpdate = sh;
  }
}
