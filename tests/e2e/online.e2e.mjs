// Online play in the hall: one page in Chromium, and the other player as a plain WebSocket that moves at
// random. Run by tests/online-run.mjs (npm run test:online -- --e2e), which starts a local server first.
//
//   As host: the page sits at chess, opens a room from the Opponent row, and plays the Node player.
//   As guest: the Node player opens an Ur room, and the page joins by its link (?join=CODE): it sits in the
//   far seat, sees the board from across the table, reads the notes turned round, and throws its own dice.
// Both check that the page's game matches the server's after every move it was sent.
import { test as nodeTest, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, existsSync, createReadStream, mkdirSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'test-results'); mkdirSync(OUT, { recursive: true });
const ONLINE = process.env.ONLINE_URL || 'http://127.0.0.1:8788', WS = ONLINE.replace(/^http/, 'ws');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const LONG = 300000;
// Shards, for CI's parallel jobs: E2E_SHARD=2/4 runs every fourth test, starting with the second. The rest are
// skipped (and say so), so the four jobs together run every test once.
const [SHARD, SHARDS] = (process.env.E2E_SHARD || '1/1').split('/').map(Number);
let nth = 0;
const test = (name, opts, fn) => (nth++ % SHARDS === SHARD - 1 ? nodeTest(name, opts, fn) : nodeTest.skip(`${name} (in shard ${((nth - 1) % SHARDS) + 1} of ${SHARDS})`, opts, fn));

// The site, with the server's address in data-online as a host page would have it.
const server = createServer((req, res) => {
  let f = join(ROOT, decodeURIComponent(req.url.split('?')[0])); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!f.startsWith(ROOT) || !existsSync(f)) { res.writeHead(404); return res.end(); }
  if (f.endsWith('index.html')) { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(readFileSync(f, 'utf8').replace('<div id="lm-app"', `<div id="lm-app" data-online="${ONLINE}"`)); }
  res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); createReadStream(f).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
after(async () => { await browser.close(); server.close(); });
// A failed test leaves no page running behind it: two software-rendered pages at once starve each other.
const closeAll = async () => { for (const p of opened.splice(0)) await p.close().catch(() => {}); for (const f of friends.splice(0)) f.close(); };

// The other player: plays at random on its turns, and keeps the last state the server sent.
function friend(code, token) {
  const ws = new WebSocket(`${WS}/rooms/${code}` + (token ? `?token=${encodeURIComponent(token)}` : ''));
  const f = { seat: null, me: null, cur: 0, phase: '', moves: [], over: null, state: null, sent: 0, auto: true, hold: null, inbox: [] }; // hold(state): when to stop and wait
  const act = () => {
    if (!f.auto || f.phase !== 'throw' && f.phase !== 'choose' || f.cur !== f.me || f.hold && f.state && f.hold(f.state)) return;
    const msg = f.phase === 'throw' ? { t: 'throw' } : f.moves.length ? { t: 'choose', i: (Math.random() * f.moves.length) | 0 } : { t: 'pass' };
    f.phase = 'sent'; setTimeout(() => { ws.send(JSON.stringify(msg)); f.sent++; }, 700);
  };
  ws.addEventListener('message', e => {
    if (e.data === 'pong') return;
    const m = JSON.parse(e.data);
    f.inbox.push(m);
    if (m.t === 'welcome') { f.seat = m.seat; f.me = m.seat; }
    if (m.t === 'snapshot') { Object.assign(f, { me: m.snap.you ?? f.seat, cur: m.snap.cur, phase: m.snap.phase, moves: m.snap.moves || [], state: m.snap.state }); act(); }
    if (m.t === 'events') {
      for (const ev of m.events) {
        if (ev.type === 'turn') Object.assign(f, { cur: ev.seat, phase: ev.phase, moves: ev.moves || [] });
        if (ev.type === 'move') f.state = ev.state;
        if (ev.type === 'over') { f.phase = 'over'; f.over = ev.result; }
      }
      act();
    }
  });
  f.close = () => { try { ws.close(); } catch (e) { /* closed */ } };
  f.send = m => ws.send(JSON.stringify(m));
  f.opened = new Promise(r => ws.addEventListener('open', r));
  f.wait = async (pred, ms = LONG) => { const t0 = Date.now(); for (;;) { const i = f.inbox.findIndex(pred); if (i >= 0) return f.inbox.splice(i, 1)[0]; if (Date.now() - t0 > ms) throw new Error('the friend waited in vain; got ' + f.inbox.map(x => x.t).join(',')); await new Promise(r => setTimeout(r, 200)); } };
  f.log = []; ws.addEventListener('message', e => { if (e.data !== 'pong') f.log.push(String(e.data).slice(0, 300)); });
  friends.push(f);
  return f;
}

