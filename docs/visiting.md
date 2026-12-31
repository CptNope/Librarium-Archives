# Visiting the Archives

## Getting around

```mermaid
flowchart LR
    hall(["The hall"]) -->|"walk, tap the floor,<br/>or ‹ › on the bar"| ex["An exhibit<br/>placard: history, dates,<br/>how sure we are"]
    hall -->|"L, I–VI tabs"| wing["Hall L, the lobby,<br/>or a wing's entrance"]
    hall -->|"All exhibits<br/>search and filters"| ex
    hall -->|"Tour"| tour["The guided tour<br/>exhibit by exhibit,<br/>placards read aloud"]
    tour --> ex
    wing --> ex
    ex -->|"Play"| table["The table<br/>rules panel opens<br/>the first time"]
    table -->|"Leave the table, or Esc"| ex
    table -->|"game over"| again{"Play again?"}
    again -->|yes| table
    again -->|no| ex
```

| | Touch screens | Mouse and keyboard |
| --- | --- | --- |
| **Look** | Drag with one finger | Drag |
| **Which way dragging turns** | The **?** button, in the hall: **Turns the way you drag** (drag right to look right, the default) or **Pulls the hall** (like moving a photo) | The same |
| **Walk** | Joystick at bottom left (or right, in the **?** panel): up and down to walk, left and right to turn. Or tap the floor to walk there | WASD (A and D step sideways), or click the floor |
| **Look with the keys** | | The arrow keys: left and right turn, up and down look up and down |
| **Swap the keys** | The **?** panel: **WASD walk · arrows look** (the default), **Arrows walk · WASD look** (for southpaws) or **Both walk**; looking up and down **Normal** or **Inverted** | The same |
| **Zoom** | Pinch, in the hall and at the tables | Scroll wheel or trackpad pinch (Ctrl + scroll when embedded in a page) |
| **At a zoomed-in table** | Drag with one or two fingers to pan | Drag to pan |
| **Visit an exhibit** | Tap it, or use the bar at the bottom | Click it, or use the bar at the bottom |
| **Jump to a wing** | Tap I to VII on the bar | Click I to VII on the bar |
| **Step through exhibits** | ‹ and › on the bar | ‹ and ›, or **[** and **]** |
| **Find any exhibit** | All exhibits (the grid button) | All exhibits: type to search, Enter goes to the first match, Esc closes |

- **Hall L, the lobby,** is where you come in: four desks stand against its walls before the arch into Wing I. The **Augur's Desk** (on the left) opens rooms to play online and takes back a saved game; the **Auracle** (a gramophone, on the right) opens the soundtrack; the **Merchanary** (a merchant's stall, on the left) holds every table to print and play, each paid for by beating the Scribe; and the **Cardinal** (a desk of stamps with a red bird on its perch, on the right) shows your passport. Click a desk to read its placard, then its button.
- **The bar along the bottom** shows the hall you are in: its tabs (L for the lobby, then I to VII) take you to the lobby and each wing's entrance, the strip lists that wing's exhibits in date order (a gold triangle marks a table you can play, a green dot one you have visited), and it follows you as you walk. **All exhibits** opens an index of every exhibit, grouped by wing, with a search box and filters for playable tables and exhibits you have not visited yet. On a phone the bar takes two rows.
- The joystick appears on touch screens (and as soon as anyone touches the screen on a touch laptop). On a phone it hides while an exhibit card is open, so close the card to walk; walking up to an exhibit lights it on the timeline rather than covering the view, and a tap opens it.
- Zoom eases back to normal when you travel to another exhibit or leave a table.

## The guided tour and the passport

- **Tour** (on the bar, beside All exhibits) walks you through the hall from where you stand, one exhibit after another to the lectern at the end. With sound on, each placard is read aloud in your device's own speech voice; with sound off, the tour waits at each stop long enough to read it. Walking off on your own, picking another exhibit, pressing Esc, sitting down to play or pressing Tour again ends it.
- **Read aloud** on any placard reads just that placard; press it again to stop. It appears wherever the browser can speak.
- **Passport** (on the bar) opens a page of stamps, one for every exhibit, wing by wing. A stamp gets a ring once you have visited the exhibit, and a seal once you have beaten the Scribe at its table: bronze at Gentle, silver at Fair, gold at Sharp, keeping your best. Games against a friend do not count. The top line counts the exhibits you have visited, the tables you have played and won, and your wins at Sharp.


