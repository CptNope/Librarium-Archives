# The Scribe

The Scribe is the Archives' opponent at every table. It has three levels, chosen at any table and remembered: **Gentle**, **Fair** (the default) and **Sharp**. Each game's Scribe is built from one of a few families of method, picked to suit the game.

```mermaid
mindmap
  root((The Scribe))
    Shared search
      negamax with alpha-beta
      captures played out at the leaves
      iterative deepening
      time budget per level
      Morris · Oware · Alquerque · Brandubh · Hnefatafl
      Shatranj · Xiangqi · Chess · Shogi · Makruk · Janggi
      Fox and Geese · Draughts · International draughts · Reversi · Halma
      Chinese checkers · Kalah · Bao · Tablut
      Mū tōrere · Kōnane · Fanorona · Morabaraba
      Seega · Bagh-chal · Latrunculi · Surakarta
      Dara · Adugo · Toguz Korgool
      Sixteen Soldiers · Sungka
    Monte Carlo
      random playouts with RAVE
      Go · Hex
    Hidden information
      plays only from what it can see
      Tarocchi · Dominoes · Cribbage · Mahjong
      Whist · Piquet · Euchre · Bézique · Scopa · Hanafuda
      Conquian · Cassino · Pinochle · Gin Rummy · Touring · Ganjifa
      L'Attaque, from the fights it has seen
      Salvo, from the shots it has fired
      Liar's Dice, from its own dice and the bids
      Durak, from its own hand and the table
      Crazy Eights · Briscola · Truco, from deals of the cards it cannot see
      Belote · Dou Dizhu, the same way
      Kriegspiel, blind: from its own pieces and the umpire's words
    Sampling the unseen cards
      deals what it cannot see at random and plays each deal out, as Tarocchi's Sharp does
      Karnöffel · Ombre · Skat · Hearts
      Primero · Ma Diao · Tien Gow · Pope Joan · Nain Jaune
      Écarté · Spades · Contract Bridge
      Poker, against hands that drew as many cards
      Vingt-et-un, dealing out the banker's hand
    Rules of thumb
      scored moves for dice games
      Senet · Ur · Tables
      Yut Nori · Pachisi · Ludo · Landlord's Game · Tâb
      Hounds and Jackals · Patolli · Puluc
      Mehen, two throws ahead at Sharp
      Liubo, two throws ahead at Sharp
      Faro, as a punter beside you
      Bell and Hammer, bidding up to each card's sampled worth
      Generala, keeping the dice worked out exactly over every throw
      Shut the Box, the exact score to expect from every set of tiles
      Pig, the exact chance of winning from every position
      Roulette · Craps · Crown and Anchor · Sic Bo, how much to risk
    Nothing to choose
      the throw moves your one counter
      Game of the Goose · Snakes and Ladders · Mansion of Happiness · Zohn Ahl · Lotto
    Every way to use the throw
      both dice tried in both orders, scored by danger and threats
      Chaturaji, three Scribes at once
    Every move, then the next player's reply
      Four Seasons chess, three Scribes at once
    Exact and threat search
      Dots and Boxes endgame solver
      Gomoku continuous fours
      Peg Solitaire's Hint: a known solution, or a search to one peg
      Tangram's Hint: a solution, or a short search
      The Icosian Game: the Scribe's five, and a search for the voyage
      The Fifteen Puzzle's Hint: weighted A*
      The Tower of Hanoi's Hint: the recursive solution
      Nim and Kayles: nim-sums and Grundy values
      Sim, solved outright
```

## Levels

| | Gentle | Fair | Sharp |
| --- | --- | --- | --- |
| Thinking budget | about 0.12 s | about 0.6 s | about 1.5 s |
| Search depth cap | 2 plies | the game's limit | the game's limit + 2 |
| Random tie-breaking noise | large (up to 6) | small (0.6) | tiny (0.05) |
| Dice and card games | often plays any legal move | sensible rules of thumb | looks further: danger, odds, what you have shown |

A level is set with `LibrariumRules.setLevel(name)`, and engines read it through `pick(gentle, fair, sharp)`.

## The shared search

Strategy games hand the Scribe five hooks (`snapshot`, `restore`, `turns`, `terminal`, `evaluate`) and call `bestPlan(this, pl, depth, maxDepth)`. It deepens one ply at a time until the level's budget would run out, so the Scribe plays as well as the visitor's device allows without stalling.

```mermaid
flowchart TD
    A(["bestPlan(G, pl)"]) --> B["search to depth 1<br/>(always have a move)"]
    B --> C["deadline = now + budget"]
    C --> D{"depth ≤ cap and<br/>elapsed × 3 ≤ budget?"}
    D -- no --> Z(["return the best plan so far"])
    D -- yes --> E["searchAt(depth)<br/>try the last best plan first"]
    E --> F["for each turn: apply, negamax with alpha-beta, restore<br/>add the level's random noise"]
    F --> G{"out of time?"}
    G -- yes --> H["restore the root position"] --> Z
    G -- no --> I["keep this depth's best"] --> D
```

- **Turns, not moves.** `turns(pl)` returns whole turns, so a Fanorona capture chain, a Kalah extra move or a Morris mill-and-remove is searched as one step.
- **Move ordering.** Engines list captures and threats first, and each new depth tries the previous best plan first, so alpha-beta prunes more.
- **Safe interruption.** When the deadline passes mid-search, the search throws, and the root position is restored before the best plan so far is returned.
- **Wins sooner, losses later.** `terminal()` scores a finished game as `±1000 ± depth`.
- **Exchanges played out.** An engine that lists its captures (`noisy`) has them played out where the search stops, each side free to stand pat, so the Scribe does not count a piece won in the middle of an exchange. Latrunculi does this. These nodes read the clock at every step, and the first one-move look plays out nothing, so it always finishes.

## Monte Carlo search (Go and Hex)

