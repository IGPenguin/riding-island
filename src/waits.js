// Waiting is a skill. After the first lesson a horse stands for a minute or two and then has other ideas; each time it is fetched from where it was left it stands longer,
// later also when its friends walk off, and at last when something bangs. H.wp: 0 just learned .. 1 for good. Nothing written there: an old hand.
const { min, hypot, random } = Math, pick = l => l[random() * l.length | 0];
export const patience = H => H.wp ?? 1;
export class Waits {
  constructor(s) { this.s = s; this.W = new Map(); this.tk = 0; }
  word(H) { const p = patience(H); return p >= 1 ? 'any time' : p >= .75 ? 'nearly for good' : p >= .5 ? 'a good while' : p >= .2 ? 'a few minutes' : 'a minute or two'; }
  /** seconds */
  time(H) { const p = patience(H); return p >= 1 ? Infinity : 75 + 45 * random() + 900 * p ** 1.5; }
  /** what it is given to do when she says so */
  act(H) { return { k: 'stay', T: 1e7, patient: this.time(H) }; }
  gain(H, k) {
    const s = this.s, was = patience(H); if (was >= 1) return; H.wp = min(1, was + k); s.dirty = true; for (const [m, t, b] of [[.5, `${H.name} stays now, even when the others leave.`, 'Waits for me, even when the others walk off.'], [1, `${H.name} would wait for me until the grass grows over its hooves.`, 'Waits where I leave HIM. However long, whatever bangs.']]) if (was < m && H.wp >= m) { s.hbook.write(H, b); if (this.seen(H)) { s.c.toast(t, 3800); s.nature.show(H, 'heart'); } }
  }
  seen(H) { const m = this.s.c.me(); return this.s.c.playing() && !this.s.panel && hypot(H.pos.x - m.x, H.pos.z - m.z) < 45; }
  quit(H, w, why) { const s = this.s; this.W.delete(H); s.nature.end(H); if (!this.seen(H)) return; s.c.sound.snort(); s.c.toast(why === 'bang' ? `That was too loud for ${H.name}. Waiting is over.` : why === 'others' ? `The others have left, and ${H.name} can count.` : pick([`${H.name} has waited long enough, by its own reckoning.`, `${H.name} has stopped waiting. It was good while it lasted.`]), 3400); }
  bang(m) { if (m < .2) return; this.s.calmby?.jolt(m); for (const [H, w] of [...this.W]) if (H.act === w.A && patience(H) < .75) { if (w.A.t > 30) this.gain(H, .05); this.quit(H, w, 'bang'); } }
  company(H) { return this.s.c.herd().filter(o => o !== H && o.tame && hypot(o.pos.x - H.pos.x, o.pos.z - H.pos.z) < 14); }
  update(dt) {
    if ((this.tk -= dt) > 0) return; this.tk = 1; for (const H of this.s.c.herd()) if (H.act?.k === 'stay' && H.act.patient && !this.W.has(H)) this.W.set(H, { A: H.act, L: this.company(H) });
    for (const [H, w] of this.W) { const A = w.A, p = patience(H); if (H.act !== A) { this.W.delete(H); if (A.t > 30) this.gain(H, .08 + .12 * min(1, A.t / A.patient || 0)); } else if (A.t > A.patient) { this.gain(H, .10); this.quit(H, w, 'time'); } else if (p < .5 && A.t > 10 && w.L.length && w.L.every(o => hypot(o.pos.x - H.pos.x, o.pos.z - H.pos.z) > 32)) this.quit(H, w, 'others'); }
  }
}
