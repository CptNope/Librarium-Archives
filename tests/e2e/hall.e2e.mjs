// Browser tests for the Archives: the hall loads, and the systems that span every table still hold up.
//
//   npm run test:e2e            (needs Playwright and its Chromium: see docs/development.md)
//   E2E_SHARD=2/4 npm run test:e2e   (a quarter of the tests, as CI runs them, one job for each)
//
// They drive the page through its debug API (index.html?debug exposes window.__archives) instead of
// clicking the 3D view, and run in a software-rendered browser, so every wait is generous. Screenshots
// land in test-results/ and are kept by CI.
import { test as nodeTest, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, existsSync, createReadStream, mkdirSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'test-results'); mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const LONG = 300000;
// CI splits the tests over several jobs (E2E_SHARD=2/4: the second of every four). Each test must stand by itself.
const [SHARD, SHARDS] = (process.env.E2E_SHARD || '1/1').split('/').map(Number); let nth = 0;
const test = (name, opts, fn) => (nth++ % SHARDS === SHARD - 1 ? nodeTest(name, opts, fn) : nodeTest.skip(`${name} (in shard ${((nth - 1) % SHARDS) + 1} of ${SHARDS})`, opts, fn));
const sleep = ms => new Promise(r => setTimeout(r, ms));

let server, browser, page, base;
const errors = [];

// Held keys are tested by how far they move, with slack: headless frames are slow, and the loop caps each one at 0.05 s.
// Every table a test touches is marked as seen, so its rules panel stays shut; the Scribe plays Gentle to keep it quick.
const SEEN = ['karuta', 'hares', 'dablot', 'sahkku', 'crokinole', 'carrom', 'hope', 'asalto', 'agon', 'fourrow', 'bulls', 'sugoroku', 'belote', 'canasta', 'teenpatti', 'doudizhu', 'oldmaid', 'eights', 'briscola', 'truco', 'craps', 'crown', 'sicbo', 'pig', 'baccarat', 'noughts', 'shutbox', 'roulette', 'lotto', 'sprouts', 'tangram', 'icosian', 'nim', 'kayles', 'sim', 'hanoi', 'fifteen', 'xiangqi', 'janggi', 'jungle', 'hnefatafl', 'generala', 'tiengow', 'kriegspiel', 'newqueen', 'chess', 'dotsboxes', 'ur', 'snakes', 'tables', 'zohnahl', 'chinese', 'chaturaji', 'gin', 'touring', 'bao', 'scopa', 'patience', 'cassino', 'faro', 'bridge', 'euchre', 'puluc', 'salvo', 'poker', 'mehen', 'surakarta', 'vingtun', 'liubo', 'pegs', 'dudo', 'dara', 'adugo', 'toguz', 'sholo', 'sungka', 'durak'];
async function open(path = 'index.html') {
  page = await browser.newPage({ viewport: { width: 900, height: 560 } });
  page.on('pageerror', e => errors.push(String(e).slice(0, 300)));
  await page.addInitScript(seen => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    const rulesSeen = {}; for (const g of seen) rulesSeen[g] = true;
    localStorage.setItem('librarium.archives.v1', JSON.stringify({ rulesSeen, level: 'gentle', variants: { dotsboxes: '4' } }));
  }, SEEN);
  // three.js from vendor/ when it is there (CI fetches it), so the tests need no network.
  if (existsSync(join(ROOT, 'vendor/three.min.js'))) await page.route('**/three.min.js', r => r.fulfill({ path: join(ROOT, 'vendor/three.min.js'), contentType: 'text/javascript' }));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.goto(`${base}/${path}?debug`, { timeout: LONG });
  await page.waitForFunction(() => window.__archives && document.querySelector('#lm-loader.done'), null, { timeout: LONG });
}
const state = () => page.evaluate(() => {
  const P = window.__archives.play;
  return { phase: P.phase, cur: P.cur, moves: P.moves.length, hot: !!P.hotseat, msg: document.getElementById('lm-msg').textContent };
});
async function yourTurn(ms = LONG) {
  const t = Date.now(); let s;
  while (Date.now() - t < ms) { s = await state(); if (s.phase === 'over' || (s.phase === 'choose' && s.cur === 0)) return s; await sleep(300); }
  throw new Error('still waiting for a turn: ' + JSON.stringify(s));
}
// (Leaving first, so a test that failed at a table does not leave the next one unable to sit down.)
const sit = id => page.evaluate(id => { const M = window.__archives; M.leaveGame(); M.jump(id); M.startGame(M.STOPS.find(x => x.id === id)); }, id);
const leave = async () => { await page.evaluate(() => window.__archives.leaveGame()); await sleep(800); };
const playAny = () => page.evaluate(() => { const P = window.__archives.play; window.__archives.choose(P.moves[(Math.random() * P.moves.length) | 0]); });
const shot = name => page.screenshot({ path: join(OUT, name + '.png'), timeout: LONG * 3 });

before(async () => {
  server = createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    if (url === '/artifact.html') { // the single-file build, in a page of its own
      res.writeHead(200, { 'content-type': 'text/html' });
      return res.end('<!doctype html><meta charset="utf-8"><body>' + readFileSync(join(ROOT, 'dist/artifact.html'), 'utf8'));
    }
    let f = join(ROOT, url);
    if (f.startsWith(ROOT) && existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html'); // as a host would: the service worker caches ./
    if (!f.startsWith(ROOT) || !existsSync(f)) { res.writeHead(404); return res.end(); }
    // Byte ranges, as any web host serves them: a browser needs them to seek in a piece of music.
    const type = TYPES[extname(f)] || 'application/octet-stream', size = statSync(f).size, r = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (r) {
      const from = r[1] ? +r[1] : 0, to = r[2] ? +r[2] : size - 1;
      res.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${from}-${to}/${size}`, 'content-length': to - from + 1 });
      return createReadStream(f, { start: from, end: to }).pipe(res);
    }
    res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size });
    createReadStream(f).pipe(res);
  }).listen(0);
  base = `http://localhost:${server.address().port}`;
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await open();
});
after(async () => { if (browser) await browser.close(); if (server) server.close(); });

test('the hall loads, and the passport has a stamp for every exhibit', { timeout: LONG }, async () => {
  const n = await page.evaluate(() => {
    document.getElementById('lm-passBtnRail').click();
    return { stamps: document.querySelectorAll('#lm-passport .stamp').length, hidden: document.getElementById('lm-passport').hidden };
  });
  assert.equal(n.hidden, false);
  assert.ok(n.stamps >= 66, `only ${n.stamps} stamps`);
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.getElementById('lm-passport').hidden), true);
});

