// What she wears. The model brings a shirt, breeches and boots as plain shapes; here they become cloth and leather: a yoke and a pleat, seams with
// stitches, folds that gather where she bends and run when the wind gets under the shirt, sleeves rolled to the elbow, a neckerchief,
// a woven straw hat with a pinched crown, and hair that swings.
import * as THREE from 'three';
import { furNoise, lamp } from './hair.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, PI, hypot, exp, atan2 } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** billow: air under the shirt, time, twist of the back, lean; wet 0..1 */
export const wind = { uRide: { value: new THREE.Vector4() }, uDamp: { value: 0 }, uSnake: { value: 0 }, uHem: { value: 0 }, uTop: { value: new THREE.Vector3(9, 0, 0) }, uTone: { value: new THREE.Color(1, 1, 1) }, uJack: { value: new THREE.Vector4() }, uIn: { value: 0 }, uLap: { value: 0 }, uSeat: { value: 0 } /* 1: in the saddle in a skirt, her skin keeps back below it */ }; /* uLap: a skirt hangs over her hips, and it is dark under it */ /* uJack: the jacket over her blouse, OPEN in clothes.js; uIn: how far the belt is drawn in over thin things */ /* uSnake: her boots are of snakeskin; uHem: where the breeches end when there are no boots over them; uTop, uTone: how high her boots are cut (sides, heel, instep) and their colour */
/** noise, seams and a bump from any height in metres, for cloth and leather alike */
export const BUMP = `
vec4 cn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture(uFur,(i+f+.5)/32.);}
float ridge(float n){n=1.-abs(2.*n-1.);return n*n;}
float crease(float n){n=2.*n-1.;n=max(0.,1.-sqrt(n*n+.05));return n*n*1.65;} /* a ridge with a round back, for cloth: a sharp one looks like scales up close */
float seam(float d){d=abs(d);return -smoothstep(.0035,0.,d);}
float stitch(float d,float along){return .6*smoothstep(.0012,.0004,abs(abs(d)-.005))*smoothstep(-.2,.3,sin(along*1500.));}
vec3 bumped(vec3 N,float h){vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition),a=cross(Y,N),b=cross(N,X);float d=dot(X,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(max(abs(d),1e-12)*N-g);}
`;
const FRAG = 'varying vec3 vP;uniform vec4 uRide;uniform float uDamp;uniform highp sampler3D uFur;float hC;' + BUMP;
function weave(m, key, { vert = '', height, colour, rough = '', more = '', which = 'uDye' }) {
  const dye = m.userData.dye = { uDye: { value: new THREE.Vector4() }, uBelt: { value: new THREE.Vector4() }, uMild: { value: new THREE.Vector2(1, 1) }, uGlow: { value: new THREE.Vector2(0, 0) } }; /* colour, and one through how bright the stuff is; below 0: the rainbow */
  m.onBeforeCompile = s => { lamp(s); Object.assign(s.uniforms, wind, dye, { uFur: { value: furNoise() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;uniform vec4 uRide;' + (key === 'shirt' ? 'uniform vec4 uJack;' : 'uniform float uIn;')).replace('#include <begin_vertex>', `#include <begin_vertex>\nvP=position;{vec3 p=position;float ax=abs(p.x);${vert}}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uDye,uBelt;uniform vec2 uMild,uGlow;' + FRAG + more)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat hH=0.;{vec3 p=vP;float ax=abs(p.x),st=0.;vec3 c=diffuseColor.rgb;hC=0.;${height}${colour}{vec4 dy=${which};if(dy.a!=0.){float l=min(1.7,dot(c,vec3(.30,.55,.15))*abs(dy.a));vec3 rb=clamp(abs(fract(p.y*2.6+p.x*.6+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);c=mix(c,(dy.a>0.?dy.rgb:mix(vec3(.05),vec3(.72),rb*rb))*l,${key === 'boots' ? '(p.y<.7?uMild.x:uMild.y)' : 'uMild.x'});}}c*=mix(1.,.55,uDamp);diffuseColor.rgb=c;}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${rough}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,hH);')
      .replace('#include <opaque_fragment>', `{float gl=${key === 'boots' ? '(vP.y<.7?uGlow.x:uGlow.y)' : 'uGlow.x'};if(gl>0.)outgoingLight+=diffuseColor.rgb*vec3(.28,1.25,1.15)*gl*(.22+.92*uLampN);}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'wear' + key;
}
const FOLDS = 'vec4 n1=cn(p*vec3(12.,8.,12.)+vec3(uRide.z*.7,uRide.w*.5,0.)),n2=cn(p*vec3(29.,17.,29.)+vec3(3.1,uRide.z*1.3,1.7));float fo=crease(n1.r)*.6+crease(n2.g)*.28+n1.b*.25;';
export function wearShirt(m) {
  m.color.set('#fff'); m.normalScale?.setScalar(1.5); m.roughness = .93;
  weave(m, 'shirt', { more: 'uniform vec4 uJack;',
    vert: `float jk=uJack.z>0.?.2:1.;float up=smoothstep(1.02,1.13,p.y),bk=smoothstep(.03,-.05,p.z)*up*smoothstep(1.40,1.28,p.y)*smoothstep(.17,.10,ax),rp=sin(p.y*41.+uRide.y*19.+p.x*11.)*.5+sin(p.y*27.-uRide.y*12.7-p.x*17.)*.5;
      transformed+=normal*uRide.x*bk*(.020+.008*rp);float bl=smoothstep(.972,1.0,p.y)*smoothstep(1.12,1.04,p.y)*smoothstep(.20,.17,ax);transformed+=normal*bl*.014*jk;transformed.y-=bl*.018*jk;`,
    height: `if(uJack.z>0.){float jf=min(min(p.y-uJack.z,1.452-p.y),uJack.w>.5?1.:mix(.168,.150,smoothstep(1.25,1.40,p.y))+step(p.y,1.25)*.06-abs(p.x));if(p.z>-.03)jf=min(jf,abs(p.x)-mix(uJack.y,uJack.x,smoothstep(uJack.z,1.405,p.y)));if(jf>.012)discard;}${FOLDS}
      vec3 u=vec3(.688,-.624,0.);float sl=dot(vec2(ax-.172,p.y-1.38),u.xy);float ar=smoothstep(-.022,-.004,sl)*smoothstep(-.095,-.075,dot(vec2(ax-.172,p.y-1.38),vec2(.624,.688)));bool arm=ar>.5; /* a soft border: a hard one shows as a dotted line in the light */
      float back=smoothstep(.0,-.05,p.z)*(1.-ar),low=smoothstep(1.17,1.03,p.y)*(1.-ar),yo=p.y-1.338-.010*cos(p.x*22.);
      hH=(fo-.4)*.0055*mix(.75+.6*low,1.15,ar);
      hH+=back*sin(atan(p.x,-.02-p.z)*30.+n1.g*3.)*.0022*low; // gathered into the belt
      vec2 pit=vec2(ax-.150,p.y-1.285);float r=length(pit),fa=atan(pit.y,-pit.x);hH+=sin(fa*13.+n1.b*4.+uRide.z)*.0026*smoothstep(.17,.03,r)*smoothstep(.0,.025,r)*mix(1.,.6,ar); // drawn towards the arm
      hH+=back*sin((p.y+n1.r*.03)*85.+uRide.y*uRide.x*8.)*.0016*(.35+uRide.x)*smoothstep(1.06,1.14,p.y)*smoothstep(1.34,1.24,p.y);
      float ys=back*smoothstep(.17,.155,ax),pl=(ax-.017)+.0*p.y,pk=back*step(p.y,1.338-.0)*smoothstep(1.12,1.24,p.y);
      hH+=ys*(seam(yo)*.0022+step(0.,yo)*.0012);hH+=pk*seam(pl)*.0024*smoothstep(.02,.0,abs(pl));float so=smoothstep(1.24,1.27,p.y)*smoothstep(.128,.142,ax);hH+=seam(sl-.004)*.0020*so;
      st=ys*stitch(yo-.007,p.x)+stitch(sl-.004,p.y)*so;hC=smoothstep(.0,.55,fo)*(1.-.45*max(ys*smoothstep(.006,0.,abs(yo)),max(pk*smoothstep(.006,0.,abs(pl)),smoothstep(.006,0.,abs(sl-.004))*so)));
      if(sl>.296||(!arm&&p.y<.998+.0025*sin(atan(p.x,p.z)*9.)))discard; /* sleeves are rolled, and the shirt hangs over the belt in one clean line */`,
    colour: `float lum=dot(c,vec3(.33)),hem=smoothstep(1.075,1.03,p.y)*(1.-ar);lum=mix(lum,max(lum,.80),hem);/* the painted shade of a ponytail she no longer has */lum=mix(lum,max(lum,.88),smoothstep(1.20,1.27,p.y)*smoothstep(.045,.0,p.z)*(1.-ar));c=mix(vec3(lum),c,.35*(1.-hem));c=min(c,vec3(1.))*vec3(.70,.655,.575);c*=mix(.70,1.04,hC);c*=.94+.10*n1.a+.05*sin(p.x*1500.)*sin((p.y-p.z)*1500.)*smoothstep(2.6,.8,length(vViewPosition))*smoothstep(1.5,.5,fwidth(p.x*1500.)+fwidth((p.y-p.z)*1500.));
      c=mix(c,vec3(.50,.42,.31)*lum,.30*smoothstep(1.10,.98,p.y)*(arm?0.:1.)+.16*smoothstep(.55,.85,n2.r));c*=1.-.35*st;`
  });
}
export function wearBreeches(m) {
  m.normalScale?.setScalar(1.5); m.roughness = .95;
  weave(m, 'breeches', {
    vert: 'transformed.z-=uIn*smoothstep(.14,.05,ax)*smoothstep(0.,.06,p.z)*smoothstep(.885,.955,p.y);',
    more: 'uniform float uHem;', height: `if(p.y>.979||p.y<uHem)discard;${FOLDS}float kn=smoothstep(.13,.03,abs(p.y-.50)),hp=smoothstep(.12,.02,abs(p.y-.90)),side=atan(p.z+.03,ax-.10);
      hH=(fo-.4)*(.0025+.0040*kn+.0035*hp);hH+=sin((p.y+n1.g*.02)*190.)*.0014*kn*smoothstep(.02,-.05,p.z)+sin((p.y-ax*.5+n1.b*.03)*120.)*.0016*hp;float sd=(p.z+.012)*step(.10,ax),mk=smoothstep(-.03,-.06,p.z)*smoothstep(.80,.83,p.y);hH+=seam(sd)*.0018*step(.10,ax)+seam(p.x)*.002*mk;
      float seatE=length(vec2((ax-.085)*.9,(p.y-.80)*.62))-.115+.0*side;hH+=(seam(seatE)*.0016-smoothstep(.004,-.004,seatE)*.0010)*smoothstep(-.012,-.035,p.z);st=stitch(seatE,p.y+p.x)*smoothstep(-.012,-.035,p.z)+stitch(sd,p.y)*step(.10,ax);hC=smoothstep(.0,.6,fo);if(uHem>0.){float e=p.y-uHem;hH+=smoothstep(.0225,.0200,e)*.0018;st=max(st,stitch(e-.0185,p.x+p.z));hC*=smoothstep(-.001,.004,e)*.4+.6;}`,
    colour: `c*=mix(.74,1.05,hC)*(.92+.14*n1.a);c=mix(c,c*vec3(.62,.54,.47),smoothstep(.004,-.004,seatE)*smoothstep(-.012,-.035,p.z)*.85);c*=1.-.30*st;c=mix(c,vec3(.46,.36,.24),.22*smoothstep(.62,.45,p.y)*n2.r);`
  });
}
export function wearBoots(m) {
  m.roughness = .50; m.color.setRGB(.115, .052, .026); m.normalScale?.setScalar(.25);
  weave(m, 'boots', { which: '(p.y<.7?uDye:uBelt)', more: 'uniform float uSnake;uniform vec3 uTop,uTone;' + KINDS,
    vert: 'if(p.y>.7)transformed.z-=uIn*smoothstep(.14,.05,ax)*smoothstep(0.,.06,p.z);float ar=smoothstep(-.052,-.040,p.z)*smoothstep(.062,.018,p.z)*smoothstep(.030,.0,p.y);transformed.y+=ar*.013;transformed.xz+=normal.xz*smoothstep(.030,.012,p.y)*.0035;', // a heel, an arch and a welt
    height: 'if(p.y<.7&&p.y>uTop.x+uTop.y*smoothstep(-.075,-.115,p.z)+uTop.z*smoothstep(-.015,.045,p.z))discard;if(p.y<.7)c=vec3(.128,.060,.031)*uTone;/* one leather from the sole to the top, not the painted two */vec3 pr=mat3(.80,.36,-.48,-.48,.86,-.15,.36,.35,.86)*p;vec4 n1=cn(pr*vec3(22.,16.,22.)),n2=cn(pr*57.+n1.rgb*2.6)*.6+cn(pr.zxy*131.+n1.gbr*3.)*.4;float bl=step(.90,p.y);hH=(n2.r-.5)*.0008+ridge(n1.g)*.0016*smoothstep(.2,.4,p.y)*(1.-bl);float top=(p.y-.455);hH+=seam(top)*.0016+seam((p.z+.075)*step(.06,ax))*.0*bl;st=stitch(top,p.x+p.z)*(1.-bl)+bl*smoothstep(.0012,.0004,abs(abs(p.y-.976)-.0135))*step(0.,sin((p.x+p.z)*900.));',
    colour: 'c*=p.y<.7?.84+.30*n1.a:.70+.55*n1.a;c=mix(c,c*vec3(1.9,1.75,1.6)+.015,smoothstep(.56,.80,n2.g)*(p.y<.7?.12:.34));c=mix(c,c*1.7+vec3(.05,.03,.01),st*.7);c=mix(c,vec3(.36,.27,.17),smoothstep(.055,.015,p.y+(n1.b-.5)*.03)*.16*(1.-uDamp));{float so=smoothstep(.0245,.0225,p.y),cap=length(vec2(ax-.118-.012,p.z-.150)*vec2(1.,1.))-.062;c=mix(c,vec3(.040,.027,.018)*(.7+.6*n2.b),so);c*=1.-.55*smoothstep(.0035,.0,abs(p.y-.0265));c*=1.-.45*smoothstep(.0022,.0,abs(cap))*step(.04,p.z)*(1.-so);c=mix(c,c*1.5+.03,smoothstep(.0009,.0003,abs(abs(cap)-.0042))*step(.04,p.z)*step(0.,sin(p.x*1500.))*(1.-so)*.7);if(uSnake>.5&&p.y<.7){vec3 sc=vec3(.36,.29,.15),sn=normalize(cross(dFdx(p),dFdy(p)));float sh,sr;stuff(4.,p,sn,9.,sc,sh,sr);c=mix(sc*(.75+.4*n1.a),c,max(so,st*.6));hH+=sh;}}',
    rough: 'roughnessFactor=clamp(roughnessFactor+(cn(vP*31.).b-.5)*.35+.35*smoothstep(.16,.0,vP.y),.2,1.);if(uSnake>.5)roughnessFactor*=.85;'
  });
}
/** how light it is under a skirt, as she was modelled: dark between waist and thighs */
export const UNDER = 'uniform float uLap;float under_(vec3 p){return 1.-uLap*.86*smoothstep(.18,.13,abs(p.x))*smoothstep(.70,.79,p.y)*smoothstep(.985,.93,p.y);}';
/** What a piece is made of is the fourth number of its colour: 0 to .22 cloth (and how far the wind lifts it), .5 skin, 1 leather, 2 metal, 3 denim, 4 snakeskin, 5 fur, 6 plaited palm, 7 net, 8 wood, 9 coconut, 10 jersey, 11 linen, 12 striped linen, 13 wool, 14 linen with small flowers */
const KINDS = `
vec2 flatOn(vec3 p,vec3 n){vec3 a=abs(n);return a.z>a.x&&a.z>a.y?p.xy:a.x>a.y?p.zy:p.xz;}
/* soft folds, off the grid of the noise; u: its numbers, for whatever goes with them */
float lay(vec3 p,out vec4 u){vec3 y=mat3(.80,.36,-.48,-.48,.86,-.15,.36,.35,.86)*p;u=cn(y*vec3(11.,6.,11.)+(cn(y.zxy*7.).rgb-.5)*1.7);return crease(u.r)*.7+crease(cn(y.yzx*23.+(u.gbr-.5)*1.9).g)*.3;}
float thin(float w){return smoothstep(1.4,.45,w);} /* a pattern goes before it is smaller than a dot */
void stuff(float k,vec3 p,vec3 n,float hem,inout vec3 c,out float h,out float ro){
  vec4 a=cn(p*34.),b=cn(p*90.),l=cn(p*11.);vec2 q=flatOn(p,n);h=0.;ro=.9;float st=0.;
  if(k<3.5){ /* denim: a twill of blue over white, worn pale where it rubs, stitched twice along every hem */ vec4 u_;
    float d=(q.x+q.y)*2300.,w=thin(fwidth(d)),tw=mix(.5,.5+.5*sin(d),w),f1=lay(p,u_),wear=smoothstep(.40,.80,u_.a*.6+u_.b*.5)*.45+smoothstep(.012,.0,hem)*.5;
    c=mix(c,vec3(dot(c,vec3(.4)))*1.7+vec3(.05,.07,.09),clamp(wear*.55,0.,.6));c*=mix(.80,1.16,tw)*(.92+.14*u_.g);h=f1*.0034+tw*.00010*w;st=1.;ro=.92;
  }else if(k<4.5){ /* snakeskin: small rhombs, one over the other, dark diamonds over them */
    vec2 g=(q+(l.gb-.5)*.016)*vec2(118.,74.),d_=vec2(g.x+g.y,g.y-g.x),f=fract(d_)-.5,o=floor(d_);float ed=mix(max(abs(f.x),abs(f.y)),length(f),.35)*2.,w=thin(max(fwidth(d_.x),fwidth(d_.y))*1.5),id=fract(sin(dot(o,vec2(12.9,78.2)))*43758.5),y=f.x+f.y+.5; /* a scale is a rhomb that lies on the next one down */
    vec2 z=(q+(l.rb-.5)*.060+(a.gb-.5)*.014)*vec2(8.4,6.8);float rw=floor(z.y);z.x+=.5*mod(rw,2.)+(fract(sin(rw*91.7)*437.5)-.5)*.4;vec2 o2=floor(z),e2=fract(z)-.5; /* no diamond like the next: each has its own place, size and strength */
    float r1=fract(sin(dot(o2,vec2(41.3,17.7)))*4375.5),r2=fract(sin(dot(o2,vec2(13.1,71.9)))*4375.5);e2+=(vec2(r1,r2)-.5)*.20;float dm=abs(e2.x)*(.80+.45*r2)+abs(e2.y)*(.78+.45*r1)+(a.r-.5)*.16+(b.r-.5)*.08,s0=.23+.13*r1,pat=smoothstep(s0+.035,s0-.025,dm)*(.60+.40*r2)-.55*smoothstep(s0-.10,s0-.17,dm)*step(.25,r2);
    c=mix(c,c*vec3(1.12,.94,.76),smoothstep(.35,.65,l.b)*.7);c*=.74+.52*l.r;c=mix(c,c*vec3(1.42,1.34,1.16),smoothstep(.045,.0,abs(dm-s0-.055))*.45);c=mix(c,c*vec3(.30,.24,.20),clamp(pat,0.,1.)*.85);c=mix(c,c*vec3(.42,.36,.30),step(.80,id)*smoothstep(.48,.62,a.b)*(1.-clamp(pat,0.,1.))*.8);c*=.80+.38*id;c*=mix(1.,1.-.50*smoothstep(.72,1.,ed),w);h=mix(0.,(1.-ed*ed)*.0009+(.5-y)*.0005,w)+crease(l.g)*.0018;ro=.42+.18*b.r;
  }else if(k<5.5){ /* fur: hairs that lie downwards in tufts */
    vec3 g=vec3(p.x*330.,p.y*34.+l.r*3.,p.z*330.)+(a.rgb-.5)*7.;float s_=cn(g).r,t_=cn(vec3(p.x*70.,p.y*16.,p.z*70.)+(l.rgb-.5)*3.).g;c*=.50+.62*s_+.34*t_;c=mix(c,c*vec3(1.25,1.18,1.05),smoothstep(.55,.9,t_)*.6);h=s_*.0016+t_*.0050;ro=1.;
  }else if(k>6.2&&k<6.5){ /* one strip of a leaf, dry, with its ribs */
    float e=q.x*760.+a.r*5.,w=thin(fwidth(e)),rb=.5+.5*sin(e);c*=(.80+.34*a.b)*(1.-.22*w*rb);c=mix(c,vec3(.40,.27,.11),smoothstep(.50,.78,a.g)*.55);h=rb*.0006*w;ro=.78;
  }else if(k<6.5){ /* strips of palm leaf, over and under */
    vec2 g=mat2(.7071,.7071,-.7071,.7071)*q*112.;vec2 f=fract(g),o=floor(g);float ov=mod(o.x+o.y,2.),u=ov>.5?f.x:f.y,v=ov>.5?g.y:g.x,w=thin(max(fwidth(g.x),fwidth(g.y))*2.2),id=fract(sin(ov>.5?o.x*17.3+1.7:o.y*23.1)*437.58),rd=sin(u*3.1416);
    c*=mix(1.,.52+.60*rd,w)*(.80+.36*id)*(.92+.16*sin(v*26.+u*3.));c=mix(c,vec3(.36,.25,.10),smoothstep(.62,.85,a.g)*.35);h=mix(0.,rd*.0016,w);ro=.74;
  }else if(k<7.5){ /* a net of knotted cord. From far off it is only a tone */
    vec2 g=mat2(.7071,.7071,-.7071,.7071)*q*46.;vec2 f=abs(fract(g)-.5);float d=.5-max(f.x,f.y),kn=length(f-.5),fw=max(fwidth(g.x),fwidth(g.y)),w=smoothstep(.55,.20,fw),line=smoothstep(.085+fw,.085-fw*.5,d),knot=smoothstep(.20,.16,kn),al=max(line,knot);
    if(hem>.010&&al<.5&&w>.02&&fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)<w+.35)discard;c*=.70+.45*sin((g.x+g.y)*22.)*w*.3+.35*knot;h=al*.0022;ro=.95;
  }else if(k<8.5){ /* wood */
    float g=cn(vec3(p.x*26.,p.y*26.,p.z*5.)).r*7.+p.x*60.,r_=.5+.5*sin(g*6.2832);c*=.76+.13*r_+.20*cn(vec3(p.x*210.,p.y*210.,p.z*14.)).g;h=r_*.0003+b.r*.0002;ro=.66;
  }else if(k<9.5){ /* a coconut shell with the last fibres of the husk on it */
    float f_=cn(vec3(p.x*190.,p.y*42.,p.z*190.)).r,g_=cn(p*60.).g;c*=.52+.59*f_+.22*g_;h=f_*.0011;ro=.72;
  }else if(k<10.5){ /* jersey: plain, matt, opaque */
    float d=q.x*2600.,w=thin(fwidth(d)),ga=clamp((k-10.)*2.5,0.,1.),g=.5+.5*sin(q.x*560.+a.r*9.+p.y*30.);vec4 u_;float f1=lay(p*.8,u_),ml=cn(vec3(q.x*210.,q.y*26.,3.7)).r;c*=.88+.07*a.b+.05*sin(d)*w+.09*ml;c*=.92+.10*smoothstep(0.,.5,f1);c*=1.-.16*ga*(1.-g);h=crease(l.g)*.0008+f1*.0022*(1.-ga)+ml*.00015+ga*g*.0014;h+=smoothstep(.009,.0,hem)*.0007;ro=.95; /* ga: gathered on a cord. No stitches, only an edge that is turned in */
  }else if(k>12.5&&k<13.5){ /* thick wool: a twill of yarns that are never quite the same colour, felted, in long folds from the shoulders down */
    float dn=smoothstep(.04,.50,-p.y),me=(cn(vec3(p.x*3.1,p.y*1.7,.37)).r-.5)*.11,x=p.x+me,fo=.52*sin(x*37.+1.3)+.33*sin(x*61.-p.y*1.9)+.30*(l.g-.5),d=(q.x+q.y*.9)*1050.,y=(q.x-q.y*1.1)*620.,w=thin(fwidth(d)),wy=thin(fwidth(y));
    float yarn=cn(vec3((q.x+q.y)*9.,(q.x-q.y)*150.,1.7)).g,fel=cn(p*vec3(150.,150.,150.)).r;vec4 u_;float cr=lay(p*.8,u_);
    c*=.74+.24*yarn+.20*a.b+.16*fel;c=mix(c,c*vec3(1.22,1.16,1.08)+.006,smoothstep(.62,.86,b.g)*.40);c*=mix(1.,.80+.26*(.5+.5*sin(d+1.2*sin(y))),w*.9)*mix(1.,.93+.09*sin(y),wy);c*=mix(1.,.58+.50*smoothstep(-.80,.50,fo),dn);c*=.90+.16*smoothstep(0.,.45,cr);
    float du=smoothstep(.16,.0,hem)*step(p.y,-.55)*smoothstep(.35,.75,l.r*.6+a.g*.5);c=mix(c,vec3(.33,.26,.17)*(.3+dot(c,vec3(.6))),du*.38); /* the hem has seen the beach */
    h=fo*.0105*dn+cr*.0036+(.5+.5*sin(d))*.00022*w+fel*.0005;st=.55;ro=.98;
  }else{ /* linen, plain or with a sailor's stripes */
    if(k>14.5){vec2 g=q*19.+(a.rg-.5)*.05,s2=smoothstep(.0,.03,abs(fract(g)-.5)-.25);float tw=.5+.5*sin((q.x+q.y)*1900.)*thin(fwidth((q.x+q.y)*1900.));c=mix(c,vec3(.014,.012,.013),clamp((s2.x+s2.y)*.5*(.82+.18*tw),0.,1.)*.96);} /* a check of two colours, darkest where both cross */
    else if(k>13.5){vec2 g=q*27.+(a.rg-.5)*.22,o=floor(g+.5);vec2 f=g-o+(vec2(fract(sin(dot(o,vec2(41.3,17.7)))*4375.5),fract(sin(dot(o,vec2(13.1,71.9)))*4375.5))-.5)*.55;float r_=length(f),an=atan(f.y,f.x)+o.x*2.,w_=thin(max(fwidth(g.x),fwidth(g.y))*1.6),on=step(.25,fract(sin(dot(o,vec2(7.7,31.1)))*4375.5));
      c=mix(c,vec3(.50,.19,.17),on*w_*smoothstep(.02,-.02,r_-.125-.045*cos(an*5.)));c=mix(c,vec3(.66,.47,.16),on*w_*smoothstep(.055,.03,r_));c=mix(c,vec3(.16,.21,.10),on*w_*.8*smoothstep(.02,-.02,length((f-vec2(.17,-.17))*vec2(1.,1.)*mat2(.7,.7,-1.6,1.6))-.085));c=mix(c,c*vec3(1.,.93,.90),(1.-w_)*.8);} /* small flowers, printed long ago */
    else if(k>11.5){float y=p.y+(l.r-.5)*.004;if(fract(k)>.05){float x_=abs(p.x)-.172,v_=p.y-1.38;if(x_>-.004&&p.y>1.02)y=(x_*.743-v_*.669);} /* .1 more: sleeves, with the stripes round the arm */c=mix(c,vec3(.075,.115,.20),smoothstep(.10,.0,abs(fract(y*42.)-.5)-.16)*.88);}
    float w=thin(fwidth(q.x*1500.)+fwidth(q.y*1500.));float s1=cn(vec3(q.x*46.,q.y*640.,2.3)).r,s2=cn(vec3(q.x*640.,q.y*46.,5.1)).g,ws=thin(fwidth(q.x*640.)+fwidth(q.y*640.));c*=.90+.12*a.a+.13*(s1+s2-.9)*ws+.06*sin(q.x*1500.)*sin(q.y*1500.)*w;vec4 u_;float f1=lay(p,u_);h=f1*.0044+(s1+s2)*.00020*ws;c*=.88+.15*smoothstep(0.,.5,f1);st=.7;ro=.94;
  }
  if((k>10.5||k<3.5)&&fract(k)>.2){vec3 u=abs(p);float line=1.,on=0.; /* .3 more than the plain stuff: trousers, with their seams as she was modelled. line: how far from the nearest one */
    if(p.y<1.01&&u.x<.22){line=abs(p.z+.022-(p.y-.95)*.04)+step(u.x,.06)+step(n.x*sign(p.x),.72);if(p.z>.0&&p.y>.86){float c=length(vec2(u.x-.128,(p.y-1.0)*.95))-.078;line=min(line,abs(c)+step(p.y,.9));line=min(line,abs(p.x)+step(p.y,.875));float j=p.x>0.?length(vec2(p.x*.9,min(0.,p.y-.905)))-.030:1.;line=min(line,abs(j)+step(1.,abs(j)));}
    if(p.z<-.03&&p.y>.80){vec2 b=vec2(u.x-.066,p.y-.905);float s_=max(abs(b.x)-.036,abs(b.y+abs(b.x)*.22)-.040);line=min(line,abs(s_));line=min(line,u.x+step(p.y,.86));line=min(line,abs(p.y-.968-u.x*.05));}}
    if(p.y>1.02&&p.z>.0){vec2 b=vec2(u.x,p.y-1.170);line=min(line,abs(max(b.x-.043,abs(b.y+b.x*.18)-.040)));} /* the pocket on a bib */
    float w=fwidth(line),sm=step(w,.0045),g=sm*smoothstep(.0011+w,.0004,line),th=sm*smoothstep(.0009+w*.6,.0003,abs(line-.0028))*smoothstep(-.2,.3,sin((p.y+p.z+p.x)*1500.))*thin(fwidth(p.y+p.x)*1500.*.8);c*=1.-.42*g*thin(w*300.);h-=g*.0012;c=mix(c,k<3.5?vec3(.52,.27,.09):c*.66,th*.85);}
  else if(k<3.5&&fract(k)>.05){vec3 u=abs(p);float line=1.; /* .1 more: a jacket, with yoke, pockets on the breast and a band below */
    if(u.x<.19&&p.y>.98){line=min(abs(p.y-1.340+(p.z<-.05?u.x*.16:-.012)),abs(p.y-1.048));if(p.z>-.02&&p.y<1.33){vec2 b=vec2(u.x-.098,p.y-1.283);line=min(line,abs(max(abs(b.x)-.030,abs(b.y+abs(b.x)*.25)-.030)));line=min(line,abs(u.x-.098)+step(1.045,p.y)*step(p.y,1.05)+step(1.245,p.y));}else if(p.z<-.05&&p.y<1.33)line=min(line,abs(u.x-.062-(p.y-1.05)*.10));}
    float w=fwidth(line),sm=step(w,.0045),g=sm*smoothstep(.0011+w,.0004,line),th=sm*smoothstep(.0009+w*.6,.0003,abs(line-.0028))*smoothstep(-.2,.3,sin((p.y+p.z+p.x)*1500.))*thin(fwidth(p.y+p.x)*1500.*.8);c*=1.-.42*g*thin(w*300.);h-=g*.0012;c=mix(c,vec3(.52,.27,.09),th*.85);}
  if(st>0.&&hem<.03){float along=(abs(n.y)>.75?p.x+p.z:q.x)*1500.,t1=smoothstep(.0011,.0005,abs(hem-.0065)),t2=k<3.5?smoothstep(.0011,.0005,abs(hem-.0105)):0.,s_=(t1+t2)*smoothstep(-.25,.35,sin(along))*thin(fwidth(along)*.8);c=mix(c,k<3.5?vec3(.52,.27,.09):c*.62,s_*st);h+=smoothstep(.0085,.0060,hem)*.0011;}
}
`;
/** every small piece and everything new she puts on is drawn with this one */
export function kitMat(skirt) {
  const mat = new THREE.MeshStandardMaterial({ name: skirt ? 'kit' : 'tack', vertexColors: true, side: THREE.DoubleSide, roughness: .9 }); mat.onBeforeCompile = s => { lamp(s); s.uniforms.uFur = { value: furNoise() }; s.uniforms.uDamp = wind.uDamp; s.uniforms.uLap = wind.uLap; s.uniforms.uRide = wind.uRide; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;uniform vec4 uRide;' + (skirt ? 'attribute float hem;attribute float aGlow;varying float vHem;varying float vGlow;varying vec3 vNo;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;' + (skirt ? 'vHem=hem;vGlow=aGlow;vNo=normal;if(hem<0.)transformed+=normal*max(0.,length((modelViewMatrix*vec4(position,1.)).xyz)*.00062+hem);/* a cord is never thinner than a dot */{float f=color.a<.25?color.a*4.5:0.;transformed+=vec3(position.x*2.,.30,.92)*f*uRide.x*(.010+.010*sin(uRide.y*21.+position.y*45.+position.x*18.));}' : '')); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG + (skirt ? 'varying float vHem;varying float vGlow;varying vec3 vNo;' + UNDER + KINDS : '')).replace('#include <color_fragment>', `float kd=vColor.a,hH,kRo=-1.;${skirt ? 'if(kd>2.5){vec3 c=vColor.rgb;stuff(kd,vP,normalize(vNo),vHem,c,hH,kRo);if(kd>12.5&&kd<13.5){float r=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));c*=1.+.85*r*r*r;}/* the nap of wool catches the light at the edge */diffuseColor=vec4(c*mix(1.,kd>3.5&&kd<4.5?.85:.62,uDamp),1.);}else' : ''}{vec4 a=cn(vP*34.),b=cn(vP*90.);float cl=step(kd,.25),le=step(.75,kd);hH=(crease(a.r)*.0022+crease(b.g)*.0008)*cl+(b.r-.5)*.0007*le;diffuseColor.rgb=vColor.rgb*(cl>0.?.80+.30*smoothstep(0.,.6,crease(a.r)*.7+crease(b.g)*.3):.84+.26*a.b)*mix(1.,.6,uDamp*cl);diffuseColor.a=1.;}${skirt ? 'diffuseColor.rgb*=under_(vP);' : ''}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kRo>0.?mix(kRo,kRo*.6,uDamp):kd<.25?.94:kd<.75?.56:kd<1.5?.48:.28;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=kRo>0.?0.:step(1.5,kd)*.9;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,hH);').replace('#include <opaque_fragment>', (skirt ? 'if(vGlow>0.)outgoingLight+=diffuseColor.rgb*vec3(.28,1.25,1.15)*vGlow*(.22+.92*uLampN);\n' : '') + '#include <opaque_fragment>'); }; mat.customProgramCacheKey = () => 'kit' + (skirt ? 1 : 0); return mat;
}
/** flat lists of points that belong to bones; everything here is one mesh with one material */
export class Kit {
  constructor(rider) { this.J = rider.J; this.N = rider.N; this.p = []; this.c = []; this.n = []; this.h = []; this.si = []; this.sw = []; this.i = []; }
  bone(k) { return this.N.indexOf(this.J[k]); }
  /** a sheet of (u, v): at(u, v) -> [x, y, z], col, weights(p) -> [[bone, w], ...] */
  sheet(nu, nv, at, col, wt, closed) { const b = this.p.length / 3, W = nu + (closed ? 0 : 1); for (let j = 0; j <= nv; j++) for (let i = 0; i < W; i++) { const p = at(i / nu, j / nv); this.p.push(...p); const c = typeof col === 'function' ? col(i / nu, j / nv, p) : col; this.c.push(...c); const w = wt(p).slice(0, 4); while (w.length < 4) w.push([0, 0]); this.si.push(...w.map(q => q[0])); this.sw.push(...w.map(q => q[1])); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * W + i, d = b + j * W + (i + 1) % W; this.i.push(a, d, a + W, d, d + W, a + W); } }
  /** one more point with everything it has: place, normal (or null: from its triangles), colour, bones, how far from the hem */
  point(p, n, c, w, hem = 9) { const k = this.p.length / 3; this.p.push(p.x, p.y, p.z); if (n) { this.n[k] = n; } this.c.push(...c); if (hem < 9) this.h[k] = hem; for (let q = 0; q < 4; q++) { this.si.push(w[q]?.[0] ?? 0); this.sw.push(w[q]?.[1] ?? 0); } return k; }
  shape() {
    const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n), N = this.p.length / 3, h = new Float32Array(N).fill(9); for (const k in this.h) h[k] = this.h[k]; g.setAttribute('position', F(this.p, 3)); g.setAttribute('color', F(this.c, 4)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', F(this.sw, 4)); g.setAttribute('hem', new THREE.BufferAttribute(h, 1)); g.setAttribute('aGlow', new THREE.BufferAttribute(new Float32Array(N), 1)); g.setIndex(this.i); g.computeVertexNormals(); const A = g.attributes.normal; for (const k in this.n) A.setXYZ(k, this.n[k].x, this.n[k].y, this.n[k].z); return g;
  }
  mesh(mat, sk, bind) { const m = new THREE.SkinnedMesh(this.shape(), mat); m.bind(sk, bind); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; }
}
/** bare forearms, grown out of the edge of her hands: the same mesh, the same picture, so there is neither a gap nor another tone */
export function arms(m, bone) {
  const g = m.geometry, A = g.attributes, I = g.index, V3 = i => new V().fromBufferAttribute(A.position, i), all = {}, same = {}, key = i => `${A.position.getX(i).toFixed(5)},${A.position.getY(i).toFixed(5)},${A.position.getZ(i).toFixed(5)}`, K = Array.from({ length: A.position.count }, (_, i) => key(i)); K.forEach((k, i) => (same[k] ??= []).push(i));
  for (let i = 0; i < I.count; i += 3) for (let q = 0; q < 3; q++) { const a = I.getX(i + q), b = I.getX(i + (q + 1) % 3); all[K[a] + '|' + K[b]] = [a, b]; }
  const P = [...A.position.array], N = [...A.normal.array], U = [...A.uv.array], SI = [], SW = [], X = [...I.array], get = ['getX', 'getY', 'getZ', 'getW']; for (let i = 0; i < K.length; i++) for (const f of get) { SI.push(A.skinIndex[f](i)); SW.push(A.skinWeight[f](i)); } const ROWS = 13;
  for (const [s, S] of [[1, 'Left'], [-1, 'Right']]) {
    const e = new V(s * .359, 1.210, -.063), h = new V(s * .524, 1.063, .031), d = h.clone().sub(e), L = d.length(); d.normalize(); const x = new V(0, 0, 1).addScaledVector(d, -d.z).normalize(), y = new V().crossVectors(d, x), fa = bone(S + 'ForeArm'), ha = bone(S + 'Hand');
    const next = {}; for (const k in all) { const [a, b] = all[k]; if (A.position.getX(a) * s > .4 && !all[K[b] + '|' + K[a]]) next[K[a]] = [a, b]; } const E = [], k0 = Object.keys(next)[0]; let k = k0; do { E.push(next[k]); k = K[next[k][1]]; } while (k !== k0 && next[k] && E.length < 40); if (k !== k0) continue;
    // two columns for each edge of the hand; row 0 lies on that edge, the last one hides in the sleeve
    const n = E.length * 2, G = [], ring = c => { const [a, b] = E[(c >> 1) % E.length], p = V3(a); return (c & 1 ? p.lerp(V3(b), .5) : p).sub(e); }, mid = new V(); for (let c = 0; c < n; c++) mid.addScaledVector(ring(c), 1 / n); const mx = mid.dot(x), my = mid.dot(y);
    for (let c = 0; c < n; c++) { const q = ring(c), qx = q.dot(x), qy = q.dot(y), tr = q.dot(d), a = atan2((qy - my) * 1.5, qx - mx), col = []; for (let r = 0; r <= ROWS; r++) { const v = r / ROWS, t = tr + (.056 - tr) * v, R = .0405 - .0160 * ss(.06, L - .02, t) + .0035 * exp(-(((t - .075) / .035) ** 2)), f = 1 - ss(0, .30, v), bx = cos(a) * R, by = sin(a) * R * (1 - .22 * ss(.08, L, t)); col.push(e.clone().addScaledVector(d, t).addScaledVector(x, bx + (qx - bx) * f).addScaledVector(y, by + (qy - by) * f)); } G.push(col); }
    const M = G.map(c => c.map(() => new V())), w = new V(), u = new V(), face = (a, b, c) => { const [A_, B_, C_] = [a, b, c].map(q => G[q[0]][q[1]]); u.copy(B_).sub(A_).cross(w.copy(C_).sub(A_)); for (const q of [a, b, c]) M[q[0]][q[1]].add(u); };
    for (let c = 0; c < n; c++) for (let r = 0; r < ROWS; r++) { const c1 = (c + 1) % n; face([c1, r], [c, r], [c, r + 1]); face([c1, r], [c, r + 1], [c1, r + 1]); }
    for (let c = 0; c < n; c++) { for (const q of M[c]) q.normalize(); if (c & 1) continue; const ids = same[K[E[c >> 1][0]]]; /* its own ones look into the sleeve that was there */ for (const i of ids) { N.splice(i * 3, 3, ...M[c][0].toArray()); U[i * 2] += A.uv.getX(i) < .5 ? -.006 : .006; } }
    E.forEach(([a, b], i) => { const o = P.length / 3; for (let q = 0; q < 3; q++) for (let r = 0; r <= ROWS; r++) { const c = (i * 2 + q) % n, p = G[c][r], t = p.clone().sub(e).dot(d), k = r ? ss(L - .055, L + .005, t) : 1, f = q / 2; P.push(...p.toArray()); N.push(...M[c][r].toArray()); U.push(A.uv.getX(a) * (1 - f) + A.uv.getX(b) * f + .006 * (A.uv.getX(a) < .5 ? -1 : 1), A.uv.getY(a) * (1 - f) + A.uv.getY(b) * f); SI.push(ha, fa, 0, 0); SW.push(k, 1 - k, 0, 0); if (!r && q !== 1) for (let z = 0; z < 4; z++) { const id = q ? b : a; SI[SI.length - 4 + z] = A.skinIndex[get[z]](id); SW[SW.length - 4 + z] = A.skinWeight[get[z]](id); } }
      const W = ROWS + 1; for (let q = 0; q < 2; q++) for (let r = 0; r < ROWS; r++) { const v = o + q * W + r; X.push(v + W, v, v + 1, v + W, v + 1, v + W + 1); } });
  }
  const F = (a, n) => new THREE.Float32BufferAttribute(a, n), H = new THREE.BufferGeometry(); H.setAttribute('position', F(P, 3)); H.setAttribute('normal', F(N, 3)); H.setAttribute('uv', F(U, 2)); H.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); H.setAttribute('skinWeight', F(SW, 4)); H.setIndex(X); H.userData.hands = I.count; m.geometry = H;
}
/** the skin and the shirt as she was modelled: how far out a ray meets them, and which bones move that very spot. near(v): which corners matter */
export function layers(rider, near) {
  const T = { shirt: [], skin: [] }, v = new V(), h = new V(), s = new V(), q = new V(), get = ['getX', 'getY', 'getZ', 'getW'];
  const bare = rider.parts && !rider.parts.Shirt.visible; rider.body.traverse(m => { let k = m.isSkinnedMesh && m.material.name; if (bare) k = k === 'shirt' || k === 'skin' ? '' : k === 'bare' || k === 'kit' ? 'shirt' : k; if (k !== 'shirt' && k !== 'head' && k !== 'skin') return; const A = m.geometry.attributes, I = m.geometry.index, n = min(I.count, m.geometry.drawRange.count);
    for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map(q => I.getX(i + q)); if (!t.some(q => near(v.fromBufferAttribute(A.position, q)))) continue; const [a, b, c] = t.map(q => new V().fromBufferAttribute(A.position, q)); T[k === 'shirt' ? k : 'skin'].push({ a, e: b.sub(a), f: c.sub(a), w: t.map(i => get.map(f => [A.skinIndex[f](i), A.skinWeight[f](i)])) }); } });
  return {
    /** the first thing a ray meets, or with far the last one: how far, and the weights there */
    ray(k, o, d, far) { const r = { t: far ? 0 : Infinity, w: null }; let n; for (const c of T[k]) { h.crossVectors(d, c.f); const D = c.e.dot(h); if (abs(D) < 1e-12) continue; s.subVectors(o, c.a); const u = s.dot(h) / D; if (u < -1e-4 || u > 1.0001) continue; q.crossVectors(s, c.e); const w = d.dot(q) / D; if (w < -1e-4 || u + w > 1.0001) continue; const t = c.f.dot(q) / D; if (t > 0 && (far ? t > r.t : t < r.t)) { r.t = t; n = [c, u, w]; } } if (n) r.w = this.mix([n[0].w[0], 1 - n[1] - n[2]], [n[0].w[1], n[1]], [n[0].w[2], n[2]]); return r; },
    /** the highest point of the shirt within seven millimetres, seen from the front */
    crest(x, y) { const S = .0012, X0 = -.08, Y0 = 1.32, W = 130, H = 90; if (!this.map) { const M = this.map = new Float32Array(W * H).fill(-1), { ceil, floor } = Math; for (const { a, e, f } of T.shirt) { const D = e.x * f.y - e.y * f.x; if (abs(D) < 1e-10) continue; const xs = [a.x, a.x + e.x, a.x + f.x], ys = [a.y, a.y + e.y, a.y + f.y]; for (let j = max(0, ceil((min(...ys) - Y0) / S)); j <= min(H - 1, floor((max(...ys) - Y0) / S)); j++) for (let i = max(0, ceil((min(...xs) - X0) / S)); i <= min(W - 1, floor((max(...xs) - X0) / S)); i++) { const px = X0 + i * S - a.x, py = Y0 + j * S - a.y, u = (px * f.y - py * f.x) / D, w = (e.x * py - e.y * px) / D; if (u >= 0 && w >= 0 && u + w <= 1) M[j * W + i] = max(M[j * W + i], a.z + e.z * u + f.z * w); } } }
      const i = Math.round((x - X0) / S), j = Math.round((y - Y0) / S); let z = -1; for (let q = -6; q <= 6; q++) for (let p = -6; p <= 6; p++) if (p * p + q * q <= 38) z = max(z, this.map[(j + q) * W + i + p] ?? -1); return z; },
    mix(...l) { const W = new Map(); let all = 0; for (const [w, k] of l) if (w) for (const [b, x] of w) if (x * k > 0) W.set(b, (W.get(b) || 0) + x * k); const o = [...W].sort((a, b) => b[1] - a[1]).slice(0, 4); for (const e of o) all += e[1]; return o.map(([b, x]) => [b, x / all]); }
  };
}
/** a square of red cotton, folded to a band: it lies between the skin and the collar, is tied in the opening, and its two ends lie on the shirt. Fitted to the model, moved by the same bones */
function neckerchief(K, rider, red) {
  const N = layers(rider, v => abs(v.x) < .12 && v.y > 1.28 && v.y < 1.54 && v.z > -.145), k0 = new V(-.0080, 1.4165, .0225), o = new V(), d = new V(), mix = (a, b, t) => a + (b - a) * t, dye = k => [...red.map(q => q * k), 0]; let W; const wt = () => W;
  // the band. u runs from the knot round her left side, the nape and the right side; v from behind the upper edge over the front to behind the lower one
  const out = (k, a, y) => N.ray(k, o.set(0, y, -.052), d.set(sin(a), 0, cos(a))), breast = N.ray('skin', o.set(k0.x, k0.y - .006, .3), d.set(0, 0, -1)).w;
  const room = (a, y) => { let r, q = y; for (let i = 0; i < 9 && !(r?.t < .09); i++, q += .004) r = out('skin', a, q); if (q > y + .005) r.t += (q - y - .004) * .35; const m = out('shirt', a, y); for (const e of [-.10, 0, .10]) for (const g of [-.004, .003]) { const c = out('shirt', a + e, y + g); if (c.t < m.t) m.t = c.t; m.w ??= c.w; } return [r, m]; };
  const way = u => { const c = u * 2 - 1, a = PI * (1 - .955 * Math.sign(-c) * abs(c) ** 1.35), f = abs(PI - a) / PI; return [a, f, a < PI ? 1 : -1]; }, fold = (a, f, side, v) => cos(v * 15 + sin(a * 2 + 1) * 1.3 + side * f * 2.2);
  K.sheet(34, 12, (u, v) => {
    const [a, f, side] = way(u), tie = ss(.80, .985, f), t = mix(-.62, PI + .62, v), h = mix(.0125, .0062, tie), y = mix(1.4200, 1.4660, ss(0, 1, 1 - f)) + cos(t) * h, g = sin(t), fo = fold(a, f, side, v) * (.0021 + .0012 * ss(.6, .85, f)) * max(0, g);
    const [r0, r1] = room(a, y), r = min(max(r0.t, .036) + .0030 + max(0, g) * .0042 + min(0, g) * .003 + fo + .006 * ss(.55, .85, f), r1.t - .0032), p = [sin(a) * r, y, -.052 + cos(a) * r], c = r1.w ? min(1, max(0, (r - r0.t) / (r1.t - r0.t))) : 0;
    W = N.mix([r0.w, (1 - c) * (1 - tie)], [r1.w, c * (1 - tie)], [breast, tie]); return [mix(p[0], k0.x + side * .0050, tie), mix(p[1], k0.y + .0015 + cos(t) * h, tie), mix(p[2], k0.z - .004 + g * .0055 + fo * .8, tie)];
  }, (u, v) => { const [a, f, side] = way(u); return dye((.80 + .32 * fold(a, f, side, v)) * (sin(mix(-.62, PI + .62, v)) < 0 ? .6 : 1) * (1 - .25 * ss(.88, 1, f))); }, wt);
  // the knot: one turn of the cloth over the place where four strands meet
  W = breast; K.sheet(14, 10, (u, v) => { const a = u * 6.2832, x = v * 2 - 1, e = 1 - abs(x) ** 3 * .58, cr = 1 + .13 * cos(x * 7.2 + sin(a) * 1.5 + .5) * e, bx = abs(cos(a)) ** .8 * Math.sign(cos(a)), z = bx * .0092 * e * cr, y = sin(a) * .0112 * e * cr, X = x * .0092 * (1 + .20 * sin(a)), tl = .26; return [k0.x + X * cos(tl) - y * sin(tl), k0.y + X * sin(tl) + y * cos(tl), k0.z + .0015 + z]; }, (u, v) => dye(.80 + .30 * cos((v * 2 - 1) * 7.2 + sin(u * 6.2832) * 1.5 + .5) - .35 * ss(.75, 1, abs(v * 2 - 1))), wt, true);
  // two ends: out of the knot, over the edge of the shirt and down on it
  const top = (x, y) => [N.crest(x, y), N.ray('shirt', o.set(x, y, .3), d.set(0, 0, -1)).w];
  for (const [s, tx, ty, n] of [[1, .0330, 1.3510, 0], [-1, -.0430, 1.3445, 1]]) {
    const nu = 6, nv = 12, rx = k0.x + s * .0035, ry = k0.y - .0055, len = hypot(tx - rx, ty - ry), dx = (tx - rx) / len, dy = (ty - ry) / len, G = [];
    for (let j = 0; j <= nv; j++) { const v = j / nv, e = max(0, (v - .70) / .30), w = mix(.0040, .0130, ss(-.15, .85, v)) * (1 - e ** 1.25 * .97), row = []; for (let i = 0; i <= nu; i++) { const q = i / nu * 2 - 1, b = q * w + s * (sin(v * PI) * .0040 + e * .0050), x = rx + dx * len * v - dy * b, y = ry + dy * len * v + dx * b, pl = (.0026 - .0016 * v) * (1 + cos(q * 5.6 + n * 1.3 + v * 1.8)) * (1 - q ** 4 * .8) * (1 - e * .6), [t, on] = top(x, y); row.push({ x, y, on, t: t < 0 ? -1 : t + .0036 - .0010 * v + pl, l: k0.z + .0035 + pl + v * (n ? .08 : .03) }); } G.push(row); }
    // over the edge in one bend, not down into the opening and up again; where nothing lies under it, it goes with the breast and the cloth below
    const Z = G.map((R, j) => R.map(c => max(c.t, mix(c.l, c.t < 0 ? c.l : c.t, ss(.05, .3, j / nv))))); for (let k = 0; k < 12; k++) { const O = Z.map(r => r.slice()); for (let j = 1; j < nv; j++) for (let i = 0; i <= nu; i++) Z[j][i] = max(G[j][i].t, (O[j - 1][i] + O[j + 1][i] + O[j][max(0, i - 1)] + O[j][min(nu, i + 1)]) / 4); }
    for (let i = 0; i <= nu; i++) { let n = 0; while (!G[n][i].on) n++; const w = G[n][i].on; for (let j = 0; j < n; j++) G[j][i].on = N.mix([breast, 1 - j / n], [w, j / n]); G[0][i].on = breast; }
    const col = u => Math.round((s > 0 ? 1 - u : u) * nu); K.sheet(nu, nv, (u, v) => { const j = Math.round(v * nv), c = G[j][col(u)]; W = c.on; return [c.x, c.y, Z[j][col(u)]]; }, (u, v) => { const q = (s > 0 ? 1 - u : u) * 2 - 1, e = abs(q) > .9 && v > .15 || v > .97; return [...red.map(c => c * (.86 + .26 * cos(q * 5.6 + n * 1.3 + v * 1.8) * (1 - .5 * v) - .3 * (1 - ss(0, .18, v)) - (e ? .10 : 0))), .22 * ss(.12, 1, v) * (n ? .3 : 1)]; }, wt); // the strap of the quiver lies on the right one
  }
}
/** rolled sleeves over bare forearms, a neckerchief, a pouch on the belt, a buckle. The fourth number of a colour says how it shines: 0 cloth (up to .22: how far the wind lifts it), .5 skin, 1 leather, 2 metal */
/** w: what she wears (dress() in clothes.js). Only what belongs to it is made */
export function kit(K, rider, w) {
  const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, shirt = [.70, .655, .575], red = lin('#7e3026'), B = k => K.bone(k);
  if (w.rolled) for (const [s, S] of [[1, 'Left'], [-1, 'Right']]) {
    const e = new V(s * .359, 1.210, -.063), h = new V(s * .524, 1.063, .031), d = h.clone().sub(e), L = d.length(); d.normalize(); const x = new V(0, 0, 1).addScaledVector(d, -d.z).normalize(), y = new V().crossVectors(d, x), fa = B(S + 'ForeArm'), ha = B(S + 'Hand'), ua = B(S + 'Arm'), pt = (a, t, r, k = 1, sag = 0) => { const q = e.clone().addScaledVector(d, t).addScaledVector(x, cos(a) * r).addScaledVector(y, sin(a) * r * k); q.y -= sag; return q.toArray(); };
    // three turns of the sleeve, each a little wider than the last, none quite straight
    for (let n = 0; n < 3; n++) K.sheet(22, 8, (u, v) => { const a = u * 6.2832, w = v * PI, t0 = .047 + n * .019 + .005 * sin(a * 2 + n * 2.1 + s), r = .0500 + .0035 * n + .0025 * sin(a * 3 + n * 1.7), b = .0085; return pt(a, t0 - cos(w * 1.55) * .015, r + sin(w * 1.15) * b + .0015 * sin(a * 7 + n * 3), 1); }, (u, v) => { const k = (.70 + .34 * sin(v * PI)) * (.95 + .07 * sin(u * 40 + n)); return [...shirt.map(q => q * k), 0]; }, p => { const t = new V(...p).sub(e).dot(d), k = ss(.0, -.03, t); return [[fa, 1 - k], [ua, k]]; }, true);
  }
  if (w.neck === 'scarf') neckerchief(K, rider, red);
  // belt: a brass buckle, and a pouch behind the left hip
  if (w.belt === 'belt') { const n0 = K.p.length, hi = B('Hips'), wt = () => [[hi, 1]], lea = lin('#4a2816'), brass = [.55, .38, .14]; const bx = (a, w, h) => { const c = cos(a), q = sin(a), k = (abs(c) ** 5 + abs(q) ** 5) ** -.2; return [c * k * w, .9655 + q * k * h]; }; // a frame of brass, the end of the belt in it and a tongue across
    K.sheet(2, 2, (u, v) => { const a = u * 2 - 1; return [a * .0205, .9655 + (v - .5) * .030, .1282 + .0015 * (1 - a * a)]; }, [...lea.map(q => q * .8), 1], wt);
    K.sheet(20, 5, (u, v) => { const t = v * PI, [x, y] = bx(u * 6.2832 + .1571, .0225 - cos(t) * .0030, .0178 - cos(t) * .0030); return [x, y, .1275 + sin(t) * .0042 + .0015 * (1 - (x / .0255) ** 2)]; }, (u, v) => [...brass.map(q => q * (.7 + .45 * sin(v * PI))), 2], wt, true);
    K.sheet(5, 3, (u, v) => { const t = v * PI; return [-.0235 + u * .0465, .9655 - cos(t) * .0020 * (1 - .4 * u), .1290 + sin(t) * .0028 + .0030 * sin(u * PI)]; }, (u, v) => [...brass.map(q => q * (.65 + .5 * sin(v * PI))), 2], wt);
    K.sheet(12, 8, (u, v) => { const a = u * 6.2832, b = v, sx = .034 * (abs(cos(a)) ** .5) * Math.sign(cos(a)), sz = .017 * (abs(sin(a)) ** .6) * Math.sign(sin(a)), k = sin(min(1, b * 1.15) * PI * .5) ** .5 * (1 - .15 * b); return [.103 + sx * k * .93 + sz * .55, .985 - b * .075, -.108 + sz * k * 1.05 + sx * .55 - .022]; }, (u, v) => { const flap = v < .46, k = (flap ? 1.15 : .85) * (abs(v - .46) < .04 ? .5 : 1); return [...lea.map(q => q * k), 1]; }, wt, true); if (w.pull) for (let i = n0 + 2; i < K.p.length; i += 3) if (K.p[i] > 0) K.p[i] -= w.pull; }
}

/** pearls on a string: out from under the points of the collar and down the shirt, round the ends of the neckerchief. One mesh, moved by the same bones as the cloth below */
export function pearls(rider) {
  const N = layers(rider, v => abs(v.x) < .12 && v.y > 1.24 && v.y < 1.47 && v.z > -.02), n = 31, ball = new THREE.SphereGeometry(1, 8, 6), B = ball.attributes, P = [], Q = [], SI = [], SW = [], I = [], o = new V(), d = new V(0, 0, -1), sk = rider.face.skeleton;
  const way = a => { const b = abs(a); return [Math.sign(a) * (.066 * sin(min(b, 1.55)) + .022 * max(0, b - 1.45)), 1.392 - .064 * cos(a) + .016 * max(0, b - 1)]; }; let at = [];
  { const z = a => { const [x, y] = way(a); return [x, y, .3 - N.ray('shirt', o.set(x, y, .3), d).t]; }, S = .008, end = s => { let a = 0, q = z(0); while (a < 2.3) { const p = z(s * (a + S)); if (abs(p[2] - q[2]) > .0028 && a > 1.2) break; q = p; a += S; } return a + S * .5; }; /* as far as the edge of the collar */
    const T = [], a0 = -end(-1), a1 = end(1); let L = 0, p = null; for (let i = 0; i <= 400; i++) { const q = z(a0 + (a1 - a0) * i / 400); if (p) L += hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); p = q; T.push([L, ...q]); } for (let i = 0; i < n; i++) at.push(T.find(q => q[0] >= L * (i / (n - 1)) - 1e-6).slice(1)); }
  const Z = [], mid = (n - 1) / 2; [...at.keys()].sort((a, b) => abs(a - mid) - abs(b - mid)).forEach(k => { const [x, y] = at[k]; const f = 1 - abs(k / (n - 1) * 2 - 1), r = .0050 + .0034 * f ** 2; let z = -1; for (let j = 0; j < 9; j++) { const c = j * .7854, R = j ? r * .7 : 0, t = N.ray('shirt', o.set(x + cos(c) * R, y + sin(c) * R, .3), d).t; if (t < 1) z = max(z, .3 - t + (j ? -r * .29 : 0)); } z = Z[k] = min(z, (Z[k + 1] ?? Z[k - 1] ?? z) + .0045); /* on under the point of the collar, not up on it */ const w = N.ray('shirt', o.set(x, y, .3), d).w || [[rider.N.indexOf(rider.J.Spine2), 1]], b = P.length / 3;
    for (let i = 0; i < B.position.count; i++) { P.push(x + B.position.getX(i) * r, y + B.position.getY(i) * r, z + r * .8 + B.position.getZ(i) * r); Q.push(B.normal.getX(i), B.normal.getY(i), B.normal.getZ(i)); for (let q = 0; q < 4; q++) { SI.push(w[q]?.[0] ?? 0); SW.push(w[q]?.[1] ?? 0); } } for (const i of ball.index.array) I.push(b + i); });
  const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(Q, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', F(SW, 4)); g.setIndex(I); const m = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({ color: '#f4ece0', roughness: .22, metalness: .1 })); m.bind(sk, rider.face.bindMatrix); m.frustumCulled = false; rider.face.parent.add(m); return m;
}

/** straw: plaited round and round the brim, up and down the crown; dark where the head has been, pale at the edge, and the sun comes through it a little */
export function strawMat(edge = .197) { /* edge: where the brim ends in a dark cord */
  const m = new THREE.MeshStandardMaterial({ color: '#b89c6c', roughness: .88, side: THREE.DoubleSide }); m.onBeforeCompile = s => { lamp(s); s.uniforms.uFur = { value: furNoise() }; s.uniforms.uDamp = wind.uDamp; s.uniforms.uRide = wind.uRide; s.uniforms.uEdge = { value: edge }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uEdge;' + FRAG).replace('#include <color_fragment>', `float hH;{vec3 p=vP;float r=length(p.xz/vec2(.93,1.)),a=atan(p.z,p.x),cr=step(p.y,.115)*step(r,.1005)*smoothstep(.0,.006,p.y),u=mix(r*105.,p.y*105.,cr),row=floor(u),f=fract(u),n=a*74.+row*1.57,tw=.5+.5*sin(n);float h=sin(f*3.1416)*(.55+.45*tw);hH=h*.0011;vec4 q=cn(vec3(p*21.)),q2=cn(vec3(row*3.7,a*9.,4.));vec3 c=diffuseColor.rgb*(.66+.42*h)*(.82+.34*q2.r);c=mix(c,c*vec3(1.12,1.04,.86),q.g*.5);c=mix(c,c*vec3(.50,.38,.27),smoothstep(.030,.0,abs(p.y-.036)-.004)*cr*(.55+.35*q.b));c*=mix(1.,.62,smoothstep(.122,.098,r)*(1.-cr));c=mix(c,vec3(.23,.12,.055),smoothstep(uEdge,uEdge+.004,r)*.9);c*=mix(1.,.66,uDamp);diffuseColor.rgb=c;}`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,hH);').replace('#include <opaque_fragment>', '{float bk=max(0.,-dot(normalize(vNormal),directionalLights[0].direction)*(gl_FrontFacing?1.:-1.));outgoingLight+=diffuseColor.rgb*vec3(1.,.72,.38)*directionalLights[0].color*bk*.055;}\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'straw2'; return m;
}
export function hatShape(loft) {
  const brim = loft([[.004, .088, .103], [.0, .115, .130], [-.006, .150, .165], [-.012, .180, .196], [-.014, .203, .219], [-.0165, .206, .222], [-.019, .203, .219], [-.017, .180, .196], [-.010, .150, .165], [.001, .115, .130], [.010, .088, .103]], 48, 2), p = brim.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = hypot(x, z), a = Math.atan2(z, x), e = max(0, r - .095), up = (x / r) ** 2; p.setY(i, p.getY(i) + e ** 1.35 * (1.55 * up ** 1.4 - .62 * (z / r) ** 2) + e * (.030 * sin(a * 3 + .8) + .022 * sin(a * 5 + 2))); p.setX(i, x * (1 - .55 * e * up)); } brim.computeVertexNormals();
  const crown = loft([[.0, .090, .105], [.03, .0895, .1035], [.065, .085, .098], [.092, .078, .090], [.106, .066, .078], [.110, .046, .058], [.108, .022, .030], [.107, .001, .001]], 40, 4), c = crown.attributes.position;
  for (let i = 0; i < c.count; i++) { let x = c.getX(i), y = c.getY(i); const z = c.getZ(i), t = ss(.05, .11, y), f = ss(-.075, .085, z); y += t * (.012 * (1 - f) - .006 * f); y -= t * .026 * exp(-((x / .020) ** 2)) * (.45 + .55 * f); x *= 1 - .26 * t * exp(-(((z - .062) / .030) ** 2)) - .05 * t; c.setXYZ(i, x, y, z); } crown.computeVertexNormals(); return { brim, crown };
}