## At a table

```mermaid
flowchart LR
    subgraph turn["Your turn"]
        direction TB
        a{"dice game?"} -->|yes| t["Throw<br/>(or Space)"]
        a -->|no| g
        t --> g["Click a glowing piece"]
        g --> r["Click one of its rings"]
        a -.->|"some choices"| btn["or click a button:<br/>Pass, Stop, Pung, Chow,<br/>Next deal, Buy lot…"]
    end
    r --> s["The Scribe replies<br/>ember marks show its last move"]
    btn --> s
```

- **Race games** (Senet, Ur, the Goose, Snakes and Ladders, Ludo, Pachisi, Yut Nori, the Landlord's Game): throw, then click a glowing piece. When a throw leaves only one move, it is played for you. In Tables each die is a separate move.
- **Throws** are shown beside the message: the dice, sticks, staves, cowries, beans, Ur's pyramids or the teetotum are shaken there, then settle on the throw. Where a table's own pieces lie in view (Zohn Ahl's staves on the ahl stone, Bell and Hammer's eight dice), they turn in place to show the throw as well. At Hazard, which is all dice, the caster throws the two bones across the cloth.
- **How many in a pit:** at Oware, Kalah, Sungka, Bao and Toguz Korgool, point at any pit or store, on either side, and a label says how many it holds. On a touch screen the first tap on a pit shows its number and a second tap sows it (at Bao the first tap also picks the pit up, and the ring sows it). Stepping through your pits with the arrow keys shows and reads out the number too. With reduced motion turned on in your system, the throw is shown at once.
- **Board games:** click a glowing piece, then one of its rings. Where pieces are placed (Go, Hex, Gomoku, Morris placement) or pits are sown (Oware, Kalah, Bao), click the ring or pit directly.
- **Card and tile games:** click a card or tile in your hand; claims and other choices appear as buttons above the message bar.
- **Scoring**, beside the score at the tables that score by combinations (Hanafuda, Mahjong, Scopa, Cassino, Gin Rummy, Conquian, Cribbage, Primero, Bézique, Pinochle, Piquet, Pope Joan, Nain Jaune, Hearts, Skat, Tarocchi, Ma Diao, Faro and Tien Gow, whose chart ranks the civil and military tiles and the pairs and sets), opens a chart of every way to score, with its points and the cards themselves drawn as the table draws them, in the pack you chose. At Hanafuda the cards you have already taken are bright and the rest dimmed, so you can see how near each yaku is.
- **Pieces**, in the same place at the chess and tafl tables (Chess, Kriegspiel, Chaturanga, Chaturaji, Shatranj, Medieval chess, Courier chess, Four Seasons, Makruk, Xiangqi, Janggi, Shogi, Jungle, Rithmomachia, Brandubh, Hnefatafl and Tablut), opens a chart of how each piece moves: its picture beside a small board with the piece in the middle, moving up, and every place it can reach marked. A dot moves or takes, a line through dots runs any distance, a ring only moves, a cross only takes, and a dashed ring holds only sometimes (a pawn's first move, a soldier across the river, a promoted shogi piece). Xiangqi and Janggi draw the palace and the river where they decide a move, and the tafl charts show how a piece and the king are taken.
  - At the trick-taking tables (Whist, Euchre, Karnöffel, Ombre, Écarté, Spades, Contract Bridge and Ganjifa) and at Touring, the chart gives what scores and how the cards rank: the honours, bowers, matadors or Karnöffel powers are drawn in the deal's own trumps (or chosen suit), and Ganjifa's strong and weak suits with their round cards.
  - At the tables that throw (Senet, the Royal Game of Ur, Yut Nori, Tâb, Sáhkku, Hounds and Jackals, Mehen, Liubo, Pachisi, Patolli, Zohn Ahl, Puluc, Hazard, Chaturaji, Bell and Hammer and the Game of the Goose), the chart is of the throws: each one pictured as it lies on the cloth, seen from above (the sticks, staves, cowries, beans, pyramids or dice), with what it counts and which throws earn another; and what else pays or costs, such as Patolli's treasures or Hazard's mains.
  - At Poker the chart gives the hands, best first, each drawn in the pack you chose, and the betting; at Vingt-et-un, what the cards count and what is paid; at Salvo, the fleet and how a salvo works; at Liar's Dice, how the dice count for a bid, how to raise it, and what Dudo and calza cost.
- **Keyboard:** the arrow keys step through the pieces (or cards) you can move, in reading order on screen; Enter picks one, the arrow keys then step through the rings it can go to, and Enter plays the move. A screen reader announces where you are ("Piece 3 of 12", or the card's name).
- **Hint** (at tables without hidden cards, at Whist, and after a throw at the dice tables where there is a choice to make) asks the Sharp Scribe for the move it would make in your seat, lights it, and says why: it wins, takes something (in the table's own words), gives check, makes a mill, opens a road for your king, or leaves the Scribe nothing to take. When nothing so plain stands out, it says the Scribe rates it best after looking ahead. **Undo** (at every two-player table without dice or hidden cards) takes the board back to the start of your previous turn.
- **Moves** (at every table that has Undo) lists the game so far, yours and the Scribe's. Squares are named from your side: files a, b, c… from your left and ranks 1, 2, 3… from the row nearest you. International draughts uses the board's own numbers, 1 to 50, as players write them, and × marks a capture.
- **Review turns played**, on the card at the end of a game at those tables, steps through it from the start. The arrow buttons (or the arrow keys) go a move at a time, the last move is marked on the board, and **Done** (or Esc) brings back the final position.
- **The guide** walks you through your first game at seven tables where the rules take some learning: Rithmomachia, Bao, Mahjong, Shogi, Go, Patolli and Piquet. A few short notes appear at the right moments: how pieces move, when you must capture, what a claim button means, and how drops, captures and the exchange work. **Got it** closes a note. **Turn the guide off** (or the switch in the rules panel) silences it, and the same switch brings it back.
- **Marks:** every piece you can move has a gold ring at its foot, and every square it can go to a gold ring with a faint gold wash. Each sits on a dark band, so it shows on pale boards and dark ones alike. A red-orange ring marks a capture or a removal, and a faint red-orange mark shows where the Scribe's last move came from and went.
- **Hints on or off:** the Hints button beside Rules (or the M key) hides the marks for a bare board. Point at a square and its ring still appears if it is a move; Hint still suggests one. The choice is remembered.
- **Pace: auto or step:** messages that come one after another (the Scribe's moves, an auction, a deal) go on by themselves, each long enough to read. Pace: step holds each one until you press Next (or Enter). One setting for every table, remembered; online play always runs on auto.
- **Pack:** at the card tables (Piquet, Whist, Cribbage, Scopa, Bézique), the Pack switch beside the board redraws the cards in French, German, Swiss or Latin suits; the messages and the rules panel name the cards to match. The game carries on as it was.
- **Karuta:** look the cards over first; a click on one shows its whole poem. Then press Begin the reading. Touch the card with the poem's closing words as soon as you know it. Hint shows where it is. With the keyboard, the arrows move over the cards, Enter touches one, and N says the card is not on the mat. The clock waits while the rules or the options are open. Online, press Ready, and then Next poem after each round; the reading starts when you both have, and the clock does not wait for an open panel. The Labels switch leaves only the kana, as on a real card.
- **Labels:** at Shogi, Xiangqi, Janggi, Ma Diao and Tarocchi, the Labels switch beside the board redraws the pieces and cards in English: 歩 becomes PAWN, 帥 GENERAL, Il Bagatto The Magician. On the pieces, the original stays small beneath the English name. **Original** brings back the characters or the Italian names. At Hanafuda the switch changes the captions along the foot of the cards: English by default, or in Japanese the month and its plant (一月 · 松) and the kind of card with its reading (光 hikari, 種 tane, 赤短 akatan, 青短 aotan, 短冊 tanzaku, カス kasu). The choice is kept for each table, the game carries on, and the exhibit on display keeps its usual labels.
- **Sáhkku:** throw, then spend each die on one piece: pick it, then its ring. Soldiers lying down are asleep, and only an X wakes them. The line at the foot says which dice are left.
- **Asalto and Agon:** click a piece, then a ring. At Agon a captured piece leans over; put it back before anything else.
- **Four in a Row:** click the ring in front of a chute to drop a ball down it.
- **Crokinole and Carrom:** pull back from your disc and let go to flick it: the further you pull, the harder it goes. Let go on the disc to think again. Click or drag along the line to move the disc. The three sliders (Place, Aim, Strength) do the same, and so do the keys: left and right to aim, up and down for strength, Shift with left or right to move the disc, Enter to flick. With hints on, the line shows what the disc will meet first. No finger is perfectly steady, so shots stray a little.
- **The Game of Hope:** throw the dice; your pawn walks by itself. At the Rod and the Heart, choose with the buttons. Cards edged in green help you and those in red hinder.
- **Bulls and Cows:** click the wooden digits to write your secret number, then Ready. After that, click four digits and press Guess. Your guesses are on the left of the sheet, each with its bulls (red, horned) and cows (blue).
- **Sugoroku:** throw the die; your piece walks the road by itself.
- **Shut the Box:** throw with the button, then click standing tiles that add up to the throw; only tiles that can still make it up can be clicked.
- **Craps, Crown and Anchor and Sic Bo:** bet as at Roulette, by clicking the cloth; then whoever has the dice throws them with the button. At Craps a white marker shows the point.
- **Pig:** the pale pig shows where holding now would put you.
- **Baccarat:** your hand lies face up; the message gives its total, and the buttons what you may do.
- **Roulette:** click the cloth to put a counter down, and again to add to it; **Take them back** clears your bets, and **No more bets** passes to the Scribe and then spins the wheel.
- **Lotto:** draw with the button; when a number is on your ticket it is framed, and a click covers it.
- **Generala:** click **Throw**; then click dice to keep them (they line up at the near edge of the tray) and throw again, up to three throws. Fill a box by clicking it on the score card, where each open box shows in pencil what the throw would score.
- **Tien Gow:** your tiles lie at the near edge, face up. Click a tile to lead it or to play it (a single that can win is played face up, any other face down); a set is led, or beats, by its button. To follow a lead of several tiles without beating it, click tiles one at a time: they go face down.
- **Kriegspiel:** only your own army stands on your board. Pick a piece, then a ring, as at chess: the umpire makes the move or says "No", and you try again. His words come in the message line; a capture is marked on its square in red. With a friend at this screen, the device changes hands between turns.
- **Belote:** the turned card lies in the middle until someone takes it. Your runs and fours are called for you.
- **Canasta:** every meld you can make is a button; click a card to discard it. Until your first melds are enough, you can take them back. A finished canasta is squared up, with a red card on top if it is natural.
- **Teen Patti:** your own cards lie face down until you press Look at your cards. The message then names your hand.
- **Dou Dizhu:** click cards to choose them and press Play, or press one of the plays suggested. The red counter marks the landlord.
- **Old Maid:** the hand you draw from is held out towards you. Click any back.
- **Crazy Eights:** click a card to play it. After an eight, buttons name the suit, and a counter beside the pile shows it to everyone. With action cards, an arrow shows which way the play goes.
- **Briscola:** the trump lies under the stock, and the score shows the points taken so far.
- **Truco:** click a card to play it; every bet and answer is a button. The message gives your envido, and dried beans keep the score.
- **Durak:** your hand is at the near edge. Click a card to attack, throw in or beat; Pick up and Pass are buttons. When you have nothing of a rank on the table, the table still asks you, and you pass, so no one learns from the turn being skipped what you hold.
- **Playing alone:** Patience, Peg Solitaire, Tangram, the Icosian Game, the Fifteen Puzzle and the Tower of Hanoi have no Scribe. At Patience, click a card to move it (a card with one place to go goes there at once) and click the stock to turn cards; at Peg Solitaire, click a peg, then the hole it jumps to. Use Undo, Hint or Give up as you like.
- **Tangram:** click a piece in the box to pick it up; **Turn** turns it an eighth of a turn and **Turn over** flips the parallelogram; rings show every place it fits as it is turned now. Click a piece on the figure to pick it up again.
- **The Icosian Game:** click a ring to lay the next numbered peg; a red cord follows the voyage. **Take back the last peg** when you are stuck (the Scribe's five stay put).
- **The Fifteen Puzzle and the Tower of Hanoi:** click a block beside the gap to slide it; at the Tower, click a top disc and then the ring on the peg it goes to (a disc with one place to go goes there at once). The score line counts your moves, and at the Tower the fewest possible. Hint gives the next move of a solution; **Give up** ends the puzzle.
- **Nim, Kayles and Sim:** at Nim, click a counter to take it and every counter to its right in its heap. At Kayles, click a pin: an end pin with one move falls at once, otherwise rings show the single knock and the pairs it can make. At Sim, click a ring on an undrawn line to draw it in your colour (red); a triangle of your own colour loses.
- **Sprouts:** click a spot, and each line you could draw from it shows faintly, with a ring where its new spot would go; click the ring to draw it, or another spot to look at that one's lines. A spot with three lines turns grey. The drawing shifts a little after each move to leave room.
- **The table lamp:** sitting down brings up a warm light over the board while the hall's candles ease back; it fades when you leave.
- **Esc** clears a selection, or leaves the table.
- **Rules** reopens the *How to play* panel, which ends with a note on where the rules come from.
- **Components**, in the rules of twenty-one tables (the chess family from Chaturanga to Courier chess, Xiangqi, Janggi, Shogi, Makruk, Jungle, Brandubh, Hnefatafl, Tablut, L'Attaque, Mahjong, Ma Diao, Hanafuda, Ganjifa and Tarocchi), lists every kind of piece, card or tile: a picture of it as the table draws it, its English name and its name in its own language, how many each side has, and what it does. **Back to the rules** returns to the rules.

## Table options

| Option | Where | Choices |
| --- | --- | --- |
| The Scribe's level | every table | Gentle · Fair (default) · Sharp |
| Players | Chinese checkers (2 · 3 · 4 · 6), Halma (2 · 4), Scopa (2 · 3 · 4, four as scopone in partnerships), Cassino and Cribbage (2 · 3 · 4, four in partnerships), Pinochle (2 · 3 · 4: auction pinochle at three and four, four in partnerships), Primero (2 to 6), Faro (1 to 6 punters), Pachisi and Yut Nori (2 · 4, four in two teams), Hearts, Poker, Vingt-et-un and Liar's Dice (3 · 4 · 5 · 6), Generala (2 · 3 · 4), Durak (2 · 3 · 4 · 5 · 6), Pope Joan and Nain Jaune (3 to 8), Bell and Hammer (2 to 6), Dominoes, Dots and Boxes, the Game of the Goose, Snakes and Ladders, the Mansion of Happiness, the Game of Life, the Landlord's Game, Ludo, Hazard and Patolli (2 · 3 · 4) | How many play. At the board, race and dice tables and at Faro, every seat has its own colour and is named by it; at the other card tables and Dominoes, by its place round the table (South, West, North, East, and Southwest and the rest at the bigger Hearts and Pope Joan tables) |
| Play | every table with an online server | **Here**: the Scribe, or friends passing the device. **Online**: friends on their own phones or computers ([Online play](online.md)). Online, the rooms at the tables above seat as many as here, with the Scribe in any seat no person takes |
| Opponent | every two-player table: the boards, the dice games (each player throws for themselves) and the card tables | The Scribe · A friend (pass-and-play on one screen; the Scribe's level is hidden and the game is not added to your record). At a card table, and at L'Attaque, a hand-off screen covers the table before each turn, and only the player holding the device sees their hand (or army) · Online, with friends on their own phones or computers, where the site has an online server (see [Playing online](#playing-online) below) |
| Seats | the tables above for three or more, the boards for four (Chaturaji, Four Seasons chess), the card tables for three or four, and Mahjong | For each seat beyond yours: the Scribe, or a friend taking turns at this screen. Where hands are hidden, the hand-off screen passes the device between the people seated |
| Side | Bagh-chal | the goats (default) · the tigers |
| | Adugo | the dogs (default) · the jaguar · komikan, as the dogs · komikan, as the puma |
| | Hare and Hounds | the hounds (default) · the hare |
| Goal | Dablot | take the king to win (default) · take everyone · take everyone, with taking a choice |
| Board size | Dots and Boxes | 4 × 4 · 5 × 5 |
| | Hex | 7 × 7 · 9 × 9 · 11 × 11 |
| Game length | Pachisi | short (two pieces each) · full (four) |
| | The Landlord's Game | three rounds · five (as in the patent) |
| | Cribbage | to 61 · to 121 |
| | Poker | twelve deals · twenty-four |
| | Vingt-et-un | twelve deals · twenty-four |
| | Liubo | six fish to win (default) · three (a short game) |
| | Sungka | one round (default) · rounds, with burnt holes |
| | Tien Gow | four hands (default) · eight |
| | Generala | ten boxes (default) · with a Double Generala |
| Match | Karuta | ten cards each (default) · ten each, unhurried · twenty-five each |
| Rules | Gomoku | freestyle (default) · renju, with black's forbidden moves |
| Missed captures | Asalto | officers must take (default) · officers may be huffed |
| Opening | Agon | set out at the edge (default) · place the guards |
| Numbers | Bulls and Cows | four digits (default) · three digits |
| Game | Noughts and Crosses | fill the grid (default) · three marks each, then slide (three men's morris) |
| Tiles | Shut the Box | 1 to 9 (default) · 1 to 12 |
| Wheel | Roulette | one zero (Homburg, 1843; default) · zero and double zero (Paris, 1796) |
| Race | Pig | to 100 (default) · to 50 |
| To win | Lotto | first to a row (default) · first to a full ticket |
| Board | Peg Solitaire | English, 33 holes (default) · French, 37 holes |
| Figure | Tangram | the square (default) · the triangle · the rectangle · the parallelogram · the trapezoid · a house · a boat · a tower |
| Start | The Icosian Game | the Scribe lays five pegs (default) · start anywhere |
| Discs | The Tower of Hanoi | 3 to 8 (5 by default; 8 as in 1883) |
| Deal | The Fifteen Puzzle | a full scramble (default) · a light scramble |
| Heaps | Nim | 3, 4, 5 (Bouton's, default) · 1, 3, 5, 7 (Marienbad) · 5, 7, 9, 11; and the switch **Last counter loses** for the misère game |
| Row | Kayles | 13 with the second down (Dudeney's, default) · a full row of 13 · a row of 10 |
| Start with | Sprouts | 2 spots · 3 (default) · 4 · 5 |
| Seeds | Kalah | 3 · 4 · 6 a pit |
| Months | Hanafuda (koi-koi) | 3 · 6 (default) · 12 |
| Played | Ganjifa | by day (the mir of red gold opens) · by night (white gold) |
| Counters | Zohn Ahl | 8 · 16 |
| Marbles | Mehen | 4 (default) · 6 each |
| Rules on or off | Hex | Swap rule (off) |
| | Poker | Draw up to five (off: up to three) · Bets of 5 and 10 (off: 2 and 4) |
| | Salvo | Finish the round (on: both salvos in every round, and both fleets sunk together is a draw; off: the first to sink the whole fleet wins) |
| | Puluc | Free your own from a tower (off; on, as R. C. Bell allows) |
| | Dara | No threes while placing (off; on, as in Niger) |
| | Vingt-et-un | Natural takes the bank (on, as Hoyle has it; off, the bank passes to the left every deal) |
| | Liar's Dice | Ones are wild (on; off, ones are an ordinary face, the lowest) · Calza (off; on, a player may call the bid exact) |

Choosing a variant, a rule, an opponent or how many play restarts the game, and every choice is remembered. Online, the host's choices are the room's.

## Playing online

Where the site has an online server, 103 tables also offer **Online** in the Opponent row: friends on their own phones or computers. That is every two-player board and dice table, every card table but Patience, Mahjong, Chaturaji and Four Seasons chess. At the tables where the number of players is chosen (the Players row above), the room seats as many as here, up to eight at Pope Joan, with the Scribe in any seat no person takes. One of you opens a room and sends the others its six-letter code or link.

- **Two players.** Your friend sits across the table, and you take turns, each throwing your own dice.
- **Card tables.** Each of you sees only your own hand, at the near edge of the table, and only backs for anyone else's.
- **Tables for three or more.** Before you open the room, choose **how many people play**, and at a table whose size is chosen, how many sit at it. At a game with partners, also choose whether a friend sits as your **partner** or an **opponent**. The Scribe plays any seat left over, and the game starts when everyone has joined.

A dropped connection or a reload comes back to the same seat. Online games don't count toward your record, and there are no hints or take-backs. More in [Online play](online.md).

Everyone in a room can **chat**: under the room at the Augur's Desk, and with the **Chat** button at the table. A message that comes while the chat is shut shows for a moment under the top bar, and the button counts what you haven't read. More in [Online play](online.md#chat).

On the left as you come in, the **Augur's Desk** is where you play online: open a room, send the code, and suggest games to each other. It is also where saved games come back: the **Save** button at a table writes the game to a file, and **Open a saved game…** at the desk carries it on. The people button at the top opens the desk from anywhere. More in [Online play](online.md).

## Print and play

Every playable table has a PDF to print at home and play at a real table, kept in the **Print and play** vault at the **Merchanary**, a desk in Hall L, the lobby. The vault is set out wing by wing like All exhibits, with a search box; each table's PDF unlocks once you have beaten the Scribe there, at any level (the same win that puts a seal in your passport), and a locked one takes you to its table. Choose A4 or US Letter at the top; it starts from your browser's language and is remembered.

Each PDF holds:

- **A rules page:** the placard's history, what is in the file and what else you need, and the rules written for a real table.
- **The board:** at its full size where the page allows. Most boards also show the starting position in pale signs.
- **Pieces to cut out**, labelled for each side.
- **For the card and tile games:** every card or tile, in the hall's own art, with a sheet of backs to print on the reverse.

Print at actual size, not "fit to page". A 50 mm bar on the rules page lets you check. Most games need nothing more than the printout. Some ask for dice, coins in place of throwing sticks, seeds for the mancala boards, or a pencil for the score.

## Saved games

Games against the Scribe are kept as you play at every two-player table without dice (the chess family, Go, Shogi, both draughts, the tafl games, the mancala games, Morris and the rest), and at Whist, Piquet and Mahjong. The game is saved at the start of each of your turns (at the card tables, between tricks; at Mahjong, when it is your turn to discard). Leave the table, or close the page, and the game is back on the table as you left it when you sit down again; a **New game** button above the board starts afresh. A finished game clears its save. Pieces already taken are laid out beside the board again, and pieces in hand (in Shogi, and at the tables where pieces are placed first) go back to their places.

**To a file.** The **Save** button at a table (in **Options** on a phone) saves the game to a file you keep: at the start of your turn against the Scribe, at the start of either player's turn at one screen (before the throw at a dice table), and at any time online, where the file is sealed by the server. Bring it back to the **Augur's Desk** in the lobby with **Open a saved game…**: a game against the Scribe or at one screen goes straight back to its table, and an online game is suggested to your friend, each of you in the seat you had. More in [Online play](online.md#saved-games).

## Sound

Every sound effect is made on the spot in the browser: sticks, dice, pieces, Go stones, cards, and a low room tone with the odd candle crackle. Nothing plays until your first click, tap or key; the speaker button (top right) mutes the effects and the read-aloud voice, is remembered, and sound pauses while the tab is hidden.

The Archives also have their own soundtrack. Your first click fades in the entrance hall's quiet music; each wing has pieces of its own that take turns, carrying on at your next visit where they left off, and walking into another wing fades from one place's music to the next. The Merchanary, in the lobby, plays a song of its own while you stand at the stall. The music drops while you sit at a table or the tour reads aloud. The button with two notes, left of the speaker, opens the soundtrack panel: pause and play, skip back and forward, drag to any point, or pick any of the thirty-nine pieces from the list. Picking one plays the list in order from there; **Follow the hall** goes back to the music of wherever you walk. Hover the button to see what is playing. At the end of the hall, the lectern's **Roll the credits** (also at the foot of the soundtrack panel) rolls the credits over the hall to the main theme. More in [The soundtrack](soundtrack.md).

## Your progress

Kept in your browser only: the exhibits you have visited (a green dot on the bar), your passport seals, the Scribe's level, your variant and opponent choices, which rules panels you have seen, any saved games, and your win, loss and draw record at each table, shown on the placard and after each game. Nothing is sent anywhere. If your browser blocks storage, everything still works for that visit.