test('Hall L: the lobby has its own tab and four desks, each opening its panel; the arch leads into Wing I', { timeout: LONG }, async () => {
  const r = await page.evaluate(() => {
    const A = window.__archives, tabs = [...document.querySelectorAll('#lm-wings .wingtab')].map(b => b.textContent);
    const desks = A.STOPS.filter(s => s.desk).map(s => ({ id: s.id, built: !!(s.group && s.group.userData.hit), z: s.group.position.z }));
    const out = { tabs, desks };
    const actions = {};
    for (const s of A.STOPS.filter(x => x.desk)) { A.goStop(A.STOPS.indexOf(s), false); actions[s.id] = [...document.querySelectorAll('#lm-placardActions button')].map(b => b.textContent); }
    out.actions = actions;
    return out;
  });
  assert.deepEqual(r.tabs, ['L', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII']);
  assert.deepEqual(r.desks.map(d => d.id), ['lobby', 'auracle', 'merchanary', 'cardinal'], 'the four desks, in the order you meet them');
  assert.ok(r.desks.every(d => d.built), 'every desk stands in the lobby');
  assert.ok(r.desks.every((d, k) => !k || d.z < r.desks[k - 1].z), 'one after another down the lobby');
  assert.match(r.actions.lobby[0], /Augur/); assert.match(r.actions.auracle[0], /Auracle/); assert.match(r.actions.merchanary[0], /Merchanary/); assert.match(r.actions.cardinal[0], /passport/);
  // The Cardinal opens the passport, which has no column for the lobby: it holds no exhibits.
  await page.evaluate(() => [...document.querySelectorAll('#lm-placardActions button')].find(b => /passport/.test(b.textContent)).click());
  const pass = await page.evaluate(() => { const p = document.getElementById('lm-passport'), out = { open: !p.hidden, cols: [...p.querySelectorAll('.indexwing .r')].map(x => x.textContent) }; document.getElementById('lm-passClose') && document.getElementById('lm-passClose').click(); return out; });
  assert.ok(pass.open, 'the Cardinal opens the passport'); assert.equal(pass.cols[0], 'I', 'the passport starts at Wing I');
});

test('a placard has only its Play button below; print and play is in the lobby vault, unlocked by beating the Scribe', { timeout: LONG }, async () => {
  const r = await page.evaluate(() => {
    const A = window.__archives, was = A.store.best ? Object.assign({}, A.store.best) : undefined, wasPaper = A.store.paper;
    A.goStop(A.STOPS.findIndex(s => s.id === 'ur'), false);
    const actions = [...document.querySelectorAll('#lm-placardActions > *')].map(e => e.textContent);
    const noted = A.STOPS.findIndex(s => s.game && s.note); A.goStop(noted, false);
    const noteLast = document.querySelector('#lm-placardBody').lastElementChild.className;
    A.goStop(A.STOPS.findIndex(s => s.id === 'ur'), false);
    const row = () => [...document.querySelectorAll('#lm-vaultCols li')].find(li => li.textContent.includes(A.STOPS.find(s => s.id === 'ur').title)).firstElementChild;
    A.store.best = {}; A.openVault(true);
    const locked = row().className, basur = document.querySelector('#lm-vaultCols').textContent.includes(A.STOPS.find(s => s.id === 'basur').title);
    A.store.best = { ur: 0 }; A.store.paper = 'letter'; A.openVault(false); A.openVault(true);
    const letter = row().getAttribute('href');
    document.querySelector('#lm-vaultPaper button[data-p="a4"]').click();
    const a4 = row().getAttribute('href');
    A.openVault(false); A.store.best = was; A.store.paper = wasPaper;
    return { actions, noteLast, locked, basur, letter, a4 };
  });
  assert.deepEqual(r.actions, ['Take a seat and play']);
  assert.equal(r.noteLast, 'srcnote', 'the reconstruction and source note comes last in the scroll');
  assert.equal(r.locked, 'vlocked');
  assert.equal(r.basur, false, 'a display has no PDF');
  assert.match(r.letter, /\/print\/ur-letter\.pdf$/); assert.match(r.a4, /\/print\/ur-a4\.pdf$/);
});

test('WASD walks and the arrows look; the controls can swap them for a southpaw', { timeout: LONG }, async () => {
  // A key is held until the view has turned or walked far enough, or ten seconds: on a busy machine the first frames are slow.
  const hold = async key => {
    const c = await at(); await page.keyboard.down(key);
    await page.waitForFunction(c => { const k = window.__archives.cam; return Math.abs(k.yaw - c.yaw) > 0.06 || Math.hypot(k.pos.x - c.x, k.pos.z - c.z) > 0.12; }, c, { timeout: 10000 }).catch(() => {});
    await page.keyboard.up(key); await sleep(150);
  };
  const at = () => page.evaluate(() => { const c = window.__archives.cam; return { z: c.pos.z, x: c.pos.x, yaw: c.yaw }; });
  // Each check starts facing down the open aisle with nothing focused, so a wall or a desk never stops the walk.
  const reset = () => page.evaluate(() => { const A = window.__archives; A.cam.yaw = 0; A.cam.pitch = 0; A.cam.pos.x = 0; A.keys.clear(); document.activeElement && document.activeElement.blur(); });
  await page.evaluate(() => { const A = window.__archives; A.leaveGame(); A.jump('hall'); A.setControls({ keys: 'wasd' }); document.activeElement && document.activeElement.blur(); });
  await reset(); let a = await at(); await hold('ArrowLeft'); let b = await at();
  assert.ok(b.yaw > a.yaw + 0.05 && Math.abs(b.z - a.z) < 0.05, `the left arrow turns: ${JSON.stringify([a, b])}`);
  await reset(); a = await at(); await hold('KeyW'); b = await at();
  assert.ok(Math.hypot(b.x - a.x, b.z - a.z) > 0.1 && Math.abs(b.yaw - a.yaw) < 0.01, 'W walks');
  await page.evaluate(() => window.__archives.setControls({ keys: 'arrows' }));
  await reset(); a = await at(); await hold('KeyA'); b = await at();
  assert.ok(b.yaw > a.yaw + 0.05, 'southpaw: A turns');
  await reset(); a = await at(); await hold('ArrowUp'); b = await at();
  assert.ok(Math.hypot(b.x - a.x, b.z - a.z) > 0.1, 'southpaw: the up arrow walks');
  await page.evaluate(() => window.__archives.setControls({ keys: 'wasd' }));
});

test('the hall draws in few calls: static meshes are merged and far exhibits are culled', { timeout: LONG }, async () => {
  // Before merging, the entrance took about 1,300 draw calls and Wing IV about 1,800.
  const calls = async id => page.evaluate(async id => {
    const M = window.__archives; if (id) M.jump(id);
    await new Promise(r => setTimeout(r, 600)); // the far-exhibit cull runs five times a second
    M.renderer.render(M.scene, M.camera); return M.renderer.info.render.calls;
  }, id);
  const merged = await page.evaluate(() => window.__archives.mergeStats.merged);
  assert.ok(merged > 1000, `only ${merged} meshes merged away`);
  for (const id of ['wing4', 'wing6']) { const n = await calls(id); assert.ok(n < 800, `${n} draw calls at ${id}`); }
});

test('the Pieces chart: a small board for every piece, at the chess and tafl tables', { timeout: LONG * 2 }, async () => {
  // Every named picture is in the Components list, and every chart has something marked.
  const bad = await page.evaluate(() => {
    const A = window.__archives, out = [];
    for (const [id, spec] of Object.entries(A.pieceMoves)) for (const it of spec.items) {
      const C = A.components[id === 'kriegspiel' ? 'chess' : id];
      for (const n of it.pics || (C ? [it.name] : [])) if (!C || !C.items.some(c => c.name === n)) out.push(`${id}: no picture called ${n}`);
      if (!['step', 'slide', 'move', 'take'].some(k => it[k] && it[k].length)) out.push(`${id}: ${it.name} marks nothing`);
    }
    return out;
  });
  assert.deepEqual(bad, []);
  for (const id of ['xiangqi', 'hnefatafl']) {
    await sit(id); await yourTurn();
    const r = await page.evaluate(id => {
      const btn = document.getElementById('lm-piecesBtn'); btn.click();
      const box = document.getElementById('lm-pieces'), n = box.querySelectorAll('.pmlist li').length, boards = box.querySelectorAll('svg.pmboard').length;
      document.getElementById('lm-rulesBtn').click(); // another panel shuts it
      const shut = box.hidden; document.getElementById('lm-rulesBtn').click();
      return { shown: !btn.hidden, n, boards, want: window.__archives.pieceMoves[window.__archives.play.game.id].items.length, shut };
    }, id);
    assert.ok(r.shown, `${id}: the Pieces button shows`);
    assert.equal(r.n, r.want, `${id}: a row for every piece`); assert.equal(r.boards, r.want, `${id}: a board in every row`);
    assert.ok(r.shut, `${id}: opening the rules shuts the chart`);
  }
  await sit('ur'); await sleep(1500);
  assert.equal(await page.evaluate(() => document.getElementById('lm-piecesBtn').hidden), true, 'no Pieces button at a race game');
  await page.evaluate(() => window.__archives.leaveGame());
});

test('xiangqi, janggi and jungle: every piece reads upright to whoever is looking', { timeout: LONG * 2 }, async () => {
  for (const id of ['xiangqi', 'janggi', 'jungle']) {
    await sit(id); await yourTurn();
    const r = await page.evaluate(() => {
      const A = window.__archives, P = A.play, yaws = () => [...new Set(P.ex.pieces.filter(m => m.visible).map(m => +m.rotation.y.toFixed(3)))];
      const near = yaws();
      P.online = { seat: 1 }; P.P.setup(P.ex); const far = yaws(); // the far seat, as online: the same pieces, turned round
      P.online = null; P.P.setup(P.ex);
      return { near, far };
    });
    assert.deepEqual(r.near, [0], `${id}: both sides' pieces face the near seat`);
    assert.deepEqual(r.far, [3.142], `${id}: online, the far seat sees them all face it`);
    await page.evaluate(() => window.__archives.leaveGame());
  }
});

test('chess: the Scribe answers from its worker; Undo, the move list, and a resumed game', { timeout: LONG * 3 }, async () => {
  await sit('newqueen'); await yourTurn();
  for (let k = 0; k < 2; k++) { await playAny(); await sleep(400); await yourTurn(); }
  assert.equal(await page.evaluate(() => window.__archives.scribe.on), true, 'the Scribe is not thinking in a worker');
  assert.ok(await page.evaluate(() => window.__archives.play.halos.size > 0), 'no ring marks the pieces you can move');
  // Hints off: no halos and no rings drawn, though the rings are still there to click; on again brings them back.
  await page.keyboard.press('KeyM'); await sleep(300);
  const off = await page.evaluate(() => { const P = window.__archives.play; return { halos: P.halos.size, drawn: P.rings.filter(r => r.material.visible).length, label: document.getElementById('lm-marksBtn').textContent }; });
  assert.deepEqual(off, { halos: 0, drawn: 0, label: 'Hints: off' });
  await page.evaluate(() => document.getElementById('lm-marksBtn').click()); await sleep(300);
  assert.ok(await page.evaluate(() => window.__archives.play.halos.size > 0), 'hints did not come back on');
  const listed = await page.evaluate(() => { document.getElementById('lm-movesBtn').click(); return [...document.querySelectorAll('#lm-moveList li')].map(li => li.textContent); });
  assert.equal(listed.length, 4, listed.join(' / '));
  assert.match(listed[0], /^1\.You[a-h][1-8][–×][a-h][1-8]/);
  const before = await page.evaluate(() => JSON.stringify(window.__archives.play.game.board || window.__archives.play.game.b));
  await page.evaluate(() => document.getElementById('lm-undoBtn').click()); await sleep(600); await yourTurn();
  const undone = await page.evaluate(() => ({ list: document.querySelectorAll('#lm-moveList li').length, board: JSON.stringify(window.__archives.play.game.board || window.__archives.play.game.b) }));
  assert.equal(undone.list, 2); assert.notEqual(undone.board, before);
  await leave(); await sit('newqueen'); await yourTurn();
  assert.equal(await page.evaluate(() => window.__archives.play.resumed), true, 'the game was not resumed');
  await shot('chess-resumed');
  await leave();
});

test('dots and boxes: played to the end, then replayed move by move', { timeout: LONG * 4 }, async () => {
  await sit('dotsboxes'); let s = await yourTurn();
  for (let k = 0; k < 60 && s.phase !== 'over'; k++) { await playAny(); await sleep(250); s = await yourTurn(); }
  assert.equal(s.phase, 'over');
  await sleep(600);
  const lines = () => page.evaluate(() => { const P = window.__archives.play; return [P.P.ex.pieces.lines.filter(l => l.visible).length, P.game.drawn.filter(Boolean).length]; });
  await page.evaluate(() => document.getElementById('lm-replayBtn').click()); await sleep(400);
  assert.deepEqual(await lines(), [0, 0]);
  await page.evaluate(() => { for (let k = 0; k < 3; k++) [...document.querySelectorAll('#lm-choices button')].find(b => b.getAttribute('aria-label') === 'Next move').click(); });
  assert.deepEqual(await lines(), [3, 3]);
  await page.keyboard.press('ArrowLeft');
  assert.deepEqual(await lines(), [2, 2]);
  await page.keyboard.press('Escape'); await sleep(300);
  assert.equal(await page.evaluate(() => document.getElementById('lm-win').hidden), false);
  await leave();
});

test('ur: pass-and-play, each player throwing for themselves', { timeout: LONG * 2 }, async () => {
  await sit('ur'); await sleep(1500);
  // the Opponent switch beside the board: choosing a friend starts the game again
  await page.evaluate(() => [...document.querySelectorAll('#lm-hud button')].find(b => b.textContent.trim() === 'A friend').click());
  await page.waitForFunction(() => window.__archives.play.hotseat === true, null, { timeout: LONG });
  const seats = new Set();
  for (let k = 0; k < 120 && seats.size < 2; k++) {
    await sleep(300); const s = await state();
    if (s.phase === 'throw') { seats.add(s.cur); await page.evaluate(() => window.__archives.humanThrow()); }
    else if (s.phase === 'choose') await page.evaluate(() => { const P = window.__archives.play; window.__archives.choose(P.moves[0]); });
    else assert.notEqual(s.phase, 'ai', 'the Scribe took a turn in a game against a friend');
  }
  assert.deepEqual([...seats].sort(), [0, 1]);
  await leave();
});

test('snakes: four players, a Scribe and a friend in the seats beyond yours', { timeout: LONG * 2 }, async () => {
  await sit('snakes'); await sleep(1500);
  const click = text => page.evaluate(t => [...document.querySelectorAll('#lm-variant button')].find(b => b.textContent.trim() === t).click(), text);
  await click('4'); // Players: 4; the Scribe takes every other seat until one is given to a friend
  await page.waitForFunction(() => (window.__archives.play.seats || []).length === 4, null, { timeout: LONG });
  await click('Green · Scribe'); // seat 2 to a friend at this screen
  await page.waitForFunction(() => (window.__archives.play.seats || [])[2] === 'friend', null, { timeout: LONG });
  const names = await page.evaluate(() => window.__archives.play.game.names);
  assert.deepEqual(names, ['Red', 'The blue Scribe', 'Green', 'The yellow Scribe'], 'two people at the screen: both named by colour');
  assert.match(await page.evaluate(() => document.getElementById('lm-score').textContent), /Red 0 .* Blue Scribe 0 .* Green 0 .* Yellow Scribe 0/);
  const people = new Set(), scribes = new Set();
  for (let k = 0; k < 400 && (people.size < 2 || scribes.size < 2); k++) {
    await sleep(300); const s = await state();
    if (s.phase === 'throw') { people.add(s.cur); assert.match(s.msg, s.cur ? /^Green's turn/ : /^Red's turn/); await page.evaluate(() => window.__archives.humanThrow()); }
    else if (s.phase === 'choose') await page.evaluate(() => { const P = window.__archives.play; window.__archives.choose(P.moves[0]); });
    else if (s.phase === 'ai') scribes.add(s.cur);
    else if (s.phase === 'over') break;
  }
  assert.deepEqual([...people].sort(), [0, 2], 'you and the friend throw for yourselves');
  assert.deepEqual([...scribes].sort(), [1, 3], 'the Scribe plays blue and yellow');
  await click('2'); // and back to two, where the Opponent row decides
  await page.waitForFunction(() => window.__archives.play.seats === null && window.__archives.play.game.n === 2, null, { timeout: LONG });
  await leave();
});

// A board without dice: Chinese checkers for three, round the star, a friend in one seat and the Scribe in the
// other. Options asks the three questions in turn: how many play, where, and who sits in each seat.
test('chinese checkers: three round the star, a friend and the Scribe', { timeout: LONG * 2 }, async () => {
  await sit('chinese'); await sleep(1500);
  const rows = await page.evaluate(() => [...document.querySelectorAll('#lm-variant span')].map(x => x.textContent));
  assert.ok(['Players', 'Play', 'Opponent'].every(r => rows.includes(r)), `the rows: ${rows}`);
  const click = text => page.evaluate(t => [...document.querySelectorAll('#lm-variant button')].find(b => b.textContent.trim() === t).click(), text);
  await click('3');
  await page.waitForFunction(() => (window.__archives.play.seats || []).length === 3, null, { timeout: LONG });
  await click('Purple · Scribe');
  await page.waitForFunction(() => (window.__archives.play.seats || [])[1] === 'friend', null, { timeout: LONG });
  assert.deepEqual(await page.evaluate(() => window.__archives.play.game.names), ['Red', 'Purple', 'The green Scribe']);
  const people = new Set(), scribes = new Set();
  for (let k = 0; k < 300 && (people.size < 2 || !scribes.size); k++) {
    await sleep(300); const s = await state();
    if (s.phase === 'choose') { people.add(s.cur); await page.evaluate(() => { const P = window.__archives.play; window.__archives.choose(P.moves[0]); }); }
    else if (s.phase === 'ai') scribes.add(s.cur);
  }
  assert.deepEqual([...people].sort(), [0, 1], 'red and purple move for themselves');
  assert.deepEqual([...scribes], [2], 'the Scribe plays green');
  await click('2'); // back to two, facing each other
  await page.waitForFunction(() => window.__archives.play.seats === null && window.__archives.play.game.n === 2, null, { timeout: LONG });
  await leave();
});

// A card table at one screen with a friend: before each turn a screen covers the table while the device changes
// hands, and only then is the next player's hand shown, every message written for that player.
test('touring: a Go and miles are played where they belong, and every one of the hundred cards is on the table', { timeout: LONG * 2 }, async () => {
  await sit('touring'); await sleep(2000);
  const G = () => page.evaluate(() => { const T = window.__archives.GAMES.touring, P = window.__archives.PRES.touring; return { me: T.toMove, need: T.need.slice(), trip: T.trip.map(t => t.length), battle: T.battle.map(b => b.length), over: !!T.over, meshes: P.mesh.size, moves: window.__archives.play.moves.map(m => m.kind), score: document.getElementById('lm-score').textContent }; });
  let s = await G();
  assert.equal(s.meshes, 100, 'a hundred cards laid out');
  assert.match(s.score, /miles of 50/);
  // Play your turns as the Scribe would, waiting for the Scribe between: a dozen of them, and on until a Go has been
  // played (with 15 Gos in the hundred, about 1 deal in 30 brings neither player one in a dozen turns each).
  for (let k = 0; k < 40 && !(s = await G()).over && (k < 12 || !(s.battle[0] + s.battle[1])); k++) {
    await page.waitForFunction(() => { const T = window.__archives.GAMES.touring; return T.over || (T.toMove === 0 && window.__archives.play.moves.length); }, null, { timeout: LONG });
    await page.evaluate(async () => { const M = window.__archives, T = M.GAMES.touring; if (T.over) return; for (const m of T.aiPlan()) await M.choose(Object.assign({}, m, { pl: 0 })); });
    await sleep(900);
  }
  s = await G();
  assert.equal(s.meshes, 100, 'still a hundred cards');
  assert.ok(s.battle[0] + s.battle[1] > 0, `a Go or a delay was played (${JSON.stringify(s)})`);
  await leave();
});

test('touring for three, four and six: every hand and every car on the table, and a delay rung on the car it stops', { timeout: LONG * 3 }, async () => {
  for (const n of [3, 4, 6]) {
    await sit('touring'); await sleep(1500);
    await page.evaluate(n => document.querySelector(`#lm-variant [aria-label="${n} players"]`).click(), n); await sleep(2500);
    const s = await page.evaluate(() => {
      const M = window.__archives, T = M.GAMES.touring, P = M.PRES.touring;
      const rows = T.carList().map(k => P.rowOf(k)), spots = new Set(rows.map(r => `${r.battle},${r.z}`));
      const hands = new Set(T.seatList().map(p => P.handAt(p).slice(0, 2).join(',')));
      return { n: T.n, cars: T.cars, meshes: P.mesh.size, rows: spots.size, hands: hands.size, score: document.getElementById('lm-score').textContent, ring: P.ringFor({ on: T.cars - 1 }) && P.ringFor({ on: T.cars - 1 }).toArray() };
    });
    assert.equal(s.n, n); assert.equal(s.cars, n === 3 ? 3 : n / 2, `${n}: a car each, or one for each pair`);
    assert.equal(s.meshes, 100, `${n}: a hundred cards laid out`); assert.equal(s.rows, s.cars, `${n}: a row for every car`); assert.equal(s.hands, n, `${n}: a place for every hand`);
    assert.ok(s.ring, `${n}: a delay can be rung on a car`);
    if (n === 4) assert.match(s.score, /You and North/);
    // A few turns as the Scribe would play them.
    for (let k = 0; k < 4; k++) {
      await page.waitForFunction(() => { const T = window.__archives.GAMES.touring; return T.over || (T.toMove === 0 && window.__archives.play.moves.length); }, null, { timeout: LONG });
      await page.evaluate(async () => { const M = window.__archives, T = M.GAMES.touring; if (T.over) return; for (const m of T.aiPlan()) await M.choose(Object.assign({}, m, { pl: 0 })); });
      await sleep(600);
    }
    assert.equal(await page.evaluate(() => window.__archives.PRES.touring.mesh.size), 100, `${n}: still a hundred cards`);
    await page.evaluate(() => document.querySelector('#lm-variant [aria-label="2 players"]').click()); await sleep(1500); // back to two for the other tests
    await leave();
  }
});

test('throws: shown beside the message, and Zohn Ahl\'s own staves turn in place to show the throw', { timeout: LONG * 2 }, async () => {
  for (const id of ['ur', 'zohnahl']) try {
    await sit(id); await sleep(1500);
    await page.waitForFunction(() => window.__archives.play.phase === 'throw', null, { timeout: LONG });
    const before = await page.evaluate(() => (window.__archives.play.P.staves || []).map(m => m.position.toArray()));
    await page.evaluate(() => document.getElementById('lm-throwBtn').click());
    // The bar and the staves are read together, at a moment the bar is still. (The Scribe may already be throwing
    // after you, at Zohn Ahl when your awl had one move only, so the throw read is whichever was shown last, and the
    // staves are checked against the bar, which always shows the same throw.)
    const g2 = await (await page.waitForFunction(() => {
      const M = window.__archives, bar = document.getElementById('lm-dice');
      if (!M.play.roll || M.play.phase === 'rolling' || bar.classList.contains('shake')) return false;
      const svgs = [...bar.querySelectorAll('svg')];
      // At Zohn Ahl a marked stave is drawn pale with its groove (two shapes); an unmarked one dark (one shape).
      const marks = svgs.map(v => (v.children.length > 1 ? 1 : 0));
      // A stave's flat side is its local +y: up when the face thrown is marked.
      const staves = (M.play.P.staves || []).map(m => { const u = new THREE.Vector3(0, 1, 0).applyQuaternion(m.quaternion); return u.y > 0.9 ? 1 : u.y < -0.9 ? 0 : -1; });
      return { faces: M.play.roll.faces.length, shown: bar.hidden ? -1 : svgs.length, marks, staves, at: (M.play.P.staves || []).map(m => m.position.toArray()) };
    }, null, { timeout: LONG, polling: 50 })).jsonValue();
    assert.equal(g2.shown, g2.faces, `${id}: the bar shows one piece for each face thrown (${JSON.stringify(g2)})`);
    if (id === 'zohnahl') {
      assert.deepEqual(g2.staves, g2.marks, 'the staves show the throw in the bar');
      g2.at.forEach((p, k) => assert.ok(Math.hypot(p[0] - before[k][0], p[2] - before[k][2]) < 0.01, 'a stave stays on the ahl stone'));
    }
  } finally { await leave(); }
});

test('gin: pass the device, each hand shown only to its player', { timeout: LONG * 2 }, async () => {
  await sit('gin'); await sleep(1500);
  const click = text => page.evaluate(t => [...document.querySelectorAll('#lm-variant button')].find(b => b.textContent.trim() === t).click(), text);
  await click('A friend');
  await page.waitForFunction(() => window.__archives.play.hotseat, null, { timeout: LONG });
  let handoffs = 0; const seen = new Set();
  for (let k = 0; k < 300 && (handoffs < 2 || seen.size < 2); k++) {
    await sleep(300);
    const s = await page.evaluate(() => { const P = window.__archives.play; return { phase: P.phase, cur: P.cur, view: P.view, covered: !document.getElementById('lm-handoff').hidden, msg: document.getElementById('lm-msg').textContent }; });
    if (s.phase === 'handoff') { assert.ok(s.covered, 'the table is covered'); handoffs++; await page.evaluate(() => document.getElementById('lm-handoffBtn').click()); continue; }
    if (s.phase === 'choose') {
      assert.equal(s.view, s.cur, 'the hand shown is the hand of the player to move');
      assert.match(s.msg, /^Your turn/, 'every message is written for the player holding the device');
      seen.add(s.cur);
      await page.evaluate(() => { const P = window.__archives.play; window.__archives.choose(P.moves[0]); });
    }
  }
  assert.ok(handoffs >= 2, `the device changed hands (${handoffs})`);
  assert.deepEqual([...seen].sort(), [0, 1]);
  await click('The Scribe');
  await page.waitForFunction(() => !window.__archives.play.hotseat && window.__archives.play.view === 0, null, { timeout: LONG });
  await leave();
});

// Chaturaji, an open board for four: a friend may take any army at this screen and throws for it.
test('chaturaji: a friend takes the black army at this screen', { timeout: LONG * 2 }, async () => {
  await sit('chaturaji'); await sleep(1500);
  const click = text => page.evaluate(t => [...document.querySelectorAll('#lm-variant button')].find(b => b.textContent.trim() === t).click(), text);
  await click('Black · Scribe');
  await page.waitForFunction(() => (window.__archives.play.seats || [])[1] === 'friend' && window.__archives.play.game.people, null, { timeout: LONG });
  const seen = new Set();
  for (let k = 0; k < 300 && !seen.has(1); k++) {
    await sleep(300); const s = await state();
    if (s.phase === 'throw') { seen.add(s.cur); await page.evaluate(() => window.__archives.humanThrow()); }
    else if (s.phase === 'choose') { seen.add(s.cur); await page.evaluate(() => { const P = window.__archives.play; window.__archives.choose(P.moves[0]); }); }
  }
  assert.ok(seen.has(0) && seen.has(1), `yellow and black play at this screen (${[...seen]})`);
  await click('Black · friend'); // the Scribe takes the army back: the game as it always was
  await page.waitForFunction(() => window.__archives.play.seats === null && !window.__archives.play.game.people, null, { timeout: LONG });
  await leave();
});

test('shogi: the rules open a components list, each piece pictured and named in both languages', { timeout: LONG * 2 }, async () => {
  await sit('shogi'); await sleep(1500);
  const got = await page.evaluate(() => {
    const rb = document.getElementById('lm-rulesBtn'); if (document.getElementById('lm-rules').hidden) rb.click(); document.getElementById('lm-componentsBtn').click();
    const r = document.getElementById('lm-rules'), li = [...r.querySelectorAll('.cplist li')];
    return { shown: !r.hidden, n: li.length, pics: li.filter(x => x.querySelector('.cpimg')).length, text: r.textContent, focus: document.activeElement === r.querySelector('h3') };
  });
  assert.ok(got.shown && got.n === 8 && got.pics === 8, `eight kinds of piece, each with a picture (${got.n}, ${got.pics})`);
  assert.match(got.text, /Pawn ×9/); assert.match(got.text, /歩兵 fuhyō/); assert.ok(got.focus, 'the heading takes the focus');
  const back = await page.evaluate(() => { [...document.querySelectorAll('#lm-rules .hudbtn')].find(b => b.textContent === 'Back to the rules').click(); return document.getElementById('lm-rules').textContent; });
  assert.match(back, /How to play Shogi/);
  await leave();
});

test('shogi: the Labels switch redraws the pieces in English and back, and the exhibit leaves in kanji', { timeout: LONG * 2 }, async () => {
  const onShow = () => page.evaluate(() => { const ex = window.__archives.STOPS.find(x => x.id === 'shogi'); let n = 0; ex.group.traverse(o => { const m = o.material; if (m && !Array.isArray(m) && m.map && m.map.image && m.map.image.width === 128 && m.map.image.height === 128 && o.geometry && o.geometry.type === 'PlaneGeometry') n++; }); return n; });
  const shown = await onShow();
  await sit('shogi'); await sleep(1500);
  // English faces are drawn at 128 pixels, the kanji at 64: count the label faces of each size on the table.
  const sizes = () => page.evaluate(() => { const n = { 64: 0, 128: 0 }; window.__archives.play.ex.group.traverse(o => { const m = o.material; if (m && !Array.isArray(m) && m.map && m.map.image && o.geometry && o.geometry.type === 'PlaneGeometry' && m.map.image.height === m.map.image.width && n[m.map.image.width] !== undefined && o.parent && o.parent.visible) n[m.map.image.width]++; }); return n; });
  const click = t => page.evaluate(t => [...document.querySelectorAll('#lm-variant button')].find(b => b.textContent === t).click(), t);
  const before = await sizes();
  assert.ok(before[64] >= 40, `forty kanji faces to start (${JSON.stringify(before)})`);
  await click('English'); await sleep(300);
  const en = await sizes();
  assert.ok(en[64] === 0 && en[128] === before[128] + before[64], `every face in English (${JSON.stringify(en)})`);
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('#lm-variant button')].find(b => b.textContent === 'English').getAttribute('aria-pressed')), 'true');
  await click('Original'); await sleep(300);
  assert.deepEqual(await sizes(), before, 'and back to kanji');
  await click('English'); await sleep(300);
  await leave();
  assert.equal(await onShow(), shown, 'the exhibit on display is back in kanji');
  await sit('shogi'); await sleep(1500); // the choice is kept for the table; put it back for the tests that follow
  assert.equal((await sizes())[64], 0, 'English again on sitting down');
  await click('Original'); await leave();
});

