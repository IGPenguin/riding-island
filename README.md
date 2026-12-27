# Riding Island

A 3D horse riding game on a tropical oasis island, built with three.js. No build step: the repo is the site.

You wake up beside a shipwreck with nothing, and a horse is standing over you. Find your things along the beach, walk up to the horse (the stick only part of the way), and reach the cave before the storm does. On the second morning there are hoofprints. Tame and name wild horses, ride the surf, build a camp and a paddock, herd goats, and breed foals with real coat genetics. She has a page of her own: clothes, hats, shoes, flowers and hairstyles to find, make, dye and change, most with a small effect, and hooded capes that fly behind her at a gallop. Somewhere far out lives a single zebra: faster than any horse, and much harder to win over. In the middle of the island stands a volcano, a little angrier every day.

**The story** has ten chapters: get dry, catch a horse, make a home, fence a paddock, see the island, climb the volcano, light a signal, and wait for the ship. It takes a letter home, not you: who would feed the horses? The last and longest chapter is an island that runs well, with names on the stable doors, a foal that has been to school, a dog that keeps watch, hens, a garden, and everybody fed and in by dusk (`src/story.js`). Now and then the ship brings post. Somebody lived here before you; her eight pages are hidden around the island. After the end you keep playing, and the diary lists what is still out there.

## Controls

| Action | Touch | Keyboard | Gamepad |
| --- | --- | --- | --- |
| Move: a little to walk (on a horse walk and trot), to the edge to run (canter) | left thumb | WASD / arrows, Z switches between walk and run | left stick |
| Look | right thumb | drag | right stick |
| Sprint / gallop, ends when you let go | Sprint, Gallop (toggle) | Shift | RT or LT |
| Jump; standing still on a horse, rear up | Jump / Rear up | Space | A |
| Standing still on a horse that knows you: step back, sideways, or forward with high knees | hold Rear up and lean the stick | hold Space and a direction | hold A, left stick |
| Pet a horse or goat, on foot or from the saddle | Pet | H | D-pad up |
| Action: whatever makes sense here (take, chop, cook, feed, sleep), otherwise the tool in hand (throw, shoot, swing) | big button | E, F or click | X or RB |
| Spyglass: hold to look, slide or drag to aim, let go to lower it. A short tap keeps it up until the next tap | hold the big button | hold E, drag | hold X, right stick |
| Bow, coconut, stone: hold to aim, let go. Lasso: hold to pull. Rod: hold to cast, tap on a bite, hold and release to reel | hold the big button, slide to aim | hold E | hold X |
| Get on / down | Get on, Get down | G | B |
| Whistle for the horse you rode last | Whistle | Q | Y |
| A small menu for whoever is near: stroke, come, wait, come along, a trick; and for dogs, stay and guard, fetch, or whatever their breed is good at. In the saddle: the tricks a horse can do with her on top | Tricks | H | D-pad up |
| Put down or scatter something for an animal | Lure, only while there is somebody to lure | N | D-pad right |
| A horse's own page: stroke, feed, brush, hooves, water, mane and tail, tack, tricks, its diary | horse button under the bag | B | |
| Switch what is in your hand (nothing, lasso, bow, axe, spade, bucket, rod, coconut, stone) | small button | X | LB |
| Bow drawn, but no shot: the string goes back and the arrow is kept | Let down: tap it, or slide the thumb onto it and let go | X | LB |
| Torch on / off | flame button | T | click left stick |
| Bag and crafting | Bag | I or Tab | D-pad down |
| Diary and map | Diary | J | D-pad left |
| Fences: place / fence, gate, take down / done | big button, bar | E / X / Esc | X / LB / B |
| Through her eyes, and back. Held: how far away the camera is | eye, under the gear | V | |
| Settings: sound, camera, look, picture, frames (30 for a phone that gets hot), what is on screen, photo, controls, weather, move to another phone, speed test, back to the title | gear | M or Esc | Back |
| Keep going by yourself, steer by looking | | R | |
| Pack up one thing (tap) or the whole camp (hold) | Pack, beside what you built | P | bag, under Make |
| Photo mode | gear, Photo mode | the same | |

**The first day** (`src/castaway.js`, `src/wreckage.js`, `src/boxes.js`). Six things lie near the wreck: the axe is stuck in a timber, a rope hangs in a palm and has to be cut down, the diary lies at the water's edge, the hat hangs on a torn-off piece of the ship, and a crate with the sail stands under a broken mast 170 metres down the beach. Three more were carried far off and are only on the list from the third chapter: a crate half sunk in the south beach, one between the rocks of the north beach with gulls over it, and the captain's compass in a bird's nest at Heron Lagoon. Crates are broken with the axe. Horses judge how you come: walk and they let you, run and they bolt thirty or forty metres, then turn, look, and come a few steps closer if you stand still. Hints are her own thoughts in a bubble.

