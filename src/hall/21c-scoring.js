/* Scoring charts. At the tables that score by combinations of cards, a Scoring button beside the score opens a
 * chart of what scores and how much, drawn with the table's own cards, so a visitor can match the names in the
 * rules to the faces in their hand. At Koi-koi the chart also shows which of the cards you have already taken.
 *
 * Each chart: { title, intro?, sections: [{ head?, rows: [row] }], foot? }. A row: { name, note?, cards: [ids],
 * pts, mine? }: cards are drawn by the chart's face(id), each a thumbnail of the texture the table itself uses.
 * The text follows each engine's own rules (src/rules), which are the authority; a chart only pictures them.
 * At the tables that throw sticks, cowries, beans, staves or dice, the chart is of the throws: what each counts.
 * trumped: the chart's cards follow the deal's trumps (trumpOf, where the engine names the suit otherwise). */
const SC_FR = (su, rk) => su * 13 + rk; // a French-pack card: suit 0 spades, 1 hearts, 2 diamonds, 3 clubs; rank 0 ace … 12 king
const scFrench = c => crFace(c, packNow);
const scTrump = (G, fallback = 1) => (G && G.trump >= 0 && G.trump < 4 ? G.trump : fallback);
/* Throws, pictured as they lie on the table, seen from above (scThrowPic). An id is a string, the kind and then
 * one mark for each piece: 'sticks:1100' is four sticks, two showing their marked side. Sticks, staves, beans,
 * cowries and pyramids: 1 marked, 0 not. Dice: the pips up. Bell and Hammer's dice: 1 to 6, 0 blank, b a bell, h
 * the hammer. 'card:bell' is one of Bell and Hammer's picture cards. Drawn once and kept. */
