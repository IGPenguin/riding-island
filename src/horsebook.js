// A few pages about every horse: what the two of them could work on and how that goes, and what has happened so far, day by day.
import { skill, STEP } from './school.js';
import { lessons } from './ground.js';
import { FEAR, nature, he, him, his } from './nature.js';
const { min } = Math, MAX = 40, cap = t => t.replace(/^./, c => c.toUpperCase());
const NAMES = { pace: 'Speed', pull: 'Pulling', wind: 'Breath', jump: 'Jumping', bend: 'Turning', water: 'Water', nerve: 'Nerve', feet: 'Feet', fear: 'The thing HE fears', tied: 'Standing tied', hoof: 'Giving a hoof', saddle: 'The saddle', foal: 'Foal school', salt: 'A treat: salt' };
NAMES.cart = 'The cart';
export class HorseBook {
  constructor(s) { this.s = s; this.c = s.c; this.open = ''; }
  fill(t, H) { return t.replace(/NAME/g, H.name).replace(/\bHIM\b/g, him(H)).replace(/\bHIS\b/g, his(H)).replace(/\bHE\b/g, he(H)); }
  // ---- the history ----
  /** one line, today. The same line does not come twice on one day */
  write(H, t, quiet) {
    if (!H?.tame || !t) return; const L = H.di ??= [], d = this.s.diary?.page?.n || 1; t = this.fill(t, H); if (L.some(q => q[0] === d && q[1] === t)) return; L.push([d, t]); if (L.length > MAX) L.splice(1, L.length - MAX); /* how they met stays */ this.s.dirty = true; if (quiet) return; H.news = 1;
    const s = this.s; if (!s.flags.hbook && d > 1) { s.flag('hbook'); this.tell = { H, t: 5 }; }
  }
  update(dt) { const q = this.tell, s = this.s; if (!q || s.panel || s.open || s.rest || s.busy > 0 || this.c.combo()) return; if ((q.t -= dt) > 0) return; this.tell = null; this.c.toast(`I’ve started a few pages about ${q.H.name}. Behind the horse button.`, 4200); }
  /** the last few lines, for the page about the whole herd; the rest behind a button */
  recent(H, el, redraw) {
    const L = [...(H.di || [])].reverse(), all = this.all === H.id, ul = document.createElement('ul'); if (!L.length) return; ul.className = 'hrec'; let was = -1; for (const [d, t] of all ? L : L.slice(0, 3)) { const li = document.createElement('div'), b = document.createElement('b'); b.textContent = d === was ? '' : d ? `Day ${d}` : 'Before'; was = d; li.append(b, t); ul.append(li); } el.append(ul); if (L.length < 4) return; const q = document.createElement('button'); q.className = 'hall'; q.textContent = all ? 'Only the last few' : `Everything about ${H.name}`; q.onclick = () => { this.all = all ? 0 : H.id; this.c.sound.tick(); redraw(); }; el.append(q);
  }
  /** once in the whole game, when it fits */
  once(k, t, H, ms = 4600, wait = 0) { const s = this.s; if (s.flags[k]) return; s.flag(k); setTimeout(() => { if (!s.panel && !s.rest) this.c.toast(this.fill(t, H), ms); }, wait); }
  // ---- what there is to work on ----
  /** [key, dots of 4, how it is, how it goes] */
  rows(H) {
    const s = this.s, c = this.c, g = lessons(H), f = nature(H).fear, F = FEAR[f][0], L = [], has = id => s.builds.some(b => b.id === id), dots = x => { let n = 0; while (n < 4 && x >= STEP[n]) n++; return n; };
    if (H.age < 3) return [['foal', min(4, Math.round((H.ls?.f || 0) * 4 / 3)), ['Has not met a teacher yet.', 'Knows my hat, my sleeve and my ear.', 'Walks on a loose rope.', 'Goes round by my voice alone.'][H.ls?.f || 0], 'Three lessons in the round pen, one a day. First I only sit there.']];
    if (g.s === 1) L.push(['saddle', 2, 'Has one on, and does not believe it.', 'I lead HIM about with it for a bit before I get up. Or I get up now, and hold on.']);
    if (s.trust) L.push(s.trust.row(H)); L.push(['fear', H.kn?.fear ? g.f >= 1 ? 4 : min(3, Math.floor(g.f * 4 + .02)) : 0, H.kn?.fear ? g.f >= 1 ? `${cap(F)}. That’s over.` : `${cap(F)}.` : 'There must be something. There always is.', H.kn?.fear ? 'On the rope, towards it, until HE stops. Then I stand still, or stroke HIM, until HE sighs. Then away again. A little closer every time. Never pull.' : 'I’ll know when HE jumps. Then we go and look at it together, on the rope.']);
    L.push(['tied', g.t >= 1 ? 4 : min(3, Math.floor(g.t * 4)), g.t >= 1 ? 'Stands like furniture.' : g.t > .3 ? 'Stands, and sighs about it.' : 'Fidgets, and unties things.', 'On the rope to a palm, a post or a hitching rail, and tie HIM up. It works best when I walk off for a while.']);
    if (s.body) L.push(['hoof', g.h >= 1 ? 4 : min(3, Math.floor(g.h * 4)), g.h >= 1 ? 'Holds up all four, one after the other.' : g.h > .25 ? 'Lends me one for a moment.' : 'Needs all four HIMSELF.'.replace('HIMSELF', him(H) + 'self'), 'From HIS page: Care, then Hooves. HE will take it back a few times. I just ask again.']);
    const HOW = {
      feet: `Standing still, ${c.K('hold Space and press a direction', 'hold A and lean the stick', 'hold Jump and lean the stick')}: back, sideways, or forward with high knees. ${has('poles') ? 'The ground poles help too, first at a walk.' : 'Ground poles would help too: bag, Make.'}`,
      bend: `Tight turns at a trot. ${has('barrel') ? 'Round the barrels, close but not too close.' : 'Barrels are made for it: bag, Make. Three of them, far apart.'}`,
      wind: 'Long gallops, with a walk in between so that HE can blow.', jump: 'Logs, fences, anything that lies about. Every clean one counts, and a new one counts more.', water: 'Wading first. Then swimming, a bit further each time.', nerve: 'Grows by itself whenever something frightening turns out to be nothing.',
    };
    for (const k of ['feet', 'bend', 'jump', 'wind', 'water', 'nerve']) L.push([k, dots(skill(H, k)), s.school.knows(H, k) || ['Has not thought about them yet.', 'Turns like a cart.', 'Steps over things, if HE has to.', 'Blows like a kettle.', 'Drinks it.', 'Jumps first, looks later.'][['feet', 'bend', 'jump', 'wind', 'water', 'nerve'].indexOf(k)], HOW[k]]);
    if (s.cart) L.push(...s.cart.rows(H, dots));
    L.push(...s.haul.rows(H, dots)); { const [a, b] = s.salt.row(H); L.push(['salt', -1, a, b]); } return L;
  }
  /** the page itself. E makes elements, as in care.js */
  tab(H, E, redraw) {
    H.news = 0; const out = [], rows = this.rows(H), box = E('div', 'bk'); out.push(E('p', 'say', this.fill('What NAME and I are working on', H)));
    for (const [k, n, how, tip] of rows) { const on = this.open === H.id + k, b = E('button', on ? 'on' : ''), x = E('span', 'tx'), d = E('span', 'dt'); x.append(E('b', '', this.fill(NAMES[k], H)), E('small', '', this.fill(how, H))); if (n >= 0) for (let i = 0; i < 4; i++) d.append(E('i', i < n ? 'f' : '')); b.append(x, d); if (on) b.append(E('span', 'how', this.fill(tip, H))); b.setAttribute('aria-expanded', on); b.onclick = () => { this.open = on ? '' : H.id + k; this.c.sound.tick(); redraw(); }; box.append(b); }
    out.push(box); if (!this.s.flags.bktap) out.push(E('p', 'hint', 'Tap a line to see how it goes.')); if (this.open) this.s.flag('bktap');
    out.push(E('p', 'say keep', this.fill('So far', H))); const L = H.di || [], ul = E('ul', 'hist'); if (!L.length) out.push(E('p', 'hint', this.fill('Nothing written down yet. NAME and I only just started.', H))); else { let was = -1; for (const [d, t] of [...L].reverse()) { const li = E('li'); li.append(E('b', '', d === was ? '' : d ? `Day ${d}` : 'Before'), E('span', '', t)); was = d; ul.append(li); } out.push(ul); }
    return out;
  }
  static css = `#care .bk{display:flex;flex-direction:column;gap:6px}#care .bk button{display:grid;grid-template-columns:1fr auto;gap:0 10px;align-items:center;min-height:44px;padding:6px 11px 7px;border-radius:12px;background:var(--surf,rgba(255,253,246,.85));box-shadow:0 0 0 1px var(--line);text-align:left;touch-action:pan-y}#care .bk button.on{background:var(--want,#fff6e2);box-shadow:0 0 0 1.5px var(--line)}#care .bk .tx b{display:block;font:600 15.500px/1.2 var(--serif);color:var(--ink)}#care .bk .tx small{display:block;font-size:13px;line-height:1.3;color:var(--ink2)}#care .bk .dt{display:flex;gap:4px}#care .bk .dt i{width:9px;height:9px;border-radius:50%;box-shadow:inset 0 0 0 1.5px var(--ink2)}#care .bk .dt i.f{background:#c98a2a;box-shadow:none}#care .bk .how{grid-column:1/-1;margin-top:6px;padding-top:6px;border-top:1px solid var(--line);font-size:14px;line-height:1.38;color:var(--ink)}#care .hist li{grid-template-columns:58px 1fr}#dBook .hrec{list-style:none;margin:6px 0 4px;padding:0}#dBook .hrec div{display:grid;grid-template-columns:56px 1fr;gap:0 8px;padding:3px 0;font-size:14px;line-height:1.35}#dBook .hrec b{font:600 13.5px/1.4 var(--serif);opacity:.75}#dBook .hall{width:auto;min-height:44px;padding:0 16px;margin:2px 0 8px;border-radius:22px;background:var(--soft,rgba(47,60,92,.10))}#care .tabbar button.news::after{content:"";display:inline-block;width:7px;height:7px;margin-left:4px;border-radius:50%;background:var(--coral);vertical-align:3px}`;
}
