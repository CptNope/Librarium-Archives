# Rule engines and presenters

Every playable table is two objects with the same id: a **rule engine** in `js/rules.js`, which knows the rules and nothing about the screen, and a **presenter** in `js/archives.js`, which owns the 3D pieces and the animation. The turn loop in `js/archives.js` drives both.

```mermaid
classDiagram
    direction LR
    class RuleEngine {
        +string id
        +string name
        +bool dice
        +int first
        +string[] rules
        +string source
        +init()
        +legal(pl) Move[]
        +apply(m) Result
        +result(pl) Outcome
        +aiPlan(pl, depthOrMoves) Move[]
    }
    class SearchHooks {
        +snapshot()
        +restore(s)
        +turns(pl) Move[][]
        +terminal(pl, depth) number
        +evaluate(pl) number
    }
    class DiceHooks {
        +roll() Roll
        +legal(pl, value, roll)
        +steps(m) number[]
        +extra(m, value) bool
        +done(pl) bool
        +home(pl) number
    }
    class OptionalHooks {
        +followPrompt
        +skipTurn(pl) string
        +preThrow(pl) Move[]
        +final() Outcome
        +passTurn() seat, ended(), scribeName
        +PLAYERS: players, playerCounts, nextSeat(s), who(s)
        +seats, seatCounts, people, names
        +variants / setVariant(id)
        +canPass / stopLabel
        +autoMove / pipDice / oneDie
        +winText(pl)
    }
    class Presenter {
        +setup(exhibit)
        +leave(exhibit)
        +meshesFor(m) Mesh[]
        +ringFor(m) Vector3
        +fromFor(m) Vector3
        +play(m) Promise~Result~
        +score() Array
        +intro() string
        +prompt() string
    }
    RuleEngine <|-- SearchHooks : strategy games
    RuleEngine <|-- DiceHooks : dice games
    RuleEngine <|-- OptionalHooks
    Presenter ..> RuleEngine : calls apply() inside play()
```

## The rule engine

### Required of every engine

| Member | Purpose |
| --- | --- |
| `id`, `name` | Matches the `GAMES`/`PRES` key and the stop's `game`; the name is shown in the HUD |
| `first` | `0` if the visitor moves first, `1` if the Scribe does |
| `rules`, `source` | The *How to play* panel: a list of short rules, and one sentence on where they come from |
| `init()` | Set up a fresh game (and a fresh deal, for card and tile games) |
| `legal(pl)` | Every move player `pl` may make now. An empty list means no move |
| `apply(m)` | Make the move and return `{ note, caps, followUp?, ... }` |
| `result(pl)` | `null` while play goes on; otherwise `{ winner: 0 \| 1 \| -1, text }`, where `-1` is a draw |
| `aiPlan(...)` | The Scribe's move or moves (see [the Scribe](scribe.md)) |

### What `apply(m)` may return

| Field | Effect in the turn loop |
| --- | --- |
| `note` | Shown in the message bar, worded for the visitor |
| `caps` | Captured squares or pieces, for the presenter and the capture sound |
| `followUp` | More choices for the **same** player (a Morris removal, the second die in Tables, the next card after winning a trick, a Kalah extra move). The loop offers them with `followPrompt` |
| `thenThrow` | After a choice made before throwing (lot tickets, a jail fine), the visitor now throws |
| `trace`, `events`, `path`, ... | Anything the presenter needs to animate the move faithfully (sowing traces, card events, hop paths) |

### Strategy games: hooks for the shared search

| Hook | Purpose |
| --- | --- |
| `snapshot()` / `restore(s)` | Save and restore the whole position cheaply; planning must leave no trace |
| `turns(pl)` | Whole turns as arrays of moves, best-looking first (so alpha-beta prunes more). A turn can be a chain: a capture sequence, a Kalah extra move |
| `terminal(pl, depth)` | `null`, or a score for a finished position (`±1000 ± depth` prefers quicker wins and slower losses) |
| `evaluate(pl)` | A heuristic score from `pl`'s side |
| `noisy(pl)` (optional) | Captures only, best first: played out where the search stops, so an exchange is not cut off halfway. `noisyDepth` caps how far (default 4) |

With these, `aiPlan(pl, depth)` is usually one line: `return bestPlan(this, pl, depth, maxDepth)`.

### Dice games

