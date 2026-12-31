/* ------------------------------------------------------------- sound
 * Every sound is made on the spot with the Web Audio API, so there are no
 * audio files to license or load. Nothing plays until the visitor's first
 * click, tap or key, as browsers require; the speaker button mutes it all. The
 * soundtrack is apart from this, with its own button (19b-music.js). */
const sfx = (() => {
  let ctx = null, master = null, noiseBuf = null, room = null, crackle = null;
  let on = store.sound !== false;
  function make() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  function ready() { if (!on) return false; if (!ctx && !make()) return false; if (ctx.state === 'suspended') ctx.resume(); if (hushed) nap(); return true; }
  // At rest (10b-pace.js) the room's hush fades and the audio channel closes, as an open one keeps a phone awake.
  // A sound in the meantime (a friend's move, a message) opens it again for as long as it lasts.
  let hushed = false, napping = 0;
  function nap() { clearTimeout(napping); napping = setTimeout(() => { if (hushed && ctx) ctx.suspend(); }, 2500); }
  PACE.onQuiet.push(v => {
    hushed = v; clearTimeout(napping); if (!ctx) return;
    if (!v && on && !document.hidden) ctx.resume();
    if (room) { const g = room.g.gain, at = ctx.currentTime; g.cancelScheduledValues(at); g.setValueAtTime(v ? 0.05 : 0, at); g.linearRampToValueAtTime(v ? 0 : 0.05, at + 1.5); }
    if (v) nap();
  });
  // A filtered burst of noise: knocks, clicks and rattles.
  function burst(t, { dur = 0.05, freq = 2000, q = 3, gain = 0.4, type = 'bandpass' } = {}) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); const at = ctx.currentTime + t;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.002); g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(at, Math.random() * 1.5); src.stop(at + dur + 0.02);
  }
  // A short pitched note with a fast decay: wood, stone, bells.
  function tone(t, { freq = 440, dur = 0.25, gain = 0.2, type = 'sine', bend = 1 } = {}) {
    const o = ctx.createOscillator(); o.type = type;
    const g = ctx.createGain(); const at = ctx.currentTime + t;
    o.frequency.setValueAtTime(freq, at); if (bend !== 1) o.frequency.exponentialRampToValueAtTime(freq * bend, at + dur);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
    o.connect(g); g.connect(master); o.start(at); o.stop(at + dur + 0.02);
  }
  // Room tone: a low hush, with now and then a candle crackling.
  function startRoom() {
    if (room || !ready()) return;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320;
    const g = ctx.createGain(); g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2.5);
    src.connect(lp); lp.connect(g); g.connect(master); src.start();
    room = { src, g };
    const tick = () => {
      if (!room) return;
      if (on && !document.hidden && !hushed) { const n = 1 + ((Math.random() * 3) | 0); for (let k = 0; k < n; k++) burst(k * 0.03 + Math.random() * 0.02, { dur: 0.02, freq: 2500 + Math.random() * 2500, q: 1, gain: 0.025 }); }
      crackle = setTimeout(tick, 900 + Math.random() * 3200);
    };
    tick();
  }
  function stopRoom() { if (!room) return; const r = room; room = null; clearTimeout(crackle); r.g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4); setTimeout(() => { try { r.src.stop(); } catch (e) { /* already stopped */ } }, 500); }
  const api = {
    get on() { return on; },
    unlock() { if (on) startRoom(); },
    slap(clean) { if (!ready()) return; burst(0, { dur: 0.05, freq: 900, q: 1.2, gain: 0.55 }); burst(0.004, { dur: 0.09, freq: 260, q: 1, gain: 0.5 }); if (clean) burst(0.05, { dur: 0.16, freq: 3200, q: 0.8, gain: 0.12 }); }, // a hand on the mat, and the card that flies
    set(v) { on = v; store.sound = v; save(); if (v) startRoom(); else stopRoom(); },
    // Senet's throwing sticks clatter; dice rattle and settle.
    roll(g) {
      if (!ready()) return;
      if (g.id === 'senet') { for (let k = 0; k < 4; k++) { burst(k * 0.045 + Math.random() * 0.02, { dur: 0.07, freq: 1500 + Math.random() * 600, q: 6, gain: 0.5 }); tone(k * 0.045, { freq: 380 + Math.random() * 120, dur: 0.06, gain: 0.08, type: 'triangle' }); } return; }
      const n = g.id === 'ur' ? 5 : 8;
      for (let k = 0; k < n; k++) burst(k * 0.035 + Math.random() * 0.02, { dur: 0.03, freq: 2800 + Math.random() * 1600, q: 4, gain: 0.35 });
      burst(n * 0.04, { dur: 0.08, freq: 900, q: 2, gain: 0.35 });
    },
    // A piece set down: wood by default, stone for Go, a pencil stroke for Dots and Boxes.
    move(g, m, res) {
      if (!ready() || !m || m.pass || g.id === 'tarocchi') return;
      const caps = (res && ((res.caps && res.caps.length) || (res.boxes && res.boxes.length))) || 0;
      if (g.id === 'go') { burst(0, { dur: 0.04, freq: 3200, q: 5, gain: 0.45 }); tone(0, { freq: 1900, dur: 0.05, gain: 0.08 }); }
      else if (g.id === 'dotsboxes' || (g.id === 'salvo' && m.kind === 'shot') || (g.id === 'bulls' && m.kind === 'ask')) burst(0, { dur: 0.16, freq: 5000, q: 0.8, gain: 0.12, type: 'highpass' });
      // A hit at Salvo: a dull boom under the pencil stroke.
      if (g.id === 'salvo' && res && res.shot && res.shot.hit) { tone(0.05, { freq: 70, dur: res.shot.sunk ? 0.7 : 0.35, gain: 0.3, type: 'sine', bend: 0.6 }); burst(0.05, { dur: res.shot.sunk ? 0.5 : 0.25, freq: 300, q: 0.7, gain: 0.35 }); }
      else if (g.id === 'reversi') { tone(0, { freq: 520, dur: 0.07, gain: 0.12, type: 'triangle' }); burst(0, { dur: 0.03, freq: 2600, q: 3, gain: 0.25 }); }
      else { tone(0, { freq: 210 + Math.random() * 40, dur: 0.12, gain: 0.22, type: 'triangle', bend: 0.8 }); burst(0, { dur: 0.03, freq: 1800, q: 2, gain: 0.25 }); }
      if (caps) for (let k = 0; k < Math.min(caps, 4); k++) { tone(0.14 + k * 0.09, { freq: 300, dur: 0.1, gain: 0.16, type: 'triangle', bend: 0.7 }); burst(0.14 + k * 0.09, { dur: 0.03, freq: 1400, q: 2, gain: 0.2 }); }
    },
    // A small hand bell: two notes for a friend's suggestion, one softer note for a chat message.
    notify(soft) {
      if (!ready()) return;
      const notes = soft ? [880] : [784, 1047];
      notes.forEach((f, k) => { tone(k * 0.12, { freq: f, dur: 0.5, gain: soft ? 0.05 : 0.08 }); tone(k * 0.12, { freq: f * 2.76, dur: 0.18, gain: soft ? 0.012 : 0.02 }); });
    },
    card() { if (ready()) burst(0, { dur: 0.12, freq: 3500, q: 0.7, gain: 0.18, type: 'highpass' }); },
    // Three rising bell notes for a win, two falling for a loss, one for a draw.
    end(winner) {
      if (!ready()) return;
      const notes = winner === 0 ? [523, 659, 784] : winner === 1 ? [392, 330] : [440];
      notes.forEach((f, k) => { tone(k * 0.16, { freq: f, dur: 0.9, gain: 0.12 }); tone(k * 0.16, { freq: f * 2.76, dur: 0.4, gain: 0.03 }); });
    },
  };
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });
  return api;
})();
const soundBtn = $('#lm-soundBtn');
function renderSoundBtn() {
  soundBtn.setAttribute('aria-pressed', String(sfx.on));
  soundBtn.setAttribute('aria-label', sfx.on ? 'Sound effects on. Mute' : 'Sound effects off. Turn on');
  soundBtn.classList.toggle('off', !sfx.on);
}
soundBtn.addEventListener('click', () => { sfx.set(!sfx.on); renderSoundBtn(); });
renderSoundBtn();
// Browsers allow sound only after the visitor does something on the page.
['pointerdown', 'keydown'].forEach(t => root.addEventListener(t, () => sfx.unlock(), { once: true, capture: true }));
const fsBtn = $('#lm-fsBtn');
if (!document.fullscreenEnabled || !root.requestFullscreen) fsBtn.hidden = true;
fsBtn.addEventListener('click', () => {
  const p = document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen();
  if (p && p.catch) p.catch(() => {});
});
document.addEventListener('fullscreenchange', () => {
  const on = document.fullscreenElement === root;
  fsBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
  fsBtn.classList.toggle('on', on);
  setTimeout(resize, 50);
});

