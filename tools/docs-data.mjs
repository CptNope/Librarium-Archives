// Hand-kept data for tools/build-docs.mjs: the families the exhibits belong to, other names they go by in
// the docs, and the turn diagrams for games whose turns do not follow the two common patterns (a dice race,
// or picking a piece and where it goes). Everything else on the game pages is read from the source.

// Each exhibit (by its stop id) in one family. Display-only exhibits are included.
export const FAMILIES = [
  ['Race games', 'Dice or sticks decide how far; the first home wins, or the first round the circle often enough.', ['senet', 'mehen', 'ur', 'hounds', 'liubo', 'xii', 'patolli', 'tables', 'nard', 'pachisi', 'ludo', 'yut', 'tab', 'sahkku', 'zohnahl', 'puluc']],
  ['Roll and move on a printed track', 'One counter each on a printed course, with squares that help or hinder.', ['goose', 'hope', 'sugoroku', 'snakes', 'mansion', 'lifegame', 'landlord']],
  ['Dice games', 'The dice themselves, betting and bluffing on them, and filling a card with them.', ['basur', 'dice', 'bellhammer', 'dudo', 'generala', 'shutbox', 'pig']],
  ['The chess family', 'Armies with a king (or general) to trap, and their cousins: a den to reach, a flag to take.', ['chaturanga', 'shatranj', 'xiangqi', 'chaturaji', 'lewis', 'courier', 'fourseasons', 'newqueen', 'shogi', 'makruk', 'janggi', 'jungle', 'lattaque', 'rithmo']],
  ['Hunt and tafl games', 'Unequal sides: a king escaping a larger army, or hunters against a flock.', ['brandubh', 'hnefatafl', 'tablut', 'foxgeese', 'asalto', 'hares', 'baghchal', 'adugo']],
  ['Capture games', 'Equal armies that take by jumping or by trapping between two.', ['petteia', 'latrunculi', 'seega', 'sholo', 'alquerque', 'draughts', 'idraughts', 'fanorona', 'konane', 'surakarta', 'dablot']],
  ['Alignment, connection and blocking', 'Make a line, join two edges, or leave the other side with no move.', ['morris', 'noughts', 'morabaraba', 'dara', 'gomoku', 'fourrow', 'hex', 'agon', 'mutorere']],
  ['Territory and enclosure', 'Surround, close in or flip to own the most of the board.', ['go', 'dotsboxes', 'reversi']],
  ['Hidden positions', 'Each side keeps something secret and finds out the other\'s by firing at it, or by trying moves against an umpire.', ['salvo', 'bulls', 'kriegspiel']],
  ['Running and jumping races', 'Move a whole army across the board by steps and chains of hops.', ['halma', 'chinese']],
  ['Mancala', 'Sow seeds round a row of pits and capture by count.', ['oware', 'kalah', 'bao', 'toguz', 'sungka']],
  ['Games against the luck of the draw', 'A wheel, three dice or a bag of numbers decides; the players only stake or listen.', ['roulette', 'craps', 'crown', 'sicbo', 'lotto']],
  ['Cards', 'Tricks, bidding, melds, rummy, fishing, combinations and patience, and cards made for other uses.', ['cards', 'karnoffel', 'tarot', 'primero', 'courtcards', 'vingtun', 'ombre', 'cribbage', 'notforplay', 'faro', 'scopa', 'popejoan', 'whist', 'nainjaune', 'patience', 'cassino', 'durak', 'skat', 'ecarte', 'bezique', 'baccarat', 'oldmaid', 'eights', 'briscola', 'truco', 'belote', 'canasta', 'teenpatti', 'doudizhu', 'poker', 'euchre', 'conquian', 'pinochle', 'hearts', 'touring', 'gin', 'bridge', 'spades', 'koikoi', 'ganjifa', 'madiao']],
  ['Games of touch', 'Discs flicked with a finger, at a target or into a pocket, and cards to be touched first.', ['crokinole', 'carrom', 'karuta']],
  ['Tiles', 'Dominoes, Chinese dominoes and mahjong.', ['dominoes', 'tiengow', 'mahjong']],
  ['Puzzles for one', 'A board to clear alone, by jumping, or a tray or tower to put in order.', ['pegs', 'tangram', 'icosian', 'fifteen', 'hanoi']],
  ['Games of pure reason', 'No dice and nothing hidden: take away, knock down or draw, with a theory that says who wins.', ['nim', 'kayles', 'sprouts', 'sim']],
];

// Other names an exhibit goes by in docs/exhibits.md and docs/scribe.md, beyond its title and its engine's name.
export const ALIASES = {
  karuta: ['Karuta', 'Hyakunin Isshu', 'Uta-garuta', 'かるた', '百人一首'],
  hares: ['Hare and Hounds', 'The French Military Game', 'Le jeu militaire'], dablot: ['Dablot Prejjesne', 'Dablot', 'Daabloe', 'Dábllo'], sahkku: ['Sáhkku', 'Sahkku'],
  crokinole: ['Crokinole'], carrom: ['Carrom', 'Karom', 'Carroms'],
  hope: ['The Game of Hope', 'Das Spiel der Hoffnung', 'Das Spiel der Hofnung', 'Lenormand'],
  asalto: ['Asalto', 'Assault', 'German Tactics', 'Officers and Sepoys'], agon: ['Agon', 'Queen\'s Guard', 'Queen\'s Guards'], fourrow: ['Four in a Row', 'Captain\'s Mistress'], bulls: ['Bulls and Cows', 'MOO'], sugoroku: ['Sugoroku', 'E-sugoroku', '双六'],
  belote: ['Belote', 'Belotte'], canasta: ['Canasta'], teenpatti: ['Teen Patti', 'Flush', 'Flash'], doudizhu: ['Dou Dizhu', 'Fight the Landlord', '斗地主'],
  oldmaid: ['Old Maid', 'Black Peter', 'Schwarzer Peter', 'Vieux garçon'], eights: ['Crazy Eights', 'Mau-Mau', 'Switch'], briscola: ['Briscola'], truco: ['Truco'],
  craps: ['Craps'], crown: ['Crown and Anchor'], sicbo: ['Sic Bo', 'Dai siu', 'Tai sai'], pig: ['Pig'], baccarat: ['Baccarat', 'Chemin de fer', 'Punto banco'],
  noughts: ['Noughts and Crosses', 'Tic-tac-toe', 'Three men\'s morris'], lotto: ['Lotto', 'Bingo', 'Tombola'], shutbox: ['Shut the Box'], roulette: ['Roulette'],
  ur: ['Ur', 'Royal Game of Ur'], scopa: ['Scopa'], euchre: ['Euchre'], bezique: ['Bézique'], karnoffel: ['Karnöffel'], ombre: ['Ombre'], conquian: ['Conquian'], cassino: ['Cassino'], skat: ['Skat'], pinochle: ['Pinochle'], hearts: ['Hearts'], primero: ['Primero', 'Primiera'], faro: ['Faro', 'Pharaon'], popejoan: ['Pope Joan'], nainjaune: ['Nain Jaune', 'Yellow Dwarf'], bellhammer: ['Bell and Hammer', 'Glocke und Hammer', 'Schimmel'], lattaque: ['L\'Attaque', 'The Attack'], ganjifa: ['Ganjifa'], zohnahl: ['Zohn Ahl'], madiao: ['Ma Diao', 'Madiao'], ecarte: ['Écarté', 'Ecarte'], touring: ['Touring'], gin: ['Gin Rummy', 'Gin'], bridge: ['Contract Bridge', 'Bridge'], spades: ['Spades'],
  dice: ['Hazard', 'The first dice'], dudo: ['Liar\'s Dice', 'Dudo', 'Perudo'], dara: ['Dara', 'Doki', 'Derrah'], adugo: ['Adugo', 'Jaguar and Dogs', 'Jogo da onça'], toguz: ['Toguz Korgool', 'Togyz kumalak'], sholo: ['Sixteen Soldiers', 'Sholo Guti', 'Cows and leopards'], sungka: ['Sungka', 'Congkak', 'Dakon'], durak: ['Durak', 'Podkidnoy durak', 'The fool'], generala: ['Generala', 'Generala servida'], tiengow: ['Tien Gow', 'Tin Kau', 'Tian jiu', 'Heaven and Nine'], kriegspiel: ['Kriegspiel', 'Chess in the dark', 'Wild 16'], hounds: ['Hounds and Jackals'], go: ['Go', 'Weiqi'], latrunculi: ['Latrunculi', 'Ludus latrunculorum'],
  xii: ['Duodecim scripta', 'Ludus duodecim scriptorum'], morris: ['Morris', "Nine Men's Morris"], oware: ['Oware', 'Mancala'],
  lewis: ['Medieval chess', 'Lewis chessmen'], cards: ['Piquet', 'Playing cards'], tarot: ['Tarocchi', 'Tarot'], newqueen: ['Chess', 'The New Queen'],
  pachisi: ['Pachisi', 'Chaupar'], koikoi: ['Hanafuda', 'Koi-koi'], chinese: ['Chinese checkers'], idraughts: ['International draughts'],
  courier: ['Courier chess'], fourseasons: ['Four Seasons chess', 'Four seasons chess'], lifegame: ['Checkered Game of Life', 'The Checkered Game of Life'],
  mansion: ['Mansion of Happiness', 'The Mansion of Happiness'], landlord: ["The Landlord's Game", "Landlord's Game"], goose: ['Game of the Goose', 'The Game of the Goose'],
  basur: ['Başur Höyük pieces', 'Başur Höyük'], mutorere: ['Mū tōrere'], tab: ['Tâb'], puluc: ['Puluc', 'Bul'], salvo: ['Salvo', 'Battleship'], poker: ['Poker', 'Draw poker'], vingtun: ['Vingt-et-un', 'Twenty-one', 'Vingt-un'], konane: ['Kōnane'], bao: ['Bao'], dotsboxes: ['Dots and Boxes'],
  snakes: ['Snakes and Ladders'], foxgeese: ['Fox and Geese'], baghchal: ['Bagh-chal'], yut: ['Yut Nori'], rithmo: ['Rithmomachia'],
};