// No screenshot here: a software-rendered frame of Bao's sixty-four seeds took from one to five minutes to capture, depending on the machine's load.
test('bao: the guide opens a first game', { timeout: LONG * 2 }, async t => {
  let t0 = Date.now(); const lap = n => { t.diagnostic(`${n} ${((Date.now() - t0) / 1000).toFixed(1)} s`); t0 = Date.now(); }; // timings, to see a slow step in CI
  await sit('bao'); lap('sit'); await yourTurn(); lap('turn');
  t.diagnostic('scene objects ' + await page.evaluate(() => { let n = 0; window.__archives.play.ex.group.parent.traverse(() => n++); return n; }));
  const note = await page.evaluate(() => document.getElementById('lm-coach').hidden ? '' : document.getElementById('lm-coachText').textContent);
  assert.match(note, /seed/);
  await page.evaluate(() => document.getElementById('lm-coachOff').click());
  assert.equal(await page.evaluate(() => document.getElementById('lm-coach').hidden), true);
  await leave();
});

test('scopa: the Pack switch redraws the cards in place, and a hand goes on', { timeout: LONG * 2 }, async () => {
  await sit('scopa'); await yourTurn();
  const faces = () => page.evaluate(() => window.__archives.PRES.scopa.cards.map(m => m.userData.mats[0].map.uuid).join());
  const before = await faces(), moves = await page.evaluate(() => window.__archives.play.moves.length);
  const pack = await page.evaluate(() => [...document.querySelectorAll('#lm-variant button')].filter(b => ['French', 'German', 'Swiss', 'Latin'].includes(b.textContent)).map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')));
  assert.deepEqual(pack, ['French', 'German', 'Swiss', 'Latin*']);
  await page.evaluate(() => [...document.querySelectorAll('#lm-variant button')].find(b => b.textContent === 'French').click()); await sleep(500);
  assert.notEqual(await faces(), before, 'the cards were not redrawn');
  assert.equal(await page.evaluate(() => window.__archives.play.moves.length), moves, 'switching the pack restarted the hand');
  assert.doesNotMatch(await page.evaluate(() => document.getElementById('lm-rules').textContent + document.getElementById('lm-msg').textContent), /\b(swords|batons)\b/);
  // The scoring chart opens beside the score, drawn with the table's own cards, in the pack now chosen.
  await page.evaluate(() => document.getElementById('lm-scoringBtn').click()); await sleep(300);
  const chart = await page.evaluate(() => ({ shown: !document.getElementById('lm-scoring').hidden, thumbs: document.querySelectorAll('#lm-scoring canvas.scthumb').length, text: document.getElementById('lm-scoring').textContent }));
  assert.ok(chart.shown && chart.thumbs >= 8, 'the scoring chart did not open with its cards');
  assert.match(chart.text, /Settebello/); assert.doesNotMatch(chart.text, /\b(swords|batons)\b/);
  await page.evaluate(() => document.getElementById('lm-scoringBtn').click());
  await playAny(); await sleep(400); await yourTurn();
  await page.evaluate(() => [...document.querySelectorAll('#lm-variant button')].find(b => b.textContent === 'Latin').click());
  await leave();
});

test('scoring charts: Ur\'s pictures each throw of the pyramids, and Euchre draws its bowers in the deal\'s trumps', { timeout: LONG * 2 }, async () => {
  const open = () => page.evaluate(() => { document.getElementById('lm-scoringBtn').click(); const box = document.getElementById('lm-scoring');
    return { shown: !box.hidden, text: box.textContent, thumbs: [...box.querySelectorAll('canvas.scthumb')].map(c => [parseFloat(c.style.width), parseFloat(c.style.height)]) }; });
  await sit('ur'); await sleep(2500);
  const ur = await open();
  assert.ok(ur.shown, 'no scoring chart at Ur');
  assert.equal(ur.thumbs.length, 5, 'Ur\'s chart should picture its five throws, 0 to 4');
  assert.ok(ur.thumbs.every(([w, h]) => w > h * 2), 'a throw should be pictured as four pyramids side by side');
  assert.match(ur.text, /rosette/);
  await leave();
  await sit('euchre'); await sleep(2500);
  const eu = await open();
  assert.ok(eu.shown && eu.thumbs.length >= 8, 'Euchre\'s chart did not open with its cards');
  assert.match(eu.text, /right bower/); assert.match(eu.text, /Trumps (this deal|are shown as)/);
  const T = await page.evaluate(() => { const g = window.__archives.play.game; return g.trump >= 0 ? g.trump : 1; });
  // The second picture is the right bower: the jack of trumps, drawn from the table's own face.
  const same = await page.evaluate(T => { const c = document.querySelectorAll('#lm-scoring canvas.scthumb')[1], img = window.__archives.crFace(T * 13 + 10).image;
    const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(img, 0, 0, d.width, d.height);
    const a = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, b = d.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let diff = 0; for (let i = 0; i < a.length; i++) diff += Math.abs(a[i] - b[i]); return diff / a.length; }, T);
  assert.ok(same < 2, `the right bower is not the jack of trumps (${same})`);
  await leave();
});

test('patience: a table with no Scribe, where a move can be taken back', { timeout: LONG * 2 }, async () => {
  await sit('patience'); await yourTurn();
  assert.equal(await page.evaluate(() => document.getElementById('lm-level').hidden), true, 'a Scribe level at a solo table');
  assert.ok(await page.evaluate(() => window.__archives.play.moves.some(m => m.kind === 'giveup')), 'no way to give up');
  const before = await page.evaluate(() => JSON.stringify([window.__archives.play.game.tab, window.__archives.play.game.waste]));
  await page.evaluate(() => { const P = window.__archives.play; window.__archives.choose(P.moves.find(m => m.kind === 'draw') || P.moves[0]); });
  await sleep(500); await yourTurn();
  assert.notEqual(await page.evaluate(() => JSON.stringify([window.__archives.play.game.tab, window.__archives.play.game.waste])), before);
  await page.evaluate(() => document.getElementById('lm-undoBtn').click()); await sleep(600); await yourTurn();
  assert.equal(await page.evaluate(() => JSON.stringify([window.__archives.play.game.tab, window.__archives.play.game.waste])), before, 'Undo did not take the move back');
  await leave();
});

test('cassino: a card with several plays offers them as buttons, and Another card puts it back', { timeout: LONG * 2 }, async () => {
  await sit('cassino'); await yourTurn();
  const picked = await page.evaluate(() => { const P = window.__archives.play, m = P.moves.find(x => x.kind === 'pick'); if (m) window.__archives.choose(m); return !!m; });
  if (picked) {
    await sleep(500); await yourTurn();
    const labels = await page.evaluate(() => [...document.querySelectorAll('#lm-choices button')].map(b => b.textContent));
    assert.ok(labels.includes('Another card'), labels.join(' / '));
    assert.ok(labels.some(l => /^(Trail|Take|Build)/.test(l)), labels.join(' / '));
    await page.evaluate(() => [...document.querySelectorAll('#lm-choices button')].find(b => b.textContent === 'Another card').click());
    await sleep(500); await yourTurn();
    assert.equal(await page.evaluate(() => window.__archives.play.game.stage), 'pick');
  }
  await leave();
});

test('faro: a check placed on the layout, a turn dealt, and the bets settled', { timeout: LONG * 2 }, async () => {
  await sit('faro'); await yourTurn();
  const ok = await page.evaluate(() => { const P = window.__archives.play; return P.moves.filter(m => m.kind === 'bet').every(m => P.P.meshesFor(m)[0]); });
  assert.ok(ok, 'every rank on the layout can be clicked');
  await page.evaluate(() => { const P = window.__archives.play; window.__archives.choose(P.moves.find(m => m.kind === 'bet')); });
  await sleep(300); await yourTurn();
  assert.equal(await page.evaluate(() => window.__archives.play.game.checks[0]), 49);
  await page.evaluate(() => { const P = window.__archives.play; window.__archives.choose(P.moves.find(m => m.kind === 'deal')); });
  await sleep(800); await yourTurn();
  const g = await page.evaluate(() => { const G = window.__archives.play.game; return { turn: G.turnNo, total: G.checks[0] + G.staked(0), out: G.out.length }; });
  assert.equal(g.turn, 1); assert.equal(g.out, 3); assert.ok(g.total >= 48 && g.total <= 51, JSON.stringify(g));
  await leave();
});

test('bridge: a bid is a level, then a strain; Back returns to the auction', { timeout: LONG * 2 }, async () => {
  await sit('bridge'); await yourTurn();
  const need = await page.evaluate(() => window.__archives.play.game.need);
  if (need === 'auction') {
    await page.evaluate(() => { const P = window.__archives.play; window.__archives.choose(P.moves.find(m => m.kind === 'level')); });
    await sleep(400); await yourTurn();
    const labels = await page.evaluate(() => [...document.querySelectorAll('#lm-choices button')].map(b => b.textContent));
    assert.ok(labels.includes('Back') && labels.some(l => /NT$/.test(l)), labels.join(' / '));
    await page.evaluate(() => [...document.querySelectorAll('#lm-choices button')].find(b => b.textContent === 'Back').click());
    await sleep(400); await yourTurn();
    const again = await page.evaluate(() => [...document.querySelectorAll('#lm-choices button')].map(b => b.textContent));
    assert.ok(again.includes('Pass'), again.join(' / '));
    await page.evaluate(() => [...document.querySelectorAll('#lm-choices button')].find(b => b.textContent === 'Pass').click());
    await sleep(600); await yourTurn();
  }
  await leave();
});

test('new tables: Puluc throws its kernels, Salvo fires from the sheet, Poker deals and bets; each with its chart', { timeout: LONG * 3 }, async () => {
  const chart = () => page.evaluate(() => { document.getElementById('lm-scoringBtn').click(); const box = document.getElementById('lm-scoring'); const n = box.querySelectorAll('canvas.scthumb').length; box.querySelector('button') && box.querySelector('button').click(); return n; });
  const pick = kind => page.evaluate(k => { const M = window.__archives, P = M.play; const m = P.moves.find(x => !k || x.kind === k); M.choose(m); return m; }, kind);
  // Puluc: a throw of four kernels in the bar, then a stone brought out of the house.
  await sit('puluc'); await sleep(1500);
  await page.waitForFunction(() => window.__archives.play.phase === 'throw', null, { timeout: LONG });
  await page.evaluate(() => window.__archives.humanThrow());
  await page.waitForFunction(() => ['choose', 'ai'].includes(window.__archives.play.phase), null, { timeout: LONG });
  assert.equal(await page.evaluate(() => document.querySelectorAll('#lm-dice svg').length), 4, 'four kernels');
  if ((await state()).phase === 'choose') { const m = await pick('enter'); assert.equal(m.kind, 'enter'); await page.waitForFunction(() => window.__archives.play.game.pc.some(p => p.pl === 0 && p.at === 'board'), null, { timeout: LONG }); }
  assert.equal(await chart(), 5, 'the five throws');
  await leave();
  // Salvo: ready, the Scribe sets out, a shot fired at the enemy's waters.
  await sit('salvo'); await sleep(1500);
  await page.waitForFunction(() => window.__archives.play.phase === 'choose', null, { timeout: LONG });
  await pick('ready');
  await page.waitForFunction(() => window.__archives.play.game.stage === 'fire' && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  assert.equal(await page.evaluate(() => window.__archives.play.moves.length), 100, 'any square of the other sea');
  const shot = await pick('shot');
  await page.waitForFunction(q => window.__archives.play.game.shots[0].some(s => s.q === q), shot.q, { timeout: LONG });
  assert.equal(await chart(), 4, 'the four kinds of ship');
  // Its rule under Options: Finish the round, on by default; turned off, the game starts again without it.
  const toggle = label => page.evaluate(l => { const b = [...document.querySelectorAll('#lm-variant button')].find(x => x.textContent.startsWith(l)); if (!b) return null; const t = b.textContent; b.click(); return t; }, label);
  assert.equal(await toggle('Finish the round'), 'Finish the round: on');
  await page.waitForFunction(() => window.__archives.play.game.finishRound === false && window.__archives.play.game.stage === 'setup', null, { timeout: LONG });
  assert.equal(await toggle('Finish the round'), 'Finish the round: off');
  await page.waitForFunction(() => window.__archives.play.game.finishRound === true, null, { timeout: LONG });
  await leave();
  // Poker: four players, an ante each, then a bet or a check when it comes round.
  await sit('poker'); await sleep(1500);
  assert.deepEqual(await page.evaluate(() => window.__archives.play.game.purse), [49, 49, 49, 49]);
  await page.waitForFunction(() => window.__archives.play.phase === 'choose' && window.__archives.play.cur === 0, null, { timeout: LONG * 2 });
  const kinds = await page.evaluate(() => window.__archives.play.moves.map(m => m.kind));
  assert.ok(['fold', 'check', 'mark', 'next'].some(k => kinds.includes(k)), kinds.join()); // (next, when everyone before you folded and the pot is already won)
  assert.equal(await chart(), 45, 'nine hands of five cards');
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('#lm-variant button')].map(b => b.textContent).filter(t => /Draw up to five|Bets of 5/.test(t))), ['Draw up to five: off', 'Bets of 5 and 10: off']);
  await leave();
});