// The Scribe's level, chosen at any table and remembered.
const levelButtons = [...document.querySelectorAll('#lm-level button')];
function setScribeLevel(name) {
  name = R.setLevel(name);
  store.level = name; save();
  levelButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.level === name)));
}
levelButtons.forEach(b => b.addEventListener('click', () => setScribeLevel(b.dataset.level)));
setScribeLevel(store.level || 'fair');
// Some tables offer variants (a bigger grid, say). Choosing one restarts the game.
function toggleOn(g, t) { const v = ((store.toggles || {})[g.id] || {})[t.id]; return v === undefined ? !!t.default : !!v; }
// Pass-and-play: two visitors share the screen at a two-player table with nothing hidden.
// (The two-player card tables are here too: each hand shows only on its player's turn, behind a hand-off screen.)
const HOTSEAT = new Set(['gin', 'ecarte', 'scopa', 'cassino', 'conquian', 'piquet', 'dominoes', 'koikoi', 'tarocchi', 'cribbage', 'primero', 'bezique', 'pinochle', 'faro',
  'chinese', 'foxgeese', 'dara', 'adugo', 'toguz', 'sholo', 'sungka', 'go', 'morris', 'oware', 'brandubh', 'shatranj', 'draughts', 'reversi', 'dotsboxes', 'halma', 'alquerque', 'xiangqi', 'mutorere', 'konane', 'surakarta', 'fanorona', 'chess', 'shogi', 'bao', 'hex', 'gomoku', 'tablut', 'makruk', 'kalah', 'morabaraba', 'janggi', 'chaturanga', 'seega', 'baghchal', 'latrunculi', 'rithmo', 'jungle', 'lewischess', 'courier', 'idraughts', 'hnefatafl', 'lattaque', 'salvo', 'kriegspiel',
  // dice games too: each player throws for themselves
  'ur', 'senet', 'tables', 'goose', 'snakes', 'yut', 'pachisi', 'ludo', 'tab', 'hounds', 'patolli', 'mansion', 'lifegame', 'nard', 'xii', 'hazard', 'landlord', 'zohnahl', 'puluc', 'mehen', 'liubo',
  // Wing VII's games for two
  'nim', 'kayles', 'sprouts', 'sim',
  // the games everybody knows
  'noughts', 'shutbox', 'roulette', 'lotto', 'craps', 'crown', 'sicbo', 'pig', 'baccarat', 'briscola', 'truco', 'canasta',
  // boards and pencils
  'asalto', 'agon', 'fourrow', 'bulls', 'sugoroku', 'hope', 'crokinole', 'carrom', 'hares', 'dablot', 'sahkku']);
