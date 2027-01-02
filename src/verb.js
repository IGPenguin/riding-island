// The big button says one or two words. The full sentence stays what the game works with.
const SAY = [
  [/^Hold out (grass|a )/, 'Offer'], [/^Sit down/, 'Sit down'], [/^Take off the ban/, 'Unwrap'], [/^Tea for/, 'Give tea'],
  [/^Sleep/, 'Sleep'], [/^Rest/, 'Rest'], [/^Water for/, 'Water'], [/^Water .* horses/, 'Water'], [/^Set up/, 'Set up'], [/^Yes, take/, 'Yes'], [/^Take .* down$/, 'Take down'], [/^Take it down/, 'Take down'], [/^Take in hand/, 'Take'],
  [/^Sit down in the water/, 'Sit down'], [/^Hang up the herbs/, 'Hang herbs'], [/^Take the gift/, 'Take gift'], [/^Build it/, 'Build'], [/^Start the f/, 'Start here'], [/^Finish/, 'Finish'], [/^P(ut|lace) a gate/, 'Add gate'], [/^Put it in my/, 'Keep it'], [/^Put it here/, 'Put here'], [/^Put it out|^Put out/, 'Put out'], [/^Put /, 'Put down'], [/^Let it be/, 'Leave it'],
  [/^Look/, 'Look'], [/^(Hold out|Let it sniff)/, 'Offer hand'], [/^Throw in/, 'Add coconut'], [/^Send it on/, 'Send on'], [/^Send it out/, 'Send out'], [/^Click/, 'Click'], [/^Enough/, 'Enough'], [/^Get up/, 'Get up'], [/^Set it on/, 'Burn'],
  [/^(Read|Turn it|Knock|Talk|Write|Scrape|Offer|Ring|Mend)\b/, 0], [/^Say hello/, 'Say hello'], [/^Give (it|her|him)\b/, 'Give'], [/^Tie up/, 'Tie up'], [/^Dig under/, 'Dig'], [/^Dig in/, 'Dig'], [/^Dig up/, 'Dig up'], [/^Take what/, 'Take all'], [/^Take the meat/, 'Take meat'],
  [/^Unhitch/, 'Unhitch'], [/^Pick up the hat/, 'My hat'], [/^Pick up my gear/, 'My gear'], [/^Pick up body/, 'Carry'], [/^Throw body/, 'Throw'], [/^Drop body/, 'Drop'], [/^Pull arrow/, 'Pull out'], [/^Bind h(im|er)/, 'Bind'], [/^Strike from/, 'Strike'], [/^Choke h(im|er)/, 'Choke'], [/^Tie h(im|er)/, 'Tie up'], [/^Finish h(im|er)/, 'Finish'], [/^Stow on horse/, 'Stow'], [/^Take off horse/, 'Take off'], [/^Coat blade/, 'Coat fire'], [/^Pull the sword/, 'Pull out'], [/^Take the knight’s sword/, 'Take sword'], [/^Take the knight’s armour/, 'Take armour'], [/^Open the corsair/, 'Open chest'], [/^Break rock/, 'Break'], [/^Loot pirate/, 'Loot'], [/^Dig up treasure/, 'Dig up'], [/^Send \S+ home/, 'Send home'], [/^Hitch/, 'Hitch'], [/^Take the salt/, 'Take salt'], [/^Cut up/, 'Cut up'], [/^Cut off/, 'Cut leaves'], [/^Chop off/, 'Chop off'], [/^Chop .* open/, 'Chop open'], [/^Pull the axe/, 'Take axe'], [/^Pick a? ?prickly|^Pick the prickly/, 'Pick pear'], [/^Cut the prickly/, 'Cut pears'], [/^Light the signal/, 'Light fire'], [/^Let (\S+) out/, 'Let out'], [/^Call (\S+) in/, 'Call in'],
  [/^Pick up/, 'Pick up']
];
const seen = new Map();
/** at most two words of what can be done here */
export function terse(label) {
  let r = seen.get(label); if (r) return r; const w = label.split(' '), q = SAY.find(e => e[0].test(label));
  if (w.length < 3 && !/^(the|a|an|my)$/.test(w[1])) r = label; else if (q && q[1]) r = q[1]; else if (q) r = w[0];
  else { const k = w.filter(x => !/^(the|a|an|my|some|this|that|it|its)$/i.test(x)), end = k.findIndex((x, i) => i && /^(in|on|at|to|for|from|with|and|until|of|out|onto|over)$/.test(x)), l = end > 0 ? k.slice(0, end) : k; r = l.length > 2 ? l[0] + ' ' + l[l.length - 1] : l.join(' '); }
  if (seen.size > 300) seen.clear(); seen.set(label, r); return r;
}
