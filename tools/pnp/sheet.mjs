// Print and play: the pages every game's file is made of (a rules page, boards, cut sheets of pieces and cards),
// as HTML that Chromium prints to PDF. Sizes are in millimetres; each file is printed twice, on US Letter and A4.
export const PAPER = {
  letter: { name: 'US Letter', w: 215.9, h: 279.4, format: 'Letter' },
  a4: { name: 'A4', w: 210, h: 297, format: 'A4' },
};
export const MARGIN = 12, CARD_MARGIN = 6; // a card sheet's 3 by 3 poker cards need the room

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const CSS = paper => `
@page { size: ${paper.w}mm ${paper.h}mm; margin: ${MARGIN}mm; }
@page cards { margin: ${CARD_MARGIN}mm; }
:root { --ink: #2a1d14; --muted: #6b5a48; --red: #8a2a1c; --gold: #9a6e2a; --rule: #c9b48e; --wash: #f6efe2; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; color: var(--ink); background: #fff; }
body { font: 10.2pt/1.42 "Amethysta", Georgia, "DejaVu Serif", serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { break-after: page; position: relative; width: ${paper.w - 2 * MARGIN}mm; height: ${paper.h - 2 * MARGIN - 0.5}mm; overflow: hidden; display: flex; flex-direction: column; }
.page:last-child { break-after: auto; }
.page.cards { page: cards; width: ${paper.w - 2 * CARD_MARGIN}mm; height: ${paper.h - 2 * CARD_MARGIN - 0.5}mm; }
.kicker { font: 600 7.4pt/1.2 "Montserrat", "DejaVu Sans", sans-serif; letter-spacing: .14em; text-transform: uppercase; color: var(--gold); }
h1 { font: 400 27pt/1.05 "Almendra SC", Georgia, serif; margin: 1.5mm 0 1mm; color: var(--red); text-wrap: balance; }
h2 { font: 400 13pt/1.2 "Almendra SC", Georgia, serif; margin: 4mm 0 1.4mm; color: var(--red); }
h3 { font: 600 7.6pt/1.2 "Montserrat", "DejaVu Sans", sans-serif; letter-spacing: .1em; text-transform: uppercase; margin: 0 0 1.5mm; color: var(--muted); }
.meta { font: 600 8pt/1.3 "Montserrat", "DejaVu Sans", sans-serif; color: var(--muted); letter-spacing: .03em; }
.band { border-top: 0.6mm solid var(--red); border-bottom: 0.25mm solid var(--rule); padding: 2.5mm 0 3mm; margin-bottom: 3mm; }
p { margin: 0 0 2mm; }
.history { font-style: italic; color: #4a3828; }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; margin: 1mm 0 1mm; }
.box { background: var(--wash); border: 0.25mm solid var(--rule); border-radius: 1.5mm; padding: 2.6mm 3.2mm; }
.box ul { margin: 0; padding-left: 4mm; } .box li { margin: 0 0 0.8mm; }
ol.rules { margin: 0; padding-left: 5mm; } ol.rules li { margin: 0 0 1.6mm; padding-left: 1mm; }
ol.rules li::marker { font: 600 8.5pt "Montserrat", "DejaVu Sans", sans-serif; color: var(--red); }
.source { font-size: 8.4pt; color: var(--muted); margin-top: 2mm; }
.foot { margin-top: auto; display: flex; align-items: flex-end; justify-content: space-between; gap: 4mm; font: 7.2pt/1.35 "Montserrat", "DejaVu Sans", sans-serif; color: var(--muted); border-top: 0.25mm solid var(--rule); padding-top: 2mm; }
.scale { display: flex; flex-direction: column; align-items: flex-end; gap: 0.8mm; white-space: nowrap; }
.scale i { display: block; width: 50mm; height: 2.2mm; border: 0.3mm solid var(--ink); border-top: 0; }
.sheet-head { display: flex; justify-content: space-between; align-items: baseline; gap: 4mm; border-bottom: 0.25mm solid var(--rule); padding-bottom: 1.5mm; margin-bottom: 3mm; }
.sheet-head b { font: 400 13pt "Almendra SC", Georgia, serif; color: var(--red); }
.sheet-head span { font: 600 7.4pt "Montserrat", "DejaVu Sans", sans-serif; color: var(--muted); letter-spacing: .06em; text-transform: uppercase; }
.center { flex: 1; display: flex; align-items: center; justify-content: center; min-height: 0; }
.note { font: 7.6pt/1.35 "Montserrat", "DejaVu Sans", sans-serif; color: var(--muted); margin-top: 2mm; }
svg text { font-family: "Montserrat", "DejaVu Sans", sans-serif; }
.grid { display: grid; justify-content: center; align-content: start; }
.card { position: relative; overflow: hidden; }
.card img { display: block; width: 100%; height: 100%; }
.cut { outline: 0.2mm dashed #9a8a76; outline-offset: 0; }
`;

export function documentHtml(paper, pages, title) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
<link rel="stylesheet" href="fonts.css"><style>${CSS(paper)}</style></head><body>${pages.join('\n')}</body></html>`;
}

// The first page: what the game is, what you need, and how to play it.
export function rulesPage(paper, g) {
  const list = xs => `<ul>${xs.map(x => `<li>${x}</li>`).join('')}</ul>`;
  return `<section class="page">
  <div class="kicker">Librarium Archives · Print and play</div>
  <h1>${esc(g.title)}</h1>
  <div class="meta">${esc([g.date, g.eyebrow, `Wing ${g.wingName}`].filter(Boolean).join(' · '))}</div>
  <div class="band"></div>
  ${g.history.map(p => `<p class="history">${esc(p)}</p>`).join('')}
  <div class="cols">
    <div class="box"><h3>In this file</h3>${list(g.contents.map(esc))}</div>
    <div class="box"><h3>You also need</h3>${list(g.needs.map(esc))}</div>
  </div>
  <h2>${esc(g.players)}</h2>
  <ol class="rules">${g.rules.map(r => `<li>${r}</li>`).join('')}</ol>
  ${g.source ? `<p class="source">${esc(g.source)}</p>` : ''}
  <div class="foot"><div>Print at actual size (100%, no "fit to page"), on ${esc(paper.name)} paper. Thick paper or card makes the pieces last; glue the board to card if you like.<br>From the Librarium Archives, a museum of play built for Librarium Games · librarium.games</div>
  <div class="scale"><i></i>This bar is 50 mm long</div></div>