// (At Faro a second punter may be a friend; alone at the table there is nobody to choose.)
const friendOn = g => HOTSEAT.has(g.id) && ((store.opponent || {})[g.id] === 'friend') && !(g.playersDefault && playersChosen(g).n < 2);
/* Tables where the number of players is chosen (an engine with maxPlayers): how many play, and for each seat
 * beyond yours whether the Scribe or a friend at this screen plays it, remembered for each table
 * (store.players[id]: { n, friends: [seats] }). At two the Opponent row decides, as at any table. */
// (A card table for three or more whose number of seats is chosen gives seatCounts, and seatsDefault.)
const playerCounts = g => g.playerCounts || g.seatCounts || Array.from({ length: (g.maxPlayers || 2) - 1 }, (_, k) => k + 2);
const playersChosen = g => { const c = (store.players || {})[g.id] || {}; return { n: playerCounts(g).includes(c.n) ? c.n : g.seatsDefault || g.playersDefault || 2, friends: (c.friends || []).filter(s => !g.seatCounts || s < (playerCounts(g).includes(c.n) ? c.n : g.seatsDefault)) }; };
/* Tables for three or four with fixed seats where any seat beyond yours may go to a friend at this screen: the
 * open boards for four (nothing hidden), and the card tables and Mahjong, where each hand shows only on its
 * player's turn, behind a hand-off screen. With no friend seated, a table plays as it always has. The rules then
 * work by real seat, as online (g.people). */