| Hook | Purpose |
| --- | --- |
| `dice: true`, `roll()` | Returns `{ value, faces }`; `pipDice` draws dice, `oneDie` draws one, otherwise sticks or shells |
| `sticks` | Optional: how many sticks the bar shows before the first throw (Liubo's six); four when not given |
| `legal(pl, value, roll)` | Moves for this throw |
| `steps(m)` | The squares to animate through |
| `extra(m, value)` | `true` for another throw (a six in Ludo, a yut in Yut Nori) |
| `done(pl)` / `home(pl)` | Has `pl` finished, and how many pieces are home. Dice games end on `done`, not `result` |
| `final()` | Optional: decide the winner on points when the game ends (the Landlord's Game) |
| `preThrow(pl)` | Optional: choices before throwing (lot tickets, paying a jail fine) |
| `toggles`, `setToggle(id, on)` | Optional: on-off rules shown beside the variants and remembered per table (Hex's swap rule). Changing one restarts the game |
| `passTurn()`, `ended()`, `scribeName` | Optional, for several Scribes (Chaturaji): `passTurn` moves play to the next seat and returns it (offline at two, `0` for the visitor or `1` for a Scribe); `ended` is checked at the start of every turn; `scribeName` names the Scribe at play in the message bar |
| `seatCounts`, `seatsDefault` | Optional, beside `seats`, for a card table whose number of seats is chosen (Hearts and Poker 3 to 6, Pope Joan 3 to 8). The hall (from its Players row) and the referee (from the room's `settings.seats`) set `seats` before `init`, `seatsDefault` when nothing says otherwise; `init` keeps it as `n`. Seats are named by their place round the table (`roundNames(n)` in `00-core.js`: South, West, Northwest…) |
| `seats`, `people`, `who(s)` | Optional, for a table for three or more: `seats` is its number of seats, and the online referee, or the hall with friends at this screen, sets `people` (one flag per seat) before `init`. The engine then numbers seats as they are: `passTurn` returns the real seat, a move's `pl` is its seat, and notes name each seat with `who(s)`. Offline, `people` is unset and nothing changes. See [Online play](online.md#how-it-works) |
| `maxPlayers`, `playerCounts`, `players`, `n`, `names`, `colours` | Optional, for a table where the number of players is chosen (Chinese checkers, Halma, Dots and Boxes, Dominoes, Scopa, Cassino, Cribbage, Pinochle, Primero, Faro, Pachisi, Yut Nori, and the race and dice games: the Goose, Snakes and Ladders, the Mansion of Happiness, the Game of Life, the Landlord's Game, Ludo, Hazard, Patolli). Spread `...PLAYERS` (from `00-core.js`) into the engine and give `maxPlayers` (and `playerCounts` when not every number between fits; `playersDefault` when the table's own default is not two, as Faro's one punter). The hall sets `players` before `init`, 2 when nothing says otherwise (online, the server, the tests); `init` keeps it as `n` (`this.n = this.playerCount()`) and sets `colours`, a name for each seat. A move's `pl` is then its seat, `0` to `n - 1`, at two as at four. With more than two the hall sets `names` (You, a colour, or a colour's Scribe) and notes speak of each seat with `who(pl)`, `whom(pl)`, `whose(pl)` and `v(pl, 'climb')`, which at two give "You" and "The Scribe" as before. The next seat is `nextSeat(pl)`, which skips any seat `isOut(pl)` says has left the game; a result's `winner` is the winning seat, or `-1` |
| `auto` on a move | Optional: online, a move the rules make for a person (Mahjong's draw from the wall, Bézique's "No meld" when there is none) is played for them at once when it is their only move |
| `aiPlan(pl, moves)` | The Scribe's pick from this throw's moves |

### How the loop routes a move

```mermaid
flowchart TD
    start(["A move m, by the seat whose turn it is"]) --> play["P.play(m) → G.apply(m)"]
    play --> fu{followUp?}
    fu -- yes --> offer["offer(followUp, note + followPrompt): the same seat"] --> start
    fu -- no --> pre{m.pre and thenThrow?}
    pre -- yes --> throw[["Throw: the same seat"]]
    pre -- no --> dice{dice game?}
    dice -- yes --> done{"done(seat)?"}
    done -- yes --> fin(["finish: final(), or the seat wins"])
    done -- no --> extra{"extra(m, value)?"}
    extra -- yes --> throw
    extra -- no --> next
    dice -- no --> next["The next seat: passTurn(), nextSeat(seat), or the other of two"]
    next --> res{"result(next) (not at a dice table), or ended()?"}
    res -- yes --> fin
    res -- no --> skip{"skipTurn(next)?"}
    skip -- yes --> next
    skip -- no --> who{"Who sits there?"}
    who -- "you, or a friend at this screen" --> person[["Throw, or offer(legal(next)); at a card table, a hand-off screen first"]]
    who -- "the Scribe" --> scribe[["aiTurn(next): aiPlan in the Scribe's worker"]]
    who -- "online, anyone else" --> remote[["Wait for the server's events"]]
```

The loop is `choose` and `beginTurn` in `src/hall/23-learning-the-game.js`. Online, the same routing runs on the server (`server/referee.mjs`), and the page plays out the moves it is sent.

### Turn order that is not simple alternation

Most games alternate. The three Scribes of Chaturaji and Four Seasons chess each take a turn through `passTurn`. Online, with `people` set, the tables for three or four hand each person's turn to that person, and `passTurn` returns the seat to play. Three more use a small state machine of their own, and always hand the visitor's choices back through `legal(0)` and `followUp`:

```mermaid
stateDiagram-v2
    direction LR
    state "Mahjong" as mj {
        [*] --> discard
        discard --> claim: a tile is thrown
        claim --> discard: pass, or claim made
        discard --> [*]: someone goes out
    }
    state "Cribbage" as cr {
        state "lay two for the crib" as laycrib
        state "the play" as playcards
        state "the show" as show
        [*] --> laycrib: deal
        laycrib --> playcards: starter turned
        playcards --> playcards: go, 31, reset
        playcards --> show: last card
        show --> laycrib: Next deal
        show --> [*]: someone pegs out
    }
    state "Landlord's Game" as ll {
        state "lot tickets" as tickets
        state "throw and move" as roll
        state "buy or rent, luxury or not" as decide
        [*] --> tickets
        tickets --> roll
        roll --> decide: lot or luxury
        decide --> roll
        roll --> jail: No Trespassing
        jail --> roll: fine or double
    }
```

## The presenter

| Member | Purpose |
| --- | --- |
| `setup(ex)` | Put every piece where the engine's state says: on the board, in hand, or taken and beside the board. It runs on a fresh game, after Undo and on a resumed game, so it must not assume the opening position. Hide any display-only pieces on the exhibit |
| `leave(ex)` | Put the exhibit back as it stands in the hall |
| `meshesFor(m)` | The mesh to glow and click for a move; return `[]` (with a `label` on the move) for a button |
| `ringFor(m)` / `fromFor(m)` | Where to draw the target ring and the last-move ember; `null` for none |
| `play(m)` | Animate the move and call `G.apply(m)` at the right moment; return its result |
| `score()` | `[[name, value], [name, value], suffix]` for the score strip |
| `intro()`, `prompt()` | The first message and the standing instruction |
| `choosePrompt(moves)` | Optional wording after a throw |
| `onFinish()` | Optional flourish when the game ends (Gomoku lifts the winning line) |
| `camW`, `camD`, `camElev`, `ringScale`, `ringOpacity`, `ringTone` | Camera framing at the table (width, depth, and how steeply it looks down; long boards such as Rithmomachia look from higher up) and ring styling |

Presenters always check `play.token` after an `await`: if the visitor left the table mid-animation, the presenter stops. Undo finishes every running animation before `setup` runs, so nothing in flight moves a piece afterwards.

The list of moves names squares from the presenter's own `pos(i)` (or `pt(i)`): every square the board draws is sorted by where it sits, so a1 is always the visitor's near left, whatever the engine's numbering. A board only needs adding to `GRID_NAMES` in `archives.js`. Replay steps through engine states recorded after every move, so it works wherever Undo does.

Saved games store the engine's plain data fields as JSON. Typed-array boards, Sets and Maps are tagged on the way out and rebuilt on the way back (`packState` and `unpackState` in `rules.js`). An engine can add `saveable()` to say when its state is safe to keep (Mahjong: only when it is your turn to discard).

## Feature matrix

| Game | id | Kind | Scribe | Special hooks |
| --- | --- | --- | --- | --- |
| Senet | `senet` | Race, sticks | Heuristic | `extra` on throws of 1, 4 and 5 |
| Hazard | `hazard` | Dice, stakes | Calls a main of 7; stakes by level | `preThrow` and `aiPre` for stake and main, `extra` while the chance is open, `passTurn` for the caster |
| Bell and Hammer | `bellhammer` | Dice: eight one-faced dice, an auction of five cards, a pot | Bids up to each card's worth by sampled throws | `PLAYERS`, auction moves with bid steps, the throw's faces drawn when the throw is offered (so every page plays the same throw) |
| Royal Game of Ur | `ur` | Race, dice | Heuristic | `extra` on rosettes |
| Hounds and Jackals | `hounds` | Race, sticks (modern reconstruction) | Heuristic | `extra` on holes 15 and 25, `steps` with slides |
| Mehen | `mehen` | Race, sticks (a reconstruction of our own), marbles and a lion each | Heuristic with the lions' threat; Sharp looks two throws ahead | `variants` (four or six marbles), `steps` for a lion turning at an end |
| Liubo | `liubo` | Race and fight round a ring of sixteen stations, six sticks (a reconstruction of our own), owls and fish | Fish, owls and the enemy owls' reach; Sharp looks two throws ahead | `sticks: 6`, `variants` (six fish or three), `steps` round the ring |
| Weiqi (Go) | `go` | Placement | MCTS with RAVE | `canPass` |
| Ludus latrunculorum | `latrunculi` | Placement, then custodian captures (modern reconstruction) | Search | no stepping straight back |
| Patolli | `patolli` | Race, beans, stakes (modern reconstruction) | Heuristic with danger | a labelled offering move, `extra` on the tips |
| Nine Men's Morris | `morris` | Placement, then moves | Search | `followUp` removals; shares its engine with Morabaraba |
| Oware | `oware` | Sowing | Search | |
| Alquerque | `alquerque` | Captures | Search | |
| Brandubh | `brandubh` | Tafl | Search | |
| Hnefatafl | `hnefatafl` | Tafl, 11 × 11 (Copenhagen rules, simplified) | Search | Scribe moves first; encirclement ends the game |
| Tables | `tables` | Race, dice | Full-turn scoring | `followUp` for the second die |
| Duodecim scripta | `xii` | Race, three dice (modern reconstruction) | Full-turn scoring | `followUp` per die, `rollName` |
| Chaturaji | `chaturaji` | Chess family, dice, four seats | Every use of the throw, with danger odds | `followUp` for the second die, `stopLabel`, `passTurn`, `scribeName` |
| Four Seasons chess | `fourseasons` | Chess family, four seats | Every move, then the next player's reply | `passTurn`, `scribeName`, armies change hands |
| Chaturanga | `chaturanga` | Chess family (modern reconstruction) | Search | shatranj's engine under Sanskrit names |
| Shatranj | `shatranj` | Chess family | Search | |
| Medieval chess | `lewischess` | Chess family (modern reconstruction) | Search | shatranj's engine; only checkmate wins |
| Courier chess | `courier` | Chess family, 12 × 8 | Search | opening leaps made before play |
| Piquet | `piquet` | Cards: exchange, declarations, tricks | Sampled exchange (Sharp), card-play heuristic | `followUp` to mark discards, `passTurn`, `variants`, a labelled Next deal move |
| Bézique | `bezique` | Cards: tricks, melds, a strict close | Card-keeping heuristic; Sharp chases bigger melds | `passTurn`, `variants`, a `meld` stage of labelled choices, `face(id)` for two packs |
| Euchre | `euchre` | Cards: four seats, partnerships, bowers | Bidding by hand worth; trick play by masters and partner | `passTurn`, `variants`, `scribeName` per seat, labelled bidding choices |
| Karnöffel | `karnoffel` | Cards: four seats, partnerships, a chosen suit with powers, no need to follow | Heuristic with open partner hands; Sharp samples the unseen cards | `passTurn`, `variants`, `scribeName` per seat |
| Ombre | `ombre` | Cards: three seats, bidding, exchange, matadors | Bidding by hand worth; Sharp samples the hidden hands in play | `passTurn`, `variants`, labelled bids and a marked exchange |
| Ganjifa | `ganjifa` | Cards: three seats, 96 cards in eight suits, no trumps, an opening trick of six | Leads the hukm of its longest suit; beats when it must with its surest card; Sharp as Fair | `passTurn`, `variants` (day or night), a labelled blind lead with `moveFacts` |
| Conquian | `conquian` | Cards: melding (rummy) | Meld-and-keep heuristic | `variants`, every meld offered as a labelled choice |
| Cassino | `cassino` | Cards: fishing with builds | Take, build and trail weighed; Sharp counts the cards taken | `variants`, a pick stage when a card has several plays |
| Skat | `skat` | Cards: three seats, an auction, the skat, suit, grand and null | Strength by game; Sharp samples the hidden hands in play | `passTurn`, `variants`, a `first` getter (a Scribe may open), labelled bids and a marked discard |
| Pinochle | `pinochle` | Cards: tricks and melds (Bézique's engine) | Card-keeping heuristic | `passTurn`, `variants`, a `meld` stage, `face(id)` for doubled cards |
| Hearts | `hearts` | Cards: four seats, trick avoidance, passing | Ducking and dumping; Sharp samples the unseen cards | `passTurn`, `variants`, a `first` getter, a marked pass |
| Primero | `primero` | Cards: vying (betting) and an exchange, two players | Win chances by sampling the unseen cards; Sharp reads vies and tries each exchange | `variants`, a `first` getter, labelled vies and a marked exchange |
| Ma Diao | `madiao` | Cards: four seats, a banker against three, no need to follow | Cheap wins against the banker, partners left alone; Sharp samples the unseen cards | `passTurn`, `scribeName`, a `first` getter, face-down plays |
| Poker | `poker` | Cards: three to six seats, antes, two rounds of fixed betting and a draw, side pots | Its chance of winning the pot from sampled deals (at Fair and Sharp, hands that drew as each player did), against the pot's odds; Sharp bluffs now and then | `passTurn`, `seatCounts`, `variants`, labelled bets and a marked draw |
| Vingt-et-un | `vingtun` | Cards: three to six seats, a banker against the punters, stakes, naturals | Fixed counts at Fair; Sharp deals out the unseen cards | `passTurn`, `seatCounts`, `variants`, `toggles` (the bank passing on a natural), `cardName` |
| Liar's Dice | `dudo` | Dice under cups, three to six seats, bids, Dudo and calza | Binomial odds from its own dice; Sharp credits the other players' bids | `passTurn`, `seatCounts`, `toggles` (ones wild, calza); each die a number like a card (`(seat * 5 + die) * 6 + face - 1`) so the referee can hide it; `cardName`, `handWord` |
| Pope Joan | `popejoan` | Cards: four seats and a dead hand, runs, a staking board | Longest run and honours first; Sharp samples the unseen hands | `passTurn`, `variants`, a `first` getter; runs played out in one move |
| Nain Jaune | `nainjaune` | Cards: three to eight seats, runs up the ranks in any suit, a board of five compartments | The longest run its hand can play, honours first; Sharp samples the unseen hands | `passTurn`, `seatCounts`, `variants`; runs played out in one move with the follow cards; `moveFacts` names who holds the next rank |
| Faro | `faro` | Cards: betting against a bank that only deals | None (the bank does not choose) | `solo`, labelled bets on the layout's ranks, coppers and calls |
| Crokinole | `crokinole` | Flicked discs, one a turn | Many shots tried by the shared physics (`dscRun`), the best again with a shake | `free` moves: `aimed(pl, {p, d, v})` makes one; `run` plays it out without changing anything |
| Carrom | `carrom` | Flicked striker, playing on while you pocket | Ghost-ball shots worked back from each pocket, then as Crokinole | `men`, `queen` (null, `wait`, 0 or 1), `due`, `pot` |
| The Game of Hope | `hope` | Race, two dice, thirty-six cards | Two choices, by the average number of turns still to come (`waits`) | `held`, `purse`, `pot`; `SPECIAL`, `CARDS` |
| Hare and Hounds | `hares` | Hunt on eleven points | Solved: every position is worked out and kept | `variants` choose your side; `harePl`, `still` |
| Asalto | `asalto` | Hunt, on the board of Fox and Geese with a fortress | Search (either side) | `variants` (must take, or the huff); `held()`, `STEPS` |
| Écarté | `ecarte` | Cards: two players, proposals and exchange, a duty to head the trick | Hand worth; Sharp solves sampled deals exactly | a `first` getter, labelled proposals and a marked exchange |
| Touring | `touring` | Cards: a race to an exact distance, with delays, remedies and a speed limit for every car; two to six seats (seatCounts), partners across sharing a car at four and six, a delay aimed at the car chosen (the move's `on`) | Moving again first, delays when they hurt, the longest mileage that keeps an exact finish (Sharp as Fair) | a `first` getter, a labelled throw-away mode like Gin's knock |
| Gin Rummy | `gin` | Cards: rummy with knocking | Least deadwood, then a safe discard (Sharp as Fair) | `variants`, a `first` getter, a labelled knock that then takes a card |
| Spades | `spades` | Cards: four seats, partnerships, bids with nil | Bids by sure tricks; ducks for bags; Sharp samples the unseen cards | `passTurn`, `variants`, `scribeName` per seat, labelled bids |
| Contract Bridge | `bridge` | Cards: four seats, an auction, a dummy, Chicago or rubber scoring | A natural bidding system aimed at the partnership's contract; Whist's book in play; Sharp samples the hidden hands | `passTurn`, `variants`, a two-step bid (a level, then a strain, by `followUp`), you play dummy for your side |
| Patience | `patience` | Cards: solo (Klondike) | Hint heuristic only (no opponent) | `solo`, `variants`, a presenter with `oneClick` |
| Peg Solitaire | `pegs` | Solo: jumps on the English board of 33 holes or the French of 37 | Hint only: a book of solutions, then a search to one peg (no opponent) | `solo`, `variants`, a giveup move; `solve(b, centre, budget)` |
| Tangram | `tangram` | Solo: lay seven pieces, at eighths of a turn, inside a figure without overlap (convex clipping) | Hint only: the figure's own solution, or a short search from the pieces down | `solo`, `variants` (eight figures), hold, turn, turn over, place and lift moves; `FIGS`, `poly()`, `places()`, `solution()` |
| The Icosian Game | `icosian` | Solo: lay pegs 1 to 20 along the dodecahedron's edges and close the cycle | The first five pegs (fewest ways to finish at Sharp); Hint by search | `solo`, `variants`, a lift move; `EDGES`, `N`, `XY`, `count()` |
| The Fifteen Puzzle | `fifteen` | Solo: slide fifteen blocks into order; deals only solvable scrambles (inversions and the gap's row) | Hint only: weighted A* on the Manhattan distance, the path kept while you follow it | `solo`, `variants`, a giveup move; `solvable(t)`, `solve(t)` |
| The Tower of Hanoi | `hanoi` | Solo: three pegs, three to eight discs | Hint only: the next move of the shortest solution from wherever the discs stand | `solo`, `variants`, a giveup move; `least`, `next()` |
| Nim | `nim` | Take-away: any number from one heap; normal or misère | Bouton's nim-sum at Sharp, some of the time below | `variants`, `toggles` (misère), `best(pl)` |
| Agon | `agon` | Placement on 91 hexagons: moves only inwards or round; captured pieces go back to the edge | Search; `distance(pl)` counts the steps still to go | `variants`; `out[pl]` lists captured pieces, put back by moves of kind `back` |
| Four in a Row | `fourrow` | Dropping, seven by six | A search of its own with a table of positions met (`think`) | `h[col]` balls in a chute; `line` |
| Bulls and Cows | `bulls` | Deduction: two secret numbers | The numbers that agree with every answer; Sharp splits them finest | `passTurn`, `variants`; `answer(a, b)`; answers come as `moveFacts` |
| Sugoroku | `sugoroku` | Race, one die | None needed | `autoMove`, `skipTurn`, `extra`; `SPECIAL` |
| Kayles | `kayles` | Take-away: one pin or two adjoining from a row | Grundy values of the runs (Guy and Smith) at Sharp | `variants`, `grundy(n)`, `value()`, `best(pl)` |
| Sprouts | `sprouts` | A planar map of spots and polylines; every topologically different move, each routed on a grid (`sptRoutes`), then the drawing relaxed without crossings (`sptRelax`) | Win or loss by search on the topology alone, Grundy values where the game falls into parts | `variants` (2 to 5 spots), `study()`, `route(id)`, `drawn(id)`, `loses(n)`, `grundyOf(n)` |
| Noughts and Crosses | `noughts` | Three in a row on nine squares; or three men's morris, three marks each and then sliding | Full search; three men's morris solved backwards from every finished position | `variants`, `solved(b, pl)` |
| Shut the Box | `shutbox` | A mask of open tiles and what is left of the throw; tiles shut one at a time | The exact expected score of every set of open tiles | `passTurn`, `variants`, `value(mask)`, `sets(mask, n)`; throws carry their faces (`moveFacts`) |
| Craps, Crown and Anchor, Sic Bo | `craps`, `crown`, `sicbo` | One engine (`stkTable`): two purses against the bank, bets on a cloth, then throws until every bet is settled | Keeps to the bets that lose least at Sharp; how much to risk, by the gap and the throws left | `passTurn`; `SPOTS`, `profit(spot, faces, point)`, `safe`; throws carry their faces (`moveFacts`) |
| Pig | `pig` | One die, throw or hold | The chance of winning from every position, worked out exactly | `passTurn`, `variants`, `solve(target)`, `shouldHold(pl)` |
| Baccarat | `baccarat` | Cards: chemin de fer for two | With the bank, every hand the other player can hold, weighed; on 5, a mixture | `passTurn`, a view for online play; `bankGain(pl)`, `total(pl)` |
| Roulette | `roulette` | Two purses against the bank, twelve spins | How much to risk, by the gap and the spins left | `passTurn`, `variants`, `wins(spot, n)`, `pays(spot)`; the pocket comes with the move (`moveFacts`) |
| Lotto | `lotto` | Tickets of three rows by nine, 1 to 90 | Nothing to decide | `passTurn`, `variants`; the numbers drawn come with the move (`moveFacts`) |
| Sim | `sim` | Six dots, fifteen lines, two colours; a triangle of your own loses | The whole game solved when the table opens (112,096 positions, memoised); a heuristic below Sharp | `EDGES`, `TRI`, `wins(me, them)`, `closes(pl, e)` |
| Scopa | `scopa` | Cards: fishing (captures by value or sum) | Sweep-risk estimate; Sharp counts the cards taken | `passTurn`, `variants`, rings for the set a card takes |
| Xiangqi | `xiangqi` | Chess family | Search | |
| Rithmomachia | `rithmo` | Number captures (modern reconstruction) | Search | captures made for the mover after each move |
| Tarocchi | `tarocchi` | Trick-taking | Sampling over hidden cards | `followUp` to lead |
| Fox and Geese | `foxgeese` | Hunt | Search (as the geese) | |
| Chess | `chess` | Chess | Search | |
| Draughts | `draughts` | Captures | Search | a multi-jump is one move |
| International draughts | `idraughts` | Captures, 10 × 10 | Search | flying kings; only the longest captures are legal |
| Pachisi | `pachisi` | Race, cowries | Heuristic | `variants` |
| Game of the Goose | `goose` | Race, dice | Heuristic | `skipTurn` |
| Cribbage | `cribbage` | Cards | Heuristic over every starter | own turn order, `variants` |
| Dominoes | `dominoes` | Tiles | Heuristic, hidden hand | `followUp` to draw |
| Tablut | `tablut` | Tafl | Search | Scribe moves first |
| Whist | `whist` | Trick-taking, four seats in partnerships | Card-play heuristic | `passTurn`, `scribeName`, a labelled Next deal move |
| Snakes and Ladders | `snakes` | Race, one die | None needed | `oneDie` |
| Ludo | `ludo` | Race, one die | Heuristic with danger | `extra` on a six |
| Mahjong | `mahjong` | Tiles, four seats | Shanten and ukeire | own turn order, claims |
| The Mansion of Happiness | `mansion` | Race, teetotum | None needed | `autoMove`, `skipTurn` for sentences, `extra` |
| The Checkered Game of Life | `lifegame` | Race on a board, teetotum, points | Heuristic, Sharp looks one spin ahead | `skipTurn` for Prison |
| Reversi | `reversi` | Placement | Search, exact endgame | `skipTurn` for passes |
| Halma | `halma` | Race on a board | Search | `skipTurn` |
| Dots and Boxes | `dotsboxes` | Lines | Exact endgame solver | `followUp`, `variants` |
| Chinese checkers | `chinese` | Race on a board | Search | `skipTurn` |
| The Landlord's Game | `landlord` | Race, dice, money | Heuristic | `preThrow`, `final`, `variants` |
| L'Attaque | `lattaque` | Hidden ranks, a setting-out stage, fights | Weighs fights by the odds of what an unknown piece may be, and walks towards pieces worth attacking; Sharp minds threats more | a `setup` stage of swaps, `moveFacts` for a fresh arrangement, ids as cards for the online view |
| Salvo | `salvo` | Hidden fleets, a setting-out stage, salvos of one shot for each ship afloat | Finishes a ship it has hit; Fair counts where the ships afloat could lie, Sharp samples whole fleets that agree with its shots | a `setup` stage, `moveFacts` for a fresh arrangement, `passTurn` (a salvo is several moves) |
| Kalah | `kalah` | Sowing | Search over move chains | `followUp`, `variants` |
| Hex | `hex` | Connection | MCTS with RAVE | `toggles` (the swap rule, off by default), `variants` |
| Mū tōrere | `mutorere` | Blocking | Search | |
| Shogi | `shogi` | Chess family | Search | drops |
| Gomoku and Renju | `gomoku` | Placement | Threat search | `variants`; `forbidden(i)`, black's closed points at Renju |
| Jungle | `jungle` | Animal ranks, rivers and dens | Search | threefold repetition is a draw |
| Puluc | `puluc` | Race and fight, four maize kernels, stones running at each other from both ends, prisoners carried in towers | Prisoners, safety and the way home; Sharp looks one throw ahead | `steps` for a stack's road, `snapshot`/`restore` for the look ahead |
| Zohn Ahl | `zohnahl` | Race, four staves, two awls going opposite ways, counters | None needed | `PLAYERS`, `extra` on rethrows, `final` when one side has every counter |
| Makruk | `makruk` | Chess family | Search | endgame counts |
| Kōnane | `konane` | Captures | Search | |
| Surakarta | `surakarta` | Captures round the corner loops | Search | `noisy` captures, a capture's `route` round the loops |
| Yut Nori | `yut` | Race, sticks | Heuristic | `extra`, stacking |
| Janggi | `janggi` | Chess family | Search | passing, points |
| Fanorona | `fanorona` | Captures | Search | capture chains, `stopLabel` |
| Bao | `bao` | Sowing | Search | |
| Morabaraba | `morabaraba` | Placement, then moves | Search | shared morris engine |
| Bagh-chal | `baghchal` | Hunt, placement then moves | Search | `variants` choose your side; no repeated positions |
| Sixteen Soldiers | `sholo` | Capture by jumping on the square and two triangles | Search, captures played out | chain moves carry `path` and `caps`, `steps`, `noisy` |
| Sungka | `sungka` | Sowing with relays, move again from the store; a blind opening sown by both at once | Search over whole turns; the opening chosen without looking | a `trace` of every shell (whose hand, in the opening), `variants` (one round, or rounds with burnt holes, -1); the opening's holes hidden online (`opts`, `openPick`, `cardName`) |
| Belote | `belote` | Cards: tricks in two partnerships, trumps taken or named | Sharp by playouts that respect the suits players have run out of | `passTurn`, `variants`; `legalCards(seat)`, `worth(card)`; calls come as `moveFacts` |
| Canasta | `canasta` | Cards: rummy with a double pack and wild cards, for two | Rules of thumb; Sharp counts the unseen cards of each rank | `passTurn`, `variants`; a card is 0–107 and `c % 54` its face; `canastas(pl)`, `need(pl)` |
| Teen Patti | `teenpatti` | Cards: betting on three, blind or seen, two to six seats | The share of all hands it beats, weighed against the pot | `passTurn`, `seatCounts`, `variants`; `share(hand)`, `score3(hand)`; `seen` |
| Dou Dizhu | `doudizhu` | Cards: climbing, one against two, three seats | The fewest plays to empty the hand (`turns`); Sharp by playouts | `passTurn`, `variants`; `kind(cards)`, `beatsKind(a, b)`; cards are marked, then played |
| Old Maid | `oldmaid` | Cards: pairs, and a draw from the next hand, two to six seats | None: it is all chance | `passTurn`, `seatCounts`, `variants`; the card that comes away is chance (`moveFacts`) |
| Crazy Eights | `eights` | Cards: matching and shedding, two to six seats | Sharp plays the unseen cards out many ways, and leaves the plain move only for a clear gain | `passTurn`, `seatCounts`, `variants`; labelled draws and suits |
| Briscola | `briscola` | Cards: tricks without following suit, for two | Sharp by playouts, and the ending exactly (`solve`) | `passTurn`, `variants`; `pts(cards)`, `beats(b, a, trump)` |
| Truco | `truco` | Cards: three tricks and two kinds of bet, for two | Chances from sampled hands; Sharp weighs what a bet says and bluffs | `passTurn`, `variants`; `envido(cards)`, `power(card)`, `handWinner(tricks, mano)` |
| Durak | `durak` | Attack and defence with cards, two to six seats | Rules of thumb | `passTurn`, `seatCounts`, `actor`; each hand and the talon hidden online; `cardName` |
| Generala | `generala` | Five dice, three throws a turn, a card of boxes; two to four seats | Works out the best dice to keep over every throw (Sharp over two, Fair over one) | `passTurn`, `seatCounts`, `faces`, `held`, `rolls`, `card`, `variants` (ten boxes, or with a Double Generala) |
| Tien Gow | `tiengow` | Tricks of one to four Chinese dominoes, the settlement against four tricks | Sure plays from the unseen tiles; Sharp samples them | `passTurn`, `combo`, `PIPS`; each hand and every play thrown face down hidden online; `cardName`, `variants` (four or eight hands) |
| Kriegspiel | `kriegspiel` | Chess with an umpire; each side sees only its own pieces | Plays blind from its own pieces and the announcements, keeping where the enemy king may be | `side` (each side's pieces apart), `full()` (the umpire's board, chess's rules), `passTurn` (a refused try keeps the turn), `replay` (a move as the umpire announced it); online a view with `blank` and `moveFor` |
| Dara | `dara` | Placement, then moves; exactly three in a row takes | Search, with threats to make three | `followUp` removals, `toggles` (no threes while placing) |
| Adugo | `adugo` | Hunt: one jaguar, fourteen dogs, jump chains | Search, with the jaguar's room and the dogs' advance | `variants` choose your side; a chain move carries its `path` and `caps`, `steps` |
| Toguz Korgool | `toguz` | Sowing, nine holes a side, the tuzdyk | Search | a `trace` of every stone for the table, `tuz`, `canTuz` |
| Seega | `seega` | Placement, then custodian captures | Search over capture chains | `followUp` for the second placement, chains and opening a way; `skipTurn` |
| Nard | `nard` | Race, dice, blocking | Full-turn scoring | extends `tables`; `final` for a mars |
| Karuta | `karuta` | A race on a clock: the first touch takes the card | The time it would take the Scribe to know the poem and reach the card (`reach`) | `race: true`; a touch is `{card, t}`, with `t` in milliseconds from the start of the reading; `moment(p, n)` says when the nth syllable is read; `stage` is study, read, send or after; `foe` holds the Scribe's touches still to come; `mat`; `read` and `dead` say what has been read and how many dead poems are left; online, `both` is true while either player may act, `judge` settles two hands by their times, and one `race` move carries what they did; the poems are in `POEMS` |
| Hanafuda (koi-koi) | `koikoi` | Cards: matching by month | Greedy card choice; Sharp presses koi-koi only when safe | labelled stop / koi-koi and Next month moves, `variants` |
| Dablot Prejjesne | `dablot` | Capture by rank, jump chains | Search, with a hunt for the last pieces | `variants` (king, must, free); `b` holds ranks 1 to 3, below nought for the Scribe; a chain carries `path` and `caps` |
| Sáhkku | `sahkku` | Race and capture, three dice each spent singly | Every plan for the dice weighed; Sharp also looks at replies | `left` holds the dice still to use, `kingOf` whom the king serves; `followUp` until they are used |
| Tâb | `tab` | Race and capture, sticks | Heuristic with danger | `extra` on 1, 4 and 6; `steps` |

## Adding a game

```mermaid
flowchart LR
    a["1 · Research<br/>rules and history<br/>from checkable sources"] --> b["2 · Engine<br/>js/rules.js<br/>export in api{}"]
    b --> c["3 · Tests<br/>rules, simulations,<br/>AI timing"]
    c --> d["4 · Board builder<br/>js/archives.js<br/>return the surface height"]
    d --> e["5 · Presenter<br/>register in GAMES and PRES"]
    e --> f["6 · STOPS entry<br/>placard and game id"]
    f --> g["7 · Plugin<br/>exhibit id in<br/>librarium_archives_exhibits()"]
    g --> h["8 · Docs<br/>exhibits, Scribe,<br/>changelog"]
    h --> i["9 · Browser check<br/>play turns,<br/>screenshot the board"]
```

1. **Research first.** If a game's rules cannot be checked against a source, it stays on display. The placard says how sure we are.
2. **Engine.** Add it to `js/rules.js` and to the exported `api` object. Keep it free of rendering; it must run in Node.
3. **Tests.** At least: the setup, one test per unusual rule, simulated games that always end, and that every level answers within its time budget.
4. **Board builder.** A `buildX(group)` that adds the board to the exhibit group and returns the height of the playing surface. Put display-only pieces in `group.userData.display` so the presenter can hide them.
5. **Presenter.** Add it to `PRES`, and the engine to `GAMES`.
6. **Stop.** Add a `STOPS` entry in walking order, with `game: '<id>'`. Update the wing intro's list of tables.
7. **Plugin.** Add the id to `librarium_archives_exhibits()` so it can be a `start` exhibit.
8. **Docs.** Add the game to [exhibits](exhibits.md), [the Scribe](scribe.md) and the changelog.
9. **Browser check.** Play several turns headless and look at a screenshot (see [development](development.md#browser-tests)).
