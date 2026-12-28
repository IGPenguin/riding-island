# Requested, not delivered yet

## Pirate Raiders, Combat, Weapons & Survival Expansion (Shipped in v0.13.0)

### Phase 1 — Vitals, Stamina, Healing, Stuck Arrows & Death/Respawn (`src/vitals.js`)
- [x] Player stamina (`0..1`) with max capped by hunger (`0.42 + 0.58 * food`); consumed by sprinting, dodging/rolling, heavy melee, and mining; faster recovery while completely still or well-fed/hydrated
- [x] Exhaustion state when stamina hits 0 (blocks sprint & dodge until recovered, fast breathing/chest heave)
- [x] Player health (`0..1`), hurt vignette, HUD gauges (`#gHp` left of `#gFood`, `#gStam` in `index.html`)
- [x] Craftable bandages (`bandage`), contextual Heal button (`#bHeal`) when hurt, bandaging animation (`src/hands.js`), persistent wrapped bandage mesh on rider's arm
- [x] Arrows/bolts stuck visibly in rider's body when hit; contextual "Pull arrow out" dislodge action + animation
- [x] Death & respawn at Camp → My ranch → Wreck Beach (`wake0`); journal stays with player, dropped bag/equipment satchel spawns at death spot with red cross (`×`) on map (`src/map.js`) and compass (`src/hud.js`)

### Phase 2 — Weapons, Melee Movesets, Pickaxe Mining & Crossbow (`src/weapons.js`)
- [x] New weapons & recipes: `pickaxe`, `cutlass`, `machete`, `pike`, `crossbow` & `bolts`, plus refined `stick` (high knockout stun), `shovel`, and `axe` (heavy armor-break cleave)
- [x] Procedural 3D meshes for `pickaxe`, `cutlass`, `machete`, `pike`, `crossbow` (usable by both player & pirates)
- [x] Balanced per-weapon movesets (damage, stun/knockout, swing speed, reach, arc, stamina cost, slash/thrust/chop/club/pick animations in `src/hands.js`)
- [x] Pickaxe rock-breaking: destroy island boulders/rocks (`o.rock`), shower chips, award stones, permanently remove obstacle (persisted in save)
- [x] Crossbow ranged combat: flat high-velocity bolt physics, crank reload, bolt aiming & firing

### Phase 3 — Combat Lock-On, Dodge/Roll, Stealth Takedowns, Lasso/Hogtie & Carrying Bodies (`src/combat.js`)
- [x] Target lock-on camera: tap/click enemy to lock, tap/click elsewhere to unlock; Dark Souls-style right-stick click (`button 11`) on gamepad; lock-on reticle marker
- [x] Contextual combat dodge/roll: `#bCrouch` (and `Ctrl` / gamepad `B`) becomes Dodge (tap = sidestep dash with i-frames, hold = combat roll with i-frames; disabled when exhausted)
- [x] Stealth takedowns from behind unaware enemies: barehanded chokehold (knockout), lasso/rope bind (instant hogtie), melee weapon stealth kill, silent bow shots
- [x] Non-lethal knockouts from stones, coconuts, punching, and wooden stick; thrown stones/coconuts lure nearby unaware pirates to investigate; whistling alerts nearby pirates
- [x] Lassoing & hogtieing enemies (visible rope bindings), picking up hogtied/knocked-out/dead bodies over the shoulder, dropping or throwing them

### Phase 4 — Pirate Boats, Enemy Archetypes, Buried Treasure & Dog Combat Support (`src/pirates.js`, `src/dogs.js`)
- [x] Pirate sloop/longboat arriving every 3–5 in-game days at a different beach cove each visit
- [x] Distinct articulated pirate archetypes: Cutlass Raider, Archer/Crossbowman, Pike/Machete Lookout, Armored Cuirass Brute
- [x] Neutral-at-distance AI (ignore player unless approached too closely, attacked, whistled near, or dig disturbed)
- [x] Treasure burial routine: land on beach, carry chest inland, dig & bury with subtle sand mound/X marker, patrol briefly, sail away
- [x] Peaceful post-departure digging with spade for treasure loot (weapons, supplies, cloth, bandages, gold) OR direct/stealth raid
- [x] Me tab Weapon & Ranged slots (including tools like axe & spade as melee weapons) to keep quick tool belt uncluttered
- [x] Owned adult dogs follow into combat and support independently with per-breed damage/stun/flanking traits (no player-vs-dog combat)
- [x] Save persistence (`vitals`, `weapons`, `pirates`, `rocksBroken`), `tools/check.sh`, Playwright visual/functional verification in portrait & landscape, changelog & live deploy

## Next Expansion — Chill-but-Deep Souls/Elden Ring Combat Polish & Armor Equipment
- [ ] **Light vs. Heavy (Charged), Jump & Roll Attacks** (zero extra buttons: tap = light combo, hold = charged armor/poise breaker, attack out of dodge/roll = quick counter-poke, attack mid-jump = jump-slam)
- [ ] **Block, Timed Parry & Guard Counter** (weapon guard or crafted driftwood/barrel-lid shield; timed parry sparks steel + staggers foe open for a critical riposte)
- [ ] **Stance / Poise Break** (heavy hits, jump slams, parries, and blunt tools break enemy stance so they drop to one knee for a critical strike or easy hogtie)
- [ ] **Mounted Melee (Torrent-style Horseback Combat)** — swing cutlass/axe/machete from the saddle or couch the boarding pike for a gallop charge
- [ ] **Combat Feel & Readability** — clearer pirate windup glints, brief hitstop & steel sparks on cuirass hits, subtle floating HP/stance bar on damaged or locked pirates
- [ ] **Blade Coatings ("Grease")** — coat melee blades with snake venom or campfire pitch/fire for temporary poison/burn hits
- [ ] **Campfire Rest ("Bonfire")** — warming/sitting by a lit campfire restores HP & stamina faster
- [ ] **Defense+ (`def`) Stat Pass on Existing Wardrobe** — review existing `WEAR` pieces (leather jacket/vest/trousers, coconut helmet, fur coat, riding boots, bracers, etc.) and assign sensible defense+ mitigation (with light agility trade-offs where fitting) wired into `Vitals.hurt()`
- [ ] **10–20 New Armor Pieces (Craftable + Island Finds)** — mix of craftable island armor (hide/bone/bamboo/hardened leather/driftwood lamellar, buckler, brigandine, greaves, helm) and rare scattered finds across the island including a **knight's skeleton** (rusted cuirass, pauldrons, kettle/great helm, gauntlets, mail coif, knight's boots, surcoat, and the **knight's longsword**) plus a separate legendary **two-handed greatsword ("Excalibur")** pulled from a stone in a hidden spot on the island, with procedural meshes in `src/clothes.js`, `src/weapons.js`, and `src/wardrobe.js`
- [ ] **Post-Upgrade Animation & Aiming Review** — review all new combat/weapon animations and aiming poses after the DS/ER combat upgrade to verify natural fit, alignment, and zero clipping

## Clothes
- Poncho: looks bad, taken off the Make page (`when: () => false` at `id: 'coat'` in `src/survival.js`; who has one keeps it). Model it anew, then offer it again

## Things to do and make
- Wild mushrooms, lilies, and bugloss pickable and usable (all current flowers & herbs now go into the pot, and hens eat sunflower seeds)
- Glowing dye, with a special tool

## To check
- Speed on the iPhone 14 with the new hair and clothes: needs a screenshot of Cog, Speed
