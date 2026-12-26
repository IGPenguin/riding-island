// The island through her own eyes, on foot and on horseback. The button for it sits under the cog.
import * as THREE from 'three';
const { sin, cos, max, min, abs, exp } = Math, V = THREE.Vector3, ang = a => Math.atan2(sin(a), cos(a));
export class Eyes {
  constructor() { this.on = false; this.off = new V(); this.p = new V(); this.r = new V(); this.fresh = true; }
  /** her head and all that hangs on it is left out of the picture, not made invisible: others decide about that */
  see(R, on) {
    if (on === this.on && !on) return; if (on !== this.on) this.fresh = true; this.on = on; document.body.classList.toggle('eyes', on); const f = on ? m => m.layers.disable(0) : m => m.layers.enable(0);
    R.root.traverse(m => { if (m.isSkinnedMesh && (m.name === 'Head_1' || m.name === 'Hair')) f(m); }); for (const q of [R.mane?.mesh, R.mane?.knot, R.hat]) q?.traverse(f);
  }
  /** cam into her head. me: where she or her horse stands; low: the lowest the eye may be */
  view(dt, cam, R, me, yaw, pitch, riding, low) {
    const J = R.J.Head.b, o = this.p.setFromMatrixPosition(J.matrixWorld).sub(this.r.setFromMatrixPosition(R.root.matrixWorld)), k = this.fresh ? 1 : 1 - exp(-dt * (riding ? 9 : 14)); this.off.lerp(o, k); this.fresh = false;
    const X = sin(yaw), Z = cos(yaw), out = .10 + .10 * max(0, sin(pitch)), c = cos(pitch); cam.position.set(R.root.position.x + this.off.x + X * out, R.root.position.y + this.off.y + .085, R.root.position.z + this.off.z + Z * out); cam.position.y = max(low, cam.position.y);
    this.p.set(cam.position.x + X * c, cam.position.y - sin(pitch), cam.position.z + Z * c); cam.lookAt(this.p); const tall = cam.aspect < 1, fov = tall ? 76 : 60; if (abs(cam.fov - fov) > .05) { cam.fov += (fov - cam.fov) * min(1, dt * 8); cam.updateProjectionMatrix(); }
  }
  /** she turns to where she looks, once it is far enough to the side */
  turn(R, yaw, dt) { const d = ang(yaw - R.yaw); if (abs(d) > .5) this.go = 1; if (abs(d) < .04) this.go = 0; if (this.go) R.yaw += d * min(1, dt * 5); }
}
