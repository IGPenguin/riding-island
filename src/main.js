import * as THREE from 'three';
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { height, offshore, shoreR, waterY, wavePhase, smooth as ss, sky, POND_Y, fresh, share } from './island.js';
import { makeOcean, makePonds } from './ocean.js';
import { thin, makeGround, makePalms, makeScatter, makeShells, makeIslets, wind, windAt } from './world.js';
import { uMid, pathAt } from './shade.js';
import { Weather } from './weather.js';
import { makeSky } from './sky.js';
import { Post } from './post.js';
import { makeGrass } from './grass.js';
import { Survival, cyl, box, woodMat, stoneMat } from './survival.js';
import { Sights } from './sights.js';
import { makeRoom } from './cave.js';
import { Wildlife } from './wildlife.js';
import { Volcano } from './volcano.js';
import { Hud } from './hud.js';
import { Pace } from './pace.js';
import { edges, fullButton } from './screen.js';
import { Animals } from './animals.js';
import { Horse } from './horse.js';
import { HORSES } from './genes.js';
import { grassAt } from './world.js';
import { Rider } from './rider.js';
import { ICON, iconFor } from './icons.js';
import { migrate, WORLD } from './migrate.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { Particles, Prints, Floaties, Rope, Contact, Rings } from './effects.js';
import { makeFlora } from './flora.js';

const V = THREE.Vector3, $ = id => document.getElementById(id), clamp = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp, lerp = THREE.MathUtils.lerp;
const angle = (a, b) => { let d = (b - a) % 6.28318; return d > Math.PI ? d - 6.28318 : d < -Math.PI ? d + 6.28318 : d; };
const store = { get(k, d) { try { return localStorage.getItem('riding-island.' + k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('riding-island.' + k, v); } catch { } } };
const TEST = /[?&]test/.test(location.search), TEST_CAM = /[?&]still/.test(location.search);
const touch = matchMedia('(pointer:coarse)').matches;

// ---- renderer & light --------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: TEST });
renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); surv?.save(); toast('The picture was lost. Reloading…', 9000); setTimeout(() => location.reload(), 1200); });
let dpr = Math.min(devicePixelRatio, touch ? 1.75 : 2); renderer.setPixelRatio(dpr);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(52, 1, .12, 3500);
const sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(touch ? 1536 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035;
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 160 }); const hemi = new THREE.HemisphereLight('#fff', '#a08a60', .5); scene.add(sun, sun.target, hemi); scene.fog = new THREE.FogExp2('#fff', .0016);
const skyMesh = makeSky(); scene.add(skyMesh); const weather = new Weather(renderer, scene, sun, hemi, skyMesh), post = new Post(renderer); post.sky = weather;

// ---- state ---------------------------------------------------------------------
const input = new Input($('view'), $('stick')), sound = new Sound(), rider = new Rider(), fx = new Particles(), prints = new Prints(), rings = new Rings(), solids = [];
const wv = wind.uWind.value;
let ui, volcano, contact, sights, wild, surv, grass, animals, horse, herd = [], pool = [], friend = null, trail, logs = [], shells, floaties, rope, t = 0, playing = false, mode = 'ride', trans = null, camYaw = 0, camPitch = .22, camDist = 6.4, zoom = 1, lookT = 0, found = 0, camPos = new V(), camAim = new V(), shake = 0, combo = null;
const G = window.__game = { get horse() { return horse; }, get herd() { return herd; }, rider, input, scene, camera, renderer, get mode() { return mode; }, get combo() { return combo; }, get rope() { return rope; }, get logs() { return logs; }, get shells() { return shells; }, V };

const toast = (m, ms = 2600) => { const e = $('toast'); e.firstElementChild.textContent = m; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), ms); };
const surfaceAt = (x, z) => { const s = offshore(x, z), a = Math.atan2(z, x), h = height(x, z); if (fresh(x, z) < 1 && h < POND_Y) return { water: POND_Y, h }; if (s > -13) return { water: waterY(x, z, t), h }; return { water: -99, h }; };

function onHoof(H, main) {
  return (p, i, v) => {
    const { water, h } = surfaceAt(p.x, p.z), d = water - h, near = p.distanceTo(camera.position), vol = main ? 1 : clamp(1 - near / 32, 0, 1) * .6; if (!main && near > 40) return;
    const dir = new V(Math.sin(H.yaw), 0, Math.cos(H.yaw));
    if (d > .03) { if (d < 1.2) { fx.splash(p.x, water, p.z, dir, v, Math.min(1, d * 3 + .3)); rings.add(p.x, p.z, .42 + v * .05, .9, 1.1); } sound.hoof('water', v, vol); }
    else { const beach = h < 1.9 || offshore(p.x, p.z) > -32; if (beach) { prints.add(p.x, h, p.z, H.yaw, h < .55); if (h > .5 && v > 2) { fx.sand(p.x, h, p.z, dir, v); if (v > 5 && weather.wet < .3) fx.dust(p.x, h, p.z, dir, v * .7); } } else { const dry = Math.max(pathAt(p.x, p.z), share('dune', p.x, p.z), share('high', p.x, p.z), Math.hypot(p.x, p.z) < 80 ? .8 : 0); if (dry > .3 && v > 2 && weather.wet < .3) fx.dust(p.x, h, p.z, dir, v * dry); else if (v > 4) fx.turf(p.x, h, p.z, dir, v); } sound.hoof(beach ? 'sand' : 'turf', v, vol); }
    if (main && v > 6) { shake = Math.min(shake + .1, .25); input.rumble(.18, 60); }
  };
}

