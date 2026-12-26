# Online play

Friends can play a table together from their own phones or computers: two people at most tables, and up to eight at the biggest. One opens a room, at the **Augur's Desk** by the entrance or at a table, and the others join it with the room's six-letter code or a link. The game itself is kept on a small server on Cloudflare's free plan. The server throws the dice, deals the cards, checks every move against the rules, and sends each player the game as they may see it. The Scribe plays any seat no person takes, on the server.

Online play is offered at 136 tables, every one but the six puzzles for one (Patience, Peg Solitaire, Tangram, the Icosian Game, the Fifteen Puzzle and the Tower of Hanoi):

| Who plays | Tables |
| --- | --- |
| Two people | 56 boards and races: Karuta, Hare and Hounds, Dablot, Sáhkku, Crokinole, Carrom, Asalto, Agon, Four in a Row, Noughts and Crosses, Nim, Kayles, Sprouts and Sim, the chess family, Go, both draughts, Shogi, the tafl games, the mancala games (Toguz Korgool and Sungka among them), Morris, Dara, Sixteen Soldiers, Surakarta and the rest, **Kriegspiel**, where neither player sees the other's pieces, **Adugo**, where one player takes the jaguar and the other the dogs, **Fox and Geese**, where one player takes the fox and the other the geese, **L'Attaque**, where each army's ranks stay on its own device until a fight shows them, and **Salvo**, where each fleet stays on its own device until it is hit. **Bulls and Cows**, where each secret number stays on its own device until the end, and the server gives the answers. Eleven race games: Ur, Senet, Mehen, Hounds and Jackals, Liubo, Duodecim scripta, Tables, Nard, Tâb, Zohn Ahl and Puluc. **Shut the Box**, **Pig**, **Craps**, **Crown and Anchor**, **Sic Bo**, **Roulette** and **Lotto**, where the server throws the dice, spins the wheel and draws the numbers. Twelve card tables, where each hand stays on its own device: **Gin Rummy**, **Touring**, **Écarté**, **Conquian**, **Piquet**, **Koi-koi**, **Tarocchi**, **Bézique**, **Baccarat**, **Briscola**, **Truco** and **Canasta** |
| As many as at one screen (see [Choosing how many sit at the table](#choosing-how-many-sit-at-the-table)) | **Chinese checkers** (2, 3, 4 or 6), **Halma** (2 or 4), **Dots and Boxes** (2 to 4); the Game of the Goose, the Game of Hope, Sugoroku, Snakes and Ladders, the Mansion of Happiness, the Checkered Game of Life, Ludo, Hazard, Patolli and the Landlord's Game (2 to 4); **Pachisi** and **Yut Nori** (2, or 4 in two teams); **Dominoes**, **Scopa**, **Cassino**, **Cribbage** and **Pinochle** (2 to 4, four in partnerships); **Primero** (2 to 6); **Faro** (up to six punters against the bank); **Hearts**, **Poker**, **Vingt-et-un** and **Liar's Dice** (3 to 6), **Durak** (2 to 6), **Pope Joan** and **Nain Jaune** (3 to 8); **Bell and Hammer** (2 to 6) |
| Tables for three or four (see [Tables for three or four](#tables-for-three-or-four)) | **Contract Bridge**, **Spades**, **Whist**, **Euchre**, **Karnöffel** and **Ma Diao** for four; **Skat**, **Ombre** and **Ganjifa** for three; the boards for four, **Chaturaji** and **Four Seasons Chess**; and **Mahjong** |

At every table with more seats than people, two or more people play, and the Scribe takes the rest. Patience, Peg Solitaire, Tangram, the Icosian Game, the Fifteen Puzzle and the Tower of Hanoi are the tables that aren't online: they are played alone.

## For visitors

### At the Augur's Desk

The Augur's Desk stands on the left as you come in, with a notice board of the four steps behind it (the **Augur's Desk** stop on the rail, or the people button at the top of the screen, which opens the same panel from anywhere).

| Step | What happens |
| --- | --- |
| **Open a room** | You get a six-letter code and **Copy the link**. Send either to your friend. You can close the desk and walk the hall while you wait |
| Your friend opens the link, or types the code under **Join** at the desk | They are in the room. No game begins yet |
| **Suggest a game**: pick any online table, and its size or rules where it has them | Your friend sees the suggestion at their desk (it opens by itself, and the people button shows a dot) and **Accepts** or **Declines**. You can **Take it back** until they answer |
| Accepted | You both walk to that table. **Whoever suggested the game moves first** |
| Leave the table, or **Back to the room** at the end | You are back at the desk, still in the room. A game that is still on waits for you: **Back to the table** |
| Suggest the next | A suggestion accepted while a game is on ends that game (the desk says so before you accept) |
| **Leave the room** | You give up your seat |

A browser that was in a room within the day offers **Back to room …** at the desk, so a reload doesn't lose it.

### Saved games

The table's **Save** button (in **Options** on a phone) saves the game to a file, to carry on later at the Augur's Desk under **Carry on a saved game**.

| Game | Saved | Carried on |
| --- | --- | --- |
| Against the Scribe | At the start of your turn: before your throw at a dice table. The two-player tables, and the tables that keep their game between visits | It goes straight back to its table, as it was, against the Scribe |
| At one screen with a friend | At the start of either player's turn: before a throw at a dice table | Straight back to its table at one screen, with the same player to move |
| Online, in a room from the Augur's Desk | At any time, by either player. Only the one who presses Save gets the file | Bring the file to the desk. In a room, it is suggested to your friend; with no room, a room opens for it and the suggestion waits for whoever joins. **Each player sits in the seat they had**, whoever opened the room |

An online game's file is **sealed**: the server compresses the whole game, both hands and the stock included, and encrypts and signs it with a key only the server has (AES-GCM; `server/seal.mjs`). The file says which game it is and when it was saved, but nobody can read the cards in it or change it: a changed file, or one from another server, is refused. The file is about 1 to 30 KB.

### At a table

| Step | What happens |
| --- | --- |
| Sit down at a table, open **Options**, and choose **Online** in the Opponent row | The online panel opens |
| **Open a room** | You get a six-letter code (like `K7MXQ2`) and a **Copy the link** button. Send either to your friend |
| Your friend opens the link, or sits at any table that offers Online and types the code under **Join** | They walk to your table and sit down across from you. The game starts at once |
| Take turns | Your own moves are offered as usual. On your friend's turn the message says you are waiting, and their pieces move on your table as they move them |
| **Play again** at the end | A fresh game in the same room, for you both |
| **Leave the table**, or **Leave the room** in Options | You give up your seat, and your friend is told |

- **The far seat.** The friend who joins sits across the table: their camera looks from the other side, and the messages are turned round for them ("You capture…", "Your friend throws…").
- **At a card table, your hand is always the near one.** The card tables are laid out from each player's own seat (`ME()`), so the friend's view stays on the near side, with their own hand in front of them (`SEAT_LAID` in `src/hall/23b-online.js`, the same tables as `VIEWS`, and Karuta, whose own cards lie nearest each player).
- **What the other player did stays on screen.** Their move's note is shown, then kept above "Waiting for your friend…" or your own prompt. At the end of a hand both players read the scores, once.
- **Dice.** Each player throws for themselves with the Throw button, and the server throws the dice. Neither page can choose or change a throw.
- **A dropped connection.** The page tries again by itself. A reload with the link, or typing the code again, comes back to the same seat: each seat has a token, kept in that browser. The other player is told when their friend drops and comes back.
- **Not counted.** An online game doesn't count toward your record against the Scribe, and there are no hints or take-backs.
- **Variants.** The room plays the host's variant and rules (board size, the swap rule and so on), whatever the guest had chosen at their own table.
- **Closing.** A room is cleared a day after it was last used.

### Tables for three or four

At a table for three or four, the online panel asks **who plays** before you open the room:

| Choice | Seats |
| --- | --- |
| 2 people, as partners (the default at a partnership game) | You sit South and your friend North, across the table; the Scribe plays West and East |
| 2 people, as opponents | You sit South and your friend West; the Scribe partners each of you |
| 2 people at a game for each alone (Ma Diao) | South and North; the Scribe plays West and East |
| 3 people at a table for four | South, West and North; the Scribe plays East |
| 4 people | Every seat is a person |
| 2 people at a table for three (Skat, Ombre) | You sit South, your friend next to you (West at Skat, East at Ombre), and the Scribe takes the third seat |
| 3 people at a table for three | Every seat is a person |
| At Hearts, Poker, Vingt-et-un and Liar's Dice (three to six), and Durak, Old Maid, Crazy Eights and Teen Patti (two to six), Generala (two to four), Touring (two, three, four or six), and Pope Joan and Nain Jaune (three to eight), any size of table | The people take the first seats round from South (two people at a table of four sit across; at Touring for four, as partners or opponents, as the host chooses); the Scribe plays the rest |

- **The game begins when everyone has joined.** Send the code or the link to each friend. The panel counts who is in ("2 of 4 players have joined"), and a fifth person is told the room is full.
- **Your hand is always the near one.** The table turns so each player sits at the near side, with the others where they really sit: partner across, left and right opponents to the sides.
- **Seats have names.** The messages name every seat by its place, South, West, North or East, because everyone reads the same words. Each player is told where they sit when the game begins ("You sit North. South, across the table, is your partner. The Scribe plays West and East."). The score bar marks your own side or seat "(you)".
- **The Scribe plays at once.** A seat it plays moves straight away, on the server, at its middle level (fair), whatever level anyone has set in their own hall. Only a person is ever asked to move, and nobody sees the Scribe's cards.
- **Hearts:** each person chooses their three cards to pass in turn, and the cards go across when everyone has chosen. Each player reads the cards they received in their own prompt.
- **Bridge:** declarer plays the dummy's cards, whether the dummy is a person or the Scribe. The dummy is laid face up for everyone at the opening lead, as at a real table.
- **Karnöffel:** partners play with their hands open to each other, online too: you see your partner's hand, and the other side sees theirs.
- **Ma Diao:** a card played face down stays its player's secret, in the trick and in the tricks taken.
- **Boards for four (Chaturaji, Four Seasons Chess):** each player looks at the board from their own army's side. At Chaturaji you throw your own dice, and the Scribe throws for its armies on the server. A person whose king or army is lost is out, and the others play on. If no person is left in the game, it ends there, on points (Chaturaji) or on strength (Four Seasons).
- **Mahjong:** the seats keep their wind names, East, South, West and North, and two people sit East and West, across the table. Each player sees only their own tiles, and nobody sees the wall; discards and melds lie face up, and every hand is shown when someone goes out. A claim on a discard is asked in order of precedence, one seat at a time: first anyone who could win on it, nearest the discarder first, then whoever could pung or kong it, then whoever could chow it. The first to claim takes the tile. While a person decides, the others see whose decision it is, much as a pause at a real table shows that someone is thinking about the tile. Your draws from the wall are made for you.
- **Tien Gow:** each hand stays hidden, and so does every play thrown away face down, in the trick and in the last trick shown; a play made face up is seen by all.
- **Kriegspiel:** the server sends each player only their own army, castling rights and refused tries; en passant and the fifty-move count are the umpire's alone. The other player's move comes only as the umpire announced it, never its squares. At the end both armies are shown.
- **Bulls and Cows:** your number is sent to nobody. The server answers each guess, and the other page is told only the bulls and the cows.
- **Belote:** the hands and the undealt cards stay hidden. A run or a four is told only as it would be called at a table.
- **Canasta:** the hands and the stock stay hidden until the hand is over; the pile and the melds are open.
- **Teen Patti:** your own page is not sent your cards until you look at them, and nobody else's until they are shown. After a sideshow the pages are told who folds, and nothing more.
- **Dou Dizhu:** the hands stay hidden until the deal is over, and the three cards on the table until someone is the landlord.
- **Old Maid:** every hand stays hidden. Only the two players concerned are told which card changed hands.
- **Crazy Eights:** the hands and the stock stay hidden until the hand ends.
- **Briscola:** the hands and the stock stay hidden; the trump under the stock is seen by both.
- **Truco:** each hand stays hidden until the deal is over. When an envido is accepted, only what would be said at a table is sent: the first number, and the second only if it is better.
- **Durak:** each hand and the talon stay hidden; its turned-up trump, the cards on the table and the discards are seen by everyone.
- **Sungka:** in the opening each side chooses a hole unseen. The holes a side may open from are kept like a hand, so the first choice is sent to the other side as a back until both have chosen; then both holes are shown, and the two scoops are sown together on both pages.
- **Liar's Dice:** each player's dice stay on their own device, under the cup, until someone calls Dudo (or calza); then every cup is lifted for everyone.
- **Skat and Ombre:** the skat and the talon stay face down. The cards the declarer lays away, or anyone throws away in Ombre's exchange, are theirs alone until the deal is over.
- **The host deals.** The host (South) presses **Next hand** between hands.

### Choosing how many sit at the table

At these tables (Chinese checkers, Halma, Dots and Boxes, Dominoes, Scopa, Cassino, Cribbage, Pinochle, Primero, Faro, Hearts, Poker, Vingt-et-un, Liar's Dice, Durak, Old Maid, Crazy Eights, Teen Patti, Generala, Pope Joan, Nain Jaune, Bell and Hammer, Pachisi, Yut Nori, the Goose, the Game of Hope, Sugoroku, Snakes and Ladders, the Mansion of Happiness, the Game of Life, Ludo, Hazard, Patolli and the Landlord's Game), the online panel's **Who plays** lists every size of table with every number of people: two people; three people; three players with two people and the Scribe in one seat; four people; and so on. It starts from the table's own **Players** row.

- **Seats have names.** At the board, race and dice tables and at Faro, every seat is named by its colour, for everyone alike ("Green throws again"), and a seat the Scribe plays as "the blue Scribe". At the other card tables and Dominoes, a seat is named by its place round the table (South, West, North, East; at Hearts, Primero and Pope Joan with five or more, Southwest, Northeast and the rest). Each player is told their seat when the game begins ("You play green. The Scribe plays blue."), and the score bar marks it "(you)".
- **The Scribe plays at once,** on the server, its choices before the throw included: Hazard's stake and main, the Landlord's lot tickets and the way out of jail.
- **Two people at a table of four** sit across from each other (at Ludo, red and yellow). At the partnership tables (Scopa, Cassino, Cribbage, Pinochle, Pachisi and Yut Nori) that makes them partners, against the Scribe's two seats; three people take the first three seats round, and the Scribe partners the second.
- **The result** names the winning seat; on its owner's screen it reads "You win".
- **At the Augur's Desk,** a room seats two. Suggesting a table for four there asks whether your friend sits as partner or opponent, and the Scribe takes the other two seats. A saved game for three or more people carries on from a room at its table instead.

### Chat

Everyone in a room can write to everyone else in it: at the desk, before a game and between games (under the room, as **Chat**), and at the table, with the **Chat** button in the top bar.

| What | How |
| --- | --- |
| Write | Type a line and press **Send** or Enter. A message is up to 300 characters, and only the people in the room see it |
| At the table | **Chat** opens a panel where the rules and the moves open, and puts them away. Escape, or the ×, closes it. A message that comes while it is shut shows for a few seconds under the bar (tap it to open the chat), and the button counts the messages not yet read |
| In the hall | A message shows as a passing note at the top, and the people button gets its dot until you open the desk |
| Names | You, and your friend. At a table for three or more, each person is named by their seat (North, Yellow and so on) once a game is on, and before that as the host or a guest in the order they joined |
| Coming back | The room keeps its last thirty messages, so a reload or a dropped connection brings them back. Messages you had not seen still count as new |
| Typing | Keys typed in the chat stay there: they never move a piece or switch the hints |

Messages are plain text. The server takes out control characters and invisible marks, folds runs of spaces, keeps at most two blank lines together, and cuts a message at 300 characters (never inside an emoji). The page shows a message as text, never as markup. Sending is slowed a little: one message at a time (0.6 seconds apart) and at most twelve in any 30 seconds; past that the sender is asked to wait, and nobody else is told. Chat is cleared with the room, a day after it was last used, and it is never kept in a saved game.

## How it works

```mermaid
sequenceDiagram
    participant A as Host's page
    participant W as Worker
    participant R as Room (Durable Object)
    participant B as Friend's page
    A->>W: POST /rooms {game, variant}
    W->>R: create (code, host token)
    W-->>A: {code, token}
    A->>R: WebSocket /rooms/CODE?token=…
    B->>R: WebSocket /rooms/CODE
    R-->>B: welcome (seat 1, token)
    R-->>A: snapshot (the game, seat 0's view)
    R-->>B: snapshot (the game, seat 1's view)
    A->>R: {t: 'choose', i: 3}
    R->>R: referee checks and applies the move
    R-->>A: events: move (before, after), turn
    R-->>B: events: move (before, after), turn
    B->>R: {t: 'chat', text: 'good move'}
    R->>R: clean, check the pace, keep the last 30
    R-->>A: chat {seat 1, text}
    R-->>B: chat {seat 1, text}
```

- **The Worker** (`server/worker.mjs`) opens rooms and passes each WebSocket to its room. A room's code names its Durable Object.
- **Room seats and game seats.** The host is room seat 0, and the friends who join take the next seats in turn. Each room seat has a game seat (`meta.seatMap`). At a table for four, the people's game seats come from the host's choice (`peopleSeats` in the referee: partners across, opponents side by side). In a Augur's Desk room, the one who suggests a game takes the game's first seat for people, and a saved game puts each player back in the seat they had. Every message about the game is in the game's seats, and `snapshot.you` tells each page its own (`snapshot.people` lists every person's seat).
- **The seal's key** is the `SAVE_KEY` secret if one is set (32 random bytes, base64: `npx wrangler secret put SAVE_KEY`), or else a key the server makes for itself the first time and keeps in a Durable Object named `__keys`. Either way there is nothing to set up. A key set later makes earlier files unreadable, so set it before people save, or not at all.
- **The room** (`server/room.mjs`) is one Durable Object per game. It holds the seats' tokens and the referee, and saves the referee to its storage after every action. It uses the WebSocket hibernation API, so a room whose players are thinking costs nothing, and a bare `ping` is answered without waking it.
- **The referee** (`server/referee.mjs`) runs the game as the hall's turn loop does (`beginTurn`, `humanThrow` and `choose` in `src/hall/23-learning-the-game.js`), with a second person instead of the Scribe. It loads the same `js/rules.js` as the page, gives each room an engine of its own, and has the engines draw their random numbers from `crypto.getRandomValues`.
- **Tables for three or four.** An engine with `seats: 4` is told before the deal which seats are people (`g.people`). It then numbers seats as they are (a move's `pl` is its seat, not 0 for "you" and 1 for "the Scribe"), and names them by place in every note. A decision the rules make for a person (a move marked `auto`, such as a draw from Mahjong's wall) is played for them at once. When the turn comes to a seat nobody plays, the referee asks the engine's own Scribe for its plan (`aiPlan`) at the fair level and plays it there and then (`scribe`), before any person is asked again. The Scribe's moves reach the players as moves like any other.
- **Chat** (`{t:'chat', text}`) is handled by the room alone, with no referee: it cleans the text (`cleanChat` in `server/room.mjs`), checks the sender's pace against the times kept on their WebSocket (`serializeAttachment`, so the limit holds while the room hibernates), keeps the message in the room's meta (`meta.chat`, the last 30), and sends it to everyone, the sender included, so every page shows the same list. The page's side is `src/hall/23c-chat.js`.
- **The page** (`src/hall/23b-online.js`) shows the table. For each move the server reports, it sets its own copy of the game to the server's state just before the move, plays the move with the table's own animation, and then checks its copy against the server's state after it. If the two ever differ, it takes the server's and lays the table out again. In the tests, every move of every online table lands on the server's state.

### What a player is sent

Every state and move a player is sent is that seat's view (`snapshotFor` and `eventsFor` on the referee). At the board and race tables the view is the whole game, as both players see the whole board. At a card table, every card the seat may not see is sent as a **card back** instead: the other hand, the stock, face-down discards, and the other player's marked cards in Écarté's exchange.

- **A back is a negative number** that stands for one card for one deal. The backs are drawn from `crypto.getRandomValues` for each deal and kept on the server, so they say nothing about the cards, and a back seen in one deal means nothing in the next.
- **Hidden hands are sorted by their backs.** In the cards' own order, the place a card was played from would tell where the others sit in the suits.
- **A move brings cards into view.** When the other player plays a card, or lays their hand down at a knock, the state sent as "before" the move already shows those cards. The page can then play the move on its own copy, and lands on the "after" state.
- **Hidden cards in moves.** A card a move names that the seat may not see, such as a face-down discard, is sent as its back.
- **Some places are sent empty.** Hearts records who passed which cards to whom, Bridge keeps the hands as dealt, and Skat keeps the declarer's twelve. As backs, these would give a card away once it is played from the hand, so a seat that shouldn't know is sent them empty (`blank` in `VIEWS`). Whist tells how many honours each side holds only at the end of the hand. The Scribe's own notes of how high it means to bid (Skat) or which trumps it means to name (Ombre) are sent to nobody.
- **Hidden card by card.** Where one place holds both seen and secret cards (Ma Diao's tricks, with the cards played face down), the view lists it card by card, so each card is shown or hidden on its own.
- **Notes.** Where the rules' note names a card drawn blind ("You draw from the stock: the seven of clubs"), the other player gets the public note instead ("…draw from the stock.").
- **Prompts.** These are written on the page from that seat's own hand, never on the server.
- **Rules that would need the other hand.** Online, the page plays each move itself, so the rules must reach the same state from what that seat can see. Two tables were changed for it:
  - Cribbage keeps each player's cards for the crib apart (`laid`) until the show, so each player still sees their own; at three, the crib's card from the pack (`extra`) is hidden from everyone until then. A person who cannot play says **Go** themselves, where for the Scribe (and a lone person against it) the go is said for them.
  - Bézique and Pinochle keep a hand of backs in number order (`sortHand`), as the server sorts it.
- **What a move settled from hidden cards** comes with the move (`moveFacts`, merged into the move the page is sent). At Nain Jaune, who holds the next rank (the next player may be anyone round the table); at L'Attaque, an army set out afresh (as backs, to the other side); at Ganjifa, the card drawn blind from a leader's hand. A page also leaves to the referee what it cannot judge: at L'Attaque, whether an army of backs has any piece left that can move.
- **L'Attaque's pieces are cards.** Each piece is one card of a deck of 72, and the other army's pieces on the board, and in the list of those that have moved, go as backs until a fight shows them. The backs stay the same all game: the pieces stand in plain sight, so a back tells where a piece has been, as the board does, and nothing of its rank. At the end every piece is shown.

Each card table lists, in `VIEWS` in `server/referee.mjs`, where its cards can be, which places are hidden from whom and when (Gin shows both hands after a knock), and every other field of its state as public. The tests play every card table out at random and fail if any field is unlisted, or if a seat is ever sent a card it has not seen, by value, by back, in a move, or by name in any text.

On the page, a card back is drawn as a card with a back on both sides (`crCard` with a negative card). The two card tables draw your own hand face up from either seat: `ME()` is the seat at this screen.

### A race on two clocks

At Karuta both players act at once, and the first hand wins. If the server went by when a message arrived, the better connection would win. So each page runs the reading by its own clock, and a touch is sent with the moment it was made, in thousandths of a second from the start of the poem.

1. You touch the card at 3.00 seconds. Your page sends `aim: {at, card, t: 3000}` (`at` is the number of the poem).
2. The server doesn't yet know what your friend's hand did up to then, so it sends their page `ask`, with a time and no card. Their page says nothing to them. When its own reading passes that time, it answers `aim: {at, still}`. If they had touched before, that touch has already been sent.
3. Now both hands are known. The server settles the poem (`judge` in `src/rules/karuta.js`) and sends both pages one `race` move, with every touch that counted. Within 40 thousandths of a second is a tie, and goes to the side the card lies on.

- **A lost connection** holds a poem up for about five seconds. After that, the server no longer takes a word about so long ago (`RACE_LAG`), and the touch stands. The next poem waits until both players have pressed **Next poem**.
- **What a page may claim.** A touch can't be made in the future, nor more than five seconds before it was heard of, nor before something the page has already said. Within those limits the server takes the page's word for the time, so someone who changed their page could cheat a friend by a few seconds. So could someone who looks inside the page for the rest of the poem, which it has from the start.
- **A fault** is told only to the player who made it, until the poem is settled.
- **A saved game** carried on begins its poem again.

### Messages

| From the page | Meaning |
| --- | --- |
| `{t:'throw'}` | Throw the dice (when it is your turn to throw) |
| `{t:'choose', i}` | The move at place `i` in the list you were offered |
| `{t:'choose', aim}` | A shot at Crokinole or Carrom, or a word about the poem being read at Karuta (see [A race on two clocks](#a-race-on-two-clocks)) |
| `{t:'pass'}` | Pass, at a table where you may |
| `{t:'again'}` | A new game of the same, once this one is over |
| `{t:'propose', game, variant, toggles}` | Suggest a game (a Augur's Desk room only) |
| `{t:'propose', save}` | Suggest carrying on a saved game: `save` is the file's sealed text |
| `{t:'answer', yes}` | Accept or decline the other player's suggestion |
| `{t:'withdraw'}` | Take back your own suggestion |
| `{t:'save'}` | Save the game: the server answers with `saved`, to you alone |
| `{t:'sync'}` | Send me the game as it is (coming back to the table from the desk) |
| `{t:'chat', text}` | Send a chat message to everyone in the room |
| `{t:'leave'}` | Give up your seat |
| `ping` | Keep the connection open (answered `pong` without waking the room) |

| From the server | Meaning |
| --- | --- |
| `welcome` | Your seat and its token, the game and the host's settings, whether this is a Augur's Desk room (`lobby`), whether your friend is here, the suggestion on the table, and the room's last 30 chat messages (`chat`); and the room's roster: `players` (its seats for people), `joined`, and who is `here` |
| `snapshot` | The whole game as you may see it: on starting, on Play again or a suggestion accepted (`fresh`), a saved game carried on (`resumed`), and on coming back. `snap.you` is your seat in this game |
| `proposal` | The suggestion on the table (or none), and who `declined` or `withdrew` the last |
| `saved` | Your saved game: the sealed text, with the game, your seat and when |
| `chat` | A chat message, to everyone in the room: `msg` is `{id, seat, gameSeat, text, at}`, with the writer's room `seat`, their `gameSeat` once a game is on, the cleaned `text` and the time (`at`, in milliseconds) |
| `events` | What happened, in order: `roll`, `move` (with the state before and after), `turn` (whose, and your moves if yours), `skip`, `nomove`, `over`; and at Karuta `ask`, to one page alone |
| `presence`, `left` | Someone's connection dropped or came back, or they left: their room `seat`, their `gameSeat` once a game is on, and the roster |
| `error` | A move out of turn or not offered: refused, and a fresh `snapshot` follows. A chat message sent too fast is refused with `about: 'chat'` |
| `full`, `gone`, `replaced` | Every seat in the room is taken; there is no such room; this seat was opened in another tab |

## Setting up the server

Everything here is on Cloudflare's **free** Workers plan, which needs no card and so can't charge anything. If a day's free allowance were ever used up, new moves would fail until midnight UTC and the hall would go on as before with the Scribe and same-screen play.

1. **Create a free Cloudflare account** at [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up). Choose the free plan; no domain is needed.
2. **Connect the repository** (Workers Builds: Cloudflare builds and deploys from GitHub itself, so no token is ever copied anywhere). In the dashboard: **Workers & Pages → Create → Import a repository**, sign in to GitHub and allow the Cloudflare app for `CptNope/Librarium-Archives`, then set:

   | Setting | Value |
   | --- | --- |
   | Project name | `librarium-online` (it must match `name` in `server/wrangler.toml`) |
   | Production branch | `main` |
   | Root directory | `server` |
   | Build command | (empty) |
   | Deploy command | `npx wrangler deploy` |

   Cloudflare deploys it, and again on every push to `main`. The free plan includes 3,000 build minutes a month ([Workers Builds limits](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/)); a deploy takes about a minute. The first time, the dashboard asks you to choose your `workers.dev` subdomain. The server's address is then `https://librarium-online.<your-subdomain>.workers.dev`, and `/health` there answers `{"ok":true, "games": [...]}`, with every table it plays online.

   **Check the deploy after each merge.** If `/health` doesn't list the newest tables (or has no `games` at all, or no `chat: true`), the server is older than the site. Opening a room at those tables then fails with "The game server is older than this page…", and the chat says it needs a newer game server. In the Cloudflare dashboard, open **Workers & Pages → librarium-online → Deployments**, and **Settings → Builds** to see whether builds from `main` run. Reconnect the repository there, or deploy from your computer (the next step).
3. **Or deploy from your computer** instead (Node 20 or later): `cd server`, `npm install`, `npx wrangler login`, `npx wrangler deploy`.
4. **Point the hall at it.**
   - The website: the `<meta name="librarium-online">` tag in `index.html` (set to `https://librarium-online.jca2016satx.workers.dev`). The single-file build leaves it out, as an artifact can't reach other sites.
   - WordPress: the shortcode's `online` attribute, `[librarium_archives online="https://librarium-online.<your-subdomain>.workers.dev"]`, or **Online play server** in the Elementor widget.
5. **Optionally, limit which sites may use it**: set `ALLOWED_ORIGINS` in `server/wrangler.toml` to your sites, for example `"https://cptnope.github.io,https://librarium.games"`, and deploy again.

### What the free plan allows

| Limit (per day) | What it means here |
| --- | --- |
| 100,000 requests | Opening a room and each connection cost a request or two, and each message from a player counts as 1/20 of a request. A 100-move game is about 10, so thousands of games a day |
| 13,000 GB-s of Durable Object time | Rooms hibernate between moves, so a game uses seconds, not hours |
| 100,000 rows written, 5 GB stored | One or two rows a move; a room is cleared a day after it was last used |

Figures from Cloudflare's [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) page.

## Testing

| Command | What it checks |
| --- | --- |
| `npm test` (`tests/online.test.mjs`) | The referee, in Node: every online table played out at random by two players, packed and unpacked along the way as a sleeping room would be; moves out of turn or not offered refused; and the page's own copy landing on the server's state after every move. At the card tables: every field listed, and no seat ever sent a card it has not seen. Each table for four is played with two people as partners, two as opponents, three, and four, and only a person is ever asked to move |
| `npm run test:online` | Starts a local server (`wrangler dev`, after `npm install` in `server/`) and plays whole games through it with two WebSocket players: rooms, seats, a refused move, a dropped connection rejoined with its token, a third player turned away, a code that was never opened, and Play again; tables for four with two, three and four people (no game until all have joined, a fifth turned away, the Scribe's seats never asked to move); then a Augur's Desk room: no game until one is accepted, a suggestion declined and the next accepted, the one who suggested it moving first, a game saved (sealed, to the saver alone), a changed file refused, and the file carried on in a new room with each player back in their seat; and chat: a message to everyone, the sender too, cleaned and cut at 300 characters, empty ones dropped, the thirteenth in 30 seconds refused, and the history sent again to a player who comes back |
| `npm run test:online -- --e2e` (or `--e2e-only`, with `--shard=1/4` for a quarter of the tests) | The same, then the hall in Chromium against a WebSocket player: as host at chess (opening the room from the Opponent row), and as guest at Ur (joining by link, the camera across the table, the notes turned round, its own throws, and a reload back into the same seat); and at the card tables, joining gin, Scopa and ten more in the second seat and opening Écarté as host, with the other hand and the stock only ever backs and the view from your own hand's side; the end of a Scopa hand from each seat, with the scores read once; the two boards for four, joined across the board (the view from your own side, your own dice at Chaturaji); Ludo at a table of four with two people, joined as yellow across the board, every seat named by its colour; the ten card tables for three or four and Mahjong, joined as the second person (across the table, or beside you at a table for three), with that hand in front of you and every other hand backs; the Augur's Desk (a suggestion accepted, a sealed save, the table left and come back to, and the file carried on in a new room); chat at the desk and at the table (a message with markup shown as text, one sent from the page reaching the friend, one that comes with the panel shut counted and shown under the bar, and keys typed in the chat leaving the table alone); and saved games against the Scribe (chess) and at one screen (Ur) going to a file and coming back |

## What comes next

- **A reader's voice at Karuta.**
- **Matchmaking.** Rooms are private: there's no list of open rooms or of people waiting.
