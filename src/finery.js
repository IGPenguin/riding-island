// What pirates bury for a horse: masks, shabracks, breast pieces and guards for the legs. Only their chests hold it, but for the things of bone, feather and palm leaf that she makes herself.
// Like the armour it is cut out of the horse's own coat, so it moves with the skin; what it looks like is painted by the shader.
import * as THREE from 'three';
import { furNoise, lamp } from './hair.js';
import { BUMP } from './dress.js';
import { BELLY } from './tack.js';
import { layers, cloth, BREATHE, COVER } from './layers.js';
import { nature } from './nature.js';
import { trophies } from './trophies.js';
const { max, min, abs } = Math, P = d => `<path d="${d}"/>`;
const ICONS = {
  fm: P('M8 3c2.500-1 5.500-1 8 0l-1 9c-.3 4-1.300 7-3 9-1.700-2-2.700-5-3-9zM9.500 8.500h.01M14.500 8.500h.01') + '<circle cx="12" cy="6" r="1.500"/>' + P('M10.500 13h3M10.800 16h2.400'),
  fs: P('M3 5h18v7c0 4-3 6.500-7 7-1 1.500-3 2.500-6 2.500C4.500 21 3 17 3 13zM5.500 7.500h13v4c0 3-2.200 4.800-5.500 5.300M8 19v2.500M11 18.500V21') + '<circle cx="9" cy="12.500" r="2"/>',
  fb: P('M3 4c0 7 3 11 9 11s9-4 9-11') + '<circle cx="5" cy="10" r="2"/><circle cx="8.500" cy="13.800" r="2"/><circle cx="15.500" cy="13.800" r="2"/><circle cx="19" cy="10" r="2"/><circle cx="12" cy="17.500" r="2.800"/>',
  plume: P('M4 18c5-2 11-2 16 0M5 20.500c5-2 9-2 14 0M12 16.500V3c2 3 2.500 8 0 13.500C9.500 11 10 6 12 3M9.500 16.500C6 14 4.500 10 4.500 6c3 2 5 5.500 5.500 9M14.500 16.500c3.500-2.500 5-6.500 5-10.500-3 2-5 5.500-5.500 9'), palm: P('M3 6c6-2.500 12-2.500 18 0M3 9c6-2.500 12-2.500 18 0M4 9l-.500 9 2.500-9.500 0 11 3-11.500.500 13L12 8l2.500 13 .500-13 3 11.500V8.500L20.500 18 20 9'),
  fl: P('M6 3v5l-1 8 1 5h4.500l.5-5-1-8V3zM14 3v5l-1 8 1 5h4.500l.5-5-1-8V3zM5.500 10.500h5M5.200 13.500h5.500M13.500 10.500h5M13.200 13.500h5.500'),
};
/** where a piece goes: its name in H.tk, what the page calls it and what it is good for */
export const PLACES = { fm: ['Masks and plumes', 'Calmer nerves'], fs: ['Shabracks', 'Breath recovery'], fb: ['Breast pieces', 'Jump height'], fl: ['Leg guards', 'Protects us both'] };
/** id, where, which one there (the shader counts from 1), name, what she thinks of it */
export const FINERY = [
  ['hf_sunmask', 'fm', 1, 'Gilded sun mask', 'Hammered gold, a ruby for the sun.'], ['hf_pearlveil', 'fm', 2, 'Pearl veil', 'A net of pearls. Flies give up.'], ['hf_skullmask', 'fm', 3, 'Captain’s skull mask', 'Now one of us looks dangerous.'], ['hf_jewelband', 'fm', 4, 'Turquoise browband', 'Gold and blue, and a drop on the forehead.'],
  ['hf_admiral', 'fs', 1, 'Admiral’s shabrack', 'Blue velvet, gold anchors. Somebody was promoted.'], ['hf_crimson', 'fs', 2, 'Crimson royal shabrack', 'Crowns in both corners. I bowed, a little.'], ['hf_jolly', 'fs', 3, 'Black flag shabrack', 'It was a flag once. It suits a rump better.'], ['hf_mermaid', 'fs', 4, 'Mermaid silk shabrack', 'Scales of gold thread on sea green.'],
  ['hf_suns', 'fb', 1, 'Breastpiece of suns', 'Gold discs. It rings at a trot.'], ['hf_coralstrand', 'fb', 2, 'Coral and pearl strands', 'Three rows. The sea wants them back.'], ['hf_moons', 'fb', 3, 'Silver moons and bells', 'I can hear where we are.'],
  ['hf_goldguards', 'fl', 1, 'Gilded leg guards', 'Scales of gold down to the fetlock.'], ['hf_velvetwraps', 'fl', 2, 'Velvet wraps', 'Red velvet, gold cord. Mud is an insult now.'],
  ['hf_studmask', 'fm', 5, 'Studded face mask', 'All leather and brass, from the ears to the nose. Only the eyes are the same.'], ['hf_patchsail', 'fs', 5, 'Patched sailcloth shabrack', 'Three storms and one sail. Somebody sewed well and painted badly.'],
  ['hf_coinanchor', 'fb', 5, 'Coins and anchor', 'It pays its own way, and it doesn’t drift.'], ['hf_sashwraps', 'fl', 4, 'Red sash wraps', 'Four pirates are looking for their belts.'],
  ['hf_hornskull', 'fm', 6, 'Horned skull mask', 'An ox in front, a horse behind. Nobody asks for the way any more.', { bone: 6, hide: 2 }], ['hf_skullstrand', 'fb', 4, 'Strap of skulls and teeth', 'I carved them. The first one looks surprised.', { bone: 5, hide: 1 }], ['hf_bonesplints', 'fl', 3, 'Bone splints', 'They rattle a little. Thorns give up sooner.', { bone: 4, hide: 1 }],
  ['hf_tourney', 'fm', 7, 'Tournament hood', 'Lilies on red and cream. All we lack is somebody to beat.'], ['hf_velvetmask', 'fm', 8, 'Royal velvet mask', 'Midnight blue, with crowns. I should probably ask before I climb on.'], ['hf_brocade', 'fm', 9, 'Brocade mask', 'Emerald silk, gold thread. A curtain in a palace is missing a corner.'],
  ['hf_signal', 'fs', 7, 'Signal flag shabrack', 'It says something to every ship that passes. Nobody would tell me what.', 0, 1],
  ['hf_hentuft', 'fm', 10, 'Hen feather tuft', 'It sits crooked. So did the hen.', { feathers: 4, hide: 1 }], ['hf_islandfan', 'fm', 11, 'Island fan', 'Long feathers, every tip dipped in colour. The parrots are jealous.', { feathers: 8, hair: 2, flower: 3 }],
  ['hf_ravencrest', 'fm', 12, 'Raven crest', 'Black, narrow, and a little rude.', { feathers: 7, hide: 1, coal: 1 }], ['hf_paradeplume', 'fm', 13, 'Parade plume', 'One gold coin, a lot of feathers, no parade. We are the parade.', { feathers: 10, hide: 1, gold: 1 }],
  ['hf_palmvisor', 'fm', 14, 'Palm sun visor', 'Shade for two eyes. I want one too.', { fronds: 3, hair: 1 }], ['hf_palmrump', 'fs', 6, 'Palm leaf skirt', 'It rustles at a walk and dances at a trot.', { fronds: 8, hair: 2 }],
  ['hf_palmgarland', 'fb', 6, 'Palm and shell garland', 'Coconut, clams and a good plait. The goats must not see it.', { fronds: 3, coconut: 2, clam: 3 }], ['hf_palmwraps', 'fl', 5, 'Woven palm wraps', 'Frayed at the top. I call that a style.', { fronds: 4, hair: 1 }],
].map(([id, at, n, name, say, make, trade]) => ({ id, at, n, name, say, make, trade, ic: at === 'fm' && n > 9 && n < 14 ? 'plume' : name.startsWith('Palm') || name.includes('palm') ? 'palm' : at }));
/** what chests hold, and what she makes herself */
export const BURIED = FINERY.filter(f => !f.make && !f.trade), FINE_MAKE = FINERY.filter(f => f.make).map(f => ({ id: f.id, g: 'Horse', n: 1, need: f.make, once: 1, note: f.say }));
export const FINE_ITEMS = Object.fromEntries(FINERY.map(f => [f.id, [f.name, ICONS[f.ic]]])), iconOf = at => ICONS[at];
const worn = (H, f) => H.tk?.[f.at] === f.n;
/** does she have it, in the bag or on a horse */
export const has = (s, f) => s.keeps(f.id) || s.c.herd().some(H => worn(H, f));
/** on or off. What lay in the same place comes back into the bag, and armour covers face, chest and croup: both at once do not fit */
export function put(s, H, f, on) {
  const all = s.ward?.all, T = H.tk || {}, back = q => { if (q && !all) s.items[q.id] = (s.items[q.id] || 0) + 1; }; if (!!on === worn(H, f)) return false; if (on && !all && !(s.items[f.id] > 0)) return false;
  if (on && T.ar && f.at !== 'fl') s.horseMenu.putBarding(H, 0); back(FINERY.find(q => q.at === f.at && worn(H, q))); if (on && !all) s.items[f.id]--; H.tack({ [f.at]: on ? f.n : 0 }); s.c.sound.rustle();
  if (on) { s.c.sound.tone?.(1900, 1400, .18, .05, 'sine'); H.motion?.do?.('shake'); const k = 'fine_' + H.id; if (!s.flags[k]) { s.flag(k); s.bond.add(H, 2, 'mane', 120); s.c.toast(nature(H).c === 'proud' ? `${H.name} looks round to see who is watching.` : `${H.name} stands a little taller.`, 3200); } } s.dirty = true; return true;
}
/** everything off again: for armour, or for bareback */
export const strip = (s, H, keep = '') => { for (const f of FINERY) if (worn(H, f) && f.at !== keep) put(s, H, f, false); };