const SC_PIC = new Map();
// A tall tile's face turned on its side, for a chart row: { image, thumb } as scThumb wants. Kept once drawn.
function scSideways(key, img, thumb) {
  if (SC_PIC.has(key)) return SC_PIC.get(key);
  const cv = document.createElement('canvas'); cv.width = img.height; cv.height = img.width; const g = cv.getContext('2d');
  g.translate(cv.width, 0); g.rotate(Math.PI / 2); g.drawImage(img, 0, 0);
  const t = { image: cv, thumb }; SC_PIC.set(key, t); return t;
}
const SC_STICK = { sticks: ['#efe4c8', '#2a1d14'], hounds: ['#e6d3a8', '#3a2414'], yut: ['#e8d8b0', '#5a3a1c'], tab: ['#d9c78f', '#3e5a2a'], staves: ['#d8b880', '#7a5228'], sahkku: ['#e3cf9f', '#2a1408'] };
const SC_DIE = '#efe6d2', SC_PIP = '#2a1a10';
function scThrowPic(id) {
  if (SC_PIC.has(id)) return SC_PIC.get(id);
  const [kind, f] = id.split(':');
  if (kind === 'card') { const t = bhCardTexture(f); SC_PIC.set(id, t); return t; }
  if (kind === 'ship') { // Salvo: a ship of n squares, pencilled round on the squared sheet
    const n = +f, W = 34 * n + 16, H = 50, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const g = cv.getContext('2d'); g.scale(2, 2);
    g.fillStyle = '#f1ead6'; g.fillRect(0, 0, W, H); g.strokeStyle = '#9fb6d6'; g.lineWidth = 1;
    for (let x = 8; x <= W - 8; x += 34) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x, H - 8); g.stroke(); }
    g.beginPath(); g.moveTo(8, 8); g.lineTo(W - 8, 8); g.moveTo(8, H - 8); g.lineTo(W - 8, H - 8); g.stroke();
    g.strokeStyle = '#3a3a3e'; g.lineWidth = 2.5; g.fillStyle = 'rgba(60,60,64,.14)'; g.beginPath(); g.roundRect ? g.roundRect(11, 11, W - 22, H - 22, 12) : g.rect(11, 11, W - 22, H - 22); g.fill(); g.stroke();
    const t = { image: cv, thumb: 0.36 }; SC_PIC.set(id, t); return t;
  }
  const marks = f.split(''), dice = kind === 'dice' || kind === 'bh', step = dice ? 58 : 50;
  const W = step * marks.length + 14, H = dice ? 72 : 96;
  const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const g = cv.getContext('2d'); g.scale(2, 2);
  g.fillStyle = '#3a2c20'; g.fillRect(0, 0, W, H); // the cloth
  marks.forEach((c, i) => {
    const up = c === '1';
    g.save(); g.translate(7 + step / 2 + i * step, H / 2);
    if (SC_STICK[kind]) { // a stick or stave, lying across the picture: the marked (flat) side pale, the round side dark
      const [light, dark] = SC_STICK[kind];
      g.rotate((i % 2 ? 0.1 : -0.12)); g.fillStyle = up ? light : dark; g.fillRect(-9, -40, 18, 80);
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; g.strokeRect(-9, -40, 18, 80);
      if (kind === 'sahkku') { g.fillStyle = light; g.fillRect(-9, -40, 18, 80); g.strokeStyle = dark; g.lineWidth = 3; g.beginPath(); if (c === '1') { g.moveTo(-6, -9); g.lineTo(6, 9); g.moveTo(6, -9); g.lineTo(-6, 9); } else for (let k = 0; k < +c; k++) { const y = (k - (c - 1) / 2) * 9; g.moveTo(-6, y); g.lineTo(6, y); } g.stroke(); } // a stick die's mark
      else if (!up) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-2, -38, 4, 76); } // the round back catches the light
      if (up && kind === 'staves') { g.fillStyle = i === 3 ? '#2a7a4a' : '#b0281a'; g.fillRect(-3, -33, 6, 66); } // the groove; green on the sahe
    } else if (kind === 'cowries') { // mouth up: the toothed slit shows; mouth down: the smooth back
      g.fillStyle = '#f2ead8'; g.beginPath(); g.ellipse(0, 0, 17, 25, 0, 0, TAU); g.fill();
      if (up) {
        g.strokeStyle = '#5a4a3a'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(-4, 0, 0, 20); g.stroke();
        g.lineWidth = 1.5; for (let k = -14; k <= 14; k += 7) { g.beginPath(); g.moveTo(-5, k); g.lineTo(5, k); g.stroke(); }
      } else { g.fillStyle = '#d9cbb0'; g.beginPath(); g.ellipse(0, -2, 10, 16, 0, 0, TAU); g.fill(); }
    } else if (kind === 'kernels') { // a maize kernel: black side up, or its yellow side with the germ
      g.fillStyle = up ? '#1a1410' : '#e8b830'; g.beginPath(); g.moveTo(0, -24); g.bezierCurveTo(16, -24, 18, 6, 10, 18); g.quadraticCurveTo(0, 28, -10, 18); g.bezierCurveTo(-18, 6, -16, -24, 0, -24); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.2; g.stroke();
      if (!up) { g.fillStyle = '#f4d878'; g.beginPath(); g.ellipse(0, -4, 5, 11, 0, 0, TAU); g.fill(); }
    } else if (kind === 'beans') { // a black bean, the white dot burned into one side
      g.fillStyle = '#1d140c'; g.beginPath(); g.ellipse(0, 0, 16, 24, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.stroke();
      if (up) { g.fillStyle = '#f2ead8'; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); }
    } else if (kind === 'pyramids') { // seen from above, the tip that points up is at the middle: inlaid, or plain
      g.fillStyle = '#2a2018'; g.beginPath(); g.moveTo(0, -26); g.lineTo(23, 15); g.lineTo(-23, 15); g.closePath(); g.fill();
      g.strokeStyle = '#5a4a3a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -26); g.lineTo(0, 1); g.lineTo(23, 15); g.moveTo(0, 1); g.lineTo(-23, 15); g.stroke();
      g.fillStyle = up ? '#f6c45a' : '#4a3a2c'; g.beginPath(); g.arc(0, 1, 5.5, 0, TAU); g.fill();
    } else if (dice) { // a die, its top face as the table draws it
      const face = kind === 'bh' ? (c === '0' ? null : bhDieFace(c === 'b' ? 'bell' : c === 'h' ? 'hammer' : +c)) : pipFace(+c, SC_DIE, SC_PIP);
      if (face) g.drawImage(face.image, -24, -24, 48, 48); else { g.fillStyle = SC_DIE; g.fillRect(-24, -24, 48, 48); }
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.5; g.strokeRect(-24, -24, 48, 48);
    }
    g.restore();
  });
  const t = { image: cv, thumb: 0.23 }; SC_PIC.set(id, t); return t; // thumb: its size in the chart, against its canvas
}
// k of n pieces showing their marked side, the marked ones first.
const scUp = (kind, n, k) => `${kind}:${'1'.repeat(k)}${'0'.repeat(n - k)}`;
// Ganjifa's round cards: suit*12 + rank, rank 0-9 the numerals one to ten, 10 the wazir, 11 the mir.
const scGanjifa = c => { const k = `gj${c}`; if (!SC_PIC.has(k)) { const r = c % 12; SC_PIC.set(k, gjFace((c / 12) | 0, r === 11 ? 12 : r === 10 ? 11 : r + 1)); } return SC_PIC.get(k); };
const scPair = s => (s === 0 ? 3 : s === 3 ? 0 : s === 1 ? 2 : 1); // the other suit of the same colour
const HF_ANIMALS = [4, 12, 16, 20, 24, 29, 32, 36, 41], HF_RIBBONS = [1, 5, 9, 13, 17, 25, 42, 21, 33, 37];
const SCORING = {
  koikoi: {
    face: c => hfFace(c),
    mine: G => G.won && G.won[ME()],
    title: 'Yaku: the combinations that score',
    intro: 'Cards you have already taken are bright; the rest are dimmed.',
    sections: [
      { head: 'Brights', rows: [
        { name: 'Gokō, five brights', cards: [0, 8, 28, 40, 44], pts: '10' },
        { name: 'Shikō, four brights', note: 'without the rain man', cards: [0, 8, 28, 44], pts: '8' },
        { name: 'Ame-shikō, rainy four', note: 'four brights with the rain man', cards: [0, 8, 28, 40], pts: '7' },
        { name: 'Sankō, three brights', note: 'any three but the rain man', cards: [0, 8, 28], pts: '5' }] },
      { head: 'Sets', rows: [
        { name: 'Tsukimi-zake, moon viewing', note: 'the moon and the sake cup', cards: [28, 32], pts: '5' },
        { name: 'Hanami-zake, flower viewing', note: 'the curtain and the sake cup', cards: [8, 32], pts: '5' },
        { name: 'Inoshikachō', note: 'boar, deer and butterflies', cards: [24, 36, 20], pts: '5' },
        { name: 'Akatan, red poem ribbons', cards: [1, 5, 9], pts: '5' },
        { name: 'Aotan, blue ribbons', cards: [21, 33, 37], pts: '5' }] },
      { head: 'Counts', rows: [
        { name: 'Tane, animals', note: 'any five (the sake cup counts as one); 1 more for each beyond', cards: HF_ANIMALS, pts: '1+' },
        { name: 'Tan, ribbons', note: 'any five; 1 more for each beyond', cards: HF_RIBBONS, pts: '1+' },
        { name: 'Kasu, chaff', note: 'any ten plain cards (the willow\'s lightning is one); 1 more for each beyond', cards: [2, 3, 6, 7, 10, 11, 14, 43], pts: '1+' }] },
    ],
    foot: 'Make a new yaku and you may stop and score, or call koi-koi and play on. If you call koi-koi and the other player then stops first, they score double and you score nothing. A score of 7 or more doubles.',
  },
  mahjong: {
    face: t => mjTile(t),
    title: 'Winning hands',
    intro: 'Go out with fourteen tiles: four sets and a pair, or one of the two special hands. (Scoring differs so much between rule sets that the Archives count the win alone.)',
    sections: [
      { head: 'Sets', rows: [
        { name: 'Pung', note: 'three alike', cards: [4, 4, 4], pts: 'set' },
        { name: 'Kong', note: 'four alike; draw a replacement tile', cards: [31, 31, 31, 31], pts: 'set' },
        { name: 'Chow', note: 'a run of three in one suit; claim one only from the player on your left', cards: [11, 12, 13], pts: 'set' },
        { name: 'Pair', note: 'two alike, the eyes', cards: [22, 22], pts: 'pair' }] },
      { head: 'Hands', rows: [
        { name: 'Four sets and a pair', cards: [0, 1, 2, 13, 13, 13, 19, 20, 21, 27, 27, 27, 8, 8], pts: 'win' },
        { name: 'Seven pairs', cards: [1, 1, 5, 5, 10, 10, 15, 15, 24, 24, 30, 30, 33, 33], pts: 'win' },
        { name: 'Thirteen orphans', note: 'every one and nine, every wind and dragon, and one more of any of them', cards: [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33, 0], pts: 'win' }] },
    ],
  },
  scopa: {
    face: scFrench,
    title: 'What scores at Scopa',
    sections: [
      { head: 'During the hand', rows: [{ name: 'Scopa', note: 'clear the table with one card (not with the last play of the hand)', cards: [SC_FR(2, 6), SC_FR(0, 3), SC_FR(1, 2)], pts: '1 each' }] },
      { head: 'After each hand', rows: [
        { name: 'Cards', note: 'most cards taken', cards: [], pts: '1' },
        { name: 'Coins', note: 'most coins taken', cards: [SC_FR(2, 0), SC_FR(2, 3), SC_FR(2, 11)], pts: '1' },
        { name: 'Settebello', note: 'the seven of coins', cards: [SC_FR(2, 6)], pts: '1' },
        { name: 'Primiera', note: 'the best set of one card of each suit: seven 21, six 18, ace 16, five 15, four 14, three 13, two 12, a court 10', cards: [SC_FR(0, 6), SC_FR(1, 5), SC_FR(2, 0), SC_FR(3, 6)], pts: '1' }] },
    ],
    foot: 'Ties score nothing. The first to 11 wins.',
  },
  cassino: {
    face: scFrench,
    title: 'What a deal scores at Cassino',
    sections: [{ rows: [
      { name: 'Cards', note: 'most cards taken', cards: [], pts: '3' },
      { name: 'Spades', note: 'most spades taken', cards: [SC_FR(0, 4), SC_FR(0, 8), SC_FR(0, 11)], pts: '1' },
      { name: 'Big cassino', note: 'the ten of diamonds', cards: [SC_FR(2, 9)], pts: '2' },
      { name: 'Little cassino', note: 'the two of spades', cards: [SC_FR(0, 1)], pts: '1' },
      { name: 'Aces', note: 'each one taken', cards: [SC_FR(0, 0), SC_FR(1, 0), SC_FR(2, 0), SC_FR(3, 0)], pts: '1 each' },
      { name: 'Sweep', note: 'clear the table (when sweeps are played)', cards: [], pts: '1 each' }] }],
    foot: 'Eleven a deal, besides sweeps. The first to 21 at the end of a deal wins.',
  },
  gin: {
    face: scFrench,
    title: 'Melds and deadwood',
    sections: [
      { head: 'Melds', rows: [
        { name: 'Set', note: 'three or four of a rank', cards: [SC_FR(0, 6), SC_FR(1, 6), SC_FR(3, 6)], pts: '0' },
        { name: 'Run', note: 'three or more in a row in one suit; aces low', cards: [SC_FR(1, 0), SC_FR(1, 1), SC_FR(1, 2), SC_FR(1, 3)], pts: '0' }] },
      { head: 'Deadwood: cards in no meld', rows: [
        { name: 'Ace', cards: [SC_FR(2, 0)], pts: '1' },
        { name: 'Two to ten', note: 'as numbered', cards: [SC_FR(3, 1), SC_FR(0, 8)], pts: '2–10' },
        { name: 'Courts', cards: [SC_FR(1, 10), SC_FR(2, 11), SC_FR(3, 12)], pts: '10' }] },
      { head: 'When a hand ends', rows: [
        { name: 'Knock', note: 'deadwood 10 or less; score the difference', cards: [], pts: 'diff.' },
        { name: 'Gin', note: 'no deadwood at all', cards: [], pts: '+25' },
        { name: 'Undercut', note: 'the other player\'s deadwood as low or lower', cards: [], pts: '+25' }] },
    ],
    foot: 'The game goes to 100 (or 50): the winner scores 100 more, and each side 25 for every hand it won.',
  },
  conquian: {
    face: scFrench,
    title: 'Melds at Conquian',
    sections: [{ rows: [
      { name: 'Set', note: 'three or four of a rank', cards: [SC_FR(0, 4), SC_FR(2, 4), SC_FR(3, 4)], pts: 'meld' },
      { name: 'Run', note: 'three to eight in a row in one suit; the seven runs on to the jack', cards: [SC_FR(1, 5), SC_FR(1, 6), SC_FR(1, 10)], pts: 'meld' },
      { name: 'Not a run', note: 'the ace is low only', cards: [SC_FR(3, 11), SC_FR(3, 12), SC_FR(3, 0)], pts: '—' }] }],
    foot: 'Go out by melding eleven cards, your ten and the centre card.',
  },
  cribbage: {
    face: scFrench,
    title: 'What scores at Cribbage',
    sections: [
      { head: 'The play', rows: [
        { name: 'Fifteen', note: 'bring the count to 15', cards: [SC_FR(1, 6), SC_FR(3, 7)], pts: '2' },
        { name: 'Thirty-one', cards: [], pts: '2' },
        { name: 'Pair', note: 'three of a kind 6, four 12', cards: [SC_FR(0, 8), SC_FR(2, 8)], pts: '2' },
        { name: 'Run', note: 'three or more, in any order', cards: [SC_FR(1, 3), SC_FR(3, 5), SC_FR(2, 4)], pts: '1 a card' },
        { name: 'Go', note: 'the last card played', cards: [], pts: '1' }] },
      { head: 'The show: each hand with the starter', rows: [
        { name: 'Fifteens', note: 'every combination making 15', cards: [SC_FR(0, 4), SC_FR(1, 9)], pts: '2 each' },
        { name: 'Pairs', cards: [SC_FR(1, 2), SC_FR(3, 2)], pts: '2 each' },
        { name: 'Runs', cards: [SC_FR(0, 6), SC_FR(2, 7), SC_FR(1, 8)], pts: '1 a card' },
        { name: 'Flush', note: 'four of a suit in hand, 5 with the starter (the crib needs all five)', cards: [SC_FR(2, 1), SC_FR(2, 5), SC_FR(2, 8), SC_FR(2, 11)], pts: '4 or 5' },
        { name: 'His nobs', note: 'the jack of the starter\'s suit', cards: [SC_FR(3, 10)], pts: '1' },
        { name: 'His heels', note: 'a jack turned up as the starter: the dealer pegs', cards: [SC_FR(1, 10)], pts: '2' }] },
    ],
  },
  primero: {
    face: scFrench,
    title: 'Hands at Primero, high to low',
    sections: [
      { rows: [
        { name: 'Chorus', note: 'four of a kind', cards: [SC_FR(0, 6), SC_FR(1, 6), SC_FR(2, 6), SC_FR(3, 6)], pts: '1st' },
        { name: 'Fluxus', note: 'all four of one suit', cards: [SC_FR(1, 0), SC_FR(1, 3), SC_FR(1, 5), SC_FR(1, 11)], pts: '2nd' },
        { name: 'Supremus', note: 'the ace, six and seven of one suit: 55', cards: [SC_FR(3, 0), SC_FR(3, 5), SC_FR(3, 6)], pts: '3rd' },
        { name: 'Primero', note: 'one of each suit', cards: [SC_FR(0, 6), SC_FR(1, 5), SC_FR(2, 0), SC_FR(3, 4)], pts: '4th' },
        { name: 'Numerus', note: 'the best two or three of one suit', cards: [SC_FR(2, 6), SC_FR(2, 5)], pts: '5th' }] },
      { head: 'Card values, for ties within a kind', rows: [
        { name: 'Seven 21 · six 18 · ace 16', cards: [SC_FR(0, 6), SC_FR(0, 5), SC_FR(0, 0)], pts: '' },
        { name: 'Five 15 · four 14 · three 13 · two 12', cards: [SC_FR(1, 4), SC_FR(1, 3), SC_FR(1, 2), SC_FR(1, 1)], pts: '' },
        { name: 'Courts 10', cards: [SC_FR(2, 10), SC_FR(2, 11), SC_FR(2, 12)], pts: '' }] },
    ],
  },
  bezique: {
    face: scFrench,
    trumped: true,
    title: 'Melds at Bézique',
    sections: [{ rows: [
      { name: 'Sequence', note: 'ace, ten, king, queen and jack of trumps', cards: T => [0, 9, 12, 11, 10].map(r => SC_FR(T, r)), pts: '250' },
      { name: 'Marriage in trumps', cards: T => [SC_FR(T, 12), SC_FR(T, 11)], pts: '40' },
      { name: 'Marriage', note: 'king and queen of another suit', cards: T => [SC_FR((T + 1) % 4, 12), SC_FR((T + 1) % 4, 11)], pts: '20' },
      { name: 'Bézique', note: 'queen of spades and jack of diamonds', cards: [SC_FR(0, 11), SC_FR(2, 10)], pts: '40' },
      { name: 'Double bézique', cards: [SC_FR(0, 11), SC_FR(2, 10), SC_FR(0, 11), SC_FR(2, 10)], pts: '500' },
      { name: 'Four aces', cards: [0, 1, 2, 3].map(s => SC_FR(s, 0)), pts: '100' },
      { name: 'Four kings', cards: [0, 1, 2, 3].map(s => SC_FR(s, 12)), pts: '80' },
      { name: 'Four queens', cards: [0, 1, 2, 3].map(s => SC_FR(s, 11)), pts: '60' },
      { name: 'Four jacks', cards: [0, 1, 2, 3].map(s => SC_FR(s, 10)), pts: '40' },
      { name: 'Seven of trumps', note: 'swapped for the turn-up, or shown', cards: T => [SC_FR(T, 6)], pts: '10' },
      { name: 'Brisques', note: 'each ace and ten taken in tricks, at the end', cards: [SC_FR(1, 0), SC_FR(3, 9)], pts: '10 each' }] }],
    foot: 'And 10 for the last trick. The first to 1,000 wins.',
  },
  pinochle: {
    face: scFrench,
    trumped: true,
    title: 'Melds and counters at Pinochle',
    sections: [
      { head: 'Melds', rows: [
        { name: 'Run', note: 'ace, ten, king, queen and jack of trumps', cards: T => [0, 9, 12, 11, 10].map(r => SC_FR(T, r)), pts: '150' },
        { name: 'Royal marriage', note: 'king and queen of trumps', cards: T => [SC_FR(T, 12), SC_FR(T, 11)], pts: '40' },
        { name: 'Marriage', cards: T => [SC_FR((T + 1) % 4, 12), SC_FR((T + 1) % 4, 11)], pts: '20' },
        { name: 'Pinochle', note: 'queen of spades and jack of diamonds (double 300)', cards: [SC_FR(0, 11), SC_FR(2, 10)], pts: '40' },
        { name: 'Aces around', cards: [0, 1, 2, 3].map(s => SC_FR(s, 0)), pts: '100' },
        { name: 'Kings around', cards: [0, 1, 2, 3].map(s => SC_FR(s, 12)), pts: '80' },
        { name: 'Queens around', cards: [0, 1, 2, 3].map(s => SC_FR(s, 11)), pts: '60' },
        { name: 'Jacks around', cards: [0, 1, 2, 3].map(s => SC_FR(s, 10)), pts: '40' },
        { name: 'Dix', note: 'the nine of trumps', cards: T => [SC_FR(T, 8)], pts: '10' }] },
      { head: 'Cards taken in tricks', rows: [
        { name: 'Ace 11 · ten 10 · king 4 · queen 3 · jack 2', cards: [SC_FR(2, 0), SC_FR(2, 9), SC_FR(2, 12), SC_FR(2, 11), SC_FR(2, 10)], pts: '' },
        { name: 'Last trick', cards: [], pts: '10' }] },
    ],
  },
  piquet: {
    face: scFrench,
    title: 'Declarations and play at Piquet',
    sections: [
      { head: 'Declarations', rows: [
        { name: 'Point', note: 'the longest suit: a point a card', cards: [SC_FR(1, 0), SC_FR(1, 12), SC_FR(1, 9), SC_FR(1, 7), SC_FR(1, 6)], pts: '1 a card' },
        { name: 'Sequence', note: 'tierce 3, quart 4, quint 15, sixième 16 and so on', cards: [SC_FR(3, 9), SC_FR(3, 10), SC_FR(3, 11), SC_FR(3, 12)], pts: '3–18' },
        { name: 'Quatorze', note: 'four aces, kings, queens, jacks or tens', cards: [0, 1, 2, 3].map(s => SC_FR(s, 12)), pts: '14' },
        { name: 'Trio', note: 'three of them', cards: [SC_FR(0, 0), SC_FR(1, 0), SC_FR(3, 0)], pts: '3' },
        { name: 'Carte blanche', note: 'no court card in the hand', cards: [], pts: '10' }] },
      { head: 'Play', rows: [
        { name: 'Each card you lead, each trick of theirs you win', cards: [], pts: '1' },
        { name: 'The last trick', cards: [], pts: '1' },
        { name: 'More tricks', cards: [], pts: '10' },
        { name: 'Capot', note: 'every trick', cards: [], pts: '40' }] },
      { head: 'Bonuses', rows: [
        { name: 'Repique', note: '30 from declarations before the other scores', cards: [], pts: '+60' },
        { name: 'Pique', note: 'elder hand to 30 in declarations and play first', cards: [], pts: '+30' }] },
    ],
  },
  popejoan: {
    face: scFrench,
    trumped: true,
    title: 'The board at Pope Joan',
    intro: 'Each dealer dresses the board; play the card and take what lies there.',
    sections: [{ rows: [
      { name: 'Pope', note: 'the nine of diamonds; dressed with 6', cards: [SC_FR(2, 8)], pts: 'Pope' },
      { name: 'Matrimony', note: 'king and queen of trumps; dressed with 2', cards: T => [SC_FR(T, 12), SC_FR(T, 11)], pts: 'Matrimony' },
      { name: 'Intrigue', note: 'queen and jack of trumps; dressed with 2', cards: T => [SC_FR(T, 11), SC_FR(T, 10)], pts: 'Intrigue' },
      { name: 'Ace, King, Queen, Jack', note: 'each of trumps; dressed with 1 each', cards: T => [0, 12, 11, 10].map(r => SC_FR(T, r)), pts: 'its own' },
      { name: 'Game', note: 'first out; dressed with 1, and a counter from each other player for each card they hold', cards: [], pts: 'Game' }] }],
    foot: 'The eight of diamonds is out of the pack, so the seven of diamonds always stops a run.',
  },
  nainjaune: {
    face: scFrench,
    title: 'The board at Nain Jaune',
    intro: 'Every deal each player stakes on the five honours; play one and take its compartment.',
    sections: [{ rows: [
      { name: 'Ten of diamonds', note: 'staked 1 each', cards: [SC_FR(2, 9)], pts: 'its stakes' },
      { name: 'Jack of clubs', note: 'staked 2 each', cards: [SC_FR(3, 10)], pts: 'its stakes' },
      { name: 'Queen of spades', note: 'staked 3 each', cards: [SC_FR(0, 11)], pts: 'its stakes' },
      { name: 'King of hearts', note: 'staked 4 each', cards: [SC_FR(1, 12)], pts: 'its stakes' },
      { name: 'The Yellow Dwarf', note: 'the seven of diamonds; staked 5 each', cards: [SC_FR(2, 6)], pts: 'its stakes' }] },
      { head: 'When someone goes out', rows: [
        { name: 'Cards left in hand', note: 'courts 10, aces 1, the rest their number, paid to the winner', cards: [SC_FR(0, 12), SC_FR(1, 0), SC_FR(3, 5)], pts: 'paid' },
        { name: 'An honour still held', note: 'pays its compartment as much again', cards: [], pts: 'paid' },
        { name: 'Opera', note: 'the whole hand at the first turn: sweep the board', cards: [], pts: 'all' }] }],
  },
  hearts: {
    face: scFrench,
    title: 'Penalty cards at Hearts',
    sections: [{ rows: [
      { name: 'Each heart', cards: [SC_FR(1, 0), SC_FR(1, 7), SC_FR(1, 12)], pts: '1' },
      { name: 'Queen of spades', cards: [SC_FR(0, 11)], pts: '13' },
      { name: 'Shooting the moon', note: 'all the hearts and the queen: every other player takes 26 instead', cards: [], pts: '26 to each other' }] }],
    foot: 'Low scores win. With fewer than four players some twos and threes leave the pack.',
  },
  skat: {
    face: scFrench,
    title: 'Card points and game values at Skat',
    sections: [
      { head: 'Card points: the declarer needs 61 of 120', rows: [
        { name: 'Ace 11 · ten 10 · king 4 · queen 3 · jack 2', cards: [SC_FR(1, 0), SC_FR(1, 9), SC_FR(1, 12), SC_FR(1, 11), SC_FR(1, 10)], pts: '' },
        { name: 'Nine, eight, seven', cards: [SC_FR(1, 8), SC_FR(1, 7), SC_FR(1, 6)], pts: '0' }] },
      { head: 'Base values', rows: [
        { name: 'Diamonds 9 · hearts 10 · spades 11 · clubs 12', cards: [SC_FR(2, 0), SC_FR(1, 0), SC_FR(0, 0), SC_FR(3, 0)], pts: '9–12' },
        { name: 'Grand', note: 'only the jacks are trumps', cards: [SC_FR(3, 10), SC_FR(0, 10), SC_FR(1, 10), SC_FR(2, 10)], pts: '24' },
        { name: 'Null', note: 'lose every trick (35 played from hand)', cards: [], pts: '23' }] },
      { head: 'A suit or grand game is worth its base times', rows: [
        { name: 'Matadors', note: 'the top trumps held (or missing) in an unbroken run from the jack of clubs', cards: [SC_FR(3, 10), SC_FR(0, 10)], pts: '+1 each' },
        { name: 'Game, hand, schneider (90), schwarz (every trick)', cards: [], pts: '+1 each' }] },
    ],
    foot: 'Lost, twice the value comes off. Worth less than the bid, it is lost anyway.',
  },
  belote: {
    face: scFrench,
    title: 'The cards at Belote, highest first',
    sections: [
      { head: 'Trumps', rows: [
        { name: 'Jack', cards: [SC_FR(1, 10)], pts: '20' }, { name: 'Nine', cards: [SC_FR(1, 8)], pts: '14' }, { name: 'Ace', cards: [SC_FR(1, 0)], pts: '11' }, { name: 'Ten', cards: [SC_FR(1, 9)], pts: '10' },
        { name: 'King', cards: [SC_FR(1, 12)], pts: '4' }, { name: 'Queen', cards: [SC_FR(1, 11)], pts: '3' }, { name: 'Eight, seven', cards: [SC_FR(1, 7), SC_FR(1, 6)], pts: '0' }] },
      { head: 'Other suits', rows: [
        { name: 'Ace', cards: [SC_FR(0, 0)], pts: '11' }, { name: 'Ten', cards: [SC_FR(0, 9)], pts: '10' }, { name: 'King', cards: [SC_FR(0, 12)], pts: '4' }, { name: 'Queen', cards: [SC_FR(0, 11)], pts: '3' },
        { name: 'Jack', cards: [SC_FR(0, 10)], pts: '2' }, { name: 'Nine, eight, seven', cards: [SC_FR(0, 8), SC_FR(0, 7), SC_FR(0, 6)], pts: '0' }] },
      { head: 'Called at the first trick', rows: [
        { name: 'A run of three', cards: [SC_FR(2, 6), SC_FR(2, 7), SC_FR(2, 8)], pts: '20' }, { name: 'A run of four', cards: [SC_FR(2, 6), SC_FR(2, 7), SC_FR(2, 8), SC_FR(2, 9)], pts: '50' }, { name: 'A run of five or more', cards: [], pts: '100' },
        { name: 'Four jacks', cards: [], pts: '200' }, { name: 'Four nines', cards: [], pts: '150' }, { name: 'Four aces, tens, kings or queens', cards: [], pts: '100' }, { name: 'Belote', note: 'king and queen of trumps in one hand', cards: [SC_FR(1, 12), SC_FR(1, 11)], pts: '20' }] }],
    foot: 'The last trick is worth 10. A deal has 162 points, or 252 to a side that wins every trick.',
  },
  canasta: {
    face: scFrench,
    title: 'What counts at Canasta',
    sections: [
      { head: 'Cards', rows: [
        { name: 'Joker', note: 'wild', cards: [52], pts: '50' }, { name: 'Two', note: 'wild', cards: [SC_FR(0, 1)], pts: '20' }, { name: 'Ace', cards: [SC_FR(0, 0)], pts: '20' }, { name: 'King to eight', cards: [SC_FR(0, 12), SC_FR(0, 9), SC_FR(0, 7)], pts: '10' },
        { name: 'Seven to four, black three', cards: [SC_FR(0, 6), SC_FR(0, 3), SC_FR(0, 2)], pts: '5' }] },
      { head: 'Added at the end of the hand', rows: [
        { name: 'Natural canasta', note: 'seven or more, no wild cards', cards: [SC_FR(1, 12), SC_FR(0, 12), SC_FR(2, 12)], pts: '500' }, { name: 'Mixed canasta', cards: [SC_FR(0, 8), SC_FR(3, 8), 52], pts: '300' },
        { name: 'Each red three', note: 'against you if you have not melded', cards: [SC_FR(1, 2), SC_FR(2, 2)], pts: '100' }, { name: 'All four red threes', cards: [], pts: '800' }, { name: 'Going out', note: '200 if you had not melded before that turn', cards: [], pts: '100' }] }],
    foot: 'Cards left in the hand are taken off. The first melds must come to 50; in a longer game, 90 from a score of 1,500 and 120 from 3,000.',
  },
  teenpatti: {
    face: scFrench,
    title: 'The hands at Teen Patti, best first',
    sections: [{ rows: [
      { name: 'Trio', note: 'three alike', cards: [SC_FR(0, 0), SC_FR(1, 0), SC_FR(2, 0)], pts: '' },
      { name: 'Pure run', note: 'three in a row in one suit', cards: [SC_FR(1, 0), SC_FR(1, 1), SC_FR(1, 2)], pts: '' },
      { name: 'Run', note: 'three in a row', cards: [SC_FR(0, 0), SC_FR(2, 12), SC_FR(3, 11)], pts: '' },
      { name: 'Colour', note: 'three of one suit', cards: [SC_FR(2, 12), SC_FR(2, 8), SC_FR(2, 3)], pts: '' },
      { name: 'Pair', cards: [SC_FR(0, 10), SC_FR(1, 10), SC_FR(3, 5)], pts: '' },
      { name: 'High card', cards: [SC_FR(0, 0), SC_FR(1, 8), SC_FR(3, 4)], pts: '' }] }],
    foot: 'Ace, two, three is the best run, and then ace, king, queen. A blind player bets one or two times the stake, a player who has looked two or four times.',
  },
  doudizhu: {
    face: scFrench,
    title: 'What you may play at Dou Dizhu',
    sections: [
      { head: 'The order, from the top', rows: [{ name: 'Red joker, black joker, two, ace, king', note: '… and so on down to the three', cards: [52, 54, SC_FR(0, 1), SC_FR(0, 0), SC_FR(0, 12)], pts: '' }] },
      { head: 'Plays', rows: [
        { name: 'One card, a pair, three alike', cards: [SC_FR(0, 6), SC_FR(1, 6), SC_FR(2, 6)], pts: '' },
        { name: 'Three with one, or with a pair', cards: [SC_FR(0, 9), SC_FR(1, 9), SC_FR(2, 9), SC_FR(3, 3)], pts: '' },
        { name: 'A run', note: 'five or more, up to the ace', cards: [SC_FR(0, 4), SC_FR(1, 5), SC_FR(3, 6), SC_FR(0, 7), SC_FR(2, 8)], pts: '' },
        { name: 'Pairs in a row', note: 'three or more', cards: [SC_FR(0, 3), SC_FR(1, 3), SC_FR(2, 4), SC_FR(3, 4), SC_FR(0, 5), SC_FR(1, 5)], pts: '' },
        { name: 'Threes in a row', note: 'two or more, alone or with a card or a pair each', cards: [SC_FR(0, 7), SC_FR(1, 7), SC_FR(2, 7), SC_FR(0, 8), SC_FR(1, 8), SC_FR(3, 8)], pts: '' },
        { name: 'Four with two', note: 'two different cards, or two different pairs', cards: [SC_FR(0, 5), SC_FR(1, 5), SC_FR(2, 5), SC_FR(3, 5), SC_FR(0, 2), SC_FR(1, 10)], pts: '' }] },
      { head: 'Beats everything else', rows: [
        { name: 'A bomb', note: 'four alike', cards: [SC_FR(0, 3), SC_FR(1, 3), SC_FR(2, 3), SC_FR(3, 3)], pts: '×2' }, { name: 'The rocket', cards: [52, 54], pts: '×2' }] }],
  },
  eights: {
    face: scFrench,
    title: 'What the cards left in a hand cost at Crazy Eights',
    sections: [{ rows: [
      { name: 'An eight', cards: [SC_FR(0, 7), SC_FR(1, 7)], pts: '50' },
      { name: 'A ten or a court card', cards: [SC_FR(1, 9), SC_FR(1, 10), SC_FR(1, 11), SC_FR(1, 12)], pts: '10' },
      { name: 'Any other card', note: 'its number, with 1 for an ace', cards: [SC_FR(2, 0), SC_FR(2, 1), SC_FR(2, 8)], pts: '1–9' }] },
    { head: 'With action cards', rows: [
      { name: 'Queen', note: 'the next player misses a turn', cards: [SC_FR(3, 11)], pts: '' },
      { name: 'Ace', note: 'the play turns the other way', cards: [SC_FR(3, 0)], pts: '' },
      { name: 'Two', note: 'the next player takes two cards, or answers with another two', cards: [SC_FR(3, 1)], pts: '' }] }],
    foot: 'Points are bad. At 100 the game ends and the lowest score wins.',
  },
  briscola: {
    face: scFrench,
    title: 'The cards at Briscola, highest first',
    sections: [{ rows: [
      { name: 'Ace', cards: [SC_FR(2, 0)], pts: '11' },
      { name: 'Three', cards: [SC_FR(2, 2)], pts: '10' },
      { name: 'King', cards: [SC_FR(2, 12)], pts: '4' },
      { name: 'Knight', cards: [SC_FR(2, 11)], pts: '3' },
      { name: 'Knave', cards: [SC_FR(2, 10)], pts: '2' },
      { name: 'Seven, six, five, four, two', cards: [SC_FR(2, 6), SC_FR(2, 5), SC_FR(2, 4), SC_FR(2, 3), SC_FR(2, 1)], pts: '0' }] }],
    foot: 'There are 120 points in the pack, and more than 60 wins.',
  },
  truco: {
    face: scFrench,
    title: 'The cards at Truco, highest first',
    sections: [
      { head: 'The four that beat all others', rows: [
        { name: 'Ace of swords, ace of batons, seven of swords, seven of coins', cards: [SC_FR(0, 0), SC_FR(3, 0), SC_FR(0, 6), SC_FR(2, 6)], pts: '' }] },
      { head: 'Then, whatever the suit', rows: [
        { name: 'Threes, then twos', cards: [SC_FR(0, 2), SC_FR(0, 1)], pts: '' },
        { name: 'The other two aces', cards: [SC_FR(1, 0), SC_FR(2, 0)], pts: '' },
        { name: 'Kings, knights, knaves', cards: [SC_FR(0, 12), SC_FR(0, 11), SC_FR(0, 10)], pts: '' },
        { name: 'The other two sevens', cards: [SC_FR(1, 6), SC_FR(3, 6)], pts: '' },
        { name: 'Sixes, fives, fours', cards: [SC_FR(0, 5), SC_FR(0, 4), SC_FR(0, 3)], pts: '' }] },
      { head: 'Envido', rows: [
        { name: 'Two of one suit', note: '20 and their numbers: here 20 + 6 + 7', cards: [SC_FR(1, 5), SC_FR(1, 6)], pts: '33' },
        { name: 'Court cards count nothing', note: 'here 20 + 5', cards: [SC_FR(2, 4), SC_FR(2, 12)], pts: '25' }] }],
    foot: 'Truco makes the hand worth 2, retruco 3 and vale cuatro 4.',
  },
  tarocchi: {
    face: c => tcFace(c),
    title: 'Counting your cards at Tarocchi',
    sections: [{ rows: [
      { name: 'Kings', cards: [13, 27, 41, 55], pts: '5' },
      { name: 'Queens', cards: [12, 26], pts: '4' },
      { name: 'Knights', cards: [11, 25], pts: '3' },
      { name: 'Jacks', cards: [10, 24], pts: '2' },
      { name: 'Trumps I and XXI, and the Fool', cards: [56, 76, 77], pts: '5' },
      { name: 'Each trick you won', cards: [], pts: '1' }] }],
    foot: 'The higher total wins.',
  },
  madiao: {
    face: c => mdFace(c),
    title: 'What is paid at Ma Diao',
    sections: [
      { head: 'Top cards: a trick taken with one is paid a stake', rows: [
        { name: 'Zero Cash, 9 Strings, 9 Myriads, Myriad Myriads', cards: [10, 19, 28, 39], pts: '1' },
        { name: 'The Hundred Myriads, with exactly two tricks', note: 'the banker pays you three and each other player one', cards: [37], pts: '3' }] },
      { head: 'Tricks', rows: [
        { name: 'The banker takes fewer than two', note: 'pays each player', cards: [], pts: '1' },
        { name: 'Three or more tricks', cards: [], pts: '1' },
        { name: 'All eight', cards: [], pts: '8' }] },
    ],
  },
  faro: {
    face: scFrench,
    title: 'How bets pay at Faro',
    sections: [{ rows: [
      { name: 'Your card', note: 'the second card of a turn: bets on its rank win', cards: [SC_FR(1, 6)], pts: '1 for 1' },
      { name: 'The bank\'s card', note: 'the first: bets on its rank lose', cards: [SC_FR(0, 3)], pts: 'lost' },
      { name: 'A split', note: 'both the same rank: the bank takes half the bet', cards: [SC_FR(2, 8), SC_FR(3, 8)], pts: 'half' },
      { name: 'Coppered', note: 'a reversed bet: wins on the bank\'s card, loses on yours', cards: [], pts: '1 for 1' },
      { name: 'Calling the turn', note: 'the order of the last three cards; one for one if two are a pair', cards: [SC_FR(0, 0), SC_FR(1, 4), SC_FR(3, 9)], pts: '4 for 1' }] }],
    foot: 'The soda, the first card out of the box, counts for nothing.',
  },  // Throws: what each throw of the sticks, staves, cowries, beans, pyramids or dice counts.
  senet: {
    face: scThrowPic,
    title: 'What a throw counts at Senet',
    intro: 'Four sticks, white on one side: count the white sides that land up.',
    sections: [{ rows: [
      { name: 'One white side', note: 'throw again', cards: [scUp('sticks', 4, 1)], pts: '1' },
      { name: 'Two', cards: [scUp('sticks', 4, 2)], pts: '2' },
      { name: 'Three', cards: [scUp('sticks', 4, 3)], pts: '3' },
      { name: 'All four', note: 'throw again', cards: [scUp('sticks', 4, 4)], pts: '4' },
      { name: 'None', note: 'throw again', cards: [scUp('sticks', 4, 0)], pts: '5' }] }],
    foot: 'A 2 or 3 ends your turn.',
  },
  ur: {
    face: scThrowPic,
    title: 'What a throw counts at Ur',
    intro: 'Four pyramids, two of each one\'s four tips inlaid: count the inlaid tips that point up.',
    sections: [{ rows: [0, 1, 2, 3, 4].map(k => ({ name: ['No marked tips', 'One', 'Two', 'Three', 'All four'][k], note: k ? '' : 'no move', cards: [scUp('pyramids', 4, k)], pts: String(k) })) }],
    foot: 'Landing on a rosette earns another throw; the middle rosette is safe. Bear off with an exact throw.',
  },
  yut: {
    face: scThrowPic,
    title: 'What a throw counts at Yut Nori',
    intro: 'Four sticks, flat on one side and round on the other: count the flat sides that land up.',
    sections: [{ rows: [
      { name: 'Do', note: 'one flat side, the pig', cards: [scUp('yut', 4, 1)], pts: '1' },
      { name: 'Gae', note: 'two, the dog', cards: [scUp('yut', 4, 2)], pts: '2' },
      { name: 'Geol', note: 'three, the sheep', cards: [scUp('yut', 4, 3)], pts: '3' },
      { name: 'Yut', note: 'all four, the cow; throw again', cards: [scUp('yut', 4, 4)], pts: '4' },
      { name: 'Mo', note: 'none, the horse; throw again', cards: [scUp('yut', 4, 0)], pts: '5' }] }],
    foot: 'Capturing the Scribe\'s pieces earns another throw too.',
  },
  sahkku: {
    face: scThrowPic,
    title: 'What a throw counts at Sáhkku',
    intro: 'Three stick dice, each marked on its four sides. Each die moves one piece; use them in any order.',
    sections: [{ rows: [
      { name: 'X, the sáhkku', note: 'one place; wakes a sleeping soldier, moving it one place, or moves a soldier already awake, or your king', cards: ['sahkku:1'], pts: '1' },
      { name: 'II', cards: ['sahkku:2'], pts: '2' },
      { name: 'III', cards: ['sahkku:3'], pts: '3' },
      { name: 'Blank', note: 'nothing', cards: ['sahkku:0'], pts: '0' }] }],
    foot: 'A die you can use, you must.',
  },
  tab: {
    face: scThrowPic,
    title: 'What a throw counts at Tâb',
    intro: 'Four palm sticks, white on one side: count the white sides that land up.',
    sections: [{ rows: [
      { name: 'Tâb', note: 'one white side; throw again. A piece that has never moved needs a tâb to start', cards: [scUp('tab', 4, 1)], pts: '1' },
      { name: 'Two', cards: [scUp('tab', 4, 2)], pts: '2' },
      { name: 'Three', cards: [scUp('tab', 4, 3)], pts: '3' },
      { name: 'Four', note: 'throw again', cards: [scUp('tab', 4, 4)], pts: '4' },
      { name: 'None', note: 'throw again', cards: [scUp('tab', 4, 0)], pts: '6' }] }],
    foot: 'Each throw moves one piece.',
  },
  salvo: {
    face: scThrowPic,
    title: 'The fleet at Salvo',
    intro: 'Nine ships a side, laid straight along a row or a column, never touching, not even at a corner.',
    sections: [
      { rows: [
        { name: 'The battleship', cards: ['ship:4'], pts: '1 of 4' },
        { name: 'Cruisers', cards: ['ship:3'], pts: '2 of 3' },
        { name: 'Destroyers', cards: ['ship:2'], pts: '4 of 2' },
        { name: 'Submarines', cards: ['ship:1'], pts: '2 of 1' }] },
      { head: 'A salvo', rows: [
        { name: 'One shot for each ship afloat', note: 'counted when the round begins: nine at first', cards: [], pts: '9 to 1' },
        { name: 'A miss, or a hit', note: 'a hit names the ship it struck; every square hit, and it is sunk', cards: [], pts: '' }] }],
    foot: 'Sink the whole fleet to win; both sunk in the same round is a draw.',
  },
  puluc: {
    face: scThrowPic,
    title: 'What a throw counts at Puluc',
    intro: 'Four maize kernels, each blackened on one side: count the black sides that land up.',
    sections: [
      { rows: [1, 2, 3, 4].map(k => ({ name: ['One black side', 'Two', 'Three', 'All four'][k - 1], cards: [scUp('kernels', 4, k)], pts: String(k) }))
        .concat([{ name: 'None', cards: [scUp('kernels', 4, 0)], pts: '5' }]) },
      { head: 'The fight', rows: [
        { name: 'Land on an enemy', note: 'take it prisoner: your stone on top, the tower turns for your house', cards: [], pts: 'prisoner' },
        { name: 'Land on an enemy tower', note: 'take the whole tower, and free your own in it', cards: [], pts: 'all of it' },
        { name: 'A tower reaches your house', note: 'the enemy stones in it die; yours go free', cards: [], pts: 'killed' },
        { name: 'Run off the far end', note: 'back to your house, to come out again', cards: [], pts: 'home' }] }],
    foot: 'Each throw moves one stone. Kill all five of the other side\'s stones to win.',
  },
  liubo: {
    face: scThrowPic,
    title: 'What a throw counts at Liubo',
    intro: 'Six sticks, marked on one side: count the marked sides that land up. (The throws, like the rest of this reconstruction, are our choice.)',
    sections: [
      { rows: [1, 2, 3, 4, 5, 6].map(k => ({ name: ['One marked side', 'Two', 'Three', 'Four', 'Five', 'All six'][k - 1], cards: [scUp('sticks', 6, k)], pts: String(k) }))
        .concat([{ name: 'None', cards: [scUp('sticks', 6, 0)], pts: '6' }]) },
      { head: 'The ring and the water', rows: [
        { name: 'Come round to your own T', note: 'the piece is stood on end: an owl', cards: [], pts: 'owl' },
        { name: 'An owl ends on a T', note: 'it catches a fish from the water', cards: [], pts: '1 fish' },
        { name: 'An owl lands on an enemy piece', note: 'not on a T: the piece goes back off the board', cards: [], pts: 'killed' }] }],
    foot: 'One piece to a station. The first to six fish wins (three, for a short game).',
  },
  mehen: {
    face: scThrowPic,
    title: 'What a throw counts at Mehen',
    intro: 'Four sticks, white on one side: count the white sides that land up. (The throws, like the rest of this reconstruction, are our choice.)',
    sections: [
      { rows: [1, 2, 3, 4].map(k => ({ name: ['One white side', 'Two', 'Three', 'All four'][k - 1], cards: [scUp('sticks', 4, k)], pts: String(k) }))
        .concat([{ name: 'None', cards: [scUp('sticks', 4, 0)], pts: '5' }]) },
      { head: 'The serpent', rows: [
        { name: 'Reach the head', note: 'no exact throw needed: the marble is home and safe', cards: [], pts: 'home' },
        { name: 'Your first marble home', note: 'wakes your lion in the head', cards: [], pts: 'lion' },
        { name: 'Your lion lands on an enemy marble', note: 'it eats it: that marble is out of the game', cards: [], pts: 'eaten' }] }],
    foot: 'One piece to a space of the body. When neither side has a marble left to play, more marbles home wins.',
  },
  hounds: {
    face: scThrowPic,
    title: 'What a throw counts at Hounds and Jackals',
    intro: 'Four sticks, white on one side: count the white sides that land up.',
    sections: [
      { rows: [1, 2, 3, 4].map(k => ({ name: ['One white side', 'Two', 'Three', 'All four'][k - 1], cards: [scUp('hounds', 4, k)], pts: String(k) }))
        .concat([{ name: 'None', cards: [scUp('hounds', 4, 0)], pts: '5' }]) },
      { head: 'The holes', rows: [
        { name: 'Holes 15 and 25', note: 'marked good: throw again', cards: [], pts: 'again' },
        { name: 'Hole 20', note: 'slide back to 6', cards: [], pts: '−14' },
        { name: 'Hole 10', note: 'slide back to 8', cards: [], pts: '−2' }] }],
    foot: 'The goal needs an exact throw.',
  },
  pachisi: {
    face: scThrowPic,
    title: 'What a throw counts at Pachisi',
    intro: 'Six cowries: count those that land mouth up.',
    sections: [
      { rows: [2, 3, 4, 5].map(k => ({ name: ['Two mouths up', 'Three', 'Four', 'Five'][k - 2], cards: [scUp('cowries', 6, k)], pts: String(k) })) },
      { head: 'Graces: bring a piece out of the Charkoni, and throw again', rows: [
        { name: 'All six', cards: [scUp('cowries', 6, 6)], pts: '6' },
        { name: 'One', cards: [scUp('cowries', 6, 1)], pts: '10' },
        { name: 'None', cards: [scUp('cowries', 6, 0)], pts: '25' }] }],
    foot: 'No throw is 1. Sending an enemy piece home earns another throw too.',
  },
  patolli: {
    face: scThrowPic,
    title: 'Throws and treasures at Patolli',
    intro: 'Five beans, a white dot on one side: count the dots that land up.',
    sections: [
      { head: 'Throws', rows: [
        { name: 'One dot', note: 'or put a new marker on your starting house', cards: [scUp('beans', 5, 1)], pts: '1' },
        { name: 'Two, three or four', cards: [scUp('beans', 5, 3)], pts: '2–4' },
        { name: 'All five', cards: [scUp('beans', 5, 5)], pts: '10' },
        { name: 'None', note: 'no move: pay a treasure to the offerings', cards: [scUp('beans', 5, 0)], pts: '−1 treasure' }] },
      { head: 'Treasures', rows: [
        { name: 'A dark house', note: 'pay the other player', cards: [], pts: '−1' },
        { name: 'An enemy marker taken', note: 'in the four centre houses; its owner pays you', cards: [], pts: '+1' },
        { name: 'A marker round the mat', note: 'paid by the other player', cards: [], pts: '+1' },
        { name: 'All six round first', note: 'the offerings, and a last treasure', cards: [], pts: '+all' }] }],
    foot: 'A red tip at the end of an arm earns another throw. Whoever holds more treasures wins; a player who cannot pay loses at once.',
  },
  zohnahl: {
    face: scThrowPic,
    title: 'What a throw counts at Zohn Ahl',
    intro: 'Four staves, round on one side and flat on the other: count the flat sides that land up. The fourth, the sahe, has a green groove.',
    sections: [
      { head: 'Without the sahe', rows: [
        { name: 'No flat sides', note: 'throw again', cards: ['staves:0000'], pts: '10' },
        { name: 'One, two or three', cards: ['staves:1000', 'staves:1100', 'staves:1110'], pts: '1–3' }] },
      { head: 'With the sahe', rows: [
        { name: 'The sahe alone', note: 'throw again', cards: ['staves:0001'], pts: '1' },
        { name: 'Two', cards: ['staves:1001'], pts: '2' },
        { name: 'Three', note: 'throw again', cards: ['staves:1101'], pts: '3' },
        { name: 'All four', note: 'throw again', cards: ['staves:1111'], pts: '6' }] },
      { head: 'Counters', rows: [
        { name: 'Fall in a creek', note: 'your 20th or 40th stone: back to the start', cards: [], pts: '−1' },
        { name: 'Whip the other awl', note: 'land on it: it goes back to the start', cards: [], pts: '+1' },
        { name: 'Go right round', note: 'past your 40th stone', cards: [], pts: '+1' }] }],
    foot: 'Win all the counters to win.',
  },
  dudo: {
    face: scThrowPic,
    title: 'Bidding at Liar\'s Dice',
    intro: 'A bid counts the dice of one face under every cup together. With ones wild, every one counts as the face bid.',
    sections: [
      { head: 'Counting, for a bid of fives', rows: [
        { name: 'Fives count', cards: ['dice:55'], pts: '2' },
        { name: 'And so do ones', note: 'unless they are bid themselves, or Ones are wild is off', cards: ['dice:15'], pts: '2' },
        { name: 'Nothing else', cards: ['dice:3462'], pts: '0' }] },
      { head: 'Raising the bid of four fives', rows: [
        { name: 'More of any face', cards: ['dice:33333'], pts: 'five threes' },
        { name: 'As many of a higher face', cards: ['dice:6666'], pts: 'four sixes' },
        { name: 'To ones: half as many, rounded up', cards: ['dice:11'], pts: 'two ones' },
        { name: 'From two ones: more than twice as many', cards: [], pts: 'five of a face' }] },
      { head: 'Lifting the cups', rows: [
        { name: 'Dudo, and the bid is short', cards: [], pts: 'the bidder loses a die' },
        { name: 'Dudo, and the bid stands', note: 'as many as bid, or more', cards: [], pts: 'the doubter loses a die' },
        { name: 'Calza, exactly right', note: 'with Calza on', cards: [], pts: 'a die back' },
        { name: 'Calza, wrong', cards: [], pts: 'lose a die' }] }],
    foot: 'The loser of a die starts the next round. The last player with dice wins.',
  },
  hazard: {
    face: scThrowPic,
    title: 'Mains and chances at Hazard',
    intro: 'Call a main from 5 to 9, then throw two dice.',
    sections: [
      { head: 'The first throw: nicks win', rows: [
        { name: 'Main of 5', note: 'throws out on 2, 3, 11 and 12', cards: ['dice:23'], pts: '5' },
        { name: 'Main of 6', note: 'throws out on 2, 3 and 11', cards: ['dice:33', 'dice:66'], pts: '6, 12' },
        { name: 'Main of 7', note: 'throws out on 2, 3 and 12', cards: ['dice:34', 'dice:56'], pts: '7, 11' },
        { name: 'Main of 8', note: 'throws out on 2, 3 and 11', cards: ['dice:44', 'dice:66'], pts: '8, 12' },
        { name: 'Main of 9', note: 'throws out on 2, 3, 11 and 12', cards: ['dice:45'], pts: '9' },
        { name: 'Throwing out', note: '2 or 3 always loses', cards: ['dice:11', 'dice:12'], pts: 'lose' }] },
      { head: 'Any other total is your chance; throw on', rows: [
        { name: 'The chance again', cards: [], pts: 'win' },
        { name: 'The main', cards: [], pts: 'lose' },
        { name: 'Anything else', cards: [], pts: 'again' }] }],
    foot: 'The caster keeps the dice until losing three times in a row.',
  },
  chaturaji: {
    face: scThrowPic,
    title: 'Dice and captures at Chaturaji',
    intro: 'Throw two dice: each die lets one piece of its kind move once.',
    sections: [
      { head: 'Which piece each die moves', rows: [
        { name: 'The king or a pawn', cards: ['dice:1', 'dice:5'], pts: '' },
        { name: 'The boat', cards: ['dice:2'], pts: '' },
        { name: 'The horse', cards: ['dice:3'], pts: '' },
        { name: 'The elephant', cards: ['dice:4', 'dice:6'], pts: '' }] },
      { head: 'Every capture scores', rows: [
        { name: 'King', note: 'its army is out of the game', cards: [], pts: '5' },
        { name: 'Elephant', cards: [], pts: '4' },
        { name: 'Horse', cards: [], pts: '3' },
        { name: 'Boat', cards: [], pts: '2' },
        { name: 'Pawn', cards: [], pts: '1' }] }],
    foot: 'Take all three other kings to win: that is chaturaji. After 30 rounds, the highest score among the kings still standing wins.',
  },
  bellhammer: {
    face: scThrowPic,
    title: 'What a throw pays at Bell and Hammer',
    intro: 'Eight dice, each blank on five sides: six with 1 to 6 pips on the sixth, one with a bell, one with a hammer.',
    sections: [
      { rows: [
        { name: 'Pips', note: 'take that many counters from the pot', cards: ['bh:52000000'], pts: '+7' },
        { name: 'Pips and a bell', note: 'the counters go to the owner of the Bell', cards: ['bh:3b000000', 'card:bell'], pts: '3 to the Bell' },
        { name: 'Pips and the hammer', note: 'to the owner of the Hammer', cards: ['bh:4h000000', 'card:hammer'], pts: '4 to the Hammer' },
        { name: 'Pips, bell and hammer', note: 'to the owner of the Bell and Hammer', cards: ['bh:6bh00000', 'card:both'], pts: '6 to both' },
        { name: 'No pips', note: 'pay one to the Schimmel: the thrower, or the owner of the card whose sign shows', cards: ['bh:b0000000', 'card:schimmel'], pts: '−1' }] },
      { head: 'The Inn', rows: [
        { name: 'A throw worth more than the pot', note: 'the first opens the Inn; after that, whoever would take it pays the difference to the Inn', cards: ['card:inn'], pts: 'the difference' },
        { name: 'A throw worth exactly the pot', note: 'takes it, and ends the game', cards: [], pts: 'all' }] }],
    foot: 'Nobody ever pays themselves. Whoever has most counters wins.',
  },
  hope: {
    face: hopeFace,
    title: 'The cards at the Game of Hope',
    intro: 'Throw two dice and move that many cards; land on the Anchor of Hope, 35, exactly to win the box. The other cards do nothing.',
    sections: [
      { head: 'They carry you off', rows: [
        { name: 'The Ship, 3', cards: ['3'], pts: 'to 12' },
        { name: 'The Thundercloud, 6', cards: ['6'], pts: 'to 2' },
        { name: 'The Fox, 14', cards: ['14'], pts: 'to 5' },
        { name: 'The Path, 22', cards: ['22'], pts: 'to 20' },
        { name: 'The Book, 26', cards: ['26'], pts: 'to 20' },
        { name: 'The Youth, 28', note: 'unless you came from the Heart', cards: ['28'], pts: 'to 31' },
        { name: 'The Girl, 29', note: 'unless you came from the Heart', cards: ['29'], pts: 'to 32' }] },
      { head: 'They hold you', rows: [
        { name: 'The Coffin, 8', note: 'until another player lands there, or a double', cards: ['8'], pts: 'held' },
        { name: 'The Alps, 21', note: 'the same', cards: ['21'], pts: 'held' },
        { name: 'The Cross, 36', note: 'the same', cards: ['36'], pts: 'held' }] },
      { head: 'They pay, or cost', rows: [
        { name: 'The Star, 16', cards: ['16'], pts: '+6' },
        { name: 'The Ring, 25', cards: ['25'], pts: '+3' },
        { name: 'The Key, 33', cards: ['33'], pts: '+2' },
        { name: 'The House, 4', cards: ['4'], pts: '−2' },
        { name: 'The Snake, 7', cards: ['7'], pts: '−3' },
        { name: 'The Tower, 19', cards: ['19'], pts: '−2' },
        { name: 'The Letter, 27', cards: ['27'], pts: '−2' },
        { name: 'The Fish, 34', cards: ['34'], pts: '−2' }] },
      { head: 'You choose', rows: [
        { name: 'The Rod, 11', note: 'pay two marks, or go on to the Child', cards: ['11'], pts: '−2 or to 13' },
        { name: 'The Heart, 24', note: 'offer it to the Youth or the Girl, and wait there', cards: ['24'], pts: 'to 28 or 29' }] }],
    foot: 'A throw that would take you past 36 takes you back instead by what is left over.',
  },
  goose: {
    face: scThrowPic,
    title: 'Throws and squares at the Game of the Goose',
    intro: 'Throw two dice and move that many squares; land on 63 exactly to win.',
    sections: [
      { head: 'The first throw', rows: [
        { name: '6 and 3', note: 'instead of riding the geese home', cards: ['dice:63'], pts: 'to 26' },
        { name: '5 and 4', cards: ['dice:54'], pts: 'to 53' }] },
      { head: 'The squares', rows: [
        { name: 'A goose', note: 'fly on again by the same throw', cards: [], pts: 'again' },
        { name: 'The Bridge, 6', cards: [], pts: 'to 12' },
        { name: 'The Inn, 19', cards: [], pts: '1 turn' },
        { name: 'The Well, 31', cards: [], pts: '2 turns' },
        { name: 'The Maze, 42', cards: [], pts: 'to 39' },
        { name: 'The Prison, 52', cards: [], pts: '3 turns' },
        { name: 'Death, 58', cards: [], pts: 'to the start' },
        { name: 'Past 63', note: 'bounce back by the rest of the throw', cards: [], pts: 'back' }] }],
    foot: 'Land on another player\'s square and you swap places.',
  },
  // Cards: the trick games and Touring.
  touring: {
    face: trFace,
    title: 'The cards at Touring',
    intro: 'A trip of 50 miles, finished exactly. Within city limits the speed limit is 5 miles an hour; in the country, 10.',
    sections: [
      { head: 'Mileage: play only while moving, after a Go', rows: [
        { name: '1 Mile, 3 Miles, 5 Miles', cards: [0, 20, 30], pts: '1, 3, 5' },
        { name: '10 Miles', note: 'not within city limits', cards: [40], pts: '10' }] },
      { head: 'Delays: play on a moving car; each hour costs an hour\'s run of mileage', rows: [
        { name: 'Collision', note: 'then Hauled In, then Go', cards: [52, 60, 76], pts: '1 hour' },
        { name: 'Out of Gasoline', note: 'then Gasoline, then Go', cards: [57, 68, 76], pts: '1 hour' },
        { name: 'Puncture', note: 'then Go', cards: [55, 76], pts: '2 hours' }] },
      { head: 'The road, for both cars', rows: [
        { name: 'City Limits', cards: [91], pts: '5 mph' },
        { name: 'Country', cards: [95], pts: '10 mph' }] }],
    foot: 'An hour costs 5 miles in the city, 10 in the country: the delayed car\'s last mileage cards are taken back until that many miles are gone.',
  },
  poker: {
    face: scFrench,
    title: 'The hands at Poker',
    intro: 'Five cards, best first. Suits are all equal; in a straight the ace is high or low.',
    sections: [{ rows: [
      { name: 'A straight flush', note: 'five in a row in one suit; to the ace, a royal flush', cards: [9, 10, 11, 12, 0].map(r => SC_FR(1, r)), pts: '' },
      { name: 'Fours', cards: [SC_FR(0, 8), SC_FR(1, 8), SC_FR(2, 8), SC_FR(3, 8), SC_FR(0, 2)], pts: '' },
      { name: 'A full house', note: 'threes and a pair', cards: [SC_FR(0, 12), SC_FR(1, 12), SC_FR(3, 12), SC_FR(2, 3), SC_FR(3, 3)], pts: '' },
      { name: 'A flush', note: 'five of one suit', cards: [0, 10, 7, 4, 1].map(r => SC_FR(2, r)), pts: '' },
      { name: 'A straight', note: 'five in a row: ace, two, three, four, five is the lowest', cards: [SC_FR(3, 0), SC_FR(1, 1), SC_FR(0, 2), SC_FR(2, 3), SC_FR(1, 4)], pts: '' },
      { name: 'Threes', cards: [SC_FR(0, 6), SC_FR(2, 6), SC_FR(3, 6), SC_FR(1, 11), SC_FR(0, 3)], pts: '' },
      { name: 'Two pairs', cards: [SC_FR(1, 10), SC_FR(3, 10), SC_FR(0, 3), SC_FR(2, 3), SC_FR(1, 0)], pts: '' },
      { name: 'One pair', cards: [SC_FR(0, 0), SC_FR(2, 0), SC_FR(3, 9), SC_FR(1, 6), SC_FR(0, 2)], pts: '' },
      { name: 'The highest card', note: 'then the next, and so on', cards: [SC_FR(3, 12), SC_FR(1, 9), SC_FR(0, 7), SC_FR(2, 5), SC_FR(3, 1)], pts: '' }] },
      { head: 'The betting', rows: [
        { name: 'The ante', note: 'everyone, each deal', cards: [], pts: '1' },
        { name: 'A bet or raise before the draw', cards: [], pts: '2' },
        { name: 'A bet or raise after the draw', note: 'three raises a round at most', cards: [], pts: '4' }] }],
    foot: 'Of two hands of one kind, the higher cards win: the threes, then the pair of a full house, then each card in turn.',
  },
  vingtun: {
    face: scFrench,
    title: 'What the cards count at Vingt-et-un',
    intro: 'Get nearer 21 than the bank without going over.',
    sections: [{ rows: [
      { name: 'An ace', note: 'as you please', cards: [SC_FR(0, 0)], pts: '1 or 11' },
      { name: 'Two to ten', note: 'their number', cards: [SC_FR(1, 1), SC_FR(3, 5), SC_FR(2, 9)], pts: '2 to 10' },
      { name: 'Jack, queen, king', cards: [SC_FR(0, 10), SC_FR(1, 11), SC_FR(3, 12)], pts: '10' }] },
      { head: 'What is paid', rows: [
        { name: 'A natural', note: 'an ace and a ten-card, the first two dealt', cards: [SC_FR(1, 0), SC_FR(1, 12)], pts: 'double' },
        { name: 'Nearer 21 than the bank', cards: [], pts: 'the stake' },
        { name: 'The same as the bank', note: 'a stand-off', cards: [], pts: 'nothing' },
        { name: 'Less than the bank', cards: [], pts: 'lose it' },
        { name: 'Over 21', note: 'pays at once, before the bank plays', cards: [SC_FR(0, 9), SC_FR(2, 6), SC_FR(3, 7)], pts: 'lose it' },
        { name: 'The bank goes over', note: 'every punter still in is paid', cards: [], pts: 'the stake' }] }],
    foot: 'A banker\'s natural takes double from every punter but one who has a natural too.',
  },
  ecarte: {
    face: scFrench,
    trumped: true,
    title: 'What scores at Écarté',
    sections: [
      { head: 'Before the play', rows: [
        { name: 'The king turned up for trumps', note: 'to the dealer', cards: T => [SC_FR(T, 12)], pts: '1' },
        { name: 'Holding the king of trumps', note: 'announced for you before the first card', cards: T => [SC_FR(T, 12)], pts: '1' }] },
      { head: 'The tricks', rows: [
        { name: 'Three or four tricks', cards: [], pts: '1' },
        { name: 'The vole', note: 'all five', cards: [], pts: '2' },
        { name: 'Played without proposing, or refused the first proposal, and lost', note: 'to the other player', cards: [], pts: '2' }] },
      { head: 'Every suit ranks', rows: [{ name: 'King, queen, jack, ace, ten, nine, eight, seven', cards: [12, 11, 10, 0, 9, 8, 7, 6].map(r => SC_FR(1, r)), pts: '' }] }],
    foot: 'The first to 5 points wins.',
  },
  tiengow: { // the ranks follow tgCombo and tgBeats in src/rules/tiengow.js; tiles are numbered as the rules number them
    face: t => scSideways('tg' + t, tgFaceMat(t).map.image, 0.17), // laid on their side, so a row stays short
    title: 'Tiles, sets and settling at Tien Gow',
    intro: 'A play beats only a higher play of the very same kind: a civil tile a lower civil tile, a military pair a lower military pair, a set of three made two-and-one a lower one made two-and-one. Anything else is played face down.',
    sections: [
      { head: 'Civil tiles, highest first: two of each', rows: [
        { name: 'Heaven', note: '6-6', cards: [0], pts: '1st' }, { name: 'Earth', note: '1-1', cards: [2], pts: '2nd' },
        { name: 'Man', note: '4-4', cards: [4], pts: '3rd' }, { name: 'Harmony', note: '1-3', cards: [6], pts: '4th' },
        { name: 'Plum Flower', note: '5-5', cards: [8], pts: '5th' }, { name: 'Long Three', note: '3-3', cards: [10], pts: '6th' },
        { name: 'Bench', note: '2-2', cards: [12], pts: '7th' }, { name: 'Tiger\'s Head', note: '5-6', cards: [14], pts: '8th' },
        { name: 'Red Head Ten', note: '4-6', cards: [16], pts: '9th' }, { name: 'Long Leg Seven', note: '1-6', cards: [18], pts: '10th' },
        { name: 'Red Mallet Six', note: '1-5', cards: [20], pts: '11th' }] },
      { head: 'Military tiles, highest first: one of each, the two of a number equal', rows: [
        { name: 'Nines', cards: [22, 23], pts: '1st' }, { name: 'Eights', cards: [24, 25], pts: '2nd' },
        { name: 'Sevens', cards: [26, 27], pts: '3rd' }, { name: 'Six', cards: [28], pts: '4th' },
        { name: 'Fives', cards: [29, 30], pts: '5th' }, { name: 'Three', cards: [31], pts: '6th' }] },
      { head: 'Pairs: each beats only a higher pair of its own kind', rows: [
        { name: 'Civil pairs', note: 'two of a civil kind, ranked as the tiles', cards: [0, 1], pts: '' },
        { name: 'Mixed pairs', note: 'Heaven and a nine, then Earth and an eight, Man and a seven, Harmony and a five', cards: [0, 22], pts: '' },
        { name: 'Military pairs', note: 'two nines, then two eights, two sevens, two fives', cards: [22, 23], pts: '' },
        { name: 'The Supreme pair', note: 'the six and the three: wins when led, beats nothing otherwise', cards: [28, 31], pts: '+2 each' }] },
      { head: 'Sets of three and four: one family, Heaven and Nine highest', rows: [
        { name: 'Two civil and one military', note: 'Heaven Heaven Nine, Earth Earth Eight, Man Man Seven, Harmony Harmony Five', cards: [0, 1, 22], pts: '' },
        { name: 'One civil and both military', note: 'Heaven Nine Nine, and so on', cards: [0, 22, 23], pts: '' },
        { name: 'All four', note: 'two civil and both military of a family', cards: [0, 1, 22, 23], pts: '+4 each' }] },
      { head: 'Settling the hand: whoever takes the last trick wins it', rows: [
        { name: 'Four tricks', note: 'even with the winner', cards: [], pts: '0' },
        { name: 'Fewer than four', note: 'pay the winner the difference', cards: [], pts: '−' },
        { name: 'More than four', note: 'the winner pays you the difference', cards: [], pts: '+' },
        { name: 'No tricks at all', note: 'pay the winner', cards: [], pts: '−5' }] }],
    foot: 'Every payment to or from the banker is doubled, and doubled again if the winner took all eight tricks. A trick won with the Supreme pair collects 2 from each other player; one won with a set of four, 4.',
  },
  whist: {
    face: scFrench,
    trumped: true,
    title: 'What scores at Whist',
    sections: [
      { head: 'Tricks', rows: [{ name: 'Each trick over six', note: 'to the side that took more', cards: [], pts: '1' }] },
      { head: 'Honours: the ace, king, queen and jack of trumps', rows: [
        { name: 'All four, held by one side', cards: T => [0, 12, 11, 10].map(r => SC_FR(T, r)), pts: '4' },
        { name: 'Three of the four', cards: T => [0, 12, 11].map(r => SC_FR(T, r)), pts: '2' }] }],
    foot: 'Tricks score before honours, and a side that began the deal on 4 cannot score honours. The first side to 5 wins.',
  },
  euchre: {
    face: scFrench,
    trumped: true,
    title: 'Trumps and points at Euchre',
    sections: [
      { head: 'Trumps, highest first', rows: [
        { name: 'The Joker, the Best Bower', note: 'only in the pack with the Joker', cards: [52], pts: '' },
        { name: 'The right bower and the left bower', note: 'the jack of trumps, then the other jack of its colour', cards: T => [SC_FR(T, 10), SC_FR(scPair(T), 10)], pts: '' },
        { name: 'Ace, king, queen, ten, nine', cards: T => [0, 12, 11, 9, 8].map(r => SC_FR(T, r)), pts: '' }] },
      { head: 'Points', rows: [
        { name: 'The makers take three or four tricks', cards: [], pts: '1' },
        { name: 'A march: all five', cards: [], pts: '2' },
        { name: 'A march played alone', cards: [], pts: '4' },
        { name: 'Euchred: the makers take fewer than three', note: 'to the other side', cards: [], pts: '2' }] }],
    foot: 'The first side to 10 wins.',
  },
  karnoffel: {
    face: scFrench,
    trumped: true,
    trumpOf: G => (G && G.chosen >= 0 ? G.chosen : -1),
    trumpWord: 'The chosen suit',
    title: 'The chosen suit\'s powers at Karnöffel',
    intro: 'Nobody has to follow suit. A trick goes to the highest card of the suit led, unless a chosen card with a power beats it.',
    sections: [{ rows: [
      { name: 'The Karnöffel', note: 'the chosen Unter: beats every card', cards: T => [SC_FR(T, 10)], pts: '' },
      { name: 'The Devil', note: 'the chosen seven: beats all but the Karnöffel when it is led; not to the first trick', cards: T => [SC_FR(T, 6)], pts: '' },
      { name: 'The Pope and the Emperor', note: 'the chosen six and two: beat everything below them', cards: T => [SC_FR(T, 5), SC_FR(T, 1)], pts: '' },
      { name: 'The chosen three', note: 'beats all but kings and the cards above', cards: T => [SC_FR(T, 2)], pts: '' },
      { name: 'The chosen four', note: 'beats all but kings and Obers', cards: T => [SC_FR(T, 3)], pts: '' },
      { name: 'The chosen five', note: 'beats all but kings, Obers and Unters', cards: T => [SC_FR(T, 4)], pts: '' },
      { name: 'No powers', note: 'the chosen king, Ober, ten, nine and eight', cards: T => [12, 11, 9, 8, 7].map(r => SC_FR(T, r)), pts: '' }] }],
    foot: 'The first side to take three tricks wins the deal and scores a point. The first side to 5 (or 7) wins.',
  },
  ombre: {
    face: scFrench,
    trumped: true,
    title: 'Matadors and payments at Ombre',
    sections: [
      { head: 'The matadors: never forced out by a lower trump', rows: [
        { name: 'Spadille, manille, basta', note: 'the ace of spades; the two of black trumps or the seven of red; the ace of clubs', cards: T => [SC_FR(0, 0), SC_FR(T, T === 0 || T === 3 ? 1 : 6), SC_FR(3, 0)], pts: '' },
        { name: 'Punto', note: 'with red trumps, their ace comes next', cards: [SC_FR(1, 0), SC_FR(2, 0)], pts: '' }] },
      { head: 'When the hand is played', rows: [
        { name: 'Sacada', note: 'the Ombre takes more tricks than either defender: each defender pays', cards: [], pts: '1, or 3 at Solo' },
        { name: 'Puesta', note: 'the Ombre ties the defender with most: the Ombre pays each', cards: [], pts: 'paid' },
        { name: 'Codille', note: 'a defender takes more: the Ombre pays both, and that defender twice', cards: [], pts: 'paid' }] }],
    foot: 'After 6 deals (or 12) the most counters wins.',
  },
  ganjifa: {
    face: scGanjifa,
    title: 'Strong and weak suits at Ganjifa',
    intro: 'No trumps. The mir, then the wazir, top every suit; below them the numerals run one of two ways.',
    sections: [
      { head: 'Strong suits: ten highest', rows: [
        { name: 'Slaves, crowns, swords, white gold', cards: [0, 1, 2, 6].map(s => s * 12 + 9), pts: '10 high' },
        { name: 'Mir, wazir, ten … one', cards: [11, 10, 9, 8, 0].map(r => 2 * 12 + r), pts: '' }] },
      { head: 'Weak suits: one highest', rows: [
        { name: 'Red gold, harps, bills, cloth', cards: [3, 4, 5, 7].map(s => s * 12), pts: '1 high' },
        { name: 'Mir, wazir, one … ten', cards: [11, 10, 0, 1, 9].map(r => 4 * 12 + r), pts: '' }] },
      { head: 'Payments', rows: [{ name: 'Each player who took more tricks', note: 'is paid the difference by each player who took fewer', cards: [], pts: '1 a trick' }] }],
    foot: 'A hukm, the highest card of its suit still unplayed, must be led if you hold one. After four deals the most counters wins.',
  },
  spades: {
    face: scFrench,
    title: 'Bids and bags at Spades',
    intro: 'Spades are always trumps, aces high.',
    sections: [
      { head: 'Your side\'s bid made', rows: [
        { name: 'Each trick bid', cards: [], pts: '10' },
        { name: 'Each trick over: a bag', cards: [], pts: '1' },
        { name: 'Every tenth bag', cards: [], pts: '−100' }] },
      { head: 'Short of the bid', rows: [{ name: 'Each trick bid', cards: [], pts: '−10' }] },
      { head: 'Nil: no tricks at all', rows: [
        { name: 'Made', cards: [], pts: '100' },
        { name: 'Broken', note: 'the nil bidder\'s tricks count as bags, not towards the partner\'s bid', cards: [], pts: '−100' }] },
      { head: 'Highest trumps', rows: [{ name: 'Ace, king, queen of spades', cards: [SC_FR(0, 0), SC_FR(0, 12), SC_FR(0, 11)], pts: '' }] }],
    foot: 'The first side to 500 (or 250) wins; a side that falls to −200 loses.',
  },
  bridge: {
    face: scFrench,
    title: 'Contract scoring at Bridge',
    sections: [
      { head: 'Each trick bid and made, towards game (100)', rows: [
        { name: 'Clubs, diamonds', cards: [SC_FR(3, 0), SC_FR(2, 0)], pts: '20' },
        { name: 'Hearts, spades', cards: [SC_FR(1, 0), SC_FR(0, 0)], pts: '30' },
        { name: 'No trumps', note: '40 for the first trick, 30 after', cards: [], pts: '40, 30' },
        { name: 'Doubled, redoubled', cards: [], pts: '×2, ×4' }] },
      { head: 'Bonuses, not vulnerable / vulnerable', rows: [
        { name: 'Each overtrick', note: 'its trick value; doubled 100 / 200, redoubled twice that', cards: [], pts: 'trick value' },
        { name: 'Making a doubled or redoubled contract', cards: [], pts: '50 / 100' },
        { name: 'Small slam: twelve tricks bid and made', cards: [], pts: '500 / 750' },
        { name: 'Grand slam: all thirteen', cards: [], pts: '1000 / 1500' },
        { name: 'Game, at Chicago', note: 'a part score 50', cards: [], pts: '300 / 500' },
        { name: 'Rubber: two games', note: 'won two games to one: 500', cards: [], pts: '700' }] },
      { head: 'Honours: in one hand', rows: [
        { name: 'Four of the five top trumps', cards: [0, 12, 11, 10].map(r => SC_FR(0, r)), pts: '100' },
        { name: 'All five', cards: [0, 12, 11, 10, 9].map(r => SC_FR(0, r)), pts: '150' },
        { name: 'All four aces, at no trumps', cards: [0, 1, 2, 3].map(s => SC_FR(s, 0)), pts: '150' }] },
      { head: 'Each trick down, to the defenders', rows: [
        { name: 'Undoubled', cards: [], pts: '50 / 100' },
        { name: 'Doubled, not vulnerable', note: '100 the first, 200 the second and third, 300 after', cards: [], pts: '100–300' },
        { name: 'Doubled, vulnerable', note: '200 the first, 300 after', cards: [], pts: '200–300' },
        { name: 'Redoubled', cards: [], pts: 'twice doubled' }] }],
    foot: 'The higher total wins.',
  },
};
// A small picture of a card, copied from the texture the table draws with.
function scThumb(face, c, dim) {
  const tex = face(c), src = tex && tex.image, cv = document.createElement('canvas');
  // A card is 38 pixels wide; a throw keeps its own proportions, at the size it says (tex.thumb).
  const w = src && tex.thumb ? Math.round(src.width * tex.thumb) : 38, h = src ? Math.round(w * src.height / src.width) : 50;
  cv.width = w * 2; cv.height = h * 2; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.className = 'scthumb' + (dim ? ' dim' : '');
  if (src) cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height);
  return cv;
}
function renderScoring() {
  const g = play.game, S = SCORING[g.id], box = $('#lm-scoring'); box.innerHTML = '';
  if (!S) return;
  const x = document.createElement('button'); x.className = 'panelclose'; x.setAttribute('aria-label', 'Close the scoring chart'); x.textContent = '×';
  x.addEventListener('click', () => { box.hidden = true; $('#lm-scoringBtn').focus({ preventScroll: true }); }); box.appendChild(x);
  const h = document.createElement('h3'); h.textContent = S.title; box.appendChild(h);
  const T = S.trumpOf ? (S.trumpOf(g) >= 0 ? S.trumpOf(g) : 1) : scTrump(g), set = S.trumpOf ? S.trumpOf(g) >= 0 : g.trump >= 0, mine = S.mine ? new Set(S.mine(g) || []) : null;
  const text = t => (PACK_TABLES[g.id] ? asPack(t) : t);
  // The suit named in the table's own pack words (Karnöffel's German), which asPack then puts into the pack chosen.
  const suit = (PACK_WORDS[PACK_TABLES[g.id]] || PACK_WORDS.french).suits[T];
  if (S.trumped) { const p = document.createElement('p'); p.className = 'src'; p.textContent = text(set ? `${S.trumpWord || 'Trumps'} this deal: ${suit}.` : S.trumpWord ? `${S.trumpWord} is shown as ${suit}; it changes each deal.` : `Trumps are shown as ${suit}; they change each deal.`); box.appendChild(p); }
  if (S.intro) { const p = document.createElement('p'); p.className = 'scintro'; p.textContent = text(S.intro); box.appendChild(p); }
  for (const sec of S.sections) {
    if (sec.head) { const hh = document.createElement('h4'); hh.textContent = text(sec.head); box.appendChild(hh); }
    const ul = document.createElement('ul'); ul.className = 'sclist';
    for (const r of sec.rows) {
      const li = document.createElement('li'), cards = typeof r.cards === 'function' ? r.cards(T) : r.cards;
      const t = document.createElement('div'); t.className = 'sctext';
      const b = document.createElement('b'); b.textContent = text(r.name); t.appendChild(b);
      if (r.note) { const n = document.createElement('span'); n.textContent = text(r.note); t.appendChild(n); }
      const pts = document.createElement('div'); pts.className = 'scpts'; pts.textContent = r.pts;
      li.append(t, pts);
      if (cards.length) {
        const row = document.createElement('div'); row.className = 'sccards';
        cards.forEach(c => row.appendChild(scThumb(S.face, c, mine && !mine.has(c))));
        li.appendChild(row);
      }
      ul.appendChild(li);
    }
    box.appendChild(ul);
  }
  if (S.foot) { const p = document.createElement('p'); p.className = 'src'; p.textContent = text(S.foot); box.appendChild(p); }
}
function showScoring(on) {
  const box = $('#lm-scoring'), pm = $('#lm-pieces');
  if (pm && !pm.hidden) { pm.hidden = true; $('#lm-piecesBtn').setAttribute('aria-expanded', 'false'); } // one chart open at a time, and each other panel shuts both
  if (on) { renderScoring(); $('#lm-rules').hidden = true; $('#lm-moves').hidden = true; $('#lm-movesBtn').setAttribute('aria-expanded', 'false'); if (typeof chatShow === 'function') chatShow(false); }
  box.hidden = !on; $('#lm-scoringBtn').setAttribute('aria-expanded', String(on));
}
// Shown at a table with a chart; it redraws each time it opens, so a koi-koi chart shows the cards taken so far.
function scoringFor(g) { $('#lm-scoringBtn').hidden = !SCORING[g.id]; showScoring(false); }
$('#lm-scoringBtn').addEventListener('click', () => { hudMenu(false); showScoring($('#lm-scoring').hidden); });