**The island** is about 1080 metres across, and the cape reaches 740 metres from the middle. It has grown twice: fixed places are written down where they used to be and pass through `wide()` in `src/island.js` (`grow()` is the second step alone); `src/migrate.js` moves old saves the same way. Weather never jumps: clouds take a good minute to close, then come single drops, then rain.

**A day** lasts thirty minutes from dawn to dusk, and the night another fifteen for those who stay up (`rate` in `src/weather.js`).

**Living here:** fell any tree (palms, broad trees, bamboo, mangroves), chop the trunk into logs and gather the pieces, then make boards, arrows, a campfire, a shelter or a horse jump. Pick bananas, coconuts, clams and flowers, and gather fur where the goats graze. Goats give meat, fur and hides. Over any fire she roasts fish, meat, a crab, corn or a banana on a stick. The pot stands in the old Homestead; up to five ingredients go into it: the mix decides the dish and its bonus. The diary holds each day's list, and writes a recap from what you did. Food falls slowly; running low only slows you down on foot. Progress saves in the browser; Settings has a link or code that carries the whole game to another phone.

**Places:** Wreck Beach, the Oasis, the Lookout (a rocky mountain), the Dunes, the Flower Meadow, the Deep Green (jungle), Heron Lagoon and the volcano. Eight landmarks are worth the ride, among them a stone arch, a cave you can ride into and camp in, and a ruined temple of Poseidon, god of the sea, of earthquakes and of horses, who is missing a few of his things. Between them (`src/remains.js`) lie things others left behind, far apart and good for nothing but a thought: a cart one wheel short, a sheepfold, a dugout, an anchor, a tree that lightning found. Groves give shade on the plains, and every part of the country has flowers of its own colour. The map in the diary starts empty and is sketched in as you explore. Older saves are moved over, camp, fences and animals included (`src/migrate.js`).

**What the landmarks are for.** Each one hides a small riddle (`src/puzzles.js`) and gives a saddle blanket and something that stays (`src/boons.js`). Clues are on the discovery cards, in Eva's pages and on the diary's Finds page. Nothing can be failed for good. *Spoilers:*

| Landmark | The riddle | What you keep | What it goes on doing |
| --- | --- | --- | --- |
| The Homestead | find the lost blade in the yard, fit it, turn the wheel until it faces the wind (watch the rag on the roof) | hunger falls a quarter slower | horses drink there and stay happy; water cures a snake bite |
| Red Arch | stand where the arch, the crag and the stack in the surf line up into one painted horse (`src/rockhorse.js`) | horses gallop 7% faster | a burst of speed for every gallop through it |
| The Old Stones | walk one line, twice round and into the middle, without crossing it | wild horses and goats calm 40% quicker on the rope | the flat stone lets the day or the night go by |
| The Bones | knock on a rib, listen, knock the same tune back | fish tire sooner, treasure bites more often | four pieces of driftwood a day |
| Painted Cave | a horse is missing from the herd on the wall: draw it in with charcoal from a fire. The picture turns out to be directions, to two pale stones on the shore beyond Red Arch. Dig under the red hand | a good night anywhere, even on bare rock | a dry camp |
| The Old Light, on a rock in the surf across the island from the wreck | climb the stairs round the outside. The bowl under the glass is dry: two coconuts, two stones | her torch lights twice as much and needs no stones | the lamp turns every night, seen from afar; the balcony shows half the coast on the map |
| Eva's Boat | one rib is missing. Somebody took it to sit on, down by the water. Once it is in again, a frigate bird drops a blanket (`src/courier.js`) | one more board from every log | |
| Temple of Poseidon | find five things in the sand; match each to its line on the altar | fish bite sooner, horses swim faster | |

**The spyglass** (`src/spyglass.js`) lies in a fork on the balcony of the Old Light, still pointing out to sea: fifteen metres up, by the outside stairs. Held up, the picture goes through her own eyes: round, dark at the edge, swaying a little, wide while it is swung about and narrower when it is still. Whatever she looks at for about a second she names; landmarks go into the map in pencil until she has been there, crates and bottles get a mark on the compass. Fourteen sights are listed under Finds in the diary. High places are the best, and it works from the saddle of a standing horse. While it is up, trees, grass, animals and shadows are drawn around the far end of the look instead of around her (`eyeAt` in `src/main.js`).

