// Hens do not leave a heap alone: they scratch it apart for what lives in it. That is their breakfast, one job less for the shovel, and a bed close by gets the rest.
const { hypot, random } = Math, rr = (a, b) => a + random() * (b - a), PECK = 2, SCRATCH = 3, CHICK = 4;
/** seconds a heap has to lie before it is interesting, and seconds of scratching until nothing is left */
const RIPE = 90, WORK = 22, BED = 5;
export class HenWork {
  constructor(s) { this.s = s; this.tk = 0; }
  /** a heap worth the walk */
  find(b) { let q = null, m = 11; for (const d of this.s.farm.D) { const e = hypot(d.x - b.p.x, d.z - b.p.z); if ((d.age || 0) > RIPE && e < m && hypot(d.x - b.home.x, d.z - b.home.z) < 15) { m = e; q = d; } } return q; }
  done(d, b) {
    const s = this.s, F = s.farm, i = F.D.indexOf(d); if (i < 0) return; F.D.splice(i, 1); b.fed = 1; for (let n = 0; n < 12; n++) s.c.fx.emit(d.x + rr(-.2, .2), d.y + .08, d.z + rr(-.2, .2), rr(-.8, .8), rr(.6, 1.6), rr(-.8, .8), rr(.014, .03), .7, [.36, .27, .15], 1, 9);
    const p = F.P.filter(p => !p.m && hypot(p.x - d.x, p.z - d.z) < BED).sort((a, c) => hypot(a.x - d.x, a.z - d.z) - hypot(c.x - d.x, c.z - d.z))[0]; if (p) p.m = 1; F.draw(); s.dirty = true; const me = s.c.me(), k = p ? 'hentidy2' : 'hentidy';
    if (!s.flags[k] && hypot(d.x - me.x, d.z - me.z) < 20 && s.c.playing() && !s.panel) { s.flag(k); s.c.toast(p ? `${b.name || 'The hen'} found breakfast in that heap, and my bed got the rest. Good team.` : `There was a heap here. ${b.name || 'A hen'} has read it from end to end.`, 4200); }
  }
  update(dt) {
    if ((this.tk -= dt) > 0) return; const e = .5 - this.tk; this.tk = .5; const s = this.s, D = s.farm.D; if (!D.length) return; for (const d of D) d.age = (d.age || 0) + e;
    for (const b of s.hens.L) { if (!b.tame || b.k >= CHICK || b.dead || b.act !== PECK && b.act !== SCRATCH) continue; const d = D.find(q => q.age > RIPE && hypot(q.x - b.p.x, q.z - b.p.z) < .6); if (!d) continue; if (b.heap === d) { b.heap = null; b.act = SCRATCH; b.at = rr(6, 11); } if ((d.sc = (d.sc || 0) + e) > WORK) this.done(d, b); }
  }
}
