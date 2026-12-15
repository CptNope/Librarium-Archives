/* Print and play. The link on each playable placard to its PDF, and (for tools/build-pnp.mjs, which makes the
 * PDFs) the hall's own card, tile and square art, drawn at print size.
 * In ?debug only, as window.__archives.art(kind, args, scale, type), which returns { url, w, h }: a data URL (JPEG unless type says) and its size in pixels. Each kind draws
 * afresh (its cache emptied first), TEX_SCALE times larger than in the hall. */
const PRINT_ART = {
  card: (c, style) => { crFaceCache.clear(); return crFace(c, style); },
  tile: t => { for (const k of Object.keys(mjTileCache)) delete mjTileCache[k]; return mjTile(t); },
  ur: k => { buildUrTextures(); return urTiles[k]; },
  xiangqi: (pl, t) => { delete xqTexCache[pl * 8 + t]; return xqFace(pl, t); },
  janggi: (pl, t) => { delete jgTex[pl * 8 + t]; return jgFace(pl, t); },
  jungle: (pl, k) => { delete juTexCache[pl * 10 + k]; return juFace(pl, k); },
  shogi: (ch, red) => { delete shogiKanji[ch + (red ? 'r' : '')]; return shogiFace(ch, red); },
  rithmo: (pl, v) => { delete rmTexCache[pl + ':' + v]; return rmFace(pl, v); },
  domino: t => { delete DM_FACE[t]; return dmFace(t).map; }, // dmFace gives the material
  madiao: c => { mdFaceCache.delete(c); return mdFace(c); },
  tiengow: t => { delete TG_FACES[t]; return tgFaceMat(t).map; }, // tgFaceMat gives the material
  tarot: c => { tcFaceCache.delete(c); return tcFace(c); },
  hanafuda: c => { hfFaceCache.delete(c); return hfFace(c); },
  touring: c => { trFaceCache.delete(c); return trFace(c); },
  ganjifa: c => { const r = c % 12; return gjFace((c / 12) | 0, r === 11 ? 12 : r === 10 ? 11 : r + 1); }, // drawn afresh each time
};
function printArt(kind, args, scale, type) {
  TEX_SCALE = scale || 4;
  try { const c = PRINT_ART[kind](...(args || [])).image; return { url: c.toDataURL(type || 'image/jpeg', 0.9), w: c.width, h: c.height }; }
  finally { TEX_SCALE = 1; }
}
// Where the print-and-play PDFs live: beside the site on GitHub Pages, and linked there from anywhere else (the
// WordPress plugin, the single-file page). Letter for the countries that use it, A4 for the rest.
const PRINT_BASE = /\.github\.io$/.test(location.hostname) ? new URL('print/', location.href).href : 'https://cptnope.github.io/Librarium-Archives/print/';
const printPaper = () => (/-(US|CA|MX|PH|CL|CO|VE|GT|CR|SV|PR)$/i.test(navigator.language || '') ? 'letter' : 'a4');
function printLinks(s) {
  const wrap = document.createElement('span'); wrap.className = 'printLinks';
  const paper = printPaper(), other = paper === 'letter' ? 'a4' : 'letter';
  const a = document.createElement('a'); a.className = 'btn'; a.href = `${PRINT_BASE}${s.id}-${paper}.pdf`; a.target = '_blank'; a.rel = 'noopener';
  a.textContent = 'Print and play'; a.title = `A PDF to print at home: the rules, the board, and the pieces or cards to cut out (${paper === 'letter' ? 'US Letter' : 'A4'})`;
  const b = document.createElement('a'); b.className = 'printAlt'; b.href = `${PRINT_BASE}${s.id}-${other}.pdf`; b.target = '_blank'; b.rel = 'noopener';
  b.textContent = other === 'letter' ? 'Letter' : 'A4'; b.title = `The same on ${other === 'letter' ? 'US Letter' : 'A4'} paper`;
  wrap.append(a, b);
  return wrap;
}
