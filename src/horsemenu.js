// The horse's own dressing page: cloned from the Me menu (#me). The horse stands in the middle,
// round it every piece of tack and hair style, slot by slot, with 3D orbit, zoom, dye pots, and stat tags.
import { sign } from './genes.js';
import * as THREE from 'three';
import { height } from './island.js';
import { CLOTHS } from './sights.js';
import { SIGNS, PAINTS } from './keepsakes.js';
import { DYES, allDyes, zebraDye, ZEBRA_POT, MANES, TAILS, tailEnd, plain, wearHair } from './mane.js';
import { MILD, slide } from './dye.js';
import { GEAR } from './care.js';
import { BARDING } from './barding.js';
import { FINERY, BURIED, PLACES, iconOf, has, put, strip } from './finery.js';
import { TOGS, TOG_ITEMS, HANGS } from './togs.js';
import { SADDLES, SADDLE_ITEMS, SADDLE_ID, saddleItem, putSaddle } from './saddles.js';
import { MELEE_EQ, RANGED_EQ, EQUIP_INFO } from './wardrobe.js';
import { ICON } from './icons.js';
import { hearts } from './bond.js';
import { nature, him } from './nature.js';
const $ = id => document.getElementById(id), V = THREE.Vector3, { sin, cos, min, max, abs, exp, PI, hypot } = Math;
const P = d => `<path d="${d}"/>`;
const svg = (d, c) => `<svg viewBox="0 0 24 24" aria-hidden="true"${c ? ` style="--c:${c}"` : ''}>${d}</svg>`;

const I = {
  none: '<circle cx="12" cy="12" r="8.500"/>' + P('M6 18 18 6'),
  halter: P('M5 6c6-4 12 0 12 5s-5 8-9 6-3-8 2-8 5 6 2 8M10 17l-2 4'),
  bridle: GEAR.bridle[1],
  saddle: GEAR.saddle[1],
  collar: GEAR.collar[1],
  rug: GEAR.rug[1],
  barding: GEAR.hbard_iron[1],
  bag: GEAR.saddlebag[1],
  garland: P('M3 8c3 9 15 9 18 0') + '<circle cx="5.500" cy="11.500" r="2.200"/><circle cx="12" cy="14.700" r="2.200"/><circle cx="18.500" cy="11.500" r="2.200"/>',
  shoes: P('M6 20c-2.500-3-3-7-2.500-10C4.300 5.500 8 3 12 3s7.700 2.500 8.500 7c.5 3 0 7-2.500 10l-3-1.500c1.800-2.500 2.300-5 2-7.500-.4-3-2.500-4.500-5-4.500S7.400 8 7 11c-.3 2.500.2 5 2 7.500z'),
  sign: P('M8 20c-2-2-3-5-3-8l2-.5 1.500 2V6h2l.5 6 .5-8h2l.5 8 1-6h2l-.5 8c0 3-1 5-2.500 6.500z'), bead: P('M12 2v5M12 17v5') + '<circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.500"/>',
  bloom: P('M5 20c0-8 3-13 9-15M14 5l4-1-1 4') + '<circle cx="8" cy="13" r="1.700"/><circle cx="10.500" cy="9" r="1.700"/><circle cx="14" cy="6" r="1.700"/>',
  m0: P('M5 5c5-2 10 0 13 5M6 5.500c0 5-1 8-2.500 11M9 5c.5 5 0 9-1.500 13M12.500 6c.5 5 .5 8-1 12M16 8c.5 4 .5 7-.5 10'),
  m1: P('M4 6c5-3 11-2 16 2M7 5.500l-1.500 3L7 11l-1.500 3L7 17l-1 3M12.500 5.500 11 8.500l1.500 2.500-1.500 3 1.500 3-1 3M18 7.500l-1.500 3L18 13l-1.500 3 1 3'),
  m2: P('M4 8c5-3 11-2 16 2M6 7.500v4M9 6.500v4M12 6.500v4.500M15 7.500v4.500M18 9v4'),
  m3: P('M3 16c5-4 12-4 18 0M5 14.500 4 8M8 13l-.5-7.500M12 12.500V4.500M16 13l1-7.500M19 14.500l1.500-6'),
  t0: P('M10 3c-2.500 3-3 8-2.500 14M12 3c-.8 4-1.500 9 0 14M14 3c1.700 3 2.500 8 2 14M10 3h4'),
  t1: P('M10 3h4M10 3l4 4-4 4 4 4-3.500 3.500M14 3l-4 4 4 4-4 4 3.500 3.500M10.500 18.500 12 22l1.500-3.500'),
  t2: P('M9.500 3h5M9.500 3C8 7 8 11 8 15h8c0-4 0-8-1.500-12M11 15V5M13.500 15V5'),
  t3: P('M10 2c-4 5-5 12-4 18M12 2c-1 5-2 12 0 18M14 2c3 5 4 12 3.500 18M10 2h4M3 22h18'),
};
const TOG_RING = P('M12 2v6M8.500 4l3.500 4 3.500-4M12 8c-4.500 1.500-6.500 5-6 9.500h12c.5-4.500-1.500-8-6-9.500zM5 17.500h14v3H5z');
const SLOTS = [
  ['head', 'Head'], ['mane', 'Mane'], ['garland', 'Garland'], ['barding', 'Armour'], ['collar', 'Breast collar'],
  ['saddle', 'Saddle'], ['bag', 'Saddlebags'], ['cloth', 'Blanket'], ['bloom', 'Mane flowers'], ['tail', 'Tail'],
  ['fine', 'Treasures'],
];

