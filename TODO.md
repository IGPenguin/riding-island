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

## Souls/Elden Ring Combat Polish, Armor Equipment & Sandbox Pirates (Shipped in v0.14.0)
- [x] **Light vs. Heavy (Charged), Jump & Roll Attacks** (zero extra buttons: tap = light combo, hold = charged armor/poise breaker, attack out of dodge/roll = quick counter-poke, attack mid-jump = jump-slam)
- [x] **Block, Timed Parry & Guard Counter** (weapon guard or crafted driftwood buckler shield; timed parry sparks steel + staggers foe open for a critical riposte)
- [x] **Stance / Poise Break** (heavy hits, jump slams, parries, and blunt tools break enemy stance so they drop to one knee for a critical strike or easy hogtie)
- [x] **Mounted Melee (Torrent-style Horseback Combat)** — swing cutlass/axe/machete from the saddle or couch the boarding pike for a gallop charge
- [x] **Combat Feel & Readability** — clearer pirate windup glints, brief hitstop & steel sparks on cuirass hits, subtle floating HP/stance bar on damaged or locked pirates
- [x] **Blade Coatings ("Grease")** — coat melee blades with snake venom or campfire pitch/fire for temporary poison/burn hits
- [x] **Campfire Rest ("Bonfire")** — warming/sitting by a lit campfire restores HP & stamina faster
- [x] **Defense+ (`def`) Stat Pass on Existing Wardrobe** — reviewed existing `WEAR` pieces and assigned sensible defense+ mitigation wired into `Vitals.hurt()`
- [x] **16 New Armor Pieces (Craftable + Island Finds)** — craftable island armor + Fallen Knight's Skeleton (7-piece Knight's Armor + Knight's Longsword), Excalibur in the Stone (two-handed greatsword + Deed), and Corsair's Cache
- [x] **Volcano Sacrifice → Achievement & Lava Bow** — throwing a hogtied pirate into the volcano crater triggers an eruption, unlocks Deed `'volcano_tribute'`, and awards the flaming-arrow **Lava Bow**
- [x] **Stow / Remove Hogtied Person on Horse** — stow hogtied pirates across a tame horse's hindquarters and take them back off anytime
- [x] **Water Drowning** — hogtied or KO'd pirates submerged in water emit bubbles and drown
- [x] **Physical Pirate Weapon Drops & No Stone-Forged Weapons** — pirates drop unowned weapons on death/KO/hogtie; forged blades/pickaxe/crossbow removed from crafting recipes (pirate/treasure loot only)
- [x] **Post-Upgrade Animation & Aiming Review + Portrait Horse Hunger HUD** — aligned buckler facing, mounted pike outboard clearance, Excalibur two-hand arm clearance, horseback stow height, and moved `#hBar` directly beneath `#gHp`
- [x] **Pirate Character Visual Quality Pass** — upgraded articulated anatomical pirates with elbows, knees, sculpted faces, beards, eyepatches, folded-cuff boots, sashes, bandoliers & layered outfits

## Coral Islet, Wildflowers, Glowing Dye, Bag Dishes & Wardrobe Expansion (Shipped in v0.15.0)
- [x] **Bag Dishes UX** — dishes in Bag show their actual dish names instead of "Meal" with 6 distinct icons (tea, soup/stew, skillet/omelette, roast, dessert, salad)
- [x] **Poncho Remodel** — remodeled `coat` (poncho) cleanly as a skinned woven poncho in `src/clothes.js` and re-enabled it on Make → Wear (`src/survival.js`)
- [x] **Wildflowers Overhaul** — pickable glowcap mushrooms, water lilies, and red bugloss across the island & Coral Islet with 23 new cooking recipes, craftable Wildflower tonic (`herbaltea`), Glowcap poultice (`mushsalve`), and Wildflower horse treats (`treat_flower`)
- [x] **Glowing Dye + Luminous Brush** — bioluminescent Glowing dye (`glow`) for clothes, hair, and horse manes/tails that glows after dark, unlocked by solving the Tidebell Shrine on Coral Islet to claim the Luminous brush (`glowbrush`)
- [x] **Small Second Swimmable Island (Coral Islet)** — swimmable northeast islet (`src/islet.js`) reachable on foot or horseback with a fresh spring pool, Tidebell Shrine puzzle landmark, Hermit's Sea Chest, unique flora, notebook map coastline, compass icon, and Deeds (`islet`, `islet_shrine`)
- [x] **Clothing Balance Pass + 20 New Clothing Items** — rebalanced bonuses/maluses across existing wardrobe pieces and added 20 new clothing items across the scarcest slots (`belt` +5, `under` +4, `feet` +4, `neck` +4, `arms` +3, no weapons)

## Weapon Flavor Variants (Shipped in v0.16.0)
- [x] **9 Weapon Flavor Variants** — distinct procedural 3D models, icons & stat flavors across existing weapon types (`scimitar`, `kukri`, `rapier`, `trident`, `boardaxe`, `mattock`, `warclub`, `hornbow`, `arbalest`); natural `warclub` & `hornbow` craftable, forged steel variants exclusively from pirate raiders & treasure chests, and `trident` discoverable on Coral Islet (plus fixed Coral Islet terrain winding)

## Upcoming Roadmap
- [ ] **More horse tack**: masks (fly mask, painted war mask, flower mask), saddle pads / shabracks (čabraky) in dyeable colours and trims, stirrup kinds (footpegs, hooded, carved wood), all on the horse's Tack page
- [ ] **Camp Forge & Blacksmithing** — mine iron ore/scrap from dark volcano boulders or salvage pirate weapons into ingots at a buildable clay/stone Camp Forge + Anvil; unlock true forged weapons, **Whetstones** (temporary blade sharpening +20% damage/glint), **Iron Horseshoes** (faster road speed & stamina saving), and forged steel arrow/bolt tips
- [ ] **Pirate Captain Raid, Sea Bounties & Merchant Castaway** — every 3rd–4th raid brings a flagged flagship sloop with a named **Pirate Captain** boss (feathered hat, cape, multi-stage parryable duel, rare hoard & Deed), plus a shipwrecked **Merchant Castaway** / pirate bounty trade where gold coins buy exotic dyes, rare tack, treasure maps, and spices
- [ ] **Outrigger Canoe / Build-a-Raft & Deep-Sea Fishing** — craft a sail-and-paddle outrigger canoe from logs, boards, rope & sailcloth for fast crossings to Coral Islet, deep offshore fishing (swordfish, tuna), and close-up whale watching

## Left from v0.18.0
- [ ] Climbing a boulder: on some flanks her feet float or sink up to half a metre (`groundAt` in `src/main.js` takes every rock for the same dome)
- [ ] Puddles show as pale films on distant grassy hills after rain
- [ ] Volcano bow: only from the tribute, nothing in the world hints at it
- [ ] A horse that means to leave the stable can wait at its front door for more than a minute (`monkey.py 17 7`, phase `5front`)

## To check
- Speed on the iPhone 14 with the new hair and clothes: needs a screenshot of Cog, Speed
