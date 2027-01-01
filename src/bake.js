// Close-up surfaces, painted once by the graphics card when the game loads: scree, lava crust, sandstone, trodden earth, clover,
// fallen leaves, sand and foam. One look at a picture gives the bumps (r, g), the height (b) and a tone or mask (a), where the
// ground used to add up dozens of noises per pixel. Also the volcano as a whole: rills, old flows and what colour they are.
import * as THREE from 'three';
import { GULLY, GLSL_NEAR0 } from './island.js';
export const SCREE = 0, CRUST = 1, SLAB = 2, DIRT = 3, HERB = 4, LITTER = 5, SAND = 6, FOAM = 7, LAYERS = 8;
const COMMON = /* glsl */`varying vec2 v;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec2 gr(vec2 i,float P){float a=h1(mod(i,P)+P*.37)*6.2832;return vec2(cos(a),sin(a));}
// smooth noise that repeats every P cells
float gn(vec2 p,float P){vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);return .5+.72*mix(mix(dot(gr(i,P),f),dot(gr(i+vec2(1,0),P),f-vec2(1,0)),u.x),mix(dot(gr(i+vec2(0,1),P),f-vec2(0,1)),dot(gr(i+vec2(1,1),P),f-vec2(1,1)),u.x),u.y);}
float fb(vec2 u,float P){return gn(u*P,P)*.5+gn(u*P*2.+3.7,P*2.)*.27+gn(u*P*4.+1.3,P*4.)*.15+gn(u*P*8.+5.1,P*8.)*.08;}
`;
const TILES = /* glsl */`uniform float L;
// broken stones: every cell may hold one, cut by five straight faces. x height, y which stone
vec2 stones(vec2 u,float P,float share,float big,float flat_){vec2 p=u*P,i=floor(p),f=p-i,o=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),c=mod(i+g,P)+P*3.1,r=h2(c);float id=fract(r.x*17.3+r.y*31.7);if(id>share)continue;vec2 d=g+.18+r*.64-f;float s=fract(id*91.7+r.x),R=big*(.40+.60*s),a0=id/share*6.2832,m=0.;if(dot(d,d)>R*R*2.4)continue;d=vec2(d.x*cos(a0)-d.y*sin(a0),d.x*sin(a0)+d.y*cos(a0));d.x*=1.+.7*fract(s*13.1);for(int k=0;k<5;k++){float w=fract(s*(float(k)*7.13+3.7)),a=float(k)*1.2566+(w-.5)*1.1;m=max(m,dot(d,vec2(cos(a),sin(a)))*(.86+.34*fract(w*9.7)));}
  float q=(R-m)/R;if(q<=0.)continue;float hh=R*(min(q*flat_,1.)*.75+.25*min(q*flat_*.5,1.)+dot(d,vec2(cos(a0*3.),sin(a0*3.)))*.65);if(hh>o.x)o=vec2(hh,fract(s*57.3+id*13.));}return o;}
// cells: x nearest wall, y which cell, zw towards its middle
vec4 cells(vec2 p,float P,float j){vec2 i=floor(p),f=p-i,mr=vec2(0.),mg=vec2(0.);float md=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),r=g+.5+(h2(mod(i+g,P)+P)-.5)*j-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}float w=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=mg+vec2(float(x),float(y)),r=g+.5+(h2(mod(i+g,P)+P)-.5)*j-f;if(dot(mr-r,mr-r)>1e-4)w=min(w,dot(.5*(mr+r),normalize(r-mr)));}return vec4(w,h1(mod(i+mg,P)+P*1.9),mr);}
vec2 warp(vec2 u,float P,float k){return u+(vec2(gn(u*P,P),gn(u*P+17.,P))-.5)*k;}
vec2 scree(vec2 u){vec2 a=stones(u,7.,.55,.62,2.6),b=stones(warp(u,8.,.02),17.,.8,.60,2.2),c=stones(u,41.,.9,.62,1.8);float base=fb(u,5.)*.10;vec2 r=vec2(base+c.x*.17,.35+c.y*.3);if(b.x*.42+base*.7>r.x)r=vec2(b.x*.42+base*.7,.2+b.y*.6);if(a.x*.95>r.x)r=vec2(a.x*.95,.1+.9*a.y);r.x+=(gn(u*90.,90.)-.5)*.022;return r;}
vec2 crust(vec2 u){vec2 w=warp(u,3.,.10);w=warp(w,9.,.025);vec4 c=cells(w*4.,4.,.92);float a=c.y*6.2832,rope=smoothstep(.36,.62,gn(u*3.+7.,3.)+(c.y-.5)*.3);vec2 d=vec2(cos(a),sin(a));float s=dot(c.zw,d),t=dot(c.zw,vec2(-d.y,d.x)),q=(s+t*t*.9)*21.+gn(u*8.,8.)*5.,fold=pow(.5+.5*sin(q),.6);
  float sw=smoothstep(.30,.62,gn(u*5.+2.,5.)),wall=smoothstep(.0,.03+.09*sw,c.x+(gn(u*26.,26.)-.5)*.05+.05*(1.-sw)),dome=smoothstep(.0,.42,c.x),tilt=dot(c.zw,vec2(cos(c.y*40.),sin(c.y*40.)))*.34;vec4 e=cells(w*13.,13.,.95);float fine=smoothstep(.0,.06,e.x);float bub=0.;{vec2 p=u*56.,i=floor(p),f=p-i;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),k=mod(i+g,56.);bub=max(bub,smoothstep(.30,.10,length(g+h2(k)-f))*step(.55,h1(k+3.)));}}
  float h=wall*(.26+.22*dome+.14*c.y+tilt)+rope*wall*fold*.16+(1.-rope)*(fine*.09*wall+(fb(u,16.)-.5)*.16)-bub*.035*(1.-rope*.6);return vec2(h,wall*(.35+.65*fine*(1.-rope)+.65*rope)*(.55+.45*c.y));}
vec2 slab(vec2 u){vec2 w=warp(u,4.,.05);w=warp(w,14.,.012);vec4 c=cells(w*vec2(4.,4.),4.,.86),e=cells(w*9.+.3,9.,.9);float step_=floor(c.y*4.)/4.,sw=smoothstep(.34,.60,gn(u*4.+8.,4.)),tilt=dot(c.zw,vec2(cos(c.y*40.),sin(c.y*40.)))*.22,chip=smoothstep(.0,.02+.06*sw,c.x+(gn(u*30.,30.)-.5)*.055+.06*(1.-sw)),hair=smoothstep(.0,.022,e.x+(gn(u*40.,40.)-.5)*.02);float g=fb(u,12.),pit=smoothstep(.62,.80,gn(u*23.,23.))*.5;
  float h=chip*(.34+.30*step_+tilt)+(g-.5)*.10-(1.-hair)*.05*step(.35,e.y)-pit*.05+(gn(u*96.,96.)-.5)*.03;vec2 s=stones(u,24.,.16,.5,2.);if(s.x*.4>.18){h=max(h,.40+s.x*.42);}return vec2(h,mix(.12+.88*(c.y*.55+g*.45),s.y,step(.2,s.x*.45))*(.45+.55*chip));}
vec2 dirt(vec2 u){float h=.45+(fb(u,4.)-.5)*.34+(fb(u,22.)-.5)*.12,m=.42+(fb(u,7.)-.5)*.5;
  for(int k=0;k<9;k++){float I=float(k);vec2 c=h2(vec2(I*7.3,3.1));float a=(h1(vec2(I,5.5))-.5)*1.3+step(4.5,I)*3.1416;vec2 d=fract(u-c+.5)-.5;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d*2.6/.075;float r=length(d*vec2(1.,.92)),open=smoothstep(-.35,.15,d.y+abs(d.x)*.25);float rim=smoothstep(1.25,1.02,r),in_=smoothstep(1.02,.86,r),wall=in_*(1.-smoothstep(.80,.62,r)*.62);h-=(wall*.17+in_*.05)*open;h+=(rim-in_)*.07*open;m-=wall*.16*open;}
  vec2 s=stones(u,15.,.22,.40,1.5),t=stones(u,37.,.40,.46,1.4);if(t.x>.05){h=max(h,h+t.x*.16);m=mix(m,.30+t.y*.65,smoothstep(.05,.12,t.x));}if(s.x>.04){h+=s.x*.40;m=mix(m,.35+s.y*.65,smoothstep(.04,.09,s.x));}return vec2(h,m);}
// one flat leaf: x how far inside, y along
vec2 leaf(vec2 d,float l,float w){float t=d.x/l;return vec2(1.-abs(d.y)/(w*max(1e-3,1.-t*t)*(1.-.35*t)),t);}
vec2 herb(vec2 u){vec2 o=vec2((fb(u,20.)-.5)*.10+.08,0.);for(int s=0;s<3;s++){float P=s==0?13.:s==1?17.:9.;vec2 p=u*P+float(s)*.37,i=floor(p),f=p-i;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),c=mod(i+g,P)+P*2.3+float(s)*11.;float id=h1(c);if(id>.80)continue;vec2 d=f-g-h2(c+4.);float a0=id*40.,H=.26+.22*float(s)*.5+.40*h1(c+8.),tone=.45+.5*h1(c+2.);
  if(s<2){for(int k=0;k<3;k++){float a=a0+float(k)*2.0944;vec2 q=vec2(cos(a),sin(a));vec2 e=d-q*.25;float al=dot(e,q),ac=dot(e,vec2(-q.y,q.x)),r=length(vec2(al,ac)*vec2(1.,1.05))/.235;float notch=smoothstep(.10,.0,abs(ac))*smoothstep(.12,.24,al);if(r<1.-notch*.5){float h=H*(.75+.25*(1.-r*r))+.05*abs(ac);if(h>o.x)o=vec2(h,tone*(.72+.34*smoothstep(.55,.75,r)*smoothstep(1.,.8,r))*(.8+.2*smoothstep(.0,.05,abs(ac))));}}}
  else{for(int k=0;k<6;k++){float a=a0+float(k)*1.0472;vec2 q=vec2(cos(a),sin(a)),e=vec2(dot(d,q)-.26,dot(d,vec2(-q.y,q.x))),z=leaf(e,.25,.085);if(z.x>0.){float h=(.18+.5*H)*(1.-.35*z.y*z.y)*(.8+.2*min(1.,z.x*2.));if(h>o.x)o=vec2(h,tone*.85*(.8+.3*smoothstep(.0,.25,1.-z.x)*.5+.25*step(.88,z.x)));}}}}}return o;}
vec2 litter(vec2 u){vec2 o=vec2((fb(u,18.)-.5)*.16+.10,0.);for(int s=0;s<3;s++){float P=s==0?8.:s==1?11.:19.;vec2 p=u*P+float(s)*.61,i=floor(p),f=p-i;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),c=mod(i+g,P)+P*1.7+float(s)*5.;float id=h1(c);if(id>.82)continue;vec2 d=f-g-h2(c+4.);float a=id*50.;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;float l=s==2?.62:.50*(.75+.5*h1(c+6.));d.y+=d.x*d.x*(h1(c+7.)-.5)*.9;vec2 z=leaf(d,l,s==2?.06:.20*(.7+.6*h1(c+9.)));if(abs(z.y)<1.&&z.x>0.){float H=.18+.55*h1(c+2.);float h=H+min(z.x,.3)*.10+abs(d.y)*.35-.06*smoothstep(.93,1.,z.x)+z.y*(h1(c+3.)-.5)*.22;if(h>o.x)o=vec2(h,(.25+.75*h1(c+12.))*(.80+.20*step(.10,1.-z.x))*(.85+.15*sin((z.y*9.+abs(d.y)*14.)*3.)));}}}return o;}
vec2 sand(vec2 u){vec2 s=stones(u,58.,.10,.55,1.2);float g=gn(u*170.,170.),h=.45+(fb(u,6.)-.5)*.34+(g-.5)*.12+(gn(u*80.,80.)-.5)*.10,t=.5+(g-.5)*.55+(gn(u*36.,36.)-.5)*.25;if(s.x>.05){h+=s.x*.32;t=mix(t,s.y>.35?.96:.05,smoothstep(.05,.13,s.x));}return vec2(h,t);}
vec4 pack(vec2 q,vec2 qx,vec2 qy,float k){return vec4(clamp((q.x-vec2(qx.x,qy.x))*k,-1.,1.)*.5+.5,clamp(q.x,0.,1.),clamp(q.y,0.,1.));}
// a film full of round holes: 0 in the middle of a hole, 1 on the threads between
float holes(vec2 p,float P){vec2 i=floor(p),f=p-i;float m=1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),r=h2(mod(i+g,P)+P*1.3);m=min(m,length(g+r-f)/(.42+.55*fract(r.x*23.+r.y*7.)));}return m;}
// r: where a thin film breaks into lace first; g: small bubbles; b: broad patches; a: streaks
vec4 foam(vec2 u){vec2 w=warp(u,4.,.12);w=warp(w,13.,.03);float a=holes(w*5.,5.),b=holes(w*12.+.4,12.),c=holes(warp(u,9.,.02)*30.,30.);return vec4(clamp(a*(.45+.55*b)*1.02,0.,1.),c,clamp((fb(u,3.)-.5)*1.7+.5,0.,1.),fb(w,7.));}
void main(){int l=int(L+.5);if(l==7){gl_FragColor=foam(v);return;}vec2 q=l==0?scree(v):l==1?crust(v):l==2?slab(v):l==3?dirt(v):l==4?herb(v):l==5?litter(v):sand(v);float h=clamp(q.x,0.,.999)*255.;gl_FragColor=vec4(floor(h)/255.,fract(h),clamp(q.y,0.,1.),1.);}`;
/** heights into slopes: four looks at the picture before */
const SLOPE = /* glsl */`uniform sampler2D t;uniform float k,e,raw,wrap_;float H(vec2 o){vec2 q=v+o*e;vec4 c=texture2D(t,wrap_>.5?fract(q):q);return c.r+c.g/255.;}
void main(){vec4 c=texture2D(t,v);if(raw>.5){gl_FragColor=c;return;}gl_FragColor=vec4(clamp(vec2(H(vec2(-1.,0.))-H(vec2(1.,0.)),H(vec2(0.,-1.))-H(vec2(0.,1.)))*.5*k,-1.,1.)*.5+.5,c.r+c.g/255.,c.b);}`;

