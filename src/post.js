// Final image: HDR scene, soft bloom, sun shafts through the palms, colour grade.
import * as THREE from 'three';
import { sky } from './island.js';
export class Post {
  constructor(renderer) {
    this.r = renderer; this.can = this.on = renderer.capabilities.isWebGL2 && !!renderer.extensions.get('EXT_color_buffer_float'); const H = { type: THREE.HalfFloatType, depthBuffer: false };
    this.main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.q = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(4, 4, H)); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene(); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene.add(this.quad); this.sv = new THREE.Vector3();
    const M = (u, f) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f });
    this.bright = M({ t: { value: null }, px: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(t,v+o*px).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.2,l),1.);}');
    this.blur = M({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.19;float w[5];w[0]=.17;w[1]=.115;w[2]=.07;w[3]=.035;w[4]=.015;for(int i=0;i<5;i++){vec2 o=d*(float(i)*1.6+1.);c+=(texture2D(t,v+o).rgb+texture2D(t,v-o).rgb)*w[i];}gl_FragColor=vec4(c,1.);}');
    this.rays = M({ t: { value: null }, s: { value: new THREE.Vector2() }, k: { value: 0 } }, 'uniform sampler2D t;uniform vec2 s;uniform float k;void main(){vec2 d=(s-v)*.80/20.;vec2 p=v+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);vec3 c=vec3(0.);float w=1.;for(int i=0;i<20;i++){c+=min(texture2D(t,p).rgb,vec3(2.5))*w;w*=.94;p+=d;}gl_FragColor=vec4(c/20.*k,1.);}');
    this.final = M({ t: { value: null }, b: { value: null }, r: { value: null }, uNight: sky.uNight, uTime: sky.uTime }, `uniform sampler2D t,b,r;uniform float uNight,uTime;void main(){vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*.42+texture2D(r,v).rgb;
      float l=dot(c,vec3(.25,.6,.15));float gb=max(0.,min(c.g,c.b)-c.r)/(l+.05),gg=max(0.,c.g-max(c.r,c.b))/(l+.05);c=max(vec3(0.),mix(vec3(l),c,mix(1.12-.16*min(gb,1.)-.12*min(gg*2.,1.),.90,uNight)));c*=mix(vec3(.97,.985,1.03),vec3(1.045,1.,.93),smoothstep(0.,.85,l)*(1.-.7*uNight));
      float pk=uNight*(1.-smoothstep(.015,.26,l));c=mix(c,l*vec3(.70,.88,1.26),pk*.34);c=mix(c,l*vec3(.80,.94,1.20)*(1.-.34*smoothstep(.10,.55,l)*(1.-smoothstep(.9,1.6,l))),uNight*.46*(1.-smoothstep(.05,.45,c.r-c.b)));
      vec2 ed=v-.5;c*=1.-dot(ed,ed)*.34;
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*gl_FragColor.rgb*(3.-2.*gl_FragColor.rgb),.26);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.020;}`);
  }
  size() { const s = this.r.getDrawingBufferSize(new THREE.Vector2()); this.main.setSize(s.x, s.y); this.q.forEach(q => q.setSize(Math.max(2, s.x >> 2), Math.max(2, s.y >> 2))); this.bright.uniforms.px.value.set(1 / s.x, 1 / s.y); }
  pass(m, out) { this.quad.material = m; this.r.setRenderTarget(out); this.r.render(this.scene, this.cam); }
  render(scene, cam) {
    const r = this.r; if (!this.on) { r.setRenderTarget(null); r.render(scene, cam); return; }
    r.setRenderTarget(this.main); r.render(scene, cam); const [a, b, c] = this.q, sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    this.bright.uniforms.t.value = this.main.texture; this.pass(this.bright, a); const sv = this.sv.copy(sky.uSun.value).multiplyScalar(1000).add(cam.position).project(cam), f = sv.z < 1 ? Math.max(0, 1 - Math.max(0, Math.hypot(sv.x, sv.y) - .9) / .7) : 0;
    this.rays.uniforms.t.value = a.texture; this.rays.uniforms.s.value.set(sv.x * .5 + .5, sv.y * .5 + .5); this.rays.uniforms.k.value = f * .75 * (1 - sky.uNight.value * .7); this.pass(this.rays, c);
    for (const w of [1, 2.2]) { this.blur.uniforms.t.value = a.texture; this.blur.uniforms.d.value.set(w / a.width, 0); this.pass(this.blur, b); this.blur.uniforms.t.value = b.texture; this.blur.uniforms.d.value.set(0, w / a.height); this.pass(this.blur, a); }
    const u = this.final.uniforms; u.t.value = this.main.texture; u.b.value = a.texture; u.r.value = c.texture; this.pass(this.final, null); r.shadowMap.autoUpdate = sh;
  }
}