export class HorseMenu {
  constructor(s) {
    this.s = s; this.c = s.c; this.H = null; this.on = false; this.at = 'saddle'; this.vat = false;
    this.spin = 1.25; this.lift = 0; this.zoom = 1; this.eyeP = new V(); this.eyeL = new V();
    this.bare = {}; this.ui();
  }
  ui() {
    const st = document.createElement('style');
    st.textContent = `body.hm-open #hud,body.hm-open #think,body.hm-open #card{opacity:0!important;visibility:hidden!important;pointer-events:none!important}
#horseMenu{position:fixed;inset:0;z-index:4;touch-action:none}#horseMenu[hidden]{display:none}#horseMenu svg{fill:none;stroke:currentColor;stroke-width:1.4;stroke-linejoin:round;stroke-linecap:round}
#horseMenu .top{position:absolute;top:calc(10px + var(--et,var(--t)));left:calc(10px + var(--l,0px));display:flex;align-items:center;gap:6px;flex-wrap:wrap;max-width:calc(100vw - 24px - var(--l,0px) - var(--r,0px));pointer-events:none}
#horseMenu .who{display:flex;gap:6px;align-items:center;pointer-events:auto;overflow-x:auto;max-width:calc(100% + 8px);margin:-4px;padding:4px;touch-action:pan-x;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 22px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 22px),transparent)}#horseMenu .who::-webkit-scrollbar{display:none}#horseMenu .who::after{content:"";flex:none;width:14px;height:1px}
#horseMenu .who button{position:relative;flex:none;min-height:36px;padding:0 13px;border-radius:18px;font:600 15px/1 var(--serif);background:var(--card,#f7ecd2);box-shadow:0 0 0 1px var(--line,rgba(94,64,32,.28)),0 3px 10px rgba(20,12,4,.32);color:var(--ink);touch-action:manipulation;display:inline-flex;align-items:center;gap:6px}
#horseMenu .who button.on{background:linear-gradient(var(--sel,#fbd98d),var(--sel,#fbd98d)),var(--card,#f7ecd2);box-shadow:0 0 0 2px var(--sel-ring,#d99a2a),0 3px 10px rgba(20,12,4,.32)}
#horseMenu .who .hts{margin:0;display:inline-flex;gap:1px}#horseMenu .who .hts svg{width:13px;height:13px}
#horseMenu .col{position:absolute;top:calc(52px + var(--et,var(--t)));bottom:calc(10px + var(--b));display:flex;flex-direction:column;justify-content:center;gap:6px;pointer-events:none}#horseMenu .col.l{left:calc(10px + var(--l,0px))}
#horseMenu .slot{pointer-events:auto;position:relative;width:52px;height:52px;flex:0 1 52px;min-height:38px;border-radius:13px;background:var(--card,#f7ecd2);box-shadow:0 0 0 1px var(--line,rgba(94,64,32,.28)),0 3px 10px rgba(20,12,4,.32);color:var(--icon,#5d3d20);display:grid;place-items:center;touch-action:manipulation}
#horseMenu .slot svg{width:34px;height:34px}#horseMenu .slot.empty svg{opacity:.28}#horseMenu .slot.hid svg,#horseMenu .slot.hid .sw{opacity:.5}#horseMenu .eye{flex-wrap:wrap}#horseMenu .eye button{flex:1 0 44%}#horseMenu .slot.sel{box-shadow:0 0 0 2.5px var(--sel-ring,#d99a2a),0 3px 10px rgba(20,12,4,.32);background:linear-gradient(var(--sel,#fbe3a8),var(--sel,#fbe3a8)),var(--card,#f7ecd2)}
#horseMenu .slot .sw{width:30px;height:26px;border-radius:6px;box-shadow:inset 0 0 0 1px rgba(60,36,14,.35)}
#horseMenu .pick{position:absolute;display:flex;flex-direction:column;background:var(--card,#f7ecd2);border-radius:20px;box-shadow:0 0 0 1px var(--line,rgba(94,64,32,.25)),0 10px 34px rgba(20,12,4,.45);overflow:hidden;color:var(--ink)}
#horseMenu .pick header{display:flex;align-items:center;gap:4px;padding:6px 6px 2px 12px;flex:none}#horseMenu .pick h2{font:700 18.5px/1.15 var(--slab);margin:0;flex:1;min-width:0;letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#horseMenu .dip,#horseMenu .x{flex:none;white-space:nowrap}#horseMenu .x,#horseMenu .vat{position:relative}#horseMenu .x::before,#horseMenu .vat::before{content:"";position:absolute;inset:-5px -3px}#horseMenu .pick .x{width:36px;height:36px}#horseMenu .pick .x svg{width:17px;height:17px}
#horseMenu .dip{min-height:36px;padding:0 11px;border-radius:18px;font:600 13px/1 var(--serif);background:var(--soft,rgba(94,64,32,.12));color:var(--ink);touch-action:manipulation;position:relative}#horseMenu .dip::before{content:"";position:absolute;inset:-4px 0}#horseMenu .dip.on{background:var(--leaf);color:#fff}
#horseMenu .vat{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--soft,rgba(94,64,32,.12));color:var(--icon,#5d3d20);touch-action:manipulation;flex:none}#horseMenu .vat svg{width:20px;height:20px}#horseMenu .vat.on{background:#d99a2a;color:#24180c}#horseMenu [hidden]{display:none!important}
#horseMenu .scroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:6px 10px 10px;touch-action:pan-y}
#horseMenu .row{display:grid;grid-template-columns:42px 1fr;gap:1px 10px;align-items:center;width:100%;min-height:56px;padding:6px 10px 7px 7px;margin-bottom:6px;border-radius:12px;background:var(--surf,rgba(255,253,246,.62));box-shadow:0 0 0 1px var(--line);text-align:left;color:var(--ink);touch-action:pan-y}
#horseMenu .row svg.i{grid-row:1/3;width:36px;height:36px;color:var(--icon,#5d3d20)}#horseMenu .row .sw{grid-row:1/3;width:36px;height:30px;border-radius:7px;box-shadow:inset 0 0 0 1px rgba(60,36,14,.32)}
#horseMenu .row b{font:600 16.5px/1.2 var(--serif)}#horseMenu .row small{font-size:13px;line-height:1.3;color:var(--ink2)}
#horseMenu .row.sel{background:var(--sel,#fbd98d);box-shadow:0 0 0 2px var(--sel-ring,#d99a2a)}#horseMenu .row.no{opacity:.58}
@media(max-height:460px){#horseMenu .pick h2{font-size:16px;letter-spacing:-.025em}#horseMenu .pick header{padding-left:10px;gap:3px}#horseMenu .dip{padding:0 9px}}
#horseMenu .fx{display:inline-flex;gap:3px 9px;flex-wrap:wrap;font:600 12.5px/1.3 "Avenir Next",Avenir,system-ui,sans-serif}#horseMenu .fx i{font-style:normal;color:var(--good,#3f6b35);white-space:nowrap}
#horseMenu .more{display:block;width:100%;min-height:44px;border-radius:12px;font:600 15px/1 var(--serif);color:var(--ink2);touch-action:manipulation}
#horseMenu .hint{margin:2px 4px 9px;font-size:13.5px;line-height:1.35;color:var(--ink2)}
#horseMenu .pots{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:7px}#horseMenu .pots button{display:flex;flex-direction:column;align-items:center;gap:3px;min-height:66px;padding:7px 2px 6px;border-radius:12px;background:var(--surf,rgba(255,253,246,.62));box-shadow:0 0 0 1px var(--line);color:var(--ink);font:600 13px/1.1 var(--serif);touch-action:pan-y}#horseMenu .pots i{width:28px;height:28px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(60,36,14,.35)}#horseMenu .pots small{font-size:11px;line-height:1.1;color:var(--ink2)}#horseMenu .pots .no{opacity:.55}#horseMenu .pots .sel{background:var(--sel,#fbd98d);box-shadow:0 0 0 2px var(--sel-ring,#d99a2a)}
#horseMenu .tins{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:9px}#horseMenu .tins button{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:6px;align-items:center;text-align:left;min-height:44px;padding:5px 6px;border-radius:12px;background:var(--surf);box-shadow:0 0 0 1px var(--line);color:var(--ink);touch-action:manipulation}#horseMenu .tins .on{background:var(--sel);box-shadow:0 0 0 2px var(--sel-ring)}#horseMenu .tins i{grid-row:1/3;width:16px;height:16px;border-radius:50%;box-shadow:0 0 0 1.5px rgba(200,170,120,.55)}#horseMenu .tins svg{width:15px;height:15px;vertical-align:-3px;margin-right:3px;fill:none;stroke:var(--icon);stroke-width:1.6}#horseMenu .tins span{font:600 13px/1.15 var(--serif)}#horseMenu .tins small{font-size:11px;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#horseMenu .ends{display:flex;gap:6px;margin-bottom:9px}#horseMenu .ends button{flex:1;min-height:40px;border-radius:20px;font:600 14px/1 var(--serif);background:var(--soft,rgba(94,64,32,.12));color:var(--ink);touch-action:manipulation}#horseMenu .ends .on{background:var(--leaf);color:#fff}
@media(min-aspect-ratio:1/1){#horseMenu .pick{top:calc(10px + var(--et,var(--t)));bottom:calc(10px + var(--b));right:calc(10px + var(--r));width:min(37vw,310px)}#horseMenu .col{gap:min(7px,1.5vh)}#horseMenu .col.r{right:calc(20px + var(--r) + min(37vw,310px))}#horseMenu .top{max-width:calc(100vw - min(37vw,310px) - 36px - var(--l,0px) - var(--r,0px))}}
@media(max-aspect-ratio:1/1){#horseMenu .pick{left:calc(10px + var(--l,0px));right:calc(10px + var(--r));bottom:calc(10px + var(--b));height:min(36vh,270px)}#horseMenu .col{bottom:calc(min(36vh,270px) + 18px + var(--b))}#horseMenu .col.r{right:calc(10px + var(--r))}}`;
    document.head.append(st);

    const M = this.el = document.createElement('div');
    M.id = 'horseMenu'; M.hidden = true; M.setAttribute('role', 'dialog'); M.setAttribute('aria-label', 'Horse tack and style');
    M.innerHTML = `<div class="top"><div class="who"></div></div><div class="col l"></div><div class="col r"></div><div class="pick"><header><h2></h2><button class="dip"></button><button class="vat" aria-label="Dye mane and tail">${svg(P('M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9 14.500c0 2 1 3 2.500 3.300'))}</button><button class="x" aria-label="Close">${svg(P('M5 5l14 14M19 5 5 19'))}</button></header><div class="scroll"></div></div>`;
    document.body.append(M);

    M.querySelector('.x').onclick = () => this.s.closePanel();
    M.querySelector('.vat').onclick = () => { this.vat = !this.vat; this.c.sound.tick(); this.draw(); };
    M.querySelector('.dip').onclick = () => this.toggleBare();

    const F = new Map(), gap = () => { const [a, b] = [...F.values()]; return hypot(a[0] - b[0], a[1] - b[1]) || 1; };
    const near = k => { this.zoom = max(.70, min(2.2, this.zoom * k)); };
    let g0 = 0;
    M.addEventListener('pointerdown', e => { if (e.target !== M || F.size > 1) return; F.set(e.pointerId, [e.clientX, e.clientY]); if (F.size > 1) g0 = gap(); M.setPointerCapture?.(e.pointerId); });
    M.addEventListener('pointermove', e => { const q = F.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY; if (F.size > 1) { const g = gap(); near(g / g0); g0 = g; } else { this.spin -= dx * .011; this.lift += dy / innerHeight * 2.1 / this.zoom; } });
    for (const k of ['pointerup', 'pointercancel']) M.addEventListener(k, e => F.delete(e.pointerId));
    M.addEventListener('wheel', e => { if (e.target !== M) return; e.preventDefault(); near(exp(-e.deltaY * .0016)); }, { passive: false });
  }
  open(H, slot) {
    const s = this.s, c = this.c;
    if (!H) H = s.care.H || s.activeHorse();
    if (!H) return c.note?.('No horse here.');
    if (s.open) s.toggle(false);
    if (s.panel === 'care' || s.panel === 'diary') s.closePanel();
    if (s.panel || s.rest || s.busy > 5 || !['walk', 'ride'].includes(c.mode()) || c.combo?.()) return c.note?.('Not now.');
    if (H.lead) s.leads.free(H.lead, true);
    s.touchHorse?.(H); this.H = H;
    if (slot) this.at = slot;
    else if (H.age < 3 && !['mane', 'tail'].includes(this.at)) this.at = 'mane';
    s.panel = 'horsemenu'; c.input.frozen = true; this.on = true; this.vat = false;
    this.spin = this.slotSpin(this.at); this.lift = 0; this.zoom = 1; this.fresh_ = true;
    this.el.hidden = false; this.her = c.rider.root.visible; c.rider.root.visible = false; if (c.mode() === 'walk' && !H.act) s.nature.give(H, this.stay = { k: 'stay', T: 1e6, still: 1 }); document.body.classList.add('hm-open'); c.sound.rustle(); this.draw();
  }
  shut() {
    this.on = this.vat = false; this.el.hidden = true; document.body.classList.remove('hm-open');
    this.c.rider.root.visible = this.her !== false; for (const h of this.c.herd()) if (this.stay && h.act === this.stay) this.s.nature.end(h); this.stay = null; this.s.panel = null; this.c.input.frozen = false; this.H = null; this.s.save();
  }
  slotSpin(k) {
    if (k === 'tail') return -2.25;
    if (k === 'collar' || k === 'barding') return .62;
    if (k === 'bag') return 2.02; if (k === 'fine') return 1.15;
    if (k === 'head' || k === 'mane' || k === 'bloom' || k === 'garland') return 1.02;
    return 1.38; // full left-side profile (mane side)
  }
  hasTack(H) { const T = H.tk || {}; return !!(T.b || T.s || T.k || T.ar || T.sb || T.c >= 0 || T.fm || T.fs || T.fb || T.fl || T.fy || T.rg || T.ln); }
  toggleBare() {
    const H = this.H, s = this.s; if (!H || H.age < 3) return;
    const T = H.tk || { c: -1 };
    if (this.hasTack(H)) {
      this.bare[H.id] = { c: T.c, b: T.b, s: T.s, k: T.k, ar: T.ar || 0, sb: T.sb || 0, hid: Object.keys(H.hid), togs: s.togs.strip(H), fine: FINERY.filter(f => T[f.at] === f.n) };
      this.bare[H.id].sk = T.s ? saddleItem(H) : ''; strip(s, H);
      if (T.sb) this.putSaddlebag(H, false);
      if (T.ar) this.putBarding(H, 0);
      if (T.k) s.care.wear(H, 'k', 'collar');
      if (T.s) s.care.wear(H, 's', 'saddle');
      if (T.b === 1) s.care.wear(H, 'b', 'bridle');
      if (T.c >= 0) H.setCloth(-1);
      this.c.sound.rustle(); s.dirty = true; s.save();
    } else {
      const q = this.bare[H.id] || { b: 1, s: 1, k: 1, ar: 0, sb: 0, c: Object.keys(s.cloths).map(Number)[0] ?? -1 };
      if (q.b === 1 && (s.items.bridle > 0 || s.ward?.all)) this.putPiece(H, 'b', 'bridle', true);
      if (q.s && SADDLE_ID[q.sk] && (s.items[q.sk] > 0 || s.ward?.all)) putSaddle(s, H, q.sk); else if (q.s && (s.items.saddle > 0 || s.ward?.all)) this.putPiece(H, 's', 'saddle', true);
      if (q.k && H.tk.s && (s.items.collar > 0 || s.ward?.all)) this.putPiece(H, 'k', 'collar', true);
      if (q.sb && H.tk.s && (s.items.saddlebag > 0 || s.ward?.all)) this.putSaddlebag(H, true);
      if (q.ar && (s.items[BARDING[q.ar]?.id] > 0 || s.ward?.all)) this.putBarding(H, q.ar);
      for (const f of q.fine || []) put(s, H, f, true); for (const id of q.togs || []) if (s.togs.has(id)) s.togs.put(H, id, true);
      if (q.c >= 0 && (s.cloths[q.c] || s.ward?.all)) H.setCloth(q.c);
      for (const k of q.hid || []) H.hideTack(k, true);
      this.bare[H.id] = null; this.c.sound.creak?.(); s.camp.saddle(); s.dirty = true; s.save();
    }
    this.draw();
  }
  putBarding(H, tier) {
    const s = this.s, cur = H.tk?.ar || 0;
    if (cur === tier) return;
    if (tier && !s.ward?.all && !(s.items[BARDING[tier].id] > 0)) return s.care.lack(BARDING[tier].id);
    if (!s.ward?.all) {
      if (cur && BARDING[cur]) s.items[BARDING[cur].id] = (s.items[BARDING[cur].id] || 0) + 1;
      if (tier && BARDING[tier]) s.items[BARDING[tier].id]--;
    }
    if (tier) strip(s, H, 'fl'); H.tack({ ar: tier });
    tier ? (this.c.sound.creak?.(), H.motion?.do?.('shake')) : this.c.sound.rustle();
    s.dirty = true; s.save();
  }
  putSaddlebag(H, on) {
    const s = this.s, cur = !!H.tk?.sb;
    if (cur === !!on) return;
    if (on) {
      if (!H.tk?.s) return this.c.note('They strap on behind a saddle. That comes first.', 2800);
      if (!s.ward?.all && !(s.items.saddlebag > 0)) return s.care.lack('saddlebag');
      if (!s.ward?.all) s.items.saddlebag--;
      H.tack({ sb: 1 });
      this.autoFillBag(H);
      this.c.sound.creak?.();
    } else {
      if (!s.ward?.all) s.items.saddlebag = (s.items.saddlebag || 0) + 1;
      H.tack({ sb: 0 });
      this.c.sound.rustle();
    }
    s.dirty = true; s.save();
  }
  autoFillBag(H) {
    const s = this.s, eqW = s.ward?.equipped?.('weapon'), eqR = s.ward?.equipped?.('ranged');
    H.bagWep ??= { weapon: null, ranged: null };
    if (!H.bagWep.weapon || !(s.items[H.bagWep.weapon] > 0) || H.bagWep.weapon === eqW) {
      H.bagWep.weapon = MELEE_EQ.find(k => k !== 'stick' && k !== eqW && s.items[k] > 0) || null;
    }
    if (!H.bagWep.ranged || !(s.items[H.bagWep.ranged] > 0) || H.bagWep.ranged === eqR) {
      H.bagWep.ranged = RANGED_EQ.find(k => k !== eqR && s.items[k] > 0) || null;
    }
  }
  swapLoadout(H, slot) {
    const s = this.s; if (!H?.tk?.sb || !H.bagWep) return false;
    const stowed = H.bagWep[slot];
    if (!stowed || !(s.items[stowed] > 0)) return false;
    const prev = s.ward?.equipped?.(slot) || null;
    s.ward.equip(stowed);
    s.tool = stowed;
    H.bagWep[slot] = prev && prev !== stowed ? prev : null;
    this.c.sound.rustle?.(); this.c.sound.tick?.();
    if (!s.done.bagswap) { s.done.bagswap = 1; this.c.note(`${H.name} carries it, I use it. Fair.`, 2600); }
    s.dirty = true; s.save();
    return true;
  }
  putPiece(H, key, id, on) {
    const s = this.s;
    if (s.ward?.all) {
      if (key === 's') H.tk.sk = on ? SADDLE_ID[id]?.k || 0 : 0;
      if (on) {
        if (key === 'k' && !H.tk.s) return this.c.note('It buckles to the saddle. That comes first.', 2600);
        H.tack({ [key]: 1 }); this.c.sound.creak();
      } else {
        H.tack({ [key]: 0 }); if (key === 's' && H.tk.k) H.tack({ k: 0 }); this.c.sound.rustle();
      }
      s.camp.saddle(); s.dirty = true; return;
    }
    if (!!H.tk[key] !== !!on) s.care.wear(H, key, id);
  }
  toggleGarland(H, on) {
    const s = this.s;
    if (on) {
      if (H.garland) return;
      if (!s.ward?.all && !(s.items.flower >= 6)) return this.c.note(`Six flowers make a garland. I have ${s.items.flower || 0}.`, 2600);
      if (!s.ward?.all) s.items.flower -= 6;
      H.wearGarland(this.c.bloom); this.c.sound.rustle(); s.hearts(H); s.nature.kind(H, .6); s.bond.add(H, 9, 'garland', 60); s.flag('garland'); s.log('garland', H.name); this.c.sound.chime(); this.c.toast(`${H.name}, you look wonderful.`); s.dirty = true; s.save();
    } else {
      if (!H.garland) return;
      H.wearGarland(0); this.c.sound.rustle(); s.dirty = true; s.save();
    }
  }
  E(t, c, x) { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }
  fx(list) {
    const d = this.E('span', 'fx');
    for (const label of list) d.append(this.E('i', '', '▲ ' + label));
    return d;
  }
  draw() {
    const H = this.H, s = this.s, M = this.el; if (!H) return;
    const T = H.tk || { c: -1 }, hr = H.hr || plain(), all = !!s.ward?.all;

    // horse switcher pills
    const me = this.c.me();
    const list = [H, ...this.c.herd().filter(h => h !== H && h.tame && !h.act?.hat && hypot(h.pos.x - me.x, h.pos.z - me.z) < 20).slice(0, 4)];
    M.querySelector('.who').replaceChildren(...list.map(h => {
      const b = this.E('button', h === H ? 'on' : '');
      b.append(`${h.name} ${sign(h)}`);
      const q = this.E('span', 'hts'); q.innerHTML = hearts(h); b.append(q);
      b.onclick = () => { if (h === H) return; this.H = h; s.touchHorse?.(h); this.vat = false; this.fresh_ = true; this.c.sound.tick(); this.draw(); if (this.c.mode() === 'walk' && !h.act) this.s.nature.give(h, { ...this.stay, k: 'stay', T: 30, still: 1 }); };
      return b;
    }));

    // left & right slot columns
    const cols = [M.querySelector('.l'), M.querySelector('.r')];
    const slotState = k => {
      if (k === 'head') return [true, svg(T.fy ? TOG_ITEMS.flymask[1] : T.b === 2 ? TOG_ITEMS.sidepull[1] : T.b === 3 ? TOG_ITEMS.leatherbridle[1] : T.b ? I.bridle : I.halter), (T.b === 2 ? 'Side-pull bridle' : T.b === 3 ? 'Leather bridle' : T.b ? 'Horsehair bridle' : 'Rope halter') + (T.fy ? ', fly mask' : '')];
      if (k === 'mane') return [H.age >= 2, svg(I['m' + (hr.m || 0)]), MANES[hr.m || 0][0]];
      if (k === 'garland') return [!!H.garland, svg(I.garland), H.garland ? 'Garland' : 'nothing'];
      if (k === 'barding') return [!!T.ar, svg(T.ar ? GEAR[BARDING[T.ar].id][1] : I.barding), T.ar ? BARDING[T.ar].name : 'nothing'];
      if (k === 'collar') return [!!T.k, svg(I.collar), T.k ? 'Breast collar' : 'nothing'];
      if (k === 'saddle') return [!!T.s, svg(I.saddle), T.s ? T.ln ? 'Saddle, lantern' : 'Saddle' : 'bareback'];
      if (k === 'bag') return [!!(T.s && T.sb), svg(I.bag), T.s && T.sb ? 'Saddlebags' : 'nothing'];
      if (k === 'cloth') {
        if (T.rg) { const id = T.rg === 2 ? 'furrug' : 'rainrug'; return [true, svg(TOG_ITEMS[id][1]), TOGS[id].name]; }
        if (T.c >= 0 && CLOTHS[T.c]) {
          const [nm, a, b] = CLOTHS[T.c];
          return [true, `<span class="sw" style="background:linear-gradient(90deg,${a} 22%,${b} 22% 32%,${a} 32% 68%,${b} 68% 78%,${a} 78%)"></span>`, nm];
        }
        return [false, svg(I.rug), 'none'];
      }
      if (k === 'fine') { const f = FINERY.filter(q => T[q.at] === q.n); return [f.length > 0, svg(iconOf(f[0]?.at || 'fs')), f.length ? f.map(q => q.name).join(', ') : 'nothing']; }
      if (k === 'bloom') return [!!H.mf, svg(I.bloom), H.mf ? 'Mane flowers' : 'nothing'];
      return [H.age >= 2, svg(I['t' + (hr.t || 0)]), TAILS[hr.t || 0][0]];
    };
    cols.forEach((C, j) => C.replaceChildren(...SLOTS.slice(j * 5, j * 6 + 5).map(([k, name]) => {
      const [here, html, desc] = slotState(k), b = this.E('button', 'slot' + (here ? '' : ' empty') + (this.pieces(H, k).some(([q]) => H.hid[q]) ? ' hid' : '') + (k === this.at ? ' sel' : ''));
      b.setAttribute('aria-label', `${name}: ${desc}`); b.dataset.k = k; b.innerHTML = html;
      b.onclick = () => { if (this.at !== k) { this.at = k; this.spin = this.slotSpin(k); this.lift = 0; this.zoom = 1; if (k !== 'mane' && k !== 'tail') this.vat = false; } this.c.sound.tick(); this.draw(); };
      return b;
    })));

    // header controls
    const [, slotName] = SLOTS.find(q => q[0] === this.at);
    M.querySelector('h2').textContent = this.vat ? 'Colour' : slotName;
    const D = M.querySelector('.dip');
    D.hidden = H.age < 3 || this.vat;
    const has = this.hasTack(H);
    D.textContent = has ? 'Bareback' : 'Tack up';
    D.classList.toggle('on', !has);
    const V_ = M.querySelector('.vat');
    V_.hidden = H.age < 2 || !['mane', 'tail'].includes(this.at) && !this.vat;
    V_.classList.toggle('on', this.vat);

    const S = M.querySelector('.scroll'), top = this.shown === (this.vat ? 'vat' : this.at) ? S.scrollTop : 0;
    this.shown = this.vat ? 'vat' : this.at;

    if (this.vat) { S.replaceChildren(...this.pots(H)); S.scrollTop = top; return; }
    S.replaceChildren(...this.eye(H, this.at), ...this.rows(H, this.at, T, hr, all));
    S.scrollTop = top;
  }
  /** six pots of colour; the chosen one is used for the next sign, or at once for the one it wears */
  paints(H) {
    const s = this.s, G = this.E('div', 'tins'), now = this.tin ?? H.signC ?? 0; PAINTS.forEach(([name, , col, need], k) => { const q = Object.keys(need)[0], b = this.E('button', now === k ? 'on' : ''), have = s.ward?.all ? need[q] : s.got(q); b.innerHTML = `<i style="background:${col}"></i><span></span><small></small>`; b.querySelector('span').textContent = name; b.querySelector('small').innerHTML = `<svg viewBox="0 0 24 24">${s.ICONS?.[q]?.[1] || ''}</svg>${Math.min(have, need[q])}/${need[q]}`; b.title = b.ariaLabel = `${name}, ${need[q]} ${(s.ICONS?.[q]?.[0] || q).toLowerCase()}`; b.setAttribute('aria-pressed', now === k); b.onclick = () => { this.tin = k; this.c.sound.tick(); if (H.sign && (H.signC || 0) !== k) s.keepsakes.sign(H, H.sign, k); this.draw(); }; G.append(b); }); return G;
  }
  /** what it wears in this place: [key in H.tk, name] */
  pieces(H, slot) {
    const T = H.tk; if (!T || H.age < 3) return [];
    if (slot === 'fine') return FINERY.filter(f => T[f.at] === f.n).map(f => [f.at, f.name]);
    const L = { head: [['b', T.b === 2 ? 'Side-pull' : 'Bridle'], ['fy', 'Fly mask']], saddle: [['s', 'Saddle'], ['ln', 'Lantern']], cloth: [['c', 'Blanket'], ['rg', T.rg === 2 ? 'Fur blanket' : 'Rain rug']], collar: [['k', 'Breast collar']], bag: [['sb', 'Saddlebags']], barding: [['ar', 'Armour']] }[slot] || [];
    return L.filter(q => q[0] === 'c' ? T.c >= 0 : T[q[0]]);
  }
  /** shown or hidden, piece by piece, as with what she carries herself */
  eye(H, slot) {
    const L = this.pieces(H, slot); if (!L.length) return []; const G = this.E('div', 'ends eye');
    for (const [k, name] of L) {
      const up = (k === 'k' || k === 'sb' || k === 'ln') && H.hid.s, off = !!H.hid[k] || !!up;
      const b = this.E('button', off ? '' : 'on', up ? 'Hidden with the saddle' : (off ? 'Hidden: ' : 'Shown: ') + name); b.setAttribute('aria-pressed', !off);
      b.onclick = () => { if (up) H.hideTack('s', false); H.hideTack(k, !off); this.c.sound.tick(); this.s.camp.saddle(); this.s.dirty = true; this.draw(); }; G.append(b);
    }
    return [G];
  }
  row(iconHtml, title, sub, sel, no, click) {
    const b = this.E('button', 'row' + (sel ? ' sel' : '') + (no ? ' no' : ''));
    b.innerHTML = iconHtml;
    const t = this.E('b', '', title), q = this.E('small');
    typeof sub === 'string' ? q.textContent = sub : q.append(sub);
    b.append(t, q); b.setAttribute('aria-pressed', !!sel); b.onclick = click;
    return b;
  }
  /** a piece from togs.js: on or off, and one line about what it does */
  tog(H, id) {
    const g = this.s.togs, q = TOGS[id], on = H.tk?.[q.at] === q.n, have = on || g.has(id), bare = HANGS.has(q.at) && !H.tk?.s;
    return this.row(svg(TOG_ITEMS[id][1]).replace('<svg', '<svg class="i"'), q.name, bare ? q.at === 'st' ? 'They hang from the saddle. That comes first.' : 'It hangs from the saddle. That comes first.' : have ? q.say : q.from, on, !have || bare, () => { g.put(H, id, !on); this.draw(); });
  }
  /** the saddles from elsewhere, as far as she has them. The royal one is one row, with its colours under it */
  saddles(H, T, all, ic) {
    const s = this.s, own = q => q && (all || T.s && T.sk === q.k || s.items[q.id] > 0), on = q => !!T.s && T.sk === q.k, go = (q, off) => { putSaddle(s, H, off ? '' : q.id); this.draw(); }, L = SADDLES.filter(q => own(q) && !q.royal), R = SADDLES.filter(q => own(q) && q.royal), out = L.map(q => this.row(ic(SADDLE_ITEMS[q.id][1]), q.name, q.say, on(q), false, () => go(q, on(q))));
    if (R.length) { const q = R.find(on) || R[0]; out.push(this.row(ic(SADDLE_ITEMS[q.id][1]), R.length > 1 ? on(q) ? q.name : 'Royal saddle' : q.name, q.say, on(q), false, () => go(q, on(q)))); if (R.length > 1) { const G = this.E('div', 'ends'); for (const c of R) { const b = this.E('button', on(c) ? 'on' : '', c.royal[0].toUpperCase() + c.royal.slice(1)); b.setAttribute('aria-pressed', on(c)); b.onclick = () => go(c); G.append(b); } out.push(G); } } return out;
  }
  more(id) {
    const m = this.E('button', 'more', 'Make tack');
    m.onclick = () => { this.s.closePanel(); this.s.toggle(true); this.s.page('Make', id); this.s.mk = 'Horse'; this.s.sig = ''; this.s.ui(true); };
    return m;
  }
  rows(H, slot, T, hr, all) {
    const s = this.s, c = this.c, ic = d => svg(d).replace('<svg', '<svg class="i"');
    if (['head', 'saddle', 'cloth', 'collar', 'garland', 'barding', 'bag', 'fine'].includes(slot) && H.age < 3) {
      return [this.E('p', 'hint', `${H.name} is too young for tack. We both pretend to be patient.`)];
    }
    if (['mane', 'tail', 'bloom'].includes(slot) && H.age < 2) {
      return [this.E('p', 'hint', 'All foal fluff. Ask again once a proper mane grows in.')];
    }
    if (slot === 'head') {
      const have = all || s.items.bridle > 0;
      return [
        this.row(ic(I.halter), 'Rope halter', 'My lasso, tied. Good enough to begin with.', !T.b, false, () => { s.togs.head(H, 0); this.draw(); }),
        this.row(ic(I.bridle), 'Horsehair bridle', T.b === 1 || have ? this.fx(['Agility', 'Braking', 'Sliding stops']) : 'I have none. Horsehair makes one.', T.b === 1, T.b !== 1 && !have, () => { s.togs.head(H, T.b === 1 ? 0 : 1); this.draw(); }),
        this.tog(H, 'leatherbridle'), this.tog(H, 'sidepull'), this.tog(H, 'flymask'),
        this.more('bridle'),
      ];
    }
    if (slot === 'saddle') {
      const have = all || s.items.saddle > 0;
      return [
        this.row(ic(I.none), 'Bareback', 'Just the coat and my knees.', !T.s, false, () => { if (T.s) this.putPiece(H, 's', 'saddle', false); this.draw(); }),
        this.row(ic(I.saddle), 'Western saddle', T.s && !T.sk || have ? this.fx(['Gallop speed', 'Camp pack']) : s.items.oldsaddle ? 'Eva’s old one needs mending first.' : s.done.mended ? 'I have none. Wood, hide and horsehair.' : 'None yet. There may be one in that old house inland.', !!T.s && !T.sk, !(T.s && !T.sk) && !have, () => { if (T.s && !T.sk) this.putPiece(H, 's', 'saddle', false); else if (have) putSaddle(s, H, 'saddle'); else s.care.lack('saddle'); this.draw(); }),
        ...this.saddles(H, T, all, ic),
        this.tog(H, 'hlantern'),
        this.E('p', 'hint', 'Stirrups'),
        this.row(ic(TOG_RING), 'Leather rings', T.s ? 'They came with the saddle. Nothing wrong with them.' : 'They come with the saddle.', !!T.s && !T.st, !T.s, () => { if (T.s && T.st) s.togs.ring(H); this.draw(); }),
        ...['pegs', 'hoods', 'blocks'].map(id => this.tog(H, id)),
        this.more(s.items.oldsaddle ? 'mend' : 'saddle'),
      ];
    }
    if (slot === 'fine') {
      const own = FINERY.filter(f => all || T[f.at] === f.n || s.items[f.id] > 0), found = BURIED.filter(f => all || has(s, f)).length, out = [];
      out.push(this.E('p', 'hint', !found ? 'Pirates bury fine things for horses, too. Crossed sticks, fresh sand, a shovel.' : found < BURIED.length ? `${found} of ${BURIED.length} found. The rest is still under crossed sticks somewhere.` : 'All of it. No king had a better dressed horse.'), this.E('p', 'hint', 'Bone, feathers, palm leaves: nobody buries those. I make them.'));
      if (all || s.items.seashoes > 0) out.unshift(this.E('p', 'hint', 'On the hooves'), this.row(ic(I.shoes), 'Shoes of sea silver', H.shoes ? this.fx(['Gallops on the sea']) : 'Four, and one horse at a time.', !!H.shoes, false, () => { s.keepsakes.shoe(H); this.draw(); }));
      for (const at in PLACES) { const L = own.filter(f => f.at === at); if (!L.length) continue; out.push(this.E('p', 'hint', PLACES[at][0])); for (const f of L) { const sel = T[at] === f.n; out.push(this.row(ic(iconOf(at)), f.name, sel ? this.fx([PLACES[at][1]]) : f.say, sel, false, () => { put(s, H, f, !sel); s.save(); this.draw(); })); } }
      return out;
    }
    if (slot === 'barding') {
      const out = [
        this.row(ic(I.none), 'None', 'Just the coat.', !T.ar, false, () => { if (T.ar) this.putBarding(H, 0); this.draw(); }),
      ];
      for (const tier of [1, 2, 3]) {
        const B = BARDING[tier], have = all || s.items[B.id] > 0, sel = T.ar === tier;
        const hint = tier === 3 ? 'Somewhere in a pirate chest' : tier === 2 ? 'Clam shells, hide, cloth, horsehair' : 'Hide, cloth, horsehair';
        out.push(this.row(ic(GEAR[B.id][1]), B.name, sel || have ? this.fx(B.tags) : hint, sel, !sel && !have, () => {
          if (sel) this.putBarding(H, 0);
          else if (have) this.putBarding(H, tier);
          else s.care.lack(B.id);
          this.draw();
        }));
      }
      out.push(this.more('hbard_leather'));
      return out;
    }
    if (slot === 'bag') {
      const have = all || s.items.saddlebag > 0, on = !!(T.s && T.sb);
      const out = [
        this.row(ic(I.none), 'None', 'Only the saddle.', !on, false, () => { if (on) this.putSaddlebag(H, false); this.draw(); }),
        this.row(ic(I.bag), 'Leather saddlebags', !T.s && !on ? 'They strap on behind a saddle.' : on || have ? this.fx(['Holds a blade', 'Holds a bow']) : 'Hide, cloth and horsehair', on, !on && (!have || !T.s), () => {
          if (on) this.putSaddlebag(H, false);
          else if (have) this.putSaddlebag(H, true);
          else s.care.lack('saddlebag');
          this.draw();
        }),
      ];
      if (on) {
        this.autoFillBag(H);
        const eqW = s.ward?.equipped?.('weapon'), eqR = s.ward?.equipped?.('ranged');
        const altW = MELEE_EQ.filter(k => k !== 'stick' && k !== eqW && s.items[k] > 0);
        const altR = RANGED_EQ.filter(k => k !== eqR && s.items[k] > 0);
        out.push(this.E('p', 'hint', `I can reach these from the saddle, or standing beside ${H.name}.`));
        if (altW.length) {
          out.push(this.E('p', 'hint', 'Blade'));
          for (const id of altW) {
            const sel = H.bagWep.weapon === id;
            out.push(this.row(ic(ICON[id] || ICON.cutlass), EQUIP_INFO[id][1], sel ? 'In the saddlebag. Into my hand?' : 'With me. Into the saddlebag?', sel, false, () => {
              if (sel) this.swapLoadout(H, 'weapon');
              else { H.bagWep.weapon = id; c.sound.tick(); s.save(); }
              this.draw();
            }));
          }
        }
        if (altR.length) {
          out.push(this.E('p', 'hint', 'Bow'));
          for (const id of altR) {
            const sel = H.bagWep.ranged === id;
            out.push(this.row(ic(ICON[id] || ICON.bow), EQUIP_INFO[id][1], sel ? 'In the saddlebag. Into my hand?' : 'With me. Into the saddlebag?', sel, false, () => {
              if (sel) this.swapLoadout(H, 'ranged');
              else { H.bagWep.ranged = id; c.sound.tick(); s.save(); }
              this.draw();
            }));
          }
        }
        if (!altW.length && !altR.length) out.push(this.E('p', 'hint', 'Nothing to put in yet. A second blade or bow would fit.'));
      } else {
        out.push(this.more('saddlebag'));
      }
      return out;
    }
    if (slot === 'collar') {
      const have = all || s.items.collar > 0;
      return [
        this.row(ic(I.none), 'None', 'Free chest.', !T.k, false, () => { if (T.k) this.putPiece(H, 'k', 'collar', false); this.draw(); }),
        this.row(ic(I.collar), 'Breast collar', !T.s && !T.k ? 'It buckles to a saddle. That comes first.' : T.k || have ? this.fx(['Jump height', 'Log hauling']) : 'I have none. Hide and horsehair.', !!T.k, !T.k && (!have || !T.s), () => { if (T.k) this.putPiece(H, 'k', 'collar', false); else if (have) this.putPiece(H, 'k', 'collar', true); else s.care.lack('collar'); this.draw(); }),
        this.more('collar'),
      ];
    }
    if (slot === 'cloth') {
      const own = CLOTHS.map((_, i) => i).filter(i => all || s.cloths[i]);
      const out = [...(T.s && H.lay?.own ? [this.E('p', 'hint', 'This saddle has a cloth of its own. The blanket shows again without it.')] : []), this.row(ic(I.none), 'None', 'The saddle on the bare coat.', T.c < 0, false, () => { H.setCloth(-1); c.sound.rustle(); s.dirty = true; s.save(); this.draw(); })];
      for (const i of own) {
        const [nm, a, b] = CLOTHS[i];
        const sw = `<span class="sw" style="background:linear-gradient(90deg,${a} 22%,${b} 22% 32%,${a} 32% 68%,${b} 68% 78%,${a} 78%)"></span>`;
        out.push(this.row(sw, nm, this.fx(['Breath recovery']), T.c === i, false, () => { H.setCloth(T.c === i ? -1 : i); c.sound.rustle(); s.dirty = true; s.save(); this.draw(); }));
      }
      out.push(this.E('p', 'hint', 'Over everything, against the weather'), this.tog(H, 'rainrug'), this.tog(H, 'furrug'), this.more(!s.cloths[0] && !all ? 'rug' : 'rainrug'));
      return out;
    }
    if (slot === 'garland') {
      const fl = s.items.flower || 0, can = all || fl >= 6;
      return [
        this.row(ic(I.none), 'None', 'Plain neck.', !H.garland, false, () => { this.toggleGarland(H, false); this.draw(); }),
        this.row(ic(I.garland), 'Flower garland', H.garland ? 'Woven fresh round the neck.' : all ? 'Woven flower ring.' : `${min(6, fl)} of 6 flowers.`, !!H.garland, !H.garland && !can, () => { this.toggleGarland(H, !H.garland); this.draw(); }),
      ];
    }
    if (slot === 'bloom') {
      const fl = s.items.flower || 0, can = all || fl >= 3;
      return [
        this.row(ic(I.none), 'None', 'Nothing tucked in.', !H.mf, false, () => { if (H.mf) s.care.bloom(H); this.draw(); }),
        this.row(ic(I.bloom), 'Mane flowers', H.mf ? 'Tucked in along the crest.' : all ? 'Along the crest, one by one.' : `${min(3, fl)} of 3 flowers.`, !!H.mf, !H.mf && !can, () => { if (all && !H.mf) { H.mf = 1; H.bloomG = c.bloom; H.wearMane(c.bloom); wearHair(H); c.sound.rustle(); s.dirty = true; } else s.care.bloom(H); this.draw(); }),
        ...(all || s.items.redbead > 0 ? [this.row(ic(I.bead), 'Red stone bead', H.bead ? 'Plaited in. A brave horse.' : 'There is only one. Makes a horse brave.', !!H.bead, false, () => { s.keepsakes.bead(H); this.draw(); })] : []),
      ];
    }
    if (slot === 'mane') {
      const stub = hr.ml < .72, paint = all || s.items.ochre > 0;
      return [...MANES.map(([t, d], i) => {
        const sel = hr.m === i, lock = i === 1 && stub || H.g.Z?.[0] === 'Z' && i !== 3;
        return this.row(ic(I['m' + i]), t, i === 1 && stub ? 'Too short to plait. It grows.' : H.g.Z?.[0] === 'Z' && i !== 3 ? 'Stripes, and a mane that does what it likes.' : sel ? 'Like this now.' : d, sel, lock, () => {
          if (i === 1 && stub) return c.note('Too short to plait. It grows a little every hour.', 2600);
          s.care.dress(H, { m: i }); setTimeout(() => this.on && this.draw(), 700);
        });
      }), ...(paint ? [this.E('p', 'hint', 'Painted signs, on the shoulders'), this.paints(H), ...SIGNS.map(([t, d], i) => this.row(ic(i ? I.sign : I.none), t, d, (H.sign || 0) === i && (!i || (H.signC || 0) === (this.tin ?? H.signC ?? 0)), false, () => { s.keepsakes.sign(H, i, this.tin ?? H.signC ?? 0); this.draw(); }))] : [])];
    }
    // tail
    const stubT = hr.tl < .8 * tailEnd(H, 0), longer = hr.t !== 1 && hr.tl < tailEnd(H) - .01;
    return [2, 0, 3, 1].map(i => {
      const [t, d] = TAILS[i], sel = hr.t === i, bare = i === 1 && H.g.Z === 'ZZ', lock = i === 1 && (stubT || bare);
      return this.row(ic(I['t' + i]), t, bare ? 'One tassel. Nothing to plait.' : lock ? 'Too short to plait. It grows.' : sel ? (longer ? 'Still growing in.' : 'Like this now.') : d, sel, lock, () => {
        if (bare) return c.note('One tassel at the end. That’s all there is.', 2600);
        if (lock) return c.note('Too short to plait. It grows a little every hour.', 2600);
        s.care.dress(H, { t: i }); setTimeout(() => this.on && this.draw(), 700);
      });
    });
  }
  pots(H) {
    const s = this.s, hr = H.hr || plain(), now = hr.d || '', hx = q => '#' + new THREE.Color(...q).getHexString(), all = allDyes(s), gift = !!s.ward?.all;
    const G = this.E('div', 'pots');
    const pot = (k, t, small, bg, no) => {
      const b = this.E('button', (now === k ? 'sel' : '') + (no ? ' no' : '')), i = this.E('i');
      i.style.background = bg; b.append(i, t, this.E('small', '', now === k ? 'now' : small));
      b.onclick = () => { s.care.dye(H, k); setTimeout(() => this.on && this.draw(), 700); };
      return b;
    };
    G.append(
      pot('', 'Natural', 'wash it out', '#b89468', false),
      ...Object.entries(DYES).map(([k, [t, r, p, it, n]]) => {
        const have = gift ? n : s.got(it), lock = k === 'rainbow' && !all || k === 'zebra' && !zebraDye(s) || k === 'glow' && !gift && !(s.items.glowbrush > 0);
        return pot(k, t, gift ? '' : k === 'glow' && lock ? 'no brush' : lock ? 'secret' : `${s.ICONS[it][0].toLowerCase()} ${min(have, n)}/${n}`, k === 'rainbow' ? 'conic-gradient(#e2574a,#efb544,#6aa84f,#3a8fb7,#7a4fb0,#e27aa0,#e2574a)' : k === 'glow' ? 'radial-gradient(circle at 38% 34%,#94fff0,#2fd6c2 52%,#0c5e66)' : k === 'zebra' ? ZEBRA_POT : `linear-gradient(160deg,${hx(r)},${hx(p)})`, now !== k && (lock || have < n));
      })
    );
    const L = [G];
    if (now) L.unshift(slide(hr.k ?? MILD, v => { H.hr = { ...H.hr, k: v }; wearHair(H); s.dirty = true; }));
    if (now && now !== 'rainbow' && now !== 'zebra') {
      const d = this.E('div', 'ends');
      [['All of it', 0], ['Only the ends', 1]].forEach(([t, e]) => {
        const b = this.E('button', (hr.e || 0) === e ? 'on' : '', t);
        b.onclick = () => { s.care.dress(H, { e }, 1); setTimeout(() => this.on && this.draw(), 700); };
        d.append(b);
      });
      L.unshift(d);
    }
    return L;
  }
  /** 3D turntable camera framing the horse, cloned from Wardrobe.view */
  view(dt, cam) {
    const H = this.H; if (!H) return 0;
    { const q = this.s, hide = m => { if (m) m.visible = false; }; hide(q.bow); hide(q.axe); hide(q.shovel); hide(q.torchM); hide(q.hands.quiver); hide(q.hands.belt_); hide(q.weapons?.bucklerM); hide(q.weapons?.kiteM); for (const k in q.weapons?.meshes || {}) hide(q.weapons.meshes[k]); } // she stands aside, and so does what she carries
    const S = H.size || 1, yaw = H.yaw + this.spin, tall = cam.aspect < 1, half = Math.tan(15 * PI / 180), fov = 30;
    const focus = {
      head: [.92, 1.56, 1.75], mane: [.55, 1.55, 1.95], bloom: [.55, 1.55, 1.95], garland: [.62, 1.44, 1.85],
      collar: [.52, 1.24, 1.95], saddle: [.0, 1.28, 2.75], cloth: [-.05, 1.28, 2.75], bag: [-.34, 1.34, 2.05], tail: [-.85, 1.15, 2.10],
    }[this.at] || [0, 1.26, 2.80];
    const [fz, fy, baseRoom] = focus;
    const mid0 = fy * S, mid = mid0 + (this.lift = max(.45 * S - mid0, min(2.25 * S - mid0, this.lift)));
    const room = (baseRoom * S) / this.zoom, H_ = tall ? room / .62 : room / .92, d = H_ / 2 / half;
    const sy = tall ? .28 : 0, sx = tall ? 0 : .5 * (min(.37 * innerWidth, 310) + 20) / innerWidth * 2;
    const X = sin(yaw), Z = cos(yaw), wx = sx * H_ / 2 * cam.aspect;
    const hx = H.pos.x + sin(H.yaw) * fz * S, hz = H.pos.z + cos(H.yaw) * fz * S, y = H.pos.y + mid - sy * H_ / 2;
    const L = new V(hx + Z * wx, y, hz - X * wx), Q = new V(L.x + X * d, y + .12 * d * .45, L.z + Z * d);
    Q.y = max(Q.y, height(Q.x, Q.z) + .28);
    const e = this.fresh_ ? 1 : 1 - exp(-dt * 7); this.fresh_ = false;
    this.eyeP.lerp(Q, e); this.eyeL.lerp(L, e);
    cam.position.copy(this.eyeP); cam.lookAt(this.eyeL);
    if (abs(cam.fov - fov) > .02) { cam.fov = fov; cam.updateProjectionMatrix(); }
    return yaw + PI;
  }
  update(dt) {
    if (!this.on || !this.H) return;
    const H = this.H;
    H.arrived = 2; H.graze = max(0, (H.graze || 0) - dt * 4);
  }
}