/** metres from edge to edge of the picture of the volcano */
export const VSPAN = 400, NF = 22;
const CONE = /* glsl */`uniform vec3 G;uniform sampler2D t;
float vn(vec2 p){return gn(p,1024.);}float fbm(vec2 p){return vn(p)*.52+vn(p*2.03+7.)*.28+vn(p*4.1+3.)*.20;}
float rid(vec2 p){return 1.-abs(vn(p)*2.-1.);}${GLSL_NEAR0}
// distance to the nearest gully, in gully widths
float gul(float r,float a){float g=9.;for(int i=0;i<3;i++){float I=float(i),c=(i==0?G.x:i==1?G.y:G.z)+.10*sin(near0(r)*.075+I*2.1)+.05*sin(near0(r)*.19+I);g=min(g,abs(atan(sin(a-c),cos(a-c)))*r/(1.5+.022*r));}return g;}
void main(){vec2 p=(v-.5)*${VSPAN.toFixed(1)};float r=length(p),a=atan(p.y,p.x);vec4 V=vec4(9.);for(int i=0;i<9;i++){float I=float(i),A=h1(vec2(I,51.))*6.2832,R=mix(30.,128.,h1(vec2(I,52.)));float d=length(p-vec2(cos(A),sin(A))*R);if(d<V.x)V=vec4(d,I,0.,0.);}
#if PART==1 // what stains him: yellow where gas came out, rust round old vents, along the gullies and in broad patches of old cinder
    float rust=smoothstep(.50,.66,fbm(p*.050+31.)+.16*(vn(p*.5)-.5))+smoothstep(2.8,1.2,gul(r,a)+(fbm(p*.4)-.5)*1.8)*smoothstep(160.,100.,r)*.6,n=(fbm(p*.7+V.y)-.5),sul=smoothstep(36.,15.,r)*smoothstep(.52,.66,fbm(p*.30+19.));
    sul=max(sul,smoothstep(3.4,.8,V.x+n*5.));rust=max(rust,smoothstep(7.5,3.,V.x+n*6.));rust*=smoothstep(192.,156.,r);gl_FragColor=vec4(texture2D(t,v).ba,.5+.5*clamp(rust,0.,1.)*(1.-sul)-.5*clamp(sul,0.,1.),fbm(p*.09+77.));}
#else
  float f1=fbm(p*.32)-.5,f2=vn(p*1.7)-.5,f3=fbm(p*1.45)-.5,f4=vn(p*.6),f5=fbm(p*.115+40.),f6=vn(p*.07+11.)-.5;
  // rills the rain has cut: they join on the way down, so there are fewer and wider ones at the foot
  float a1=a+f6*.17+f1*.02,k1=rid(vec2(cos(a1),sin(a1))*9.+3.),k2=rid(vec2(cos(a1+.02),sin(a1+.02))*27.+9.+f6),k3=rid(vec2(cos(a1),sin(a1))*64.+1.+f6*2.);
  float on=smoothstep(12.,24.,r)*smoothstep(196.,146.,r),cut=pow(k1,5.)*1.7*smoothstep(172.,70.,r)+pow(k2,4.)*.95*smoothstep(16.,44.,r)*smoothstep(188.,120.,r)*smoothstep(.34,.55,f5)+pow(k3,3.)*.30*smoothstep(130.,34.,r)*smoothstep(.62,.45,f5);
  float h=-cut*on+f1*1.0*on,rock=smoothstep(.56,.72,f5+(k1<.35?.08:0.)+f2*.12)*.6*on,fresh=.35;h+=rock*(f3+.10)*1.9;
  // old flows: they set off somewhere near the top, wander, part round rises, and stop in fat toes. Raised banks at the sides, folds across
  for(int i=0;i<${NF};i++){float I=float(i),q=h1(vec2(I,3.)),q2=h1(vec2(I,8.)),q3=h1(vec2(I,14.)),A=I*.2856+q*.28+.2,r0=mix(16.,96.,q2*q2),r1=min(190.,r0+mix(42.,112.,q3)),t=(r-r0)/(r1-r0);if(t<-.05||t>1.12)continue;
    float c=A+(.14*sin(r*.034+I*2.)+.06*sin(r*.09+I*5.)+.022*sin(r*.23+I*3.))*smoothstep(8.,60.,r),da=atan(sin(a-c),cos(a-c))*r+(f4-.5)*2.2*smoothstep(0.,.3,t),wob=.5+.5*sin(r*.15+I*4.+sin(r*.07+I)*2.);
    float W=(1.5+3.2*t+6.6*t*t*(.4+.6*q3)+2.2*wob*t)*(.8+.7*q)*smoothstep(-.05,.10,t)*smoothstep(1.06,.90,t+f1*.35+.05*sin(da*.7+I));W+=f1*5.6*smoothstep(0.,.25,t)+f2*1.5;
    float isle=smoothstep(.60,.70,vn(p*.16+I*7.)+f2*.1)*smoothstep(.35,.55,t),d=min(W-abs(da),mix(9.,-1.2,isle));if(d<=-1.2)continue;float up=smoothstep(-.1,.7,d),lev=smoothstep(.2,.9,d)*smoothstep(2.6,1.0,d)*.46,y=da/max(W,1.),fold=sin(r*3.1-y*y*7.+f4*5.+I)*.17*smoothstep(.8,1.8,d)*smoothstep(.1,.5,t);
    float H=up*(.55+.95*smoothstep(.4,1.,t))+lev+fold+up*f3*(.8+1.4*q3);h=mix(h,h*.35+H,up);h-=smoothstep(-1.2,-.1,d)*smoothstep(.35,-.1,d)*.28;rock=max(rock,up);fresh=mix(fresh,.10+.90*q2*q+.16*(f4-.5),up);}
  h-=smoothstep(1.4,.2,V.x)*.7;h-=smoothstep(1.5,.6,gul(r,a))*.2*on;float o=clamp(h*.14+.55,0.,.999)*255.;gl_FragColor=vec4(floor(o)/255.,fract(o),clamp(rock,0.,1.),clamp(fresh,0.,1.));}
#endif`;