</section>`;
}

// A page with a heading and one drawing in the middle, scaled to fit (but never above its own size).
export function drawingPage(paper, title, sub, svg, note) {
  return `<section class="page"><div class="sheet-head"><b>${esc(title)}</b><span>${esc(sub)}</span></div>
  <div class="center">${svg}</div>${note ? `<div class="note">${esc(note)}</div>` : ''}</section>`;
}

// The room left on a page for a drawing under its heading.
export const roomFor = paper => ({ w: paper.w - 2 * MARGIN, h: paper.h - 2 * MARGIN - 16 });

// Card sheets: 3 by 3 cards, 84 mm tall and as wide as the pack's own art (56 mm for the usual two by three), so nine fit with a heading, with cut lines, from a list of image URLs.
export function cardPages(paper, title, faces, opts = {}) {
  const w = opts.w || 56, h = opts.h || 84, out = [];
  // As many as fit across and down, unless the game says.
  const cols = opts.cols || Math.floor((paper.w - 2 * CARD_MARGIN) / w), rows = opts.rows || Math.floor((paper.h - 2 * CARD_MARGIN - 10) / h), per = cols * rows;
  for (let i = 0; i < faces.length; i += per) {
    const chunk = faces.slice(i, i + per);
    out.push(`<section class="page cards"><div class="sheet-head"><b>${esc(title)}</b><span>${esc(opts.label || 'Cards')} · sheet ${i / per + 1} of ${Math.ceil(faces.length / per)}</span></div>
    <div class="grid" style="grid-template-columns: repeat(${cols}, ${w}mm); grid-auto-rows: ${h}mm;">${chunk.map(f => `<div class="card cut"><img src="${f}"></div>`).join('')}</div></section>`);
  }
  if (opts.back) {
    out.push(`<section class="page cards"><div class="sheet-head"><b>${esc(title)}</b><span>Card backs · print on the back of each card sheet, flipping on the long edge</span></div>
    <div class="grid" style="grid-template-columns: repeat(${cols}, ${w}mm); grid-auto-rows: ${h}mm;">${Array.from({ length: per }, () => `<div class="card cut">${opts.back(w, h)}</div>`).join('')}</div></section>`);
  }
  return out;
}

// The Archives' card back: a lattice in the hall's oxblood and gold, the same for every pack.
export function cardBack(w, h) {
  const p = [], n = 10, step = w / n;
  for (let k = -n * 2; k < n * 3; k++) { p.push(`<line x1="${k * step}" y1="0" x2="${k * step + h}" y2="${h}"/>`, `<line x1="${k * step + h}" y1="0" x2="${k * step}" y2="${h}"/>`); }
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm" xmlns="http://www.w3.org/2000/svg">
  <rect width="${w}" height="${h}" fill="#7a2418"/><rect x="3" y="3" width="${w - 6}" height="${h - 6}" fill="none" stroke="#d8b46a" stroke-width="0.6"/>
  <g stroke="#a8462e" stroke-width="0.35" clip-path="inset(0)"><clipPath id="cb"><rect x="5" y="5" width="${w - 10}" height="${h - 10}"/></clipPath><g clip-path="url(#cb)">${p.join('')}</g></g>
  <rect x="${w / 2 - 11}" y="${h / 2 - 7}" width="22" height="14" rx="2" fill="#7a2418" stroke="#d8b46a" stroke-width="0.5"/>
  <text x="${w / 2}" y="${h / 2 + 1.6}" text-anchor="middle" font-size="4.6" fill="#e8cf96" font-family="Almendra SC, Georgia, serif">Librarium</text></svg>`;
}

// Cut-out counters: circles in rows, each group with a heading, packed onto as many pages as they need.
export function tokenPages(paper, title, groups) {
  const room = roomFor(paper), gap = 3, out = [];
  let rows = [], used = 0;
  const flush = () => { if (rows.length) out.push(`<section class="page"><div class="sheet-head"><b>${esc(title)}</b><span>Pieces · cut along the dashed lines</span></div>${rows.join('')}</section>`); rows = []; used = 0; };
  for (const gr of groups) {
    // A group too long for what is left of the page carries on over the next, in pieces of whole lines.
    const w = gr.w || gr.d, h = gr.h || gr.d, per = Math.max(1, Math.floor((room.w + gap) / (w + gap)));
    let items = gr.items.slice(), first = true;
    while (items.length) {
      let fitLines = Math.floor((room.h - 10 - used + gap) / (h + gap));
      if (fitLines < 1) { flush(); fitLines = Math.floor((room.h - 10 + gap) / (h + gap)); }
      const take = items.splice(0, fitLines * per), lines = Math.ceil(take.length / per);
      const cells = take.map(it => `<svg width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${it}</svg>`).join('');
      rows.push(`<div style="margin-bottom:${gap}mm"><h3>${esc(gr.label)}${first ? '' : ' (continued)'}</h3><div style="display:flex;flex-wrap:wrap;gap:${gap}mm">${cells}</div></div>`);
      used += 8 + lines * (h + gap); first = false;
    }
  }
  flush();
  return out;
}