const PART = [(x, y, z) => { if (z < .95 || y < 1.45) return false; const a = z - 1.08, b = y - 2.12, t = a * .62 - b * .78; return t > -.12 && t < .66; }, (x, y, z) => z > -.78 && z < .30 && y > .86, (x, y, z) => z > .20 && z < 1.05 && y > .95 && y < 1.70, (x, y) => y > .10 && y < .62], OFF = [.0125, .0265, .0240, .0100];
let SHELL = null;
function shell(G, bones) {
  if (SHELL) return SHELL; const B = cloth(G, bones), A = G.attributes, Q = A.position, N = A.normal, ix = G.index.array, get = ['getX', 'getY', 'getZ', 'getW'], pos = [], nor = [], bp = [], bn = [], si = [], sw = [], idx = []; PART.forEach((inside, k) => { const map = new Map(), vid = i => { let v = map.get(i); if (v === undefined) { map.set(i, v = pos.length / 3); const c = [Q.getX(i), Q.getY(i), Q.getZ(i)], p = k === 1 ? B.p.subarray(i * 3, i * 3 + 3) : c, n = k === 1 ? B.n.subarray(i * 3, i * 3 + 3) : [N.getX(i), N.getY(i), N.getZ(i)]; pos.push(...n.map((q, j) => p[j] + q * OFF[k])); nor.push(...n); bn.push(...n); bp.push(...c, k); if (k === 1) { si.push(...B.si.subarray(i * 4, i * 4 + 4)); sw.push(...B.sw.subarray(i * 4, i * 4 + 4)); } else for (const g of get) { si.push(A.skinIndex[g](i)); sw.push(A.skinWeight[g](i)); } } return v; }; for (let t = 0; t < ix.length; t += 3) if ([0, 1, 2].every(q => { const i = ix[t + q], x = Q.getX(i), y = Q.getY(i); return inside(x, y, Q.getZ(i)) && !(k === 1 && y < 1.30 && N.getX(i) * Math.sign(x) < -.12); /* not on the inside of the thigh */ })) idx.push(vid(ix[t]), vid(ix[t + 1]), vid(ix[t + 2])); });
  const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(pos, 3)); g.setAttribute('normal', F(nor, 3)); g.setAttribute('bp', F(bp, 4)); g.setAttribute('bn', F(bn, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', F(sw, 4)); g.setIndex(idx); return SHELL = g;
}
/** the opening between the lids, measured on the model: down the face and out of it, less than 0 inside */
const EYE = 'float eyeD(float t,float v){vec2 p=vec2(t-.253,v-.0465),a=vec2(.0325,.0190);float k=length(p/a);return k<.05?-.018:k*(k-1.)/length(p/(a*a));}';
const DRAW = `${EYE}
varying vec4 vB;varying vec3 vBn;uniform vec4 uFine,uWet;uniform highp sampler3D uFur;float ro,me,hH;vec3 cc;${BUMP}${COVER}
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
bool lily(vec2 p){vec2 a=vec2(abs(p.x),p.y);if(a.y>-.95&&a.y<.20&&a.x<.24*(1.-pow((p.y+.35)/.60,2.)))return true;if(abs(p.y-.24)<.075&&a.x<.42)return true;float l=length(a-vec2(.56,-.02));if(abs(l-.30)<.105&&(a.y<.0||a.x<.50)&&a.y<.20)return true;return p.y>.30&&p.y<.80&&(a.x<.13*(1.3-p.y)+.02||abs(a.x-.10-(p.y-.3)*.55)<.065);}
bool crown(vec2 p){float ar=.34*abs(cos(p.x*4.712));if(abs(p.y-.42)<.13&&abs(p.x)<.68||p.y<.24&&p.y>.14-ar*1.55-.10&&abs(p.x)<.68+max(0.,.2-p.y)*.22)return true;for(float i=-1.;i<=1.;i++)if(length(p-vec2(i*.667,-.58))<.13)return true;return false;}
float leaf(vec2 p,float l,float w){float q=p.x/l;return abs(q)>1.?9.:abs(p.y)-w*(1.-q*q);}
/* palm leaf plaited on the slant. s: how wide a strip is, dry: 0 green, 1 straw */
void plait(vec2 p,float s,float dry,float fib){vec2 q=vec2(p.x+p.y,p.x-p.y)*.7071/s,i=floor(q),f=fract(q)-.5;bool o=mod(i.x+i.y,2.)<.5;float a=o?f.x:f.y,l=o?f.y:f.x,z=1.-a*a*3.6,h=fract(sin(mod(o?i.x:i.y+31.,15.)*12.9+(o?1.7:5.3))*43.7);
  cc=mix(vec3(.085,.135,.030),vec3(.44,.34,.16),clamp(h*.75+dry,0.,1.))*(.36+.62*z)*(.74+.52*fib)*(1.-.30*abs(l*2.));me=0.;ro=.66;hH=.0021*z*cos(l*2.8);}
float along(vec3 b){return abs(b.x)>.20||b.z<.45?-1.:1.;}`;
const LATER = `
  if(k<.5&&uFine.x>4.5&&uFine.x<6.5){ /* a whole face: 5 leather and brass, 6 the skull of an ox (raised in the vertex shader, its horns are in trophies.js) */
    bool sk=uFine.x>5.5;vec2 r=vec2(b.z-1.08,b.y-2.12);float t=r.x*.62-r.y*.78,v=r.x*.78+r.y*.62,lo=mix(-.072,.004,smoothstep(.27,.44,t))+.030*smoothstep(.12,.05,t)+.030*smoothstep(.50,.56,t),wob=sk?(n.g-.5)*.012:0.;
    float ey=ax>.07?eyeD(t,v)-.0006:9.,sd=max(max(max(.046-t,t-.562+ax*ax*7.),lo+wob-v),max(b.y-2.122,-ey)),c1=t-.075+v*(v<0.?.70:.30),c2=t-.425+v*.10,st=min(max(abs(c1),b.y-2.120),v<.03?abs(c2):9.)-.0100;
    if(sd<0.){on=true;float e=-sd;
      if(sk){float x_=ax+(n2.r-.5)*.004,mid=smoothstep(.0022,.0006,abs(b.x+.004*sin(t*160.)+.002*sin(t*410.)))*step(t,.398),cross_=smoothstep(.0022,.0006,abs(t-.196-.25*ax-.004*sin(ax*230.)))*step(ax,.085),old=n3.r*.5+n.r*.5;
        cc=mix(vec3(.47,.37,.23),vec3(.78,.71,.56),smoothstep(.25,.70,old))*(.80+.30*n2.g);ro=.70;hH=(n.r-.5)*.0020+(n2.r-.5)*.0006;cc*=1.-.62*max(mid,cross_);hH-=.0016*max(mid,cross_);float crk=abs(cn(b*vec3(24.,16.,16.)).g-.5);cc*=1.-.45*smoothstep(.018,.0,crk)*smoothstep(.55,.70,n3.g);
        float no=max(ax-.026*smoothstep(.400,.470,t)-.004,max(.398-t,t-.540));if(no<0.){cc=vec3(.030,.020,.014);hH=-.004;ro=.95;if(ax<.0022)cc=vec3(.35,.28,.18);}else cc*=mix(.50,1.,smoothstep(0.,.009,no));
        if(t>.330&&t<.500&&v-lo<.026&&v-lo>.002){float f=abs(fract(t/.0175)-.5)*2.;if(f>.80)cc=vec3(.12,.085,.05);else{cc=mix(cc,vec3(.80,.73,.55),.6)*(1.-.30*f*f);hH+=.0030*(1.-f*f);}}
        if(ey<.014)cc*=mix(.34,1.,smoothstep(.003,.014,ey));cc*=mix(.55,1.,smoothstep(0.,.008,e));}
      else{cc=vec3(.040,.020,.013)*(.95+1.3*n.r);ro=.40+.20*n.g;hH=(n2.r-.5)*.0010+(n.r-.5)*.0014;float se=min(abs(ax-.052-.10*max(0.,.20-t)),abs(t-.165-ax*.35));if(se<.0026){cc*=.35;hH-=.0014;}else if(se<.0060&&se>.0040&&fract((t+ax)*170.)<.62){cc=vec3(.42,.32,.18);hH+=.0008;}
        float al=ey<.022?atan((v-.0465)/.0285,(t-.253)/.042)/6.2832*11.*.0195:(abs(sd-(lo-v))<.0012?t*1.18:b.x),ed=min(e,ey-.0030);if(ed<.0165){cc*=.80;float sp=(fract(al/.0195)-.5)*.0195;vec2 d=vec2(sp,ed-.0088);float l=length(d);if(l<.0052){float z=sqrt(max(0.,1.-l*l/.000027));metal(vec3(.60,.40,.13),.50+.62*z,.26);hH=.0046*z;}else if(ed<.0030){cc*=.6;hH+=.0014;}}
        vec2 q=vec2(b.x,(t-.120)*.80);float l=length(q);if(l<.0265){float z=l/.0265,ry=.5+.5*cos(atan(q.x,q.y)*10.);metal(vec3(.60,.40,.13),.52+.35*ry*step(.36,z)+.35*step(.84,z),.27);hH=z>.84?.0052:.0026+.0030*(1.-z);if(z<.34){metal(vec3(.60,.40,.13),1.,.22);hH=.0075*(1.-z*z*4.);}}
        else for(float i=0.;i<8.;i++){float t0=.186+i*.045,R=.0085-.0006*i;vec2 g=vec2(b.x,t-t0);float m=length(g);if(m<R){float z=sqrt(1.-m*m/(R*R));metal(vec3(.60,.40,.13),.50+.62*z,.26);hH=.0060*z;}}}
      if(ey<.0030){cc=vec3(.010,.007,.006);me=0.;ro=.95;hH=-.001;}
    }else if(st<0.&&ey>.004){on=true;cc=(sk?vec3(.105,.046,.022):vec3(.036,.019,.013))*(1.+.7*n.r);ro=.5;hH=-smoothstep(-.004,0.,st)*.002;}
  }else if(k<.5&&uFine.x>6.5&&uFine.x<9.5){ /* a hood of cloth: 7 wool in quarters, 8 velvet, 9 brocade */
    float w=uFine.x;bool T=w<7.5,U=w>8.5;vec2 r=vec2(b.z-1.08,b.y-2.12);float t=r.x*.62-r.y*.78,v=r.x*.78+r.y*.62,X=ax+max(0.,.060-v),ey=ax>.07?eyeD(t,v)-.0006:9.,dag=abs(fract(t/.036)-.5)*2.,lo=(T?mix(-.108,-.022,smoothstep(.26,.45,t))+.024*dag:U?mix(-.078,-.006,smoothstep(.25,.42,t))+.010*sin(t*30.):mix(-.058,.002,smoothstep(.24,.42,t)))+.040*smoothstep(.13,.05,t)+.030*smoothstep(.47,.53,t);
    float end=(T?.532:U?.540:.518)-ax*ax*7.,sd=max(max(max(.046-t,t-end),lo-v),max(b.y-2.122,-ey)),c1=t-.075+v*(v<0.?.70:.30),c2=t-.425+v*.10,st=min(max(abs(c1),b.y-2.120),v<.03?abs(c2):9.)-.0085,nap=n2.r*.5+n.g*.5,rim=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.5),fine_=thin(fwidth(t)*420.);
    if(sd<0.){on=true;float e=-sd,fo=smoothstep(.060,.006,v-lo)*smoothstep(.09,.15,t)*smoothstep(.44,.34,t),wv=sin(t*88.+v*34.+n3.r*3.),y=v-lo;vec2 F=vec2(X,t);
      if(T){bool red=(b.x>0.)==(t<.285);float we=sin(t*1250.)*sin(X*1250.)*fine_;cc=(red?vec3(.250,.012,.020):vec3(.56,.48,.34))*(.62+.45*nap+.20*n3.r)*(1.+.16*we);ro=.95;hH=(nap-.5)*.0014+we*.0003;
        vec2 g=vec2(X,t-.285)/.054,i=(floor(g)+.5)*.054;vec2 q=(vec2(X,t-.285)-i)/.0200;float ci=i.x<.06?9.:eyeD(i.y+.285,.060-(i.x-.095));if(ci>.026&&lily(q)){float th=abs(sin((q.x+q.y)*24.))*fine_;if(red)metal(GO,.52+.45*th,.42);else{cc=vec3(.270,.014,.022)*(.6+.6*th);}me*=.6;hH=.0022;}
        float se=min(ax,abs(t-.285));if(se<.0034){float z=se/.0034,tw=.5+.5*sin((ax<.0034?t:X)*900.+z*2.);metal(GO,.45+.55*tw*(1.-z*z*.5),.36);hH=.0030*sqrt(1.-z*z);}}
      else if(!U){vec3 vel=vec3(.0065,.012,.056);cc=vel*(.50+.95*nap)+vel*rim*3.;ro=.9;hH=(nap-.5)*.0018;bool h=false;float sx=.0070*sin(t*42.);
        if(t>.205&&t<.480&&ax<.050){float c=.0300,id=floor(t/c),s=mod(id,2.)<.5?1.:-1.;h=abs(b.x-sx)<.0015;vec2 q=vec2((b.x-sx)*s,t-(id+.35)*c);q=mat2(.80,-.60,.60,.80)*q-vec2(.0125,0.);float l=leaf(q,.0135,.0056);if(l<0.&&abs(q.y)>.0006)h=true;}
        if(crown(vec2(b.x,t-.158)/.030))h=true;
        if(X>.052&&t>.10){vec2 g=vec2(X-.052,t)/vec2(.050,.058);g.x+=.5*mod(floor(g.y),2.);vec2 i=(floor(g)+.5-vec2(.5*mod(floor(g.y),2.),0.))*vec2(.050,.058)+vec2(.052,0.);if(eyeD(i.y,.060-(i.x-.095))>.022&&crown(vec2(X,t-i.y)/.0125-vec2(i.x/.0125,0.)))h=true;}
        if(y>.010&&y<.032&&t>.07&&t<.47){vec2 q=vec2((fract(t/.021)-.5)*.021,y-.0215);q=mat2(.72,-.70,.70,.72)*q;if(leaf(q,.0115,.0044)<0.&&abs(q.y)>.0005)h=true;}
        if(h){metal(GO,.46+.60*abs(sin((X+t)*1500.))*mix(.6,1.,fine_),.34);me=.72;hH=.0030;}
        float br=t-.092+v*.12;if(v>.0){for(float i=0.;i<2.;i++){float x=X/.0128+i*.5;if(pearl(vec2((fract(x)-.5)*.0128,br-i*.0115),.0060))on=true;}}gem(vec2(b.x,t-.195),vec2(.0075,.0105),vec3(.02,.12,.62));}
      else{vec2 P=vec2(X/.054,(t-.150)/.082);float c=cos(P.y*6.2832),d1=abs(fract(P.x-.25-.20*c+.5)-.5),d2=abs(fract(P.x+.25+.20*c+.5)-.5),tr=sin(X*1700.)*thin(fwidth(X)*560.),ln=min(d1,d2);vec2 A=fract(P+.5)-.5,B=fract(P)-.5,q=dot(A,A)<dot(B,B)?A:B;q.y*=1.45;float l=length(q),a=atan(q.x,-q.y);
        cc=vec3(.006,.095,.044)*(.70+.40*n.r)*(1.+.22*tr)+vec3(.010,.10,.05)*rim*1.6;ro=.36+.12*n2.g;hH=tr*.0002;bool h=ln<.050||l<.205+.075*cos(a*6.)&&abs(l-.125)>.022;if(l>.27&&l<.36&&abs(sin(a*3.))>.86)h=true;
        if(h){metal(vec3(.60,.42,.14),(.50+.30*n.r)*(1.+.40*sin(t*1500.)*fine_),.36);me=.70;hH=.0016;}
        vec2 J=vec2(b.x,t-.150);float R=length(J/vec2(.92,1.1)),pa=atan(J.x,J.y)/6.2832*14.;if(R<.034){cc=vec3(.012,.14,.070);me=0.;ro=.32;hH=.001;pearl(vec2((fract(pa)-.5)*.0130,R-.0275),.0056);gem(J,vec2(.0145,.0185),vec3(.62,.012,.045));}
        float se=abs(ax-.058-.05*max(0.,.2-t));if(se<.0011&&t>.09)cc*=.35;}
      cc*=1.-.42*fo*(.5-.5*wv);hH+=fo*.0036*wv;
      float ed=min(e,ey-.0030),hw=U?.0085:.0095,al=ey<.022?atan((v-.0465)/.024,(t-.253)/.038)/6.2832*.198:(abs(sd-(lo-v))<.0012?t*1.12:X);if(ed<hw){float z=ed/hw*2.-1.,tw=.5+.5*sin(al*(T?507.67:380.75)+z*2.2);if(U){cc=vec3(.020,.215,.115)*(.55+.55*(1.-z*z));me=0.;ro=.24;hH=.0050*sqrt(max(0.,1.-z*z));}else{metal(GO,.40+.72*tw*(1.-z*z*.6),.32);hH=.0042*sqrt(max(0.,1.-z*z))+tw*.0012;}}else if(ed<hw+.004)cc*=.62;
      if(ey<.0030){cc=vec3(.010,.008,.009);me=0.;ro=.95;hH=-.001;}
    }else if(st<0.&&ey>.004){on=true;cc=(T?vec3(.200,.012,.018):U?vec3(.010,.120,.060):vec3(.007,.013,.058))*(.8+.6*n.r);ro=U?.35:.85;hH=-smoothstep(-.004,0.,st)*.002;}
  }else if(k<.5&&uFine.x>9.5){ /* only a band over the brow and what holds it: 10 plain, 11 woven, 12 black, 13 crimson and gold, 14 plaited palm. What stands on it is in trophies.js */
    float w=uFine.x;vec2 r=vec2(b.z-1.08,b.y-2.12);float t=r.x*.62-r.y*.78,v=r.x*.78+r.y*.62,hw=w<10.5?.0100:w<11.5?.0160:w<12.5?.0125:w<13.5?.0175:.0185,X=ax+max(0.,.075-v),yb=t-.100+v*.12-(w<11.5||w>12.5&&w<13.5?.045*smoothstep(.070,.0,ax)*step(.03,v):0.),d2=v>-.034?abs(yb)-hw:9.,d4=min(v>-.034&&(v<.098||ax<.030)?abs(t-.045)-.0120:9.,t>.040&&t<.105&&ax>.03?abs(v+.024)-.0095:9.);if(w>11.5&&w<12.5&&v>.0&&t<.095&&t>-.005)d4=min(d4,ax-.0105);
    if(b.y<2.150&&min(d2,d4)<0.){on=true;bool F=d2<0.;float e=F?-d2:-d4,x=F?X:abs(v+.012-t*.2)+ax*.3,y=F?yb:t;
      if(w<10.5||w<13.5&&!F||w>11.5&&w<12.5){bool K=w>11.5&&w<12.5;cc=(K?vec3(.014,.013,.015):w>12.5?vec3(.085,.030,.018):vec3(.115,.050,.024))*(1.05+.7*n.r);ro=K?.34:.52;hH=-smoothstep(.0035,0.,e)*.0018;if(abs(e-.0034)<.0008&&fract(x*150.)<.6){cc=K?vec3(.16,.16,.18):vec3(.46,.36,.21);hH+=.0008;}if(w<11.5&&w>10.5)plait(vec2(x,y),.0068,.55,n2.g);}
      else if(w<11.5){vec2 q=vec2(x,y+.016)/.0064,i=floor(q),f=fract(q)-.5;float o=mod(i.x+i.y,2.),z=o<.5?f.x:f.y,dd=abs(mod(i.x+.5,10.)-5.)+abs(i.y-2.);cc=(dd<1.6?vec3(.60,.42,.10):dd<3.1?vec3(.42,.055,.035):i.y<.5||i.y>3.5?vec3(.020,.200,.200):vec3(.52,.44,.30))*(.50+.60*(1.-z*z*3.))*(.8+.4*n2.r);ro=.9;hH=.0018*(1.-z*z*3.);}
      else if(w<13.5){float nap=n2.r*.5+n.g*.5;cc=vec3(.240,.012,.022)*(.55+.9*nap);ro=.88;hH=(nap-.5)*.0014;if(e<.0046){float z=e/.0046*2.-1.,tw=.5+.5*sin(x*620.+z*2.);metal(GO,.45+.7*tw*(1.-z*z*.5),.28);hH=.0032*sqrt(max(0.,1.-z*z));}else{float c=.0290,id=floor(x/c),f=(fract(x/c)-.5)*c;if(!gem(vec2(f,y),vec2(.0068,.0068),mod(id,2.)<.5?vec3(.02,.10,.55):vec3(.010,.34,.10)))pearl(vec2(abs(f)-c*.5,y),.0036);}}
      else{plait(vec2(x,y),F?.0125:.0085,.18+.35*n3.g,n2.g);if(e<.0032)cc*=.55;}}
  }else if(k>.5&&k<1.5&&uFine.y>6.5){ /* signal flags sewn together, a rope round them. Whoever can read them knows more than she does */
    float dn=1.640-b.y,low=.385+.225*smoothstep(-.24,-.66,b.z)+.004*sin(b.z*40.),sd=max(max(b.z-.205,-.672-b.z),dn-low);
    if(sd<0.){on=true;float e=-sd,sg=step(0.,b.x),we=sin(b.z*1250.)*sin(b.y*1250.)*thin(fwidth(b.z)*420.);vec2 g=vec2(b.z+.672,dn)/vec2(.1462,.150),i=floor(g),f=fract(g)-.5;float h=mod(i.x*2.+i.y*3.+sg*4.,8.);
      vec3 R=vec3(.40,.020,.022),B=vec3(.022,.060,.240),Y=vec3(.62,.38,.045),W=vec3(.60,.55,.45),K=vec3(.030,.028,.030);vec2 a=abs(f);
      cc=h<.5?(f.x<0.?W:R):h<1.5?(max(a.x,a.y)<.18?W:B):h<2.5?(a.y<.17?W:R):h<3.5?(f.x+f.y>0.?R:Y):h<4.5?(min(a.x,a.y)<.095?R:W):h<5.5?(mod(floor((f.x+.5)*4.)+floor((f.y+.5)*4.),2.)<.5?W:B):h<6.5?(abs(a.x-a.y)<.12?B:W):(length(f)<.24?R:Y);
      cc*=(.66+.38*n2.g+.22*n3.r)*(1.+.14*we);cc=mix(cc,cc*vec3(.78,.70,.58),smoothstep(.45,.75,n.g)*.6);ro=.92;hH=we*.0003+(n3.r-.5)*.0010;
      vec2 s_=(.5-a)*vec2(.1462,.150);float se=min(s_.x,s_.y);if(se<.0024){cc*=.42;hH-=.0014;}else if(se>.0052&&se<.0076){float al=s_.x<s_.y?dn:b.z;if(fract(al*95.)<.6){cc=vec3(.56,.50,.38);hH+=.0008;}}
      if(e<.0125){float z=e/.0125*2.-1.,tw=.5+.5*sin((b.z*.9-b.y)*420.+z*2.6);cc=vec3(.36,.27,.15)*(.35+.80*tw*(1.-z*z*.5));hH=.0050*sqrt(max(0.,1.-z*z))+tw*.0016;}else if(e<.019)cc*=.6;}
  }else if(k>.5&&k<1.5&&uFine.y>5.5){ /* a mat of palm leaf, plaited; the leaves that hang from it are in trophies.js */
    float dn=1.640-b.y,sd=max(max(b.z-.200,-.668-b.z),dn-.300-.012*sin(b.z*9.));if(sd<0.){on=true;float e=-sd;plait(vec2(b.z,dn),.0190,.12+.55*smoothstep(.35,.75,n3.g),n2.g);if(e<.0150){float z=e/.0150*2.-1.,tw=.5+.5*sin((b.z*.9-b.y)*300.+z*2.4);cc=mix(vec3(.12,.15,.04),vec3(.42,.33,.16),.35+.5*n3.r)*(.35+.80*tw*(1.-z*z*.5));hH=.0056*sqrt(max(0.,1.-z*z))+tw*.0018;}else if(e<.022)cc*=.6;}
  }else if(k>.5&&k<1.5&&uFine.y>4.5){ /* black sailcloth, mended, bones painted on by hand, a rope all round and a fringe of rope */
    float dn=1.640-b.y,low=.372+.225*smoothstep(-.24,-.66,b.z)+.010*sin(b.z*31.)+.006*sin(b.z*73.),sd=max(max(b.z-.205,-.672-b.z),dn-low);
    if(sd<0.){on=true;float e=-sd,sg=step(0.,b.x),we=sin(b.z*1300.)*sin(b.y*1300.)*thin(fwidth(b.z)*420.);vec2 p=vec2(b.z,dn);cc=vec3(.024,.024,.027);
      float seam_=9.,al=0.;vec4 R[4];R[0]=vec4(-.07+sg*.05,.140,.062,.050);R[1]=vec4(-.60+sg*.02,.235,.050,.066);R[2]=vec4(.120,.300+sg*.02,.052,.038);R[3]=vec4(-.285,.330-sg*.045,.044,.034);
      for(int i=0;i<4;i++){float a=(float(i)-1.6)*.16+sg*.12;vec2 d=p-R[i].xy;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;vec2 q=abs(d)-R[i].zw;float s=max(q.x,q.y);if(s<0.){float f=float(i);cc=i==0?vec3(.085,.070,.055):i==1?vec3(.050,.052,.060):i==2?vec3(.105,.030,.024):vec3(.115,.100,.078);}if(abs(s)<abs(seam_)){seam_=s;al=q.x>q.y?d.y:d.x;}}
      cc*=.62+.60*n.r+.30*n2.g;cc+=vec3(.030,.028,.025)*smoothstep(.52,.75,n3.g);cc*=1.+.20*we;ro=.95;hH=(n.r-.5)*.0030+we*.0003;
      if(abs(seam_)<.0022){cc*=.45;hH-=.0010;}if(seam_<-.0010&&seam_>-.0110&&abs(fract(al/.0135)-.5)<.17||seam_>=-.0010&&seam_<.0060&&abs(fract(al/.0135)-.5)<.17){cc=vec3(.50,.43,.30)*(.7+.4*n2.r);hH+=.0014;}
      vec2 E=vec2(b.z+.475,dn-.300)/.118;E.x*=mix(1.,.94,sg);float br=smoothstep(.20,.42,n2.r*.6+n.g*.4);vec2 wE=E+(vec2(n.g,n.b)-.5)*.10;float s=skull((wE-vec2(0.,-.66))*2.05);if((bones(wE*.98)||s>.5&&s<1.5)&&br>.12){cc=mix(cc,vec3(.62,.58,.48)*(.75+.35*n2.g),.92*br);hH+=.0010;}
      float tw=.5+.5*sin((b.z*.9-b.y)*430.+e*380.);if(e<.0150){float z=e/.0150*2.-1.;cc=vec3(.42,.32,.19)*(.40+.75*tw*(1.-z*z*.5));ro=.95;hH=.0056*sqrt(max(0.,1.-z*z))+tw*.0018;}
    }else if(dn>low&&dn<low+.070&&b.z<.198&&b.z>-.666){float c=.0205,x=b.z+(dn-low)*.10*sin(b.z*60.),id=floor(x/c),f=(fract(x/c)-.5)*c,ln=.044+.024*fract(sin(id*12.9)*43.7),y=dn-low;float w=y<.012?.0048:y<.020?.0074:.0052+.030*max(0.,y-.030);if(y<ln&&abs(f)<w){on=true;float z=f/w,tw=.5+.5*sin(y*(y<ln-.016?620.:30.)+z*2.6);cc=vec3(.42,.32,.19)*(.38+.70*tw)*(1.-.45*z*z);if(y>.012&&y<.020)cc*=1.2;ro=.95;hH=.0052*sqrt(max(0.,1.-z*z));}}
  }else if(k>1.5&&k<2.5&&uFine.z>3.5){if(b.z<(uSd>.5?.225:.285))discard;float Y=b.z<.52?mix(1.500,1.335,(b.z-.30)/.22):b.z<.76?mix(1.335,1.235,(b.z-.52)/.24):1.235-.10*(b.z-.76),an=atan(b.x,b.z-.42),R=length(vec2(b.x,b.z-.42)),sl=b.z<.52?.80:.92,dy=(Y-b.y)*sl;
    if(uFine.z<4.5){if(abs(dy)<.0125){on=true;cc=vec3(.090,.040,.020)*(1.+.8*n.r);ro=.55;hH=-smoothstep(.0085,.0125,abs(dy))*.0022;if(abs(abs(dy)-.0085)<.0011&&fract(an*R*95.)<.6)cc=vec3(.44,.35,.21);}} /* the skulls and teeth hang from it */
    else if(uFine.z>5.5){float f=fract(an*R/.0170),id=floor(an*R/.0170),h=fract(sin(id*12.9)*43.7),tip=.036+.016*h;if(abs(dy)<.0135){on=true;plait(vec2(an*R,dy),.0088,.10+.40*n3.g,n2.g);if(abs(dy)>.0112)cc*=.55;} /* a plait with leaf tips under it; discs and shells are in trophies.js */
      else if(dy>0.&&dy<tip&&abs(f-.5)<.47*(1.-pow(dy/tip,2.2))){on=true;cc=mix(vec3(.075,.130,.028),vec3(.42,.33,.15),clamp(h*.6+dy*14.-.2,0.,1.))*(.55+.5*n2.g)*(1.-.4*smoothstep(.07,.0,abs(f-.5)));ro=.62;hH=.0014*(1.-abs(f-.5)*2.);}}
    else{ /* two rows of coins on a dark cord */
      for(float i=1.;i>=0.;i--){float c=i<.5?.0330:.0300,rr=i<.5?.0185:.0145,x=an*R/c+i*.5,id=floor(x),f=(fract(x)-.5)*c,y0=i<.5?.012:.046;vec2 p=vec2(f,dy-y0-.003*sin(id*4.7));if(i>.5&&abs(id+.5)*c<.050)continue;float l=length(p);if(l<rr){on=true;float z=l/rr,h=fract(sin(id*12.9+i*7.)*43.7),a=h*6.;vec2 u=mat2(cos(a),-sin(a),sin(a),cos(a))*p/rr;float hd=smoothstep(.05,-.05,min(length(u*vec2(1.3,1.)-vec2(0.,.10))-.42,max(abs(u.x)-.50+abs(u.y+.5)*.4,abs(u.y+.48)-.14)));metal(mix(GO,vec3(.62,.50,.24),h*.6),.50+.24*hd+.40*step(.82,z)+.20*n.r,.28+.14*n.g);hH=z>.82?.0040:.0014+.0022*hd;cc*=1.-.5*smoothstep(.030,.0,abs(z-.80));if(length(p+vec2(0.,rr*.72))<.0016)cc*=.1;}else if(i>.5&&abs(f)<.0016&&dy>.020&&dy<y0){on=true;metal(GO,.7,.3);}}
      if(!on&&abs(dy)<.0060||abs(dy)<.0036){on=true;float tw=.5+.5*sin(an*R*620.+dy*500.);cc=vec3(.060,.040,.028)*(.6+.9*tw);me=0.;ro=.9;hH=.0052;}}
  }else if(k>2.5&&uFine.w>4.5){float u=atan(bn_.x,bn_.z)*.045,q=u/.0056545,id=mod(floor(q),50.),h=fract(sin(id*12.9)*43.7),top=.500+.032*h;if(b.y<.225||b.y>top)discard; /* plaited palm, the ends left long at the top */
    if(b.y>.478){float y=(b.y-.478)/(top-.478),f=fract(q)-.5+.12*sin(b.y*60.+id);if(abs(f)>.46*(1.-.7*y*y))discard;on=true;cc=mix(vec3(.085,.135,.030),vec3(.46,.36,.17),clamp(h*.7+y*.5,0.,1.))*(.55+.5*n2.g)*(1.-.3*abs(f)*2.);ro=.7;hH=.0012*(1.-abs(f)*2.);}
    else{on=true;plait(vec2(u,b.y),.0133278,.08+.45*n3.g,n2.g);float bd=min(abs(b.y-.470),min(abs(b.y-.355),abs(b.y-.2320)));if(bd<.0062){float z=bd/.0062,tw=.5+.5*sin(u*(1200./2.7)+b.y*300.);cc=vec3(.060,.040,.026)*(.5+.9*tw)*(1.-.4*z*z);hH=.0040*sqrt(max(0.,1.-z*z));ro=.85;}}
  }else if(k>2.5&&uFine.w>2.5){float sd=max(b.y-.485,.225-b.y);if(sd>0.)discard;on=true;float e=-sd,u=atan(bn_.x,bn_.z)*.045;
    if(uFine.w<3.5){cc=vec3(.080,.036,.018)*(.9+.9*n.r);ro=.7;hH=(n2.r-.5)*.0012;if(e<.006)cc*=.55;} /* hide under the splints */
    else{float q=(b.y-u*.4881+.004*sin(b.y*60.))/.046,f=fract(q),nap=n2.r*.5+n.g*.5,fo=sin(f*22.+n.r*5.);cc=vec3(.300,.026,.022)*(.55+.75*nap)*(1.+.14*fo);ro=.93;hH=(1.-pow(abs(f*2.-1.),4.))*.0034+fo*.0007;cc*=mix(.38,1.,smoothstep(0.,.10,f));if(abs(f-.80)<.045||abs(f-.92)<.020)cc=vec3(.52,.44,.30)*(.6+.5*nap);if(e<.0040)cc*=.6;}
  }else `;
const PAINT = `{if(vB.w>.5&&vB.w<2.5&&under(vB.xyz))discard;vec3 b=vB.xyz,bn_=normalize(vBn);float k=vB.w,ax=abs(b.x);cc=vec3(.1);ro=.6;me=0.;hH=0.;vec4 n=cn(b*30.),n2=cn(b*95.),n3=cn(b*8.);bool on=false;${LATER}if(k<.5){float w=uFine.x;if(w<.5)discard;vec2 r=vec2(b.z-1.08,b.y-2.12);float t=r.x*.62-r.y*.78,v=r.x*.78+r.y*.62;
    if(w<1.5||w>2.5&&w<3.5){ /* a plate down the face */
      float hw=.047+.016*smoothstep(.10,.20,t)+.020*smoothstep(.25,.33,t)-.024*smoothstep(.36,.50,t),sd=max(max(max(ax-hw,.058+ax*.32-t),t-.498+ax*ax*14.),.035-v),c1=t-.050+v*(v<0.?.80:.30),c2=t-.405+v*.10,st=min(max(abs(c1),b.y-2.150),abs(c2))-.0090;
      if(sd<0.){on=true;float e=-sd;vec2 q=vec2(b.x,(t-.352)*.92);float l=length(q),a=atan(q.x,-q.y);
        if(w<1.5){float ray=cos(a*12.),lr=.043+.015*step(0.,cos(a*6.)),in_=smoothstep(-.1,.35,ray)*step(l,lr)*step(.020,l);metal(GO,.55+.30*n.r+.42*in_,.24+.16*n.g);hH=in_*.0040+(n.r-.5)*.0022;if(l>.064){float ch=abs(fract(t*62.+ax*26.)-.5)*2.;hH+=ch*.0012;cc*=.86+.20*ch;}if(e<.0085){float z=e/.0085*2.-1.;metal(GO,.66+.5*(1.-z*z),.22);hH=.0042*sqrt(max(0.,1.-z*z));}gem(q,vec2(.0150),vec3(.62,.012,.045));gem(vec2(b.x,t-.262),vec2(.0080,.0115),vec3(.02,.10,.55));gem(vec2(b.x,t-.445),vec2(.0070,.0100),vec3(.02,.10,.55));gem(vec2(b.x,t-.165),vec2(.0110),vec3(.62,.012,.045));}
        else{cc=vec3(.020,.018,.019)*(1.+1.1*n.r);ro=.44+.2*n.g;hH=(n2.r-.5)*.0010;float s=skull(vec2(b.x,t-.330)/.046);vec2 bq=vec2(b.x,t-.415)/.044;if(s>.5&&s<1.5||s<.5&&bones(bq)){cc=vec3(.74,.67,.52)*(.72+.34*n.r);ro=.62;hH=.0016;cc=mix(cc,vec3(.30,.22,.13),smoothstep(.62,.80,n2.g)*.45);}if(e<.012){float sp=fract((t+ax*1.5)/.0165)-.5;vec2 d=vec2(sp*.0165,e-.0062);float l2=length(d);if(l2<.0042){metal(SI,.70+.5*(1.-l2/.0042),.28);hH=.0030*sqrt(1.-l2*l2/.0000177);}else cc*=.75;}gem(vec2(b.x,t-.175),vec2(.0110,.0140),vec3(.62,.012,.045));}
      }else if(st<0.){on=true;cc=(w<1.5?vec3(.20,.022,.020):vec3(.030,.026,.026))*(.9+.6*n.r);ro=.5;hH=-smoothstep(-.004,0.,st)*.002;float sd_=fract((v+b.x*.3)/.026)-.5,l=length(vec2(sd_*.026,st+.0090));if(l<.0046){metal(w<1.5?GO:SI,.75+.5*(1.-l/.0046),.25);hH=.003;}}
    }else if(w<2.5){ /* a net of thread with a pearl on every knot */
      float ey=ax>.07?eyeD(t,v)-.0045:9.;float sd=max(max(max(.040-t,t-.400),-.092-v),b.y-2.118);sd=max(sd,-ey);if(sd<0.){float e=-sd;vec2 g=vec2(t,ax+max(0.,.060-v))/.030;vec2 f=fract(vec2(g.x+g.y,g.x-g.y))-.5;vec2 a=abs(f);float ln=min(a.x,a.y);vec2 d=vec2(f.x+f.y,f.x-f.y)*.5*.030;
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
  }else if(k<2.5){float w=uFine.z;if(w<.5||b.z<(uSd>.5?.225:.285))discard;float Y=b.z<.52?mix(1.500,1.335,(b.z-.30)/.22):b.z<.76?mix(1.335,1.235,(b.z-.52)/.24):1.235-.10*(b.z-.76),an=atan(b.x,b.z-.42),R=length(vec2(b.x,b.z-.42)),sl=b.z<.52?.80:.92,dy=(Y-b.y)*sl;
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
/** the bones of the skull mask under its paint, cloth and leather over the bones of the face. Round the eye everything lies close to the skin */
const RAISED = `if(bp.w<.5&&uFine.x>1.5&&uFine.x<9.5){float t=(bp.z-1.08)*.62-(bp.y-2.12)*.78,v=(bp.z-1.08)*.78+(bp.y-2.12)*.62,ax=abs(bp.x),d=ax>.07?eyeD(t,v):9.;vec3 nn=normalize(mix(vec3(sign(bp.x),0.,0.),bn,smoothstep(.006,.030,d)));if(uFine.x<2.5||uFine.x>4.5)transformed+=(nn-bn)*.0125; /* the lids curl in: out from the cheek there, not along them */
  if(uFine.x>5.5&&uFine.x<6.5){float q=d-.017,h=.004+.012*smoothstep(.135,.085,ax)*smoothstep(.40,.31,t)*smoothstep(.004,.040,d)+.008*exp(-q*q/.00012)+.009*exp(-ax*ax/.0005)*smoothstep(.20,.28,t)*smoothstep(.43,.38,t)+.008*exp(-pow((v+.012-(t-.33)*.10)/.012,2.))*smoothstep(.27,.32,t)*smoothstep(.44,.39,t)+.007*exp(-ax*ax/.0016)*exp(-pow((t-.13)/.045,2.));transformed+=nn*h*smoothstep(-.075,-.055,v)*smoothstep(.040,.060,t)*smoothstep(.565,.530,t)*smoothstep(.001,.012,d);}
  else if(uFine.x>4.5){transformed+=nn*.006*smoothstep(.135,.085,ax)*smoothstep(.43,.31,t)*smoothstep(.040,.075,t)*smoothstep(.010,.045,d);if(uFine.x>6.5)transformed+=nn*(.0045+.0035*sin(t*88.))*smoothstep(.010,-.045,v)*smoothstep(.09,.15,t)*smoothstep(.44,.34,t);}
  if(uFine.x<2.5||uFine.x>4.5)transformed-=nn*(uFine.x>5.5&&uFine.x<6.5?.0045:.0065)*smoothstep(.020,.004,d);}`;
/** one mesh for one horse. fine: which piece in each of the four places */
export function finery(src, geo, uWet, uBelly = { value: 0 }) {
  const uFine = { value: new THREE.Vector4() }, m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    lamp(s); Object.assign(s.uniforms, { uFine, uWet, uBelly, uFur: { value: furNoise() } }, layers(uBelly));
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bp;attribute vec3 bn;uniform vec4 uFine;varying vec4 vB;varying vec3 vBn;' + EYE + BELLY + BREATHE).replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=bp;vBn=bn;transformed+=breathe(bp.xyz,bn);transformed=belly(transformed);' + RAISED);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + DRAW).replace('#include <color_fragment>', PAINT).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(ro,ro*.7,uWet.w);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=me;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,hH);');
  }; m.customProgramCacheKey = () => 'finery6'; const q = new THREE.SkinnedMesh(shell(geo, src.skeleton.bones), m); q.bind(src.skeleton, src.bindMatrix); q.receiveShadow = true; q.visible = false; q.fine = uFine; q.belly = uBelly; const F = uFine.value, set = F.set; F.set = (x, y, z, w) => { set.call(F, x, y, z, w); trophies(q, { fm: x, fs: y, fb: z, fl: w }); return F; }; return q;
}
