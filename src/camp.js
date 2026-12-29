// Moving house. Everything she has built can be packed up again and travels behind the saddle; nothing is lost and setting it up
// a second time costs nothing. Packed in one go, a camp remembers how it stood.
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
import { unwipe } from './landpack.js';
import { roll, paint } from './props.js';
import { cloth } from './matter.js';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
const $ = id => document.getElementById(id), hyp = Math.hypot, NAME = { fire: 'campfire', bed: 'sleeping bag', tent: 'tent', shelter: 'shelter', post: 'standing torch', rail: 'hitching rail', jump: 'horse jump', bell: 'bell', target: 'straw target', rack: 'tanning rack', bench: 'workbench' }, REACH = { tent: 2.9, shelter: 2.9, jump: 2.4, rail: 2.2 }, ROOM = { tent: 1.9, shelter: 1.9, jump: 1.8, rail: 1.6, rack: .9, bench: 1.3 };
export const canPack = id => !!NAME[id];
export class Camp {
  constructor(s) { this.s = s; this.packed = []; this.t = -1; this.K = $('bPack'); }
  /** permanent ranch structures (stables, pens, coops, round pens) */
  ranchAnchors() {
    const s = this.s, out = [];
    for (const q of s.stable?.L || []) out.push(q);
    for (const p of s.ranch?.pens || []) out.push(p);
    for (const b of s.builds) if (b.id === 'coop') out.push(b);
    for (const q of s.ranch?.segs || []) if (q.ring) out.push(q.a);
    return out;
  }
  nearRanch(b, r = 26) { return this.ranchAnchors().some(a => hyp(a.x - b.x, a.z - b.z) < r); }
  /** a bed near stable, pen or coop is the ranch, any other the camp.
   * The camp is home while it stands, then the ranch again */
  places() {
    const s = this.s, beds = s.builds.filter(b => b.id === 'tent' || b.id === 'bed' || b.id === 'shelter');
    let ranch = null, camp = null;
    for (const b of beds) {
      if (this.nearRanch(b)) ranch = { x: b.x, z: b.z, b, kind: 'ranch', name: 'My ranch' };
      else camp = { x: b.x, z: b.z, b, kind: 'camp', name: 'Camp' };
    }
    if (!camp && !ranch) {
      const fire = s.builds.filter(b => b.id === 'fire' && !this.nearRanch(b)).at(-1);
      if (fire) camp = { x: fire.x, z: fire.z, b: fire, kind: 'camp', name: 'Camp' };
    }
    return { camp, ranch, home: camp || ranch || null };
  }
  home() { return this.places().home; }
  data() { return this.packed.map(p => [p.id, +p.x.toFixed(2), +p.z.toFixed(2), +p.yaw.toFixed(3), +p.f.toFixed(3), Math.round(p.fuel || 0), ...(p.ring === 0 ? [0] : [])]); }
  load(l) { this.packed = (Array.isArray(l) ? l : []).filter(q => canPack(q?.[0]) && q.slice(1, 5).every(Number.isFinite)).map(([id, x, z, yaw, f, fuel, ring]) => ({ id, x, z, yaw, f, fuel: +fuel || 0, ring: ring === 0 ? 0 : 1 })); this.saddle(); }
  /** what she could pack from where she stands */
  near() { const s = this.s, c = s.c; if (c.mode() !== 'walk' || s.busy > 0 || s.rest || s.open || s.panel || s.ranch.mode || s.fish.on || s.cook.run || c.combo()) return null; const R = c.rider.pos; let b = null, m = 9; for (const q of s.builds) { if (!canPack(q.id)) continue; const d = hyp(q.x - R.x, q.z - R.z) - (REACH[q.id] || 1.9); if (d < 0 && d < m) { m = d; b = q; } } return b; }
  /** everything that belongs to the same camp */
  all(b) { const l = [b]; for (let i = 0; i < l.length; i++) for (const q of this.s.builds) if (canPack(q.id) && !l.includes(q) && hyp(q.x - l[i].x, q.z - l[i].z) < 18) l.push(q); return l; }
  tied(b) { return this.s.leads.list.some(l => l.tie && hyp(l.tie.x - b.x, l.tie.z - b.z) < 1.9); }
  hasPotFire(l = this.packed) { return !!this.s.taken?.('pot') && l.some(p => p.id === 'fire'); }
  labelOf(id) { return id === 'fire' && this.s.taken?.('pot') ? 'campfire and pot' : NAME[id]; }
  update(dt, tap, down) {
    const pf = this.hasPotFire(); if (this.s.c.friend?.() !== this.on || this.packed.length !== this.m || pf !== this.pf || this.on?.pack && !!this.on.saddleBagG?.visible !== this.sbg) this.saddle(); if (this.on?.pack) this.on.pack.position.y = this.on.stowed ? .13 : 0; /* on top of whoever lies there */ const b = this.b = this.near(), K = this.K; K.hidden = !b; if (!b) { this.t = -1; return; } if (tap) this.t = 0; if (this.t < 0) return;
    if (down) { this.t += dt; const many = this.all(b).length > 1; K.style.setProperty('--p', many ? Math.min(1, Math.max(0, this.t - .18) / .62) : 0); if (many && this.t > .8) { this.t = -1; K.style.setProperty('--p', 0); this.take(this.all(b)); } } else { this.t = -1; K.style.setProperty('--p', 0); this.take([b]); }
  }
  take(l) {
    const s = this.s, c = s.c, R = c.rider, tied = l.find(b => this.tied(b)); if (tied) return c.toast('I should untie the animals first.'); const hadCamp = !!this.places().camp, withPot = this.hasPotFire(l); let mx = 0, mz = 0; for (const b of l) { mx += b.x / l.length; mz += b.z / l.length; } const f = l.length > 1 ? Math.atan2(mx - R.pos.x, mz - R.pos.z) : R.yaw; s.busy = .55; s.hands.take(l[0].x, height(l[0].x, l[0].z) + .3, l[0].z, () => {}, 'open'); s.hands.face = Math.atan2(l[0].x - R.pos.x, l[0].z - R.pos.z);
    for (const b of l) { if (b.id === 'target') s.archery.pull(b, true); this.packed.push({ id: b.id, x: b.x, z: b.z, yaw: b.yaw, f, fuel: b.id === 'fire' ? Math.max(0, b.fuel) : 0, ring: b.ring ?? 1 }); if (b.id === 'fire' && b.fuel > 0) { for (let i = 0; i < 10; i++) c.fx.emit(b.x + (Math.random() - .5) * .5, b.G.position.y + .3, b.z + (Math.random() - .5) * .5, 0, .7 + Math.random() * .5, 0, .18, 1.8, [.72, .72, .74], .30, -.1, .5); c.sound.hiss_?.(false, .5); } this.remove(b); }
    c.sound.rustle(); c.sound.thud(); s.log('pack', l.length); s.dirty = true; this.saddle(); s.save(); const first = !s.flags.packed; s.flag('packed'); const n = l.length, more = n === 1 && s.builds.some(q => canPack(q.id) && hyp(q.x - l[0].x, q.z - l[0].z) < 18), now = this.places(), pot = withPot ? ' The pot rattles.' : '';
    if (hadCamp && !now.camp && now.ranch) c.toast(`All packed.${pot} Until I pitch it again, home is the ranch.`, 4200);
    else c.toast(n > 1 ? first ? 'All packed. It goes up again anywhere: bag, Make.' : `All packed.${pot}` : `Packed the ${this.labelOf(l[0].id)}.${first ? ' It goes in the bag, under Make.' : ''}${more && first ? ' Holding the button would pack everything.' : ''}`, first ? 4800 : 2400);
  }
  remove(b) { if (b.bare) unwipe(b.bare); const s = this.s, S = s.c.solids; for (const o of b.solids || []) { const i = S.indexOf(o); if (i >= 0) S.splice(i, 1); } const L = s.c.logs(), j = L.indexOf(b.G); if (j >= 0) L.splice(j, 1); s.builds.splice(s.builds.indexOf(b), 1); s.shrink(b.G, .32); }
  /** can this stand here? the reason if not */
  bad(id, x, z, skip) { const s = this.s; if (offshore(x, z) > -5 || fresh(x, z) < 1.5) return 'Too close to the water'; if (Math.abs(height(x + 1, z) - height(x - 1, z)) + Math.abs(height(x, z + 1) - height(x, z - 1)) > 1.1) return 'The ground is too steep here'; const r = ROOM[id] || .9; if (s.c.solids.some(o => !skip?.has(o) && hyp(o.x - x, o.z - z) < o.r + r)) return 'Something is in the way'; return ''; }
  /** what the Make page offers from the saddle */
  recipes(R) {
    const P = this.packed, ids = [...new Set(P.map(p => p.id))], me = this.s.c.me(), b = this.s.c.mode() === 'walk' && this.s.builds.filter(q => canPack(q.id) && hyp(q.x - me.x, q.z - me.z) < 10)[0], nearAll = b ? this.all(b) : null;
    return [
      ...(b ? [{ id: 'camp', name: 'Pack up this camp', need: {}, note: nearAll.length > 1 ? `${nearAll.length} things${this.hasPotFire(nearAll) ? ', the pot too' : ''}. For somewhere else` : 'Set it up somewhere else', run: () => { this.s.toggle(false); this.take(nearAll); }, verb: 'Pack' }] : []),
      ...(P.length > 1 ? [{ id: 'camp', name: 'Set up the whole camp', need: {}, note: `${P.length} things, the way they stood`, run: () => this.setup(), verb: 'Set up' }] : []),
      ...ids.map(id => { const r = R.find(q => q.id === id), n = P.filter(p => p.id === id).length, wp = id === 'fire' && this.s.taken?.('pot'); return { ...r, need: {}, n: 0, name: (wp ? 'Campfire and pot' : r.name) + (n > 1 ? ` (${n})` : ''), note: 'Packed, so it costs nothing', packed: 1, verb: 'Put up' }; })
    ];
  }
  used(id) { const i = this.packed.findIndex(p => p.id === id), p = i >= 0 ? this.packed.splice(i, 1)[0] : null; if (p) this.s.flag('moved'); this.saddle(); return p; }
  setup() {
    const s = this.s, c = s.c, R = c.rider; if (c.mode() !== 'walk') return c.toast('Not from the saddle. I had better get down.'); const P = this.packed, f = P.at(-1).f, turn = R.yaw - f, co = Math.cos(turn), si = Math.sin(turn); let mx = 0, mz = 0; const core = P.filter(p => hyp(p.x - P.at(-1).x, p.z - P.at(-1).z) < 26); for (const p of core) { mx += p.x / core.length; mz += p.z / core.length; } const far = Math.max(2.6, ...core.map(p => hyp(p.x - mx, p.z - mz))), cx = R.pos.x + Math.sin(R.yaw) * (far + 1.8), cz = R.pos.z + Math.cos(R.yaw) * (far + 1.8), left = []; let out = 0, up = 0, why = '';
    for (const p of [...P].sort((a, b) => (ROOM[b.id] || .9) - (ROOM[a.id] || .9))) { let dx = p.x - mx, dz = p.z - mz; if (!core.includes(p)) { const a = out++ * 1.9; dx = Math.sin(a) * (far + 1.5); dz = Math.cos(a) * (far + 1.5); } const X = cx + dx * co + dz * si, Z = cz - dx * si + dz * co; let ok = null; for (let i = 0; i < 26 && !ok; i++) { const a = i * 2.4, q = .62 * Math.sqrt(i), x = X + Math.cos(a) * q, z = Z + Math.sin(a) * q, w = this.bad(p.id, x, z); if (!w && hyp(x - R.pos.x, z - R.pos.z) > (ROOM[p.id] || .9) + .3) ok = [x, z]; else why = w || why; } if (!ok) { left.push(p); continue; } const b = s.place(p.id, ok[0], ok[1], p.yaw + turn, Math.max(90, p.fuel)); if (p.id === 'fire') s.hearth.ring(b, p.ring); c.fx.burst(ok[0], height(...ok) + .2, ok[1], 8, true); up++; }
    this.packed = left; this.saddle(); s.dirty = true; if (up) s.flag('moved'); if (!up) return c.toast(`${why || 'There’s no room here'}. Somewhere more open, maybe.`); s.toggle(false); c.sound.thud(); c.sound.tada(false); s.log('camp', 1); if (up > 1) s.deeds.hit('move'); s.save(); const now = this.places(); c.toast(left.length ? `Home again. The ${NAME[left[0].id]} wouldn’t fit, so it stays packed.` : now.camp && now.ranch ? 'Camp pitched. This is home for now.' : 'Just the way it was. Home again.', 3400);
  }
  /** the bundle behind the saddle of the horse she rides */
  saddle() { const H = this.s.c.friend?.(), on = this.packed.length > 0, pf = this.hasPotFire(); this.m = this.packed.length; this.pf = pf; this.sbg = !!H?.saddleBagG?.visible; if (this.on && this.on !== H) { this.on.pack?.removeFromParent(); this.on.pack = null; this.on = null; } if (!H?.backG) return; this.on = H; if (on && H.saddle && !H.pack) { H.pack = bundle(); H.backG.add(H.pack); } if (H.pack) { H.pack.visible = on && !!H.saddle; H.pack.children.forEach((m, i) => { m.visible = m === H.pack.pot ? pf : i < 2 || this.packed.length > i && !(i > 2 && H.saddleBagG?.visible); /* the saddlebags hang where the sacks would */ }); } }
}
/** a rolled tent across the horse's back, straps, two small bags, and a hanging iron pot when the campfire is packed */
function bundle() {
  const G = new THREE.Group(), add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; }, droop = (g, k = .62) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - k * Math.max(0, Math.abs(p.getX(i)) - .06) ** 2 / .86); return g; }, R = droop(roll(.86, .115)), st = []; for (const x of [-.24, .24]) st.push(paint(droop(new THREE.TorusGeometry(.120, .012, 6, 22).rotateY(Math.PI / 2).translate(x, 0, 0)), () => 1)); const Y = 1.752, Z = -.485; /* it lies on the back and hangs down at both ends */
  add(R, cloth('#b9a57c', 'pk'), 0, Y, Z); add(mergeGeometries(st), cloth('#5a3218', 'pkb'), 0, Y, Z); add(droop(roll(.62, .075)), cloth('#a24a33', 'pkc'), 0, Y + .150, Z - .02); const sack = () => { const g = new THREE.BoxGeometry(1, 1, 1, 8, 12, 12), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, y = p.getY(i) * 2, z = p.getZ(i) * 2, l = (Math.abs(x) ** 5 + Math.abs(y) ** 5 + Math.abs(z) ** 5) ** .2, m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), k = m / l, low = 1 + .16 * Math.max(0, -y); p.setXYZ(i, x * k * .072 * low, y * k * .150 - .012 * Math.max(0, -y) ** 2, z * k * .165 * low); const flap = y > .05, seam = Math.abs(y - .05) < .10; c.set(Array(3).fill(seam ? .42 : flap ? .82 : 1), i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g; }, bag = sack(); for (const s of [-1, 1]) add(bag, cloth('#8a6238', 'pkd'), s * .345, 1.385, Z).rotation.z = s * .10;
  const potG = mergeGeometries([new THREE.SphereGeometry(.095, 12, 8, 0, Math.PI * 2, .35, Math.PI - .35).scale(1, .88, 1), new THREE.TorusGeometry(.088, .011, 6, 16).rotateX(Math.PI / 2).translate(0, .062, 0), new THREE.TorusGeometry(.092, .007, 5, 14, Math.PI).translate(0, .064, 0), new THREE.CylinderGeometry(.006, .006, .15, 6).translate(0, .215, 0)]);
  G.pot = add(potG, new THREE.MeshStandardMaterial({ color: '#2b2724', roughness: .52, metalness: .65 }), .452, Y - .375, Z + .02); G.pot.rotation.set(0, .35, -.05); G.pot.visible = false; return G;
}
