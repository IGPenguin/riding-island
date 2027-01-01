// What she has just found, for a moment: picture, name and what it does. Under the meters, where the small slips are, so nothing else is covered.
// s.lootcard.take(() => { s.add(...) }, { title }) shows what comes in meanwhile; s.lootcard.show([{ id, n }], { title, gold }) shows a list.
import { EQUIP_INFO, WEAR } from './wardrobe.js';
import { FINERY, PLACES } from './finery.js';
import { BARDING } from './barding.js';
import { SADDLE_ID } from './saddles.js';
import { TOGS } from './togs.js';
import { JEWELS } from './jewels.js';
import { safely } from './safe.js';
const $ = id => document.getElementById(id), { min, max } = Math, E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const FINE = Object.fromEntries(FINERY.map(f => [f.id, f])), ARMOUR = Object.fromEntries(Object.values(BARDING).map(b => [b.id, b])), pic = (d, c) => { const e = E('span', 'pic'); e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"${c ? ` style="--c:${c}"` : ''}>${d || ''}</svg>`; return e; };
/** seconds two finds may lie apart and still share a card */
const TOGETHER = 4, CSS = `#lootBox{display:contents}#loot{display:block;position:relative;width:min(304px,calc(100vw - var(--el) - var(--er) - var(--s) - 10px));padding:7px 11px 8px 8px;border-radius:18px;background:var(--card);box-shadow:var(--lift);color:var(--ink);text-align:left;touch-action:manipulation;animation:in .32s cubic-bezier(.2,1.3,.4,1);transition:opacity .28s,transform .28s}#loot.in{margin-left:46px;width:min(262px,40vw)}#loot.in .lk{grid-template-columns:28px 1fr;padding:2px 0}#loot.in .lk .pic{width:28px;height:28px;padding:3px}#loot.in .lk b{font-size:14.5px!important}#loot.off{opacity:0;transform:translateY(-8px);pointer-events:none}#loot span{display:block;min-width:0}
#loot .t{padding:0 2px 2px 4px;font:600 12.5px/1.25 var(--serif);color:var(--ink2)}#loot .lk{display:grid;grid-template-columns:34px 1fr;gap:0 9px;align-items:center;padding:3px 0}#loot .lk .pic{width:34px;height:34px;padding:4px;border-radius:50%;background:var(--soft)}#loot .lk.new .pic{background:var(--sel);box-shadow:0 0 0 1.5px var(--sel-ring)}#loot svg{display:block;width:100%;height:100%;color:var(--icon)}#loot .lk svg>*{fill:var(--c,none)}#loot .lk b{display:block;font:600 15px/1.16 var(--serif)}#loot .lk.new:first-of-type b{font-size:16px}
#loot .say{font:400 12.5px/1.22 var(--serif);color:var(--ink2);text-wrap:pretty}#loot .fx{display:flex;flex-wrap:wrap;gap:0 8px;font:600 11.5px/1.3 "Avenir Next",Avenir,system-ui,sans-serif}#loot .fx i{font-style:normal;color:var(--good);white-space:nowrap}#loot .fx i.no{color:var(--bad)}#loot .sup{display:flex;flex-wrap:wrap;gap:1px 9px;padding:2px 2px 0 4px;font:600 12.5px/1.25 var(--serif)}#loot .lk+.sup{margin-top:3px;padding-top:5px;border-top:1px solid var(--line)}#loot .sup>span{display:flex;align-items:center;gap:4px;white-space:nowrap}#loot .sup .pic{flex:none;width:19px;height:19px}
body:is(.parleying,.remedies) #loot{visibility:hidden}`;
export class LootCard {
  constructor(s) { this.s = s; this.c = s.c; this.L = []; this.bag = null; const st = E('style'); st.textContent = CSS; document.head.append(st); const B = this.box = E('div'); B.id = 'lootBox'; B.setAttribute('aria-live', 'polite'); $('gains').before(B); }
  /** everything that comes into the bag while f runs goes onto one card, and not onto the slips. wait: ms until the lid is up */
  take(f, o = {}) { const was = this.bag, L = this.bag = was || []; try { return f(); } finally { this.bag = was; const go = () => safely('lootcard', () => this.show(L, o)); if (!was && this.c.playing()) o.wait ? setTimeout(go, o.wait) : go(); } }
  /** asked by gain(): true if a card takes care of it. it: an id, or { id or name, icon, say, tags, n } */
  note(it, n = 1) { if (!this.bag) return false; const q = typeof it === 'string' ? { id: it, n } : it, old = q.id && this.bag.find(e => e.id === q.id); n = q.n ?? n; if (old) Object.assign(old, q, { n: old.n + n }); else this.bag.push({ ...q, n }); return true; }
  /** rank: 0 rare, 1 gear, 2 something with a story, 3 supplies */
  look(q) {
    const { id } = q, s = this.s, I = s.ICONS?.[id], o = { ...q, name: q.name || I?.[0] || id, icon: q.icon || I?.[1], r: q.say ? 2 : 3 }, n = s.items[id], put = (r, name, fx, col) => Object.assign(o, { r, name, fx, col, fresh: q.fresh ?? !(n > q.n) });
    if (q.name && !id) return Object.assign(o, { fresh: q.fresh ?? o.r < 3 });
    if (EQUIP_INFO[id]) { const e = EQUIP_INFO[id]; put(1, e[1], () => this.tags(e[4])); } else if (WEAR[id]) { const w = WEAR[id]; put(JEWELS.includes(id) ? 0 : 1, w[1], Object.keys(w[5]).length ? () => s.ward.fx(id) : null, w[3]); o.say = w[4]; }
    else if (FINE[id]) { const f = FINE[id]; put(0, f.name, () => s.horseMenu.fx([PLACES[f.at][1]])); } else if (ARMOUR[id]) put(0, ARMOUR[id].name, () => s.horseMenu.fx(ARMOUR[id].tags));
    else if (SADDLE_ID[id]) { const f = SADDLE_ID[id]; put(0, f.name, () => s.ward.fx(0, f.fx)); } else if (TOGS[id]) { put(1, TOGS[id].name); o.say = TOGS[id].say; } else if (q.tags) put(1, o.name, () => this.tags(q.tags)); return o;
  }
  tags(L) { const d = E('span', 'fx'); for (const t of L) d.append(E('i', t.startsWith('▼') ? 'no' : '', t)); return d; }
  big(q) { const e = E('span', 'lk' + (q.fresh ? ' new' : '')), t = E('span'); t.append(E('b', '', q.n > 1 ? `${q.n} ${q.name}` : q.name)); if (q.fx) t.append(q.fx()); else if (q.say) t.append(E('span', 'say', q.say)); e.append(pic(q.icon, q.col), t); return e; }
  /** few: only how many, the name for those who listen */
  small(q, few) { const e = E('span'), n = q.r < 3 && !(q.n > 1) ? q.name : `${q.n} ${q.name}`; e.append(pic(q.icon)); if (few && q.r > 2) { e.append(String(q.n)); e.title = n; e.setAttribute('aria-label', n); } else e.append(n); return e; }
  /** L: [{ id, n }], gold: coins on top */
  show(L, { title, gold } = {}) {
    if (gold) L = [...L, { id: 'gold', n: gold }]; if (!L.length) return; const now = performance.now() / 1000, up = this.el && !this.el.classList.contains('off'); this.L = up ? this.L.filter(q => now - q.at < TOGETHER) : [];
    for (const q of L.map(q => this.look({ n: 1, ...q }))) { const old = this.L.find(e => q.id ? e.id === q.id : e.name === q.name); if (old) Object.assign(old, { n: old.n + q.n, at: now }); else this.L.push({ ...q, at: now }); }
    this.title = title || ''; this.L.sort((a, b) => (a.r > 2) - (b.r > 2) || (a.at < now) - (b.at < now) || !a.fresh - !b.fresh || a.r - b.r); this.draw(up); clearTimeout(this.T); this.T = setTimeout(() => this.hide(), this.ms);
  }
  /** as many big rows as there is room for, the others stand among the supplies */
  draw(still) {
    const one = this.L.length < 2, B = this.L.filter(q => one || q.r < 3), S = this.L.filter(q => !one && q.r > 2), e = E('button'); e.id = 'loot'; e.type = 'button'; e.tabIndex = -1; e.style.animation = 'none'; /* measured at its full size */ e.onclick = () => { e.blur(); this.hide(); }; this.box.replaceChildren(e); this.el = e;
    let n = min(B.length, 4); for (let k = 0; ; k++) { /* first without the names of supplies, then beside the small buttons, then with fewer rows */
      const wide = innerWidth > innerHeight, few = S.length > 1 && k % 3 > 0; e.classList.toggle('in', wide && k % 3 === 2);
      e.replaceChildren(); if (this.title) e.append(E('span', 't', this.title)); for (const q of B.slice(0, n)) e.append(this.big(q)); const R = [...B.slice(n), ...S]; if (R.length) { const r = E('span', 'sup'); for (const q of R) r.append(this.small(q, few)); e.append(r); }
      if (this.fits(wide) || n < 2 && k % 3 === 2) break; if (k % 3 === 2) n--;
    } this.ms = min(5200, 2600 + 550 * n + 130 * (B.length - n + S.length)); if (!still) e.style.animation = '';
  }
  /** it ends above the small buttons on the left, or, set in, beside the upper one; on a phone held upright not far below her hat */
  fits(wide) { const b = this.el.getBoundingClientRect(), q = $(this.el.classList.contains('in') ? 'bBag' : 'bEye').getBoundingClientRect(); return !b.height || b.bottom < (wide ? (q.height ? q.top : innerHeight - 60) - 5 : innerHeight * .46); }
  hide() { clearTimeout(this.T); const e = this.el; if (!e) return; this.el = null; e.classList.add('off'); setTimeout(() => e.remove(), 300); }
}