```mermaid
flowchart LR
    S["Select<br/>child by value mixed with<br/>all-moves-as-first stats"] --> X["Expand<br/>one new child"]
    X --> P["Play out<br/>random to the end<br/>(Go: take stones in atari)"]
    P --> B["Back up<br/>wins and RAVE<br/>statistics"]
    B --> S
    B -. "budget spent" .-> M(["play the most-visited move"])
```

RAVE lets a point that won when played *later* in a random game count a little toward playing it *now*. That is a good guess in both games, since stones never move. In Go the Scribe passes after you do if the count already favours it. In Hex, when the visitor turns the swap rule on, Fair and Sharp take a central opening stone.

## Games with hidden cards and tiles

The Scribe never looks at the visitor's hand or the deck. Each game's Scribe works from what a human player at that table could see.

| Game | How the Scribe decides |
| --- | --- |
| Tarocchi | Sharp deals the unseen cards at random many times over, consistent with what you have shown (a suit you could not follow), plays each deal out, and picks the card that scores best on average. Fair plays by rule of thumb |
| Dominoes | Sheds heavy tiles and doubles. Sharp also keeps tiles that match the ends it leaves, and leaves ends you have shown you cannot match (you drew or passed on them) |
| Cribbage | Sharp averages every possible four-card keep over all 46 possible starters, weighs what it gives the crib, and in the play avoids leaving counts of 5 or 21 |
| Whist | Each Scribe plays by the book from what its seat can see: cash sure winners, draw trumps when long in them, lead a suit its partner can ruff, second hand low, third hand high, win as cheaply as possible, and discard its least useful card. Gentle and Fair play some cards at random. (A sampling search over the unseen cards was tried and played no better.) |
| Piquet | Exchange: keeps aces, long suits, sets and runs in the making; Sharp tries every discard among its weakest cards against many random draws and keeps the best on average. Play: cashes sure winners, leads low from its longest suit, wins cheaply, and throws cards that cannot win |
| Euchre | Bids by the worth of its hand in each suit (bowers, the Joker, aces, length) against a bar that Gentle sets high and Sharp low, and is a little bolder without the Joker. Goes alone only with a strong hand holding two sure tricks (never at Gentle). In play it draws trumps when it holds the best one, cashes sure winners, throws its least card when its partner has the trick, and otherwise wins as cheaply as it can. Gentle plays some cards at random |
| Karnöffel | Partners see each other's hands, so each Scribe knows its side's ten cards. Fair leads the Devil once it may, lets its partner's sure trick stand, and otherwise wins as cheaply as it can or throws its least useful card. Sharp deals the unseen cards between the other side many times, plays each deal out with Fair's judgement, and plays the card that wins the deal most often. Gentle often plays at random |
| Ombre | Bids by the worth of its hand in its best suit (the matadors, high trumps, side kings and empty suits) against a bar by level; keeps trumps and kings in the exchange; as Ombre leads trumps from strength, as a defender lets the other defender's winning card stand. Sharp prices each bid and suit by dealing the unseen cards many times and playing the hand out, and in play samples the hidden hands to choose each card |
| Conquian | Values each hand card by the sets and runs it could still make. Takes the centre card when that brings the most cards down while leaving the rest of the hand useful, lays off whatever fits, and discards the card it can least use; Fair and Sharp avoid discarding a card that fits the other player's melds |
| Cassino | Weighs every play: a take for its cards, spades, aces, the two cassinos and a sweep; a build for what it should bring next turn, less the chance the other player holds the card to take it; a trail for what it leaves. Sharp counts every card already taken when it judges those chances |
| Skat | Judges each game by its strength (jacks, high trumps, side aces, tens with their aces, empty suits) and bids up to the value of the best game strong enough to play. Picks up the skat unless strong enough for a hand game, lays away the pair that leaves the strongest game, and names the strongest game that reaches the bid. Declares by drawing trumps with sure winners; defends by letting the other defender's tricks stand and throwing points on them. Sharp samples the hidden hands in play |
| Pinochle | Bézique's Scribe with pinochle's melds and card points: keeps aces, tens, trumps and the cards of melds it can still make, wins a trick cheaply for points or a meld, and plays the last twelve by the strict rules |
| Hearts | Passes the queen of spades (unless it holds enough spades to hide her), high spades and hearts, and the high cards of short suits. Ducks under the winning card when a trick carries points, wins clean tricks to shed high cards, and when void throws the queen, then hearts. Sharp deals the unseen cards many times, keeping known voids, and plays the card that costs it least |
| Bézique | Values each card for what it can still meld (marriages, bézique, fours, the sequence, the seven of trumps) and for brisques. While the stock lasts it leads its least useful card, and wins a trick cheaply when there is a brisque to take or a meld to show; Sharp plays for the big melds. In the last eight it leads cards nothing unseen can beat. Gentle sometimes skips a meld or plays at random |
| Scopa | Scores each play for the cards taken (coins, sevens, the settebello) and a sweep, less the chance the other player can sweep what is left or take a seven, from the cards it has not seen. Sharp counts every card already taken; Fair remembers only the table. Gentle often plays at random |
| Hazard | Always calls a main of 7, the caster's best. Fair stakes 2; Sharp stakes 1, since the caster has the worse of every bet, unless it is behind near the end |
| Bell and Hammer | Values each card by throwing the eight dice many times for the counters it would bring, and bids up to a share of that worth (Fair four fifths, Sharp nearly all of it, Gentle a share drawn at random, now and then more than the card is worth), raising by about half the room left |
| Nard, Duodecim scripta | Every legal full turn, scored for the race, points held ahead of the enemy (Nard), lone pieces the enemy can reach weighed by what a hit would cost, and, in Duodecim scripta, pieces spread over the last six spaces so exact throws can bear them off |
| Karuta | Nothing to search. When a poem begins, the Scribe settles when it will know it and how long its hand takes. Sharp goes by the fewest syllables that tell the poem from those still unread; Fair knows three in ten that way of half the poem, and looks for the rest once the closing words begin; Gentle always waits. A wrong touch comes about once in 11, 20 or 40 poems |
| Hanafuda (koi-koi) | Takes the most valuable cards and yaku in the making; a card that will not match goes to the table only if its month is spent. Sharp also weighs each card a play leaves on the field by the chance you hold one of its month (counted from the cards it cannot see) and the yaku it would build for you. It stops at 7 points or with few cards left; Sharp calls koi-koi when it is ahead and the visitor is far from a yaku |
| Primero | Deals out the cards it cannot see many times (its own cards to come, and a hand for you, each improved by a quick exchange) to judge how often its hand wins. It vies when it expects to win well over half the time, vies the rest when far ahead, sees when the pot pays for the risk, and vies on nothing now and then. In the exchange it tries every discard of up to two cards against many draws. Sharp deals more often, reads your vies (a player who vies twice is seldom weak) and bluffs a little more; Gentle often plays at random |
| Ma Diao | The three players work together against the banker: each beats the banker's card with its cheapest winner, leaves a partner's winning card alone and throws its weakest card face down. The banker wins tricks cheaply until it has its two. Anyone leads a top card it holds, as a sure trick. Sharp deals the unseen cards (the other hands, the stock and the cards thrown face down) many times, plays each deal out and picks the card that pays it most |
| Pope Joan | The only choice is which suit to lead. Fair leads the suit that lets it play the most cards in a row, above all a run up to its own king or through the honours it holds. Sharp deals the unseen hands, the dead hand included, many times and plays the deal out from each choice, to see which wins it most counters. Gentle often leads at random |
| Nain Jaune | Starts the run its hand can play furthest, honours first, and plays its follow cards with it. Sharp deals the unseen hands many times and plays each start out |
| Ganjifa | Throws its weakest cards to the opening: those furthest from ever being a hukm. Leads the hukm of its longest suit, so the next card down may become a hukm in turn. Following, it plays the hukm of the suit when it holds it, the cheapest winner when it plays last, and otherwise its highest winner; when it cannot win it throws its least useful card. With no hukm the lead is drawn at random, as the rules say, so the cards decide much: Sharp plays as Fair, since playing sampled deals out did no better |
| L'Attaque | Sees only what you would: its own ranks, the pieces fights have shown, and which of your pieces have moved (and so are neither the Flag nor a Mine). It weighs an attack on an unknown piece by the chances of what it might be, from the pieces it has not yet seen, with a bonus for learning one; it walks each piece towards the nearest enemy piece it would expect to beat (a Sapper towards known Mines), keeps strong pieces away from known stronger ones, and avoids going round in circles. Sharp minds every threat to the piece it moves
| Faro | There is no Scribe against you: the bank only deals. Beside you, a Scribe punter puts a check or two on ranks with at least two cards still to come, now and then coppers a bet or bets the high card, and calls the turn when two of the last three cards are a pair (otherwise only now and then) |
| Écarté | Counts its hand (trumps by rank, side kings, guarded queens) and plays without proposing, or refuses, when that promises three tricks; in an exchange it keeps trumps and kings. The rules leave few choices in play: it leads its best trump when long in them, otherwise its strongest side card, and follows as cheaply as allowed. Sharp deals your hand at random many times, solves each deal exactly from both sides, and plays (or proposes, or refuses) by how often it wins the point |
| Touring | Gets moving again first (Go, or the remedy that lets it play one); finishes when a card makes 50 exactly; plays a delay when it hurts (you near the finish, or with miles to lose at the limit in force), a Puncture first; plays Country when it holds 10s and City Limits when you are ahead; drives the longest card that still leaves a finish its hand can make exactly. Gentle plays half its turns carelessly |
| Salvo | Knows only its own shots: the misses, the hits and the ship each struck, the ships sunk and the empty squares round them. A ship hit but not sunk is finished first, along its line once two squares are known, since each ship sunk is a shot fewer for you. Otherwise Fair counts, for every open square, the ways the ships still afloat could lie over it, and fires at the most likely; Sharp draws a hundred or more whole fleets that agree with everything it has seen and fires where most of them have a ship. Gentle fires at random, but follows up a hit. |
| Poker | Works out its chance of winning the pot by dealing out the unseen cards many times: the others' hands at random (at Fair and Sharp, only hands that would have drawn as many cards as each player did), then the draw still to come and the showdown. It bets or raises when that chance is well above its share of the table, calls when the pot pays for the risk, and otherwise checks or folds. At the draw it keeps a pair, two pairs or threes, four to a flush or an open straight, and stands pat on anything better. Gentle deals out few hands, guesses wide and seldom raises; Sharp deals out more, and now and then bluffs after standing pat against one player. |
| Vingt-et-un | As a punter it stakes little, since a punter loses on average: the punters play first, and one who goes over has lost before the banker plays. Fair stakes 1 or 2, Sharp 1, unless it is well behind near the end, when it stakes all it may. It draws to 16 and on a soft 17 (Gentle at a guess); Sharp deals out the banker's hand many times from the cards it has not seen and draws when that wins more. As banker it sticks at 17; Sharp weighs sticking against one more card, against the hands still in, each dealt out as one that would have stood |
| Tien Gow | Reckons the tiles it has not seen (in the other hands, or thrown face down) and calls a play sure when nothing that could be made from them would beat it. It leads its biggest sure play, keeping a lone sure single for the last trick, and otherwise leads its weakest tile; it beats a play with its cheapest winning play when it has fewer than four tricks or the trick is the last, and throws its weakest tiles face down. Sharp deals the unseen tiles to the others forty times and plays each hand out, to choose the play that pays it most. Gentle plays at random four times in ten. |
| Generala | Works out exactly, over every way the dice can fall, which dice to keep and when to stop: Sharp looks across both throws to come, Fair only at the next. It fills the box that gains most over what the box is worth left open, so it crosses out Ones rather than waste a good Full. Gentle keeps its commonest face, takes the most points it can see, and now and then fills a box at random. |
| Liar's Dice | Knows only its own dice and the bids. It counts the dice it cannot see as unknown, each showing the face bid (with ones, if they are wild) one time in three, or one in six for ones, and doubts a bid that is less likely than about even (Fair a little sooner than Sharp; Gentle at a guess). Otherwise it makes the raise most likely to be true, now and then a bluff. Sharp also reads the bids: it credits each other player with a die of every face they have bid. With the calza on, it calls a bid exact when that is likely enough |
| Kriegspiel | Plays blind, as you do: it reads only its own pieces and what the umpire announces. It pictures the enemy army where it began, less every piece it has taken (Sharp also puts an enemy piece on each square where one of its own was taken), and keeps a list of the squares the enemy king may be on: after each enemy move the king may have stepped, and it cannot stand where the Scribe's pieces stand or attack; a check narrows it to the attacked squares, no check rules them out. It tries first a pawn capture when there is a Try, a recapture where it has just lost a piece, a way out of check, then the move that develops its pieces best against the pictured army, avoiding squares the pictured pawns attack. Late in the game it pushes pawns to queen, and with the enemy nearly bare (it knows how many men are left: sixteen less its captures) it hunts, spreading its heavy pieces over the squares the king may be on. Gentle tries any move, and a pawn capture when it hears Try. |
| Belote | Fair leads trumps when its side took, cashes winners and gives its partner points. Sharp deals the unseen cards 60 ways, never giving a player a suit they have shown out of, and plays each deal to the end for every card; it judges a bid the same way. Gentle plays nearly half its cards at random |
| Canasta | Natural melds first, wild cards kept to finish a canasta, and the discard that is least use to the other player. Sharp counts the unseen cards of each rank and leaves piles of fewer than five. Gentle often throws a card away at random |
| Teen Patti | Blind while the stake is one chip, then the share of all 22,100 hands that its own beats, against the pot. Sharp takes rivals who have looked and stayed to be stronger, more so as the stake climbs, and bluffs now and then. Gentle guesses |
| Dou Dizhu | Counts the fewest plays that would empty its hand and tries not to break them up; the peasants let each other's plays stand. Sharp deals the unseen cards 40 ways and plays each out for its seven likeliest plays. Gentle plays two times in five at random |
| Old Maid | Nothing to choose: every back is as good as another |
| Crazy Eights | Fair keeps its eights, sheds dear cards first and names its longest suit. Sharp deals the unseen cards 110 times, plays each deal out for every move by that same plain sense, and leaves the plain move only when another does clearly better over all the deals. Gentle plays any card that fits |
| Briscola | Fair takes a trick when the points are worth the card, and leads what costs least. Sharp deals the unseen cards 90 ways and plays each out; with the stock gone it solves the ending. Gentle plays half its cards at random |
| Truco | From hands dealt at random for you it reckons the chance of the better envido and of winning the tricks. Sharp gives less weight to hands that would seldom have made the bet it is answering, accepts by the odds of the points, and bluffs now and then. Fair wants a better chance and never bluffs. Gentle adds a large random error |
| Durak | Plays by rules of thumb from its own hand and the table. Every card has a worth (its rank, and nine more for a trump). It attacks with its cheapest card, throws in only cheap non-trumps while the talon lasts and anything once it is gone, beats with the cheapest card that will do, and picks up rather than spend a high trump early on a small attack. Sharp gives away every spare non-trump when a defender picks up; Gentle often plays a card at random |
| Gin Rummy | Takes the upcard or the discard when it fits a meld or nearly does; throws the card that leaves least deadwood, keeping pairs and near-runs, and avoids feeding you cards next to those you took from the pile. Knocks as soon as it can. Sharp plays as Fair: a one-draw look-ahead and searches that played whole hands out were tried, and none played better |
| Spades | Bids its sure and likely tricks (aces, guarded kings, high and long spades, short suits to ruff with) and nil with almost nothing. Plays Whist's book, but ducks for bags once its side has made the bid, covers a partner's nil and leads low into an opponent's. Sharp deals the unseen cards round many times and plays each deal out, for the card that scores its side best |
| Contract Bridge | Bids a simple natural system: high-card points and a point for each card over four; opens 1NT on 15–17 even, five-card majors, a pre-empt with seven cards; overcalls good five-card suits; then aims, with its partner's calls read for the least they promise, at a part score, game (3NT on 25 high-card points, four of a major on 26, five of a minor on 29) or slam (33 and 37), bidding towards it a step at a time and doubling opponents who outbid their points. Plays Whist's book, with no-trump play and an opening lead from partner's suit or the fourth best of the longest. Sharp, as declarer or defender, deals the hidden hands many times and plays each deal out, valuing tricks and making or beating the contract |
| Mahjong | Each of the three Scribes counts how far its hand is from ready (shanten) and keeps the discards that leave the most useful draws open. It claims only when a claim brings its hand closer |