test('a table left during the glide to it does not begin its first turn at the next table', { timeout: LONG * 2 }, async () => {
  // Sit at Salvo and, before the camera has finished gliding to it, at Poker. Salvo's start must not go on, once
  // its glide ends, to begin a turn on Poker's game: that offered you an empty choice at Poker, in another seat's turn.
  await page.evaluate(() => { const M = window.__archives; M.leaveGame(); M.jump('salvo'); M.startGame(M.STOPS.find(x => x.id === 'salvo')); });
  await sleep(200);
  await sit('poker');
  for (let k = 0; k < 12; k++) {
    const st = await page.evaluate(() => { const P = window.__archives.play, G = P.game; return { phase: P.phase, cur: P.cur, n: P.moves.length, legal: G.legal(0).length, id: G.id }; });
    assert.equal(st.id, 'poker');
    if (st.phase === 'choose') { assert.ok(st.n > 0 && st.legal > 0, JSON.stringify(st)); }
    await sleep(500);
  }
  await leave();
});

test('newer tables: Mehen runs the coils, Surakarta captures round a loop, Vingt-et-un stakes; each with its chart', { timeout: LONG * 3 }, async () => {
  const chart = () => page.evaluate(() => { document.getElementById('lm-scoringBtn').click(); const box = document.getElementById('lm-scoring'); const n = box.querySelectorAll('canvas.scthumb').length; box.querySelector('button') && box.querySelector('button').click(); return n; });
  // Mehen: four sticks in the bar, then a marble brought onto the tail.
  await sit('mehen'); await sleep(1500);
  await page.waitForFunction(() => window.__archives.play.phase === 'throw', null, { timeout: LONG });
  await page.evaluate(() => window.__archives.humanThrow());
  await page.waitForFunction(() => ['choose', 'ai'].includes(window.__archives.play.phase), null, { timeout: LONG });
  assert.equal(await page.evaluate(() => document.querySelectorAll('#lm-dice svg').length), 4, 'four sticks');
  if ((await state()).phase === 'choose') {
    const m = await page.evaluate(() => { const M = window.__archives, P = M.play, m = P.moves[0]; M.choose(m); return m; });
    assert.equal(m.kind, 'enter');
    await page.waitForFunction(() => window.__archives.play.game.pos[0].some(p => p > 0), null, { timeout: LONG });
  }
  assert.equal(await chart(), 5, 'the five throws');
  assert.ok(/reconstruction of our own/.test(await page.evaluate(() => window.__archives.play.game.rules[0])), 'the rules say whose reconstruction');
  await leave();
  // Surakarta: a capture round the small loop, from a position set out for it.
  await sit('surakarta'); await sleep(1500);
  await yourTurn();
  await page.evaluate(() => { const M = window.__archives, P = M.play, G = P.game; G.b.fill(0); for (const i of [6, 2, 3, 14]) G.b[i] = 1; for (const i of [4, 28, 33]) G.b[i] = 2; P.P.setup(P.ex); P.moves = G.legal(0); });
  const cap = await page.evaluate(() => { const M = window.__archives, P = M.play, m = P.moves.find(x => x.caps && x.from === 6 && x.to === 4); M.choose(m); return m; });
  assert.deepEqual(cap.route, [7, 8, 9, 10, 11, -1, 4], 'along row 1 and round the loop');
  await page.waitForFunction(() => window.__archives.play.game.count(1) === 2, null, { timeout: LONG }); // (the Scribe may take it back at once)
  await leave();
  // Vingt-et-un: four players with 50 chips; stakes, then cards; its chart and its rule under Options.
  await sit('vingtun'); await sleep(1500);
  await yourTurn(LONG * 2);
  const kinds = await page.evaluate(() => window.__archives.play.moves.map(m => m.kind));
  assert.ok(kinds.every(k => ['stake', 'stand', 'draw', 'next'].includes(k)), kinds.join());
  assert.equal(await page.evaluate(() => window.__archives.play.game.purse.reduce((a, b) => a + b, 0)), 200);
  assert.equal(await chart(), 12, 'the cards that count, and what is paid');
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('#lm-variant button')].map(b => b.textContent).filter(t => /Natural takes the bank/.test(t))), ['Natural takes the bank: on']);
  await leave();
});

