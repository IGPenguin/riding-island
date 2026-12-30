// Some news is only news once she has seen it: a puppy that has grown up overnight on the other side of the island says nothing to her.
const { hypot } = Math, L = []; let hush = 0;
/** o: whoever it is about, with a pos. The line comes when she stands near enough to notice, and one at a time */
export function onSight(o, text) { if (!L.some(q => q.o === o)) L.push({ o, text }); }
export function firstSight(c, dt, r = 11) {
  if (hush > 0) { hush -= dt; return null; } const me = c.me(), i = L.findIndex(q => hypot(q.o.pos.x - me.x, q.o.pos.z - me.z) < r); if (i < 0 || !c.playing() || c.combo?.()) return null;
  const [q] = L.splice(i, 1); if (q.o.dead) return null; hush = 25; c.toast(q.text, 4200); return q.text;
}