## Hints

The Hint button asks the Sharp Scribe for its move in the visitor's seat, on a copy of the game, so its thinking cannot change anything. It is offered wherever the Scribe can plan for either seat: every table without dice or hidden hands, and Whist. At Liar's Dice the Hint plays from your own dice and the bids, as the Scribe does; at Peg Solitaire, where there is no Scribe, it follows a known solution or searches for one from where you stand.

## Measured strength

Every Scribe is checked by simulation, playing level against level with seats swapped. Where a game strongly favours the first player, the games start from varied openings. Dice games need hundreds of games to show a difference; deterministic games need far fewer.

| Game | Fair vs Gentle | Sharp vs Fair | Games |
| --- | --- | --- | --- |
| Bao | 31–9 | 29–11 | 40 each |
| Gomoku | every game | 58–22 | 20, and 80 from varied openings |
| Hex | 9–1 (7 × 7) | 6–0 (9 × 9) | 10 and 6 |
| Kalah | 20–0 | 24–16 | 20 and 40, varied openings |
| Tablut | 6–0 | 4–2 | 6 each |
| Hnefatafl | 6–0 | 2–0, 2 draws | 6 and 4; long games reach the 150-move limit |
| International draughts | 6–0 | 3–0, 1 draw | 6 and 4 |
| Makruk | 6–0 | 2 wins, 4 draws | 6 each |
| Morabaraba | 6–0 | 4–2 | 6 each |
| Janggi | 4–0 | 2–2 | 4 each |
| Chinese checkers | 6–0 | 4–2 | 6 each |
| Tarocchi | | 16–14 (by +3.4 points a game) | 30 |
| Ludo | 81% | 65% | 600 and 1,000 |
| Chaturaji (one seat against three) | 41% against Gentle | 46% against Fair | 300 each; an even seat wins about 1 in 4 |
| Four Seasons chess (one seat against three) | 67% against Gentle | 47% against Fair | 60 each; an even seat wins about 1 in 4 |
| Bagh-chal | 19–0, 1 draw | 16–4 | 20 each, sides swapped |
| Seega | 7–2, 3 draws | 4–2, 6 draws | 12 each; many games end on the 20-move count |
| Dablot Prejjesne | 11–1 | 9–1 | 12 and 10 games, sides swapped, with the king as the goal. A slip near the kings ends a game in about fifteen moves each; between equals it runs to a hundred or more |
| Sáhkku | 183–17 | 171–29 | 200 each, seats swapped; about 40 throws each |
| Tâb | 85% | 61% | 400 and 600 |
| Hounds and Jackals | 75% | 55% | 400 and 1,000; the two tracks never meet, so luck decides most games |
| Patolli | 91% | 73% | 400 and 600 |
| Checkered Game of Life | 71% | 50% | 1,000 each; the spin decides most games |
| Latrunculi | 4–1, 1 draw | 6–0, 1 draw | 6 and 7; with captures played out, the new Sharp beat the old one 7–0, with 7 draws |
| Jungle | 12–0 | 7–3, 2 draws | 12 each |
| L'Attaque | 26–3, 1 draw | 12–11, 7 draws | 30 each, colours swapped; two cautious Scribes often lock each other out and draw by the quiet-move rule |
| Medieval chess (Lewis chessmen) | 6–0 | 1–0, 5 draws | 6 each; with only checkmate winning, many games are drawn |
| Courier chess | 5–0, 1 draw | 5–0, 1 draw | 6 each |
| Piquet | 74% | 55% | 400 parties of six deals each |
| Euchre (both seats of a side at one level) | 109–41 | 80–70 | 150 games each |
| Karnöffel (both seats of a side at one level) | 110–40 | 127–23 | 150 games each, to 5 |
| Ombre (one seat at the level, two at the level below) | +1.4 counters a game | +1.4 counters a game | 150 and 120 games of 6 deals |
| Conquian | 127–23 | 85–65 | 150 games each, first to 3 |
| Cassino | 118–32 | 78–72 | 150 games each, to 21 |
| Skat (one seat at the level, two at the level below) | wins 49 of 100 games | wins 36 of 60 games | a third is level for three players |
| Pinochle | 136–14 | 90–60 | 150 games each, to 1,000 |
| Hearts (one seat at the level, three at the level below) | wins 53 of 100 games | wins 36 of 60 games | a quarter is level for four players |
| Primero | 160–33, 7 even | 165–123, 12 even | 200 and 300 games of ten hands, seats swapped |
| Ma Diao (one seat at the level, three at the level below) | +2.8 stakes a game, wins 36% | +1.5 stakes a game, wins 30% | 300 and 200 games of four deals; an even seat wins about 1 in 4 |
| Pope Joan (one seat at the level, three at the level below) | +4.4 counters a game | +2.0 counters a game | 400 and 200 games of four deals; the cards decide most of it |
| Nain Jaune (one seat at the level, three at the level below) | +23 counters a game, top in 31% | +33 counters a game, top in 35% | 200 and 60 games of four players, a deal each; an even seat is top in about 1 in 4 |
| Ganjifa (one seat at the level, two at the level below) | +16.5 counters a game, top in 62% | as Fair | 150 games of four deals; an even seat is top in about 1 in 3 |
| Écarté | 165–135 | 170–130 | 300 games each, to 5; the deal decides much |
| Puluc | 72% | 56% | 600 each |
| Mehen | 489–287, 224 drawn | 430–329, 241 drawn | 1,000 each; the same number of marbles home is a draw, and the sticks decide much |
| Liubo | 276–24 | 230–70 | 300 each, seats swapped; with only owls killing and the T's safe, a game runs about 150 moves |
| Dara | 30–0 | 19–11 | 30 each, seats swapped; a game is short once the pieces start to move |
| Adugo | 12–0 | 0–0, 12 drawn | 12 each, sides swapped. Gentle dogs step a dog at random one move in four, and the Fair jaguar took five of them in each of its six games. Sharp and Fair dogs guard one another, and between them no jaguar gets through: every game ran to a hundred moves each. Against dogs that judge as the old Scribe did, the new jaguar won 13 of 40 games at a fixed depth where the old one won 6 |
| Toguz Korgool | 98–2 | 10–0 | 100 and 10 games, seats swapped |
| Sixteen Soldiers | 12–0 | 1–0, 11 drawn | 12 each, seats swapped; two careful sides stand off until the sixty-move count |
| Sungka | 17–3 | 12–8 | 20 each, seats swapped; Fair against Fair 9–11, the first seat winning 9, now that both open at once (taking turns from the start, the first seat won all 40) |
| Shut the Box, 1 to 9 | 365–33, 2 tied | 209–183, 8 tied | 400 games each; Sharp averages 11.0 a round, Fair 11.1 and Gentle 20.6: shutting the highest tile is nearly perfect play |
| Roulette | 456–140, 4 even (two zeros) | 395–186, 19 even | 600 games each |
| Craps | 576–392, 32 even | 661–287, 52 even | 1,000 games each |
| Crown and Anchor | 517–440, 43 even | 621–325, 54 even | 1,000 games each |
| Sic Bo | 747–248, 5 even | 684–255, 61 even | 1,000 games each |
| Pig, to 100 | 1339–661 | 4270–3730 | 2,000 games, and 8,000 with seats swapped: holding at twenty is close to the best play |
| Baccarat | 1077–839, 84 even | 798–660, 42 even | 2,000 and 1,500 games |
| Crazy Eights, two players | 988–12 | 221–179 | 1,000 and 400 games; with three players, Sharp against two at Fair won 152 of 401 |
| Briscola | 739–241, 20 even | 613–366, 21 even | 1,000 games each, one deal |
| Truco, to 15 | 461–39 | 579–421 | 500 and 1,000 games |
| Belote, to 500 | 647–353 | 316–184 | 1,000 and 500 games, a side against a side |
| Canasta, one hand | 741–259 | 1255–745 | 1,000 and 2,000 games |
| Hare and Hounds | 144–56 | 175–25 | 200 each, sides swapped. The hounds win with the best play, so Sharp only loses as the hare |
| Asalto | 31–9 | 14–2 | 40 and 16 games, sides swapped. The officers have the easier side: at Fair on both sides they won 45 of 60 |
| Agon | 28–0, 2 drawn | 12–0 | 30 and 12 games; at Fair on both sides 12 of 40 were drawn |
| Four in a Row | 40–0 | 19–0, 1 drawn | 40 and 20 games |
| Bulls and Cows | 340–37, 23 drawn | 251–167, 182 drawn | 400 and 600 games; there is little left to gain on a careful guesser |
| Renju | 30–0 | 12–0 | 30 and 12 games. Fair against itself is always drawn, where at freestyle black always wins |
| Teen Patti, four players | 372 of 1,000 | 887 of 3,000 | one seat against three of the level below: a quarter would be even |
| Dou Dizhu, four deals | 663 of 1,000 | 138 of 240 | one seat against two of the level below: a third would be even |
| Generala | 28–12 | 55–43, 2 tied | 40 and 100 games of two, seats swapped; Fair scores 134 a game to Gentle's 98, Sharp 146 to Fair's 143: the dice decide much |
| Tien Gow (two seats at the level, two at the level below) | top score in 38 games to 23 | top score in 29 games to 12 | 60 and 40 games of four hands, seats swapped (a shared top counts for both) |
| Kriegspiel | 13–5, 42 drawn | 7–4, 49 drawn | 60 games each, colours swapped; blind, both sides take pieces far more readily than they mate, and most games end by the fifty-move rule |
| Durak (one seat at the level, two at the level below) | the fool in 6% of games | the fool in 29% of games | 1,000 and 1,500 games of three players; a Fair seat among Fair ones is the fool in 32%, so the deal decides much |
| Surakarta | 10–0 | 9–3 | 10 and 12, colours swapped |
| Salvo | 59% | 57% | 400 and 200 games, seats swapped; the first player's salvo would win three games in four, so a round always ends with both salvos |
| Poker (one seat at the level, three at the level below) | +28.5 chips a game, top in 53% | +8.8 chips a game, top in 38% | 60 games of twelve deals each; an even seat is top in 1 in 4 |
| Vingt-et-un (one seat at the level, three at the level below) | +0.9 chips a game, top in 25% | +0.3 chips a game, top in 31% | 1,000 and 800 games of twelve deals; an even seat is top in about 1 in 4, and the cards and who holds the bank decide nearly everything |
| Liar's Dice (one seat at the level, three at the level below) | top in 33% | top in 56% | 400 games of four players each; an even seat is top in 1 in 4. Sharp's reading of the bids is most of its edge |
| Touring | 613–386, 1 drawn | as Fair | 1,000 games, seats swapped; the draw decides much |
| Gin Rummy | 147–53 | as Fair | 200 games to 100; at gin Sharp plays as Fair |
| Spades (both seats of a side at one level) | 73–27 | 44–16 | 100 and 60 games to 250 |
| Contract Bridge (both seats of a side at one level) | 41–17, 2 level | 28–12 | 60 and 40 Chicago games of four deals |
| Hazard | about 50% | 56% | 4,000 each; the dice decide almost everything |
| Bell and Hammer (one seat at the level, three at the level below) | +5.5 counters a game, top in 28% | +6.2 counters a game, top in 26% | 200 and 80 games of four; the dice decide most of it |
| Nard | 58% | 59% | 100 each |
| Duodecim scripta | 59% | 56% | 100 each |
| Hanafuda (koi-koi) | 77% | 53% to 43% | 400 and 800 games of six months; Sharp also weighs what a play leaves on the field for you, and when to call koi-koi |
| Chaturanga | 6–0 | as Shatranj | 6; the same engine as Shatranj |
| Rithmomachia | 5–0, 1 draw | 2–2, 2 draws | 6 each; most games run to the 150-move limit |
| Whist (both seats of a side at one level) | +0.9 tricks a deal | +0.3 tricks a deal | 150 deals each, every deal played twice with the sides swapped |
| Dominoes | 61% | 62% | 400 and 600 hands |
| Cribbage | 60% | 57% | 300 each |
| The Landlord's Game | 67% | 52% | 600 and 1,500 |
| Pachisi (short) | 72% | | hundreds |
| Yut Nori | about 55% | | hundreds |
| Mū tōrere | | | Sharp looks 16 moves ahead and never loses |

