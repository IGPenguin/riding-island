// What pirates bury for a horse: masks, shabracks, breast pieces and guards for the legs. Only their chests hold any of it, one piece in each.
// Like the armour it is cut out of the horse's own coat, so it moves with the skin; what it looks like is painted by the shader.
import * as THREE from 'three';
import { furNoise, lamp } from './hair.js';
import { BUMP } from './dress.js';
import { BELLY } from './tack.js';
import { nature } from './nature.js';
const { max, min, abs } = Math, P = d => `<path d="${d}"/>`;
const ICONS = {
  fm: P('M8 3c2.500-1 5.500-1 8 0l-1 9c-.3 4-1.300 7-3 9-1.700-2-2.700-5-3-9zM9.500 8.500h.01M14.500 8.500h.01') + '<circle cx="12" cy="6" r="1.500"/>' + P('M10.500 13h3M10.800 16h2.400'),
  fs: P('M3 5h18v7c0 4-3 6.500-7 7-1 1.500-3 2.500-6 2.500C4.500 21 3 17 3 13zM5.500 7.500h13v4c0 3-2.200 4.800-5.500 5.300M8 19v2.500M11 18.500V21') + '<circle cx="9" cy="12.500" r="2"/>',
  fb: P('M3 4c0 7 3 11 9 11s9-4 9-11') + '<circle cx="5" cy="10" r="2"/><circle cx="8.500" cy="13.800" r="2"/><circle cx="15.500" cy="13.800" r="2"/><circle cx="19" cy="10" r="2"/><circle cx="12" cy="17.500" r="2.800"/>',
  fl: P('M6 3v5l-1 8 1 5h4.500l.5-5-1-8V3zM14 3v5l-1 8 1 5h4.500l.5-5-1-8V3zM5.500 10.500h5M5.200 13.500h5.500M13.500 10.500h5M13.200 13.500h5.500'),
};
/** where a piece goes: its name in H.tk, what the page calls it and what it is good for */
export const PLACES = { fm: ['Masks', 'Calmer nerves'], fs: ['Shabracks', 'Breath recovery'], fb: ['Breast pieces', 'Jump height'], fl: ['Leg guards', 'Protects us both'] };
/** id, where, which one there (the shader counts from 1), name, what she thinks of it */
export const FINERY = [
  ['hf_sunmask', 'fm', 1, 'Gilded sun mask', 'Hammered gold, a ruby for the sun.'], ['hf_pearlveil', 'fm', 2, 'Pearl veil', 'A net of pearls. Flies give up.'], ['hf_skullmask', 'fm', 3, 'Captain’s skull mask', 'Now one of us looks dangerous.'], ['hf_jewelband', 'fm', 4, 'Turquoise browband', 'Gold and blue, and a drop on the forehead.'],
  ['hf_admiral', 'fs', 1, 'Admiral’s shabrack', 'Blue velvet, gold anchors. Somebody was promoted.'], ['hf_crimson', 'fs', 2, 'Crimson royal shabrack', 'Crowns in both corners. I bowed, a little.'], ['hf_jolly', 'fs', 3, 'Black flag shabrack', 'It was a flag once. It suits a rump better.'], ['hf_mermaid', 'fs', 4, 'Mermaid silk shabrack', 'Scales of gold thread on sea green.'],
  ['hf_suns', 'fb', 1, 'Breastpiece of suns', 'Gold discs. It rings at a trot.'], ['hf_coralstrand', 'fb', 2, 'Coral and pearl strands', 'Three rows. The sea wants them back.'], ['hf_moons', 'fb', 3, 'Silver moons and bells', 'I can hear where we are.'],
  ['hf_goldguards', 'fl', 1, 'Gilded leg guards', 'Scales of gold down to the fetlock.'], ['hf_velvetwraps', 'fl', 2, 'Velvet wraps', 'Red velvet, gold cord. Mud is an insult now.'],
].map(([id, at, n, name, say]) => ({ id, at, n, name, say }));
export const FINE_ITEMS = Object.fromEntries(FINERY.map(f => [f.id, [f.name, ICONS[f.at]]])), iconOf = at => ICONS[at];
const worn = (H, f) => H.tk?.[f.at] === f.n;
/** does she have it, in the bag or on a horse */
export const has = (s, f) => s.items[f.id] > 0 || s.c.herd().some(H => worn(H, f));
/** on or off. What lay in the same place comes back into the bag, and armour covers face, chest and croup: both at once do not fit */
export function put(s, H, f, on) {
  const all = s.ward?.all, T = H.tk || {}, back = q => { if (q && !all) s.items[q.id] = (s.items[q.id] || 0) + 1; }; if (!!on === worn(H, f)) return false; if (on && !all && !(s.items[f.id] > 0)) return false;
  if (on && T.ar && f.at !== 'fl') s.horseMenu.putBarding(H, 0); back(FINERY.find(q => q.at === f.at && worn(H, q))); if (on && !all) s.items[f.id]--; H.tack({ [f.at]: on ? f.n : 0 }); s.c.sound.rustle();
  if (on) { s.c.sound.tone?.(1900, 1400, .18, .05, 'sine'); H.motion?.do?.('shake'); const k = 'fine_' + H.id; if (!s.flags[k]) { s.flag(k); s.bond.add(H, 2, 'mane', 120); s.c.toast(nature(H).c === 'proud' ? `${H.name} looks round to see who is watching.` : `${H.name} stands a little taller.`, 3200); } } s.dirty = true; return true;
}
/** everything off again: for armour, or for bareback */
export const strip = (s, H, keep = '') => { for (const f of FINERY) if (worn(H, f) && f.at !== keep) put(s, H, f, false); };
/** a piece nobody has found yet */
export const next = s => { const L = FINERY.filter(f => !has(s, f)); return L.length ? L[(Math.random() * L.length) | 0] : null; };

