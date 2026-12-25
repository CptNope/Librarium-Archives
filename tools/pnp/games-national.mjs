// Print and play: Belote, Canasta, Teen Patti and Dou Dizhu. The cards are the hall's own; 52 is the joker in colour and
// 54 the one in black and white.
import { disc, repeat } from './draw.mjs';
const ranks = rs => [0, 1, 2, 3].flatMap(su => rs.map(r => su * 13 + r));
const FULL = ranks([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), SCORE = 'A pencil and paper for the score';

export const GAMES = {
  belote: {
    players: 'For four players, in two partnerships',
    cards: { pack: 'french', ids: ranks([0, 6, 7, 8, 9, 10, 11, 12]) },
    needs: [SCORE],
    rules: [
      'Partners sit opposite, and the play goes to the right. Deal three cards each and then two, and turn the next card up.',
      'In turn, each player may take the turned card, making its suit trumps, or pass. If all pass, each in turn may take it and name another suit. If all pass again, the next player deals. Then deal three more to everyone, and two to the player who took the card: eight each.',
      'Trumps rank jack (20 points), nine (14), ace (11), ten (10), king (4), queen (3), eight, seven. Other suits rank ace (11), ten (10), king (4), queen (3), jack (2), nine, eight, seven.',
      'Follow suit. If trumps are led, play a higher one if you can. If you cannot follow, you must trump, and higher than a trump already there if you can, unless your partner is winning the trick. The last trick is worth 10 more: 162 in all. Winning all eight makes 252.',
      'As you play to the first trick, call your best run or four of a kind. Runs in one suit: three cards 20, four 50, five or more 100. Four jacks 200, four nines 150, four aces, tens, kings or queens 100. Only the side with the best call scores its calls: a four beats a run, then the longer run, then the higher. The king and queen of trumps in one hand always score 20: say belote and rebelote as you play them.',
      'The side that took must make at least as many points as the other, and then both score. If not, the other side scores 162 and everything called. The first side to 1,000 wins; play to 500 for a shorter game.',
    ],
  },
  canasta: {
    players: 'For two players',
    cards: { pack: 'french', ids: [...FULL, 52, 54, ...FULL, 52, 54] },
    needs: [SCORE],
    rules: [
      'Shuffle everything together, 108 cards. Deal fifteen each and turn one up to start the pile. If it is a wild card or a red three, turn another on top, and set the first one crosswise: the pile is frozen.',
      'On your turn draw two cards, or take the whole pile. Then lay down melds if you can, and discard one card.',
      'A meld is three or more of one rank. Jokers and twos are wild: at least two real cards and at most three wild ones in a meld. Have one meld of each rank, and add to it on later turns. Seven cards make a canasta: natural without wild cards, mixed with them.',
      'Jokers count 50, aces and twos 20, kings to eights 10, sevens to fours and black threes 5. Your first melds, all in one turn, must come to 50. (In a game to 5,000: 15 if your score is below nothing, 90 from 1,500, 120 from 3,000.)',
      'To take the pile, meld its top card at once with a natural pair from your hand. If the pile is not frozen and you have already melded, one natural card and a wild one will do, or add it to a meld of yours. A wild card on the pile freezes it for both players. You cannot take a pile with a wild card or a black three on top.',
      'Lay a red three down at once and draw another card: 100 each, or 800 for all four, but against you if you have not melded. Black threes can be melded only as you go out, three or four of them, with no wild cards.',
      'You need two canastas to go out, by melding or discarding your last card. Score 100 for going out (200 if you had not melded before that turn), 500 for a natural canasta, 300 for a mixed one, and the cards you melded, less those left in your hand. The hand also ends when the stock runs out.',
    ],
  },
  teenpatti: {
    players: 'For two to six players',
    cards: { pack: 'french', ids: FULL },
    pieces: () => [{ label: 'Chips: 60', d: 16, items: repeat(60, disc(16, 'red', '')) }],
    needs: ['More counters, if you have them: about 30 for each player'],
    rules: [
      'Everyone puts one chip, the boot, into the pot. Deal three cards each, face down. Nobody looks at them yet.',
      'In turn, bet or fold. While you have not looked, bet the stake or up to twice it; what you bet is the new stake. The stake begins at one.',
      'You may look at your cards on your turn. From then on bet at least twice the stake, and at most four times; half of what you bet is the new stake.',
      'The hands, best first: three alike; three in a row in one suit; three in a row; three of one suit; a pair; the highest card. Ace, two, three is the best run, then ace, king, queen.',
      'When only two are left, either may pay for a show: the stake if blind, twice it if seen. A player who has seen their cards cannot ask one who has not. The better hand wins; if they are equal, whoever asked loses.',
      'When all who are left have seen their cards, you may bet twice the stake and ask the player before you for a sideshow. If they agree, compare hands in private: the worse one folds, or yours if they are equal.',
      'Agree on a limit for the pot. When it is reached, everyone shows.',
    ],
  },
  doudizhu: {
    players: 'For three players',
    cards: { pack: 'french', ids: [...FULL, 52, 54] },
    needs: [SCORE],
    rules: [
      'The cards rank three (lowest), four, and so on to the ace, then the two, the black-and-white joker, and the coloured joker. Suits do not matter. Deal seventeen each and leave three face down.',
      'In turn, bid 1, 2 or 3, higher than the last bid, or pass. The highest bidder is the landlord, takes the three cards, and plays alone against the other two. If nobody bids, deal again.',
      'The landlord leads, and the play goes to the right. Lead a single card; a pair; three alike, on their own, with one other card, or with a pair; a run of five or more; three or more pairs in a row; two or more threes in a row, on their own, with a different card each, or with a pair each; or four alike with two different cards or two different pairs. Twos and jokers cannot be part of a run.',
      'Each player must pass, or play the same kind of thing, with as many cards, but higher. You may pass and still play later. After two passes, whoever played last leads again.',
      'Four alike on their own are a bomb and beat anything but a higher bomb. The two jokers together are the rocket and beat everything.',
      'The first player out of cards ends the deal. If it is the landlord, each of the others pays the bid; if not, the landlord pays it to each of them. Double it for every bomb or rocket, and once more if the others never played a card, or if the landlord played only once and lost.',
    ],
  },
};
