# Riding Island: how to work on it

A horse riding and survival game in the browser: three.js r160, ES modules, **no build step, no dependencies to install for the game itself**. The repo is the site; GitHub Pages serves `main` at https://igpenguin.github.io/riding-island/. `README.md` tells what is in the game, `tools/test/README.md` lists every test script.

## Every day

```
python3 tools/serve.py                 # http://localhost:8124, and an address for a phone in the same Wi-Fi
tools/check.sh                         # after every edit. Two seconds, silence means fine
python3 tools/test/<script>.py         # plays the game and takes pictures (tools/test/out/)
tools/publish.sh "what changed"        # check, stamp the version, commit, push, wait until it is online
```

Once per machine: `python3 -m venv .venv && . .venv/bin/activate && pip install playwright opencv-python numpy`, `npm i -g eslint`, and `gh auth login`. The tests use the Chrome that is installed. On a Mac they use the graphics card, on Linux they draw without one (`SOFT=1`/`SOFT=0` decides otherwise, `CHROME=/path` picks a browser).

**Never publish without `tools/stamp.py`** (`publish.sh` runs it): it puts a version behind every script, otherwise phones mix old files with new ones. The first screen shows the version.

## What the owner wants

He plays with one other person on an iPhone (Chrome, 725×331 sideways, 390×664 upright, css px). They play while you work and send short remarks. Take every remark literally, then look for the same fault elsewhere.

**Working together**
- Short answers. Say what is going on while working, send pictures of unfinished things, publish when something is done and checked.
- Polish counts more than quantity. He notices what clips, floats, flickers, stands in a silly place or makes no sense at that moment of the game.
- A new feature has to look natural in motion: hands on the thing, no impossible joints, nothing through the body. Film it and look.

**The world**
- A deserted island. Anything man-made is old, broken or overgrown, unless she built it. No signs, no banners. Things lie far apart.
- Realistic, in the direction of Red Dead Redemption 1. Weather changes slowly. A day is 30 minutes, a night 15.
- Horses are the heart of it. They have personalities and answer like real ones. They do not run far when spooked and do not lie down often. Taming needs only a lasso; all other tack is found or made.
- **Nobody leaves the island.** The ship takes a letter, she stays, and the last chapter is an island that runs well. After it one keeps playing.
- Wild dogs really take hens and goats, for good. That is the one harsh thing, and it is wanted. Horses, foals and cats are never taken. A fence, a tame dog or she herself stops them.

**Texts**
- Her own thoughts: first person, present tense, dry, short. One idea per bubble. Never before it makes sense, never an instruction manual.
- No big or frequent popups. No achievement for things that happen in the first minutes by themselves.

**Controls and screen**
- A tool is taken in hand and used with the big action button (axe, spade, bucket…). The Make page is for what costs material.
- Compass on top; the journal top right with the cog under it, the meters top left on the same line as the task. Bag bottom left, the horse button beside it, only while a horse of hers is near. No empty gap while the compass is not found yet.
- The big button stands off the corner, so that a thumb has room to aim with it; sprint is in the corner. The others stand round it at the same distance (`--cx`, `--cy` in `index.html`; `--o` makes all of them larger). What she holds sits on the rim of the big button. The big button says one or two words (`terse()` in `src/verb.js`); no odd colours, nothing half see-through.
- Map and compass show symbols, no names. Pins must not lag. Everything has to fit upright and sideways: check both.
- Sprint is a button that is switched on; running is the stick at its edge. No walking by itself from the stick.

## How it is built

- `src/main.js` holds the loop, herd, camera, lasso and the buttons; `src/survival.js` (`Survival`, called `s` or `surv`) the bag, recipes, saving, and one object for each part of the game: `s.ranch`, `s.stable`, `s.ring`, `s.school`, `s.ground`, `s.body`, `s.hbook`, `s.dogs`, `s.cats`, `s.hens`, `s.farm`, `s.story`, `s.diary`…
- A new part is a class in its own file with `constructor(s)`, `update(dt, t)`, `actions(near, R)` (what the big button may offer here), `data()` and `load(d)`. Hook it into `survival.js` next to its neighbours, inside `safely(...)`, so that an error in it does not stop the game. `s.c` is the bridge to `main.js` (rider, herd, camera, sound, fx, toast…).
- What she puts down or scatters goes to a small button of its own: `near(x, z, r, label, run, 1)` sets `s.lure`, never the big button.
- What a horse does is `H.act = {k, …}`, given with `s.nature.give(H, …)`, driven in `Nature.drive`, which returns `[speed, yaw]`. Head, ears and mouth are asked for through `H.motion.life` (`at`, `ear`, `lowW`, `longW`, `lickW`, `hark`…) and drawn in `gait.js`.
- Her arms are posed in `hands.js`: `R.hold(hand, position, frame|palm, shape, elbow)`.
- Wood: `oldWood(color)` in `src/matter.js` for boards, `campWood()` in `src/landcamp.js` for poles made with `timber()`. Both use the grain in `src/grain.js` and need `uv`; `paint()` in `props.js` drops it.
- Everything is made in code: shapes, textures, sounds. The only model files are the horse and the rider.

