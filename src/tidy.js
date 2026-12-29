// Which buttons are worth their place just now. Jump, Sneak and Sprint never move; everything else shows only when it can do something.
const $ = id => document.getElementById(id), { hypot, max } = Math;
export class Tidy {
  constructor(s) { this.s = s; this.c = s.c; this.t = 0; this.go = 0; this.whistle = true; this.orders = true; this.dark = false; const st = document.createElement('style'); st.textContent = 'body.busy_ #bEye:not(.on),body.busy_ #bBug:not(.new){opacity:0;pointer-events:none}'; document.head.append(st); }
  update(dt) {
    const s = this.s, c = this.c, me = c.me(), M = c.mode() === 'ride' ? c.horse() : c.rider, fight = document.body.classList.contains('fight');
    this.go = fight ? 9 : (M?.speed || 0) > 1 ? this.go + dt : max(0, Math.min(this.go, 1.2) - dt * 2); document.body.classList.toggle('busy_', this.go > 1.2);
    if ((this.t -= dt) > 0) return; this.t = .3; const far = p => hypot(p.x - me.x, p.z - me.z), own = c.herd().filter(H => H.tame && !H.ridden);
    // whistling: for a horse or a dog that is not here already, or for pirates when she hides
    this.whistle = own.some(H => far(H.pos) > 5) || s.dogs.mine.some(D => far(D.pos) > 7) || !own.length && !s.dogs.mine.length && c.herd().some(H => H.wild && far(H.pos) < 70) || (s.agility?.stance || 'stand') !== 'stand' && (s.pirates?.all?.() || []).some(p => p.state === 'alive' && far(p.pos) < 60);
    // orders and tricks: for whoever is near enough to look at her
    this.orders = c.mode() === 'ride' || own.some(H => far(H.pos) < 14) || s.dogs.mine.some(D => far(D.pos) < 18) || s.cats.mine.some(D => far(D.pos) < 10);
    this.dark = c.weather.night > .25 || c.sights.cave.inside(me.x, me.z) || !!s.torchOn;
  }
}
