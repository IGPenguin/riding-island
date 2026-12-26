// Day and night (45 minutes for both) and weather that drifts: sun, clouds, fog, rain, showers with the sun in them, wind, heat and now and then a storm.
import * as THREE from 'three';
import { sky, smooth as ss } from './island.js';
import { wind } from './world.js';
import { Clouds } from './clouds.js';
import { shadeBy } from './air.js';
import { Rain } from './effects.js';
import { grade } from './post.js';
const C = c => new THREE.Color(c);
/** a day: thirty minutes of light, and fifteen of dark for those who stay up. How much of the clock goes by in a second */
/** dust and damp in the air: far: all day, low: more of it while the sun stands low, veil: a sheet over the plain in the last light, gold towards the sun */
export const AIR = { far: .00140, low: .00085, veil: .0024 };
export const rate = t => { const k = ss(.235, .265, t) * ss(.765, .735, t); return .505 / 900 + (.495 / 1800 - .505 / 900) * k; };
// Colours by the height of the sun (y of its direction). top, hor: the sky overhead and at the edge. glo: glow around the place where the sun rises or sets.
// anti: the rosy band opposite. cs, cc: sun and sky on the clouds. col: sunlight for the shaders. light, k: the lamp that casts shadows. sh, li: tint of shade and of light in the final picture, sat its colour
const NIGHT = { y: -.36, top: '#0d1c3a', hor: '#22395c', glo: [0, 0, 0], anti: [0, 0, 0], cs: [.155, .205, .32], cc: [.026, .042, .080], col: [.13, .175, .28], amb: .16, hemi: .47, exp: 1.16, k: 0, sh: [.86, .98, 1.20], li: [.96, 1, 1.06], sat: 1 };
const DAY_ = [
  { y: .36, top: '#1b5da8', hor: '#aecbdc', glo: [.16, .10, .04], anti: [0, 0, .01], cs: [1.46, 1.14, .78], cc: [.27, .35, .47], col: [1.30, 1.06, .74], amb: .98, hemi: .34, exp: .765, k: 4.8, light: '#ffdca8', sh: [.985, .99, 1.03], li: [1.03, 1, .96], sat: 1.10 },
  { y: .66, top: '#1657a6', hor: '#a4cbe4', glo: [0, 0, 0], anti: [0, 0, 0], cs: [1.34, 1.27, 1.16], cc: [.27, .35, .46], col: [1.12, 1.02, .88], amb: 1, hemi: .35, exp: .76, k: 4.9, light: '#fff0d6', sh: [.985, .99, 1.03], li: [1.02, 1, .97], sat: 1.10 }];
const DUSK = [NIGHT,
  { y: -.17, top: '#13254f', hor: '#34466e', glo: [.32, .10, .04], anti: [.02, .02, .05], cs: [.30, .13, .17], cc: [.050, .062, .115], col: [.45, .20, .16], amb: .24, hemi: .52, exp: 1.12, k: 0, sh: [.88, .97, 1.18], li: [1.02, .99, 1.02], sat: 1.06 },
  { y: -.07, top: '#1c3a74', hor: '#5d5a80', glo: [.98, .26, .045], anti: [.17, .07, .12], cs: [1.15, .28, .16], cc: [.10, .115, .20], col: [.80, .30, .17], amb: .40, hemi: .50, exp: 1.0, k: 0, sh: [.92, .96, 1.12], li: [1.05, .98, .96], sat: 1.12 },
  { y: .03, top: '#265398', hor: '#8088a8', glo: [1.30, .43, .055], anti: [.22, .09, .12], cs: [1.85, .60, .17], cc: [.18, .20, .31], col: [1.75, .68, .22], amb: .66, hemi: .40, exp: .86, k: 2.7, light: '#ff8038', sh: [.91, .96, 1.12], li: [1.05, .99, .94], sat: 1.14 },
  { y: .15, top: '#235da4', hor: '#9fafbd', glo: [.86, .35, .05], anti: [.10, .05, .07], cs: [1.74, .80, .30], cc: [.25, .27, .39], col: [1.55, .88, .40], amb: .84, hemi: .33, exp: .81, k: 4.3, light: '#ffa75e', sh: [.96, .98, 1.06], li: [1.05, 1, .94], sat: 1.12 }, ...DAY_];
