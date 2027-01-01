// A page that runs out of memory is gone without a word. So it leaves a few facts behind while it runs, and the next visit tells GitHub what happened: once, and only if nobody has yet.
// Issues are public: nothing she has named goes along, no save and no replay.
import { CHANGES } from './changelog.js';
import { accept, oneLine } from './reporttext.js';
import { recentEvents, stateOf, envInfo } from './telemetry.js';
import { deliver, build, SEND_TO } from './report.js';
const DAY = 864e5, EVERY = 30000, FIND = 'https://api.github.com/search/issues?per_page=20&q=', AT = { loading: 'while loading', title: 'at the title', playing: 'while playing' }, read = (S, k) => { try { return JSON.parse(S.get(k, 'null')); } catch { return null; } };
const nameless = e => { const q = { ...e }; delete q.horse; return q; }, version = t => (/\bv(\d+)\.(\d+)\.(\d+)/.exec(t) || [0, 0, 0, 0]).slice(1).map(Number), newer = (a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; };
export class BlackBox {
  /** how: what broke off the last visit ('memory', 'picture'), or nothing. G: the game */
  constructor(store, how, G) {
    this.store = store; this.G = G; this.to = SEND_TO; this.live = build() !== 'dev'; const was = read(store, 'box'); if (how && was) store.set('crash', JSON.stringify(this.report(how, was))); this.keep(); setInterval(() => document.hidden || this.keep(), EVERY);
  }
  get on() { return this.G.surv?.opts.tell !== 0; }
  /** the button in the settings */
  show(s) { const b = document.getElementById('oTell'), ui = () => { b.classList.toggle('on', this.on); b.setAttribute('aria-pressed', this.on); }; b.onclick = () => { s.opts.tell = this.on ? 0 : 1; s.saveOpts(); ui(); }; ui(); }
  /** the few facts, as things are now: a thousand letters into the phone's own memory, nothing goes out. The device is asked only once in each stage */
  keep() {
    const { G } = this, s = G.surv, at = !G.ready ? 'loading' : s?.c.playing() ? 'playing' : 'title'; let state = {}; try { if (G.ready) state = nameless(stateOf(s)); if (this.at !== at) { this.at = at; if (s) this.show(s); this.env = envInfo({ renderer: G.renderer, pace: G.pace, post: G.post, gfx: G.gfx, input: G.input } /* without drawing anything */, s); } } catch { } const h = G.pace?.h, i = G.renderer?.info.memory, env = { ...this.env, ...(h?.length > 7 ? { fps: Math.round(h.length / h.reduce((a, b) => a + b, 0)) } : {}), ...(i ? { geometries: i.geometries, textures: i.textures } : {}) };
    this.store.set('box', JSON.stringify({ at, min: Math.round(performance.now() / 6000) / 10, v: CHANGES[0][0].replace(/^v/, ''), c: build(), state, env, events: recentEvents().slice(-8).map(nameless) }));
  }
  report(how, b) {
    const note = oneLine(`${how === 'picture' ? 'The picture was lost' : 'The game crashed by itself'} (${b.env?.platform || 'unknown'}, ${AT[b.at] || AT.playing})`);
    return { v: 1, id: Array.from(crypto.getRandomValues(new Uint8Array(9)), q => q.toString(36).padStart(2, '0')).join(''), issueType: 'bug', note, gameVersion: b.v, commit: b.c, state: { ...nameless(b.state), minutes: b.min }, replay: '', events: (b.events || []).map(nameless), nearby: [], env: { ...b.env, automatic: true } };
  }
  /** is it there already? Open, whatever the version; or closed, but not for an older one: then it has come back. Throws if nobody can say */
  async known(p) {
    const r = await fetch(FIND + encodeURIComponent(`repo:IGPenguin/riding-island is:issue in:title "${p.note}"`), { credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error('search ' + r.status);
    return ((await r.json()).items || []).some(i => i.title.endsWith(': ' + p.note) && (i.state === 'open' || !newer(version('v' + p.gameVersion), version(i.title))));
  }
  /** what is still to be told. Gives back what came of it */
  async tell() {
    const S = this.store, q = read(S, 'crash'); if (!q) return 'nothing'; if (!this.live) return 'not live'; if (!this.on) { S.set('crash', 'null'); return 'off'; } const { p } = accept(q), told = read(S, 'told') || {}, key = p ? `${p.note} ${p.gameVersion}` : ''; if (!p || told.key === key && Date.now() - told.t < DAY) { S.set('crash', 'null'); return 'told before'; }
    try { if (!await this.known(p)) { const a = await deliver(this.to, p); if (a?.ok !== true) return 'later'; this.told = true; } } catch { return 'later'; } /* it stays, with its number: a second try cannot make a second issue */
    S.set('told', JSON.stringify({ key, t: Date.now() })); S.set('crash', 'null'); return this.told ? 'sent' : 'known';
  }
}