const PASS_FOUR = new Set(['chaturaji', 'fourseasons']);
const HIDDEN_SEATS = new Set(['belote', 'teenpatti', 'doudizhu', 'oldmaid', 'eights', 'hearts', 'spades', 'whist', 'euchre', 'bridge', 'karnoffel', 'madiao', 'popejoan', 'poker', 'vingtun', 'dudo', 'durak', 'nainjaune', 'skat', 'ombre', 'ganjifa', 'mahjong', 'generala', 'tiengow']); // (Generala hides nothing: it is here for its seats by place)
const MORE_SEATS = new Set(['touring']); // a table for two that seats more when asked: with more, as HIDDEN_SEATS
const seatedHere = g => PASS_FOUR.has(g.id) || HIDDEN_SEATS.has(g.id) || (MORE_SEATS.has(g.id) && g.seats > 2);
// A seat's name as the rules give it with people seated (South, West… or an army's colour).
const seatColour = (g, s) => { if (g.colours || g.SEATS) return (g.colours || g.SEATS)[s]; const t = Object.create(g); t.people = Array(g.seats).fill(true); return t.who(s); };
function seatsFor(g) { // who sits in each seat: 'you', 'friend' or 'scribe'; null at two
  if (seatedHere(g)) { const f = playersChosen(g).friends; return f.length ? Array.from({ length: g.seats }, (_, s) => (s === 0 ? 'you' : f.includes(s) ? 'friend' : 'scribe')) : null; }
  if (!g.maxPlayers) return null;
  const c = playersChosen(g);
  return c.n > 2 ? Array.from({ length: c.n }, (_, s) => (s === 0 ? 'you' : c.friends.includes(s) ? 'friend' : 'scribe')) : null;
}
function setPlayers(g, change) { store.players = store.players || {}; store.players[g.id] = Object.assign(playersChosen(g), change); save(); restartTable(); }
function restartTable() { const ex = play.ex; clearSave(play.game.id); play.token++; clearHighlights(); clearLastMove(); mode = 'gallery'; return startGame(ex); }
function renderVariants(g) {
  const box = $('#lm-variant'); box.innerHTML = '';
  box.hidden = !g.variants && !g.toggles && !HOTSEAT.has(g.id) && !onlineOk(g) && !play.resumed && !PACK_TABLES[g.id];
  $('#lm-level').hidden = (play.seats ? !play.seats.includes('scribe') : !!play.hotseat) || !!g.solo; // no Scribe to set at a solo table, or against friends only
  if (play.online) { // online: the room, and a way out of it; the host's variant and rules hold for the game
    const label = document.createElement('span'); label.textContent = 'Online'; box.appendChild(label);
    const room = document.createElement('span'); room.className = 'room'; room.textContent = `Room ${play.online.code} · ${net.friend ? 'your friend is here' : 'your friend is away'}`; box.appendChild(room);
    if (net.lobby) { const d = document.createElement('button'); d.textContent = 'Augur\'s Desk'; d.title = 'Suggest another game, or answer your friend'; d.addEventListener('click', () => { hudMenu(false); openDesk(); }); box.appendChild(d); }
    const b = document.createElement('button'); b.textContent = 'Leave the room'; b.addEventListener('click', () => { hudMenu(false); onlineLeaveRoom(); }); box.appendChild(b);
    box.hidden = false; return;
  }
  if (g.maxPlayers || g.seatCounts) {
    const label = document.createElement('span'); label.textContent = 'Players'; box.appendChild(label);
    const now = playersChosen(g).n;
    for (const n of playerCounts(g)) {
      const b = document.createElement('button'); b.textContent = String(n); b.setAttribute('aria-pressed', String(n === now));
      b.setAttribute('aria-label', `${n} players`);
      b.addEventListener('click', () => { if (n !== playersChosen(g).n) setPlayers(g, { n }); });
      box.appendChild(b);
    }
  }
  // Where the others play: here, at this screen, or online (each on their own device).
  if (onlineOk(g)) {
    const label = document.createElement('span'); label.textContent = 'Play'; box.appendChild(label);
    const here = document.createElement('button'); here.textContent = 'Here'; here.setAttribute('aria-pressed', 'true');
    here.title = 'Everyone at this screen: the Scribe, or friends passing the device';
    box.appendChild(here);
    const b = document.createElement('button'); b.textContent = 'Online'; b.setAttribute('aria-pressed', 'false'); b.id = 'lm-onlineBtn';
    b.title = 'Play friends on their own phones or computers';
    b.addEventListener('click', () => { hudMenu(false); openOnline(g); }); box.appendChild(b);
  }
  const shown = play.seats || (seatedHere(g) ? Array.from({ length: g.seats }, (_, s) => (s ? 'scribe' : 'you')) : null);
  if (shown) { // each seat beyond yours: the Scribe, or a friend taking a turn at this screen
    const label = document.createElement('span'); label.textContent = 'Seats'; box.appendChild(label);
    shown.forEach((k, s) => {
      if (!s) return;
      const friend = k === 'friend', b = document.createElement('button'), col = seatColour(g, s);
      b.textContent = `${col} · ${friend ? 'friend' : 'Scribe'}`; b.setAttribute('aria-pressed', String(friend));
      b.title = friend ? `A friend plays ${col} at this screen. Press to give the seat to the Scribe.` : `The Scribe plays ${col}. Press to give the seat to a friend at this screen.`;
      b.addEventListener('click', () => { const f = playersChosen(g).friends.filter(x => x !== s); setPlayers(g, { friends: friend ? f : f.concat(s) }); });
      box.appendChild(b);
    });
  } else if (HOTSEAT.has(g.id) && !(g.playersDefault && playersChosen(g).n < 2)) {
    const label = document.createElement('span'); label.textContent = 'Opponent'; box.appendChild(label);
    for (const [id, text] of [['scribe', 'The Scribe'], ['friend', 'A friend']]) {
      const b = document.createElement('button'); b.textContent = text; b.setAttribute('aria-pressed', String((friendOn(g) ? 'friend' : 'scribe') === id));
      b.addEventListener('click', () => { if ((friendOn(g) ? 'friend' : 'scribe') === id) return; store.opponent = Object.assign(store.opponent || {}, { [g.id]: id }); save(); restartTable(); });
      box.appendChild(b);
    }
  } else if (onlineOk(g) && !g.solo) { // a card table: here the Scribe holds the other hands (online, each stays on its own device)
    const label = document.createElement('span'); label.textContent = 'Seats'; box.appendChild(label);
    const b = document.createElement('button'); b.textContent = `The Scribe${(g.seats || 2) > 2 ? ' in the others' : ''}`; b.setAttribute('aria-pressed', 'true');
    b.title = 'Hands are hidden, so friends play this table online'; box.appendChild(b);
  }
  if (PACK_TABLES[g.id]) { // the same game in another country's cards: redrawn in place, nothing restarts
    box.hidden = false;
    const label = document.createElement('span'); label.textContent = 'Pack'; box.appendChild(label);
    for (const st of PACK_STYLES) {
      const b = document.createElement('button'); b.textContent = PACK_LABEL[st]; b.setAttribute('aria-pressed', String(packNow === st));
      b.title = { french: 'Spades, hearts, diamonds, clubs', german: 'Leaves, hearts, bells, acorns', swiss: 'Shields, roses, bells, acorns', latin: 'Swords, cups, coins, batons' }[st];
      b.addEventListener('click', () => {
        if (packNow === st) return;
        store.packs = Object.assign(store.packs || {}, { [g.id]: st }); save();
        packNow = st; reskinCards(play.ex.group, st); renderVariants(g); updateScore();
        renderRules(g); // open or not, so it names the cards as they are now
        if (!$('#lm-scoring').hidden) renderScoring();
        if (play.phase === 'choose') { renderChoices(play.moves); setMsg(turnName(), (play.P.prompt ? play.P.prompt() : '')); }
      });
      box.appendChild(b);
    }
  }
  if (LABEL_TABLES.has(g.id)) { // the pieces' words in their own script and language, or in English: redrawn in place
    box.hidden = false;
    const label = document.createElement('span'); label.textContent = 'Labels'; box.appendChild(label);
    for (const [st, text, tip] of [['orig', 'Original', g.id === 'tarocchi' ? 'The Italian names, as on the old Milanese packs' : g.id === 'koikoi' ? 'Captions in Japanese: the month, its plant, and the kind of card' : 'The characters as the pieces carry them'], ['en', 'English', g.id === 'koikoi' ? 'Captions in English: the month, what the card shows, and its worth' : 'The English names, with the original small beneath where it fits']]) {
      const b = document.createElement('button'); b.textContent = text; b.title = tip; b.setAttribute('aria-pressed', String(labelsNow === st));
      b.addEventListener('click', () => {
        if (labelsNow === st) return;
        store.labels = Object.assign(store.labels || {}, { [g.id]: st }); save();
        labelsNow = st; relabel(play.ex.group); renderVariants(g);
        if (!$('#lm-scoring').hidden) renderScoring();
        if (typeof renderComponents === 'function' && !$('#lm-rules').hidden && $('#lm-rules').classList.contains('cp')) renderComponents(g); // the components list, where there is one
      });
      box.appendChild(b);
    }
  }
  if (play.resumed) { const b = document.createElement('button'); b.textContent = 'New game'; b.addEventListener('click', restartTable); box.appendChild(b); }
  // On-off rules, such as Hex's swap rule. Changing one restarts the game, like a variant.
  for (const t of g.toggles || []) {
    const on = toggleOn(g, t), b = document.createElement('button');
    b.textContent = `${t.label}: ${on ? 'on' : 'off'}`; b.setAttribute('aria-pressed', String(on));
    b.addEventListener('click', () => {
      store.toggles = store.toggles || {}; store.toggles[g.id] = Object.assign(store.toggles[g.id] || {}, { [t.id]: !on }); save();
      restartTable();
    });
    box.appendChild(b);
  }
  if (!g.variants) return;
  const label = document.createElement('span'); label.textContent = g.variantLabel || 'Size'; box.appendChild(label);
  for (const v of g.variants) {
    const b = document.createElement('button'); b.textContent = v.label; b.setAttribute('aria-pressed', String(v.id === g.variant));
    b.addEventListener('click', () => {
      if (v.id === g.variant) return;
      store.variants = Object.assign(store.variants || {}, { [g.id]: v.id }); save();
      restartTable();
    });
    box.appendChild(b);
  }
}
// Help and settings (in the hall): how to explore, and which way dragging turns the view. At a table, the
// button shows the rules instead.
const helpPanel = $('#lm-helpPanel'), helpBtn = $('#lm-helpBtn');
function showHelp(on) {
  helpPanel.hidden = !on; helpBtn.setAttribute('aria-expanded', String(on));
  if (on) { renderLook(); helpPanel.querySelector('[aria-checked="true"]').focus({ preventScroll: true }); }
}
function renderLook() {
  const pull = !!store.lookPull;
  for (const b of helpPanel.querySelectorAll('[data-look]')) b.setAttribute('aria-checked', String((b.dataset.look === 'pull') === pull));
  $('#lm-lookNote').textContent = pull ? 'Like moving a photo: drag right and the view swings left; drag down to look up.' : 'Like turning your head: drag right to look right, drag up to look up.';
}
for (const b of helpPanel.querySelectorAll('[data-look]')) b.addEventListener('click', () => { store.lookPull = b.dataset.look === 'pull'; save(); renderLook(); });
helpPanel.querySelector('.seg').addEventListener('keydown', e => { // arrow keys move between the two choices
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault(); store.lookPull = !store.lookPull; save(); renderLook(); helpPanel.querySelector('[aria-checked="true"]').focus();
});
$('#lm-helpTour').addEventListener('click', () => { showHelp(false); goStop(0); });
$('#lm-helpClose').addEventListener('click', () => { showHelp(false); helpBtn.focus({ preventScroll: true }); });
helpPanel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); showHelp(false); helpBtn.focus({ preventScroll: true }); } e.stopPropagation(); });
helpBtn.addEventListener('click', () => { if (mode === 'gallery') showHelp(helpPanel.hidden); else $('#lm-rules').hidden = !$('#lm-rules').hidden; });

