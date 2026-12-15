// Print and play: the card tables, Mahjong and Dominoes. Every card is the hall's own art, drawn at print size;
// cards.ids are the faces to print (suit * 13 + rank, rank 0 the ace, for the four-suited packs).
import { disc, repeat, text, f, INK, RED, WASH } from './draw.mjs';

const ranks = rs => [0, 1, 2, 3].flatMap(su => rs.map(r => su * 13 + r));
const FULL = ranks([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
const PIQUET = ranks([0, 6, 7, 8, 9, 10, 11, 12]); // sevens to kings and the aces
const DURAK = ranks([0, 5, 6, 7, 8, 9, 10, 11, 12]); // sixes to kings and the aces
const FORTY = ranks([0, 1, 2, 3, 4, 5, 6, 10, 11, 12]); // aces to sevens and three courts
const twice = ids => ids.flatMap(c => [c, c]);
const SCORE = 'A pencil and paper for the score';
// Counters for stakes: round chips in three colours.
const chips = (n, label = 'Counters') => ({ label: `${label}: ${n}`, d: 12, items: Array.from({ length: n }, (_, k) => disc(12, ['yellow', 'red', 'blue'][k % 3], '')) });

// The cribbage board: two lanes of sixty holes, out and back, in five-hole groups, and the game hole.
function cribbageBoard() {
  const hole = 4.4, gap = 2.4, lane = 7, m = 10, W = 2 * 2 * lane + 3 * 6 + 2 * m, rows = 30, H = rows * hole + 5 * gap + 2 * m + 22, o = [];
  o.push(`<rect x="1" y="1" width="${f(W - 2)}" height="${f(H - 2)}" rx="6" fill="#e8c890" stroke="${INK}" stroke-width="0.6"/>`);
  const y = k => m + 16 + k * hole + Math.floor(k / 5) * gap; // k = 0 at the far end
  [0, 1].forEach(pl => [0, 1].forEach(back => {
    const x = m + pl * (2 * lane + 6) + back * lane + lane / 2;
    for (let k = 0; k < rows; k++) o.push(`<circle cx="${f(x)}" cy="${f(y(k) + hole / 2)}" r="1" fill="${INK}"/>`);
  }));
  for (let g = 1; g < 6; g++) { const yy = y(g * 5) - gap / 2; o.push(`<line x1="${m}" y1="${f(yy)}" x2="${f(W - m)}" y2="${f(yy)}" stroke="#a07840" stroke-width="0.3"/>`); }
  o.push(`<circle cx="${f(W / 2)}" cy="${m + 6}" r="2.2" fill="${RED}"/>`, text(W / 2, m + 1, 'game', 2.6, { fill: RED }));
  o.push(text(m + lane, H - m + 2, 'start', 2.6, { fill: '#6b5a48' }), text(W - m - lane, H - m + 2, 'start', 2.6, { fill: '#6b5a48' }));
  for (const [x, c] of [[m + lane, '#b3261e'], [W - m - lane, '#2a4a9a']]) o.push(`<circle cx="${f(x)}" cy="${f(H - m - 6)}" r="1.6" fill="${c}"/>`);
  for (let g = 0; g < 6; g++) o.push(text(W / 2, y(g * 5 + 2) + hole / 2, String(60 - g * 5 - 2), 2, { fill: '#7a5a30' }));
  return { w: W, h: H, body: o.join('') };
}

// Pope Joan's board of eight compartments, round the Pope in the middle.
function popeJoanBoard() {
  const c = 90, o = [`<circle cx="${c}" cy="${c}" r="86" fill="#f0dcb0" stroke="${INK}" stroke-width="0.7"/>`];
  const names = ['Matrimony', 'Intrigue', 'Ace', 'King', 'Queen', 'Jack', 'Game'];
  names.forEach((n, k) => {
    const a = -Math.PI / 2 + (k + 0.5) * 2 * Math.PI / 7, x = c + Math.cos(a) * 60, y = c + Math.sin(a) * 60;
    const a0 = -Math.PI / 2 + k * 2 * Math.PI / 7;
    o.push(`<line x1="${f(c + Math.cos(a0) * 34)}" y1="${f(c + Math.sin(a0) * 34)}" x2="${f(c + Math.cos(a0) * 86)}" y2="${f(c + Math.sin(a0) * 86)}" stroke="${INK}" stroke-width="0.5"/>`);
    o.push(text(x, y, n, 5, { fill: INK, family: '"Almendra SC", Georgia, serif' }));
  });
  o.push(`<circle cx="${c}" cy="${c}" r="34" fill="#e8cf96" stroke="${INK}" stroke-width="0.6"/>`, text(c, c - 3, 'Pope', 9, { fill: RED, family: '"Almendra SC", Georgia, serif' }), text(c, c + 7, 'the nine of diamonds', 2.8, { fill: '#6b5a48' }));
  return { w: 2 * c, h: 2 * c, body: o.join('') };
}

// Nain Jaune's board: the four honours in the corners and the Yellow Dwarf, the seven of diamonds, in the middle.
function nainJauneBoard() {
  const S = 180, e = 42, o = [`<rect x="1" y="1" width="${S - 2}" height="${S - 2}" rx="4" fill="#ecc85a" stroke="${INK}" stroke-width="0.7"/>`];
  const well = (x, y, r, top, bottom, col) => o.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#f6e6b4" stroke="${INK}" stroke-width="0.6"/>`, text(x, y - 3, top, 9, { fill: col, weight: 700 }), text(x, y + 9, bottom, 3.4, { fill: '#6b5a48' }));
  [[e, e, '10 ♦', 'the Ten · stake 1', RED], [S - e, e, 'J ♣', 'the Jack · stake 2', INK], [S - e, S - e, 'Q ♠', 'the Queen · stake 3', INK], [e, S - e, 'K ♥', 'the King · stake 4', RED]]
    .forEach(([x, y, t, b, col]) => well(x, y, 24, t, b, col));
  well(S / 2, S / 2, 28, '7 ♦', 'the Dwarf · stake 5', RED);
  o.push(text(S / 2, 12, 'Le Nain Jaune', 7, { fill: INK, family: '"Almendra SC", Georgia, serif' }));
  return { w: S, h: S, body: o.join('') };
}

// Faro's layout: one suit, ace to king, in two rows round the box, with a row for the case keeper's count.
function faroBoard() {
  const cw = 22, ch = 30, o = [], top = ['K', 'Q', 'J', '10', '9', '8'], bot = ['A', '2', '3', '4', '5', '6'], W = 13 * 14.6 + 14, H = 2 * ch + 70, x0 = (W - (7 * (cw + 4) - 4)) / 2;
  o.push(`<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="3" fill="#2f5a3a" stroke="${INK}" stroke-width="0.5"/>`);
  const card = (x, y, r) => `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="1.5" fill="#f7f2e6" stroke="${INK}" stroke-width="0.4"/>${text(x + cw / 2, y + ch / 2, r, 9, { fill: INK, weight: 700 })}${text(x + cw / 2, y + ch - 4, '♠', 5, { family: '"DejaVu Sans", sans-serif' })}`;
  top.forEach((r, k) => o.push(card(x0 + k * (cw + 4), 6, r)));
  bot.forEach((r, k) => o.push(card(x0 + k * (cw + 4), 12 + ch, r)));
  o.push(card(x0 + 6 * (cw + 4), 9 + ch / 2, '7'));
  o.push(text(W / 2, 2 * ch + 22, 'The case keeper: tick off each rank as its cards come out of the box', 3, { fill: '#e8e0c8' }));
  ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'].forEach((r, k) => { const x = 7 + k * 14.6; o.push(`<rect x="${x}" y="${2 * ch + 28}" width="12" height="30" fill="#f7f2e6" stroke="${INK}" stroke-width="0.3"/>`, text(x + 6, 2 * ch + 32, r, 3.2, { weight: 700 }), ...[0, 1, 2, 3].map(j => `<rect x="${x + 3.5}" y="${2 * ch + 36 + j * 5.2}" width="5" height="4" fill="none" stroke="${INK}" stroke-width="0.3"/>`)); });
  return { w: W, h: H, body: o.join('') };
}

const PATIENCE_NOTE = 'Klondike, the patience most people know.';
const NAINJAUNE_RULES = [
  'Each player starts with 40 counters (or more: 120 each in the hall). At every deal each player stakes 1 on the Ten, 2 on the Jack, 3 on the Queen, 4 on the King and 5 on the Dwarf. Stakes nobody wins stay for the next deal.',
  'Deal in threes from a full pack, aces low, keeping a talon nobody plays: 15 cards each for three players and 7 to the talon; 12 each for four, 4 over; 9 for five, 7 over; 8 for six, 4 over; 7 for seven, 3 over; 6 for eight, 4 over.',
  'The player left of the dealer plays any card and calls it, then goes on up the ranks in any suit (an ace, a two, a three…) for as long as they can. When they cannot, they say "sans" (without) the next rank, and the first player to their left who holds it carries on. A king always ends the run, and so does a rank nobody holds: then the last to play starts a new run with any card.',
  'Play one of the five honours and take its compartment.',
  'The first to play their last card wins the deal. Every other player pays them what is left in hand: 10 for each court card, 1 for an ace, the number for the rest. Whoever still holds an honour also pays its compartment as much again. To play out your whole hand at your first turn, before anyone else plays, is an Opera: you also sweep the board.',
  'Play a deal each (or two), or stop when someone cannot stake; whoever has most counters wins.',
];
export const GAMES = {
  cards: {
    source: 'Piquet as Cavendish set out its rules in 1882, after pagat.com.',
    players: 'For two players',
    cards: { pack: 'french', ids: PIQUET },
    pieces: () => [],
    needs: [SCORE],
    rules: [
      'Piquet, the great two-player game of the French court, with a 32-card pack, sevens up to aces. Each player is dealt twelve cards; the other eight are the talon. The player who does not deal is elder hand. The deal alternates.',
      'Exchange: elder hand discards one to five cards and draws as many from the talon; younger hand may then discard up to as many as are left and draw them.',
      'Declarations, in turn. Point: the longest suit scores a point a card (ties go to the higher card values). Sequence: three or more in a row in one suit; tierce 3, quart 4, quint 15, sixième 16 and so on. The best sequence scores all its holder\'s sequences. Sets: four aces, kings, queens, jacks or tens score 14, three of them 3; the best set scores all its holder\'s sets. A hand with no court card is carte blanche, 10. Equal declarations score nothing.',
      'Then twelve tricks with no trumps: follow suit if you can. Score 1 for each card you lead, 1 for winning a trick the other led, 1 more for the last trick, and 10 for winning more tricks, or 40 for winning them all (capot).',
      'Reaching 30 from declarations alone before the other scores anything is a repique, worth 60 more. Elder hand reaching 30 in declarations and play before younger scores anything makes a pique, worth 30 more. After six deals the higher total wins.',
    ],
  },
  karnoffel: {
    players: 'For four players, in two partnerships',
    cards: { pack: 'german', ids: ranks([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) },
    needs: [SCORE],
    rules: [
      'Four players in two partnerships, partners sitting opposite, with a 48-card German pack: no aces, so each suit runs two to ten, Unter, Ober and king. Partners may show each other their hands.',
      'Deal five cards each; the first card each player gets is dealt face up. The suit of the lowest of those four is the chosen suit for the deal.',
      'Nobody has to follow suit: play any card. A trick goes to the highest card of the suit led (king, Ober, Unter, ten down to two) unless a card of the chosen suit with a power beats it.',
      'The chosen suit\'s powers: its Unter, the Karnöffel, beats every card. Its seven, the Devil, beats everything but the Karnöffel when it is led, and is a plain seven otherwise; it may not be played to the first trick. Its six, the Pope, and its two, the Emperor, beat everything below them. The chosen three beats every card but the kings and the cards above; the four every card but kings and Obers; the five every card but kings, Obers and Unters. The chosen king, Ober, ten, nine and eight have no powers.',
      'The first side to take three tricks wins the deal and scores a point; play stops there. The player who led first deals next. The first side to 5 points (or 7) wins.',
    ],
  },
  tarot: {
    players: 'For two players',
    cards: { kind: 'tarot', ids: Array.from({ length: 78 }, (_, i) => i) },
    needs: [SCORE],
    rules: [
      'The tarocchi pack: four suits of fourteen cards (king, queen, knight, jack, then 10 down to 1), the twenty-one trumps and the Fool. Deal thirteen cards each; the rest are not used in this simple game for two.',
      'The player who did not deal leads the first trick; whoever wins a trick leads the next.',
      'Follow the suit that was led if you can. If you cannot, you must play a trump if you have one. Otherwise play anything. The highest trump wins the trick; with no trump in it, the highest card of the suit led wins.',
      'The Fool can be played at any time instead of following. It never wins a trick, but you keep it for its points. If you lead the Fool, the other player\'s card wins.',
      'At the end, count your cards: kings 5, queens 4, knights 3, jacks 2, and trumps I and XXI and the Fool 5 each. Each trick you won adds 1. The higher total wins.',
    ],
  },
  primero: {
    source: 'Primero in the English form John Florio describes for two players (1591), with the hands, values and vying of Cardano and Minsheu, after the reconstructions of Justin du Coeur and pagat.com.',
    players: 'For two players',
    cards: { pack: 'french', ids: FORTY },
    pieces: () => [chips(60)],
    needs: ['Nothing else'],
    rules: [
      'Each player starts with 30 counters, and each hand both put one in the pot. The pack has forty cards: aces, twos to sevens and the three courts of each suit.',
      'Two cards each, then a round of vying. Vie to put a counter in; the other must see you (match it), vie again, or fold and lose the pot. If neither vies, both pass.',
      'Two more cards each. Each may then discard up to two and draw as many, or keep the hand.',
      'A second round of vying, where you may also vie the rest: three counters, after which there is no more vying. Then both hands are shown.',
      'Hands, high to low: chorus (four of a kind), fluxus (all four of one suit), supremus (the ace, six and seven of one suit, 55), primero (one of each suit), and numerus (the best two or three of one suit). Within a kind, the higher total wins: seven 21, six 18, ace 16, five 15, four 14, three 13, two 12, courts 10. If both are equal, the elder hand (not the dealer) wins.',
      'Play ten hands, or until one of you has no counters left. Whoever has more counters wins.',
    ],
  },
  ombre: {
    players: 'For three players',
    cards: { pack: 'french', ids: FORTY },
    pieces: () => [chips(60)],
    needs: ['Nothing else'],
    rules: [
      'Three players with a 40-card pack (no eights, nines or tens) and twenty counters each. Deal nine cards each; thirteen are left face down. Play goes to the right, and the player on the dealer\'s right (forehand) bids first and leads first.',
      'Bidding: pass, or bid Entrada (you will name trumps and exchange cards) or Solo (you name trumps and play the hand as dealt). Each bid must beat the last; a pass is final. The winning bidder is the Ombre, and plays alone against the other two. If all three pass, the next player deals.',
      'Trumps: the ace of spades (spadille) and the ace of clubs (basta) are always trumps. With black trumps they rank spadille, the two (manille), basta, king, queen, jack, seven down to three. With red trumps: spadille, the seven (manille), basta, the ace (punto), king, queen, jack, two up to six. In plain suits, black runs king, queen, jack, seven down to two; red runs king, queen, jack, ace, two up to seven.',
      'The exchange: the Ombre at Entrada throws away any cards and draws as many from the thirteen; then each defender in turn may do the same with what is left. Follow suit if you can. When a trump is led you must play a trump, but a matador (spadille, manille or basta) need never be played unless a higher matador was led and you have no other trump.',
      'The Ombre must take more tricks than either defender: sacada, and each defender pays 1 (3 at Solo). Tying the defender with most is puesta: the Ombre pays each of them. If a defender takes more, it is codille: the Ombre pays both, and that defender twice. After 6 deals (or 12) the most counters wins.',
    ],
  },
  cribbage: {
    players: 'For two players',
    cards: { pack: 'french', ids: FULL },
    board: cribbageBoard,
    boardNote: 'Each player has the two lanes on their side: peg up the outer lane and back down the inner, then on to the game hole. Use two pegs each (matchsticks, or pins), leapfrogging.',
    needs: ['Four pegs: matchsticks or pins'],
    rules: [
      'Each deal, both players get six cards and lay two aside, face down, for the crib, which scores for the dealer. The deal alternates. Then the non-dealer cuts and the dealer turns up a starter card; if it is a jack, the dealer pegs 2 for his heels.',
      'The play: starting with the player who did not deal, take turns laying a card and calling the running total, which may not pass 31. Score 2 for making 15 or 31, 2 for a pair with the card before (6 for three of a kind, 12 for four), and 1 a card for a run of three or more. When neither of you can play without passing 31, the last to play pegs 1 for the go and the count starts again from nothing. The last card of all pegs 1.',
      'The show: each hand of four, with the starter, counts 2 for every combination making 15, 2 for every pair, 1 a card for runs, 4 for a flush (5 if the starter matches; the crib needs all five) and 1 for his nobs, a jack of the starter\'s suit. The non-dealer counts first, then the dealer\'s hand, then the crib.',
      'The first to peg out wins: 61 points, or the full 121 (twice round the board).',
    ],
  },
  faro: {
    players: 'For two or more players: a banker and the punters',
    cards: { pack: 'french', ids: FULL },
    board: faroBoard,
    boardNote: 'The layout of one suit, ace to king, on which the punters place their checks; and the case keeper, to track the cards still to come.',
    pieces: () => [{ label: 'Checks: 50 for each punter', d: 11, items: repeat(100, disc(11, 'yellow', '')) }, { label: 'Coppers, to reverse a bet', d: 8, items: repeat(12, disc(8, { fill: '#b87333', ink: '#fff', ring: '#6a3a18' }, '')) }],
    needs: ['Nothing else'],
    rules: [
      'One player is the banker and shuffles the pack face down; the others punt, each with 50 checks. Punters bet by putting checks on a rank of the layout (up to ten).',
      'The banker turns the top card, the soda, which counts for nothing. Then each turn the banker draws two cards. The first is the bank\'s card: bets on its rank lose to the bank. The second is the player\'s card: bets on its rank win, paid even money. If both are the same rank, a split, the bank takes half the bets on it (at least one check).',
      'A coppered bet (a copper on top) is reversed: it wins on the bank\'s card and loses on the player\'s. A bet on high card wins if the player\'s card outranks the bank\'s.',
      'Bets stay on the layout until they win or lose, and punters may add to them or take them back between turns. The case keeper ticks off each rank as it comes out.',
      'When three cards are left, punters may call the turn: guess the order of the bank\'s card, the player\'s card and the last card (the hock). It pays four for one, or one for one when two of the three are a pair.',
      'When the pack is done, a punter finishing with more than 50 checks has beaten the bank.',
    ],
  },
  dominoes: {
    source: 'The Draw game, the oldest kind of European domino game, as pagat.com gives it for two players.',
    players: 'For two players',
    cards: { kind: 'domino', ids: Array.from({ length: 28 }, (_, i) => i), h: 22, cols: 4, rows: 9, label: 'Tiles', back: false },
    needs: [SCORE],
    rules: [
      'A double-six set of 28 tiles. Shuffle them face down. Each player draws seven; the other fourteen are the boneyard. The player who drew the heaviest tile leads it, or agree who leads.',
      'On your turn, play one tile that matches either open end of the line, touching like numbers end to end. A double is laid crosswise.',
      'If you cannot play, draw from the boneyard until you can. The last two tiles are never drawn: once only two remain, a player who cannot play passes.',
      'The hand ends when someone plays their last tile, or when neither of you can play. The player with fewer pips left in hand wins, and scores the difference (a player who goes out scores all the other\'s pips). Equal pips is a draw. Play to 100, or for as many hands as you like.',
    ],
  },
  scopa: {
    players: 'For two players',
    cards: { pack: 'latin', ids: FORTY },
    needs: [SCORE],
    rules: [
      'A 40-card Italian pack: ace to seven in four suits (coins, cups, swords and batons), with the fante (knave) worth 8, the cavallo (knight) 9 and the re (king) 10. Deal three cards each and four face up on the table.',
      'Play one card. If a table card has the same value, you must take it. If none does but two or more add up to your card\'s value, you take them instead (a single card always comes first). If you take nothing, your card stays on the table.',
      'Clearing the table is a scopa, a point at once. The last play of the hand never counts as a scopa. When both hands are empty, deal three more cards each until the pack runs out; then whatever is left on the table goes to whoever took last.',
      'After each hand: a point for most cards, a point for most coins, a point for the settebello (the seven of coins), and a point for the primiera, the better set of one card from each suit (sevens 21, sixes 18, aces 16, fives 15, fours 14, threes 13, twos 12, court cards 10). Ties score nothing. The first to 11 wins; if both get there in the same hand, the higher score wins.',
    ],
  },
  poker: {
    players: 'For three to six players',
    cards: { pack: 'french', ids: FULL },
    pieces: () => [chips(300)],
    needs: ['Fifty chips for each player (the counters on the last pages, or buttons, or matches)'],
    rules: [
      'Each player starts with 50 chips and antes 1 into the pot before every deal. Deal five cards each, face down, one at a time; the deal passes to the left.',
      'The first round of betting begins at the dealer\'s left. While nobody has bet, check or bet 2; after a bet, fold, call it, or raise by 2. At most three raises a round. A player who cannot cover a bet may call with all they have left.',
      'The draw: in turn from the dealer\'s left, each player still in throws away up to three cards face down and is dealt as many new ones; or stands pat.',
      'A second round of betting, in 4s. Then the showdown: the hands still in are shown and the best wins the pot. If everyone else folds, the last player in takes it without showing.',
      'The hands, best first: a straight flush, fours, a full house, a flush, a straight (the ace high or low), threes, two pairs, one pair, the highest card. A player all in for less can win only as much from each other player as they put in; the rest is a side pot among the others. A tie splits the pot.',
      'After twelve deals (or twenty-four), or when one player has every chip, the most chips wins.',
    ],
  },
  vingtun: {
    players: 'For three to six players (more can play)',
    cards: { pack: 'french', ids: FULL },
    pieces: () => [chips(300)],
    needs: ['Fifty chips for each player (the counters on the last pages, or buttons, or matches)'],
    rules: [
      'Each player starts with 50 chips. Deal round, face up, until someone is dealt an ace: they hold the bank first. Cards count their number, the court cards 10, and an ace 1 or 11 as its holder pleases.',
      'Each punter stakes 1 to 5 chips. Then the banker deals everyone two cards face down, one at a time.',
      'An ace with a ten or a court card in the first two is a natural, shown at once: the banker pays it double. A banker\'s natural takes double from every punter except one who also has a natural, and the deal is over.',
      'Each punter in turn, from the banker\'s left, sticks or asks for another card, as many as they like. Over 21: show the cards and pay your stake to the banker at once.',
      'Last, the banker turns up and sticks or draws. If the banker goes over 21, every punter still in is paid their stake. Otherwise each punter nearer 21 is paid their stake and each further from it pays the banker; a tie stands off.',
      'The first punter to hold a natural takes the bank at the next deal (or pass the bank to the left after every deal, if you prefer). After twelve deals (or twenty-four), or when one player has every chip, the most chips wins.',
    ],
  },
  popejoan: {
    players: 'For three to eight players (four is usual)',
    cards: { pack: 'french', ids: FULL.filter(c => c !== 2 * 13 + 7) },
    board: popeJoanBoard,
    boardNote: 'Pope Joan\'s staking board. Each dealer dresses it: six counters on Pope, two each on Matrimony and Intrigue, one each on the rest.',
    pieces: () => [chips(120)],
    needs: ['Nothing else'],
    rules: [
      'Each player starts with 30 counters. The pack has no eight of diamonds (51 cards). Each dealer dresses the board: six counters on Pope, two each on Matrimony and Intrigue, one each on Ace, King, Queen, Jack and Game. Counters not won stay for the next deal.',
      'Deal the cards round, with an extra hand (the dead hand) that nobody plays; with four players, ten cards each and ten to the dead hand. The last card is turned up for trumps. If it is the ace, king, queen or jack of trumps, or the nine of diamonds (the Pope), the dealer takes that compartment at once.',
      'The player left of the dealer leads the lowest card they hold of any suit they choose, saying its name. Whoever holds the next card up in that suit plays it, and so on, aces low, kings high. The run stops at a king, or when the next card is in the dead hand or out of the pack (the seven of diamonds always stops, since there is no eight). Whoever played the last card leads again, the lowest card of any suit.',
      'Play the ace, king, queen or jack of trumps and take that compartment; play the Pope and take Pope. Play both the queen and jack of trumps for Intrigue, both the king and queen for Matrimony.',
      'The first to play their last card takes Game, and a counter from each other player for every card they still hold; whoever still holds the Pope pays nothing.',
      'After four deals (or eight), whoever has most counters wins.',
    ],
  },
  nainjaune: {
    players: 'For three to eight players (four is usual)',
    cards: { pack: 'french', ids: FULL },
    board: nainJauneBoard,
    boardNote: 'Nain Jaune\'s board: the four honours in the corners and the Yellow Dwarf, the seven of diamonds, in the middle. Every player stakes 1 to 5 on them at each deal.',
    pieces: () => [chips(160)],
    needs: ['Nothing else'],
    rules: NAINJAUNE_RULES,
  },
  whist: {
    players: 'For four players, in two partnerships',
    cards: { pack: 'french', ids: FULL },
    needs: [SCORE],
    rules: [
      'Partners sit opposite. Deal all 52 cards, thirteen each. The dealer\'s last card is turned face up, and its suit is trumps for the deal; it goes back into the dealer\'s hand after the first trick. Play goes clockwise; the player on the dealer\'s left leads.',
      'Follow suit if you can; if you cannot, play any card, a trump or not. The highest trump wins the trick, or with no trump in it, the highest card of the suit led, aces high. The winner leads to the next trick.',
      'After thirteen tricks, the side that took more scores a point for every trick over six.',
      'Then honours: a side that held the ace, king, queen and jack of trumps between them scores 4, and a side that held three of the four scores 2. A side that began the deal on 4 cannot score honours. Tricks score before honours.',
      'The first side to 5 points wins the game.',
    ],
  },
  patience: {
    players: 'For one player',
    cards: { pack: 'french', ids: FULL },
    needs: ['Nothing else'],
    rules: [
      'Klondike, played alone. Deal twenty-eight cards in seven columns, one to seven cards each, only the top card of each face up. The rest are the stock.',
      'Build the four foundations, set above the columns, up by suit from the ace to the king.',
      'In the columns, build down in alternating colours: a red six on a black seven. You may move any face-up run together. When a column\'s face-up cards are gone, turn its next card over; only a king (with any run below it) may go into an empty column.',
      'Turn cards from the stock one at a time (or three, for a harder game) onto the waste; its top card can be played. When the stock runs out, turn the waste over and go through it again. You may also take a card back down from a foundation.',
      'You win when all fifty-two cards are on the foundations.',
    ],
    source: PATIENCE_NOTE,
  },
  cassino: {
    players: 'For two players',
    cards: { pack: 'french', ids: FULL },
    needs: [SCORE],
    rules: [
      'A full pack. Deal four cards each and four face up on the table; when both hands are empty, four more each, until the pack is used up. Each turn, play one card from your hand to take, build or trail.',
      'Take: a card takes every table card of its rank (a court card only one at a time), every build of its value, and any sets of number cards that add up to it: a 9 takes a 4 and a 5. Aces count 1; court cards count nothing and only pair.',
      'Build: put a card on a table card or build so the total is the value of another card you hold (a 3 on a 5 to build 8, holding an 8), or on one of the same value to make a multiple build of that value. Either player may take a build with a card of its value; a plain build can be raised by anyone holding the new total, a multiple build cannot. While you own a build you may not trail.',
      'Trail: lay your card face up on the table. When the pack is spent, the last player to take anything takes what is left on the table.',
      'Each deal scores 11: most cards 3, most spades 1, big cassino (the ten of diamonds) 2, little cassino (the two of spades) 1, and each ace 1; with sweeps, 1 more for clearing the table. The first to 21 at the end of a deal wins.',
    ],
  },
  skat: {
    players: 'For three players',
    cards: { pack: 'french', ids: PIQUET },
    needs: [SCORE],
    rules: [
      'A 32-card pack; ten cards each, and two face down in the middle, the skat. Play goes to the left. The player on the dealer\'s left is forehand, then middlehand, then the dealer, rearhand.',
      'Bidding: middlehand names numbers to forehand (18, 20, 22, 23, 24, 27, 30 ...), who says yes or passes; then rearhand bids to whoever is left. The last bidder standing is the declarer and must play a game worth at least the bid. If nobody bids, the cards are thrown in.',
      'The declarer may pick up the skat and lay two cards away, or play hand. Then names the game: a suit (diamonds 9, hearts 10, spades 11, clubs 12), grand (24, only the jacks are trumps) or null (23, or 35 hand: lose every trick). The jacks are the top trumps, clubs, spades, hearts, diamonds, then the trump suit\'s ace, ten, king, queen, nine, eight, seven.',
      'Forehand leads. Follow suit if you can (a jack counts as a trump, not its suit). Cards count: ace 11, ten 10, king 4, queen 3, jack 2. The declarer, with the skat, needs 61 of the 120.',
      'A suit or grand game is worth its base times: the matadors (top trumps held, or missing, in an unbroken run from the jack of clubs), plus 1 for game, 1 for hand, 1 for schneider (90 points) and 1 for schwarz (every trick). Won, the declarer scores it; lost, twice as much is taken off; worth less than the bid, it is lost anyway. After 6 deals (or 12) the highest score wins.',
    ],
  },
  ecarte: {
    players: 'For two players',
    cards: { pack: 'french', ids: PIQUET },
    needs: [SCORE],
    rules: [
      'Five cards each from a pack of 32 (sevens to kings and the aces), dealt in twos and threes, and the next card turned up for trumps. In every suit the king is highest, then the queen, jack, ace, ten, nine, eight and seven. A turned-up king scores 1 for the dealer.',
      'Before play, the player who did not deal may propose an exchange, or play at once. If the dealer accepts, the proposer discards any number of cards and draws as many, then the dealer must exchange at least one; the proposer may then propose again. If the dealer refuses, play begins.',
      'Holding the king of trumps scores 1: announce it before playing your first card.',
      'The non-dealer leads. You must follow suit if you can, and win the trick if you can; if you cannot follow, you must trump if you can. The winner leads the next trick.',
      'Three or four tricks score 1 point, all five (the vole) 2. If you played without proposing, or refused the first proposal, and then lose, the other player scores 2. The first to 5 points wins.',
    ],
  },
  bezique: {
    players: 'For two players',
    cards: { pack: 'french', ids: twice(PIQUET) },
    needs: [SCORE],
    rules: [
      'Two 32-card packs shuffled together, 64 cards (print the cards here once, two of each). Cards rank ace, ten, king, queen, jack, nine, eight, seven. Deal eight each; the next card is turned up for trumps and the rest are the stock. If the turn-up is a seven, the dealer scores 10.',
      'While the stock lasts you need not follow suit. The higher card of the suit led wins, a trump beats any other suit, and of two identical cards the first played wins. The winner may then meld once, and draws first; the loser draws next.',
      'Melds are laid face up and can still be played to tricks. Bézique (queen of spades and jack of diamonds) 40, double bézique 500. Marriage (king and queen of a suit) 20, in trumps 40. Sequence (ace, ten, king, queen, jack of trumps) 250. Four aces 100, four kings 80, four queens 60, four jacks 40. A card may be used again in another kind of meld but not the same kind, and every meld needs at least one card from your hand. The seven of trumps can be swapped for the turn-up, or shown, for 10.',
      'When the stock is gone (the loser of that trick takes the turn-up), melds return to the hand and the last eight tricks are played strictly: follow suit and win the trick if you can; if you cannot follow, trump if you can.',
      'At the end of the deal each ace and ten you took in tricks (a brisque) scores 10, and the last trick 10. The first to 1,000 at the end of a deal wins.',
    ],
  },
  euchre: {
    players: 'For four players, in two partnerships',
    cards: { pack: 'french', ids: [...ranks([0, 8, 9, 10, 11, 12]), 52] },
    needs: [SCORE],
    rules: [
      'Partners sit opposite. A pack of nines to aces, with the Joker as a 25th card (or leave it out). Deal five cards each; turn the next card up.',
      'Making trumps: in turn from the dealer\'s left, each player may order the turned card\'s suit as trumps or pass; if it is ordered, the dealer takes the card and discards one. If all four pass, each in turn may name another suit, or pass again; if everyone passes twice, the deal is thrown in. If the Joker is turned up, the dealer names trumps.',
      'Trumps rank: the Joker (the Best Bower), the jack of trumps (the right bower), the other jack of the same colour (the left bower, which counts as a trump), then ace, king, queen, ten and nine. Other suits rank ace, king, queen, jack, ten, nine.',
      'The side that made trumps must take three of the five tricks. The maker may play alone, without a partner. Follow suit if you can, otherwise play anything; the highest trump wins, or the highest card of the suit led.',
      'Makers take three or four tricks: 1 point; all five, a march: 2, or 4 played alone. Makers who take fewer than three are euchred: the other side scores 2. The first side to 10 wins.',
    ],
  },
  conquian: {
    players: 'For two players',
    cards: { pack: 'french', ids: FORTY },
    needs: [SCORE],
    rules: [
      'A 40-card pack: ace to seven and the jack, queen and king. Deal ten cards each; the rest are the stock. A set is three or four cards of a rank; a run is three to eight in a row in one suit, with the ace low and the seven next to the jack (6-7-J is a run, Q-K-A is not).',
      'The non-dealer turns up the top card of the stock. On your turn you may use the centre card: meld it with cards from your hand (a new set or run, or added to one of yours), lay off any other cards that fit your melds, then discard a card face up, which becomes the centre card for the other player.',
      'Or turn it down: it goes face down out of play, and you turn up the top card of the stock. You may use that card the same way, or pass it, and it becomes the centre card for the other player.',
      'A card that fits one of your melds by itself, with no help from your hand, cannot be turned down: the other player forces it on you. You can only meld when you take the centre card.',
      'Go out by melding all eleven cards, your ten and the centre card, leaving nothing to discard: you win the hand. If the stock runs out first, the hand is drawn. The first to win three hands wins the game.',
    ],
  },
  pinochle: {
    players: 'For two players',
    cards: { pack: 'french', ids: twice(ranks([0, 8, 9, 10, 11, 12])) },
    needs: [SCORE],
    rules: [
      'A 48-card pinochle pack: two of every card from the nine to the ace in each suit, ranking ace, ten, king, queen, jack, nine. Deal twelve each; the next card is turned up for trumps and the rest are the stock.',
      'While the stock lasts you need not follow suit. The higher card of the suit led wins, a trump beats any other suit, and of two identical cards the first played wins. The winner may then meld once, and draws first; the loser draws next.',
      'Melds are laid face up and can still be played to tricks. Run (ace, ten, king, queen, jack of trumps) 150. Royal marriage (king and queen of trumps) 40, other marriages 20. Aces around (one of each suit) 100, kings around 80, queens around 60, jacks around 40. Pinochle (queen of spades and jack of diamonds) 40, double pinochle 300. The dix (nine of trumps) 10; the first one shown is exchanged for the turned-up card. A card may count again in another kind of meld, never the same kind.',
      'When the stock is gone (the loser of that trick takes the turned-up card), melds return to the hand and the last twelve tricks are played strictly: follow suit and win the trick if you can; if you cannot follow, trump if you can.',
      'Cards taken in tricks count: ace 11, ten 10, king 4, queen 3, jack 2, and 10 for the last trick. The first to 1,000 at the end of a deal wins.',
    ],
  },
  durak: {
    players: 'For two to six players',
    cards: { pack: 'french', ids: DURAK },
    needs: ['Nothing else'],
    rules: [
      'Use the 36 cards from six to ace (aces high). Deal six to each player. Turn up the next card for trumps and lay the rest across it, face down, as the talon; the turned-up card will be drawn last. (With six players every card is dealt, and the dealer\'s last card, shown, names trumps.)',
      'Whoever holds the lowest trump attacks first, against the player to their left, with any card. The defender must beat it, with a higher card of the same suit or with any trump (a trump only with a higher trump), or pick up.',
      'Once the card is beaten, the attacker (and the player on the defender\'s other side) may throw in another card of any rank already on the table, to be beaten in turn: six cards at most, and no more than the defender held at the start. If no one will throw in, the attack is beaten off: those cards are out of the game, and the defender attacks next.',
      'If the defender picks up, the attackers may first throw in more (within the same limits); the defender takes every card on the table, and the player after them attacks next.',
      'After each attack everyone draws back up to six from the talon: the attacker first, the defender last. Once the talon is gone, a player with no cards is out, safe. The last player holding cards is the durak, the fool, and deals the next game.',
    ],
  },
  hearts: {
    players: 'For four players',
    cards: { pack: 'french', ids: FULL },
    needs: [SCORE],
    rules: [
      'Four players, each for themselves. Shuffle the 52 cards and deal them all, thirteen each.',
      'Before each hand, everyone passes three cards face down: to the left, then to the right on the next hand, then across, then none, and round again.',
      'Whoever holds the two of clubs leads it to the first trick. Follow suit if you can; if you cannot, play any card. The highest card of the suit led wins the trick (aces high), and its winner leads the next. There are no trumps.',
      'No heart, and not the queen of spades, may be played to the first trick unless you have nothing else. Hearts may not be led until a heart has been played to a trick, unless you hold only hearts.',
      'Each heart you take scores 1 point against you, and the queen of spades 13. Take all thirteen hearts and the queen, shooting the moon, and every other player scores 26 instead.',
      'Play hands until someone reaches 100 at the end of a hand (50 for a shorter game). The lowest score wins.',
    ],
  },
  touring: {
    players: 'For two players',
    cards: { kind: 'touring', ids: Array.from({ length: 100 }, (_, i) => i) },
    needs: ['Nothing else: the trips are counted from the cards'],
    rules: [
      'The pack: 20 cards of 1 mile, 10 of 3 miles, 10 of 5 miles, 12 of 10 miles; 15 Go; the delays, 3 Collision, 3 Out of Gasoline and 2 Puncture; their remedies, 8 Hauled In and 8 Gasoline; 4 City Limits and 5 Country. Deal five cards each; the rest are the pack.',
      'The player who did not deal goes first. Each turn, draw a card, then play one or throw one away face up.',
      'Play a Go before any mileage. Lay mileage cards in a row in front of you: the trip is 50 miles and must be finished exactly, so no card may take you past it.',
      'The trip starts within city limits, at 5 miles an hour, where 10-mile cards may not be played. Either player may play Country to open the road to 10 miles an hour for both, or City Limits to bring it back to 5.',
      'Play a delay on the other player\'s Go while they are moving. They lose an hour\'s run for each hour on it (Collision 1, Out of Gasoline 1, Puncture 2), 5 miles an hour in the city or 10 in the country: take back their last mileage cards until at least that many miles are gone. To move again they play the remedy (Hauled In after a Collision, Gasoline after Out of Gasoline; nothing after a Puncture) and then a Go.',
      'When the pack runs out, shuffle the cards thrown away and those under the top of each Go pile and the road pile (not the delays) into a new pack. The first to make 50 miles exactly wins; if the pack runs out a fourth time, the trip ends and the car further along wins.',
    ],
  },
  gin: {
    players: 'For two players',
    cards: { pack: 'french', ids: FULL },
    needs: [SCORE],
    rules: [
      'Deal ten cards each. Turn the next card up to start the discard pile; the rest are the stock. Melds are sets of three or four of a rank, and runs of three or more in one suit (aces low). Cards outside your melds are deadwood: aces 1, courts 10, the rest as numbered.',
      'On the first turn the player who did not deal may take the turned-up card or pass; then the dealer may. If both pass, the first player draws from the stock.',
      'Each turn, draw the top card of the stock or of the discard pile, then discard a card. You may not throw back a card you just took from the pile.',
      'When your deadwood after discarding is 10 or less, you may knock: discard face down and lay out your melds. The other player lays off deadwood on your melds. You score the difference in deadwood; with none at all you are gin, score 25 more, and nothing may be laid off. If the other player\'s deadwood is as low or lower, they undercut you and score the difference and 25.',
      'If only two cards are left in the stock and nobody has knocked, the hand is void. The first to 100 wins the game and scores 100 more, and each side scores 25 for every hand it won.',
    ],
  },
  bridge: {
    players: 'For four players, in two partnerships',
    cards: { pack: 'french', ids: FULL },
    needs: [SCORE],
    rules: [
      'Partners sit opposite: North and South against East and West. Deal all 52 cards, thirteen each.',
      'The auction goes round from the dealer. Each player passes, bids, doubles an opponent\'s bid or redoubles a double. A bid names a number of tricks over six (one to seven) and trumps: clubs, diamonds, hearts, spades or no trumps, in that order, and must outrank the last bid. Three passes after a bid end the auction; four passes at the start throw the deal in.',
      'The last bid is the contract. Of the side that won it, the player who first named its trumps is declarer. The player on declarer\'s left leads; then declarer\'s partner lays their hand face up as dummy, and declarer plays both hands.',
      'Follow suit if you can; the highest trump wins the trick, or the highest card of the suit led. Aces are high.',
      'Only the tricks bid count towards game: 20 a trick in clubs and diamonds, 30 in hearts and spades, 40 for the first in no trumps and 30 after; doubled twice that, redoubled four times. A hundred of these makes a game. Extra tricks, slams (twelve or thirteen tricks bid and made) and honours score besides. A side that falls short pays for each trick it is down, more when vulnerable or doubled.',
      'Chicago: play four deals, the first with neither side vulnerable, the second and third with the dealer\'s side vulnerable, the fourth with both; a game made scores 300, or 500 vulnerable, and a part score 50. The higher total wins.',
    ],
  },
  spades: {
    players: 'For four players, in two partnerships',
    cards: { pack: 'french', ids: FULL },
    needs: [SCORE],
    rules: [
      'Partners sit opposite. Deal all 52 cards, thirteen each. Spades are always trumps; aces are high.',
      'Each player bids the number of tricks they expect to take, starting left of the dealer. A side\'s bid is its two players\' bids together. A bid of nil promises to take no tricks at all.',
      'The player left of the dealer leads. Follow suit if you can; if you cannot, play any card. The highest spade wins, or with no spade in the trick, the highest card of the suit led. Spades may not be led until one has been played on another suit, unless you hold nothing else.',
      'A side that takes at least its bid scores 10 a trick bid and 1 for each extra trick, a bag; every tenth bag costs 100. A side that falls short loses 10 a trick bid. Nil scores 100 if made and loses 100 if not; the nil bidder\'s tricks count as bags for the side, not towards the partner\'s bid.',
      'The first side to 500 wins; a side that falls to −200 loses.',
    ],
  },
  koikoi: {
    players: 'For two players',
    cards: { kind: 'hanafuda', ids: Array.from({ length: 48 }, (_, i) => i) },
    needs: [SCORE],
    rules: [
      'Forty-eight flower cards, four for each month of the year. Deal eight to each player and eight face up between you; the rest are the draw pile. The dealer (oya) plays first.',
      'On your turn, play a card from your hand. If a card of the same month lies on the table, take both into your pile; if two do, choose one; if three do, take all four. If none does, your card stays on the table.',
      'Then turn up the top card of the draw pile and match it the same way.',
      'Collect combinations (yaku): five brights 10, four brights 8 (7 with the rain man), three brights 5 (not with the rain man); moon and sake 5; cherry blossom and sake 5; boar, deer and butterflies 5; the three red poem ribbons 5; the three blue ribbons 5; five animals, five ribbons or ten chaff 1, and 1 more for each card beyond.',
      'When you make a new yaku you may stop and score, or call koi-koi and play on for more. If you call koi-koi and the other player then stops first, they score double and you score nothing. A score of 7 or more doubles.',
      'If the hands run out with no yaku, the dealer scores 1. The winner of a month deals the next. After six months (or three, or twelve), the highest total wins.',
    ],
  },
  madiao: {
    source: "Ma Diao as described by Pan Zhiheng and Feng Menglong in the early 17th century, after the summaries of Andrew Lo's studies on Wikipedia and The World of Playing Cards. The special hands that end a deal at once, and the bonus for the card under the stock, are left out.",
    players: 'For four players: a banker against three',
    cards: { kind: 'madiao', ids: Array.from({ length: 40 }, (_, i) => i) },
    pieces: () => [chips(80, 'Stakes')],
    needs: ['Nothing else'],
    rules: [
      'Forty money cards in four suits: Cash, Strings, Myriads and Tens of Myriads. In Cash the order runs backwards, so Zero Cash is highest and 9 Cash lowest; in Strings and Myriads the 9 is highest; in Tens, Myriad Myriads is highest. Deal eight cards each; eight stay in the stock.',
      'One player is the banker and plays against the other three. Each player banks once in turn, and play goes counter-clockwise.',
      'A cut decides who leads first. Lead any card. The others may play any card: you need not follow suit. A card of the suit led that beats the highest so far is played face up; any other card goes face down. The highest card of the suit led takes the trick, and its taker leads next.',
      'The banker must take at least two of the eight tricks, or pays each player a stake. Whoever takes three or more tricks is paid a stake: the banker by each player, a player by the banker. A trick taken with the top card of a suit (Zero Cash, 9 Strings, 9 Myriads, Myriad Myriads) is paid a stake the same way, the banker only if it made its two. Win a trick with the Hundred Myriads and take exactly two tricks, and the banker pays you three and each other player one; the banker who does it is paid three by each. Taking all eight is paid eight.',
      'After four deals, the most stakes wins.',
    ],
  },
  tiengow: {
    source: 'Tien Gow as pagat.com and Wikipedia give it. The doubling for the way the last trick is won, and the banker\'s growing stakes for a run of wins, are left out.',
    players: 'For four players',
    cards: { kind: 'tiengow', ids: Array.from({ length: 32 }, (_, i) => i), h: 42, cols: 8, rows: 4, label: 'Tiles (cut out; glue to card for a firmer set)', back: false },
    pieces: () => [chips(80, 'Stakes')],
    needs: ['Nothing else'],
    rules: [
      '32 Chinese dominoes, eight to each player. Civil tiles come in pairs, from the highest: Heaven 6-6, Earth 1-1, Man 4-4, Harmony 1-3, Plum Flower 5-5, Long Three 3-3, Bench 2-2, Tiger\'s Head 5-6, Red Head Ten 4-6, Long Leg Seven 1-6, Red Mallet Six 1-5. Military tiles go by their total: nines 3-6 and 4-5, eights 2-6 and 3-5, sevens 2-5 and 3-4, the six 2-4, fives 1-4 and 2-3, the three 1-2.',
      'Choose a banker by lot; the banker leads, and play goes counter-clockwise. Lead one tile or a set: a civil pair; a military pair of the same number (nines, eights, sevens or fives); Heaven with a nine, Earth with an eight, Man with a seven or Harmony with a five; the Supreme pair 2-4 and 1-2; or three or four tiles of one of those four families.',
      'Each other player plays as many tiles: a higher play of the very same kind beats the one leading, or else the tiles go face down. You need not follow suit. The Supreme pair wins only when led. The first of two equal plays stands.',
      'The best play takes the trick, one trick for each tile in it, and its player leads next. If the last trick is a single tile, a player who has taken nothing before it cannot win it.',
      'Whoever takes the last trick wins the hand and is the next banker. Each other player settles with the winner: four tricks is even; fewer, pay the winner the difference; more, the winner pays you. No tricks at all pays 5. Payments to or from the banker are doubled; if the winner took all eight, everything is doubled again. A trick won with the Supreme pair collects 2 from each other player, one with a set of four, 4.',
      'Play four hands, or eight; the most stakes wins.',
    ],
  },
  ganjifa: {
    players: 'For three players',
    cards: { kind: 'ganjifa', ids: Array.from({ length: 96 }, (_, i) => i), h: 46, label: 'Round cards (cut round each)' },
    pieces: () => [chips(90)],
    needs: ['Nothing else'],
    rules: [
      '96 round cards in eight suits of twelve: slaves, crowns, swords, red gold, harps, bills, white gold and cloth, each with a mir (king), a wazir (minister) and the numerals one to ten, shown by the number of signs. There are no trumps. Deal 32 to each player, four at a time, to the right; play also goes to the right.',
      'In every suit the mir is highest, then the wazir. In slaves, crowns, swords and white gold the numerals run ten (highest) down to one; in red gold, harps, bills and cloth they run backwards, one highest.',
      'By day the player holding the mir of red gold opens; by night, the mir of white gold. They play it with one other card of their choice, and the others each throw two cards to it. The opener takes the six cards as the first trick, and leads.',
      'A hukm is the highest card of a suit still unplayed: it must win. A leader who holds a hukm must lead one. A leader with none shuffles their hand face down and the player on their right draws the card to lead.',
      'If you can beat the card winning the trick, with a higher card of the suit led, you must. If you cannot, play any card: you need not follow suit. The highest card of the suit led wins the trick, and its taker leads.',
      'After each deal every player pays each player who took more tricks one counter for every trick of difference. Play four deals, each player in turn dealing; the most counters wins.',
    ],
  },
  mahjong: {
    players: 'For four players',
    cards: { kind: 'tile', ids: Array.from({ length: 136 }, (_, i) => i >> 2), h: 29, cols: 8, rows: 8, label: 'Tiles', back: false },
    needs: ['Two six-sided dice, to decide who breaks the wall'],
    rules: [
      '136 tiles: circles, bamboo and characters from 1 to 9, four of each, and the honours (four winds and three dragons), four of each. Shuffle them face down and build a wall; each player draws thirteen. East, the dealer, takes a fourteenth.',
      'Take turns anticlockwise: draw a tile from the wall, then discard one face up in the middle.',
      'Go out with four sets and a pair: a set is a pung (three alike), a kong (four alike) or a chow (a run of three in one suit). Seven pairs, or one of each terminal and honour plus one more (thirteen orphans), also win.',
      'You can claim another player\'s discard to win, or to make a pung or kong; a chow only from the player on your left. A win beats a pung or kong, which beats a chow. Claimed sets are laid face up; play goes on from the claimer.',
      'Declare a kong of four alike from your hand by laying it out; you then draw a replacement tile.',
      'The first to go out wins the hand. If the wall runs out first, the hand is drawn. Scoring varies so much between rule sets that the Archives leave it out: count a win as a point, or use any scoring you know.',
    ],
  },
};
