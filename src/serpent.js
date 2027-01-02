// The snake under the apple tree talks. It has had a very long time to think of things to say, and nobody to say them to.
// It knows what the mountain wants, because the two of them have known each other since the garden. It lies on the warm stone when she is at the spring.
import * as THREE from 'three';
import { high } from './screen.js';
const { min, max, hypot, random } = Math, clamp = (x, a, b) => min(b, max(a, x)), rr = (a, b) => a + random() * (b - a), NEAR = 5.5;
/** what fits the moment goes first, each once a day. Two in one: what she thinks of it */
const WHEN = [
  ['hello', s => !s.flags.sn_hello, ['You came back! Oh. No. You’re a different one.', 'It talks. Nobody will believe me. Nobody is here to not believe me.']],
  ['flower', s => s.wishes.want === 'flower', ['Pink smoke. Somebody would like flowers, and would rather explode than say so.']],
  ['sweet', s => s.wishes.want === 'sweet', ['Yellow. He has a sweet tooth. You didn’t hear that from me.']],
  ['shine', s => s.wishes.want === 'shine', ['Black, with sparks? Something that glitters, then. He likes to count it.']],
  ['green', s => s.wishes.want === 'apple', ['Green! He wants one of mine. After all that fuss he made about the first one.']],
  ['stole', s => s.flags.apple3 && !s.flags.sn_stole, ['You took one. I saw nothing. I’m a snake, I see badly.']],
  ['bath', s => s.spring.opened && !s.flags.soaked && !s.spring.on, ['He’s running you a bath. That’s as close to sorry as he gets.']],
  ['guest', s => !!s.spring.on && s.wildbath.V.length > 0, ['Hold still. The big one thinks you’re furniture.']],
  ['prune', s => s.spring.on?.t > 25, ['You’re turning into a prune. I know about fruit.']],
  ['stars', s => !!s.spring.on && s.c.weather.night > .5, ['Nice, the stars. He made those on a good day.']],
  ['rain', s => s.c.weather.rain > .4, ['Rain. I live under a root. Shall we compare evenings?']],
  ['cat', (s, n) => n(s.cats.mine), ['Tell the cat I’m venomous. I’m not. Tell it anyway.']],
  ['dog', (s, n) => n(s.dogs.mine), ['Your dog wants to know whether I’m a stick. Say no. Say it quickly.']],
  ['horse', (s, n) => n(s.c.herd().filter(h => h.tame)), ['Nice horse. Please remind it where its feet are.', 'It has never liked me. It was there as well, I suppose.']],
];
const TREE = ['Take one. What’s the worst that could happen? Again.', 'I never said it was forbidden. I said it was ripe.', 'One bite, and for ever after it’s the snake’s fault.', 'I don’t bite. I make suggestions.', 'The red ones hang on the sunny side. I’m only saying.', 'I had legs once. You get used to it.', 'He still won’t talk about it. He just sits up there and smokes.', 'Nobody ever asks what the snake wants. Mice, since you’re asking.', 'You again. Good. The beetles have no conversation.'],
  WARM = ['Warm stone, warm water. I recommend both.', 'He made this. Don’t thank him, it only embarrasses him.', 'No, you go in. I’ve just changed my skin.', 'I walked out of a garden for less than this. Well. Walked.', 'All this steam, and not one word of apology.'];