**The parrot** (`src/parrot.js`). From the second day (or a late first one) a macaw comes to look at her. Stand still and offer it fruit, corn or coconut: four visits, each closer than the last, and then it wants a name. After that it rides on her left shoulder or behind the saddle, flies ahead and circles when there is something she has not found, shouts at snakes in time for the horse, leaves for swimming, caves, storms and the volcano's moods, and repeats a word or two of hers.

**Moving camp.** Next to anything you built there is a Pack button (P on a keyboard): tap it for that one thing, hold it for the whole camp. It rides behind the saddle and goes up again for free from the bag, under Make, one by one or all together the way it stood (`src/camp.js`).

**Riding** (`src/rides.js`, `src/bond.js`, `src/moments.js`). Three old posts with rags on them mark where Eva's rides begin; her white mare runs beside you as a light, and later your own best run does. At a gallop the big button spurs the horse on for a few seconds, until its wind is gone. Good riding anywhere pays (`src/flow.js`): a log jumped cleanly, a long gallop, the surf, one turn into the next. Nothing counts it; the light catches the dust behind them, and the horse has more breath, jumps higher and turns quicker. Pull the stick right back at a gallop for a sliding stop and a turn on the haunches. A horse sees what it is jumping: it takes off as high as that fence needs, and hops over from a standstill if it stands right in front of one. Every horse gets to know you in four steps (stroke, feed, water, ride): it comes sooner, jumps by itself, follows on foot, and does not shy. Gallop past a wild herd and it may run with you; ride the surf and dolphins may keep pace.

**Sound** is made on the spot, without recordings: hooves change with the ground, every place has its own voices, the cave has its echo (`src/ambience.js`, `src/audio.js`).

**Looks.** Ground, rock and sand are painted once by the graphics card when the game loads (`src/bake.js`, `src/soil.js`); clouds are marched as a volume into a panorama, a few rows per frame, and smoothed right behind (`src/clouds.js`); distance and mist follow one model everywhere (`src/air.js`); mane and tail are strands (`src/hair.js`).

**The volcano** is 138 metres high. Pines stand in a belt on its flanks, above the grass and well below the lava. It starts out asleep. As the days pass it smokes, grumbles, glows at night and sends lava down its gullies. Climb the path to the rim and give it three flowers to calm it for a while. It also accepts coconuts.

**Diving** (`src/reef.js`, `src/reefworld.js`). Off Wreck Beach a mast stands in the sea. Below it, six metres down, lies the other half of the ship, on a reef with fish, jellyfish and a ray. Swim out, take a breath: she swims where you look, the row of bubbles is her air, and when it is gone she comes up by herself. Five clams hold a pearl each, and shut when they feel like it; every pearl lengthens her breath. The ship's bell can be set up at camp, and calls every horse home from anywhere on the island. The old turtle lets you hold on. Below the surface only the reef is drawn, in light of its own, so it costs the phone no more than the beach.

**Fishing:** make a rod, face the sea, the oasis or the lagoon, and cast. Eleven kinds of fish, some only at dusk, at night or in the rain, and seven treasures.

**Throwing:** coconuts bounce, roll, float and shake more coconuts out of palms. Flat stones skip over the water. Sticks are for dogs.

**The garden** (`src/farm.js`). A spade stands in Eva's garden behind the homestead, among carrots and corn that went on growing without her. Take it in hand and a ring on the ground shows where a bed can go: green is good earth, yellow is sand, red is no. Two strokes make a bed, and beds side by side fall into a row. Put in a carrot, corn, a coconut, a banana or flowers, and wait: nothing needs watering, rain makes everything grow more than twice as fast, and so does horse muck, which you shovel up and spread. In sand only a palm takes, unless there is muck on it. Coconuts become real palms, to shake and to chop. Horses would do anything for a carrot.

**Eva's drawings** (`src/hunt.js`). From the third day bottles come ashore, one at a time, each with a pencil drawing of a real place on the island and a red cross in it. Find the view, stand where she stood, dig. Six drawings, six things that go on being useful: spurs, a whetstone, a saddle lantern, a mouth organ that brings the animals closer, a garden book and a ring. The drawings are made from the game itself by `tools/drawings.py`.

**From the sea:** crates, barrels and, rarely, a chest wash up overnight, more often after a storm. Dolphins pass close to the beach, whales far out.

**Wildlife:** goats that butt, scratch, lie down and nap; gulls, sanderlings that run from the waves, macaws in pairs, flamingos that take off when you gallop past, vultures; crabs, hermit crabs, lizards, turtles, butterflies, dragonflies; snakes (they only strike if you crowd them; food helps).

