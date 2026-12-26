// The voice of each place. Everything is made here and now out of tones and noise: cicadas in the jungle at noon, frogs answering each other
// across the lagoon at dusk, doves at dawn, crickets that sit still in one spot; and close by, leather, the bit, and a horse's breath.
import { share, fresh, offshore, height } from './island.js';
const R = Math.random, rr = (a, b) => a + R() * (b - a), hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export class Ambience {
  constructor(s) { this.s = s; this.t = 0; this.next = {}; this.long = 0; this.step = 0; this.crick = []; this.frog = [rr(-1, 1), rr(-1, 1), rr(-1, 1)]; }
  /** -1 left .. 1 right of where she is looking */
  pan(dx, dz, y) { const l = hyp(dx, dz) || 1; return clamp((-Math.cos(y) * dx + Math.sin(y) * dz) / l, -1, 1) * .85; }
  due(k, dt, every) { const n = this.next; n[k] = (n[k] ?? rr(0, every)) - dt; if (n[k] > 0) return false; n[k] = every * rr(.6, 1.4); return true; }
  update(dt) {
    const s = this.s, c = s.c, S = c.sound; if (!S.ctx || !S.on) return; this.t += dt; const me = c.me(), y = c.camYaw(), w = c.weather, night = w.night, rain = w.rain, day = 1 - night, dry = 1 - ss(.15, .6, rain), hush = 1 - .85 * (S.hush || 0), off = offshore(me.x, me.z), inl = ss(-8, -40, off), J = share('jungle', me.x, me.z), M = share('meadow', me.x, me.z), D = share('dune', me.x, me.z), wet = ss(26, 6, fresh(me.x, me.z)), green = clamp(1 - D - ss(9, 20, me.y), 0, 1), tod = w.tod, dawn = ss(.215, .25, tod) * ss(.40, .32, tod), a = Math.atan2(me.z, me.x), H = c.mode() === 'ride' ? c.horse() : null, v = H?.speed || 0;
    S.where(this.pan(Math.cos(a), Math.sin(a), y) * ss(-90, -6, off)); // the surf is on the side where the sea is
    // cicadas: a wall of sound at noon that breathes, thickest among the palms
    S.cicada((J * .9 + green * .25 * inl) * ss(.36, .46, tod) * ss(.74, .64, tod) * dry * hush * (1 + .9 * (w.calm || 0)) * (1 - .6 * (w.gale || 0)));
    // crickets sit in the grass: five of them, each with its own note, place and patience
    const cr = ss(.35, .8, night) * dry * (green * .8 + .2) * inl * hush; if (cr > .05) { while (this.crick.length < 5) this.crick.push({ a: rr(0, 6.28), f: rr(3900, 4900), n: 3 + (R() * 3 | 0), p: rr(.55, 1.05), t: rr(0, 1), d: rr(.3, 1) }); for (const k of this.crick) if ((k.t -= dt) < 0) { k.t = k.p * rr(.95, 1.06); if (R() < .12) k.t += rr(1, 5); const p = this.pan(Math.cos(k.a), Math.sin(k.a), y); for (let i = 0; i < k.n; i++) S.tone(k.f, k.f * .992, .026, .0075 * k.d * cr, 'triangle', i * .042, p, .15); } }
    // frogs by still water: one asks, another answers
    const fr = wet * Math.max(ss(.2, .6, night), ss(.3, .8, rain) * .7) * hush; if (fr > .1 && this.due('frog', dt, 2.6)) { const n = 1 + (R() * 3 | 0); for (let i = 0; i < n; i++) { const q = (R() * 3) | 0; S.croak([150, 205, 118][q] * rr(.96, 1.04), .055 * fr * rr(.5, 1), this.frog[q], i * rr(.42, .7)); } }
    // birds: many at dawn, few at noon, none in the rain
    const bd = day * dry * (.25 + .75 * green) * inl * hush; if (bd > .1 && this.due('bird', dt, dawn > .3 ? 1.5 : J > .4 ? 3.2 : 6)) { const p = rr(-.9, .9), d = rr(.3, 1); [() => S.dove(d, p), () => S.piper(d, p), () => S.trill(d, p), () => S.oriole(d, p)][J > .5 ? 1 + (R() * 3 | 0) : dawn > .3 ? (R() * 4 | 0) : R() < .4 ? 0 : 2](); }
    if (night > .6 && dry > .5 && inl > .6 && green > .3 && this.due('owl', dt, 42)) S.owl(rr(-.9, .9), .8 * hush); if (off > -30 && day > .4 && rain < .7 && this.due('gull', dt, 11)) S.gullFar(rr(-.9, .9), rr(.3, 1) * hush);
    if (M > .35 && day > .6 && dry > .7 && v < 3 && this.due('bee', dt, 7)) S.bee(R() < .5 ? -1 : 1, M);
    // a gust goes through the leaves, from the side it comes from
    if (this.due('gust', dt, 5.5 - 3.4 * (w.gale || 0))) { const g = (J * .8 + green * .5 + .2) * inl * hush; S.gust(g * rr(.5, 1), rr(1.4, 3.2), rr(-.7, .7), D > .4 ? 900 : 2300); }
    if (H) this.tack(dt, H, v, S); else this.long = Math.max(0, this.long - dt * 2);
  }
  /** breath, leather and bit, in time with the legs */
  tack(dt, H, v, S) {
    this.long = v > 7 ? Math.min(40, this.long + dt) : Math.max(0, this.long - dt * .7); const hz = v < .4 ? 0 : v < 2.2 ? .95 : v < 6 ? 1.45 : 2.05; this.step += dt * hz; if (this.step >= 1) { this.step %= 1; if (H.swim > .5) { S.burst(420, .5, .06, 'bandpass', .8, 220); return; } const tired = ss(3, 26, this.long); if (v > 6.5) S.breath(.05 + .085 * tired, .20); else if (tired > .25) S.breath(.07 * tired, .34); if (R() < (v < 6 ? .55 : .25)) S.leather(v < 2.2 ? .8 : 1); if (R() < .3) S.bit(); } if (v < .4 && this.long > 6 && this.due('blow', dt, 1.2)) S.breath(.06 * ss(4, 24, this.long), .42); if (v < .3 && this.due('idle', dt, 17)) R() < .6 ? S.lips() : S.snort();
  }
}