Known weak spots: in Brandubh the visitor's side still wins most games against Sharp. The attackers now value the squares diagonally in from each corner and see when the king is one move from a corner, but in Scribe-against-Scribe games the defenders still win most often: on a 7 × 7 board, with these reconstructed rules, the king has a short road out. The Sharp level of Janggi and Rithmomachia is barely stronger than Fair in short matches; playing captures out at the end of the search was tried at both and dropped, since it cost more depth than it gained (on a busy or slower machine it made Janggi weaker). At Gin Rummy, Sharp plays as Fair: a one-draw look-ahead, and a search that played whole hands out against sampled hands for the visitor, were both tried and played no better than Fair's rules, the second because a random hand is a poor guess at one that has been played for several turns. These are on the [roadmap](roadmap.md).

## Game by game

| Game | What the Scribe weighs |
| --- | --- |
| Senet, Ur | Each move scored for progress, safety and captures; Gentle adds a lot of chance |
| Tables | Every legal full turn scored for pip count, safe points and exposed checkers |
| Go | Monte Carlo with RAVE (above) |
| Morris, Morabaraba | Pieces, open two-in-a-rows, mills and mobility |
| Fox and Geese | Plays the geese, steering by how much room the fox has left |
| Reversi | Corners, edges and mobility, then exact disc counting near the end. Gentle plays a random legal move |
| Dots and Boxes | Never hands over boxes while it can help it, then solves the endgame exactly (Sharp from 22 open lines, Fair from 15) |
| Chess, Shogi | Captures tried first; chess up to five moves deep, shogi up to four, with drops near the kings when the list is long |
| Makruk, Janggi | Material (Janggi's tournament points), soldiers and cowries pushed forward |
| Tablut | The king's open lines to the edge, Muscovites around him, material |
| Hnefatafl | The king's open lines to the corners now and after one more move, his room to move, attackers beside him and on the squares that seal each corner, material. Only the 36 moves nearest the king are searched |
| International draughts | Men and flying kings (a king is worth over three men), advance, the centre and the back row; the longest-capture rule keeps the search narrow |
| Bao | Seeds, the inner row, and the best capture on offer; cheap to search, so Sharp looks twelve plies ahead |
| Kalah | Stores and seeds on each side; chains of extra moves searched as one turn |
| Crokinole | Tries many shots by the same physics that plays them, then the best again with a shaking finger. Its finger is as steady as yours at Sharp, twice as shaky at Fair, four times at Gentle |
| Carrom | Works back from each pocket through each of its men to the striker; sweeps the cushions for a man behind its own base line |
| The Game of Hope | Chooses at the Rod and the Heart by the average number of turns still to come from each card, worked out once. Gentle tosses a coin. The dice settle nearly everything |
| Hare and Hounds | Nothing to search: the whole game is worked out as it is needed and kept. The hounds always win with the best play. Fair and Gentle make a chance move now and then |
| Asalto | The shared search, for either side. Fair stops at four moves ahead, Sharp goes as deep as its time allows. The soldiers are judged by their number, the ground they have gained and the points they hold; the officers by what they have taken, what stands where it can be taken, and room to move |
| Agon | The shared search. Fair stops at three moves ahead. A position is worth the steps the queen and guards have still to go, each guard sent to the place it can best fill, or behind an enemy that holds one, to capture it. Gentle plays one move in four without thinking |
| Four in a Row | A search of its own that remembers positions already met and answers a threat at once, so that Sharp sees to the end from about the middle of the game. Before that, threes count most when their empty place is on a row that player will be the one to reach. Fair looks four moves ahead; Gentle drops three balls in ten at random |
| Bulls and Cows | Keeps every number that agrees with the answers (Gentle, with the last two). Sharp asks the question whose answers would split them into the most parts |
| Gomoku and Renju | Every point near the stones ranked by the lines it makes for each side. At Renju black passes over its forbidden points, and white plays to make black need one. Sharp hunts for a win by continuous fours, blocks yours, and searches a few moves scored by five-point windows |
| Ludo | Captures, coming out, getting home. Sharp counts how many enemy tokens could reach a square in one throw |
| The Landlord's Game | Lot tickets, buy or rent, luxuries, the jail fine, railroad rides. Sharp buys every lot it can afford, since land pays |
| Yut Nori, Pachisi | Progress, captures, safety, and castles in Pachisi |
| Hounds and Jackals | Progress, reaching the goal, the "good" holes, and keeping off the holes that slide back. The two tracks never meet, so luck decides most games |
| Latrunculi | Placing: counters next to friends and away from the corners. Moving: counters taken, threats and room to move |
| Patolli | Bringing markers home, captures in the centre, entering, the red tips, and avoiding the dark houses. Sharp also weighs the odds of being hit on a centre house |
| Dablot Prejjesne | Pieces by rank, those it could take next, ground gained and keeping together; once the board has thinned out the stronger side closes in on what is left. With the king as the goal, he counts for more than all the rest |
| Sáhkku | Every plan for the dice still to be used: soldiers taken and woken, the king, and who could be hit next. Sharp tries its best seven against twelve throws of the reply |
| Tâb | Captures, starting pieces, raids on the home row, and the chance an enemy can land on a square with one throw. Sharp weighs every piece on the board that way after each move |
| Puluc | Prisoners taken and carried home, its own stones freed, and how far each tower has still to go; against that, the chance the other side can land on each of its towers with one throw, weighted by what the tower holds. Sharp also looks one throw ahead, at the other side's best answer to each throw |
| Mehen | Marbles home, how far the rest have come, and, for the side whose lion is to move, the chance it pounces on each marble it can reach with one throw; a lion near enemy marbles and facing them is worth a little more. Sharp looks two throws ahead, the other side's and its own, taking the best move for each throw |
| Liubo | Fish caught; each piece on the board, an owl worth more, by how far it has come round; against that, the chance an enemy owl can reach each of its pieces with one throw (a piece on a T is safe), and the chance its own owls end on a T next throw. Sharp looks two throws ahead |
| Peg Solitaire | There is no Scribe. The Hint follows a known solution from the start of each board while you stay on it; off it, a search (pegs as a bitmask, dead positions remembered) finds a way to one peg, in the centre first on the English board, and if none is found in time it plays the jump that leaves most jumps open, toward the middle |
| Tangram | There is no Scribe. Hint takes one step at a time (pick up a piece, turn it, lay it) towards a filling of the figure: its own solution if every piece already down matches it, otherwise one found by a search from the pieces down (largest pieces first, every turn, at most 4,000 tries); if no filling keeps them, Hint picks up a piece that is in the way |
| The Icosian Game | The Scribe lays the first five pegs, as the first player of Hamilton's game for two: every row of five can be finished, so it chooses at random among them, and at Sharp among those that leave the fewest ways to finish (two). Hint searches for a voyage from the pegs down and gives its next hole, or says to take a peg back when none finishes |
| The Fifteen Puzzle | There is no Scribe. The Hint follows a solution found by weighted A* (the Manhattan distance weighted 2.4, within 150,000 positions, then weighted 5 if that runs out): about 70 slides from a full scramble, where the shortest is usually 50 to 60. If you leave its path it searches again from where you are; if the search runs out, the Hint slides the block that brings the tray nearest to order |
| The Tower of Hanoi | There is no Scribe. The Hint is the next move of the shortest way home from wherever the discs stand: to bring disc n to the right-hand peg, first clear every smaller disc onto the third peg, recursively |
| Nim | Bouton's rule: the nim-sum (the heaps added in binary without carrying) left at zero. In the misère game the same, until at most one heap has more than one counter; then it leaves an odd number of single counters. Sharp always plays the rule; Fair three moves in four; Gentle one in three, otherwise a random take |
| Kayles | Each run of standing pins has a Grundy value (0, 1, 2, 3, 1, 4, 3, 2, 1, 4, 2, 6, 4 for runs of 0 to 12), and the position's value is the runs' values added as in Nim. Sharp knocks down whatever leaves zero; Fair three moves in four, Gentle one in three |
| Sprouts | The Scribe sees only the topology: the regions of the sheet, the spots round each and the lives they have left. A position is lost if no move leaves the other player lost; when the drawing falls into parts that share no live spot, their Grundy values are added as in Nim. From five spots the search takes about a second. Sharp always takes a winning line; Fair seven times in ten and Gentle three, otherwise any line |
| Noughts and Crosses | The full grid is searched to the end, and a win counts for more the sooner it comes, so Sharp never loses. Three men's morris is solved once, backwards from every finished position; there the first player can force a win from the centre. Fair moves at random 15% of the time, Gentle 45% |
| Shut the Box | The expected score of every set of open tiles is worked out exactly (11.009 for nine tiles, 35.075 for twelve). Sharp shuts the set that leaves the least, and throws one die or two by the same sums. Fair shuts the set with the highest tile; Gentle any set |
| Craps, Crown and Anchor, Sic Bo | At Crown and Anchor every bet loses alike; at the other two Sharp keeps to the bets the bank gains least on (Pass and Don't Pass; Big and Small). It risks little while ahead, and in the last few rounds, when behind, bets just enough to pass you. Gentle bets anywhere |
| Pig | The chance of winning is worked out for all 10,000 pairs of scores and every turn total, starting from the end of the race. Sharp throws or holds by it; Fair holds at 20, Gentle between 8 and 12 |
| Baccarat | It never looks at your hand. With the bank, Sharp adds up every pair of cards you could still hold after what you did, leaving out the cards already played, and draws if that gains more. Against the bank, on 5, Sharp draws nine times in eleven (Kemeny and Snell, 1957) |
| Roulette | Every bet loses to the bank at the same rate, so only the size of the stake matters. Sharp risks one counter while ahead and, in the last four spins, bets just enough to pass you |
| Lotto | Nothing to decide, at any level |
| Sim | The whole game is solved by memoised search when the table opens (112,096 positions, a few dozen milliseconds), and it agrees with the 1974 result: the second player wins. Sharp, and Fair with eight lines or fewer left, play a winning line whenever there is one. Otherwise the Scribe never closes its own triangle if it can help it, and keeps down the pairs of its own lines that a third would close; Gentle plays half its moves at random among the safe ones |
| Dara | Pieces most of all; then threats, the empty hollows where one step would make exactly three (while placing, pairs that could become threes). Moves that make three, with each piece they could take, are tried first |
| Adugo | Scored for the jaguar: dogs taken; dogs it can jump now; forks, the points one step away from which it could jump two dogs at once; loose dogs, those with an empty point behind them on a line the jaguar can reach, counting more the nearer it is to them; and the field, the empty points it can reach by steps alone (a jaguar with room to roam cannot be hemmed in). Against that, few ways out and being driven into the den. Its jumps are played out at the end of the search. The dogs use the same score turned round, so they learn to close the field and keep a dog behind each dog
| Toguz Korgool | Stones in each kazan; a tuzdyk, worth more early, when more stones will pass through it; and a little for stones on one's own side. It never miscounts a hole, so below Sharp it is held back: Gentle plays half its moves at random and otherwise looks one move ahead, Fair one in five and two ahead. A player who always takes the most on offer beat Gentle in 52 games of 60 and Fair in 14 |
| Sixteen Soldiers | Soldiers most of all; then soldiers that could be taken next move, and going forward. Chains of jumps are tried first and played out at the end of the search. Gentle steps at random one move in five |
| Sungka | Shells in each store, and a little for shells on one's own side. A turn is searched whole, every move again from the store included, and the relays make every move a long one to look ahead through. In the opening it chooses without looking at your hole: it tries each of its holes against every one you might choose, weighs the shells banked and, most of all, who moves next, and picks at random among the best (Gentle picks any) |
| Surakarta | Pieces count most; then the captures each side has ready (the side to move can make its own at once, so the other side's count more against it). Captures are tried first and played out at the end of the search |
| Jungle | Material (the rat valued above the wolf for its threat to the elephant), every animal's distance from the enemy den, and pressure next to it; repeated positions count as draws in the search |
| Courier chess | Material (the courier and rook strongest), centralised pieces and advanced pawns, with captures tried first |
| Rithmomachia | Pieces taken by each side and pieces brought forward into contact; moves that capture are tried first |
| Seega | Placing: solid blocks that cannot be trapped. Moving: material, threats, room to move and pieces that cannot be trapped, searched with whole capture chains as one turn |
| Bagh-chal | Goats taken, goats open to a jump, and how much room the tigers have; the same score read from either side |
| Four Seasons chess | Its own strength against the others', pieces left hanging (with what defends them) and the squares round its king. Sharp also lets the next player answer each of its best eight moves |
| Chaturaji | Every way to use both dice, in either order or not at all, scored by points taken, rivals knocked out, and the odds that each piece is taken before its next turn. Sharp also checks its best dozen plans for two-move attacks on its king. Each of the three Scribes plays for itself |
