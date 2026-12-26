// Eva lived here before. Until our castaway has read a page of hers, or found the saddle her name is burned into, nobody is called Eva: every text on the screen says "somebody".
const SAY = [[/Who was Eva\?/g, 'Who lived here?'], [/, says Eva/g, ''], [/Thank you, Eva/g, 'Thank you, whoever you were'], [/Eva had something/g, 'There is something']];
/** the same words without her name */
export const nameless = t => { for (const [a, b] of SAY) t = t.replace(a, b); return t.replace(/\bEva\b/g, (m, i) => /(^|[.!?:…]\s+|^[“"])$/.test(t.slice(0, i)) ? 'Somebody' : 'somebody'); };
/** met(): does she know the name yet? Looks at every text the moment it is put on the page, before it can be seen; stops as soon as she knows */
export function hush(met) {
  if (met()) return null; const fix = n => { if (n.nodeType === 3) { if (n.data.includes('Eva')) n.data = nameless(n.data); } else if (n.nodeType === 1 && n.textContent.includes('Eva')) n.childNodes.forEach(fix); };
  const O = new MutationObserver(l => { if (met()) return O.disconnect(); for (const m of l) { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(fix); } }); O.observe(document.body, { childList: true, characterData: true, subtree: true }); return O;
}
