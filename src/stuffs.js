// What the newer clothes are made of, drawn dot by dot like the stuffs in dress.js: mail, hammered iron, quilted cloth, worn hide, bone, bamboo, braided grass,
// and cloth with a pattern. Patterns never come from colours on the triangles, those are far too large. Needs BUMP and KINDS before it.
/** the fourth number of a colour. A tenth or more behind the point changes a detail, see the shader */
export const MAIL = 16, PLATE = 17, QUILT = 18, STUDDED = 19, HIDE = 20, HERALD = 21, WOVEN = 22, BONE = 23, JUTE = 24, GLASS = 25, GEM = 25.5, GLOSS = 26, SATIN = 26.5, TIGHTS = 26.8, SKULLS = 26.2, SWIM = 27, BAMBOO = 28, PLUME = 29, BRAID = 13.35;
export const STUFFS = `
float kMe=0.;
float h21(vec2 p){return fract(sin(dot(p,vec2(41.3,17.7)))*4375.5);}
/* metres round her trunk and up it: a pattern on a body must not jump where the skin turns */
vec2 trunk(vec3 p){return vec2(atan(p.x,p.z+.035)*.125,p.y);}
float armOf(vec3 p){float x=abs(p.x)-.172,y=p.y-1.38;return min(x*.688-y*.624,x*.624+y*.688+.085);}
/* metres down the sleeve and round it, or the trunk */
vec2 cloth(vec3 p){if(armOf(p)>0.){float x=abs(p.x)-.172,y=1.38-p.y;return vec2(atan(p.z+.045-.09*(x*.743+y*.669),x*.669-y*.743)*.05,-(x*.743+y*.669));}return trunk(p);}
void ring(vec2 q,vec2 o,float s,inout float top,inout float lit){vec2 d=(q-o)*vec2(1.,1.22);float r=abs(length(d)-.0060),z=1.-r/.0019;if(z>0.){z=sqrt(z)*.0019+s*d.x*.32+.003;if(z>top){top=z;lit=.5+.5*clamp(d.y/.0060,-1.,1.);}}}
void more(float k,vec3 p,vec3 n,float hem,inout vec3 c,out float h,out float ro){
  vec4 a=cn(p*34.),b=cn(p*90.),l=cn(p*11.);vec2 q=flatOn(p,n);h=0.;ro=.6;float f=fract(k);
  if(k<17.){ /* mail: every ring goes through four others, each row leans the other way */
    vec2 W=vec2(.0141,.0084);float w=thin((fwidth(q.x)+fwidth(q.y))*190.),top=0.,lit=.6;if(w>.02){float r0=floor(q.y/W.y);for(float j=-1.;j<2.;j++){float r=r0+j,m=mod(r,2.),x=floor(q.x/W.x+.5*m)-.5*m;ring(q,vec2(x*W.x,(r+.5)*W.y),m*2.-1.,top,lit);ring(q,vec2((x+1.)*W.x,(r+.5)*W.y),m*2.-1.,top,lit);}}
    float on=smoothstep(.0,.0016,top),gl=cn(vec3(q*150.,2.)).r;vec3 st=c*(.45+.50*a.r+.75*lit);st=mix(st,vec3(.15,.065,.03),smoothstep(.58,.80,l.g*.6+a.b*.4)*.55);c=mix(c*(.26+.50*gl+.16*sin(q.y*748.)*thin(fwidth(q.y)*500.)),mix(vec3(.010,.009,.008),st,on),w);c*=.78+.44*l.r;h=0.;h=mix(gl*.0030,top*.75,w)+crease(l.b)*.0030;kMe=mix(.45,.62*on,w);ro=mix(.62,.42,w*on);
    if(hem<.0045&&hem>=0.)c*=.55;
  }else if(k<18.){ /* iron beaten by hand: dents, a rolled edge, rust where water sat. .3: that edge is brass, .6: blackened */
    float ham=cn(p*vec3(27.,24.,27.)).r,fine=b.r,rim=f>.55?.0036:.0062,e=hem;c*=.72+.52*ham+.14*fine;h=(ham-.5)*.0040+(l.g-.5)*.002;kMe=.66;ro=.36+.26*a.g;
    float sc=cn(vec3((q.x+q.y*.6)*26.,(q.y-q.x*.6)*380.,1.3)).r;c*=1.+smoothstep(.76,.95,sc)*.14*thin(fwidth(q.x)*300.); /* scratches */
    float rust=smoothstep(.50,.74,l.r*.50+a.b*.40+.16*smoothstep(.030,.0,e-rim))*(f>.55?.35:1.);
    h*=smoothstep(rim,rim+.006,e);if(e<rim+.0075){float g=smoothstep(.0014,.0,abs(e-rim-.0045));c*=1.-.45*g;h-=g*.0010;}
    if(e<rim){float z=e/rim*2.-1.;h=(1.-z*z)*.0026;if(f>.2&&f<.5){c=vec3(.52,.36,.125)*(.70+.55*fine);rust*=.15;}else c=mix(c,vec3(.52,.51,.48),.35+.4*(1.-z*z));ro=.33;}
    c*=1.-.50*smoothstep(.0030,.0,abs(e-rim));c=mix(c,vec3(.17,.070,.030)*(.55+1.*b.g),rust*.80);kMe*=1.-rust*.85;ro=mix(ro,.92,rust);
  }else if(k<19.){ /* two layers of linen with wool between, sewn through in rhombs. .3: in upright channels */
    vec2 t=cloth(p);float g=.034;vec2 u=f>.2?vec2(t.x/.024,.25):vec2(t.x+t.y,t.x-t.y)/g;vec2 r=abs(fract(u)-.5);float d=.5-max(r.x,f>.2?0.:r.y),m=(f>.2?.024:g*.707)*d,puff=1.-exp(-m*230.);
    float al=(f>.2?t.y:(r.x>r.y?u.y:u.x)*g)*900.;h=puff*.0068+crease(a.r)*.0010;c*=.60+.46*puff+.10*b.r;c=mix(c,c*vec3(.86,.78,.66),smoothstep(.45,.8,l.r)*.5);c*=1.-.26*smoothstep(.0012,.0004,m)*(.5+.5*step(0.,sin(al)))*thin(fwidth(m)*500.);c*=.95+.05*sin(q.x*1500.)*sin(q.y*1500.)*thin(fwidth(q.x*1500.));
    h*=smoothstep(.008,.014,hem);if(hem<.010){h+=smoothstep(.0,.005,hem)*smoothstep(.010,.005,hem)*.003;c*=.82;}ro=.95;
  }else if(k<20.){ /* plates sewn in between leather: one sees the rivets, three by three, and where one plate ends */
    vec2 t=trunk(p);float R=.047,y=(t.y-.930)/R,r=floor(y),fy=(y-r)*R,sh=.5*mod(r,2.)*.058,x=(t.x+sh)/.058,ix=floor(x),fx=(x-ix)*.058;vec4 u_;float fo=lay(p*.8,u_),pl=smoothstep(.0,.006,min(fy,R-fy))*smoothstep(.0,.005,min(fx,.058-fx));
    c*=(.74+.40*a.b+.24*b.r)*(.60+.42*pl);c=mix(c,c*vec3(1.7,1.55,1.35)+.008,smoothstep(.55,.82,b.g*.5+l.b*.5)*.45+smoothstep(.006,.0,abs(fy-R+.004))*.16);h=pl*.0030+fo*.0010+b.r*.0004;ro=.60+.2*a.g;
    if(hem>.012){vec2 v=vec2(abs(fx-.029),fy-R*.74);v.x=min(v.x,abs(v.x-.0105));float d=length(v),w=thin(fwidth(t.y)*260.);if(d<.0033){float z=sqrt(1.-d*d/.0000109);h+=z*.0026;vec3 m=mix(vec3(.50,.35,.13),vec3(.40,.39,.37),step(.5,f));c=mix(c,m*(.75+.5*b.b),w);kMe=.7*w;ro=.34;}else c*=1.-.50*smoothstep(.0062,.0033,d)*w;}
    else{float z=hem/.012*2.-1.;h=(1.-z*z)*.0020;c*=.62;c=mix(c,vec3(.42,.31,.17),smoothstep(.0011,.0005,abs(hem-.0088))*step(0.,sin((q.x+q.y+p.z)*1100.))*.75);}
  }else if(k<21.){ /* hide that has been worn and oiled for years. A line of thread along every edge; .3: a pressed line beside it, .6: boiled hard */
    vec4 u_;float fo=lay(p,u_),g1=cn(p*230.).r,g2=ridge(cn(p*70.+a.rgb*.7).g)*(f>.5?.35:.8);c*=.66+.36*a.r+.22*g1+.10*l.g;c=mix(c,c*vec3(.55,.48,.42),smoothstep(.50,.78,l.r)*.55);c=mix(c,c*vec3(1.75,1.62,1.45)+.012,smoothstep(.52,.86,b.g*.45+a.b*.55)*.45+smoothstep(.0038,.0,hem)*.55);
    c*=1.-.30*g2*g2;h=g1*.0004-g2*g2*.0006+(f>.5?crease(l.g)*.0006:fo*.0011);ro=.52+.22*a.g-(f>.5?.10:0.);
    if(hem<.03){float al=(p.x*.9+p.y*1.1+p.z*.8)*900.,w=thin(fwidth(al)*.8),t1=smoothstep(.0013,.0006,abs(hem-.0072));c=mix(c,vec3(.50,.38,.21)*(.7+.5*b.b),t1*smoothstep(-.35,.25,sin(al))*w*.85);h-=t1*.0007;h+=smoothstep(.0,.0030,hem)*smoothstep(.0100,.0072,hem)*.0009;if(f>.2&&f<.5){float g=smoothstep(.0013,.0,abs(hem-.0135))+smoothstep(.0013,.0,abs(hem-.0165));c*=1.-.38*g;h-=g*.0009;}}
  }else if(k<22.){ /* a knight's linen: a cross with wide ends, cut out and sewn on, and a woven border along the hems */
    vec3 bone_=vec3(.60,.52,.37)*(.86+.22*a.g);float worn=smoothstep(.66,.84,b.r*.45+a.r*.55);{vec2 e=vec2(p.x,p.y-1.232),v=abs(e);float A=e.y<0.?.150:.098,B=.088,w1=.0145+.95*pow(max(0.,v.y-.024)/A,2.4)*.030,w2=.0145+.95*pow(max(0.,v.x-.024)/B,2.4)*.030,d=min(max(v.x-w1,v.y-A),max(v.y-w2,v.x-B)),fw=min(.003,fwidth(d));d=p.z>.0?d:1.;
      c=mix(c,bone_,smoothstep(fw,-fw,d)*(1.-.45*worn));c*=1.-.42*smoothstep(.0014,.0004,abs(d));float s1=smoothstep(.0011,.0005,abs(d+.0045))*step(0.,sin((e.x+e.y)*900.+(v.x>v.y?0.:1.)));c*=1.-.35*s1*thin(fwidth(e.x+e.y)*700.);h+=smoothstep(.0015,-.0015,d)*.0011;}
    vec3 sv=c;float hs=h;stuff(11.,p,n,9.,c,h,ro);h+=hs;if(hem<.0175&&hem>.003){float al=(p.y>1.2?atan(p.x,p.z+.05)*.09:trunk(p).x)/.0105,x=abs(fract(al)-.5)*2.,y=(hem-.0110)/.0062,d=x*.9+abs(y)-.62,w=thin(fwidth(al)*1.6);c=mix(c,bone_,smoothstep(.06,-.06,abs(y)-1.));c=mix(c,vec3(.13,.030,.026),smoothstep(.07,-.07,d-.05)*w*step(abs(y),.9)+(1.-w)*.3*step(abs(y),.9));h+=smoothstep(1.,.8,abs(y))*.0009;}if(hem<.004)c*=.72;
  }else if(k<23.){ /* woven on a loom of sticks: bands and zigzags. .0: level, dipping to the middle; .3: along the hem; .6: narrow bands for a wrist */
    float v,u;if(f>.5){v=hem;u=(p.x+p.y+p.z)*1.4;}else if(f>.2){v=hem;u=trunk(p).x+q.y*.0;}else{u=trunk(p).x*1.25;v=p.y-abs(p.x)*.42-.845;}
    vec3 cr=vec3(.66,.55,.36),dk=vec3(.075,.030,.022),oc=vec3(.55,.29,.055),te=vec3(.050,.165,.165),base=c;float y=f>.5?v*7.:f>.2?v*1.9:v,w=thin(fwidth(u)*70.),zz=abs(fract(u/.036)-.5)*.036;
    #define BAND(a_,b_) (smoothstep(-.0009,.0009,y-(a_))*smoothstep(.0009,-.0009,y-(b_)))
    c=mix(c,dk,BAND(.012,.020));c=mix(c,oc,BAND(.020,.032));c=mix(c,dk,BAND(.032,.036));{float z=y-.056-zz*1.3+.012;c=mix(c,cr,BAND(.036,.086));c=mix(c,dk,BAND(.036,.086)*w*(smoothstep(.0055,.0040,abs(z))));c=mix(c,te,BAND(.036,.086)*w*smoothstep(.0045,.0030,abs(z-.013)));}c=mix(c,dk,BAND(.086,.090));c=mix(c,te,BAND(.090,.102));c=mix(c,dk,BAND(.102,.106));
    c=mix(c,cr,BAND(.150,.157));c=mix(c,oc,BAND(.163,.180));c=mix(c,cr,BAND(.186,.193));{float d=abs(y-.232)+zz*1.1;c=mix(c,cr,w*smoothstep(.0225,.0210,d));c=mix(c,dk,w*smoothstep(.0135,.0120,d));c=mix(c,oc,w*smoothstep(.0065,.0050,d));}c=mix(c,cr,BAND(.270,.277));c=mix(c,oc,BAND(.283,.300));c=mix(c,cr,BAND(.306,.313));c=mix(c,dk,BAND(.360,.372));c=mix(c,oc,BAND(.372,.380));
    stuff(13.,p,n,hem,c,h,ro);float rib=.5+.5*sin(y*(f>.5?300.:1250.));float wr=thin(fwidth(y)*(f>.5?300.:1250.));c*=1.-.16*(1.-rib)*wr;h+=rib*.0004*wr;
  }else if(k<24.){ /* bone, scraped clean: long cracks, pores at the ends */
    float g=cn(vec3(q*vec2(90.,90.),p.z*30.)).r,cr=ridge(cn(p*vec3(34.)+a.rgb).g);c*=.80+.22*a.g+.12*g;c=mix(c,vec3(.34,.23,.12),smoothstep(.78,.96,cr)*.55+smoothstep(.62,.85,l.g)*.30+smoothstep(.012,.0,hem)*.42);h=-smoothstep(.80,.96,cr)*.0008+g*.0003;ro=.42+.2*a.r;
  }else if(k<25.){ /* grass and hemp, plaited: three strands over and under. .3: the rows lie level, as in a sole */
    vec2 t=f>.2?vec2((p.x+p.z*1.3)*1.,p.y):q;float H=f>.2?.0078:.0105,y=t.y/H,r=floor(y),v=fract(y)-.5,s=mod(r,2.)*2.-1.,u=t.x/(H*1.15)+s*v*.95+.5*r,z=fract(u)-.5,w=thin(max(fwidth(u),fwidth(y))*1.7),st=sqrt(max(0.,1.-3.2*v*v))*sqrt(max(0.,1.-3.0*z*z));
    float fb=cn(vec3(t.x*260.+v*90.*s,t.y*420.,3.)).r;c*=mix(.80,.34+.74*st,w)*(.78+.40*fb)*(.86+.28*h21(vec2(floor(u),r)));h=st*.0024*w+fb*.0003;ro=.92;
  }else if(k<26.){ /* glass the sea has ground: dull at the edge, light inside */
    if(f>.3){ /* a cut stone: every facet throws the light another way */ float z=abs(sin(dot(n,vec3(7.3,11.1,5.7))+dot(normalize(p-vec3(0.,1.2,0.)),n)*3.)),y=abs(sin(dot(n,vec3(13.,4.,9.))*1.7));c*=.38+1.5*z*z*z+.55*y;c+=vec3(.9)*pow(z*y,9.)*.55;kMe=.25;ro=.07;}else{
    c*=.80+.30*a.g+.25*l.r;c=mix(c,c*1.5+.10,smoothstep(.55,.9,a.r)*.4);h=(b.r-.5)*.0003;ro=.20+.16*b.g;}
  }else if(k<27.){ /* smooth and hard: coral, pearl, glazed clay */
    if(f>.7){ /* a net of thin thread, 31 rhombs round the leg. It bends round the ankle with her foot; far away it is only a shade */ const vec2 O_=vec2(.060,.130);vec2 e_=vec2(O_.x-p.z,O_.y-p.y);float s_,r_,b_;
      if(p.y>O_.y){s_=p.y-O_.y;r_=e_.x;b_=0.;}else if(e_.x<0.){s_=-.176+e_.x;r_=e_.y;b_=1.;}else{float q_=atan(e_.y,e_.x);s_=-q_*.112;r_=length(e_);b_=q_/1.5708;}
      float l_=clamp((.86-p.y)/.73,0.,1.),zc=mix(O_.x+.028+.036*l_,.103,b_),xc=mix(.090+.027*l_,.147,b_);vec2 t=vec2(atan(abs(p.x)-xc,zc-r_)*.058219,s_),g=vec2(t.x+t.y*.62,t.x-t.y*.62)/.0118;vec2 r=.5-abs(fract(g)-.5);float d=min(r.x,r.y),w=thin(length(fwidth(p))*160.),kn=smoothstep(.17,.09,max(r.x,r.y));h=smoothstep(.09,.02,d)*.0007*w;ro=.75;
      if(hem>.008||p.y<.5){if(w>.35){if(d>.075+.05*kn)discard;}else if(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>.32)discard;}}
    else if(f>.1&&f<.3){ /* black cotton, printed with skulls: in rows, every second one shifted, small bones between */ float hd=step(1.52,p.y);vec2 t=vec2(atan(p.x,p.z+mix(.055,.075,hd))*mix(.075,.094,hd),p.y-mix(1.400,1.655,hd)),g=t/vec2(.040,.034);float rr=floor(g.y+.5);vec2 q_=vec2(fract(g.x+.5*mod(rr,2.)+.5)-.5,g.y-rr)*vec2(.040,.034)/.0118;q_.y=-q_.y;
      float w=thin((fwidth(g.x)+fwidth(g.y))*1.5),ax_=abs(q_.x),cr=length(q_*vec2(1.,1.08)+vec2(0.,.22))-.62,jw=max(ax_-.36,abs(q_.y-.42)-.24),ey=length((vec2(ax_,q_.y)-vec2(.26,-.10))*vec2(1.,1.1))-.17,ns=max(ax_-.08,abs(q_.y-.18)-.09),th=q_.y>.40?abs(fract(q_.x*6.)-.5)-.40:-1.;float sk_=min(cr,jw);bool on_=sk_<0.&&ey>0.&&ns>0.&&th<0.;vec2 z_=vec2(fract(g.x+.5*mod(rr,2.))-.5,g.y-rr)*vec2(.040,.034)/.0118;float bn=min(abs(z_.x*.55-z_.y*.83),abs(z_.x*.55+z_.y*.83));if(bn<.085&&length(z_)<.62)on_=true;
      float wv=.90+.10*sin(p.x*1500.)*sin(p.y*1500.)*thin(fwidth(p.y)*1500.);c*=(.85+.5*a.g)*wv;c=mix(c,vec3(.72,.68,.60)*(.80+.3*b.r)*wv,on_?w:(1.-w)*.22);h=(a.r-.5)*.0008;ro=.92;if(hem<.0045&&hem>=0.)c*=.7;}
    else if(f>.3){ /* satin: long soft lights that follow the folds */ float s_=cn(vec3(p.x*9.,p.y*2.2,p.z*9.)).r,s2=cn(vec3(p.x*26.,p.y*6.,p.z*26.)).g;c*=.62+.80*s_*s_+.25*s2;c+=c*.8*smoothstep(.58,.85,s_);h=(s_-.5)*.0030+(s2-.5)*.0010;ro=.36+.12*a.g;if(hem<.0060&&hem>=0.)c*=.72;}else{
    c*=.86+.22*a.g;c=mix(c,c*.62,smoothstep(.62,.9,b.r)*.5);h=(b.g-.5)*.0004;ro=.30+.15*a.r;}
  }else if(k<28.){ /* swimming things: jersey in two colours. .1 stripes, .2 a coral reef, .3 blossoms, .4 dark sleeves and sides, .0 plain */
    vec2 t=cloth(p);float ed=0.;if(f>.05&&f<.15){float s=abs(fract(p.y*30.)-.5)-.25;c=mix(vec3(.72,.65,.50),c,smoothstep(-.03,.03,s));ed=1.;}
    else if(f<.25&&f>.15){vec2 g=t*44.,w_=cn(vec3(g*.23,2.)).rg-.5;g+=w_*3.2;float br=min(abs(sin(g.x*1.3+1.2*sin(g.y*.9))),abs(sin(g.y*1.1+1.5*sin(g.x*.7+2.))));c=mix(c,vec3(.86,.60,.46),smoothstep(.17,.11,br)*thin(fwidth(g.x)*.9)*.9);}
    else if(f<.35&&f>.25){vec2 g=t*30.+(a.rg-.5)*.10,o=floor(g+.5),v=g-o+(vec2(h21(o),h21(o.yx+3.))-.5)*.42;float r=length(v),an=atan(v.y,v.x)+h21(o)*6.,w=thin(fwidth(g.x)*1.5),pet=.20+.075*cos(an*5.);c=mix(c,vec3(.80,.72,.60),smoothstep(.025,-.025,r-pet)*w*step(.18,h21(o+7.)));c=mix(c,vec3(.62,.20,.035),smoothstep(.075,.05,r)*w*step(.18,h21(o+7.)));}
    else if(f>.35){float x_=abs(p.x),s=max(p.y>1.26?(x_-.155-(1.26-p.y)*.447)*.913:(x_-.155-(1.26-p.y)*1.1)*.67,.047-abs(abs(atan(p.x,p.z+.035))-1.5708)*.125-max(0.,p.y-1.165)*.9-max(0.,.93-p.y)*1.4),fw=min(.0016,fwidth(s));c=mix(c,c*vec3(.26,.28,.36),smoothstep(-fw,fw,s));c=mix(c,vec3(.72,.66,.50),smoothstep(.0015+fw,.0012,abs(s)));}
    vec3 k_=c;stuff(10.,p,n,hem,c,h,ro);if(hem<.0085){c=ed>.5?vec3(.055,.10,.18):c*.80;h+=smoothstep(.0,.003,hem)*.0010;}
  }else if(k<29.){ /* split bamboo: slats side by side, rounded, a knot here and there; each row is tied to the next through two holes */
    vec2 t=trunk(p);float W=.0165,x=t.x/W,i=floor(x),v=fract(x)-.5,id=h21(vec2(i,floor(t.y*22.))),w=thin(fwidth(x)*1.4),rd=sqrt(max(0.,1.-3.7*v*v)),fb=cn(vec3(t.x*640.,t.y*26.,i*.31)).r;
    c*=mix(.86,.40+.66*rd,w)*(.74+.34*fb)*(.80+.42*id);c=mix(c,c*vec3(1.08,.80,.52),smoothstep(.55,.85,l.g*.5+a.g*.5)*.7);float kn=abs(fract(t.y*9.+id*3.)-.5);c*=1.-.34*smoothstep(.030,.012,kn)*w;h=rd*.0032*w-smoothstep(.04,.0,kn)*.0005+fb*.0002;ro=.50+.2*fb;
    if(hem<.0032)c*=.60;float up=hem;if(up>.0065&&up<.0118){float cv=1.-pow(abs(up-.0091)/.0027,2.),tw=.5+.5*sin(t.x*1700.+up*900.);if(cv>0.){c=mix(c,vec3(.120,.040,.026)*(.6+.8*tw),w);h+=cv*.0014*w;ro=.9;}}
  }else{ /* a plume: the part behind the point says how far along the quill. Barbs lie close there and part towards their tips */
    float u=f*118.-hem*300.,g=abs(fract(u)-.5)*2.,id=h21(vec2(floor(u),3.)),w=thin(fwidth(u)*1.3),open_=smoothstep(.012,.050,hem)*(.55+.5*id);if(g>1.12-open_*w*.75&&hem>.008)discard;c*=mix(.86,.62+.46*(1.-g),w)*(.80+.34*id);h=(1.-g)*.0006*w;ro=.93;
  }
  if(ro<.0)ro=.5;
}
/* a gold braid with a cord beside it, sewn along the hem */
void braid(float hem,vec3 p,vec3 n,inout vec3 c,inout float h,inout float ro){
  float y=(hem-.0105)/.0052,fw=fwidth(hem);vec3 c0=c;if(abs(y)<1.){float al=(abs(n.y)>.7?p.x+p.z:p.y+p.x*.7+p.z*.7)*760.,w=thin(fwidth(al)*.7),t=.5+.5*sin(al+abs(y)*3.4);c=vec3(.50,.335,.105)*(.62+.62*mix(.6,t,w));h+=(1.-y*y)*.0016+t*.0006*w;c=mix(c0,c,smoothstep(1.,1.-fw*300.-.05,abs(y)));kMe=.45;ro=.42;}
  else{float z=(hem-.0195)/.0014;if(abs(z)<1.){c=vec3(.42,.28,.09);h+=.0008*(1.-z*z);kMe=.4;ro=.45;}else c*=1.-.35*smoothstep(1.5,1.,abs(y));}
}
`;
