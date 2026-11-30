// Print and play: drawing helpers for boards and pieces, in SVG with millimetre units.
export const INK = '#2a1d14', RED = '#8a2a1c', GOLD = '#9a6e2a', WASH = '#f6efe2', RULE = '#c9b48e';
export const SIDE = { light: { fill: '#f4ecdc', ink: '#2a1d14', ring: '#8a6a40' }, dark: { fill: '#2e2219', ink: '#f4ecdc', ring: '#c9a96e' },
  red: { fill: '#a8392a', ink: '#fff6e8', ring: '#5a1a10' }, blue: { fill: '#24407e', ink: '#f4ecdc', ring: '#101e40' },
  green: { fill: '#2f6b2a', ink: '#f4ecdc', ring: '#14320f' }, yellow: { fill: '#e2b23a', ink: '#2a1d14', ring: '#7a5a10' } };
export const svg = (w, h, body, attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm" ${attrs}>${body}</svg>`;
// An SVG scaled to fit a box of w by h millimetres (keeping its own size if it already fits, unless grow).
export function fit(w, h, body, box, grow) {
  const k = Math.min(box.w / w, box.h / h, grow ? Infinity : 1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${(w * k).toFixed(2)}mm" height="${(h * k).toFixed(2)}mm">${body}</svg>`;
}
export const f = n => +n.toFixed(2);
export const text = (x, y, s, size, opts = {}) => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" text-anchor="${opts.anchor || 'middle'}" dominant-baseline="${opts.base || 'central'}" fill="${opts.fill || INK}"${opts.family ? ` font-family="${opts.family}"` : ''}${opts.weight ? ` font-weight="${opts.weight}"` : ''}${opts.rotate ? ` transform="rotate(${opts.rotate} ${f(x)} ${f(y)})"` : ''}>${s}</text>`;
// A counter: a disc of side colours with a sign on it, and a dashed cutting circle just outside.
export function disc(d, side, sign, opts = {}) {
  const c = d / 2, s = SIDE[side] || side;
  return `<circle cx="${c}" cy="${c}" r="${c - 0.3}" fill="none" stroke="#9a8a76" stroke-width="0.2" stroke-dasharray="1 0.8"/>
  <circle cx="${c}" cy="${c}" r="${c - 1}" fill="${s.fill}" stroke="${s.ring}" stroke-width="0.5"/>
  <circle cx="${c}" cy="${c}" r="${c - 2.2}" fill="none" stroke="${s.ring}" stroke-width="0.25" opacity=".7"/>
  ${sign ? text(c, c + (opts.dy || 0), sign, opts.size || d * 0.55, { fill: s.ink, family: opts.family || '"DejaVu Sans", sans-serif', weight: opts.weight }) : ''}
  ${opts.sub ? text(c, d * 0.79, opts.sub, Math.min(d * 0.12, d * 1.05 / (opts.sub.length * 0.62)), { fill: s.ink, weight: 600 }) : ''}`;
}
// A square tile (for pieces that stand on squares, such as shogi's or a tafl king): the same, as a rounded square.
export function tile(d, side, sign, opts = {}) {
  const s = SIDE[side] || side;
  return `<rect x="0.3" y="0.3" width="${d - 0.6}" height="${d - 0.6}" rx="1" fill="none" stroke="#9a8a76" stroke-width="0.2" stroke-dasharray="1 0.8"/>
  <rect x="1" y="1" width="${d - 2}" height="${d - 2}" rx="1.4" fill="${s.fill}" stroke="${s.ring}" stroke-width="0.5"/>
  ${sign ? text(d / 2, d / 2 + (opts.dy || 0), sign, opts.size || d * 0.5, { fill: s.ink, family: opts.family || '"DejaVu Sans", sans-serif', weight: opts.weight }) : ''}
  ${opts.sub ? text(d / 2, d * 0.82, opts.sub, Math.min(d * 0.12, d * 1.2 / (opts.sub.length * 0.62)), { fill: s.ink, weight: 600 }) : ''}`;
}
export const repeat = (n, x) => Array.from({ length: n }, () => x);
