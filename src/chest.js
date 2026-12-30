// A chest: what she does not want to carry about stays at home. Out of reach of hungry dogs, clever horses and whoever goes through her pockets when she lies on the beach.
// Two shelves on one page, the chest and the bag: a tap sends a thing across. stow() and fetch() are for whoever else wants to unload here.
import * as THREE from 'three';
import { WEAR, EQUIP_INFO } from './wardrobe.js';
import { chest, CH } from './yardwood.js';
import { height } from './island.js';
import { ITEMS, TOOLS } from './survival.js';
import { TOG_ITEMS } from './togs.js';
const { min, hypot, abs, floor } = Math, $ = id => document.getElementById(id), damp = THREE.MathUtils.damp;
/** the story needs these on her, wherever she goes */
const NEVER = new Set(['hands', 'bell', 'pic', 'needle', 'glowbrush', 'oldsaddle', 'band']), LOOSE = ['stone', 'stick', 'coconut'];
/** one of each stays with her: without it she could not go on somewhere out there */
const LAST = [['lasso'], ['axe'], ['shovel'], ['bucket'], ['pick'], ['torch'], ['pickaxe', 'mattock']];
const TACK = new Set(['brush', 'bridle', 'saddle', 'collar', 'bellcollar', 'pick', 'rug', 'saddlebag', 'ridingwhip', ...Object.keys(TOG_ITEMS)]), GROUPS = ['Clothes', 'Weapons and tools', 'For the horses'];
/** 0 clothes, 1 weapons and tools, 2 what horses wear, -1 no equipment at all */
export const gear = k => LOOSE.includes(k) ? -1 : TACK.has(k) || /^(hf_|hbard_)/.test(k) ? 2 : WEAR[k] ? 0 : EQUIP_INFO[k] || TOOLS.includes(k) || k === 'torch' || k === 'buckler' || k === 'kiteshield' ? 1 : -1;
/** left in the bag when everything else is put away */
const POCKET = /^(po_|bandage|mushsalve|salve|poultice|herbaltea|arrows|varrows|bolts|venom)/;
const LOGS = ['wood', 'boards', 'stick', 'fronds'], STONES = ['stone', 'coal', 'salt', 'gold'], AMOUNT = [['All', 1e9], ['10', 10], ['1', 1]];
/** so near, a chest is as good as her bag for whatever she makes, builds or cooks */
export const REACH = 28;
const whole = n => Number.isFinite(+n) && +n > 0 ? floor(+n) : 0;
export const storable = k => !!ITEMS[k] && !NEVER.has(k);
export class Chest {
  constructor(y) { this.y = y; this.s = y.s; this.c = y.c; this.all = []; this.b = null; this.amount = 0; this.more = []; }
  build(b, G, g, pale) {
    const q = chest(); G.add(q.G); b.lid = q.lid; b.show = q.show; b.k = 0; b.goods = {}; b.meals = []; b.holds = k => this.holds(b, k); b.stow = goods => this.stow(b, goods); b.fetch = (k, n) => this.fetch(b, k, n); { const t = CH.W / 2; q.G.rotation.z = Math.atan2(g(t, 0) - g(-t, 0), CH.W); q.G.rotation.x = -Math.atan2(g(0, CH.D / 2) - g(0, -CH.D / 2), CH.D); } /* it lies the way the ground lies */
    if (pale) return; for (const x of [-.32, 0, .32]) this.y.solid(b, x, 0, .24); this.all.push(b);
  }
  up() { return 'Six boards and a lid. When I build or cook near it, I just reach in.'; }
  // ---- for everybody: horses, carts, whoever brings something ----
  /** the nearest chest within r metres, or null */
  near(x, z, r = 3) { let b = null; for (const q of this.all) { const d = hypot(q.x - x, q.z - z); if (d < r) { r = d; b = q; } } return b; }
  /** how many of a thing lie in it */
  holds(b, k) { return b.goods[k] || 0; }
  /** puts { wood: 3, … } into it. What does not belong in a chest comes back, as { … } */
  stow(b, goods) { const back = {}; for (const [k, v] of Object.entries(goods || {})) { const n = whole(v); if (!n) continue; if (storable(k)) b.goods[k] = (b.goods[k] || 0) + n; else back[k] = n; } this.changed(); return back; }
  /** takes up to n of a thing out of it and says how many that were */
  fetch(b, k, n = 1) { const m = min(whole(n), b.goods[k] || 0); if (!m) return 0; b.goods[k] -= m; if (!b.goods[k]) delete b.goods[k]; this.changed(); return m; }
  // ---- as good as in her bag ----
  close(b) { const m = this.c.me(); return abs(b.x - m.x) < REACH && hypot(b.x - m.x, b.z - m.z) < REACH; }
  /** what others have put into `more`: a store, or a function that knows which stand there right now */
  get others() { return this.more.flatMap(q => typeof q === 'function' ? q() : q); }
  /** every store she can reach: her chests, and what others have put into `more`. A store has holds(k), stow({ k: n }) and fetch(k, n); with x and z it only counts near her */
  *stores() { for (const b of this.all) if (this.close(b)) yield b; for (const q of this.others) if (!Number.isFinite(q.x) || !Number.isFinite(q.z) || this.close(q)) yield q; }
  stock(k) { let n = 0; for (const q of this.stores()) n += q.holds(k) || 0; return n; }
  /** makes sure the bag holds n of a thing, if there is enough: only what is missing changes places */
  bring(k, n) {
    const I = this.s.items; let m = n - (I[k] || 0); if (m <= 0) return true; if (this.stock(k) < m) return false;
    for (const q of this.stores()) { if (m <= 0) break; const had = q.holds(k) || 0; if (!had) continue; q.fetch(k, min(m, had)); const g = had - (q.holds(k) || 0); I[k] = (I[k] || 0) + g; m -= g; } this.s.dirty = true; return m <= 0;
  }
  /** what the Make page looks at to know that something has changed */
  sig() { let t = ''; for (const q of this.stores()) t += JSON.stringify(q.goods ?? [...LOGS, ...STONES, 'grass', 'hide'].map(k => q.holds(k))); return t; }
  changed() { this.s.dirty = true; this.news = 1; }
  // ---- between chest and bag ----
  /** why this one cannot go in just now, or nothing */
  stuck(k) {
    const s = this.s, w = s.ward, n = whole(s.items[k]), g = gear(k); if (g < 0) return ''; const on = q => q && Object.values(q).includes(k);
    if (g === 0 && n < 2 && (on(w.w) || on(w.dry) || w.pair?.includes(k) || w.all && on(w.was))) return 'I’m wearing that.'; if (n < 2 && s.tool === k) return 'That’s in my hand.'; /* the belt fills itself, so what only hangs there may go */
    const L = LAST.find(l => l.includes(k)); return L && L.reduce((a, q) => a + whole(s.items[q]), 0) < 2 ? 'My only one. It stays with me.' : '';
  }
  give(b, k, n) { const s = this.s, m = gear(k) >= 0 ? min(1, whole(n), whole(s.items[k])) : min(whole(n), whole(s.items[k])); if (!m || !storable(k) || this.stuck(k)) return 0; s.items[k] -= m; if (!s.items[k] && gear(k) === 1) for (const w of [s.ward.w, ...this.c.herd().map(H => H.bagWep || {})]) for (const q of ['weapon', 'ranged']) if (w[q] === k) w[q] = null; b.goods[k] = (b.goods[k] || 0) + m; if (!s.items[k] && s.tool === k) s.tool = null; this.changed(); return m; }
  take(b, k, n) { const m = this.fetch(b, k, n); if (m) this.s.items[k] = (this.s.items[k] || 0) + m; return m; }
  /** everything out of it, into the bag, as far as she can carry it. tab: only the goods, or only the equipment. all: no matter how heavy */
  empty(b, tab, all) { const s = this.s; let n = 0; for (const k of Object.keys(b.goods)) { if (tab !== undefined && gear(k) >= 0 !== !!tab) continue; const m = all ? b.goods[k] : min(b.goods[k], s.carry.room(k)); s.items[k] = (s.items[k] || 0) + m; n += m; if (!(b.goods[k] -= m)) delete b.goods[k]; } if (!tab) { n += b.meals.length; s.meals.push(...b.meals.splice(0)); } this.changed(); return n; }
  gone(b) { const n = this.empty(b), left = b.goods; b.goods = {}; if (Object.keys(left).length) this.s.carry.leave(left, b); else if (n) this.c.toast('Everything that was in it is in my bag now.', 3000); }
  /** whatever became of a chest, what was in it is not lost */
  sweep() { for (let i = this.all.length - 1; i >= 0; i--) { const b = this.all[i]; if (this.s.builds.includes(b)) continue; this.all.splice(i, 1); if (this.b === b) this.shut(); this.empty(b, undefined, 1); } }
  spill(v) { const [g, m] = this.read(v); for (const k in g) this.s.items[k] = (this.s.items[k] || 0) + g[k]; this.s.meals.push(...m); }
  read(v) { const g = {}; for (const [k, n] of Object.entries(v?.g && typeof v.g === 'object' ? v.g : {})) if (whole(n)) g[k] = whole(n); /* names this version does not know stay in there too */ return [g, (Array.isArray(v?.m) ? v.m : []).filter(d => d?.name)]; }
  data(b) { return { g: b.goods, ...(b.meals.length ? { m: b.meals } : {}) }; }
  load(b, v) { [b.goods, b.meals] = this.read(v); }
  // ---- beside it ----
  actions(b, near) { near(b.x, b.z, 1.9, 'Open the chest', () => this.open(b)); }
  idea(m) { const I = this.s.items; return !this.all.length && (I.wood || 0) + (I.boards || 0) + (I.stone || 0) + (I.fronds || 0) > 45 && this.y.home(m) ? ['chest', 'I rattle when I walk. Half of this could stay at home, in a chest.'] : null; }
  update(dt) {
    if ((this.tk = (this.tk || 0) - dt) < 0) { this.tk = .5; this.sweep(); } if (this.b && (hypot(this.b.x - this.c.me().x, this.b.z - this.c.me().z) > 3.5 || this.c.mode() !== 'walk')) this.shut();
    if (this.b && this.s.panel !== 'chest') { this.b = null; this.E.hidden = true; } if (this.news && this.b) { this.news = 0; this.draw(); }
    for (const b of this.all) { const w = this.b === b ? 1 : 0; if (b.k === w) continue; b.k = damp(b.k, w, 9, dt); if (abs(b.k - w) < .004) b.k = w; b.lid.rotation.x = -1.85 * b.k; b.show.inside.visible = b.k > 0; /* shut, nobody has to draw it */ }
  }
  look(b) { const any = l => l.some(k => b.goods[k] > 0), n = Object.keys(b.goods).filter(k => !LOGS.includes(k) && !STONES.includes(k)).length + b.meals.length; b.show.logs.visible = any(LOGS); b.show.stones.visible = any(STONES); b.show.sack.visible = n > 0; }
  // ---- the page ----
  open(b) {
    const s = this.s, R = this.c.rider; if (s.panel || s.open) return; this.page(); this.b = b; s.panel = 'chest'; this.c.input.frozen = true; document.body.classList.add('side-open'); this.E.hidden = false; R.yaw = Math.atan2(b.x - R.pos.x, b.z - R.pos.z); this.c.sound.creak(); s.hands.take(b.x, height(b.x, b.z) + .5, b.z, () => { }, 'open'); this.amount = 0; this.tab = 0; this.draw(); $('chX').focus({ preventScroll: true });
    if (!s.flags.chest) { s.flag('chest'); setTimeout(() => s.panel === 'chest' && this.tell('A tap, and it’s on the other side.'), 500); }
  }
  /** sideways the page covers the place where she usually thinks */
  tell(t) { if (innerWidth <= 620) return this.c.toast(t, 2600); const e = this.E.querySelector('small'); e.textContent = t; clearTimeout(this.tt); this.tt = setTimeout(() => { e.textContent = ''; }, 3600); }
  shut() { if (!this.b) return; const s = this.s; this.b = null; this.E.hidden = true; document.body.classList.remove('side-open'); if (s.panel === 'chest') s.panel = null; this.c.input.frozen = false; this.c.sound.thud(); s.dirty = true; s.save(); }
  page() {
    if (this.E) return; const st = document.createElement('style'), E = this.E = document.createElement('div');
    st.textContent = `#chest{width:min(660px,calc(100vw - 20px - var(--l) - var(--r)));max-height:560px;margin-block:auto}#chest header{gap:10px;padding-bottom:7px}#chest .tb{display:flex;gap:2px}#chest .tb button{min-height:42px;padding:0 9px;font:600 18px/1 var(--serif);color:var(--ink2);border-bottom:3px solid transparent}#chest .tb .on{color:var(--ink);border-color:var(--coral)}#chest header small{flex:1;min-width:0;font:500 15px/1.2 var(--serif);color:var(--ink2)}#chest .seg{flex:0 1 176px}#chest .seg.no{visibility:hidden}#chest h4{grid-column:1/-1;margin:3px 2px -1px;font:600 13.5px/1.2 var(--serif);color:var(--ink2)}#chest .it.on{opacity:.45}#chest .seg button{min-height:40px}#chest .x{margin-inline-start:0}#chest .two_{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--line)}#chest section{display:flex;flex-direction:column;min-height:0;min-width:0}#chest section+section{border-inline-start:1px solid var(--line);background:rgba(94,64,32,.06)}#chest section>div:first-child{display:flex;align-items:center;gap:8px;padding:6px 8px 0 13px;min-height:46px}#chest h3{flex:1;min-width:0;margin:0;font:600 15.5px/1.1 var(--serif);color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#chest h3 i{font:inherit;font-weight:500;font-size:14px;padding-inline-start:6px}#chest .mv{min-height:38px;min-width:0;padding:0 13px;border-radius:19px;font:600 14.5px/1 var(--serif);white-space:nowrap;background:rgba(94,64,32,.12);color:var(--ink)}#chest .mv:disabled{visibility:hidden}#chest .shelf{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:7px 11px 12px}#chest .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:6px}#chest .it{aspect-ratio:1;justify-content:center;gap:3px;padding-bottom:3px}#chest .it svg{width:27px;height:27px}#chest .it small{font-size:11px;line-height:1.05;max-width:100%;padding:0 2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#chest .it b{bottom:auto;top:4px}#chest .it.in{animation:chin .22s ease-out}@keyframes chin{from{transform:scale(.8)}60%{transform:scale(1.07)}}#chest p{margin:10px 4px;font:500 14.5px/1.35 var(--serif);color:var(--ink2)}
:root[data-theme=dark] #chest .mv{background:var(--soft)}@media(max-width:620px){#chest{width:auto;height:min(68vh,560px);margin-block:0}#chest .two_{grid-template-columns:none;grid-template-rows:1fr 1fr}#chest section+section{border-inline-start:0;border-top:1px solid var(--line)}}@media(prefers-reduced-motion:reduce){#chest .it.in{animation:none}}`; document.head.append(st);
    E.id = 'chest'; E.className = 'side'; E.hidden = true; E.setAttribute('role', 'dialog'); E.setAttribute('aria-label', 'Chest'); E.innerHTML = `<header><div class="tb" role="tablist"><button role="tab">Goods</button><button role="tab">Gear</button></div><small aria-live="polite"></small><div class="seg" role="group" aria-label="How many at a tap"></div><button id="chX" class="x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button></header><div class="two_"><section><div><h3>In here</h3><button class="mv">Take all</button></div><div class="shelf"><div class="gr"></div><p></p></div></section><section><div><h3>In my bag <i></i></h3><button class="mv">Put away</button></div><div class="shelf"><div class="gr"></div><p></p></div></section></div>`; $('bag').after(E);
    this.seg = E.querySelector('.seg'); this.tabs = [...E.querySelectorAll('.tb button')]; this.tabs.forEach((q, i) => { q.onclick = () => { this.tab = i; this.c.sound.tick(); for (const S of this.sides) S.G.parentElement.scrollTop = 0; this.draw(); }; }); this.sides = [...E.querySelectorAll('section')].map(e => ({ G: e.querySelector('.gr'), P: e.querySelector('p'), B: e.querySelector('.mv') })); $('chX').onclick = () => this.shut(); this.sides[0].B.onclick = () => { if (this.b && this.empty(this.b, this.tab)) this.c.sound.rustle(); if (!this.tab && this.b && Object.keys(this.b.goods).some(k => this.s.carry.is(k))) this.tell('That’s all I can carry.'); }; this.sides[1].B.onclick = () => this.away();
    AMOUNT.forEach(([t], i) => { const q = document.createElement('button'); q.textContent = t; q.onclick = () => { this.amount = i; this.c.sound.tick(); this.draw(); }; this.seg.append(q); }); E.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); this.move(...d); } }); $('view').addEventListener('pointerdown', () => this.shut());
  }
  /** wood, stones, food: whatever is not worn, held or needed on the way */
  away() { const s = this.s, b = this.b; if (!b) return; let n = 0; for (const k of Object.keys(s.items)) if (!POCKET.test(k) && gear(k) < 0) n += this.give(b, k, s.items[k] - (k === 'stone' && s.flags.flint ? 2 : 0)); /* two stones are her lighter */ if (s.meals.length) { n += s.meals.length; b.meals.push(...s.meals.splice(0)); this.changed(); } if (n) this.c.sound.thud(); }
  send(side, k) {
    if (!side && this.s.carry.room(k) < 1) return this.tell('My arms are full.');
    { const no = side && typeof k === 'string' && this.stuck(k); if (no) { this.c.sound.tick(); return this.tell(no); } }
    const s = this.s, b = this.b, n = AMOUNT[this.amount][1]; if (!b) return; if (typeof k === 'number') { const [A, B] = side ? [s.meals, b.meals] : [b.meals, s.meals]; if (A[k]) { B.push(A.splice(k, 1)[0]); this.into = [1 - side, B.length - 1]; this.changed(); } } else { side ? this.give(b, k, n) : this.take(b, k, gear(k) >= 0 ? 1 : min(n, s.carry.room(k))); this.into = [1 - side, k]; }
    LOGS.includes(k) || STONES.includes(k) ? this.c.sound.burst(260, .07, .2, 'lowpass', 1, 120) : this.c.sound.rustle();
  }
  draw() {
    const s = this.s, b = this.b, f = this.E.contains(document.activeElement) ? document.activeElement : null, was = f?.dataset.s ? [+f.dataset.s, [...f.parentElement.querySelectorAll('.it')].indexOf(f)] : null, tab = this.tab; this.tabs.forEach((q, i) => { q.classList.toggle('on', i === tab); q.setAttribute('aria-selected', i === tab); }); this.seg.classList.toggle('no', !!tab); [...this.seg.children].forEach((q, i) => { q.classList.toggle('on', i === this.amount); q.setAttribute('aria-pressed', i === this.amount); }); const order = Object.keys(ITEMS), rank = k => { const i = [...LOGS, ...STONES].indexOf(k); return i >= 0 ? i : 99 + order.indexOf(k) + 1e4 * Math.max(0, gear(k)); }, mine = k => gear(k) >= 0 === !!tab;
    const L = [[tab ? [] : b.meals, Object.keys(b.goods).filter(k => ITEMS[k] && mine(k)), b.goods], [tab ? [] : s.meals, Object.keys(s.items).filter(k => s.items[k] > 0 && storable(k) && mine(k)), s.items]]; L.forEach(([meals, ks, from], side) => {
      const S = this.sides[side], tile = (k, icon, n, name) => { const e = document.createElement('button'); e.className = `it${typeof k === 'number' ? ' dishy' : ''}${this.into?.[0] === side && this.into[1] === k ? ' in' : ''}${side && typeof k === 'string' && this.stuck(k) ? ' on' : ''}`; e.dataset.s = side; e.dataset.k = k; e.innerHTML = `<svg viewBox="0 0 24 24">${icon}</svg><b>${n > 1 ? n : ''}</b><small></small>`; e.querySelector('small').textContent = name; e.setAttribute('aria-label', `${name}${n > 1 ? `, ${n}` : ''}. ${side ? 'Put it in' : 'Take it out'}`); e.onclick = () => this.send(side, k); return e; }, y = S.G.parentElement.scrollTop;
      let g = -1; const head = k => { if (!tab || gear(k) === g) return []; g = gear(k); const h = document.createElement('h4'); h.textContent = GROUPS[g]; return [h]; }; S.G.replaceChildren(...ks.sort((p, q) => rank(p) - rank(q)).flatMap(k => [...head(k), tile(k, ITEMS[k][1], from[k], ITEMS[k][0])]), ...meals.map((d, i) => tile(i, s.dishIcon(d), 1, d.name))); S.G.parentElement.scrollTop = y; const none = !ks.length && !meals.length; S.P.hidden = !none; S.P.textContent = side ? 'Nothing to put away.' : tab ? 'No gear in here.' : 'Empty. It smells of fresh wood.'; S.G.hidden = none; S.B.disabled = side ? !!tab || !meals.length && !ks.some(k => !POCKET.test(k) && (k !== 'stone' || !s.flags.flint || from[k] > 2)) : none; }); this.into = null; this.look(b); this.E.querySelector('h3 i').textContent = tab ? '' : s.carry.line();
    if (was) { const l = side => this.sides[side].G.querySelectorAll('.it'), e = l(was[0])[min(was[1], l(was[0]).length - 1)] || l(1 - was[0])[0] || $('chX'); e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest' }); }
  }
  /** arrow keys and the pad go where they point, across both shelves */
  move(dx, dy) {
    const l = [...this.E.querySelectorAll('button:not(:disabled)')].filter(e => e.offsetParent), a = document.activeElement; if (!l.includes(a)) return l.at(-1)?.focus(); const r = a.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; let b = null, m = 1e9; for (const e of l) { if (e === a) continue; const q = e.getBoundingClientRect(), X = q.x + q.width / 2 - x, Y = q.y + q.height / 2 - y, f = X * dx + Y * dy, o = abs(X * dy) + abs(Y * dx); if (f < 8) continue; const d = f + o * 2.2; if (d < m) { m = d; b = e; } } b?.focus({ preventScroll: true }); b?.scrollIntoView({ block: 'nearest' });
  }
  /** the pad only says forwards or backwards: which way that was meant is read from its buttons */
  nav(d) { if (d === 0) return document.activeElement?.click(); let up = false; try { for (const g of navigator.getGamepads?.() || []) if (g?.buttons[12]?.pressed || g?.buttons[13]?.pressed) up = true; } catch { } this.move(up ? 0 : d, up ? d : 0); }
}
