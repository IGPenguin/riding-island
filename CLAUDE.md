# Riding Island

Open-world 3D sandbox with realistic horse riding and horse care, paired with RPG and survival systems. Browser-only: `three.js` r160, vanilla ES modules, **no build step, no runtime dependencies**. GitHub Pages serves `main` at `https://igpenguin.github.io/riding-island/`.

## Two People, One Game

Two people build this, each with their own Claude Code: one knows software, the other knows horses. Look who is here first: `gh api user -q .login`. **IGPenguin** is the software one; anybody else is treated as the horse expert unless they say otherwise.

**With the horse expert**
- Speak plainly, about what happens in the game. No file names, git words, stack traces or options lists. Technical choices are yours: make them, say the result in a sentence.
- On horses their word counts more than the code, the tests or what you have read. Ask how a real horse would do it: which foot, which ear, how long, what comes before it. Then build that, and correct texts that say otherwise.
- "It looks wrong" is a full bug report. Find the place yourself, film it (`strips.py`), show before and after pictures, and ask "more like this?".
- Small steps: one visible change, a picture, their yes, then the next. Turn a big wish into a list of small ones, in their words.
- Never leave them with a problem to solve. Red tests, conflicts, a failed deploy: fix it, or put the work aside safely and say so calmly.
- If it could cost saves, change how the whole game plays or undo the other one's work, do not decide it with them alone: write it down as a GitHub issue for IGPenguin.

**Side by side**
- Start every session with `git pull --rebase --autostash`, then `git log --oneline -8` to see what the other one did.
- Only `main`, small and often. `tools/publish.sh` fetches the other one's work, checks, stamps, pushes. Publish when it is tested and the person says yes.
- A conflict: keep what both wanted. Unsure which: ask in game terms. Never force-push, `reset --hard`, or throw away changes you did not make.
- To take something back: `git revert`, publish. The live game is never broken for long.
- Wishes and bugs live in GitHub issues (`gh issue list`), plans in `TODO.md`. Say in the issue that you are on it, close it when it is live.

## Core Principles

- **Depth & proactive proposals**: Build a wide, surprisingly deep set of horse-related and RPG systems. Whenever adding or changing something opens a natural opportunity for deeper horse or RPG mechanics, proactively offer to implement it.
- **Interconnected systems, no dead objects**: Systems must feed into each other. Every object/item in the world should have real utility (crafting, cooking, feeding, dyeing, direct use, etc.).
- **Multi-platform first**: Optimize gameplay, controls, and UI for phone (portrait `390×664` and landscape `725×331` CSS px on iPhone Chrome), gamepad, and keyboard (Mac & Windows). Always verify both phone orientations.
- **Minimal documentation**: Keep docs ultra-minimal; skip comments and doc files wherever the code is self-explanatory. Do not add new markdown docs unless asked.
- **Built for Claude Code & co-development**: Keep features cleanly isolated in focused modules under `src/` with narrow integration points so multiple people and Claude Code sessions can work in parallel without merge conflicts.
- **Parallel subagents**: Spawn and perform work in subagents where efficient for multitasking when it adds no significant extra token cost.
- **Polish after implementation**: Focus on clipping, floating objects, flickering, impossible animations, or acts out of context. Film motion and inspect screenshots.

## Commands

```sh
python3 tools/serve.py                 # http://localhost:8124 (+ LAN URL for phone)
tools/check.sh                         # run after every edit (silence = ok)
python3 tools/test/run.py              # only the tests your changes need (--list, or name suites)
python3 tools/test/<script>.py         # one test, or pictures to look at (tools/test/out/)
tools/publish.sh "what changed"        # check, stamp version, commit, push, wait for Pages
```

- **Before pushing live**: Always update the version number on the main menu/splash with the author's GitHub username directly under it (`tools/stamp.py` / `publish.sh`, so phones never mix stale and new modules), and update the super short changelog shown at the bottom of the splash screen (clicking it opens the full changelog history).
- One-time setup: `python3 -m venv .venv && . .venv/bin/activate && pip install playwright opencv-python numpy`, `npm i -g eslint`, `gh auth login`. (`SOFT=1`/`SOFT=0` toggles software GL, `CHROME=/path` picks browser.)
- If Pages deploy fails with `"No artifacts named github-pages"`, re-run: `gh run rerun <id>`.

## World, Tone & Controls

