// What she wears, drawn on her. So far only the things that were there before: hat and wreath, scarf and pearls, poncho.
export const LOOKS = new Set(['bikini', 'blouse', 'breeches', 'boots', 'belt', 'hat', 'crown', 'scarf', 'pearls', 'coat', 'pony']);
/** w: a name or nothing for every place on her (START in wardrobe.js). Called when something changes, not in every picture */
export function dress(R, w, s) {
  if (w.over === 'coat') R.wearPoncho(); if (R.poncho) R.poncho.visible = w.over === 'coat'; if (w.head === 'crown') R.wearCrown(s.c.bloom); if (R.crown) R.crown.visible = w.head === 'crown'; if (s.reef?.neck) s.reef.neck.visible = w.neck === 'pearls'; if (R.scarf) R.scarf.visible = w.neck === 'scarf';
}
