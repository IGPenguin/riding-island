// What they say, and what she says back. {he} {his} {him} are filled in for whoever is talking.
// A line is [what they say, [her answer, kind of answer, how strongly, what comes back], ...]. What each kind does to whom is in MIND.
/** kinds: praise, home (something tender), joke, deal, omen, bold, plain, rude */
export const MIND = {
  vain: { praise: 1.4, home: -.3, joke: -1, deal: .2, omen: 0, bold: .3, plain: .2, rude: -2.8 },
  homesick: { praise: -.2, home: 1.4, joke: .3, deal: -.8, omen: -.2, bold: -.7, plain: .9, rude: -2.4 },
  greedy: { praise: .1, home: -.6, joke: .2, deal: 1.4, omen: -.1, bold: .5, plain: -.2, rude: -2.2 },
  superstitious: { praise: .1, home: .4, joke: -1.2, deal: -.2, omen: 1.4, bold: -.9, plain: .5, rude: -2.8 },
  bored: { praise: -.6, home: -.2, joke: 1.4, deal: -.2, omen: .2, bold: .9, plain: -.6, rude: .2 },
};
/** how one can tell, before a word is said */
export const TELL = {
  vain: ['{He} pulls {his} collar straight first. Then {he} looks at me.', '{He} turns a little, so that I see the better side.', '{He} smooths {his} hair. There is wind. It’s a long job.'],
  homesick: ['{He} looks past me, out over the water.', '{His} boots are on this beach. The rest of {him} isn’t.', '{He} keeps looking for a roof that isn’t there.'],
  greedy: ['{He} counts my pockets. I can see {his} lips move.', 'Thumb against finger, all the time.', '{He} looks at my belt, my neck, my hands. Then at my face.'],
  superstitious: ['{He} touches the charm at {his} neck before {he} speaks.', '{He} steps round my shadow, not over it.', '{He} looks at the sky, then at me, then at the sky.'],
  bored: ['{He} yawns with {his} whole face.', '{He} leans, scratches, and leans the other way.', '{He} has been kicking the same stone since I came.'],
};
export const BEATS = {
  vain: [
    ['“Well? Say something. Most people do, when they see me.”', ['You polish your boots. Out here.', 'praise', 1, '“Every morning. Somebody has to.”'], ['I was waiting for the tall one.', 'joke'], ['I live here. You’re standing in my view.', 'bold']],
    ['“This scar. Go on. Guess.”', ['A duel. And the other one looks worse.', 'praise', 1, '“Much worse.” {He} says it to {his} fingernails.'], ['A cat.', 'joke', 1, '“It was a large cat.” {He} isn’t smiling.'], ['Does it still hurt in the cold?', 'home']],
    ['“They say the light is good here. For portraits.”', ['Stand there. Chin up. There.', 'praise', 1, '{He} holds it for much too long.'], ['It’s kinder to the horses.', 'joke'], ['I draw. It isn’t free.', 'deal']],
    ['“Nobody on that boat knows how to wear a coat.”', ['I saw that from the hill. All but one.', 'praise'], ['They can row, though.', 'plain'], ['Nor do you.', 'rude']],
    ['“Honestly, now. From the left, or from the right?”', ['From the left. Even the sea agrees.', 'praise'], ['From further away.', 'rude'], ['Whichever side is out of the wind.', 'plain']],
    ['“They’ll ask me in port what I did here. What do I say?”', ['That the island sat up when you landed.', 'praise', 1.1], ['That you dug a hole.', 'joke'], ['That you were lonely, and talked to a stranger.', 'home', 1.4]],
  ],
  homesick: [
    ['“There’s a kitchen I think about. It has a blue door. You don’t want to hear it.”', ['What did it smell of?', 'home', 1, '“Onions. And wet dog.” It takes {him} a while to say it.'], ['Blue doors rot here too.', 'bold'], ['I’ve got time. The tide hasn’t.', 'plain']],
    ['“How long have you been here?”', ['Long enough to know which gull is late.', 'home'], ['Long enough to sell you dinner.', 'deal'], ['I stopped counting. Don’t you stop.', 'plain', 1.1]],
    ['“My sister stands like that. One foot on the other.”', ['Write to her.', 'home', 1, '“She’d think I was dying.” {He} thinks about it all the same.'], ['It’s how one stands on hot sand.', 'joke'], ['(I say nothing, and we both look at the water.)', 'plain', 1.2]],
    ['“Do you get used to it? The quiet?”', ['It isn’t quiet. It only doesn’t talk about you.', 'home'], ['One gets used to anything, with a horse.', 'plain'], ['Pull yourself together.', 'rude']],
    ['“One more trip, we say. All of us. Every time.”', ['Say it to somebody who keeps the soup warm.', 'home'], ['One more chest, one more hole.', 'joke'], ['What does a trip pay?', 'deal']],
    ['“I had a dog. Before.”', ['What was it called?', 'home', 1.1, '“Bishop.” Then nothing, for three waves.'], ['They forgive quickly. Go and see.', 'plain'], ['I could sell you one.', 'deal']],
  ],
  greedy: [
    ['“What’s an hour of your time worth, then?”', ['Two coins. The first one now.', 'deal', 1, '{He} laughs, and {his} hand goes to {his} pocket to make sure.'], ['Nothing. That’s why I have so many.', 'joke'], ['More than your boat.', 'bold']],
    ['“This beach. Does anybody own it?”', ['I do. Landing is one good story.', 'deal'], ['The crabs. They’re open to offers.', 'joke'], ['Not everything has a price.', 'home']],
    ['“I knew somebody who found gold on an island like this.”', ['What was the split?', 'deal', 1, '“Now that,” {he} says, “is the right question.”'], ['And where is he now?', 'omen'], ['Good for him.', 'plain']],
    ['“That lot would sell me for a barrel of rum.”', ['A small one. I’d have held out for two.', 'deal'], ['I thought they gave you away.', 'rude'], ['They’d row back for you. I’d bet on it.', 'home']],
    ['“I don’t work for nothing. I don’t even stand here for nothing.”', ['Stand a little longer. I pay in news.', 'deal'], ['Then sit down. Sitting is free.', 'joke'], ['You’ve been standing on my island for free.', 'bold', 1.2]],
    ['“What do you do with it, if there’s nobody to sell to?”', ['I swap. A hide for a coin, a coin for a coat.', 'deal'], ['I bury it, like sensible people.', 'joke', 1.6], ['I look at it. It doesn’t help.', 'plain']],
  ],
  superstitious: [
    ['“Which foot did you put on this sand first?”', ['The left. And then I turned round once.', 'omen', 1, 'A long breath goes out of {him}.'], ['Both. I fell out of a ship.', 'joke'], ['The dry one.', 'plain']],
    ['“That mountain smoked when we came round the point.”', ['It does that for guests. I give it flowers.', 'omen'], ['Mountains smoke. So do cooks.', 'joke'], ['It has never done me any harm.', 'plain', 1.2]],
    ['“One gull sat on the bow the whole way. The same gull.”', ['Feed it before you sail. Never after.', 'omen', 1, '“Before,” {he} says. {He} is learning it by heart.'], ['It wanted your fish.', 'joke'], ['Then somebody is looking after you.', 'home', 1.5]],
    ['“We don’t say the word. You know. The one with the ears.”', ['I’ve never seen one here. And I wouldn’t say if I had.', 'omen'], ['Rabbit?', 'rude', 1, 'Three of them spit over their shoulders. One of them hits a friend.'], ['I know a horse who hears just as well.', 'plain']],
    ['“I dreamed of a woman on a beach. She threw no shadow.”', ['Look down. There. That one is mine.', 'plain', 1.8, '{He} looks. {He} looks twice.'], ['What did she say to you?', 'omen'], ['Boo.', 'joke', 1.3]],
    ['“Thirteen knots in that rope. I counted twice.”', ['Undo one. Give it to the sea.', 'omen'], ['Count again with your eyes shut.', 'joke'], ['I’ll swap you for one with twelve.', 'deal']],
  ],
  bored: [
    ['“If you tell me you’re a castaway, I’ll scream.”', ['I’m the lighthouse keeper. The lighthouse is late.', 'joke'], ['I’m a castaway.', 'plain'], ['Scream, then. The goats will answer.', 'bold', 1.2, '{He} does. They do.']],
    ['“Say something I haven’t heard on six beaches.”', ['There’s a crab here with a grudge. You’re on his road.', 'joke', 1, '{He} looks down before {he} can stop {himself}.'], ['You look well.', 'praise'], ['I think it’s going to rain.', 'plain']],
    ['“They dig, I stand. They sit, I stand.”', ['You’re very good at it. The pole is jealous.', 'joke'], ['I could push you over. For a change.', 'bold', 1.2], ['Is there nobody you miss?', 'home']],
    ['“I bet you a button you can’t make me laugh.”', ['I rode a horse into the sea to save my hat. I had it on.', 'joke', 1.1, 'A noise like a bucket falling down a well. That was a laugh.'], ['Show me the button first.', 'deal'], ['You look like somebody who laughs a lot.', 'praise']],
    ['“Ever been in a fight you didn’t start?”', ['Yes. With a hen.', 'joke'], ['Stay a while and find out.', 'bold'], ['I try not to be in any.', 'plain']],
    ['“Seven weeks. The same three songs.”', ['I know a fourth. It’s about an ox.', 'joke', 1, '“How many verses?” Nobody has asked {him} for {his} opinion in weeks.'], ['Sing them to my horses. They have no taste.', 'joke', .7], ['At least you can sing.', 'praise']],
  ],
};
/** what any of them might say. when: only if this is so */
export const ANY = [
  ['“You’re alone here. Aren’t you.”', ['There are more of us than you’d think. Most have hooves.', 'joke'], ['No. And neither are you, which is worse.', 'bold'], ['Some evenings.', 'home']],
  ['“We saw your smoke. We could have gone round.”', ['You didn’t. I’ll remember that.', 'plain'], ['I saw your sail. I could have hidden.', 'bold'], ['Supper is at seven. Bring a spoon.', 'joke']],
  ['“What were you, before this?”', ['Somebody who rode other people’s horses, and minded.', 'home'], ['Whatever paid.', 'deal'], ['Somebody who would have crossed the road.', 'bold']],
  ['“You’re not afraid of us.”', ['I’m saving it for the evening.', 'joke'], ['I had a bad feeling at sunrise. It went off by itself.', 'omen'], ['I am. I came anyway.', 'plain']],
];
/** things that hang on what has been: said instead of an ordinary line */
export const PAST = {
  missing: ['“The last ones didn’t all come home.”', ['No. I’m sorry about that.', 'plain', 1.6], ['They drew first.', 'bold'], ['The sea keeps some. I light a fire for them.', 'omen']],
  thief: ['“There was a chest here once. Now there’s a hole.”', ['There was. I’ll make it good.', 'deal', 1.2], ['Holes happen.', 'joke', 1.4], ['Yes. That was me.', 'plain', 1.6]],
  passage: ['“There’s room in the boat. If you wanted. It smells.”', ['And who feeds the hens?', 'home', 1, '“No,” {he} says. “I thought not.” {He} doesn’t ask again.'], ['I came here by falling out of a ship. I’m not good at them.', 'joke', 1, '“No,” {he} says. “I thought not.” {He} doesn’t ask again.'], ['Keep it for the next one you forget somewhere.', 'bold', 1, '“No,” {he} says. “I thought not.” {He} doesn’t ask again.']],
};
/** what comes back when a line has no answer of its own: well, so-so, badly */
export const BACK = {
  vain: [['“You have eyes. That’s rare, out here.”', '“Go on. No, really. Go on.”', '{He} stands a little straighter. I hadn’t thought there was room.'], ['“Hm.” {He} brushes some sand off {his} sleeve.', '“I’ve heard it put better.”'], ['“Careful.” The chin goes up. The smile stays down.', '{He} looks for somebody else to talk to, and there is only the sea.']],
  homesick: [['“Yes,” {he} says, after a while. “Yes. That’s it.”', '{He} laughs a bit, and wipes {his} eyes with {his} wrist.', '{He} sits down in {his} voice, somehow.'], ['“I suppose.”', '{He} nods, and looks out again.'], ['“You wouldn’t know,” {he} says, and that door is shut.', 'Something in {his} face goes back inside.']],
  greedy: [['“Now you’re talking.”', '{He} rubs {his} hands. They must be quite clean by now.', '“I like you. What do you cost?”'], ['“If you say so.” {He} has done the sum, and I’m not in it.', '“Maybe.”'], ['“Very nice. And what do I get?”', '{He} looks at my boots as if they were already {his}.']],
  superstitious: [['“There,” {he} says to the others. “She knows.”', '{He} lets go of the charm. First time since I came.', 'Two of them nod slowly. One of them has crossed {his} fingers for me.'], ['“May be. May be not.”', '{He} thinks about it, moving {his} lips.'], ['{He} takes one step back, and makes a sign with two fingers.', '“Don’t. Don’t say things like that near water.”']],
  bored: [['“Ha.” {He} looks surprised at {himself}.', '{He} snorts, and turns round to tell the others.', '“That,” {he} says, “I’ll tell them at home.”'], ['“Mm. Nearly.”', '“Go on. It can only get better.”'], ['“Heard it.” {He} kicks {his} stone.', 'I watch {his} eyes close slowly and open again.']],
};
/** the second or third time in the same tone */
export const AGAIN = ['“You said that already. In other words.”', '“Yes, yes.”', '“You’ve got one tune, haven’t you.”'];
export const RUDE = ['Nobody says anything. I can hear the rope creak on the boat.', '“Say that again.” {He} doesn’t want me to say it again.', 'The laughing at the back stops.'];
/** a present: what she says, what it is worth to whom */
export const GIFTS = [
  { k: ['cooked'], say: 'Here. It’s still warm.', to: { homesick: 1.6, bored: .8, greedy: .5, vain: .3, superstitious: .6 } },
  { k: ['rose', 'jasmine', 'lily', 'sunflower', 'flower', 'bluebell', 'daisy'], say: 'For your buttonhole.', to: { vain: 1.5, homesick: .9, superstitious: .6, bored: .3, greedy: -.6 } },
  { k: ['feathers'], say: 'A feather. It fell by itself, so it counts.', to: { superstitious: 1.5, vain: .8, homesick: .2, bored: .1, greedy: -.6 } },
  { k: ['apple', 'banana', 'coconut', 'pear'], say: 'You look as if you’d eaten biscuit for a month.', to: { homesick: .9, bored: 1, greedy: .4, vain: .2, superstitious: .4 } },
  { k: ['fish', 'crab'], say: 'Caught this morning. By me, before you ask.', to: { bored: .8, homesick: .6, greedy: .7, superstitious: .3, vain: -.5 } },
  { k: ['gold'], n: 2, say: 'Two coins. For the landing fee you didn’t ask for.', to: { greedy: 1.7, bored: .4, vain: .5, superstitious: .1, homesick: -.4 } },
];
export const THANKS = { good: ['{He} takes it with both hands.', '{He} looks at it for a while. “Nobody’s done that since spring.”', 'It’s gone before I’ve let go of it.'], bad: ['{He} takes it by one corner, and passes it on.', '“What am I supposed to do with that?”'] };
/** somebody with her who helps to break the ice */
export const WITH = {
  bird: ['(I let the parrot do the talking.)', { bored: 1.4, vain: .6, homesick: .7, greedy: .7, superstitious: -.9 }, 'It says a word I didn’t teach it. All of them knew it.', 'It looks at {him} with one eye. {He} doesn’t like that eye.'],
  dog: ['Hold out your hand. Let {pet} have a look at you.', { homesick: 1.5, bored: .8, superstitious: .4, greedy: .2, vain: -.2 }, 'A wet nose, a long sniff, and a tail. {He} has forgotten what {he} was going to say.', '{He} wipes {his} hand on {his} trousers. Twice.'],
  horse: ['That’s {pet}. Flat hand, and wait.', { homesick: 1.1, vain: .9, bored: .7, superstitious: .6, greedy: .4 }, '{pet} breathes on {his} fingers. Nobody on this beach says a word.', '{pet} looks at {him} and decides against it.'],
};
/** the end of it */
export const END = {
  good: ['“Sit with us. Nobody bites before supper.”', '“All right. You’re not the worst thing on this beach.”', '“She’s all right,” {he} tells the others. That seems to be that.'],
  ok: ['“Walk where you like. Mind the chest.”', '“You do your beach. We’ll do ours.”'],
  cold: ['“I’ve got work to do.” {He} hasn’t, but {he} does it facing the other way.', '“Well,” {he} says, to nobody, and that was that.'],
  warn: ['“Twenty paces. Now. And stay there.”', '“Off you go. While I’m still being nice about it.”'],
  fight: ['“That was one word too many.”', '“Right,” {he} says, quite softly.'],
  drawn: ['“And there’s the blade. I knew it.”', '“Pity,” {he} says. “It was going so well.”'],
  left: ['I leave {him} standing there with half a sentence.'],
};
/** friends: hello, and what is new. One of these a visit */
export const HELLO = ['“Still here, then. Good.”', '“You again.” {He} says it like somebody finding a coin.', '“We saved you a stone to sit on. Out of the smoke.”', '“Look at that. Our landlady.”', '“You’ve got sand in your hair. It suits the rest.”'];
export const NAMES = ['Pilchard', 'Two-Coats', 'Sixpence', 'Marrow', 'Button', 'Low Tide', 'Thimble', 'Halfmoon', 'Mister Bread', 'Nutmeg', 'Barnacle', 'Sunday'];
/** at their fire, one an evening */
export const TALES = [
  'They argue about whose turn it is to be cook. Nobody has cooked anything.', 'One of them carves a spoon. It’s going to be a small spoon.', 'They say there are ships at the bottom of every bay here. They say it cheerfully.', 'Somebody hums. Somebody else hums something else. It nearly fits.',
  'They bury things because it helps them sleep. I said I have horses for that.', 'One of them has eleven brothers. He left because of the noise.', 'They count the sparks. The loser has to row.', 'Nobody asks what I’m doing here. I don’t ask either. It’s very restful.', 'They tell me about a town with four bakeries. I make them say it twice.',
];
/** a vain or a superstitious nose, when she has had rosewater */
export const SCENT = { vain: 'Roses. {He} breathes in, and comes half a step nearer.', superstitious: '{He} sniffs, and frowns. “Smells like a funeral.”' };
