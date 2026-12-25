// What flies meets what stands. Arrows, stones and coconuts all ask here what is in the way, and the island answers:
// wood holds an arrow, rock throws it back with a spark, canvas catches it, the bell rings, the fire spits, birds go up.
import * as THREE from 'three';
import { height } from './island.js';
const V = THREE.Vector3, hyp = Math.hypot, rr = (a, b) => a + Math.random() * (b - a), clamp = THREE.MathUtils.clamp;
const ROCK = /^(marble|cave|strata|stone|mt(field|bone|char))/, SOFT = /^mt(cloth|sail|wool|straw|nest)/;
/** wood, stone or cloth: every material here already carries a name for its shader */
const kindOf = m => m.userData.stuff ??= (k => /uWet: sky\.uWet, uRain/.test(k) ? 'ground' : ROCK.test(k) ? 'stone' : SOFT.test(k) || m.alphaTest > 0 ? 'soft' : 'wood')(m.customProgramCacheKey());
export class Impact {
  constructor(s) { this.s = s; this.ray = new THREE.Raycaster(); this.T = []; this.t0 = -9; this.hits = []; }
  /** all that is solid and drawn right now; looked up again once a second while something is in the air */
  things() {
    const s = this.s, c = s.c, now = c.time(); if (Math.abs(now - this.t0) < 1) return this.T; this.t0 = now; const T = this.T = [], A = c.animals(), no = new Set([c.rider.root, A.group, c.wild.group, ...c.herd().map(h => h.root)]);
    for (const H of [s, s.hands, s.toss, s.fish, s.glass, s.bird, s.leads]) if (H) for (const o of Object.values(H)) if (o?.isObject3D && o !== s.group) no.add(o); /* whatever is in her hands or on her back */ for (const a of s.arrows) no.add(a.m); for (const q of s.toss.live) no.add(q.m); for (const q of s.nuts || []) no.add(q.m);
    let top = s.group; while (top.parent) top = top.parent; const walk = o => { if (!o.visible || no.has(o)) return; if (o.isMesh && !o.isSkinnedMesh && o.material.isMeshStandardMaterial && !o.material.transparent && o.castShadow !== undefined && !(o.isInstancedMesh && (o.material.alphaTest > 0 || !o.count)) && kindOf(o.material) !== 'ground') T.push(o); for (const k of o.children) walk(k); }; walk(top); return T;
  }
  /** is anything at all near this bit of the way? Cheap, and nearly always no */
  close(a, b, builds = false) {
    const s = this.s, dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz || 1, d = (x, z) => { const k = clamp(((x - a.x) * dx + (z - a.z) * dz) / L, 0, 1); return hyp(a.x + dx * k - x, a.z + dz * k - z); };
    if (s.builds.some(q => d(q.x, q.z) < 2.9) || (s.tide.list || []).some(q => q.x !== undefined && d(q.x, q.z) < 1.1) || (s.down || []).some(l => l.parts.some(q => !q.got && d(q.x ?? l.o.x, q.z ?? l.o.z) < 4))) return true;
    if (!builds) for (const o of s.c.solids) { if (o.tree && !o.tree.cut) continue; const r = (o.r0 ?? o.r) + .4; if (Math.abs(o.x - b.x) > r + 2 || Math.abs(o.z - b.z) > r + 2) continue; if (d(o.x, o.z) < r) return true; } return false;
  }
  /** the first surface between two points: where, which way it faces, what it is made of */
  between(a, b) {
    const R = this.ray, d = R.ray.direction.copy(b).sub(a), l = d.length(); if (l < 1e-5) return null; d.divideScalar(l); R.ray.origin.copy(a); R.near = 0; R.far = l; this.hits.length = 0; let q = null; const T = this.things(); for (const o of T) if (o.isInstancedMesh && !o.frustumCulled) o.boundingSphere = null; /* these are filled anew with whatever is in view */ try { R.intersectObjects(T, false, this.hits); } catch { return null; } for (const h of this.hits) if (h.face) { q = h; break; } if (!q) return null;
    const n = q.face.normal.clone(); if (q.instanceId !== undefined) { const M = new THREE.Matrix4(); q.object.getMatrixAt(q.instanceId, M); n.transformDirection(M); } n.transformDirection(q.object.matrixWorld); if (n.dot(d) > 0) n.negate(); return { p: q.point.clone(), n, kind: kindOf(q.object.material), mesh: q.object };
  }
  /** the sound and the crumbs of it */
  mark(h, k = 1) {
    const c = this.s.c, { p, n } = h; if (h.kind === 'stone') { c.sound.burst(rr(2500, 3300), .07, .26 * k, 'bandpass', 5, 1700); c.sound.burst(620, .05, .16 * k, 'bandpass', 1.4, 300); for (let i = 0; i < 7; i++) c.fx.emit(p.x, p.y, p.z, n.x * rr(.6, 2.6) + rr(-1.2, 1.2), n.y * rr(.6, 2.2) + rr(-.2, 1.6), n.z * rr(.6, 2.6) + rr(-1.2, 1.2), rr(.012, .024), rr(.18, .42), [4.2, rr(2, 3), .9], 1, 6); for (let i = 0; i < 4; i++) c.fx.emit(p.x, p.y, p.z, n.x * .7 + rr(-.3, .3), .4, n.z * .7 + rr(-.3, .3), .10, .7, [.70, .66, .58], .35, .3, .8); }
    else if (h.kind === 'soft') { c.sound.burst(260, .10, .20 * k, 'lowpass', .7, 120); c.sound.rustle?.(); }
    else { c.sound.tick(); c.sound.burst(420, .08, .26 * k, 'lowpass', 1.2, 170); for (let i = 0; i < 6; i++) c.fx.emit(p.x, p.y, p.z, n.x * rr(.3, 1.6) + rr(-.6, .6), rr(.3, 1.8), n.z * rr(.3, 1.6) + rr(-.6, .6), rr(.010, .020), .6, [.74, .58, .38], 1, 9); }
  }
  /** a crate that was hit gives a jump */
  knock(p) { const s = this.s; for (const b of s.cast.boxes || []) if (hyp(b.x - p.x, b.z - p.z) < .95) b.shake = .28; for (const q of s.tide.list || []) if (q.box && hyp(q.x - p.x, q.z - p.z) < .95) q.box.shake = .28; }
  /** something landed with a noise: whoever is close does not wait to find out what it was */
  stir(p, k = 1) {
    this.s.cats.bang(p.x, p.z, 4 * k); const c = this.s.c, A = c.animals(); for (const g of A.gulls) if (g.stand && !g.up && g.start === undefined && hyp(g.p.x - p.x, g.p.z - p.z) < 11 * k) g.start = .05 + Math.random() * .35;
    for (const b of A.parrots) if (!b.st && hyp(b.p.x - p.x, b.p.z - p.z) < 4.5 * k && Math.abs(b.p.y - p.y) < 6) b.t = -1; { const b = this.s.bird; if (b?.b && b.st !== 'hers' && b.st !== 'none' && b.b.p.distanceTo(p) < 5 * k) b.startle(.3); }
    for (const g of A.goats) if (!g.dead && !g.friend && !(g.follow > 0) && !g.hand && hyp(g.pos.x - p.x, g.pos.z - p.z) < 7 * k) { g.fright = 1.4 + Math.random() * .8; g.from = { x: p.x, z: p.z }; }
    for (const H of c.herd()) { if (H.ridden || hyp(H.pos.x - p.x, H.pos.z - p.z) > 4.5 * k) continue; if (H.wild && !H.lead) H.scare = Math.max(H.scare || 0, 1.1); else if (!(H.snorted > c.time())) { H.snorted = c.time() + 6; c.sound.snort(); } }
    for (const q of c.wild.crabs) if (!q.off && !(q.stun > 0) && hyp(q.p.x - p.x, q.p.z - p.z) < 2.2 * k) q.dig = Math.max(q.dig, .06);
  }
  /** through the campfire: it spits, and an arrow comes out burning. Or into a cold one: then it catches */
  fire(p, q) {
    for (const b of this.s.builds) { if (b.id !== 'fire' || hyp(b.x - p.x, b.z - p.z) > .52) continue; const y = p.y - b.G.position.y; if (y > 1.25 || y < -.1) continue; if (b.fuel > 0) { if (q.lit === b) return null; q.lit = b; this.spit(b, q.k ? 26 : 12); return b; } return q.fire > 0 ? this.light(b) : null; } return null;
  }
  spit(b, n) { const c = this.s.c, y = b.G.position.y; c.sound.crackle(1); c.sound.burst(1500, .22, .22, 'bandpass', .7, 500); for (let i = 0; i < n; i++) c.fx.emit(b.x + rr(-.2, .2), y + rr(.1, .5), b.z + rr(-.2, .2), rr(-1.1, 1.1), rr(1.2, 4.2), rr(-1.1, 1.1), rr(.012, .032), rr(.6, 1.5), [4.4, rr(1.2, 2.2), .25], 1, 3.2); for (let i = 0; i < 5; i++) c.fx.emit(b.x, y + .3, b.z, rr(-.3, .3), rr(.5, 1), rr(-.3, .3), .16, 1.4, [.6, .58, .55], .3, -.1, .8); }
  light(b) { if (b.fuel > 0) return null; b.fuel = 75; this.spit(b, 20); this.s.dirty = true; this.s.c.toast('It caught! Now it wants wood.', 2600); return b; }
  /** the bell on its post hears it from any distance */
  bell(a, p, r = .05) {
    for (const b of this.s.builds) { if (b.id !== 'bell' || b.toll > .55) continue; const o = this.bellAt(b), d = new V().subVectors(p, a), k = clamp(new V().subVectors(o, a).dot(d) / (d.lengthSq() || 1), 0, 1), q = a.clone().addScaledVector(d, k); if (q.distanceTo(o) < .24 + r) { this.s.toll(b, true); if (hyp(b.x - this.s.c.me().x, b.z - this.s.c.me().z) > 9) this.s.deeds.hit('ring'); return { p: q, n: q.clone().sub(o).normalize(), b }; } } return null;
  }
  bellAt(b) { return new V(b.x + Math.cos(b.yaw) * .5, b.G.position.y + 1.72, b.z - Math.sin(b.yaw) * .5); }
}
