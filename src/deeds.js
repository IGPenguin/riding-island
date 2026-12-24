// Things nobody at home will believe: achievements, written down in her diary the moment they happen.
import { ICON } from './icons.js';
import { sky } from './island.js';
import { FISH, FINDS } from './fishing.js';
import { SIGHTS, CLOTHS } from './sights.js';
import { RELICS } from './temple.js';
import { PAGES } from './lore.js';
const P = d => `<path d="${d}"/>`, nut = '<circle cx="12" cy="12" r="6.500"/><path d="M10 9.500h.01M13.500 9h.01M12 12h.01"/>', tame = s => s.c.herd().filter(h => h.tame), r = s => Math.hypot(s.c.me().x, s.c.me().z), pens = s => s.ranch.pens || [];
/** id, title, what she writes once it is done, a hint until then, icon, test, progress */
export const DEEDS = [
  ['coco', 'Room service', 'Threw a coconut into the volcano. It burped.', 'It looks hungry up there', '<circle cx="12" cy="6" r="3.500"/><path d="M11 5h.01M13 5.500h.01M3 21l5-8h2l1.500 2h1L14 13h2l5 8M10 11.500 8.500 10M14 11.500l1.500-1.500"/>'],
  ['rope', 'Yee, and also haw', 'Got a rope on a wild horse. Kept my hat.', 'There is a lasso in the wreck', ICON.lasso, s => s.diary.did['1:rope']],
  ['glue', 'Stuck like glue', 'Rode out the bucking on the very first try.', 'Break in a horse without a single fall', P('M5 17c1-6 3-9 7-9M12 8c4 0 6 3 7 9M8 21c0-3 8-3 8 0M12 8V4M9.500 5.500 12 3l2.500 2.500')],
  ['conga', 'Conga line', 'Led three animals home at once. I was not in charge.', 'There is room on the rope for three', P('M3 8h18M6 8v5a2 2 0 0 0 4 0M12 8v7a2 2 0 0 0 4 0M18 8v4'), s => s.leads.active.length > 2],
  ['foal', 'Wobbly legs', 'A foal, born in the night. It fell over twice and I cried both times.', 'Two happy horses, one pen, one night', P('M5 9c2-4 6-5 9-4l4-2-1 4c1 2 1 4 0 6l1 8M8 13l-2 8M12 14v7M15 9h.01'), s => s.deeds.n.foal],
  ['names', 'Running out of names', 'Six horses that stayed.', 'Six horses of your own', P('M4 5h12l4 4v10H4zM7 10h6M7 14h9'), s => tame(s).length > 5, s => [tame(s).length, 6]],
  ['goats', 'Goat parliament', 'Five goats in one pen. Nothing was decided.', 'Five goats, one pen', P('M7 9C4 8 4 4 4 3c3 1 5 3 5 5M17 9c3-1 3-5 3-6-3 1-5 3-5 5M8 9h8v5l-2 5h-4l-2-5zM11 19v2h2v-2'), s => pens(s).some(p => s.ranch.goats().filter(g => s.ranch.pen(g.pos) && s.ranch.pens[s.ranch.pen(g.pos) - 1] === p).length > 4)],
  ['acre', 'Room to run', 'A pen so big I got tired walking round it.', 'Fence in 150 square metres', P('M3 8v10M8 7v10M16 7v10M21 8v10M3 11h18M3 15h18'), s => pens(s).some(p => p.area >= 150)],
  ['jump', 'Show jumper', 'Twenty clean jumps. The crowd, a crab, went wild.', 'Jump over things. Many things', P('M3 20v-7M9 20v-7M3 15h6M3 18h6M12 14c1-6 5-9 9-9M21 5l-4-.5M21 5l-1.500 3.500'), s => s.deeds.n.jump >= 20, s => [s.deeds.n.jump || 0, 20]],
  ['far', 'The long way round', 'Ten kilometres in the saddle. I can feel all of them.', 'Ride ten kilometres', P('M4 20c0-6 6-4 6-9S6 5 6 5M14 20c4 0 6-2 6-5s-4-3-4-6 2-4 4-4'), s => s.km >= 10000, s => [Math.floor((s.km || 0) / 1000), 10]],
  ['night', 'Moonlighting', 'Half a kilometre by torchlight. Something walked beside us for a while.', 'Ride through the night with a torch', ICON.moon, s => s.deeds.n.night >= 500],
  ['storm', 'Weather with you', 'Galloped straight through a storm, shouting.', 'Gallop when it pours', P('M7 13a4 4 0 0 1 0-8c1-3 8-3 9 1 4 0 4 7 0 7M9 16l-1 4M13 16l-2 5M17 16l-1 4'), s => s.deeds.n.storm > 6],
  ['bow', 'Worth getting wet for', 'A rainbow, end to end, right over the volcano.', 'Look up after the rain', P('M3 19a9 9 0 0 1 18 0M6.500 19a5.500 5.500 0 0 1 11 0M10 19a2 2 0 0 1 4 0')],
  ['wish', 'I wished for apples', 'A falling star. You are not supposed to tell. I told the horse.', 'Look up on a clear night', P('M15 4l1.300 2.700 3 .4-2.200 2.100.5 3-2.600-1.400-2.600 1.400.5-3L10.700 7.100l3-.4zM11 12l-7 8M8.500 10.500 4 15M14 14l-4 5')],
  ['swim', 'Horsepower', 'Took a horse swimming. We both pretended it was my idea.', 'Go for a swim, but not alone', P('M3 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 21c2-2 4-2 6 0s4 2 6 0 4-2 6 0M8 13c1-5 4-7 8-7l2-2v4'), s => s.deeds.n.swim > 12],
  ['peak', 'She carried me, I helped', 'All the way up to the rim, on horseback.', 'Ride to the edge of the crater', P('M2 20 9 8h6l7 12zM9 8l1.500 2h3L15 8M12 5V2M8.500 5.500 7 3.500M15.500 5.500 17 3.500'), s => s.c.mode() === 'ride' && r(s) < 17],
  ['brow', 'Singed eyebrows', 'Stood one step from the lava. Took no further steps.', 'How close can you get?', ICON.fire],
  ['arm', 'Arm like a cannon', 'Threw a coconut more than thirty metres. Nobody saw.', 'Hold, aim high, let go', P('M3 18C6 8 12 5 18 6') + '<circle cx="19" cy="8" r="2.500"/>' + P('M3 21h6')],
  ['two', 'Two for one', 'Hit a palm with a coconut. It paid me back double.', 'Palms do not like being hit either', P('M12 22c0-7 0-10-1-14M11 8c-4-4-8-2-8 1M11 8c4-4 8-2 9 1M11 8c0-4 3-5 5-5') + '<circle cx="8.500" cy="11.500" r="1.800"/><circle cx="14" cy="11.500" r="1.800"/>'],
  ['skip', 'Skipping lunch', 'Five skips with one stone. I bowed to the gulls.', 'Flat stone, low arm, calm hand', P('M3 9c2-3 5-3 6 0M9 9c1.500-2.500 4-2.500 5 0M14 9c1-2 3-2 4 0M2 15h5M9.500 15h4M16 15h3M5 19h14') + '<ellipse cx="20.500" cy="8.500" rx="2" ry="1.200"/>'],
  ['bonk', 'Sorry! Sorry!', 'Hit a goat with a coconut. It is fine. It will remember.', 'Not on purpose, surely', nut + P('M3 5l2 2M21 5l-2 2M12 2v2')],
  ['bite', 'Supper bit back', 'Bitten by a snake. Ate something. Got better.', 'Hopefully never', P('M4 18c4 3 7-1 5-4s0-6 4-5 3 6 7 4M20 13l2-1M20 13l1.500 1.500'), s => s.deeds.n.bite && !(s.sting > 0)],
  ['crab', 'Pinched', 'Ten crabs, by hand. They were faster nine times.', 'Catch ten crabs', P('M8 13a4 3 0 0 0 8 0 4 3 0 0 0-8 0zM8 12 4 9M16 12l4-3M4 9c-2-2 0-5 2-4M20 9c2-2 0-5-2-4M8.500 15.500 6 19M15.500 15.500 18 19'), s => s.deeds.n.crab >= 10, s => [s.deeds.n.crab || 0, 10]],
  ['king', 'The Old King', 'He came up in the rain, longer than I am. I said thank you and let nobody hear.', 'Something huge lives in the lagoon. It likes rain', P('M2 12c4-6 11-7 16-1l4-3v8l-4-3c-5 6-12 5-16-1zM7 11h.01M6 4l1.500 2L9 3l1.500 3L12 4'), s => s.fish.log.tarpon],
  ['fish', 'Eleven kinds of wet', 'Met every fish there is to meet.', 'Every kind of fish', ICON.rod, s => FISH.every(f => s.fish.log[f.id]), s => [Object.keys(s.fish.log).length, FISH.length]],
  ['find', 'Finders keepers', 'Everything the sea had to give back.', 'The sea keeps treasure', P('M4 11h16v9H4zM4 11c0-7 16-7 16 0M10 11v4h4v-4'), s => FINDS.every(f => s.fish.finds[f.id]), s => [Object.keys(s.fish.finds).length, FINDS.length]],
  ['land', 'Everywhere there is', 'Seen every corner. Would see again.', 'Six places worth the ride', P('M9 4 3 6.500v14L9 18l6 2.500 6-2.500V4l-6 2.500zM9 4v14M15 6.500v14'), s => SIGHTS.every(q => s.seen['s_' + q.id]), s => [SIGHTS.filter(q => s.seen['s_' + q.id]).length, SIGHTS.length]],
  ['use', 'On good terms', 'Six riddles, six answers. The island and I are on speaking terms.', 'Every landmark hides a small riddle', P('M12 21s-8-5-8-11a4.500 4.500 0 0 1 8-3 4.500 4.500 0 0 1 8 3c0 6-8 11-8 11zM12 7v5l3 2'), s => s.boons.count >= SIGHTS.length, s => [s.boons.count, SIGHTS.length]],
  ['move', 'Moved house', 'Packed the whole camp on one horse. She has opinions about it.', 'A camp can travel', ICON.pack],
  ['race', 'Faster than Ida', 'Beat a woman who is not here on a horse who is not here. It still counts.', 'Ida timed her favourite rides', P('M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M9 2h6M12 2v3M19 6l1.500-1.500')],
  ['races', 'Three blue ribbons', 'All three of her rides, all three faster. I tied a new rag to the last post.', 'Beat Ida on all three rides', P('M12 14a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11zM9 13l-2 8 5-3 5 3-2-8M10 8.500l1.500 1.500 3-3')],
  ['mind', 'Of one mind', 'I think left, and we go left. I have stopped asking who thought of it first.', 'Ride one horse long enough', P('M7 20c-1-5 1-8 4-9M17 20c1-5-1-8-4-9M12 11c-4-1-6-4-5-8 3 0 5 1 5 4 0-3 2-4 5-4 1 4-1 7-5 8z')],
  ['herd', 'Running with them', 'Nobody led and nobody followed. I may have been shouting.', 'Gallop, and keep galloping', P('M2 18c2-5 4-6 7-6M8 18c2-6 4-8 8-8M14 18c2-6 3-9 8-10M3 21h18')],
  ['god', 'Given back', 'Five old things, back where they belong. The sea said thank you.', 'An old god is missing a few of his things', P('M12 21V6M7 3v4c0 3 10 3 10 0V3M12 6V2.500M6 4l1-1.500L8 4M11 3.500l1-1.500 1 1.500M16 4l1-1.500L18 4M8 21h8'), s => s.flags.favour, s => [RELICS.filter(q => s.done['rel_' + q.id]).length, RELICS.length]],
  ['ida', 'Pen friends', 'All of Ida’s pages. I read the last one twice.', 'Somebody was here before you', P('M6 3h9l4 4v14H6zM9 10h7M9 14h7M9 18h4'), s => s.lore.count >= PAGES.length, s => [s.lore.count, PAGES.length]],
  ['cook', 'Chef of the whole island', 'Eight different dishes. Not one complaint.', 'Cook eight different dishes', P('M4 11h16l-1.500 9h-13zM2 11h20M9 7c-1-2 1-3 0-5M14 7c-1-2 1-3 0-5'), s => s.deeds.dish.length > 7, s => [s.deeds.dish.length, 8]],
  ['wear', 'Dressed for dinner', 'A blanket for every mood.', 'Blankets are hidden all over the island', P('M4 6c5 3 11 3 16 0v10c-5 3-11 3-16 0zM4 10c5 3 11 3 16 0M8 18.500V21M16 18.500V21'), s => CLOTHS.every((_, i) => !i || s.cloths[i]), s => [CLOTHS.filter((_, i) => !i || s.cloths[i]).length, CLOTHS.length]],
  ['pic', 'Nobody will believe this', 'Took a picture at sunset. It does not do it justice.', 'Golden hour, camera ready', P('M3 8h4l2-3h6l2 3h4v11H3z') + '<circle cx="12" cy="13" r="3.500"/>'],
  ['pet', 'Good horse. Good goat.', 'Fifty pats, fairly distributed.', 'They like being petted', ICON.pet, s => s.deeds.n.pet >= 50, s => [s.deeds.n.pet || 0, 50]],
  ['box', 'Return to sender', 'Five crates from the sea, and not one with an address.', 'The sea brings things, mostly at night', P('M4 7h16v13H4zM4 11.300h16M4 15.700h16M7 7v13M17 7v13M9 3c1 1.500 5 1.500 6 0'), s => s.tide.n >= 5, s => [s.tide.n, 5]],
  ['green', 'Green fingers', 'Twenty things grew because I put them there. Well, some of them were carrots.', 'Dig, plant, wait', P('M12 21v-9M12 12c0-5 4-7 8-7 0 5-3 7-8 7zM12 15c0-4-3-6-7-6 0 4 2 6 7 6zM6 21h12'), s => s.farm.n >= 20, s => [s.farm.n, 20]],
  ['muck', 'Frontier gold', 'Shovelled ten heaps of it. I have stopped noticing the smell. Others have not.', 'Horses give more than rides', P('M4 19c0-2.500 2-3.500 3.500-3.500C7 13 8.500 11.500 10.500 11.500 10 9 11.500 7 13 6.500c-.3 2 1.500 2.500 1.500 5 2 0 3.200 1.800 2.500 4 2 0 3 1.300 3 3.500z'), s => s.deeds.n.dung >= 10, s => [s.deeds.n.dung || 0, 10]],
  ['shade', 'Somebody else’s shade', 'Three palms that I planted. One day somebody will sit under them and not know.', 'A coconut is also a seed', P('M12 21c0-6 .5-9 2-12M14 9c-3-3-7-2-9 1M14 9c-1-4-4-5-7-5M14 9c1-4 4-5 7-4M14 9c3-2 6 0 7 3M8 21h8'), s => s.farm.palms >= 3, s => [s.farm.palms, 3]],
  ['whale', 'Company', 'A whale, far out. It breathed, I waved. Good talk.', 'Watch the horizon', P('M2 13c2 6 14 6 17-1 2 0 3-2 3-4-2 0-3 1-4 1.500C17 7 15 7 14 7M2 13c0-3 3-6 8-6M6 13h.01M8 4c0-1.500-2-2-3-1M8 4c0-1.500 2-2 3-1M8 4v2')],
  ['bird', 'Second opinion', 'A parrot moved in, on my left shoulder. It has remarks.', 'One of the macaws is curious. It likes fruit, and people who stand still', '<path d="M9 21c-3-4-4-9-2-13 1.500-3.500 7-4.500 9-1.500 1 1.500.5 3-.5 4M15.500 7c2 .3 3 2 2.200 4l-2.400-1.200M7 8c5 1 7 6 5 13M12 21l3 1.500M11 6.500h.01"/>'],
  ['spy', 'Eyes like a gull', 'Ten things seen from far too far away. None of them saw me.', 'It helps to have the lookout’s glass, and a hill', ICON.glass, s => s.glass.count >= 10, s => [s.glass.count, 10]],
  ['end', 'What stays, stays', 'The ship came. I know where home is.', 'See the story through', P('M4 20V6M20 20V6M4 9h16M4 15h16M4 6l3-2M20 6l-3-2'), s => s.end],
].map(([id, name, text, hint, icon, ok, of]) => ({ id, name, text, hint, icon, ok, of }));
const HARD = { use: 1, races: 1, king: 1, fish: 1, find: 1, wear: 1, far: 1, ida: 1, end: 1 };
export const stamp = (d, on = true) => `<svg viewBox="0 0 48 48" class="stamp${on ? '' : ' un'}${HARD[d.id] ? ' gold' : ''}" aria-hidden="true"><circle class="a" cx="24" cy="24" r="22"/><circle class="b" cx="24" cy="24" r="18.500"/><g transform="translate(12 12)">${d.icon}</g></svg>`;
export class Deeds {
  constructor(s) { this.s = s; this.got = {}; this.n = {}; this.dish = []; this.q = []; this.t = 2; this.wait = 0; }
  get count() { return DEEDS.filter(d => this.got[d.id]).length; }
  on(k, v) { // everything the diary hears about, counted for good
    if (k === 'dish') { if (!this.dish.includes(v)) this.dish.push(v); return; } if (['jump', 'pet', 'crab', 'foal', 'bite', 'thrown', 'dung'].includes(k)) this.n[k] = (this.n[k] || 0) + 1;
  }
  hit(id) { if (this.got[id] || !DEEDS.some(d => d.id === id)) return; this.got[id] = this.s.diary.page.n; this.q.push(id); this.s.dirty = true; }
  update(dt) {
    const s = this.s, c = s.c, H = c.ridden(); if (H) { if (s.torchOn && c.weather.night > .5) this.n.night = (this.n.night || 0) + H.speed * dt; if (c.weather.rain > .6 && H.speed > 7) this.n.storm = (this.n.storm || 0) + dt; if (H.swim > .5) this.n.swim = (this.n.swim || 0) + dt; }
    if ((this.t -= dt) < 0) { this.t = 1; for (const d of DEEDS) if (!this.got[d.id] && d.ok) { let y = false; try { y = d.ok(s); } catch { } if (y) this.hit(d.id); } { const u = sky.uSun.value, w = c.camYaw(); if (sky.uBow.value > .5 && !s.rest && -(Math.sin(w) * u.x + Math.cos(w) * u.z) / Math.hypot(u.x, u.z) > .6) this.hit('bow'); } if (c.weather.star) { c.weather.star = 0; const q = c.weather.starAt, y = c.camYaw(); if (!s.rest && (Math.sin(y) * q.x + Math.cos(y) * q.z) / Math.hypot(q.x, q.z) > .72 && c.pitch() < .12) this.hit('wish'); } }
    if ((this.wait -= dt) < 0 && this.q.length && !s.panel && !s.open && !s.rest && !c.combo() && !s.fish.on && document.getElementById('card').hidden) { const id = this.q.shift(), d = DEEDS.find(q => q.id === id); this.wait = 9; s.slip(stamp(d), d.name); s.diary.news = true; c.sound.chime(.10); s.save(); }
  }
  page(el) {
    const n = this.count, h = document.createElement('p'), b = document.createElement('div'), l = document.createElement('ul'); h.textContent = n ? `Hard to believe, but true: ${n} of ${DEEDS.length}` : 'Things nobody at home will believe. None so far, but the day is young.'; b.className = 'bar'; b.innerHTML = `<i style="width:${n / DEEDS.length * 100}%"></i>`; l.className = 'deeds';
    for (const d of [...DEEDS].sort((a, b) => !!this.got[b.id] - !!this.got[a.id] || (this.got[b.id] || 0) - (this.got[a.id] || 0))) { const on = this.got[d.id], e = document.createElement('li'), t = document.createElement('span'), m = document.createElement('small'), o = !on && d.of?.(this.s); e.className = on ? '' : 'un'; e.innerHTML = stamp(d, !!on); t.textContent = d.name; m.textContent = (on ? d.text : d.hint) + (o ? ` (${Math.min(o[0], o[1])} of ${o[1]})` : ''); e.append(t, m); l.append(e); } el.replaceChildren(h, b, l);
  }
  data() { return { g: this.got, n: Object.fromEntries(Object.entries(this.n).map(([k, v]) => [k, Math.round(v)])), d: this.dish }; }
  load(d, s) { if (d) { this.got = d.g || {}; this.n = d.n || {}; this.dish = d.d || []; } else for (const p of s?.diary?.pages || []) { const L = p.log || {}; for (const k of ['jump', 'pet', 'crab', 'thrown', 'bite']) if (L[k]) this.n[k] = (this.n[k] || 0) + (Array.isArray(L[k]) ? L[k].length : +L[k] || 0); if (L.foal) this.n.foal = 1; for (const q of L.dish || []) if (!this.dish.includes(q)) this.dish.push(q); } }
}