export class Serpent {
  constructor(s) {
    this.s = s; this.wait = 1.5; this.t = 0; this.told = {}; this.L = []; this.v = new THREE.Vector3(); const e = this.e = document.createElement('div'); e.id = 'hisss'; document.getElementById('hud').append(e); const st = document.createElement('style');
    st.textContent = '#hisss{position:absolute;left:0;top:0;width:max-content;max-width:min(230px,62vw);padding:6px 12px 7px;border-radius:15px;background:var(--paper,rgba(253,248,236,.95));color:var(--good,#33591f);font:600 italic 14px/1.22 var(--serif);text-wrap:balance;box-shadow:0 0 0 1px var(--line,rgba(60,48,30,.14)),0 3px 9px rgba(16,20,16,.34);opacity:0;pointer-events:none;transition:opacity .2s;z-index:3}#hisss.on{opacity:1}#hisss.off::after{display:none}#hisss::after{content:"";position:absolute;left:50%;bottom:-5px;width:8px;height:8px;border-radius:50%;background:inherit}body.side-open #hisss,body.glass #hisss,body.shooting #hisss{opacity:0}'; document.head.append(st);
  }
  get c() { return this.s.c; }
  get at() { return this.c.wild?.eden; }
  get warm() { const E = this.at; return !!(this.s.spring.at && E && hypot(E.p.x - this.s.spring.at.x, E.p.z - this.s.spring.at.z) < 9); }
  /** the next thing it has to say: about right now, or else whatever it has not said for longest */
  next() {
    const s = this.s, n = s.diary.page.n, p = this.at.p, close = L => L.some(o => hypot(o.pos.x - p.x, o.pos.z - p.z) < 7), w = WHEN.find(([k, f]) => { try { return this.told[k] !== n && f(s, close); } catch { return false; } });
    if (w) { this.told[w[0]] = n; if (w[0] === 'hello' || w[0] === 'stole') s.flag('sn_' + w[0]); return w[2]; }
    const A = this.warm ? WARM : TREE; let L = A.filter(t => !this.L.includes(t)); if (!L.length) { this.L = this.L.filter(t => !A.includes(t)).concat(this.last || []); L = A.filter(t => t !== this.last); } const t = L[random() * L.length | 0]; this.L.push(t); return [this.last = t];
  }
  talk() { const [t, back] = this.next(); this.e.textContent = t; this.w = this.h = 0; this.t = 2 + t.length * .055; this.back = back || null; this.wait = this.t + rr(26, 48); this.c.sound.hiss_?.(.3); }
  actions(near, R) { const E = this.at; if (!E || this.t > 0 || !this.s.flags.sn_hello || hypot(E.p.x - R.x, E.p.z - R.z) > 2.4) return; near(E.p.x, E.p.z, 2.4, 'Talk to the snake', () => this.talk()); const q = this.s.lastNear?.(); if (q?.label === 'Talk to the snake') { q.d += 1; q.weak = 1; } }
  hush() { this.t = 0; this.e.classList.remove('on'); }
  update(dt) {
    const s = this.s, c = this.c, E = this.at; if (!E) return; const me = c.me(), d = hypot(E.p.x - me.x, E.p.z - me.z), free = c.playing() && !s.panel && !s.open && !s.rest;
    if (this.t > 0) { if (!free) { this.e.classList.remove('on'); return; } if (d > 14) return this.hush(); this.t -= dt; if (this.t <= 0) { this.hush(); if (this.back) c.toast(this.back, 4200); this.back = null; return; } return this.bubble(E); }
    if (!free || d > (s.spring.on ? 8 : NEAR) || s.dogs.raid || s.pirates?.raid || c.combo() || !this.warm && !s.flags.apple2) return; if ((this.wait -= dt) < 0 && !document.querySelector('#think.on')) this.talk();
  }
  /** over its head, but never on her buttons or the task; at the edge of the picture if it lies outside */
  bubble(E) {
    const e = this.e, p = this.v.copy(E.p), W = innerWidth, H = high(), tall = H > W, touch = document.body.classList.contains('touch') || matchMedia('(pointer:coarse)').matches; p.y += .36 + E.lift * .5; p.project(this.c.camera); if (p.z > 1) { p.x = p.x > 0 ? -2 : 2; p.y = 0; } e.classList.add('on'); if (!this.w) { this.w = e.offsetWidth; this.h = e.offsetHeight; }
    const R = W - this.w - (touch && !tall ? 196 : 10), B = H - this.h - (touch ? tall ? 196 : 14 : 40), T = tall ? 150 : 84; e.style.transform = `translate(${clamp((p.x * .5 + .5) * W - this.w / 2, tall ? 10 : 66, R).toFixed(0)}px,${clamp((-p.y * .5 + .5) * H - this.h - 8, T, max(T, B)).toFixed(0)}px)`; e.classList.toggle('off', Math.abs(p.x) > 1 || Math.abs(p.y) > 1);
  }
}
