#!/usr/bin/env node
// Print and play: a PDF for every playable table, on US Letter and on A4, in dist/print/
// (<exhibit>-letter.pdf and <exhibit>-a4.pdf). Each holds a rules page written for a real table, the board,
// the pieces to cut out, and any cards or tiles, drawn by the hall itself. Chromium (Playwright) prints them.
//   node tools/build-pnp.mjs            every game in tools/pnp/games.mjs
//   node tools/build-pnp.mjs ur hearts  just these
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, createReadStream, copyFileSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { PAPER, documentHtml, rulesPage, drawingPage, roomFor, cardPages, cardBack, tokenPages } from './pnp/sheet.mjs';
import { fit } from './pnp/draw.mjs';
import { GAMES as BASE } from './pnp/games.mjs';
import { GAMES as GRIDS } from './pnp/games-grids.mjs';
import { GAMES as LINES } from './pnp/games-lines.mjs';
import { GAMES as RACE } from './pnp/games-race.mjs';
import { GAMES as CARDS } from './pnp/games-cards.mjs';
import { GAMES as REASON } from './pnp/games-reason.mjs';
import { GAMES as CLASSICS } from './pnp/games-classics.mjs';
import { GAMES as STAKES } from './pnp/games-stakes.mjs';
import { GAMES as PARLOUR } from './pnp/games-parlour.mjs';
import { GAMES as NATIONAL } from './pnp/games-national.mjs';
import { GAMES as BOARDS } from './pnp/games-boards.mjs';
import { GAMES as HOPE } from './pnp/games-hope.mjs';
import { GAMES as DISCS } from './pnp/games-discs.mjs';
import { GAMES as NORTH } from './pnp/games-north.mjs';
import { GAMES as KARUTA } from './pnp/games-karuta.mjs';
const GAMES = { ...BASE, ...GRIDS, ...LINES, ...RACE, ...CARDS, ...REASON, ...CLASSICS, ...STAKES, ...PARLOUR, ...NATIONAL, ...BOARDS, ...HOPE, ...DISCS, ...NORTH, ...KARUTA };

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist', 'print');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright'); // as the browser tests load it (npm install --no-save playwright, or a global one)
const R = require(join(ROOT, 'js', 'rules.js'));
const STOPS = new Function(readFileSync(join(ROOT, 'src/hall/09-exhibit-data.js'), 'utf8')
  .replace(/build: *([A-Za-z_$][\w$]*)/g, (m, name) => `build: ${JSON.stringify(name)}`) + ';return STOPS;')();
const WING_NAME = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

const only = process.argv.slice(2);
const ids = Object.keys(GAMES).filter(id => !only.length || only.includes(id));
mkdirSync(join(OUT, 'art'), { recursive: true });

// The typefaces, when tools/fetch-fonts.mjs has fetched them; else the PDFs fall back to Georgia and DejaVu.
const fontDir = join(ROOT, 'vendor', 'fonts');
if (existsSync(join(fontDir, 'fonts.css'))) for (const f of readdirSync(fontDir)) copyFileSync(join(fontDir, f), join(OUT, f));
else writeFileSync(join(OUT, 'fonts.css'), '/* no bundled fonts: run node tools/fetch-fonts.mjs */\n');

