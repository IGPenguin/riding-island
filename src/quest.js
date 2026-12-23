// Her diary. A handwritten checklist for each day, and a recap she writes from what really happened. No markers, no quest log.
const $ = id => document.getElementById(id), GOT = ['lasso', 'axe', 'bow', 'cloth'], n = (s, k) => s.items[k] || 0, mine = s => s.c.herd().filter(h => h.breed && h.tame), lit = (s, r) => s.builds.some(b => b.id === 'fire' && b.fuel > 0 && Math.hypot(b.x - s.c.me().x, b.z - s.c.me().z) < r);
export const CHAPTERS = [
  { card: 'Washed ashore', note: 'The storm took the ship and left you the beach. NAME made it too.', open: 'Alive. Soaked, sandy and alive. NAME stood over me until I woke up. If I write it down it will feel manageable, so. Today:', doodle: 'palm', list: [
    { id: 'loot', text: 'Go through the wreck', side: 'four crates', count: s => [GOT.filter(k => s.taken(k)).length, 4] },
    { id: 'eat', text: 'Eat something. Anything', side: 'bananas? coconuts under the palms?', ok: s => s.flags.ate },
    { id: 'ride', text: 'Get back on NAME', side: 'she comes when I whistle', ok: s => s.flags.rode },
    { id: 'chop', text: 'Cut down a palm', side: 'stand close, four good swings', ok: s => s.done.chop },
    { id: 'fire', text: 'Make a fire', side: 'three logs should do', ok: s => s.done.fire },
    { id: 'cook', text: 'Cook a proper supper', side: 'there was a pot with the sailcloth', ok: s => s.flags.cooked },
    { id: 'fur', text: 'Find fur for a bed', side: 'the goats leave white tufts where they graze', ok: s => s.done.bed || n(s, 'fur') >= 4, count: s => [Math.min(4, n(s, 'fur')), 4] },
    { id: 'bed', text: 'Make a sleeping bag', ok: s => s.done.bed }, { id: 'sleep', text: 'Sleep, once it gets dark', sleep: 1 } ] },
  { card: 'The wild herd', note: 'Hoofprints in the morning sand, and they are not NAME’s.', open: 'Fresh hoofprints all along the beach this morning, and they are not NAME’s. We are not the only horses here. (Well. She is not.) Today I want to make a friend:', doodle: 'shoe', list: [
    { id: 'eat', text: 'Breakfast first', ok: s => s.flags.ate },
    { id: 'track', text: 'Find one of the wild horses', side: 'go slowly near them', ok: s => mine(s).length || s.c.herd().some(h => h.wild && Math.hypot(h.pos.x - s.c.me().x, h.pos.z - s.c.me().z) < 22) },
    { id: 'rope', text: 'Get the lasso on it', side: 'about ten strides, face it square', ok: s => mine(s).length || s.flags.roped },
    { id: 'calm', text: 'Let it settle', side: 'pull when it is calm, give when it bolts', ok: s => mine(s).length || s.flags.calm },
    { id: 'tame', text: 'Climb on. Stay on', side: 'a banana first would be polite', ok: s => mine(s).length > 0 },
    { id: 'home', text: 'Ride it home to the fire', ok: s => s.c.mode() === 'ride' && s.c.horse().breed && s.c.horse().tame && s.builds.some(b => Math.hypot(b.x - s.c.me().x, b.z - s.c.me().z) < 13) }, { id: 'sleep', text: 'Sleep well, for once', sleep: 1 } ] },
  { card: 'Making a home', note: 'Two horses, one fire, and nobody in a hurry.', open: 'Woke up and did not check the horizon for ships until after breakfast. That seems worth writing down. If I am staying a while, I am doing it properly:', doodle: 'tent', list: [
    { id: 'tent', text: 'Put up a real tent', side: 'sailcloth 2, logs 3, fur 2', ok: s => s.done.tent },
    { id: 'dish', text: 'Cook something with three ingredients', side: 'flowers are edible. probably', ok: s => s.flags.dish3 },
    { id: 'garland', text: 'Weave a garland for a horse', side: 'six flowers', ok: s => s.flags.garland },
    { id: 'jump', text: 'Build a jump and clear it', side: 'three boards', ok: s => s.flags.cleared },
    { id: 'shells', text: 'Pocket some seashells', side: 'they shine at the edge of the surf', count: s => [Math.min(6, s.c.found()), 6] },
    { id: 'sunset', text: 'Watch the sun go down by the fire', ok: s => s.c.weather.tod > .69 && s.c.weather.tod < .86 && lit(s, 7) }, { id: 'sleep', text: 'Sleep in my own tent', sleep: 1 } ] },
];
const FREE = { card: '', open: 'No list today. I have run out of things that must be done, which leaves the good ones.', doodle: 'shell', list: [] };
const DOODLE = {
  palm: '<path d="M52 92c2-22 4-38 12-54M64 38c-10-10-22-8-30 2M64 38C56 26 42 24 34 26M64 38c2-14 12-20 24-18M64 38c12-8 24-4 28 8M64 38c8 4 14 12 14 22M30 93c14-4 34-4 50 0M18 100q6-5 12 0t12 0 12 0 12 0 12 0 12 0"/>', shoe: '<path d="M38 88c-20-18-20-66 22-66s42 48 22 66l-10-5c14-16 14-46-12-46s-26 30-12 46zM34 52h.1M42 36h.1M78 36h.1M86 52h.1M36 68h.1M84 68h.1"/>',
  tent: '<path d="M60 26 20 92h80zM60 26v-9M60 46 46 92M60 46l14 46M30 76l-14 16M90 76l14 16M26 44q6-8 12 0M84 34q6-8 12 0M10 99h100"/>', shell: '<path d="M60 92 22 50a38 34 0 0 1 76 0zM60 92V18M60 92 40 22M60 92l20-70M60 92 26 36M60 92l34-56M50 92h20"/>',
};
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1), num = k => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][k] || String(k), pick = (a, seed) => a[seed % a.length];
/** turns the day's tally into something she would write */
export function recap(L, name, day) {
  const o = [], cap = s => s[0].toUpperCase() + s.slice(1), s = day + (L.chop | 0) * 3 + (L.shell | 0);
  if (L.tame?.length) o.push(`I have a new friend. ${list(L.tame)} threw everything at me and then, quite suddenly, stopped. My legs are still shaking. I would do it again tomorrow.`); if (L.thrown) o.push(L.thrown > 1 ? `Fell off ${num(L.thrown)} times. The sand is softer than it looks, but not by much.` : 'Was thrown once. We do not need to discuss it.');
  if (L.dish?.length) o.push(L.dish.length === 1 ? `Cooked ${L.dish[0].toLowerCase()} and ate it looking at the sea.` : `The kitchen was busy: ${list([...new Set(L.dish)].map(d => d.toLowerCase()))}.`); if (L.built?.length) o.push(`Built ${list([...new Set(L.built)])} with my own two hands.${L.built.length > 1 ? ' Both hands now have splinters.' : ''}`);
  if (L.chop) o.push(`${cap(num(L.chop))} palm${L.chop > 1 ? 's' : ''} came down. ${pick(['I said thank you to ' + (L.chop > 1 ? 'each of them' : 'it') + '.', 'The sound they make goes right through your feet.', 'I am getting better with the axe.'], s)}`); if (L.goat) o.push(`Took ${L.goat > 1 ? num(L.goat) + ' goats' : 'a goat'} with the bow. Nothing goes to waste here.`);
  const g = [L.banana && 'bananas', L.coconut && 'coconuts', L.clam && 'clams', L.flower && 'flowers', L.fur && 'goat fur'].filter(Boolean); if (g.length) o.push(`Came home with pockets full of ${list(g)}.`); if (L.shell) o.push(`Found ${L.shell > 1 ? num(L.shell) + ' shells' : 'a shell'} worth keeping.`);
  if (L.jump) o.push(`${name} and I went over ${num(L.jump)} jump${L.jump > 1 ? 's' : ''}. She pretends it is no trouble.`); if (L.ride > 400) o.push(`We must have covered ${(L.ride / 1000).toFixed(1)} kilometres.${L.ride > 2500 ? ' She is still not tired. I am.' : ''}`); if (L.swim > 6) o.push('Went swimming on horseback, which I can recommend to anyone.');
  if (L.garland) o.push(`${list(L.garland)} wore flowers and knew it.`); if (L.rain) o.push(pick(['It rained. Everything smells green.', 'Rain in the afternoon, and I did not mind it.', 'Got properly rained on.'], s)); if (L.fog) o.push('Fog came in so thick that I found my way by the sound of the waves.'); if (L.sunset) o.push('The sun went down slowly enough to watch all of it.');
  if (!o.length) o.push(pick(['Did very little, and did it well.', 'Mostly looked at the sea. It was looking back.', 'A quiet one. I think I needed it.'], s)); o.push(pick([`${name} is breathing next to me as I write this.`, 'The fire is nearly out. Good night, island.', 'More tomorrow.', 'I can hear the goats settling. Good night.'], s + 1)); return o.join(' ');
}
export class Diary {
  constructor(s, d) { this.s = s; this.ch = d?.ch | 0; this.did = d?.did || {}; this.pages = d?.pages?.length ? d.pages : [{ n: 1, ch: 0, log: {}, done: [] }]; this.at = this.pages.length - 1; this.t = 0; this.news = true; }
  get page() { return this.pages.at(-1); } get C() { return CHAPTERS[this.ch] || FREE; }
  data() { return { ch: this.ch, did: this.did, pages: this.pages.slice(-30) }; }
  name(x) { return x.replace(/NAME/g, this.s.c.herd()[0]?.name || 'my horse'); }
  log(k, v = 1) { const L = this.page.log; if (typeof v === 'string') (L[k] ??= []).push(v); else L[k] = (L[k] || 0) + v; if (this.page.text) this.page.more = 1; }
  left() { return this.C.list.filter(q => !q.sleep && !this.did[this.ch + q.id]); }
  update(dt) {
    if ((this.t -= dt) > 0 || !this.s.c.playing() || this.s.rest) return; this.t = .25; const s = this.s, w = s.c.weather; if (w.rain > .6) this.page.log.rain = 1; if (w.fog > .6) this.page.log.fog = 1; if (w.tod > .70 && w.tod < .8 && lit(s, 8)) this.page.log.sunset = 1;
    for (const q of this.C.list) { const k = this.ch + q.id; if (q.sleep || this.did[k]) continue; if (q.ok ? q.ok(s) : (c => c[0] >= c[1])(q.count(s))) { this.did[k] = 1; this.page.done.push(q.id); this.news = true; s.c.sound.scratch(); $('bDiary').classList.remove('pop'); void $('bDiary').offsetWidth; $('bDiary').classList.add('pop'); if (!this.left().length) setTimeout(() => s.c.toast(this.ch < 3 ? 'That is the whole list, apart from sleep' : ''), 1500); s.dirty = true; } } $('bDiary').classList.toggle('new', this.news);
  }
  /** a night has passed: turn the page. Anything unfinished is copied over. */
  sleep() { const all = !this.left().length && this.C.list.length; if (all) { this.did[this.ch + 'sleep'] = 1; this.page.done.push('sleep'); this.page.whole = 1; } if (all && this.ch < 3) { this.ch++; for (const k of ['ate', 'cooked']) delete this.s.flags[k]; } this.pages.push({ n: this.page.n + 1, ch: this.ch, log: {}, done: [], carry: !all && this.C.list.length > 0 }); this.at = this.pages.length - 1; this.news = true; return all; }
  card() { const P = this.page; $('fTitle').textContent = `Day ${P.n}`; $('fNote').textContent = P.carry ? 'Still a few things on the list.' : this.ch >= 3 ? 'The island is home.' : this.name(this.C.note); }
  // ---- the book itself ----
  open(at) { if (at !== undefined) this.at = Math.max(0, Math.min(this.pages.length - 1, at)); this.news = false; $('bDiary').classList.remove('new'); clearInterval(this.pen); this.render(); }
  render() {
    const P = this.pages[this.at], C = CHAPTERS[P.ch] || FREE, now = this.at === this.pages.length - 1, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }; $('dDay').textContent = `Day ${P.n}`; $('dOpen').textContent = this.name(P.carry ? 'Did not get to everything yesterday. Nobody is counting. Still to do:' : C.open); $('dDoodle').innerHTML = DOODLE[C.doodle];
    const items = C.list.filter(q => { const at = this.pages.findIndex(p => p.ch === P.ch && p.done.includes(q.id)); return at < 0 || at >= this.at; }); $('dList').replaceChildren(...items.map(q => { const done = P.done.includes(q.id), l = el('li', done ? 'did' : ''), c = !done && now && q.count?.(this.s); l.append(el('span', '', this.name(q.text) + (c ? ` (${c[0]} of ${c[1]})` : ''))); if (q.side && !done) l.append(el('small', '', q.side)); return l; }));
    const T = $('dText'), W = $('dWrite'); T.textContent = P.text || (now ? '' : 'Too tired to write.'); T.classList.toggle('dimmed', !P.text); W.hidden = !now || !!(P.text && !P.more); W.textContent = P.text ? 'Add the rest of the day' : 'Write about today'; $('dPrev').disabled = this.at === 0; $('dNext').disabled = now; $('dNum').textContent = this.at + 1;
  }
  write() { const P = this.page, full = recap(P.log, this.s.c.herd()[0].name, P.n), T = $('dText'); P.text = full; P.more = 0; $('dWrite').hidden = true; T.classList.remove('dimmed'); T.textContent = ''; let i = 0; clearInterval(this.pen); this.pen = setInterval(() => { i += 2; T.textContent = full.slice(0, i); if (i % 14 === 0) { this.s.c.sound.scratch(.5); T.scrollIntoView({ block: 'end' }); } if (i >= full.length) clearInterval(this.pen); }, 34); this.s.warm = Math.min(1, this.s.warm + .1); this.s.save(); }
}