**Knobs**

| What | Where |
| --- | --- |
| length of day and night | `rate` in `src/weather.js` |
| how often each kind of weather comes, how long it stays | `NEXT`, `LAST` in `src/weather.js`; what she thinks about it, and her hat: `src/skies.js` |
| haze by the hour: all day, more while the sun is low, a sheet over the plain in the last light | `AIR` in `src/weather.js` |
| shade on a horse: under the belly, between the legs, under the throat, at the hooves | `FOOTING` in `src/footing.js` |
| the ground: from where it may be coarser, and how many dots it may be off | `EARTH` in `src/earth.js` |
| when shadows are drawn every second picture only (nothing near moves) | `LAMP` in `src/lamp.js` |
| herds on the plains: how many, how long they stay, from where the simple far shapes take over, arrows per ox | `OXEN`, `GOATS`, `STAY`, `FAR`, `END`, `HITS` in `src/plains.js` |
| how fast an ox becomes tame; nights until a calf, pause after it, how fast it grows, oxen of her own at most | `FEED`, `BRUSH`, `HAND`, `MEALS`, `NIGHTS`, `PAUSE`, `GROW`, `MOST` in `src/cattle.js` |
| the kick in mid-air: hearts and jumping it takes, how long it lasts; lessons | `HEART`, `JUMP`, `LEN` in `src/kick.js`; `NEED[4]` in `src/tricks.js`; the pose: `SKY` in `src/gait.js` |
| her clothes: names, texts, what each does, what it costs; which chest holds what | `WEAR`, `FIND` in `src/wardrobe.js`; how they look: `src/clothes.js` for cloth on the body, `src/trim.js` for hats, things in the hair, shoes, the armband, `src/herhair.js` for her hair (only what is in `LOOKS` can be had) |
| the capes: size, how the air takes them, flutter; colours | `CAPE`, `SHADES` in `src/cape.js` (what they lie on: `this.C` for her, `this.H` for the horse) |
| mice: from which day, how many, how often, what they eat, how often a cat gets one | `FROM`, `MANY`, `VISIT`, `BITE`, `CATCH` in `src/mice.js` |
| how near a wild herd has to be for a dog to bring it in, how long it tries | `NEAR`, `HERDING` in `src/knack.js` |
| how full a horse may be and still learn; tricks that work from the saddle | `SATED`, `Tricks.SADDLE` in `src/tricks.js` |
| marks: the light on a thing she can use, the shaft of light over what was pointed out | `makePin()`, `makeShaft()` in `src/think.js` |
| tricks: lessons in a row, the break after them, lessons per trick; and all their names | `ROW`, `BREAK`, `NEED`, `TRICKS`, `DOG`, `CAT` in `src/tricks.js`; what clears a full head: calls of `ease()` |
| fetch: throws until a dog brings it back every time, throws until it is tired, sticks on the island | `KNOW`, `TIRED`, `MANY` in `src/sticks.js` |
| dog breeds, and what puppies inherit | `BREEDS` and `cross()` in `src/dogbody.js`; which strays turn up: `genes()` in `src/dogs.js` |
| what each breed can do, and how much of it takes | `DOG`, `CAT`, `SOME` in `src/knack.js`; how often they do it by themselves: `seekT`, `seaT` there |
| wishes on the free days | `WISH` in `src/quest.js` |
| how often horses are remarked on | `talk` in `say()` of `src/nature.js` |
| how often the dogs come | `roam` in `src/dogs.js` (from day 3, not while `NIGHT` and `SAIL` in `src/story.js` are on) |
| how long a horse needs in the round pen, and when each sign shows | `T` in `start()`, `SIGN`, `PACE` in `src/roundpen.js` |
| how fast a horse learns, and how much on one day | the numbers in `practise()`, and `DAY` in `src/school.js` |
| how near a horse dares to go to what it fears; looks per day | `RING` and `H.eyed` in `src/ground.js` |
| thirst, heat, stiffness, stones | `tick()` and `riding()` in `src/body.js` (from day 3, not in races or on the night of the volcano) |
| the hurt wild horse: from which day, how far away, how near it lets her come, how lame, how much care brings it home | `FROM`, `FAR`, `RING`, `LAME`, `THICK`, `HOME` in `src/healer.js`; pause until the next one: `end()` (never in chapters 7 and 8) |
| where herbs grow, how many, how long until they are back | `HERB` and `lay()` in `src/herbs.js` |
| hot legs, sour stomachs, growing hooves | `LEG`, `BELLY`, `GROW`, `LONG`, `WALK` in `src/ails.js` |
| how fast a horse becomes a friend: what one day can bring, by riding, care, lessons | `DAY` and `KIND` in `src/bond.js` |
| how heavy trunks are, how the ground holds them, what they give at home | `HEAVY`, `HOLD`, `GAIN` in `src/haul.js` |
| which horses pull well, and which mind the thing behind them | `STRONG`, `JUMPY` in `src/haul.js` |
| trees together before a horse goes alone; places on the wood pile | `NEED`, `ROOM` in `src/yard.js` |
| how many pulls a palm needs, and which are young enough | `LEAN`, `fits()` in `src/roots.js` |
| how much a horse puts up with before it throws her | `cross()` and `TEMPER` in `src/body.js` |
| what each breed of dog or cat is good at | `src/knack.js` |
| the page about a dog, a cat, a goat or a hen | `src/pals.js` |
| where wild food grows and how much; what the new crops need | `WILD` in `src/wildfood.js`, `SOW` in `src/farm.js` (new ones at the end) |
| the hens' house: cost, how near a hen must live to move in; nests in the wild | `NEED`, `COME`, `N`, `BACK` in `src/coop.js` |
| nights until a foal comes, from which hour, how round the mare gets | `NIGHTS`, `DUSK`, `ROUND` in `src/family.js` |
| a foal's tries to stand, and the order of its first hour | `TRY`, `script()` in `src/family.js` |
| how fast a foal trusts her, and how much in one day | `trust()` in `src/family.js` |
| what she thinks about a line in the diary that was tapped, and where the pin goes | `TIPS`, `where()` in `src/tips.js` |
| the zebra: how fast, how high, how hard to rope and to sit, how often it stops by itself, how it learns; where it lives; its pattern | `ZEBRA`, `whereabouts()`, `STRIPES` in `src/zebra.js` (gene `Z`: `ZZ` is the zebra, `Zn` a foal with a few stripes) |
| how long a tail gets: short, normal, long | `TAIL` in `src/mane.js`; how fast it grows: `grow()` in `src/care.js` |
| how fast a horse goes and what it jumps, by hearts and practice | `FAST`, `pace()`, `sure()`, `shy()` (no jump before two hearts), `low()` (small jumps at two) in `src/trust.js` |
| hooves: shape, horn, rings; they are always bare, the iron of the model is taken off while loading | `src/hoof.js` |
| what can be roasted on a stick without the pot, and how long it takes | `src/roast.js` |
| where it is dry in the cave | `dryAt()` in `src/cave.js` |
| what cloth looks like from near: denim, wool, linen, jersey, snakeskin, fur… | `KINDS` in `src/dress.js` |
| her hairstyles: shapes; the skull and the hairline they grow from; how they move | `src/hairdo.js`; `src/scalp.js`; `src/herhair.js` |
| dress and skirts: length, width, folds | `HANG` in `src/skirt.js` |
| the bird that brings the blanket | `src/courier.js` |
| how strong a dye is before she moves the slider | `MILD` in `src/dye.js` (each piece its own: `col.k`; a horse: `hr.k`) |
| what she does in front of the mirror, and how long | `MIRROR` in `src/wardrobe.js`, the poses in `wait()` of `src/hands.js` |
| her own eyes: where the camera sits; how the camera stays inside the old house (`HOME`, `indoors()`) | `view()` in `src/eyes.js`; the button under the cog, held: how far the camera is |
| when a horse finds home (four hearts) or water by itself, what its ears point at | `knows()`, `hear()` in `src/sense.js`; what ground costs it: `price()` in `src/way.js` |
| which cats live where at the start | `START`, `SEX` and `lair()` in `src/cats.js` (add new ones at the end: old saves get them) |
| how near a cat lets her come, how often it eats | `lim` and `D.ate` in `think()` of `src/cats.js` |
| where the lighthouse and Eva's boat stand along the shore (an angle), how far inland, how high the stairs go | `BEARING`, `INLAND`, `TOP`, `TURN` in `src/oldlight.js`, `src/idasboat.js`; where she can walk on the tower: `step()` and `hold()`; their riddles: `lampDo()`, `boatDo()` in `src/puzzles.js` |
| where the cave lies, how large it is, the red hill over it, the level yard in front | `CAVE`, `mound()`, `court()` in `src/island.js` |
| height and width of the volcano; where pines grow | `CONE` and `pines()` in `src/island.js` |
| growing times and harvest | `SOW` in `src/farm.js` |
| hunger | `this.food` in `update()` of `src/survival.js` |
| chapters and their lists | `CHAPTERS` in `src/quest.js` |
| letters from home, and when | `POST` in `src/story.js` |