**24 to 26 December** (`src/eve.js`): somebody has dressed a palm near her camp. It goes by the date of the phone.

**Achievements** are on the last page of the diary.

**Feeding:** gather tall grass and give it to horses and goats by hand. Horses also like bananas and coconut.

**Ranching:** make boards, choose Fences and pens in the bag, then either walk the line yourself or set down a whole pen with one tap. Gates open for a rider. Throw the lasso over a goat or a horse to lead it, up to three at a time, and tie them to a hitching rail. Two goats that spend the night in the same grassy pen have a kid in the morning. A well fed mare and stallion, not family, take three nights (see below). Foals grow up in three days.

**Coat genetics:** Extension, Agouti, Cream, Dun, Grey and Tobiano, each inherited as two copies (`src/genes.js`). The white mare is a grey who was born bay, so she can have coloured foals. The herd page in the diary shows parents and hidden genes.

**The stable** (`src/stable.js`). Eight logs and flat ground: raise the posts, lay the roof, board it up, hang the doors, each with the axe. Give a horse a stall and its name goes on the door. Hay, water from the bucket and mucking out keep it content; horses go home by themselves at dusk and in a storm, a foal beside its mother, and she can sleep in the hay.

**The round pen** (`src/roundpen.js`). Twenty panels in a ring, sixteen metres across. The whip in the middle points and cracks, and never touches a horse. Step towards its tail and it goes on, towards its head and it slows and turns. It answers in four signs: an ear turns to her, it licks its lips, its neck drops, the circles get smaller. It wants to go both ways round, and noise sets it back. Then she lowers the whip, turns her back and stands still. If she waited for the signs, the horse comes up from behind by itself and follows without a rope. A wild horse can be won like this, with no bucking.

**Schooling in the saddle** (`src/school.js`). A horse gets better at what you do together: breath, jumping, turning, water, nerve, and knowing where its feet are. Only so much sinks in on one day. It is felt in the reins, and now and then she notices. Ground poles (four logs) and barrels can be built for practice; three barrels make a clover leaf.

**Groundwork** (`src/ground.js`). Every horse is afraid of something: crabs, gulls, goats, canvas, sparks or puddles. Lead it there on the rope until it plants its feet, stand still or stroke it until it breathes out, then walk away again. Two looks a day, a little closer each time, and after a few days it puts its nose on the thing and is never afraid of it again. Pulling makes it worse. Horses also learn to stand tied, to give a hoof, and that a first saddle is only a saddle: lead them about with it before you get up, or hold on.

**The working horse** (`src/haul.js`, `src/hitch.js`, `src/roots.js`, `src/yard.js`). With a saddle, better with a breast collar, a horse pulls what she cannot carry: a felled trunk without its crown, a driftwood log, Eva's plough. Stand at the end of it and tie it on, then walk behind with the long lines, or ride at a walk. At first every horse minds the thing that follows it: short pulls, long pauses, a hand on the neck. Too heavy, too steep or out of breath, and it stops and says so; half a trunk is lighter. Young palms come out of the ground with their roots, no axe needed. After three trees home together it goes alone: "Send home", and it sets the trunk down on the wood place by the camp and waits, or comes when she whistles. Four trunks fit there, and at home a trunk is a few blows and a dozen boards. The plough lies under a fallen tree at the homestead and opens beds in a row.

**Care of the body** (`src/body.js`). From the third day: mud in the hooves, now and then a stone and a limp, thirst, a hot horse that wants to be walked or washed cool, stiffness if it was not, a scraped shoulder. It shows in how the horse moves, and the Care page says what helps. A hoof pick and a salve can be made. Somebody who keeps pushing a tired horse gets flat ears, then a small buck, then a full stop, and only then a fall. An offended horse runs off a short way and will not be ridden until it is fed, stroked, brushed or led home, or has slept on it.

**The horse on three legs** (`src/healer.js`, `src/legwork.js`). From the fifth day on somebody calls from far away and gulls turn above the place. It cannot run, so everything has to be its own idea: put down grass and step back, sit in the grass and do nothing, grass from the hand, a cold cloth on the leg, a poultice and a bandage, the splinter out of the hoof, twenty steps together. On the fifth day the bandage comes off and it runs. It decides by itself: it comes home with her, or it stays wild and says hello from the next ridge. A missed day costs nothing, it is only hungrier. Some nine days later there is another one.

**Herbs, legs, stomachs and long hooves** (`src/herbs.js`, `src/ails.js`). Aloe in the Dunes, turmeric in the Deep Green, fennel on the slopes above the sea; they grow back in a few days. Her own horses profit too: a hot leg after too much gets a cold cloth, a poultice and a bandage; a sour stomach (it looks at its flank, paws and lies down) gets fennel tea and a slow walk; hooves grow, get long and trip, until a rasp of lava makes them round again. All of it passes by itself, only slower.