test('newest tables: Liubo throws six sticks, Peg Solitaire jumps and undoes, Liar\'s Dice bids and lifts the cups', { timeout: LONG * 3 }, async () => {
  const chart = () => page.evaluate(() => { document.getElementById('lm-scoringBtn').click(); const box = document.getElementById('lm-scoring'); const n = box.querySelectorAll('canvas.scthumb').length; box.querySelector('button') && box.querySelector('button').click(); return n; });
  // Liubo: six sticks in the bar, then a piece brought onto your T.
  await sit('liubo'); await sleep(1500);
  await page.waitForFunction(() => window.__archives.play.phase === 'throw', null, { timeout: LONG });
  assert.equal(await page.evaluate(() => document.querySelectorAll('#lm-dice svg').length), 6, 'six sticks before the first throw');
  await page.evaluate(() => window.__archives.humanThrow());
  await page.waitForFunction(() => ['choose', 'ai'].includes(window.__archives.play.phase), null, { timeout: LONG });
  assert.equal(await page.evaluate(() => document.querySelectorAll('#lm-dice svg').length), 6, 'six sticks thrown');
  if ((await state()).phase === 'choose') {
    const m = await page.evaluate(() => { const M = window.__archives, P = M.play, m = P.moves[0]; M.choose(m); return m; });
    assert.equal(m.kind, 'enter');
    await page.waitForFunction(() => window.__archives.play.game.pc[0].some(p => p.at >= 0), null, { timeout: LONG });
  }
  assert.equal(await chart(), 7, 'the seven throws');
  assert.ok(/reconstruction of our own/.test(await page.evaluate(() => window.__archives.play.game.rules[0])), 'the rules say whose reconstruction');
  await leave();
  // Peg Solitaire: one jump, the peg taken laid in the groove; Undo puts it back; Hint offers a jump.
  await sit('pegs'); await sleep(1500);
  await yourTurn();
  await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.kind === 'jump')); });
  await page.waitForFunction(() => window.__archives.play.game.left === 31 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  await page.evaluate(() => document.getElementById('lm-undoBtn').click()); await sleep(600); await yourTurn();
  assert.equal(await page.evaluate(() => window.__archives.play.game.left), 32, 'Undo puts the peg back');
  assert.ok(await page.evaluate(() => !document.getElementById('lm-hintBtn').hidden && !document.getElementById('lm-hintBtn').disabled), 'Hint is offered');
  await leave();
  // Liar's Dice: four players with five dice each; a bid, then Dudo when it comes round, and every cup lifted.
  await sit('dudo'); await sleep(1500);
  assert.deepEqual(await page.evaluate(() => window.__archives.play.game.count), [5, 5, 5, 5]);
  assert.equal(await chart(), 6, 'the dice of the bidding chart');
  for (let k = 0; k < 30; k++) {
    await yourTurn(LONG * 2);
    const st = await page.evaluate(() => { const M = window.__archives, P = M.play, G = P.game; if (G.stage === 'next') return 'next'; const d = P.moves.find(m => m.kind === 'dudo'); M.choose(d || P.moves.find(m => m.kind === 'bid')); return d ? 'dudo' : 'bid'; });
    if (st !== 'bid') break;
    await sleep(500);
  }
  await page.waitForFunction(() => window.__archives.play.game.stage === 'next' && window.__archives.play.phase === 'choose', null, { timeout: LONG * 2 });
  assert.equal(await page.evaluate(() => window.__archives.play.game.count.reduce((a, b) => a + b, 0)), 19, 'one die lost');
  assert.ok(await page.evaluate(() => window.__archives.play.P.cups.slice(0, 4).every(c => !c.visible || c.position.distanceTo(window.__archives.play.P.cupUp(window.__archives.play.P.cups.indexOf(c))) < 1e-3)), 'every cup lifted');
  await leave();
});

test('Wing VII: Nim, Kayles, Sim, Noughts and Crosses, Tangram, the Icosian Game, Sprouts, the Tower of Hanoi and the Fifteen Puzzle', { timeout: LONG * 3 }, async () => {
  // Wing VII: a counter taken at Nim goes to the dish, and the Scribe answers; a pin falls at Kayles; a line is drawn at Sim;
  // the Tower of Hanoi counts a move against the fewest; the Fifteen Puzzle slides a block into the gap, and Undo slides it back.
  await sit('nim'); await sleep(1500); await yourTurn();
  await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.heap === 2 && m.take === 2)); });
  await page.waitForFunction(() => window.__archives.play.game.total <= 9 && window.__archives.play.phase === 'choose' && window.__archives.play.cur === 0, null, { timeout: LONG });
  assert.equal(await page.evaluate(() => window.__archives.play.ex.pieces.length), 12, 'every counter is on the table, in a heap or the dish');
  await leave();
  await sit('kayles'); await sleep(1500); await yourTurn();
  assert.equal(await page.evaluate(() => window.__archives.play.game.standing), 12, 'Dudeney\'s row: the second pin down');
  await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.at === 5 && !m.two)); });
  await page.waitForFunction(() => window.__archives.play.game.standing <= 10 && window.__archives.play.cur === 0 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  await leave();
  await sit('sim'); await sleep(1500); await yourTurn();
  assert.equal(await page.evaluate(() => window.__archives.play.rings.length), 15, 'a ring on every line');
  await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves[0]); });
  await page.waitForFunction(() => window.__archives.play.game.by.filter(p => p >= 0).length === 2 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  await leave();
  // The games everybody knows: a cross and a nought.
  await sit('noughts'); await sleep(1500); await yourTurn();
  await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.to === 4)); });
  await page.waitForFunction(() => window.__archives.play.game.turns === 2 && window.__archives.play.phase === 'choose' && window.__archives.play.cur === 0, null, { timeout: LONG });
  await leave();
  await sit('tangram'); await sleep(1500); await yourTurn();
  await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.kind === 'hold' && m.piece === 0)); });
  await page.waitForFunction(() => window.__archives.play.game.hold === 0 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  assert.ok(await page.evaluate(() => window.__archives.play.rings.length > 0), 'rings where the large triangle fits');
  for (let k = 0; k < 12 && !(await page.evaluate(() => window.__archives.play.game.down)); k++) { // follow the Scribe's advice: turn until it matches, then lay it
    await page.evaluate(() => { const M = window.__archives, P = M.play, want = JSON.stringify(P.game.aiPlan()[0]); M.choose(P.moves.find(m => JSON.stringify(m) === want)); }); await sleep(500); await yourTurn();
  }
  assert.ok(await page.evaluate(() => window.__archives.play.game.down >= 1), 'a piece laid on the figure');
  await leave();
  await sit('icosian'); await sleep(1500); await yourTurn();
  assert.equal(await page.evaluate(() => window.__archives.play.game.path.length), 5, 'the Scribe laid five pegs');
  await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.v !== undefined)); });
  await page.waitForFunction(() => window.__archives.play.game.path.length === 6 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  await leave();
  await sit('sprouts'); await sleep(1500); await yourTurn();
  assert.equal(await page.evaluate(() => window.__archives.play.game.spots.length), 3);
  await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.a !== m.b)); });
  await page.waitForFunction(() => window.__archives.play.game.turns === 2 && window.__archives.play.cur === 0 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  assert.equal(await page.evaluate(() => window.__archives.play.P.spot.length), 5, 'each line put a new spot on the sheet');
  await leave();
  await sit('hanoi'); await sleep(1500); await yourTurn();
  await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.disc === 1)); });
  await page.waitForFunction(() => window.__archives.play.game.moves === 1 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  assert.ok(await page.evaluate(() => !document.getElementById('lm-hintBtn').hidden && !document.getElementById('lm-hintBtn').disabled), 'Hint is offered');
  await leave();
  await sit('fifteen'); await sleep(1500); await yourTurn();
  const before = await page.evaluate(() => window.__archives.play.game.t.join());
  await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.from !== undefined)); });
  await page.waitForFunction(() => window.__archives.play.game.moves === 1 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  await page.evaluate(() => document.getElementById('lm-undoBtn').click()); await sleep(600); await yourTurn();
  assert.equal(await page.evaluate(() => window.__archives.play.game.t.join()), before, 'Undo slides the block back');
  await leave();
});

test('luck and stakes: Shut the Box, Roulette, Lotto, the three betting cloths, Pig and Baccarat', { timeout: LONG * 3 }, async () => {
  // A throw at Shut the Box and a tile shut; a bet and a spin; a number covered.
  await sit('shutbox'); await sleep(1500); await yourTurn();
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves[0]); });
  await page.waitForFunction(() => window.__archives.play.game.left > 0 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  assert.ok(await page.evaluate(() => window.__archives.play.byMesh.size > 0), 'tiles that can be shut are lit'); // (any throw fits a full box)
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves[M.play.moves.length - 1]); });
  await page.waitForFunction(() => window.__archives.play.game.open !== 511 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  await leave();
  await sit('roulette'); await sleep(1500); await yourTurn();
  await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.spot === 'red')); });
  await page.waitForFunction(() => window.__archives.play.game.staked(0) === 1 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.kind === 'done')); });
  await page.waitForFunction(() => window.__archives.play.game.spin === 1 && window.__archives.play.phase === 'choose' && window.__archives.play.cur === 0, null, { timeout: LONG });
  assert.ok(await page.evaluate(() => [19, 21].includes(window.__archives.play.game.purse[0])), 'one counter won or lost');
  await leave();
  await sit('lotto'); await sleep(1500); await yourTurn();
  for (let k = 0; k < 12 && !(await page.evaluate(() => window.__archives.play.game.covered[0].length)); k++) { await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves[0]); }); await sleep(500); await yourTurn(); }
  assert.ok(await page.evaluate(() => window.__archives.play.game.covered[0].length > 0), 'a number covered on your ticket');
  await leave();
  // Dice and stakes: a bet and a throw at the three cloths; a turn banked at Pig; a deal played out at Baccarat.
  for (const [id, spot] of [['crown', 'anchor'], ['sicbo', 'big'], ['craps', 'pass']]) {
    await sit(id); await sleep(1500); await yourTurn();
    await page.evaluate(spot => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.spot === spot)); }, spot);
    await page.waitForFunction(() => window.__archives.play.game.staked(0) === 1 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
    await page.evaluate(() => { const M = window.__archives, P = M.play; M.choose(P.moves.find(m => m.kind === 'done')); });
    for (let k = 0; k < 40 && !(await page.evaluate(() => window.__archives.play.game.round)); k++) { await yourTurn(); await page.evaluate(() => { const M = window.__archives, m = M.play.moves[0]; if (m && m.kind === 'throw') M.choose(m); }); await sleep(400); }
    assert.equal(await page.evaluate(() => window.__archives.play.game.round), 1, id + ': the first round is settled');
    await leave();
  }
  await sit('pig'); await sleep(1500); await yourTurn();
  for (let k = 0; k < 30 && !(await page.evaluate(() => window.__archives.play.game.score[0])); k++) { await page.evaluate(() => { const M = window.__archives, ms = M.play.moves; M.choose(ms[ms.length - 1]); }); await sleep(400); await yourTurn(); }
  assert.ok(await page.evaluate(() => window.__archives.play.game.score[0] > 1), 'points banked');
  await leave();
  await sit('baccarat'); await sleep(1500); await yourTurn();
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves[0]); }); await sleep(600); await yourTurn();
  for (let k = 0; k < 4 && !(await page.evaluate(() => window.__archives.play.game.shown)); k++) { await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves[0]); }); await sleep(600); await yourTurn(); }
  assert.ok(await page.evaluate(() => window.__archives.play.game.coup >= 1 && window.__archives.play.game.purse[0] + window.__archives.play.game.purse[1] === 40), 'a deal played, and the counters all there');
  await leave();
});

test('cards round the world: Old Maid, Crazy Eights, Briscola and Truco', { timeout: LONG * 3 }, async () => {
  // Cards round the world: a back clicked at Old Maid; an eight and its suit; a trick at Briscola; an envido at Truco.
  await sit('oldmaid'); await sleep(1500); await yourTurn();
  const held = await page.evaluate(() => { const G = window.__archives.play.game; return G.hands[G.from].length; });
  assert.equal(await page.evaluate(() => { const P = window.__archives.play; return P.moves.filter(m => P.P.meshesFor(m)[0]).length; }), held, 'every back held out can be taken');
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves[0]); }); await sleep(600); await yourTurn();
  assert.equal(await page.evaluate(() => { const G = window.__archives.play.game; return G.hands.flat().length + G.pairs.flat().length; }), 51, 'the pack is whole');
  await leave();
  await sit('eights'); await sleep(1500); await yourTurn();
  await page.evaluate(() => { const P = window.__archives.play, G = P.game; if (!G.hands[0].some(c => c % 13 === 7)) { const from = G.stock.findIndex(c => c % 13 === 7), h = from < 0 && G.hands.findIndex(x => x.some(c => c % 13 === 7)); const src = from < 0 ? G.hands[h] : G.stock, i = src.findIndex(c => c % 13 === 7), c = src[i]; src[i] = G.hands[0][0]; G.hands[0][0] = c; } P.P.setup(P.ex); const M = window.__archives, c = G.hands[0].find(c => c % 13 === 7); M.choose({ pl: 0, seat: 0, kind: 'play', card: c }); });
  await page.waitForFunction(() => window.__archives.play.game.stage === 'suit' && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves.find(m => m.suit === 2)); }); await yourTurn();
  assert.ok(await page.evaluate(() => { const G = window.__archives.play.game; return new Set([...G.hands.flat(), ...G.stock, ...G.pile]).size === 52; }), 'the pack is whole');
  await leave();
  await sit('briscola'); await sleep(1500); await yourTurn();
  for (let k = 0; k < 2; k++) { await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves[0]); }); await sleep(600); await yourTurn(); }
  assert.ok(await page.evaluate(() => window.__archives.play.game.piles.flat().length >= 2), 'a trick taken');
  await leave();
  await sit('truco'); await sleep(1500); await yourTurn();
  await page.evaluate(() => { const M = window.__archives, ms = M.play.moves; M.choose(ms.find(m => m.kind === 'envido') || ms.find(m => m.kind === 'yes') || ms[0]); }); await sleep(600); await yourTurn();
  assert.ok(await page.evaluate(() => { const G = window.__archives.play.game; return G.envDone || G.score[0] + G.score[1] > 0 || G.played.flat().length > 0; }), 'the bet is answered');
  await leave();
});

