// What grows between her and a horse. It is never asked for and never runs out: riding, scratching, feeding and jumping add to it, nothing takes it away.
// Every step teaches the horse something that can be felt in the reins.
import { height } from './island.js';
import { SOFT } from './togs.js';
const hyp = Math.hypot, $ = id => document.getElementById(id);
/** points needed, what it is called, and what the horse does from then on */
export const STEPS = [
  [0, 'Still making up its mind', ''],
  [10, 'Getting used to me', 'canters with me now'],
  [34, 'Friends', 'gallops with me now, and is no longer afraid of snakes'],
  [68, 'Steady together', 'jumps with me now, and no longer minds what used to startle it'],
  [110, 'Close friends', 'gives me its fastest sprint, and jumps high over whatever lies ahead'],
  [150, 'Of one mind', 'follows me without a rope, runs even faster, and carries me home by itself'],
];
/** what a horse is like. It is born with it, shows it once it knows her, and may hand it on to a foal */
export const TRAIT = { swift: ['Fast', 'gallops faster than the others'], jumper: ['Springy', 'jumps higher and further'], swimmer: ['Fond of water', 'swims much faster'], brave: ['Brave', 'has never been afraid of a snake'], deep: ['Long-winded', 'gets its breath back sooner'], greedy: ['Always hungry', 'would do anything for food: every bite counts double'], zebra: ['A zebra', 'faster than any horse and higher over a jump, once it sees the point of me'] };
const KEYS = Object.keys(TRAIT); export const wildTrait = id => ['swimmer', 'greedy', 'swift', 'jumper', 'deep', 'brave'][id - 1] || KEYS[(id * 7 + 3) % 6];
export const bornWith = (m, f) => { [m, f] = [m, f].map(q => q === 'zebra' ? Math.random() < .5 ? 'swift' : 'jumper' : q); const u = Math.random(); return u < .42 && m ? m : u < .84 && f ? f : KEYS[(Math.random() * 6) | 0]; };
export const level = H => { let k = 0; while (k < 5 && (H?.bond || 0) >= STEPS[k + 1][0]) k++; return k; };
const heart = f => `<svg viewBox="0 0 24 24"><path d="M12 20.500S3.500 15 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 6-8.500 11.500-8.500 11.500z" fill="${f ? '#d9573f' : 'none'}" stroke="${f ? '#a53a26' : '#8a93a8'}" stroke-width="1.6"/></svg>`;
export const hearts = H => Array.from({ length: 5 }, (_, i) => heart(i < level(H))).join('');
/** what one day can bring, by what it was: care and lessons count, riding about hardly does. A day of both is worth some twelve points */
const DAY = { ride: 1.5, small: 2, food: 2, care: 4.5, train: 5, rest: 5 }, KIND = [['ride', /^(ride|jump|flow|sea|herd|race)$/], ['small', /^(pet|greet|nudge|follow|pillow|hat|tune|guard|camp|fav)$/], ['food', /carrot|treat|grass|banana|corn|coconut|garland|salt|water/], ['care', /brush|mane|hooves|wash|salve|itch|stall|^st/], ['train', /ring|lesson|school|legs|poles|barrel|fear|look|back|tied|saddle|trick|firstride/]];
export class Bond {
  constructor(s) { this.s = s; this.w = {}; this.q = []; this.day = {}; }
  /** n points for this horse; the same kindness counts again only after a while */
  add(H, n, why, wait = 0) {
    if (n > 0) n *= this.s.standing?.barter.yard.grief.trust(H) ?? 1;
    if (!H?.neck || !H.tame) return; if (wait) { const k = H.id + why, t = this.s.c.time(); if (this.w[k] > t) return; this.w[k] = t + wait; } if (H.tr === 'greedy' && /treat|carrot|grass|banana|corn|coconut|feed/.test(why || '')) n *= 2; const k = KIND.find(q => q[1].test(why || 'ride'))?.[0] || 'rest', ch = (1 + 2 * (this.s.potions?.k('trust') || 0)) * (H.tk?.b === 2 && (k === 'ride' || k === 'train') ? SOFT.trust : 1) * (why === 'brush' ? this.s.keepsakes?.comb ?? 1 : 1), d = this.s.diary?.page?.n || 0, D = this.day[H.id]?.d === d ? this.day[H.id] : this.day[H.id] = { d }; n = Math.min(n * ch, DAY[k] * (1 + (ch - 1) / 2) - (D[k] || 0)); if (n <= 0) return; D[k] = (D[k] || 0) + n; const a = level(H); H.bond = Math.min(200, (H.bond || 0) + n); const b = level(H); if (b > a) this.q.push([H, b]);
  }
  update(dt) {
    const s = this.s, c = s.c, H = c.mode() === 'ride' ? c.horse() : null; if (H && H.speed > 1) this.add(H, H.speed * dt * (H.swim > .5 ? .003 : .0012)); if (H) { const air = !!H.air; if (this.was && !air && H.speed > 3) this.add(H, .5, 'jump', 3); this.was = air; }
    if (this.q.length && $('card').hidden && !s.panel && !s.open && !s.rest && !c.combo() && !s.fish.on && !s.rides.run) { const [h, k] = this.q.shift(); s.hearts(h); c.sound.chime(.12); c.sound.whinny(.6); s.card(`<span class="hts">${hearts(h)}</span>`, `${h.name} ${['', 'is warming to me', 'is my friend', 'is steady with me', 'trusts me deeply', 'knows my mind'][k]}`, `${STEPS[k][2][0].toUpperCase()}${STEPS[k][2].slice(1)}.${k === 1 ? ` ${TRAIT[h.tr][0]}.` : ''}`, 'You two', 5000); s.log('bond', h.name); s.hbook.write(h, ['', 'We’re getting used to each other.', 'Friends. I think NAME decided that before I did.', 'NAME jumps now. I steer, NAME decides, and we land together.', 'Close friends.', 'Of one mind. I think it, and NAME has already done it.'][k]); if (k === 5) s.deeds.hit('mind'); s.dirty = true; s.save(); }
  }
  /** a horse of one mind with her walks along by itself: how fast and which way, or nothing */
  heel(H, dt) { const c = this.s.c, me = c.me(); if (c.mode() !== 'walk' || level(H) < 5 || c.friend() !== H || H.pen || this.s.rest || this.s.busy > 3) return null; const d = hyp(H.pos.x - me.x, H.pos.z - me.z); if (d > 90) return null; H.heel = d > 6.5 ? 1 : d < 3.4 ? 0 : H.heel || 0; if (!H.heel) return null; H.to = null; H.spot = null; if (Math.abs(height(me.x, me.z) - H.pos.y) > 9) return null; return [d > 16 ? 6.5 : d > 9 ? 3.6 : 1.7, Math.atan2(me.x - H.pos.x, me.z - H.pos.z)]; }
}