// Turn diagrams written by hand, keyed by engine id. Each is the body of a mermaid flowchart.
export const FLOWS = {
  ecarte: `flowchart TD
    D(["Five cards each; trumps turned; a turned king scores 1"]) --> P{"Non-dealer: propose, or play?"}
    P -->|propose| R{"Dealer: accept?"}
    R -->|yes| X["Proposer exchanges, then the dealer"] --> P
    R -->|no| K
    P -->|play| K["The king of trumps scores 1 for its holder"]
    K --> T["Five tricks: follow and head the trick, or trump"]
    T --> S["The point 1, the vole 2; 2 against a loser who played or refused"]
    S --> G{"Anyone at 5?"}
    G -->|no| D
    G -->|yes| E(["First to 5 wins"])`,
  touring: `flowchart TD
    D(["Five cards each; the trip starts within city limits"]) --> R["Draw a card"]
    R --> Q{"A card you can play?"}
    Q -->|"Go, or the remedy for your delay"| B["On your Go pile"]
    Q -->|"mileage, once moving"| M["On your trip: never past 50, no 10 in the city"]
    Q -->|"a delay, on a moving car"| H["The other car stops and loses an hour's run an hour"]
    Q -->|"City Limits or Country"| C["The road changes for both cars"]
    Q -->|"no, or rather not"| X["Throw a card away"]
    B --> N["The other player's turn"]
    H --> N
    C --> N
    X --> N
    M --> F{"Exactly 50?"}
    F -->|no| N
    F -->|yes| W(["You win"])
    N --> R`,
  gin: `flowchart TD
    D(["Ten cards each; a card turned up"]) --> U["Take the upcard, or pass"]
    U --> T["Draw from the stock or the pile"]
    T --> X["Discard"]
    X --> K{"Deadwood 10 or less, and knocking?"}
    K -->|no| S{"Two cards left in the stock?"}
    S -->|no| T
    S -->|yes| V["The hand is void"] --> D
    K -->|yes| L["Melds down; the defender lays off"]
    L --> P["Difference in deadwood; gin 25 more; undercut 25"]
    P --> G{"Anyone at 100?"}
    G -->|no| D
    G -->|yes| E(["100 for the game, 25 a hand won"])`,
  bridge: `flowchart TD
    D(["Thirteen cards each"]) --> A["The auction: pass, bid, double or redouble"]
    A --> Q{"Three passes after a bid?"}
    Q -->|no| A
    Q -->|four passes| D
    Q -->|yes| C["The contract and declarer"]
    C --> L["Opening lead; dummy goes face up"]
    L --> T["Thirteen tricks, declarer playing both hands"]
    T --> S["Tricks bid towards game; over- and undertricks, slams, honours"]
    S --> G{"Four deals, or a rubber won?"}
    G -->|no| D
    G -->|yes| E(["Higher total wins"])`,
  spades: `flowchart TD
    D(["Thirteen cards each"]) --> B["Each bids tricks, or nil"]
    B --> L["Lead: no spades until broken"]
    L --> F["Follow suit if you can; spades trump"]
    F --> M{"Thirteen tricks played?"}
    M -->|no| L
    M -->|yes| S["10 a trick bid, or minus; bags; nil 100"]
    S --> G{"A side at 500, or down to −200?"}
    G -->|no| D
    G -->|yes| E(["Higher score wins"])`,
  primero: `flowchart TD
    A(["Two to six players; each antes a counter; two cards each"]) --> V["Vie round the table from the dealer's left: see, vie again, pass or fold"]
    V -->|"all but one fold"| W
    V --> D["Two more cards each"]
    D --> X["Each may discard up to two and draw"]
    X --> V2["Vie again; the rest (three) ends the vying"]
    V2 -->|"all but one fold"| W
    V2 --> S["Show: chorus, fluxus, supremus, primero, numerus"]
    S --> W["The best hand, or the last left in, takes the pot"]
    W --> G{"Ten hands played, or one player holds every counter?"}
    G -->|no| A
    G -->|yes| E(["Most counters wins"])`,
  madiao: `flowchart TD
    D(["Eight cards each; the cut names the first leader"]) --> L["Lead any card"]
    L --> F["Each in turn, counter-clockwise: beat it face up, or throw a card face down"]
    F --> T["The highest card of the suit led takes the trick and leads"]
    T --> M{"Eight tricks played?"}
    M -->|no| L
    M -->|yes| P["The banker needs two; three tricks, top cards and the Hundred Myriads are paid"]
    P --> G{"All four have banked?"}
    G -->|no| D
    G -->|yes| E(["Highest total wins"])`,
  popejoan: `flowchart TD
    B(["The dealer dresses the board; the cards dealt round three to eight players and a dead hand; trumps turned"]) --> L["Lead the lowest card of a suit"]
    L --> R["Whoever holds the next card up plays it, honours winning their wells"]
    R --> S{"A king, or the next card in the dead hand?"}
    S -->|no| R
    S -->|yes| O{"Someone out of cards?"}
    O -->|no| N["The player of the stop leads again"] --> L
    O -->|yes| G["They take Game and a counter for each card still held"]
    G --> Q{"Four deals played, or eight?"}
    Q -->|no| B
    Q -->|yes| E(["Most counters wins"])`,
  bellhammer: `flowchart TD
    S(["Two to six players, 36 counters each; everyone puts 4 into the pot"]) --> A["Auction a card: bid in turn or pass; the top bid buys it and goes into the pot"]
    A --> M{"All five cards sold?"}
    M -->|no| A
    M -->|yes| T["Throw all eight dice"]
    T --> P{"Any pips?"}
    P -->|no| H["The Schimmel is paid 1: by the thrower, or by the card whose symbol shows"] --> N
    P -->|yes| Q{"More than the pot?"}
    Q -->|no| K["The thrower, or the card whose symbol shows, takes the pips from the pot"] --> X{"The pot empty?"}
    Q -->|yes| I["The Inn opens, and is paid the difference"] --> N
    X -->|no| N["The next player throws"] --> T
    X -->|yes| E(["Most counters wins"])`,
  lattaque: `flowchart TD
    S(["Each army set out on its own four rows, ranks hidden; both say Ready"]) --> M["Move one piece a square, or run a Scout along a line"]
    M --> F{"Onto an enemy in front or beside?"}
    F -->|no| W
    F -->|yes| A["Both pieces are shown: the lower rank is taken, equal ranks both; Spy attacking takes the Commander-in-chief, a Mine takes all but a Sapper"]
    A --> G{"The Flag taken?"}
    G -->|yes| E(["That side wins"])
    G -->|no| W{"Can the other side move?"}
    W -->|no| E
    W -->|yes| Q{"200 moves without a capture?"}
    Q -->|yes| D(["A draw"])
    Q -->|no| N["The other side moves"] --> M`,
  ganjifa: `flowchart TD
    D(["Three players, 32 round cards each; no trumps"]) --> O["The holder of the mir of red gold (by day) or white gold (by night) plays it with one card; the others throw two each; the opener takes the six"]
    O --> L{"Does the leader hold a hukm, a card sure to win?"}
    L -->|yes| H["Lead a hukm"] --> F
    L -->|no| B["The hand is shuffled, and the player on the right draws the lead"] --> F
    F["Each in turn: beat the winning card if you can, with a higher card of the suit led; if not, play anything"] --> W["The highest card of the suit led wins; its taker leads"]
    W --> E{"Hands empty?"}
    E -->|no| L
    E -->|yes| P["Each pays every player with more tricks the difference"]
    P --> G{"Four deals played?"}
    G -->|no| D
    G -->|yes| X(["Most counters wins"])`,
  zohnahl: `flowchart TD
    S(["Both awls beside the same creek, going opposite ways; the counters shared out"]) --> T["Throw the four staves: none flat counts 10; with the sahe flat, one, two, three or four count 1, 2, 3 or 6"]
    T --> M["Move your awl that many stones"]
    M --> C{"Round past your 40th stone?"}
    C -->|yes| G["Take a counter, and go on round"] --> K
    C -->|no| K{"On your 20th or 40th stone?"}
    K -->|yes| F["You fall into the creek: back to the start, and give up a counter"] --> A
    K -->|no| W{"On the other awl's stone?"}
    W -->|yes| H["Whip it back to its start, and take a counter"] --> A
    W -->|no| A{"Someone out of counters?"}
    A -->|yes| E(["The side with them all wins"])
    A -->|no| R{"Threw 10, 6, or 1 or 3 with the sahe?"}
    R -->|yes| T
    R -->|no| N["The other side throws"] --> T`,
  pegs: `flowchart TD
    S(["Every hole has a peg but one"]) --> J{"Can a peg jump?"}
    J -->|yes| M["Jump a peg over a neighbour, along a row or column, into an empty hole; take the jumped peg off"] --> J
    J -->|no| N{"One peg left?"}
    N -->|yes| W(["Solved: in the centre is the classic finish"])
    N -->|no| L(["The pegs left are your score: fewer is better"])`,
  tangram: `flowchart TD
    S(["A dark figure on the board; seven pieces in the box"]) --> H["Pick up a piece"]
    H --> T["Turn it (or turn the parallelogram over)"] --> L["Lay it where it fits inside the figure"]
    L --> D{"All seven down?"}
    D -->|yes| W(["Filled"])
    D -->|no| H`,
  icosian: `flowchart TD
    S(["Pegs 1 to 5 laid in a row, or none"]) --> P["Lay the next peg in a hole joined to the last"]
    P --> D{"Twenty pegs, and 20 joined to 1?"}
    D -->|yes| W(["A voyage round the world"])
    D -->|no| C{"Any way on?"}
    C -->|yes| P
    C -->|no| B["Take back the last peg"] --> P`,
  fifteen: `flowchart TD
    S(["Fifteen blocks in a tray of sixteen, scrambled; one square empty"]) --> M["Slide a block beside the gap into it"]
    M --> D{"1 to 15 in order, the gap in the corner?"}
    D -->|yes| W(["Solved"])
    D -->|no| M`,
  hanoi: `flowchart TD
    S(["The tower on the left-hand peg, largest at the bottom"]) --> M["Move the top disc of one peg onto another peg"]
    M --> C{"Is it on a smaller disc?"}
    C -->|yes| X["Not allowed: take it back"] --> M
    C -->|no| D{"The whole tower on the right-hand peg?"}
    D -->|yes| W(["Solved: in 2ⁿ − 1 moves is the fewest"])
    D -->|no| M`,
  nim: `flowchart TD
    S(["Heaps of counters on the tray"]) --> T["Choose one heap; take one counter or more from it"]
    T --> E{"Any counters left?"}
    E -->|yes| O["The other player's turn"] --> T
    E -->|no| W(["Whoever took the last counter wins (in the misère game, loses)"])`,
  kayles: `flowchart TD
    S(["A row of pins, the second already down"]) --> T["Knock down one pin, or two standing side by side"]
    T --> E{"Any pins standing?"}
    E -->|yes| O["The other player's turn"] --> T
    E -->|no| W(["Whoever knocked down the last pin wins"])`,
  sprouts: `flowchart TD
    S(["Two to five spots on a sheet"]) --> M{"Can you draw a line that crosses nothing, between spots with a life left?"}
    M -->|yes| L["Draw it, and put a new spot on it"] --> O["The other player's turn"] --> M
    M -->|no| X(["You lose: whoever drew the last line wins"])`,
  karuta: `flowchart TD
    S(["A poem is read"]) --> Q{"Who touches first, and what?"}
    Q -->|"the right card, on your own side"| A["It leaves the mat"]
    Q -->|"the right card, on the other side"| B["It leaves the mat, and you send one of yours across"]
    Q -->|"a wrong card, on the side where the right one is"| R["Nothing: the reading goes on"] --> Q
    Q -->|"a card on the wrong side, or its card is not on the mat"| F["A fault: the other player sends you a card"]
    F --> L{"Is the right card still there to take?"}
    L -->|"yes"| Q
    L -->|"no"| E
    A --> E{"Has a side no cards left?"}
    B --> E
    E -->|"no"| S
    E -->|"yes"| W(["That side wins"])`,
  hares: `flowchart TD
    S(["The hounds move first"]) --> H["Move one hound along a line, forwards or sideways"]
    H --> B{"Can the hare move?"}
    B -->|"no"| W(["The hounds win"])
    B -->|"yes"| T{"Ten hound moves without going forwards?"}
    T -->|"yes"| X(["The hare wins"])
    T -->|"no"| R["Move the hare along a line, any way"]
    R --> P{"Is any hound still behind the hare?"}
    P -->|"no"| X
    P -->|"yes"| H`,
  dablot: `flowchart TD
    S(["Your turn"]) --> C{"Can one of your pieces jump an equal, or a piece below it?"}
    C -->|"no"| M["Move a piece one step along a line, any way"]
    C -->|"yes"| J["Jump it to the empty point beyond"]
    J --> A{"Can the same piece jump again?"}
    A -->|"yes, and you want to"| J
    A -->|"no, or stop here"| K{"Was the king taken?"}
    K -->|"yes, and that is the goal"| W(["You win"])
    K -->|"no, or take everyone"| E{"Has the other side a piece that can move?"}
    M --> E
    E -->|"yes"| O["The other side"] --> S
    E -->|"no"| W`,
  sahkku: `flowchart TD
    S(["Throw the three stick dice"]) --> D{"A die left that you can use?"}
    D -->|"no"| O["The other side throws"] --> S
    D -->|"X"| X["Wake a soldier and move it one place, or move a woken piece one place"]
    D -->|"II or III"| M["Move a woken soldier, or your king, that many places"]
    X --> L{"Where did it land?"}
    M --> L
    L -->|"on a woken enemy"| T["Take it"]
    L -->|"a soldier, on the king"| K["The king serves you"]
    L -->|"anywhere else"| D
    K --> D
    T --> E{"Any enemy soldiers left?"}
    E -->|"yes"| D
    E -->|"no"| W(["You win"])`,
  crokinole: `flowchart TD
    S(["Your turn: set a disc on the outer line, and flick"]) --> O{"Has the other side a disc on the board?"}
    O -->|"yes"| H{"Did you hit one?"}
    O -->|"no"| M{"Did you stop in the middle circle?"}
    H -->|"no"| X["Your disc comes off, and any of yours it struck"]
    M -->|"no"| X
    H -->|"yes"| K["Discs over the outer line are out; one in the hole is worth twenty"]
    M -->|"yes"| K
    X --> E{"All the discs played?"}
    K --> E
    E -->|"no"| N["The other side"] --> S
    E -->|"yes"| C(["Count the rings and the twenties"])`,
  carrom: `flowchart TD
    S(["Your turn: flick the striker"]) --> T{"Did the striker go in?"}
    T -->|"yes"| D["One of your men comes out as a due, with any pocketed by this stroke"]
    T -->|"no"| Q{"Did the queen go in?"}
    Q -->|"yes"| V["Cover her with a man of your own, now or with your next stroke"] --> S
    Q -->|"no"| P{"Did a man of your own go in?"}
    D --> P
    P -->|"yes"| L{"Was it your ninth?"}
    P -->|"no"| N["The other side"] --> S
    L -->|"no"| S
    L -->|"yes, and the queen is covered"| W(["You win the board"])
    L -->|"yes, but she is still on the board"| Z(["You lose the board"])`,
  hope: `flowchart TD
    S(["Your turn: throw two dice"]) --> H{"Held by the Coffin, the Alps or the Cross?"}
    H -->|"yes, and no double"| N["The next player"] --> S
    H -->|"no, or a double"| M["Move that many cards; past 36, go back instead"]
    M --> K{"Which card?"}
    K -->|"the Anchor, 35"| W(["You win the box"])
    K -->|"the Rod or the Heart"| C["Choose"] --> N
    K -->|"one that carries you off"| T["Go where it says"] --> N
    K -->|"one that pays or costs"| P["Settle with the box"] --> N
    K -->|"one that holds you"| L["Stay until someone comes, or a double"] --> N
    K -->|"any other"| N`,
  asalto: `flowchart TD
    S(["Your soldiers move first"]) --> G["A soldier steps towards the fortress"]
    G --> P{"Nine points filled, or both officers shut in?"}
    P -->|yes| SW(["The soldiers win"])
    P -->|no| F{"Can an officer take?"}
    F -->|"yes: it must"| J["It jumps, and may keep jumping"] --> T
    F -->|no| M["An officer moves along any line"] --> T{"Fewer than nine soldiers, or none can move?"}
    T -->|yes| OW(["The officers win"])
    T -->|no| G`,
  agon: `flowchart TD
    S(["Your turn"]) --> C{"Is a piece of yours captured?"}
    C -->|yes| B["Put one back: the queen first, anywhere; a guard at the edge"] --> K
    C -->|no| M["Move one piece one step, inwards or round its ring"] --> K{"An enemy between two of yours, in line?"}
    K -->|yes| T["It is captured"] --> W
    K -->|no| W{"Your six guards round the throne?"}
    W -->|"yes, and your queen on it"| X(["You win"])
    W -->|"yes, but no queen"| L(["You lose"])
    W -->|no| O["The other player's turn"] --> S`,
  fourrow: `flowchart TD
    S(["Your turn"]) --> D["Drop a ball down a chute with room"]
    D --> F{"Four in a row?"}
    F -->|yes| X(["You win"])
    F -->|no| E{"All forty-two places full?"}
    E -->|yes| N(["A draw"])
    E -->|no| O["The other player's turn"] --> S`,
  bulls: `flowchart TD
    S(["Each side writes a secret number"]) --> G["Guess the other's number"]
    G --> A["The answer: bulls for right places, cows for wrong ones"]
    A --> O["The other side guesses"] --> R{"Was either right?"}
    R -->|no| G
    R -->|one| X(["Whoever found it wins"])
    R -->|both| D(["A draw"])`,
  sugoroku: `flowchart TD
    S(["Your turn"]) --> W{"Held at a station?"}
    W -->|yes| O["Miss this turn"] --> N["The next player"] --> S
    W -->|no| T["Throw one die and move along the road"]
    T --> K{"Where?"}
    K -->|Mariko| T
    K -->|"a ferry"| F["On to the next station"] --> N
    K -->|"a barrier, a river, a wrong road"| B["Lose a turn, or go back"] --> N
    K -->|"any other station"| N
    K -->|"Kyoto, exactly"| X(["Agari: you win"])`,
  belote: `flowchart TD
    S(["Five cards each, and one turned up"]) --> B{"Does anyone take it?"}
    B -->|"take, or name another suit"| D["The rest are dealt: eight each"]
    B -->|"all pass twice"| N["The next player deals"] --> S
    D --> P["Play to a trick; runs and fours are called at the first"] --> T{"Eight tricks?"}
    T -->|no| P
    T -->|yes| C{"Did the takers make at least as many points?"}
    C -->|yes| Y["Both sides score"] --> G
    C -->|no| Z["Dedans: the other side scores 162 and all the calls"] --> G{"500 points?"}
    G -->|no| N
    G -->|yes| X(["The game is won"])`,
  canasta: `flowchart TD
    S(["Your turn"]) --> D["Draw two cards, or take the pile"]
    D --> R["Any red three is laid down and replaced"]
    R --> M["Lay down melds, or add to yours"]
    M --> F{"Your first melds?"}
    F -->|"yes: they must come to 50"| M
    F -->|"no, or enough"| O{"Two canastas, and rid of every card?"}
    O -->|no| C["Discard a card"] --> E{"Stock gone?"}
    E -->|no| N["The other player's turn"] --> S
    E -->|yes| X
    O -->|yes| X(["The hand is counted"])`,
  teenpatti: `flowchart TD
    S(["Everyone puts in one chip: three cards each, unseen"]) --> T{"Your turn: look?"}
    T -->|"not yet"| B["Bet blind: the stake, or twice it"]
    T -->|"yes, or already"| C["Bet as seen: twice the stake, or four times"]
    T -->|fold| F
    C -->|"all have seen"| Q["You may ask for a sideshow: the worse hand folds"] --> F
    B --> F
    C --> F{"How many are left?"}
    F -->|"three or more"| N["The next player"] --> T
    F -->|two| H["Either may pay for a show"] --> W
    F -->|one| W(["The pot is won"])`,
  doudizhu: `flowchart TD
    S(["Seventeen cards each, three on the table"]) --> B["Bid 1, 2 or 3, or pass"]
    B -->|"nobody bids"| S
    B --> L["The highest bidder is the landlord, takes the three and leads"]
    L --> P{"Can you beat it with the same kind of play?"}
    P -->|"play, bomb or rocket"| O{"Out of cards?"}
    P -->|pass| Q{"Two passes in turn?"}
    Q -->|no| P
    Q -->|"yes: the last to play leads"| P
    O -->|no| P
    O -->|yes| X(["The landlord, or the other two, win the bid, doubled for each bomb"])`,
  oldmaid: `flowchart TD
    S(["One queen is left out, and the pairs are laid down"]) --> D["Take a card from the player on your right, unseen"]
    D --> P{"Does it make a pair?"}
    P -->|yes| L["Lay the pair down"] --> E
    P -->|no| E{"Is only the odd queen left?"}
    E -->|no| N["The next player draws"] --> D
    E -->|yes| X(["Whoever holds it is the Old Maid"])`,
  eights: `flowchart TD
    S(["Your turn"]) --> C{"A card that matches by suit or rank, or an eight?"}
    C -->|"play it"| E{"Was it an eight?"}
    C -->|"no, or not now"| D["Draw a card"] --> F{"Does it fit?"}
    F -->|"yes: play it, or keep it"| E
    F -->|no| N["The next player's turn"]
    E -->|yes| M["Name a suit"] --> O
    E -->|no| O{"Out of cards?"}
    O -->|no| N
    O -->|yes| T["The others score what they hold"] --> G{"Has anyone 100?"}
    G -->|no| R["Deal again"] --> S
    G -->|yes| X(["The lowest score wins"])`,
  briscola: `flowchart TD
    S(["Three cards each, and a trump turned up"]) --> L["Lead any card"] --> A["Answer with any card"]
    A --> T["The higher trump takes both, or the higher card of the suit led"]
    T --> D{"Any stock left?"}
    D -->|yes| W["The winner draws, then the loser"] --> L
    D -->|no| H{"Any cards in hand?"}
    H -->|"yes: the winner leads"| L
    H -->|no| X(["More than 60 points wins"])`,
  truco: `flowchart TD
    S(["Three cards each"]) --> P["Play a card, or bet"]
    P -->|"envido, before your first card"| E["Accepted: the better envido scores. Refused: the caller does"] --> P
    P -->|truco| T{"Quiero?"}
    T -->|"yes, or raise"| V["The hand is worth 2, 3 or 4"] --> P
    T -->|no| W
    P -->|"both have played"| K{"Two tricks won?"}
    K -->|no| P
    K -->|yes| W["The winner scores what the hand is worth"]
    W --> G{"15 points?"}
    G -->|"no: deal again"| S
    G -->|yes| X(["The game is won"])`,
  crown: `flowchart TD
    S(["Twenty counters each"]) --> B["Put counters on the signs, then: no more bets"] --> O["The other player bets"]
    O --> T["Throw the three dice, turn about"] --> P["The bank pays 1, 2 or 3 to 1 for one, two or three matches, and takes the rest"]
    P --> E{"Twelve throws, or an empty purse?"}
    E -->|no| B
    E -->|yes| X(["The fuller purse wins"])`,
  sicbo: `flowchart TD
    S(["Twenty counters each"]) --> B["Bet on Big or Small, a number, a pair, a triple or a total"] --> O["The other player bets"]
    O --> T["Throw the three dice, turn about"] --> P["The bank pays the winners at the odds on the cloth, and takes the rest"]
    P --> E{"Twelve throws, or an empty purse?"}
    E -->|no| B
    E -->|yes| X(["The fuller purse wins"])`,
  craps: `flowchart TD
    S(["Both players bet"]) --> T["The first throw"]
    T -->|"7 or 11"| W["Pass wins"] --> N
    T -->|"2, 3 or 12"| L["Pass loses"] --> N
    T -->|"any other total"| P["That is the point: throw again"]
    P -->|"the point"| W
    P -->|"a seven"| O["Pass loses, and the dice change hands"] --> N
    P -->|"anything else"| P
    N{"Ten games, or an empty purse?"} -->|no| S
    N -->|yes| X(["The fuller purse wins"])`,
  pig: `flowchart TD
    S(["Your turn"]) --> T["Throw the die"]
    T --> O{"A one?"}
    O -->|yes| L["The turn's points are lost"] --> N["The other player's turn"]
    O -->|no| A["Add it to the turn"] --> H{"Throw again, or hold?"}
    H -->|again| T
    H -->|hold| B["Bank the turn's points"] --> G{"100 or more?"}
    G -->|yes| W(["You win"])
    G -->|no| N`,
  baccarat: `flowchart TD
    S(["The banker stakes; the other player puts up as much"]) --> D["Two cards each, face down"]
    D --> N{"Is either hand 8 or 9?"}
    N -->|yes| C
    N -->|no| P["The player against the bank takes a card on 0 to 4, stands on 6 or 7, and chooses on 5"]
    P --> B["The banker takes a card or stands"] --> C["Lay the hands down: nearer to nine takes the stakes"]
    C --> Q["If the banker lost, the bank passes"] --> E{"Sixteen deals, or an empty purse?"}
    E -->|no| S
    E -->|yes| X(["The fuller purse wins"])`,
  noughts: `flowchart TD
    S(["Nine empty squares"]) --> T["Mark an empty square (or, with three marks each down, slide one to the next point)"]
    T --> W{"Three of yours in a row?"}
    W -->|yes| X(["You win"])
    W -->|no| D{"Grid full (or forty turns)?"}
    D -->|yes| E(["A draw"])
    D -->|no| O["The other player's turn"] --> T`,
  shutbox: `flowchart TD
    S(["All the tiles open"]) --> T["Throw two dice (or one, once 7 and up are shut)"]
    T --> C{"Do open tiles add up to the throw?"}
    C -->|yes| H["Shut them"] --> A{"Every tile shut?"}
    A -->|no| T
    A -->|yes| B(["You have shut the box: score nothing"]) --> N
    C -->|no| P["Score the tiles still open"] --> N["Open the box for the other player"]
    N --> R{"Three rounds each?"}
    R -->|yes| E(["The lowest total wins"])`,
  roulette: `flowchart TD
    S(["Twenty counters each"]) --> B["Put counters on the cloth, then: no more bets"]
    B --> O["The other player bets"] --> W["The wheel is spun"]
    W --> P["The bank takes the losing bets and pays the rest: 35, 2 or 1 to 1"]
    P --> E{"Twelve spins, or an empty purse?"}
    E -->|no| B
    E -->|yes| X(["The fuller purse wins"])`,
  lotto: `flowchart TD
    S(["A ticket each, ninety numbers in the bag"]) --> D["Draw until a number comes up that somebody has"]
    D --> C["Whoever has it covers it"]
    C --> F{"A full row (or ticket)?"}
    F -->|yes| X(["That player wins; both, if both have it"])
    F -->|no| O["The other player draws"] --> D`,
  sim: `flowchart TD
    S(["Six dots; fifteen lines between them, none drawn"]) --> T["Draw one undrawn line in your own colour"]
    T --> C{"Does it close a triangle of your own colour?"}
    C -->|yes| L(["You lose"])
    C -->|no| O["The other player's turn"] --> T`,
  liubo: `flowchart TD
    S(["Six pieces each off the board; two fish in the water"]) --> T["Throw six sticks: count the marked sides; none counts 6"]
    T --> M["Move one piece that many stations round the ring, or bring one on at your T"]
    M --> K{"An owl landing on an enemy piece, off the T marks?"}
    K -->|yes| X["It kills it: back off the board"] --> R
    K -->|no| R{"Came round to your own T?"}
    R -->|yes| O["Stood on end: an owl"] --> N
    R -->|no| F{"An owl ending on a T?"}
    F -->|yes| C["It catches a fish: one token"] --> W{"Six tokens?"}
    F -->|no| N
    W -->|yes| E(["You win"])
    W -->|no| N["The other player throws"] --> T`,
  mehen: `flowchart TD
    S(["Marbles wait by the serpent's tail; each side's lion sleeps in the head"]) --> T["Throw four sticks: count the white sides; none counts 5"]
    T --> M{"A marble can move?"}
    M -->|yes| C{"Move a marble, or let your lion pounce on an enemy marble"}
    M -->|no| F["Your lion moves, if it can"]
    C -->|"marble"| H{"Reached the head?"}
    C -->|"lion"| E["It eats the marble: out of the game"]
    H -->|yes| K["Home and safe; the first one home wakes your lion"]
    H -->|no| N
    K --> N{"Marbles left to play, on either side?"}
    E --> N
    F --> N
    N -->|yes| R["The other side throws"] --> T
    N -->|no| W(["More marbles home wins"])`,
  surakarta: `flowchart TD
    S(["Twelve pieces each on the two rows nearest; you move first"]) --> M{"A capture you want to make?"}
    M -->|no| P["Step one point, any of eight ways, to an empty point"]
    M -->|yes| C["Run a piece along a circuit: lines and corner loops of one colour, over empty points"]
    C --> L{"Went round a loop, and met an enemy piece?"}
    L -->|yes| T["Take it, and stand in its place"]
    L -->|no| M
    P --> E
    T --> E{"The other side has a piece left?"}
    E -->|no| W(["You win"])
    E -->|yes| Q{"Forty moves each without a capture?"}
    Q -->|yes| K(["More pieces left wins"])
    Q -->|no| N["The other side moves"] --> M`,
  vingtun: `flowchart TD
    S(["The punters stake 1 to 5 chips each"]) --> D["Two cards each, face down"]
    D --> N{"Naturals?"}
    N -->|"the banker's"| BN["Every punter pays double, but one with a natural too"] --> E
    N -->|"a punter's"| PN["Paid double at once"] --> P
    N -->|none| P["Each punter in turn: stick, or ask for a card"]
    P --> O{"Over 21?"}
    O -->|yes| L["Pay the stake to the bank at once"] --> Q
    O -->|no| Q{"Punters left to play?"}
    Q -->|yes| P
    Q -->|no| B["The banker turns up, and sticks or draws"]
    B --> BO{"The bank over 21?"}
    BO -->|yes| PA["The bank pays every punter still in"] --> E
    BO -->|no| C["Nearer 21 than the bank: paid the stake; further: pay it; a tie stands off"] --> E
    E{"Twelve deals played, or one player with every chip?"} -->|no| S
    E -->|yes| W(["The most chips wins"])`,
  puluc: `flowchart TD
    S(["Five stones in each house, at the two ends of a road of nine spaces"]) --> T["Throw four kernels: count the black sides; none counts 5"]
    T --> M{"Bring a stone out, or move a stone or tower of yours"}
    M --> L{"Where does it land?"}
    L -->|"on an enemy"| C["Take it prisoner: the tower turns for your house"]
    L -->|"off the far end"| O["Back to your house, to come out again"]
    L -->|"home, with prisoners"| K["The prisoners die; your own in the tower go free"]
    L -->|"an empty space"| N
    C --> N{"A side with no stones left?"}
    O --> N
    K --> N
    N -->|no| R["The other side throws"] --> T
    N -->|yes| W(["The side that killed them all wins"])`,
  salvo: `flowchart TD
    S(["Each side's fleet of nine ships set out in secret on its own sea"]) --> R["A round begins: count your ships afloat"]
    R --> F["Fire that many shots at the other sea, one square at a time"]
    F --> A{"Hit?"}
    A -->|"no"| M["A miss"]
    A -->|"yes"| H["A hit, naming the ship; sunk when every square is hit"]
    M --> L{"Shots left?"}
    H --> L
    L -->|yes| F
    L -->|no| O["The other side fires its salvo"]
    O --> E{"A fleet all sunk?"}
    E -->|no| R
    E -->|"one"| W(["The side still afloat wins"])
    E -->|"both, in one round"| D(["A draw"])`,
  poker: `flowchart TD
    A(["Everyone antes 1; five cards each"]) --> B["Betting from the dealer's left: check or bet 2; fold, call or raise"]
    B --> F{"Only one player left in?"}
    F -->|yes| W["That player takes the pot, unseen"]
    F -->|no| D["The draw: throw up to three cards and draw as many, or stand pat"]
    D --> C["Betting again, in 4s"]
    C --> G{"Only one player left in?"}
    G -->|yes| W
    G -->|no| S["The showdown: the best hand wins the pot, and each side pot"]
    S --> N{"Twelve deals played, or one player with every chip?"}
    W --> N
    N -->|no| A
    N -->|yes| X(["The most chips wins"])`,
  nainjaune: `flowchart TD
    B(["Everyone stakes 1 to 5 on the board; the cards dealt round three to eight, the rest to the talon"]) --> L["Start a run with any card"]
    L --> R["Go on up the ranks in any suit while you can; an honour takes its compartment"]
    R --> O{"Out of cards?"}
    O -->|no| K{"A king, or a rank nobody holds?"}
    K -->|yes| L
    K -->|no| S["Sans: the first player to the left with the next rank goes on"] --> R
    O -->|yes| P["The others pay for every card left; an honour still held pays its compartment again; out at the first turn is an Opera, which sweeps the board"]
    P --> G{"A deal each played, or someone cannot stake?"}
    G -->|no| B
    G -->|yes| E(["Most counters wins"])`,
  faro: `flowchart TD
    S(["The soda is burned; one to six punters, fifty checks each"]) --> B["Each punter in turn bets on ranks, open or coppered, and high card"]
    B --> T["The dealer draws the bank's card, then the players' card"]
    T --> P["Bets on the bank's rank lose, on the players' card win; a split costs half"]
    P --> Q{"Three cards left?"}
    Q -->|no| B
    Q -->|yes| C["Each may call the turn, or let it go"]
    C --> H["The last turn and the hock"]
    H --> E(["More than fifty checks beats the bank; the most checks does best"])`,
  go: `flowchart TD
    S(["Your turn: black"]) --> P["Place a stone on an empty point, or pass"]
    P --> C{"Does it take the last liberty of enemy stones?"}
    C -->|yes| X["Those stones are captured"] --> K
    C -->|no| K{"Both sides passed in a row?"}
    K -->|no| N["White's turn, the same way"] --> S
    K -->|yes| E(["Score: stones plus surrounded points, white adds 7 komi"])`,
  hex: `flowchart TD
    S(["Your turn: red"]) --> P["Place a stone on any empty hexagon"]
    P --> C{"An unbroken red chain joins your two edges?"}
    C -->|yes| W(["You win: Hex cannot be drawn"])
    C -->|no| N["Blue places a stone, joining left and right"] --> S`,
  gomoku: `flowchart TD
    S(["Your turn: black"]) --> P["Place a stone on an empty point"]
    P --> C{"Five or more in an unbroken line?"}
    C -->|yes| W(["You win"])
    C -->|no| F{"Board full?"}
    F -->|yes| D(["Drawn"])
    F -->|no| N["White places a stone"] --> S`,
  reversi: `flowchart TD
    S(["Your turn: dark"]) --> L{"A placement that traps a line of light discs?"}
    L -->|no| P["You pass"] --> N
    L -->|yes| M["Place the disc; every trapped disc flips to dark"] --> N
    N{"Can either side still move?"} -->|yes| O["Light's turn, the same way"] --> S
    N -->|no| E(["More discs showing wins"])`,
  dotsboxes: `flowchart TD
    S(["Your turn"]) --> D["Draw a line between two neighbouring dots"]
    D --> B{"Did it close the fourth side of a box?"}
    B -->|yes| Y["The box is yours"] --> A{"Lines left?"}
    A -->|yes| D
    B -->|no| O["The next player's turn, round the table"] --> S
    A -->|no| E(["Most boxes wins"])`,
  oware: `flowchart TD
    S(["Your turn"]) --> P["Take every seed from one of your six pits"]
    P --> W["Sow them one by one, counterclockwise, skipping the emptied pit"]
    W --> L{"Last seed makes 2 or 3 in a Scribe pit?"}
    L -->|yes| C["Capture it and the run of 2s and 3s before it, unless that empties the Scribe's side"] --> G
    L -->|no| G{"25 seeds captured?"}
    G -->|yes| E(["You win"])
    G -->|no| N["The Scribe sows; you must feed an empty side if you can"] --> S`,
  kalah: `flowchart TD
    S(["Your turn"]) --> P["Take all the seeds from one of your pits"]
    P --> W["Sow them anticlockwise, through your store, never the Scribe's"]
    W --> K{"Last seed in your store?"}
    K -->|yes| S
    K -->|no| C{"In an empty pit of yours, with seeds opposite?"}
    C -->|yes| X["Capture both into your store"] --> G
    C -->|no| G{"One side's pits all empty?"}
    G -->|yes| E(["Remaining seeds go to their owner; the fuller store wins"])
    G -->|no| N["The Scribe's turn"] --> S`,
  bao: `flowchart TD
    S(["Your turn"]) --> P["Pick a pit with two or more seeds, then the direction"]
    P --> W["Sow round your own two rows"]
    W --> L{"Where does the last seed fall?"}
    L -->|"occupied inner pit, seeds opposite"| C["Capture them and sow them in from a kichwa"] --> W
    L -->|"other occupied pit"| R["Pick up everything there and keep sowing"] --> W
    L -->|"empty pit"| T["The turn ends"] --> G
    G{"The Scribe's inner row empty, or no move?"} -->|yes| E(["You win"])
    G -->|no| N["The Scribe's turn"] --> S`,
  morris: `flowchart TD
    S(["Your turn"]) --> Q{"Pieces still to place?"}
    Q -->|yes| P["Place one on an empty point"]
    Q -->|no| M["Move one along a line; with three left, fly anywhere"]
    P --> L{"A new mill of three in a row?"}
    M --> L
    L -->|yes| R["Remove a Scribe piece not in a mill"] --> G
    L -->|no| G{"Scribe down to two, or no move?"}
    G -->|yes| E(["You win"])
    G -->|no| N["The Scribe's turn"] --> S`,
  morabaraba: `flowchart TD
    S(["Your turn"]) --> Q{"Cows still to place?"}
    Q -->|yes| P["Place one of your twelve cows"]
    Q -->|no| M["Move a cow along a line; with three left, fly"]
    P --> L{"A new mill, diagonals included?"}
    M --> L
    L -->|yes| R["Shoot a Scribe cow not in a mill"] --> G
    L -->|no| G{"Scribe down to two, or no move?"}
    G -->|yes| E(["You win"])
    G -->|no| N["The Scribe's turn"] --> S`,
  seega: `flowchart TD
    A(["Placing"]) --> P["Place two pieces at a time, never on the centre"]
    P --> F{"All 24 placed?"}
    F -->|no| P
    F -->|yes| M["You move first, into the centre; then one square orthogonally"]
    M --> C{"Enemy piece trapped between two of yours?"}
    C -->|yes| X["Take it, up to three at once, and move again while you can capture"] --> G
    C -->|no| G{"Every enemy piece taken?"}
    G -->|yes| E(["You win"])
    G -->|no| N["The Scribe moves"] --> M`,
  latrunculi: `flowchart TD
    A(["Placing"]) --> P["Place one counter at a time; nothing is captured"]
    P --> F{"All forty placed?"}
    F -->|no| P
    F -->|yes| M["Move a counter one square orthogonally, never straight back"]
    M --> C{"An enemy counter trapped between two of yours, or in a corner?"}
    C -->|yes| X["It is taken"] --> G
    C -->|no| G{"A player down to one counter, or with no move?"}
    G -->|yes| E(["More counters taken wins"])
    G -->|no| N["The Scribe moves"] --> M`,
  adugo: `flowchart TD
    S(["The jaguar moves first"]) --> J["Jaguar: step along a line, or jump a dog to take it"]
    J --> A{"Another dog to jump from there?"}
    A -->|"yes, and it goes on"| J2["Jump again, taking it"] --> A
    A -->|"no, or it stops"| W{"Five dogs taken?"}
    W -->|yes| JW(["The jaguar wins"])
    W -->|no| D["Dogs: one dog steps along a line"]
    D --> H{"Is the jaguar left with no move?"}
    H -->|yes| DW(["The dogs win"])
    H -->|no| S`,
  dara: `flowchart TD
    S(["Your turn"]) --> Q{"Pieces still to place?"}
    Q -->|yes| P["Place one in an empty hollow (never four in a row; a three takes nothing)"]
    Q -->|no| M["Move one a step along a row or column"]
    M --> L{"Exactly three of yours in a row now?"}
    L -->|yes| R["Take one Scribe piece not in a three"] --> G
    L -->|no| G{"Scribe down to two, or no move?"}
    P --> N
    G -->|yes| E(["You win"])
    G -->|no| N["The Scribe's turn"] --> S`,
  toguz: `flowchart TD
    S(["Your turn"]) --> P["Take all the stones from one of your holes"]
    P --> W["Sow anticlockwise, the first back into that hole (a single stone moves on)"]
    W --> L{"Last stone on the Scribe's side?"}
    L -->|"an even number there"| X["Take them all into your kazan"] --> G
    L -->|"three, and no tuzdyk yet"| T["That hole becomes your tuzdyk: take the three"] --> G
    L -->|"otherwise"| G{"More than 81 in a kazan, or the Scribe has nothing to sow?"}
    G -->|yes| E(["The rest go to their side; more than 81 wins"])
    G -->|no| N["The Scribe's turn"] --> S`,
  sholo: `flowchart TD
    S(["Your turn"]) --> Q{"Can a soldier jump an enemy soldier?"}
    Q -->|"yes, if you like"| J["Jump it, along a line, to the empty point beyond; take it"]
    J --> A{"Another jump from there?"}
    A -->|"yes, and you go on"| J
    A -->|"no, or you stop"| W
    Q -->|"no, or you'd rather not"| M["Move a soldier one step along a line, any way"] --> W
    W{"All the Scribe's soldiers taken?"} -->|yes| E(["You win"])
    W -->|no| N["The Scribe's turn"] --> S`,
  sungka: `flowchart TD
    O(["The opening: you and the Scribe each choose a hole, unseen"]) --> T["Both scoops are sown together, a shell each in turn"]
    T --> F["Whoever finishes first moves next (a dead heat: a toss)"] --> S
    S(["Your turn"]) --> P["Take all the shells from one of your holes"]
    P --> W["Sow clockwise, one to a hole, into your store, past the Scribe's"]
    W --> L{"Where does the last shell fall?"}
    L -->|"your store"| S
    L -->|"a hole that held shells"| R["Pick them all up"] --> W
    L -->|"an empty hole of yours"| X["Take it and the shells opposite into your store"] --> G
    L -->|"an empty hole of the Scribe's"| G{"A side with no shells?"}
    G -->|no| N["The Scribe's turn"] --> S
    G -->|yes| E(["Shells left go to their side; most in store wins (or, in a match, fill the holes again)"])`,
  durak: `flowchart TD
    S(["The attacker plays any card"]) --> D{"Can and will the defender beat it?"}
    D -->|"yes: a higher card of the suit, or a trump"| T{"Will an attacker throw in a card of a rank on the table?"}
    T -->|yes| D
    T -->|"no, or six cards played"| B["Beaten off: discard; the defender attacks next"] --> R
    D -->|no| P["The defender picks up, after any more thrown in"] --> Q["The player after the defender attacks next"] --> R
    R["Everyone draws back to six, attacker first"] --> O{"Only one player left holding cards?"}
    O -->|no| S
    O -->|yes| F(["That player is the durak, the fool"])`,
  generala: `flowchart TD
    S(["Your turn: throw all five dice"]) --> V{"Five alike at the first throw, Generala box open?"}
    V -->|yes| W(["Generala servida: you win at once"])
    V -->|no| K{"Throw again? (up to three throws)"}
    K -->|"yes: keep any dice"| T["Throw the rest"] --> K
    K -->|no| F["Fill one empty box, or cross one out"] --> N{"Every box filled?"}
    N -->|no| S
    N -->|yes| E(["The highest total wins"])`,
  tiengow: `flowchart TD
    L(["The leader plays a tile, a pair, or a set of three or four"]) --> O["Each other player plays as many tiles"]
    O --> B{"A higher play of the very same kind?"}
    B -->|yes| U["Played face up: it now leads the trick"]
    B -->|"no, or would rather not"| D["Played face down"]
    U --> T["The best play takes the trick, one trick a tile"]
    D --> T
    T --> M{"Eight tiles each played?"}
    M -->|no| L
    M -->|yes| H(["The last trick wins the hand; every other player settles with its winner against four tricks"])`,
  kriegspiel: `flowchart TD
    Y(["Try a move your pieces could make"]) --> U{"Legal on the umpire's board?"}
    U -->|no| N["The umpire says No: try again"] --> Y
    U -->|yes| M["The move is made; the umpire announces it"]
    M --> A["A capture: its square. A check: its line. A pawn capture for the other side: Try!"]
    A --> E{"Checkmate, stalemate or a draw?"}
    E -->|no| O["The other player tries a move"] --> Y
    E -->|yes| R(["The game ends: both armies are shown"])`,
  baghchal: `flowchart TD
    S(["Goats' turn"]) --> Q{"Goats still off the board?"}
    Q -->|yes| P["Place a goat on any empty point"]
    Q -->|no| M["Move a goat along a line"]
    P --> T["Tigers' turn: move along a line, or jump a goat to capture it"]
    M --> T
    T --> G{"Five goats taken?"}
    G -->|yes| TW(["Tigers win"])
    G -->|no| H{"No tiger can move?"}
    H -->|yes| GW(["Goats win"])
    H -->|no| S`,
  foxgeese: `flowchart TD
    S(["The geese move first"]) --> G["A goose steps forward or sideways along a line"]
    G --> P{"Fox penned in?"}
    P -->|yes| GW(["The geese win"])
    P -->|no| F["Your turn: the fox steps, or jumps a goose and may keep jumping"]
    F --> T{"Six geese or fewer, or no goose can move?"}
    T -->|yes| FW(["The fox wins"])
    T -->|no| S`,
  tarocchi: `flowchart TD
    D(["Thirteen cards each"]) --> L["The leader plays a card"]
    L --> F["The other follows suit, else trumps, else anything; the Fool may be played instead"]
    F --> W["Highest trump wins, else the highest of the suit led"]
    W --> M{"Cards left?"}
    M -->|yes| L
    M -->|no| C(["Count court cards, trumps I and XXI, the Fool and tricks: the higher total wins"])`,
  mahjong: `flowchart TD
    S(["Your turn, at East"]) --> D["Draw a fourteenth tile"]
    D --> W{"Four sets and a pair, seven pairs or thirteen orphans?"}
    W -->|yes| E(["You win the hand"])
    W -->|no| K["Declare a concealed kong if you like, then discard a tile"]
    K --> C{"Does anyone claim the discard?"}
    C -->|"win, pung or kong"| O["They take it"]
    C -->|"chow: the next player only"| O
    C -->|no| N["The next player draws"]
    O --> N
    N --> R{"Wall empty?"}
    R -->|yes| X(["The hand is drawn"])
    R -->|no| S`,
  dominoes: `flowchart TD
    S(["Seven tiles each, five at three or four; you lead with any tile"]) --> T["Your turn: play a tile matching an open end"]
    T --> C{"Can you play?"}
    C -->|no| B["Draw from the boneyard until you can, or pass when two are left"] --> C
    C -->|yes| P["Play it"] --> O{"Hand empty, or nobody can play?"}
    O -->|no| N["The next player's turn, to the left"] --> T
    O -->|yes| E(["Fewest pips wins, scoring the others' pips (at two, the difference)"])`,
  cribbage: `flowchart TD
    D(["Deal six each at two, five at three or four (partners across)"]) --> K["Two each to the dealer's crib, or one each (and one from the pack at three)"]
    K --> T["Turn up the starter: a jack pegs 2 for his heels"]
    T --> P["The play, from the dealer's left: lay cards in turn, count up to 31, peg 15s, 31s, pairs, runs and the go"]
    P --> S["The show: each hand from the dealer's left, the dealer's, then the crib"]
    S --> G{"Someone (or a side) pegged out, 61 or 121?"}
    G -->|yes| E(["They win"])
    G -->|no| N["The deal passes to the left"] --> D`,
  whist: `flowchart TD
    D(["Thirteen cards each; the dealer's last card shows trumps"]) --> L["The dealer's left leads"]
    L --> F["Each follows suit if they can, else plays anything"]
    F --> W["Highest trump, or highest of the suit led, wins; the winner leads"]
    W --> M{"Thirteen tricks played?"}
    M -->|no| F
    M -->|yes| S["A point a trick over six, then honours"]
    S --> G{"A side at 5?"}
    G -->|yes| E(["That side wins"])
    G -->|no| D`,
  euchre: `flowchart TD
    D(["Five cards each, one turned up"]) --> O{"Round 1: anyone orders it up?"}
    O -->|yes| T["Its suit is trumps; the dealer takes it and discards"]
    O -->|no| N{"Round 2: anyone names another suit?"}
    N -->|yes| T
    N -->|no| X["The deal is thrown in"] --> D
    T --> A["The maker may go alone"]
    A --> P["Five tricks: follow suit, bowers and the Joker are trumps"]
    P --> S["Makers: 3-4 tricks 1, march 2, alone 4; euchred: 2 to the defenders"]
    S --> G{"A side at 10?"}
    G -->|yes| E(["That side wins"])
    G -->|no| D`,
  piquet: `flowchart TD
    D(["Twelve cards each, eight in the talon"]) --> X["Exchange: elder hand up to five, younger up to the rest"]
    X --> C["Declarations: point, sequence, sets, carte blanche"]
    C --> R{"Repique or pique?"}
    R -->|yes| B["60 or 30 more"] --> T
    R -->|no| T["Twelve tricks, no trumps: a point a lead and a point a win"]
    T --> F["10 for more tricks, 40 for capot"]
    F --> G{"Six deals played?"}
    G -->|no| D
    G -->|yes| E(["The higher total wins"])`,
  bezique: `flowchart TD
    D(["Eight cards each; turn up trumps"]) --> P["Lead and play a trick: no need to follow while the stock lasts"]
    P --> M["The winner may meld once"]
    M --> W["Winner draws, then loser"]
    W --> S{"Stock gone?"}
    S -->|no| P
    S -->|yes| L["Last eight tricks: melds back in hand, follow and win if you can"]
    L --> B["Brisques 10 each, last trick 10"]
    B --> G{"Anyone at 1,000?"}
    G -->|yes| E(["The higher total wins"])
    G -->|no| D`,
  scopa: `flowchart TD
    D(["Three cards each, four on the table; at four, scopone: nine each, partners across"]) --> P["Play a card"]
    P --> C{"A card of the same value on the table?"}
    C -->|yes| T["Take it"]
    C -->|no| S{"Cards adding up to it?"}
    S -->|yes| T2["Take them"]
    S -->|no| L["The card stays on the table"]
    T --> Y{"Table cleared?"}
    T2 --> Y
    Y -->|yes| SC["A scopa: a point now"] --> H
    Y -->|no| H
    L --> H{"Hands empty?"}
    H -->|"no"| P
    H -->|"yes, cards left in the pack"| R["Three more each"] --> P
    H -->|"yes, pack spent"| F["Last taker takes the table; score cards, coins, settebello, primiera (partners together)"]
    F --> G{"Anyone at 11 or 21?"}
    G -->|yes| E(["Highest score wins"])
    G -->|no| D`,
  koikoi: `flowchart TD
    D(["Eight cards each, eight on the table"]) --> P["Play a card: take a table card of the same month, or leave yours"]
    P --> T["Turn up the pile's top card and match it the same way"]
    T --> Y{"A new yaku?"}
    Y -->|no| H{"Hands empty?"}
    Y -->|yes| K{"Stop or koi-koi?"}
    K -->|stop| S["Score the month"]
    K -->|koi-koi| H
    H -->|no| P
    H -->|yes| S
    S --> G{"Last month played?"}
    G -->|no| D
    G -->|yes| E(["Highest total wins"])`,
  karnoffel: `flowchart TD
    D(["Five cards each; the first dealt face up"]) --> C["The lowest face-up card chooses the suit"]
    C --> L["Forehand leads any card, but not the Devil to the first trick"]
    L --> P["Each plays any card: nobody need follow suit"]
    P --> W{"Who takes it?"}
    W -->|"a power of the chosen suit"| X["Karnöffel, then the Devil if led, Pope, Emperor; the three, four and five beat lower cards"]
    W -->|"no power"| Y["The highest card of the suit led"]
    X --> T{"A side has three tricks?"}
    Y --> T
    T -->|no| L2["The winner leads"] --> P
    T -->|yes| S["That side scores a point"]
    S --> G{"5 points, or 7?"}
    G -->|no| D
    G -->|yes| E(["That side wins"])`,
  ombre: `flowchart TD
    D(["Nine cards each, a talon of thirteen"]) --> B{"Anyone bids, Entrada or Solo?"}
    B -->|"all pass"| D
    B -->|yes| O["The highest bidder is the Ombre and names trumps"]
    O --> X["Exchange: the Ombre at Entrada, then each defender, from the talon"]
    X --> P["Nine tricks: follow suit; matadors forced only by higher matadors"]
    P --> R{"The Ombre's tricks against the defenders' best?"}
    R -->|more| SA["Sacada: each defender pays"]
    R -->|equal| PU["Puesta: the Ombre pays each"]
    R -->|fewer| CO["Codille: the Ombre pays, the best defender twice"]
    SA --> G
    PU --> G
    CO --> G
    G{"6 or 12 deals played?"} -->|no| D
    G -->|yes| E(["Most counters wins"])`,
  conquian: `flowchart TD
    S(["A card face up in the centre"]) --> F{"Does it fit one of your melds by itself?"}
    F -->|yes| T
    F -->|no| U{"Use it?"}
    U -->|yes| T["Meld it with hand cards, or add it to a meld"]
    T --> L["Lay off any cards that fit your melds"]
    L --> O{"Hand empty: all eleven melded?"}
    O -->|yes| W(["You win the hand"])
    O -->|no| X["Discard: the centre card for the Scribe"] --> N
    U -->|"no, it came from the Scribe"| R["Turn it down and turn up the next card"] --> U2{"Use the new card?"}
    U2 -->|yes| T
    U2 -->|no| P["Pass it to the Scribe"] --> N
    U -->|"no, you turned it up"| P
    N["The Scribe's turn"] --> Z{"Stock empty and the card no use?"}
    Z -->|yes| DR(["The hand is drawn"])
    Z -->|no| S`,
  cassino: `flowchart TD
    D(["Four cards each, four on the table; two to four players, four as partners across"]) --> P["Play a card"]
    P --> K{"How?"}
    K -->|take| T["Its pairs, its builds, and sets that add up to it"]
    K -->|build| B["On a table card or build, to a total you hold"]
    K -->|"trail: not while you own a build"| R["Lay it on the table"]
    T --> H
    B --> H
    R --> H
    H{"Hands empty?"} -->|"no"| P
    H -->|"yes, pack left"| M["Four more each"] --> P
    H -->|"yes, pack spent"| S["The last taker takes the table; score 11: cards 3, spades 1, big cassino 2, little cassino 1, aces 1 each (partners together)"]
    S --> G{"Anyone at 21?"}
    G -->|no| D
    G -->|yes| E(["Highest score wins"])`,
  skat: `flowchart TD
    D(["Ten cards each, two in the skat"]) --> A["Middlehand bids to forehand, then rearhand to whoever is left"]
    A --> N{"Anyone bid?"}
    N -->|"no"| F{"Forehand plays at 18?"}
    F -->|no| D
    F -->|yes| K
    N -->|yes| K{"The declarer picks up the skat?"}
    K -->|yes| L["Take the two, lay two away"] --> G
    K -->|"no: hand"| G["Name the game: a suit, grand or null"]
    G --> P["Ten tricks: follow suit, the jacks are trumps"]
    P --> R{"Null: no tricks? Otherwise 61 card points, and worth the bid?"}
    R -->|yes| W["The declarer scores the game's value"]
    R -->|no| X["The declarer loses twice the value"]
    W --> E{"6 or 12 deals played?"}
    X --> E
    E -->|no| D
    E -->|yes| Z(["Highest score wins"])`,
  pinochle: `flowchart TD
    H{"How many?"} -->|two| D
    H -->|"three or four: auction"| AD(["Fifteen each and a widow of three, or twelve each with partners across"])
    AD --> AB["From the dealer's left: bid 200 and up by tens, or pass and drop out"]
    AB --> AW["The bidder names trumps (at three, taking the widow and burying three)"]
    AW --> AM["Every hand counts its meld"]
    AM --> AT["The bidder leads; every trick strictly: follow and beat, or trump"]
    AT --> AS["Cards count 11, 10, 4, 3, 2, the last trick 10; a side keeps its meld only with a trick"]
    AS --> AX{"The bidder's side made its bid?"}
    AX -->|yes| AY["Meld and cards to every side"]
    AX -->|no| AZ["The bid comes off the bidder's score"]
    AY --> G
    AZ --> G
    D(["Twelve cards each; turn up trumps"]) --> P["Lead and play a trick: no need to follow while the stock lasts"]
    P --> M["The winner may meld once: run, marriages, around, pinochle, the dix"]
    M --> W["Winner draws, then loser"]
    W --> S{"Stock gone?"}
    S -->|no| P
    S -->|yes| L["Last twelve tricks: melds back in hand, follow and win if you can"]
    L --> B["Cards count 11, 10, 4, 3, 2; the last trick 10"]
    B --> G{"Anyone at 1,000?"}
    G -->|yes| E(["The higher total wins"])
    G -->|no| H`,
  hearts: `flowchart TD
    D(["Deal the pack round three to six: thirteen each at four"]) --> X["Pass three: left, right, across (not at three or five), or none"]
    X --> L["The two of clubs leads"]
    L --> F["Follow suit if you can; no points on the first trick"]
    F --> W["The highest of the suit led takes it, and its hearts and the queen"]
    W --> M{"Thirteen tricks played?"}
    M -->|no| N["The winner leads; hearts only once broken"] --> F
    M -->|yes| S{"One player took all 26?"}
    S -->|yes| O["Everyone else takes 26"]
    S -->|no| P["Hearts 1 each, the queen 13"]
    O --> G
    P --> G{"Anyone at 100?"}
    G -->|no| D
    G -->|yes| E(["Lowest score wins"])`,
  patience: `flowchart TD
    S(["Seven columns dealt, the rest the stock"]) --> C{"A card to move?"}
    C -->|yes| M["Move it, or a face-up run, onto a column or a foundation"]
    M --> F["A column's next card turns over"] --> W
    C -->|no| D["Turn the stock onto the waste, or turn the waste over"] --> C
    W{"All 52 on the foundations?"} -->|yes| E(["Patience is rewarded"])
    W -->|no| C
    C -->|"stuck"| U(["Undo, or give up"])`,
  dudo: `flowchart TD
    S(["Everyone shakes their dice under a cup and looks at their own"]) --> F["The first player bids: how many of one face under all the cups"]
    F --> N["The next player"]
    N --> Q{"Raise, or doubt?"}
    Q -->|"raise: more of a face, or as many of a higher one"| N
    Q -->|"Dudo!"| L["Every cup is lifted; count the face, ones wild"]
    Q -->|"calza, if played"| X["Every cup is lifted: exactly right wins a die back, else lose one"] --> O
    L --> C{"As many as the bid?"}
    C -->|yes| D["The doubter loses a die"] --> O
    C -->|no| B["The bidder loses a die"] --> O
    O{"Only one player with dice?"} -->|no| R["The loser starts the next round"] --> S
    O -->|yes| W(["The last with dice wins"])`,
  hazard: `flowchart TD
    S(["The caster stakes (at three or four, the others set it) and calls a main, 5 to 9"]) --> T["Throw two dice"]
    T --> N{"A nick?"}
    N -->|yes| W["The caster wins the stake"]
    N -->|"2, 3, or another 11 or 12"| L["The caster throws out and loses"]
    N -->|"anything else"| C["That is the chance"] --> R["Throw again"]
    R --> Q{"Chance or main?"}
    Q -->|chance| W
    Q -->|main| L
    Q -->|other| R
    W --> G
    L --> X{"Three losses in a row?"}
    X -->|yes| P["The dice pass, clockwise"] --> G
    X -->|no| G
    G{"One purse left (an empty one leaves the table), or 24 mains?"} -->|no| S
    G -->|yes| E(["The fullest purse wins"])`,
  landlord: `flowchart TD
    S(["Your turn"]) --> T["Throw two dice and move clockwise"]
    T --> M{"Passed Mother Earth?"}
    M -->|yes| Wg["Draw $100 wages; pay interest on notes"] --> L
    M -->|no| L{"Where did you land?"}
    L -->|"a green lot"| B["Buy it or rent it"]
    L -->|"someone's lot"| R["Pay the owner rent"]
    L -->|"necessity, railroad, luxury, franchise"| F["Tax, fare, ticket or charter"]
    L -->|"No Trespassing"| J["Jail: pay $50 or throw a double"]
    B --> C
    R --> C
    F --> C
    J --> C
    C{"Everyone round five times (or three)?"} -->|no| N["The next player's turn"] --> S
    C -->|yes| E(["The richest player wins"])`,
  mansion: `flowchart TD
    S(["Your turn"]) --> T["Spin the teetotum and move along the spiral"]
    T --> V{"Where did you land?"}
    V -->|"a virtue"| A["Advance six more"]
    V -->|"Audacity, Cruelty, Immodesty, Ingratitude"| B["Go back where you were"]
    V -->|"a crime or folly"| P["Punished: sent to its square"]
    V -->|"another counter"| K["It goes back to your old square"]
    V -->|"anywhere else"| G
    A --> G
    B --> G
    P --> G
    K --> G
    G{"Exactly on 67?"} -->|yes| E(["The Mansion of Happiness: you win"])
    G -->|no| N["The next player's turn"] --> S`,
  lifegame: `flowchart TD
    S(["Your turn"]) --> T["Spin the teetotum: it sets the direction and the distance"]
    T --> M["Move; a pointing hand carries you on"]
    M --> P["A numbered square scores its points"]
    P --> K{"Landed on another player's counter?"}
    K -->|yes| J["It goes back to Jail"] --> G
    K -->|no| G{"100 points?"}
    G -->|yes| E(["You win"])
    G -->|no| N["The next player's turn"] --> S`,
  chaturaji: `flowchart TD
    S(["Yellow's turn: you"]) --> T["Throw two dice"]
    T --> U["Each die moves one piece of its kind: king or pawn, boat, horse, elephant"]
    U --> C{"A capture?"}
    C -->|yes| P["Score it: king 5 down to pawn 1"] --> K
    C -->|no| K{"Three kings taken, or yours lost?"}
    K -->|yes| E(["Chaturaji, or you are out"])
    K -->|no| N["Black, Red and Green take their turns, clockwise"] --> S`,
  fourseasons: `flowchart TD
    S(["Green, spring, moves first"]) --> Y["Your turn: Red, summer"]
    Y --> M["Move one piece; never leave your king in check"]
    M --> C{"An army mated or stalemated?"}
    C -->|mate| A["It passes to the player who mated"]
    C -->|stalemate| R["It is removed"]
    C -->|no| N
    A --> N
    R --> N
    N["Black, autumn, then White, winter"] --> G{"One player left, or 60 rounds?"}
    G -->|no| S
    G -->|yes| E(["The last player, or the strongest army, wins"])`,
};

