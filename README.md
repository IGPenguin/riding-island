# Riding Island

A 3D horse riding game on a tropical oasis island, built with three.js. No build step: the repo is the site.

Ride through the surf, get on and off, whistle for your horse, collect shells, jump driftwood and fallen palms, swim, and lasso and tame four wild horses. Goats, gulls and parrots live here too. A full day and night takes five minutes, and the weather drifts between sun, rain and fog.

## Controls

| Action | Touch | Keyboard | Gamepad |
| --- | --- | --- | --- |
| Move | left thumb | WASD / arrows | left stick |
| Look | right thumb | drag | right stick |
| Gallop / run | Gallop (toggle) | Shift | RT or LT |
| Jump (rear when standing) | Jump | Space | A |
| Get on / down, chop, take, cook, sleep | middle button | E | X |
| Whistle | Call | Q | Y |
| Use tool: lasso (hold to pull), bow (hold to aim, let go to shoot) | tool button, slide to aim | F | B or RB |
| Switch lasso / bow | small button | X | LB |
| Bag and crafting | bag button | I or Tab | D-pad down |
| Diary | book button | J | D-pad left |
| Camera distance | top right | C | R3 |
| Skip to next time of day | top right | T | Back |
| Weather: changing, sunny, rain, fog | top right | R | D-pad up |

**Living here:** the shipwreck up the beach holds a lasso, an axe and a bow. Chop palms for wood, leaves and coconuts, then make boards, arrows, a campfire, a shelter or a horse jump. Pick bananas, coconuts, clams and flowers, and gather fur where the goats graze. Goats give meat, fur and hides. Put up to five ingredients in the pot: the mix decides the dish and its bonus. The diary holds each day's list, and writes a recap from what you did. Food and warmth fall slowly; running low only slows you down on foot. Progress saves in the browser.

**Taming:** get within about 15 m of a wild horse, face it and throw. Hold to pull while it is calm, let go when it bolts. Then climb on and keep your balance until it settles.

On iPhone, use Share → Add to Home Screen for full screen.

## Run it locally

`python3 -m http.server` in this folder, then open http://localhost:8000.

## Deploy

Every push to `main` deploys through `.github/workflows/deploy.yml`. In the repo's Settings → Pages, set Source to **GitHub Actions** once.

## Code

- `src/island.js` island shape and wave maths, shared by gameplay and shaders
- `src/ocean.js`, `src/world.js` sea, ground, sky, palms, plants, wind
- `src/horse.js`, `src/rider.js` gaits, tack, rider
- `src/weather.js`, `src/post.js`, `src/grass.js` day cycle and weather, bloom and sun shafts, grass field
- `src/quest.js` the diary: checklists and recaps
- `src/cook.js`, `src/forage.js` dishes and gathering
- `src/survival.js` shipwreck, bag, crafting, archery, camp, saving
- `src/animals.js` goats, gulls, parrots
- `src/main.js` game rules, herd, lasso, camera
- `tools/` scripts that made the white coat and the lighter herd mesh

## Credits

- Horse: ["Bay Horse" by vinish.dev](https://vinish.dev/free-3d-models/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: coat, mane and tail recoloured white; a reduced index list added for distance. Keep this credit if you share the game.
- [three.js](https://threejs.org) r160 and its water normal map, MIT (`lib/three-LICENSE.txt`)