## Traps

- `material.clone()` loses `onBeforeCompile`: a copy of anything from `matter.js` is a plain material.
- Lines are long. A `//` inside a block on one line swallows the rest: use `/* */`.
- `THREE.MathUtils.smoothstep(x, a, b)` needs `a < b` and has x first; `smooth` in `island.js` is `(a, b, x)`. Files use both under the name `ss`: look at the top of the file.
- `Survival`, `Dog` and `Horse` are big. Check that a name is free before adding a field or a method.
- Waves exist twice, in JS and in GLSL (`src/island.js`): change both. The GLSL coast is made from the numbers of the JS one.
- A lookup in a map of the whole island goes through `onMap()` (GLSL) or `SPAN` and `MIDX` in `src/shade.js`: the maps are not centred on 0.
- The cave and the dunes (`now: 1` in `PLACES`) are written as the island is today. Other fixed places are written in old coordinates and pass through `wide()`; things measured on the island before its last growth pass through `grow()`. A save knows its island by `w` (`WORLD` in `src/migrate.js`). What stood in the old cave moves with it (`moved()`, `carry()`). If hills or landmarks move, or the plants of the island are laid out anew, run `tools/drawings.py`, because Eva's drawings show real places.
- `Ox` is a `Goat` with another `rig` (skeleton, skin, carriage: `RIG` in `src/goat.js`). Oxen are in `s.plains.oxen`, not in `animals.goats`. Goats with an `id` from `WILD` on belong to a herd of the plains and are not saved until they are hers.
- An ox inherits every field of `Goat`: `wait` there is seconds until the next walk (the pause after a calf is `calm_`).
- `goat.lead` is the rope, `goat.chief` the goat it follows. A butterfly's `v` is a vector, a lizard's a number.
- Two thoughts at once: `Think.say()` keeps the second (over 2600 ms) until the first can have been read; short ones come at once.
- `act` on a line of a chapter's list: what the big button prefers while that line is next.
- Numbers put into shaders need a decimal point. A new material needs compiling: have it in the scene while loading, or in `src/warm.js`, or the game stutters when it first shows.
- `src/see.js` and `src/ridge.js` leave out what is too small, out of view or behind a hill. Something that must always be drawn gets `frustumCulled = false`. `tools/test/seen.py` finds what is missing by mistake.
- The ground is one drawing, and its list of triangles is put together anew as she looks round (`src/earth.js`). `?test` draws the shadows every time; `__game.skim = 1` does it as in play.
- Near and far shapes of one plant are renewed in the same picture (`kin` in `src/landpack.js`), or a trunk is missing for a moment.
- As an app on the home screen the page has to lie in the normal flow at `100vh`: with a fixed root iOS leaves a black bar at the bottom.
- `s.hatted` means she wears a hat now, not that she owns one. All hats are shown through `R.hat`, because wind and horses take that object.
- Dye on clothes (`src/dye.js`): all of a piece that has the shade of its first point takes the colour, buckles and laces keep theirs. So the main cloth of a new piece comes first. Blouse, breeches, boots and belt take it in their shader (`uDye`, `uBelt`).
- Her boots are two shells, a shoe and a tube. `sewn()` in `src/boots.js` draws the tube out onto the shoe while loading.
- A dress takes the place of top and trousers: put it on with `ward.put()`, never by setting `w.top` alone, or the breeches stay on under it.
- Scrolling with a finger works only inside what `page()` in `src/screen.js` knows.
- The diamond at the bottom of the settings lends her every piece and colour (`ward.all`) until the game is loaded again. `own()` is what she may wear, `hers()` what she really has.
- Low leather shoes and ankle boots are her riding boots, cut lower in the shader (`CUT` in `src/trim.js`, `uTop` in `src/dress.js`); without high boots the breeches end at `uHem`.
- Names in `WEAR` share `s.items` with the bag: a new one must not be called like something in `ITEMS`.
- Eva's name may stand in any text: `src/eva.js` replaces it on the page by "somebody" until she is known. Texts must still read well then.
- `strap()` in `src/wildfood.js` returns a point one step beyond what it draws. For stems that carry something use `stem()`.
- The frame rate is a setting (`opts.half`) and never changes by itself.
- Do not cut CSS out of `index.html` with a regular expression.
- Heads of dogs, goats, hens and cats are rounded masses melted together (`blob`, `rod`, `smin`, `pod` in `src/goatbody.js`), after real animals. `iron()` takes folds out of a back that bends, `fuse()` joins head and neck without an edge: use both after changing a body, and look from behind too.
- Markings of dogs, cats and goats are drawn on a position that has run like ink (`vInk`, `INK` in `src/goatbody.js`, its own for every animal). Draw new ones the same way: no straight edges, no circles, nothing the same on both sides. Faces stay exact.
- Skins that lie on each other (leg and trunk) need the same colour rule in the shader, or they flicker.
- Fur of dogs, cats and goats is drawn in layers (`LAY`, `lod()`): near ones cost up to 17 drawings of the body.
- Far plants are made from the points of the near ones (`sparse()` in `src/landpack.js`, `fewer()` in `src/flora.js`), so nothing changes shape as she comes nearer. Do not draw a second, simpler tree.
- Buttons that act when the finger comes down carry `data-now`: `src/screen.js` must not click them again when it lifts.
- Where she builds, nothing may grow: `wipe()` in `src/landpack.js`.