// The hall, served as a host would, for its card and tile art.
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const server = createServer((req, res) => {
  const f = join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); createReadStream(f).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

let hall = null;
const artCache = new Map(); // a face drawn once serves every game that uses it (the French pack serves fifteen)
async function art(kind, args, scale) {
  const key = JSON.stringify([kind, args, scale]);
  if (!artCache.has(key)) artCache.set(key, await draw(kind, args, scale));
  return artCache.get(key);
}
async function draw(kind, args, scale) {
  if (!hall) {
    hall = await browser.newPage({ viewport: { width: 200, height: 150 } }); // a small view: the 3D hall costs little to keep drawing
    await hall.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    // three.js from vendor/ when it is there (CI fetches it), as the browser tests do.
    if (existsSync(join(ROOT, 'vendor/three.min.js'))) await hall.route('**/three.min.js', r => r.fulfill({ path: join(ROOT, 'vendor/three.min.js'), contentType: 'text/javascript' }));
    await hall.goto(`${base}/index.html?debug`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await hall.waitForFunction(() => window.__archives && document.querySelector('#lm-loader.done'), null, { polling: 500, timeout: 180000 });
  }
  // Saved as a file beside the PDFs (art/), so a page of a whole pack stays small and loads quickly.
  const a = await hall.evaluate(([k, a, s]) => window.__archives.art(k, a, s), [kind, args, scale]);
  const m = /^data:image\/(\w+);base64,(.*)$/.exec(a.url), name = `art/${artCache.size}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
  writeFileSync(join(OUT, name), Buffer.from(m[2], 'base64'));
  return { url: name, w: a.w, h: a.h };
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
for (const id of ids) {
  const cfg = GAMES[id], st = STOPS.find(s => s.id === id), eng = R[st.game];
  if (!st || !eng) throw new Error(`no exhibit or engine for ${id}`);
  const artMap = {};
  for (const [key, kind, args] of cfg.art || []) artMap[key] = (await art(kind, args, 4)).url;
  const faces = [];
  let aspect = 2 / 3;
  const drawn = new Map(); // each face once, however many copies the pack holds
  if (cfg.cards) for (const c of cfg.cards.ids) {
    if (!drawn.has(c)) drawn.set(c, await art(cfg.cards.kind || 'card', cfg.cards.kind ? [c] : [c, cfg.cards.pack], 3));
    const a = drawn.get(c); faces.push(a.url); aspect = a.w / a.h;
  }
  for (const [pk, paper] of Object.entries(PAPER)) {
    const room = roomFor(paper), pages = [], contents = ['This page: the history and the rules'];
    const board = cfg.board && cfg.board(artMap);
    const tokens = cfg.pieces ? cfg.pieces(artMap) : [];
    const later = [];
    if (board) {
      // A board turns a quarter when that lets it print larger.
      const turn = board.w > board.h && room.h > room.w, bw = turn ? board.h : board.w, bh = turn ? board.w : board.h;
      const body = turn ? `<g transform="translate(${board.h} 0) rotate(90)">${board.body}</g>` : board.body;
      later.push(drawingPage(paper, st.title, 'The board', fit(bw, bh, body, room), cfg.boardNote));
      contents.push('The board');
    }
    for (const [label, extra] of cfg.extraBoards ? cfg.extraBoards(artMap) : []) {
      const turn = extra.w > extra.h && room.h > room.w, body = turn ? `<g transform="translate(${extra.h} 0) rotate(90)">${extra.body}</g>` : extra.body;
      later.push(drawingPage(paper, st.title, label, fit(turn ? extra.h : extra.w, turn ? extra.w : extra.h, body, room)));
      contents.push(label.replace(/:.*/, ''));
    }
    if (tokens.length) {
      const tp = tokenPages(paper, st.title, tokens); later.push(...tp);
      const n = tokens.reduce((a, g) => a + g.items.length, 0);
      contents.push(`${plural(n, 'piece', 'pieces')} to cut out (${plural(tp.length, 'page', 'pages')})`);
    }
    if (faces.length) {
      const ch = cfg.cards.h || 84, backs = cfg.cards.back !== false, what = (cfg.cards.label || 'Cards').toLowerCase();
      const cp = cardPages(paper, st.title, faces, { back: backs ? cardBack : null, h: ch, w: +(ch * aspect).toFixed(1), cols: cfg.cards.cols, rows: cfg.cards.rows, label: cfg.cards.label });
      later.push(...cp);
      contents.push(`${faces.length} ${what} on ${plural(cp.length - (backs ? 1 : 0), 'sheet', 'sheets')}${backs ? ', and a sheet of backs' : ''}`);
    }
    const g = {
      title: st.title, date: st.date, eyebrow: st.eyebrow, wingName: WING_NAME[st.wing], history: st.body.slice(0, 2),
      contents, needs: cfg.needs, players: cfg.players, rules: cfg.rules, source: cfg.source !== undefined ? cfg.source : eng.source,
    };
    pages.push(rulesPage(paper, g), ...later);
    const html = join(OUT, `${id}-${pk}.html`);
    writeFileSync(html, documentHtml(paper, pages, `${st.title}: print and play`));
    const printer = await browser.newPage(); // a fresh page for each file
    await printer.goto(pathToFileURL(html).href, { waitUntil: 'load', timeout: 300000 }); // a pack of card faces is a large page
    await printer.evaluate(() => document.fonts.ready);
    // A page whose text runs long (a rules page with a lot to say) is set smaller until it fits; any that still
    // overflows is reported.
    const over = await printer.evaluate(() => {
      const bad = [];
      document.querySelectorAll('.page').forEach((pg, i) => {
        let size = 10.2;
        while (pg.scrollHeight > pg.clientHeight + 1 && size > 7.6) { size -= 0.2; pg.style.fontSize = size + 'pt'; pg.querySelectorAll('.box, ol.rules, .history, p').forEach(e => { e.style.fontSize = size + 'pt'; }); }
        if (pg.scrollHeight > pg.clientHeight + 1) bad.push(i + 1);
      });
      return bad;
    });
    if (over.length) console.warn(`  ${id}-${pk}: page ${over.join(', ')} still overflows`);
    await printer.pdf({ path: join(OUT, `${id}-${pk}.pdf`), width: `${paper.w}mm`, height: `${paper.h}mm`, printBackground: true, preferCSSPageSize: true });
    rmSync(html); await printer.close();
  }
  console.log(`${id}: ${Object.keys(PAPER).map(p => `${id}-${p}.pdf`).join(', ')}`);
}
await browser.close(); server.close();
rmSync(join(OUT, 'art'), { recursive: true, force: true });
