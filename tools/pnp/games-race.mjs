// Print and play: the race and track games, from Senet to the Landlord's Game.
import * as B from './boards.mjs';
import { disc, repeat, text, f, INK, RED, GOLD, WASH } from './draw.mjs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const R = createRequire(import.meta.url)(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'js', 'rules.js'));
const frame = (w, h, fill = WASH) => `<rect x="1" y="1" width="${f(w - 2)}" height="${f(h - 2)}" rx="2" fill="${fill}" stroke="${INK}" stroke-width="0.5"/>`;
const sq = (x, y, s, fill, sw = 0.35) => `<rect x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
const rect = (x, y, w, h, fill, sw = 0.35) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
const pawns = (n, sides, d = 18) => sides.map(([s, label]) => ({ label: `${label}: ${n}`, d, items: repeat(n, disc(d, s, '')) }));
// Text wrapped into lines of at most n characters, centred on (x, y).
const wrap = (x, y, s, size, n, opts) => {
  const words = s.split(' '), lines = [];
  for (const w of words) { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= n) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); }
  return lines.map((l, i) => text(x, y + (i - (lines.length - 1) / 2) * size * 1.15, l, size, opts)).join('');
};
const STICKS = 'Four flat sticks (lolly sticks or strips of card), marked on one side; or four coins, heads for the marked side';

// Senet: three rows of ten, read in a snake (1 to 10 left to right, 11 to 20 back, 21 to 30 on), with its marked houses.
// Bell and Hammer's five picture cards, each with a simple emblem.
function bellHammerCards() {
  const cw = 52, ch = 74, gap = 8, W = 5 * cw + 6 * gap, H = ch + 2 * gap, o = [];
  const bell = (x, y, k = 1) => `<path d="M${f(x - 10 * k)} ${f(y + 8 * k)}Q${f(x - 9 * k)} ${f(y - 10 * k)} ${f(x)} ${f(y - 11 * k)}Q${f(x + 9 * k)} ${f(y - 10 * k)} ${f(x + 10 * k)} ${f(y + 8 * k)}Z" fill="#d8a628" stroke="${INK}" stroke-width="0.5"/><circle cx="${f(x)}" cy="${f(y + 10 * k)}" r="${f(2 * k)}" fill="${INK}"/>`;
  const hammer = (x, y, k = 1) => `<g transform="translate(${f(x)} ${f(y)}) rotate(-30)"><rect x="${f(-1.5 * k)}" y="${f(-3 * k)}" width="${f(3 * k)}" height="${f(20 * k)}" fill="#8a5a2a" stroke="${INK}" stroke-width="0.4"/><rect x="${f(-8 * k)}" y="${f(-9 * k)}" width="${f(16 * k)}" height="${f(7 * k)}" fill="#5a3a1a" stroke="${INK}" stroke-width="0.4"/></g>`;
  const horse = (x, y) => `<path d="M${f(x - 14)} ${f(y)}Q${f(x - 13)} ${f(y - 6)} ${f(x - 6)} ${f(y - 6)}L${f(x + 7)} ${f(y - 6)}L${f(x + 11)} ${f(y - 13)}Q${f(x + 15)} ${f(y - 16)} ${f(x + 17)} ${f(y - 12)}L${f(x + 18)} ${f(y - 8)}L${f(x + 13)} ${f(y - 2)}L${f(x + 10)} ${f(y + 2)}L${f(x + 11)} ${f(y + 12)}L${f(x + 8)} ${f(y + 12)}L${f(x + 7)} ${f(y + 3)}L${f(x - 7)} ${f(y + 3)}L${f(x - 8)} ${f(y + 12)}L${f(x - 11)} ${f(y + 12)}L${f(x - 12)} ${f(y + 2)}Z" fill="#fff" stroke="${INK}" stroke-width="0.5"/>`;
  const inn = (x, y) => `<rect x="${f(x - 12)}" y="${f(y - 2)}" width="24" height="15" fill="#c89a6a" stroke="${INK}" stroke-width="0.5"/><path d="M${f(x - 15)} ${f(y - 2)}L${f(x)} ${f(y - 14)}L${f(x + 15)} ${f(y - 2)}Z" fill="#8a2a1a" stroke="${INK}" stroke-width="0.5"/><rect x="${f(x - 3)}" y="${f(y + 5)}" width="6" height="8" fill="#4a2a10"/>`;
  [['The Bell', c => bell(c.x, c.y)], ['The Hammer', c => hammer(c.x, c.y)], ['Bell and Hammer', c => bell(c.x - 7, c.y, 0.7) + hammer(c.x + 9, c.y - 2, 0.7)], ['The Schimmel', c => horse(c.x, c.y)], ['The Inn', c => inn(c.x, c.y)]].forEach(([name, draw], k) => {
    const x = gap + k * (cw + gap), y = gap;
    o.push(`<rect x="${f(x)}" y="${f(y)}" width="${cw}" height="${ch}" rx="2" fill="#efe4c8" stroke="${INK}" stroke-width="0.6"/>`, draw({ x: x + cw / 2, y: y + ch / 2 - 4 }), text(x + cw / 2, y + ch - 8, name, 4.2, { fill: INK, family: '"Almendra SC", Georgia, serif' }));
  });
  return { w: W, h: H, body: o.join('') };
}

// Mehen: the coiled serpent, 31 spaces from the tail at the rim to the head at the centre, each space numbered.
function mehenBoard() {
  const W = 176, H = 176, cx = W / 2, cy = H / 2, R0 = 22, R1 = 76, P = 15, w = 12, o = [frame(W, H, '#efe2c2')];
  const b = P / (2 * Math.PI), th1 = (R1 - R0) / b, pts = [];
  let len = 0, prev = null;
  for (let th = 0; th <= th1 + 1e-9; th += 0.01) { const r = R0 + b * th, q = [cx + Math.cos(th + 2.2 - th1) * r, cy + Math.sin(th + 2.2 - th1) * r]; if (prev) len += Math.hypot(q[0] - prev[0], q[1] - prev[1]); pts.push({ q, len }); prev = q; }
  const s = len / 31, between = (d0, d1) => pts.filter(p => p.len >= d0 && p.len <= d1).map(p => p.q);
  o.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R1 + 9)}" fill="#e6d4a8" stroke="${INK}" stroke-width="0.5"/>`);
  for (let k = 1; k <= 31; k++) {
    const d1 = len - (k - 1) * s, d0 = len - k * s, line = between(d0 + 0.4, d1 - 0.4);
    o.push(`<polyline points="${line.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="none" stroke="${k % 2 ? '#b59f74' : '#8f7a54'}" stroke-width="${w}" stroke-linecap="butt"/>`);
    const mid = between(d0, d1)[Math.floor(line.length / 2)] || line[0];
    o.push(text(mid[0], mid[1] + 1.3, String(k), 3.6, { fill: INK, weight: 700 }));
  }
  o.push(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="14" ry="10" fill="#8f7a54" stroke="${INK}" stroke-width="0.5"/>`, text(cx, cy + 1.4, 'head', 4, { fill: '#fff', weight: 700 }));
  const t = pts[pts.length - 1].q; o.push(text(t[0] - 6, t[1] + 12, 'tail: come on here', 3.4));
  return { w: W, h: H, body: o.join('') };
}

// Liubo: the TLV board, with the hall's sixteen stations numbered round the ring from the light player's T.
function liuboBoard() {
  const W = 150, c = W / 2, k = W / 512, o = [frame(W, W, '#2a1a14')], red = '#c8553a';
  const P = (x, y) => [c + x * k, c + y * k], st = `fill="none" stroke="${red}" stroke-width="1.6"`;
  o.push(`<rect x="${f(c - 106 * k)}" y="${f(c - 106 * k)}" width="${f(212 * k)}" height="${f(212 * k)}" fill="#24323a" ${st}/>`, `<rect x="${f(c - 216 * k)}" y="${f(c - 216 * k)}" width="${f(432 * k)}" height="${f(432 * k)}" ${st}/>`);
  for (let r = 0; r < 4; r++) {
    const rot = ([x, y]) => { let [a, b] = [x, y]; for (let i = 0; i < r; i++) [a, b] = [-b, a]; return P(a, b); };
    const line = pts => `<polyline points="${pts.map(p => rot(p).map(f).join(',')).join(' ')}" ${st}/>`;
    o.push(line([[0, 106], [0, 140]]), line([[-24, 140], [24, 140]]), line([[26, 216], [26, 182], [-8, 182]]), line([[-156, 186], [-186, 186], [-186, 156]]));
    const [cx, cy] = rot([-128, 128]); o.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(11 * k)}" ${st}/>`);
  }
  const ring = [];
  for (let r = 0; r < 4; r++) for (const p of [[0, 124], [0, 196], [-174, 174], [-128, 128]]) { let [a, b] = p; for (let i = 0; i < r; i++) [a, b] = [-b, a]; ring.push(P(a, b)); }
  ring.forEach(([x, y], i) => o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="5.2" fill="#f4ead2" stroke="${INK}" stroke-width="0.4"/>`, text(x, y + 1.6, String(i + 1), 4.2, { fill: INK, weight: 700 })));
  o.push(text(c, c - 2, 'the water', 4.4, { fill: '#cfe0e6' }), text(c, c + 4, 'two fish', 3.6, { fill: '#cfe0e6' }));
  return { w: W, h: W, body: o.join('') };
}

function senetBoard() {
  const s = 18.5, m = 6, w = 10 * s + 2 * m, h = 3 * s + 2 * m, o = [frame(w, h, '#efe2c2')];
  const at = n => { const r = Math.floor((n - 1) / 10), k = (n - 1) % 10; return [m + (r === 1 ? 9 - k : k) * s, m + r * s]; };
  const mark = { 15: ['☥', 'rebirth'], 26: ['nfr', 'happiness'], 27: ['≈', 'water'], 28: ['III', ''], 29: ['II', ''], 30: ['I', ''] };
  for (let n = 1; n <= 30; n++) {
    const [x, y] = at(n), mk = mark[n];
    o.push(sq(x, y, s, n === 27 ? '#c9dce6' : mk ? '#ead8ac' : '#f6ecd4'));
    o.push(text(x + 2, y + 3, String(n), 2.6, { anchor: 'start', fill: '#6b5a48' }));
    if (mk) { o.push(text(x + s / 2, y + s * 0.5, mk[0], mk[0].length > 2 ? 5 : 7.5, { fill: RED, family: '"DejaVu Sans", sans-serif' })); if (mk[1]) o.push(text(x + s / 2, y + s * 0.83, mk[1], 2.4, { fill: '#6b5a48' })); }
  }
  return { w, h, body: o.join('') };
}

// Hounds and Jackals: the palm-topped board of the Carter set, a track of 29 holes for each side.
function houndsBoard() {
  const W = 120, H = 140, m = 12, w = W + 2 * m, h = H + W / 2 + 2 * m, o = [];
  const X = x => m + W / 2 + x, Y = y => h - m - y;
  o.push(`<path d="M${X(-W / 2)} ${Y(0)}H${X(W / 2)}V${Y(H)}A${W / 2} ${W / 2} 0 0 0 ${X(-W / 2)} ${Y(H)}Z" fill="#efe2c2" stroke="${INK}" stroke-width="0.6"/>`);
  // The palm tree up the middle, as on the ivory board.
  o.push(`<path d="M${X(0)} ${Y(4)}V${Y(H + 8)}" stroke="#7a5a30" stroke-width="2.2"/>`);
  for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.42, l = 24; o.push(`<path d="M${X(0)} ${Y(H + 8)}q${f(Math.cos(a) * l * 0.6)} ${f(Math.sin(a) * l * 0.7 - 6)} ${f(Math.cos(a) * l)} ${f(Math.sin(a) * l + 4)}" fill="none" stroke="#2f6b2a" stroke-width="1.6"/>`); }
  const holes = { '-1': [], 1: [] };
  for (const s of [-1, 1]) {
    for (let i = 0; i < 18; i++) holes[s].push([s * (W / 2 - 9), 8 + i * (H - 8) / 17]);
    for (let i = 1; i <= 11; i++) { const a = Math.PI / 2 - s * (Math.PI / 2) * (1 - i / 12); holes[s].push([Math.cos(a) * (W / 2 - 9), H + Math.sin(a) * (W / 2 - 9)]); }
    for (const [a, b] of [[5, 19], [7, 9]]) { const [p, q] = [holes[s][a], holes[s][b]], bow = -s * (a === 5 ? 18 : 8); o.push(`<path d="M${X(p[0])} ${Y(p[1])}Q${X((p[0] + q[0]) / 2 + bow)} ${Y((p[1] + q[1]) / 2)} ${X(q[0])} ${Y(q[1])}" fill="none" stroke="${GOLD}" stroke-width="0.8"/>`); }
    holes[s].forEach(([x, y], i) => {
      o.push(`<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="${i === 28 ? 3.6 : 2.4}" fill="#2a1d14"/>`);
      if ([0, 5, 9, 14, 19, 24, 28].includes(i)) o.push(text(X(x) - s * 6, Y(y), String(i + 1), 2.6, { fill: '#6b5a48' }));
      if (i === 14 || i === 24) o.push(text(X(x) + s * 7, Y(y), 'good', 2.6, { fill: GOLD, weight: 600 }));
    });
  }
  o.push(text(X(-W / 2 + 9), Y(-5), 'hounds start here', 2.6, { fill: '#6b5a48' }), text(X(W / 2 - 9), Y(-5), 'jackals start here', 2.6, { fill: '#6b5a48' }));
  return { w, h: h + 6, body: `<g transform="translate(0 6)">${o.join('')}</g>` };
}

// Duodecim scripta: three rows of twelve, each row split in two halves of six.
function xiiBoard() {
  const s = 14, gap = 8, m = 8, w = 12 * s + gap + 2 * m, h = 3 * s + 4 * 6 + 2 * m, o = [frame(w, h, '#efe4cc')];
  const x = c => m + c * s + (c >= 6 ? gap : 0);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 12; c++) o.push(sq(x(c), m + 6 + r * (s + 6), s, r === 1 ? '#f4ead2' : '#fbf6ea'));
  o.push(text(w / 2, m + 2, 'far row: run from right to left', 3, { fill: '#6b5a48' }), text(w / 2, m + 6 + 3 * (s + 6) - 2, 'near row: run from left to right to the finish', 3, { fill: '#6b5a48' }));
  o.push(text(x(3), m + 6 + (s + 6) + s + 3, 'your half: enter on the space of the die', 2.6, { fill: RED }), text(x(9), m + 6 + (s + 6) + s + 3, 'the other player\'s half', 2.6, { fill: '#6b5a48' }));
  return { w, h, body: o.join('') };
}

// A board of 24 points in four quarters, with the bar between, for Tables and Nard; start[pl][point] checkers.
function pointsBoard(start, labels) {
  const pw = 13, ph = 62, bar = 12, m = 8, w = 12 * pw + bar + 2 * m, h = 2 * ph + 26 + 2 * m, o = [frame(w, h, '#e8d3ac')];
  o.push(rect(m + 6 * pw, m, bar, h - 2 * m, '#c9a978'));
  const px = k => m + k * pw + (k >= 6 ? bar : 0);
  // Point n (1 to 24) for the near player: 1 to 12 along the near edge, right to left; 13 to 24 along the far edge, left to right.
  const where = n => (n <= 12 ? { x: px(12 - n), top: false } : { x: px(n - 13), top: true });
  for (let n = 1; n <= 24; n++) {
    const { x, top } = where(n), y0 = top ? m : h - m, y1 = top ? m + ph : h - m - ph, col = n % 2 ? '#8a2a1c' : '#f4ead2';
    o.push(`<path d="M${f(x)} ${f(y0)}L${f(x + pw / 2)} ${f(y1)}L${f(x + pw)} ${f(y0)}Z" fill="${col}" stroke="${INK}" stroke-width="0.3"/>`);
    o.push(text(x + pw / 2, top ? y0 - 3.5 + 0.5 : y0 + 3.5 - 0.5, '', 2));
    o.push(text(x + pw / 2, top ? m + ph + 4 : h - m - ph - 4, String(n), 2.6, { fill: '#6b5a48' }));
  }
  // The start, in pale counters: near player's checkers dark, the other's light, numbered from each side's own end.
  for (const pl of [0, 1]) start[pl].forEach((k, p) => {
    if (!k || p === 0 || p === 25) return;
    const n = pl ? 25 - p : p, { x, top } = where(n);
    for (let j = 0; j < Math.min(k, 5); j++) { const cy = top ? m + 5 + j * 9.6 : h - m - 5 - j * 9.6; o.push(`<circle cx="${f(x + pw / 2)}" cy="${f(cy)}" r="4.6" fill="${pl ? '#f4ecdc' : '#2e2219'}" stroke="${INK}" stroke-width="0.3" opacity="0.35"/>`); }
    if (k > 5) o.push(text(x + pw / 2, top ? m + 5 + 4 * 9.6 : h - m - 5 - 4 * 9.6, String(k), 4, { fill: pl ? INK : '#f4ecdc', weight: 600 }));
  });
  if (labels) o.push(labels(w, h, m));
  return { w, h, body: o.join('') };
}

// Pachisi: the cross of four arms of three by eight, castles marked, the Charkoni in the middle.
function pachisiBoard() {
  const s = 10.5, ctr = 3 * s, L = ctr + 16 * s, c = L / 2 + 6, o = [];
  o.push(`<rect x="1" y="1" width="${f(L + 10)}" height="${f(L + 10)}" rx="2" fill="${WASH}" stroke="${INK}" stroke-width="0.5"/>`);
  const cols = ['#e8b23a', '#2a6a4a', '#1e3a7a', '#e8e0c8'];
  for (let arm = 0; arm < 4; arm++) {
    o.push(`<g transform="rotate(${arm * 90} ${f(c)} ${f(c)})">`);
    for (let k = 0; k < 8; k++) for (let j = -1; j <= 1; j++) {
      const x = c + j * s - s / 2, y = c + ctr / 2 + k * s, castle = (k === 4 && j !== 0) || (k === 7 && j === 0);
      o.push(sq(x, y, s, j === 0 ? '#e9cfa0' : '#f3dfb8', 0.3));
      if (castle) o.push(B.cross(x, y, s, RED, 0.18));
    }
    o.push(rect(c - 1.5 * s, c + ctr / 2 + 8 * s + 0.6, 3 * s, 2.2, cols[arm], 0.2), '</g>');
  }
  o.push(rect(c - ctr / 2, c - ctr / 2, ctr, ctr, '#d8b878', 0.4), text(c, c, 'Charkoni', 3.2, { fill: INK }));
  return { w: L + 12, h: L + 12, body: o.join('') };
}

// Ludo: fifteen by fifteen squares, four yards, coloured home columns, from the engine's own track.
function ludoBoard() {
  const s = 12.6, m = 4, w = 15 * s + 2 * m, o = [frame(w, w)];
  const col = { 0: '#c63a2e', 1: '#2f7a3a', 2: '#e2b23a', 3: '#2a5aa8' };
  const yard = (cx, cy, k) => { o.push(rect(m + cx * s, m + cy * s, 6 * s, 6 * s, col[k], 0.5), rect(m + (cx + 1) * s, m + (cy + 1) * s, 4 * s, 4 * s, '#fbf7ee', 0.4)); for (const [a, b] of [[1.5, 1.5], [3.5, 1.5], [1.5, 3.5], [3.5, 3.5]]) o.push(`<circle cx="${f(m + (cx + a + 0.5) * s)}" cy="${f(m + (cy + b + 0.5) * s)}" r="${f(s * 0.42)}" fill="none" stroke="${col[k]}" stroke-width="0.8"/>`); };
  // Red at the bottom left (the first player), then clockwise: green, yellow, blue.
  yard(0, 9, 0); yard(0, 0, 1); yard(9, 0, 2); yard(9, 9, 3);
  for (const [c, r] of R.ludo.TRACK) o.push(sq(m + c * s, m + r * s, s, '#fbf7ee'));
  // Home columns and starting squares, by quarter: red comes in from the left of the bottom arm.
  const home = [[[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]], [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]], [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]], [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]]];
  const starts = [[6, 13], [1, 6], [8, 1], [13, 8]];
  home.forEach((cs, k) => cs.forEach(([c, r]) => o.push(sq(m + c * s, m + r * s, s, col[k]))));
  starts.forEach(([c, r], k) => { o.push(sq(m + c * s, m + r * s, s, col[k])); o.push(text(m + (c + 0.5) * s, m + (r + 0.5) * s, '★', 6, { fill: '#fff', family: '"DejaVu Sans", sans-serif' })); });
  o.push(`<path d="M${m + 6 * s} ${m + 6 * s}L${m + 7.5 * s} ${m + 7.5 * s}L${m + 6 * s} ${m + 9 * s}Z" fill="${col[1]}"/><path d="M${m + 6 * s} ${m + 6 * s}L${m + 7.5 * s} ${m + 7.5 * s}L${m + 9 * s} ${m + 6 * s}Z" fill="${col[2]}"/><path d="M${m + 9 * s} ${m + 6 * s}L${m + 7.5 * s} ${m + 7.5 * s}L${m + 9 * s} ${m + 9 * s}Z" fill="${col[3]}"/><path d="M${m + 6 * s} ${m + 9 * s}L${m + 7.5 * s} ${m + 7.5 * s}L${m + 9 * s} ${m + 9 * s}Z" fill="${col[0]}"/>`);
  return { w, h: w, body: o.join('') };
}

// The Game of the Goose: 63 squares on a spiral of an eight by eight grid, from the near left corner inwards.
function gooseBoard() {
  const cells = []; let top = 0, left = 0, bottom = 7, right = 7;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) cells.push([bottom, c]); bottom--;
    for (let r = bottom; r >= top; r--) cells.push([r, right]); right--;
    if (top <= bottom) { for (let c = right; c >= left; c--) cells.push([top, c]); top++; }
    if (left <= right) { for (let r = top; r <= bottom; r++) cells.push([r, left]); left++; }
  }
  const s = 23, m = 6, w = 8 * s + 2 * m, o = [frame(w, w, '#efe1bd')];
  const geese = new Set([5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59]);
  const MARK = { 0: 'Start', 6: 'The Bridge: on to 12', 19: 'The Inn: miss a turn', 31: 'The Well: miss two turns', 42: 'The Maze: back to 39', 52: 'The Prison: miss three turns', 58: 'Death: back to the start', 63: 'The Garden of the Goose' };
  for (let n = 0; n <= 63; n++) {
    const [r, c] = cells[n], x = m + c * s, y = m + r * s;
    o.push(sq(x + 0.4, y + 0.4, s - 0.8, n === 63 ? '#e6c25e' : n === 58 ? '#cdb898' : MARK[n] ? '#ead09a' : n % 2 ? '#f6ead0' : '#eedcb4', 0.4));
    if (n) o.push(text(x + 2, y + 3.2, String(n), 3, { anchor: 'start', fill: INK, weight: 600 }));
    if (geese.has(n)) o.push(gooseIcon(x + s / 2, y + s * 0.58, s * 0.55));
    else if (MARK[n]) o.push(wrap(x + s / 2, y + s * 0.6, MARK[n], 2.6, 11, { fill: RED }));
  }
  return { w, h: w, body: o.join('') };
}
const gooseIcon = (x, y, s) => `<g transform="translate(${f(x)} ${f(y)})" stroke="${INK}" stroke-width="0.4"><ellipse cx="${f(-s * 0.05)}" cy="${f(s * 0.12)}" rx="${f(s * 0.3)}" ry="${f(s * 0.18)}" fill="#fff"/><path d="M${f(s * 0.15)} ${f(s * 0.05)}Q${f(s * 0.28)} ${f(-s * 0.2)} ${f(s * 0.16)} ${f(-s * 0.3)}" fill="none"/><circle cx="${f(s * 0.16)}" cy="${f(-s * 0.32)}" r="${f(s * 0.08)}" fill="#fff"/><path d="M${f(s * 0.23)} ${f(-s * 0.34)}l${f(s * 0.12)} ${f(s * 0.03)}l${f(-s * 0.12)} ${f(s * 0.04)}Z" fill="#e08a1e"/></g>`;

// Snakes and Ladders: a hundred squares, boustrophedon from the bottom left, the old Indian virtues and vices.
function snakesBoard() {
  const s = 18.5, m = 5, w = 10 * s + 2 * m, o = [frame(w, w, '#f3e6c6')];
  const at = n => { const r = Math.floor((n - 1) / 10), k = (n - 1) % 10, c = r % 2 ? 9 - k : k; return [m + c * s, m + (9 - r) * s]; };
  const mid = n => { const [x, y] = at(n); return [x + s / 2, y + s / 2]; };
  for (let n = 1; n <= 100; n++) { const [x, y] = at(n); o.push(sq(x, y, s, (Math.floor((n - 1) / 10) + n) % 2 ? '#f8eed6' : '#ecdcb6', 0.3), text(x + 1.6, y + 2.8, String(n), 2.6, { anchor: 'start', fill: '#6b5a48' })); }
  for (const [a, [b, name]] of Object.entries(R.snakes.LADDERS)) {
    const [x1, y1] = mid(+a), [x2, y2] = mid(b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L * 2.6, ny = dx / L * 2.6, rungs = [];
    for (let t = 0.08; t < 1; t += 0.11) rungs.push(`<line x1="${f(x1 + dx * t + nx)}" y1="${f(y1 + dy * t + ny)}" x2="${f(x1 + dx * t - nx)}" y2="${f(y1 + dy * t - ny)}"/>`);
    o.push(`<g stroke="#7a5a30" stroke-width="0.9"><line x1="${f(x1 + nx)}" y1="${f(y1 + ny)}" x2="${f(x2 + nx)}" y2="${f(y2 + ny)}"/><line x1="${f(x1 - nx)}" y1="${f(y1 - ny)}" x2="${f(x2 - nx)}" y2="${f(y2 - ny)}"/>${rungs.join('')}</g>`);
    o.push(text(x1, y1 + 5.5, name, 2.4, { fill: '#2f6b2a', weight: 600 }));
  }
  for (const [a, [b, name]] of Object.entries(R.snakes.SNAKES)) {
    const [x1, y1] = mid(+a), [x2, y2] = mid(b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, pts = [];
    for (let t = 0; t <= 1.0001; t += 0.05) { const wv = Math.sin(t * Math.PI * 3) * 4 * (1 - t * 0.5); pts.push(`${f(x1 + dx * t + nx * wv)},${f(y1 + dy * t + ny * wv)}`); }
    o.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="#2f6b2a" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/><circle cx="${f(x1)}" cy="${f(y1)}" r="2.4" fill="#2f6b2a"/>`);
    o.push(text(x1, y1 - 4.5, name, 2.4, { fill: RED, weight: 600 }));
  }
  o.push(text(at(100)[0] + s / 2, at(100)[1] + s * 0.62, 'Liberation', 2.4, { fill: RED, weight: 600 }));
  return { w, h: w, body: o.join('') };
}

