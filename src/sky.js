// The sky itself: gradient and glow, the painted clouds in the light of the hour, sun, moon, stars, rainbow, lightning and far-off rain.
import * as THREE from 'three';
import { sky, GLSL_SKY, GLSL_DOME } from './island.js';
import { W as CW, H as CH } from './clouds.js';
export function makeSky() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: sky,
    vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: /* glsl */`varying vec3 vD;uniform float uTime,uBow,uBake,uCloK;uniform vec4 uStar,uCloO,uFlash;uniform vec3 uStarE,uGround,uCloS,uCloC;uniform sampler2D uAirN,uCloA,uCloB;${GLSL_SKY}${GLSL_DOME}
    // a rounder look at the panorama than the graphics card gives by itself: no more square holes where a cloud frays
    vec4 soft(sampler2D t,vec2 u){const vec2 z=vec2(${CW}.,${CH}.);vec2 p=u*z-.5,i=floor(p),f=p-i,g=1.-f,w0=g*g*g/6.,w1=2./3.-.5*f*f*(2.-f),w3=f*f*f/6.,g0=w0+w1,g1=1.-g0,a=(i-.5+w1/g0)/z,b=(i+1.5+w3/g1)/z;return (texture2D(t,a)*g0.x+texture2D(t,vec2(b.x,a.y))*g1.x)*g0.y+(texture2D(t,vec2(a.x,b.y))*g0.x+texture2D(t,b)*g1.x)*g1.y;}
    // the clouds in this direction, brought up to now: each panorama is looked up where its cloud was when it was painted. The jitter gives soft edges a fine grain
    vec4 clouds(vec3 d){float a=1./1.24e6,L=(-d.y+sqrt(d.y*d.y+4.*a*1400.))/(2.*a);vec2 u=domeUv(d),j=(texture2D(uAirN,u*vec2(11.,2.),0.).ba-.5)*vec2(.0009,.0036);
      vec4 k=mix(soft(uCloA,domeUv(normalize(d*L+vec3(uCloO.x,0.,uCloO.y)))+j),soft(uCloB,domeUv(normalize(d*L+vec3(uCloO.z,0.,uCloO.w)))+j),uCloK);
      float s=smoothstep(.05,.84,k.a);s*=smoothstep(-.001,.012,d.y);k.rg*=s/max(k.a,.02);k.a=s;return k;}
    vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
    // one star at most per cell of a grid laid through the sphere of the sky; its cell decides size, place, colour and how it twinkles
    vec3 stars(vec3 d,float n,float few,float big){vec3 q=d*n,i=floor(q),r=h33(i+7.),r2=h33(i+61.);if(r.x>few)return vec3(0.);float e=r.x/few,s=mix(.10,.27,e*e*e)*big,l=length(q-i-.5-(r2-.5)*.5);
      return mix(vec3(1.,.80,.62),vec3(.68,.82,1.),r2.x)*(smoothstep(s,s*.25,l)*(.35+1.9*e*e)+.030/(1.+pow(l*13./big,2.)))*(.72+.28*sin(uTime*(1.5+r2.y*4.)+r2.z*40.));}
    void main(){vec3 d=normalize(vD);float m=max(dot(d,uSun),0.),y=max(d.y,0.);vec3 c=skyCol(d);
      vec4 k=clouds(d);float open=1.-k.a;
      if(uNight>.01&&d.y>0.){float air=uNight*smoothstep(0.,.16,y)*(1.-uCloud*.85); // starlight dies in the thick air low down
        vec3 mn=vec3(.52,.36,-.775);float ac=dot(d,mn),al=atan(dot(d,vec3(-.20,.933,.30)),dot(d,vec3(.83,0.,.557)))*.15915494,n1=texture2D(uAirN,vec2(al*2.,ac*.32),0.).g,n2=texture2D(uAirN,vec2(al*4.,ac*.64+.3),0.).b,core=exp(-pow((ac+(n1-.5)*.16)*4.4,2.)),lane=smoothstep(.36,.62,n2*.55+n1*.45)*exp(-pow((ac+.03+(n2-.5)*.13)*9.,2.));
        vec3 mw=mix(vec3(.030,.044,.085),vec3(.105,.088,.092),core*core)*core*(.30+1.5*n1*n2)*(1.-.82*lane);
        c+=(stars(d,150.,.10+.10*core,1.)+stars(d,58.,.05,.62)*2.2+mw*1.15)*air*open;
        if(uStar.w<1.){vec3 p0=normalize(uStar.xyz+uStarE*max(0.,uStar.w-.28)),ba=normalize(uStar.xyz+uStarE*uStar.w)-p0,pd=d-p0;float hh=clamp(dot(pd,ba)/max(dot(ba,ba),1e-6),0.,1.);c+=vec3(2.6,2.8,3.2)*smoothstep(.0032,.0,length(pd-ba*hh))*hh*hh*sin(uStar.w*3.1416)*air*open;} // a falling star now and then
        // the moon: a lit ball with grey seas, a touch past full, and its glow in the damp air
        vec3 mx=normalize(cross(uSun,vec3(0.,1.,0.))),my=cross(mx,uSun);vec2 q=vec2(dot(d,mx),dot(d,my))/.0265;float r2=dot(q,q),in_=smoothstep(1.,.90,r2)*step(0.,dot(d,uSun));
        if(r2<1.05){float sea=smoothstep(.40,.72,texture2D(uAirN,q*.055+vec2(.31,.62),0.).g*.7+texture2D(uAirN,q*.10+.17,0.).b*.3),lit=smoothstep(-.12,.55,dot(vec3(q,sqrt(max(0.,1.-r2))),normalize(vec3(-.62,.30,.72))));c=mix(c,vec3(1.75,1.78,1.72)*(1.-.46*sea)*(.05+.95*lit),in_*uNight*open);}
        c+=vec3(.62,.76,1.)*(pow(m,900.)*.30+pow(m,110.)*.10+pow(m,14.)*.030)*uNight*(1.-.75*uCloud)*(1.-in_*.8)*(.35+.65*open);}
      float low=smoothstep(.34,.0,uSun.y),disc=smoothstep(.99968-.00022*low,.99980-.00018*low,m);c+=uSunC*(1.-uBake)*(disc*mix(18.,5.,low)+pow(m,900.)*mix(2.,1.2,low))*(1.-uNight)*(1.-k.a*min(1.,1.35*exp(-.030/(y+.012))))*step(0.,d.y+.004);
      if(uBow>.01){float b=acos(clamp(dot(d,-uSun),-1.,1.))*57.2958,t=(b-39.6)/2.5,t2=(53.2-b)/3.4;vec3 w=vec3(.86,.52,.16),e=vec3(t)-w,e2=vec3(t2)-w;c+=(exp(-e*e*15.)*.34+exp(-e2*e2*15.)*.085+vec3(.045)*smoothstep(39.6,36.,b))*uBow*smoothstep(-.02,.07,d.y)*(.45+uAmb*.5)*(1.-.5*k.a);} // red outside, a paler second bow turned round, and a brighter sky within
      vec3 hz=c;float far=exp(-.050/(y+.030));
      c=mix(c,uCloS*(.42+.6*m*m)+uCloC,k.b*.62*smoothstep(.0,.14,y));
      vec3 cc=k.r*uCloS*(1.+1.5*pow(m,9.)*open*(1.-uCloud))+k.g*uCloC;
      if(uFlash.w>.002){vec3 fd=vec3(uFlash.x,0.,uFlash.z);float fa=dot(d.xz,fd.xz)/(length(d.xz)+1e-4),lobe=pow(fa*.5+.5,20.)*exp(-pow((y-.24)*3.4,2.));cc+=vec3(.72,.80,1.15)*uFlash.w*(lobe*3.2*(.25+k.g*1.5)+.22)*k.a; // the cloud is lit from within
        if(uFlash.y>0.&&fa>.8&&d.y>0.){float x=(d.x*fd.z-d.z*fd.x)*3.,p=(texture2D(uAirN,vec2(y*.42,uFlash.y),0.).g-.5)*.55+(texture2D(uAirN,vec2(y*1.7,uFlash.y+.3),0.).b-.5)*.11,g=abs(x-p*(1.-exp(-(.42-y)*6.))),br=abs(x-p-max(0.,.20-y)*(.9*fract(uFlash.y*7.)-.1)+.006*sin(y*160.));hz+=vec3(1.,1.05,1.3)*uFlash.w*(smoothstep(.0120,.003,g)*8.+.013/(g+.012)+smoothstep(.0075,.001,br)*step(y,.20)*3.)*smoothstep(.40,.30,y);c+=hz*0.;}}
      c=c*open+mix(hz*k.a,cc,far);
      if(uFlash.w>.002&&uFlash.y>0.)c=max(c,(hz-skyCol(d))*(1.-.6*k.a));
      if(uRain>.02){float az=atan(d.z,d.x)*.159155,cu=texture2D(uAirN,vec2(az*2.+uTime*.0015,.2),0.).g*.65+texture2D(uAirN,vec2(az*13.+y*.9,y*.10+.5),0.).b*.35;float v=smoothstep(.30,.0,y)*smoothstep(.40,.72,cu);c=mix(c,uHor*mix(.95,.62,smoothstep(.3,.75,cu)),uRain*v*.72);} // rain hanging from the clouds out at sea
      {float t=uAirG.w*exp(-max(cameraPosition.y-uAirM.w,-2.)*uAirS.w)/(uAirS.w*max(d.y,.004)),a=dot(d.xz,uAirS.xz)/(length(d.xz)+1e-3)*.5+.5;c=mix(c,uAirM.rgb+uAirG.rgb*a*a*a*.8*exp(-y*5.),1.-exp(-t));c=mix(c,uFogC,smoothstep(.0026,.012,uFogD)*exp(-y*3.));} // the same mist that lies over the land
      if(uBake>.5)c=mix(c,uGround*(uAmb*.42+uSunC*.62*max(uSun.y,0.)*(1.-uNight)),smoothstep(.03,-.10,d.y));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false; m.renderOrder = -1; return m;
}
