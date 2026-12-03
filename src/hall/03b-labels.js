/* Original or English labels. At the tables whose pieces and cards carry words in another script or language,
 * a switch beside the table redraws them in English: 歩 becomes PAWN, 帥 GENERAL, Il Bagatto The Magician. The
 * choice is kept for each table. A face drawn for either setting registers how to draw itself again (labelled),
 * so relabel() can swap every face on a table in place, as the Pack switch does for cards. */
const LABEL_TABLES = new Set(['shogi', 'xiangqi', 'janggi', 'madiao', 'tarocchi']);
let labelsNow = 'orig';
const labelsEn = () => labelsNow === 'en';
const labelsFor = g => (LABEL_TABLES.has(g.id) && store.labels && store.labels[g.id] === 'en' ? 'en' : 'orig');
const RELABEL = new WeakMap();
function labelled(t, again) { RELABEL.set(t, again); return t; }
function relabel(group) {
  group.traverse(o => {
    for (const m of [].concat(o.material || [])) {
      const again = m.map && RELABEL.get(m.map);
      if (again) { m.map = again(); m.needsUpdate = true; }
    }
  });
}