// The winning condition, for turn diagrams of games whose placard has no Goal or Win line. Keyed by engine id.
export const WIN = {
  hounds: 'All five pins at the goal', xii: 'All fifteen borne off', patolli: 'All six markers round, or the other cannot pay',
  alquerque: 'The Scribe has no piece, or none that can move', hnefatafl: 'The king reached a corner, or was taken or ringed',
  rithmo: "The Scribe's pyramid, or five of its pieces, taken", lewischess: 'Checkmate', courier: 'Checkmate', chess: 'Checkmate',
  idraughts: 'The Scribe has no piece or no move', pachisi: 'All your pieces home (at four, both colours of your team)', tablut: 'The king reached the edge, or was taken',
  ludo: 'All four tokens home', halma: 'All your men in the far camp', chinese: 'All your marbles in the far point', shogi: 'Checkmate',
  makruk: 'Checkmate', yut: 'All four pieces home (at four, your team\'s)', janggi: 'Checkmate', fanorona: 'Every enemy stone taken', nard: 'All fifteen borne off',
  tab: 'Every Scribe piece taken', chaturanga: 'Checkmate, stalemate, or a bare raja',
  nim: 'The last counter (in the misère game, the Scribe takes it)', kayles: 'The last pin knocked down', sprouts: 'The last line drawn', sim: 'The Scribe closes a triangle of its own colour',
  karuta: 'No cards left on your side',
  hares: 'The hare hemmed in, or past the hounds', dablot: 'The enemy king taken, or everyone', sahkku: 'Every enemy soldier taken',
  crokinole: 'The better count of rings and twenties', carrom: 'All nine men in, and the queen covered',
  hope: 'First to the Anchor of Hope, on 35', asalto: 'The fortress filled, or held', agon: 'Your queen on the throne, with six guards round her', fourrow: 'Four of your balls in a row', bulls: 'The secret number in fewer guesses', sugoroku: 'First to Kyoto',
  belote: 'First side to 500, or 1,000', canasta: 'The higher score after one hand, or first to 5,000', teenpatti: 'The most chips after ten deals, or twenty', doudizhu: 'The most points after four deals, or eight',
  oldmaid: 'Nobody: the one left with the odd queen loses', eights: 'The lowest score when someone reaches 100', briscola: 'More than 60 of the 120 points', truco: 'First to 15, or 30',
  crown: 'The fuller purse after twelve throws', sicbo: 'The fuller purse after twelve throws', craps: 'The fuller purse after ten games', pig: 'First to 100', baccarat: 'The fuller purse after sixteen deals',
  noughts: 'Three crosses in a row', shutbox: 'The lowest total after three rounds', roulette: 'The fuller purse after twelve spins', lotto: 'A row, or the whole ticket, covered first',
  hanoi: 'The tower on the right-hand peg', fifteen: 'The blocks in order', tangram: 'The figure filled', icosian: 'All twenty pegs laid, 20 joined to 1',
};

