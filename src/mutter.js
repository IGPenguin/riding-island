// How much of what goes through her head is said. Dangers, answers, hints and everything new always are; small talk only now and then,
// and never the same words twice in a while. She decides herself on the Me page: rarely, now and then, or all of it.
export const TALK = [['Rarely', 'Only what matters'], ['Now and then', 'What matters, and a thought or two'], ['Often', 'Everything, as it comes']];
/** words that only accompany what can be seen anyway */
const SMALL = [
  /^(Good shot|Good throw|Two for one|Two at once|Got it\.|Got her!|Got you|Delicious|Sweet and fresh|Close\.|From here, anybody|Over the fence|There\. Eat up|Grow\. Please|Good night, island|Good morning)/,
  /^(Come along|Come on,|Wait there|Wait here|In we go|Bring them in|The big ones,|Fetch,|Seek,|Home, |Look after them|Now we’re both clean|Off it goes|Sorry! Sorry|Swallowed whole|Out\. And a bit)/,
  /^(Too quick for me|Too fast for me|Sideways is quicker|Gone\. It was watching|Still twitching|That is a lot of meat|Hard, |A small supper|Supper, and|Meat, feathers|And there goes|It looked at me first|Only a scratch|Clonk)/,
  /^(They drink until|Heavier than it looks|Enough\. I slosh|Cold and sweet|Stowed across|Raw garlic|An apple\. Nothing|It grumbles|Ow! Thank you)/,
  /^(An audience|Half a bucket|It stings, says|Four clean hooves|I’m only sitting|Still here\. It|Still warm|A long breath|He has decided|Then this is home)/,
  /(heard that|licks the salt|drinks as if|watched it go|gave it back|wants it thrown|is inspecting the result|loved that|you look wonderful|isn’t impressed|is counting them|has more feet|wants to know what|skips!|metres!|heads over .* doors|will remember that|did that!|is done\. Tongue)/,
];
/** seconds: how long since anything was said before small talk comes, the same words again, and how likely it is then */
const GAP = [0, 40], AGAIN = [420, 180], LUCK = .6;
const small = m => SMALL.some(r => r.test(m));
export class Mutter {
  constructor() { this.last = -1e9; this.said = new Map(); }
  /** true: this one she keeps to herself. ms: how long it was meant to stand; short lines are answers to something she has just done */
  keep(m, ms, level = 1, asked = false) {
    const now = performance.now() / 1000, was = this.said.get(m) ?? -1e9; if (level < 2) { if (small(m) && (level < 1 || now - this.last < GAP[1] || now - was < AGAIN[1] * 3 || Math.random() > LUCK)) return true; if (!asked && ms > 2800 && now - was < AGAIN[level]) return true; }
    this.last = now; this.said.set(m, now); if (this.said.size > 200) this.said.delete(this.said.keys().next().value); return false;
  }
}