**Saves** live in the browser under `riding-island.save`. Old ones must always load: never rename or drop a field, give new ones a default. `tools/test/old_ending.py` and `save_from_smaller_island.py look` open old saves.

A new game never deletes the old island: `keepOld()` puts it aside as `save.before`, `save.before2`, `save.before3`, and Load offers them.

**Speed.** The phone is close to its limit. Cog → Speed (`src/bench.js`) measures on the phone which part of the picture costs how much: ask for a screenshot. Now 150 to 200 draw calls and 0.4 to 0.55 million triangles (`tools/test/perf.py`). Merge or instance shapes, hide what is far, allocate nothing per frame, no new full-screen passes.

## Testing

`?test` in the address stops the loop; scripts step it. Everything is reachable through `window.__game` (`surv`, `herd`, `rider`, `weather`, `camSet`, `step`, `render`…). Look at a picture after every visual change, at film strips (`strips.py`) after every change of motion.

Before publishing something big: `real_loop.py`, `story_1_6.py`, `story_7_8.py`, `old_ending.py`, `broken.py`, and random play with everything built: `RING=1 DOGS=1 STABLE=1 python3 tools/test/monkey.py 91 7` (seed, minutes; it must end with `problems []`).

If the deploy fails with "No artifacts named github-pages", run it again: `gh run rerun <id>`.

## Still open

- **iPhone 16, before the work of 25 Dec 2026: 54 fps at the lightest step**, 10 to 12 ms a picture, not limited by its dots but by shapes and draw calls. Not measured since. The iPhone 14 gets hot. Ask for a new screenshot of the speed test before adding anything heavy.
- The later chapters (volcano, ship, last chapter) have been played by scripts, hardly by people. Expect remarks about pace and texts.
- Round pen, stable, dogs and foal lessons are new (25 Dec 2026) and not yet tuned on a phone.
- Two arm actions right after each other can look odd for a split second (`JOINTS=1` in `monkey.py` lists them).
- About 150 unused names in `src/` (eslint `no-unused-vars`): harmless, worth a quiet afternoon.