// Notes for a game that the other guides do not cover, printed under "How the Scribe plays".
export const NOTES = {
  faro: 'There is no Scribe at this table: the bank only deals, and the cards decide. The odds are the game\'s own: a split costs half the bet, and calling the turn pays four for one against odds of five to one.',
  tangram: 'A puzzle for one, with no Scribe to play against. Hint takes you one step at a time towards a filling: the figure\'s own solution if the pieces down agree with it, or one found by a short search from them; if no filling keeps them, it tells you which piece to pick up.',
  icosian: 'The Scribe lays the first five pegs, as the first player does in Hamilton\'s game for two: any row of five that can be finished, and at Sharp a row that leaves the fewest ways to finish (two, of the thirty voyages on the board). Hint finds a voyage from where you are by search, or tells you to take a peg back.',
  hanoi: 'A puzzle for one, with no Scribe to play against. Hint gives the next move of the shortest solution from wherever the discs stand, worked out afresh each time.',
  fifteen: 'A puzzle for one, with no Scribe to play against. Every deal can be solved: the tray never deals the half of all arrangements that cannot. Hint follows a solution the hall finds by search (weighted A*), short though not always the shortest.',
  nim: 'At Sharp the Scribe plays Bouton\'s rule exactly: it leaves the heaps with an even count in every binary column (the nim-sum zero), and near the misère end it leaves an odd number of single counters. Gentle and Fair play the rule some of the time.',
  kayles: 'At Sharp the Scribe adds up the Grundy values of the runs of pins (the theory Guy and Smith worked out in 1956) and knocks down the pin or pair that leaves zero, whenever it can. Gentle and Fair do so some of the time.',
  sprouts: 'The Scribe looks only at which spots can still reach which. That makes the whole game small enough to search to the end, even from five spots, so at Sharp it always draws a winning line when there is one. Fair does so seven times in ten and Gentle three, and otherwise they draw any line.',
  karuta: 'The Scribe decides when it would reach the card as soon as a poem begins, and you race against that. Sharp knows every poem by its first syllables, and fewer of them as the match goes on and fewer poems are left. Fair knows about a third of them before the closing words; for the rest it has to find the card, as a learner does. Gentle always waits for the closing words. All of them now and then touch a wrong card. In the unhurried match the Scribe gives you seven seconds more, and then some.',
  hares: 'The board is small enough to work out completely, and Sharp has: as the hounds it always wins, and as the hare it wins if you let a hound slip once. Fair makes a chance move about one time in six, Gentle one in two.',
  dablot: 'The Scribe looks ahead, further the longer it is given to think. It counts the pieces by rank, those it could take next, and how well its men keep together. When one side has the better of it and the board has thinned out, it hunts the pieces that are left. Gentle now and then moves a piece at random.',
  sahkku: 'Before each throw is used, the Scribe weighs every way of spending the three dice: soldiers taken and woken, the king won or lost, and which of its men could be hit next. Sharp also tries its best few plans against a dozen throws of yours. Gentle often settles for less than the best.',
  crokinole: 'The Scribe tries shots in its head, from several places on the line and at several speeds, and plays the best of them again with a shaking finger before it chooses. Sharp tries hundreds, Gentle fourteen. Every finger shakes: Sharp\'s as much as yours, Fair\'s twice as much, and Gentle\'s four times.',
  carrom: 'The Scribe lines each of its men up with each pocket and works back to where the striker must stand, then tries the best few again with a shaking finger. A man behind its own base line it goes for off the cushions. Sharp\'s finger is as steady as yours; Gentle\'s shakes most.',
  hope: 'Only the Rod and the Heart ask for a decision. The Scribe has worked out how many turns are still to come, on average, from every card, and picks the shorter road; Gentle tosses a coin. The cards decide the rest.',
  asalto: 'The Scribe looks ahead, further the longer it is given to think. For the soldiers it counts men, ground gained and points held in the fortress. For the officers it counts soldiers taken, and how many stand where they could be. The officers have the easier side: with the Scribe at Fair on both, they won 45 games in 60. Take the soldiers for a challenge.',
  agon: 'The Scribe counts the steps its queen and guards still have to go, each guard towards the place it is best put to fill. When an enemy guard holds one of those places it sends a guard round behind it, to capture it against its own queen. It looks a few turns ahead, and further at Sharp. Gentle plays one move in four without thinking.',
  fourrow: 'Sharp has a search of its own, fast enough to see the end of the game from about the middle. Before that it values threes whose empty place it will be the one to fill. It may still be beaten from the first move, but only by faultless play. Fair looks four moves ahead, and Gentle drops three balls in ten at random.',
  bulls: 'The Scribe knows only its own guesses and their answers. Fair guesses any number that agrees with all of them, and Gentle with the last two only. Sharp chooses the guess whose answers would split what is left into the most parts, even if that guess cannot be right. It does not look at your number.',
  sugoroku: 'Nothing to decide: the die does it all, at every level.',
  belote: 'Sharp deals out the cards it cannot see sixty ways, leaving out any suit a player has shown they do not have, and plays each deal to the end for every card it could play. It judges its bids the same way. Fair leads trumps when its side took, cashes its winners and gives its partner points. Gentle plays nearly half its cards at random. The Scribe does not look at your hand, nor at your partner\'s.',
  canasta: 'The levels follow the same plan: natural melds first, wild cards kept to finish a canasta, and a discard that is least use to you. Sharp counts how many of each rank are still unseen before it lets one go, and leaves small piles alone, which won it 63 games in 100 against Fair. Gentle throws cards away without much thought.',
  teenpatti: 'The Scribe does not look at its own cards until it says so, and plays blind only while the stake is one chip. After that it weighs its hand against all 22,100 others. Sharp assumes that players who have looked and stayed hold better hands than most, more so as the stake climbs, and asks more before it calls; now and then it bluffs. Fair allows for less, and Gentle guesses.',
  doudizhu: 'The Scribe counts how few plays would empty its hand, and tries not to break that up. The two peasants work together at every level: neither beats the other without a reason, and one will lead low for a partner with a single card left. Sharp also deals the unseen cards forty ways and plays each out before it moves. It remembers what has been played, and does not look at your hand.',
  oldmaid: 'There is nothing to be good at. Which card comes away is decided by chance when it is taken, whichever back you point at, so the Scribe plays the same at every level.',
  eights: 'Sharp deals out the cards it cannot see a hundred times over and plays each deal to the end of the hand for every move it could make. It leaves the plain, sensible card only for one that does clearly better. With two at the table that wins it about 56 games in 100 against Fair; with more, luck decides nearly everything. Fair keeps its eights back and gets rid of dear cards first. Gentle plays any card that fits.',
  briscola: 'The Scribe does not look at your hand. Sharp deals the unseen cards many ways and plays each deal out before it chooses a card. When the stock is gone it knows what you hold, as you could if you had counted, and plays the last three tricks perfectly. Fair takes tricks worth having and gives away as little as it can.',
  truco: 'The Scribe bets on two chances, both reckoned from hands dealt at random for you: of having the better envido, and of winning the tricks. At Sharp it takes your bets as news about your cards, answers by the odds the points give, and bluffs now and then. Fair never bluffs, so its truco means something. Gentle answers with a good deal of guesswork.',
  crown: 'Every sign is as good as any other, so the Scribe\'s level is only in how much it risks. Sharp stakes little while it is ahead and, if it is behind near the end, bets just enough to pass you. Fair bets one or two counters a throw, and Gentle up to four.',
  sicbo: 'Sharp bets only on Big and Small, where the bank keeps least, and stakes little while it is ahead. Fair does the same with a long shot now and then. Gentle bets anywhere on the cloth, and the bank takes its counters for it.',
  craps: 'Sharp keeps to Pass and Don\'t Pass, where the bank keeps least, and stakes little while it is ahead. Fair adds one of the first-throw bets now and then. Gentle bets anywhere.',
  pig: 'At Sharp the Scribe plays the best game there is: the chance of winning is worked out exactly for every pair of scores and every turn total, by the method Neller and Presser published in 2004, and it throws or holds by that. The hall\'s figure for the first player, 53.06%, is theirs too. Fair holds at twenty, which is only a little worse, and Gentle holds too soon.',
  baccarat: 'The Scribe looks only at its own hand, at what lies face up and at the cards already played from the pack. With the bank at Sharp it weighs every hand you could still hold after what you did, and takes a card when that wins more; against the bank, on 5, it takes a card nine times in eleven, the best mixture in theory. Fair with the bank takes a card on 5 or less, and Gentle makes mistakes.',
  noughts: 'The Scribe sees both games to the end. In the full grid it searches every line of play, and at Sharp it never loses. Three men\'s morris it solves backwards from every finished position; there the first player can force a win from the centre, so at Sharp it can be beaten, but only without a slip. Fair picks a move at random about one time in seven, Gentle nearly half the time.',
  shutbox: 'At Sharp the Scribe knows the exact score to expect from every set of open tiles (11.0 on average from a full box of nine, played perfectly) and shuts whatever leaves the least; it chooses between one die and two the same way. Fair shuts the set with the highest tile, which is nearly as good. Gentle shuts any set that fits.',
  roulette: 'No bet on the cloth is better than another, so the Scribe\'s level is only in how much it risks. Sharp keeps its stakes small while it is ahead and, if it is behind near the end, bets just enough to pass you. Fair bets two or three counters a spin, and Gentle throws them about.',
  lotto: 'There is nothing for the Scribe to decide, and it plays the same at every level: your chances are equal.',
  sim: 'The Scribe has the whole game solved, worked out when the table opens: at Sharp, and at Fair near the end, it plays a winning line whenever one exists. Otherwise it avoids closing its own triangles and keeps its own open pairs few.',
  patience: 'There is no Scribe at this table. Hint suggests a move by rule of thumb (a card up to a foundation, then a move that turns over a hidden card, then the waste, then the stock). Played on its own, that rule wins about 36% of draw-one deals and 10% of draw-three deals, over 300 deals each.',
};

// The Pack switch's packs, for the card-table pages.
export const PACKS = { french: 'French', german: 'German', swiss: 'Swiss', latin: 'Italian (Latin) suits' };
