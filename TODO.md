# To do

By priority, and the simplest first in each part. **S** small, **M** middling, **L** large.

## Top priority: the adventure update

Asked for and agreed with IGPenguin on 2 January 2027. Places that are dangerous and tricky, with rewards found nowhere else, in the spirit of Lara Croft and Indiana Jones, but no guns. What is common stays easy. Each part goes live by itself.

**Part 1, being built**

- [x] Shell of the Tidebell Shrine: solid inside, the lid opens backwards, no hard line in the glow. Trident on compass and map
- [x] Blankets only where the story has one: folded in the Homestead, by bird at the boat. Moss, blue, bone and mustard are sewn, harbour red and deep water lie in pirate chests. Old saves keep theirs
- [x] Instead of them (`src/keepsakes.js`): spiral stone (Old Stones), paints (Painted Cave), whalebone comb (The Bones), red bead (Red Arch), shoes of sea silver to gallop on the sea (Temple). Old saves get them too
- [x] Horse paint is a choice, on the Mane page. Three signs, six colours, each costs what it is made of (roses, ash, coal, sunflower, blueberries, glowcaps)
- [x] The merchant of the Old Light (`src/trader.js`): the lamp takes two coconuts and burns one night, he comes the next morning, always below the lighthouse, carries his chest up to dry sand, with a bell, a striped sail and a mark on compass and map, and leaves at dusk. Light it again and he comes again. Friendly, unarmed, his great-grandmother traded with Eva. General goods, good clothes, a saddle and the good trunk (any dress, silk stockings, heels: two pieces a visit, and royal purple or spices), no weapons and nothing that looks stolen, like crowns; he likes wool, horsehair, hides, eggs and vegetables. In old saves the lamp is out
- [x] His rare things, one a visit: pocket watch (a small clock under the compass, takes no slot), Eva's music box (horses come to listen), a page of the ledger about her
- [x] He asks for one animal a visit (a hen, a goat, a calm and well taught horse) and says what home it goes to. Worth far more than goods, and for a large one he brings out better things. Always her choice, with the goodbye page there is already (`src/livestock.js`)
- [x] A slot for a shield (buckler, knight's, golden) and one for a trinket, on her page. While nobody has chosen she takes the best shield. The golden shield works, but lies nowhere yet: it belongs in the tomb
- [ ] Sunken tomb in the empty south (about 44, 460): down a rope, a horse above pulls the slab, light over mirrors. Skeletons in armour that get up again unless they fall in the light. Golden shield (a block blinds the nearest enemy), bronze grapple (pulls weapons and shields out of hands, reaches ledges)
- [ ] Climbing rope, made by her
- [ ] Tests, both phone layouts, old saves, a review across everything new

**Right after part 1: ten work clothes with style** - flattering and fit for the farm, each with a use (pockets, grip, warmth, riding), sold from the merchant's good trunk and a few to sew. Tasteful, no costume
- [ ] Button-front sundress, knee length. Wrap dress with pockets. Pinafore dress over a blouse
- [ ] Off-the-shoulder blouse. High-waisted riding breeches. Dungaree shorts
- [ ] Waist apron with pockets. Laced leather waist belt with tool loops
- [ ] Over-the-knee stockings for boots. Laced knee boots with a low heel
- [ ] Makeup from the merchant, on her own page the way signs are on the horse's: always her choice, several colours (lips, eyes, cheeks), each look uses some of the pot, washes off for nothing. A little charm, so that it matters in a trade; swimming and heavy rain take it off

**Part 2** - Hollow moai in the west (about -436, -8): by rope to the mouth, climb up inside, open the ears so that the wind makes it sing. A huge hawk attacks on the way. Storm feather: wind always at her back, horses tire more slowly at a gallop, her arrows fly farther, enemy arrows drift wide

**Part 3** - Hidden forge in a deeper cave of the volcano, open only while he is calm: bellows and water channels. The ogre smith, overgrown and half blind, hunts by sound. Lighter (burning arrows, campfires at once) and a forge that improves one weapon

**Part 4** - A second isle, wilder and about 270 m across, in the southwest (about -551, 477), some 105 m of water away; it fits the map, no save has to move. Serpent burrow: dark maze, shed skins show the way, a giant snake that feels footsteps; serpent eye (immune to venom, sees warm bodies in the dark). Broken crossing: ropes and counterweights over a chasm; bone whistle (once a night a skeleton fights for her)

**Along the way, from pirates (done, in their chests)** - Loaded dice (better prices), lucky doubloon (survives one deadly blow a day), bosun's knot (the lasso reaches farther)

Rules we agreed: no reward that only helps with climbing, nothing that repeats what whistle, bell or compass do already, old saves always keep what they have.

## Fix or check first

- One dog on guard against three wild ones loses a goat in about one night of twenty (looked into with v0.50.1, 18 nights). Fair, or should a guard always hold?
- A foal that has grown up is still announced from anywhere (`family.js`). Chicks and puppies wait until she sees them (`firstsight.js`)
- Climbing up to drive the cart lets go of any other animal on a rope
- Cart seat: a floor-length gown pokes through its back edge, a goat's ear can brush her sleeve
- Never looked at in a picture: the shade inside the stable, the tomcat from behind
- One full run (`run.py release`), since v0.29 to v0.38 were only tested where they changed something
- A horse that waited at the front door of the stable for more than a minute: one cause is gone (v0.25.1), the original case never came back. Watch for it
- The drawings in the bottles are older than the island, and `tools/drawings.py` now loses the ground when it draws them again
- Speed on the iPhone 14 with the new hair and clothes: needs a screenshot of Cog, Speed

## Next: what was wished for most

1. **M · A pecking order** - begun: strangers meet and sort out who gives way, the oldest mare and the bold ones go first (`rank()` in `src/herdlife.js`). Still missing: she drinks first and clears the hay rack with one look, and her trust makes the others follow me more easily. Ask the horse expert first how one recognises her, what she decides, and whether the meetings look right
2. **M · Reading tracks** - hoofprints, paw prints and boot prints that last a while and tell who came by and how long ago. Rain washes them away. They lead to the zebra, a runaway, wild dogs, or pirates
3. **M · From logs to the cart** - a horse learns to pull step by step: first a log on a rope, then the empty cart, then a loaded one. Too early or too heavy, and it plants its feet and won't go. Then it needs a reason: a carrot, a kind word, a pause, a friend walking ahead, less on the cart. Pushing makes it worse, practice and trust make it better, and its diary shows how far it is
4. **M · The old one shows the young one** - a nervous horse learns faster when a calm, experienced one walks ahead: through water, past the raid drums, in front of the cart. A job for the oldest horse, and it ties the pecking order, the cart and the lessons together
5. **M · Exotic plants from the pirates** - seeds and cuttings for the garden, like the chillies: vanilla on a pole, saffron or indigo for dye, lavender that calms horses, an orchid for my hair. To grow, use and trade on
6. **L · Exotic animals from the pirates** - small ones in a basket, each with a use: guinea fowl raise the alarm, a peacock or silkies for feathers, a long-haired goat for wool, a mongoose against snakes and mice, a tortoise in the garden. No explosives
7. **L · Enemies who come looking** - when the pirates hate me, crews land to search for me and my things: a warning first, torches in the hills at night, never horses, foals, cats or dogs
8. **L · Real ragdoll for everybody, people first** - only goats and oxen have one now (`src/ragdoll.js`), hens tumble. Pirates and I fall in a fixed movement (`fallT`, `Rider.fall`): instead the body goes limp from the pose it was in, is pushed the way the blow came, folds over logs, rocks and steps, slides down slopes, floats in water, hangs loose when carried or thrown, and falls out of the saddle. Whoever survives gets up from where they lie. Looting, tying up and carrying still work. Birds go limp in a simple way already (`src/topple.js`), mice, lizards and snakes come last

## Then: small things that make the new ones deeper, and the ranch

1. **M · Zebra herd** - once both are tame the two zebras find each other, graze together, and call when they are apart
2. **M · Compost heap** - muck and grass rot for a few days into rich soil for the garden, and worms live in it. A use for all the muck from cows and goats
3. **M · Milk** - a cow or goat with young that trusts me, in the morning, by hand, with a bucket. For cooking, for cheese that keeps, for kittens and orphaned foals. The young one drinks first
4. **M · A calm evening** - by the fire, with the animals around, she looks back on the day: who learned something, who was born, who was traded away. One short scene, never the same twice
5. **L · Watchtower** - four tall posts, a ladder, a platform with a roof. From up there sails are seen earlier, the spyglass reaches further, the bow shoots down, and a bell can hang there
6. **L · Palisade and stone wall**, with gates - in the fence tool, drawn by walking. Sharpened logs hold dogs and pirates up for a while, stone for good
7. **L · A cabin** for the ranch, in stages like the stable: hearth and chimney of mined stone, walls, roof, door. One room, her bed, a fire no rain can reach, cooking, the best sleep, smoke to find home by

## Later: bigger ideas

1. **M · Night raids see light** - fires and lamps draw pirates in; put them out, hide, sneak (stealth clothes count)
2. **M · Archery on horseback** - ride past the three targets at the range, a score for hits and pace, a ribbon to win
3. **M · A use for tied pirates** - work off a debt at camp, trade for gold, or go home with a warning so that fewer come next time
4. **M · My horse in a fight** - by hearts: comes when called, kicks whoever is behind it, stands guard; a shy one bolts. The kick is there (`src/bonk.js`), so far only against me
5. **M · A living Coral Islet** - its own fish, a ride through the shallows, a reason to bring the horse
6. **M · Merchant castaway** - mostly taken over by the merchant of the Old Light (top of this page). Left for him to sell: gold buys rare dyes, tack, a foal's halter, treasure maps, spices. Also a lamp with coloured glass, half built already (IGPenguin's Claude has the patch, made for v0.34.0)
7. **L · Treasure hunts** - torn pieces of a map, the dog sniffs out the spot, the parrot gives good advice, the cart hauls the chest home
8. **L · Occasions to dress up for** - a horse show, a dinner by the fire; charm, presence and the horse's finery are judged
9. **L · Pirate captain** - every third or fourth raid a flagship with a named captain: a duel in stages, a rare hoard, a deed
10. **L · Camp forge** - iron from volcano rocks or pirate weapons, ingots, an anvil; own blades, whetstones, horseshoes (faster, less tired), steel arrow tips
11. **L · Outrigger canoe and deep-sea fishing** - logs, boards, rope and sailcloth; to the islet, swordfish and tuna, whales up close
12. **M · A box for the other island** (lowest priority, the first step to the two below) - a small box with a letter and exactly one item in it, given to the sea. One way: it is gone from here, washes up on the other island a day later, and nothing is owed. Only between our two islands, through the same small script and sheet. The item leaves the bag only when the script has said yes, and each box can be opened once
13. **L · Barter between islands** (lowest priority) - a market for real players without a server of our own: the game calls a Google Apps Script directly, a linked sheet holds the offers. Put a thing in a crate on the beach, somebody else's comes back with the tide. Needs the box below first. To solve: an item must not be taken twice (script lock), cheating with edited saves, spam and limits, no names or other private data, and the game must play on as usual when it is offline or the script is gone
14. **L · Messages in the world** (lowest priority) - like in the Souls games: scratched into a rock or a plank, seen by other players at the same spot, with thumbs up. Put together from ready-made words only ("Beware of", "horse", "ahead"), so that nothing has to be moderated. The same script and sheet as the barter, few at a time, and a switch to turn them off
15. **M · Loading time** (low priority) - 11 s on an iPhone 16 (v0.46.0), so 10 s less is not to be had. First time the first and the second start after an update: a much slower first one means the phone waits for new shaders, which would be the thing to chase. Otherwise faster sums for the same shapes (`dist()` in `src/goatbody.js`, `coast()` in `src/island.js`) give perhaps 1-2 s. No ready-made files: they go stale
