/* Original or English labels. At the tables whose pieces and cards carry words in another script or language,
 * a switch beside the table redraws them: 歩 becomes PAWN, 帥 GENERAL, Il Bagatto The Magician, and Hanafuda's
 * captions read in Japanese or in English. The choice is kept for each table. Each table has its own default
 * (LABEL_DEFAULT): the original, except Hanafuda and Karuta, whose cards were made with captions in our letters.
 * Outside a game labelsNow is null, and every face is drawn in its table's default. A face drawn for either setting
 * registers how to draw itself again (labelled), so relabel() can swap every face on a table in place, as the Pack
 * switch does for cards. */
const LABEL_TABLES = new Set(['shogi', 'xiangqi', 'janggi', 'madiao', 'tarocchi', 'koikoi', 'karuta']);
const LABEL_DEFAULT = { koikoi: 'en', karuta: 'en' };
let labelsNow = null;
const labelsEn = (dflt = 'orig') => (labelsNow || dflt) === 'en';
const labelsFor = g => (LABEL_TABLES.has(g.id) ? (store.labels && store.labels[g.id]) || LABEL_DEFAULT[g.id] || 'orig' : null);
const RELABEL = new WeakMap();
/* Words on top of a disc. three.js maps a cylinder's top cap with the picture's left-to-right running along z, so a
 * character printed on a Xiangqi, Janggi or Jungle piece lay sideways to both players. capReads remaps the cap: the
 * picture's left-to-right along +x and its top toward -z, so at no rotation a piece reads upright from the near seat.
 * At a game, readerYaw turns every piece, both sides', toward whoever is looking: the near seat at one screen and against the
 * Scribe, and online each player's own seat (the far one sees the board from the other side). */
function capReads(geo) {
  const cap = geo.groups[1], pos = geo.attributes.position, uv = geo.attributes.uv, r = geo.parameters.radiusTop;
  for (let k = cap.start; k < cap.start + cap.count; k++) { const i = geo.index.getX(k); uv.setXY(i, 0.5 + pos.getX(i) / (2 * r), 0.5 - pos.getZ(i) / (2 * r)); }
  uv.needsUpdate = true; return geo;
}
const readerYaw = () => (play.online && play.online.seat === 1 ? Math.PI : 0);
function labelled(t, again) { RELABEL.set(t, again); return t; }
function relabel(group) {
  group.traverse(o => {
    for (const m of [].concat(o.material || [])) {
      const again = m.map && RELABEL.get(m.map);
      if (again) { m.map = again(); m.needsUpdate = true; }
    }
  });
}