**Salt rocks** (`src/salt.js`) lie above the tide line, five round the whole island, far apart and none near the wreck, and the sea makes new ones. Put one down near the horses and they come to lick it. Nobody needs it, but for a whole day a horse that has had some gallops in longer, faster bursts, and is ready for the next one sooner. The rock gets smaller until it is gone; until then it can be taken along.

**Every horse has a diary** (`src/horsebook.js`) on its own page: what the two of you are working on, with a tap on each line for how it goes, and what has happened so far, day by day.

**A mare in foal** (`src/family.js`) gets rounder and slower, eats for two, looks at her flank and stands apart. Good food, no galloping and a bed of four handfuls of grass help her. On the third evening she leaves her supper. Sit down with her and stroke her neck, or sleep, and find somebody new in the morning. Its first hour takes a minute and a half: licked dry, four tries to stand (three if the mare was well looked after), milk at the wrong end, then at the right one.

**The first days** belong to its mother: milk, flat sleep, sudden races. Sit down in the grass and wait, and it comes a little nearer each time; run at it and it hides. A mare who does not know you well steps in between.

**Friends in the herd** scratch each other's withers, keep off each other's flies, call when one is ridden away and meet again nose to nose. The oldest mare goes first when it is time for new grass, and the others follow.

**Foals go to school** in the round pen, one lesson a day: she sits in the sand until it dares to come; once round on a loose rope; and round the ring by voice alone. Grown up, it knows who taught it.

**Wild dogs** (`src/dogs.js`) live near the whale bones. From the third day they may come at night, and what they take, a hen or a goat, is gone for good. A shut fence, a dog of her own or she herself keeps them off. Meat or fish, thrown gently three times, makes a friend, who can be told to guard. Two dogs that like each other have puppies, and the puppies grow into a pack that watches the farm. The pack is what ships left behind: shepherds, labradors, collies, golden retrievers, hounds and the island's own kind. Puppies take their ears, muzzle, colour, markings and size from both parents and their coat length from somewhere between, so a shepherd and a labrador have a litter in which no two look alike, and the morning tells you what they are: half shepherd, half labrador, or after a while a bit of everything.

**Cats** (`src/cats.js`) live at the old Homestead: the people left, the cats did not. They cannot be caught. Fish or meat, put on the ground and then left alone, three times and at most twice a day: then one of them blinks, sniffs her hand and moves in. From the second day one may also come to a fire at dusk. A cat of her own greets her with its tail up, sleeps by the fire, on barrels and beside her bed, hunts butterflies and misses, now and then leaves a present, and may have kittens. It does not come when it is called, and strokes can be one too many. Dogs do not take cats. Not all of them are ship's cats: a Maine Coon lives at the Homestead too, a manul at the Old Stones, who sees no reason to be friendly, and a ragdoll on the north-east beach by a mast that is not ours. She trusts people sooner than the others and goes limp when stroked; her kittens are born pale.

**What a horse knows by itself** (`src/sense.js`, `src/way.js`). A horse with at least one heart finds home from anywhere on the island: far from the camp a small button "Home" appears while riding, she lets the reins go and it takes the old trails, round water and cliffs, by night and in fog too. A thirsty one finds water the same way. Any touch of the stick takes the reins back. Its ears point at what she has not seen: lost things, wild dogs, other horses.

**Finding things** (`src/pointer.js`, `src/tips.js`). A line in the diary can be tapped: she sets her mind on it, says how it goes, and a pin shows where, if she can know. A thought about something over there puts a pin on it until she is near. One flag can be put on the map; it shows on the compass and in the open, and goes when she arrives or when it is taken away on the map.

**Weather** (`src/weather.js`, `src/skies.js`) drifts, nothing in it is sudden: sun, clouds, fog, rain, showers with the sun and a rainbow in them, a dry gale with white caps on the sea, heat in which not one leaf moves and horses get thirsty sooner, and now and then a storm with thunder. A gale may take her hat; it rolls a few metres and waits.

**A house for the hens** (`src/coop.js`). Eight boards and six palm leaves. Whoever lives near moves in: up the ramp at dusk, one after the other, down again in the morning. The eggs lie in three boxes on the side. With the hatch shut no wild dog gets at them; if she sleeps nearby she has shut it. In high grass all over the island wild hens sit on nests: she takes all eggs but one, so the hen comes back.