const PART = [(x, y, z) => { if (z < .95 || y < 1.45) return false; const a = z - 1.08, b = y - 2.12, t = a * .62 - b * .78; return t > -.12 && t < .66; }, (x, y, z) => z > -.78 && z < .30 && y > .86, (x, y, z) => z > .20 && z < 1.05 && y > .95 && y < 1.70, (x, y) => y > .10 && y < .62], OFF = [.0125, .0265, .0240, .0100];
let SHELL = null;
function shell(G) {
  if (SHELL) return SHELL; const A = G.attributes, Q = A.position, N = A.normal, ix = G.index.array, get = ['getX', 'getY', 'getZ', 'getW'], pos = [], nor = [], bp = [], bn = [], si = [], sw = [], idx = []; PART.forEach((inside, k) => { const map = new Map(), vid = i => { let v = map.get(i); if (v === undefined) { map.set(i, v = pos.length / 3); const x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i), n = [N.getX(i), N.getY(i), N.getZ(i)]; pos.push(x + n[0] * OFF[k], y + n[1] * OFF[k], z + n[2] * OFF[k]); nor.push(...n); bn.push(...n); bp.push(x, y, z, k); for (const g of get) { si.push(A.skinIndex[g](i)); sw.push(A.skinWeight[g](i)); } } return v; }; for (let t = 0; t < ix.length; t += 3) if ([0, 1, 2].every(q => inside(Q.getX(ix[t + q]), Q.getY(ix[t + q]), Q.getZ(ix[t + q])))) idx.push(vid(ix[t]), vid(ix[t + 1]), vid(ix[t + 2])); });
  const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(pos, 3)); g.setAttribute('normal', F(nor, 3)); g.setAttribute('bp', F(bp, 4)); g.setAttribute('bn', F(bn, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', F(sw, 4)); g.setIndex(idx); return SHELL = g;
}
const DRAW = `
varying vec4 vB;varying vec3 vBn;uniform vec4 uFine,uWet;uniform highp sampler3D uFur;float ro,me,hH;vec3 cc;${BUMP}
float thin(float w){return smoothstep(1.4,.45,w);}
const vec3 GO=vec3(.66,.42,.10),SI=vec3(.62,.63,.64),PE=vec3(.80,.76,.70);
float sq(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
void metal(vec3 m,float k,float r){cc=m*k;me=.88;ro=r;}
/* a stone in a setting. d: metres from its middle, r: its size */
bool gem(vec2 d,vec2 r,vec3 g){float l=length(d/r);if(l>1.42)return false;if(l>1.){float z=(l-1.21)/.21;metal(GO,.62+.55*(1.-z*z),.26);hH=.0030*sqrt(max(0.,1.-z*z));return true;}
  float a=atan(d.y/r.y,d.x/r.x)/6.2832*8.,s=floor(a+.5),f=l<.52?.95:.35+1.15*fract(sin(s*12.9+step(.78,l)*4.7)*43.7);cc=g*(.35+1.35*f)+vec3(.10)*smoothstep(.85,1.,f)*step(l,.9);me=.15;ro=.09;hH=.0034*(1.-max(0.,l-.52)*1.6);return true;}
bool pearl(vec2 d,float r){float l=length(d)/r;if(l>1.)return false;cc=PE*(.62+.42*sqrt(1.-l*l));me=0.;ro=.22;hH=r*.75*sqrt(1.-l*l);return true;}
/* p: -1..1, y down. more than 0: bone, more than 1: a hole in it */
float skull(vec2 p){float c=length(p*vec2(.98,1.08)+vec2(0.,.20))-.62,j=max(abs(p.x)-.36,abs(p.y-.42)-.26);float d=min(c,j);if(d>0.)return 0.;float ax=abs(p.x),e=length((vec2(ax,p.y)-vec2(.26,-.10))*vec2(1.,1.12))-.165,n=max(ax-.085*(p.y-.08)/.2,abs(p.y-.17)-.10);float t=p.y>.42?max(abs(fract(p.x*6.5)-.5)*-1.+.09,-.1):1.;if(e<0.||n<0.||t>0.&&t<1.)return 2.;return 1.;}
bool bones(vec2 p){vec2 a=abs(p);float d=min(sq(p,vec2(-.80,-.48),vec2(.80,.48)),sq(p,vec2(-.80,.48),vec2(.80,-.48)))-.085;vec2 q=a-vec2(.84,.50);d=min(d,min(length(q-vec2(.05,-.06)),length(q-vec2(-.04,.07)))-.115);return d<0.;}
float along(vec3 b){return abs(b.x)>.20||b.z<.45?-1.:1.;}`;
const PAINT = `{vec3 b=vB.xyz,bn_=normalize(vBn);float k=vB.w,ax=abs(b.x);cc=vec3(.1);ro=.6;me=0.;hH=0.;vec4 n=cn(b*30.),n2=cn(b*95.),n3=cn(b*8.);bool on=false;
  if(k<.5){float w=uFine.x;if(w<.5)discard;vec2 r=vec2(b.z-1.08,b.y-2.12);float t=r.x*.62-r.y*.78,v=r.x*.78+r.y*.62;
    if(w<1.5||w>2.5&&w<3.5){ /* a plate down the face */
      float hw=.047+.016*smoothstep(.10,.20,t)+.020*smoothstep(.25,.33,t)-.024*smoothstep(.36,.50,t),sd=max(max(max(ax-hw,.058+ax*.32-t),t-.498+ax*ax*14.),.035-v),c1=t-.050+v*.30,c2=t-.405+v*.10,st=min(max(abs(c1),b.y-2.150),abs(c2))-.0090;
      if(sd<0.){on=true;float e=-sd;vec2 q=vec2(b.x,(t-.352)*.92);float l=length(q),a=atan(q.x,-q.y);
        if(w<1.5){float ray=cos(a*12.),lr=.043+.015*step(0.,cos(a*6.)),in_=smoothstep(-.1,.35,ray)*step(l,lr)*step(.020,l);metal(GO,.55+.30*n.r+.42*in_,.24+.16*n.g);hH=in_*.0040+(n.r-.5)*.0022;if(l>.064){float ch=abs(fract(t*62.+ax*26.)-.5)*2.;hH+=ch*.0012;cc*=.86+.20*ch;}if(e<.0085){float z=e/.0085*2.-1.;metal(GO,.66+.5*(1.-z*z),.22);hH=.0042*sqrt(max(0.,1.-z*z));}gem(q,vec2(.0150),vec3(.62,.012,.045));gem(vec2(b.x,t-.262),vec2(.0080,.0115),vec3(.02,.10,.55));gem(vec2(b.x,t-.445),vec2(.0070,.0100),vec3(.02,.10,.55));gem(vec2(b.x,t-.165),vec2(.0110),vec3(.62,.012,.045));}
        else{cc=vec3(.020,.018,.019)*(1.+1.1*n.r);ro=.44+.2*n.g;hH=(n2.r-.5)*.0010;float s=skull(vec2(b.x,t-.330)/.046);vec2 bq=vec2(b.x,t-.415)/.044;if(s>.5&&s<1.5||s<.5&&bones(bq)){cc=vec3(.74,.67,.52)*(.72+.34*n.r);ro=.62;hH=.0016;cc=mix(cc,vec3(.30,.22,.13),smoothstep(.62,.80,n2.g)*.45);}if(e<.012){float sp=fract((t+ax*1.5)/.0165)-.5;vec2 d=vec2(sp*.0165,e-.0062);float l2=length(d);if(l2<.0042){metal(SI,.70+.5*(1.-l2/.0042),.28);hH=.0030*sqrt(1.-l2*l2/.0000177);}else cc*=.75;}gem(vec2(b.x,t-.175),vec2(.0110,.0140),vec3(.62,.012,.045));}
      }else if(st<0.){on=true;cc=(w<1.5?vec3(.20,.022,.020):vec3(.030,.026,.026))*(.9+.6*n.r);ro=.5;hH=-smoothstep(-.004,0.,st)*.002;float sd_=fract((v+b.x*.3)/.026)-.5,l=length(vec2(sd_*.026,st+.0090));if(l<.0046){metal(w<1.5?GO:SI,.75+.5*(1.-l/.0046),.25);hH=.003;}}
    }else if(w<2.5){ /* a net of thread with a pearl on every knot */
      float ey=ax>.055?length((vec2(t-.245,v-.044))*vec2(1.,1.12))-.047:9.;float sd=max(max(max(.040-t,t-.400),-.092-v),b.y-2.118);sd=max(sd,-ey);if(sd<0.){float e=-sd;vec2 g=vec2(t,ax+max(0.,.060-v))/.030;vec2 f=fract(vec2(g.x+g.y,g.x-g.y))-.5;vec2 a=abs(f);float ln=min(a.x,a.y);vec2 d=vec2(f.x+f.y,f.x-f.y)*.5*.030;
        if(e<.0105){on=true;float z=e/.0105*2.-1.,tw=.5+.5*sin((t+v+ax)*520.+z*3.);metal(SI,.55+.5*tw,.32);hH=.0030*sqrt(max(0.,1.-z*z))+tw*.0010;}
        else if(pearl(d,.0062))on=true;else if(ln<.075){on=true;cc=vec3(.70,.66,.58)*(.7+.5*n2.r);ro=.7;hH=.001;}
        if(e<.030&&e>.0105&&!on){float sp=(fract((t*1.2+v)/.022)-.5)*.022;if(pearl(vec2(sp,e-.0165),.0052))on=true;} if(on&&v>-.02&&gem(vec2(b.x,t-.150),vec2(.0110,.0150),vec3(.02,.10,.55)))on=true;else if(v>.02&&gem(vec2(b.x,t-.150),vec2(.0110,.0150),vec3(.02,.10,.55)))on=true;}
    }else{ /* leather under gold, turquoise all along it */
      float d1=abs(t-.515+v*.16)-.0165,d2=v>-.03?abs(t-.100+v*.12)-.0140:9.,d3=t>.03&&t<.615&&ax>.02?abs(v+.012+t*.085)-.0110:9.,d4=v>-.02?abs(t-.045)-.0120:9.,d=min(min(d1,d2),min(d3,d4)),ch=max(ax-.0034,max(.100-t,t-.318));vec2 dq=vec2(b.x,t-.340);
      if(v>.02&&(gem(dq,vec2(.0150,.0215),vec3(.010,.34,.36))||pearl(vec2(b.x,t-.380),.0070)||gem(vec2(b.x,t-.235),vec2(.0085,.0120),vec3(.62,.012,.045))))on=true;else if(v>.02&&ch<0.){on=true;float z=fract(t*150.);metal(GO,.55+.6*z,.25);hH=z*.0015;}
      else if(d<0.&&b.y<2.150){on=true;float u=d==d3?t:(v<.055?v:.055+(.05-min(ax,.05))),hw=d==d1?.0165:d==d2?.0140:d==d3?.0110:.0120,e=-d;cc=vec3(.115,.045,.020)*(1.1+.5*n.r);ro=.45;if(e<.0036){float z=e/.0036*2.-1.;metal(GO,.7+.45*(1.-z*z),.24);hH=.0022*sqrt(max(0.,1.-z*z));}float cell=.0270,f=(fract(u/cell)-.5)*cell;gem(vec2(f,hw-e),vec2(hw*.50),vec3(.010,.34,.36));}
    }
  }else if(k<1.5){float w=uFine.y;if(w<.5)discard;float dn=1.640-b.y,low=.385+.235*smoothstep(-.24,-.66,b.z),sd=max(max(b.z-.205,-.672-b.z),dn-low);vec2 E=vec2(b.z+.500,dn-.312)/.078;
    if(sd<0.){on=true;float e=-sd,al=b.z*.9-b.y;vec3 vel=w<1.5?vec3(.014,.034,.150):w<2.5?vec3(.230,.010,.022):w<3.5?vec3(.017,.016,.018):vec3(.012,.120,.105);float nap=n2.r*.5+n.g*.5;cc=vel*(.60+.85*nap)+vel*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.5)*2.2;ro=w>3.5?.42:.88;hH=(nap-.5)*.0018;
      if(w>1.5&&w<2.5){vec2 g=vec2(b.z,dn)/.070;vec2 f=fract(g+vec2(.5*mod(floor(g.y),2.),0.))-.5;float a=atan(f.y,f.x),l=length(f);if(l<.20+.10*cos(a*4.)){cc=vec3(.42,.020,.035)*(.8+.5*n2.g);hH+=.0006;}}
      if(w>3.5){vec2 g=vec2(b.z,dn)/vec2(.050,.034);float rr=floor(g.y),best=0.;for(float i=0.;i<2.;i++){float rw=rr-i;vec2 f=vec2(fract(g.x+.5*mod(rw,2.))-.5,g.y-rw);float l=length(f*vec2(1.,.62));if(l<.52){best=smoothstep(.40,.47,l)*smoothstep(.52,.49,l);cc*=.72+.55*(1.-l);break;}}if(best>.3){metal(GO,.75+.4*n2.r,.34);hH+=.0012;}}
      if(e<.0125){float tw=.5+.5*sin(al*560.+e*420.),z=e/.0125*2.-1.;metal(w>2.5&&w<3.5?SI:GO,.45+.75*tw*(1.-z*z*.6),.30);hH=.0040*sqrt(max(0.,1.-z*z))+tw*.0014;}
      else if(e>.022&&e<.052){float y=(e-.037)/.015,x=al/.042,zz=abs(fract(x)-.5)*2.,vine=abs(y-(zz*1.3-.65))-.24,dot_=length(vec2((fract(x+.5)-.5)*2.8,y+.30))-.34,dt2=length(vec2((fract(x)-.5)*2.8,y-.30))-.34,ed=.90-abs(y);float th=.62+.55*abs(sin(al*1500.))*thin(fwidth(al)*900.);if(ed<.16||vine<0.||dot_<0.||dt2<0.){metal(w>2.5&&w<3.5?SI:GO,th,.36);me=.75;hH=.0022;}}
      else if(e>.052&&w<3.5&&abs(E.x)<1.05&&abs(E.y)<1.1){vec2 p=E;bool h=false;
        if(w<1.5){float l=length(p-vec2(0.,.10));h=abs(length(p-vec2(0.,-.80))-.13)<.055||abs(p.x)<.075&&p.y>-.66&&p.y<.80||abs(p.y+.44)<.065&&abs(p.x)<.36||abs(l-.66)<.085&&p.y>.20||length(vec2(abs(p.x)-.62,p.y-.22))<.17&&p.y<.36&&p.y>.06+(.62-abs(p.x))*.6;}
        else if(w<2.5){float ar=.34*abs(cos(p.x*4.712));h=abs(p.y-.42)<.13&&abs(p.x)<.68||p.y<.24&&p.y>.14-ar*1.55-.10&&abs(p.x)<.68+max(0.,.2-p.y)*.22;for(float i=-1.;i<=1.;i++)if(length(p-vec2(i*.667,-.58))<.11)h=true;}
        if(h){metal(GO,.58+.55*abs(sin((p.x+p.y)*62.)),.32);me=.8;hH=.0034;}
        if(w>1.5&&w<2.5){gem((p-vec2(0.,.42))*.078,vec2(.0072),vec3(.02,.10,.55));for(float i=-1.;i<=1.;i+=2.)gem((p-vec2(i*.42,.42))*.078,vec2(.0055),vec3(.010,.34,.10));}
        if(w>2.5){float s=skull((p-vec2(0.,-.22))*1.45);if(s>.5&&s<1.5||s<.5&&bones(p-vec2(0.,.42))){cc=vec3(.76,.72,.62)*(.75+.35*n2.r);ro=.85;hH=.0022;}}}
      if(w>3.5&&length(E)<.62){float l=length(E),a=atan(E.x,-E.y);if(l<.60&&abs(a)<2.2){float rib=.5+.5*cos(a*9.);cc=PE*(.55+.5*rib);me=0.;ro=.26;hH=.004*rib;}if(l<.17)pearl(E*.078,.0125);}
    }else if(dn>low&&dn<low+.034&&b.z<.200&&b.z>-.668){float f=fract((b.z+dn*.04*sin(b.z*90.))*150.);if(f<.62){on=true;metal(w>2.5&&w<3.5?SI:GO,.40+.75*sin(f/.62*3.14),.40);me=.7;hH=.002;}}
  }else if(k<2.5){float w=uFine.z;if(w<.5||b.z<.285)discard;float Y=b.z<.52?mix(1.500,1.335,(b.z-.30)/.22):b.z<.76?mix(1.335,1.235,(b.z-.52)/.24):1.235-.10*(b.z-.76),an=atan(b.x,b.z-.42),R=length(vec2(b.x,b.z-.42)),sl=b.z<.52?.80:.92,dy=(Y-b.y)*sl;
    if(w<1.5||w>2.5){float cell=.196,id=floor(an/cell+.5),da=(an-id*cell)*R;vec2 p=vec2(da,dy);bool big=abs(id)<.5;float r0=big?.034:.0240;vec2 q=p-vec2(0.,big?.010:0.);float l=length(q),a=atan(q.x,-q.y);
      if(w<1.5){if(l<r0){on=true;float x=l/r0,ray=.5+.5*cos(a*(big?16.:12.));metal(GO,.55+.55*(x>.84?1.:ray*step(.34,x)+.25),.23);hH=x>.84?.0052:.0024+.0034*ray*step(.34,x);if(gem(q,vec2(r0*.30),big?vec3(.62,.012,.045):mod(id,2.)<.5?vec3(.02,.10,.55):vec3(.62,.012,.045)))hH+=.003;}
        else if(abs(dy)<.0085){on=true;cc=vec3(.21,.022,.020)*(1.+.5*n.r);ro=.55;hH=.001;if(abs(dy)>.0058){metal(GO,.85,.3);}}
        else if(gem(p-vec2(0.,big?.062:.040),vec2(.0055,.0085),vec3(.62,.012,.045)))on=true;else if(abs(da)<.0022&&dy>0.&&dy<(big?.055:.034)){on=true;metal(GO,.8,.25);}}
      else{vec2 c=q-vec2(0.,-.20*r0);float mo=max(l-r0,(.74*r0)-length(q+vec2(0.,.34*r0)));if(mo<0.){on=true;metal(SI,.60+.55*smoothstep(0.,.006,-mo),.22);hH=.0040*smoothstep(0.,.006,-mo);}
        else if(abs(dy)<.0080){on=true;cc=vec3(.022,.040,.130)*(1.+.6*n.r);ro=.55;hH=.001;}
        else{vec2 g=p-vec2(0.,big?.062:.043);float bl=length(g);if(bl<.0098){on=true;metal(SI,.55+.6*sqrt(1.-bl*bl/.000096),.20);hH=.0075*sqrt(1.-bl*bl/.000096);if(abs(g.y-.003)<.0010||abs(g.x)<.0010&&g.y>.003)cc*=.18;}else if(abs(da)<.0020&&dy>0.&&dy<.036){on=true;metal(SI,.8,.25);}}}
    }else{for(float i=0.;i<3.;i++){float sag=.004+i*.0230+.010*i*(.5+.5*cos(an*2.)),c=.0172-i*.0006,x=an*R/c+i*.5,f=(fract(x)-.5)*c,id=floor(x);vec2 p=vec2(f,dy-sag);float h=fract(sin(id*12.9+i*7.)*43.7);bool pe=mod(id,5.)<.5;if(length(p)<.0088&&!on){on=true;if(pe)pearl(p,.0088);else{float z=sqrt(max(0.,1.-dot(p,p)/.0000775));cc=mix(vec3(.55,.055,.035),vec3(.70,.16,.10),h)*(.55+.6*z);ro=.28;hH=.0066*z;}}}
      if(!on&&ax<.030){vec2 p=vec2(b.x,dy-.100);if(gem(p,vec2(.0150,.0200),vec3(.010,.34,.36))||pearl(vec2(b.x,dy-.135),.0085))on=true;}if(!on&&abs(dy+.002)<.0030){on=true;metal(GO,.8,.3);}}
  }else{float w=uFine.w;if(w<.5)discard;float sd=max(b.y-.485,.225-b.y);if(sd>0.)discard;on=true;float e=-sd,u=atan(bn_.x,bn_.z)*.045;
    if(w<1.5){vec2 g=vec2(u,.485-b.y)/vec2(.026,.027);float rr=floor(g.y);bool d=false;for(float i=1.;i>=0.;i--){float rw=rr-i;vec2 f=vec2(fract(g.x+.5*mod(rw,2.))-.5,g.y-rw);float l=length(f*vec2(1.,.60));if(f.y<1.6&&l<.54&&!d){d=true;metal(GO,.45+.60*(1.-l)+.35*smoothstep(.40,.50,l),.24+.14*n.g);hH=.0030*(1.-l*1.4)+.002*f.y;}}if(!d){metal(GO,.22,.5);}
      float bd=min(abs(e-.010),min(abs(b.y-.400),abs(b.y-.300)));if(bd<.0095){cc=vec3(.115,.045,.020)*(1.1+.5*n.r);me=0.;ro=.5;hH=.0022;if(abs(u)<.009&&bd<.0070){metal(GO,.9,.22);hH=.0045;if(abs(u)<.0050&&bd<.0036)cc*=.25;}}}
    else{float sp=fract((b.y+u*.30)/.052),z=abs(sp-.5)*2.,nap=n2.r*.5+n.g*.5;cc=vec3(.250,.012,.026)*(.55+.9*nap);ro=.9;hH=(1.-z*z)*.0032+(nap-.5)*.0012;if(z>.86){float tw=.5+.5*sin((u-b.y)*900.);metal(GO,.45+.7*tw,.32);hH=.0034+tw*.001;}if(e<.010){float tw=.5+.5*sin(u*700.);metal(GO,.5+.6*tw,.32);hH=.0040;}}
  }
  if(!on)discard;if(!gl_FrontFacing)cc*=.35;diffuseColor.rgb=cc*mix(1.,.74,uWet.w*step(.5,ro));}`;
/** one mesh for one horse. fine: which piece in each of the four places */
export function finery(src, geo, uWet, uBelly = { value: 0 }) {
  const uFine = { value: new THREE.Vector4() }, m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    lamp(s); Object.assign(s.uniforms, { uFine, uWet, uBelly, uFur: { value: furNoise() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bp;attribute vec3 bn;varying vec4 vB;varying vec3 vBn;' + BELLY).replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=bp;vBn=bn;transformed=belly(transformed);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + DRAW).replace('#include <color_fragment>', PAINT).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(ro,ro*.7,uWet.w);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=me;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,hH);');
  }; m.customProgramCacheKey = () => 'finery1'; const q = new THREE.SkinnedMesh(shell(geo), m); q.bind(src.skeleton, src.bindMatrix); q.receiveShadow = true; q.visible = false; q.fine = uFine; return q;
}
