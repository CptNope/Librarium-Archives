/* ------------------------------------------------------------- a race on the clock
 * Karuta is played against the time a poem takes to read. The words come up a syllable at a time (raceVerse), and a touch
 * counts from the moment the finger or button goes down. The clock stands still while the page is hidden or a panel is open.
 * Arrows move over the cards and Enter touches one; N says the card is not on the mat.
 *
 * Online the reading runs on each device by itself, so nobody's connection makes them late: a touch goes to the server with
 * the time it was made (raceSend), and the server asks the other page what it had done by then (ask). That page answers when
 * its own reading gets there, and says nothing to the player. The clock then waits for no panel, since two are listening. */
const race = { on: false, gone: 0, last: 0, at: -1, token: -1, timer: 0, down: null, kb: -1, frame: null, ask: 0, sent: 0, wrong: false, stage: '', resume: null };
const raceBox = $('#lm-verse');
const raceHeld = () => !play.online && (document.hidden || !$('#lm-rules').hidden || hudMore.classList.contains('open') || !index.hidden);
const raceSide = c => (play.game.side(c) === ME() ? 'Your side' : play.online ? 'Your friend\'s side' : 'The Scribe\'s side');
function raceStart() {
  const G = play.game; if (G.stage !== 'read') { raceStop(); if (G.stage === 'study' && race.stage !== 'study' + play.token) raceBox.hidden = true; race.stage = G.stage + play.token; return; }
  race.stage = 'read';
  if (!race.on || race.at !== G.at || race.token !== play.token) { const back = race.resume && race.resume.at === G.at ? race.resume : null; race.resume = null; race.ask = back ? back.ask : 0; race.sent = 0; race.wrong = false; race.gone = back ? back.gone : 0; race.at = G.at; race.token = play.token; race.last = performance.now(); race.shown = -1; $('#lm-rules').hidden = true; const p = G.POEMS[G.poem]; srBox.textContent = `${p.read.slice(0, 3).join(' ')}; ${p.read.slice(3).join(' ')}`; }
  race.on = true; clearInterval(race.timer); race.timer = setInterval(raceTick, 40); raceTick();
}
function raceStop(hide) { race.on = false; race.down = null; clearInterval(race.timer); raceMark(null); if (hide) raceBox.hidden = true; }
function raceTick() {
  const now = performance.now(), G = play.game; if (!race.on) return; if (race.token !== play.token || mode !== 'play' || !G.race) { raceStop(true); return; }
  if (!raceHeld()) race.gone += play.online ? now - race.last : Math.min(1000, now - race.last); race.last = now;
  const n = G.heard(G.poem, race.gone); if (n !== race.shown) { race.shown = n; raceVerse(G.poem, false, n); }
  const finger = race.down && race.down.card !== undefined && now - race.down.when < 350; // a finger is on a card: it has its say first
  if (race.ask && race.gone >= race.ask && !finger) { const t = race.ask; race.ask = 0; if (play.phase === 'choose') netSend({ t: 'choose', i: 0, aim: { at: G.at, still: t } }); }
  if (race.sent && now - race.sent > 5400) { race.sent = now - 3400; netSend({ t: 'choose', i: 0, aim: { at: G.at } }); } // no word from the friend: the server need not wait longer
  if (play.phase !== 'choose' || finger) return;
  if (play.online) { if (G.side(G.poem) < 0 && n >= G.length(G.poem) && race.gone > G.moment(G.poem, n) + 2200) raceSend({ pass: 1 }, true); return; }
  if (G.foe.length) { if (race.gone >= G.foe[0].t) choose({ pl: 0, kind: 'late', t: Math.round(race.gone) }); }
  else if (n >= G.length(G.poem) && race.gone > G.moment(G.poem, n) + 2200) choose(G.legal(0)[0]); // nobody's card: the reader goes on
}
// The poem in the panel: as far as it has been heard, or whole, with its poet and what it says.
function raceVerse(c, whole, n = 1e9) {
  const p = play.game.POEMS[c], half = play.game.half(c), put = (cls, text, on = true) => { const s = document.createElement('span'); s.className = cls + (on ? '' : ' yet'); s.textContent = text; return s; };
  raceBox.innerHTML = ''; raceBox.hidden = false; raceBox.classList.toggle('whole', !!whole); let k = 0;
  for (const part of [0, 1]) {
    const row = document.createElement('p'); row.className = part ? 'low' : 'up'; const ph = document.createElement('b');
    (part ? [3, 4] : [0, 1, 2]).forEach((i, a) => { if (a) ph.appendChild(put('dot', ' · ', k < n)); const S = p.syl[i]; let said = ''; let rest = ''; S.forEach(s => { if (++k <= n) said += s; else rest += s; }); ph.appendChild(put('said', said)); if (rest) ph.appendChild(put('said', rest, false)); });
    const kana = part ? p.low : p.up, m = Math.max(0, Math.min(kana.length, n - (part ? half : 0))), ja = document.createElement('i'); ja.lang = 'ja'; ja.append(put('said', kana.slice(0, m)), put('said', kana.slice(m), false)); row.append(ph, ja); raceBox.appendChild(row);
  }
  if (whole) { const q = document.createElement('p'); q.className = 'says'; q.textContent = p.says; const w = document.createElement('p'); w.className = 'poet'; w.textContent = `${p.poet} · poem ${c + 1}`; raceBox.append(q, w); }
}
const raceCards = () => [...play.P.card.values()].filter(m => play.game.side(m.userData.c) >= 0);
const raceAt = e => { const h = pickAt(e.clientX, e.clientY, raceCards()); return h ? h.object.userData.c : undefined; };
function raceTouch(card, t) {
  const G = play.game; if (!race.on || play.phase !== 'choose' || G.side(card) < 0) return; if (!play.online) { choose({ pl: 0, kind: 'touch', card, t: Math.round(t) }); return; }
  const live = G.side(G.poem), right = card === G.poem; play.P.flash(card, right ? 'gold' : 'ember', right ? 900 : 520); if (sfx.slap) sfx.slap(right);
  if (!right && live === G.side(card)) { setMsg('Your turn', 'Not that one, but it is on this side. Go on.', true); return; }
  if (right || live < 0 || !race.wrong) raceSend({ card, t: Math.round(t) }); if (!right && live >= 0) race.wrong = true;
}
// A word to the server about the poem being read. A touch that can settle it, and a pass, are the last this hand has to say.
function raceSend(word, quiet) {
  const G = play.game, live = G.side(G.poem), last = word.pass || word.card === G.poem || live < 0; if (!netSend({ t: 'choose', i: 0, aim: Object.assign({ at: G.at }, word) })) return;
  if (!last) { setMsg('Your turn', 'Wrong side: a fault. The card is still to be taken.', true); return; }
  play.phase = 'sent'; $('#lm-choices').hidden = true; if (!word.pass) race.sent = performance.now();
  setMsg('Your turn', word.pass ? (quiet ? 'Its card is not on the mat.' : 'Your hands are still. The reader goes on…') : word.card === G.poem ? 'You have it! Looking whether your friend was before you…' : 'Its card is not on the mat: a fault.', true);
}
function raceLook(card) { const G = play.game; raceVerse(card, true); srBox.textContent = `${raceSide(card)}: ${G.POEMS[card].read.join(' ')}. ${G.POEMS[card].says}`; play.P.flash(card, 'gold', 900); }
// Down and up on the mat. A mouse button touches at once; a finger when it lifts, if it has not slid, at the time it came down.
function raceDown(e) {
  if (mode !== 'play' || !play.game || !play.game.race || play.phase !== 'choose') return false; const st = play.game.stage; if (st !== 'read' && st !== 'study') return false;
  const card = raceAt(e); if (card === undefined) return false; if (e.pointerType === 'touch') { race.down = { card, t: race.gone, when: performance.now() }; return false; }
  if (st === 'study') raceLook(card); else raceTouch(card, race.gone); return true;
}
function raceUp(e, tap) { const d = race.down; race.down = null; if (!d || !tap || !play.game || !play.game.race) return !!d; if (play.game.stage === 'study') raceLook(d.card); else raceTouch(d.card, d.t); return true; }
function raceMark(m) { if (race.frame) { race.frame.parent && race.frame.parent.remove(race.frame); race.frame.material.dispose(); race.frame = null; } if (!m) { race.kb = -1; return; } race.kb = m.userData.c; race.frame = cardFrame(KA_W, KA_H); race.frame.position.copy(m.position); race.frame.position.y += 0.005; play.ex.group.add(race.frame); }
function raceKey(e, onButton) {
  const G = play.game; if (!G || !G.race || play.phase !== 'choose' || G.stage === 'send') return false; const go = e.code === 'Enter' || e.code === 'Space';
  if (go && onButton) return false; if (G.stage === 'after') { if (!go) return false; choose(play.moves[0]); return true; }
  if (e.code === 'KeyN' && G.stage === 'read' && !e.ctrlKey && !e.metaKey && !e.altKey) { choose(play.moves[0]); return true; }
  if (go) { if (race.kb < 0 || G.side(race.kb) < 0) return G.stage === 'read'; if (G.stage === 'read') raceTouch(race.kb, race.gone); else raceLook(race.kb); return true; }
  const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code]; if (!d) return false;
  const all = raceCards(), from = all.find(m => m.userData.c === race.kb); let best = null, far = 1e9;
  if (!from) best = all.reduce((a, m) => (m.position.z + Math.abs(m.position.x) * 0.2 > a.position.z + Math.abs(a.position.x) * 0.2 ? a : m));
  else for (const m of all) { if (m === from) continue; const x = m.position.x - from.position.x, z = m.position.z - from.position.z, on = x * d[0] + z * d[1], off = Math.abs(d[0] ? z : x); if (on > 0.01 && on + off * 3 < far) { far = on + off * 3; best = m; } }
  if (best) { raceMark(best); srBox.textContent = `${raceSide(best.userData.c)}: ${G.POEMS[best.userData.c].read.slice(3).join(' ')}. Enter to touch it.`; } return true;
}
// Hint: where the card is.
function raceHint() {
  const G = play.game; play.hintCount++; if (G.stage === 'study') { setMsg(turnName(), 'Start with your own side: learn where a few cards lie, and which poems open them.'); return; }
  const c = G.stage === 'send' ? G.gift(0) : G.poem; if (G.stage === 'after' || G.side(c) < 0) { setMsg(turnName(), G.stage === 'after' ? G.followPrompt : 'This poem\'s card is not on the mat. Keep your hands still.'); return; }
  play.P.flash(c, 'gold', 1600); setMsg(turnName(), G.stage === 'send' ? 'You could send this one.' : G.side(c) ? 'There, on the Scribe\'s side.' : 'There, on your own side.');
}
