# Riding Island

Open-world 3D sandbox with realistic horse riding and horse care, paired with RPG and survival systems. Browser-only: `three.js` r160, vanilla ES modules, **no build step, no runtime dependencies**. GitHub Pages serves `main` at `https://igpenguin.github.io/riding-island/`.

## Two People, One Game

Two people build this, each with their own Claude Code. `gh api user -q .login` says who is here: **IGPenguin** knows the software side best, the other one knows horses best.

- On horses the horse expert's word beats the code and the tests. Unsure how a real horse does it: ask them.
- With them, talk about the game rather than the code unless they want the details, show pictures, and sort out git, tests and deploys yourself.
- Start with `git pull --rebase --autostash` and `git log --oneline -8`. Work on `main`, small and often; `tools/publish.sh` fetches, checks, stamps and pushes.
- In a conflict keep what both wanted. Never force-push or throw away the other one's changes; undo with `git revert`.
- Wishes and bugs live in GitHub issues, plans in `TODO.md`. Changes that could break saves: talk to each other first.

## Core Principles

- **Depth & proactive proposals**: Build a wide, surprisingly deep set of horse-related and RPG systems. Whenever adding or changing something opens a natural opportunity for deeper horse or RPG mechanics, proactively offer to implement it.
- **Interconnected systems, no dead objects**: Systems must feed into each other. Every object/item in the world should have real utility (crafting, cooking, feeding, dyeing, direct use, etc.).
- **Multi-platform first**: Optimize gameplay, controls, and UI for phone (portrait `390×664` and landscape `725×331` CSS px on iPhone Chrome), gamepad, and keyboard (Mac & Windows). Always verify both phone orientations.
- **Minimal documentation**: Keep docs ultra-minimal; skip comments and doc files wherever the code is self-explanatory. Do not add new markdown docs unless asked.
- **Token-lean tooling**: Tests, scripts and everything else that is not the game cost as few tokens as possible. Design them to be silent when all is well, to print only the cause when it is not (short, each one once), to tell a broken setup from a broken game, to sort out their own setup and hiccups, and never to repeat what has passed. If one wastes a run, fix the tool, not just the run.
- **Built for Claude Code & co-development**: Keep features cleanly isolated in focused modules under `src/` with narrow integration points so multiple people and Claude Code sessions can work in parallel without merge conflicts.
- **Parallel subagents**: Spawn and perform work in subagents where efficient for multitasking when it adds no significant extra token cost.
- **Gear does what it would do in real life**: Attributes follow from what a thing is for. Horse boosts only on riding gear, jewels and gowns give charm but cost stealth, armour protects and weighs. No stat just to fill a slot (`tools/test/wardrobe.py` checks it).
- **Polish after implementation**: Focus on clipping, floating objects, flickering, impossible animations, or acts out of context. Film motion and inspect screenshots.

## Commands

```sh
python3 tools/serve.py                 # http://localhost:8124 (+ LAN URL for phone)
tools/check.sh                         # run after every edit (silence = ok)
python3 tools/phone.py                 # address for a real phone; then `phone.py run file.js` runs there
python3 tools/test/run.py              # only the tests your changes need (--list, or name suites)
python3 tools/test/<script>.py         # one test, or pictures to look at (tools/test/out/)
tools/publish.sh "what changed"        # check, stamp version, commit, push, wait for Pages
```

- **Before pushing live**: Always update the version number on the main menu/splash with the author's GitHub username directly under it (`tools/stamp.py` / `publish.sh`, so phones never mix stale and new modules), and update the super short changelog shown at the bottom of the splash screen (clicking it opens the full changelog history).
- **After pushing live**: test output goes. `publish.sh` clears `tools/test/out` and old browser profiles by itself; delete your own pictures, logs and copies in the scratchpad too, those of your subagents included. Keep patches, notes and anything not merged yet, and leave folders of running agents alone.
- One-time setup: `python3 -m venv .venv && . .venv/bin/activate && pip install playwright opencv-python numpy`, `npm i -g eslint`, `gh auth login`. (`SOFT=1`/`SOFT=0` toggles software GL, `CHROME=/path` picks browser.)
- If Pages deploy fails with `"No artifacts named github-pages"`, re-run: `gh run rerun <id>`.

## World, Tone & Controls

