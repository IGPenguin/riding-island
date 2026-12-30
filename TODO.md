# To do

By priority, and the simplest first in each part. **S** small, **M** middling, **L** large.

## Fix or check first

- `kennel` failed once at "wild dogs come": a goat was lost although the dog was on guard. Passed every time since, may be a rare real bug
- A foal that has grown up is still announced from anywhere (`family.js`). Chicks and puppies wait until she sees them (`firstsight.js`)
- Climbing up to drive the cart lets go of any other animal on a rope
- Cart seat: a floor-length gown pokes through its back edge, a goat's ear can brush her sleeve
- Never looked at in a picture: the shade inside the stable, the tomcat from behind
- One full run (`run.py release`), since v0.29 to v0.38 were only tested where they changed something
- A horse that waited at the front door of the stable for more than a minute: one cause is gone (v0.25.1), the original case never came back. Watch for it
- The drawings in the bottles are older than the island, and `tools/drawings.py` now loses the ground when it draws them again
- Speed on the iPhone 14 with the new hair and clothes: needs a screenshot of Cog, Speed

## Next: what was wished for most

1. **S · Show what is new** - tasks and tips in the game hardly mention driving the cart, dog house, goat shed, chillies, the leather bridle, trading with pirates, or teaching Wait and Follow. Short optional tasks in the diary, each when it fits: a dog is mine and it rains, so "A dog without a house". Never more than one or two at a time
2. **S · Tail language** - high when excited or showing off, clamped down when afraid, switching when annoyed, lifted and still before muck. Also the first warning before a kick
3. **M · A horse can kick** - whoever stands behind one that does not trust her, or startles it there, gets warned first (ears flat, a hind leg lifted, the tail), then kicked: it hurts and throws her over. The more trust, the rarer, and never from a good friend. A foal kicks too, but softer. Brush, hoof care and hitching stay safe
4. **M · A pecking order** - a lead mare who drinks first, decides when the herd moves on, and clears the hay rack with one look. Her trust makes the others follow me more easily. A new horse means a day or two of flat ears and small chases until it is settled. Ask the horse expert first how one recognises her and what she decides
5. **M · Riding out together** - a second tame horse follows without a rope when I ride: gallops along, stops when I stop, grazes when I rest. The better the two know each other, the closer it stays
6. **M · Reading tracks** - hoofprints, paw prints and boot prints that last a while and tell who came by and how long ago. Rain washes them away. They lead to the zebra, a runaway, wild dogs, or pirates
7. **M · Flies one can see and hear** - until now they are only a number (`flies()` in `src/togs.js`: warm, still days, near ponds). Small dark dots that circle, land and buzz: around a horse's eyes and flanks, over muck, over a dead animal. A flick of the tail, a twitch of the skin or a hand sends them up. None in rain, wind, at night or at a trot. The fly mask finally has a visible reason. Few and cheap to draw
8. **M · From logs to the cart** - a horse learns to pull step by step: first a log on a rope, then the empty cart, then a loaded one. Too early or too heavy, and it plants its feet and won't go. Then it needs a reason: a carrot, a kind word, a pause, a friend walking ahead, less on the cart. Pushing makes it worse, practice and trust make it better, and its diary shows how far it is
9. **M · The old one shows the young one** - a nervous horse learns faster when a calm, experienced one walks ahead: through water, past the raid drums, in front of the cart. A job for the oldest horse, and it ties the pecking order, the cart and the lessons together
10. **M · Exotic plants from the pirates** - seeds and cuttings for the garden, like the chillies: vanilla on a pole, saffron or indigo for dye, lavender that calms horses, an orchid for my hair. To grow, use and trade on
11. **L · Exotic animals from the pirates** - small ones in a basket, each with a use: guinea fowl raise the alarm, a peacock or silkies for feathers, a long-haired goat for wool, a mongoose against snakes and mice, a tortoise in the garden. No explosives
12. **L · Enemies who come looking** - when the pirates hate me, crews land to search for me and my things: a warning first, torches in the hills at night, never horses, foals, cats or dogs
13. **L · Real ragdoll for everybody, people first** - only goats and oxen have one now (`src/ragdoll.js`), hens tumble. Pirates and I fall in a fixed movement (`fallT`, `Rider.fall`): instead the body goes limp from the pose it was in, is pushed the way the blow came, folds over logs, rocks and steps, slides down slopes, floats in water, hangs loose when carried or thrown, and falls out of the saddle. Whoever survives gets up from where they lie. Looting, tying up and carrying still work. Birds go limp in a simple way already (`src/topple.js`), mice, lizards and snakes come last

## Then: small things that make the new ones deeper, and the ranch

