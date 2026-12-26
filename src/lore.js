// Ida's pages. She lived here sixty years ago, with a white mare, and left a page wherever she liked to sit.
// Read together they say what the whole game is about: when it pulls, give. What stays with the gate open is yours.
import { addLOD } from './world.js';
import * as THREE from 'three';
import { height, noise } from './island.js';
import { mergeVertices } from '../lib/utils/BufferGeometryUtils.js';
const smooth = g => { g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); return g; };
const $ = id => document.getElementById(id);
export const PAGES = [
  { id: 'home', head: 'Day 1, I think', text: 'The boat is gone and the pump works. I have a roof with most of its holes in the right places, one white mare who will not come near me, and more rope than sense. Tomorrow I catch her.' },
  { id: 'arch', head: 'Day 9', text: 'I caught her and she broke the rope. I caught her again and she broke it again. The third time I was too tired to pull, so I held my end and sat down. She walked over to see what was wrong with me.' },
  { id: 'falls', head: 'Day 31', text: 'I have worked it out, and I am writing it down so I cannot pretend I did not know. When she pulls, give. When she is quiet, ask. That is all there is to it. I wish someone had told me before I was married.' },
  { id: 'stones', head: 'Day 60', text: 'There were people here long before me. They cut one line in every stone, round and round to the middle, and it never crosses itself. I walked it with the mare. It takes exactly as long as it takes to stop being angry.' },
  { id: 'bones', head: 'First winter', text: 'A whale came ashore and I could not push it back. I sat with it all night and sang, badly. Some things cannot be saved. It still matters that you came.' },
  { id: 'temple', head: 'The far end', text: 'Somebody built a house out here for a god, and he was the god of horses. I had that from a schoolbook and never thought I would need it. Sailors used to ask him for calm water. I only asked him to keep an eye on the mare.' },
  { id: 'light', head: 'First summer', text: 'Somebody kept a light here before me. His book is all weather, one line a day, and after one of the lines there is no more weather. I have cleaned the glass for him. I have not lit it. I would not know who I was expecting.' },
  { id: 'boat', head: 'Day 212', text: 'I am building a boat. It has a very good front. Whenever the back is nearly done I find a plank that could be better, and I take it off again. The mare watches me do it. I believe she has known for some time.' },
  { id: 'top', head: 'Day 400 and something', text: 'I stacked wood up here to call a ship. Then a ship came, and I noticed I had my back to it. I was looking for the mare. I let the fire burn down. I have never been sorry, and on bad days I have tried.' },
  { id: 'rim', head: 'To whoever is reading this with singed eyebrows', text: 'The mountain is not wicked. It is old, and it holds everything in. Bring it flowers. There is no magic in it. It is only that somebody climbed all the way up here to ask how it was.' },
  { id: 'last', head: 'For the next one', text: 'The mare had a foal, and the foal had foals, and they are all hers and none of them are mine. If a white one comes to look at you in the night, leave the rope slack and the gate open. What stays, stays. That is how you know it is yours.' },
];
export class Lore {
  constructor(s) { this.s = s; this.read = {}; this.spots = []; $('pageX').onclick = $('pageOk').onclick = () => this.shut(); }
  /** a folded page under a stone; called once the landmarks and the Lookout's top are known */
  lay(top) {
    const P = this.s.c.sights.spots, at = { home: [P.home.gift.x - .55, P.home.gift.z + .15, .02], top: [top.x + 2.4, top.z + 1.6], rim: [Math.cos(.83) * 14.6, Math.sin(.83) * 14.6] }; for (const id of ['arch', 'falls', 'stones', 'bones', 'temple']) { const g = P[id === 'falls' ? 'cave' : id].gift, a = { arch: 2.2, falls: 2.6, stones: 1.2, bones: 3.4, temple: 1.1 }[id]; at[id] = [g.x + Math.cos(a) * 1.25, g.z + Math.sin(a) * 1.25]; }
    at.light = this.s.c.sights.light.out(-3.5, 3.7); at.boat = this.s.c.sights.boat.out(-4.0, -1.75);
    const paper = new THREE.PlaneGeometry(.30, .40, 6, 6).rotateX(-Math.PI / 2), p = paper.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .02 + .035 * Math.max(0, Math.abs(p.getX(i)) - .06) * 6 + .012 * Math.sin(p.getZ(i) * 18)); paper.computeVertexNormals(); const pm = new THREE.MeshStandardMaterial({ color: '#cdb98c', roughness: .95, side: THREE.DoubleSide, emissive: '#6b5a34', emissiveIntensity: .10 }), sg = (() => { const g = new THREE.IcosahedronGeometry(.085, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .82 + .42 * noise(p.getX(i) * 16 + 3, p.getY(i) * 16 + p.getZ(i) * 21 + 7); p.setXYZ(i, p.getX(i) * k * 1.3, p.getY(i) * k * .62, p.getZ(i) * k); } return smooth(g).translate(.02, .055, -.02); })(), sm = new THREE.MeshStandardMaterial({ color: '#7d7265', roughness: 1 });
    for (const id in at) { const [x, z] = at[id], G = new THREE.Group(), a = new THREE.Mesh(paper, pm), b = new THREE.Mesh(sg, sm); a.castShadow = b.castShadow = a.receiveShadow = true; G.add(a, b); const F = this.s.c.sights.floor, y = id === 'home' ? P.home.gift.y : height(x, z) + .03; G.position.set(x, y, z); if (id === 'home') G.rotation.y = x * 7 % 6; else { const e = .22, n = new THREE.Vector3(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize(); G.position.y = height(x, z) + .012; G.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), x * 7 % 6)); } if (id !== 'home') G.scale.setScalar(1.5); this.s.group.add(G); addLOD({ x, z, r: 0, near: [...G.children], d: 110 }); this.spots.push({ id, x, z, G }); } this.hide();
  }
  hide() { for (const q of this.spots) q.G.visible = !this.read[q.id]; }
  get count() { return PAGES.filter(p => this.read[p.id]).length; }
  actions(near) { for (const q of this.spots) if (!this.read[q.id]) near(q.x, q.z, 2.1, 'Read the page', () => { this.read[q.id] = 1; this.hide(); this.s.log('page'); this.s.dirty = true; this.s.save(); this.open(q.id, true); }); }
  open(id, fresh) {
    const s = this.s, i = PAGES.findIndex(p => p.id === id), P = PAGES[i]; if (s.panel && s.panel !== 'page') s.closePanel(); if (s.open) s.toggle(false); s.panel = 'page'; s.c.input.frozen = true; $('pageH').textContent = P.head; $('pageT').textContent = P.text; $('pageN').textContent = fresh ? `Page ${this.count} of ${PAGES.length}, in somebody else's hand` : `Ida's pages, ${i + 1} of ${PAGES.length}`; $('pageOk').textContent = fresh ? 'Keep it in my diary' : 'Close'; $('page').hidden = false; s.c.sound.rustle(); $('pageOk').focus({ preventScroll: true }); this.after = fresh ? this.after : null;
  }
  /** the same sheet of paper, for a letter */
  letter(head, text, note, then) { const s = this.s; if (s.panel) s.closePanel(); if (s.open) s.toggle(false); s.panel = 'page'; s.c.input.frozen = true; $('pageH').textContent = head; $('pageT').textContent = text; $('pageN').textContent = note; $('pageOk').textContent = then ? 'Put it in my diary' : 'Close'; document.querySelector('#page .sig').textContent = 'Mother'; $('page').hidden = false; s.c.sound.rustle(); $('pageOk').focus({ preventScroll: true }); this.after = then; }
  shut() { document.querySelector('#page .sig').textContent = 'Ida'; $('page').hidden = true; this.s.panel = null; this.s.c.input.frozen = false; this.s.c.sound.rustle(); const f = this.after; this.after = null; f?.(); }
  data() { return Object.keys(this.read); } load(l) { for (const k of l || []) this.read[k] = 1; }
}