**Wild food** (`src/wildfood.js`): carrots under white lace, garlic in the shade, tomatoes that got away from a garden, brambles. For the pot, for the bag, and to sow at home. Horses take carrots and berries, goats and hens tomatoes and berries too, and it makes friends of them. Garlic and tomatoes are not for horses.

**What a horse agrees to** (`src/trust.js`). Fresh from the wild it walks and trots, and stops before a jump. With the first heart it canters and tries small jumps, with the second it gallops, and the sprint needs breath as well. Practice counts as much as hearts. When it says no, she knows why, and its page says how to go on ("Speed"). With wild dogs behind them, or the volcano, every horse runs.

**Fire** (`src/flint.js`) needs two stones from the beach. They are never used up, and beside a fire that burns nobody needs them. In the cave there is an old fire ring: three logs, and it burns again.

**The plains** (`src/plains.js`, `src/ox.js`, `src/oxbody.js`). Five herds of oxen and nine of goats live on the grass and belong to nobody. They graze, lie down to chew, and after a few minutes walk on to the next good place, so that hardly any stretch stays empty. White egrets walk between the oxen and ride on their backs. Somebody who comes slowly is looked at; somebody who gallops at them sees them run, and can ride along. A bull lowers his head and paws the ground at people on foot, then comes, and stops one step short.

*Driving:* a horse at a walk right behind a herd makes it walk ahead, and near an open gate it finds the way in. Who is inside when the gate shuts is hers. *The lasso* holds them too: on foot an ox pulls her along, from the saddle the horse holds it. Once it is calm it walks on the rope like any goat, and is hers. *Hunting:* a cow takes three arrows, a bull five, and he answers the first one. Calves and her own are never shot. *Dogs:* a shepherd or a collie that hears "Gather" goes round a herd and brings all of it in, her own oxen first, then wild goats, then wild oxen, as long as a gate is open. From about seventy metres on whole herds are drawn at once with simple shapes.

**Cattle of her own** (`src/cattle.js`). An ox that was roped or penned is hers, but not her friend yet: two meals and a brush a day, for about three days. Then it gets a name and follows without a rope. A cow and a bull behind the same fence have a calf after three nights; it has the colour and the markings of its parents, stays by its mother and grows up.

**The kick** (`src/kick.js`). The highest thing a horse can learn: Jump, and Jump again in the air, and it kicks out straight behind. It takes three hearts, a good jumper and eight tries, three in a row at most.

**Her clothes** (`src/wardrobe.js`, `src/clothes.js`). Bag, then Me: she stands in the middle and can be turned with a finger, round her ten places from hat to feet. What she finds or makes goes on and off there. Most things help a little with one thing and hinder another; the arrows say with what. Six old chests lie near the landmarks, the rest is made from hide, fur, snakeskin, cloth, palm leaves and flowers.

**Flowers for dyes** (`src/wildfood.js`, `DYES` in `src/mane.js`): roses give red, sunflowers yellow, daisies white, purple bells violet, blueberries blue. Roses and sunflowers grow mostly round the old house. Blueberries are also food, for her, the horses, goats and hens.

**The apple tree** (`src/apple.js`): one, in the tropics, a landmark not far from the old house. It bears all year, a snake lives under it that harms nobody, and Eva wrote about it. Whether she was a woman with a fitting name or the first of all is never said. The mountain is the god who lost his temper, and she had to go.

**Eva** lived here sixty years ago. Until our castaway has read one of her pages or found the saddle with her name in it, all texts say "somebody" (`src/eva.js`).

**Mice** (`src/mice.js`). From the fourth day on they find the garden, mostly in the evening, and sit in it eating with both hands. The plants only lose time. They run from her, from dogs and from horses, and a cat of hers hunts them.

**Fetch** (`src/sticks.js`). Sticks lie under trees and along the beach, or are cut from wood. With one in her hand the dogs come round to the front and stare at it, crouch when she winds up, and run while it is still in the air. Every dog runs; labradors bring it back from the start, the others tease her with it first and learn the rest by playing. What falls into the sea is washed back. After ten in a row a dog has had enough.

**Tricks** (`src/tricks.js`). Horses know 18, dogs nine, cats five. One bite is one lesson, and only a horse with some hunger left takes one; three lessons in a row and a head is full until a ride, a walk, a good brush, a game or simply time has cleared it. Easy tricks take three lessons, hard ones four or six, and horses learn them only from somebody they like. Cats learn as fast as dogs, and then do it when they feel like it.

