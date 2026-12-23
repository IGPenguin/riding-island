// The throat of the Old Man: a lake of lava deep in the crater. Dark plates drift apart over the melt, bubbles burst, and the
// level climbs with his mood. The walls and the rim are part of the ground (world.js) and only borrow the light from here.
import * as THREE from 'three';
import { sky, lavaLevel } from './island.js';
export class Crater {
  constructor() {
    this.u = { ...sky, uGulp: { value: 99 }, uAt: { value: new THREE.Vector2() } }; const g = new THREE.CircleGeometry(12.6, 72, 0, Math.PI * 2).toNonIndexed(), P = [], R = 14, A = 60; for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const q = (r, a) => [Math.cos(a / A * 6.28319) * r / R * 12.6, 0, Math.sin(a / A * 6.28319) * r / R * 12.6], a = q(i, j), b = q(i + 1, j), c = q(i + 1, j + 1), d = q(i, j + 1); P.push(...a, ...c, ...b, ...a, ...d, ...c); } g.dispose(); const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    this.mesh = new THREE.Mesh(G, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: `varying vec2 p;uniform float uTime,uGulp;uniform vec2 uAt;void main(){p=position.xz;vec3 q=position;float k=smoothstep(12.6,9.,length(p));q.y+=(.11*sin(p.x*.9+uTime*.8)*sin(p.y*.8-uTime*.6)+.05*sin(p.x*2.1-uTime*1.3+p.y))*k;float r=distance(p,uAt)-uGulp*4.6;q.y+=.55*exp(-r*r*.9)*exp(-uGulp*.9)*k;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`, fragmentShader: `
      varying vec2 p;uniform float uTime,uAnger,uGulp,uNight;uniform vec2 uAt;
      vec2 h2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
      float h1(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
      float n1(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
      // distance to the nearest seam between plates, and which plate
      vec2 plate(vec2 q){vec2 n=floor(q),f=fract(q),mr=vec2(0.),mg=vec2(0.);float md=8.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=h2(n+g)*.85+.07,r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;id=h1(n+g+3.);}}md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(float(i),float(j)),o=h2(n+g)*.85+.07,r=g+o-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return vec2(md,id);}
      void main(){
        vec2 c=vec2(2.1*sin(uTime*.05),1.8*cos(uTime*.043)),d=p-c;float l=length(d);vec2 dir=d/max(l,.4),w=vec2(n1(p*.7+uTime*.03),n1(p*.7+40.-uTime*.03))-.5;
        float sp=.055+.04*uAnger,T0=uTime*sp,a=fract(T0),b=fract(T0+.5),k=abs(a*2.-1.),mv=3.4*smoothstep(0.,2.5,l);
        vec2 A=plate((p+w*1.5-dir*a*mv)*.52+floor(T0)*7.31),B=plate((p+w*1.5-dir*b*mv)*.52+floor(T0+.5)*7.31+3.7);
        float e=mix(A.x,B.x,k),id=mix(A.y,B.y,k),fine=n1(p*4.+w*3.)*.6+n1(p*11.)*.4;
        float heat=exp(-e*(15.-4.*uAnger))*.66+smoothstep(.045,.0,e)*.42;
        heat+=exp(-l*l*.24)*(.55+.18*sin(uTime*1.7))+.07*uAnger+(fine-.5)*.20;heat+=smoothstep(8.2,10.6,length(p))*.42;
        for(int i=0;i<5;i++){float t=uTime*(.30+.12*uAnger)+float(i)*.217,f=fract(t);vec2 o=(h2(vec2(floor(t),float(i)*7.))-.5)*14.;float q=distance(p,o),r=.2+f*1.5;heat+=smoothstep(.22,.0,abs(q-r))*(1.-f)*.9+smoothstep(.55,.0,q)*step(f,.25)*.9;}
        if(uGulp<9.){float q=distance(p,uAt),r=uGulp*4.6;heat+=(smoothstep(1.1,.0,abs(q-r))*1.2+exp(-q*q*.35)*1.6)*exp(-uGulp*.8);}
        vec3 crust=mix(vec3(.030,.021,.019),vec3(.085,.055,.045),fine*.7+id*.3);heat=clamp(heat,0.,1.75);
        vec3 col=crust+vec3(1.55,.17,.018)*heat+vec3(2.0,.82,.08)*pow(heat,2.4)*.62+vec3(1.1,1.,.5)*pow(heat,5.)*.09;
        gl_FragColor=vec4(col*mix(1.,.66,uNight),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); this.mesh.position.y = lavaLevel(0); this.t = 99; this.spit = 2;
  }
  /** something fell in at x, z */
  gulp(x, z) { this.t = 0; this.u.uAt.value.set(x, z); }
  update(dt, m, me, fx) {
    this.y = lavaLevel(m); this.mesh.position.y += (this.y - this.mesh.position.y) * Math.min(1, dt); this.t += dt; this.u.uGulp.value = this.t; const d = Math.hypot(me.x, me.z), y = this.mesh.position.y; this.mesh.visible = me.y > 38 || d > 60 && me.y > 26; if (d > 26) return;
    // spatter: now and then a bubble throws a few drops
    if ((this.spit -= dt) < 0) { this.spit = (.5 + Math.random() * 2.6) * (1.2 - m * .8); const a = Math.random() * 6.28, r = Math.random() * 6.5, X = Math.cos(a) * r, Z = Math.sin(a) * r, n = 8 + Math.random() * 12 | 0; for (let i = 0; i < n; i++) fx.emit(X, y + .2, Z, (Math.random() - .5) * 2.6, 3 + Math.random() * 5.5, (Math.random() - .5) * 2.6, .045 + Math.random() * .05, 1.5, [4.2, 1.35 + Math.random(), .22], 1, 9.5); }
    if (Math.random() < dt * 14) { const a = Math.random() * 6.28, r = Math.random() * 8; fx.emit(Math.cos(a) * r, y + .3, Math.sin(a) * r, (Math.random() - .5) * .8, 2.4 + Math.random() * 3, (Math.random() - .5) * .8, .028, 3.4, [3.8, 1.2, .2], 1, -.5); }
  }
}
