// Print and play: the boards, drawn in SVG at their printed size in millimetres. Each returns { w, h, body }.
import { INK, RED, GOLD, WASH, RULE, text, f } from './draw.mjs';

// A chequered board of cols by rows squares, with files and ranks named round the edge.
export function checker({ cols, rows, sq, light = '#f3ead8', dark = '#b98d5a', files, ranks, mark = {} }) {
  const m = 7, w = cols * sq + 2 * m, h = rows * sq + 2 * m, o = [];
  o.push(`<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="2" fill="${WASH}" stroke="${INK}" stroke-width="0.5"/>`);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = m + c * sq, y = m + r * sq, k = `${c},${r}`;
    o.push(`<rect x="${f(x)}" y="${f(y)}" width="${sq}" height="${sq}" fill="${mark[k] || ((c + r) % 2 ? dark : light)}"/>`);
  }
  o.push(`<rect x="${m}" y="${m}" width="${cols * sq}" height="${rows * sq}" fill="none" stroke="${INK}" stroke-width="0.6"/>`);
  const fl = files || [...'abcdefghijklmnop'].slice(0, cols), rk = ranks || Array.from({ length: rows }, (_, i) => String(rows - i));
  fl.forEach((s, c) => { o.push(text(m + (c + 0.5) * sq, m / 2, s, 3.4, { fill: '#6b5a48' }), text(m + (c + 0.5) * sq, h - m / 2, s, 3.4, { fill: '#6b5a48' })); });
  rk.forEach((s, r) => { o.push(text(m / 2, m + (r + 0.5) * sq, s, 3.4, { fill: '#6b5a48' }), text(w - m / 2, m + (r + 0.5) * sq, s, 3.4, { fill: '#6b5a48' })); });
  return { w, h, body: o.join('') };
}

// The Royal Game of Ur: three rows of eight, with the two gaps of the bridge, its squares in the hall's own art.
export function ur(art, sq = 34) {
  const m = 6, w = 8 * sq + 2 * m, h = 3 * sq + 2 * m, o = [], ros = new Set(['0,0', '2,0', '1,3', '0,6', '2,6']);
  const mid = ['eyes', 'five', 'grid', null, 'eyes', 'five', 'zig', 'eyes'], outer = ['rosette', 'eyes', 'grid', 'five', null, null, 'rosette', 'grid'];
  o.push(`<rect x="${m - 2}" y="${m - 2}" width="${4 * sq + 4}" height="${3 * sq + 4}" rx="2" fill="#1a1410"/>`,
    `<rect x="${m + 4 * sq - 2}" y="${m + sq - 2}" width="${2 * sq + 4}" height="${sq + 4}" fill="#1a1410"/>`,
    `<rect x="${m + 6 * sq - 2}" y="${m - 2}" width="${2 * sq + 4}" height="${3 * sq + 4}" rx="2" fill="#1a1410"/>`);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
    if (r !== 1 && (c === 4 || c === 5)) continue;
    let k = ros.has(r + ',' + c) ? 'rosette' : (r === 1 ? mid[c] : outer[c]);
    if (r === 2 && k === 'eyes') k = 'zig';
    o.push(`<image href="${art['ur-' + k]}" x="${m + c * sq + 0.6}" y="${m + r * sq + 0.6}" width="${sq - 1.2}" height="${sq - 1.2}"/>`);
  }
  return { w, h, body: o.join('') };
}

