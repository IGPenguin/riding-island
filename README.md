# Riding Island

A 3D horse riding game on a tropical oasis island, built with three.js. No build step: the repo is the site.

You wake up beside a shipwreck, alone. On the second morning there are hoofprints. Tame and name wild horses, ride the surf, build a camp and a paddock, herd goats, and breed foals with real coat genetics. Goats, gulls and parrots live here too. A full day and night takes five minutes, and the weather drifts between sun, rain and fog.

## Controls

| Action | Touch | Keyboard | Gamepad |
| --- | --- | --- | --- |
| Move | left thumb | WASD / arrows | left stick |
| Look | right thumb | drag | right stick |
| Gallop / run | Gallop (toggle) | Shift | RT or LT |
| Jump; standing still on a horse, rear up | Jump / Rear up | Space | A |
| Pet a horse or goat, on foot or from the saddle | Pet | H | D-pad up |
| Action: whatever makes sense here (take, chop, cook, feed, sleep), otherwise the tool in hand (throw, shoot, swing) | big button | E, F or click | X or RB |
| Bow: hold to aim, let go to shoot. Lasso: hold to pull | hold the big button, slide to aim | hold E | hold X |
| Get on / down | Get on, Get down | G | B |
| Whistle for the horse you rode last | Whistle | Q | Y |
| Switch lasso / bow / axe | small button | X | LB |
| Bag and crafting | Bag | I or Tab | D-pad down |
| Diary and map | Diary | J | D-pad left |
| Fences: place / fence, gate, take down / done | big button, bar | E / X / Esc | X / LB / B |
| Settings: sound, camera, save code, time and weather | gear | M or Esc | Back |

**Living here:** the shipwreck up the beach holds a lasso, an axe and a bow. Fell a palm, chop the trunk into logs and gather the pieces, then make boards, arrows, a campfire, a shelter or a horse jump. Pick bananas, coconuts, clams and flowers, and gather fur where the goats graze. Goats give meat, fur and hides. Put up to five ingredients in the pot: the mix decides the dish and its bonus. The diary holds each day's list, and writes a recap from what you did. Food and warmth fall slowly; running low only slows you down on foot. Progress saves in the browser; Settings has a link or code that carries the whole game to another phone.

**The island** is about 600 m across: Wreck Beach, the Oasis, the Lookout (a rocky mountain), the Dunes, the Flower Meadow, the Deep Green (jungle) and Heron Lagoon. Places appear on the map in the diary once you have been there. Saves from the first, smaller island are moved over, camp and fences included (`src/migrate.js`).

**Feeding:** gather tall grass and give it to horses and goats by hand. Horses also like bananas and coconut.

**Ranching:** make boards, choose Fences and gates in the bag, and walk along placing panels. Face a gap to close it. Gates open for a rider. A flower makes a goat follow you, or walk behind goats to push them. A mare and a stallion (or two goats) that spend the night in the same grassy pen, and are not family, have young in the morning. Foals grow up in three days.

**Coat genetics:** Extension, Agouti, Cream, Dun, Grey and Tobiano, each inherited as two copies (`src/genes.js`). The white mare is a grey who was born bay, so she can have coloured foals. The herd page in the diary shows parents and hidden genes.

**Taming:** get within about 15 m of a wild horse, face it and throw. Hold to pull while it is calm, let go when it bolts. Then climb on and keep your balance until it settles.

On iPhone, use Share → Add to Home Screen for full screen.

## Run it locally

`python3 -m http.server` in this folder, then open http://localhost:8000.

## Deploy

GitHub Pages serves the `main` branch from the root folder (Settings → Pages → Deploy from a branch).

## Code

- `src/island.js` island shape and wave maths, shared by gameplay and shaders
- `src/ocean.js`, `src/world.js` sea, ground, sky, palms, plants, wind
- `src/horse.js`, `src/rider.js` gaits, tack; the rider's pose rig and the skinned model that follows it
- `src/weather.js`, `src/post.js`, `src/grass.js` day cycle and weather, bloom and sun shafts, grass field
- `src/genes.js`, `src/ranch.js` coat genetics; fences, pens, breeding
- `src/quest.js` the diary: checklists and recaps
- `src/cook.js`, `src/forage.js` dishes and gathering
- `src/survival.js` shipwreck, bag, crafting, archery, camp, saving
- `src/animals.js` goats, gulls, parrots
- `src/music.js`, `src/audio.js` generated music that follows the time of day; synthesised sounds
- `src/map.js`, `src/icons.js`, `src/savecode.js` hand-drawn map, icons, save codes
- `src/main.js` game rules, herd, lasso, camera
- `tools/` scripts that made the horse (coat, head shape, forelock), the lighter herd mesh and the rider

## Credits

- Horse: ["Bay Horse" by vinish.dev](https://vinish.dev/free-3d-models/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: coat, mane and tail recoloured white; head and throat reshaped; forelock thickened; a reduced index list added for distance. Keep this credit if you share the game.
- Rider: an avatar from the [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), MIT (`assets/rider-LICENSE.txt`), via [avatar-studio](https://github.com/gokerabidine-gif/avatar-studio). Changes: breeches, boots, belt and ponytail bones.
- [three.js](https://threejs.org) r160 and its water normal map, MIT (`lib/three-LICENSE.txt`)