// dawn is cooler and pinker than dusk
const DAWN = [NIGHT, { ...DUSK[1], hor: '#3b4f7c', glo: [.26, .10, .08] }, { ...DUSK[2], hor: '#646690', glo: [.80, .27, .14], anti: [.18, .09, .18], cs: [1.10, .36, .30] }, { ...DUSK[3], hor: '#959bb4', glo: [1.05, .42, .16], cs: [1.68, .60, .32], light: '#ff9560' }, { ...DUSK[4], hor: '#a9b9c6', glo: [.62, .30, .11], cs: [1.68, .88, .46], light: '#ffb67e' }, ...DAY_];
const HEX = ['top', 'hor', 'light'], RGB = ['glo', 'anti', 'cs', 'cc', 'col', 'sh', 'li'], ready = L => L.map(k => { const o = { ...k }; for (const n of HEX) o[n] = C(k[n] || '#ff7a3c'); for (const n of RGB) o[n] = new THREE.Color(...k[n]); return o; });
const AM = ready(DAWN), PM = ready(DUSK), MOON = C('#a9c4ff'), WHITE = C('#ffffff'), SOIL = C('#94805a'), SOIL_N = C('#1c2a48');

// the axes three blurs its sky around, one after the other
const GR = (1 + Math.sqrt(5)) / 2, AXES = [[1, 1, 1], [-1, 1, 1], [1, 1, -1], [-1, 1, -1], [0, GR, 1 / GR], [0, GR, -1 / GR], [1 / GR, 0, GR], [-1 / GR, 0, GR], [GR, 1 / GR, 0], [-GR, 1 / GR, 0]].map(a => new THREE.Vector3(...a));

