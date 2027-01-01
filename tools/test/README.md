# Testing Riding Island

```
python3 -m venv .venv && . .venv/bin/activate && pip install playwright opencv-python numpy   # once
python3 tools/test/run.py                # smoke and the suites that fit the changed files
python3 tools/test/run.py clothes hair   # these suites and smoke
python3 tools/test/run.py --list         # what is in each suite, and which files lead to it
python3 tools/test/run.py release        # everything, only before a big release
```

`run.py` starts its own server for the checkout it lives in, runs as many browsers side by side as the machine carries, lets tests share a running game (`chain.py`), gives one that fails there a game of its own, starts a browser that hangs once more, skips what has passed since its files changed (`--all` does not), and prints one line per test. Logs and pictures: `tools/test/out/<test>/`.

| Suite | Seconds | |
|---|---|---|
| `smoke` | 42 | always: the syntax of every module, and the page as a player gets it |
| `clothes` | 44 | what she wears: her page, every new piece, capes, the mirror |
| `hair` | 38 | her hair, hats and helmets (hats and newclothes make pictures to look at) |
| `horse` | 65 | how it moves, what it does by itself, hearts, mane and tail |
| `care` | 86 | tack, its page, hooves, health and illness |
| `lessons` | 50 | groundwork, schooling, the working horse |
| `animals` | 94 | dogs, cats, hens and small game |
| `herds` | 83 | oxen, goats and the plains, mice |
| `combat` | 90 | weapons, blows, wounds, the bow |
| `raids` | 77 | pirates: how they come, fight, drop, are saved |
| `camp` | 74 | building, cooking, garden, stable, wood |
| `world` | 60 | ground, plants, weather, light, and what is left out of the picture |
| `islet` | 65 | Coral Islet from end to end |
| `places` | 105 | landmarks and finds, the reef, the far shores |
| `ui` | 92 | every screen upright and sideways, texts, buttons |
| `title` | 92 | title, settings, reports, frames, the home screen of an iPhone |
| `saves` | 92 | old, damaged and moved saves |
| `story` | 97 | the chapters played through, and who Eva is |
| `perf` | 55 | draw calls and triangles at thirteen places, the page Graphics, memory |

Smoke is part of every run and of these times. The files behind each suite are in `PATHS` in `run.py`.

## One script alone

Needs a server: `python3 tools/serve.py`, or `PORT=8131` for one of your own (`python3 tools/serve.py 8131`). `OUT` is the folder for pictures, `BROWSERS` how many may run at once (2).
The installed Chrome is used (`CHROME=/path` picks another). `SOFT=1` or `SOFT=0`: draw without or with the graphics card.

| Checks | |
|---|---|
| `real_loop.py` | the page as a player gets it, with the real loop; every error |
| `wardrobe.py`, `mirror.py`, `cape.py` | her page; the same with real fingers (`TALL=1` upright); the six capes |
| `newclothes.py [look\|move\|sets\|hair\|page\|dyes\|glow] [ids]` | no word: what each piece costs to build; a word: pictures |
| `hearts.py`, `trust.py`, `bond.py` | jumps and way home by hearts; speed by hearts, film of a refusal; the five steps of trust |
| `horses.py`, `moments.py`, `home.py`, `rides.py [surf,round,long]` | every habit once; wild herd and dolphins; finding home from `N` corners; Eva's rides |
| `stick_speeds.py`, `tails.py`, `zebra.py`, `curious_horse.py`, `flow.py` | stick to speed; tails; the zebra; running at a wild horse; surf and sliding stop |
| `tack.py`, `horsemenu.py`, `salt_place.py` | halter to full tack and a reload; the Tack page at both sizes; the salt rock |
| `horsecare.py`, `ails.py`, `healer.py [wild] [young]` | hooves, thirst, heat, temper; illness; the hurt wild horse |
| `ground.py`, `school.py`, `haul.py`, `cart.py` | groundwork; schooling; the working horse; the cart (`WHAT` picks parts) |
| `lively.py` | what animals do with each other and with her: meetings, runs, games, thieves, head-butts, kicks (`WHAT`; `FILM=1` makes strips) |
| `cattle.py`, `plains.py`, `dogs.py`, `cats.py`, `knacks.py`, `tricks.py` | oxen and mice; wild herds; dogs; cats; what breeds are good at; tricks (`WHAT`) |
| `hearth.py` | how long a fire lasts, in rain, under a roof and overnight |
| `journal.py` | what stays visible while the journal is open, hold for the map |
| `issues.py` | small things people have reported, so that they stay fixed: add yours here |
| `plan.py`, `clean_hoof.py`, `saddle_feet.py` | the pale picture before something is built; the pick on the sole; boots in the stirrups (each with pictures) |
| `bandana.py`, `coop.py`, `hens.py [body]`, `fence.py`, `pals.py`, `feeding.py`, `small_game.py`, `snakes.py`, `tiny.py`, `odds.py` | what dogs, goats and oxen wear; hens; dogs and fences; the page of an animal; hunting; the smallest ones; odds and ends |
| `combat.py [part ...]` | every weapon, guard, dodge, stun, wounds, saddle, on touch, keys and pad |
| `males.py` | stallions, billies, bulls, dogs and tomcats from behind and from the side, in many coats: pictures |
| `WHAT="chest save card finds look" loot.py` | the dug-up chest, and the card that shows what was found |
| `WHAT="look far fight raid sims manners rule treasure save blades cost" pirates.py` | the crews; `sims` plays whole raids (`SEEDS`, `PLANS`) |
| `raid_dogs.py`, `target.py`, `bow.py`, `impact.py` | her dog in a raid; straw target and venom; the bow and bare hands; what flies meets what stands |
| `pack_camp.py`, `beds.py`, `wildfood.py`, `roast.py`, `drink.py`, `cave_fire.py`, `bucket.py` | camp, garden, food, water |
| `carry.py`, `carry_save.py` | how much she can carry, and where the rest goes (`WHAT="bag stores build many"`) |
| `closeby.py` | she walks round a horse, shade inside buildings, changelog in the settings, ♀ ♂ |
| `kennel.py`, `kennel_save.py` | dog house and goat shed (`WHAT="dog guard goats raid build"`); who lives there, and a shut gate, survive a reload |
| `yards.py`, `yards_save.py` | chest, trough and hay rack (`WHAT="chest gear reach feed pen"`); what is in a chest survives a reload, an old and a damaged save |
| `stable_day.py`, `stable_night.py`, `stable_ride.py`, `trees.py`, `timber.py` | the stable from first post to morning; felling; what a falling tree hits |
| `seen.py [seed] [places]` | is anything left out that could be seen (`ISLE=1` on Coral Islet) |
| `skies.py`, `roofs.py`, `cave_rain.py` | every weather; rain under roofs and in the cave |
| `islet.py`, `shores.py`, `reef.py`, `courier.py` | Coral Islet; lighthouse and boat; diving; the frigate bird (`WHAT`) |
| `landmarks.py [habrt]`, `painted_wall.py`, `temple_play.py`, `hunt.py`, `apple.py`, `spyglass.py`, `parrot.py` | riddles, relics, bottles, the apple tree, the glass, the macaw |
| `any_screen.py TAG phone main`, `texts.py` | every screen and every text, measured (`all all`: every size) |
| `pad.py`, `slots.py`, `lure.py`, `call.py`, `webapp.py`, `frames.py`, `title.py 0\|1\|flow`, `report.py` | buttons; menu of orders; iPhone home screen; 60 and 30 frames; title; reports |
| `broken.py`, `save_from_smaller_island.py look` | damaged saves and failing parts; saves from before the island grew |
| `story_1_6.py`, `story_7_8.py`, `free_days.py`, `first_night.py`, `eva.py` | the chapters; the days after; a night; nobody says Eva too early |
| `perf.py` | draw calls and triangles, with a limit |
| `monkey.py SEED MINUTES` | random play (`RING DOGS STABLE HORSE FAMILY JOINTS`, each `=1`) |

