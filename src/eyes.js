// The island through her own eyes, on foot and on horseback. The button for it sits under the cog.
import * as THREE from 'three';
const { sin, cos, max, min, abs, exp } = Math, V = THREE.Vector3, ang = a => Math.atan2(sin(a), cos(a));
const A = new V(), E = new V(), HOME = { x: 2.50, z: 2.0, top: 2.48 };
/** how much of the way from a to a + e the camera may go before it is through a wall or the roof of the old house; 9: she is not in there */
export function indoors(G, a, ex, ey, ez) {
  if (!G || abs(G.position.x - a.x) + abs(G.position.z - a.z) > 9) return 9; G.worldToLocal(A.copy(a)); if (abs(A.x) > HOME.x || abs(A.z) > HOME.z || A.y > 3.4 || A.y < 0) return 9; G.worldToLocal(E.set(a.x + ex, a.y + ey, a.z + ez)).sub(A); let t = 1;
  for (const [p, d, m] of [[A.x, E.x, HOME.x - .14], [A.z, E.z, HOME.z - .14]]) if (abs(d) > 1e-4) t = min(t, max(0, ((d > 0 ? m : -m) - p) / d)); if (E.y > 1e-4) t = min(t, max(0, (HOME.top - .1 - A.y) / E.y)); return t;
}
/** indoor ray clamp across the old house plus player-built tents and palm shelters */
export function indoorsAll(homeG, builds, a, ex, ey, ez, skipCamp = false) {
  let best = indoors(homeG, a, ex, ey, ez);
  if (skipCamp || !builds) return best;
  for (let i = 0; i < builds.length; i++) {
    const b = builds[i]; if (b.id !== 'tent' && b.id !== 'shelter') continue;
    if (abs(b.x - a.x) + abs(b.z - a.z) > 5) continue;
    const W = b.id === 'tent' ? 1.34 : 1.30, L = b.id === 'tent' ? 1.60 : 1.50, H = b.id === 'tent' ? 1.87 : 1.95;
    b.G.worldToLocal(A.copy(a));
    if (abs(A.z) > L || A.y < 0 || abs(A.x) / W + A.y / H > 1.02) continue;
    b.G.worldToLocal(E.set(a.x + ex, a.y + ey, a.z + ez)).sub(A);
    let t = 1; const lim = 1 - .14 / W;
    for (const s of [-1, 1]) { const d = s * E.x / W + E.y / H; if (d > 1e-4) t = min(t, max(0, (lim - (s * A.x / W + A.y / H)) / d)); }
    if (b.id === 'tent' && E.z < -1e-4) t = min(t, max(0, (-(L - .14) - A.z) / E.z));
    if (abs(A.z) < L - .18) t = min(t, .22);
    if (t < best) best = t;
  }
  return best;
}
export class Eyes {
  constructor() { this.on = false; this.off = new V(); this.p = new V(); this.r = new V(); this.fresh = true; }
  /** her head and all that hangs on it is left out of the picture, not made invisible: others decide about that */
  see(R, on) {
    if (on === this.on && !on) return; if (on !== this.on) this.fresh = true; this.on = on; document.body.classList.toggle('eyes', on); const f = on ? m => m.layers.disable(0) : m => m.layers.enable(0);
    R.root.traverse(m => { if (m.isSkinnedMesh && (m.name === 'Head_1' || m.name === 'Hair')) f(m); }); for (const q of [R.mane?.mesh, R.mane?.knot, R.hat]) q?.traverse(f);
  }
  /** cam into her head. me: where she or her horse stands; low: the lowest the eye may be; at: optional world target (e.g. hoof/shin care) */
  view(dt, cam, R, me, yaw, pitch, riding, low, at) {
    const J = R.J.Head.b, o = this.p.setFromMatrixPosition(J.matrixWorld).sub(this.r.setFromMatrixPosition(R.root.matrixWorld)), k = this.fresh ? 1 : 1 - exp(-dt * (riding ? 9 : 14)); this.off.lerp(o, k); this.fresh = false;
    if (at) {
      const ch = this.r.setFromMatrixPosition(R.J.Spine2.b.matrixWorld), tx = at.x - ch.x, tz = at.z - ch.z, d = Math.hypot(tx, tz) || 1;
      const hx = R.root.position.x + this.off.x, hy = R.root.position.y + this.off.y, hz = R.root.position.z + this.off.z;
      const adv = max(.22, d * .55), cx = ch.x + tx / d * adv, cz = ch.z + tz / d * adv;
      cam.position.set(cx + (hx - ch.x) * .25, max(low, hy - .02), cz + (hz - ch.z) * .25);
      cam.lookAt(at);
    } else {
      const X = sin(yaw), Z = cos(yaw), out = .10 + .10 * max(0, sin(pitch)), c = cos(pitch); cam.position.set(R.root.position.x + this.off.x + X * out, R.root.position.y + this.off.y + .085, R.root.position.z + this.off.z + Z * out); cam.position.y = max(low, cam.position.y);
      this.p.set(cam.position.x + X * c, cam.position.y - sin(pitch), cam.position.z + Z * c); cam.lookAt(this.p);
    }
    const tall = cam.aspect < 1, fov = tall ? 76 : 60; if (abs(cam.fov - fov) > .05) { cam.fov += (fov - cam.fov) * min(1, dt * 8); cam.updateProjectionMatrix(); }
  }
  /** she turns to where she looks, once it is far enough to the side */
  turn(R, yaw, dt) { const d = ang(yaw - R.yaw); if (abs(d) > .5) this.go = 1; if (abs(d) < .04) this.go = 0; if (this.go) R.yaw += d * min(1, dt * 5); }
}