// The Mansion of Happiness: 67 squares on an oval spiral, laid out as the hall lays out the 1843 board.
function mansionBoard() {
  const W = 260, H = 200, cx = W / 2, cy = H / 2 + 2, rx = W * 0.45, ry = H * 0.42, turns = 3, a0 = -Math.PI * 0.78, inner = 0.3;
  const at = t => { const a = a0 + t * turns * 2 * Math.PI, sc = 1 - t * (1 - inner); return [cx + Math.cos(a) * rx * sc, cy + Math.sin(a) * ry * sc]; };
  const N = 4000, pts = [], len = [0];
  for (let i = 0; i <= N; i++) { pts.push(at(i / N)); if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }
  const pos = [null];
  for (let k = 0, i = 0; k < 66; k++) { const want = len[N] * k / 65; while (i < N && len[i] < want) i++; pos.push(pts[i]); }
  const FILL = { virtue: '#d4e3b4', vice: '#f1cfa9', crime: '#e8a99a', place: '#cdbfa6', jail: '#bba489', water: '#b2d0e2', inn: '#e8d59f', plain: '#f0e4c6', goal: '#f4e7c4' };
  const o = [frame(W, H, '#f4ead2')], SQ = R.mansion.SQ, r0 = 9.6;
  o.push(`<polyline points="${pos.slice(1).map(([x, y]) => `${f(x)},${f(y)}`).join(' ')} ${f(cx)},${f(cy)}" fill="none" stroke="#b9c08a" stroke-width="17" stroke-linejoin="round" opacity="0.5"/>`);
  for (let n = 1; n <= 66; n++) {
    const [x, y] = pos[n], sqd = SQ[n], kind = sqd ? sqd[1] : 'plain';
    o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${r0}" fill="${FILL[kind]}" stroke="${INK}" stroke-width="0.35"/>`, text(x, y - 5.6, String(n), 2.5, { fill: '#6b5a48', weight: 600 }));
    if (sqd) o.push(wrap(x, y + 1.2, sqd[0], 2.05, 10, { fill: INK }));
  }
  o.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="17" fill="${FILL.goal}" stroke="${RED}" stroke-width="0.8"/>`, wrap(cx, cy, '67 The Mansion of Happiness', 3, 12, { fill: RED, weight: 600 }));
  const key = [['virtue', 'virtue: six on'], ['vice', 'vice: back'], ['crime', 'crime: punished'], ['place', 'place of punishment']];
  key.forEach(([k, l], i) => o.push(`<circle cx="${10 + i * 52}" cy="${H - 7}" r="2.6" fill="${FILL[k]}" stroke="${INK}" stroke-width="0.3"/>`, text(15 + i * 52, H - 7, l, 2.6, { anchor: 'start', fill: '#6b5a48' })));
  return { w: W, h: H, body: o.join('') };
}

// The Checkered Game of Life: eight by eight, play on the pale squares only.
function lifeBoard() {
  const s = 23, m = 5, w = 8 * s + 2 * m, o = [frame(w, w, '#efe4cc')], SQ = R.lifegame.SQ;
  for (let i = 0; i < 64; i++) {
    const r = Math.floor(i / 8), c = i % 8, x = m + c * s, y = m + r * s, pale = (r + c) % 2 === 1, q = SQ[i];
    o.push(sq(x, y, s, pale ? (q && q[1] ? '#f6e2a8' : '#fbf6ea') : '#a8462e', 0.3));
    if (!pale) { o.push(`<path d="M${f(x + 3)} ${f(y + s / 2)}L${f(x + s / 2)} ${f(y + 3)}L${f(x + s - 3)} ${f(y + s / 2)}L${f(x + s / 2)} ${f(y + s - 3)}Z" fill="none" stroke="#d8a080" stroke-width="0.5"/>`); continue; }
    if (!q) continue;
    o.push(wrap(x + s / 2, y + s * 0.42, q[0], 2.9, 10, { fill: INK, weight: 600 }));
    if (q[1]) o.push(text(x + s / 2, y + s * 0.8, String(q[1]), 4.2, { fill: RED, weight: 700 }));
    if (q[2] !== undefined) o.push(wrap(x + s / 2, y + s * 0.8, `☞ ${SQ[q[2]][0]}`, 2.3, 13, { fill: '#2a4a7a', family: '"DejaVu Sans", sans-serif' }));
  }
  return { w, h: w, body: o.join('') };
}

// The Landlord's Game: forty spaces round an eleven by eleven ring, as in the 1904 patent.
function landlordBoard() {
  const c = 22, e = 15, n = 9, W = 2 * c + n * e, o = [frame(W + 4, W + 4, '#f2e8cf')], S = R.landlord.SPACES;
  const FILL = { earth: '#e8cf96', lot: '#d4e3b4', need: '#f1d6a9', trespass: '#e8a99a', rr: '#cfd6de', lux: '#e8c6d8', franchise: '#cfe2ea', park: '#cde6c0', legacy: '#f4e7a8' };
  // Space i, going clockwise from Mother Earth in the bottom right corner (as players move).
  const box = i => {
    const side = Math.floor(i / 10), k = i % 10;
    if (k === 0) return [[W - c, W - c], [0, W - c], [0, 0], [W - c, 0]][side].concat([c, c]);
    const p = c + (n - k) * e;
    return [[p, W - c, e, c], [0, p, c, e], [c + (k - 1) * e, 0, e, c], [W - c, c + (k - 1) * e, c, e]][side];
  };
  for (const sp of S) {
    const [x, y, w, h] = box(sp.i), lab = sp.t === 'lot' ? `Lot ${sp.name.replace('lot ', '')}` : sp.name.replace(/^the /, '').replace(/^./, ch => ch.toUpperCase());
    o.push(rect(x + 2, y + 2, w, h, FILL[sp.t], 0.3));
    const cx = x + 2 + w / 2, cy = y + 2 + h / 2, rot = w < h ? 90 : 0;
    o.push(`<g transform="rotate(${rot} ${f(cx)} ${f(cy)})">${wrap(cx, cy - (sp.price ? 2 : 0), lab, 2.4, w < h ? 9 : 8, { fill: INK, weight: 600 })}${sp.price ? text(cx, cy + 4, `$${sp.price} · rent $${sp.rent}`, 1.9, { fill: '#4a3828' }) : ''}</g>`);
  }
  o.push(wrap(W / 2 + 2, W / 2 - 14, 'The Landlord\'s Game', 7, 12, { fill: RED, family: '"Almendra SC", Georgia, serif' }));
  o.push(wrap(W / 2 + 2, W / 2 + 10, 'Public Treasury · Bank · Poorhouse', 3.2, 40, { fill: '#6b5a48' }));
  o.push(text(W - c / 2 + 2, W - c / 2 + 2 + 6, '$100 wages', 2.2, { fill: RED }));
  return { w: W + 4, h: W + 4, body: o.join('') };
}

// Yut Nori: twenty stations round a square, two diagonals through the centre.
function yutBoard() {
  const L = 160, m = 16, P = [], w = L + 2 * m, o = [frame(w, w, '#f2e8cf')];
  const corner = [[L, L], [L, 0], [0, 0], [0, L]];
  for (let s = 0; s < 4; s++) for (let k = 0; k < 5; k++) { const [x0, y0] = corner[s], [x1, y1] = corner[(s + 1) % 4]; P.push([x0 + (x1 - x0) * k / 5, y0 + (y1 - y0) * k / 5]); }
  const segs = [[[m, m], [m + L, m]], [[m + L, m], [m + L, m + L]], [[m + L, m + L], [m, m + L]], [[m, m + L], [m, m]], [[m, m], [m + L, m + L]], [[m + L, m], [m, m + L]]];
  o.push(`<g stroke="${INK}" stroke-width="0.6">${segs.map(([[a, b], [c, d]]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`).join('')}</g>`);
  for (const [i, [x, y]] of P.entries()) o.push(`<circle cx="${f(m + x)}" cy="${f(m + y)}" r="${i % 5 ? 4.2 : 7}" fill="${i % 5 ? '#fbf6ea' : '#e8cf96'}" stroke="${INK}" stroke-width="0.5"/>`);
  for (const t of [1 / 6, 2 / 6, 4 / 6, 5 / 6]) for (const [ax, ay, bx, by] of [[0, 0, L, L], [L, 0, 0, L]]) o.push(`<circle cx="${f(m + ax + (bx - ax) * t)}" cy="${f(m + ay + (by - ay) * t)}" r="4.2" fill="#fbf6ea" stroke="${INK}" stroke-width="0.5"/>`);
  o.push(`<circle cx="${m + L / 2}" cy="${m + L / 2}" r="7" fill="#e8cf96" stroke="${INK}" stroke-width="0.5"/>`);
  o.push(text(m + L + 1, m + L + 12, 'start and home', 3, { fill: RED }), text(m + L - 30, m + L - 8, '◀ round this way', 2.8, { fill: '#6b5a48' }));
  return { w, h: w + 6, body: o.join('') };
}

// Patolli: the X of four arms, two lanes of six houses each, and the four centre houses.
function patolliBoard() {
  const s = 11.5, W = 190, c = W / 2, o = [frame(W, W, '#e2c894')];
  o.push(`<g transform="rotate(45 ${c} ${c})">`);
  for (let k = 0; k < 4; k++) {
    o.push(`<g transform="rotate(${k * 90} ${c} ${c})">`);
    for (let i = 1; i <= 6; i++) for (const j of [-1, 0]) o.push(sq(c + j * s, c + i * s, s, i === 6 ? '#a8392a' : i === 4 ? '#2a1d14' : '#f2e2b8', 0.4));
    o.push('</g>');
  }
  for (const j of [-1, 0]) for (const i of [-1, 0]) o.push(sq(c + j * s, c + i * s, s, '#d8b878', 0.4));
  o.push('</g>');
  o.push(text(c, W - 8, 'red tips: throw again · dark houses: pay a treasure · centre houses: captures', 2.8, { fill: '#4a3828' }));
  return { w: W, h: W, body: o.join('') };
}

// Tâb: four rows of nine, the arrows showing which way each row runs.
function tabBoard() {
  const s = 19, m = 8, w = 9 * s + 2 * m, h = 4 * s + 2 * m, o = [frame(w, h, '#e2cfa4')];
  for (let r = 0; r < 4; r++) {
    const dir = [1, -1, 1, -1][r], y = m + (3 - r) * s;
    for (let c = 0; c < 9; c++) {
      const x = m + c * s; o.push(sq(x, y, s, r === 0 || r === 3 ? '#f2e6c6' : '#f8f0dc', 0.4));
      const cx = x + s / 2 + dir * s * 0.3, cy = y + s / 2;
      o.push(`<path d="M${f(cx + dir * 2.4)} ${f(cy)}L${f(cx - dir * 1.8)} ${f(cy - 2.1)}L${f(cx - dir * 1.8)} ${f(cy + 2.1)}Z" fill="#7a5a30" opacity="0.6"/>`);
    }
  }
  o.push(text(w / 2, h - 2.5, 'your home row (nearest you)', 2.6, { fill: '#6b5a48' }), text(w / 2, 4.5, 'the other player\'s home row', 2.6, { fill: '#6b5a48' }));
  return { w, h, body: o.join('') };
}

// A printable teetotum: a hexagon to cut out and spin on a short pencil or a matchstick, numbered 1 to 6.
const teetotum = () => ({ label: 'A teetotum: cut out, push a short pencil or a matchstick through the centre, and spin', w: 46, h: 46, items: [
  `<polygon points="${Array.from({ length: 6 }, (_, k) => { const a = k * Math.PI / 3; return `${f(23 + 21 * Math.cos(a))},${f(23 + 21 * Math.sin(a))}`; }).join(' ')}" fill="#f6ecd4" stroke="${INK}" stroke-width="0.5"/>` +
  Array.from({ length: 6 }, (_, k) => { const a = k * Math.PI / 3 + Math.PI / 6; return text(23 + 14 * Math.cos(a), 23 + 14 * Math.sin(a), String(k + 1), 6, { fill: RED, weight: 700, rotate: a * 180 / Math.PI + 90 }); }).join('') +
  `<circle cx="23" cy="23" r="1.4" fill="${INK}"/>`] });

export const GAMES = {
  senet: {
    players: 'For two players',
    board: senetBoard,
    boardNote: 'Houses 1 to 30 run in a snake: along the top row, back along the middle, and on along the bottom. At the start the pieces stand alternately on houses 1 to 10.',
    pieces: () => [{ label: 'Spools: 5', d: 16, items: repeat(5, disc(16, 'light', '♜', { size: 8 })) }, { label: 'Cones: 5', d: 16, items: repeat(5, disc(16, 'dark', '▲', { size: 8 })) }],
    needs: [STICKS],
    rules: [
      'A modern reconstruction, after Timothy Kendall (1978): the Egyptians left boards and pictures, but no rules. Set the pieces on houses 1 to 10, spools on the odd houses and cones on the even. The spools move first.',
      'Throw the four sticks and count the marked sides: 1 to 4, and none counts 5. A throw of 1, 4 or 5 earns another throw; a 2 or 3 ends your turn. Move one piece forward by each throw, along the snake.',
      'Land on a lone enemy piece to swap places with it. Two pieces side by side guard each other, and three in a row form a wall that cannot be passed.',
      'Every piece must stop exactly on house 26, the House of Happiness. From there a 1 drops it into house 27, the House of Water, which washes it back to house 15. A 2, 3 or 4 moves it on to the last houses, and a 5 bears it off.',
      'Pieces on houses 28, 29 and 30 leave the board with an exact 3, 2 or 1.',
      'The first to bear off all five pieces wins.',
    ],
  },
  liubo: {
    players: 'For two players',
    board: liuboBoard,
    boardNote: 'The sixteen stations of the ring, numbered from the light player\'s T (1) clockwise; the dark player enters at 9, the T opposite. The square in the middle is the water.',
    pieces: () => [{ label: 'Light pieces: 6', d: 14, items: repeat(6, disc(14, 'light', '')) }, { label: 'Dark pieces: 6', d: 14, items: repeat(6, disc(14, 'dark', '')) },
      { label: 'Fish: 2', d: 16, items: repeat(2, disc(16, 'yellow', 'fish', { size: 4.5, weight: 700 })) }],
    needs: ['Six sticks marked on one side (lolly sticks will do), or six coins', 'Twelve counters for the fish caught (or keep count on paper)', 'A way to show an owl: stand the piece on end, or turn a disc over'],
    rules: [
      'A reconstruction of our own: Liubo\'s rules are lost. Each player has six pieces off the board. Light enters at station 1, dark at station 9; both go round the ring the same way (1, 2, 3 …, 16, then 1 again). Light goes first.',
      'Throw the six sticks and count the marked sides; none counts 6. Each throw moves one piece that many stations: bring a piece on (your own T is the first station) or move one already on the ring.',
      'Two pieces never share a station: a piece may pass over others but not land on one, except that an owl may land on an enemy piece and kill it (it goes back off the board), but never on a T (stations 1, 5, 9 and 13).',
      'A piece that comes all the way round to its own T is stood on end there, as an owl (a throw that would take it further ends there). Owls go on round.',
      'An owl that ends its move on a T catches a fish: take a counter. First to six counters wins (three, for a short game). You must move if you can.',
    ],
  },
  mehen: {
    players: 'For two players',
    board: mehenBoard,
    boardNote: 'The serpent\'s body: 31 spaces from the tail at the rim to the head at the centre. Space 1 is next to the tail.',
    pieces: () => [{ label: 'Light marbles: 6', d: 14, items: repeat(6, disc(14, 'light', '')) }, { label: 'Dark marbles: 6', d: 14, items: repeat(6, disc(14, 'dark', '')) },
      { label: 'Lions: 1 each', d: 18, items: [disc(18, 'yellow', 'L', { size: 8, weight: 700 }), disc(18, 'dark', 'L', { size: 8, weight: 700 })] }],
    needs: [STICKS],
    rules: [
      'A reconstruction of our own: Mehen\'s rules are lost. Each player has four marbles (or six, for a longer game) waiting by the tail, and a lion that sleeps in the head. Light goes first.',
      'Throw the four sticks and count the marked sides; none counts 5. Each throw moves one piece that many spaces: bring a marble on (onto the space of that number) or move one on toward the head. A marble needs no exact throw for the head: any throw that reaches it carries the marble home, and it is safe there.',
      'Only one piece may stand on a space, so a marble may not land on another piece, but it may jump over any.',
      'Your lion wakes in the head when your first marble gets there. It prowls down the coils to the tail and back up, turning at each end (a throw that would take it further ends there). It moves only to pounce: when the throw would land it on an enemy marble, you may move it instead of a marble, and it eats that marble, which is out of the game. When none of your marbles can move, the lion must move if it can.',
      'You must move if you can. When neither side has a marble left to play, whoever brought more marbles home wins; the same number is a draw.',
    ],
  },
  hounds: {
    players: 'For two players',
    board: houndsBoard,
    boardNote: 'Each side races up its own 29 holes to the goal at the top. The gold lines join hole 6 with 20 and hole 8 with 10.',
    pieces: () => [{ label: 'Hounds: 5', d: 15, items: repeat(5, disc(15, 'yellow', 'H', { size: 7, weight: 700 })) }, { label: 'Jackals: 5', d: 15, items: repeat(5, disc(15, 'dark', 'J', { size: 7, weight: 700 })) }],
    needs: [STICKS],
    rules: [
      'A modern reconstruction: no ancient rules survive. This follows the route Howard Carter proposed in 1912, when he found the set. Hounds race up the left track, jackals up the right. Hounds go first.',
      'Throw the four sticks and count the marked sides; none counts 5. Move one pin that many holes, entering at the bottom of your track.',
      'Only one pin fits a hole, except the goal, and you must reach the goal exactly.',
      'Land on hole 20 and you slide back down the line to 6; land on hole 10 and you slide back to 8.',
      'Holes 15 and 25 are marked good: landing there earns another throw.',
      'Bring all five pins to the goal first to win.',
    ],
  },
  xii: {
    players: 'For two players',
    board: xiiBoard,
    boardNote: 'Three rows of twelve, each row split in two. Each player enters on their own half of the middle row.',
    pieces: () => pawns(15, [['light', 'Light'], ['dark', 'Dark']], 12),
    needs: ['Three six-sided dice'],
    rules: [
      'A modern reconstruction: no Roman account of the rules survives. Each player has fifteen pieces, off the board, and throws three dice.',
      'Each die brings a waiting piece onto your half of the middle row, on the space of its number, or moves a piece that many spaces on. You must use every die you can.',
      'From your half of the middle row the course runs along the far row, right to left, then along the near row to the finish. The other player starts on the other half of the middle row and shares the same course.',
      'No piece may leave your half of the middle row until all fifteen are on the board. A piece taken must come back on before you move anything else.',
      'Two or more pieces together are safe and block the space. Land on a single enemy piece to send it back off the board, to enter again.',
      'When all fifteen are in the last six spaces, bear them off with exact throws: a piece on the last space needs a 1. The first to bear off all fifteen wins.',
    ],
  },
  tables: {
    players: 'For two players',
    board: () => pointsBoard((() => { const g = Object.create(R.tables); g.init(); return g.c; })(), (w, h, m) => text(w - m - 30, h - 2.5, 'your home board ▸', 2.6, { fill: '#6b5a48' })),
    boardNote: 'The pale counters show the start: dark for the player at the bottom, light for the other. Your points are numbered from your home board, at your right.',
    pieces: () => pawns(15, [['dark', 'Dark'], ['light', 'Light']], 11),
    needs: ['Two six-sided dice (a pair each, if you have them)'],
    rules: [
      'Set the checkers as the board shows. Dark moves counterclockwise, round to its home board at the near right; Light the other way, to the far right. Each player throws one die to start; the higher moves first, using both dice.',
      'Throw two dice and move one checker by each die, or one checker by both. Doubles are played four times.',
      'You may not land on a point held by two or more enemy checkers. Land on a single one to hit it and send it to the bar.',
      'A checker on the bar must come back in through the other side\'s home board before you move anything else.',
      'You must use both dice if you can. If only one can be used, use the larger if possible.',
      'When all fifteen of your checkers are in your home board, start bearing them off. The first to bear off all fifteen wins.',
    ],
  },
  nard: {
    players: 'For two players',
    board: () => pointsBoard((() => { const g = Object.create(R.nard); g.init(); return g.c; })(), (w, h, m) => text(w - m - 30, h - 2.5, 'your home board ▸', 2.6, { fill: '#6b5a48' })),
    boardNote: 'All fifteen checkers start on each player\'s head: dark on the far right point, light on the near left.',
    pieces: () => pawns(15, [['dark', 'Dark'], ['light', 'Light']], 11),
    needs: ['Two six-sided dice'],
    rules: [
      'All fifteen of your checkers start on your head, as the board shows. Both sides race the same way round, counterclockwise, each to its own home board.',
      'Throw two dice and move one checker by each die, or one checker by both. Doubles are played four times. Use both dice if you can, or the larger if only one can be played.',
      'Nobody hits. A single checker holds its point, and you may not land where the other side has any checker.',
      'Only one checker may leave the head each turn. On your first throw, a double 3, 4 or 6 lets two leave.',
      'You may not build six points in a row unless at least one enemy checker is already past them.',
      'When all fifteen are home, bear them off. The first to bear off all fifteen wins; a win before the loser has borne off any is a mars, worth double.',
    ],
  },
  pachisi: {
    players: 'For two players (each with two colours as partners) or four',
    board: pachisiBoard,
    boardNote: 'Each colour goes down the middle of its own arm, anticlockwise round the outside of the cross, and back up its own middle to the Charkoni. The crosses mark the castles.',
    pieces: () => [['yellow', 'Yellow'], ['green', 'Green'], ['blue', 'Blue'], ['light', 'Cream']].map(([s, n]) => ({ label: `${n}: 4`, d: 10, items: repeat(4, disc(10, s, '')) })),
    needs: ['Six cowrie shells, or six coins (heads for mouth up)'],
    rules: [
      'With two players, each plays two colours from opposite arms as partners; with four, partners sit opposite. Pieces start in the Charkoni. Play the short game with two pieces a colour, or the full game with four.',
      'Throw six cowries and count those landing mouth up: 2, 3, 4 or 5 move that many squares; one up is 10, none is 25, and all six is 6. A 6, 10 or 25 is a grace: it can bring a piece out of the Charkoni onto the first square of its arm, and it earns another throw.',
      'Each piece goes down the middle of its own arm, anticlockwise round the outside of the cross, and back up its own middle into the Charkoni, which needs an exact throw. There is no throw of 1, so a piece may not stop on the last square before home.',
      'Land on an enemy piece to send it back to the Charkoni, and throw again. Pieces on the twelve castle squares, marked with a cross, are safe, and you may not land on a castle held by the enemy.',
      'The first side to bring all its pieces home wins.',
    ],
  },
  ludo: {
    players: 'For two to four players',
    board: ludoBoard,
    boardNote: 'Each colour starts in its yard and enters on the starred square of its colour, runs once round clockwise, and turns up its own coloured column to the centre.',
    pieces: () => [['red', 'Red'], ['green', 'Green'], ['yellow', 'Yellow'], ['blue', 'Blue']].map(([s, n]) => ({ label: `${n}: 4 tokens`, d: 11, items: repeat(4, disc(11, s, '')) })),
    needs: ['One six-sided die'],
    rules: [
      'Each player has four tokens in their yard. Red throws first; play passes clockwise.',
      'Throw one die. A six brings a token out onto your starting square, or moves one six squares, and earns another throw.',
      'Tokens run once round the board, clockwise, then turn up your own coloured column to the centre. You need the exact throw to finish.',
      'Land on another player\'s token and it goes back to its yard. Your home column is safe from capture.',
      'The first to bring all four tokens home wins. If no token can move, the turn passes.',
    ],
  },
  goose: {
    players: 'For two or more players',
    board: gooseBoard,
    boardNote: 'Start in the bottom left corner and follow the spiral inwards to 63, the Garden of the Goose.',
    pieces: () => [{ label: 'Pawns, one each', d: 14, items: ['red', 'blue', 'green', 'yellow', 'dark', 'light'].map(s => disc(14, s, '')) }],
    needs: ['Two six-sided dice'],
    rules: [
      'Throw two dice and move your piece that many squares along the spiral. The first to land exactly on 63 wins; overshoot and you count back from 63.',
      'Land on a goose and you fly on again by the same throw.',
      'Throwing 9 from the start would ride the geese all the way home, so a first throw of 6 and 3 takes you to 26, and 5 and 4 to 53.',
      'The Bridge (6) carries you to 12. The Maze (42) sends you back to 39. Death (58) sends you back to the start.',
      'The Inn (19) costs one turn, the Well (31) two and the Prison (52) three.',
      'Land on another player\'s square and you swap places with them.',
    ],
  },
  snakes: {
    players: 'For two or more players',
    board: snakesBoard,
    boardNote: 'From 1 at the bottom left to 100 at the top. Ladders are virtues; snakes are vices.',
    pieces: () => [{ label: 'Pawns, one each', d: 14, items: ['red', 'blue', 'green', 'yellow', 'dark', 'light'].map(s => disc(14, s, '')) }],
    needs: ['One six-sided die'],
    rules: [
      'Throw the die and move your piece that many squares, along each row and up to the next.',
      'Land at the foot of a ladder, a virtue, and you climb it. Land on a snake\'s head, a vice, and you slide down to its tail.',
      'There are more snakes than ladders: the old Indian boards taught that the way down is easier than the way up.',
      'The first to land exactly on 100, liberation, wins. A throw that would go past 100 is lost.',
    ],
  },
  mansion: {
    players: 'For two or more players',
    board: mansionBoard,
    boardNote: 'Follow the spiral from 1, Justice, in to 67, the Mansion of Happiness.',
    pieces: () => [{ label: 'Counters, one each', d: 14, items: ['red', 'blue', 'green', 'yellow', 'dark', 'light'].map(s => disc(14, s, '')) }, teetotum()],
    needs: ['A short pencil or matchstick for the teetotum (or a six-sided die)'],
    rules: [
      'Spin the teetotum and move your counter that many squares along the spiral towards the Mansion of Happiness at its centre. Poverty, the Whipping Post, the Pillory, the Stocks, Prison and Ruin are not counted: you only go there when found guilty.',
      'Land on a virtue (Piety, Honesty, Temperance, Gratitude, Prudence, Truth, Chastity, Sincerity, Humility, Industry, Charity, Humanity, Generosity) and advance six more squares.',
      'Land on Audacity, Cruelty, Immodesty or Ingratitude and go back to where you were.',
      'The Water (6) carries you on to 10, and the Inn (9) on to 12.',
      'The guilty are punished: Passion to the Water, Idleness to Poverty, the Road to Folly back to Prudence, a Sabbath Breaker to the Whipping Post, a Perjurer to the Pillory, a Drunkard to the Stocks, the Summit of Dissipation to Ruin. A Cheat spends a turn in the House of Correction and a Robber two in Prison; both then begin again, unless another player guilty of the same crime sets them free sooner.',
      'Land where another counter stands and it goes back to the square you came from.',
      'Reach 67 by an exact count to win. Overshoot and you go back to the Seat of Expectation (60); overshoot again and you begin again.',
    ],
  },
  lifegame: {
    players: 'For two or more players',
    board: lifeBoard,
    boardNote: 'Play only on the pale squares. A pointing hand (☞) carries you on at once; a red number scores each time you land there.',
    pieces: () => [{ label: 'Counters, one each', d: 14, items: ['red', 'blue', 'green', 'yellow'].map(s => disc(14, s, '')) }, teetotum()],
    needs: ['A short pencil or matchstick for the teetotum (or a six-sided die)', 'A pencil and paper for the score'],
    rules: [
      'Everyone starts at Infancy, bottom left. Only the pale squares are played on; the patterned squares between them are not counted.',
      'Spin the teetotum. 1: move one square up or down. 2: one square left or right. 3: one square diagonally. 4: one or two squares up or down. 5: one or two squares left or right. 6: one or two squares diagonally. When there is a choice, you choose.',
      'You can never stop on a square with a pointing hand: it carries you on at once (School to College, Industry to Wealth, Gambling to Ruin, Crime to Prison, and so on).',
      'A square with a red number scores it each time you land there: Happy Old Age 50, Wealth 10, and 5 for Happiness, Success, Congress, Honor, College and Fat Office.',
      'Land on another player\'s square and that counter is sent back to Jail. Prison costs you your next move. From Speculation, your next spin decides: a 3 or a 6 takes you to Wealth, anything else to Ruin.',
      'The square marked Suicide puts a player out of the game. The first to 100 points wins.',
    ],
  },
  landlord: {
    players: 'For two or more players',
    board: landlordBoard,
    boardNote: 'Start on Mother Earth and move clockwise. Lots show their price and rent.',
    pieces: () => [{ label: 'Checkers, one each', d: 14, items: ['red', 'blue', 'green', 'yellow'].map(s => disc(14, s, '')) },
      { label: 'Money: $100 notes and $5 checks (print this page twice for a longer game)', w: 30, h: 16, items: [...repeat(24, `<rect x="0.6" y="0.6" width="28.8" height="14.8" rx="1" fill="#e6efd8" stroke="#2f6b2a" stroke-width="0.4"/>${text(15, 8, '$100', 6, { fill: '#2f6b2a', weight: 700 })}`), ...repeat(24, `<rect x="0.6" y="0.6" width="28.8" height="14.8" rx="1" fill="#f6ecd4" stroke="#7a5a30" stroke-width="0.4"/>${text(15, 8, '$5', 6, { fill: '#7a5a30', weight: 700 })}`)] },
      { label: 'Lot tickets and deeds: one for each of the 22 lots', w: 30, h: 16, items: Array.from({ length: 22 }, (_, k) => `<rect x="0.6" y="0.6" width="28.8" height="14.8" rx="1" fill="#d4e3b4" stroke="${INK}" stroke-width="0.4"/>${text(15, 5.5, `Lot ${k + 1}`, 4.2, { fill: INK, weight: 700 })}${text(15, 11, `$${(k + 1) * 10} · rent $${k + 1}`, 2.6, { fill: '#4a3828' })}`) },
      { label: 'Luxury tickets', w: 30, h: 16, items: repeat(8, `<rect x="0.6" y="0.6" width="28.8" height="14.8" rx="1" fill="#e8c6d8" stroke="${INK}" stroke-width="0.4"/>${text(15, 8, 'Luxury $60', 4, { fill: INK, weight: 700 })}`) }],
    needs: ['Two six-sided dice'],
    rules: [
      'Everyone starts with $100 (or more, by agreement) on Mother Earth. Shuffle the lot tickets and deal two to each player; you may buy those lots before your first throw.',
      'Throw two dice and move your checker that many spaces clockwise. Each time you pass Mother Earth you draw $100 in wages, for five times round the board (three in the short game).',
      'A green lot can be bought for its price or rented for its rent, both paid to the Public Treasury. On a lot someone owns, pay the rent to the owner; on your own, pay nothing.',
      'Bread, Coal, Shelter and Clothing are absolute necessities: $5 tax. A railroad costs $5 fare. Luxury costs $50 for a ticket worth $60 at the end, or decline and lose the move. The first to land on a franchise takes its charter free, and charges $5 to anyone else who lands there. Legacy pays $100. The Public Park is free.',
      'No Trespassing sends you to jail, in the Coal corner. To leave, pay a $50 fine or throw a double. A double that would carry you past a railroad lets you ride to the next one instead (and pay its fare).',
      'Short of cash, borrow $100 notes from the Bank against your lots (worth $10 more than the loan) and pay $5 interest on each note at every wage. With nothing to borrow against, you go to the poorhouse.',
      'When everyone has been round five times (or three) the game ends. Your worth is your cash, your lots at their price and $60 a luxury ticket, less any notes. The richest player wins.',
    ],
  },
  yut: {
    players: 'For two players or two teams',
    board: yutBoard,
    boardNote: 'Pieces enter at the bottom right corner and run anticlockwise. A piece that starts its move on a corner or the centre takes the shortcut across.',
    pieces: () => [{ label: 'Red: 4', d: 15, items: repeat(4, disc(15, 'red', '')) }, { label: 'Blue: 4', d: 15, items: repeat(4, disc(15, 'blue', '')) }],
    needs: [STICKS],
    rules: [
      'Throw the four sticks and count the flat (marked) sides that land up: one is do (1 step), two gae (2), three geol (3), four yut (4), and none is mo (5).',
      'Enter a new piece or move one already on the board, anticlockwise from the start corner.',
      'A piece that starts its move on a corner or on the centre takes the shortcut across the board instead.',
      'Land on your own piece and they stack, moving together from then on. Land on an enemy piece and they all go back off the board.',
      'Throwing yut or mo, or capturing, earns another throw. A piece goes home when it moves past the start corner. Bring all four home first to win.',
    ],
  },
  patolli: {
    players: 'For two players',
    board: patolliBoard,
    boardNote: 'Markers enter on the player\'s own centre house and run clockwise round all 52 houses.',
    pieces: () => [{ label: 'Red markers: 6', d: 11, items: repeat(6, disc(11, 'red', '')) }, { label: 'Blue markers: 6', d: 11, items: repeat(6, disc(11, 'blue', '')) },
      { label: 'Treasures: 6 each (and a few spare for the offerings)', d: 12, items: repeat(16, disc(12, 'yellow', '◆', { size: 6 })) }],
    needs: ['Five beans, or five coins, marked on one side'],
    rules: [
      'A modern reconstruction: Spanish writers describe the mat, the beans, the markers and the stakes, but not every rule. Each player has six markers and six treasures.',
      'Throw five beans and count the marked sides: 1 to 4 move that many houses, all five move 10, and none means you pay a treasure as an offering to the god Macuilxochitl.',
      'A throw of 1 may put a new marker on your starting house, at the centre. Markers run clockwise round all 52 houses and leave the mat on reaching the last house by an exact throw.',
      'A marker may not land on an occupied house, except in the four centre houses: land on an enemy marker there and it goes back to its owner, who pays you a treasure.',
      'Landing on a dark house costs you a treasure, paid to the other player. Landing on a red tip at the end of an arm earns another throw. Each marker that completes the circuit earns a treasure from the other player.',
      'When one player has brought all six markers round, that player also takes the offerings, and whoever holds more treasures wins. A player who cannot pay loses at once.',
    ],
  },
  tab: {
    players: 'For two players',
    board: tabBoard,
    boardNote: 'Each row runs the way its arrows point, for both players.',
    pieces: () => [{ label: 'Dark stones: 9', d: 16, items: repeat(9, disc(16, 'dark', '')) }, { label: 'Red tile: 9', d: 16, items: repeat(9, disc(16, 'red', '')) }],
    needs: [STICKS],
    rules: [
      'Each player sets nine pieces on their home row, the row nearest them. Pieces travel through the rows as the arrows show: along your own row, back along the next, out along the third, and then round the two middle rows.',
      'Throw four sticks and count the marked sides: one is a tâb (1), two count 2, three count 3, four count 4, and none counts 6. A tâb, a 4 or a 6 earns another throw. Each throw moves one piece.',
      'A piece that has never moved needs a tâb to start, and then moves one square.',
      'Land on an enemy piece to take it. You may not land on your own.',
      'Once in its life a piece may go on into the enemy\'s home row instead of round the middle; it then comes back to the middle rows. A piece in the enemy\'s row cannot move while you still have pieces in your own home row.',
      'Take all the other player\'s pieces to win.',
    ],
  },
  puluc: {
    players: 'For two players',
    board: () => {
      // A road of nine spaces between two houses: the spaces are the gaps between ten sticks.
      const s = 18, W = 13 * s + 12, H = 64, y = H / 2, x0 = 6 + 2 * s, o = [frame(W, H, '#efe2c2')];
      for (const [cx, name] of [[6 + s, 'light house'], [W - 6 - s, 'dark house']]) o.push(`<ellipse cx="${f(cx)}" cy="${f(y)}" rx="${f(s * 0.95)}" ry="20" fill="#e6d4a8" stroke="${INK}" stroke-width="0.5" stroke-dasharray="2 1.5"/>`, text(cx, y + 26, name, 3.4));
      for (let k = 0; k <= 9; k++) { const x = x0 + 0.5 * s + k * s; o.push(`<line x1="${f(x)}" y1="${f(y - 16)}" x2="${f(x)}" y2="${f(y + 16)}" stroke="#6a4a28" stroke-width="2.2" stroke-linecap="round"/>`); }
      for (let p = 1; p <= 9; p++) o.push(text(x0 + p * s, y - 21, String(p), 3.2, { fill: RED }));
      o.push(text(W / 2, y + 26, 'light runs to the right →   ← dark runs to the left', 3.4));
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'The red numbers are the light side\'s count from its house; the dark side counts the other way.',
    pieces: () => pawns(5, [['light', 'Light stones'], ['dark', 'Dark stones']], 16),
    needs: ['Four dried maize kernels or beans, each blackened on one side with a marker (or four coins, heads for the black side)'],
    rules: [
      'Each side starts with five stones in its house at one end of a road of nine spaces. Light runs to the right, dark to the left.',
      'Throw the four kernels and count the black sides: 1 to 4 count as many, none counts 5. Each throw moves one stone: bring a new one out of your house onto the road (onto the space of that number from your end), or move one already out. A stone may jump over others but may not land on one of your own.',
      'Land on an enemy stone and take it prisoner: put your stone on top, and the tower turns round and heads back to your house, taking any stone or tower it lands on. A tower belongs to whoever is on top, so the enemy can land on it, take the whole tower and free their own stones in it.',
      'A stone that runs off the far end of the road goes back to its house, to come out again. A tower that runs off your own end is home: the enemy stones in it die and leave the game, and your own go back to your house.',
      'Kill all five of the other side\'s stones to win.',
    ],
  },
  bellhammer: {
    players: 'For two to six players (three to five is best)',
    board: bellHammerCards,
    boardNote: 'The five picture cards: cut them out. They are auctioned at the start of the game.',
    pieces: () => [{ label: 'Labels for eight dice: stick each on one face of an ordinary die', d: 12, items: ['1', '2', '3', '4', '5', '6', 'bell', 'hammer'].map(t => disc(12, 'light', t, { size: t.length > 1 ? 2.6 : 6, weight: 700 })) },
      { label: 'Counters: 36 each for up to six players', d: 10, items: repeat(216, disc(10, 'yellow', '')) }],
    needs: ['Eight ordinary dice: the face with its label is the marked face, and the five others count as blank'],
    rules: [
      'Everyone starts with 36 counters and puts 4 into the pot. The five picture cards are auctioned one by one, shuffled face down and turned up in turn: the Bell, the Hammer, the Bell and Hammer, the Schimmel (the white horse) and the Inn. Bid in turn or pass; the highest bid buys the card and goes into the pot. If nobody bids, the auctioneer (the first player) takes the card for 1.',
      'Then everyone in turn throws all eight dice. Each die counts only its marked face: six have 1 to 6 pips, one a bell, one a hammer. Every other face is blank.',
      'A throw with pips takes that many counters from the pot: for the thrower, or, if a bell or hammer shows, for the owner of that card (the Bell and Hammer when both show).',
      'A throw with no pips pays one counter to the Schimmel: from the thrower, or from the owner of the card whose symbol shows.',
      'The first throw worth more than the pot opens the Inn. From then on, whoever would take a throw worth more than the pot pays the difference to the Inn instead. Nobody ever pays themselves.',
      'The game ends when a throw takes exactly what is left in the pot. Whoever has most counters wins.',
    ],
  },
  dudo: {
    players: 'For three to six players (two can play)',
    board: () => {
      // The bid board: a counter on how many, and one on which face.
      const W = 180, H = 92, o = [frame(W, H)], c = 15, x0 = (W - 10 * c) / 2;
      o.push(text(W / 2, 9, 'How many', 4, { weight: 700 }));
      for (let k = 0; k < 30; k++) { const x = x0 + (k % 10) * c, y = 15 + ((k / 10) | 0) * c; o.push(rect(x, y, c, c, k % 10 === 4 || k % 10 === 9 ? '#efe2c4' : WASH), text(x + c / 2, y + c / 2, String(k + 1), 4.4)); }
      o.push(text(W / 2, 67, 'Of which face (ones are wild)', 4, { weight: 700 }));
      const P = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.28, .22], [.72, .22], [.28, .5], [.72, .5], [.28, .78], [.72, .78]] };
      for (let fc = 1; fc <= 6; fc++) { const s = 13, x = W / 2 + (fc - 3.5) * 19 - s / 2, y = 72; o.push(`<rect x="${f(x)}" y="${y}" width="${s}" height="${s}" rx="2" fill="#fbf6ea" stroke="${INK}" stroke-width="0.5"/>`); for (const [a, b] of P[fc]) o.push(`<circle cx="${f(x + a * s)}" cy="${f(y + b * s)}" r="1.2" fill="${fc === 1 ? RED : INK}"/>`); }
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'The bid board, to keep the bid in front of everyone: one counter on how many, one on which face.',
    pieces: () => [{ label: 'Bid markers: 2', d: 12, items: [disc(12, 'red', ''), disc(12, 'blue', '')] }],
    needs: ['Five ordinary dice and a cup for each player (a mug, or a cupped hand, will do)'],
    rules: [
      'Everyone shakes five dice under a cup, turns the cup down and looks under their own only. Whoever is chosen by lot bids first.',
      'A bid says how many dice of one face lie under all the cups together: "four fives". Ones are wild: every one counts as whatever face is bid. You may not open on ones.',
      'In turn to the left, each player raises the bid or calls "Dudo!" ("I doubt it"). A raise names more dice of any face, or as many of a higher face. To bid ones, halve the number, rounded up (four fives, then two ones); back from ones, bid more than twice as many (two ones, then five of a face).',
      'At Dudo every cup is lifted and the dice counted. If there are fewer than the bid, the bidder loses a die; if there are as many or more, the doubter loses one. Lost dice are out of the game.',
      'If you like, play the calza: instead of doubting, a player may say the bid is exact. If it is, they win back a die they have lost; if not, they lose one.',
      'Whoever lost a die starts the next round, and everyone shakes again. A player with no dice left is out; the last with dice wins.',
    ],
  },
  generala: {
    players: 'For two to four players',
    board: () => {
      // The score card: a column for each of four players, a row for each box, the total at the foot.
      const rows = ['Ones', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes', 'Escalera', 'Full', 'Poker', 'Generala', 'Double Generala', 'Total'];
      const W = 180, rh = 13, top = 22, H = top + rh * (rows.length + 1) + 6, left = 52, cw = (W - left - 6) / 4, o = [frame(W, H)];
      o.push(text(W / 2, 12, 'Generala', 7, { weight: 700 }));
      for (let s = 0; s < 4; s++) o.push(rect(left + s * cw, top, cw, rh, '#efe2c4'), text(left + (s + 0.5) * cw, top + rh / 2, 'Name', 3.6));
      rows.forEach((r, i) => {
        const y = top + rh * (i + 1);
        o.push(rect(6, y, left - 6, rh, i === rows.length - 1 ? '#efe2c4' : WASH), text(9, y + rh / 2, r, 4, { anchor: 'start', weight: i === rows.length - 1 ? 700 : 400 }));
        for (let s = 0; s < 4; s++) o.push(rect(left + s * cw, y, cw, rh, i === rows.length - 1 ? '#efe2c4' : '#fbf6ea'));
      });
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'The score card (la planilla): copy it for more games. Leave the Double Generala row out unless you play with it.',
    needs: ['Five ordinary dice, a cup (or a cupped hand) and a pencil'],
    rules: [
      'Each turn, throw all five dice. You may keep any of them and throw the rest again, up to twice more; then fill one empty box on your score card with that throw. Every box is filled once, so ten turns (eleven with the Double Generala) make a game.',
      'Ones to Sixes score the dice showing that number (three fours in Fours score 12). Escalera, 1-2-3-4-5 or 2-3-4-5-6, scores 20; Full, three of one number and two of another, 30; Poker, four alike, 40; Generala, five alike, 50.',
      'An Escalera, Full or Poker made on the turn\'s first throw (servida) scores 5 more. A Generala on the first throw wins the game at once, as long as your Generala box is empty.',
      'A throw may go in any box it fits; five alike also count as a Full or a Poker. If nothing fits, or you would rather not, cross out a box: it scores 0 and is filled.',
      'If you like, play with a Double Generala: a second Generala, once the first is scored, scores 100.',
      'When every box is filled, the highest total wins.',
    ],
  },
  zohnahl: {
    players: 'For two players',
    board: () => {
      // Forty stones in four tens round the ahl stone; creeks across the gaps at top and bottom, dry branches at the sides.
      const W = 180, H = 180, cx = 90, cy = 90, r = 66, step = 360 / 44.8, gap = step * 2.2, o = [frame(W, H)];
      const ang = k => (gap / 2 + (k - 1) * step + Math.floor((k - 1) / 10) * (gap - step)) * Math.PI / 180;
      for (const a of [0, Math.PI]) { const p = [-1, 1].map(s => [cx + Math.sin(a) * (r + s * 16), cy + Math.cos(a) * (r + s * 16)]); o.push(`<path d="M${f(p[0][0])} ${f(p[0][1])} Q${f(cx + Math.sin(a) * r + 6)} ${f(cy + Math.cos(a) * r)} ${f(p[1][0])} ${f(p[1][1])}" stroke="#4a7aaa" stroke-width="4" fill="none" stroke-linecap="round"/>`); }
      for (const a of [Math.PI / 2, -Math.PI / 2]) { const x = cx + Math.sin(a) * r, y = cy; o.push(`<path d="M${f(x - 14 * Math.sign(Math.sin(a)))} ${f(y)}L${f(x + 14 * Math.sign(Math.sin(a)))} ${f(y)}M${f(x)} ${f(y)}l4 -5M${f(x)} ${f(y)}l-3 -6" stroke="#8a6a3a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`); }
      for (let k = 1; k <= 40; k++) { const a = -ang(k); const x = cx + Math.sin(a) * r, y = cy + Math.cos(a) * r; o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="3.4" fill="#c8bca8" stroke="${INK}" stroke-width="0.35"/>`); if (k % 5 === 0) o.push(text(cx + Math.sin(a) * (r - 9), cy + Math.cos(a) * (r - 9), String(k), 3.2, { fill: RED })); }
      o.push(`<ellipse cx="${cx}" cy="${cy}" rx="18" ry="14" fill="#b8b0a0" stroke="${INK}" stroke-width="0.4"/>`, text(cx, cy, 'ahl stone', 3.4));
      o.push(text(cx, cy + r + 20, 'start: both awls by this creek', 3.4), text(cx - 30, cy + r + 13, '← red', 3.2, { fill: RED }), text(cx + 30, cy + r + 13, 'blue →', 3.2, { fill: '#24407e' }));
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'Red counts the stones from 1 to 40 round to the left, blue round to the right; the red numbers are red\'s count. Each side\'s 20th stone is the near bank of the far creek.',
    pieces: () => [...pawns(1, [['red', 'Red awl'], ['blue', 'Blue awl']], 14), { label: 'Counters: 16', d: 10, items: repeat(16, disc(10, 'yellow', '')) }],
    needs: ['Four flat sticks (craft sticks will do), marked on one side only; one marked in green: the sahe'],
    rules: [
      'Forty stones lie in a circle, in four tens. A creek runs across two opposite gaps; the other two gaps are dry branches, and mean nothing. Both awls start beside the same creek: red goes round to the left, blue to the right. Share out the counters: four each, or eight.',
      'Throw the four sticks against the ahl stone in the middle and count the marked sides that land up: none counts 10; one, two or three count as many. With the green sahe among them, one counts 1, two count 2, three count 3 and all four count 6. A throw of 10, of 6, or of 1 or 3 with the sahe earns another throw.',
      'Move your awl that many stones on your own count. Land on your 20th stone and you fall into the creek: back to the start, and give the other side a counter. The same on your 40th stone. The other side\'s 20th is the far bank, and safe.',
      'Land on the stone where the other awl stands and you whip it back to its start; its side gives you a counter.',
      'Go right round, past your 40th stone, and the other side gives you a counter; go on round with the rest of the throw.',
      'Win all the counters to win.',
    ],
  },
  dice: {
    players: 'For two players',
    pieces: () => [{ label: 'Shillings: 10 each, and spares', d: 16, items: repeat(30, disc(16, 'yellow', 's', { size: 8, weight: 700 })) }],
    needs: ['Two six-sided dice'],
    rules: [
      'Hazard, the dice game of medieval and Georgian England, here for two players who take turns as caster. Each begins with ten shillings.',
      'The caster stakes 1, 2 or 5 shillings, which the other covers, then calls a main: any number from 5 to 9.',
      'On the first throw of two dice, the main wins (a nick). So does 11 with a main of 7, and 12 with a main of 6 or 8. A 2 or 3 always loses (throwing out), and so does any other 11 or 12.',
      'Any other total becomes your chance. Keep throwing: the chance wins, the main loses, and anything else is thrown again.',
      'The caster keeps the dice until losing three times in a row; then they pass. The game ends when a purse is empty, or after 24 mains, when the fuller purse wins.',
    ],
  },
};