// ---- moving a horse: weight, slopes, water drag, swimming, jumps ------------------
function driveHorse(H, dt, want, dir, opt = {}) {
  const { water, h } = surfaceAt(H.pos.x, H.pos.z), depth = Math.max(0, water - h); H.depth = depth;
  if (dir !== null && want > .3 && !H.ridden && !H.lead) dir = around(H, dir, dt); const drag = 1 - .62 * ss(.25, 1.25, depth); H.swim = damp(H.swim || 0, depth > 1.42 && !H.air ? 1 : 0, 5, dt); if (H.swim > .5) want = Math.min(want, surv?.flags.favour ? 3.4 : 2.3);
  if (dir !== null) { const dA = angle(H.yaw, dir), agile = lerp(2.2, 1.05, ss(2, 11, H.speed)) * (H.air ? .15 : 1); const tr = clamp(dA * 3.2, -agile, agile); H.turn = damp(H.turn, tr, 7, dt); if (Math.abs(dA) > 1.7) want = Math.min(want, 2.2); } else H.turn = damp(H.turn, 0, 6, dt);
  H.yaw += H.turn * dt; want *= drag; const acc = want > H.speed ? lerp(3.4, 2.4, H.speed / 12) * (opt.boost || 1) : (want < .1 ? 5.2 : 3.6); if (!H.air) H.speed += clamp(want - H.speed, -acc * dt * (1 + depth * 1.5), acc * dt); H.speed = Math.max(0, H.speed);
  const ox = H.pos.x, oz = H.pos.z; H.pos.x += Math.sin(H.yaw) * H.speed * dt; H.pos.z += Math.cos(H.yaw) * H.speed * dt; if (hot(H.pos, ox, oz)) { if (H === horse && H.speed > .6) { sound.snort(); if (!(hot.t > t)) { hot.t = t + 4; toast('Too hot! The horse will not go near it.'); } } H.speed *= .2; H.goal = null; }
  // surf shoves toward the beach as a crest passes, currents keep you by the island
  const s = offshore(H.pos.x, H.pos.z), r = Math.hypot(H.pos.x, H.pos.z) || 1; if (s > 2 && depth > .3) { const crest = Math.max(0, water) * ss(.3, 1.2, depth); const push = crest * 1.5 + (s > 44 ? (s - 44) * .6 : 0); H.pos.x -= H.pos.x / r * push * dt; H.pos.z -= H.pos.z / r * push * dt; }
  for (const o of solids) { const dx = H.pos.x - o.x, dz = H.pos.z - o.z; if (Math.abs(dx) > 5 || Math.abs(dz) > 5) continue; for (const f of [.75, .08, -.6]) { const px = dx + Math.sin(H.yaw) * f, pz = dz + Math.cos(H.yaw) * f, d = Math.hypot(px, pz), m = o.r + .42; if (d < m) { H.pos.x += px / d * (m - d); H.pos.z += pz / d * (m - d); if (H.speed > 2.5) H.speed *= 1 - 2.5 * dt; } } }
  for (const o of herd) if (o !== H) { const dx = H.pos.x - o.pos.x, dz = H.pos.z - o.pos.z, d = Math.hypot(dx, dz) || 1; if (d < 1.7) { H.pos.x += dx / d * (1.7 - d) * .5; H.pos.z += dz / d * (1.7 - d) * .5; } }
  if (!(H === horse && mode === 'ride') && !H.air) surv.ranch.block(H.pos, .55 * H.size + .1);
  // four-point ground fit
  const fx_ = Math.sin(H.yaw), fz = Math.cos(H.yaw), hf = height(H.pos.x + fx_ * .55, H.pos.z + fz * .55), hb = height(H.pos.x - fx_ * .7, H.pos.z - fz * .7); let gy = (hf + hb) / 2;
  const s2 = surfaceAt(H.pos.x, H.pos.z), float = s2.water - 1.42; const afloat = float > gy; const target = Math.max(gy, float);
  if (H.air) { H.vy -= 14 * dt; H.pos.y += H.vy * dt; if (H.pos.y <= target && H.vy < 0) { H.air = false; H.pos.y = target; if (afloat || H.depth > .5) { fx.burst(H.pos.x, s2.water, H.pos.z, 34); sound.burst(900, .5, .4, 'bandpass', .5, 300); } else sound.thud(); if (H === horse) { shake = .5; input.rumble(.5, 120); } H.vy = 0; } }
  else if (afloat) { H.vy += ((target - H.pos.y) * 26 - H.vy * 5) * dt; H.pos.y += H.vy * dt; H.pos.y = Math.max(H.pos.y, gy); } // buoyancy: a damped spring on the wave surface
  else { H.pos.y = damp(H.pos.y, target, 16, dt); H.vy = 0; }
  const slope = H.ground = Math.atan2(hb - hf, 1.25); H.pitch = damp(H.pitch, H.air ? clamp(-H.vy * .055, -.32, .30) : H.swim > .5 ? -.10 + H.vy * -.1 : slope * .85, H.air ? 6 : 8, dt); H.roll = damp(H.roll, clamp(-H.turn * H.speed * .017, -.24, .24), 5, dt);
  if (H === horse && mode === 'ride' && input.mode === 'touch' && !input.cruise && H.speed > 5 && !surv.flags.cruise && (H.longT = (H.longT || 0) + dt) > 22) { surv.flag('cruise'); toast('Long ride? Slide the stick far up and let go: your horse keeps going', 5200); } if (input.cruise && !surv.flags.cruise) surv.flag('cruise');
  if (H.swim > .3 && (H.ringT = (H.ringT || 0) - dt) < 0) { H.ringT = .34 - Math.min(.18, H.speed * .06); rings.add(H.pos.x - fx_ * .2, H.pos.z - fz * .2, 1.15 + H.speed * .25, .9, 1.7); }
  if (H.swim > .3 && Math.random() < .25 + H.speed * .1) fx.splash(H.pos.x + fx_ * .8, s2.water, H.pos.z + fz * .8, new V(fx_, 0, fz), 1.6, .4);
}
/** a loose horse looks where it is going: round trees and rocks, along the water's edge, not up a cliff */
function around(H, dir, dt) {
  if ((H.lookT = (H.lookT || 0) - dt) > 0) return dir + (H.dodge || 0); H.lookT = .18 + Math.random() * .1; const x = H.pos.x, z = H.pos.z, h0 = height(x, z), L = 3.2 + H.speed * .75, near = [], deep = offshore(x, z) > -4 || fresh(x, z) < 1.2; for (const o of solids) if (Math.abs(o.x - x) < L + 2 && Math.abs(o.z - z) < L + 2) near.push(o);
  const cost = a => { const s = Math.sin(a), c = Math.cos(a); let k = 0; for (const o of near) { const f = (o.x - x) * s + (o.z - z) * c; if (f > 0 && f < L + o.r && Math.abs((o.x - x) * c - (o.z - z) * s) < o.r + .75) k = Math.max(k, 3 - f / L); } for (const e of [.5, 1]) { const X = x + s * L * e, Z = z + c * L * e; if (!deep && (offshore(X, Z) > -4 || fresh(X, Z) < 1.2)) k += 2; if (Math.abs(height(X, Z) - h0) > L * e * .8) k += 1.5; } return k; };
  let b = 0, bc = cost(dir); if (bc > 0) for (const a of [.4, .8, 1.25, 1.8]) for (const q of (H.dodge || 0) < 0 ? [-a, a] : [a, -a]) { const c = cost(dir + q) + a * .5; if (c < bc - .01) { bc = c; b = q; } } H.dodge = b; return dir + b;
}
/** a tremor: wild horses bolt, birds go up, and coconuts come down */
function startle(m) { for (const H of herd) if (H.wild && !H.lead && !(combo?.target === H)) H.scare = 1.5 + m * 3; for (const b of animals.parrots) if (Math.random() < .6) b.t = -1; if (m > .28 && mode !== 'trans') { const me = mePos(), T = solids.filter(o => o.tree && !o.tree.cut && Math.hypot(o.x - me.x, o.z - me.z) < 16 && Math.hypot(o.x - me.x, o.z - me.z) > 2); for (let i = 0; i < Math.min(2, T.length); i++) { const o = T[(Math.random() * T.length) | 0]; surv.dropNut(o.x + (Math.random() - .5) * 2.4, o.z + (Math.random() - .5) * 2.4, 4.5); } } input.rumble(.5, 500); }
/** nobody walks on lava: back a step, and a word about it */
function hot(p, ox, oz) { if (p.x * p.x + p.z * p.z > 9000 || !volcano?.tooHot(p.x, p.z, .4)) return false; if (volcano.tooHot(ox, oz, .4)) { const l = Math.hypot(p.x, p.z) || 1, a = Math.atan2(p.z, p.x) + .05; p.x = Math.cos(a) * (l + .4); p.z = Math.sin(a) * (l + .4); } else { p.x = ox; p.z = oz; } return true; }
/** a snake underfoot: the horse goes up and away from it */
function spook(s) { const H = horse; if (H.air || H.swim > .5) return; H.speed = Math.min(H.speed, .6); if (H.rearT < 0) H.rear(); sound.whinny(.9); input.rumble(.6, 220); shake = .4; H.yaw += angle(H.yaw, Math.atan2(H.pos.x - s.p.x, H.pos.z - s.p.z)) * .35; toast('Snake! Give it room.'); surv.log('snake'); }
function jump(H) { if (H.air || H.swim > .5) return false; if (H.speed < 1.2) { if (H.rearT < 0) { H.rear(); if (H.rearT >= 0) { sound.whinny(); if (H === horse) { input.rumble(.4, 250); surv.log('rear'); } } } return true; } H.air = true; H.vy = 4.3 + Math.min(H.speed, 11) * .12; sound.burst(300, .2, .2); return true; }
/** driftwood and fallen palms: the player has to jump, loose horses hop over by themselves */
function hurdles(H, ridden) {
  const fx_ = Math.sin(H.yaw), fz = Math.cos(H.yaw);
  for (const L of logs) {
    const half = L.userData.half; if (Math.abs(L.position.x - H.pos.x) + Math.abs(L.position.z - H.pos.z) > half * 1.5 + 6) continue;
    const F = L.userData.fence; if (F && (F.open || (!ridden && !(H.comeT > 0)))) continue; if (F && !ridden) H.speed = Math.max(H.speed, 3.4); const c = L.worldToLocal(new V().copy(H.pos)), f = L.worldToLocal(new V(H.pos.x + fx_ * 1.0, H.pos.y, H.pos.z + fz * 1.0)), v = L.userData;
    if (!ridden) { if (!H.air && H.speed > 2 && Math.abs(f.x) < half && Math.abs(f.z) < 1.1 && Math.abs(f.z) < Math.abs(c.z)) jump(H); continue; }
    const over = Math.abs(c.x) < half && Math.abs(c.z) < .5; if (over && H.air && !v.done) { v.done = t; sound.chime(.12); L.userData.built && surv.flag('cleared'); surv.log('jump'); toast(L.userData.fence ? 'Over the fence!' : L.userData.built ? 'Clear round!' : half > 3 ? 'Over the palm!' : 'Clean jump!', 1300); } if (v.done && t - v.done > 3) v.done = 0;
    if (H.air || H.swim > .5) continue; const n = new V(0, 0, 1).transformDirection(L.matrixWorld);
    if (Math.abs(f.x) < half && Math.abs(f.z) < .38 && Math.abs(c.z) > .38) { const s = Math.sign(c.z), e = s > 0 ? .38 - f.z : -.38 - f.z; H.pos.x += n.x * e; H.pos.z += n.z * e; if (H.speed > 3) sound.snort(); H.speed = Math.min(H.speed, .8); }
    else if (over) { const e = (Math.sign(c.z) || 1) * .5 - c.z; H.pos.x += n.x * e * .2; H.pos.z += n.z * e * .2; }
  }
}
const localWind = H => { const w = windAt(H.pos.x, H.pos.z, t), c = Math.cos(H.yaw), s = Math.sin(H.yaw), l = Math.hypot(wv.x, wv.z), wx = wv.x / l * w, wz = wv.z / l * w; const rx = wx - s * H.speed * .16, rz = wz - c * H.speed * .16; return new V(rx * c - rz * s, 0, rx * s + rz * c); };

// ---- wild herd ---------------------------------------------------------------------
function pickSpot(H) { H.wait = 0; const o = H.home || H.pos; for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (i < 7 ? 26 : 46), x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r; if (offshore(x, z) < -7 && fresh(x, z) > 3 && (i > 9 || grassAt(x, z) > .3) && !solids.some(o => Math.abs(o.x - x) < o.r + 1.8 && Math.abs(o.z - z) < o.r + 1.8)) { H.goal = new V(x, 0, z); return; } } H.goal = new V(o.x, 0, o.z); }
const toward = (H, p) => Math.atan2(p.x - H.pos.x, p.z - H.pos.z);
function wildAI(H, dt, me, loud) {
  const d = Math.hypot(H.pos.x - me.x, H.pos.z - me.z); let want = 0, dir = null; H.scare = Math.max(0, (H.scare || 0) - dt);
    if (d < 9 + loud * 6 && !H.scare) { H.scare = 2.6 + Math.random() * 1.6; if (d < 8) sound.snort(); } if (!H.scare && d < 60) for (const o of herd) if (o !== H && o.wild && o.scare > 1.6 && Math.hypot(o.pos.x - H.pos.x, o.pos.z - H.pos.z) < 24) { H.scare = 1.1 + Math.random() * .4; break; } // fright spreads
  if (H.scare) { const away = Math.atan2(H.pos.x - me.x, H.pos.z - me.z), s = offshore(H.pos.x, H.pos.z); H.watch = 2.5 + Math.random() * 3; let sx = Math.sin(away) * 1.6, sz = Math.cos(away) * 1.6; for (const o of herd) if (o !== H && o.scare && Math.hypot(o.pos.x - H.pos.x, o.pos.z - H.pos.z) < 20) { sx += Math.sin(o.yaw) * .5; sz += Math.cos(o.yaw) * .5; } dir = s > -7 ? Math.atan2(-H.pos.x, -H.pos.z) + (angle(Math.atan2(-H.pos.x, -H.pos.z), away) > 0 ? 1.1 : -1.1) : Math.atan2(sx, sz); want = d < 16 ? 8.2 : 4; H.graze = damp(H.graze, 0, 8, dt); H.goal = null; }
  else if (d < 22 && loud > .5) { H.graze = damp(H.graze, 0, 4, dt); if (d < 17) dir = toward(H, me); }
  else if (H.watch > 0 && d < 45) { H.watch -= dt; H.graze = damp(H.graze, 0, 4, dt); dir = toward(H, me); } // it stops, turns and looks back at you
  else { if (!H.goal) pickSpot(H); const g = Math.hypot(H.goal.x - H.pos.x, H.goal.z - H.pos.z); if (g > 3 && H.wait <= 0) { want = g > 30 ? 3.2 : 1.3; dir = toward(H, H.goal); H.graze = damp(H.graze, 0, 4, dt); H.stuck = (H.stuck || 0) + dt; if (H.stuck > 40) { H.stuck = 0; pickSpot(H); } } else { H.stuck = 0; if (H.wait <= 0) H.wait = 18 + Math.random() * 26; H.wait -= dt; H.graze = damp(H.graze, H.turf ? 1 : 0, 1.4, dt); if ((H.nib = (H.nib ?? 4 + Math.random() * 6) - dt) < 0) { if (H.nib < -1.7) { H.nib = 4 + Math.random() * 8; H.nibA = (Math.random() - .5) * 1.2; } else if (H.turf) { want = .42; dir = H.yaw + (H.nibA || 0) * .4; } } /* a few steps on, nose in the grass */ if (H.wait <= 0) pickSpot(H); } }
  driveHorse(H, dt, want, dir);
}
function comeAI(H, dt, me) {
  const d = Math.hypot(H.pos.x - me.x, H.pos.z - me.z); H.graze = damp(H.graze, 0, 5, dt); H.comeT -= dt; if (d < 2.7) { H.comeT = 0; H.arrived = 7; sound.snort(); if (H === horse) toast(`${H.name} is here`); }
  driveHorse(H, dt, d < 2.7 ? 0 : d > 16 ? 10 : d > 7 ? 4 : 1.9, toward(H, me), { boost: 1.4 });
}