// A board of squares: plain, chequered, or coloured square by square, with marks and a ghost of the starting
// position (pale signs, so the pieces cover them). Rows count down from the top; ghosts are [c, r, sign, colour].
export function grid({ cols, rows, sq, color, line = INK, marks, ghosts = [], labels = true, files, ranks, ghostSize = 0.62, family }) {
  const m = labels ? 7 : 4, w = cols * sq + 2 * m, h = rows * sq + 2 * m, o = [];
  o.push(`<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="2" fill="${WASH}" stroke="${INK}" stroke-width="0.5"/>`);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = m + c * sq, y = m + r * sq, fill = color ? color(c, r) : '#fbf7ee';
    o.push(`<rect x="${f(x)}" y="${f(y)}" width="${sq}" height="${sq}" fill="${fill}" stroke="${line}" stroke-width="0.25"/>`);
    if (marks) o.push(marks(c, r, x, y, sq) || '');
  }
  o.push(`<rect x="${m}" y="${m}" width="${cols * sq}" height="${rows * sq}" fill="none" stroke="${INK}" stroke-width="0.6"/>`);
  for (const [c, r, s, col] of ghosts) o.push(text(m + (c + 0.5) * sq, m + (r + 0.5) * sq, s, sq * ghostSize, { fill: col || INK, family: family || '"DejaVu Sans", sans-serif' }).replace('<text ', '<text opacity="0.16" '));
  if (labels) {
    const fl = files || [...'abcdefghijklmnopqrstuvwxyz'].slice(0, cols), rk = ranks || Array.from({ length: rows }, (_, i) => String(rows - i));
    fl.forEach((s, c) => { o.push(text(m + (c + 0.5) * sq, m / 2, s, 3.2, { fill: '#6b5a48' }), text(m + (c + 0.5) * sq, h - m / 2, s, 3.2, { fill: '#6b5a48' })); });
    rk.forEach((s, r) => { o.push(text(m / 2, m + (r + 0.5) * sq, s, 3.2, { fill: '#6b5a48' }), text(w - m / 2, m + (r + 0.5) * sq, s, 3.2, { fill: '#6b5a48' })); });
  }
  return { w, h, body: o.join(''), m };
}
export const chequer = (light = '#f3ead8', dark = '#b98d5a') => (c, r) => ((c + r) % 2 ? dark : light);
// A diagonal cross in a square, as on the ashtapada and the tafl boards' special squares.
export const cross = (x, y, s, col = RED, k = 0.22) => `<path d="M${f(x + s * k)} ${f(y + s * k)}L${f(x + s * (1 - k))} ${f(y + s * (1 - k))}M${f(x + s * (1 - k))} ${f(y + s * k)}L${f(x + s * k)} ${f(y + s * (1 - k))}" stroke="${col}" stroke-width="0.5"/>`;

// A board of points joined by lines (pieces stand on the points): xs and ys are the points' positions in mm,
// segs pairs of [x, y] points, dots the points to draw.
export function lines({ w, h, segs, dots = [], extra = '', r = 1.4, bg = WASH, frame = true }) {
  const o = [];
  if (frame) o.push(`<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="2" fill="${bg}" stroke="${INK}" stroke-width="0.5"/>`);
  o.push(`<g stroke="${INK}" stroke-width="0.55" stroke-linecap="round">${segs.map(([[a, b], [c, d]]) => `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}"/>`).join('')}</g>`);
  o.push(extra);
  o.push(`<g fill="${INK}">${dots.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}"/>`).join('')}</g>`);
  return { w, h, body: o.join('') };
}
// A lattice of cols by rows points, sp apart: every row and column joined, and diagonals where diag(c, r) says
// a point sends them (alquerque, bagh-chal and fanorona join every other point).
export function lattice({ cols, rows, sp, diag, m = 12, star = [], dotR = 1.4 }) {
  const w = (cols - 1) * sp + 2 * m, h = (rows - 1) * sp + 2 * m, P = (c, r) => [m + c * sp, m + r * sp], segs = [];
  for (let r = 0; r < rows; r++) segs.push([P(0, r), P(cols - 1, r)]);
  for (let c = 0; c < cols; c++) segs.push([P(c, 0), P(c, rows - 1)]);
  if (diag) for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
    if (diag(c, r)) segs.push([P(c, r), P(c + 1, r + 1)]);
    if (diag(c + 1, r)) segs.push([P(c + 1, r), P(c, r + 1)]);
  }
  const dots = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) dots.push(P(c, r));
  const extra = star.map(([c, r]) => `<circle cx="${P(c, r)[0]}" cy="${P(c, r)[1]}" r="${dotR * 1.6}" fill="${INK}"/>`).join('');
  return { ...lines({ w, h, segs, dots: dotR ? dots : [], extra, r: dotR }), P };
}
