// What the ground looks like: sand, turf, jungle floor, trodden paths, red sandstone, mud, and the volcano's ash and old lava.
// Every surface is a picture from bake.js with real bumps; here they are only coloured, mixed and wetted.
import * as THREE from 'three';
import { sky, GLSL_WAVES, GLSL_NEAR0, POND_Y, LAGOON, OASIS, SPRING, onIslet, LIFT, RUN } from './island.js';
import { uShade, uMid, uRing, onMap, noiseTex, GLSL_TURF, GLSL_WRACK, GLSL_SHADE } from './shade.js';
import { SCREE, CRUST, SLAB, DIRT, HERB, LITTER, SAND, FOAM, VSPAN } from './bake.js';
import { roofUniforms, GLSL_ROOF_GROUND } from './roofs.js';
const f1 = x => (+x).toFixed(1);
const HEAD = /* glsl */`varying vec3 vK,vW;varying vec4 vB;varying float vH;uniform float uWet,uRain,uAnger,uNight;uniform vec3 uSun,uSunC,uTop,uHor;uniform vec2 uMid;uniform vec4 uRing[2];uniform sampler2D uShade,uTile,uCone,uStain;uniform sampler2DArray uMat;
float wetK,mirror,pudK;vec3 lavaE;vec2 nd,pudN,dpx,dpy;
${GLSL_WAVES}${GLSL_NEAR0}${GLSL_TURF}${GLSL_WRACK}${GLSL_SHADE}
// one of the baked surfaces: l which, s how many per metre. The second kind is turned, so that two sizes laid over each other never line up
vec4 mt(float l,vec2 p,float s){return textureGrad(uMat,vec3(p*s,l),dpx*s,dpy*s);}
vec4 mr(float l,vec2 p,float s){const mat2 R=mat2(.8,-.6,.6,.8);return textureGrad(uMat,vec3(R*p*s,l),R*dpx*s,R*dpy*s);}
vec2 sl(vec4 t){return t.rg*2.-1.;}
vec2 slr(vec4 t){vec2 q=t.rg*2.-1.;return vec2(.8*q.x-.6*q.y,.6*q.x+.8*q.y);}
// wind ripples: x how high, yz which way they lean
vec3 ripples(vec2 p){float w=5.*vn(p*.33)+1.6*vn(p*1.2+3.),q=sin(p.x*4.1+p.y*6.3+w),c=cos(p.x*4.1+p.y*6.3+w);return vec3(q*.5+.5*q*abs(q),vec2(-.55,-.84)*c*(.35+.65*abs(q)));}`;
const COLOUR = /* glsl */`
vec2 p=vW.xz;dpx=dFdx(p);dpy=dFdy(p);nd=vec2(0.);pudN=vec2(0.);mirror=0.;pudK=0.;lavaE=vec3(0.);float dst=length(cameraPosition-vW),near=1.-smoothstep(8.,30.,dst),mid=1.-smoothstep(45.,90.,dst);vec4 lay=texture2D(uShade,${onMap('p')});
vec3 gN=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix));vec3 t1=texture2D(uTile,p*.52).rgb,t2=texture2D(uTile,mat2(.8,-.6,.6,.8)*p*.19).rgb;float n1=vn(p*.11),n2=vn(p*.9),n3=near>.001?mix(t1.r,vn(p*14.),.5*near):t1.r,under=texture2D(uShade,${onMap('p')},2.).r,slope=length(gN.xz)/max(gN.y,.2);
// how much of what lies here
float pk=smoothstep(.30,.72,lay.g+(n2-.5)*.42+(t2.r-.5)*.35),gk=smoothstep(.35,.62,vK.x+(n2-.5)*.45+(n3-.5)*.2)*(1.-pk*.94),rk=vK.y,vr=length(p),vo=vr<200.?smoothstep(184.,142.,vr+(n1-.5)*44.+(n2-.5)*8.)*(1.-gk*.85):0.;
float rg=0.;if(uRing[0].x<5000.||uRing[1].x<5000.)for(int i=0;i<2;i++){float d=length(p-uRing[i].xy),k=smoothstep(uRing[i].z+.25,uRing[i].z-.55,d+(n2-.5)*.7+(n3-.5)*.4);if(k>.001){rg=max(rg,k);gk*=1.-k;rk*=1.-k;vo*=1.-k;pk=mix(pk,max(smoothstep(1.25,.25,abs(d-uRing[i].w)+(n2-.5)*.7)*.92,smoothstep(1.7,.4,d+(n2-.5)*.8)*.6),k);}}
float sk=(1.-gk)*(1.-rk)*(1.-vo);
vec3 col=vec3(0.);
// ---- sand: grain, bits of shell, wind ripples that catch the light
if(sk>.004||pk>.01){vec4 a=mt(${f1(SAND)},p,.40),b=mr(${f1(SAND)},p,.13);vec3 s=mix(vec3(.585,.435,.280),vec3(.735,.590,.415),n1*.7+vn(p*.031+9.)*.3)*(.90+.12*n2);s*=.74+.36*mix(a.a,b.a,.45)+.12*t2.g;s*=.90+.20*a.b;nd+=(sl(a)*.55*near+slr(b)*.9)*sk;
  float rm=smoothstep(2.2,4.5,vW.y)*smoothstep(.18,.48,vn(p*.055+5.))*(1.-smoothstep(14.,80.,dst))*(1.-pk)*(1.-.86*rg);if(rm>.01){vec3 r=ripples(p);s*=1.+r.x*.13*rm;nd+=r.yz*.34*rm*sk;}
  // trodden earth: hoof prints, pebbles kicked to the sides
  if(pk>.01){vec4 d=mt(${f1(DIRT)},p,.385),e=mr(${f1(DIRT)},p,.16);vec3 q=mix(vec3(.235,.160,.092),vec3(.475,.355,.225),d.a*.62+e.a*.38);q*=.62+.72*mix(d.b,e.b,.3);q=mix(q,q*vec3(1.05,1.0,.92)+.02,n1);float sandy=smoothstep(.55,.1,vK.x);q=mix(q,s*.90*(.72+.5*d.b),sandy*mix(.75,.42,rg));float k=pk*smoothstep(.0,.35,vK.x+pk*.3);s=mix(s,q,k);nd+=(sl(d)*1.25*mid+slr(e)*.8)*k*(1.-vo)*(1.-rk);}
  col+=s*sk;}
// ---- turf: thatch and clover between the blades, leaves under the trees, humus and roots in the jungle
if(gk>.004){vec4 tf=turf(p,vB,n1,n2);float th=mix(t1.r,t2.r,.42),lum=mix(.16+1.15*th,.92,smoothstep(10.,60.,dst));vec3 g=tf.rgb*lum;float nk=1.-smoothstep(9.,26.,dst);
  if(nk>.01){vec4 h=mt(${f1(HERB)},p,.62),h2=mr(${f1(HERB)},p,.41);float cv=smoothstep(.40,.60,vn(p*.31+61.)*.7+n2*.3+(1.-tf.a)*.12-.10*vB.z)*nk;vec4 c=h2.a>h.a?h2:h;vec3 lf=mix(vec3(.070,.125,.028),vec3(.215,.265,.075),c.a);lf=mix(lf,tf.rgb*(.5+1.1*c.a),.35+.5*tf.a);float m=smoothstep(.12,.30,c.a)*cv;g=mix(g*(1.-.35*cv),lf*(.62+.55*c.b),m);nd+=(h2.a>h.a?slr(h2):sl(h))*.75*m*gk;}
  float jl=vB.x*smoothstep(.20,.62,vn(p*.17+3.)*.6+n2*.4),lt=clamp(max(smoothstep(.10,.50,under)*.95,jl)+.25*smoothstep(.62,.75,vn(p*3.1+4.))*smoothstep(.45,.7,n1),0.,1.)*(1.-smoothstep(28.,70.,dst)*.55);
  if(lt>.02){vec4 l=mt(${f1(LITTER)},p,.46),q=mr(${f1(LITTER)},p,.31);if(q.b+.06*q.a>l.b)l=vec4(slr(q)*.5+.5,q.ba);float on=smoothstep(.05,.2,l.a)*smoothstep(1.05-lt*1.15,1.25-lt*1.15,vn(p*1.9+8.)*.5+l.a*.5+.25);vec3 lc=mix(vec3(.090,.052,.028),vec3(.345,.215,.098),l.a);lc=mix(lc,lc*vec3(.62,.60,.62),vB.x*.55);lc=mix(lc,vec3(.27,.27,.075),step(.72,fract(l.a*7.3))*.6);vec3 hum=mix(g,vec3(.078,.056,.034)*(.55+.9*th),lt*mix(.46,.72,vB.x));g=mix(hum,lc*(.66+.6*l.b),on*lt*mix(1.,.6,smoothstep(10.,40.,dst)));nd+=sl(l)*.8*on*lt*gk*mid;}
  if(dst<18.)nd+=vec2(textureGrad(uTile,(p+vec2(.004,0.))*.52,dpx*.52,dpy*.52).r-t1.r,textureGrad(uTile,(p+vec2(0.,.004))*.52,dpx*.52,dpy*.52).r-t1.r)*-1.3*gk*(1.-smoothstep(5.,18.,dst));
  // beyond the blades the tussocks go on: humps of long and short grass, lit from the side the sun is on, for as long as a hump is larger than a dot on the screen
  float ft=max(length(dpx),length(dpy)),tk=smoothstep(12.,42.,dst)*(1.-.6*vB.x);if(tk>.01){vec2 sd=normalize(uSun.xz+1e-4);float f1=1.-smoothstep(.35,1.1,ft),f2=1.-smoothstep(1.4,4.6,ft),tl=vn(p*.047+13.)*.6+vn(p*.17+2.)*.4,b1=vn(p*.21+90.),c1=0.,c2=0.,d1=0.,d2=0.,d3=0.;if(f1>.001){c1=vn(p*.62+20.);c2=vn(p*1.9+7.);d1=c1-vn((p+sd*.62)*.62+20.);d2=c2-vn((p+sd*.22)*1.9+7.);}if(f2>.001)d3=b1-vn((p+sd*1.9)*.21+90.);
    float hump=(c1*.6+c2*.4-.5)*f1*.62+(b1-.5)*f2*.46+(tl-.5)*.34,side=(d1*.9+d2*.8)*f1+d3*.75*f2;g*=1.+tk*.84*(hump+side*(.55+.75*clamp(uSunC.g,0.,1.)));g=mix(g,g*vec3(1.28,1.10,.80),tk*smoothstep(.56,.78,c1*f1*.5+b1*.5+tl*.12)*.55);nd-=sd*(d1*f1+d3*.6*f2)*.5*tk*gk;}
  col+=g*gk*(1.-rk)*(1.-vo*(1.-gk));}
// ---- rock: grey-brown on the steep banks, red layered sandstone on the Lookout
if(rk>.004){vec4 a=mt(${f1(SLAB)},p,.23),b=mr(${f1(SLAB)},p,.062);vec3 r=mix(vec3(.29,.215,.155),vec3(.53,.415,.31),n2*.5+a.a*.5)*(.55+.62*a.b);vec2 q=sl(a)*mid*(1.-.35*vB.z)+slr(b)*1.1*(1.-.80*vB.z);
  if(vB.z>.01){float w=(vn(p*.045)-.5)*2.6+(vn(p*.27+9.)-.5)*.7+(b.a-.5)*.28+(a.a-.5)*.30*mid,y=(vW.y+w)*.74,i=floor(y),f=y-i,id=fract(sin(i*12.9)*437.5),id2=fract(sin(i*7.7+2.)*917.3);float st=smoothstep(.04,.20,slope),big=.35+.65*step(.42,id2),up=smoothstep(.0,.035,f)*smoothstep(.30*big,.10*big,f)*big,lip=smoothstep(.16*big,.26*big,f)*smoothstep(.62,.30,f),bed=vn(vec2((vW.y+w*.55)*5.5,n1*2.)),thin=vn(vec2((vW.y+w*.4)*19.,n2*1.5));
    vec3 h=mix(vec3(.420,.205,.118),vec3(.640,.395,.240),id*.55+bed*.45);h=mix(h,vec3(.725,.560,.400),smoothstep(.66,.80,bed)*.65);h=mix(h,vec3(.300,.135,.088),smoothstep(.30,.16,bed)*.60);h=mix(vec3(.55,.325,.200),h,.40+.60*st);h*=1.+(thin-.5)*.34*st*mid;h*=.52+.42*a.a+.42*a.b;h*=1.-.34*up*st*(1.-.35*a.b);h+=vec3(.105,.070,.045)*lip*st*(.6+.6*a.b);
    h*=.93+.14*b.a;h=mix(h,h*vec3(.36,.32,.33),smoothstep(.60,.78,vn(p*.33+70.)*.55+a.a*.45)*.16); // dark varnish
    vec2 dn=gN.xz/max(length(gN.xz),.05);q+=dn*(up*.70-lip*min(slope,.6)*.8)*st+sl(a)*.7*near;
    // sand blown into the hollows and against the ledges
    float sd=smoothstep(.40,.60,vn(p*.085+33.)*.62+n2*.22+clamp(vH,0.,1.)*.30-slope*.50+lip*.16*st+(.5-a.b)*.26);if(sd>.005){vec4 c=mt(${f1(SAND)},p,.40);vec3 rp=ripples(p*1.35),sc=vec3(.690,.500,.320)*(.80+.40*c.a)*(1.+rp.x*.10*mid)*(.93+.14*n1);h=mix(h,sc,sd);q=mix(q,sl(c)*.5*near+rp.yz*.34*mid,sd);}r=mix(r,h,vB.z);}
  col=mix(col,r,rk);nd=mix(nd,q,rk);}
// ---- the volcano: cinder and ash, scree in the rills, old flows with a broken crust, and what the gases have stained
if(vr<200.){if(vo>.004){vec2 cu=p/${f1(VSPAN)}+.5;vec4 cn=texture2D(uCone,cu),sn=texture2D(uStain,cu),a=mt(${f1(SCREE)},p,.40),a2=mr(${f1(SCREE)},p,.115),b=mr(${f1(CRUST)},p,.185),b2=mt(${f1(CRUST)},p,.052);if(near>.01){vec4 g=mr(${f1(SCREE)},p,1.13);a=mix(a,vec4(a.rg*.55+(slr(g)*.5+.5)*.45,a.b*.62+g.b*.38,a.a*.7+g.a*.3),near*.8);}
    float rock=smoothstep(.30,.62,sn.r+(a.b-.35)*.35*mid),old=sn.g,cav=smoothstep(.04,.46,a.b)*.62+.38*smoothstep(.05,.5,a2.b);
    vec3 ash=mix(vec3(.060,.052,.049),vec3(.255,.212,.185),a.a*.38+a2.a*.26+sn.a*.62-.14);ash=mix(ash*(.30+1.05*cav),ash*.9,1.-mid*.75);ash=mix(ash,ash*vec3(.62,.60,.64),smoothstep(.42,.60,sn.a)*.5);
    vec3 lv=mix(vec3(.030,.028,.030),vec3(.128,.106,.095),old);lv*=.30+1.10*mix(b.a,b2.a,.35);lv*=.72+.5*a.b;lv+=vec3(.060,.055,.056)*smoothstep(.45,.85,b.b)*(.4+.6*b2.a);lv=mix(lv,lv*vec3(1.55,1.02,.74)+vec3(.018,.006,0.),old*.6*smoothstep(.35,.7,n1));
    vec3 v=mix(ash,lv,rock);float ru=clamp(sn.b*2.-1.,0.,1.),su=clamp(1.-sn.b*2.,0.,1.);v=mix(v,mix(vec3(.105,.042,.028),vec3(.345,.160,.092),mix(a.a,a2.a,.5))*(.35+.9*cav),ru*mix(.46+.36*smoothstep(.35,.65,sn.a+a2.a*.3-.15),.30,rock));v=mix(v,mix(vec3(.30,.23,.085),vec3(.66,.565,.235),a.a*.6+n3*.4)*(.6+.55*cav),su*smoothstep(.30,.62,a2.a*.4+n2*.4+a.b*.3)*.78);
    float hh=cn.b*4.-2.;v*=.86+.30*smoothstep(-.9,.9,hh);vec2 q=sl(cn)*mix(1.25,1.0,near)+mix(sl(a)*(1.+.9*near)+slr(a2)*1.4,slr(b)*(1.3+.7*near)+sl(b2)*1.2+slr(a2)*.35,rock);
    // the way up: feet have crushed the cinder to pale grit and pushed the stones aside
    float pv=smoothstep(.26,.62,lay.g+(n2-.5)*.22+(a.b-.4)*.25),rim=smoothstep(.06,.24,lay.g+(n2-.5)*.1)*(1.-pv);v*=1.+.20*rim*smoothstep(.3,.7,a2.b);if(pv>.005){vec4 d=mt(${f1(DIRT)},p,.385);d.b=mix(d.b,a.b*1.25,.40);d.a=mix(d.a,a.a,.45);v=mix(v,mix(vec3(.225,.176,.140),vec3(.415,.335,.268),d.a*.7+n1*.3)*(.42+1.05*d.b),pv*.80);q=mix(q,(sl(d)*1.7+sl(a)*.8)*mid+sl(cn)*.35,pv*.80);}
    col=mix(col,v,vo);nd=mix(nd,q,vo);}
  float an=atan(p.y,p.x),best=9.,rc=1.;for(int i=0;i<3;i++){float I=float(i),c=(i==0?2.35:i==1?3.95:5.45)+.10*sin(near0(vr)*.075+I*2.1)+.05*sin(near0(vr)*.19+I);float da=abs(atan(sin(an-c),cos(an-c)))*vr/(1.5+.022*vr);if(da<best){best=da;rc=i==0?1.:i==1?.78:.9;}}
  float ef=best+(vn(p*.8)-.5)*.6,front=13.+${f1(RUN)}*rc*smoothstep(.55,1.,uAnger),lv=smoothstep(1.,.72,ef)*smoothstep(front,front-6.,vr)*step(6.,vr);col*=1.-.50*smoothstep(1.7,.8,ef)*smoothstep(176.,140.,vr);float hot=lv*smoothstep(.5,.62,uAnger);
  if(hot>.001){vec2 q=vec2(best*2.2,vr*.42-uTime*.55);float a=vn(q*1.3+uTime*.05),b=vn(q*3.1-uTime*.08),cr=1.-abs(a*.65+b*.35-.5)*2.;float w=smoothstep(mix(.94,.56,.75),.99,cr+.10*sin(uTime*.7+vr));
    col=mix(col,vec3(.035,.028,.026),hot*.92);lavaE=(vec3(1.5,.13,.012)*(.10+w)+vec3(2.6,1.35,.28)*pow(w,3.))*hot*(.55+1.5*uAnger);if(vr<13.4)lavaE*=mix(1.,.10+.55*pow(vn(vec2(best*7.,vW.y*.55+uTime*2.4)),2.),smoothstep(13.4,12.4,vr));}
  // the throat: layered walls, sulphur under the lip, and the light of the lake climbing up them
  if(vr<15.5){vec2 dr=p/max(vr,.1);float ty=vW.y-${f1(LIFT)},lv0=44.6+7.4*uAnger*uAnger,in0=smoothstep(13.6,12.2,vr)*smoothstep(58.6,56.,ty),s1=vn(vec2(vW.y*1.9+vn(dr*3.+5.)*2.6,vn(dr*7.)*2.)),s2=vn(dr*20.+vec2(0.,vW.y*.22)),s3=vn(dr*46.+vec2(vW.y*1.7,3.));
    vec3 wl=mix(vec3(.040,.032,.030),vec3(.27,.18,.13),smoothstep(.25,.8,s1*.62+s3*.38));wl*=1.-.6*smoothstep(.12,.0,abs(fract(vW.y*.62+vn(dr*5.)*1.4)-.5)-.36);wl=mix(wl,vec3(.40,.14,.06),smoothstep(.55,.80,s2)*.55);wl=mix(wl,vec3(.52,.42,.15),smoothstep(.52,.78,s2*.6+s3*.4)*smoothstep(51.,57.,ty)*.65);wl*=.55+.75*s3;col=mix(col,wl,in0);nd*=1.-in0;
    float up=max(0.,ty-lv0),fl0=.78+.22*vn(vec2(uTime*1.3,dr.x*4.+dr.y*3.));lavaE+=in0*(vec3(.98,.17,.018)*exp(-up*.24)*(.12+.95*s1*s3*1.7+.25*s3)*fl0+vec3(2.1,.55,.05)*pow(max(0.,1.-abs(s2-.5)*2.9),6.)*exp(-up*.75)*.9)*(.72+.12*uAnger);
    lavaE+=(1.-in0)*smoothstep(15.5,12.4,vr)*vec3(.55,.12,.02)*(.10+.5*uAnger)*(.4+.6*s3);}
}
// ---- the banks and beds of the two still waters: mud, stones washed clean, green slime
if(vK.z>.001||(vW.y<${(POND_Y + .9).toFixed(2)}&&vK.x<.98&&min(distance(p,vec2(${f1(OASIS.x)},${f1(OASIS.z)})),distance(p,vec2(${f1(LAGOON.x)},${f1(LAGOON.z)})))<58.)){float hb=vW.y-${POND_Y.toFixed(2)},wl=smoothstep(.42,.05,hb+(n2-.5)*.20)*step(vr,367.)*smoothstep(0.,.02,vK.z+smoothstep(.5,.2,hb)*.5);
  if(wl>.01&&vK.z+vK.x>=0.){vec4 s=mt(${f1(SCREE)},p,.55),d=mr(${f1(DIRT)},p,.33);vec3 mud=mix(vec3(.105,.078,.050),vec3(.255,.195,.125),d.a*.7+n1*.3)*(.62+.6*d.b);float st=smoothstep(.40,.66,vn(p*.27+13.)*.6+s.b*.7);vec3 pb=mix(vec3(.20,.175,.140),vec3(.55,.50,.42),s.a)*(.45+.8*s.b);mud=mix(mud,pb,st*.85);float dp=smoothstep(-.05,-.7,hb);mud=mix(mud,mix(vec3(.040,.052,.020),vec3(.125,.150,.050),n2*.5+d.a*.5),dp*.80+.35*smoothstep(.0,-.08,hb)*smoothstep(.5,.7,vn(p*1.7)));{float sub=smoothstep(.0,-.12,hb)*(1.-smoothstep(12.,40.,dst));if(sub>0.){float ca=min(texture(uMat,vec3(p*.21+uTime*vec2(.010,.007),${f1(FOAM)})).r,texture(uMat,vec3(p.yx*.26-uTime*vec2(.008,.011),${f1(FOAM)})).r);mud*=1.+1.9*sub*smoothstep(.42,.78,ca)*clamp(uSunC.g,0.,1.);}}col=mix(col,mud,wl);nd=mix(nd,mix(sl(d)*1.0,sl(s)*1.1,st),wl);}}
diffuseColor.rgb=col;
if(near>0.)diffuseColor.rgb*=1.-.14*near*(vn(p*26.)-.5)*2.;
float cs=smoothstep(.42,.66,vn(p*.014+uTime*.012)*.65+vn(p*.037+uTime*.02)*.35);diffuseColor.rgb*=1.-.24*cs;
// gusts running over the grass: bent blades show their pale side
float gw=gk*(1.-rk)*smoothstep(8.,40.,dst);if(gw>.01)diffuseColor.rgb*=1.+(gust(p)-.55)*.30*gw;
// shade: a soft darkening right under the crowns, and beyond the real shadows the crowns' own, thrown along the sun
float ao=1.-.27*(1.-.5*sk)*under-.30*(1.-.6*sk)*clamp(vH,0.,1.)+.10*clamp(-vH,0.,1.);
ao*=1.-.56*(1.-.62*sk)*crownShade(p,uSun,uMid,clamp(uSunC.g*1.4,0.,1.));
diffuseColor.rgb*=ao;
// bright ground lights itself: the far side of a dune gets the glow of the next one, and never goes dark
diffuseColor.rgb*=1.+vec3(1.05,.92,.72)*max(sk*(1.-.6*pk),rk*vB.z*.55)*smoothstep(.62,.05,dot(gN,uSun))*clamp(uSunC.g*1.4,0.,1.);
wetK=0.;
if(vr>287.){float a=atan(p.y,p.x);float lv=soaked(a,uTime),sh=runup(a,uTime);
  // the wrack line: crumbs of weed and shell between the pieces that land.js lays there, thick along the curve and soon gone on either side; the sand under them stays a little darker
  if(dst<90.){float il=shoreR(a)-vr,w1=il-wrack1(a),w2=il-wrack2(a),b1=exp(-w1*w1*2.6),b2=exp(-w2*w2*1.8)*.45;if(b1+b2>.005){float wk=b1*smoothstep(.25,.6,vn(vec2(a*46.*1.3+7.,2.))*.6+n1*.4)+b2;if(wk>.005){float v31=vn(p*31.),cr=vn(p*13.)*.42+v31*.34+t1.g*.38,fd=1.-smoothstep(12.,60.,dst)*.55;
    diffuseColor.rgb*=1.-.16*wk*smoothstep(.2,.7,n2)*fd;float on=smoothstep(.80-.24*wk,.92-.20*wk,cr)*min(1.,wk*1.6)*fd;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.30,.215,.130),vec3(.60,.50,.38),smoothstep(.40,.70,v31)),on*.55);}}}
  float damp=smoothstep(.62,.12,vW.y+(n2-.5)*.18)*.55;float film=smoothstep(.05,-.01,vW.y-max(lv,sh));wetK=max(damp,film);mirror=film*(1.-smoothstep(.02,.0,vW.y-sh));
  float ln=smoothstep(.03,.0,abs(vW.y-lv-.004))*step(sh,lv)*smoothstep(.02,.10,vW.y);if(ln>.005)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95),ln*smoothstep(.45,.7,vn(p*6.))*.55);
  // moving light through the shallows with subtle prismatic caustic shimmer in sunlight
  float sub=smoothstep(.0,-.25,vW.y);if(sub>0.){vec2 q=p*1.7;float c1=vn(q+uTime*.5),c2=vn(q*1.3-uTime*.4+7.),c3=vn(q*1.32-uTime*.42+7.07);vec3 ca=vec3(pow(max(0.,1.-abs(c1-c2)*1.6),8.),pow(max(0.,1.-abs(c1-mix(c2,c3,.5))*1.6),8.5),pow(max(0.,1.-abs(c1-c3)*1.6),8.));diffuseColor.rgb*=1.+ca*vec3(1.06,1.02,.88)*.92*sub*smoothstep(-3.2,-.25,vW.y)*clamp(uSunC.g*1.35,0.,1.);}
}
wetK=max(wetK,vK.z*.8);
// rain darkens the ground. Sand drinks it; on trodden earth and in the dips of the grass it stands in puddles with a muddy rim, and dries slowly
if(uWet>.01){float rw=uWet*(1.-roofGround(p));if(rw>.01){float soak=sk*(1.-pk),pn=vn(p*.55+3.)*.50+vn(p*1.7+8.)*.24+n1*.14+t2.r*.12+clamp(vH,-.4,.5)*.34+pk*.10,lev=1.-smoothstep(.05,.15,slope),keep=(1.-vK.y)*(1.-soak)*lev,rim=smoothstep(.46,.60,pn)*keep,pud=smoothstep(.605,.635,pn)*keep*smoothstep(.35,.9,rw)*mid;/* from afar grass hides them */
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.72,.62),rim*rw*.5);wetK=max(wetK,rw*max(mix(.34,.50,rim),pud));pudK=pud;if(pud>.02&&near>0.)pudN=(vec2(vn(p*8.+uTime*4.),vn(p.yx*8.-uTime*4.6))-.5)*(.05+.32*uRain)*pud*near;}}
diffuseColor.rgb*=mix(1.,.50,wetK*(1.-gk*.6));`;
/** the islet's ground: the same but for its own coast and spring, no volcano, white coral sand, and pale limestone instead of red sandstone */
const pale = src => { let t = src; const put = (a, b) => { if (!t.includes(a)) throw new Error('soil: ' + a.slice(0, 60)); t = t.replace(a, () => b); };
  put('*.92*sub*', '*.42*sub*');
  { const a = t.indexOf('// ---- the volcano'), b = t.indexOf('// ---- the banks and beds'); t = t.slice(0, a) + t.slice(b); } put('vo=vr<200.?smoothstep(184.,142.,vr+(n1-.5)*44.+(n2-.5)*8.)*(1.-gk*.85):0.', 'vo=0.');
  put(`min(distance(p,vec2(${f1(OASIS.x)},${f1(OASIS.z)})),distance(p,vec2(${f1(LAGOON.x)},${f1(LAGOON.z)})))<58.`, `distance(p,vec2(${f1(SPRING.x)},${f1(SPRING.z)}))<24.`); put('*step(vr,367.)', '');
  put('mix(vec3(.585,.435,.280),vec3(.735,.590,.415),', 'mix(vec3(.665,.560,.420),vec3(.800,.700,.555),');
  put('if(vr>287.){float a=atan(p.y,p.x);', 'vec2 iq=p-ISLE.xy;{float a=atan(iq.y,iq.x),sE=.55+.45*isleOpen(a);'); put('sh=runup(a,uTime);', 'sh=(runup(a,uTime)+.05)*sE-.05;lv*=sE;'); put('float il=shoreR(a)-vr,', 'float il=isleR(a)-length(iq),');
  put('vec3 h=mix(vec3(.420,.205,.118),vec3(.640,.395,.240),id*.55+bed*.45);h=mix(h,vec3(.725,.560,.400),smoothstep(.66,.80,bed)*.65);h=mix(h,vec3(.300,.135,.088),smoothstep(.30,.16,bed)*.60);h=mix(vec3(.55,.325,.200),h,.40+.60*st);', 'vec3 h=mix(vec3(.345,.315,.255),vec3(.610,.565,.465),id*.5+bed*.5);h=mix(h,vec3(.735,.690,.580),smoothstep(.64,.80,bed)*.6);h=mix(h,vec3(.205,.190,.150),smoothstep(.30,.16,bed)*.60);h=mix(vec3(.50,.46,.365),h,.40+.60*st);h=mix(h,mix(vec3(.105,.125,.045),vec3(.215,.225,.090),a.a),smoothstep(.50,.68,vn(p*.23+11.)*.6+a.a*.25+n2*.2)*(1.-.75*st)*.8);');
  put('h+=vec3(.105,.070,.045)*lip', 'h+=vec3(.095,.088,.070)*lip'); put('sc=vec3(.690,.500,.320)', 'sc=vec3(.640,.560,.420)'); { const [gx, gz] = onIslet(15, 99.5); put('wetK=0.;\n', `wetK=0.;diffuseColor.rgb*=1.-.30*smoothstep(6.6,3.6,distance(p,vec2(${f1(gx)},${f1(gz)})));\n`); } return t; };