// ---- lasso and breaking in -----------------------------------------------------------
const ropeHand = new V(), neckP = new V();
const neckOf = H => surv.leads.neck(H), isGoat = H => !H.neck;
/** the best animal to throw at: wild horses first, then goats, then your own */
function target() { const me = mePos(); let best = null, bs = 1e9, nearest = 1e9; for (const H of [...herd, ...animals.goats]) { if (!surv.leads.can(H) || H === horse && mode === 'ride' || H.neck && H.wild && H.calmed > 0 || H.pen && H.neck && H.tame) continue; const d = Math.hypot(H.pos.x - me.x, H.pos.z - me.z); if (d > 24 || (H.tame || H.friend) && d < 3.4) continue; const a = Math.abs(angle(camYaw, Math.atan2(H.pos.x - me.x, H.pos.z - me.z))); nearest = Math.min(nearest, d); const k = d + a * 9 + (isGoat(H) ? 2.5 : H.tame ? 6 : 0); if (d < 19 && a < .95 && k < bs) { bs = k; best = H; } } return [best, nearest]; }
function throwLasso() {
  if (!surv.items.lasso) return toast('You need a rope. Search the shipwreck up the beach.');
  if (mode === 'trans' || combo || surv.ranch.mode) return; if (surv.leads.active.length > 2) return toast('Three on a rope is plenty'); const [best, nearest] = target();
  combo = { type: 'swing', t: 0, target: best, power: 0 }; if (!best) toast(nearest > 19 ? 'Nothing in range. Get within 15 metres.' : 'Face the animal to throw');
}
let ropeDraw = null; // ropes are drawn at the end of the frame, once hands and necks are where they belong
function endCombo(msg) { combo = null; ropeDraw = null; rope.hide(); $('meter').hidden = true; if (msg) toast(msg, 3400); }
function meter(label, v, danger, hint) { $('meter').hidden = false; $('mLabel').textContent = label; $('mBar').style.width = clamp(v, 0, 1) * 100 + '%'; $('mRisk').style.width = clamp(danger, 0, 1) * 100 + '%'; $('mHint').textContent = hint; $('meter').classList.toggle('hot', danger > .65); }
const K = (key, pad, tch) => input.mode === 'pad' ? pad : input.mode === 'touch' ? tch : key;
function updateCombo(dt) {
  if (!combo) return; const c = combo; c.t += dt; rider.hand(c.type === 'rope' ? 1 : 0, ropeHand);
  if (c.type === 'swing') {
    if (Math.floor(c.t * 2.2) !== Math.floor((c.t - dt) * 2.2)) sound.swish(); ropeDraw = () => rope.swing(rider.hand(0, ropeHand).clone().add(new V(0, .30, 0)), ropeHand, c.t, surv.hands.coilAt());
    if (c.t > .95) { sound.swish(); c.type = 'fly'; c.t = 0; c.from = ropeHand.clone().add(new V(0, .5, 0)); const y = mode === 'ride' ? horse.yaw : rider.yaw; c.to = c.target ? neckOf(c.target) : new V(c.from.x + Math.sin(camYaw ?? y) * 11, 0, c.from.z + Math.cos(camYaw ?? y) * 11); if (!c.target) c.to.y = height(c.to.x, c.to.z) + .1; c.dur = .30 + c.from.distanceTo(c.to) * .032; }
  } else if (c.type === 'fly') {
    if (c.target) { const n = neckOf(c.target), lead = 3.4 * dt, d = n.clone().sub(c.to); c.to.addScaledVector(d, Math.min(1, lead / (d.length() + 1e-4) * 1.0 + dt * 3)); }
    const k = Math.min(1, c.t / c.dur), p = c.from.clone().lerp(c.to, k); p.y += Math.sin(k * Math.PI) * (1 + c.dur); ropeDraw = () => rope.loop(rider.hand(0, ropeHand), p, .55 + .25 * Math.sin(k * 3.14), t, surv.hands.coilAt());
    if (k >= 1) { const hit = c.target && neckOf(c.target).distanceTo(c.to) < 1.5; if (hit && (c.target.tame || isGoat(c.target) && c.target.friend)) { const T = c.target; endCombo(null); if (surv.leads.take(T)) { isGoat(T) ? sound.bleat(T.kid, .6) : sound.snort(); toast(`${isGoat(T) ? 'The goat' : T.name} is on the rope. Lead on!`); } } else if (hit) { combo = { type: 'rope', t: 0, target: c.target, calm: isGoat(c.target) ? .25 : 0, strain: .1, bolt: 0, next: isGoat(c.target) ? .9 : 1.4 }; c.target.scare = 0; c.target.graze = 0; sound.snort(); sound.chime(-.3); input.rumble(.6, 200); toast(isGoat(c.target) ? 'Got the goat! Reel it in.' : 'Got it! Hold on.'); if (!isGoat(c.target)) surv.flag('roped'); } else { endCombo(c.target ? 'Missed. Try from closer, or while it grazes.' : null); if (c.target) c.target.scare = 3; } }
  } else if (c.type === 'rope') {
    const H = c.target, me = mePos(), n = neckOf(H), d = Math.hypot(H.pos.x - me.x, H.pos.z - me.z); c.next -= dt; if (c.next <= 0) { c.bolt = c.bolt > 0 ? 0 : 1; c.next = c.bolt ? 1.1 + Math.random() * 1.0 : 1.7 + Math.random() * 1.4 + c.calm; if (c.bolt) { isGoat(H) ? sound.bleat(H.kid, .7) : sound.snort(); if (!isGoat(H) && Math.random() < .55) H.rear(); } }
    const pull = input.pull; const away = Math.atan2(H.pos.x - me.x, H.pos.z - me.z) + Math.sin(c.t * .8) * .7;
    const gk = isGoat(H) ? 1 : 0; if (pull) { c.strain += (c.bolt ? (surv.has_('steady') || gk ? .36 : .62) : -.10) * dt; c.calm += (c.bolt ? .02 + gk * .10 : .155 + gk * .33) * (surv.boons.has('stones') ? 1.4 : 1) * dt; } else { c.strain -= .42 * dt; c.calm -= (c.bolt ? .0 : .02) * dt; }
    c.strain = Math.max(0, c.strain); c.calm = clamp(c.calm, 0, 1); let want = c.bolt ? 5.4 * (1 - c.calm * .5) : (d > 9 ? 0 : .5), dir = c.bolt ? away : (pull ? toward(H, me) : away); if (pull && !c.bolt) want = d > 4.5 ? 1.5 : 0; if (H.rearT >= 0) want = 0; H.graze = 0; if (gk) H.hand = { want: want * .8, dir }; else driveHorse(H, dt, want, dir);
    const L = 13; if (d > L) { const e = d - L, ux = (H.pos.x - me.x) / d, uz = (H.pos.z - me.z) / d; H.pos.x -= ux * e * .75; H.pos.z -= uz * e * .75; const M = mode === 'ride' ? horse : rider; M.pos.x += ux * e * .25; M.pos.z += uz * e * .25; H.speed *= 1 - 2 * dt; if (mode !== 'ride') fx.sand(me.x, me.y, me.z, new V(ux, 0, uz), 2); }
    ropeDraw = () => rope.taut(rider.hand(1, ropeHand), neckOf(H), pull ? .06 : .5 + (1 - d / L) * .9, H.yaw, gk ? .52 * H.root.scale.x : 1, rider.hand(0, new V())); meter(c.bolt ? 'It bolts: give it slack!' : 'It settles: reel it in', c.calm, c.strain, K('Hold E to pull, release when it bolts', 'Hold X to pull, release when it bolts', 'Hold the Pull button, let go when it bolts'));
    if (c.strain >= 1) { H.scare = 5; H.hand = null; sound.burst(1800, .15, .3, 'bandpass'); endCombo('The rope slipped free. Give more slack when it bolts.'); }
    else if (c.calm >= 1 && gk) { H.hand = null; endCombo(null); surv.leads.take(H); sound.chime(.1); surv.hearts({ pos: H.pos, yaw: H.yaw, low: 1 }); toast('The goat is yours to lead. Walk on, it will follow.', 3600); }
    else if (c.calm >= 1) { H.calmed = 60; surv.flag('calm'); H.speed = 0; sound.chime(); endCombo(null); surv.leads.take(H, true); toast(mode === 'ride' ? 'It trusts you a little. Lead it home, or get down and climb on.' : 'It trusts you a little. Climb on, or lead it home first.', 4600); }
  } else if (c.type === 'break') {
    const H = horse; c.drift += (Math.sin(c.t * 1.7 + c.seed) * 1.0 + Math.sin(c.t * 3.1 + c.seed * 2) * .7) * dt * (1.15 - c.t / 34) * (H.happy > 0 ? .55 : 1) * (surv.has_('steady') ? .65 : 1); c.bal += c.drift * dt * 1.5 + input.x * 2.3 * dt; c.drift *= 1 - 1.2 * dt; if (!input.x) c.bal *= 1 - .15 * dt; c.prog += dt / 11;
    c.kick = (c.kick || 0) - dt; if (c.kick <= 0) { c.kick = .62 + Math.random() * .35; H.vy = 3.1; H.air = true; H.buckS = Math.random() < .5 ? 1 : -1; sound.thud(); if (Math.random() < .4) sound.snort(); input.rumble(.7, 130); shake = .45; }
    H.buck = Math.sin(clamp(c.kick, 0, .7) / .7 * Math.PI); H.speed = damp(H.speed, 2.6, 2, dt); H.turn = Math.sin(c.t * 1.3 + c.seed) * 1.9; driveHorse(H, dt, 2.6, H.yaw + H.turn * .5); H.pitch += H.buck * .30 * dt * 9; H.roll = c.bal * .10;
    meter('Stay on!', c.prog, Math.abs(c.bal), K('Balance with A and D', 'Balance with the left stick', 'Balance with the left stick') + (c.bal > .25 ? ': lean left' : c.bal < -.25 ? ': lean right' : '')); $('tilt').hidden = false; $('tilt').firstElementChild.style.left = 50 + clamp(c.bal, -1, 1) * 46 + '%';
    if (Math.abs(c.bal) >= 1) { $('tilt').hidden = true; H.buck = 0; H.calmed = 25; surv.log('thrown'); endCombo('Thrown off! It will let you try again.'); dismount(true); H.speed = 6; H.scare = 0; }
    else if (c.prog >= 1) { $('tilt').hidden = true; H.buck = 0; H.wild = false; H.tack(); scene.add(H.reins); friend = H; H.fed = .8; input.toggleGallop = false; sound.chime(); setTimeout(() => sound.chime(.25), 380); endCombo(null); setTimeout(() => surv.nameHorse(H, H.sex === 'f' ? 'She has decided to trust you' : 'He has decided to trust you', () => { surv.log('tame', H.name); toast(`${H.name} will come when you whistle`, 4200); }), 700); fx.burst(H.pos.x, H.pos.y + 1.5, H.pos.z, 30, true); hud(); }
  }
}