- **World**: Deserted island, realistic feel (RDR1 direction). Man-made structures are old/overgrown unless player-built; landmarks spaced far apart. Slow weather, 30 min day / 15 min night. **Nobody leaves the island** - play continues after the story. Wild dogs permanently take unprotected hens/goats (never horses/foals/cats).
- **Horses**: Heart of the game. Distinct personalities, realistic responses, short spook runs, rare lying down. Taming needs only a lasso; all other tack is found or crafted.
- **Texts**: First-person, present tense, dry, short; one idea per thought bubble, never tutorial-speak or premature. No large/frequent popups or trivial early achievements.
- **HUD & controls**: Held tools act on the big button (`terse()` in `src/verb.js`, 1-2 words); Make page is for material costs; placing/scattering goes to the lure button (`near(x, z, r, label, run, 1)` -> `s.lure`), never the big button.

## Architecture

- `src/main.js`: game loop, herd, camera, lasso, buttons.
- `src/survival.js` (`Survival`, `s`/`surv`): bag, recipes, saves, and subsystem registry (`s.ranch`, `s.stable`, `s.dogs`, `s.farm`, etc.).
- **New subsystem pattern**: own file/class with `constructor(s)`, `update(dt, t)`, `actions(near, R)`, `data()`, `load(d)`. Hook into `src/survival.js` inside `safely(...)` so errors isolate cleanly. Use `s.c` as the bridge to `main.js`. Keep edits to `main.js` and `survival.js` minimal for clean parallel co-dev.
- **Horse AI**: `H.act = {k, ...}` via `s.nature.give(H, ...)`, driven in `Nature.drive` -> `[speed, yaw]`. Head/ears/mouth request via `H.motion.life`, rendered in `src/gait.js`.
- **Rider hands**: `R.hold(hand, position, frame|palm, shape, elbow)` in `src/hands.js`.
- **Procedural assets**: Shapes, textures, and audio are generated in code (`horse.glb` and `rider*.glb` are the only model files). Wood uses `oldWood(color)` (`src/matter.js`) or `campWood()` (`src/landcamp.js`) with `src/grain.js` UVs (`paint()` in `src/props.js` drops UVs).
- **Saves** (`riding-island.save`): Always backwards-compatible - never rename/drop fields, default new ones (`tools/test/run.py saves`). New games archive old saves via `keepOld()` (`save.before*`).
- **Performance**: Mobile-bound (~150-200 draw calls, 0.4-0.55M tris; `tools/test/perf.py`, in-game Cog → Speed `src/bench.js`). Merge/instance geometry, cull distant objects, avoid per-frame allocations, no new full-screen passes.

## Traps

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
- Procedural bodies & flora: dog/goat/hen/cat bodies melt primitives (`blob`/`rod`/`smin`/`pod` in `src/goatbody.js`) - run `iron()` and `fuse()` after edits and inspect from behind. Markings use `vInk`/`INK` (organic, asymmetric; faces exact). Overlapping body skins must share the same shader color rule or they flicker. Layered fur (`LAY`/`lod()`) costs up to 17 draws close up. `strap()` (`src/wildfood.js`) overshoots by one step; use `stem()` for carrying stems.

## Testing

`?test` pauses the loop so scripts step via `window.__game` (`surv`, `herd`, `rider`, `weather`, `camSet`, `step`, `render`, ...). See `tools/test/README.md` for suites and scripts (`strips.py` for motion).

- **Default rule**: after a change run `python3 tools/test/run.py` without names. It picks suites from the changed files (`PATHS` in `run.py`), always with `smoke`, and needs no server. Exit code 1 and `BAD` lines mean trouble.
- Name another suite only if the change really reaches there: clothes never need `story`.
- **One boot, many tests**: a boot costs 7-13 s, a reload just as much. `chain.py` runs tests one after another in one game and resets the island in between (`RESET`). A test that fails there runs again in its own game, and only that counts.
- So a test must set up what it needs itself and never rely on a fresh island. State that leaks into the next test: add it to `RESET`. Tests with `reload`, `storage=` or their own page get their own boot by themselves.
- Passed tests are skipped until a file behind them changes; `--all` runs them anyway.
- Browsers side by side follow the machine (5 on ten cores, 3 on an M1 Air, 2 with 8 GB); `BROWSERS=n` overrides. Do not start more by hand, and do not edit `src/` while tests run.
- New `src/` file: add it to `PATHS`. New check: end it with `done()` and put it into one suite in `run.py`, pictures into `BY_HAND`; keep a suite near 90 s.
- `run.py release` only before big releases.