/** turns a plain material into the island's ground; `pics` come from bake() */
export function soil(mat, pics, tile, wind, GLSL_WIND, isle) {
  const code = isle ? pale(COLOUR) : COLOUR;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, wind, roofUniforms, { uWet: sky.uWet, uRain: sky.uRain, uSun: sky.uSun, uSunC: sky.uSunC, uTop: sky.uTop, uHor: sky.uHor, uAnger: sky.uAnger, uNight: sky.uNight, uShade, uMid, uRing, uTile: { value: tile }, uNo: { value: noiseTex() }, uMat: { value: pics.tiles }, uCone: { value: pics.cone }, uStain: { value: pics.stain } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mixk;attribute vec4 biome;attribute float hollow;varying vec3 vK,vW;varying vec4 vB;varying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=mixk;vW=position;vB=biome;vH=hollow;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_WIND + GLSL_ROOF_GROUND + HEAD).replace('#include <color_fragment>', code)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=lavaE*mix(1.,.62,uNight);')
      .replace('#include <roughnessmap_fragment>', 'float glaze=max(mirror,pudK),roughnessFactor=mix(mix(1.,.16,wetK*wetK),.032,glaze);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(normalize(gN+vec3(nd.x,0.,nd.y)*(1.-max(wetK*.90,glaze*.97))+vec3(pudN.x,0.,pudN.y)),0.)).xyz);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif(glaze>.01){vec3 gV=normalize(cameraPosition-vW),gNw=normalize(gN+vec3(pudN.x,0.,pudN.y));float gF=pow(clamp(1.-max(dot(gNw,gV),0.),0.,1.),4.2)*glaze;reflectedLight.directDiffuse*=1.-gF*.45;reflectedLight.indirectDiffuse*=1.-gF*.45;reflectedLight.indirectSpecular*=1.+glaze*.55;reflectedLight.indirectSpecular+=mix(uHor,uTop,.28)*gF*.34*(1.-uNight*.45);}');
  }; mat.customProgramCacheKey = () => isle ? 'soilisle' : 'soil'; return mat;
}
