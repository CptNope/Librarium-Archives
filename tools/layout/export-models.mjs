#!/usr/bin/env node
// The hall as glTF binary (.glb) files for Blender and other 3D tools: the complete hall, and one file per wing (each
// cut half a metre past its arches). Exported from the running hall in a headless browser, so the models are what
// visitors see: plinths, tables and pieces, signs and banners with their lettering, the shelves and their books.
//
//   npm run build:models            (writes dist/models/*.glb)
//   node tools/layout/export-models.mjs [all] [1 .. 6]   only some files
//
// Needs Playwright and its Chromium (as the e2e tests do: see docs/development.md). three.js comes from vendor/ when
// it is there, and the r128 GLTFExporter is fetched into vendor/ the first time. Run `node tools/fetch-fonts.mjs`
// first so the signs and plaques are lettered in the hall's own typefaces.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, readFileSync, writeFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', '..');
const OUT = join(ROOT, 'dist', 'models'); mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi'];
const which = process.argv.slice(2).length ? process.argv.slice(2) : ['all', '1', '2', '3', '4', '5', '6'];

// Where the wings begin and end: the hall's own layout.
const layoutFile = join(ROOT, 'dist', 'layout', 'layout.json');
execFileSync(process.execPath, [join(HERE, 'layout-data.cjs'), layoutFile], { stdio: 'inherit' });
const { HALL } = JSON.parse(readFileSync(layoutFile, 'utf8'));
const EDGES = [HALL.zNear, ...HALL.dividers, HALL.zFar];

const exporter = join(ROOT, 'vendor', 'GLTFExporter.js');
if (!existsSync(exporter)) {
  const r = await fetch('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/exporters/GLTFExporter.js');
  if (!r.ok) throw new Error(`GLTFExporter: ${r.status}`);
  mkdirSync(dirname(exporter), { recursive: true }); writeFileSync(exporter, await r.text());
}

const server = createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const p = join(ROOT, url === '/' ? 'index.html' : url);
  if (!p.startsWith(ROOT) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 560 } });
  page.on('pageerror', e => console.error('page error:', String(e).slice(0, 300)));
  if (existsSync(join(ROOT, 'vendor/three.min.js'))) await page.route('**/three.min.js', r => r.fulfill({ path: join(ROOT, 'vendor/three.min.js'), contentType: 'text/javascript' }));
  const fonts = join(ROOT, 'vendor', 'fonts', 'fonts.css');
  if (existsSync(fonts)) {
    const css = readFileSync(fonts, 'utf8').replace(/url\(([^)]+)\)/g, (m, f) => `url(${base}/vendor/fonts/${f.replace(/['"]/g, '')})`);
    await page.route(/fonts\.googleapis\.com/, r => r.fulfill({ body: css, contentType: 'text/css' }));
  } else console.warn('No vendor/fonts: the lettering uses Google Fonts if the browser can reach them (node tools/fetch-fonts.mjs fetches them).');
  await page.exposeFunction('__save', (name, b64, first) => { const b = Buffer.from(b64, 'base64'); if (first) writeFileSync(join(OUT, name), b); else appendFileSync(join(OUT, name), b); });
  await page.goto(`${base}/index.html?debug`, { timeout: 300000 });
  // Every exhibit built, not just the first wing's.
  await page.waitForFunction(() => window.__archives && document.querySelector('#lm-loader.done') && window.__archives.bootTimes.all, null, { timeout: 600000, polling: 1000 });
  await page.evaluate(e => { window.__EDGES = e; }, EDGES);
  await page.addScriptTag({ path: exporter });
  await page.addScriptTag({ path: join(HERE, 'models-page.js') });
  for (const w of which) {
    const name = w === 'all' ? 'librarium-hall-complete.glb' : `librarium-wing-${ROMAN[+w - 1]}.glb`;
    const stats = await page.evaluate(w => window.__buildExport(w === 'all' ? 'all' : +w), w);
    const bytes = await page.evaluate(n => window.__runExport(n), name);
    console.log(`dist/models/${name}: ${stats.meshes} meshes, ${stats.verts} vertices, ${(bytes / 1e6).toFixed(1)} MB`);
  }
} finally { await browser.close(); server.close(); }
