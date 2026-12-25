// Print and play: Old Maid, Crazy Eights, Briscola and Truco. The cards are the hall's own.
import { disc, repeat } from './draw.mjs';
const ranks = rs => [0, 1, 2, 3].flatMap(su => rs.map(r => su * 13 + r));
const FULL = ranks([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), FORTY = ranks([0, 1, 2, 3, 4, 5, 6, 10, 11, 12]);
const SCORE = 'A pencil and paper for the score';

export const GAMES = {
  oldmaid: {
    players: 'For two to six players',
    cards: { pack: 'french', ids: FULL.filter(c => c !== 39 + 11) },
    needs: ['Nothing else: the cards are all here'],
    rules: [
      'The queen of clubs is left out of this pack, so one queen has no partner: the Old Maid. Deal all the cards round. It does not matter if some players have one more than others.',
      'Everyone lays down, face up, every pair they hold: two cards of the same rank, in any suits. Of three alike, lay down two and keep one.',
      'In turn, going to the left, hold your cards out face down to the player who is to draw. They take one without looking at its face. If it makes a pair with a card of theirs, they lay the pair down. Then they hold out their own cards to the next player.',
      'When your cards are gone you are safe. The player left at the end with the odd queen is the Old Maid, and loses. Nobody wins.',
      'Black Peter: put the queen of clubs back from another pack and take out a jack instead. The jack left over is Peter.',
    ],
  },
  eights: {
    players: 'For two to six players',
    cards: { pack: 'french', ids: FULL },
    needs: [SCORE],
    rules: [
      'Deal five cards each, or seven if two play. Turn the next card up to start the pile; if it is an eight, put it back in the middle and turn another. The rest are the stock.',
      'On your turn play a card that matches the top of the pile, by suit or by rank. An eight goes on anything, and you name the suit the next player must follow.',
      'If you cannot play, or do not want to, draw one card. You may play it at once if it fits. When the stock runs out, shuffle the pile, all but its top card, and turn it over.',
      'The first to run out of cards ends the hand. The others score what they hold: 50 for an eight, 10 for a ten or a court card, 1 for an ace, and the number on any other card. When someone reaches 100, the lowest score wins.',
      'Action cards, if you like them: a queen makes the next player miss a turn; an ace turns the direction of play round; a two makes the next player take two cards, unless they play a two as well, and then the one after takes four, and so on.',
    ],
  },
  briscola: {
    players: 'For two players',
    cards: { pack: 'latin', ids: FORTY },
    needs: ['Nothing else: the cards are all here'],
    rules: [
      'Deal three cards each. Turn the next one up and lay the stock half across it: its suit is the briscola, the trump.',
      'In every suit the ace is highest, then the three, king, knight, knave, seven, six, five, four and two.',
      'The player who did not deal leads any card, and the other plays any card: you never have to follow suit. The higher card of the suit led takes the trick, unless there is a trump, and then the higher trump does.',
      'The winner of the trick draws a card, the loser draws the next, and the winner leads. The turned-up card is the last to be drawn. Then play out the three cards left in each hand.',
      'Count the points in the cards you took: ace 11, three 10, king 4, knight 3, knave 2, and nothing for the rest. There are 120. More than 60 wins.',
    ],
  },
  truco: {
    players: 'For two players',
    cards: { pack: 'latin', ids: FORTY },
    pieces: () => [{ label: 'Beans for the score: 30', d: 9, items: repeat(30, disc(9, 'red', '')) }],
    needs: ['Dried beans, if you have them, in place of the counters'],
    rules: [
      'Deal three cards each. The player who did not deal (the mano) leads. Play one card each to a trick, any card you like; the best two of three tricks win the hand, for 1 point. The first to 15 wins the game.',
      'The order of the cards: ace of swords, ace of batons, seven of swords, seven of coins; then the threes, the twos, the aces of cups and coins, the kings, knights and knaves, the sevens of cups and batons, sixes, fives and fours. Cards of the same rank tie.',
      'If a trick is tied, the first trick that is not tied decides the hand. If all three are, the mano wins it.',
      'Truco: on your turn, say truco to make the hand worth 2. The other player says quiero (accept) or no quiero (refuse, and you score 1), or raises: retruco for 3, then vale cuatro for 4. Only the player who last accepted may raise again.',
      'Envido: before you play your first card you may bet on your envido, which is 20 plus the numbers of two cards of one suit (court cards count 0); with no two alike it is your highest number. The better one scores 2, and the mano wins a tie. Real envido adds 3 more. Falta envido is worth all that the player in the lead still needs. Refusing gives the caller 1, or what had been accepted so far. Envido may be called in answer to a truco in the first trick, and is settled first.',
      'You can give up the hand at any time: the other player scores what it is worth.',
    ],
  },
};