test('national games: Belote, Canasta, Teen Patti and Dou Dizhu', { timeout: LONG * 3 }, async () => {
  const pick = f => page.evaluate(f => { const M = window.__archives, m = M.play.moves.find(eval(f)); if (!m) throw new Error('no move ' + f + ' in ' + JSON.stringify(M.play.moves.slice(0, 4))); M.choose(m); }, f);
  // A bid and a card at Belote.
  await sit('belote'); await sleep(1500); await yourTurn();
  for (let k = 0; k < 3; k++) { await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves[0]); }); await sleep(600); await yourTurn(); }
  assert.equal(await page.evaluate(() => { const G = window.__archives.play.game; return G.hands.flat().length + G.stock.length + G.played.length + (G.trump < 0 ? 1 : 0); }), 32, 'the pack is whole');
  await leave();
  // Two cards drawn at Canasta, and one let go.
  await sit('canasta'); await sleep(1500); await yourTurn();
  await pick("m => m.kind === 'draw'"); await sleep(600); await yourTurn();
  assert.equal(await page.evaluate(() => { const P = window.__archives.play; return P.moves.filter(m => m.kind === 'discard' && P.P.meshesFor(m)[0]).length; }), 17, 'any of seventeen cards may be clicked');
  await pick("m => m.kind === 'discard'"); await sleep(600); await yourTurn();
  assert.equal(await page.evaluate(() => window.__archives.play.game.hands[0].length), 16);
  await leave();
  // At Teen Patti your own cards are face down until you look.
  await sit('teenpatti'); await sleep(1500); await yourTurn();
  for (let k = 0; k < 8 && await page.evaluate(() => window.__archives.play.moves[0].kind === 'next'); k++) { await pick("m => m.kind === 'next'"); await sleep(900); await yourTurn(); } // the Scribes may all pack before your turn comes
  const faceUp = () => page.evaluate(() => { const P = window.__archives.play; return P.game.hands[0].filter(c => Math.abs(P.P.card(c).rotation.z) < 0.1).length; });
  assert.equal(await faceUp(), 0, 'nobody has looked'); await pick("m => m.kind === 'look'"); await sleep(900); await yourTurn(); assert.equal(await faceUp(), 3, 'and now you have');
  await leave();
  // Two cards marked and put back at Dou Dizhu, and a suggestion played.
  await sit('doudizhu'); await sleep(1500); await yourTurn();
  for (let k = 0; k < 6 && await page.evaluate(() => window.__archives.play.game.stage !== 'play'); k++) { await page.evaluate(() => { const M = window.__archives, ms = M.play.moves; M.choose(ms.find(m => m.n === 3) || ms[0]); }); await sleep(600); await yourTurn(); }
  await pick("m => m.kind === 'mark'"); await yourTurn(); await page.evaluate(() => { const M = window.__archives, G = M.play.game; M.choose(M.play.moves.find(m => m.kind === 'mark' && !G.marked.includes(m.card))); }); await yourTurn();
  assert.equal(await page.evaluate(() => window.__archives.play.game.marked.length), 2); await pick("m => m.kind === 'clear'"); await yourTurn(); assert.equal(await page.evaluate(() => window.__archives.play.game.marked.length), 0);
  await page.evaluate(() => { const M = window.__archives, ms = M.play.moves; M.choose(ms.find(m => m.kind === 'play') || ms.find(m => m.kind === 'pass')); }); await sleep(600); await yourTurn();
  assert.ok(await page.evaluate(() => { const G = window.__archives.play.game; return G.pile.length + G.hands.flat().length === 54; }), 'the pack is whole');
  await leave();
});
test('boards and pencils: Asalto, Agon, Four in a Row, Bulls and Cows, Sugoroku, the Game of Hope, Crokinole and Carrom', { timeout: LONG * 3 }, async () => {
  const pick = f => page.evaluate(f => { const M = window.__archives, m = M.play.moves.find(eval(f)); if (!m) throw new Error('no move ' + f + ' in ' + JSON.stringify(M.play.moves.slice(0, 4))); M.choose(m); }, f);
  const game = f => page.evaluate(f => eval(f)(window.__archives.play.game), f);
  // Asalto: a soldier steps up, and an officer answers.
  await sit('asalto'); await sleep(1500); await yourTurn(); await pick('m => m.to < m.from'); await sleep(600); await yourTurn();
  assert.equal(await game('G => G.ply'), 2); assert.ok(await game('G => G.soldiers + window.__archives.play.ex.pieces.length > 40')); await leave();
  // Agon: a captured guard leans, and may only go back to the edge.
  await sit('agon'); await sleep(1500); await yourTurn();
  assert.equal(await page.evaluate(() => { const M = window.__archives, P = M.play, G = P.game, at = (q, r) => G.CELLS.findIndex(c => c[0] === q && c[1] === r); G.b.fill(0); [[0, 5, 2], [0, -5, 4], [2, 0, 1], [1, 0, 3], [3, 0, 3]].forEach(([q, r, v]) => { G.b[at(q, r)] = v; }); G.out = [[at(2, 0)], []]; P.P.setup(P.ex); return Math.round(P.P.cell[at(2, 0)].rotation.z * 100); }), 62, 'the guard leans');
  assert.ok(await game('G => G.legal(0).every(m => m.kind === "back" && G.RING[m.to] === 5)')); await leave();
  // Four in a Row: the ball lies where it fell.
  await sit('fourrow'); await sleep(1500); await yourTurn(); await pick('m => m.col === 3'); await sleep(900); await yourTurn();
  assert.ok(await page.evaluate(() => { const P = window.__archives.play, G = P.game; return G.b[18] === 1 && G.ply === 2 && Math.abs(P.P.at[18].position.x) < 1e-6; }), 'at the foot of the middle chute'); await leave();
  // Bulls and Cows: a number written with the tiles, a guess, and an answer on the sheet.
  await sit('bulls'); await sleep(1500); await yourTurn();
  for (const d of [4, 2, 7, 1]) { assert.ok(await page.evaluate(d => { const P = window.__archives.play, m = P.moves.find(m => m.card === d); return P.P.meshesFor(m)[0] === P.P.tiles[d]; }, d)); await pick(`m => m.card === ${d}`); await sleep(350); await yourTurn(); }
  await pick("m => m.kind === 'ready'"); await sleep(600); await yourTurn(); assert.equal(await game('G => G.stage'), 'guess');
  for (const d of [0, 1, 2, 3]) { await pick(`m => m.d === ${d}`); await sleep(350); await yourTurn(); }
  await pick("m => m.kind === 'ask'"); await sleep(900); await yourTurn(); assert.deepEqual(await game('G => G.tries.map(t => t.length)'), [1, 1]);
  assert.ok(!/[0-9]{4}/.test(await page.evaluate(() => document.getElementById('lm-msg').textContent.replace(/guesses \d{4}/g, ''))), 'the message does not give the number away'); await leave();
  // Sugoroku: a throw moves the pawn along the road.
  await sit('sugoroku'); await sleep(1500); await page.waitForFunction(() => window.__archives.play.phase === 'throw' && window.__archives.play.cur === 0, null, { polling: 300, timeout: LONG });
  await page.evaluate(() => window.__archives.humanThrow()); await page.waitForFunction(() => window.__archives.play.game.pos[0][0] > 0, null, { polling: 300, timeout: LONG }); await leave();
  // The Game of Hope: a throw of eleven brings the Rod, whose choice is made with buttons.
  await sit('hope'); await sleep(1500); await page.waitForFunction(() => window.__archives.play.phase === 'throw' && window.__archives.play.cur === 0, null, { polling: 300, timeout: LONG });
  await page.evaluate(() => { const M = window.__archives, G = M.play.game, was = G.roll; G.roll = () => { G.roll = was; return { ...was.call(G), faces: [5, 6], value: 11 }; }; M.humanThrow(); });
  await page.waitForFunction(() => window.__archives.play.phase === 'choose' && window.__archives.play.cur === 0, null, { polling: 300, timeout: LONG });
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent && /^(Pay 2 marks|On to the Child)/.test(b.textContent)).map(b => b.textContent)), ['Pay 2 marks', 'On to the Child (13)']);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent === 'On to the Child (13)').click()); await page.waitForFunction(() => window.__archives.play.game.pos[0][0] === 13, null, { polling: 300, timeout: LONG });
  assert.equal(await page.evaluate(() => { const G = window.__archives.play.game; G.sync(); return G.coins.filter(c => c.visible).length === Math.min(60, G.pot); }), true, 'the box holds its marks'); await leave();
  // Crokinole and Carrom: pull back from the disc and let go; then the keys, the sliders and a hint.
  for (const id of ['crokinole', 'carrom']) {
    await sit(id); await sleep(1500); await yourTurn(); const aim = () => page.evaluate(() => ['Place', 'Aim', 'Power'].map(k => +document.getElementById('lm-flick' + k).value));
    const xy = (x, z) => page.evaluate(([x, z]) => window.__archives.flickXY(x, z), [x, z]), [x, z] = await game('G => G.spot(0, 0)');
    for (let k = 0, p = null, still = 0; k < 120 && still < 3; k++) { const q = await xy(x, z); still = p && Math.hypot(p.x - q.x, p.y - q.y) < 0.01 ? still + 1 : 0; p = q; await sleep(400); } // the camera has arrived: a slow machine takes longer over it
    const a = await xy(x, z), b = await xy(x + 12, z + 45), was = await aim();
    await page.evaluate(() => { window.flickLog = []; for (const k of ['pointerdown', 'pointermove', 'pointerup', 'input', 'keydown']) window.addEventListener(k, e => { const F = window.__archives.flick; window.flickLog.push([k, e.target.id, Math.round(e.clientX), Math.round(e.clientY), F.drag && F.drag.kind, F.drag && Math.round(F.drag.far), F.a && [F.a.p, F.a.d, F.a.v]]); }); });
    await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 4 }); const now = await aim(); await shot('aim-' + id);
    const seen = JSON.stringify({ id, a, b, was, now, on: await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), r = document.querySelector('#lm-hud .hudbottom').getBoundingClientRect(); return [e.id || e.className, document.getElementById('lm-app').className, [r.left, r.top, r.width, r.height].map(Math.round), innerWidth, innerHeight, window.flickLog.slice(0, 14)]; }, [a.x, a.y]) }); assert.ok(now[1] < 0, 'pulled to the right, it goes left: ' + seen); assert.notEqual(now[2], was[2], 'and the pull sets the strength: ' + seen);
    await page.mouse.move(a.x, a.y, { steps: 3 }); await page.mouse.up(); assert.deepEqual(await aim(), was, 'let go on the disc: no shot'); assert.equal(await page.evaluate(() => window.__archives.play.phase), 'choose');
    await page.evaluate(() => document.activeElement && document.activeElement.blur()); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowUp'); const key = await aim(); assert.ok(key[1] > was[1] && key[2] > was[2]);
    await page.evaluate(() => document.getElementById('lm-hintBtn').click()); await page.waitForFunction(() => /would aim like this/.test(document.getElementById('lm-msg').textContent), null, { polling: 200, timeout: LONG });
    await page.evaluate(() => document.getElementById('lm-flickGo').click()); await page.waitForFunction(() => { const G = window.__archives.play.game; return !!G.last; }, null, { polling: 200, timeout: LONG });
    await page.waitForFunction(() => { const P = window.__archives.play, G = P.game; return P.P.list.length === (G.discs || G.men).length; }, null, { polling: 200, timeout: 20000 }); await leave(); // the table shows what the rules have, once the discs are still
  }
  // Renju, at the Gomoku table: a point black may not play has no ring.
  await sit('gomoku'); await sleep(1500); await yourTurn(); assert.ok(await page.evaluate(() => { const G = window.__archives.play.game; G.setVariant('renju'); G.b.fill(0); for (const [r, c] of [[7, 5], [7, 6], [5, 7], [6, 7]]) G.b[r * 15 + c] = 1; G.ply = 8; const ok = !G.legal(0).some(m => m.at === 7 * 15 + 7); G.setVariant('free'); return ok && G.legal(0).some(m => m.at === 7 * 15 + 7); })); await leave();
});
test('card tables: the second player has their own hand near them', { timeout: LONG * 3 }, async () => {
  // A card table is laid from the seat whose hand this screen shows: the second player's own hand is the near one, whichever seat it is.
  for (const id of ['ecarte', 'gin', 'conquian', 'bezique', 'baccarat']) {
    await sit(id); await sleep(1500); await yourTurn();
    const z = await page.evaluate(() => { const p = window.__archives.play, G = p.game, P = p.P; if (G.id === 'baccarat') G.apply({ pl: 0, kind: 'stake', n: 1 }); p.view = 1; P.setup(p.ex);
      const at = s => (G.id === 'baccarat' ? P.card[s + ':0'] : P.mesh.get(G.hands[s][0])).position.z, out = [at(1), at(0)]; p.view = 0; P.setup(p.ex); return out; });
    assert.ok(z[0] > 0.1 && z[1] < -0.1, `${id}: the second player's hand is near them (${z})`);
    await leave();
  }
});

test('Wing VI\'s newest: Dara places then moves, Adugo\'s jaguar moves first, Toguz Korgool sows', { timeout: LONG * 3 }, async () => {
  // Dara: a nut placed from your hand; the Niger rule under Options.
  await sit('dara'); await sleep(1500);
  await yourTurn();
  assert.ok((await page.evaluate(() => window.__archives.play.moves.every(m => m.type === 'place'))), 'placing first');
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves[0]); });
  await page.waitForFunction(() => window.__archives.play.game.hand[0] === 11, null, { timeout: LONG });
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('#lm-variant button')].map(b => b.textContent).filter(t => /No threes/.test(t))), ['No threes while placing: off']);
  await leave();
  // Adugo: you lead the dogs; the Scribe's jaguar has moved by the time it is your turn.
  await sit('adugo'); await sleep(1500);
  await yourTurn(LONG * 2);
  const st = await page.evaluate(() => { const G = window.__archives.play.game; return { jag: G.jag, plies: G.plies, dogs: G.dogs(), kinds: window.__archives.play.moves.every(m => G.b[m.from] === 1) }; });
  assert.ok(st.plies >= 1 && st.dogs === 14 && st.kinds, JSON.stringify(st));
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves[0]); });
  await page.waitForFunction(() => window.__archives.play.game.plies >= 2, null, { timeout: LONG });
  await leave();
  // Hounds and Jackals: a pin that reaches the goal goes on to the first hole at the foot of the board.
  await sit('hounds'); await sleep(1500);
  assert.ok(await page.evaluate(async () => {
    const P = window.__archives.play, G = P.game; G.pos[0][2] = 28; P.P.setup(P.ex);
    await P.P.play({ pl: 0, k: 2, from: 28, to: 29, end: 29 });
    return P.ex.pieces[0][2].position.distanceTo(P.ex.group.userData.home[-1][0]) < 1e-6;
  }), 'the finished pin stands in the first home hole');
  await leave();
  // Hazard: the dice are thrown and come to rest on the throw's own faces, flat on the cloth.
  await page.evaluate(() => { const M = window.__archives; M.startGame(M.STOPS.find(s => s.game === 'hazard')); }); await sleep(3000);
  assert.ok(await page.evaluate(async () => {
    const P = window.__archives.play; await P.P.throwDice({ faces: [5, 3] });
    return P.ex.pieces.dice.every(d => Math.abs(d.position.y - P.game.surface - 0.0225) < 1e-3 && Math.abs(d.position.x) < 0.2 && Math.abs(d.position.z) < 0.2);
  }), 'the dice lie flat on the cloth');
  assert.ok(await page.evaluate(() => document.getElementById('lm-msg').offsetWidth >= 150), 'the message keeps its room beside the stakes');
  await leave();
  // Toguz Korgool: sow from a hole; every stone stays on the board or in a kazan. The first tap on a hole shows how many it holds.
  await sit('toguz'); await sleep(1500);
  await yourTurn();
  const taps = await page.evaluate(() => {
    const P = window.__archives.play, c = document.querySelector('#lm-app canvas'), tip = document.querySelector('#lm-app .pittip'), r = c.getBoundingClientRect(), out = [];
    for (let y = r.top + r.height * 0.4; y < r.top + r.height * 0.75 && out.length < 1; y += 8) {
      for (const t of ['pointerdown', 'pointerup']) c.dispatchEvent(new PointerEvent(t, { pointerType: 'touch', pointerId: 7, clientX: r.left + r.width / 2, clientY: y, bubbles: true }));
      if (!tip.hidden && /9/.test(tip.textContent)) out.push([tip.textContent, P.game.ply]);
    }
    return out;
  });
  assert.deepEqual(taps, [['9 stones', 0]], 'one tap shows the number and sows nothing');
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves.find(m => m.hole === 8)); });
  await page.waitForFunction(() => window.__archives.play.game.ply >= 1, null, { timeout: LONG });
  await sleep(2500);
  const total = await page.evaluate(() => { const G = window.__archives.play.game; return G.p.reduce((a, b) => a + b, 0) + G.kazan[0] + G.kazan[1]; });
  assert.equal(total, 162);
  assert.ok(await page.evaluate(() => window.__archives.play.game.kazan[0] >= 10), 'nine from your ninth hole take the ten in the Scribe\'s eighth');
  await leave();
});