| Pictures and numbers, to judge by eye | |
|---|---|
| `stroke.py` | a horse stroked from both sides, with a bow and without |
| `strips.py`, `grid.py`, `fight.py`, `player.py`, `joints.py` | helpers: strips of frames, a sheet of pictures, still pirates, somebody who plays, how far a joint may bend |
| `hats.py`, `poses.py`, `horse_poses.py`, `agility.py`, `gaits.py`, `run_angles.py` | hats on every hairstyle; her arms; sneaking and climbing; every gait; the angles of her legs |
| `arms.py models\|hand\|stow\|ride\|rides\|moves\|acts\|steps\|joints [id]` | every weapon |
| `body.py [gait]`, `mouth.py`, `hair.py`, `hoof.py`, `living.py`, `family.py`, `barding.py`, `barding_motion.py` | the horse from all sides and in motion, foals, armour |
| `horsebook.py`, `roundpen.py`, `bond_pace.py` | a horse's diary; a session in the round pen; days until a horse is a friend |
| `dogbody.py`, `dogmoves.py`, `stable_views.py`, `stable_life.py` | the dog; the stable |
| `layout.py` | diary and bag at both phone sizes, with things in hand |
| `tour.py`, `from_above.py`, `effects.py` | the island in all weathers and from the air; spray and dust |
| `first_days.py DAYS` | played like a person; prints every text with its minute. Read it after changing hints |
| `start_range.py start\|range [up]`, `craft.py [look] [up]` | the first three finds and the archery range; shack, needle, rack and workbench |
| `remedies.py [quick] [up]`, `flamingo.py` | plants, potions, bandages, the heal button; hunting flamingos |

## How a script works

- `?test` stops the game's own loop. `sim(g, seconds)` steps it, `shot(g, name)` draws one frame and saves it. Everything is reachable through `window.__game`.
- `ok(what, yes, more)` prints `ok` or `BAD`, `done()` at the end prints `problems [...]` and sets the exit code.
- Cards and toasts run on real time, not on game time: use `g.wait_for_timeout`.
- Dice: repeat or seed inside the test, so that it says the same twice.

## Rules of thumb

- The coast formula exists twice, in `src/island.js` (`shoreR`) and in `GLSL_WAVES` just below it. Change both.
- After anything that moves plants or hills: `python3 tools/drawings.py`, because Eva's pictures show real places.
- `SPAN` in `src/shade.js` is the size of every picture of the island. Anything outside it has no paths, shade or grass.
- New save fields must be optional: old saves are opened by the newest code. `src/migrate.js` is only for moved terrain.
- Look at a picture after every visual change.

Traps in tests: `H.tack({})` changes nothing, `H.tack({ b: 0, s: 0 })` takes bridle and saddle off. Landmarks count as seen as soon as she stands near one, so move her away first. `tools/test/run.py` again only runs what has not passed yet.
