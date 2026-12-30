// Strangers on the beach are news. The parrot sees the sail first, horses dislike the noise of iron, the spyglass counts heads, and the diary has an opinion.
import { level } from './bond.js';
import { height } from './island.js';
const { hypot: hyp, atan2 } = Math, down = p => p.state !== 'alive' || p.carried || p.stowedOn || p.thrown;
export class Tidings {
  constructor(s) { this.s = s; this.t = 0; this.dug = -1; }
  get c() { return this.s.c; }
  update(dt) {
    if ((this.t -= dt) > 0) return; this.t = .5; this.drums();
    const s = this.s, P = s.pirates; if (!P || !this.c.playing() || s.rest) return; const r = P.raid, me = this.c.me();
    if (r !== this.r) { if (this.r) this.over(this.r); this.r = r; this.quiet = 0; this.near = 0; this.cried = this.reared = false; }
    const n = P.treasures.filter(m => m.dug).length; if (this.dug >= 0 && n > this.dug) s.log('hoard'); this.dug = n; if (!r) return;
    this.last = r.crew.map(p => p.state); if (r.wary || r.fought) this.quiet = -1; else if (this.quiet >= 0 && /march|bury|camp/.test(r.phase) && r.crew.some(p => hyp(p.pos.x - me.x, p.pos.z - me.z) < 42)) this.near += .5;
    this.bird(r, me); if (r.alarm) this.horses(r); const p = P.all().find(p => p.carried || p.stowedOn); if (p && s.seen.volcano && !s.flags.heavy) { s.flag('heavy'); this.c.think?.('Heavy. And the mountain has been smoking all day, as if it were waiting for something.', 5000); }
  }
  /** nothing before she knows of them, more the closer they are, and silence once they sail away, nobody of them stands, or friends come */
  drums() {
    const s = this.s, r = s.pirates?.raid, me = this.c.me(), L = r?.crew.filter(p => !down(p)) || []; let k = 0; if (r?.noticed && r.phase !== 'out' && (r.alarm || !s.standing?.calm && !s.standing?.at(3)) && L.length && this.c.playing() && !s.rest) { const d = Math.min(...L.map(p => p.onBoat ? hyp(r.bx - me.x, r.bz - me.z) : hyp(p.pos.x - me.x, p.pos.z - me.z))); k = Math.min(1, Math.max(0, (400 - d) / 260)) * (r.alarm ? 1 : r.phase === 'sail' ? .7 : .5); }
    const m = this.meeting(r, L, me); this.c.sound.meet?.(...m); if (m[0]) k = 0;
    this.c.sound.raid?.(k < .04 ? 0 : k, !!r?.alarm);
  }
  /** what the meeting sounds like: [mood, how near, how full, how uneasy]. Drums as soon as a blade is out */
  meeting(r, L, me) {
    const s = this.s, S = s.standing, Y = S?.parley, q = r?.par; if (!q || r.alarm || !L.length || !this.c.playing() || s.rest || /sail|out/.test(r.phase) && !(q.mate && r.noticed)) return this.tone = [''];
    const d = Math.min(...L.map(p => p.onBoat ? hyp(r.bx - me.x, r.bz - me.z) : hyp(p.pos.x - me.x, p.pos.z - me.z))), was = this.tone?.[0], O = Y.on, near = (a, b) => Math.min(1, Math.max(0, (b - d) / (b - a)));
    if (O) { const good = O.mood > (was === 'merry' ? .7 : 1.4) || O.end === 'good'; return this.tone = good ? ['merry', 1, Math.min(.75, .25 + .16 * O.mood), 0] : ['wary', 1, 0, Math.min(1, Math.max(0, .15 - O.mood * .38))]; }
    if (q.mate) { const k = near(9, was ? 85 : 70); return this.tone = k > .04 ? ['merry', .30 + .70 * k, Y.sit || S.barter.on ? 1 : d < 8 ? .62 : .30, 0] : ['']; }
    if (!q.warned && (Y.hail || q.talked || r.wary && !S.armed) && S.step > -2 && d < (was ? 24 : 17)) return this.tone = ['wary', .55 + .45 * near(5, 24), 0, r.wary && !Y.hail ? .5 : q.cold ? .4 : .1]; return this.tone = [''];
  }
  /** it sits high and looks far */
  bird(r, me) {
    const s = this.s, B = s.bird; if (this.cried || r.phase !== 'sail' || r.noticed || !B?.friend || B.st === 'none' || s.panel || this.c.weather.night > .6 || hyp(r.bx - me.x, r.bz - me.z) > 340) return; this.cried = true; r.noticed = 1; r.spotted = true;
    B.squawk('Sail! Sail!'); B.sound(1, 3); if (!B.goal && hyp(r.landX - me.x, r.landZ - me.z) < 170) B.scout({ k: 's', x: r.landX, z: r.landZ, id: 'sail' + s.diary.page.n }); setTimeout(() => this.c.playing() && this.c.toast(s.flags.birdsail ? `${B.name} is counting them. Out loud.` : `${B.name} saw it before I did. A black sail.`, 3400) || s.flag('birdsail'), 1500);
  }
  /** her own shy away from a fight; who trusts her with four hearts stays and glares */
  horses(r) {
    const s = this.s; for (const H of this.c.herd()) {
      if (H.wild || !H.tame) continue; const p = r.crew.find(p => p.alerted && p.state === 'alive' && hyp(p.pos.x - H.pos.x, p.pos.z - H.pos.z) < 15); if (!p) continue; const away = atan2(H.pos.x - p.pos.x, H.pos.z - p.pos.z); H.motion.life.alert = 1;
      if (H.ridden) { if (!this.reared && level(H) < 2 && H.rearT < 0 && !H.air && H.speed < 1) { this.reared = true; H.rear(); this.c.sound.whinny(.8); this.c.toast(`${H.name} has never seen a sword. Neither had I.`, 3000); } }
      else if (level(H) < 4) { if (s.nature.free(H)) s.nature.give(H, { k: 'shy', T: 4, d: away, x: p.pos.x, z: p.pos.z }); }
      else if (!s.flags.stands) { s.flag('stands'); this.c.toast(`${H.name} stays. Ears flat, and between me and them.`, 3400); }
    }
  }
  /** what the glass sees of them */
  far(add) {
    const r = this.s.pirates?.raid; if (!r || !r.boat.group.visible && r.phase === 'sail') return; const L = r.crew.filter(p => !down(p)), N = ['nobody', 'one', 'two', 'three', 'four', 'five', 'six'][L.length], shot = L.filter(p => p.ranged).length;
    if (/sail|out/.test(r.phase)) add('sail', r.bx, 3, r.bz, 5, { mark: 'sail', say: r.phase === 'out' ? 'They are leaving. Good.' : `A black sail with a skull on it, and ${N} aboard.${shot ? ` ${shot > 1 ? 'Two of them have' : 'One has'} a bow or something like it.` : ''}` });
    else if (L.length) { const p = L[0]; add('sail', p.pos.x, height(p.pos.x, p.pos.z) + 1.2, p.pos.z, 3, { mark: 'sail', say: `${N[0].toUpperCase() + N.slice(1)} of them, on the beach. With a chest.` }); }
  }
  /** they are gone, one way or another */
  over(r) {
    const s = this.s, n = this.last?.length || 0, gone = this.last?.filter(q => q !== 'alive').length || 0; if (!r.spotted && !r.fought) return;
    s.log('raid', gone && gone === n ? 'all' : gone ? 'some' : r.fought ? 'row' : 'saw'); if (this.near > 20 && this.quiet === 0 && !r.chestLooted) s.deeds.hit('unseen'); if (n > 1 && this.last.every(q => q === 'tied')) s.deeds.hit('bundle');
  }
}