1. **S · A voice for the zebra** - high and yapping, not a horse's whinny. It calls now and then, the other one answers, and that helps to find the second one
2. **S · Someone waits for me** - in the morning, or after a long time away, my closest horse stands at the gate and whinnies when it sees me, and the dog comes running
3. **S · Good night, horse** - the morning is there already (`morning()` and `woke()` in `src/nature.js`: my closest horse stands over me, others lie around). Missing is the evening: when I lie down it comes over by itself, and lies down or dozes beside me before the picture goes dark. Also one that sleeps in the stable or behind a fence, from where it can
4. **S · Horses feel the weather coming** - before a storm they get restless, bunch together and lift their noses; in the rain they stand with their tails to the wind, under trees if they can. Whoever watches their horse knows the forecast
5. **S · A cat on the horse** - on cool evenings the cat climbs onto the back of a calm horse it knows and sleeps there, and the horse holds very still
6. **S · Stripes against flies** - they hardly ever land on a zebra, and less on a zorse than on a horse, as in real life (needs the flies)
7. **S · The pirates want a zorse** - they have never seen one and offer more than for any horse. Still my choice, still sad
8. **S · Zorse character** - half as stubborn as a zebra, a little faster than a horse, a short bristly mane. They can have foals like any horse
9. **S · Waiting takes practice** - after the first lesson a horse waits a minute or two, then wanders off. With practice longer, then also when the others leave or something bangs. Horses in old saves wait as they do now
10. **S · Dogs learn it too** - Stay and guard, and Follow, are taught with bites like a horse's first two lessons. Dogs in old saves still know them
11. **S · Hens clean up** - they scratch old heaps apart, find worms in them, and a bed close by grows better
12. **S · Muck in the wrong place** - every heap brings flies, and too many in a pen or stall spoil the mood there. Shovelling helps at once (needs the flies)
13. **M · Zebra herd** - once both are tame the two zebras find each other, graze together, and call when they are apart
14. **M · Compost heap** - muck and grass rot for a few days into rich soil for the garden, and worms live in it. A use for all the muck from cows and goats
15. **M · Milk** - a cow or goat with young that trusts me, in the morning, by hand, with a bucket. For cooking, for cheese that keeps, for kittens and orphaned foals. The young one drinks first
16. **M · A calm evening** - by the fire, with the animals around, she looks back on the day: who learned something, who was born, who was traded away. One short scene, never the same twice
17. **L · Watchtower** - four tall posts, a ladder, a platform with a roof. From up there sails are seen earlier, the spyglass reaches further, the bow shoots down, and a bell can hang there
18. **L · Palisade and stone wall**, with gates - in the fence tool, drawn by walking. Sharpened logs hold dogs and pirates up for a while, stone for good
19. **L · A cabin** for the ranch, in stages like the stable: hearth and chimney of mined stone, walls, roof, door. One room, her bed, a fire no rain can reach, cooking, the best sleep, smoke to find home by

## Later: bigger ideas

1. **M · Night raids see light** - fires and lamps draw pirates in; put them out, hide, sneak (stealth clothes count)
2. **M · Archery on horseback** - ride past the three targets at the range, a score for hits and pace, a ribbon to win
3. **M · A use for tied pirates** - work off a debt at camp, trade for gold, or go home with a warning so that fewer come next time
4. **M · My horse in a fight** - by hearts: comes when called, kicks whoever is behind it, stands guard; a shy one bolts (after the kick)
5. **M · A living Coral Islet** - its own fish, a ride through the shallows, a reason to bring the horse
6. **M · Merchant castaway** - lands now and then; gold buys rare dyes, tack, a foal's halter, treasure maps, spices. Also a lamp with coloured glass, half built already (IGPenguin's Claude has the patch, made for v0.34.0)
7. **L · Treasure hunts** - torn pieces of a map, the dog sniffs out the spot, the parrot gives good advice, the cart hauls the chest home
8. **L · Occasions to dress up for** - a horse show, a dinner by the fire; charm, presence and the horse's finery are judged
9. **L · Pirate captain** - every third or fourth raid a flagship with a named captain: a duel in stages, a rare hoard, a deed
10. **L · Camp forge** - iron from volcano rocks or pirate weapons, ingots, an anvil; own blades, whetstones, horseshoes (faster, less tired), steel arrow tips
11. **L · Outrigger canoe and deep-sea fishing** - logs, boards, rope and sailcloth; to the islet, swordfish and tuna, whales up close
12. **M · A box for the other island** (lowest priority, the first step to the two below) - a small box with a letter and exactly one item in it, given to the sea. One way: it is gone from here, washes up on the other island a day later, and nothing is owed. Only between our two islands, through the same small script and sheet. The item leaves the bag only when the script has said yes, and each box can be opened once
13. **L · Barter between islands** (lowest priority) - a market for real players without a server of our own: the game calls a Google Apps Script directly, a linked sheet holds the offers. Put a thing in a crate on the beach, somebody else's comes back with the tide. Needs the box below first. To solve: an item must not be taken twice (script lock), cheating with edited saves, spam and limits, no names or other private data, and the game must play on as usual when it is offline or the script is gone
14. **L · Messages in the world** (lowest priority) - like in the Souls games: scratched into a rock or a plank, seen by other players at the same spot, with thumbs up. Put together from ready-made words only ("Beware of", "horse", "ahead"), so that nothing has to be moderated. The same script and sheet as the barter, few at a time, and a switch to turn them off