/** how long each of them stays, in seconds, and what may follow a bright hour: how often, and between which times of day */
const LAST = { sun: 280, grey: 130, fog: 210, rain: 190, shower: 80, wind: 230, haze: 260, storm: 180 }, NEXT = [['rain', .17], ['storm', .09], ['shower', .15], ['fog', .13], ['grey', .11], ['wind', .17], ['haze', .13, .34, .60], ['sun', .05]];
export class Weather {
  constructor(renderer, scene, sun, hemi, skyMesh) {
    Object.assign(this, { renderer, scene, sun, hemi, skyMesh }); this.tod = .37; this.skip = 0; this.kind = 'sun'; this.auto = true; this.left = 70; this.rain = 0; this.fog = 0; this.mist = 0; this.cloud = .1; this.wet = 0; this.flash = 0; this.bolt = 12; this.envT = 0; this.pmrem = new THREE.PMREMGenerator(renderer); this.night = 0; this.dir = new THREE.Vector3(); this.clouds = new Clouds(renderer); this.lit = new THREE.Vector3(); this.pt = 0; this.bow = 0; this.now = Object.fromEntries([...HEX, ...RGB].map(n => [n, new THREE.Color()])); this.tmp = new THREE.Color();
    this.pour = new Rain(); this.drops = this.pour.drops; this.off = this.pour.off; scene.add(this.pour.group);
  }
  set(kind) { this.kind = kind; this.left = (LAST[kind] || 200) + Math.random() * (kind === 'shower' ? 70 : 160); }
  /** after rain the sun, sometimes by way of a shower; otherwise whatever the hour allows, but not the same again */
  next() { const K = this.kind; if (K === 'rain' || K === 'storm') return Math.random() < .35 ? 'shower' : 'sun'; if (K === 'fog' || K === 'shower') return 'sun'; const L = NEXT.filter(([k, , a = 0, b = 1]) => k !== K && this.tod >= a && this.tod <= b); let r = Math.random() * L.reduce((s, q) => s + q[1], 0); for (const q of L) if ((r -= q[1]) < 0) return q[0]; return 'sun'; }
  /** a night has gone by: the sky is swept clean */
  fair() { this.set('sun'); this.rain = this.fall = this.fog = this.wet = this.gale = this.calm = this.shine = 0; this.cloud = this.base = .08; this.lid = undefined; }
  /** settings menu: hold one kind of weather, or let it drift again */
  pin(k) { this.auto = k === 'auto'; if (!this.auto) { this.set(k); this.hurry = 12; } else this.left = 30; }
  goto(t) { this.skip = (t - this.tod + 1) % 1; }
  update(dt, sound, playing) {
    { const q = sky.uStar.value; if (q.w < 1) q.w += dt * 1.15; else if (this.night > .8 && this.cloud < .5 && (this.wish = (this.wish ?? 6) - dt) < 0) { this.wish = 7 + Math.random() * 16; const a = Math.random() * 6.283, h = .32 + Math.random() * .5, b = a + (Math.random() < .5 ? 1 : -1) * (1.2 + Math.random()); q.set(Math.cos(a), h, Math.sin(a), 0); sky.uStarE.value.set(Math.cos(b) * .55, -.28, Math.sin(b) * .55); this.star = 1; this.starAt = q; } } // a falling star now and then
    const adv = this.skip > 0 ? Math.min(this.skip, dt * .16) : 0; this.skip -= adv; this.tod = (this.tod + adv + (playing ? dt * rate(this.tod) * (this.pace ?? 1) : 0)) % 1;
    const lap = Math.max(1, adv / Math.max(1e-6, dt * rate(this.tod))) * ((this.hurry = Math.max(0, (this.hurry || 0) - dt)) > 0 ? 9 : 1); // asleep, the weather hurries along with the clock
    if (playing && this.auto && (this.left -= dt * lap) < 0) this.set(this.next());
    const q = (v, t, r) => v + (t - v) * (1 - Math.exp(-r * dt)), T = sky.uTime.value; { // nothing in the sky is sudden: the clouds close over a good minute, then come single drops, then the rain. It ends the other way round
      const K = this.kind, go = (v, t, up, dn) => v + THREE.MathUtils.clamp(t - v, -dt * lap / dn, dt * lap / up), wet = (K === 'rain' || K === 'storm') && this.cloud > .80 || K === 'shower' && this.cloud > .22; this.base = go(this.base ?? this.cloud, { rain: 1, storm: 1, grey: .62, fog: .35, shower: .27, wind: .15, haze: .03 }[K] ?? this.lid ?? .09 + .08 * Math.sin(T * .011 + 1), 80, this.rain > .25 ? 1e9 : 90); this.cloud = this.base;
      this.fall = go(this.fall ?? this.rain, wet ? K === 'storm' ? 1 : K === 'rain' ? .68 : .45 : 0, 55, 34); this.gale = go(this.gale ?? 0, K === 'wind' ? 1 : K === 'storm' ? .7 * ss(.6, 1, this.cloud) : 0, 60, 75); this.calm = go(this.calm ?? 0, K === 'haze' ? 1 : 0, 80, 60); this.shine = go(this.shine ?? 0, K === 'shower' ? 1 : 0, 40, 50); this.rain = ss(0, 1, this.fall) * (.88 + .12 * Math.sin(T * .31) * Math.sin(T * .13 + 2)); this.fog = go(this.fog, K === 'fog' ? 1 : K === 'rain' || K === 'storm' ? .22 : K === 'haze' ? .26 : 0, 75, 60);
      { const w = Math.max(this.rain, .42 * ss(.45, 1, this.cloud), .30 * this.fall, .74 * this.gale); this.sea = go(this.sea ?? w, .06 + .94 * w, 75, 130); sky.uSea.value = this.sea; } /* the sea takes its time, both ways */ } this.mist = ss(.205, .235, this.tod) * ss(.35, .275, this.tod); this.wet = q(this.wet, this.rain > .12 ? 1 : 0, this.rain > .12 ? .02 + .10 * this.rain : .035);
    if (this.night < .1) this.glow = Math.random() < .4 ? 1 : .4; sky.uPlank.value = ss(.7, 1, this.night) * (this.glow ?? 1) * (1 - .55 * this.rain); // some nights the plankton shines like that, most nights only a little
    this.bow = this.rain > .5 || this.shine > .5 && this.rain > .12 ? 1 : this.bow * Math.exp(-dt * .016); // the air is washed for a good minute after the rain
    if (this.kind === 'storm' && this.rain > .7 && (this.bolt -= dt) < 0) this.strike(sound); else if (this.kind === 'storm' && this.cloud > .55 && this.rain < .5 && playing && (this.far = (this.far ?? 5) - dt) < 0) { this.far = 11 + Math.random() * 12; this.flash = .34; setTimeout(() => sound?.thunder(.16 + .14 * this.cloud), 2600); } /* it grumbles behind the horizon first */ this.flash = Math.max(0, this.flash - dt * 1.7); if (this.expo) this.renderer.toneMappingExposure = this.expo; /* cave and spyglass multiply it, every picture anew */ this.pour.update(dt, this.rain);
    { // the light of the hour changes in a dozen numbers that every shader must be told: eight times a second is as smooth as sixty. Lightning and leaps of the clock at once
      const A = this.seen ??= [9, 9, 9, 9, 9, 9], B = [this.tod, this.cloud, this.rain, this.fog, this.wet, this.calm]; if (--this.rest_ > 0 && !this.flash && !(adv > 0) && B.every((v, i) => Math.abs(v - A[i]) < (i ? .012 : .0002))) { if (this.rest_ % 3 === 0) sky.uAirW.value[0] = this.airX + this.clouds.drift.x, sky.uAirW.value[1] = this.airZ + this.clouds.drift.y; } else { this.rest_ = 8; this.seen = B; this.apply(); this.airX = sky.uAirW.value[0] - this.clouds.drift.x; this.airZ = sky.uAirW.value[1] - this.clouds.drift.y; } }
    if ((this.envT -= dt) < 0 || adv && this.envT < 4.2) { this.envT = Math.abs(this.dir.y) < .3 ? 2.5 : 5; if (this.scene.environment) { this.fresh(); this.job ??= this.light(); } else this.bake(); }
  }
  /** a flash inside the clouds, more often than not in front of the player; three in four send a bolt down (fxstage.js draws it). Sound takes three seconds for a kilometre */
  strike(sound) { this.bolt = 7 + Math.random() * 15; this.flash = 1; const e = sky.uEye.value.elements, a = Math.random() < .78 ? Math.atan2(-e[8], -e[6]) + (Math.random() - .5) * 1.0 : Math.random() * 6.283, down = Math.random() < .76, d = down ? 190 + 640 * Math.random() ** 1.3 : 900 + Math.random() * 900; sky.uFlash.value.set(Math.cos(a), -1, Math.sin(a), 0); if (down) this.struck = { x: Math.cos(a), z: Math.sin(a), d }; setTimeout(() => { if (d < 420) sound?.crack(1.15 - d / 480); sound?.thunder(Math.min(1.35, 420 / d + .18)); }, d * 2.9); }
  apply() {
    const a = (this.tod - .25) * Math.PI * 2, S = this.dir.set(Math.cos(a) * .9, .72 * Math.sin(a) + .16, .42).normalize(), y = S.y, L = this.tod < .5 ? AM : PM, u = sky, N = this.now, c = this.cloud, R = this.rain; let i = 0; while (i < L.length - 2 && y > L[i + 1].y) i++; const A = L[i], B = L[i + 1], k = THREE.MathUtils.clamp((y - A.y) / (B.y - A.y), 0, 1), f = n => A[n] + (B[n] - A[n]) * k; for (const n in N) N[n].lerpColors(A[n], B[n], k);
    const day = ss(-.11, .02, y), moon = ss(-.11, -.24, y), vis = Math.max(day, moon), fl = this.flash * this.flash * (Math.sin(this.flash * 31) > -.35 ? 1 : .25); this.night = ss(-.02, -.2, y); const nt = this.night;
    if (y > -.11) u.uSun.value.copy(S); else this.moonAt(a, y, u.uSun.value); { const d = u.uDusk.value.set(S.x, 0, S.z).normalize(); u.uAirS.value[0] = d.x; u.uAirS.value[2] = d.z; }
    const grey = (q, m) => { const l = q.r * .25 + q.g * .6 + q.b * .15; return q.lerp(this.tmp.setRGB(l * .86, l * .95, l * 1.06), m); }, fresh = this.bow * (1 - R) * day;
    grey(u.uTop.value.copy(N.top), c * (.85 - .45 * nt)).multiplyScalar(1 - .30 * R); grey(u.uHor.value.copy(N.hor), c * (.85 - .45 * nt)).multiplyScalar(1 - .34 * R);
    if (this.calm > .01) { const m = this.calm * day * (1 - c); for (const [q, r, g, b, k] of [[u.uHor.value, 1.16, 1.02, .80, .55], [u.uTop.value, 1.10, 1.06, .92, .28]]) { const l = q.r * .25 + q.g * .6 + q.b * .15; q.lerp(this.tmp.setRGB(l * r, l * g, l * b), m * k); } } // the blue goes out of a hot sky
    const g = vis * (1 - .92 * c); u.uSunC.value.copy(N.col).multiplyScalar(g); u.uGlo.value.copy(N.glo).multiplyScalar((1 - .86 * c) * (1 + .15 * fresh)); u.uAnti.value.copy(N.anti).multiplyScalar(1 - .8 * c);
    grey(u.uCloS.value.copy(N.cs), c * .5).multiplyScalar(Math.max(vis, ss(-.34, -.05, y)) * (1 - .62 * R)); grey(u.uCloC.value.copy(N.cc), c * (.75 - .45 * nt)).multiplyScalar((1 + .25 * c) * (1 - .50 * R)); u.uFlash.value.w = fl;
    u.uAmb.value = f('amb') * (1 - .24 * R) + fl * .8; u.uNight.value = nt; u.uCloud.value = c; u.uRain.value = R; u.uWet.value = this.wet; u.uBow.value = Math.min(1, this.bow * 1.15) * (1 - R * (1 - .7 * this.shine)) * (1 - c * (1 - .8 * this.shine)) * ss(.02, .2, y) * ss(.88, .55, y);
    const ash = this.ashy = ss(.60, 1, u.uAnger.value); const low = this.low = ss(.44, .06, y) * ss(-.13, -.02, y) * (1 - c * .8) * (1 - R); u.uFogD.value = AIR.far + AIR.low * low + this.fog * .0017 + R * .0020 + ash * .0013 - fresh * .0003;
    if (ash > 0) { const dim = (q, r, g, b, m, z) => { const l = q.r * .25 + q.g * .6 + q.b * .15; q.lerp(this.tmp.setRGB(l * r, l * g, l * b), m * ash).multiplyScalar(1 - z * ash); }; dim(u.uTop.value, .92, .70, .60, .80, .42); dim(u.uHor.value, 1.18, .82, .60, .72, .22); dim(u.uCloS.value, 1.25, .80, .55, .7, .35); dim(u.uCloC.value, 1.15, .80, .66, .7, .35); u.uSunC.value.multiplyScalar(1 - .35 * ash); }
    u.uFogC.value.copy(u.uHor.value).lerp(u.uTop.value, .20 * (1 - low)); if (low > .01) { const q = u.uFogC.value, l = q.r * .25 + q.g * .6 + q.b * .15; q.lerp(this.tmp.setRGB(l * 1.16, l * .97, l * .80), low * (this.tod > .5 ? .42 : .22)); } /* dust is warm */ this.scene.fog.density = u.uFogD.value; this.scene.fog.color.copy(u.uFogC.value);
    { const G = u.uAirG.value, M = u.uAirM.value, sp = u.uAirS.value, h = u.uHor.value, m = this.mist * (1 - c) * .8, F = this.fog; const s = Math.max(0, S.y) * .10 * g; G[0] = u.uGlo.value.r + N.col.r * s; G[1] = u.uGlo.value.g + N.col.g * s; G[2] = u.uGlo.value.b + N.col.b * s; // mist: a thick bank in foggy weather, a thin sheet over low ground at dawn, damp air in the rain
      G[3] = F * F * .034 + m * .011 + R * .0032 + nt * (1 - c) * .0012 + low * AIR.veil * (this.tod > .5 ? 1 : .4); sp[3] = 1 / (4.5 + 11 * F + 7 * R + 2 * nt + 8 * low); const l = h.r * .3 + h.g * .5 + h.b * .2, w = .10 * day * u.uAmb.value * (1 - .5 * R); M[0] = h.r * .45 + l * .56 + w + fl * .1; M[1] = h.g * .45 + l * .57 + w + fl * .1; M[2] = h.b * .45 + l * .60 + w + fl * .13; M[3] = 2; } // paler than the sky
    shadeBy(.62 * (1 - ss(.25, .8, c)) * (1 - .45 * nt), u.uSun.value, this.clouds.drift);
    this.sun.color.copy(N.light); let K = f('k') * ss(-.02, .06, y); if (y < -.11) { this.sun.color.copy(MOON); K = moon * 2.1; } this.sun.intensity = K * (1 - .34 * ash) * Math.max(.05, 1 - .92 * c - .12 * R) + fl * 2.5; this.hemi.intensity = f('hemi') * (1 + c * 1.0) + fl * 1.6; this.hemi.color.copy(u.uTop.value).lerp(u.uHor.value, .45).lerp(WHITE, .30 + .22 * day); this.hemi.groundColor.copy(SOIL).lerp(SOIL_N, nt); this.renderer.toneMappingExposure = this.expo = f('exp') * (1 + c * (.12 + .50 * nt)); // eyes open wider under a black sky
    grade.uSh.value.copy(N.sh); grade.uLi.value.copy(N.li); grade.uK.value.set((f('sat') + .05 * fresh) * (1 - .20 * c), 1.05 + .02 * day * (1 - c) - .03 * nt, .32, .42);
  }
  /** which way the light will fall on the clouds a moment from now: a panorama is painted ahead of time */
  ahead(s = 0) { const a = (this.tod + s * rate(this.tod) - .25) * Math.PI * 2, L = this.lit.set(Math.cos(a) * .9, .72 * Math.sin(a) + .16, .42).normalize(); if (L.y < -.11) this.moonAt(a, L.y, L); return L; }
  moonAt(a, y, o) { return o.set(-Math.cos(a) * .7, .22 - y * .42, -.5).normalize(); } // it rises low over the sea as the sun goes, and stands higher towards midnight
  /** once per drawn frame */
  paint(cam) { this.pour.see(cam.getWorldPosition(this.eye ??= new THREE.Vector3())); const t = sky.uTime.value, dt = Math.min(.1, Math.max(0, t - this.pt)), W = wind.uWind.value; this.pt = t; if (this.job?.next().done) this.job = null; this.clouds.tick(dt, this.ahead(4), this.cloud, W.x, W.z); }
  /** clouds that no longer fit the hour (after a night's sleep) are painted again within a moment, some rows a frame: all of them at once would stop the picture */
  fresh() { if (this.skip > 0) return; if (this.clouds.stale(this.ahead(1), this.cloud)) this.clouds.rush = 1; }
  bake() { const L = this.ahead(1); if (this.clouds.stale(L, this.cloud)) this.clouds.all(L, this.cloud); this.job = null; for (const _ of this.light()); }
  /** Light from the sky for everything that shines: the sky on six small sides, then blurred step by step (three's own PMREM, driven by hand). At once that is as much work as a whole frame,
   * so in play every frame does one step. The finished picture is copied over the old one: the same texture stays in use, and no material has to be looked at again */
  *light() {
    const r = this.renderer, P = this.pmrem, S = 256; if (!this.env) { P._setSize(S); this.raw = P._allocateTargets(); this.env = P._allocateTargets(); this.env.scissorTest = false; const s = this.box = new THREE.Scene(), m = new THREE.Mesh(this.skyMesh.geometry, this.skyMesh.material); m.frustumCulled = false; s.add(m); this.eye6 = [[1, 0, 0, 0, 1, 0], [0, 1, 0, 0, 0, -1], [0, 0, 1, 0, 1, 0], [-1, 0, 0, 0, 1, 0], [0, -1, 0, 0, 0, 1], [0, 0, -1, 0, 1, 0]].map(([x, y, z, a, b, c]) => { const q = new THREE.PerspectiveCamera(90, 1, 1, 4000); q.up.set(a, b, c); q.lookAt(x, y, z); return q; }); this.cam1 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.copy = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: this.raw.texture } }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}' })); this.copy.frustumCulled = false; }
    const work = f => { const had = r.getRenderTarget(), tm = r.toneMapping, sh = r.shadowMap.autoUpdate, ac = r.autoClear; r.toneMapping = THREE.NoToneMapping; r.shadowMap.autoUpdate = r.autoClear = false; f(); r.toneMapping = tm; r.shadowMap.autoUpdate = sh; r.autoClear = ac; r.setRenderTarget(had); };
    for (let e = 0; e < 6; e++) { work(() => { const x = e % 3 * S, y = e > 2 ? S : 0; this.raw.viewport.set(x, y, S, S); this.raw.scissor.set(x, y, S, S); r.setRenderTarget(this.raw); sky.uBake.value = 1; r.render(this.box, this.eye6[e]); sky.uBake.value = 0; }); yield; }
    const g = P._sigmas; for (let e = 1; e < P._lodPlanes.length; e++) { work(() => P._blur(this.raw, e - 1, e, Math.sqrt(g[e] * g[e] - g[e - 1] * g[e - 1]), AXES[(e - 1) % 10])); yield; }
    work(() => { r.setRenderTarget(this.env); r.render(this.copy, this.cam1); }); this.scene.environment = this.env.texture;
  }
}