**What they are good at** (`src/knack.js`). Shepherds walk loose goats home and collies the hens, through an open gate if there is one: at dusk by themselves, or when asked. Labradors bring arrows back, and things out of the surf. Hounds follow a scent to a place she has not seen, or to a horse that has gone missing. Golden retrievers calm horses, and strays are less afraid near them. Island dogs feed themselves and smell a snake sooner. Ship’s cats hunt and leave presents, Maine Coons come along on walks, a manul stares at the hills before the wild dogs come, a ragdoll seeks company and calms the horses. Crossbreeds can do a share of both. It stands on the naming card and in the diary under Animals.

**After the story** the diary offers three small wishes every morning, made of what she already has and never the ones from yesterday (`WISH` in `src/quest.js`).

**Hens** (`src/hens.js`) scratch about behind the old house. Corn makes friends of them; carry one home and she lays there.

**Character:** every horse has one thing it is known for (fast, springy, fond of water, brave, long-winded, always hungry). You find out once it knows you, and a foal often has it from one of its parents.

**Taming:** get within about 15 m of a wild horse, face it and throw. Hold to pull while it is calm, let go when it bolts. Then climb on and keep your balance until it settles.

On iPhone, use Share → Add to Home Screen for full screen.

## Run it locally

`python3 tools/serve.py`, then open http://localhost:8124. It also prints an address for a phone in the same Wi-Fi.

## Deploy

`tools/publish.sh "what changed"`. It checks the code, writes a version number behind every script (`tools/stamp.py`), so that no phone mixes old files with new ones, pushes, and waits until GitHub Pages has it (`.github/workflows/deploy.yml` serves `main`).

How to work on the game is in [CLAUDE.md](CLAUDE.md).

## Code