test('from the far north: Hare and Hounds, Dablot, Sáhkku and Komikan', { timeout: LONG * 3 }, async () => {
  const pick = f => page.evaluate(f => { const M = window.__archives, m = M.play.moves.find(eval(f)); if (!m) throw new Error('no move ' + f + ' in ' + JSON.stringify(M.play.moves.slice(0, 4))); M.choose(m); }, f);
  const game = f => page.evaluate(f => eval(f)(window.__archives.play.game), f), setUp = f => page.evaluate(f => { const M = window.__archives, P = M.play; eval(f)(P.game); P.P.setup(P.ex); return true; }, f);
  // Hare and Hounds: a hound steps up and the hare answers; each piece stands on its own point.
  await sit('hares'); await sleep(1500); await yourTurn(); await pick('m => m.to === 2'); await sleep(600); await yourTurn();
  assert.ok(await page.evaluate(() => { const P = window.__archives.play, G = P.game, on = i => P.P.cell[i] && P.P.cell[i].position.distanceTo(P.P.pos(i)) < 1e-6; return G.hare !== 10 && G.hounds.every(on) && on(G.hare); })); await leave();
  // Dablot: a soldier jumps two in one turn, and both are set down beside the plank.
  await sit('dablot'); await sleep(1500); await yourTurn();
  const at = '((r, x) => G.AT.findIndex(p => p[0] === r && p[1] === x))';
  await setUp(`G => { const at = ${at}; G.b.fill(0); [[4, 4, 1], [5, 5, -1], [7, 7, -1], [0, 0, 3], [12, 0, -3], [12, 10, -1]].forEach(([r, x, k]) => { G.b[at(r, x)] = k; }); }`);
  await page.evaluate(() => { const M = window.__archives, G = M.play.game; M.choose(G.legal(0).find(m => m.caps && m.caps.length === 2)); });
  await page.waitForFunction(() => window.__archives.play.game.count(1) === 2, null, { polling: 200, timeout: LONG }); await sleep(1500); await yourTurn();
  assert.ok(await page.evaluate(() => { const P = window.__archives.play, G = P.game; return [...G.b].every((v, i) => !v === !P.P.cell[i]); }), 'the men stand where the rules say'); await leave();
  // Sáhkku: an X wakes the last soldier in the row, who gets up; then the III takes him on.
  await sit('sahkku'); await sleep(1500); await page.waitForFunction(() => window.__archives.play.phase === 'throw' && window.__archives.play.cur === 0, null, { polling: 300, timeout: LONG });
  assert.ok(await page.evaluate(() => Math.abs(window.__archives.play.P.men[14].rotation.x) > 1.5), 'asleep, lying down');
  await page.evaluate(() => { const M = window.__archives, G = M.play.game, was = G.roll; G.roll = () => { G.roll = was; return { faces: [1, 0, 3], value: 4 }; }; M.humanThrow(); });
  await page.waitForFunction(() => window.__archives.play.phase === 'choose' && window.__archives.play.cur === 0, null, { polling: 300, timeout: LONG });
  await pick('m => m.i === 14 && m.wake'); await page.waitForFunction(() => window.__archives.play.phase === 'choose' && window.__archives.play.moves.every(m => m.die === 3), null, { polling: 200, timeout: LONG });
  assert.ok(/Still to use: III/.test(await page.evaluate(() => document.getElementById('lm-msg').textContent))); assert.equal(await page.evaluate(() => window.__archives.play.P.men[14].rotation.x), 0, 'awake, standing');
  await pick('m => m.i === 14'); await page.waitForFunction(() => { const G = window.__archives.play.game; return G.cell(G.pc[14]) === 26; }, null, { polling: 200, timeout: LONG }); await leave();
  // Komikan: thirteen pieces on Adugo's board, and the two dogs over are put away.
  await page.evaluate(() => window.LibrariumRules.adugo.setVariant('kdogs')); await sit('adugo'); await sleep(1500); await yourTurn();
  assert.equal(await page.evaluate(() => Object.values(window.__archives.play.ex.pieces).flat().filter(m => m.visible).length), 13); assert.ok(/twelve/.test((await game('G => G.rules')).join(' '))); await leave(); await page.evaluate(() => window.LibrariumRules.adugo.setVariant('dogs'));
});

test('Karuta: a touch in time takes the card, a fault brings one, and the reader waits for nobody', { timeout: LONG * 3 }, async () => {
  const go = (f, a) => page.evaluate(f, a), G = f => page.evaluate(f => eval(f)(window.__archives.play.game), f), stage = s => page.waitForFunction(s => window.__archives.play.game.stage === s && window.__archives.play.phase === 'choose', s, { polling: 60, timeout: LONG });
  const spot = c => page.evaluate(c => { const M = window.__archives, m = M.play.P.card.get(c), r = document.querySelector('#lm-app canvas').getBoundingClientRect(), v = m.getWorldPosition(m.position.clone()).project(M.camera); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }, c);
  // Set the mat out so that what is read, and where its card lies, is known: 0-9 yours, 10-19 the Scribe's, 20 not there.
  await sit('karuta'); await sleep(1800); await stage('study');
  await go(() => { const M = window.__archives, G = M.play.game; G.mat = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]]; const next = [16, 3, 20, 11, 5, 7, 12], draw = G.draw; G.draw = () => draw.call(G, next.shift()); M.play.P.setup(M.play.ex); G.reach = () => []; });
  let q = await spot(3); await page.mouse.click(q.x, q.y); assert.ok(/Fuji/.test(await go(() => document.getElementById('lm-verse').textContent)), 'a card looked at shows what it says'); assert.equal(await G('G => G.stage'), 'study');
  // Poem 17 lies on the Scribe's side: taken with a click, and a card goes across.
  await go(() => { const M = window.__archives; M.choose(M.play.moves[0]); }); await stage('read'); const yet = () => go(() => [...document.querySelectorAll('#lm-verse .yet')].reduce((a, e) => a + e.textContent.length, 0)), before = await yet(); await page.waitForFunction(() => window.__archives.race.gone > 2500, null, { polling: 100, timeout: LONG }); assert.ok(await yet() < before && await yet() > 0, 'the words come as they are read');
  q = await spot(16); await page.mouse.click(q.x, q.y); await stage('send'); assert.deepEqual(await G('G => [G.count(0), G.count(1), G.taken[0]]'), [10, 9, 1]); assert.ok(/Chihayaburu|chihayaburu/.test(await go(() => document.getElementById('lm-verse').textContent)) && /Narihira/.test(await go(() => document.getElementById('lm-verse').textContent)));
  q = await spot(9); await page.mouse.click(q.x, q.y); await stage('after'); assert.deepEqual(await G('G => [G.count(0), G.side(9)]'), [9, 1]); assert.ok(await go(() => { const P = window.__archives.play, k = P.game.mat[1].indexOf(9); return P.P.card.get(9).position.distanceTo(P.P.place(1, k)) < 1e-6; }), 'the card lies where it was sent');
  // Poem 4 is on your own side: a touch on the Scribe's is a fault, a wrong card on yours is not, and then the right one, with the keyboard.
  await go(() => document.activeElement && document.activeElement.blur()); await page.keyboard.press('Enter'); await stage('read'); q = await spot(12); await page.mouse.click(q.x, q.y); await sleep(500); await stage('read'); assert.deepEqual(await G('G => G.fault'), [1, 0]); q = await spot(5); await page.mouse.click(q.x, q.y); await sleep(500); await stage('read'); assert.deepEqual(await G('G => G.fault'), [1, 0]);
  for (let k = 0; k < 24 && await go(() => window.__archives.race.kb) !== 3; k++) { const [x, z] = await go(() => { const M = window.__archives, P = M.play.P, a = P.card.get(3).position, b = P.card.get(M.race.kb); return b ? [a.x - b.position.x, a.z - b.position.z] : [0, 1]; }); await page.keyboard.press(Math.abs(z) > 0.05 ? (z > 0 ? 'ArrowDown' : 'ArrowUp') : x > 0 ? 'ArrowRight' : 'ArrowLeft'); }
  assert.equal(await go(() => window.__archives.race.kb), 3); await page.keyboard.press('Enter'); await stage('after'); assert.deepEqual(await G('G => [G.count(0), G.count(1)]'), [9, 9], 'one taken, one sent to you for the fault');
  // Poem 21 has no card: the reader finishes and goes on by itself. The clock stands still while the rules are open.
  await page.keyboard.press('Enter'); await stage('read'); await go(() => { document.getElementById('lm-rules').hidden = false; }); await sleep(300); const t0 = await go(() => window.__archives.race.gone); await sleep(700); assert.equal(await go(() => window.__archives.race.gone), t0); await go(() => { document.getElementById('lm-rules').hidden = true; window.__archives.race.gone = 20000; }); await stage('after'); assert.deepEqual(await G('G => [G.count(0), G.count(1)]'), [9, 9]);
  // The Scribe, when its moment comes, takes a card of its own.
  await go(() => { const G = window.__archives.play.game; G.reach = p => [{ t: 1200, card: p }]; }); await page.keyboard.press('Enter'); await page.waitForFunction(() => window.__archives.play.game.taken[1] === 1, null, { polling: 100, timeout: LONG }); await stage('after'); assert.deepEqual(await G('G => [G.count(0), G.count(1), G.side(11)]'), [9, 8, -1]);
  await go(() => { delete window.__archives.play.game.reach; delete window.__archives.play.game.draw; }); await leave(); assert.equal(await go(() => document.getElementById('lm-verse').hidden), true);
});

test('newer still: Sixteen Soldiers moves, Sungka opens at once and sows, Durak attacks and defends', { timeout: LONG * 3 }, async () => {
  // Sixteen Soldiers: one soldier steps into the empty middle row.
  await sit('sholo'); await sleep(1500);
  await yourTurn();
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves.find(m => m.to >= 10 && m.to < 15)); });
  await page.waitForFunction(() => [10, 11, 12, 13, 14].some(i => window.__archives.play.game.b[i] === 1), null, { timeout: LONG });
  await leave();
  // Sungka: both open at once. You name a hole, the Scribe answers, and both scoops are sown together; then
  // whoever finished first moves, and every shell is still on the board.
  await sit('sungka'); await sleep(1500);
  await yourTurn();
  assert.ok(/start at once/.test(await page.evaluate(() => document.getElementById('lm-msg').innerText)));
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves.find(m => m.pit === 0)); });
  await page.waitForFunction(() => !window.__archives.play.game.opening, null, { timeout: LONG });
  await yourTurn(LONG * 2);
  assert.equal(await page.evaluate(() => window.__archives.play.game.p.reduce((a, b) => a + Math.max(0, b), 0)), 98);
  assert.equal(await page.evaluate(() => window.__archives.play.ex.shells.filter(s => s.visible).length), 98);
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves[0]); });
  await sleep(1500);
  await leave();
  // Durak: three players, six cards each; play until it is your turn and act, every card still accounted for.
  await sit('durak'); await sleep(1500);
  // Six cards each, counting any the Scribe has already led to the table (on a slow machine it can move inside the wait).
  assert.deepEqual(await page.evaluate(() => { const G = window.__archives.play.game; return G.hands.map((h, i) => h.length + G.table.filter(t => t.by === i).length + (i === G.defender ? G.table.filter(t => t.d !== null).length : 0)); }), [6, 6, 6]);
  await yourTurn(LONG * 2);
  await page.evaluate(() => { const M = window.__archives, G = M.play.game, plan = G.aiPlan()[0]; M.choose(M.play.moves.find(m => m.kind === plan.kind && m.card === plan.card)); });
  await sleep(1500);
  const n = await page.evaluate(() => { const G = window.__archives.play.game; return G.hands.flat().length + G.discard.length + G.talon.length + (G.turnUp !== null ? 1 : 0) + G.table.reduce((k, t) => k + (t.d === null ? 1 : 2), 0); });
  assert.equal(n, 36);
  await leave();
});