const opened = [], friends = [];
async function newPage(url) {
  const page = await browser.newPage({ viewport: { width: 760, height: 520 } });
  opened.push(page);
  page.errors = [];
  page.on('pageerror', e => page.errors.push(String(e).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error' && m.text().startsWith('[online]')) page.errors.push(m.text().slice(0, 600)); });
  if (existsSync(join(ROOT, 'vendor/three.min.js'))) await page.route('**/three.min.js', r => r.fulfill({ path: join(ROOT, 'vendor/three.min.js'), contentType: 'text/javascript' }));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto(url, { timeout: LONG, waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__archives && document.querySelector('#lm-loader.done'), null, { polling: 500, timeout: LONG });
  return page;
}
// A wait that says where the page was when it gives up.
async function waitOn(page, fn, arg, opts) {
  try { return await page.waitForFunction(fn, arg, opts); }
  catch (e) {
    const where = await page.evaluate(() => { const P = window.__archives && window.__archives.play; return JSON.stringify({ phase: P && P.phase, online: P && P.online && P.online.seat, panel: !document.getElementById('lm-online').hidden, err: document.getElementById('lm-onErr').textContent, status: document.getElementById('lm-onStatus').textContent, msg: document.getElementById('lm-msg').textContent, throwBtn: (b => b && { disabled: b.disabled, hidden: b.hidden })(document.getElementById('lm-throwBtn')) }); }).catch(() => 'unknown');
    throw new Error(e.message.split('\n')[0] + ' — the page: ' + where + (page.errors && page.errors.length ? ' — its errors: ' + page.errors.join(' | ') : ''));
  }
}
const state = page => page.evaluate(() => { const P = window.__archives.play; return { phase: P.phase, cur: P.cur, seat: P.online && P.online.seat, code: P.online && P.online.code, msg: document.getElementById('lm-msg').textContent }; });
const engine = page => page.evaluate(() => { const g = window.__archives.play.game, out = {}, d = Object.getOwnPropertyDescriptors(g); for (const k of Object.keys(d)) if ('value' in d[k] && typeof d[k].value !== 'function' && !['rules', 'source', 'surface'].includes(k)) out[k] = d[k].value; return JSON.stringify(window.LibrariumRules.packState(out)); });

// Take turns until a number of the page's own moves are made, checking the page agrees with the server.
async function playTurns(page, f, ownMoves) {
  let mine = 0;
  // Every message as it comes: a quick friend can answer between two looks at the page.
  await page.evaluate(() => { const m = document.getElementById('lm-msg'), said = window.__said = new Set([m.textContent]); new MutationObserver(() => said.add(m.textContent)).observe(m, { childList: true, characterData: true, subtree: true }); });
  for (let k = 0; k < 200 && mine < ownMoves && f.phase !== 'over'; k++) {
    const s = await state(page);
    if ((s.phase === 'choose' || s.phase === 'throw') && s.cur === s.seat) {
      await page.evaluate(() => { const A = window.__archives, P = A.play; if (P.phase === 'throw') A.humanThrow(); else A.choose(P.moves[(Math.random() * P.moves.length) | 0]); });
      mine++;
    }
    await page.waitForTimeout(900);
  }
  // Settle on the page's own turn (the friend is waiting), then the page's game is the server's.
  await waitOn(page, () => { const P = window.__archives.play; return P.phase === 'over' || ['choose', 'throw'].includes(P.phase) && P.cur === P.online.seat; }, null, { polling: 500, timeout: LONG });
  const ours = JSON.parse(await engine(page));
  for (const k of Object.keys(f.state)) assert.deepEqual(ours[k], f.state[k], `the page's game is the server's (${k})`);
  return page.evaluate(() => [...window.__said]);
}

test('online, as host: open a room at the chess table and play a friend on another device', { timeout: LONG * 3 }, async t => {
  t.after(closeAll);
  const page = await newPage(`${base}/index.html?debug`);
  await page.evaluate(() => { const A = window.__archives, ex = A.STOPS.find(s => s.game === 'chess'); A.jump(ex.id); A.startGame(ex); });
  await waitOn(page, () => window.__archives.play.phase === 'choose', null, { polling: 500, timeout: LONG });
  assert.equal(await page.evaluate(() => !!document.getElementById('lm-onlineBtn')), true, 'the Opponent row offers Online');
  await page.evaluate(() => document.getElementById('lm-onlineBtn').click());
  await page.evaluate(() => document.getElementById('lm-onOpen').click());
  await waitOn(page, () => /^[A-Z2-9]{6}$/.test(document.getElementById('lm-onCodeShow').textContent), null, { polling: 500, timeout: LONG });
  const code = await page.evaluate(() => document.getElementById('lm-onCodeShow').textContent);
  await page.screenshot({ path: join(OUT, 'online-room.png'), clip: { x: 0, y: 0, width: 760, height: 520 }, timeout: LONG, animations: 'disabled' });
  const f = friend(code);
  await waitOn(page, () => { const P = window.__archives.play; return P.online && ['choose', 'remote'].includes(P.phase); }, null, { polling: 500, timeout: LONG });
  const s = await state(page);
  assert.equal(s.seat, 0); assert.equal(s.code, code);
  assert.match(s.msg, /Your friend has joined/);
  assert.equal(await page.evaluate(() => document.getElementById('lm-hintBtn').hidden && document.getElementById('lm-undoBtn').hidden), true, 'no hints or take-backs online');
  const said = await playTurns(page, f, 3);
  assert.ok(said.some(m => /Waiting for your friend/.test(m)), 'the page says when it is the friend\'s turn');
  // Leaving the table gives up the seat: the friend hears of it.
  await page.evaluate(() => window.__archives.leaveGame());
  assert.equal(await page.evaluate(() => window.__archives.play.online), null);
  f.close();
  assert.deepEqual(page.errors, []);
});

test('online, as guest: join an Ur room by its link, sit across the table, throw your own dice', { timeout: LONG * 3 }, async t => {
  t.after(closeAll);
  const r = await fetch(ONLINE + '/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'ur' }) }).then(x => x.json());
  const f = friend(r.code, r.token);
  const page = await newPage(`${base}/index.html?debug&join=${r.code}`);
  await waitOn(page, () => { const P = window.__archives.play; return P.online && ['throw', 'remote', 'choose'].includes(P.phase); }, null, { polling: 500, timeout: LONG });
  assert.equal((await state(page)).seat, 1);
  // The camera is on the far side of the table.
  assert.ok(await page.evaluate(() => { const A = window.__archives; return A.play.ex.group.worldToLocal(A.camera.position.clone()).z < 0; }), 'the guest looks from the far side');
  const said = await playTurns(page, f, 4);
  assert.ok(said.some(m => /You threw \d/.test(m)), 'the guest throws for themselves');
  assert.ok(said.every(m => !/The Scribe/.test(m)), 'no Scribe online');
  await page.screenshot({ path: join(OUT, 'online-guest.png'), clip: { x: 0, y: 0, width: 760, height: 520 }, timeout: LONG, animations: 'disabled' });
  // A dropped connection comes back to the same seat: reload the page with the link.
  await page.reload({ timeout: LONG, waitUntil: 'domcontentloaded' });
  await waitOn(page, () => { const P = window.__archives && window.__archives.play; return P && P.online && P.online.seat === 1 && ['throw', 'remote', 'choose'].includes(P.phase); }, null, { polling: 500, timeout: LONG });
  f.close();
  assert.deepEqual(page.errors, []);
});

test('online, Karuta: two readings on two devices, the first hand by its own clock, and your cards nearest you', { timeout: LONG * 3 }, async t => {
  t.after(closeAll);
  const r = await fetch(ONLINE + '/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'karuta' }) }).then(x => x.json());
  const f = friend(r.code, r.token); f.auto = false;
  const page = await newPage(`${base}/index.html?debug&join=${r.code}`), go = (fn, a) => page.evaluate(fn, a);
  await waitOn(page, () => { const P = window.__archives.play; return P.online && P.phase === 'choose' && P.game.stage === 'study'; }, null, { polling: 300, timeout: LONG });
  assert.equal((await state(page)).seat, 1);
  assert.ok(await go(() => { const P = window.__archives.play, z = c => P.P.card.get(c).position.z; return P.game.mat[1].every(c => z(c) > 0) && P.game.mat[0].every(c => z(c) < 0); }), 'the guest\'s own cards are the near ones');
  assert.ok(/both pressed Ready/.test((await state(page)).msg));
  const word = w => f.send({ t: 'choose', i: 0, aim: Object.assign({ at: f.state.at }, w) }), side = c => (f.state.mat[0].includes(c) ? 0 : f.state.mat[1].includes(c) ? 1 : -1);
  const settled = () => waitOn(page, () => { const P = window.__archives.play; return P.phase === 'over' || (P.game.stage === 'after' && P.phase === 'choose') || (P.game.stage === 'send' && ['choose', 'remote'].includes(P.phase)); }, null, { polling: 100, timeout: LONG });
  const same = async () => { const ours = JSON.parse(await engine(page)); for (const k of Object.keys(f.state)) assert.deepEqual(ours[k], f.state[k], `the page's game is the server's (${k})`); };
  let mine = 0, theirs = 0, dead = 0, sentBy = [0, 0];
  for (let n = 0; n < 24 && !(mine && theirs && dead && sentBy[0] && sentBy[1]) && f.phase !== 'over'; n++) {
    f.inbox.length = 0; f.send({ t: 'choose', i: 0 }); await go(() => { const A = window.__archives; A.choose(A.play.moves[0]); });
    await waitOn(page, () => window.__archives.play.game.stage === 'read' && window.__archives.play.phase === 'choose', null, { polling: 60, timeout: LONG });
    const poem = await go(() => window.__archives.play.game.poem); while (f.state.poem !== poem) await page.waitForTimeout(40);
    const live = side(poem), take = live >= 0 && (theirs <= mine ? 0 : 1);
    if (live < 0) { if (dead) word({ pass: 1 }); else { word({ pass: 1 }); await waitOn(page, () => window.__archives.race.gone > 600, null, { polling: 60, timeout: LONG }); } await go(() => { const A = window.__archives; A.choose(A.play.moves[0]); }); dead++; }
    else if (take === 0) { // the friend touches first, by its own clock: the page is asked, answers by itself, and learns of it only then
      await waitOn(page, () => window.__archives.race.gone > 1500, null, { polling: 60, timeout: LONG }); word({ card: poem, t: 1400 }); theirs++;
    } else { // the page touches; the friend is asked, and had done nothing
      await waitOn(page, () => window.__archives.race.gone > 1200, null, { polling: 60, timeout: LONG }); await go(c => { const A = window.__archives, q = A.play.P.card.get(c).getWorldPosition(A.play.P.card.get(c).position.clone()).project(A.camera), b = document.querySelector('#lm-app canvas').getBoundingClientRect(); document.querySelector('#lm-app canvas').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0, buttons: 1, clientX: b.left + (q.x + 1) / 2 * b.width, clientY: b.top + (1 - q.y) / 2 * b.height })); }, poem);
      const ask = (await f.wait(m => m.t === 'events' && m.events.some(e => e.type === 'ask'))).events.find(e => e.type === 'ask'); assert.ok(!('card' in ask)); word({ still: ask.t }); mine++;
    }
    await settled(); const took = f.state.last && f.state.last.who; assert.equal(took, live < 0 ? -1 : take, `poem ${poem}`); await same();
    if (f.state.stage === 'send') { const g = f.state.giver; sentBy[g]++; if (g) await go(() => { const A = window.__archives; A.choose(A.play.moves[0]); }); else { while (f.cur !== f.me) await page.waitForTimeout(40); f.send({ t: 'choose', i: 0 }); } await waitOn(page, () => window.__archives.play.game.stage !== 'send' && ['choose', 'over'].includes(window.__archives.play.phase), null, { polling: 100, timeout: LONG }); await same(); }
    if (n === 0) await page.screenshot({ path: join(OUT, 'online-karuta.png'), clip: { x: 0, y: 0, width: 760, height: 520 }, timeout: LONG, animations: 'disabled' });
  }
  assert.ok(mine && theirs, `both took cards (${mine}, ${theirs})`); assert.ok(sentBy[0] + sentBy[1] > 0, 'and a card was sent');
  // Back after a reload, at the same seat, and the table is set as it was.
  await page.reload({ timeout: LONG, waitUntil: 'domcontentloaded' });
  await waitOn(page, () => { const P = window.__archives && window.__archives.play; return P && P.online && P.online.seat === 1 && ['choose', 'remote', 'over'].includes(P.phase); }, null, { polling: 500, timeout: LONG }); await same();
  f.close(); assert.deepEqual(page.errors, []);
});

test('online cards: join a gin room in the second seat; the other hand and the stock are only ever card backs here', { timeout: LONG * 3 }, async t => {
  t.after(closeAll);
  const r = await fetch(ONLINE + '/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'gin' }) }).then(x => x.json());
  const f = friend(r.code, r.token);
  const page = await newPage(`${base}/index.html?debug&join=${r.code}`);
  await waitOn(page, () => { const P = window.__archives.play; return P.online && ['choose', 'remote'].includes(P.phase); }, null, { polling: 500, timeout: LONG });
  // What this page holds: its own ten cards, face values; the host's hand and the stock, backs (negative) only.
  const hands = () => page.evaluate(() => { const G = window.__archives.play.game; return { mine: G.hands[1].slice(), theirs: G.hands[0].slice(), stock: G.stock.slice(), up: G.hands[1].map(c => { const m = window.__archives.play.P.mesh.get(c); return m && Math.abs(m.rotation.z) < 0.01; }) }; });
  for (let k = 0; k < 6; k++) {
    // Our move when it is our turn (read then, when no move is being played); then the friend's.
    await waitOn(page, () => { const P = window.__archives.play; return P.phase === 'choose' && P.cur === P.online.seat; }, null, { polling: 500, timeout: LONG });
    const h = await hands();
    assert.ok(h.mine.length >= 10 && h.mine.every(c => c >= 0), 'your own cards, face values');
    assert.ok(h.theirs.every(c => c < 0), 'the host\'s cards: backs only');
    assert.ok(h.stock.every(c => c < 0), 'the stock: backs only');
    assert.ok(h.up.every(Boolean), 'your own hand is face up on your side');
    await page.evaluate(() => { const A = window.__archives, P = A.play; A.choose(P.moves[(Math.random() * P.moves.length) | 0]); });
    await page.waitForTimeout(2500);
  }
  assert.ok(!(await page.evaluate(() => document.getElementById('lm-msg').textContent)).includes('Scribe'));
  await page.screenshot({ path: join(OUT, 'online-gin.png'), clip: { x: 0, y: 0, width: 760, height: 520 }, timeout: LONG, animations: 'disabled' });
  f.close();
  assert.deepEqual(page.errors, []);
});

test('online cards: join a Scopa room as guest; the host\'s hand and the stock are only ever card backs here', { timeout: LONG * 3 }, async t => {
  t.after(closeAll);
  const r = await fetch(ONLINE + '/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'scopa' }) }).then(x => x.json());
  const f = friend(r.code, r.token);
  const page = await newPage(`${base}/index.html?debug&join=${r.code}`);
  await waitOn(page, () => { const P = window.__archives.play; return P.online && P.game.id === 'scopa' && ['choose', 'remote'].includes(P.phase); }, null, { polling: 500, timeout: LONG });
  for (let k = 0; k < 6; k++) {
    // Read at your own turn, when no move is being played (a card on its way is not yet in its place).
    await waitOn(page, () => { const P = window.__archives.play; return P.phase === 'choose' && P.cur === P.online.seat || P.phase === 'over'; }, null, { polling: 500, timeout: LONG });
    if (await page.evaluate(() => window.__archives.play.phase === 'over')) break;
    const h = await page.evaluate(() => { const A = window.__archives, G = A.play.game, P = A.play.P; return { mine: G.hands[1].slice(), theirs: G.hands[0].slice(), stock: G.stock.slice(), near: G.hands[1].every(c => { const m = P.mesh.get(c); return m && m.position.z > 0 && Math.abs(m.rotation.z) < 0.01; }), view: A.play.ex.group.worldToLocal(A.camera.position.clone()).z }; });
    assert.ok(h.mine.every(c => c >= 0) && h.theirs.every(c => c < 0) && h.stock.every(c => c < 0), 'only your own cards are faces');
    assert.ok(h.near, 'your hand is laid on the near side, face up');
    assert.ok(h.view > 0, 'and the view is from that side: a card table does not turn round for the second seat');
    await page.evaluate(() => { const A = window.__archives, P = A.play; A.choose(P.moves[(Math.random() * P.moves.length) | 0]); });
    await page.waitForTimeout(2500);
  }
  assert.ok(!(await page.evaluate(() => document.getElementById('lm-msg').textContent)).includes('Scribe'));
  await page.screenshot({ path: join(OUT, 'online-scopa-guest.png'), clip: { x: 0, y: 0, width: 760, height: 520 }, timeout: LONG, animations: 'disabled' });
  f.close();
  assert.deepEqual(page.errors, []);
});

// The end of a hand, from each seat: the host (who deals the next hand) reads the scores once, not twice, and the
// guest reads them too, above "Waiting for your friend", instead of losing them when the waiting message comes.
for (const seat of [0, 1]) {
  test(`online cards: at the end of a Scopa hand, the ${seat ? 'guest' : 'host'} reads the scores once`, { timeout: LONG * 4 }, async t => {
    t.after(closeAll);
    let page, f;
    if (seat === 1) {
      const r = await fetch(ONLINE + '/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'scopa' }) }).then(x => x.json());
      f = friend(r.code, r.token); f.hold = st => st.stage === 'next'; // the host stops before dealing the next hand
      page = await newPage(`${base}/index.html?debug&join=${r.code}`);
    } else {
      page = await newPage(`${base}/index.html?debug`);
      await page.evaluate(() => { const A = window.__archives, ex = A.STOPS.find(s => s.game === 'scopa'); A.jump(ex.id); A.startGame(ex); });
      await waitOn(page, () => window.__archives.play.phase === 'choose', null, { polling: 500, timeout: LONG });
      await page.evaluate(() => document.getElementById('lm-onlineBtn').click());
      await page.evaluate(() => document.getElementById('lm-onOpen').click());
      await waitOn(page, () => /^[A-Z2-9]{6}$/.test(document.getElementById('lm-onCodeShow').textContent), null, { polling: 500, timeout: LONG });
      f = friend(await page.evaluate(() => document.getElementById('lm-onCodeShow').textContent));
    }
    await waitOn(page, () => { const P = window.__archives.play; return P.online && P.game.id === 'scopa' && ['choose', 'remote'].includes(P.phase); }, null, { polling: 500, timeout: LONG });
    // Play this page's cards until the hand is over (36 cards, about 18 of them from this page).
    for (let k = 0; k < 40; k++) {
      await waitOn(page, () => { const P = window.__archives.play; return P.game.stage === 'next' && ['choose', 'remote'].includes(P.phase) || P.phase === 'choose' && P.cur === P.online.seat || P.phase === 'over'; }, null, { polling: 400, timeout: LONG });
      if (await page.evaluate(() => window.__archives.play.game.stage === 'next' || window.__archives.play.phase === 'over')) break;
      await page.evaluate(() => { const A = window.__archives, P = A.play; A.choose(P.moves[(Math.random() * P.moves.length) | 0]); });
      await page.waitForTimeout(300);
    }
    await page.waitForTimeout(seat ? 9000 : 1500); // the guest first reads the friend's move alone, for a while
    const msg = await page.evaluate(() => document.getElementById('lm-msg').textContent);
    const times = msg.split('This hand:').length - 1;
    assert.equal(times, 1, `the scores appear once: ${msg}`);
    if (seat) assert.match(msg, /Waiting for your friend/);
    else assert.match(msg, /Press Next hand|Press See the result/);
    f.close();
    assert.deepEqual(page.errors, []);
  });
}

// The newer card tables, each joined as guest: only this seat's own cards (or tiles) are faces, a few turns go
// by on both sides, and the page neither errs nor speaks of the Scribe.
for (const id of ['cassino', 'conquian', 'piquet', 'dominoes', 'koikoi', 'tarocchi', 'cribbage', 'primero', 'bezique', 'pinochle']) {
  test(`online cards: join a ${id} room as guest; the other hand is only ever backs here`, { timeout: LONG * 3 }, async t => {
    t.after(closeAll);
    const r = await fetch(ONLINE + '/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: id }) }).then(x => x.json());
    const f = friend(r.code, r.token);
    const page = await newPage(`${base}/index.html?debug&join=${r.code}`);
    await waitOn(page, id => { const P = window.__archives.play; return P.online && P.game.id === id && ['choose', 'remote'].includes(P.phase); }, id, { polling: 500, timeout: LONG });
    for (let k = 0; k < 4; k++) {
      // Look between moves, not while one is being played: a move the page cannot finish alone (at Bézique and
      // Pinochle, whether the other player melds before the draw) is laid out again from the server's state.
      await waitOn(page, () => ['choose', 'remote', 'over'].includes(window.__archives.play.phase), null, { polling: 200, timeout: LONG });
      const h = await page.evaluate(() => { const G = window.__archives.play.game; return { mine: G.hands[1].slice(), theirs: G.hands[0].slice(), shown: !!G.shown, view: window.__archives.play.ex.group.worldToLocal(window.__archives.camera.position.clone()).z }; }); // Primero turns both hands up at the showdown
      assert.ok(h.mine.every(c => c >= 0), `${id}: your own cards are faces`);
      assert.ok(h.shown || h.theirs.every(c => c < 0), `${id}: the other hand is only backs`);
      assert.ok(h.view > 0, `${id}: the view is from your own hand's side`);
      await waitOn(page, () => { const P = window.__archives.play; return P.phase === 'choose' && P.cur === P.online.seat || P.phase === 'over'; }, null, { polling: 500, timeout: LONG });
      if (await page.evaluate(() => window.__archives.play.phase === 'over')) break;
      await page.evaluate(() => { const A = window.__archives, P = A.play; A.choose(P.moves[(Math.random() * P.moves.length) | 0]); });
      await page.waitForTimeout(2500);
    }
    assert.ok(!(await page.evaluate(() => document.getElementById('lm-msg').textContent)).includes('Scribe'), `${id}: no Scribe in an online game`);
    f.close();
    assert.deepEqual(page.errors, []);
  });
}

// Tables for three or four: a friend opens a room for two people, as partners where the game has them (the Scribe
// in the other seats); this page joins, across the table at a table for four (seat 2), on the left at one for
// three (seat 1). Its own hand is in front of it, face up; every other hand is backs (at Karnöffel, partners'
// hands are open to each other); the Scribe's seats move by themselves on the server.
const MULTI_SEATS = { spades: [2, 'North'], hearts: [2, 'North'], whist: [2, 'North'], euchre: [2, 'North'], bridge: [2, 'North'], karnoffel: [2, 'North'], madiao: [2, 'North'], popejoan: [2, 'North'], nainjaune: [2, 'North'], skat: [1, 'West'], ombre: [1, 'East'], ganjifa: [1, 'East'] };
for (const [id, [seatWant, placeWant]] of Object.entries(MULTI_SEATS)) {
  test(`online, ${seatWant === 2 ? 'four' : 'three'} seats: join a ${id} room for two as the friend ${seatWant === 2 ? 'across the table' : 'beside you'}`, { timeout: LONG * 3 }, async t => {
    t.after(closeAll);
    const r = await fetch(ONLINE + '/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: id, players: 2, partners: true }) }).then(x => x.json());
    assert.equal(r.players, 2);
    const f = friend(r.code, r.token);
    const page = await newPage(`${base}/index.html?debug&join=${r.code}`);
    await waitOn(page, id => { const P = window.__archives.play; return P.online && P.game.id === id && ['choose', 'remote'].includes(P.phase); }, id, { polling: 500, timeout: LONG });
    // Where you sit heads the messages until your first turn (read here from what the page said, as the first
    // turn may already have come and gone).
    const hello = await page.evaluate(() => window.__archives.play.online.seatedAs || '');
    assert.ok(hello.includes(`You sit ${placeWant}`), `${id}: told where you sit (${hello.slice(0, 120)})`);
    for (let k = 0; k < 4; k++) {
      // Read the hands at your own turn: while another seat's move plays, its card is shown in that hand
      // (the move's "before"), as it is about to be played.
      // At Bridge this seat may be the dummy, which South then plays: nothing to do for thirteen tricks.
      await waitOn(page, () => { const P = window.__archives.play, G = P.game; return P.phase === 'choose' && P.cur === P.online.seat || P.phase === 'over' || G.need === 'play' && G.dummy === P.online.seat && P.phase !== 'anim'; }, null, { polling: 500, timeout: LONG });
      if (await page.evaluate(() => window.__archives.play.phase === 'over')) break;
      const h = await page.evaluate(id => { const A = window.__archives, G = A.play.game, me = A.play.online.seat; return { me, mine: G.hands[me].slice(), theirs: [0, 1, 2, 3].filter(s => s < G.hands.length && s !== me && !(G.dummyShown && s === G.dummy) && !(id === 'karnoffel' && (s & 1) === (me & 1)) && !(G.need === 'next')).flatMap(s => G.hands[s]), view: A.play.ex.group.worldToLocal(A.camera.position.clone()).z, near: G.hands[me].every(c => { const m = A.play.P.mesh.get(c); return m && m.position.z > 0.2; }) }; }, id);
      assert.equal(h.me, seatWant, `${id}: the seat for the second person`);
      assert.ok(h.mine.every(c => c >= 0), `${id}: your own cards are faces`);
      assert.ok(h.theirs.every(c => c < 0), `${id}: every other hand is backs`);
      assert.ok(h.near, `${id}: your hand is in front of you`);
      assert.ok(h.view > 0, `${id}: the view is from your own side of the table`);
      if (await page.evaluate(() => { const P = window.__archives.play; return P.phase === 'over' || P.game.need === 'play' && P.game.dummy === P.online.seat; })) break;
      await page.evaluate(() => { const A = window.__archives, P = A.play; const ms = P.moves.filter(m => m.kind !== 'level' && m.kind !== 'back'); A.choose(ms.length ? ms[(Math.random() * ms.length) | 0] : P.moves[0]); });
      await page.waitForTimeout(2500);
    }
    if (id === 'spades') await page.screenshot({ path: join(OUT, 'online-spades-north.png'), clip: { x: 0, y: 0, width: 760, height: 520 }, timeout: LONG, animations: 'disabled' });
    f.close();
    assert.deepEqual(page.errors, []);
  });
}

// Boards for four: a friend opens a room for two (the Scribe plays the other two armies); this page joins as the
// army across the board (seat 2), and looks at the board from its own side. At Chaturaji it throws its own dice.
for (const id of ['chaturaji', 'fourseasons']) {
  test(`online, a board for four: join a ${id} room for two, across the board`, { timeout: LONG * 3 }, async t => {
    t.after(closeAll);
    const r = await fetch(ONLINE + '/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: id, players: 2 }) }).then(x => x.json());
    assert.equal(r.players, 2);
    const f = friend(r.code, r.token);
    const page = await newPage(`${base}/index.html?debug&join=${r.code}`);
    await waitOn(page, id => { const P = window.__archives.play; return P.online && P.game.id === id && ['choose', 'remote', 'throw'].includes(P.phase); }, id, { polling: 500, timeout: LONG });
    const s = await page.evaluate(() => { const A = window.__archives; return { me: A.play.online.seat, hello: A.play.online.seatedAs || '', view: A.play.ex.group.worldToLocal(A.camera.position.clone()).z }; });
    assert.equal(s.me, 2, `${id}: the army across the board`);
    assert.match(s.hello, id === 'chaturaji' ? /You sit Red/ : /You sit White/, `${id}: told where you sit`);
    assert.ok(s.view < 0, `${id}: the view is from your own side of the board, across from the host`);
    for (let k = 0; k < 3; k++) {
      await waitOn(page, () => { const P = window.__archives.play; return (P.phase === 'choose' || P.phase === 'throw') && P.cur === P.online.seat || P.phase === 'over'; }, null, { polling: 500, timeout: LONG });
      if (await page.evaluate(() => window.__archives.play.phase === 'over')) break;
      if (await page.evaluate(() => window.__archives.play.phase === 'throw')) {
        // Click Throw as a player would, and again if nothing happens. A click that never takes is logged with the
        // button as it was, to find out why: the Chaturaji test has twice sat on "Throw the dice" for five minutes.
        const before = await page.evaluate(() => document.getElementById('lm-msg').textContent);
        for (let k = 0; k < 4; k++) {
          const btn = await page.evaluate(() => { const b = document.getElementById('lm-throwBtn'); const s = { disabled: b.disabled, hidden: b.hidden || !b.offsetParent, phase: window.__archives.play.phase }; b.click(); return s; });
          if (await page.waitForFunction(() => window.__archives.play.phase !== 'throw', null, { polling: 300, timeout: 20000 }).then(() => true, () => false)) break;
          console.log(`${id}: Throw clicked, nothing happened: ${JSON.stringify(btn)}`);
        }
        // A throw with no move passes the dice on; the Scribe's armies can play out between two looks, and the dice
        // come back for a new throw. That counts as a turn taken, as does a move to choose.
        await waitOn(page, before => { const P = window.__archives.play; return P.phase === 'choose' || P.phase === 'remote' || P.phase === 'over' || (P.phase === 'throw' && document.getElementById('lm-msg').textContent !== before); }, before, { polling: 300, timeout: LONG });
        if (await page.evaluate(() => window.__archives.play.phase !== 'choose')) continue;
      }
      await page.evaluate(() => { const A = window.__archives, P = A.play; const ms = P.moves.filter(m => !m.pass); A.choose(ms.length ? ms[(Math.random() * ms.length) | 0] : P.moves[0]); });
      await page.waitForTimeout(2500);
    }
    f.close();
    assert.deepEqual(page.errors, []);
  });
}

// Ludo at a table of four with two people: the friend opens the room, this page joins across the board (yellow),
// and the Scribe plays green and blue on the server. Every seat is named by its colour, and this page throws its own.
test('online, Ludo at a table of four: two people, the Scribe in the other two seats', { timeout: LONG * 3 }, async t => {
  t.after(closeAll);
  const r = await fetch(ONLINE + '/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'ludo', seats: 4, players: 2 }) }).then(x => x.json());
  assert.equal(r.players, 2);
  const f = friend(r.code, r.token);
  const page = await newPage(`${base}/index.html?debug&join=${r.code}`);
  await waitOn(page, () => { const P = window.__archives.play; return P.online && P.game.id === 'ludo' && ['choose', 'remote', 'throw'].includes(P.phase); }, null, { polling: 500, timeout: LONG });
  const s = await page.evaluate(() => { const A = window.__archives, G = A.play.game; return { me: A.play.online.seat, n: G.n, names: G.names, hello: A.play.online.seatedAs || '', score: document.getElementById('lm-score').textContent }; });
  assert.equal(s.me, 2, 'the seat across the board');
  assert.equal(s.n, 4);
  assert.deepEqual(s.names, ['Red', 'The green Scribe', 'Yellow', 'The blue Scribe']);
  assert.match(s.hello, /You play yellow\. The Scribe plays green and blue\./);
  assert.match(s.score, /Yellow \(you\)/);
  const before = await page.evaluate(() => document.getElementById('lm-msg').textContent);
  for (let k = 0; k < 3; k++) {
    await waitOn(page, () => { const P = window.__archives.play; return (P.phase === 'choose' || P.phase === 'throw') && P.cur === P.online.seat || P.phase === 'over'; }, null, { polling: 500, timeout: LONG });
    if (await page.evaluate(() => window.__archives.play.phase === 'over')) break;
    if (await page.evaluate(() => window.__archives.play.phase === 'throw')) {
      // A throw with no six passes the die round the table and back, often to the very same prompt: the throw is
      // known to have come back by the page's last roll, a new one from the server.
      await page.evaluate(() => { window.__rollBefore = window.__archives.play.roll; document.getElementById('lm-throwBtn').click(); });
      await waitOn(page, () => { const P = window.__archives.play; return P.roll !== window.__rollBefore && (P.phase === 'choose' || P.phase === 'remote' || P.phase === 'over' || P.phase === 'throw'); }, null, { polling: 300, timeout: LONG });
      if (await page.evaluate(() => window.__archives.play.phase !== 'choose')) continue;
    }
    await page.evaluate(() => { const A = window.__archives, P = A.play; A.choose(P.moves[(Math.random() * P.moves.length) | 0]); });
    await page.waitForTimeout(2500);
  }
  assert.notEqual(await page.evaluate(() => document.getElementById('lm-msg').textContent), before, 'the game moved on');
  f.close();
  assert.deepEqual(page.errors, []);
});

// Mahjong for two: the friend opens the room, the Scribe plays South and North, and this page sits across the
// table at West. Its own tiles are faces, at the front of the table; everyone else's are backs.
test('online, Mahjong for two: join as West; your tiles in front of you, every other hand only backs', { timeout: LONG * 3 }, async t => {
  t.after(closeAll);
  const r = await fetch(ONLINE + '/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'mahjong', players: 2 }) }).then(x => x.json());
  assert.equal(r.players, 2);
  const f = friend(r.code, r.token);
  const page = await newPage(`${base}/index.html?debug&join=${r.code}`);
  await waitOn(page, () => { const P = window.__archives.play; return P.online && P.game.id === 'mahjong' && ['choose', 'remote'].includes(P.phase); }, null, { polling: 500, timeout: LONG });
  const hello = await page.evaluate(() => window.__archives.play.online.seatedAs || '');
  assert.match(hello, /You sit West/, `told where you sit (${hello.slice(0, 120)})`);
  for (let k = 0; k < 4; k++) {
    await waitOn(page, () => { const P = window.__archives.play; return P.phase === 'choose' && P.cur === P.online.seat || P.phase === 'over'; }, null, { polling: 500, timeout: LONG });
    const h = await page.evaluate(() => { const A = window.__archives, G = A.play.game, me = A.play.online.seat, ex = A.play.ex; return { me, over: A.play.phase === 'over', mine: G.hands[me].slice(), theirs: [0, 1, 2, 3].filter(s => s !== me).flatMap(s => G.hands[s]), wall: G.wall.every(c => c < 0), near: G.hands[me].every(c => ex.pieces[c].visible && ex.pieces[c].position.z > 0.2), view: ex.group.worldToLocal(A.camera.position.clone()).z }; });
    assert.equal(h.me, 2, 'the seat across the table');
    if (h.over) break;
    assert.ok(h.mine.every(c => c >= 0), 'your own tiles are faces');
    assert.ok(h.theirs.every(c => c < 0) && h.wall, 'every other hand, and the wall, only backs');
    assert.ok(h.near, 'your tiles are in front of you');
    assert.ok(h.view > 0, 'the view is from your own side of the table');
    await page.evaluate(() => { const A = window.__archives, P = A.play; const ms = P.moves.filter(m => m.kind !== 'pass'); A.choose(ms.length ? ms[(Math.random() * ms.length) | 0] : P.moves[0]); });
    await page.waitForTimeout(2500);
  }
  f.close();
  assert.deepEqual(page.errors, []);
});

test('online cards: open an Écarté room as host; the guest\'s hand and the talon are only ever card backs here', { timeout: LONG * 3 }, async t => {
  t.after(closeAll);
  const page = await newPage(`${base}/index.html?debug`);
  await page.evaluate(() => { const A = window.__archives, ex = A.STOPS.find(s => s.game === 'ecarte'); A.jump(ex.id); A.startGame(ex); });
  await waitOn(page, () => !!document.getElementById('lm-onlineBtn'), null, { polling: 500, timeout: LONG });
  await page.evaluate(() => document.getElementById('lm-onlineBtn').click());
  await page.evaluate(() => document.getElementById('lm-onOpen').click());
  await waitOn(page, () => /^[A-Z2-9]{6}$/.test(document.getElementById('lm-onCodeShow').textContent), null, { polling: 500, timeout: LONG });
  const f = friend(await page.evaluate(() => document.getElementById('lm-onCodeShow').textContent));
  await waitOn(page, () => { const P = window.__archives.play; return P.online && P.game.id === 'ecarte' && ['choose', 'remote'].includes(P.phase); }, null, { polling: 500, timeout: LONG });
  for (let k = 0; k < 5; k++) {
    const h = await page.evaluate(() => { const G = window.__archives.play.game; return { mine: G.hands[0].slice(), theirs: G.hands[1].slice(), talon: G.stock.slice(), theirDiscards: G.discards[1].slice() }; });
    assert.ok(h.mine.every(c => c >= 0) && h.theirs.every(c => c < 0) && h.talon.every(c => c < 0) && h.theirDiscards.every(c => c < 0), 'only your own cards are faces');
    await waitOn(page, () => { const P = window.__archives.play; return P.phase === 'choose' && P.cur === P.online.seat || P.phase === 'over'; }, null, { polling: 500, timeout: LONG });
    if (await page.evaluate(() => window.__archives.play.phase === 'over')) break;
    await page.evaluate(() => { const A = window.__archives, P = A.play; A.choose(P.moves[(Math.random() * P.moves.length) | 0]); });
    await page.waitForTimeout(2500);
  }
  f.close();
  assert.deepEqual(page.errors, []);
});

// The Games Desk: a room with no game, the friend's suggestion accepted, the game saved to a sealed file, the
// table left and come back to, and the file carried on in a new room, each player back in their seat.
test('the Games Desk: a suggestion accepted, a sealed save, and the game carried on in a new room', { timeout: LONG * 4 }, async t => {
  t.after(closeAll);
  const page = await newPage(`${base}/index.html?debug`);
  await page.evaluate(() => { const A = window.__archives; A.jump('lobby'); });
  await waitOn(page, () => [...document.querySelectorAll('#lm-placardActions .btn')].some(b => b.textContent === 'Open the Augur\'s Desk'), null, { polling: 500, timeout: LONG });
  await page.evaluate(() => [...document.querySelectorAll('#lm-placardActions .btn')].find(b => b.textContent === 'Open the Augur\'s Desk').click());
  assert.equal(await page.evaluate(() => !document.getElementById('lm-online').hidden && document.querySelectorAll('#lm-onSteps li').length), 4, 'the desk opens with its four steps');
  await page.evaluate(() => document.getElementById('lm-onOpen').click());
  await waitOn(page, () => /^[A-Z2-9]{6}$/.test(document.getElementById('lm-onCodeShow').textContent), null, { polling: 500, timeout: LONG });
  const code = await page.evaluate(() => document.getElementById('lm-onCodeShow').textContent);
  await page.screenshot({ path: join(OUT, 'online-desk.png'), clip: { x: 0, y: 0, width: 760, height: 520 }, timeout: LONG, animations: 'disabled' });
  // The friend joins and suggests Kalah; the page sees it at the desk and accepts.
  const f = friend(code); await f.opened; await f.wait(m => m.t === 'welcome');
  assert.equal(await page.evaluate(() => window.__archives.play.phase !== 'choose'), true, 'no game begins by itself');
  f.send({ t: 'propose', game: 'kalah' });
  await waitOn(page, () => !document.getElementById('lm-onProposal').hidden && !document.getElementById('lm-onPropYes').hidden, null, { polling: 500, timeout: LONG });
  assert.match(await page.evaluate(() => document.getElementById('lm-onPropText').textContent), /Your friend suggests Kalah/);
  await page.evaluate(() => document.getElementById('lm-onAccept').click());
  await waitOn(page, () => { const P = window.__archives.play; return P.online && P.game.id === 'kalah' && ['choose', 'remote'].includes(P.phase); }, null, { polling: 500, timeout: LONG });
  assert.equal(await page.evaluate(() => window.__archives.play.online.seat), 1, 'the friend suggested it, so the friend moves first');
  await playTurns(page, f, 2);
  // Save: a sealed file comes down; the friend is sent nothing.
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: LONG }), page.evaluate(() => document.getElementById('lm-saveBtn').click())]);
  const file = JSON.parse(readFileSync(await dl.path(), 'utf8'));
  assert.equal(file.librarium, 'online-save'); assert.equal(file.game, 'kalah'); assert.equal(file.seat, 1); assert.match(file.sealed, /^L1\./);
  assert.ok(!file.sealed.includes('kalah') && !('state' in file), 'the game is sealed');
  const atSave = JSON.parse(await engine(page));
  // Leaving the table keeps the room: the desk says the game is on, and Back to the table returns to it.
  await page.evaluate(() => window.__archives.leaveGame());
  await waitOn(page, () => !document.getElementById('lm-online').hidden && !document.getElementById('lm-onGame').hidden, null, { polling: 500, timeout: LONG });
  await page.evaluate(() => document.getElementById('lm-onBack').click());
  await waitOn(page, () => { const P = window.__archives.play; return P.online && P.game.id === 'kalah' && ['choose', 'remote'].includes(P.phase); }, null, { polling: 500, timeout: LONG });
  // Leave the room altogether; open a new one, and bring the file: the new friend is asked, and accepts.
  f.auto = false;
  await page.evaluate(() => { window.__archives.leaveGame(); });
  await waitOn(page, () => !document.getElementById('lm-online').hidden, null, { polling: 500, timeout: LONG });
  await page.evaluate(() => document.getElementById('lm-onLeaveRoom').click());
  f.close();
  await waitOn(page, () => !document.getElementById('lm-onStart').hidden, null, { polling: 500, timeout: LONG });
  await page.setInputFiles('#lm-onFile', { name: 'saved.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await waitOn(page, () => /^[A-Z2-9]{6}$/.test(document.getElementById('lm-onCodeShow').textContent) && !document.getElementById('lm-onProposal').hidden, null, { polling: 500, timeout: LONG });
  assert.match(await page.evaluate(() => document.getElementById('lm-onPropText').textContent), /You asked to carry on your game of Kalah/);
  const code2 = await page.evaluate(() => document.getElementById('lm-onCodeShow').textContent);
  assert.notEqual(code2, code);
  const f2 = friend(code2); await f2.opened;
  const w2 = await f2.wait(m => m.t === 'welcome');
  assert.ok(w2.proposal && w2.proposal.resume && w2.proposal.game === 'kalah', 'the new friend is asked to carry on the saved game');
  f2.send({ t: 'answer', yes: true });
  await waitOn(page, () => { const P = window.__archives.play; return P.online && P.game.id === 'kalah' && ['choose', 'remote'].includes(P.phase); }, null, { polling: 500, timeout: LONG });
  assert.equal(await page.evaluate(() => window.__archives.play.online.seat), 1, 'back in the seat it had, though this page opened the room');
  const back = JSON.parse(await engine(page));
  assert.deepEqual(back.p, atSave.p, 'the pits as they were saved');
  f2.close();
  assert.deepEqual(page.errors, []);
});

// Chat: at the desk before a game, and at the table during one. A message is shown as text, never as markup; one
// that arrives with the panel shut counts on the Chat button and shows for a moment; typing never reaches the
// table's keys; and what the page sends reaches the friend.
test('chat: at the Games Desk and at the table, as text, counted while unread, typed without moving anything', { timeout: LONG * 3 }, async t => {
  t.after(closeAll);
  const page = await newPage(`${base}/index.html?debug`);
  await page.evaluate(() => { window.__archives.jump('lobby'); });
  await waitOn(page, () => [...document.querySelectorAll('#lm-placardActions .btn')].some(b => b.textContent === 'Open the Augur\'s Desk'), null, { polling: 500, timeout: LONG });
  await page.evaluate(() => [...document.querySelectorAll('#lm-placardActions .btn')].find(b => b.textContent === 'Open the Augur\'s Desk').click());
  await page.evaluate(() => document.getElementById('lm-onOpen').click());
  await waitOn(page, () => /^[A-Z2-9]{6}$/.test(document.getElementById('lm-onCodeShow').textContent), null, { polling: 500, timeout: LONG });
  const code = await page.evaluate(() => document.getElementById('lm-onCodeShow').textContent);
  const f = friend(code); await f.opened; await f.wait(m => m.t === 'welcome');
  // At the desk: the friend's message, markup and all, arrives as text; the desk is open, so nothing is unread.
  f.send({ t: 'chat', text: '<img src=x onerror="window.__pwned=1">hello' });
  await waitOn(page, () => document.querySelectorAll('#lm-onChatLog li').length === 1, null, { polling: 300, timeout: LONG });
  const desk = await page.evaluate(() => { const li = document.querySelector('#lm-onChatLog li'); return { text: li.textContent, img: !!li.querySelector('img'), who: li.querySelector('.who span').textContent, unread: !document.getElementById('lm-chatUnread').hidden, pwned: !!window.__pwned }; });
  assert.deepEqual(desk, { text: desk.text, img: false, who: 'Your friend', unread: false, pwned: false });
  assert.match(desk.text, /<img src=x onerror="window.__pwned=1">hello$/);
  await page.fill('#lm-onChatText', '  shall we play kalah?  ');
  await page.press('#lm-onChatText', 'Enter');
  const got = await f.wait(m => m.t === 'chat' && m.msg.seat === 0);
  assert.equal(got.msg.text, 'shall we play kalah?');
  await waitOn(page, () => document.querySelectorAll('#lm-onChatLog li').length === 2 && document.querySelector('#lm-onChatLog li:last-child').classList.contains('mine'), null, { polling: 300, timeout: LONG });
  assert.equal(await page.evaluate(() => document.getElementById('lm-onChatText').value), '', 'the line is cleared once sent');
  await page.screenshot({ path: join(OUT, 'online-chat-desk.png'), clip: { x: 0, y: 0, width: 760, height: 520 }, timeout: LONG, animations: 'disabled' });
  // A game begins; at the table, the Chat button shows, and the history came along.
  f.send({ t: 'propose', game: 'kalah' });
  await waitOn(page, () => !document.getElementById('lm-onProposal').hidden && !document.getElementById('lm-onPropYes').hidden, null, { polling: 500, timeout: LONG });
  f.auto = false;
  await page.evaluate(() => document.getElementById('lm-onAccept').click());
  await waitOn(page, () => { const P = window.__archives.play; return P.online && P.game.id === 'kalah' && !document.getElementById('lm-chatBtn').hidden; }, null, { polling: 500, timeout: LONG });
  // A message with the panel shut: counted, and shown for a moment under the bar.
  await new Promise(r => setTimeout(r, 700));
  f.send({ t: 'chat', text: 'good luck!' });
  await waitOn(page, () => !document.getElementById('lm-chatUnread').hidden && document.getElementById('lm-chatPeek').textContent.includes('good luck!'), null, { polling: 300, timeout: LONG });
  assert.equal(await page.evaluate(() => [document.getElementById('lm-chatUnread').textContent, document.getElementById('lm-chatBtn').getAttribute('aria-label')].join('|')), '1|Chat, 1 new');
  // Open it: everything so far, nothing unread; typing an M does not switch the hints off.
  await page.evaluate(() => document.getElementById('lm-chatBtn').click());
  const open = await page.evaluate(() => ({ items: document.querySelectorAll('#lm-chatLog li').length, unread: !document.getElementById('lm-chatUnread').hidden, rules: !document.getElementById('lm-rules').hidden, marks: document.getElementById('lm-marksBtn').getAttribute('aria-pressed') }));
  assert.deepEqual([open.items, open.unread, open.rules], [3, false, false]);
  await page.focus('#lm-chatText'); await page.keyboard.type('mm gg');
  assert.equal(await page.evaluate(() => document.getElementById('lm-marksBtn').getAttribute('aria-pressed')), open.marks, 'typing M in the chat leaves the hints alone');
  await page.keyboard.press('Enter');
  assert.equal((await f.wait(m => m.t === 'chat' && m.msg.seat === 0)).msg.text, 'mm gg');
  await waitOn(page, () => document.querySelectorAll('#lm-chatLog li').length === 4, null, { polling: 300, timeout: LONG });
  await page.screenshot({ path: join(OUT, 'online-chat-table.png'), clip: { x: 0, y: 0, width: 760, height: 520 }, timeout: LONG, animations: 'disabled' });
  // Escape puts the panel away; opening the rules would too.
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.getElementById('lm-chat').hidden), true);
  assert.deepEqual(page.errors, []);
});

// Games at one screen and against the Scribe save to a plain file and come back from the desk as they were.
test('saved games: a chess game against the Scribe and an Ur game at one screen go to a file and come back', { timeout: LONG * 3 }, async t => {
  t.after(closeAll);
  const page = await newPage(`${base}/index.html?debug`);
  const sit = id => page.evaluate(id => { const A = window.__archives, ex = A.STOPS.find(s => s.game === id); A.jump(ex.id); A.startGame(ex); }, id);
  const saveFile = async () => { const [dl] = await Promise.all([page.waitForEvent('download', { timeout: LONG }), page.evaluate(() => document.getElementById('lm-saveBtn').click())]); return JSON.parse(readFileSync(await dl.path(), 'utf8')); };
  const bring = async file => {
    await page.evaluate(() => { const A = window.__archives; A.leaveGame(); });
    await page.evaluate(() => document.getElementById('lm-deskBtn').click());
    await waitOn(page, () => !document.getElementById('lm-online').hidden, null, { polling: 500, timeout: LONG });
    await page.setInputFiles('#lm-onFile', { name: 'saved.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  };
  // Chess against the Scribe: one move each, then save at the start of the next turn.
  await sit('chess');
  await waitOn(page, () => window.__archives.play.phase === 'choose', null, { polling: 500, timeout: LONG });
  await page.evaluate(() => { const A = window.__archives, P = A.play; A.choose(P.moves[0]); });
  await waitOn(page, () => { const P = window.__archives.play; return P.phase === 'choose' && P.cur === 0; }, null, { polling: 500, timeout: LONG });
  const chess = await saveFile();
  assert.equal(chess.librarium, 'game-save'); assert.equal(chess.game, 'chess'); assert.equal(chess.hotseat, false);
  await bring(chess);
  await waitOn(page, () => { const P = window.__archives.play; return P.game && P.game.id === 'chess' && P.phase === 'choose' && P.resumed; }, null, { polling: 500, timeout: LONG });
  assert.deepEqual(JSON.parse(await engine(page)).b, chess.state.b, 'the board as it was saved');
  // Ur at one screen: save before a throw; it comes back at one screen, with the same player to throw.
  await page.evaluate(() => { const A = window.__archives; A.leaveGame(); });
  await sit('ur');
  await waitOn(page, () => !!document.querySelector('#lm-variant button'), null, { polling: 500, timeout: LONG });
  await page.evaluate(() => { const b = [...document.querySelectorAll('#lm-variant button')].find(x => x.textContent === 'A friend'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); });
  await waitOn(page, () => { const P = window.__archives.play; return P.hotseat && P.phase === 'throw'; }, null, { polling: 500, timeout: LONG });
  for (let k = 0; k < 40; k++) { // a few throws and moves, ending before a throw
    const ph = await page.evaluate(() => window.__archives.play.phase);
    if (k >= 4 && ph === 'throw') break;
    await page.evaluate(() => { const A = window.__archives, P = A.play; if (P.phase === 'throw') A.humanThrow(); else if (P.phase === 'choose') A.choose(P.moves[0]); });
    await page.waitForTimeout(1500);
  }
  await waitOn(page, () => window.__archives.play.phase === 'throw', null, { polling: 500, timeout: LONG });
  const ur = await saveFile();
  assert.equal(ur.game, 'ur'); assert.equal(ur.hotseat, true);
  const turn = await page.evaluate(() => window.__archives.play.cur);
  assert.equal(ur.turn, turn);
  await bring(ur);
  await waitOn(page, () => { const P = window.__archives.play; return P.game && P.game.id === 'ur' && P.hotseat && P.phase === 'throw' && P.resumed; }, null, { polling: 500, timeout: LONG });
  assert.equal(await page.evaluate(() => window.__archives.play.cur), turn, 'the same player to throw');
  assert.deepEqual(JSON.parse(await engine(page)).pos, ur.state.pos, 'the pieces as they were');
  // A file that is not a saved game is refused at the desk.
  await page.setInputFiles('#lm-onFile', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  await waitOn(page, () => !document.getElementById('lm-onErr').hidden, null, { polling: 500, timeout: LONG });
  assert.deepEqual(page.errors, []);
});