// ---- mounting -------------------------------------------------------------------------
const mePos = () => mode === 'ride' ? horse.pos : rider.pos;
const nearHorse = () => { let b = null, bd = 3.1; for (const H of herd) { if (H.wild && !(H.calmed > 0) || H.age < 3) continue; const d = Math.hypot(H.pos.x - rider.pos.x, H.pos.z - rider.pos.z); if (d < bd) { bd = d; b = H; } } return b; };
/** what the big button does right now: the closest thing to use, otherwise whatever is in her hands */
const wildAhead = () => surv.tool === 'lasso' && surv.items.lasso && surv.leads.active.length < 3 ? target()[0] : null;
function doing() { if (combo || surv.toss?.on || surv.rest || surv.busy > 5 || mode === 'trans') return null; if (surv.fish?.on) return null; const A = mode === 'walk' ? surv.action() : mode === 'ride' && surv.leads.active.length ? { label: 'Let go', weak: 1, run: () => surv.leads.letGo() } : null; if (!A) return null; if (surv.tool === 'lasso' && /^(Pick|Gather|Dig|Cut|Shake|Chop the palm|Take the coconut|Offer|Come|Lead)/.test(A.label)) { const T = wildAhead(); if (T && !T.tame && !T.friend) return null; } if (surv.tool === 'rod' && mode === 'walk' && !surv.ranch.mode && surv.fish.spot() && !(A.d < 1.0 && !A.weak)) return null; return A.weak && wildAhead() ? null : A; }
/** the one to pet: your horse from the saddle when it stands, otherwise the closest horse or goat */
function petable() {
  if (combo || !playing || surv.rest || surv.busy > 5 || surv.ranch.mode || surv.aiming) return null; if (mode === 'ride') return horse.speed < 1.2 && !horse.air && horse.rearT < 0 ? horse : null; if (mode !== 'walk') return null; const p = rider.pos; let b = null, bd = 2.6;
  for (const H of herd) { if (H.wild && !(H.calmed > 0)) continue; const d = Math.hypot(H.pos.x - p.x, H.pos.z - p.z); if (d < bd) { bd = d; b = H; } } bd = Math.min(bd, 2.0); for (const g of animals.goats) { if (g.dead || !(g.friend || g.pen)) continue; const d = Math.hypot(g.pos.x - p.x, g.pos.z - p.z); if (d < bd) { bd = d; b = g; } } return b;
}
function useTool() { const k = surv.tool; if (k === 'rod') return mode === 'walk' ? surv.fish.start() : toast('Get down to fish'); if (k === 'lasso') return throwLasso(); if (k === 'bow' || surv.toss.kind) return; if (mode === 'ride') { const P = petable(); if (P) surv.pet(P); return; } surv.strike(k === 'axe' ? 'axe' : 'punch'); }
let later = null, held = 0, spent = false, verb = null; const MORE = /^(Pick|Gather|Dig|Chop|Cut|Take the (?:log|wood|palm|bamboo|coconut|planks))/;
input.onCruise = on => toast(on ? 'Going by itself. Look around to steer, move to stop' : 'You have the reins again', 2200);
function actButton(tap, dt) { // tap to act; with the bow, hold to aim and let go to shoot
  const down = input.pull; if (surv.fish.on) { surv.fish.press(tap, down, dt); spent = true; later = null; input.pull = false; return; } held = down ? held + dt : 0;
  // chopping goes on for as long as the button is held, and a tap during a blow is never lost
  if (surv.how === 'axe' && surv.target && surv.swing > 0 && (tap || held > .3)) surv.again = true; if (surv.again && !(surv.busy > 0)) { surv.again = false; const A = doing(); if (A && !(surv.swing > .2) && /^(Chop|Cut)/.test(A.label)) { surv.swing = 0; surv.action()?.run(); spent = true; input.pull = false; return; } }
  if (tap && !combo && !surv.aiming && !(surv.busy > 0)) { const A = doing(); const aimed = surv.tool === 'bow' || !!surv.toss.kind; if (A && aimed && (A.weak || /^(Pick|Gather|Dig|Cut|Shake|Chop the palm|Take the coconut|Offer|Come|Lead)/.test(A.label))) later = A; /* tap to pick up, hold to aim */ else if (A) { A.run(); spent = true; verb = MORE.exec(A.label)?.[1]; } else { later = null; spent = !aimed; useTool(); } }
  if (!down) verb = null; else if (verb && !tap && held > .45 && !combo && !surv.aiming && !(surv.busy > 0)) { const A = doing(); if (A && MORE.test(A.label)) A.run(); } // hold to go on gathering what lies around her
  if (later) { if (held > .24) later = null; else if (!down) { later.run(); later = null; spent = true; } } if (!down && !tap) spent = false; if (!combo && (spent || later)) input.pull = false;
}
function setHorse(H) { if (horse) horse.onHoof = onHoof(horse, false); horse = H; H.onHoof = onHoof(H, true); }
function mount(H) { if (H.lead) surv.leads.free(H.lead, true); if (combo && combo.type !== 'rope') return; if (combo) return; setHorse(H); H.comeT = 0; H.graze = 0; H.speed = 0; const l = new V(Math.cos(H.yaw), 0, -Math.sin(H.yaw)), side = (rider.pos.x - H.pos.x) * l.x + (rider.pos.z - H.pos.z) * l.z > 0 ? 1 : -1; mode = 'trans'; trans = { kind: 'up', t: 0, side, from: rider.pos.clone(), yaw: rider.yaw }; sound.burst(500, .25, .10); input.toggleGallop = false; hud(); }
function dismount(thrown) { if (mode !== 'ride' || (combo && !thrown)) return; const side = thrown ? (Math.random() < .5 ? 1 : -1) : 1; mode = 'trans'; const l = new V(Math.cos(horse.yaw), 0, -Math.sin(horse.yaw)), to = horse.pos.clone().addScaledVector(l, side * (thrown ? 1.9 : .52 * (horse.size || 1) + .26)); trans = { kind: 'down', t: 0, side, to, thrown }; input.toggleGallop = false; hud(); }
/** the horse you rode last comes to the whistle */
function whistle() { setTimeout(() => sound.whistle(), 220); surv.hands.whistle(); // the fingers are at her lips before the sound
  if (!friend) return toast(herd.length ? 'Something pricks up its ears, far away' : 'Only the gulls answer'); if (friend.lead) surv.leads.free(friend.lead, true); if (mode === 'ride' && horse === friend) return hearts_(); friend.comeT = 60; friend.arrived = 0; friend.to = null; if (mode !== 'ride') toast(`${friend.name} heard you`); }
const hearts_ = () => { sound.snort(); };
const seat = new THREE.Matrix4(), sm = new THREE.Matrix4(), sq = new THREE.Quaternion(), sp = new V(), ss_ = new V();

const stirrupsOf = H => H.saddle && H.stirrups ? H.stirrups.map(k => k.getWorldPosition(new V()).add(new V(0, -.005, 0))) : null;
function placeRiderOnHorse(dt) {
  const H = horse; H.backMatrix(sm); seat.makeTranslation(0, 1.63, .02).premultiply(sm); seat.decompose(sp, sq, ss_);
  const gal = ss(5, 8, H.speed), tr = ss(1.9, 2.6, H.speed) * (1 - gal); const post = tr * Math.max(0, Math.sin(H.phase * Math.PI * 2)) * .075 + gal * (.03 + .02 * Math.sin(H.phase * Math.PI * 2)) + (H.air ? .08 : 0) + H.buck * .16;
  rider.root.position.copy(sp); const e = new THREE.Euler().setFromQuaternion(sq, 'YXZ'); rider.root.rotation.set(e.x * .55 + H.pitch * .2, H.yaw, e.z * .7 + (combo?.type === 'break' ? combo.bal * -.42 : 0));
  rider.lean = damp(rider.lean || 0, clamp(gal * .75 + (H.air ? .35 : 0) + tr * .15 + (H.rearT >= 0 ? .8 : 0) - (combo?.type === 'break' ? .1 : 0), 0, 1), 5, dt); rider.ride({ lean: rider.lean, post, steer: clamp(H.turn * .35, -1, 1), t, sway: H.speed < 2 ? Math.sin(H.phase * Math.PI * 2) * .05 * Math.min(1, H.speed) : 0, stir: stirrupsOf(H), ease: rider.ease = damp(rider.ease ?? 1, combo ? 0 : Math.max(1 - ss(.2, 1.3, H.speed), ss(.3, 1.0, sp.y - H.bit(1, ss_).y)), 4, dt) });
}
function updateRider(dt) {
  if (surv.rest) { const r = surv.rest; rider.pos.set(r.x, height(r.x, r.z), r.z); rider.yaw = r.yaw; rider.speed = 0; rider.root.position.set(r.x, rider.pos.y + r.y * (1 - ss(1, 2, r.k)), r.z); rider.root.rotation.set(0, r.yaw, 0); rider.wake(r.k, t); rider.tuck(r.bag && r.k < .75); }
  else if (mode === 'ride') { placeRiderOnHorse(dt); rider.pos.copy(horse.pos); rider.yaw = horse.yaw; }
  else if (mode === 'walk') {
    const mag = Math.hypot(input.x, input.y), pulling = combo?.type === 'rope'; let want = (surv.busy > 0 ? 0 : 1) * surv.slow() * surv.leads.drag() * (surv.aiming ? .45 : 1) * mag * (input.gallop ? 4.6 : 2.0) * (pulling ? .5 : 1), { water, h } = surfaceAt(rider.pos.x, rider.pos.z), dep = Math.max(0, water - h); want *= 1 - .7 * ss(.2, 1.1, dep);
    if (mag > .08 && !surv.aiming && !(surv.busy > 0)) { const d = Math.atan2(-input.x, input.y) + camYaw; rider.yaw += clamp(angle(rider.yaw, d) * 9, -8, 8) * dt; } else if (pulling) rider.yaw += angle(rider.yaw, toward({ pos: rider.pos }, combo.target.pos)) * 5 * dt; else if (combo?.target) rider.yaw += angle(rider.yaw, toward({ pos: rider.pos }, combo.target.pos)) * 6 * dt;
    rider.speed = damp(rider.speed, want, 8, dt); { const h = surv.aiming && mag > .08 ? camYaw + Math.atan2(-input.x, input.y) : rider.yaw; const ox = rider.pos.x, oz = rider.pos.z; rider.pos.x += Math.sin(h) * rider.speed * dt; rider.pos.z += Math.cos(h) * rider.speed * dt; if (hot(rider.pos, ox, oz)) { rider.speed = 0; if (!(hot.t > t)) { hot.t = t + 4; const lip = Math.hypot(ox, oz) < 16; toast(lip ? 'Not one step further' : 'Too hot!'); if (lip) surv.deeds.hit('brow'); } } }
    const s = offshore(rider.pos.x, rider.pos.z), r = Math.hypot(rider.pos.x, rider.pos.z) || 1, push = s > 2 ? Math.max(0, water) * .9 + Math.max(0, s - 17) * 3 : 0; rider.pos.x -= rider.pos.x / r * push * dt; rider.pos.z -= rider.pos.z / r * push * dt;
    for (const o of [...solids, ...herd.map(H => ({ x: H.pos.x, z: H.pos.z, r: .52 * H.size }))]) { const dx = rider.pos.x - o.x, dz = rider.pos.z - o.z, d = Math.hypot(dx, dz), m = o.r + .24; if (d < m && d > 0) { rider.pos.x += dx / d * (m - d); rider.pos.z += dz / d * (m - d); } } if (rider.pos.y - height(rider.pos.x, rider.pos.z) < .3) surv.ranch.block(rider.pos, .30);
    const gy = sights.step(rider.pos.x, rider.pos.z, height(rider.pos.x, rider.pos.z)), wl = surfaceAt(rider.pos.x, rider.pos.z).water - 1.22, floor = Math.max(gy, wl); rider.vy -= 13 * dt; rider.pos.y += rider.vy * dt; const ground = rider.pos.y <= floor + .02; if (ground) { rider.pos.y = damp(rider.pos.y, floor, 20, dt); if (rider.pos.y < floor) rider.pos.y = floor; rider.vy = 0; if (input.jumpNow && !surv.fish.on) { rider.vy = 4.1; } }
    const op = rider.phase; rider.root.position.copy(rider.pos); rider.root.rotation.set(0, rider.yaw, 0); rider.vy_ = rider.vy; rider.aloft = ground ? 0 : rider.pos.y - floor; rider.deep = dep; rider.dir = surv.aiming && mag > .08 ? angle(rider.yaw, camYaw + Math.atan2(-input.x, input.y)) : 0; rider.walk(dt, rider.speed, t);
    if (ground && rider.speed > .5 && Math.floor(op * 2) !== Math.floor(rider.phase * 2)) { if (dep > .04) { rings.add(rider.pos.x, rider.pos.z, .55, 1, 1.2); fx.splash(rider.pos.x, water, rider.pos.z, new V(Math.sin(rider.yaw), 0, Math.cos(rider.yaw)), rider.speed * .6, .4); sound.burst(1200, .16, .10, 'bandpass', .6, 600); } else { sound.burst(420, .07, .07); if (h < 1.9) prints.add(rider.pos.x, h, rider.pos.z, rider.yaw, h < .55, .55); } }
  } else if (mode === 'trans') {
    const T = trans, H = horse, l = new V(Math.cos(H.yaw), 0, -Math.sin(H.yaw)), f = new V(l.z * -1, 0, l.x); T.t += dt; const size = H.size || 1; placeRiderOnHorse(0); const seat_ = rider.root.position.clone(), base = H.pos.clone(), o = { side: T.side, seat: seat_, yaw: H.yaw, base, stir: stirrupsOf(H) }; let k;
    if (T.kind === 'up') { // walk up to the stirrup, then one foot in it, over and down
      o.at = base.clone().addScaledVector(l, T.side * .60 * size).addScaledVector(f, -.02); o.at.y = height(o.at.x, o.at.z); T.w ??= clamp(Math.hypot(T.from.x - o.at.x, T.from.z - o.at.z) / 2.8, .14, .85); k = (T.t - T.w) / 1.1;
      if (k < 0) { const u = ss(0, 1, T.t / T.w), p = T.from.clone().lerp(o.at, u) , sp = Math.hypot(T.from.x - o.at.x, T.from.z - o.at.z) / T.w * 6 * (T.t / T.w) * Math.max(0, 1 - T.t / T.w); p.y = height(p.x, p.z); rider.root.position.copy(p); rider.root.rotation.set(0, T.yaw + angle(T.yaw, H.yaw - T.side * 1.15) * u, 0); rider.aloft = rider.deep = rider.dir = 0; rider.walk(dt, sp, t); } else rider.vault(k, true, o); }
    else { o.at = T.to.clone(); o.at.y = height(o.at.x, o.at.z); k = T.t / (T.thrown ? .80 : 1.08); T.thrown ? rider.thrown(k, o) : rider.vault(k, false, o); rider.pos.copy(o.at); }
    if (k >= 1) { if (T.kind === 'up') { mode = 'ride'; if (H.tame) friend = H; if (H.wild) { combo = { type: 'break', t: 0, prog: 0, bal: 0, drift: 0, seed: Math.random() * 9 }; H.calmed = 0; } } else { mode = 'walk'; rider.yaw = H.yaw; rider.speed = 0; rider.vy = 0; sound.thud(); H.arrived = 9; H.spot = null; H.to = null; } trans = null; hud(); }
  }
  rider.want = mode === 'ride' || combo || surv.leads.active.length || surv.swing > 0 || surv.aiming ? 1 : 0; rider.asleep = !!surv.rest && surv.rest.k < .55; surv.pose(dt); const vel = new V(Math.sin(rider.yaw), 0, Math.cos(rider.yaw)).multiplyScalar(mode === 'ride' ? horse.speed : rider.speed), w = windAt(rider.pos.x, rider.pos.z, t), l = Math.hypot(wv.x, wv.z); if (ui?.photo?.look && !surv.rest) { const h = angle(rider.root.rotation.y, Math.atan2(camera.position.x - rider.pos.x, camera.position.z - rider.pos.z)), q = clamp(h, -1.15, 1.15) * (Math.abs(h) > 2.3 ? .3 : 1); rider.torso.rotation.y += q * .3; rider.head.rotation.y = q * .7; rider.head.rotation.x = 0; }
  rider.air = new V(wv.x / l * w * 5, 0, wv.z / l * w * 5).addScaledVector(vel, -.55); rider.follow(dt); surv.hands.hang(dt);
}

