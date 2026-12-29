// Which buttons are worth their place just now. Jump, Sneak and Sprint never move; everything else shows only when it can do something.
const { hypot } = Math;
export class Tidy {
  constructor(s) { this.s = s; this.c = s.c; this.t = 0; this.whistle = true; this.orders = true; this.dark = false; }
  update(dt) {
    const s = this.s, c = this.c, me = c.me();
    if ((this.t -= dt) > 0) return; this.t = .3; const far = p => hypot(p.x - me.x, p.z - me.z), own = c.herd().filter(H => H.tame && !H.ridden);
    // whistling: for a horse or a dog that is not here already, or for pirates when she hides
    this.whistle = own.some(H => far(H.pos) > 5) || s.dogs.mine.some(D => far(D.pos) > 7) || !own.length && !s.dogs.mine.length && c.herd().some(H => H.wild && far(H.pos) < 70) || (s.agility?.stance || 'stand') !== 'stand' && (s.pirates?.all?.() || []).some(p => p.state === 'alive' && far(p.pos) < 60);
    // orders and tricks: for whoever is near enough to look at her
    this.orders = c.mode() === 'ride' || own.some(H => far(H.pos) < 14) || s.dogs.mine.some(D => far(D.pos) < 18) || s.cats.mine.some(D => far(D.pos) < 10);
    this.dark = c.weather.night > .25 || c.sights.cave.inside(me.x, me.z) || !!s.torchOn;
  }
}
