# Testing Riding Island

The game has no build step. Serve the repo root and drive it with these scripts.

```
python3 tools/serve.py               # in the repo root, leave it running
python3 -m venv .venv && . .venv/bin/activate && pip install playwright opencv-python numpy   # once
python3 tools/test/story_1_6.py      # needs a few minutes
```

The scripts use the Chrome that is installed (`CHROME=/path/to/it` picks another one; without any, run `playwright install chromium`).
On a Mac the graphics card draws, on Linux the processor does. `SOFT=1` or `SOFT=0` decides otherwise.
Pictures land in `tools/test/out/` (not in git), or where `OUT` says. `python3 grid.py 3 600 name1 name2 ...` puts pictures side by side in `m.jpg` there.

| Script | What it checks |
|---|---|
| `story_1_6.py` | plays chapters 1 to 6 like a player would: loot, cook, tame, tent, pen, landmarks, volcano |
| `story_7_8.py` | signal fire, eruption, the ship and the letter, post from home, the last chapter and the morning after it |
| `old_ending.py` | saves that had reached one of the two old endings go on into the last chapter; round pen and lessons after a reload |
| `monkey.py SEED MINUTES` | presses random things for that many game minutes and reports errors, falls through the ground, stuck states |
| `hats.py` | every head piece with every hairstyle, front and side (`HATS`, `HAIRS` pick some) |
| `perf.py` | draw calls, triangles and script time at nine places |
| `seen.py [seed] [places]` | (`ISLE=1` on Coral Islet) is anything left out that could be seen: random places drawn normally and with everything; and does the light of the sky follow the clock |
| `layout.py` | phone screen, upright and sideways: play, diary, bag |
| `map.py` | the notebook map: empty, half known, everything found |
| `trees.py`, `axe.py`, `hold_to_gather.py` | felling every kind of tree; the swing frame by frame; holding the button |
| `back.py`, `graze_reins_whistle.py` | what she carries; horse neck, reins and hands |
| `temple_views.py [letters]`, `temple_play.py` | the temple from all sides; relics and the altar |
| `models.py`, `camp.py`, `effects.py` | landmarks, plants and shells up close; everything she builds; spray, dust and turf frame by frame |
| `arrow.py` | one shot frame by frame: arrow, streak, where it lands |
| `coconuts.py` | aims high, shoots coconuts down, arrows into a leaning palm at three heights |
| `horses.py` | every habit of a tame horse once: greeting, nudging, chin on the shoulder, hat, football, scratching, sulking, night by the fire, morning, coming along |
| `tack.py` | rope halter to full tack: brush, horsehair, the old saddle, mending, putting on and off, and after a reload |
| `impact.py` | what flies meets what stands: throws at coconuts, arrows into rock, column, tree, crate, mast, tent; bell, fire, horses, a nut on the head |
| `real_loop.py` | the page as a player gets it, with the real loop; lists every error |
| `reef.py` | diving: swims out to the mast, five pearls, the bell, the turtle, out of breath and up again |
| `pack_camp.py`, `landmarks.py` | packing one thing or the whole camp and setting it up elsewhere; the riddles, right and wrong answers (letters h a b r t pick one; the cave has its own script) |
| `opening.py [p]`, `opening_props.py` | the first beach: axe, rope, diary, hat, crates (`p`: phone held upright); everything there is to find, up close |
| `first_horse.py [run]` | walking up to the first horse, or running and losing it |
| `first_night.py [b]` | how long a day is, the storm, a night on bare rock (`b`: in a bed by a fire) |
| `garden.py`, `garden_palm.py`, `garden_views.py`, `dig_frames.py` | a season in the garden; planting a palm and felling it; every plant at every age; the spade frame by frame |
| `painted_wall.py` | the missing horse, the way to the two stones, digging |
| `rides.py`, `bond.py`, `moments.py` | Eva's three rides with an automatic rider; getting to know a horse; wild herd and dolphins |
| `ride_with_jumps.py` | two laps of the Flower Round with badly timed jumps; prints every take-off and every stop |
| `spyglass.py`, `parrot.py`, `flow.py` | finding and raising the glass, far views, map and diary; the macaw's visits, its seat in every gait, scouting; wild logs, surf, turns, the sliding stop |
| `auto_ride.py` | R, and what she does while waiting |
| `tour.py`, `places.py` | the island in all weathers |
| `WHAT="swim play finds rpg save old solved map look night" islet.py` | Coral Islet: the strait on foot and on horseback, the shrine played like a stranger, every find there and the three great ones on the big island, a reload, a save from the little islet, the map, pictures by day and night. Ends with `problems []` |
| `finds.py`, `hat.py` | everything the sea left, near and far, with distances |
| `from_above.py`, `wide_tour.py` | the island from the air; eighteen places on foot |
| `curious_horse.py`, `stick_speeds.py`, `storm.py`, `cards.py` | running at a wild horse and waiting for it to come back; how fast each stick position is; a storm coming up; every kind of card at the size of a phone |
| `save_from_smaller_island.py look v3 v4` | saves from before the island grew, and before it grew again (`save_v3.json`, `save_v4.json`) |
| `first_days.py 3` | the first one, two or three days played like a person: walks, taps, reads; prints every text with the minute. `player.py` has the parts (`walk`, `press`, `craft`, `lasso`, `sleep`); clocks run on game time, so an hour takes minutes |
| `free_days.py` | the three wishes of a free morning, six days long |
| `WHAT="card goats hens arrow sea scent walk doll watch calm night book" knacks.py` | what every breed of dog and cat is good at; ends with `problems []` |
| `first_day_talk.py` | a careful player's first day: everything the game says, with the minute it says it. Read it after changing any hint |
| `second_day_talk.py`, `gaits.py`, `play_layout.py [p]` | the second day's remarks; every gait of rider and horse frame by frame; the screen during play (`p`: phone upright) |
| `stumps.py`, `old_places.py`, `puddles.py`, `sea.py` | a felled palm and tree; homestead, stones and temple up close; ground and sea in the rain |
| `living.py` | what she does while waiting, what horses do by themselves (paw, yawn, roll) and together, firelight at three distances. `strips.py` has the helpers: frames in a row, a camera that rides along |
| `run_angles.py 2.6 4.4 5.9`, `poses.py [names]`, `horse_poses.py [names]` | the angles of her legs through a stride at these speeds; every arm pose with its angles and two pictures; the same with animals and in the saddle |
| `HORSE=1 monkey.py 7 6` | random play around horses: hooves, stones, buckets, poles, barrels, salt, being thrown off, all of it in the wrong order |
| `FAMILY=1 monkey.py 23 9` | random play with somebody always in foal: births seen, missed and disturbed |
| `JOINTS=1 monkey.py 5 9` | random play that writes down where an arm bends further than a real one does (`joints.py`) |
| `title.py 0`, `title.py 1`, `title.py flow` | title and settings upright, sideways; new game, and the old island back again |
| `any_screen.py TAG phone main`, `texts.py` | every screen photographed and measured: small targets, overlaps, cut text (`all all` for every size and state); every text in the menus, with those whose last line is only a word or two |
| `salt_place.py`, `bond_pace.py` | putting the salt rock down; how many days until a horse is a friend |
| `tiny.py`, `odds.py`, `small_game.py`, `hens.py`, `snakes.py` | butterfly, hermit crab and lizard on her hand; the odds and ends; hunting; hens; snakes |
| `WHAT="legs poles barrel learn save" school.py` | schooling: stepping back and aside, ground poles, barrels, how fast a horse learns, and that it is kept |
| `WHAT="tent fire goat crab bird puddle tied saddle ridden save" ground.py` | groundwork: each of the six fears from the first look to the last, standing tied, the first saddle, riding past the thing |
| `WHAT="hooves stone water hot scrape salt burst temper food home save" horsecare.py` | hooves, a stone and the limp, the bucket, cooling down, salve, the salt rock from the shore to the last lick, being thrown off and every way of making up |
| `healer.py [wild] [young] [up]` | the hurt wild horse from the first call to the day it decides, five days with pictures (`wild`: it stays wild; `young`: the second patient; `HZ=60`: in finer steps) |
| `ails.py [side]` | a hot leg, a sour stomach and long hooves of her own horse, and a save with all of it in the middle |
| `shores.py` | the Old Light and Eva's boat: climbed on foot (nobody falls off), found, solved, what they give, the two pages, a save (`UP=1` upright) |
| `skies.py` | every kind of weather by itself, how often each comes, her hat in a gale, the menu (`UP=1` upright) |
| `coop.py` | six hens go to bed, hatch, morning, eggs, a wild nest |
| `wildfood.py` | wild plants: found, picked, cooked, sown, harvested, saved |
| `trust.py` | how fast a horse goes and how often it jumps, by hearts; film of a refusal (`WHAT=speed`, `jump`, `film`) |
| `home.py` | with loose reins from eight far corners the horse finds home; the ways on a map |
| `fence.py` | a closed fence holds a running dog; her own dog crawls under it |
| `pals.py` | the button and the page for a dog, a cat, a goat and a hen, upright and sideways |
| `WHAT=film family.py` | a mare in foal and what comes of it, one word per run: `birth` `hour` `film` (the whole evening in twelve pictures, `TOD=.93` at night) `night` (she sleeps through it) `stall` `days` `curious` `guard` `friends` `odd` `page` `save` `reload` `belly` `look` `poses` `flat` `lying` `down` |
| `SIZE=390x664 horsebook.py` | a horse's page on the phone: diary, care with everything the matter, an offended horse, picking hooves |
| `WHAT="build pose signs turn session wild foal ui misc" roundpen.py` | the round pen: building it, the whip, the four signs, a whole session with a tame and with a wild horse, the three lessons, both phone sizes (`SIZE=390x664`), gaps and mending. Pick any of the words |
| `stable_views.py`, `stable_life.py`, `stable_day.py`, `stable_night.py`, `stable_ride.py`, `bucket.py` | the stable from all sides and in stages; hay, water, muck; dusk, night, morning; riding in and out; the bucket |
| `WHAT="pull trees moods root home chop plough save" haul.py` | the working horse: a trunk on the rope, a hundred seconds through a wood at 30 and 60 frames, what is too heavy or too frightening, a palm pulled out, three trips home alone, boards, a ploughed row, a save. Ends with `problems []` |
| `dogbody.py`, `dogmoves.py`, `WHAT="den feed raid guard pups" dogs.py` | a dog up close at every age; every movement; den, making friends, a raid with and without a guard, puppies |
| `WHAT="den feed camp night dog kittens save" cats.py` | cats at the Homestead, being fed until one moves in, a day at her camp, a night beside her bed, a dog, kittens, saving |
| `beds.py`, `timber.py`, `grazing.py`, `mouth.py`, `hair.py`, `drink.py`, `call.py` | digging beds and the ring on the ground; falling trees; grazing; jaws; mane and tail; drinking; the menu of orders |
| `cattle.py` | oxen that become tame and have calves, the kick in mid-air, a dog that brings a whole herd in, mice and the cat (`WHAT="tame breed kick dog mice"`) |
| `plains.py` | how much of the grass has an animal near, herds near and far, stampede, bull, driving into a pen, hunting, saving (`WHAT="map views run bull pen hunt save"`) |
| `eva.py` | nobody says Eva before she is known |
| `hoof.py` | bare hooves from the side, front, behind and below: a horse, the zebra, a foal; and the prints they leave |
| `cave_rain.py` | heavy rain, and she stands in the mouth of the cave, inside and in front of it: no drop under the rock |
| `roast.py` | supper on a stick, five kinds, frame by frame and close; getting up early; the pot in the old house (`WHAT="film rest pot"`, `ONLY=fish`, `TOD=.93`) |
| `cave_fire.py` | the stones and the old firewood beside the ashes in the cave: picked up, lit, saved, never back |
| `bow.py` | bare hands in the belt, in the bag and saved; the string let down without a shot by a second finger, by sliding, by X, on horseback, through her eyes (`UP=1` upright) |
| `courier.py` | Eva's boat gets its last rib and a frigate bird brings the blanket: the bird close by, its way, the fall, a stray cat or dog beside it, five old saves (`WHAT="near film saves"`) |
| `cape.py` | the six capes: hood by button and in the rain, nothing through her or the horse, off in bed, saved |
| `zebra.py` | the zebra from all sides, stubborn first and fast later, its foals, saved once |
| `tails.py` | short, normal and long tails and the plait, horse and zebra, growing and cutting |
| `apple.py` | the apple tree, its snake, Eva's pages |
| `hearts.py` | no jump at one heart, a small one at two, a high one at three, and home by itself at four |
| `pad.py` | the buttons on the right: none on another, Stroke in the menu of tricks, looking round meanwhile, sprint that stays on, the slider (`TALL=1` upright) |
| `lure.py` | the small button for what is put down, arrows that stay in what they hit, hunger and lessons, tricks from the saddle, tools out of sight, the marks |
| `mirror.py` | her page with real fingers: scrolling, turning, pinching, her small movements, how strong a dye is, the diamond in the settings (`TALL=1` upright) |
| `newclothes.py` | the clothes since v0.10: `look`, `move`, `sets`, `hair`, `dyes`, `glow`, `page` make pictures, no word measures what each costs to build |
| `wardrobe.py` | her own page: slots, on and off, the bathing tile, chests, effects, an old save, both ways up |
| `frames.py` | the setting Frames 60 / 30 in the real loop, and what became of "Cool" |
| `webapp.py` | started from the home screen of an iPhone, upright and sideways: the picture fills the screen, the lowest buttons are whole |
| `tricks.py` | how fast tricks are learned, the stroke button, saves, fetch, and films of every trick of horse, dog and cat (`WHAT="learn button save fetch horse dog cat"`, `ONLY=sit`, `NEAR=.7`, `UP=1`) |
| `WHAT="text page keys send replay" report.py` | reports: the words and the Google script (`report_text.mjs`, node only), the button and its page (`SIZE=725x331`), keyboard and gamepad, a stand-in server that is slow, broken or offline, and a moment opened again from its link without touching the save |
| `start_range.py start\|range [up]` | diary, axe and rope from a new game, drinking by the heal button; the bow on its rail, the note, arrows in the three targets |
| `craft.py [look] [up]` | the shack, needle, tanning rack and workbench: what they lock, building, packing, saving; how often she thinks aloud |
| `remedies.py [quick] [up]` | plants, potions, bandages for her and the horse, the heal button tapped and held |
| `flamingo.py` | flamingos shot standing and flying, meat and feathers, the axe |
| `RING=1 DOGS=1 STABLE=1 monkey.py 91 7` | random play with everything built |
| `drawing_work.py new` | calls and triangles at seven places |
| `combat.py [part ...]` | fighting on touch, keys and pad, on foot and mounted, with numbers: when a blow lands, guard, parry, dodge, lock, stun, wounds, falling, stepping round a foe, death in the saddle, the bull, buttons on both sizes. Run it in two halves side by side |
| `arms.py models\|hand\|stow\|ride\|rides\|moves\|acts\|steps\|joints [id ...]` | pictures of every weapon and film strips of every blow and guard; `joints` lists arms bent too far (`fight.py` holds the pirates that stand still) |
| `WHAT="sneak prone slide dive vault rock trunk" agility.py` | sneaking, crawling, the leap over a rail, climbing a rock, walking a trunk, as films from the side |
| `SIZE=390x664 DARK=1 horsemenu.py` | the horse's Tack page: every slot at both phone sizes, light and dark, measured and used by touch |
| `WHAT="gallop lie foal wet night" TIER=3 barding_motion.py` | armour, saddlebags and camp pack on a moving horse |
| `WHAT="look far fight raid" pirates.py` | the crews: six of them beside her, what each looks like from afar, every movement as a strip (`M="slash bow"` picks, `STILL=1` close up), one raid from sail to oars |
| `WHAT="sims save manners cost" pirates.py` | whole raids in seconds on several seeds (`SEEDS`, `PLANS="quiet fight half flee"`), leaving and coming back in the middle, what they drop, how they warn her, what they cost |
| `roofs.py`, `raid_dogs.py` | heavy rain under every kind of roof; her own dog and the pirates |

