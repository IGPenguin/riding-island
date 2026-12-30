# To do, simplest first

**Next, wished for on 30 Dec**

- **A horse can kick** - whoever stands behind one that does not trust her, or startles it there, gets warned first (ears flat, a hind leg lifted, the tail), then kicked: it hurts and throws her over. The more trust, the rarer, and never from a good friend. A foal kicks too, but softer. Brush, hoof care and hitching stay safe
- **Real ragdoll for everybody, people first** - only goats and oxen have one now (`src/ragdoll.js`), hens tumble. Pirates and I fall in a fixed movement (`fallT`, `Rider.fall`): instead the body goes limp from the pose it was in, is pushed the way the blow came, folds over logs, rocks and steps, slides down slopes, floats in water, hangs loose when carried or thrown, and falls out of the saddle. Whoever survives gets up from where they lie. Looting, tying up and carrying still work. Birds go limp in a simple way already (`src/topple.js`), mice, lizards and snakes come last
- **Flies one can see and hear** - until now they are only a number (`flies()` in `src/togs.js`: warm, still days, near ponds). Small dark dots that circle, land and buzz: around a horse's eyes and flanks, over muck, over a dead animal. A flick of the tail, a twitch of the skin or a hand sends them up. None in rain, wind, at night or at a trot. The fly mask finally has a visible reason. Few and cheap to draw
- **Muck in the wrong place** - every heap brings flies, and too many in a pen or stall spoil the mood there. Shovelling helps at once (needs the flies)
- **Stripes against flies** - they hardly ever land on a zebra, and less on a zorse than on a horse, as in real life (needs the flies)
- **Tail language** - high when excited or showing off, clamped down when afraid, switching when annoyed, lifted and still before muck. Also the first warning before a kick
- **Waiting takes practice** - after the first lesson a horse waits a minute or two, then wanders off. With practice longer, then also when the others leave or something bangs. Horses in old saves wait as they do now
- **Hens clean up** - they scratch old heaps apart, find worms in them, and a bed close by grows better
- **The pirates want a zorse** - they have never seen one and offer more than for any horse. Still my choice, still sad
- **Compost heap** - muck and grass rot for a few days into rich soil for the garden, and worms live in it. A use for all the muck from cows and goats
- **Dogs learn it too** - Stay and guard, and Follow, are taught with bites like a horse's first two lessons. Dogs in old saves still know them
- **Zorse character** - half as stubborn as a zebra, a little faster than a horse, a short bristly mane. They can have foals like any horse
- **Zebra herd** - once both are tame the two zebras find each other, graze together, and call when they are apart
- **From logs to the cart** - a horse learns to pull step by step: first a log on a rope, then the empty cart, then a loaded one. Too early or too heavy, and it plants its feet and won't go. Then it needs a reason: a carrot, a kind word, a pause, a friend walking ahead, less on the cart. Pushing makes it worse, practice and trust make it better, and its diary shows how far it is
- **Exotic plants from the pirates** - seeds and cuttings for the garden, like the chillies: vanilla on a pole, saffron or indigo for dye, lavender that calms horses, an orchid for my hair. To grow, use and trade on
- **Exotic animals from the pirates** - small ones in a basket, each with a use: guinea fowl raise the alarm, a peacock or silkies for feathers, a long-haired goat for wool, a mongoose against snakes and mice, a tortoise in the garden. No explosives
- **Enemies who come looking** - when the pirates hate me, crews land to search for me and my things: a warning first, torches in the hills at night, never horses, foals, cats or dogs

**Wished for on 29 Dec**

- **A cabin** for the ranch, in stages like the stable: hearth and chimney of mined stone, walls, roof, door. One room, her bed, a fire no rain can reach, cooking, the best sleep, smoke to find home by
- **Palisade and stone wall**, with gates - in the fence tool, drawn by walking. Sharpened logs hold dogs and pirates up for a while, stone for good
- **Watchtower** - four tall posts, a ladder, a platform with a roof. From up there sails are seen earlier, the spyglass reaches further, the bow shoots down, and a bell can hang there

1. **Night raids see light** - fires and lamps draw pirates in; put them out, hide, sneak (stealth clothes count)
2. **Archery on horseback** - ride past the three targets at the range, a score for hits and pace, a ribbon to win
3. **A use for tied pirates** - work off a debt at camp, trade for gold, or go home with a warning so that fewer come next time
4. **My horse in a fight** - by hearts: comes when called, kicks whoever is behind it, stands guard; a shy one bolts
5. **Treasure hunts** - torn pieces of a map, the dog sniffs out the spot, the parrot gives good advice, the cart hauls the chest home
6. **A living Coral Islet** - its own fish, a ride through the shallows, a reason to bring the horse
7. **Occasions to dress up for** - a horse show, a dinner by the fire; charm, presence and the horse's finery are judged
8. **Merchant castaway** - lands now and then; gold buys rare dyes, tack, a foal's halter, treasure maps, spices. Also a lamp with coloured glass, half built already (IGPenguin's Claude has the patch, made for v0.34.0)
9. **Camp forge** - iron from volcano rocks or pirate weapons, ingots, an anvil; own blades, whetstones, horseshoes (faster, less tired), steel arrow tips
10. **Pirate captain** - every third or fourth raid a flagship with a named captain: a duel in stages, a rare hoard, a deed
11. **Outrigger canoe and deep-sea fishing** - logs, boards, rope and sailcloth; to the islet, swordfish and tuna, whales up close

## To fix or check

- `kennel` failed once at "wild dogs come": a goat was lost although the dog was on guard. Passed every time since, may be a rare real bug
- A foal that has grown up is still announced from anywhere (`family.js`). Chicks and puppies wait until she sees them (`firstsight.js`)
- Climbing up to drive the cart lets go of any other animal on a rope
- Cart seat: a floor-length gown pokes through its back edge, a goat's ear can brush her sleeve
- Never looked at in a picture: the shade inside the stable, the tomcat from behind
- One full run (`run.py release`), since v0.29 to v0.38 were only tested where they changed something
- A horse that waited at the front door of the stable for more than a minute: one cause is gone (v0.25.1), the original case never came back. Watch for it
- The drawings in the bottles are older than the island, and `tools/drawings.py` now loses the ground when it draws them again
- Speed on the iPhone 14 with the new hair and clothes: needs a screenshot of Cog, Speed