// ---- shadows ----
/** The lamp turns in small steps and its picture slides by whole pixels, so the edges of shadows stand still instead of crawling. */
const sunWas = new V(), sideX = new V(), sideY = new V(), UP = new V(0, 1, 0);
function aimSun() {
  if (sunWas.dot(sky.uSun.value) < .99999) { sunWas.copy(sky.uSun.value); sunDir.copy(sunWas); sunDir.y = Math.max(sunDir.y, .12); sunDir.normalize(); sideX.crossVectors(UP, sunDir).normalize(); sideY.crossVectors(sunDir, sideX); }
  const T = sun.target.position, px = 52 / sun.shadow.mapSize.x, a = T.dot(sideX), b = T.dot(sideY); T.addScaledVector(sideX, Math.round(a / px) * px - a).addScaledVector(sideY, Math.round(b / px) * px - b); sun.position.copy(T).addScaledVector(sunDir, 80);
}
// ---- frame -----------------------------------------------------------------------------
function step(dt) {
  t += dt; sky.uTime.value = t; input.poll(dt);
  // slow swings in wind strength and direction
  const wa = .42 + .35 * Math.sin(t * .021), ws = (1 + weather.rain * .55 - weather.fog * .45) * (.85 + .45 * Math.sin(t * .037 + 1) + .2 * Math.sin(t * .11)); wv.set(Math.cos(wa) * ws, 0, Math.sin(wa) * ws);
  if (input.take('start') && !playing) begin(); input.jumpNow = input.take('jump'); if (input.take('camera')) { zoom = zoom > 1.3 ? .62 : zoom < .8 ? 1 : 1.5; surv.opts.cam = zoom; surv.saveOpts(); } const m = input.take('mount'), w = input.take('whistle'), ac = input.take('act'), pt = input.take('pet'), me_ = input.take('menu'), sw = input.take('swap'), bg = input.take('bag'), cl = input.take('close'), di = input.take('diary'), tl = input.take('light');
  if (playing) { if (bg && !surv.rest) surv.toggle(); if (di) surv.toggleDiary(); if (cl && !surv.panel && !surv.open && !surv.ranch.mode || me_) surv.menu(); else if (cl && surv.panel) surv.closePanel(); else if (cl && surv.open) surv.toggle(false); if (surv.ranch.mode === 'pen' && input.jumpNow) { surv.ranch.size(); input.jumpNow = false; } if (tl) surv.light(); if (sw && !combo && !surv.fish.on) surv.ranch.mode ? surv.ranch.cycle() : ui.belt(); if (m && surv.fish.on) surv.fish.stop(); if (surv.ranch.mode && (cl || (m && input.mode === 'pad'))) surv.ranch.stop(); }
  if (playing) {
    if (w) surv.leads.active.length ? surv.leads.letGo() : whistle(); actButton(ac, dt); if (pt && !(surv.busy > 0) && !surv.petting) { const P = petable(); if (P) surv.pet(P); } if (m) { if (mode === 'ride') { if (horse.speed > 5) toast('Slow down first'); else if (horse.depth > 1) toast('Too deep to get down here'); else if (combo) toast(combo.type === 'break' ? 'No getting off now!' : 'Hands full of rope'); else dismount(); } else if (mode === 'walk' && !(surv.busy > 0) && !surv.aiming && !surv.ranch.mode) { const H = nearHorse(); H ? mount(H) : toast(friend ? `${friend.name} is not here. Whistle!` : 'No horse close enough'); } }
    if (mode === 'ride' && combo?.type !== 'break') {
      const mag = Math.min(1, Math.hypot(input.x, input.y)), roped = combo?.type === 'rope'; let want = mag < .08 ? 0 : input.gallop ? lerp(7, 11.2, mag) * (horse.happy > 0 ? 1.08 : 1) * (surv.has_('swift') ? 1.12 : 1) * (surv.boons.has('arch') ? 1.07 : 1) : mag < .55 ? 1.45 : lerp(1.5, 4.2, ss(.55, 1, mag)); if (roped) want = Math.min(want, 4);
      if (input.jumpNow) jump(horse); if (horse.rearT >= 0) want = 0; still = mag < .08 && horse.speed < .08 && !combo && horse.turf && !(horse.depth > .1) ? still + dt : 0; horse.graze = damp(horse.graze, still > 2.2 ? 1 : 0, still > 2.2 ? 1.6 : 5, dt); if (input.gallop && horse.fed < .12) want = Math.min(want, 6.5); horse.fed = clamp(horse.fed + (horse.graze > .7 ? dt / 22 : -dt * (horse.speed > 6 ? 1 / 210 : horse.speed > 1 ? 1 / 700 : 0)), 0, 1); want *= surv.leads.drag(); driveHorse(horse, dt, want, mag > .08 ? camYaw + Math.atan2(-input.x, input.y) : null);
      hurdles(horse, true);
    }
  } else if (herd.includes(horse)) { driveHorse(horse, dt, 0, null); }
  weather.pace = surv.story.clock(); weather.update(dt, sound, playing); sound.band?.update({ tod: weather.tod, rain: weather.rain, speed: mode === 'ride' ? horse.speed : 0, playing }, dt); updateCombo(dt);
  surv.leads.update(dt, t); const me = mePos(), loud = mode === 'ride' ? ss(1.8, 6, horse.speed) : ss(1.6, 3.4, rider.speed);
  Horse.me = me; for (const H of herd) {
    H.ridden = H === horse && mode !== 'walk'; if (H.happy > 0) H.happy -= dt; if (H.calmed > 0 && !H.lead) { H.calmed -= dt; if (H.calmed <= 0 && H.wild) H.scare = 4; }
    if (H === horse && mode !== 'walk') { /* driven above */ if (mode === 'trans') driveHorse(H, dt, trans?.thrown ? 3 : 0, null); }
    else if (combo?.type === 'rope' && combo.target === H || H.lead) { /* on the rope */ }
    else if (H.wild) { hurdles(H, false); if (H.calmed > 0) { H.graze = damp(H.graze, 0, 3, dt); driveHorse(H, dt, 0, null); } else if (playing) wildAI(H, dt, me, loud); else { H.graze = 1; driveHorse(H, dt, 0, null); } }
    else if (H.comeT > 0) { hurdles(H, false); comeAI(H, dt, me); } else { H.arrived = Math.max(0, (H.arrived || 0) - dt); const [w, dir] = H.arrived > 0 || !playing ? [0, null] : surv.ranch.amble(H, dt); H.graze = damp(H.graze, H.arrived > 0 || w || !H.turf ? 0 : 1, w ? 4 : 1.3, dt); if (H.graze > .7) H.fed = Math.min(1, H.fed + dt / 40); driveHorse(H, dt, w, dir); }
    const cd = H.pos.distanceTo(camera.position), vis = cd < 20 || inView(H.pos); H.root.visible = vis; H.detail(cd < 60 && (H === horse && mode !== 'walk' || cd < (touch ? 7.5 : 11))); if (H.reins) H.reins.visible = vis; if (vis && cd > 70 && H !== horse && (H.skip = !H.skip)) { H.root.position.copy(H.pos); continue; } if (vis || H === horse) { H.animate(dt, t, localWind(H)); if (H.snorted) { H.snorted = 0; if (cd < 15) sound.snort(); } if (H !== horse || mode !== 'ride') H.updateReins(null, null); } else { H.root.position.copy(H.pos); }
  }
  updateRider(dt); if (mode === 'ride') horse.updateReins(...surv.hands.reins());
  surv.update(dt, t); floaties.update(dt, t, surfaceAt, windAt, wv, herd, rider, fx, sound); fx.update(dt, wv); prints.update(dt, t); rings.update(dt, surfaceAt);
  if (mode !== 'trans') for (const s of shells.list) { const u = s.userData; if (u.taken) continue; if (Math.hypot(s.position.x - me.x, s.position.z - me.z) < 1.7) { u.taken = true; s.visible = false; found++; sound.chime(found * .03); surv.log('shell'); toast(found === shells.list.length ? 'You found every shell on the island!' : `Shell ${found} of ${shells.list.length}`, found === shells.list.length ? 5000 : 1500); fx.burst(s.position.x, s.position.y, s.position.z, 14, true); } }
  contact.begin(); for (const H of herd) if (H.root.visible && !H.air && H.swim < .3 && H.pos.distanceTo(camera.position) < 90) contact.put(H.pos.x, H.pos.z, height, H.yaw, 1.05 * H.size, 2.5 * H.size); if (mode === 'walk' && !surv.rest) contact.put(rider.pos.x, rider.pos.z, height, rider.yaw, .72, .72);
  for (const g of animals.goats) if (g.root.visible && !g.dead) contact.put(g.pos.x, g.pos.z, height, g.yaw, .62 * g.root.scale.x, 1.2 * g.root.scale.x); contact.end();
  volcano.update(dt, { span: surv.story.mood(), day: surv.diary.page.n, playing: playing && !(surv.rest && surv.busy > 5), me, cam: camera.position, fx, sound, shake: k => { shake = Math.max(shake, k); }, toast, log: k => surv.log(k), startle });
  sights.update(dt, t, me, wv, fx, sound, inView); wild.update(dt, t, { me: !playing && !TEST_CAM ? camera.position : me, speed: mode === 'ride' ? horse.speed : rider.speed, riding: mode === 'ride', cam: camera.position, wind: wv, night: weather.night, rain: weather.rain, sound, fx, bite: s => surv.bitten(s), spook: s => spook(s), warn: s => surv.warnSnake(s), see: inView, whale: () => { if (!playing) return; if (!surv.flags.whale) { surv.flag('whale'); toast('Out there, past the breakers. A whale!', 4200); } surv.deeds.hit('whale'); } });
  sights.cave.update(dt, t, { me, speed: mode === 'ride' ? horse.speed : rider.speed, cam: camera.position, weather, sound, fx, playing, goats: animals.goats, herd, toast });
  animals.update(dt, t, me, mode === 'ride' ? horse.speed : rider.speed, camera.position, inView, wv, sound); if (combo) ropeDraw?.(); surv.leads.draw();
  grass.userData.me.set(me.x, me.z, 0, 0); surv.builds.filter(b => b.id !== 'jump').slice(-8).forEach((b, i) => grass.userData.clear[i].set(b.x, b.z, { fire: 1.25, shelter: 2.2, tent: 2.0, bed: 1.05 }[b.id] || .01));
  if (weather.night > .6 && weather.rain < .3 && Math.random() < .22) { const a = Math.random() * 6.28, r = 3 + Math.random() * 15, x = me.x + Math.cos(a) * r, z = me.z + Math.sin(a) * r; if (offshore(x, z) < -34) fx.emit(x, height(x, z) + .4 + Math.random() * 1.6, z, (Math.random() - .5) * .5, .1, (Math.random() - .5) * .5, .05, 2.4, [2.2, 3.0, .7], .9, -.02); }
  if (weather.rain > .15) for (let i = weather.rain * dt * 760 * Math.random() | 0; i > 0; i--) { const a = Math.random() * 6.28, r = 1 + Math.random() * 10, x = me.x + Math.cos(a) * r, z = me.z + Math.sin(a) * r, q = surfaceAt(x, z); if (sights.cave.inside(x, z)) continue; weather.pour.land(x, Math.max(q.h, q.water) + .01, z); }
  // drifting beach sand in strong gusts
  if (Math.random() < windAt(camera.position.x, camera.position.z, t) * .5) { const a = Math.random() * 6.28, r = 4 + Math.random() * 16, x = me.x + Math.cos(a) * r, z = me.z + Math.sin(a) * r, h = height(x, z); if (weather.wet < .3 && h > .7 && h < 2.2) fx.drift(x, h, z, wv); }
  updateCamera(dt); thin(camera.position); const a = Math.atan2(me.z, me.x), q = wavePhase(a, t) % 1, surge = Math.exp(-(((((q + 1) % 1) - .15) / .22) ** 2)); if (Math.random() < .25) sound.ambient(ss(75, 4, -offshore(me.x, me.z)), surge, windAt(me.x, me.z, t), mode === 'ride' ? horse.speed : 0, weather.rain, weather.night);
  if ((hudT -= dt) < 0) { hudT = .2; hud(); }
  if (!playing && ui && !TEST_CAM) sun.target.position.copy(title.f); else sun.target.position.set(me.x, me.y, me.z).addScaledVector(new V(Math.sin(camYaw), 0, Math.cos(camYaw)), 9); aimSun(); skyMesh.position.set(0, 0, 0); uMid.value.set(sun.target.position.x, sun.target.position.z);
}
let cine = null, camPull = 1; const sunDir = new V(), tmp = new V(), frustum = new THREE.Frustum(), sph = new THREE.Sphere(new V(), 2.4); let still = 0, hudT = 0, aimK = 0, fishK = 0, cookK = 0, rimK = 0;
const inView = p => { sph.center.copy(p).y += 1; return frustum.intersectsSphere(sph); };
/** before the game starts: a few slow looks at the island, one fading into the next */
const title = { i: -1, t: 0, f: new V() };
function vista(dt) {
  const S = sights.spots, F = wild.flams[4].p, fl = Math.hypot(F.x - 178, F.z + 108) || 1, fx_ = (F.x - 178) / fl, fz_ = (F.z + 108) / fl, list = [[168, 3.4, 40, 0, 31, 0, 1], [S.home.x + 15, 2.4, S.home.z + 13, S.home.x - 2, 4, S.home.z - 1, -1], [S.arch.x + 21, 2.2, S.arch.z + 17, S.arch.x, 5.5, S.arch.z, 1], [S.stones.x + 15, 2.0, S.stones.z + 9, S.stones.x, 1.6, S.stones.z, -1], [F.x - fx_ * 11, 1.5, F.z - fz_ * 11, F.x, 1.7, F.z, 1], [S.bones.x + 14, 2.2, S.bones.z + 12, S.bones.x, 2.6, S.bones.z, -1]]; title.t += dt; const LEN = 11; if (title.i < 0 || title.t > LEN) { title.i = (title.i + 1) % list.length; title.t = 0; } $('cut').style.opacity = title.t > LEN - .8 ? 1 : title.t < .15 ? 1 : 0;
  const [x, up, z, lx, ly, lz, d] = list[title.i], k = title.t / LEN - .5, l = Math.hypot(lx - x, lz - z), px = -(lz - z) / l * k * 5 * d, pz = (lx - x) / l * k * 5 * d, X = x + px, Z = z + pz; const h = Math.max(surfaceAt(X, Z).h, surfaceAt(X, Z).water); camera.position.set(X, h + up + k * .5, Z); camera.lookAt(lx, Math.max(surfaceAt(lx, lz).h, 0) * (ly > 20 ? 0 : 1) + ly, lz); if (camera.aspect > 1.2) camera.rotateY(.15); title.f.set(X + (lx - x) / l * 12, h, Z + (lz - z) / l * 12); if (Math.abs(camera.fov - 46) > .1) { camera.fov = camera.aspect < 1 ? 60 : 46; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); frustum.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
}
function updateCamera(dt) {
  if (!playing && ui && !TEST_CAM) return vista(dt);
  const riding = mode === 'ride' || mode === 'trans', me = riding ? horse.pos : rider.pos, v = riding ? horse.speed : rider.speed, yaw = riding ? horse.yaw : rider.yaw;
  if (input.zoom) { zoom = clamp(zoom + input.zoom * .1, .5, 2.2); input.zoom = 0; }
  if (Math.abs(input.lx) + Math.abs(input.ly) > .0005) lookT = 1.6; else lookT -= dt; const lk = surv.opts.look || 1, Ph = ui?.photo; camYaw -= input.lx * lk; camPitch = clamp(camPitch + input.ly * lk * (surv.opts.inv ? -1 : 1), Ph ? -.45 : -.18, 1.15); input.lx = input.ly = 0;
  if (cine) { cine.t -= dt; camYaw += angle(camYaw, Math.atan2(cine.x - me.x, cine.z - me.z)) * Math.min(1, dt * 2.6); camPitch = damp(camPitch, .02, 2, dt); lookT = .8; if (cine.t < 0 || Math.abs(input.x) + Math.abs(input.y) > .5 && cine.t < 2.5) cine = null; }
  if (playing && lookT < 0 && v > .4 && !surv.aiming && !Ph) { const back = input.y < -.35; if (!back) camYaw += angle(camYaw, yaw) * Math.min(1, dt * (riding ? 1.15 : .9) * ss(.2, 3, v)); camPitch = damp(camPitch, .17, .8, dt); }
  if (!playing) camYaw += dt * (surv.fresh ? .05 * Math.cos(t * .12) : .05);
  camDist = damp(camDist, Ph ? Ph.d * (riding ? 1.35 : 1) : surv.aiming ? (riding ? 2.9 : 1.9) : (riding ? 5.7 + v * .11 : surv.rest ? (playing ? 4.4 : 6.2) : surv.cook.run ? 3.1 : surv.fish.on ? 4.6 : 3.7 + surv.leads.room) * zoom, surv.aiming ? 7 : 3, dt); const aim = new V(me.x, me.y + (riding ? 1.78 : surv.rest ? lerp(playing ? .5 : .75, 1.35, surv.rest.k / 2) : surv.cook.run ? 1.05 : 1.35), me.z); aimK = damp(aimK, surv.aiming ? 1 : 0, 9, dt); fishK = damp(fishK, surv.fish.on ? 1 : 0, 3, dt); if (fishK > .01) { aim.x -= Math.cos(camYaw) * fishK * 1.05; aim.z += Math.sin(camYaw) * fishK * 1.05; aim.x += Math.sin(rider.yaw) * fishK * 1.2; aim.z += Math.cos(rider.yaw) * fishK * 1.2; if (surv.fish.on && lookT < 0) { camPitch = damp(camPitch, .30, 2, dt); camYaw += angle(camYaw, rider.yaw - .16) * Math.min(1, dt * 2); } } aim.x -= Math.cos(camYaw) * aimK * .52; aim.z += Math.sin(camYaw) * aimK * .52; aim.y += aimK * (riding ? .62 : .22); cookK = damp(cookK, surv.cook.run ? 1 : 0, 4, dt); if (cookK > .01 && surv.cookAt) { aim.x = lerp(aim.x, surv.cookAt.x, cookK * .62); aim.z = lerp(aim.z, surv.cookAt.z, cookK * .62); if (surv.cook.run) { camYaw += angle(camYaw, Math.atan2(surv.cookAt.x - rider.pos.x, surv.cookAt.z - rider.pos.z) + 1.15) * Math.min(1, dt * 3.5); camPitch = damp(camPitch, .26, 3, dt); } } { // at the rim the camera leans over the edge
      const l = Math.hypot(me.x, me.z), k = l < 19 && !Ph ? ss(18.5, 14.5, l) * ss(-.15, .55, -(Math.sin(camYaw) * me.x + Math.cos(camYaw) * me.z) / (l || 1)) : 0; rimK = damp(rimK, k, 2.2, dt); if (rimK > .01) { aim.x -= me.x / l * .5 * rimK + Math.cos(camYaw) * .85 * rimK; aim.z -= me.z / l * .5 * rimK - Math.sin(camYaw) * .85 * rimK; aim.y += (riding ? .4 : .55) * rimK; if (lookT < 0) camPitch = damp(camPitch, lerp(camPitch, .60, rimK), 3.2, dt); } }
    if (!playing) aim.y -= .15; camAim.x = aim.x; camAim.z = aim.z; camAim.y = camAim.y ? damp(camAim.y, aim.y, 9, dt) : aim.y;
  const c = Math.cos(camPitch), d = camDist; { let q = 1; const ex = -Math.sin(camYaw) * c * d, ez = -Math.cos(camYaw) * c * d, L2 = ex * ex + ez * ez || 1; for (const o of solids) { if (!(o.big || o.r >= 1.05) || o.tree) continue; const ox = o.x - camAim.x, oz = o.z - camAim.z; if (Math.abs(ox) > d + o.r || Math.abs(oz) > d + o.r) continue; const k = clamp((ox * ex + oz * ez) / L2, 0, 1), gap = Math.hypot(ox - ex * k, oz - ez * k), R = o.r + .25; if (gap < R && Math.hypot(ox, oz) > R) q = Math.min(q, Math.max(.22, k - Math.sqrt(R * R - gap * gap) / Math.sqrt(L2))); } camPull = q < camPull ? damp(camPull, q, 14, dt) : damp(camPull, q, 2.5, dt); const e = d * camPull; camPos.set(camAim.x - Math.sin(camYaw) * c * e, camAim.y + Math.sin(camPitch) * e, camAim.z - Math.cos(camYaw) * c * e); } const s = surfaceAt(camPos.x, camPos.z), fl = Math.max(s.h, s.water, offshore(camPos.x, camPos.z) > 0 ? .5 : -9) + .45; if (camPos.y < fl) camPos.y = fl;
  if (!surv.aiming || camDist > .5) sights.cave.clampCam(camAim, camPos, dt, riding ? 2.7 : surv.rest ? 1.2 : 1.7);
  shake = Math.max(0, shake - dt * 1.6); camera.position.copy(camPos); camera.position.y += Math.sin(t * 38) * shake * .05; camera.lookAt(camAim); if (riding) camera.rotateZ(clamp(-horse.turn * v * .0016, -.03, .03));
  const fov = (camera.aspect < 1 ? 64 : 50) + ss(5, 11, v) * 9 - aimK * 9 - surv.draw * 5; if (Math.abs(camera.fov - fov) > .02) { camera.fov = damp(camera.fov, fov, 3, dt); camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld(); if (ui) ui.update(dt, camYaw); frustum.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
}
const setIcon = (el, k, label) => { if (el.dataset.i !== k) { el.dataset.i = k; el.querySelector('svg').innerHTML = ICON[k]; } const q = el.querySelector('span'); if (q && q.textContent !== label) q.textContent = label; };
function hud() {
  if (surv) document.body.classList.toggle('cine', playing && !!(surv.rest || surv.cook.run));
  if (!horse || !surv) return; const idle = surv.rest || surv.busy > 5, near = mode === 'walk' && !idle && !combo ? nearHorse() : null, roped = combo?.type === 'rope', A = playing ? doing() : null, tool = surv.tool, T = tool === 'lasso' && !combo && mode !== 'trans' && playing ? wildAhead() : null, rope_ = T && (T.neck ? T.tame ? T.name : 'the wild horse' : T.friend ? 'your goat' : 'the goat'), b = $('bAct'), shot = surv.items.arrows || 0;
  if (roped) setIcon(b, 'lasso', 'Pull'); else if (surv.fish.on) setIcon(b, 'rod', { power: 'Cast', fly: 'Cast', wait: 'Reel in', bite: 'Strike!', fight: 'Reel', land: 'Got it' }[surv.fish.on]); else if (A) setIcon(b, iconFor(A.label), input.mode === 'touch' ? A.label : A.label.split(' ')[0]); else if (rope_ && input.mode === 'touch') setIcon(b, 'lasso', `Rope ${rope_}`); else if (tool === 'bow') setIcon(b, 'bow', shot ? `Shoot ${shot}` : 'No arrows'); else if (tool === 'lasso') setIcon(b, 'lasso', 'Throw'); else if (tool === 'rod') setIcon(b, 'rod', 'Fish'); else if (surv.toss.kind) setIcon(b, tool === 'stone' ? 'stone' : 'nut', `Throw ${surv.items[tool]}`); else if (mode === 'ride') setIcon(b, 'heart', 'Stroke'); else setIcon(b, tool === 'axe' ? 'axe' : 'fist', tool === 'axe' ? 'Swing' : 'Punch');
  b.classList.toggle('long', b.textContent.trim().length > 9); b.classList.toggle('glow', !!A || roped || !!rope_ || ['bite', 'fight'].includes(surv.fish.on)); b.classList.toggle('dim', mode === 'trans' || !!idle || !A && tool === 'bow' && !shot);
  ui?.mark(playing && !surv.open && !surv.panel ? A : null, rope_ ? T : null); $('bLight').hidden = !surv.items.torch; $('bLight').classList.toggle('on', !!surv.torchOn); { const L = surv.leads.active.length; setIcon($('bWhistle'), L ? 'lasso' : 'call', L ? 'Let go' : 'Whistle'); } const m = $('bMount'), up = mode === 'ride'; m.hidden = !(up || near) || !!combo; setIcon(m, up ? 'down' : 'up', up ? 'Get down' : 'Get on'); m.classList.toggle('glow', !!near); const pet = petable(); $('bPet').hidden = !pet || b.textContent.includes('Stroke'); /* one button for it is enough */ setIcon($('bJump'), up && horse.speed < 1.2 ? 'rear' : 'jump', up && horse.speed < 1.2 ? 'Rear up' : 'Jump'); $('bWhistle').hidden = up && !surv.leads.active.length || mode === 'trans' || !!near; $('bGallop').classList.toggle('on', input.gallop); setIcon($('bGallop'), up ? 'gallop' : 'run', up ? 'Gallop' : 'Run'); $('hname').textContent = up ? horse.name || 'Horse' : '';
  const low = q => q[0].toLowerCase() + q.slice(1), who = near ? near.wild ? 'the wild horse (it will buck!)' : near.name : '', P = []; if (input.mode !== 'touch') { if (A) P.push(`${K('E', 'X')}: ${low(A.label)}`); else if (rope_) P.push(`${K('E', 'X')}: rope ${rope_}`); if (near) P.push(`${K('G', 'B')}: get on ${who}`); if (pet && !(A && /^Stroke/.test(A.label))) P.push(`${K('H', 'D-pad up')}: pet`); if (surv.camp.b && input.mode === 'keys') P.push('P: pack up'); } else if (A) P.push(A.label); else if (near) P.push(`Get on ${who}`); else if (rope_) P.push(`Rope ${rope_}`); const p = P.join('   '); if (hud.p !== p) { hud.p = p; $('prompt').replaceChildren(...P.flatMap(x => { const m = /^([A-Z]|D-pad up): (.*)/.exec(x), b = document.createElement('b'); if (!m) return [x]; b.textContent = m[1]; return [b, m[2] + ' ']; })); } $('prompt').classList.toggle('on', !!p && playing);
}

// ---- boot --------------------------------------------------------------------------------
function resize() { edges(); const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 64 : 50; camera.updateProjectionMatrix(); post.size(); }
function begin() { if (playing || !G.ready && !TEST) return; const yaw0 = camYaw; playing = true; document.activeElement?.blur?.(); document.body.classList.add('play'); sound.start(); navigator.storage?.persist?.().catch?.(() => { }); camYaw = mode === 'ride' ? horse.yaw + .35 : camYaw; camPitch = .16; lookT = 1; $('cut').style.opacity = 0; camAim.y = 0; hud(); if (surv.fresh) { camYaw = yaw0; camPitch = .2; surv.intro(); surv.onUp = () => { ui.coach(); setTimeout(() => toast(K('Your diary is dry. Press J to read it.', 'Your diary is dry. D-pad left opens it.', 'Your diary is dry. Tap the little book.'), 5200), input.mode === 'touch' ? 6500 : 200); }; } addEventListener('pagehide', () => surv.save()); if (!surv.fresh) setTimeout(() => toast(K('WASD to ride, Shift to gallop, drag to look', 'Left stick to ride, RT to gallop', 'Left thumb rides, right thumb looks around'), 4200), 500); }
async function boot() {
  const prog = v => $('load').firstElementChild.style.width = v * 100 + '%'; prog(.05);
  const get = async (u, f, a, b) => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); if (!f || !r.body) return r.arrayBuffer(); const rd = r.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; f(Math.min(1, n / a)); } const o = new Uint8Array(n); let k = 0; for (const c of parts) { o.set(c, k); k += c.length; } return o.buffer; };
  const nm = new THREE.TextureLoader().loadAsync('assets/waternormals.jpg').then(x => { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; return x; });
  const [buf, lodBuf, normals, girl] = await Promise.all([get('assets/horse.glb', v => prog(.05 + v * .5), 5671192), get('assets/horse-lod.bin'), nm, get('assets/rider.glb')]); const gltf = await new GLTFLoader().parseAsync(buf, ''); rider.dress(await new GLTFLoader().parseAsync(girl, '')); prog(.65); await new Promise(r => setTimeout(r));
  const [nc, nh] = new Uint32Array(lodBuf, 0, 2), lod = [new Uint32Array(lodBuf, 8, nc), new Uint32Array(lodBuf, 8 + nc * 4, nh)];
  let saved = null; try { saved = JSON.parse(store.get('save', 'null')); if (saved && !(saved.w >= WORLD)) { store.set('save.small', store.get('save', 'null')); store.set('save', JSON.stringify(migrate(saved))); } } catch (e) { console.warn('save not moved', e); } 
  makeRoom(store); // anything built where the cave now stands moves out in front of it
  weather.apply(); scene.add(makeGround(), makeOcean(normals), makePonds(normals)); prog(.75); await new Promise(r => setTimeout(r)); volcano = new Volcano(); scene.add(volcano.group); G.volcano = volcano; sights = new Sights(solids, { cyl, box, wood: woodMat, mat: stoneMat }); scene.add(sights.group); G.sights = sights; await new Promise(r => setTimeout(r)); const crowns = [], palms = makePalms(solids, crowns); scene.add(palms, makeIslets()); animals = new Animals(crowns); scene.add(animals.group); G.animals = animals; const sc = makeScatter(solids, touch ? .7 : 1); scene.add(sc.group); logs = [...sc.logs, ...palms.userData.fallen]; const built = (() => { try { const s = JSON.parse(store.get('save', 'null')); return s ? [...(s.builds || []).map(b => [b[1], b[2]]), ...(s.ranch?.seg || []).flatMap(q => [[q[0], q[1]], [q[2], q[3]]])] : []; } catch { return []; } })(); scene.add(makeFlora(solids, touch ? .75 : 1, (x, z, r) => built.some(b => Math.abs(b[0] - x) < r + 2.6 && Math.abs(b[1] - z) < r + 2.6))); prog(.82); await new Promise(r => setTimeout(r)); grass = makeGrass(touch ? 11000 : 22000); scene.add(grass); prog(.88); await new Promise(r => setTimeout(r));
  wild = new Wildlife(solids); scene.add(wild.group); G.wild = wild; shells = makeShells(); scene.add(shells.group); contact = new Contact(); scene.add(contact.mesh, rings.mesh); floaties = new Floaties(shoreR, height); rope = new Rope(); scene.add(floaties.group, rope.group, fx.points, prints.mesh);
  let hid = 6; const mk = d => { const H = new Horse(gltf, lod, { ...d, age: Math.max(0, d.age ?? 3) }); H.age = d.age ?? 3; H.id = d.id || ++hid; hid = Math.max(hid, H.id); H.uC.seed.value = H.id * 7.31 % 50; H.pos.set(d.x, height(d.x, d.z), d.z); H.yaw = Math.random() * 6; H.graze = 1; H.fed = d.fed ?? .8; H.wait = d.wait || 0; H.onHoof = onHoof(H, false); H.root.position.copy(H.pos); H.home = H.pos.clone(); if (d.gar) H.wearGarland(sc.bloom); if (d.cl) H.setCloth(d.cl); return H; }, join = H => { herd.push(H); scene.add(H.root); if (H.reins) scene.add(H.reins); return H; };
  const newHorse = d => join(mk(d)), found_ = h => { const r = shoreR(h.a) - h.inl; return { ...h, x: Math.cos(h.a) * r, z: Math.sin(h.a) * r }; };
  if (saved?.horses) for (const d of saved.horses) (d.away ? pool.push(mk(d)) : newHorse(d)); else if (saved) { const old = store.get('tamed', '').split(','), key = [0, 'white', 'palomino', 'black', 'chestnut', 'dun'], nm = [0, store.get('name', '') || 'Luna', 'Amber', 'Shadow', 'Ember', 'Dune']; for (const h of HORSES) { const tame = h.id === 1 || old.includes(key[h.id]); newHorse({ ...found_(h), tame, name: tame ? nm[h.id] : '' }); } } else for (const h of HORSES) pool.push(mk(found_(h)));
  const F = saved?.friend; friend = herd.find(h => h.id === F && h.tame) || herd.find(h => h.tame && h.age >= 3) || null; horse = null; setHorse(friend || herd[0] || pool[0]); scene.add(rider.root); rider.ground = (x, z) => sights.step(x, z, height(x, z)); trail = new Prints(90); scene.add(trail.mesh);
  const stable = () => [...herd.map(h => [h, 0]), ...pool.map(h => [h, 1])].map(([h, away]) => ({ id: h.id, name: h.name, sex: h.sex, g: h.g, age: h.age, tame: h.tame, dam: h.dam, sire: h.sire, x: +h.pos.x.toFixed(1), z: +h.pos.z.toFixed(1), fed: +h.fed.toFixed(2), wait: h.wait, gar: h.garland ? 1 : 0, cl: h.cloth || 0, away }));
  /** the second morning: the herd is here, and the white one left prints from your camp to where she grazes */
  const release = () => { if (!pool.length) return; const w = pool.find(h => h.id === 1), me = rider.pos; if (w) { const a0 = Math.atan2(me.z, me.x); let best = null; for (const da of [.23, -.23, .31, -.31, .16]) { const a = a0 + da, r = shoreR(a) - 14, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!solids.some(o => Math.hypot(o.x - x, o.z - z) < 2.5)) { best = { x, z, a, da }; break; } } best ??= { x: w.pos.x, z: w.pos.z, a: a0 + .25, da: .25 }; w.pos.set(best.x, height(best.x, best.z), best.z); w.home = w.pos.clone(); w.goal = null; w.wait = 40; w.graze = 1; for (let i = 0; i < 84; i++) { const k = i / 84, a = a0 + best.da * k, r = lerp(Math.hypot(me.x, me.z) - 2, Math.hypot(best.x, best.z), ss(0, .35, k)), side = i % 2 ? .14 : -.14, x = Math.cos(a) * r, z = Math.sin(a) * r, yaw = Math.atan2(-Math.sin(a) * Math.sign(best.da), Math.cos(a) * Math.sign(best.da)); trail.add(x + Math.cos(yaw) * side, height(x, z), z - Math.sin(yaw) * side, yaw, false, 1.15); trail.life.array[trail.i] = 1e6; } trail.life.needsUpdate = true; } pool.splice(0).forEach(join); };
  /** overnight the horses drift back to where they belong */
  const settle = () => { for (const H of herd) { H.comeT = 0; H.to = null; H.scare = 0; H.speed = 0; } };
  surv = new Survival({ getOff: () => { if (mode === 'ride') dismount(); }, lookAt: (x, z, s) => { cine = { x, z, t: s }; }, quality: q => quality(q), setFriend: H => { friend = H; }, time: () => t, ridden: () => mode === 'ride' ? horse : null, walker: () => rider, drive: (H, dt, w, d) => { hurdles(H, false); driveHorse(H, dt, w, d, { boost: 1.7 }); }, volcano, sights, wild, mover: () => { const H = mode === 'ride' ? horse : rider, s = H.speed || 0; return { x: Math.sin(H.yaw) * s, z: Math.cos(H.yaw) * s }; }, catchable: () => wildAhead(), hand: out => rider.hand(surv.ropeSide ?? 1, out), throwLasso, newHorse, stable, release, settle, friend: () => friend, K, horse: () => horse, shells: () => shells.list, found: () => found, takeShell: i => { const q = shells.list[i]; if (q && !q.userData.taken) { q.userData.taken = true; q.visible = false; found++; } }, bananas: palms.userData.bananas, flowers: sc.flowers, tufts: sc.tufts, zoom: z => { if (z) zoom = z; return zoom; }, bloom: sc.bloom, solids, rider, fx, sound, input, store, toast, weather, camera, surface: surfaceAt, herd: () => herd, logs: () => logs, animals: () => animals, floaties: () => floaties, mode: () => mode, combo: () => combo, playing: () => playing, me: mePos, camYaw: () => camYaw, pitch: () => camPitch, depth: () => { const p = mePos(), s = surfaceAt(p.x, p.z); return s.water - s.h; } }); scene.add(surv.group); G.surv = surv; ui = new Hud(surv, { camera, V, toast, K, canvas: renderer.domElement, render: () => post.render(scene, camera), size: d => { renderer.setPixelRatio(d || dpr); resize(); } }); G.ui = ui; quality(surv.opts.q); input.onNav = d => surv.nav(d); fullButton(toast);
  const camp = surv.builds.find(b => ['bed', 'tent', 'shelter', 'fire'].includes(b.id)); if (surv.fresh) { mode = 'walk'; const S = surv.ship.position, r = surv.rest; camYaw = Math.atan2(S.x - r.x, S.z - r.z) - .25; camPitch = .16; }
  else { mode = 'walk'; const [x, z] = saved.me || (camp ? [camp.x + 1.8, camp.z + 1.2] : surv.wake0); rider.pos.set(x, height(x, z), z); rider.yaw = 1; camYaw = 1.6; camPitch = .14; if (saved.riding && friend) { friend.pos.set(x, height(x, z), z); friend.graze = 0; setHorse(friend); mode = 'ride'; camYaw = friend.yaw + 2.5; } $('go').textContent = 'Continue'; } camAim.y = 0; zoom = surv.opts.cam || 1;
  resize(); step(.016); renderer.compile(scene, camera); prog(1); $('go').disabled = false; $('go').textContent = surv.fresh ? 'Wake up' : 'Continue'; G.friend = () => friend; G.pool = pool; document.body.classList.add('ready'); G.step = step; G.camSet = a => { camYaw = a; }; G.begin = begin; G.weather = weather; G.post = post; G.render = () => post.render(scene, camera); G.throwLasso = throwLasso; G.ready = true; if (!TEST) requestAnimationFrame(loop);
}
/** settings: 0 adapts to the phone, 1 always the best picture, 2 always the lightest */
const STEPS = touch ? [[1.75, 1, .8], [1.5, 1, .8], [1.3, 1, .65], [1.12, 1, .55], [1, 0, .5]] : [[2, 1, .8], [1.6, 1, .8], [1.3, 1, .7], [1, 1, .6], [1, 0, .5]], look = (r, p, g) => { dpr = Math.min(devicePixelRatio, r); post.on = !!p && post.can; if (grass) grass.geometry.instanceCount = Math.round(grass.userData.n * g); renderer.setPixelRatio(dpr); resize(); };
const pace = G.pace = new Pace(i => look(...STEPS[i]), STEPS.length); // sharpness, light effects, share of the grass
const canvas_ = () => `${renderer.domElement.width}x${renderer.domElement.height}`;
function quality(q) { q === 1 ? look(2.25, 1, 1) : q === 2 ? look(1, 0, .4) : look(...STEPS[0]); pace.reset(); }
let last = 0, beat = 0; const spf = []; edges();
function loop(now) {
  requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if (document.hidden) return; if (raw > 0 && !surv?.opts.q && pace.frame(raw)) return;
  const t0 = performance.now(); step(Math.min(.05, raw || .016)); const t1 = performance.now();
  // on phones the shadows are drawn every other frame: half the work, and nobody can tell
  if (touch) { renderer.shadowMap.autoUpdate = false; if (++beat % 2) renderer.shadowMap.needsUpdate = true; } post.render(scene, camera);
  if (surv?.opts.fps) { spf.push([raw * 1000, t1 - t0, performance.now() - t1]); if (spf.length > 40) { const m = k => spf.reduce((a, q) => a + q[k], 0) / spf.length; $('fps').textContent = `${Math.round(1000 / m(0))} fps  game ${m(1).toFixed(1)} ms  draw ${m(2).toFixed(1)} ms  picture ${pace.i + 1}/${STEPS.length} at ${dpr.toFixed(2)}x  ${renderer.info.render.calls ? '' : ''}${canvas_()}`; spf.length = 0; } }
}
document.querySelectorAll('[data-icon]').forEach(e => e.querySelector('svg').innerHTML = ICON[e.dataset.icon]); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250)); $('go').onclick = begin;
for (const [id, n] of [['bGallop', 'gallop'], ['bJump', 'jump'], ['bMount', 'mount'], ['bPet', 'pet'], ['bWhistle', 'whistle'], ['bAct', 'act'], ['bMenu', 'menu'], ['bSwap', 'swap'], ['bBag', 'bag'], ['bDiary', 'diary'], ['bLight', 'light'], ['bPack', 'pack']]) input.button($(id), n);
const mo = m => { document.body.dataset.input = m; hud(); }; input.onMode = mo; mo(input.mode); addEventListener('gamepadconnected', () => { input.set('pad'); toast('Gamepad connected'); }); document.addEventListener('visibilitychange', () => { if (document.hidden) surv?.save(); if (!sound.ctx) return; document.hidden ? sound.ctx.suspend() : sound.ctx.resume(); });
boot().catch(e => { console.error(e); $('go').textContent = 'Could not load. Reload to try again.'; });