test('newest: Generala throws, keeps and scores; Tien Gow leads and takes; Kriegspiel shows only your army', { timeout: LONG * 3 }, async () => {
  // Generala: throw, keep two dice, throw again, and fill a box from the card.
  await sit('generala'); await sleep(1500);
  await yourTurn();
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves.find(m => m.kind === 'roll')); });
  await page.waitForFunction(() => window.__archives.play.game.rolls === 1 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves.find(m => m.kind === 'hold' && m.i === 0)); });
  await page.waitForFunction(() => window.__archives.play.game.held[0] && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  const kept = await page.evaluate(() => window.__archives.play.game.faces[0]);
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves.find(m => m.kind === 'roll')); });
  await page.waitForFunction(() => window.__archives.play.game.rolls === 2 && window.__archives.play.phase === 'choose', null, { timeout: LONG });
  assert.equal(await page.evaluate(() => window.__archives.play.game.faces[0]), kept, 'the kept die stays');
  assert.ok(await page.evaluate(() => window.__archives.play.moves.filter(m => m.kind === 'score').every(m => window.__archives.play.P.meshesFor(m)[0])), 'every box is a cell on the card');
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves.find(m => m.kind === 'score')); });
  await page.waitForFunction(() => Object.values(window.__archives.play.game.card[0]).some(v => v !== null), null, { timeout: LONG });
  await leave();
  // Tien Gow: play until a trick is taken; every tile is somewhere.
  await sit('tiengow'); await sleep(1500);
  for (let k = 0; k < 6; k++) {
    await yourTurn(LONG * 2);
    if (await page.evaluate(() => window.__archives.play.game.tricks.some(t => t > 0))) break;
    await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves[0]); });
    await sleep(600);
  }
  assert.ok(await page.evaluate(() => window.__archives.play.game.tricks.some(t => t > 0)), 'a trick is taken');
  await leave();
  // Kriegspiel: e2-e4 is made; a pawn capture onto an empty square is refused; the Scribe's army is never drawn.
  await sit('kriegspiel'); await sleep(1500);
  await yourTurn();
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves.find(m => m.from === 12 && m.to === 28)); });
  await yourTurn(LONG * 2);
  assert.equal(await page.evaluate(() => window.__archives.play.game.side[0].b[28]), 6);
  await page.evaluate(() => { const M = window.__archives; M.choose(M.play.moves.find(m => m.from === 11 && m.to === 18)); });
  await page.waitForFunction(() => window.__archives.play.phase === 'choose' && window.__archives.play.game.side[0].tried.length === 1, null, { timeout: LONG });
  assert.equal(await page.evaluate(() => window.__archives.play.P.pieces.filter(p => p.visible && p.userData.pl === 1).length), 0, 'none of the Scribe\'s pieces shows');
  assert.ok(await page.evaluate(() => [...document.querySelectorAll('#lm-moves li .t')].every(li => !/[a-h][1-8]–[a-h][1-8]/.test(li.textContent) || !li.closest('li').classList.contains('them'))));
  await leave();
});

test('the soundtrack: the entrance hall at the first click, the music of the wing, the panel to pick from, and the credits', { timeout: LONG * 2 }, async () => {
  await page.close(); await open();
  const music = () => page.evaluate(() => { const m = window.__archives.music; return { track: m.track, on: m.on, follow: m.follow }; });
  const click = sel => page.evaluate(sel => document.querySelector(sel).click(), sel);
  const until = (fn, arg) => page.waitForFunction(fn, arg, { timeout: LONG });
  assert.equal((await music()).track, null); // nothing before the visitor does something
  await page.mouse.click(450, 200);
  await until(() => window.__archives.music.decks.some(d => d.name === 'lobby-a' && d.time > 0));
  await page.evaluate(() => window.__archives.jump('tables')); // into Wing III: its music follows after a moment
  await until(() => window.__archives.music.track === 'wing3-a');
  await page.evaluate(() => window.__archives.jump('nim')); await until(() => window.__archives.music.track === 'wing7-a'); // Wing VII has its own
  await page.evaluate(() => window.__archives.jump('tables')); await until(() => window.__archives.music.track === 'wing3-b'); // back in Wing III, which carries on with its next piece
  // The panel: every piece listed, the one playing marked.
  await click('#lm-musicBtn');
  assert.equal(await page.evaluate(() => !document.getElementById('lm-music').hidden), true);
  assert.equal(await page.evaluate(() => document.querySelectorAll('#lm-musicList button').length), 39);
  assert.deepEqual(await page.evaluate(() => [...document.querySelector('#lm-musicList [data-track="wing3-b"]').closest('ul').querySelectorAll('.tk')].map(e => e.textContent)), ['First take', 'Second take', 'The Bishop\'s Diagonal', 'Chess for a Duchess', 'Court of the Sun', 'Tavern of the Four Suits']);
  assert.equal(await page.evaluate(() => document.querySelector('#lm-musicList [aria-current]').dataset.track), 'wing3-b');
  // Pause keeps the place; Play picks up there.
  await page.waitForFunction(() => window.__archives.music.time > 1, null, { timeout: LONG });
  await click('#lm-musicPlay');
  assert.deepEqual(await music(), { track: 'wing3-b', on: false, follow: true });
  const at = await page.evaluate(() => window.__archives.music.time);
  await click('#lm-musicPlay');
  await until(() => window.__archives.music.on);
  assert.ok(await page.evaluate(() => window.__archives.music.time) >= at);
  // Next, or a piece picked from the list, plays the list in order.
  await click('#lm-musicNext');
  assert.deepEqual(await music(), { track: 'wing3-bishops-diagonal', on: true, follow: false }); // a piece with a name of its own
  assert.deepEqual(await page.evaluate(() => ['lm-musicNow', 'lm-musicTake'].map(id => document.getElementById(id).textContent)), ['The Bishop\'s Diagonal', 'Wing III: Kings, Cards and Courts']);
  await page.waitForFunction(() => window.__archives.music.decks.some(d => d.name === 'wing3-bishops-diagonal' && d.time > 0.5), null, { timeout: LONG });
  assert.equal(await page.evaluate(() => document.getElementById('lm-musicOrder').getAttribute('aria-pressed')), 'true');
  await click('#lm-musicList [data-track="credits-b"]');
  await until(() => window.__archives.music.track === 'credits-b' && window.__archives.music.time > 0.5);
  await page.evaluate(() => window.__archives.music.skip());
  await until(() => window.__archives.music.track === 'lobby-a'); // the next down the list (round to the top), not the wing's
  // Follow the hall: back to the music of the wing the visitor stands in.
  await click('#lm-musicFollow');
  await until(() => /^wing3-/.test(window.__archives.music.track));
  // The credits: the main theme while they roll; Esc closes them and the wing's music comes back.
  await click('#lm-musicCredits');
  assert.equal(await page.evaluate(() => !document.getElementById('lm-credits').hidden && document.getElementById('lm-music').hidden), true);
  await until(() => window.__archives.music.track === 'credits-a' && window.__archives.music.rolling);
  assert.ok(await page.evaluate(() => document.querySelectorAll('#lm-creditsBody .crwing li').length) > 80, 'every exhibit is in the credits');
  await page.waitForFunction(() => document.getElementById('lm-creditsRoll').scrollTop > 20, null, { timeout: LONG }); // it rolls
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.getElementById('lm-credits').hidden), true);
  await until(() => /^wing3-/.test(window.__archives.music.track) && window.__archives.music.follow && !window.__archives.music.rolling);
  // The Merchanary's stall has a song of its own; a step away, the entrance hall's music comes back.
  await page.evaluate(() => window.__archives.jump('merchanary')); await until(() => window.__archives.music.track === 'merchanary-honey-seller');
  await page.evaluate(() => window.__archives.jump('cardinal')); await until(() => window.__archives.music.track === 'lobby-b');
  // The next visit carries on where this one left off, rather than starting every place from its first piece.
  await page.reload({ timeout: LONG });
  await page.waitForFunction(() => window.__archives && document.querySelector('#lm-loader.done'), null, { timeout: LONG });
  await page.mouse.click(450, 200);
  await until(() => window.__archives.music.track === 'lobby-long-corridor');
  // Without the files (a build that leaves them out), the button goes away.
  await page.close(); page = null;
  page = await browser.newPage({ viewport: { width: 900, height: 560 } });
  page.on('pageerror', e => errors.push(String(e).slice(0, 300)));
  if (existsSync(join(ROOT, 'vendor/three.min.js'))) await page.route('**/three.min.js', r => r.fulfill({ path: join(ROOT, 'vendor/three.min.js'), contentType: 'text/javascript' }));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.route('**/music/**', r => r.fulfill({ status: 404, body: '' }));
  await page.goto(`${base}/index.html?debug`, { timeout: LONG });
  await page.waitForFunction(() => window.__archives && document.querySelector('#lm-loader.done'), null, { timeout: LONG });
  await page.mouse.click(450, 200);
  await page.waitForFunction(() => document.querySelector('#lm-musicBtn').hidden, null, { timeout: LONG });
});

// Exhibits are built a few at a time, most of them while they are out of sight: every part must still land on its own table.
test('every exhibit, once built, stands whole at its own place', { timeout: LONG * 2 }, async () => {
  await page.close(); await open(); await page.waitForFunction(() => window.__archives.bootTimes.all > 0, null, { timeout: LONG });
  const lost = await page.evaluate(() => { const A = window.__archives, out = [], box = new THREE.Box3(), at = new THREE.Vector3();
    for (const s of A.STOPS) { if (!s.build || !s.group) continue; A.jump(s.id); A.renderer.render(A.scene, A.camera); at.setFromMatrixPosition(s.group.matrixWorld);
      s.group.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (Math.abs(box.min.x - at.x) > 2.6 || Math.abs(box.max.x - at.x) > 2.6 || Math.abs(box.min.z - at.z) > 2.6 || Math.abs(box.max.z - at.z) > 2.6) out.push(s.id); }); }
    return [...new Set(out)]; });
  assert.deepEqual(lost, []);
});

// A phone's battery: the hall is drawn at full speed only while something moves (src/hall/10b-pace.js).
test('the pace: a still hall is drawn seldom on a phone, a resting one hardly at all, and a touch or a glide wakes it', { timeout: LONG * 2 }, async () => {
  await page.close(); // nothing else drawing beside it: the test measures how often this page draws
  const ctx = await browser.newContext({ viewport: { width: 412, height: 780 }, isMobile: true, hasTouch: true }), p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e).slice(0, 300)));
  await p.addInitScript(() => {
    const set = window.setInterval; window.setInterval = (f, ms, ...a) => (ms === 40 && /lastStep/.test(String(f)) ? 0 : set(f, ms, ...a)); // without the debug build's keep-alive: the pace a visitor gets
    const AC = window.AudioContext; window.__ctx = []; window.AudioContext = class extends AC { constructor(...a) { super(...a); window.__ctx.push(this); } };
  });
  if (existsSync(join(ROOT, 'vendor/three.min.js'))) await p.route('**/three.min.js', r => r.fulfill({ path: join(ROOT, 'vendor/three.min.js'), contentType: 'text/javascript' }));
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.goto(`${base}/index.html?debug&fixedres`, { timeout: LONG }); await p.waitForFunction(() => window.__archives && document.querySelector('#lm-loader.done'), null, { timeout: LONG });
  const inState = s => p.waitForFunction(s => window.__archives.PACE.state === s, s, { timeout: LONG, polling: 50 });
  const draws = async (ms = 3000) => { const n = await p.evaluate(() => window.__archives.PACE.drawn), at = Date.now(); await sleep(ms); return (await p.evaluate(() => window.__archives.PACE.drawn) - n) * 1000 / (Date.now() - at); };
  await p.evaluate(() => { window.__archives.jump('merchanary'); document.querySelector('#lm-closeP').click(); });
  await p.evaluate(() => document.querySelector('#lm-app').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForFunction(() => window.__ctx.length && window.__ctx[0].state === 'running', null, { timeout: LONG }); // the first touch, which starts the sound
  await inState('looking'); assert.ok(await draws() <= 17, 'looking: about fifteen a second at most');
  // Long untouched: hardly drawn, the candles held, the sound effects' audio channel closed.
  await p.evaluate(() => { window.__archives.PACE.touched -= 30000; }); await inState('resting'); assert.ok(await draws() <= 3, 'resting: twice a second');
  await p.waitForFunction(() => window.__ctx.length && window.__ctx[0].state === 'suspended', null, { timeout: LONG });
  // A glide wakes it by itself, and arrives.
  await p.evaluate(() => window.__archives.goStop(window.__archives.STOPS.findIndex(s => s.id === 'senet'))); await inState('moving');
  await p.waitForFunction(() => { const A = window.__archives; return Math.abs(A.cam.pos.z - A.STOPS.find(s => s.id === 'senet').z) < 2.5; }, null, { timeout: LONG });
  // A touch brings everything back; a panel over the hall puts it to rest, and closing it wakes it.
  await p.evaluate(() => document.querySelector('#lm-closeP').click()); await inState('looking'); await p.waitForFunction(() => window.__ctx[0].state === 'running', null, { timeout: LONG });
  await p.evaluate(() => window.__archives.openVault(true)); await inState('resting'); assert.ok(await draws() <= 3);
  await p.evaluate(() => document.querySelector('#lm-vaultClose').click()); await inState('looking');
  await ctx.close();
});

test('the single-file build loads and its Scribe thinks in a worker too', { timeout: LONG * 2 }, async () => {
  if (!existsSync(join(ROOT, 'dist/artifact.html'))) return; // built by npm run build:artifact
  await page.close(); await open('artifact.html');
  await sit('newqueen'); await yourTurn();
  await playAny(); await sleep(400); await yourTurn();
  assert.equal(await page.evaluate(() => window.__archives.scribe.on), true);
  await leave();
});

test('the published site works offline once it has loaded', { timeout: LONG * 2 }, async () => {
  // The software renderer is shared by every page in the browser: shut the hall's own page so this one gets it.
  if (page) { await page.close(); page = null; }
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
  const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e).slice(0, 300)));
  if (existsSync(join(ROOT, 'vendor/three.min.js'))) await ctx.route('**/three.min.js', r => r.fulfill({ path: join(ROOT, 'vendor/three.min.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.goto(`${base}/index.html?pwa`, { timeout: LONG, waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(() => true), null, { timeout: LONG });
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload({ timeout: LONG, waitUntil: 'domcontentloaded' }); // now under the worker's control
  await ctx.setOffline(true);
  await p.reload({ timeout: LONG, waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => document.querySelector('#lm-loader.done'), null, { timeout: LONG });
  assert.equal(await p.evaluate(() => !!navigator.serviceWorker.controller), true);
  await ctx.close();
});

nodeTest('no page errors along the way', () => { assert.deepEqual(errors, []); });