- `src/island.js` island shape and wave maths, shared by gameplay and shaders
- `src/ocean.js`, `src/world.js` sea, ground, sky, palms, plants, wind
- `src/horse.js`, `src/rider.js` gaits, tack; the rider's pose rig and the skinned model that follows it
- `src/weather.js`, `src/post.js`, `src/grass.js` day cycle and weather, bloom and sun shafts, grass field
- `src/genes.js`, `src/ranch.js` coat genetics; fences, pens, breeding; `src/family.js` mares in foal, birth, first days, friends in the herd
- `src/quest.js` the diary: checklists and recaps
- `src/cook.js`, `src/forage.js` dishes and gathering
- `src/survival.js` shipwreck, bag, crafting, archery, camp, saving
- `src/story.js`, `src/lore.js`, `src/deeds.js` the last chapters, the ship and its post, Eva's pages, achievements
- `src/volcano.js`, `src/crater.js` the volcano's moods, smoke and eruption; the lava lake
- `src/fishing.js`, `src/toss.js`, `src/tide.js` fishing, throwing, what washes ashore
- `src/leads.js`, `src/lights.js`, `src/hud.js` leading animals on a rope, fire and torch light, compass and photo mode
- `src/oldlight.js`, `src/idasboat.js` the lighthouse on the north-west shore, the boat on the south shore
- `src/sights.js`, `src/remains.js`, `src/cave.js`, `src/flora.js`, `src/leaf.js`, `src/shade.js` landmarks, small finds and rocks between them, the cave, trees and plants, leaf textures, tree shade and trails
- `src/props.js`, `src/matter.js`, `src/grain.js` shapes of bedding, thatch, chimney, bones and shells; the materials they are made of; the one picture of wood grain that everything wooden shares
- `src/tent.js` her tent: a piece of the old sail over crooked poles, with flaps, patches, pegs and ropes. It follows the ground and moves in the wind
- `src/temple.js` the temple of Poseidon at the end of the cape
- `src/gait.js`, `src/hands.js` how horses and goats move; what her hands do with every tool
- `src/life.js` what horses do among themselves: keep watch, groom, play, lie down, roll
- `src/face.js`, `src/dress.js`, `src/hair.js` her skin and eyes, what she wears, hair of people and horses (and `lamp()`, how all of it takes firelight)
- `src/animals.js`, `src/goatbody.js`, `src/goat.js` goats; `src/birds.js`, `src/flocks.js` birds; `src/smalls.js`, `src/wildlife.js` everything smaller, and the whales
- `src/music.js`, `src/audio.js` generated music that follows the time of day; synthesised sounds
- `src/map.js`, `src/icons.js`, `src/savecode.js` hand-drawn map, icons, save codes
- `src/hunt.js`, `src/farm.js`, `src/bond.js` buried things, the garden, what grows between her and a horse
- `src/nature.js`, `src/care.js`, `src/tack.js`, `src/mane.js`, `src/mouth.js`, `src/drink.js` who a horse is and what it does by itself; its page; saddle and bridle; mane and tail; jaws; drinking
- `src/cattle.js` oxen of her own: trust, names, calves; `src/kick.js` the kick in mid-air; `src/mice.js` mice in the garden
- `src/wardrobe.js` her page, slots, effects, chests; `src/clothes.js` what it looks like on her
- `src/plains.js`, `src/ox.js`, `src/oxbody.js` the herds on the grass, near and far; an ox moves with the legs of `src/goat.js`
- `src/tricks.js`, `src/sticks.js` what animals can be taught, and fetch
- `src/call.js`, `src/think.js`, `src/bang.js` the menu behind the stroke button; her thoughts and the pin; the "!" over a frightened horse
- `src/school.js`, `src/ground.js`, `src/body.js`, `src/salt.js`, `src/horsebook.js` what a horse learns under her and beside her; hooves, thirst, heat and temper; salt rocks; its diary
- `src/healer.js`, `src/legwork.js`, `src/herbs.js`, `src/ails.js` the hurt wild horse; both hands on a leg; three useful plants; what her own horses come down with
- `src/stable.js` (built from `src/stablework.js`), `src/roundpen.js`, `src/whip.js`, `src/bucket.js` stable, round pen, whip, bucket; `src/landpack.js` nothing grows where she builds
- `src/haul.js` pulling: loads, rope, ground, what the horse thinks of it; `src/hitch.js` traces, singletree and furrow; `src/roots.js` palms pulled out of the ground; `src/yard.js` the wood place, and the horse that goes home alone; `src/way.js` the way from here to there
- `src/knack.js` what every breed of dog and cat is good at; `src/dogs.js`, `src/dog.js`, `src/dogbody.js` the pack, one dog, its body; `src/cats.js`, `src/cat.js`, `src/catbody.js` the same for the cats; `src/hens.js`, `src/henbody.js` hens; `src/snake.js` snakes; `src/tiny.js` butterfly, hermit crab and lizard on her hand
- `src/timber.js`, `src/impact.js`, `src/odds.js` falling trees and what they hit; what flies meets what stands; the odds and ends a hand or a tool can do
- `src/landcamp.js`, `src/landwood.js`, `src/rock.js`, `src/overgrown.js`, `src/dressing.js`, `src/marks.js` what she builds; driftwood; rock; creepers; loose stones; Eva's posts
- `src/effects.js`, `src/fxparts.js`, `src/fxstage.js`, `src/fxwater.js`, `src/fxbolt.js`, `src/sky.js` particles, surf and spray, water, lightning, the sky
- `src/input.js`, `src/screen.js` touch, keys and gamepad; notches and full screen
- `src/spyglass.js`, `src/parrot.js`, `src/flow.js` the keeper's spyglass, the macaw, and what good riding does
- `src/warm.js`, `src/pace.js` shaders and pictures are made ready behind the loading bar; the picture gets lighter when a phone is slow
- `src/safe.js`, `src/migrate.js` carrying on after an error; reading old and damaged saves
- `src/main.js` game rules, herd, lasso, camera
- `tools/test/` scripts that play the game and take pictures of it ([how to use them](tools/test/README.md))
- `tools/` scripts that made the horse (coat, head shape, forelock), the lighter herd mesh and the rider

## Credits

- Horse: ["Bay Horse" by vinish.dev](https://vinish.dev/free-3d-models/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: coat, mane and tail recoloured white; head and throat reshaped; forelock thickened; a reduced index list added for distance. Keep this credit if you share the game.
- Rider: an avatar from the [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), MIT (`assets/rider-LICENSE.txt`), via [avatar-studio](https://github.com/gokerabidine-gif/avatar-studio). Changes: breeches, boots, belt and ponytail bones.
- Dogs, goats, hens and cats are made in code. Their proportions were studied on these models, all [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); no part of them is in the game: ["Riley" by 3D Resource](https://sketchfab.com/3d-models/8aedf051c5714409a1171ceed6543644), ["Retriever" by FainoDS](https://sketchfab.com/3d-models/6ff3ec85501e444db8d0161c0dcfaedb), ["goat animation" by dinomaster](https://sketchfab.com/3d-models/6efcfd71eb54471da0ddeccc79336d80), ["Chicken pepe friend" by CretorGames79](https://sketchfab.com/3d-models/e61d16e2c1d94b3ab75dfcee75569502), ["chicken" by polyplant3d](https://sketchfab.com/3d-models/fef7c1969ee2420ea0e1481c3b4e6ec0), "My Cat Modeled" by lilyjoyhanna.
- [three.js](https://threejs.org) r160 and its water normal map, MIT (`lib/three-LICENSE.txt`)