- **World**: Deserted island, realistic feel (RDR1 direction). Man-made structures are old/overgrown unless player-built; landmarks spaced far apart. Slow weather, 30 min day / 15 min night. **Nobody leaves the island** - play continues after the story. Wild dogs permanently take unprotected hens/goats (never horses/foals/cats).
- **Horses**: Heart of the game. Distinct personalities, realistic responses, short spook runs, rare lying down. Taming needs only a lasso; all other tack is found or crafted.
- **Texts**: First-person, present tense, dry, short; one idea per thought bubble, never tutorial-speak or premature. No large/frequent popups or trivial early achievements.
- **HUD & controls**: Held tools act on the big button (`terse()` in `src/verb.js`, 1-2 words); Make page is for material costs; feeding and offering is always the big button with the food as its icon (`near(x, z, r, label, run, 2, itemId)` for somebody further off: weakest of all, tap offers, hold uses the tool). Touch buttons: the big one and one ring of eight slots round it, nothing outside (`tools/test/slots.py`). A second thing to do (`1` -> `s.lure`) goes on the big button when nothing else is there, otherwise into the upper left slot, shared with Pack and the shield.

## Architecture

- `src/main.js`: game loop, herd, camera, lasso, buttons.
- `src/survival.js` (`Survival`, `s`/`surv`): bag, recipes, saves, and subsystem registry (`s.ranch`, `s.stable`, `s.dogs`, `s.farm`, etc.).
- **New subsystem pattern**: own file/class with `constructor(s)`, `update(dt, t)`, `actions(near, R)`, `data()`, `load(d)`. Hook into `src/survival.js` inside `safely(...)` so errors isolate cleanly. Use `s.c` as the bridge to `main.js`. Keep edits to `main.js` and `survival.js` minimal for clean parallel co-dev.
- **Horse AI**: `H.act = {k, ...}` via `s.nature.give(H, ...)`, driven in `Nature.drive` -> `[speed, yaw]`. Head/ears/mouth request via `H.motion.life`, rendered in `src/gait.js`.
- **Rider hands**: `R.hold(hand, position, frame|palm, shape, elbow)` in `src/hands.js`.
- **Procedural assets**: Shapes, textures, and audio are generated in code (`horse.glb` and `rider*.glb` are the only model files). Wood uses `oldWood(color)` (`src/matter.js`) or `campWood()` (`src/landcamp.js`) with `src/grain.js` UVs (`paint()` in `src/props.js` drops UVs).
- **Saves** (`riding-island.save`): Always backwards-compatible - never rename/drop fields, default new ones (`tools/test/run.py saves`). New games archive old saves via `keepOld()` (`save.before*`).
- **Where the time goes** (measured v0.43.0): dots, not triangles. The ground shader is 15-38% of a picture, four looks per edge instead of two 10%, a quarter of the dots saves 40%. All grass together is 4-8%, view distance 1-6%. Landscape costs what portrait does. So phones draw at 1.5 and `post.js` sharpens.
- **Crowds** (iPhone 16, v0.46.0): triangles, not dots. Fur layers and noise per vertex cost most, so `src/thick.js` shares layers and finer horses, and `inked()` works out markings once. `mediump` gained nothing. Of 11 s loading, 6 go into building shapes.
- **Measuring**: compare A and B in turns within one run, since the chip changes its clock. The iOS simulator shows the page's memory but not textures and shapes, and its speed is the Mac's: only a real phone counts.
- **three.js stays at r160**: r188 has nothing for dots, changes the light and breaks our shader chunks; WebGPU is slower with many drawings (looked up January 2027).
- **Graphics choices**: `src/gfx.js` (Settings, Picture, More) holds presets and every step; `Lean` in it goes lighter after a visit that broke off (out of memory). `src/pace.js` only moves sharpness, grass and distance.
- **Crash reports**: `src/blackbox.js` keeps a few facts in the phone's memory; after a visit that broke off the next one makes a GitHub issue, if none with the same words is open (or closed for that version). Only from the live site.
- **Performance**: Mobile-bound (~150-200 draw calls, 0.4-0.55M tris; `tools/test/perf.py`, in-game Cog → Speed `src/bench.js`). Merge/instance geometry, cull distant objects, avoid per-frame allocations, no new full-screen passes.

## Traps

