/* Scoring charts. At the tables that score by combinations of cards, a Scoring button beside the score opens a
 * chart of what scores and how much, drawn with the table's own cards, so a visitor can match the names in the
 * rules to the faces in their hand. At Koi-koi the chart also shows which of the cards you have already taken.
 *
 * Each chart: { title, intro?, sections: [{ head?, rows: [row] }], foot? }. A row: { name, note?, cards: [ids],
 * pts, mine? }: cards are drawn by the chart's face(id), each a thumbnail of the texture the table itself uses.
 * The text follows each engine's own rules (src/rules), which are the authority; a chart only pictures them. */
const SC_FR = (su, rk) => su * 13 + rk; // a French-pack card: suit 0 spades, 1 hearts, 2 diamonds, 3 clubs; rank 0 ace … 12 king
const SC_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
const scFrench = c => crFace(c, packNow);
const scTrump = (G, fallback = 1) => (G && G.trump >= 0 && G.trump < 4 ? G.trump : fallback);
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
  },
};
// A small picture of a card, copied from the texture the table draws with.
function scThumb(face, c, dim) {
  const tex = face(c), src = tex && tex.image, cv = document.createElement('canvas');
  const w = 38, h = src ? Math.round(w * src.height / src.width) : 50;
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
  const T = scTrump(g), mine = S.mine ? new Set(S.mine(g) || []) : null;
  const text = t => (PACK_TABLES[g.id] ? asPack(t) : t);
  if (S.trumped) { const p = document.createElement('p'); p.className = 'src'; p.textContent = text(g.trump >= 0 ? `Trumps this deal: ${SC_SUIT[T]}.` : `Trumps are shown as ${SC_SUIT[T]}; they change each deal.`); box.appendChild(p); }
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
  const box = $('#lm-scoring');
  if (on) { renderScoring(); $('#lm-rules').hidden = true; $('#lm-moves').hidden = true; $('#lm-movesBtn').setAttribute('aria-expanded', 'false'); if (typeof chatShow === 'function') chatShow(false); }
  box.hidden = !on; $('#lm-scoringBtn').setAttribute('aria-expanded', String(on));
}
// Shown at a table with a chart; it redraws each time it opens, so a koi-koi chart shows the cards taken so far.
function scoringFor(g) { $('#lm-scoringBtn').hidden = !SCORING[g.id]; showScoring(false); }
$('#lm-scoringBtn').addEventListener('click', () => { hudMenu(false); showScoring($('#lm-scoring').hidden); });
