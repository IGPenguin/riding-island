// What grows between her and a horse. It is never asked for and never runs out: riding, scratching, feeding and jumping add to it, nothing takes it away.
// Every step teaches the horse something that can be felt in the reins.
import { height } from './island.js';
const hyp = Math.hypot, $ = id => document.getElementById(id);
/** points needed, what it is called, and what the horse does from then on */
export const STEPS = [[0, 'Still making up its mind', ''], [10, 'Getting used to you', 'gets going faster'], [34, 'Friends', 'is not afraid of snakes, thunder or the volcano'], [80, 'Close friends', 'jumps by itself whatever lies in its way at a gallop'], [150, 'Of one mind', 'follows you without a rope, and gallops as fast as it can']];
/** what a horse is like. It is born with it, shows it once it knows her, and may hand it on to a foal */
export const TRAIT = { swift: ['Fast', 'gallops faster than the others'], jumper: ['Springy', 'jumps higher and further'], swimmer: ['Fond of water', 'swims much faster'], brave: ['Brave', 'has never been afraid of a snake'], deep: ['Long-winded', 'gets its breath back sooner'], greedy: ['Always hungry', 'would do anything for food: every bite counts double'] };
const KEYS = Object.keys(TRAIT); export const wildTrait = id => ['swimmer', 'greedy', 'swift', 'jumper', 'deep', 'brave'][id - 1] || KEYS[(id * 7 + 3) % 6];
export const bornWith = (m, f) => { const u = Math.random(); return u < .42 && m ? m : u < .84 && f ? f : KEYS[(Math.random() * 6) | 0]; };
export const level = H => { let k = 0; while (k < 4 && (H?.bond || 0) >= STEPS[k + 1][0]) k++; return k; };
const heart = f => `<svg viewBox="0 0 24 24"><path d="M12 20.500S3.500 15 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 6-8.500 11.500-8.500 11.500z" fill="${f ? '#d9573f' : 'none'}" stroke="${f ? '#a53a26' : '#8a93a8'}" stroke-width="1.6"/></svg>`;
export const hearts = H => Array.from({ length: 4 }, (_, i) => heart(i < level(H))).join('');
export class Bond {
  constructor(s) { this.s = s; this.w = {}; this.q = []; }
  /** n points for this horse; the same kindness counts again only after a while */
  add(H, n, why, wait = 0) {
    if (!H?.neck || !H.tame) return; if (wait) { const k = H.id + why, t = this.s.c.time(); if (this.w[k] > t) return; this.w[k] = t + wait; } if (H.tr === 'greedy' && /treat|carrot|grass|banana|corn|coconut|feed/.test(why || '')) n *= 2; const a = level(H); H.bond = Math.min(200, (H.bond || 0) + n); const b = level(H); if (b > a) this.q.push([H, b]);
  }
  update(dt) {
    const s = this.s, c = s.c, H = c.mode() === 'ride' ? c.horse() : null; if (H && H.speed > 1) this.add(H, H.speed * dt * (H.swim > .5 ? .03 : .012)); if (H) { const air = !!H.air; if (this.was && !air && H.speed > 3) this.add(H, .5, 'jump', 3); this.was = air; }
    if (this.q.length && $('card').hidden && !s.panel && !s.open && !s.rest && !c.combo() && !s.fish.on && !s.rides.run) { const [h, k] = this.q.shift(); s.hearts(h); c.sound.chime(.12); c.sound.whinny(.6); s.card(`<span class="hts">${hearts(h)}</span>`, `${h.name}: ${STEPS[k][1].toLowerCase()}`, `From now on ${h.name} ${STEPS[k][2]}.${k === 1 ? ` And I have noticed something about ${h.sex === 'f' ? 'her' : 'him'}. ${TRAIT[h.tr][0]}: ${h.sex === 'f' ? 'she' : 'he'} ${TRAIT[h.tr][1]}.` : ''}`, 'You two', k === 1 ? 7600 : 5600); s.log('bond', h.name); s.hbook.write(h, ['', 'We’re getting used to each other.', 'Friends. I think NAME decided that before I did.', 'Close friends.', 'Of one mind. I think it, and NAME has already done it.'][k]); if (k === 4) s.deeds.hit('mind'); s.dirty = true; s.save(); }
  }
  /** a horse of one mind with her walks along by itself: how fast and which way, or nothing */
  heel(H, dt) { const c = this.s.c, me = c.me(); if (c.mode() !== 'walk' || level(H) < 4 || c.friend() !== H || H.pen || this.s.rest || this.s.busy > 3) return null; const d = hyp(H.pos.x - me.x, H.pos.z - me.z); if (d > 90) return null; H.heel = d > 6.5 ? 1 : d < 3.4 ? 0 : H.heel || 0; if (!H.heel) return null; H.to = null; H.spot = null; if (Math.abs(height(me.x, me.z) - H.pos.y) > 9) return null; return [d > 16 ? 6.5 : d > 9 ? 3.6 : 1.7, Math.atan2(me.x - H.pos.x, me.z - H.pos.z)]; }
}