- After loading `spare()` lets go of static vertex lists (`src/spare.js`): `.array` still works but reads back from the card, so never do it every frame. Large static normals are `Int8` with four numbers a point: use `getX`, not `array[i * 3]`. `spent()` canvases are gone after upload.
- Leaf edges need `alphaToCoverage`: `post.main.samples` never below 2. The picture has no alpha (`R11F_G11F_B10F`).
- `material.clone()` drops `onBeforeCompile` - cloned `matter.js` materials become plain.
- Some blocks are single-line: use `/* */` instead of `//` inside one-line blocks.
- `THREE.MathUtils.smoothstep(x, a, b)` requires `a < b` with `x` first; `smooth(a, b, x)` in `src/island.js` has `x` last. Both are aliased `ss` - check imports.
- `Survival`, `Dog`, and `Horse` are large: check field/method names before adding.
- Waves exist in both JS and GLSL (`src/island.js`): update both. Island-wide map lookups must go through `onMap()` (GLSL) or `SPAN`/`MIDX` (`src/shade.js`) - maps are not centered on 0.
- Coordinates: cave & dunes (`now: 1` in `PLACES`) use current island coords; older fixed places pass through `wide()` / `grow()` (`WORLD` in `src/migrate.js`). If hills, landmarks, or flora move, re-run `tools/drawings.py`.
- `Ox` extends `Goat` (`RIG` in `src/goat.js`, stored in `s.plains.oxen`, not `animals.goats`). Wild plains goats (`id >= WILD`) are unsaved until tamed. `goat.wait` is walk cooldown (calf pause is `calm_`), `goat.lead` is rope, `goat.chief` is leader. Butterfly `v` is a vector; lizard `v` is a number.
- Shaders need decimal points on float literals. Pre-compile new materials during load or in `src/warm.js` to avoid first-frame stutter.
- Culling & LOD: `src/see.js` and `src/ridge.js` cull small/occluded meshes (`frustumCulled = false` to exempt; check `tools/test/seen.py`). Renew near/far plant meshes together (`kin` in `src/landpack.js`); derive far flora from near points (`sparse()`/`fewer()`), never a separate tree mesh. Call `wipe()` (`src/landpack.js`) where player builds.
- Ground triangles rebuild dynamically (`src/earth.js`); `?test` redraws shadows every frame (`__game.skim = 1` matches live play).
- iOS PWA & UI: page root must stay in normal flow at `100vh` (fixed root causes black bottom bar). Touch scroll only works inside containers registered in `page()` (`src/screen.js`). Touch-down buttons need `data-now` so `screen.js` doesn't re-click on lift. Don't strip CSS from `index.html` with regex. `opts.rate` (`src/rate.js`) controls FPS and never auto-switches; 40/120 only on ~120 Hz screens.
- Wardrobe: `s.hatted` means currently wearing (not owning); display all hats through `R.hat`. Dye (`src/dye.js`) tints vertices matching the first vertex's shade - put main cloth first. Boots stitch shoe + tube on load (`sewn()` in `src/boots.js`); low shoes/ankle boots clip via shader (`CUT` in `src/trim.js`, `uTop`/`uHem` in `src/dress.js`). Equip dresses via `ward.put()`, never `w.top` alone. `WEAR` keys share `s.items` - never collide with `ITEMS`. `ward.all` (settings diamond) lends everything (`own()` vs `hers()`).
- Thoughts & names: `Think.say()` queues long thoughts (>2600 ms); `act` on a chapter line biases the big button. `src/eva.js` swaps `"Eva"` for `"somebody"` until discovered - texts must read naturally either way.
- Parrots: `s.bird` is the flock (`src/parrot.js`), and `s.bird.st/b/name` mean the one in front; each bird is a `Macaw` in `s.bird.mine`. `s.bird.home` is the build or null, no method.
- Procedural bodies & flora: dog/goat/hen/cat bodies melt primitives (`blob`/`rod`/`smin`/`pod` in `src/goatbody.js`) - run `iron()` and `fuse()` after edits and inspect from behind. Markings use `vInk`/`INK` (organic, asymmetric; faces exact). Overlapping body skins must share the same shader color rule or they flicker. Layered fur (`LAY`/`lod()`) costs up to 17 draws close up. `strap()` (`src/wildfood.js`) overshoots by one step; use `stem()` for carrying stems.

## Testing

`?test` pauses the loop so scripts step via `window.__game` (`surv`, `herd`, `rider`, `weather`, `camSet`, `step`, `render`, ...). See `tools/test/README.md` for suites and scripts (`strips.py` for motion).

- **Default rule**: after a change run `python3 tools/test/run.py` without names. It picks suites from the changed files (`PATHS` in `run.py`), always with `smoke`, and needs no server. Exit code 1 and `BAD` lines mean trouble.
- Name another suite only if the change really reaches there: clothes never need `story`.
- **One boot, many tests**: a boot costs 7-13 s, a reload just as much. `chain.py` runs tests one after another in one game and resets the island in between (`RESET`). A test that fails there runs again in its own game, and only that counts.
- So a test must set up what it needs itself and never rely on a fresh island. State that leaks into the next test: add it to `RESET`. Tests with `reload`, `storage=` or their own page get their own boot by themselves.
- Passed tests are skipped until a file behind them changes; `--all` runs them anyway.
- Spend few tokens here: finish the edits, then run it once. It prints only what failed and a last line, finds `.venv` by itself and tries dropped connections again.
- Browsers side by side follow the machine (5 on ten cores, 3 on an M1 Air, 2 with 8 GB); `BROWSERS=n` overrides. Do not start more by hand, and do not edit `src/` while tests run.
- New `src/` file: add it to `PATHS`. New check: end it with `done()` and put it into one suite in `run.py`, pictures into `BY_HAND`; keep a suite near 90 s.
- `run.py release` only before big releases.