## How a script works

- `?test` in the address stops the game's own loop. `sim(g, seconds)` steps it, `shot(g, name)` draws one frame and saves it.
- Everything is reachable through `window.__game`: `surv` (bag, building, quests), `rider`, `herd`, `weather`, `volcano`, `sights`, `wild`, `camSet(yaw)`, `mode`.
- Cards and toasts run on real time, not on game time: use `g.wait_for_timeout`.

## Rules of thumb

- The coast formula exists twice, in `src/island.js` (`shoreR`) and in `GLSL_WAVES` just below it. Change both.
- After anything that moves plants or hills: `python3 tools/drawings.py`, because Eva's pictures show real places. `picture_spot.py` finds a new one for the rock horse.
- `SPAN` in `src/shade.js` is the size of every picture of the island. Anything outside it has no paths, shade or grass.
- New save fields must be optional: old saves are opened by the newest code. `src/migrate.js` is only for moved terrain.
- `Survival` is one big class. Check that a method name is free before adding one.
- `tools/check.sh` after every edit: syntax of every module, and names that do not exist.
- Look at a picture after every visual change.
- Before publishing: `story_1_6.py`, `story_7_8.py`, `old_ending.py`, `monkey.py 91 7`, `broken.py` (damaged saves, parts that fail, a wedged player), `hunt.py`, then `tools/publish.sh`.

**Several people at once.** `PORT` picks the local server, `OUT` the folder for pictures, and only two browsers run at a time (the third waits its turn):
`(cd /path/to/copy && python3 -m http.server 8131 &)` then `PORT=8131 OUT=/tmp/out1 python3 tools/test/ride_with_jumps.py`.
`tools/check.sh` checks syntax and unknown names in two seconds; silence means fine.