const fr = x => x - Math.floor(x), h1 = (x, y) => { const q = [fr(x * .1031), fr(y * .1031), fr(x * .1031)], d = q[0] * (q[1] + 33.33) + q[1] * (q[2] + 33.33) + q[2] * (q[0] + 33.33); return fr((q[0] + q[1] + 2 * d) * (q[2] + d)); };
/** where gas still seeps out of his sides; the same spots the picture above paints yellow (and rust around them) */
export const VENTS = Array.from({ length: 9 }, (_, i) => { const a = h1(i, 51) * 6.2832, r = 30 + 98 * h1(i, 52); return [Math.cos(a) * r, Math.sin(a) * r]; });
/** the old flows again, for the loose blocks along their edges: r0, r1 where each starts and stops, at(r) its direction, wide(r) half its width */
export const FLOWS = Array.from({ length: NF }, (_, I) => { const q = h1(I, 3), q2 = h1(I, 8), q3 = h1(I, 14), A = I * .2856 + q * .28 + .2, r0 = 16 + 80 * q2 * q2, r1 = Math.min(190, r0 + 42 + 70 * q3), t = r => (r - r0) / (r1 - r0), sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }; return { r0, r1, at: r => A + (.14 * Math.sin(r * .034 + I * 2) + .06 * Math.sin(r * .09 + I * 5) + .022 * Math.sin(r * .23 + I * 3)) * sm(8, 60, r), wide: r => (1.5 + 3.2 * t(r) + 6.6 * t(r) ** 2 * (.4 + .6 * q3) + 2.2 * t(r) * (.5 + .5 * Math.sin(r * .15 + I * 4 + 2 * Math.sin(r * .07 + I)))) * (.8 + .7 * q) }; });
/** dots each way in the picture of the volcano */
export const BAKED = { cone: 1536 };
const out = { tiles: null, cone: null, stain: null };
/** the pictures, made on first use */
export function bake(renderer) {
  if (out.tiles) return out; const S = 512, scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
  const mk = (f, u, d) => new THREE.ShaderMaterial({ uniforms: u, ...(d ? { defines: d } : {}), depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: COMMON + f }), had = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate, tm = renderer.toneMapping; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping;
  const rt = new THREE.WebGLArrayRenderTarget(S, S, LAYERS, { depthBuffer: false }), t = rt.texture; Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, anisotropy: 4 }); const step = N => new THREE.WebGLRenderTarget(N, N, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), draw = (m, r, i) => { quad.material = m; renderer.setRenderTarget(r, i); renderer.render(scene, cam); globalThis.bakeT?.(renderer); };
  const L = { value: 0 }, m = mk(TILES, { L }), A = step(S), U = { t: { value: A.texture }, k: { value: 1 }, e: { value: 1 / S }, raw: { value: 0 }, wrap_: { value: 1 } }, n = mk(SLOPE, U);
  for (let i = 0; i < LAYERS; i++) { L.value = i; draw(m, A); U.k.value = [7, 7, 8, 9, 6, 5, 9, 1][i]; U.raw.value = i === FOAM ? 1 : 0; draw(n, rt, i); }
  { const gl = renderer.getContext(), T = gl.TEXTURE_2D_ARRAY; renderer.state.bindTexture(T, renderer.properties.get(t).__webglTexture); gl.generateMipmap(T); renderer.state.unbindTexture(); } // three only knows how to shrink flat pictures
  const N = BAKED.cone, B = step(N), G = { value: new THREE.Vector3(...GULLY) }, fin = N => new THREE.WebGLRenderTarget(N, N, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 }), c0 = mk(CONE, { G }, { PART: 0 }), c1 = mk(CONE, { G, t: { value: B.texture } }, { PART: 1 }), r0 = fin(N), r1 = fin(N / 2);
  draw(c0, B); Object.assign(U.t, { value: B.texture }); U.k.value = 7.14 * N / VSPAN * .5; U.e.value = 1 / N; U.raw.value = U.wrap_.value = 0; draw(n, r0); draw(c1, r1); out.tiles = t; out.cone = r0.texture; out.stain = r1.texture; for (const q of [m, n, c0, c1, A, B]) q.dispose();
  quad.geometry.dispose(); renderer.setRenderTarget(had); renderer.shadowMap.autoUpdate = auto; renderer.toneMapping = tm; return out;
}
